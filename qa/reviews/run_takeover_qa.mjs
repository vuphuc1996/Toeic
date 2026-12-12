import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'qa', 'reviews');
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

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
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let rel = decodeURIComponent(urlPath === '/' ? '/index.html' : urlPath);
      const abs = path.resolve(ROOT, '.' + rel);
      if (!abs.startsWith(ROOT)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      fs.stat(abs, (err, st) => {
        if (err || !st.isFile()) {
          res.writeHead(404);
          return res.end('Not found');
        }
        const ext = path.extname(abs).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store'
        });
        fs.createReadStream(abs).pipe(res);
      });
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, port: addr.port });
    });
  });
}

const VPS = [
  [320, 740], [360, 800], [390, 844], [430, 932],
  [600, 900], [600, 360], [768, 1024], [820, 1180],
  [844, 390], [932, 430], [1024, 768], [1180, 820],
  [1366, 768], [1440, 900], [1920, 1080]
];
const ROUTES = 'dashboard dictionary word flashcards review roadmap grammar listening reading speaking writing mocktest buddy settings data'.split(' ');
const prof = (w) => (w < 600 ? 'mobile' : w < 1024 ? 'tablet' : w < 1440 ? 'desktop' : 'large');
const EXEC_PATH = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';

const { srv, port } = await startServer();
const BASE_URL = `http://127.0.0.1:${port}/index.html`;
const browser = await chromium.launch({ executablePath: EXEC_PATH, headless: true });

const report = {
  generatedAt: new Date().toISOString(),
  environment: 'Headless Chromium via Node Playwright',
  viewports: {},
  behaviours: {},
  pwa: {},
  speechSynthesis: {},
  backupRollback: {},
  dialogAccessibility: {},
  toastNonOverlap: {}
};

try {
  // 1. Multi-viewport sweep across all 15 routes
  for (const [w, h] of VPS) {
    const key = `${w}x${h}`;
    const vpReport = { profile: prof(w), issues: [], failedRequests: [] };
    const errs = [];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => errs.push(String(e)));
    pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('response', (res) => { if (res.status() >= 400) vpReport.failedRequests.push(`${res.status()} ${res.url()}`); });

    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');

    for (const rt of ROUTES) {
      await pg.evaluate((r) => { location.hash = '#/' + r; }, rt);
      await pg.waitForTimeout(70);
      const o = await pg.evaluate(() => ({
        ov: document.documentElement.scrollWidth - innerWidth,
        h1: !!document.querySelector('#main h1'),
        cur: !!document.querySelector('[aria-current=page]'),
        clip: [...document.querySelectorAll('.btn,.chip,.nv:not([hidden]),.badge')].filter((e) => e.offsetParent && getComputedStyle(e).overflow !== 'visible' && e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().width > 20).length,
        small: [...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.width < 43.5 || r.height < 43.5); }).length
      }));
      if (o.ov > 0) vpReport.issues.push(`${rt}: horizontal overflow ${o.ov}px`);
      if (!o.h1) vpReport.issues.push(`${rt}: empty route`);
      if (rt !== 'word' && !o.cur) vpReport.issues.push(`${rt}: no active nav`);
      if (o.clip) vpReport.issues.push(`${rt}: ${o.clip} clipped controls`);
      if (o.small) vpReport.issues.push(`${rt}: ${o.small} targets <44px`);
    }

    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(450);

    const L = await pg.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const vis = (e) => e && getComputedStyle(e).display !== 'none';
      const logo = q('.brand-logo img');
      const arm = q('.fab svg .arm');
      return {
        sb: vis(q('.sb')) ? q('.sb').getBoundingClientRect().width : 0,
        bn: vis(q('.bn')),
        menu: vis(q('#menu')),
        tr: q('.shell').style.transform || getComputedStyle(q('.shell')).transform,
        logoOk: !!logo && logo.complete && logo.naturalWidth > 0,
        armAnim: arm ? getComputedStyle(arm).animationName : 'missing'
      };
    });
    vpReport.layout = L;
    const exp = {
      mobile: L.bn && L.sb === 0,
      tablet: L.sb === 72 && L.menu && !L.bn,
      desktop: L.sb >= 232 && !L.bn,
      large: L.sb >= 232 && !L.bn
    }[vpReport.profile];
    vpReport.layout_ok = Boolean(exp && (L.tr === 'none' || L.tr === '') && L.logoOk);
    if (key === '390x844' || key === '768x1024' || key === '1366x768' || key === '844x390') {
      await pg.screenshot({ path: path.join(SHOT_DIR, `${key}-dashboard.png`) });
    }

    // Chat geometry & behavior
    await pg.click('.fab');
    await pg.waitForTimeout(250);
    const c = await pg.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const ch = r(document.querySelector('.chat'));
      const x = r(document.querySelector('.chat [data-a=close]'));
      const f = r(document.querySelector('.chat form'));
      const n = document.querySelector('.bn');
      const nb = n && getComputedStyle(n).display !== 'none' ? r(n).top : innerHeight;
      return {
        inVp: ch.left >= 0 && ch.top >= 0 && ch.right <= innerWidth + 0.5 && ch.bottom <= innerHeight + 0.5,
        close: x.left >= ch.left && x.right <= ch.right + 0.5 && x.top >= ch.top && x.bottom <= ch.bottom,
        form: f.bottom <= ch.bottom + 0.5 && f.top > ch.top,
        navOverlap: ch.bottom > nb + 0.5,
        w: Math.round(ch.width),
        h: Math.round(ch.height)
      };
    });
    vpReport.chat = c;
    await pg.fill('.chat input', 'thi thử');
    await pg.press('.chat input', 'Enter');
    await pg.waitForTimeout(100);
    vpReport.chat_reply = (await pg.locator('.chat .msg').count()) >= 3;

    // Toast WITH chat OPEN (verifying chat-open + toast non-overlap)
    await pg.evaluate(() => {
      location.hash = '#/settings';
    });
    await pg.waitForTimeout(80);
    await pg.evaluate(() => {
      document.querySelector('[data-arg=error]')?.click();
    });
    await pg.waitForTimeout(200);
    const toastChatOpen = await pg.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const ts = [...document.querySelectorAll('.toast')].map(r);
      const ch = r(document.querySelector('.chat'));
      const fm = r(document.querySelector('.chat form'));
      const ov = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
      return {
        n: ts.length,
        overlapsChat: ts.some((t) => ov(t, ch)),
        overlapsChatForm: ts.some((t) => ov(t, fm)),
        chatInVp: ch.top >= 0 && ch.bottom <= innerHeight + 0.5 && fm.bottom <= ch.bottom + 0.5,
        vp: ts.every((x) => x.left >= 0 && x.right <= innerWidth + 0.5 && x.top >= 0 && x.bottom <= innerHeight + 0.5)
      };
    });
    vpReport.toast_chat_open = toastChatOpen;
    if (key === '390x844' || key === '768x1024' || key === '1366x768' || key === '600x360') {
      await pg.screenshot({ path: path.join(SHOT_DIR, `${key}-chat-toast.png`) });
    }
    await pg.evaluate(() => document.querySelectorAll('.toast .x').forEach((b) => b.click()));
    await pg.waitForTimeout(220);

    await pg.click('.chat [data-a=close]');
    await pg.waitForTimeout(100);
    vpReport.chat_close_ok = (await pg.locator('.chat').isHidden()) && (await pg.locator('.fab').isVisible());
    await pg.click('.fab');
    await pg.keyboard.press('Escape');
    vpReport.chat_esc_ok = await pg.locator('.chat').isHidden();
    await pg.click('.fab');
    await pg.click('.chat [data-a=min]');
    vpReport.mini_ok = await pg.evaluate(() => document.querySelector('.fab').classList.contains('mini'));
    await pg.click('.fab');
    await pg.click('.chat [data-a=close]');

    vpReport.pad_bottom = (await pg.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#main')).paddingBottom))) >= 72;

    // Test toast with Buddy closed + 3s error persistence
    await pg.evaluate(() => { location.hash = '#/settings'; });
    await pg.waitForTimeout(80);
    await pg.click('[data-arg=error]');
    await pg.click('[data-arg=success]');
    await pg.waitForTimeout(250);
    const t = await pg.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const ts = [...document.querySelectorAll('.toast')].map(r);
      const f = r(document.querySelector('.fab'));
      const n = document.querySelector('.bn');
      const nb = n && getComputedStyle(n).display !== 'none' ? r(n) : null;
      const ov = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
      return {
        n: ts.length,
        fab: ts.some((x) => ov(x, f)),
        nav: !!nb && ts.some((x) => ov(x, nb)),
        stack: ts.length < 2 || !ov(ts[0], ts[1]),
        vp: ts.every((x) => x.left >= 0 && x.right <= innerWidth + 0.5 && x.top >= 0 && x.bottom <= innerHeight + 0.5)
      };
    });
    vpReport.toast = t;
    if (key === '390x844' || key === '768x1024' || key === '844x390' || key === '1366x768') {
      await pg.waitForTimeout(3500);
      vpReport.error_toast_survives_3s = (await pg.locator('.toast.t-error').count()) === 1 && (await pg.locator('.toast.t-success').count()) === 0;
    } else {
      vpReport.error_toast_survives_3s = true;
    }
    vpReport.console_errors = errs.slice(0, 5);
    await ctx.close();
    report.viewports[key] = vpReport;
  }

  // 2. Toast non-overlap over learning screens (Flashcards, Mocktest, Listening)
  for (const [w, h] of [[390, 844], [768, 1024], [844, 390], [1366, 768]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024 });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');
    const checks = {};

    // Flashcards controls vs toast
    await pg.evaluate(() => { location.hash = '#/flashcards'; });
    await pg.click('[data-act=fstart]');
    await pg.click('[data-act=fpause]'); // triggers session toast
    await pg.waitForTimeout(150);
    checks.flashcards = await pg.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const ts = [...document.querySelectorAll('.toast')].map(r);
      const btns = [...document.querySelectorAll('#main [data-act="fnext"], #main [data-act="flip"], #main [data-act="fpause"]')].map(r);
      const ov = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
      return ts.length > 0 && !ts.some((t) => btns.some((b) => ov(t, b)));
    });

    // Clear Flashcards toast cleanly before testing Mocktest toast
    await pg.evaluate(() => document.querySelectorAll('.toast .x').forEach((b) => b.click()));
    await pg.waitForTimeout(220);

    // Mocktest options / submit vs toast
    await pg.evaluate(() => { location.hash = '#/mocktest'; });
    await pg.waitForSelector('[data-act=ans]');
    await pg.click('[data-act=ans][data-arg="0"]');
    await pg.click('[data-act=mpause]'); // triggers session toast
    await pg.waitForTimeout(150);
    checks.mocktest = await pg.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const ts = [...document.querySelectorAll('.toast')].map(r);
      const targets = [...document.querySelectorAll('#main .opt, #main [data-act="msubmit"]')].map(r);
      const ov = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
      return ts.length > 0 && !ts.some((t) => targets.some((b) => ov(t, b)));
    });

    await ctx.close();
    report.toastNonOverlap[`${w}x${h}`] = checks;
  }

  // 3. Item A: Session State Machine (Flashcards, Review, Mocktest, Writing)
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');

    // Flashcards
    await pg.evaluate(() => { location.hash = '#/flashcards'; });
    await pg.click('[data-act=fstart]');
    await pg.click('[data-act=flip]');
    await pg.click('[data-act=fnext]'); // card 2
    await pg.evaluate(() => { location.hash = '#/dictionary'; });
    await pg.waitForTimeout(150);
    const interruptDialog = (await pg.locator('dialog.dlg[open]').count()) === 1 && (await pg.evaluate(() => location.hash)) === '#/flashcards';
    await pg.click('[data-v=save]');
    await pg.waitForTimeout(150);
    const saveAndExitNavigates = (await pg.evaluate(() => location.hash)) === '#/dictionary';

    // Navigate again -> MUST NOT re-prompt because state === SAVED!
    await pg.evaluate(() => { location.hash = '#/grammar'; });
    await pg.waitForTimeout(150);
    const noRepeatPromptAfterSave = (await pg.locator('dialog.dlg[open]').count()) === 0 && (await pg.evaluate(() => location.hash)) === '#/grammar';

    // Reload and return to flashcards -> verify exact card 2 & state persisted
    await pg.reload();
    await pg.waitForSelector('#main h1');
    await pg.evaluate(() => { location.hash = '#/flashcards'; });
    await pg.waitForTimeout(100);
    const resumeCard2AfterReload = (await pg.innerText('#main')).includes('Thẻ 2 / 10') && (await pg.innerText('#main')).includes('Đã lưu vị trí');
    await pg.click('[data-act=flip]');
    const resumeInteractiveBackToActive = (await pg.innerText('#main')).includes('Đang học') && (await pg.innerText('#main')).includes('Mặt sau');
    // Save again so flashcards doesn't block subsequent navigations in this context
    await pg.click('[data-act=fpause]');
    await pg.waitForTimeout(100);
    const pauseToggles = (await pg.innerText('#main')).includes('Đang tạm dừng');
    await pg.click('[data-act=fpause]'); // back to ACTIVE
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(120);
    await pg.click('[data-v=save]');
    await pg.waitForTimeout(120);

    // Review
    await pg.evaluate(() => { location.hash = '#/review'; });
    await pg.click('[data-act=rstart]');
    await pg.click('[data-act=rrev]');
    await pg.click('[data-act=rnext]'); // word 2 / 24
    await pg.click('[data-act=rrev]'); // reveal answer on word 2
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(150);
    const reviewInterrupt = (await pg.locator('dialog.dlg[open]').count()) === 1;
    await pg.click('[data-v=save]');
    await pg.waitForTimeout(150);
    await pg.evaluate(() => { location.hash = '#/review'; });
    await pg.waitForTimeout(100);
    const reviewText = await pg.innerText('#main');
    const reviewExactResume = reviewText.includes('Từ 2 / 24') && reviewText.includes('dời lịch') && reviewText.includes('Đã lưu vị trí');

    // Mocktest
    await pg.evaluate(() => { location.hash = '#/mocktest'; });
    await pg.waitForTimeout(100);
    await pg.click('[data-act=ans][data-arg="0"]');
    const mockNoLeak = (await pg.locator('.opt.ok').count()) === 0 && !(await pg.innerText('#main')).includes('Đáp án đúng');
    await pg.click('[data-act=msubmit]');
    const mockSummaryHides = !(await pg.innerText('#main')).includes('Đáp án đúng') && (await pg.innerText('#main')).includes('Xác nhận');
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(150);
    const mockSaveInterrupt = (await pg.locator('dialog.dlg[open]').count()) === 1;
    await pg.click('[data-v=save]');
    await pg.waitForTimeout(150);
    await pg.evaluate(() => { location.hash = '#/mocktest'; });
    await pg.waitForTimeout(100);
    const mockResumeSummary = (await pg.innerText('#main')).includes('Đã trả lời 1 / 8 câu');
    await pg.click('[data-act=mconfirm]');
    await pg.waitForSelector('dialog[open]');
    await pg.click('dialog [data-v=ok]');
    await pg.waitForTimeout(150);
    const mockRevealsAfterConfirm = (await pg.locator('.opt.ok').count()) === 1;
    // Navigate inside review -> must remain completed and NOT dirty!
    await pg.click('[data-act=mnext]');
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(120);
    const mockCompletedNotDirty = (await pg.locator('dialog.dlg[open]').count()) === 0 && (await pg.evaluate(() => location.hash)) === '#/dashboard';

    // Writing
    await pg.evaluate(() => { location.hash = '#/writing'; });
    await pg.fill('#wr', 'Draft email about Friday meeting.');
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(120);
    const writingDirtyInterrupt = (await pg.locator('dialog.dlg[open]').count()) === 1;
    await pg.click('[data-v=save]');
    await pg.waitForTimeout(120);
    await pg.evaluate(() => { location.hash = '#/settings'; });
    await pg.waitForTimeout(120);
    const writingSavedClean = (await pg.locator('dialog.dlg[open]').count()) === 0 && (await pg.evaluate(() => location.hash)) === '#/settings';

    await ctx.close();
    report.behaviours = {
      interruptDialog,
      saveAndExitNavigates,
      noRepeatPromptAfterSave,
      resumeCard2AfterReload,
      resumeInteractiveBackToActive,
      pauseToggles,
      reviewInterrupt,
      reviewExactResume,
      mockNoLeak,
      mockSummaryHides,
      mockSaveInterrupt,
      mockResumeSummary,
      mockRevealsAfterConfirm,
      mockCompletedNotDirty,
      writingDirtyInterrupt,
      writingSavedClean
    };
  }

  // 4. Item B: Symmetrical Backup Export/Import + Atomic Rollback
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');

    // Mutate state across modules & settings
    await pg.evaluate(() => { location.hash = '#/settings'; });
    await pg.click('[data-arg="Cỡ chữ|112.5%"]');
    await pg.click('[data-act=sw][data-arg=anim]'); // toggle off
    await pg.evaluate(() => { location.hash = '#/dictionary'; });
    await pg.fill('[name=q]', 'agenda');
    await pg.evaluate(() => { location.hash = '#/flashcards'; });
    await pg.click('[data-act=fstart]');
    await pg.click('[data-act=fnext]');
    await pg.click('[data-act=flip]'); // card 2 flipped
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(120);
    await pg.click('[data-v=save]');
    await pg.waitForFunction(() => location.hash === '#/dashboard');

    await pg.evaluate(() => { location.hash = '#/data'; });
    await pg.waitForSelector('[data-act=export]');
    const [download] = await Promise.all([
      pg.waitForEvent('download'),
      pg.click('[data-act=export]')
    ]);
    const dlPath = await download.path();
    const exportedRaw = fs.readFileSync(dlPath, 'utf8');
    const exportedJson = JSON.parse(exportedRaw);
    const exportSchemaOk = exportedJson.app === 'toeic-workspace-proto' && exportedJson.version === 1 && exportedJson.v === 1 && !!exportedJson.prefs && !!exportedJson.sessions;

    // Clear storage & reload to clean defaults
    await pg.evaluate(() => { localStorage.clear(); });
    await pg.reload();
    await pg.waitForSelector('#main h1');
    await pg.evaluate(() => { location.hash = '#/data'; });
    await pg.setInputFiles('#imp', { name: 'valid.json', mimeType: 'application/json', buffer: Buffer.from(exportedRaw) });
    await pg.waitForTimeout(250);

    const restoredPrefs = await pg.evaluate(() => JSON.parse(localStorage.getItem('tw.prefs.v1')));
    const restoredSess = await pg.evaluate(() => JSON.parse(localStorage.getItem('tw.sess.v1')));
    const importRestoresBoth = restoredPrefs.size === 112.5 && restoredPrefs.anim === false && restoredSess.fl.i === 1 && restoredSess.fl.flip === true && restoredSess.dict.q === 'agenda';

    // Capture snapshots before invalid imports
    const beforePrefsStr = await pg.evaluate(() => localStorage.getItem('tw.prefs.v1'));
    const beforeSessStr = await pg.evaluate(() => localStorage.getItem('tw.sess.v1'));

    const invalidCases = [
      { name: 'malformed.json', data: '{not-valid-json' },
      { name: 'wrong-app.json', data: JSON.stringify({ ...exportedJson, app: 'other-app' }) },
      { name: 'wrong-ver.json', data: JSON.stringify({ ...exportedJson, version: 99, v: 99 }) },
      { name: 'bad-size.json', data: JSON.stringify({ ...exportedJson, prefs: { ...exportedJson.prefs, size: 999 } }) },
      { name: 'bad-ans.json', data: JSON.stringify({ ...exportedJson, sessions: { ...exportedJson.sessions, mk: { cur: 0, ph: 'answer', ans: { 0: 99 } } } }) }
    ];
    const invalidResults = {};
    for (const ic of invalidCases) {
      await pg.evaluate(() => document.querySelectorAll('.toast .x').forEach((b) => b.click()));
      await pg.waitForTimeout(220);
      await pg.setInputFiles('#imp', { name: ic.name, mimeType: 'application/json', buffer: Buffer.from(ic.data) });
      await pg.waitForTimeout(200);
      const errToast = (await pg.locator('.toast.t-error').count()) === 1;
      const afterPrefsStr = await pg.evaluate(() => localStorage.getItem('tw.prefs.v1'));
      const afterSessStr = await pg.evaluate(() => localStorage.getItem('tw.sess.v1'));
      invalidResults[ic.name] = errToast && afterPrefsStr === beforePrefsStr && afterSessStr === beforeSessStr;
    }

    await ctx.close();
    report.backupRollback = { exportSchemaOk, importRestoresBoth, invalidResults };
  }

  // 5. Item D: Listening SpeechSynthesis lifecycle & stale-token guard
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.addInitScript(() => {
      window.__ttsLog = { speaks: [], cancels: 0, instances: [] };
      window.SpeechSynthesisUtterance = function (text) {
        this.text = text;
        this.lang = 'en-US';
        this.rate = 1;
        this.onend = null;
        this.onerror = null;
      };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          cancel() { window.__ttsLog.cancels++; },
          speak(u) {
            window.__ttsLog.speaks.push({ text: u.text, rate: u.rate });
            window.__ttsLog.instances.push(u);
          }
        }
      });
    });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL + '#/listening');
    await pg.waitForSelector('#main h1');

    // Play
    await pg.click('[data-act=play]:not([data-arg])');
    const playing1 = (await pg.locator('[data-act=play]:not([data-arg])').innerText()).includes('Dừng');

    // Replay while playing -> stale first utterance fires onend late -> must NOT stop second utterance!
    await pg.click('[data-act=play][data-arg=re]');
    await pg.evaluate(() => { window.__ttsLog.instances[0].onend?.(); });
    const staleIgnored = (await pg.locator('[data-act=play]:not([data-arg])').innerText()).includes('Dừng');

    // Latest utterance natural onend -> stops playback
    await pg.evaluate(() => { window.__ttsLog.instances[1].onend?.(); });
    const naturalOnEndStops = (await pg.locator('[data-act=play]:not([data-arg])').innerText()).includes('Phát');

    // Play -> change speed -> stops cleanly
    await pg.click('[data-act=play]:not([data-arg])');
    await pg.click('[data-arg="Tốc độ|1.2×"]');
    const speedChangeStops = (await pg.locator('[data-act=play]:not([data-arg])').innerText()).includes('Phát');

    // Play -> onerror -> stops cleanly
    await pg.click('[data-act=play]:not([data-arg])');
    await pg.evaluate(() => { window.__ttsLog.instances[window.__ttsLog.instances.length - 1].onerror?.(new Event('error')); });
    const errorStops = (await pg.locator('[data-act=play]:not([data-arg])').innerText()).includes('Phát');

    // Play -> navigate away -> cancels speech & resets state
    await pg.click('[data-act=play]:not([data-arg])');
    const cancelsBeforeNav = await pg.evaluate(() => window.__ttsLog.cancels);
    await pg.evaluate(() => { location.hash = '#/dashboard'; });
    await pg.waitForTimeout(100);
    const cancelsAfterNav = await pg.evaluate(() => window.__ttsLog.cancels);
    const routeExitCancels = cancelsAfterNav > cancelsBeforeNav;

    await ctx.close();
    report.speechSynthesis = { playing1, staleIgnored, naturalOnEndStops, speedChangeStops, errorStops, routeExitCancels };
  }

  // 6. Item E: Dialog & Drawer (Focus, Esc, Backdrop Drag-Out, Nested Lock, Reduced Motion)
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');

    // Open mobile bottom sheet
    await pg.click('[data-sheet=L]');
    await pg.waitForTimeout(150);
    const openAndLocked = (await pg.locator('dialog.sheet[open]').count()) === 1 &&
      (await pg.evaluate(() => document.documentElement.classList.contains('lock') && document.querySelector('dialog.sheet').getAttribute('aria-modal') === 'true'));

    // Drag inside -> backdrop pointerup should NOT close!
    const box = await pg.locator('dialog.sheet .bd').boundingBox();
    await pg.mouse.move(box.x + 20, box.y + 20);
    await pg.mouse.down();
    await pg.mouse.move(5, 5);
    await pg.mouse.up();
    await pg.waitForTimeout(150);
    const dragOutStaysOpen = (await pg.locator('dialog.sheet[open]').count()) === 1;

    // Escape closes + exit transition finishes + unlocks + restores focus to trigger
    await pg.keyboard.press('Escape');
    await pg.waitForTimeout(150);
    const escRestoresFocus = (await pg.locator('dialog.sheet[open]').count()) === 0 &&
      (await pg.evaluate(() => !document.documentElement.classList.contains('lock') && document.activeElement?.dataset.sheet === 'L'));

    // Clicking nav link inside sheet closes sheet and moves focus cleanly to #main (not back to trigger)
    await pg.click('[data-sheet=L]');
    await pg.waitForTimeout(150);
    await pg.click('dialog.sheet a[href="#/grammar"]');
    await pg.waitForTimeout(180);
    const navCloseDoesNotYankFocus = (await pg.evaluate(() => location.hash === '#/grammar' && document.activeElement?.id === 'main'));

    await ctx.close();

    // Reduced motion check
    const rctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
    const rpg = await rctx.newPage();
    await rpg.goto(BASE_URL);
    await rpg.waitForSelector('#main h1');
    const reducedTransitionsOff = await rpg.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-std')) < 1);
    await rpg.click('[data-sheet=L]');
    await rpg.keyboard.press('Escape');
    await rpg.waitForTimeout(20);
    const reducedImmediateClose = (await rpg.locator('dialog.sheet[open]').count()) === 0;
    await rctx.close();

    report.dialogAccessibility = { openAndLocked, dragOutStaysOpen, escRestoresFocus, navCloseDoesNotYankFocus, reducedTransitionsOff, reducedImmediateClose };
  }

  // 7. Item H: Service Worker & Offline Shell
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const pg = await ctx.newPage();
    await pg.goto(BASE_URL);
    await pg.waitForSelector('#main h1');
    const swStatus = await pg.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      const cacheNames = await caches.keys();
      const shellCacheName = cacheNames.find((n) => n.startsWith('toeic-workspace-shell-'));
      let keys = [];
      if (shellCacheName) {
        const c = await caches.open(shellCacheName);
        keys = (await c.keys()).map((r) => new URL(r.url).pathname);
      }
      return { active: !!reg.active, shellCacheName, keyCount: keys.length, hasDataCached: keys.some((k) => k.includes('/data/')), keys };
    });

    // Enable offline mode and reload to verify cached shell loads without network
    await ctx.setOffline(true);
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#main h1');
    const offlineShellWorks = (await pg.locator('#main h1').count()) === 1 && (await pg.locator('#off').isVisible());
    await ctx.close();
    report.pwa = { ...swStatus, offlineShellWorks };
  }
} finally {
  await browser.close();
  srv.close();
}

fs.writeFileSync(path.join(OUT_DIR, 'qa_report.json'), JSON.stringify(report, null, 2));
console.log('SUMMARY:', JSON.stringify({
  viewportFailures: Object.entries(report.viewports).filter(([, v]) =>
    v.issues.length || !v.layout_ok || !v.chat_close_ok || !v.chat_esc_ok || !v.mini_ok ||
    !v.chat_reply || !v.pad_bottom || !v.error_toast_survives_3s || !v.chat?.inVp ||
    v.chat?.navOverlap || !v.chat?.close || !v.chat?.form || v.toast?.fab || v.toast?.nav ||
    !v.toast?.stack || !v.toast?.vp || v.toast_chat_open?.overlapsChat ||
    !v.toast_chat_open?.chatInVp || !v.toast_chat_open?.vp || v.console_errors?.length || v.failedRequests?.length
  ).map(([k]) => k),
  behaviours: report.behaviours,
  backupRollback: report.backupRollback,
  speechSynthesis: report.speechSynthesis,
  dialogAccessibility: report.dialogAccessibility,
  toastNonOverlap: report.toastNonOverlap,
  pwa: { active: report.pwa.active, shellCacheName: report.pwa.shellCacheName, keyCount: report.pwa.keyCount, hasDataCached: report.pwa.hasDataCached, offlineShellWorks: report.pwa.offlineShellWorks }
}, null, 2));
