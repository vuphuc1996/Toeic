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

const VPS = [
  [320, 740], [360, 800], [375, 812], [390, 844], [430, 932],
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

function buildApprovedListeningFixtures() {
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const lsRel = manifest.listeningDataset?.path || 'data/listening/listening-library-2.96.8.json';
  const raw = JSON.parse(fs.readFileSync(lsRel, 'utf8'));
  const listeningBody = JSON.stringify({
    ...raw,
    listening: (raw.listening || []).map(it =>
      it?.editorialStatus === 'reserve-pending-independent-review' || it?.editorialStatus === 'archived-duplicate'
        ? it
        : { ...it, editorialStatus: 'approved' }
    )
  });
  const lsSha1 = crypto.createHash('sha1').update(listeningBody, 'utf8').digest('hex');
  manifest.integrity[lsRel] = lsSha1;
  return {
    listeningBody,
    manifestBody: JSON.stringify(manifest)
  };
}

async function main() {
  fs.mkdirSync('qa/screenshots', { recursive: true });
  const { srv, port } = await startServer();
  const baseUrls = [
    `http://127.0.0.1:${port}/index.html`,
    `http://127.0.0.1:${port}/Toeic/index.html`
  ];
  const R = {};
  const B = {};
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
      if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
        await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
      }
      // First run must land on onboarding with full-screen blur overlay & background lock
      const obH1 = await pg.innerText('#main h1');
      assert(obH1.includes('Chào mừng'), `${k}: first run did not open onboarding, got ${obH1}`);
      const obCheck = await pg.evaluate(() => ({
        hasClass: document.documentElement.classList.contains('onboarding-open'),
        hasOverlay: !!document.querySelector('.onboard-overlay'),
        hdrInert: document.querySelector('.hdr')?.hasAttribute('inert') === true,
        fabHidden: document.querySelector('.fab') ? getComputedStyle(document.querySelector('.fab')).display === 'none' : true,
        bnHidden: document.querySelector('.bn') ? getComputedStyle(document.querySelector('.bn')).display === 'none' : true
      }));
      assert(obCheck.hasClass && obCheck.hasOverlay && obCheck.hdrInert && obCheck.fabHidden && obCheck.bnHidden, `${k}: onboarding overlay/lock failed: ${JSON.stringify(obCheck)}`);
      if (w === 390 || w === 1366) await pg.screenshot({ path: `qa/screenshots/${k}-onboarding.png` });

      for (const rt of ROUTES) {
        await pg.evaluate(hash => { location.hash = '#/' + hash; }, rt);
        await pg.waitForTimeout(90);
        const o = await pg.evaluate(() => ({
          ov: document.documentElement.scrollWidth - innerWidth,
          h1: !!document.querySelector('#main h1'),
          cur: !!document.querySelector('[aria-current=page]'),
          clip: [...document.querySelectorAll('.btn,.chip,.nv:not([hidden]),.badge')].filter(e => e.offsetParent && getComputedStyle(e).overflow !== 'visible' && e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().width > 20).length,
          small: [...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn,.rd-blank')].filter(e => { const rc = e.getBoundingClientRect(); return rc.width && (rc.width < 43.5 || rc.height < 43.5); }).length
        }));
        assert(o.h1, `${k} ${rt}: empty route`);
        if (o.ov > 0) r.issues.push(`${rt}: horizontal overflow ${o.ov}px`);
        if (!['word', 'welcome'].includes(rt) && !o.cur) r.issues.push(`${rt}: no active nav`);
        if (o.clip) r.issues.push(`${rt}: ${o.clip} clipped controls`);
        if (o.small) r.issues.push(`${rt}: ${o.small} targets <44px`);
      }

      // Dashboard L.R.W.S two-group grid column check & screenshots
      await pg.evaluate(() => { location.hash = '#/dashboard'; });
      await pg.waitForTimeout(300);
      const evalCols = await pg.evaluate(() => {
        const g1 = document.querySelector('[data-eval-group="graded"] .eval-grid-2');
        const g2 = document.querySelector('[data-eval-group="practice"] .eval-grid-2');
        if (!g1 || !g2) return { c1: 0, c2: 0 };
        return {
          c1: getComputedStyle(g1).gridTemplateColumns.trim().split(/\s+/).length,
          c2: getComputedStyle(g2).gridTemplateColumns.trim().split(/\s+/).length
        };
      });
      if (w < 600) assert(evalCols.c1 === 1 && evalCols.c2 === 1, `${k}: mobile eval groups should be 1 col, got ${JSON.stringify(evalCols)}`);
      else assert(evalCols.c1 === 2 && evalCols.c2 === 2, `${k}: >=600 eval groups should be 2 cols, got ${JSON.stringify(evalCols)}`);

      await pg.screenshot({ path: `qa/screenshots/${k}-dashboard.png` });
      if (w === 320 || w === 375 || w === 768 || w === 1366) {
        await pg.locator('.eval-groups').scrollIntoViewIfNeeded();
        await pg.waitForTimeout(100);
        await pg.screenshot({ path: `qa/screenshots/${k}-eval.png` });
      }

      // Dictionary mobile centered filter toggle & Reading/Mock screenshots on 390px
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

      // Robot Buddy header, geometry, non-overlap & Escape close
      await pg.evaluate(() => { location.hash = '#/dashboard'; });
      await pg.waitForTimeout(120);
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
    for (let idx = 0; idx < baseUrls.length; idx++) {
      const url = baseUrls[idx];
      const label = idx === 0 ? 'root' : 'subpath_Toeic';
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const { listeningBody, manifestBody } = buildApprovedListeningFixtures();
      await ctx.route('**/data/manifest.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: manifestBody })
      );
      await ctx.route('**/data/listening/listening-library*.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: listeningBody })
      );
      const pg = await ctx.newPage();

      // Best-effort fixed-scale & zoom restriction check (single viewport meta + zero in-app zoom + gesture/wheel/keydown/pinch guards)
      await pg.goto(url);
      await pg.waitForSelector('#main h1');
      const zoomInfo = await pg.evaluate(() => {
        const vpEls = [...document.querySelectorAll('meta[name=viewport]')];
        const vp = vpEls[0]?.getAttribute('content') || '';
        const kEq = new KeyboardEvent('keydown', { key: '=', code: 'Equal', ctrlKey: true, cancelable: true });
        const kMin = new KeyboardEvent('keydown', { key: '-', code: 'Minus', ctrlKey: true, cancelable: true });
        const kZero = new KeyboardEvent('keydown', { key: '0', code: 'Digit0', metaKey: true, cancelable: true });
        document.dispatchEvent(kEq);
        document.dispatchEvent(kMin);
        document.dispatchEvent(kZero);
        const wZoom = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, cancelable: true });
        const wNorm = new WheelEvent('wheel', { deltaY: 100, ctrlKey: false, cancelable: true });
        document.dispatchEvent(wZoom);
        document.dispatchEvent(wNorm);
        const gEvt = new Event('gesturestart', { cancelable: true });
        document.dispatchEvent(gEvt);
        const mkTouchEvent = (type, count) => {
          const ev = new Event(type, { cancelable: true });
          Object.defineProperty(ev, 'touches', { value: Array.from({ length: count }, (_, i) => ({ identifier: i })) });
          return ev;
        };
        const tPinch = mkTouchEvent('touchstart', 2);
        const tSingle = mkTouchEvent('touchmove', 1);
        document.dispatchEvent(tPinch);
        document.dispatchEvent(tSingle);
        const htmlTA = getComputedStyle(document.documentElement).touchAction;
        const bodyTA = getComputedStyle(document.body).touchAction;
        return {
          vpSingleTag: vpEls.length === 1,
          vpHasMin1: /minimum-scale=1/i.test(vp),
          vpHasMax1: /maximum-scale=1/i.test(vp),
          vpNoUserScale: /user-scalable=no/i.test(vp),
          vpFitCover: /viewport-fit=cover/i.test(vp),
          fixedRootFont: document.documentElement.style.fontSize === '100%',
          noInAppZoomUi: document.querySelectorAll('[data-act=size]').length === 0,
          keyPlusBlocked: kEq.defaultPrevented,
          keyMinusBlocked: kMin.defaultPrevented,
          keyZeroBlocked: kZero.defaultPrevented,
          wheelZoomBlocked: wZoom.defaultPrevented,
          normalWheelAllowed: !wNorm.defaultPrevented,
          gestureBlocked: gEvt.defaultPrevented,
          multiTouchPinchBlocked: tPinch.defaultPrevented,
          singleTouchAllowed: !tSingle.defaultPrevented,
          touchActionNotNone: htmlTA !== 'none' && bodyTA !== 'none'
        };
      });
      assert(Object.values(zoomInfo).every(Boolean), `${label}: best-effort zoom policy failed: ${JSON.stringify(zoomInfo)}`);
      B[`${label}_best_effort_zoom_policy_verified`] = true;

      // Onboarding first-run: space validation -> valid name + avatar -> Dashboard -> reload skips onboarding
      await pg.fill('#ob-name', '   ');
      await pg.click('[data-act=obstart]');
      await pg.waitForSelector('#ob-err:not([hidden])');
      await pg.fill('#ob-name', 'Minh Hoàng');
      await pg.click('[data-act=obavatar][data-arg=panda]');
      await pg.click('[data-act=obstart]');
      await pg.waitForSelector('[data-eval-group="graded"]');
      assert((await pg.innerText('#who')).includes('Minh Hoàng'), `${label}: header did not sync onboarded name`);
      const postOb = await pg.evaluate(() => ({
        hasClass: document.documentElement.classList.contains('onboarding-open'),
        hdrInert: document.querySelector('.hdr')?.hasAttribute('inert') === true
      }));
      assert(!postOb.hasClass && !postOb.hdrInert, `${label}: onboarding lock remained active after completion`);
      await pg.reload();
      await pg.waitForSelector('[data-eval-group="graded"]');
      assert(!(await pg.innerText('#main')).includes('Chào mừng đến với TOEIC'), `${label}: onboarding reappeared after completion`);
      B[`${label}_onboarding_once`] = true;

      // PWA UI: Dashboard install card must be removed; Settings PWA guide modal works
      assert((await pg.locator('.pwa-banner').count()) === 0, `${label}: PWA banner must not appear on Dashboard`);
      await pg.goto(url + '#/settings');
      await pg.waitForSelector('.pwa-card');
      await pg.click('[data-act=pwainstall]');
      await pg.waitForSelector('dialog[open]');
      const modalLock = await pg.evaluate(() => ({
        locked: document.documentElement.classList.contains('lock'),
        mainInert: document.getElementById('main')?.hasAttribute('inert') === true,
        txt: document.querySelector('dialog[open]')?.innerText || ''
      }));
      assert(modalLock.locked && modalLock.mainInert && modalLock.txt.includes('Hướng dẫn'), `${label}: PWA guide modal lock/inert failed`);
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
      assert(!(await pg.evaluate(() => document.documentElement.classList.contains('lock'))), `${label}: html.lock did not clear on modal close`);
      B[`${label}_pwa_ui_and_guide`] = true;

      // Dashboard honest L.R.W.S separation + pure Reading check
      await pg.goto(url + '#/dashboard');
      await pg.waitForSelector('[data-eval-group="graded"]');
      const dashTxt = await pg.innerText('#main');
      assert(dashTxt.includes('Bài có chấm điểm (L · R)') && dashTxt.includes('Bài tự luyện (W · S)') && dashTxt.includes('Không chấm điểm tự động') && dashTxt.includes('tham khảo'), `${label}: dashboard honest evaluation grouping missing`);
      const evalLogic = await pg.evaluate(async () => {
        const mod = await import('./assets/js/data/evaluation.js');
        const onlyGramAndMock = mod.computeEvaluation({
          listeningScore: { l1: { correct: 3, total: 3 }, l2: { correct: 3, total: 3 } },
          readingScore: {},
          grammarScore: { g1: { correct: 3, total: 3 }, g2: { correct: 3, total: 3 } },
          mockHistory: [{ good: 18, total: 20 }, { good: 19, total: 20 }]
        }, {});
        const withPureRead = mod.computeEvaluation({
          listeningScore: { l1: { correct: 3, total: 3 }, l2: { correct: 3, total: 3 } },
          readingScore: { r1: { correct: 3, total: 4 }, r2: { correct: 4, total: 4 } },
          grammarScore: { g1: { correct: 3, total: 3 } },
          mockHistory: []
        }, {});
        return {
          pureRNullWhenNoReading: onlyGramAndMock.skills.R === null,
          gramCountPreserved: onlyGramAndMock.details.R.grammarCount === 2,
          mockCountPreserved: onlyGramAndMock.details.R.mockCount === 2,
          pureRComputed: typeof withPureRead.skills.R === 'number' && withPureRead.details.R.correct === 7 && withPureRead.details.R.wrong === 1,
          wStatusZero: onlyGramAndMock.status.W.label === 'Chưa có dữ liệu luyện tập',
          sStatusZero: onlyGramAndMock.status.S.label === 'Chưa có dữ liệu luyện tập'
        };
      });
      assert(Object.values(evalLogic).every(Boolean), `${label}: evaluation separation check failed: ${JSON.stringify(evalLogic)}`);
      B[`${label}_dashboard_eval`] = true;

      // Scroll Reset on Route Transition Check (B4)
      await pg.evaluate(() => window.scrollTo(0, 420));
      await pg.evaluate(() => { location.hash = '#/grammar'; });
      await pg.waitForSelector('.gf-wrap');
      await pg.waitForTimeout(80);
      const scrollAfterNav = await pg.evaluate(() => window.scrollY);
      assert(scrollAfterNav <= 4, `${label}: scroll did not reset on route switch, got scrollY=${scrollAfterNav}`);
      B[`${label}_scroll_reset_on_nav`] = true;

      // Grammar Formula Redesign: V(s/es) verb token, (không to) explanatory note, (+ by + agent) optional, Determiner
      await pg.click('button.item:has-text("Thì hiện tại đơn")');
      await pg.waitForTimeout(100);
      assert((await pg.locator('.gf-item').count()) >= 3, `${label}: present-simple should split 3 formulas`);
      assert((await pg.locator('.gf-tok').count()) >= 3, `${label}: grammar color tokens missing`);
      assert((await pg.locator('.gf-legend-box').count()) === 1, `${label}: grammar glossary missing`);
      const pSimpleV = await pg.evaluate(() => [...document.querySelectorAll('.gf-expr .gf-v')].some(el => el.textContent.includes('V(s/es)')));
      assert(pSimpleV, `${label}: V(s/es) not classified as .gf-v`);
      await pg.click('button.item:has-text("Động từ khuyết thiếu")');
      await pg.waitForTimeout(100);
      const modalNote = await pg.evaluate(() => [...document.querySelectorAll('.gf-expr .gf-note')].some(el => el.textContent.includes('(không to)')));
      assert(modalNote, `${label}: (không to) misclassified instead of .gf-note`);
      await pg.click('button.item:has-text("Câu bị động")');
      await pg.waitForTimeout(100);
      const passOpt = await pg.evaluate(() => [...document.querySelectorAll('.gf-expr .gf-opt')].some(el => el.textContent.includes('(+ by + agent)')));
      assert(passOpt, `${label}: (+ by + agent) missing .gf-opt`);
      if (idx === 0) await pg.screenshot({ path: 'qa/screenshots/1366x768-grammar.png' });
      B[`${label}_grammar_formula_ui`] = true;

      // Reading Part 6 Interactive Blank Markers [1]-[4] with >=44px touch target
      await pg.goto(url + '#/reading');
      await pg.waitForSelector('.rd-blank');
      const blankInfo = await pg.evaluate(() => {
        const bs = [...document.querySelectorAll('.rd-blank')];
        return {
          count: bs.length,
          allBigEnough: bs.every(b => { const r = b.getBoundingClientRect(); return r.width >= 43.5 && r.height >= 43.5; })
        };
      });
      assert(blankInfo.count === 4 && blankInfo.allBigEnough, `${label}: Part 6 blanks invalid: ${JSON.stringify(blankInfo)}`);
      await pg.click('.rd-blank[data-arg="1"]');
      await pg.waitForTimeout(80);
      assert((await pg.getAttribute('.rd-blank[data-arg="1"]', 'aria-pressed')) === 'true', `${label}: blank [2] did not activate`);
      assert((await pg.getAttribute('#rd-q [data-act=rdqi][data-arg="1"]', 'aria-pressed')) === 'true', `${label}: clicking [2] did not jump to question 2`);
      await pg.click('[data-act=rdans][data-arg="0"]');
      await pg.click('[data-act=rdconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.rd-blank.ok, .rd-blank.bad', { timeout: 3000 });
      assert((await pg.locator('.rd-blank.ok, .rd-blank.bad').count()) === 4, `${label}: Part 6 markers did not update review status`);
      if (idx === 0) await pg.screenshot({ path: 'qa/screenshots/1366x768-reading-part6.png' });
      await pg.click('[data-act=rpart][data-arg="Part 7"]');
      await pg.waitForTimeout(100);
      assert((await pg.locator('.rd-blank').count()) === 0, `${label}: Part 7 should have zero blank markers`);
      B[`${label}_reading_part6_blanks`] = true;

      // Listening TTS: Punctuation chunking, Multi-speaker Dialogue splitting, & Pause/Resume mock speechSynthesis test
      const ttsCheck = await pg.evaluate(async () => {
        const mod = await import('./assets/js/modules/shared.js');
        const chunks = mod.splitSpeechChunks('Hi, Mr. Smith! Our budget is $2,000 at 2:00 p.m. Please review the report, e.g. summary data, before Friday.');
        const p3Dialogue = {
          part: 'Part 3',
          segments: [{
            speaker: 'Dialogue',
            text: 'M: Hi, my laptop battery dies after twenty minutes.\nW: That sounds like a worn battery. What is your asset tag?\nM: It is IT-4490 at 2:00 p.m., please check it.'
          }],
          questions: []
        };
        const p3Parts = mod.buildListeningAudioParts(p3Dialogue, { includeDirections: false, includeQuestions: false });
        return {
          keptAbbrAndNum: chunks.some(c => c.text.includes('Mr. Smith')) && chunks.some(c => c.text.includes('$2,000')) && chunks.some(c => c.text.includes('2:00 p.m.')),
          splitIntoMultiple: chunks.length >= 3,
          noStandalonePunct: chunks.every(c => !/^[.,;:!?-]+$/.test(c.text)),
          p3Has3Turns: p3Parts.length === 3,
          noSpeakerPrefixSpoken: p3Parts.every(p => !/^(M|W|Dialogue):/i.test(p.text)),
          alternatingVoices: p3Parts[0].voice === 'male' && p3Parts[1].voice === 'female' && p3Parts[2].voice === 'male',
          turnPause500: p3Parts[0].pauseAfterMs >= 500 && p3Parts[1].pauseAfterMs >= 500
        };
      });
      assert(Object.values(ttsCheck).every(Boolean), `${label}: TTS chunk/dialogue check failed: ${JSON.stringify(ttsCheck)}`);

      // Exercise Listening Play -> Pause -> Resume -> Stop with stubbed SpeechSynthesis
      await pg.evaluate(() => {
        const spoken = [];
        window.__ttsSpoken = spoken;
        window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = 'en-US'; this.rate = 1; this.pitch = 1; };
        Object.defineProperty(window, 'speechSynthesis', {
          configurable: true,
          value: {
            getVoices: () => [{ name: 'Mock Female', lang: 'en-US' }, { name: 'Mock Male', lang: 'en-US' }],
            speak: (u) => { spoken.push(u.text); window.__lastU = u; },
            cancel: () => {}
          }
        });
      });
      await pg.evaluate(() => { location.hash = '#/listening'; });
      await pg.waitForSelector('[data-act=lplay]');
      await pg.click('[data-act=lplay]');
      await pg.waitForSelector('[data-act=lpause]');
      assert((await pg.evaluate(() => window.__ttsSpoken.length)) >= 1, `${label}: speechSynthesis.speak was not called`);
      await pg.click('[data-act=lpause]');
      await pg.waitForTimeout(60);
      assert((await pg.innerText('[data-act=lpause]')).includes('Tiếp tục'), `${label}: Listening pause button did not switch to Resume`);
      await pg.click('[data-act=lpause]');
      await pg.waitForTimeout(60);
      assert((await pg.innerText('[data-act=lpause]')).includes('Tạm dừng'), `${label}: Listening resume button did not switch back to Pause`);
      await pg.click('[data-act=lplay]');
      await pg.waitForSelector('[data-act=lplay]');
      B[`${label}_listening_tts_and_pause_resume`] = true;

      // Flashcards progressive 10 words + deterministic reload resume & state verification
      await pg.goto(url + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('[data-act=flip]');
      await pg.click('[data-act=flip]');
      await pg.waitForSelector('[data-fc-meaning]');
      await pg.click('[data-act=fnext]');
      await pg.waitForSelector('[data-act=fquizans]');
      const w1Info = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const q = f.items[f.i].quiz;
        return { ansIdx: q.answerIndex, perm: q.perm };
      });
      await pg.click(`[data-act=fquizans][data-arg="${w1Info.perm.indexOf(w1Info.ansIdx)}"]`);
      await pg.waitForSelector('[data-act=fqcont]');
      await pg.click('[data-act=fqcont]');
      await pg.waitForSelector('[data-act=flip]');
      await pg.waitForFunction(async () => {
        const { getSession, getSessionPersistenceStatus } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const st = getSessionPersistenceStatus();
        return f && f.i === 1 && !st.pending && st.committedSeq >= st.seq;
      }, { timeout: 10000 });

      const preFc = await pg.evaluate(async () => {
        const { getSession, getSessionPersistenceStatus } = await import('./assets/js/modules/sessions.js');
        const { loadSessionsStrict } = await import('./assets/js/data/store.js');
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const f = getSession('flashcards');
        const idb = await loadSessionsStrict();
        const prog = await loadProgress();
        const w1Id = f.items[0].wordId;
        return {
          state: f.state,
          flow: f.flow,
          phase: f.phase,
          i: f.i,
          len: f.items.length,
          startedAt: f.startedAt,
          w1Id,
          w1Completed: f.items[0].completed,
          w2Id: f.items[1].wordId,
          w2Word: f.items[1].word,
          w2Step: f.items[1].step,
          idbSeq: idb?._meta?.seq || 0,
          pending: localStorage.getItem('tw.sessions.pending.v1'),
          status: getSessionPersistenceStatus(),
          w1Srs: prog?.words?.[w1Id] ? { seen: prog.words[w1Id].seen, right: prog.words[w1Id].right, wrong: prog.words[w1Id].wrong } : null
        };
      });
      assert.equal(preFc.state, 'active', `${label}: pre-reload f.state must be active`);
      assert.equal(preFc.i, 1, `${label}: pre-reload f.i must be 1`);
      assert.equal(preFc.len, 10, `${label}: pre-reload f.items.length must be 10`);
      assert.equal(preFc.w1Completed, true, `${label}: pre-reload first item must be completed`);
      assert.equal(preFc.w2Step, 'study', `${label}: pre-reload second item step must be study`);

      await pg.reload({ waitUntil: 'domcontentloaded' });
      await pg.waitForFunction(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        return Boolean(document.querySelector('#main h1') && f);
      }, { timeout: 10000 });
      await pg.goto(url + '#/flashcards');
      await pg.waitForFunction(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const f = getSession('flashcards');
        const txt = document.getElementById('main')?.innerText || '';
        return Boolean(f && f.i === 1 && txt.includes('2 / 10') && document.querySelector('[data-act=flip]'));
      }, { timeout: 10000 });

      const postFc = await pg.evaluate(async () => {
        const { getSession, getSessionPersistenceStatus } = await import('./assets/js/modules/sessions.js');
        const { loadSessionsStrict } = await import('./assets/js/data/store.js');
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const f = getSession('flashcards');
        const idb = await loadSessionsStrict();
        const prog = await loadProgress();
        const w1Id = f?.items?.[0]?.wordId;
        return {
          state: f?.state,
          flow: f?.flow,
          phase: f?.phase,
          i: f?.i,
          len: f?.items?.length,
          startedAt: f?.startedAt,
          w1Id,
          w1Completed: f?.items?.[0]?.completed,
          w2Id: f?.items?.[1]?.wordId,
          w2Word: f?.items?.[1]?.word,
          w2Step: f?.items?.[1]?.step,
          idbSeq: idb?._meta?.seq || 0,
          pending: localStorage.getItem('tw.sessions.pending.v1'),
          status: getSessionPersistenceStatus(),
          w1Srs: w1Id && prog?.words?.[w1Id] ? { seen: prog.words[w1Id].seen, right: prog.words[w1Id].right, wrong: prog.words[w1Id].wrong } : null,
          mainText: document.getElementById('main')?.innerText || ''
        };
      });
      assert.equal(postFc.state, 'active', `${label}: restored f.state must be active`);
      assert.equal(postFc.i, 1, `${label}: restored f.i must be 1`);
      assert.equal(postFc.len, preFc.len, `${label}: restored f.items.length changed`);
      assert.equal(postFc.w2Id, preFc.w2Id, `${label}: restored second word ID mismatch`);
      assert.equal(postFc.w1Id, preFc.w1Id, `${label}: restored first word ID changed`);
      assert.equal(postFc.w1Completed, true, `${label}: first item did not remain completed`);
      assert.equal(postFc.w2Step, 'study', `${label}: second item step mismatch`);
      assert.equal(postFc.startedAt, preFc.startedAt, `${label}: session restarted silently`);
      assert.deepEqual(postFc.w1Srs, preFc.w1Srs, `${label}: SRS counters duplicated or changed across reload`);
      assert(postFc.mainText.includes('2 / 10') && postFc.mainText.includes(preFc.w2Word), `${label}: flashcard resume UI mismatch`);
      R[`${label}_flashcards_diag`] = { pre: preFc, post: { ...postFc, mainText: postFc.mainText.slice(0, 140) } };
      B[`${label}_flashcard_10_resume`] = true;

      // Mock Test strict Buddy Lock during active/paused/summary, unlocked after confirm
      await pg.goto(url + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('[data-act=ans]');
      const lockDuringExam = await pg.evaluate(() => ({
        lockedCls: document.querySelector('.fab')?.classList.contains('exam-locked') === true,
        ariaDisabled: document.querySelector('.fab')?.getAttribute('aria-disabled') === 'true',
        bubbleHidden: document.querySelector('.buddy-bubble')?.hidden === true
      }));
      assert(lockDuringExam.lockedCls && lockDuringExam.ariaDisabled && lockDuringExam.bubbleHidden, `${label}: Buddy not strictly locked during Mock exam: ${JSON.stringify(lockDuringExam)}`);
      await pg.click('.fab', { force: true });
      await pg.waitForTimeout(100);
      assert(await pg.locator('.chat').isHidden(), `${label}: Clicking locked Buddy FAB opened chat during Mock exam!`);
      await pg.click('[data-act=ans][data-arg="0"]');
      assert((await pg.locator('.opt.ok').count()) === 0, `${label}: answer leaked before confirm`);
      await pg.click('[data-act=msubmit]');
      await pg.click('.fab', { force: true });
      await pg.waitForTimeout(80);
      assert(await pg.locator('.chat').isHidden(), `${label}: Buddy unlocked too early on summary before confirm`);
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.opt.ok', { timeout: 3000 });
      assert((await pg.locator('.opt.ok').count()) === 1, `${label}: answer not revealed after confirm`);
      const unlockAfterConfirm = await pg.evaluate(() => ({
        lockedCls: document.querySelector('.fab')?.classList.contains('exam-locked') === true,
        ariaDisabled: document.querySelector('.fab')?.getAttribute('aria-disabled')
      }));
      assert(!unlockAfterConfirm.lockedCls && unlockAfterConfirm.ariaDisabled === null, `${label}: Buddy did not unlock after Mock confirm`);
      B[`${label}_mocktest_buddy_lock_and_flow`] = true;

      // Buddy Report Data Accuracy Check (B3)
      const reportLogic = await pg.evaluate(async () => {
        const mod = await import('./assets/js/ui/buddy.js');
        const rep = mod.buildBuddyReportData({
          words: {},
          days: {},
          p5Wrong: { 'listening:batch025-1': 1, 'reading:batch025-1': 1, 'p5-real-1': 1 },
          mockWrong: { 'L:item1:0': 1 },
          grammar: {},
          listeningDone: {},
          readingDone: {},
          roadmap: {},
          mockHistory: []
        }, null, {});
        return {
          p5OnlyCount: rep.wrongCount === 1,
          otherWrongCount: rep.mockOtherWrongCount === 3,
          noFalsePositives: rep.strengths.length === 0 && rep.warnings.length === 0
        };
      });
      assert(Object.values(reportLogic).every(Boolean), `${label}: Buddy report logic check failed: ${JSON.stringify(reportLogic)}`);

      // Buddy Learning Report UI & Identity
      await pg.goto(url + '#/buddy');
      await pg.waitForSelector('.buddy-report');
      await pg.waitForTimeout(200);
      const budTxt = await pg.innerText('#main');
      assert(budTxt.includes('Thời gian đã ghi nhận (7 ngày)') && budTxt.includes('Chưa ghi nhận cảnh báo trong dữ liệu hiện có'), `${label}: Buddy report labels missing`);
      if (idx === 0) await pg.screenshot({ path: `qa/screenshots/1366x768-buddy-report.png` });
      await pg.click('.fab');
      await pg.waitForTimeout(120);
      await pg.fill('.chat input', 'ai tạo ra bạn');
      await pg.press('.chat input', 'Enter');
      await pg.waitForTimeout(350);
      assert((await pg.innerText('.chat .conv')).includes('Vũ Nguyễn Hoàng Phúc'), `${label}: buddy identity missing`);
      await pg.click('.chat [data-a=close]');
      B[`${label}_buddy_report_and_identity`] = true;

      // Offline SW & honest uncached JSON check under /Toeic/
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
        // Uncached Speaking/Writing/Roadmap navigation while offline should never crash or hang
        await pg.evaluate(() => { location.hash = '#/roadmap'; });
        await pg.waitForTimeout(250);
        const rmTxt = await pg.innerText('#main');
        assert(rmTxt.includes('Không tải được') || rmTxt.includes('Lộ trình'), 'offline roadmap rendered blank or hung');
        await ctx.setOffline(false);
        B['subpath_Toeic_offline_no_http_cache'] = true;
      }

      await ctx.close();
    }

    // 3. Mobile/Tablet/iPad startup install notice & Standalone skip decision tree
    // 3a. iPhone Safari browser: ALWAYS shows install notice on 1st visit (before onboarding) AND 2nd visit (before dashboard), with 0 .pwa-banner on dashboard
    const iosCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
    });
    const iosPg = await iosCtx.newPage();
    await iosPg.goto(baseUrls[0]);
    await iosPg.waitForSelector('dialog.pwa-mobile-notice[open] .pwa-steps');
    await iosPg.waitForTimeout(160);
    const iosTxt = await iosPg.innerText('dialog[open]');
    assert(iosTxt.includes('Open as Web App') && iosTxt.includes('Thêm vào Màn hình chính'), 'iOS mobile notice missing Open as Web App step');
    assert.equal(await iosPg.locator('dialog.pwa-mobile-notice [data-v=cancel]').count(), 0, 'Mobile install notice must not have redundant X close button');
    await iosPg.screenshot({ path: 'qa/screenshots/390x844-pwa-ios.png' });
    await iosPg.click('dialog.pwa-mobile-notice [data-v=continue]');
    await iosPg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
    await iosPg.waitForSelector('#ob-name');
    await iosPg.fill('#ob-name', 'Lan Anh');
    await iosPg.click('[data-act=obstart]');
    await iosPg.waitForSelector('[data-eval-group="graded"]');
    assert((await iosPg.locator('.pwa-banner').count()) === 0, 'Dashboard must not show inline .pwa-banner on mobile');
    // 2nd visit in Mobile Safari browser: MUST still show install notice, then continue straight to Dashboard
    await iosPg.reload();
    await iosPg.waitForSelector('dialog.pwa-mobile-notice[open]');
    await iosPg.click('dialog.pwa-mobile-notice [data-v=continue]');
    await iosPg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
    await iosPg.waitForSelector('[data-eval-group="graded"]');
    B['ios_safari_always_install_notice_and_flow'] = true;
    await iosCtx.close();

    // 3b. iPadOS Safari browser (MacIntel + maxTouchPoints > 1): shows install notice
    const ipadCtx = await browser.newContext({
      viewport: { width: 820, height: 1180 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'
    });
    await ipadCtx.addInitScript(() => { Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); });
    const ipadPg = await ipadCtx.newPage();
    await ipadPg.goto(baseUrls[0]);
    await ipadPg.waitForSelector('dialog.pwa-mobile-notice[open]');
    await ipadPg.click('dialog.pwa-mobile-notice [data-v=continue]');
    await ipadPg.waitForSelector('#ob-name');
    B['ipad_safari_install_notice'] = true;
    await ipadCtx.close();

    // 3c. Standalone Home Screen App: 100% skips install notice -> 1st run Onboarding, 2nd run Dashboard
    const stCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
    });
    await stCtx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
    const stPg = await stCtx.newPage();
    await stPg.goto(baseUrls[0]);
    await stPg.waitForSelector('#ob-name');
    await stPg.waitForTimeout(150);
    assert((await stPg.locator('dialog.pwa-mobile-notice[open]').count()) === 0, 'Standalone app must skip install notice on 1st run');
    await stPg.fill('#ob-name', 'App User');
    await stPg.click('[data-act=obstart]');
    await stPg.waitForSelector('[data-eval-group="graded"]');
    await stPg.reload();
    await stPg.waitForSelector('[data-eval-group="graded"]');
    await stPg.waitForTimeout(150);
    assert((await stPg.locator('dialog.pwa-mobile-notice[open]').count()) === 0, 'Standalone app must skip install notice on 2nd run');
    B['standalone_app_skips_install_straight_to_ob_and_dash'] = true;
    await stCtx.close();

    // 3d. Android Chrome browser with beforeinstallprompt: shows install button, triggers prompt, instructs user to open Home Screen app
    const andCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'
    });
    const andPg = await andCtx.newPage();
    await andPg.goto(baseUrls[0]);
    await andPg.waitForSelector('dialog.pwa-mobile-notice[open]');
    await andPg.evaluate(() => {
      const ev = new Event('beforeinstallprompt', { cancelable: true });
      ev.prompt = async () => {};
      ev.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(ev);
    });
    await andPg.waitForSelector('dialog.pwa-mobile-notice [data-pwa-install]');
    await andPg.click('dialog.pwa-mobile-notice [data-pwa-install]');
    await andPg.waitForTimeout(100);
    assert((await andPg.innerText('dialog.pwa-mobile-notice[open]')).includes('Đã cài đặt TOEIC Dictionary'), 'Android install flow did not switch to installed prompt');
    B['android_chrome_install_notice_and_prompt'] = true;
    await andCtx.close();

    // 4. Legacy User Non-Destructive Protection Check (both old with progress & pref-only without onboarded key)
    const legCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await legCtx.addInitScript(() => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'Anh Tuấn', avatar: 'owl', size: 100, buddy: true, anim: true }));
        sessionStorage.setItem('seeded', '1');
      }
    });
    const legPg = await legCtx.newPage();
    await legPg.goto(baseUrls[0]);
    await legPg.waitForSelector('[data-eval-group="graded"]');
    assert((await legPg.innerText('#who')).includes('Anh Tuấn'), 'Legacy user name altered or sent to onboarding!');
    B['legacy_user_protected'] = true;
    await legCtx.close();

    // 5. Repeated Flashcards Reload Stress (3x root + 3x /Toeic/) & Queued Crash-Recovery Mirror Verification
    const repeatResults = [];
    for (let idx = 0; idx < baseUrls.length; idx++) {
      const url = baseUrls[idx];
      const label = idx === 0 ? 'root' : 'subpath_Toeic';
      for (let rep = 1; rep <= 3; rep++) {
        const rCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
        await rCtx.addInitScript(() => {
          if (!sessionStorage.getItem('rep_onb')) {
            localStorage.setItem('tw.prefs.v1', JSON.stringify({
              learnerName: 'Repeat Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true, pwaDismissed: true
            }));
            sessionStorage.setItem('rep_onb', '1');
          }
        });
        const rPg = await rCtx.newPage();
        await rPg.goto(url + '#/flashcards');
        await rPg.waitForSelector('[data-act=fstart]');
        await rPg.click('[data-act=fstart]');
        await rPg.waitForSelector('[data-act=flip]');
        await rPg.click('[data-act=flip]');
        await rPg.waitForSelector('[data-fc-meaning]');
        await rPg.click('[data-act=fnext]');
        await rPg.waitForSelector('[data-act=fquizans]');
        const qMeta = await rPg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          const q = f.items[f.i].quiz;
          return { ansIdx: q.answerIndex, perm: q.perm, w1Id: f.items[0].wordId, w2Id: f.items[1].wordId, startedAt: f.startedAt };
        });
        // Immediate back-to-back click sequence without artificial sleep
        await rPg.click(`[data-act=fquizans][data-arg="${qMeta.perm.indexOf(qMeta.ansIdx)}"]`);
        await rPg.waitForSelector('[data-act=fqcont]');
        await rPg.click('[data-act=fqcont]');
        await rPg.waitForSelector('[data-act=flip]');
        await rPg.reload({ waitUntil: 'domcontentloaded' });
        await rPg.waitForFunction(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          const txt = document.getElementById('main')?.innerText || '';
          return Boolean(f && f.i === 1 && txt.includes('2 / 10') && document.querySelector('[data-act=flip]'));
        }, { timeout: 10000 });
        const afterRep = await rPg.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const { loadProgress } = await import('./assets/js/data/progress.js');
          const f = getSession('flashcards');
          const p = await loadProgress();
          return {
            state: f?.state,
            i: f?.i,
            len: f?.items?.length,
            w2Id: f?.items?.[1]?.wordId,
            w1Completed: f?.items?.[0]?.completed,
            w2Step: f?.items?.[1]?.step,
            startedAt: f?.startedAt,
            w1Srs: p?.words?.[f?.items?.[0]?.wordId] || null
          };
        });
        assert.equal(afterRep.state, 'active');
        assert.equal(afterRep.i, 1);
        assert.equal(afterRep.len, 10);
        assert.equal(afterRep.w2Id, qMeta.w2Id);
        assert.equal(afterRep.w1Completed, true);
        assert.equal(afterRep.w2Step, 'study');
        assert.equal(afterRep.startedAt, qMeta.startedAt);
        assert.equal(afterRep.w1Srs?.seen, 2, `${label} rep ${rep}: unexpected SRS seen count ${afterRep.w1Srs?.seen}`);
        assert.equal(afterRep.w1Srs?.right, 1, `${label} rep ${rep}: unexpected SRS right count ${afterRep.w1Srs?.right}`);
        repeatResults.push({ target: label, rep, status: 'PASS', w2Id: afterRep.w2Id });
        await rCtx.close();
      }
    }
    R.flashcardsRepeatReload = repeatResults;
    B['flashcards_repeat_reload_3x_root_and_subpath'] = true;

    // 5b. Crash-recovery regression test: queued same-writer writes (mBase=4, idbSeq=5, mSeq=6) must recover i=1
    {
      const cCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const cPg = await cCtx.newPage();
      await cPg.goto(baseUrls[0]);
      await cPg.waitForSelector('#main h1');
      const crashRes = await cPg.evaluate(async () => {
        const { saveSessionsCas } = await import('./assets/js/data/store.js');
        const { initSessions, getSession } = await import('./assets/js/modules/sessions.js');
        await saveSessionsCas({
          flashcards: { state: 'active', flow: 'progressive', phase: 'quiz', i: 0, items: [{ wordId: 'w1', completed: false, step: 'quiz' }, { wordId: 'w2', completed: false, step: 'study' }] },
          _meta: { seq: 5, baseSeq: 4, writerId: 'tab-same-writer', schemaVer: 2 }
        }, 0);
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({
          flashcards: { state: 'active', flow: 'progressive', phase: 'cards', i: 1, items: [{ wordId: 'w1', completed: true, step: 'done' }, { wordId: 'w2', completed: false, step: 'study' }] },
          _meta: { seq: 6, baseSeq: 4, writerId: 'tab-same-writer', schemaVer: 2 }
        }));
        localStorage.setItem('tw.sessions.pending.v1', '1');
        localStorage.removeItem('tw.sessions.conflict_backup.v1');
        await initSessions();
        const f = getSession('flashcards');
        return { i: f?.i, phase: f?.phase, w2: f?.items?.[1]?.wordId, backup: localStorage.getItem('tw.sessions.conflict_backup.v1') };
      });
      assert.equal(crashRes.i, 1, `Same-writer queued mirror recovery failed: ${JSON.stringify(crashRes)}`);
      assert.equal(crashRes.phase, 'cards');
      assert.equal(crashRes.backup, null);
      B['flashcards_same_writer_crash_mirror_recovery'] = true;
      await cCtx.close();
    }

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
      `- Flashcards reload repetitions: ${repeatResults.length}`,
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
  } catch (err) {
    R.behaviours = B;
    R.error = String(err?.stack || err);
    fs.writeFileSync('qa/report.json', JSON.stringify(R, null, 2));
    fs.writeFileSync('qa/REPORT_LATEST.md', `# QA Report (FAILED)\n\n- Error: ${String(err?.message || err)}\n`);
    throw err;
  } finally {
    if (browser) await browser.close().catch(() => {});
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
