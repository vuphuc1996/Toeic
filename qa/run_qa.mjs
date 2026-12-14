import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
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

const VPS = [
  [320, 740], [360, 800], [390, 844], [430, 932],
  [600, 900], [768, 1024], [820, 1180], [844, 390], [932, 430],
  [1024, 768], [1180, 820], [1366, 768], [1440, 900], [1920, 1080]
];
const ROUTES = 'welcome dashboard dictionary word flashcards review roadmap grammar listening reading speaking writing mocktest buddy settings data'.split(' ');

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/Toeic' || u.startsWith('/Toeic/')) u = u.slice(6) || '/';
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

function prof(w) {
  return w < 600 ? 'mobile' : w < 1024 ? 'tablet' : w < 1440 ? 'desktop' : 'large';
}

async function main() {
  fs.mkdirSync('qa/screenshots', { recursive: true });
  const { srv, port } = await startServer();
  const baseUrls = [
    `http://127.0.0.1:${port}/index.html`,
    `http://127.0.0.1:${port}/Toeic/index.html`
  ];
  const R = {};
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. Cross-viewport layout, overflow, touch target & Buddy geometry audit
    for (const [w, h] of VPS) {
      const k = `${w}x${h}`;
      const r = (R[k] = { profile: prof(w), issues: [], console_errors: [] });
      const errs = [];
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, deviceScaleFactor: 1 });
      const pg = await ctx.newPage();
      pg.on('pageerror', e => errs.push(String(e)));
      pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

      await pg.goto(baseUrls[0]);
      await pg.waitForSelector('#main h1');
      // First run must land on onboarding
      const obH1 = await pg.innerText('#main h1');
      assert(obH1.includes('Chào mừng'), `${k}: first run did not open onboarding, got ${obH1}`);
      if (w === 390 || w === 1366) await pg.screenshot({ path: `qa/screenshots/${k}-onboarding.png` });

      for (const rt of ROUTES) {
        await pg.evaluate(hash => { location.hash = '#/' + hash; }, rt);
        await pg.waitForTimeout(90);
        const o = await pg.evaluate(() => ({
          ov: document.documentElement.scrollWidth - innerWidth,
          h1: !!document.querySelector('#main h1'),
          cur: !!document.querySelector('[aria-current=page]'),
          clip: [...document.querySelectorAll('.btn,.chip,.nv:not([hidden]),.badge')].filter(e => e.offsetParent && getComputedStyle(e).overflow !== 'visible' && e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().width > 20).length,
          small: [...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn')].filter(e => { const rc = e.getBoundingClientRect(); return rc.width && (rc.width < 43.5 || rc.height < 43.5); }).length
        }));
        assert(o.h1, `${k} ${rt}: empty route`);
        if (o.ov > 0) r.issues.push(`${rt}: horizontal overflow ${o.ov}px`);
        if (!['word', 'welcome'].includes(rt) && !o.cur) r.issues.push(`${rt}: no active nav`);
        if (o.clip) r.issues.push(`${rt}: ${o.clip} clipped controls`);
        if (o.small) r.issues.push(`${rt}: ${o.small} targets <44px`);
      }

      // Dashboard L.R.W.S grid column check & screenshot
      await pg.evaluate(() => { location.hash = '#/dashboard'; });
      await pg.waitForTimeout(300);
      const gridCols = await pg.evaluate(() => getComputedStyle(document.querySelector('.eval-grid')).gridTemplateColumns.trim().split(/\s+/).length);
      if (w < 600) assert.equal(gridCols, 1, `${k}: mobile eval-grid should be 1 col, got ${gridCols}`);
      else if (w < 1024) assert.equal(gridCols, 2, `${k}: tablet eval-grid should be 2 cols, got ${gridCols}`);
      else assert.equal(gridCols, 4, `${k}: desktop eval-grid should be 4 cols, got ${gridCols}`);
      await pg.screenshot({ path: `qa/screenshots/${k}-dashboard.png` });
      if (w === 320 || w === 768 || w === 1366) {
        await pg.locator('.eval-grid').scrollIntoViewIfNeeded();
        await pg.waitForTimeout(100);
        await pg.screenshot({ path: `qa/screenshots/${k}-eval.png` });
      }

      // Dictionary mobile centered filter toggle check
      if (w < 600) {
        await pg.evaluate(() => { location.hash = '#/dictionary'; });
        await pg.waitForTimeout(220);
        const fCenter = await pg.evaluate(() => {
          const sum = document.querySelector('.filter-summary')?.getBoundingClientRect();
          const pill = document.querySelector('.filter-toggle-pill')?.getBoundingClientRect();
          if (!sum || !pill) return { ok: false };
          const sc = sum.left + sum.width / 2;
          const pc = pill.left + pill.width / 2;
          return { ok: Math.abs(sc - pc) <= 4 && pill.height >= 43.5, diff: Math.abs(sc - pc), h: pill.height };
        });
        assert(fCenter.ok, `${k}: filter toggle not centered or <44px: ${JSON.stringify(fCenter)}`);
        if (w === 390) {
          await pg.screenshot({ path: `qa/screenshots/${k}-dictionary.png` });
          await pg.click('.filter-summary');
          await pg.waitForTimeout(120);
          await pg.screenshot({ path: `qa/screenshots/${k}-dictionary-open.png` });
          await pg.click('.filter-summary');
        }
      }

      // Robot Buddy header (no '-' button!), geometry & Escape close
      await pg.click('.fab');
      await pg.waitForTimeout(180);
      const minCount = await pg.locator('.chat [data-a=min]').count();
      assert.equal(minCount, 0, `${k}: extra '-' minimize button still present in Buddy header!`);
      const c = await pg.evaluate(() => {
        const r = e => e.getBoundingClientRect();
        const ch = r(document.querySelector('.chat'));
        const x = r(document.querySelector('.chat [data-a=close]'));
        const f = r(document.querySelector('.chat form'));
        const n = document.querySelector('.bn');
        const nb = n && getComputedStyle(n).display !== 'none' ? r(n).top : innerHeight;
        return { inVp: ch.left >= 0 && ch.top >= 0 && ch.right <= innerWidth && ch.bottom <= innerHeight, close: x.left >= ch.left && x.right <= ch.right + 0.5 && x.top >= ch.top && x.bottom <= ch.bottom, form: f.bottom <= ch.bottom + 0.5 && f.top > ch.top, navOverlap: ch.bottom > nb + 0.5 };
      });
      r.chat = c;
      assert(c.inVp && c.close && c.form && !c.navOverlap, `${k}: bad chat geometry ${JSON.stringify(c)}`);
      await pg.fill('.chat input', 'thi thử');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      assert((await pg.locator('.chat .msg').count()) >= 3, `${k}: buddy did not reply`);
      await pg.keyboard.press('Escape');
      await pg.waitForTimeout(120);
      assert(await pg.locator('.chat').isHidden() && await pg.locator('.fab').isVisible(), `${k}: Escape close failed`);

      r.console_errors = errs.slice(0, 5);
      assert.equal(errs.length, 0, `${k}: console errors ${errs.slice(0, 3)}`);
      await ctx.close();
    }

    // 2. Functional & Behavioural QA on root & /Toeic/ subpath
    const B = {};
    for (let idx = 0; idx < baseUrls.length; idx++) {
      const url = baseUrls[idx];
      const label = idx === 0 ? 'root' : 'subpath_Toeic';
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const pg = await ctx.newPage();

      // Accessibility: viewport meta must allow zoom
      await pg.goto(url);
      await pg.waitForSelector('#main h1');
      const vpMeta = await pg.getAttribute('meta[name=viewport]', 'content');
      assert(!/maximum-scale=1|user-scalable=no/i.test(vpMeta || ''), `${label}: viewport blocks zoom: ${vpMeta}`);
      B[`${label}_viewport_zoom_enabled`] = true;

      // Onboarding first-run: space validation -> valid name + avatar -> Dashboard -> reload skips onboarding
      await pg.fill('#ob-name', '   ');
      await pg.click('[data-act=obstart]');
      await pg.waitForSelector('#ob-err:not([hidden])');
      await pg.fill('#ob-name', 'Minh Hoàng');
      await pg.click('[data-act=obavatar][data-arg=panda]');
      await pg.click('[data-act=obstart]');
      await pg.waitForSelector('.eval-grid');
      assert((await pg.innerText('#who')).includes('Minh Hoàng'), `${label}: header did not sync onboarded name`);
      await pg.reload();
      await pg.waitForSelector('.eval-grid');
      assert(!(await pg.innerText('#main')).includes('Chào mừng đến với TOEIC'), `${label}: onboarding reappeared after completion`);
      B[`${label}_onboarding_once`] = true;

      // PWA UI: Dashboard banner dismiss + Settings PWA card + Guide modal
      assert((await pg.locator('.pwa-banner').count()) === 1, `${label}: PWA dashboard banner missing`);
      await pg.click('[data-act=pwadismiss]');
      await pg.waitForTimeout(80);
      assert((await pg.locator('.pwa-banner').count()) === 0, `${label}: PWA banner did not dismiss`);
      await pg.goto(url + '#/settings');
      await pg.waitForSelector('.pwa-card');
      await pg.click('[data-act=pwainstall]');
      await pg.waitForSelector('dialog[open]');
      assert((await pg.innerText('dialog[open]')).includes('Hướng dẫn'), `${label}: PWA guide modal did not open`);
      await pg.click('dialog [data-v=ok]');
      B[`${label}_pwa_ui_and_guide`] = true;

      // Dashboard honest eval
      await pg.goto(url + '#/dashboard');
      await pg.waitForSelector('.eval-grid');
      const dashTxt = await pg.innerText('#main');
      assert(dashTxt.includes('Chưa đủ dữ liệu') && dashTxt.includes('Chưa hỗ trợ đánh giá tự động'), `${label}: dashboard honest evaluation missing`);
      B[`${label}_dashboard_eval`] = true;

      // Grammar Formula Redesign: grouped structures + color tokens + Vietnamese glossary
      await pg.goto(url + '#/grammar');
      await pg.waitForSelector('.gf-wrap');
      await pg.click('button.item:has-text("Thì hiện tại đơn")');
      await pg.waitForTimeout(100);
      const gfItems = await pg.locator('.gf-item').count();
      assert(gfItems >= 3, `${label}: present-simple should split 3 formulas, got ${gfItems}`);
      assert((await pg.locator('.gf-tok').count()) >= 3, `${label}: grammar color tokens missing`);
      assert((await pg.locator('.gf-legend-box').count()) === 1, `${label}: grammar glossary missing`);
      if (idx === 0) await pg.screenshot({ path: 'qa/screenshots/1366x768-grammar.png' });
      B[`${label}_grammar_formula_ui`] = true;

      // Reading Part 6 Interactive Blank Markers [1]-[4]
      await pg.goto(url + '#/reading');
      await pg.waitForSelector('.rd-blank');
      const blankCnt = await pg.locator('.rd-blank').count();
      assert(blankCnt === 4, `${label}: Part 6 should have 4 blank markers, got ${blankCnt}`);
      await pg.click('.rd-blank[data-arg="1"]');
      await pg.waitForTimeout(80);
      assert((await pg.getAttribute('.rd-blank[data-arg="1"]', 'aria-pressed')) === 'true', `${label}: blank [2] did not activate`);
      assert((await pg.getAttribute('#rd-q [data-act=rdqi][data-arg="1"]', 'aria-pressed')) === 'true', `${label}: clicking [2] did not jump to question 2`);
      await pg.click('[data-act=rdans][data-arg="0"]');
      await pg.click('[data-act=rdconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForTimeout(120);
      assert((await pg.locator('.rd-blank.ok, .rd-blank.bad').count()) === 4, `${label}: Part 6 markers did not update review status`);
      if (idx === 0) await pg.screenshot({ path: 'qa/screenshots/1366x768-reading-part6.png' });
      await pg.click('[data-act=rpart][data-arg="Part 7"]');
      await pg.waitForTimeout(100);
      assert((await pg.locator('.rd-blank').count()) === 0, `${label}: Part 7 should have zero blank markers`);
      B[`${label}_reading_part6_blanks`] = true;

      // Listening Directions sequence ON/OFF via ES module check
      const lisSeqCheck = await pg.evaluate(async () => {
        const mod = await import('./assets/js/modules/shared.js');
        const sample = {
          part: 'Part 1',
          segments: [
            { speaker: 'Narrator', text: 'He is reading a book.' },
            { speaker: 'Narrator', text: 'She is typing.' }
          ]
        };
        const on = mod.buildListeningAudioParts(sample, { includeDirections: true, includeExample: true }).map(x => x.text);
        const off = mod.buildListeningAudioParts(sample, { includeDirections: false, includeExample: true }).map(x => x.text);
        return {
          onHasPart: on[0] === 'Part One.',
          onHasDir: on[1] === 'Directions.',
          onHasEx: on.includes('Example.'),
          onHasCue: on.some(t => t.includes('Now listen to')),
          offSkipsDir: !off.includes('Directions.') && !off.includes('Example.') && off[0] === 'A.'
        };
      });
      assert(lisSeqCheck.onHasPart && lisSeqCheck.onHasDir && lisSeqCheck.onHasEx && lisSeqCheck.onHasCue && lisSeqCheck.offSkipsDir, `${label}: listening sequence failed: ${JSON.stringify(lisSeqCheck)}`);
      B[`${label}_listening_directions_seq`] = true;

      // Flashcards 10 cards + reload resume
      await pg.goto(url + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.click('[data-act=flip]');
      await pg.click('[data-act=fnext]');
      await pg.reload();
      await pg.waitForSelector('#main h1');
      await pg.goto(url + '#/flashcards');
      await pg.waitForTimeout(150);
      const fcTxt = await pg.innerText('#main');
      assert(fcTxt.includes('2 / 10') && fcTxt.includes('/ 10'), `${label}: flashcard resume failed`);
      B[`${label}_flashcard_10_resume`] = true;

      // Mock Test quiet Buddy mode & no pre-submit leak
      await pg.goto(url + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('[data-act=ans]');
      assert(await pg.locator('.fab.focus-dim').count() === 1, `${label}: Buddy not dimmed in Mock exam`);
      assert(await pg.locator('.buddy-bubble').isHidden(), `${label}: Buddy bubble leaked during Mock exam`);
      await pg.click('[data-act=ans][data-arg="0"]');
      assert((await pg.locator('.opt.ok').count()) === 0, `${label}: answer leaked before confirm`);
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForTimeout(150);
      assert((await pg.locator('.opt.ok').count()) === 1, `${label}: answer not revealed after confirm`);
      B[`${label}_mocktest_quiet_and_flow`] = true;

      // Buddy Learning Report & Identity
      await pg.goto(url + '#/buddy');
      await pg.waitForSelector('.buddy-report');
      await pg.waitForTimeout(320);
      assert((await pg.locator('.nv[data-r=buddy][aria-current=page]').count()) === 1, `${label}: buddy nav not marked current`);
      if (idx === 0) await pg.screenshot({ path: `qa/screenshots/1366x768-buddy-report.png` });
      await pg.click('.fab');
      await pg.waitForTimeout(120);
      await pg.fill('.chat input', 'ai tạo ra bạn');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      assert((await pg.innerText('.chat .conv')).includes('Vũ Nguyễn Hoàng Phúc'), `${label}: buddy identity missing`);
      await pg.click('.chat [data-a=close]');
      B[`${label}_buddy_report_and_identity`] = true;

      // Offline SW verification under /Toeic/
      if (label === 'subpath_Toeic') {
        await pg.evaluate(async () => {
          if (!('serviceWorker' in navigator)) return;
          const reg = await navigator.serviceWorker.ready;
          if (!navigator.serviceWorker.controller && reg.active) await new Promise(r => setTimeout(r, 250));
        });
        const cdp = await ctx.newCDPSession(pg);
        await ctx.setOffline(true);
        for (let attempt = 0; attempt < 3; attempt++) {
          await cdp.send('Network.clearBrowserCache');
          await pg.reload({ waitUntil: 'domcontentloaded' });
          await pg.waitForSelector('#main h1', { timeout: 5000 });
          assert((await pg.innerText('#main')).trim().length > 0, `offline /Toeic/ blank on attempt ${attempt + 1}`);
        }
        await ctx.setOffline(false);
        B['subpath_Toeic_offline_no_http_cache'] = true;
      }

      await ctx.close();
    }

    // 3. iOS Safari PWA guide modal check + screenshot
    const iosCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
    });
    const iosPg = await iosCtx.newPage();
    await iosPg.goto(baseUrls[0]);
    await iosPg.waitForSelector('[data-act=obstart]');
    await iosPg.click('[data-act=obstart]');
    await iosPg.waitForSelector('.pwa-banner');
    await iosPg.click('[data-act=pwainstall]');
    await iosPg.waitForSelector('dialog[open] .pwa-steps');
    await iosPg.waitForTimeout(160);
    await iosPg.screenshot({ path: 'qa/screenshots/390x844-pwa-ios.png' });
    B['ios_safari_pwa_guide_modal'] = true;
    await iosCtx.close();

    // 4. Legacy User Non-Destructive Protection Check
    const legCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await legCtx.addInitScript(() => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'Anh Tuấn', avatar: 'owl', size: 100, buddy: true, anim: true }));
        sessionStorage.setItem('seeded', '1');
      }
    });
    const legPg = await legCtx.newPage();
    await legPg.goto(baseUrls[0]);
    await legPg.waitForSelector('.eval-grid');
    assert((await legPg.innerText('#who')).includes('Anh Tuấn'), 'Legacy user name altered or sent to onboarding!');
    B['legacy_user_protected'] = true;
    await legCtx.close();

    await browser.close();
    R.behaviours = B;
    fs.writeFileSync('qa/report.json', JSON.stringify(R, null, 2));
    const allIssues = Object.entries(R).filter(([k]) => k.includes('x')).flatMap(([k, v]) => (v.issues || []).map(x => `${k}: ${x}`));
    const vpKeys = Object.keys(R).filter(k => k.includes('x'));
    const mdLines = [
      '# QA Report (Node Playwright)',
      '',
      `- Server port: ${port}`,
      `- Viewports checked: ${vpKeys.length}`,
      `- Routes per viewport: ${ROUTES.length}`,
      '',
      '## Behaviours',
      ...Object.entries(B).map(([k, v]) => `- \`${k}\`: ${v ? 'PASS' : 'FAIL'}`)
    ];
    if (allIssues.length) {
      mdLines.push('', '## Issues (FAIL)', ...allIssues.map(i => `- ${i}`));
    }
    fs.writeFileSync('qa/REPORT_LATEST.md', mdLines.join('\n') + '\n');
    assert.equal(allIssues.length, 0, `UI QA failed with ${allIssues.length} issue(s): ${allIssues.slice(0, 5).join('; ')}`);
    console.log('QA_COMPLETE', JSON.stringify(B, null, 2));
  } finally {
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
