import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

const REQUIRED_VIEWPORTS = [
  [320, 740], [360, 800], [390, 844], [430, 932],
  [768, 1024], [820, 1180], [1024, 768], [1180, 820],
  [1366, 768], [1440, 900]
];

const KEY_ROUTES = [
  'dashboard', 'dictionary', 'word', 'flashcards', 'review',
  'grammar', 'listening', 'reading', 'speaking', 'writing',
  'mocktest', 'buddy', 'settings', 'data'
];

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

async function onboardedContext(browser, width = 1366, height = 768) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Final QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('onb', '1');
    }
  });
  return ctx;
}

function buildApprovedListeningFixture() {
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const lsRel = manifest.listeningDataset?.path || 'data/listening/listening-library.json';
  const raw = JSON.parse(fs.readFileSync(lsRel, 'utf8'));
  const listeningBody = JSON.stringify({
    ...raw,
    listening: (raw.listening || []).map(it =>
      it?.editorialStatus === 'reserve-pending-independent-review' || it?.editorialStatus === 'archived-duplicate'
        ? it
        : { ...it, editorialStatus: 'approved' }
    )
  });
  manifest.integrity[lsRel] = crypto.createHash('sha1').update(listeningBody, 'utf8').digest('hex');
  return { listeningBody, manifestBody: JSON.stringify(manifest) };
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const results = { functional: {}, viewports: {} };
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. Dictionary A-Z syn/ant/verb_forms + non-accent search + Academic C1-C2 senses + Related Terms detail + filter reset
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/dictionary');
      await pg.waitForSelector('#res .list .item');

      // Search 'abate' (has verb_forms & syn/ant)
      await pg.fill('[data-in=dict]', 'abate');
      await pg.waitForTimeout(80);
      await pg.click('#res button.item >> nth=0');
      await pg.waitForSelector('.dict-split .pane article h2');
      const abateTxt = await pg.innerText('.dict-split .pane');
      assert(abateTxt.includes('abate'), 'abate detail did not open');
      assert(abateTxt.includes('Chia động từ') && abateTxt.includes('abated'), 'verb_forms not rendered for abate');

      // Search a word that has synonyms/antonyms (find one dynamically from loaded words)
      const synTarget = await pg.evaluate(async () => {
        const { dictState } = await import('./assets/js/modules/dictionary.js');
        const w = dictState.words.find(x => (x.senses || []).some(s => (s.synonyms || []).length && (s.antonyms || []).length));
        return { id: w?.id, word: w?.word, syn: w?.senses?.find(s => (s.synonyms || []).length)?.synonyms?.[0] };
      });
      assert(synTarget.id && synTarget.syn, 'Could not find dictionary entry with both syn & ant');
      await pg.fill('[data-in=dict]', synTarget.syn);
      await pg.waitForTimeout(80);
      const synHitCount = await pg.locator(`#res button.item[data-arg="${synTarget.id}"]`).count();
      assert(synHitCount >= 1, `Synonym search "${synTarget.syn}" did not match word "${synTarget.word}"`);
      await pg.click(`#res button.item[data-arg="${synTarget.id}"]`);
      const detailTxt = await pg.innerText('.dict-split .pane');
      assert(detailTxt.includes('Từ đồng nghĩa') && detailTxt.includes('Từ trái nghĩa'), 'Synonyms/Antonyms sections missing in detailCard');

      // Non-accent search for résumé ('resume')
      await pg.fill('[data-in=dict]', 'resume');
      await pg.waitForTimeout(80);
      const resTxt = await pg.innerText('#res');
      assert(resTxt.includes('résumé'), 'Non-accent query "resume" did not match "résumé"');
      await pg.click('#res button.item[data-arg="r-sum-n"]');
      assert((await pg.innerText('.dict-split .pane')).includes('Từ mượn tiếng Pháp'), 'Loanword note missing on résumé');

      // Academic C1-C2 tab: non-empty Vietnamese meanings in list & non-accent search
      await pg.click('[data-act=dtab][data-arg="Học thuật C1-C2"]');
      await pg.waitForSelector('#res .list .item small');
      const firstAcadMeaning = (await pg.innerText('#res .list .item small >> nth=0')).trim();
      assert(firstAcadMeaning.length > 2, 'Academic list item small meaning_vi was empty!');
      await pg.fill('[data-in=dict]', 'giam nhe');
      await pg.waitForTimeout(80);
      assert((await pg.innerText('#res')).includes('alleviate'), 'Academic non-accent Vietnamese search "giam nhe" failed');

      // Related Terms tab: clickable items opening termDetail
      await pg.fill('[data-in=dict]', '');
      await pg.click('[data-act=dtab][data-arg="Thuật ngữ liên quan"]');
      await pg.waitForSelector('#res button.item[data-act=pick]');
      await pg.fill('[data-in=dict]', 'khoang thoi gian');
      await pg.waitForTimeout(80);
      await pg.click('#res button.item[data-act=pick] >> nth=0');
      const termPane = await pg.innerText('.dict-split .pane');
      assert(termPane.includes('Thuật ngữ liên quan') && termPane.includes('Nguồn biên tập'), 'Related Term detail did not open');

      // Filter reset button clears both query & active filters
      await pg.fill('[data-in=dict]', '');
      await pg.click('[data-act=dtab][data-arg="TOEIC Chính"]');
      await pg.click('.filter-summary');
      await pg.click('[data-act=dletter][data-arg="Z"]');
      await pg.fill('[data-in=dict]', 'zzzznonexistentxyz');
      await pg.waitForTimeout(80);
      await pg.click('[data-act=dclr]');
      await pg.waitForTimeout(200);
      const afterResetCount = await pg.locator('#res button.item').count();
      assert(afterResetCount > 0, 'Dictionary reset did not restore full list');

      assert.equal(errs.length, 0, `Dictionary errors: ${errs.join('; ')}`);
      results.functional.dictionary_syn_ant_acad_terms = 'PASS';
      await ctx.close();
    }

    // 2. Speaking & Writing UI/Source Labels + Selector + Guides
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      // Speaking
      await pg.goto(baseUrl + '#/speaking');
      await pg.waitForSelector('[data-ch=spsel]');
      const spTxt = await pg.innerText('#main');
      assert(spTxt.includes('IELTS Speaking · Bổ trợ (không phải đề TOEIC)'), 'Speaking IELTS label missing');
      assert(!spTxt.includes('[object Object]'), 'Speaking rendered [object Object]');
      await pg.click('[data-act=sppart][data-arg="Part 2"]');
      await pg.waitForTimeout(80);
      const p2Txt = await pg.innerText('#main');
      assert(p2Txt.includes('Cue Card') && !p2Txt.includes('[object Object]'), 'Speaking Part 2 Cue Card failed');
      await pg.click('#main details summary >> nth=0');
      assert((await pg.innerText('#main details')).includes('Nghe bài mẫu'), 'Speaking sampleAnswer details missing');

      // Writing: NO 143-chip wall, select works, IELTS vs TOEIC badges, guide details, save/restore draft
      await pg.goto(baseUrl + '#/writing');
      await pg.waitForSelector('[data-ch=wsel]');
      const chipCount = await pg.locator('#main .chip').count();
      assert(chipCount <= 8, `Writing rendered too many chips (${chipCount})`);
      await pg.click('[data-act=wcat][data-arg="IELTS Task 2"]');
      await pg.waitForTimeout(80);
      const wrT2 = await pg.innerText('#main');
      assert(wrT2.includes('IELTS Writing · Task 2'), 'Writing IELTS Task 2 badge missing');
      await pg.click('#main details summary >> nth=0');
      assert((await pg.innerText('#main details')).includes('Dàn ý gợi ý'), 'Writing outline guide missing');
      await pg.fill('#wr', 'This is a verification essay draft with enough words.');
      await pg.click('[data-act=wsave]');
      await pg.waitForTimeout(80);
      await pg.click('[data-act=wcat][data-arg="TOEIC Writing"]');
      await pg.waitForTimeout(80);
      assert((await pg.innerText('#main')).includes('TOEIC Writing'), 'Writing TOEIC category badge missing');

      assert.equal(errs.length, 0, `Speaking/Writing errors: ${errs.join('; ')}`);
      results.functional.speaking_writing_labels_and_ux = 'PASS';
      await ctx.close();
    }

    // 3. Review SRS explanation + Data 26-shard verifier + Mock Test lr40/lr200 & timer expiry
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      // Flashcards 10 words -> mark 1 word due -> Review SRS guide
      await pg.goto(baseUrl + '#/dictionary');
      await pg.waitForSelector('#res button.item');
      await pg.click('#res button.item >> nth=0');
      await pg.click('[data-act=addrev]');
      await pg.waitForTimeout(80);
      await pg.goto(baseUrl + '#/review');
      await pg.waitForSelector('[data-act=rstart]');
      await pg.click('[data-act=rstart][data-arg="all"]');
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');
      const revTxt = await pg.innerText('#main');
      assert(revTxt.includes('lùi bậc') && revTxt.includes('tăng bậc') && revTxt.includes('giãn ngày ôn'), 'Review SRS rules explanation text missing');
      if (await pg.locator('[data-act=rquizans]').count()) {
        await pg.click('[data-act=rquizans] >> nth=0');
      } else {
        await pg.fill('[data-in=rfill]', 'abandon');
        await pg.click('[data-act=rfillsub]');
      }
      await pg.waitForSelector('[data-rv-feedback]');
      await pg.click('[data-act=rcont]');
      await pg.waitForTimeout(80);

      // Data Dashboard 26-shard live verification
      await pg.goto(baseUrl + '#/data');
      await pg.waitForSelector('[data-act=datashards]');
      await pg.waitForFunction(() => {
        const el = document.querySelector('[data-stat-src="Từ vựng (chính)"]');
        return el && !['idle', 'loading'].includes(el.dataset.statStatus);
      }, { timeout: 8000 });
      const preShardTxt = await pg.innerText('[data-stat-src="Từ vựng (chính)"]');
      assert(preShardTxt.includes('theo manifest'), `Missing manifest disclosure before shard scan: ${preShardTxt}`);
      await pg.click('[data-act=datashards]');
      await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('26/26'), { timeout: 10000 });
      const postShardTxt = await pg.innerText('#main');
      assert(postShardTxt.includes('Shard lỗi: 0') && postShardTxt.includes('Thực tế đọc được: 2.454'), `Unexpected shard scan result: ${postShardTxt}`);

      // Mock Test lr40 Pause -> Resume -> Reload + lr200 build + Auto-submit on timer expiry
      const { listeningBody, manifestBody } = buildApprovedListeningFixture();
      await pg.route('**/data/manifest.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: manifestBody })
      );
      await pg.route('**/data/listening/listening-library*.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: listeningBody })
      );
      await pg.evaluate(async () => {
        if ('caches' in window) {
          const keys = await caches.keys();
          for (const k of keys) await caches.delete(k);
        }
      });
      await pg.goto(baseUrl + '#/mocktest');
      await pg.reload();
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('40 câu hỏi'));
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40, 'lr40 did not generate 40 questions');
      await pg.click('[data-act=ans][data-arg="0"]');
      await pg.click('[data-act=mpause]');
      await pg.waitForSelector('[data-act=mresume]');
      await pg.click('[data-act=mresume]');
      await pg.waitForTimeout(250);
      await pg.reload();
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 40, 'lr40 did not restore 40 questions after reload');

      // Simulate timer expiry -> auto-submit to review
      await pg.evaluate(async () => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const m = getSession('mocktest');
        m.elapsedMs = (m.limitSec + 5) * 1000;
        m.startedAt = Date.now() - 2000;
        setSession('mocktest', m);
      });
      await pg.reload();
      await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('Kết quả') || document.querySelectorAll('.opt.ok').length > 0, { timeout: 6000 });

      // Start lr200 cleanly -> 200 questions
      await pg.click('[data-act=mreset]');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Đầy đủ (200 câu)"]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('.qmap button');
      assert.equal(await pg.locator('.qmap button').count(), 200, 'lr200 did not generate 200 questions');

      assert.equal(errs.length, 0, `Review/Data/MockTest errors: ${errs.join('; ')}`);
      results.functional.review_data26_and_mocktest_40_200 = 'PASS';
      await ctx.close();
    }

    // 4. All 10 Required Responsive Viewports Check across key routes (zero overflow, footer present, touch targets >=44px)
    for (const [w, h] of REQUIRED_VIEWPORTS) {
      const vpKey = `${w}x${h}`;
      const ctx = await onboardedContext(browser, w, h);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));
      const issues = [];
      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main h1');
      if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
        await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
      }
      for (const rt of KEY_ROUTES) {
        await pg.evaluate(r => { location.hash = '#/' + r; }, rt);
        await pg.waitForTimeout(80);
        const chk = await pg.evaluate(() => ({
          ov: document.documentElement.scrollWidth - innerWidth,
          h1: !!document.querySelector('#main h1'),
          footerOk: (document.querySelector('.app-footer')?.innerText || '').includes('Vũ Nguyễn Hoàng Phúc'),
          small: [...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn,.rd-blank')].filter(e => {
            const rc = e.getBoundingClientRect();
            return rc.width && (rc.width < 43.5 || rc.height < 43.5);
          }).length
        }));
        if (!chk.h1) issues.push(`${rt}: missing h1`);
        if (chk.ov > 0) issues.push(`${rt}: overflow ${chk.ov}px`);
        if (!chk.footerOk) issues.push(`${rt}: footer missing author`);
        if (chk.small > 0) issues.push(`${rt}: ${chk.small} small touch targets`);
      }
      assert.equal(errs.length, 0, `${vpKey} errors: ${errs.join('; ')}`);
      assert.equal(issues.length, 0, `${vpKey} issues: ${issues.join('; ')}`);
      results.viewports[vpKey] = 'PASS';
      await ctx.close();
    }

    console.log('FINALIZATION_TESTS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
