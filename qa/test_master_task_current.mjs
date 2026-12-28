// Current-baseline successor to qa/test_master_task.mjs:
// Preserves Flashcards, multi-source Review Bank + Unified Review + Buddy Intelligence + SW r21 + responsive audit,
// updated to intercept descriptor-resolved Listening endpoints (`listening-library*.json*`) and support `--in-memory-manifest`.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const IN_MEMORY_MANIFEST = process.argv.includes('--in-memory-manifest');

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

function buildInMemoryManifest() {
  const raw = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const prodSha1 = crypto.createHash('sha1').update(fs.readFileSync('data/listening/listening-library-2.96.7.json')).digest('hex');
  return JSON.stringify({
    ...raw,
    version: '2.96.6',
    listeningDataset: {
      revision: '2.96.7',
      path: 'data/listening/listening-library-2.96.7.json',
      legacyRevision: '2.96.6',
      legacyPath: 'data/listening/listening-library.json'
    },
    integrity: { ...raw.integrity, 'data/listening/listening-library-2.96.7.json': prodSha1 }
  });
}

function buildApprovedVersionedListeningFixture() {
  const raw = JSON.parse(fs.readFileSync('data/listening/listening-library-2.96.7.json', 'utf8'));
  return JSON.stringify({
    ...raw,
    listening: (raw.listening || []).map(it =>
      it?.editorialStatus === 'reserve-pending-independent-review' ? it : { ...it, editorialStatus: 'approved' }
    )
  });
}

async function attachDescriptorRoutes(ctx, manifestStr, approvedBody) {
  const approvedSha1 = crypto.createHash('sha1').update(approvedBody).digest('hex');
  const mObj = JSON.parse(manifestStr);
  mObj.integrity['data/listening/listening-library-2.96.7.json'] = approvedSha1;
  mObj.integrity['data/listening/listening-library.json'] = approvedSha1;
  await ctx.route('**/data/manifest.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mObj) }));
  await ctx.route('**/data/listening/listening-library*.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: approvedBody }));
}

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

async function onboardedContext(browser, width = 1366, height = 768) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('mt_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Master QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('mt_onb', '1');
    }
  });
  return ctx;
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const results = {};
  const baseManifest = IN_MEMORY_MANIFEST ? buildInMemoryManifest() : fs.readFileSync('data/manifest.json', 'utf8');
  const approvedBody = buildApprovedVersionedListeningFixture();

  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // A. Progressive Flashcards + Wrong-Must-Retry + Reload + Fill Norm + Buddy Non-Leak + Summary Card
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      if (IN_MEMORY_MANIFEST) {
        await ctx.route('**/data/manifest.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: baseManifest }));
      }
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('[data-act=fnext]');

      const w1Study = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return { flow: f.flow, len: f.items.length, meaningOpen: f.items[0].meaningOpen, hasMeaningPanel: !!document.querySelector('[data-fc-meaning]') };
      });
      assert.equal(w1Study.flow, 'progressive');
      assert.equal(w1Study.len, 10);
      assert.equal(w1Study.meaningOpen, false);
      assert.equal(w1Study.hasMeaningPanel, false);
      assert((await pg.innerText('#main')).includes('Từ 1 / 10'));

      await pg.click('[data-act=fnext]');
      await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');
      const firstInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const it = f.items[f.i].quiz;
        return { mode: it.mode, word: it.word, ansIdx: it.answerIndex, perm: it.perm };
      });
      if (firstInfo.mode === 'fill') {
        await pg.fill('[data-in=ffill]', 'wrongwordxyz');
        await pg.click('[data-act=ffillsub]');
      } else {
        await pg.click(`[data-act=fquizans][data-arg="${firstInfo.perm.findIndex(oi => oi !== firstInfo.ansIdx)}"]`);
      }
      await pg.waitForSelector('[data-quiz-feedback]');
      const fbWrongTxt = await pg.innerText('[data-quiz-feedback]');
      assert(fbWrongTxt.includes('Chưa đúng') && fbWrongTxt.includes('làm lại'));

      await pg.reload();
      await pg.waitForSelector('[data-quiz-feedback]');
      const afterReload = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const slot = f.items[f.i];
        return { i: f.i, wrongCount: slot.quiz.wrongCount, firstWrong: f.stats.firstWrong, answered: slot.quiz.answered };
      });
      assert.equal(afterReload.i, 0);
      assert.equal(afterReload.wrongCount, 1);
      assert.equal(afterReload.firstWrong, 1);
      assert.equal(afterReload.answered, true);
      await pg.click('[data-act=fqcont]');

      await pg.click('.fab');
      await pg.waitForSelector('.chat input');
      await pg.fill('.chat input', 'giải thích từ này');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      const curAnsWord = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[0].quiz;
        return { word: q.word, meaning: q.meaning };
      });
      const buddyChatTxt = await pg.innerText('.chat .conv');
      assert(!buddyChatTxt.toLowerCase().includes(curAnsWord.word.toLowerCase()));
      assert(!buddyChatTxt.toLowerCase().includes(curAnsWord.meaning.toLowerCase()));
      await pg.click('.chat [data-a=close]');

      const w1RetryInfo = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const q = getSession('flashcards').items[0].quiz;
        return { mode: q.mode, word: q.word, ansIdx: q.answerIndex, perm: q.perm };
      });
      if (w1RetryInfo.mode === 'fill') {
        await pg.fill('[data-in=ffill]', w1RetryInfo.word);
        await pg.click('[data-act=ffillsub]');
      } else {
        await pg.click(`[data-act=fquizans][data-arg="${w1RetryInfo.perm.indexOf(w1RetryInfo.ansIdx)}"]`);
      }
      await pg.waitForSelector('[data-act=fqcont]');
      await pg.click('[data-act=fqcont]');

      const fillSeed = await pg.evaluate(async () => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const fixture = { box: 4, seen: 4, right: 3, wrong: 0, lastResult: 1 };
        for (let idx = 1; idx < f.items.length; idx++) {
          const slot = f.items[idx];
          const count = (String(slot?.word || '').match(/[a-zA-Z]/g) || []).length;
          if (count >= 4 && !!String(slot?.meaning || '').trim()) {
            slot.srsBefore = { ...fixture };
            setSession('flashcards', f);
            return { seeded: true, targetIndex: idx, word: slot.word };
          }
        }
        return { seeded: false };
      });
      assert(fillSeed.seeded);

      let checkedFillNorm = false;
      for (let i = 1; i < 10; i++) {
        await pg.waitForSelector('[data-act=fnext]');
        await pg.click('[data-act=fnext]');
        await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');
        const qInfo = await pg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          const it = f.items[f.i].quiz;
          return { mode: it.mode, word: it.word, ansIdx: it.answerIndex, perm: it.perm };
        });
        if (qInfo.mode === 'fill') {
          const isNormCheck = i === fillSeed.targetIndex || !checkedFillNorm;
          await pg.fill('[data-in=ffill]', isNormCheck ? `  ${qInfo.word.toUpperCase()}  ` : qInfo.word);
          await pg.click('[data-act=ffillsub]');
          await pg.waitForSelector('[data-act=fqcont]');
          if (isNormCheck) checkedFillNorm = true;
          await pg.click('[data-act=fqcont]');
        } else {
          await pg.click(`[data-act=fquizans][data-arg="${qInfo.perm.indexOf(qInfo.ansIdx)}"]`);
          await pg.waitForSelector('[data-act=fqcont]');
          await pg.click('[data-act=fqcont]');
        }
      }
      await pg.waitForSelector('.summary-card');
      const sumTxt = await pg.innerText('.summary-card');
      assert(sumTxt.includes('Đúng độc lập lần 1') && sumTxt.includes('9'));
      assert(sumTxt.includes('Sai lần 1 · Đã sửa đúng') && sumTxt.includes('1 sai · 1 sửa'));
      assert(checkedFillNorm);

      await pg.setViewportSize({ width: 320, height: 740 });
      await pg.waitForTimeout(80);
      assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      assert.equal(errs.length, 0, `Flashcards errors: ${errs.join('; ')}`);
      results.flashcards_10word_quiz_retry_reload_summary = 'PASS';
      await ctx.close();
    }

    // B. Multi-source Review Bank (Grammar + Descriptor-Resolved 2.96.7 Listening + Reading + MockTest) + Unified Review + SRS Identity
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      await attachDescriptorRoutes(ctx, baseManifest, approvedBody);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      // 1) Grammar lesson
      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gram-quiz [data-act=gans]');
      const gramTarget = await pg.evaluate(async () => {
        const { grammarLessons } = await import('./assets/js/data/loader.js');
        const l0 = (await grammarLessons())[0];
        const q0 = (l0.questions || l0.exercises)[0];
        return { lid: l0.id, title: l0.title, wrongCi: [0, 1, 2, 3].find(i => i !== q0.answerIndex), q1RightCi: (l0.questions || l0.exercises)[1]?.answerIndex ?? 0 };
      });
      await pg.click(`[data-act=gans][data-arg="${gramTarget.lid}:0:${gramTarget.wrongCi}"]`);
      await pg.click(`[data-act=gans][data-arg="${gramTarget.lid}:1:${gramTarget.q1RightCi}"]`);
      await pg.click('[data-act=gdone]');
      await pg.waitForTimeout(100);

      // 2) Listening Part 1 wrong answer using descriptor-resolved 2.96.7 dataset
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('[data-act=lans]');
      const lisWrongCi = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const lis = await loader.listeningLibrary();
        const info = loader.getActiveListeningDatasetInfo();
        const p1 = lis.find(x => x.part === 'Part 1');
        return { ci: [0, 1, 2, 3].find(i => i !== p1.questions[0].answerIndex), rev: info.revision };
      });
      assert.equal(lisWrongCi.rev, '2.96.7');
      await pg.click(`[data-act=lans][data-arg="${lisWrongCi.ci}"]`);
      await pg.click('[data-act=lconfirm]');
      await pg.waitForTimeout(100);

      // 3) Reading
      await pg.goto(baseUrl + '#/reading');
      await pg.waitForSelector('[data-act=rdans]');
      await pg.click('[data-act=rdans][data-arg="0"]');
      await pg.click('[data-act=rdconfirm]');
      if (await pg.locator('dialog [data-v=ok]').count()) await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('#rd-q .opt.ok,#rd-q .opt.bad', { timeout: 3000 });
      await pg.waitForTimeout(100);

      // 4) Mock Test lr40 + SRS identity + Review Bank
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode]');
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('[data-act=ans]');
      await pg.click('[data-act=ans][data-arg="0"]');
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.opt.ok', { timeout: 3000 });

      const bankCheck = await pg.evaluate(async () => {
        const { getQuestionReviewBank, questionReviewStats } = await import('./assets/js/modules/review-bank.js');
        const { loadProgress, writeProgress, vocabPool } = await import('./assets/js/data/progress.js');
        const p = await loadProgress();
        const pool = await vocabPool();
        const masterWord = pool[10];
        p.words[masterWord.id] = { box: 6, seen: 5, right: 5, wrong: 0, last: Date.now() - 10 * 86400000, due: Date.now() + 50 * 86400000 };
        p.mockWrong = { ...(p.mockWrong || {}), qa_test_wrong_key: Date.now() };
        await writeProgress(p);
        const reloadedP = await loadProgress();
        const bank = getQuestionReviewBank();
        const kinds = new Set(Object.values(bank.items).map(x => x.kind));
        return {
          hasGrammar: kinds.has('grammar'),
          hasListening: kinds.has('listening'),
          hasReading: kinds.has('reading') || kinds.has('part5'),
          hasSpeakingOrWriting: kinds.has('speaking') || kinds.has('writing'),
          mockWrongPreserved: !!reloadedP.mockWrong?.qa_test_wrong_key,
          masterSrsIdPreserved: reloadedP.words[masterWord.id]?.box === 6 && reloadedP.words[masterWord.id]?.seen === 5,
          stats: questionReviewStats()
        };
      });
      assert(bankCheck.hasGrammar && bankCheck.hasListening && bankCheck.hasReading);
      assert.equal(bankCheck.hasSpeakingOrWriting, false);
      assert.equal(bankCheck.mockWrongPreserved, true);
      assert.equal(bankCheck.masterSrsIdPreserved, true);

      // 5) Unified Review Engine
      await pg.goto(baseUrl + '#/review');
      await pg.reload();
      await pg.waitForSelector('[data-act=rstart][data-arg="all"]');
      await pg.click('[data-act=rstart][data-arg="all"]');
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');
      const queueAudit = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const p1 = r.queue.find(x => x.isPart1);
        return {
          len: r.queue.length,
          tier0: r.queue[0]?.tier,
          hasTier4: r.queue.some(x => x.tier === 4),
          p1Unshuffled: p1 ? p1.perm.every((v, i) => v === i) : 'no-p1',
          perms: r.queue.map(x => x.perm)
        };
      });
      assert(queueAudit.len >= 3);
      assert.equal(queueAudit.tier0, 1);
      assert.equal(queueAudit.hasTier4, true);
      if (queueAudit.p1Unshuffled !== 'no-p1') assert.equal(queueAudit.p1Unshuffled, true);

      await pg.reload();
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');
      const permAfterReload = await pg.evaluate(async () => (await import('./assets/js/modules/sessions.js')).getSession('review').queue.map(x => x.perm));
      assert.deepEqual(permAfterReload, queueAudit.perms);

      let rvSteps = 0, provokedWrong = false;
      while (rvSteps < 30) {
        const st = await pg.evaluate(async () => {
          const r = (await import('./assets/js/modules/sessions.js')).getSession('review');
          if (r.state === 'completed') return { done: true };
          const it = r.queue[r.cursor];
          return { done: false, mode: it.mode || 'abcd', word: it.word, ansIdx: it.answerIndex, perm: it.perm };
        });
        if (st.done) break;
        if (st.mode === 'fill') {
          await pg.fill('[data-in=rfill]', !provokedWrong ? 'wrongfill' : st.word);
          await pg.click('[data-act=rfillsub]');
          provokedWrong = true;
        } else {
          const targetIdx = !provokedWrong ? st.perm.findIndex(oi => oi !== st.ansIdx) : st.perm.indexOf(st.ansIdx);
          provokedWrong = true;
          await pg.click(`[data-act=rquizans][data-arg="${targetIdx}"]`);
        }
        await pg.waitForSelector('[data-act=rcont]');
        await pg.click('[data-act=rcont]');
        rvSteps++;
      }
      await pg.waitForSelector('.summary-card');
      const rvSumTxt = await pg.innerText('.summary-card');
      assert(rvSumTxt.includes('Hoàn thành phiên Ôn tập tổng hợp') && rvSumTxt.includes('Đã làm lại & sửa đúng'));

      // 6) Buddy Intelligence
      await pg.goto(baseUrl + '#/buddy');
      await pg.waitForSelector('.buddy-report');
      const budTxt = await pg.innerText('.buddy-report');
      assert(budTxt.includes(gramTarget.title) && budTxt.includes('Phục hồi sai:'));
      assert((await pg.innerText('.buddy-acc-sum')).includes('20 sự kiện đã có handler'));
      await pg.click('.fab');
      await pg.waitForSelector('.chat input');
      await pg.fill('.chat input', 'ngữ pháp yếu');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      assert((await pg.innerText('.chat .conv')).includes(gramTarget.title));
      await pg.click('.chat [data-a=close]');
      await pg.click(`.buddy-report [data-act=opengram][data-arg="${gramTarget.lid}"]`);
      await pg.waitForFunction(() => location.hash.includes('#/grammar'));
      await pg.waitForTimeout(150);
      assert((await pg.innerText('#main')).includes(gramTarget.title));

      assert.equal(errs.length, 0, `Unified Review/Buddy errors: ${errs.join('; ')}`);
      results.unified_review_mockwrong_and_buddy_intelligence = 'PASS';
      await ctx.close();
    }

    // C. Service Worker r21 + Responsive viewport audit
    {
      const swTxt = fs.readFileSync('sw.js', 'utf8');
      assert(swTxt.includes('toeic-workspace-shell-v2.96.18-r21'));
      assert(swTxt.includes('./assets/js/modules/review-bank.js'));
      assert(swTxt.includes('./assets/js/modules/grammar-overrides.js'));
      assert(swTxt.includes('./assets/js/ui/loading.js'));
      for (const [w, h] of [[320, 740], [390, 844], [768, 1024], [1366, 768]]) {
        const ctx = await onboardedContext(browser, w, h);
        const pg = await ctx.newPage();
        await pg.goto(baseUrl + '#/buddy');
        await pg.waitForSelector('.buddy-report');
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        const chk = await pg.evaluate(() => ({
          ov: document.documentElement.scrollWidth - innerWidth,
          small: [...document.querySelectorAll('#main .btn,#main .chip')].filter(e => {
            const rc = e.getBoundingClientRect();
            return rc.width && (rc.width < 43.5 || rc.height < 43.5);
          }).length
        }));
        assert.equal(chk.ov, 0, `Horizontal overflow at ${w}x${h}`);
        assert.equal(chk.small, 0, `Small touch target at ${w}x${h}`);
        await ctx.close();
      }
      results.sw_r21_and_responsive_audit = 'PASS';
    }

    console.log('MASTER_TASK_CURRENT_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
