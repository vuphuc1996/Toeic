// Phase 6C.3.8.8 / 6C.3.8.10 — Fixed-Scale Responsive UI & Best-Effort Zoom Lock Verification Suite
// Covers: zero in-app zoom controls, best-effort zoom restrictions, non-blocking normal inputs/scroll,
// responsive viewport/orientation/interactive matrix, 7 negative compliance fixtures, scope-aware SW
// previous->active upgrade on both / and /Toeic/ with SHA-256 shell verification, and integrity invariance.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyDataIntegrity } from './verify_data_integrity.mjs';

const ROOT = process.cwd();
const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');
const sha1File = rel => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
const readTxt = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readBuf = rel => fs.readFileSync(path.join(ROOT, rel));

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

const FILES = {
  sw: readTxt('sw.js'),
  wf: readTxt('.github/workflows/qa.yml'),
  index: readTxt('index.html'),
  app: readTxt('assets/js/app.js'),
  util: readTxt('assets/js/ui/util.js'),
  screens: readTxt('assets/js/modules/screens.js'),
  layoutCss: readTxt('assets/css/layout.css'),
  componentsCss: readTxt('assets/css/components.css'),
  responsiveCss: readTxt('assets/css/responsive.css'),
  uxPolishCss: readTxt('assets/css/ux-polish.css')
};

const TARGET_ASSETS = [
  { key: 'index', asset: './index.html', sha256: sha256(readBuf('index.html')) },
  { key: 'manifest', asset: './manifest.webmanifest', sha256: sha256(readBuf('manifest.webmanifest')) },
  { key: 'app', asset: './assets/js/app.js', sha256: sha256(readBuf('assets/js/app.js')) },
  { key: 'util', asset: './assets/js/ui/util.js', sha256: sha256(readBuf('assets/js/ui/util.js')) },
  { key: 'screens', asset: './assets/js/modules/screens.js', sha256: sha256(readBuf('assets/js/modules/screens.js')) },
  { key: 'sessions', asset: './assets/js/modules/sessions.js', sha256: sha256(readBuf('assets/js/modules/sessions.js')) },
  { key: 'learn', asset: './assets/js/modules/learn.js', sha256: sha256(readBuf('assets/js/modules/learn.js')) },
  { key: 'layoutCss', asset: './assets/css/layout.css', sha256: sha256(readBuf('assets/css/layout.css')) },
  { key: 'componentsCss', asset: './assets/css/components.css', sha256: sha256(readBuf('assets/css/components.css')) },
  { key: 'responsiveCss', asset: './assets/css/responsive.css', sha256: sha256(readBuf('assets/css/responsive.css')) },
  { key: 'uxPolishCss', asset: './assets/css/ux-polish.css', sha256: sha256(readBuf('assets/css/ux-polish.css')) }
];
const TARGET_HASHES = Object.fromEntries(TARGET_ASSETS.map(a => [a.key, a.sha256]));

const SHELL_ASSETS_MATCH = FILES.sw.match(/const SHELL_ASSETS = \[([\s\S]*?)\];/);
assert(SHELL_ASSETS_MATCH, 'Could not parse SHELL_ASSETS array from sw.js');
const DECLARED_SHELL_ASSETS = [...SHELL_ASSETS_MATCH[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const UNIQUE_DECLARED_SHELL_ASSETS = [...new Set(DECLARED_SHELL_ASSETS)];
assert(UNIQUE_DECLARED_SHELL_ASSETS.length > 0, 'sw.js SHELL_ASSETS must not be empty');
for (const entry of UNIQUE_DECLARED_SHELL_ASSETS) {
  const rel = entry === './' ? 'index.html' : entry.replace(/^\.\//, '');
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full) && fs.statSync(full).isFile(), `Declared SHELL_ASSETS entry missing on disk: ${entry} -> ${rel}`);
}

const SW_VER_MATCH = FILES.sw.match(/const CACHE_VERSION = '(toeic-workspace-shell-v2\.96\.18-r(\d+))';/);
assert(SW_VER_MATCH, 'sw.js must declare toeic-workspace-shell-v2.96.18-r<N>');
const ACTIVE_SW_CACHE_VERSION = SW_VER_MATCH[1];
const PREV_SW_CACHE_VERSION = `toeic-workspace-shell-v2.96.18-r${Number(SW_VER_MATCH[2]) - 1}`;

// Simulated previous SW (pre-upgrade) assets for real SW upgrade propagation testing
const STALE_PREV_SW = FILES.sw.replace(
  `const CACHE_VERSION = '${ACTIVE_SW_CACHE_VERSION}';`,
  `const CACHE_VERSION = '${PREV_SW_CACHE_VERSION}';`
);
const STALE_R25_INDEX = FILES.index.replace(
  'content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"',
  'content="width=device-width,initial-scale=1,viewport-fit=cover"'
);
const STALE_R25_APP = FILES.app + '\n// simulated-stale-pre-upgrade\n';
const STALE_R25_UTIL = FILES.util + '\n// simulated-stale-pre-upgrade\n';
const STALE_R25_SCREENS = FILES.screens + '\n// simulated-stale-pre-upgrade\n';
const STALE_R25_UX = FILES.uxPolishCss + '\n/* simulated-stale-pre-upgrade */\n';

let serverMode = 'active_revision';

function startServer() {
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/Toeic') {
      res.writeHead(301, { Location: '/Toeic/' });
      res.end();
      return;
    }
    if (u.startsWith('/Toeic/')) {
      u = u.slice('/Toeic'.length) || '/';
    }
    if (u === '/') u = '/index.html';

    if (serverMode === 'prev_stale') {
      const staleMap = {
        '/sw.js': { body: STALE_PREV_SW, ct: MIME['.js'] },
        '/index.html': { body: STALE_R25_INDEX, ct: MIME['.html'] },
        '/assets/js/app.js': { body: STALE_R25_APP, ct: MIME['.js'] },
        '/assets/js/ui/util.js': { body: STALE_R25_UTIL, ct: MIME['.js'] },
        '/assets/js/modules/screens.js': { body: STALE_R25_SCREENS, ct: MIME['.js'] },
        '/assets/css/ux-polish.css': { body: STALE_R25_UX, ct: MIME['.css'] }
      };
      if (staleMap[u]) {
        res.writeHead(200, { 'Content-Type': staleMap[u].ct, 'Cache-Control': 'no-store' });
        res.end(staleMap[u].body);
        return;
      }
    }

    const fp = path.join(ROOT, decodeURIComponent(u));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/`, port: addr.port });
  }));
}

async function launchBrowser() {
  const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  const opts = { headless: true };
  try {
    return await chromium.launch(opts);
  } catch (e) {
    if (fs.existsSync(fallbackExe)) return await chromium.launch({ ...opts, executablePath: fallbackExe });
    throw e;
  }
}

function buildApprovedListeningFixtures() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/manifest.json'), 'utf8'));
  const lsRel = manifest.listeningDataset?.path;
  assert(lsRel, 'data/manifest.json missing listeningDataset.path');
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, lsRel), 'utf8'));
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

// Pure display-policy validator used for both real output verification and negative fixture suite
function evaluateDisplayPolicyCompliance({ html, cssText, runtime }) {
  const defects = [];
  const vpMatches = [...html.matchAll(/<meta\b[^>]*name\s*=\s*["']?viewport["']?[^>]*>/gi)];
  if (vpMatches.length !== 1) defects.push(vpMatches.length === 0 ? 'MISSING_VIEWPORT_META' : 'DUPLICATE_VIEWPORT_META');
  if (vpMatches.length >= 1) {
    const tag = vpMatches[0][0];
    const hasMin1 = /minimum-scale\s*=\s*1(\b|$|[^0-9.])/i.test(tag);
    const hasMax1 = /maximum-scale\s*=\s*1(\b|$|[^0-9.])/i.test(tag);
    const hasNoScale = /user-scalable\s*=\s*(no|0)/i.test(tag);
    if (!hasMin1 || !hasMax1 || !hasNoScale) defects.push('MISSING_VIEWPORT_LOCK');
  }
  if (/(?:^|\n|\s)(?:html|body|html\s*,\s*body)\s*\{[^}]*touch-action\s*:\s*none\b/i.test(cssText) ||
      runtime.htmlTouchAction === 'none' || runtime.bodyTouchAction === 'none') {
    defects.push('GLOBAL_TOUCH_ACTION_NONE');
  }
  if (!runtime.wheelZoomBlocked) defects.push('UNBLOCKED_CTRL_WHEEL');
  if (!runtime.keyZoomBlocked) defects.push('UNBLOCKED_KEYBOARD_ZOOM');
  if (!runtime.gestureBlocked || !runtime.pinchBlocked) defects.push('UNBLOCKED_GESTURE_OR_PINCH');
  if (runtime.inAppZoomControlsCount > 0 || runtime.rootFontSize !== '100%') {
    defects.push('IN_APP_ZOOM_CONTROL_PRESENT');
  }
  return { ok: defects.length === 0, defects };
}

async function run() {
  // -------------------------------------------------------------------------
  // 0. Static Policy & Protected Dataset Invariance Pre-Checks
  // -------------------------------------------------------------------------
  const report = {
    phase: '6C.3.8.8',
    checks: {},
    negativeFixtures: {},
    viewportMatrix: [],
    pageErrors: []
  };

  assert(Number(SW_VER_MATCH[2]) >= 26, `sw.js revision must be >= r26, got r${SW_VER_MATCH[2]}`);
  assert(FILES.wf.includes(ACTIVE_SW_CACHE_VERSION), `.github/workflows/qa.yml must check active SW version (${ACTIVE_SW_CACHE_VERSION})`);
  assert(!FILES.screens.includes('data-act="size"'), 'screens.js must not render [data-act="size"] scale chips');
  assert(FILES.screens.includes('[100,112.5,125].includes'), 'screens.js validateBackupSchema must preserve legacy size compatibility');

  const integrityPre = verifyDataIntegrity();
  assert.equal(integrityPre.ok, true, `Pre-check verifyDataIntegrity failed: ${JSON.stringify(integrityPre)}`);
  const protectedHashesBefore = {
    manifest: sha1File('data/manifest.json'),
    grammar: sha1File('data/grammar/lessons.json'),
    readingR8: sha1File('data/readings/reading-library-2.96.18-r8.json'),
    listening2968: sha1File('data/listening/listening-library-2.96.8.json')
  };
  assert.equal(protectedHashesBefore.manifest, 'bd5d3ce6574f3e25fd77864d3c7f849cde44707b');
  assert.equal(protectedHashesBefore.grammar, 'c7beeb1a1a5b6f302cdfced36302159709430daf');
  assert.equal(protectedHashesBefore.readingR8, 'a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7');
  assert.equal(protectedHashesBefore.listening2968, 'fde56784a521f117d939cc7e53f035e285556989');
  report.checks.protectedDataPre = {
    status: 'PASS',
    dataCount: integrityPre.DATA_TREE_FILE_COUNT,
    dataSha256: integrityPre.DATA_TREE_SHA256,
    manifestMatches: integrityPre.MANIFEST_INTEGRITY_MATCH_COUNT,
    audioCount: integrityPre.AUDIO_COUNT,
    audioSha256: integrityPre.AUDIO_SHA256
  };

  const { srv, baseUrl } = await startServer();
  let browser;
  try {
    browser = await launchBrowser();

    // -----------------------------------------------------------------------
    // 1. Positive Suite — Zoom Policy, Input Preservation, Legacy Scale Override
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
      const pg = await ctx.newPage();
      pg.on('pageerror', e => report.pageErrors.push(`policy:${e.message}`));
      await pg.addInitScript(() => {
        // Legacy learner profile that previously stored size: 125
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          learnerName: 'Legacy Learner',
          avatar: 'owl',
          size: 125,
          buddy: true,
          anim: true,
          onboarded: true,
          pwaDismissed: true
        }));
      });
      await pg.goto(baseUrl + '#/settings', { waitUntil: 'networkidle' });
      await pg.waitForSelector('#pf-name');
      if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
        await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 3000 });
      }

      const runtimePolicy = await pg.evaluate(() => {
        const vpEls = [...document.querySelectorAll('meta[name=viewport]')];
        const vp = vpEls[0]?.getAttribute('content') || '';
        const keyCodes = [
          ['=', 'Equal', true, false],
          ['+', 'Equal', true, false],
          ['-', 'Minus', true, false],
          ['_', 'Minus', true, false],
          ['0', 'Digit0', true, false],
          ['=', 'Equal', false, true],
          ['-', 'NumpadSubtract', false, true],
          ['0', 'Numpad0', false, true]
        ];
        const keyBlocked = keyCodes.every(([key, code, ctrlKey, metaKey]) => {
          const ev = new KeyboardEvent('keydown', { key, code, ctrlKey, metaKey, cancelable: true });
          document.dispatchEvent(ev);
          return ev.defaultPrevented;
        });
        const altGr = new KeyboardEvent('keydown', { key: '=', code: 'Equal', ctrlKey: true, altKey: true, cancelable: true });
        document.dispatchEvent(altGr);

        const wCtrl = new WheelEvent('wheel', { deltaY: -120, ctrlKey: true, cancelable: true });
        const wMeta = new WheelEvent('wheel', { deltaY: 120, metaKey: true, cancelable: true });
        const wNormal = new WheelEvent('wheel', { deltaY: 120, ctrlKey: false, metaKey: false, cancelable: true });
        document.dispatchEvent(wCtrl);
        document.dispatchEvent(wMeta);
        document.dispatchEvent(wNormal);

        const gStart = new Event('gesturestart', { cancelable: true });
        const gChange = new Event('gesturechange', { cancelable: true });
        const gEnd = new Event('gestureend', { cancelable: true });
        document.dispatchEvent(gStart);
        document.dispatchEvent(gChange);
        document.dispatchEvent(gEnd);

        const mkTouch = (type, n) => {
          const ev = new Event(type, { cancelable: true });
          Object.defineProperty(ev, 'touches', { value: Array.from({ length: n }, (_, i) => ({ identifier: i })) });
          return ev;
        };
        const t2s = mkTouch('touchstart', 2);
        const t2m = mkTouch('touchmove', 2);
        const t1s = mkTouch('touchstart', 1);
        const t1m = mkTouch('touchmove', 1);
        document.dispatchEvent(t2s);
        document.dispatchEvent(t2m);
        document.dispatchEvent(t1s);
        document.dispatchEvent(t1m);

        const sizeChips = document.querySelectorAll('[data-act=size]');
        const settingsText = document.getElementById('main')?.innerText || '';
        return {
          vpCount: vpEls.length,
          vpContent: vp,
          rootFontSize: document.documentElement.style.fontSize,
          inAppZoomControlsCount: sizeChips.length,
          hasScaleChipsText: settingsText.includes('112.5%') || settingsText.includes('125%') || settingsText.includes('Cỡ chữ'),
          hasBuddyToggle: document.querySelectorAll('[data-act="toggle"][data-arg="buddy"]').length === 1,
          hasAnimToggle: document.querySelectorAll('[data-act="toggle"][data-arg="anim"]').length === 1,
          hasRemindToggle: document.querySelectorAll('[data-act="toggle"][data-arg="remind"]').length === 1,
          keyZoomBlocked: keyBlocked,
          altGrAllowed: !altGr.defaultPrevented,
          wheelZoomBlocked: wCtrl.defaultPrevented && wMeta.defaultPrevented,
          normalWheelAllowed: !wNormal.defaultPrevented,
          gestureBlocked: gStart.defaultPrevented && gChange.defaultPrevented && gEnd.defaultPrevented,
          pinchBlocked: t2s.defaultPrevented && t2m.defaultPrevented,
          singleTouchAllowed: !t1s.defaultPrevented && !t1m.defaultPrevented,
          htmlTouchAction: getComputedStyle(document.documentElement).touchAction,
          bodyTouchAction: getComputedStyle(document.body).touchAction,
          guardPolicy: window.__twRuntimeGuard?.displayPolicy || null
        };
      }, ACTIVE_SW_CACHE_VERSION);

      assert.equal(runtimePolicy.vpCount, 1);
      assert(/minimum-scale=1/i.test(runtimePolicy.vpContent));
      assert(/maximum-scale=1/i.test(runtimePolicy.vpContent));
      assert(/user-scalable=no/i.test(runtimePolicy.vpContent));
      assert(/viewport-fit=cover/i.test(runtimePolicy.vpContent));
      assert.equal(runtimePolicy.rootFontSize, '100%');
      assert.equal(runtimePolicy.inAppZoomControlsCount, 0);
      assert.equal(runtimePolicy.hasScaleChipsText, false);
      assert.equal(runtimePolicy.hasBuddyToggle && runtimePolicy.hasAnimToggle && runtimePolicy.hasRemindToggle, true);
      assert.equal(runtimePolicy.keyZoomBlocked, true);
      assert.equal(runtimePolicy.altGrAllowed, true);
      assert.equal(runtimePolicy.wheelZoomBlocked, true);
      assert.equal(runtimePolicy.normalWheelAllowed, true);
      assert.equal(runtimePolicy.gestureBlocked, true);
      assert.equal(runtimePolicy.pinchBlocked, true);
      assert.equal(runtimePolicy.singleTouchAllowed, true);
      assert.notEqual(runtimePolicy.htmlTouchAction, 'none');
      assert.notEqual(runtimePolicy.bodyTouchAction, 'none');
      assert.deepEqual(runtimePolicy.guardPolicy, {
        mode: 'fixed-scale-responsive',
        applicationZoomDisabled: true,
        browserZoomBestEffort: true,
        osMagnificationControllable: false
      });

      // Normal typing and Tab/Escape/Ctrl+A must still work in inputs
      await pg.fill('#pf-name', '');
      await pg.type('#pf-name', 'Nguyen Minh');
      await pg.keyboard.press('Control+a');
      await pg.keyboard.press('Control+c');
      assert.equal(await pg.inputValue('#pf-name'), 'Nguyen Minh');
      await pg.evaluate(() => { location.hash = '#/dictionary'; });
      await pg.waitForFunction(() => document.querySelector('[data-in=dict]') && document.querySelector('#main')?.innerText.includes('2.454'), { timeout: 15000 });
      await pg.type('[data-in=dict]', 'contract');
      assert.equal(await pg.inputValue('[data-in=dict]'), 'contract');

      // Validate live app passes evaluateDisplayPolicyCompliance
      const liveCompliance = evaluateDisplayPolicyCompliance({
        html: FILES.index,
        cssText: FILES.layoutCss + '\n' + FILES.componentsCss + '\n' + FILES.responsiveCss + '\n' + FILES.uxPolishCss,
        runtime: runtimePolicy
      });
      assert.equal(liveCompliance.ok, true, `Live compliance failed: ${JSON.stringify(liveCompliance)}`);
      report.checks.runtimePolicy = { status: 'PASS', ...runtimePolicy };

      // Verify legacy backup with prefs.size: 125 imports without error via #/data and stays fixed at 100%
      await pg.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      await pg.waitForSelector('#imp', { state: 'attached' });
      const backupPayload = JSON.stringify({
        app: 'toeic-dictionary',
        version: 2,
        exportedAt: new Date().toISOString(),
        prefs: { learnerName: 'BackupUser', avatar: 'fox', size: 125, buddy: true, anim: false, onboarded: true },
        progress: { words: {}, days: {}, totals: {} },
        sessions: {}
      });
      await pg.setInputFiles('#imp', {
        name: 'legacy-backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(backupPayload, 'utf8')
      });
      await pg.waitForFunction(() => (document.getElementById('who')?.innerText || '').includes('BackupUser'), { timeout: 10000 });
      const backupSchemaCheck = await pg.evaluate(() => ({
        whoText: document.getElementById('who')?.innerText || '',
        rootFontSize: document.documentElement.style.fontSize
      }));
      assert(backupSchemaCheck.whoText.includes('BackupUser'));
      assert.equal(backupSchemaCheck.rootFontSize, '100%');
      report.checks.legacyBackupCompat = { status: 'PASS', ...backupSchemaCheck };

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // 2. Negative Fixture Suite (7 Explicit Failure Detections)
    // -----------------------------------------------------------------------
    {
      const validRuntime = {
        htmlTouchAction: 'pan-x pan-y',
        bodyTouchAction: 'pan-x pan-y',
        wheelZoomBlocked: true,
        keyZoomBlocked: true,
        gestureBlocked: true,
        pinchBlocked: true,
        inAppZoomControlsCount: 0,
        rootFontSize: '100%'
      };
      const combinedCss = FILES.layoutCss + '\n' + FILES.componentsCss + '\n' + FILES.responsiveCss + '\n' + FILES.uxPolishCss;

      const negFixtures = [
        {
          id: '1_missing_viewport_lock',
          expectedCode: 'MISSING_VIEWPORT_LOCK',
          input: {
            html: FILES.index.replace('minimum-scale=1,maximum-scale=1,user-scalable=no,', ''),
            cssText: combinedCss,
            runtime: validRuntime
          }
        },
        {
          id: '2_duplicate_viewport_meta',
          expectedCode: 'DUPLICATE_VIEWPORT_META',
          input: {
            html: FILES.index.replace('</head>', '<meta name="viewport" content="width=device-width,initial-scale=1">\n</head>'),
            cssText: combinedCss,
            runtime: validRuntime
          }
        },
        {
          id: '3_unblocked_ctrl_wheel',
          expectedCode: 'UNBLOCKED_CTRL_WHEEL',
          input: {
            html: FILES.index,
            cssText: combinedCss,
            runtime: { ...validRuntime, wheelZoomBlocked: false }
          }
        },
        {
          id: '4_unblocked_keyboard_zoom',
          expectedCode: 'UNBLOCKED_KEYBOARD_ZOOM',
          input: {
            html: FILES.index,
            cssText: combinedCss,
            runtime: { ...validRuntime, keyZoomBlocked: false }
          }
        },
        {
          id: '5_unblocked_gesture_or_pinch',
          expectedCode: 'UNBLOCKED_GESTURE_OR_PINCH',
          input: {
            html: FILES.index,
            cssText: combinedCss,
            runtime: { ...validRuntime, gestureBlocked: false, pinchBlocked: false }
          }
        },
        {
          id: '6_global_touch_action_none',
          expectedCode: 'GLOBAL_TOUCH_ACTION_NONE',
          input: {
            html: FILES.index,
            cssText: combinedCss + '\nhtml, body { touch-action: none; }\n',
            runtime: { ...validRuntime, htmlTouchAction: 'none', bodyTouchAction: 'none' }
          }
        },
        {
          id: '7_in_app_zoom_control_present',
          expectedCode: 'IN_APP_ZOOM_CONTROL_PRESENT',
          input: {
            html: FILES.index,
            cssText: combinedCss,
            runtime: { ...validRuntime, inAppZoomControlsCount: 3, rootFontSize: '125%' }
          }
        }
      ];

      for (const fx of negFixtures) {
        const res = evaluateDisplayPolicyCompliance(fx.input);
        assert.equal(res.ok, false, `Negative fixture ${fx.id} unexpectedly passed!`);
        assert(res.defects.includes(fx.expectedCode), `Negative fixture ${fx.id} expected ${fx.expectedCode}, got ${JSON.stringify(res.defects)}`);
        report.negativeFixtures[fx.id] = { status: 'REJECTED_AS_EXPECTED', defects: res.defects };
      }
    }

    // -----------------------------------------------------------------------
    // 3. Comprehensive Responsive Viewport, Orientation & Interactive Matrix
    // -----------------------------------------------------------------------
    const VIEWPORTS = [
      { w: 320, h: 568, kind: 'portrait-compact-mobile' },
      { w: 360, h: 800, kind: 'portrait-android-mobile' },
      { w: 375, h: 667, kind: 'portrait-mobile' },
      { w: 390, h: 844, kind: 'portrait-mobile' },
      { w: 414, h: 896, kind: 'portrait-large-mobile' },
      { w: 480, h: 854, kind: 'portrait-wide-mobile' },
      { w: 568, h: 320, kind: 'landscape-short-mobile' },
      { w: 667, h: 375, kind: 'landscape-short-mobile' },
      { w: 844, h: 390, kind: 'landscape-short-mobile' },
      { w: 932, h: 430, kind: 'landscape-short-mobile' },
      { w: 500, h: 700, kind: 'split-screen-narrow' },
      { w: 600, h: 900, kind: 'tablet-breakpoint' },
      { w: 768, h: 1024, kind: 'tablet-portrait' },
      { w: 820, h: 1180, kind: 'tablet-portrait' },
      { w: 1024, h: 768, kind: 'tablet-landscape' },
      { w: 1280, h: 800, kind: 'desktop' },
      { w: 1366, h: 768, kind: 'desktop' },
      { w: 1440, h: 900, kind: 'large-desktop' },
      { w: 1600, h: 900, kind: 'large-desktop' },
      { w: 1920, h: 1080, kind: 'widescreen-desktop' }
    ];
    const ROUTES = [
      'dashboard', 'dictionary', 'word', 'flashcards', 'review',
      'roadmap', 'grammar', 'listening', 'reading', 'speaking',
      'writing', 'mocktest', 'buddy', 'settings', 'data'
    ];

    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.w, height: vp.h },
        hasTouch: vp.w < 1024,
        deviceScaleFactor: 1
      });
      const { listeningBody, manifestBody } = buildApprovedListeningFixtures();
      await ctx.route('**/data/manifest.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: manifestBody })
      );
      await ctx.route('**/data/listening/listening-library*.json*', route =>
        route.fulfill({ status: 200, contentType: 'application/json', body: listeningBody })
      );
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          learnerName: 'Minh Hoàng',
          avatar: 'panda',
          size: 100,
          buddy: true,
          anim: true,
          onboarded: true,
          pwaDismissed: true
        }));
      });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      let maxOverflow = 0;
      let maxHdrHeight = 0;
      let minBodyFont = 999;

      for (const rt of ROUTES) {
        await pg.goto(`${baseUrl}#/${rt}`, { waitUntil: 'domcontentloaded' });
        await pg.waitForSelector('#main h1', { timeout: 10000 });
        await pg.waitForTimeout(80);
        const metrics = await pg.evaluate(() => {
          const ov = document.documentElement.scrollWidth - innerWidth;
          const bodyCs = getComputedStyle(document.body);
          const appCs = getComputedStyle(document.getElementById('app'));
          const hdrRect = document.querySelector('.hdr')?.getBoundingClientRect();
          const h1 = document.querySelector('#main h1');
          const h1Font = h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0;
          const bodyFont = parseFloat(bodyCs.fontSize);
          const smallInputs = [...document.querySelectorAll('#main input, #main select, #main textarea')]
            .filter(el => el.offsetParent)
            .map(el => parseFloat(getComputedStyle(el).fontSize));
          return {
            ov,
            bodyFont,
            h1Font,
            minInputFont: smallInputs.length ? Math.min(...smallInputs) : 16,
            bodyTransform: bodyCs.transform,
            appTransform: appCs.transform,
            hdrHeight: hdrRect ? hdrRect.height : 0
          };
        });
        assert(metrics.ov <= 0, `${vp.w}x${vp.h} #/${rt}: horizontal overflow ${metrics.ov}px`);
        assert.equal(metrics.bodyTransform, 'none', `${vp.w}x${vp.h} #/${rt}: body uses transform scale hack`);
        assert.equal(metrics.appTransform, 'none', `${vp.w}x${vp.h} #/${rt}: #app uses transform scale hack`);
        assert(metrics.bodyFont >= 14, `${vp.w}x${vp.h} #/${rt}: body fontSize too small (${metrics.bodyFont}px)`);
        assert(metrics.h1Font >= 16, `${vp.w}x${vp.h} #/${rt}: h1 fontSize too small (${metrics.h1Font}px)`);
        if (vp.w < 600) {
          assert(metrics.minInputFont >= 16, `${vp.w}x${vp.h} #/${rt}: mobile input fontSize < 16px (${metrics.minInputFont}px)`);
        }
        maxOverflow = Math.max(maxOverflow, metrics.ov);
        maxHdrHeight = Math.max(maxHdrHeight, metrics.hdrHeight);
        minBodyFont = Math.min(minBodyFont, metrics.bodyFont);
      }

      // Check short-landscape --hdr compact header height
      if (vp.w > vp.h && vp.h <= 520) {
        assert(maxHdrHeight <= 50, `${vp.w}x${vp.h}: short-landscape .hdr height expected <=50px (48px), got ${maxHdrHeight}px`);
      }

      // Check 320px compact header with offline badge visible + dialogs fit viewport
      if (vp.w === 320 || vp.w === 667 || vp.w === 1920) {
        await pg.goto(`${baseUrl}#/settings`, { waitUntil: 'networkidle' });
        await pg.waitForSelector('.pwa-card');
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
          await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
          await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 3000 });
        }
        if (vp.w === 320) {
          const hdr320 = await pg.evaluate(() => {
            const off = document.getElementById('off');
            off.hidden = false;
            const ttl = document.getElementById('ttl').getBoundingClientRect();
            const offR = off.getBoundingClientRect();
            const whoR = document.getElementById('who').getBoundingClientRect();
            const hdrR = document.querySelector('.hdr').getBoundingClientRect();
            off.hidden = true;
            return {
              hdrOv: document.querySelector('.hdr').scrollWidth - hdrR.width,
              whoInside: whoR.right <= hdrR.right + 1,
              offInside: offR.right <= hdrR.right + 1,
              ttlVisible: ttl.width >= 30
            };
          });
          assert(hdr320.hdrOv <= 1 && hdr320.whoInside && hdr320.offInside && hdr320.ttlVisible,
            `320px offline header squeeze failure: ${JSON.stringify(hdr320)}`);
        }
        // Modal height respects --vvh without vertical/horizontal overflow
        await pg.click('[data-act=pwainstall]');
        await pg.waitForSelector('dialog[open]');
        const dlgMetrics = await pg.evaluate(() => {
          const d = document.querySelector('dialog[open]').getBoundingClientRect();
          return {
            inVpX: d.left >= 0 && d.right <= innerWidth + 1,
            inVpY: d.top >= 0 && d.bottom <= innerHeight + 1
          };
        });
        assert(dlgMetrics.inVpX && dlgMetrics.inVpY, `${vp.w}x${vp.h}: modal exceeded viewport ${JSON.stringify(dlgMetrics)}`);
        await pg.click('dialog [data-v=ok]');
        await pg.waitForSelector('dialog[open]', { state: 'detached', timeout: 2000 });
      }

      assert.equal(errs.length, 0, `${vp.w}x${vp.h} page errors: ${errs.join('; ')}`);
      report.viewportMatrix.push({
        viewport: `${vp.w}x${vp.h}`,
        kind: vp.kind,
        routesChecked: ROUTES.length,
        maxOverflowPx: maxOverflow,
        maxHdrHeightPx: Math.round(maxHdrHeight),
        minBodyFontPx: minBodyFont,
        status: 'PASS'
      });
      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // 4. Service Worker previous -> active Upgrade, Cache Eviction,
    //    Scope-Aware Hash Verification & Offline Cold Start (/ and /Toeic/)
    // -----------------------------------------------------------------------
    {
      const swScopes = [
        { name: 'root', url: baseUrl, expectedScopePath: '/' },
        { name: 'subpath_Toeic', url: `${baseUrl}Toeic/`, expectedScopePath: '/Toeic/' }
      ];
      report.checks.swUpgradePreviousToActive = {};

      for (const sc of swScopes) {
        const ctxSw = await browser.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 844 } });
        await ctxSw.addInitScript(() => {
          if (!localStorage.getItem('tw.prefs.v1')) {
            localStorage.setItem('tw.prefs.v1', JSON.stringify({
              learnerName: 'SW Tester',
              avatar: 'fox',
              size: 100,
              buddy: true,
              anim: true,
              onboarded: true,
              pwaDismissed: true
            }));
          }
        });
        const pSw = await ctxSw.newPage();
        pSw.on('pageerror', e => report.pageErrors.push(`sw:${sc.name}:${e.message}`));

        // Step 1-3: Install previous revision (r26) and verify stale shell + seed data cache sentinel
        serverMode = 'prev_stale';
        await pSw.goto(sc.url + '#/settings', { waitUntil: 'networkidle' });
        await pSw.waitForFunction(() => Boolean(navigator.serviceWorker && navigator.serviceWorker.controller), { timeout: 15000 });
        await pSw.waitForFunction(async prev => (await caches.keys()).includes(prev), PREV_SW_CACHE_VERSION, { timeout: 15000 });

        const stage1 = await pSw.evaluate(async ({ prev, expectedScopePath, sentinelKey }) => {
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg) throw new Error('Missing ServiceWorkerRegistration in previous stage');
          const scopeUrl = new URL(reg.scope);
          const expectedIndexUrl = new URL('./index.html', reg.scope);
          const c = await caches.open(prev);
          const reqs = await c.keys();
          const idxReq = reqs.find(r => {
            const u = new URL(r.url);
            return u.origin === expectedIndexUrl.origin && u.pathname === expectedIndexUrl.pathname;
          });
          if (!idxReq) throw new Error(`Missing previous index.html in ${prev} for scope ${reg.scope}`);
          const idxRes = await c.match(idxReq);
          const idxText = idxRes ? await idxRes.text() : '';
          const dc = await caches.open('toeic-workspace-data-v1');
          const sentinelUrl = new URL(sentinelKey, reg.scope).href;
          await dc.put(sentinelUrl, new Response(JSON.stringify({ ok: true, scope: reg.scope }), { headers: { 'Content-Type': 'application/json' } }));
          return {
            scope: reg.scope,
            scopePathOk: scopeUrl.pathname === expectedScopePath,
            prevEntryCount: reqs.length,
            staleMissingMax1: !idxText.includes('maximum-scale=1'),
            sentinelUrl
          };
        }, { prev: PREV_SW_CACHE_VERSION, expectedScopePath: sc.expectedScopePath, sentinelKey: './__sentinel-6c388__' });
        assert.equal(stage1.scopePathOk, true, `${sc.name}: unexpected registration.scope=${stage1.scope}`);
        assert.equal(stage1.prevEntryCount, UNIQUE_DECLARED_SHELL_ASSETS.length, `${sc.name}: previous shell entry count mismatch`);
        assert.equal(stage1.staleMissingMax1, true, `${sc.name}: previous shell index.html should not contain maximum-scale=1`);

        // Step 4-9: Trigger upgrade to active revision (r27), await install, activation, controllerchange & eviction
        serverMode = 'active_revision';
        const swTrans = await pSw.evaluate(async ({ active, prev, expectedCount }) => {
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg) throw new Error('Missing ServiceWorkerRegistration before update');
          let updateFound = false;
          let installedNew = false;
          let controllerChanged = false;
          const uf = new Promise(resolve => {
            reg.addEventListener('updatefound', () => {
              updateFound = true;
              const nw = reg.installing;
              if (nw) {
                if (nw.state === 'installed' || nw.state === 'activated') installedNew = true;
                nw.addEventListener('statechange', () => {
                  if (nw.state === 'installed' || nw.state === 'activated') installedNew = true;
                });
              }
              resolve(true);
            }, { once: true });
          });
          const cc = new Promise(resolve => {
            navigator.serviceWorker.addEventListener('controllerchange', () => {
              controllerChanged = true;
              resolve(true);
            }, { once: true });
          });
          await reg.update();
          await Promise.race([uf, new Promise((_, rej) => setTimeout(() => rej(new Error('updatefound timeout')), 15000))]);
          await Promise.race([cc, new Promise((_, rej) => setTimeout(() => rej(new Error('controllerchange timeout')), 15000))]);

          // Deterministically wait for active cache population AND previous cache eviction
          const deadline = Date.now() + 15000;
          let keys = [];
          let activeCount = 0;
          while (Date.now() < deadline) {
            keys = await caches.keys();
            if (keys.includes(active) && !keys.includes(prev)) {
              const ac = await caches.open(active);
              activeCount = (await ac.keys()).length;
              if (activeCount >= expectedCount) break;
            }
            await new Promise(r => setTimeout(r, 50));
          }
          return {
            updateFound,
            installedNew,
            controllerChanged,
            cacheKeys: keys,
            activeCount,
            controllerScriptURL: navigator.serviceWorker.controller?.scriptURL || null,
            controllerState: navigator.serviceWorker.controller?.state || null,
            activeScriptURL: reg.active?.scriptURL || null,
            activeState: reg.active?.state || null
          };
        }, { active: ACTIVE_SW_CACHE_VERSION, prev: PREV_SW_CACHE_VERSION, expectedCount: UNIQUE_DECLARED_SHELL_ASSETS.length });
        assert.equal(swTrans.updateFound, true, `${sc.name}: updatefound did not fire`);
        assert.equal(swTrans.controllerChanged, true, `${sc.name}: controllerchange did not fire`);
        assert.equal(swTrans.controllerState, 'activated', `${sc.name}: controller not activated`);
        assert.equal(swTrans.activeState, 'activated', `${sc.name}: registration.active not activated`);
        assert.deepEqual(
          swTrans.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')),
          [ACTIVE_SW_CACHE_VERSION],
          `${sc.name}: expected only ${ACTIVE_SW_CACHE_VERSION} shell cache, got ${JSON.stringify(swTrans.cacheKeys)}`
        );
        assert(!swTrans.cacheKeys.includes('undefined'), `${sc.name}: unexpected "undefined" cache created`);
        assert(swTrans.cacheKeys.includes('toeic-workspace-data-v1'), `${sc.name}: toeic-workspace-data-v1 must be preserved across SW upgrade`);

        // Step 10-14: Reload and verify scope-aware shell completeness + exact SHA-256 for every critical asset
        await pSw.reload({ waitUntil: 'networkidle' });
        const cachedActiveShell = await pSw.evaluate(async ({ active, declaredAssets, targetAssets, sentinelUrl, expectedScopePath }) => {
          if (typeof active !== 'string' || !active.trim()) {
            throw new Error(`Invalid active cache name passed to evaluate: ${String(active)}`);
          }
          const reg = await navigator.serviceWorker.getRegistration();
          if (!reg) throw new Error('Missing ServiceWorkerRegistration after reload');
          const allCacheKeys = await caches.keys();
          if (!allCacheKeys.includes(active)) {
            throw new Error(`Active cache "${active}" not found in caches.keys(): ${JSON.stringify(allCacheKeys)}`);
          }
          const c = await caches.open(active);
          const cachedRequests = await c.keys();
          const dataPrefix = new URL('./data/', reg.scope).pathname;

          const findCachedRequest = (asset) => {
            const expected = new URL(asset, reg.scope);
            const match = cachedRequests.find(r => {
              const u = new URL(r.url);
              return u.origin === expected.origin && u.pathname === expected.pathname;
            });
            return { expectedUrl: expected.href, match: match || null };
          };

          const missingDeclared = [];
          for (const entry of declaredAssets) {
            const { expectedUrl, match } = findCachedRequest(entry);
            if (!match) missingDeclared.push({ asset: entry, expectedUrl });
          }

          const assetReports = [];
          for (const item of targetAssets) {
            const { expectedUrl, match } = findCachedRequest(item.asset);
            if (!match) {
              assetReports.push({
                asset: item.asset,
                expectedUrl,
                matchedCacheUrl: null,
                found: false,
                actualSha256: '',
                expectedSha256: item.sha256,
                status: 'MISSING'
              });
              continue;
            }
            const res = await c.match(match);
            if (!res) {
              assetReports.push({
                asset: item.asset,
                expectedUrl,
                matchedCacheUrl: match.url,
                found: false,
                actualSha256: '',
                expectedSha256: item.sha256,
                status: 'EMPTY_RESPONSE'
              });
              continue;
            }
            const buf = await res.arrayBuffer();
            const dig = await crypto.subtle.digest('SHA-256', buf);
            const actualSha256 = Array.from(new Uint8Array(dig)).map(b => b.toString(16).padStart(2, '0')).join('');
            assetReports.push({
              asset: item.asset,
              expectedUrl,
              matchedCacheUrl: match.url,
              found: true,
              actualSha256,
              expectedSha256: item.sha256,
              status: actualSha256 === item.sha256 ? 'PASS' : 'HASH_MISMATCH'
            });
          }

          const dc = await caches.open('toeic-workspace-data-v1');
          const sentinelRes = await dc.match(sentinelUrl);
          const sentinel = sentinelRes ? await sentinelRes.json() : null;

          return {
            registrationScope: reg.scope,
            scopePathOk: new URL(reg.scope).pathname === expectedScopePath,
            controllerScriptURL: navigator.serviceWorker.controller?.scriptURL || null,
            controllerState: navigator.serviceWorker.controller?.state || null,
            activeScriptURL: reg.active?.scriptURL || null,
            activeState: reg.active?.state || null,
            waitingScriptURL: reg.waiting?.scriptURL || null,
            installingScriptURL: reg.installing?.scriptURL || null,
            allCacheKeys,
            shellCount: cachedRequests.length,
            dataEntriesInShellCache: cachedRequests.map(r => new URL(r.url).pathname).filter(p => p.startsWith(dataPrefix)),
            missingDeclared,
            assetReports,
            sentinelOk: sentinel?.ok === true && sentinel?.scope === reg.scope
          };
        }, {
          active: ACTIVE_SW_CACHE_VERSION,
          declaredAssets: UNIQUE_DECLARED_SHELL_ASSETS,
          targetAssets: TARGET_ASSETS,
          sentinelUrl: stage1.sentinelUrl,
          expectedScopePath: sc.expectedScopePath
        });

        assert.equal(cachedActiveShell.scopePathOk, true, `${sc.name}: scope mismatch after reload`);
        assert.equal(cachedActiveShell.controllerState, 'activated', `${sc.name}: controller not activated after reload`);
        assert.equal(cachedActiveShell.shellCount, UNIQUE_DECLARED_SHELL_ASSETS.length, `${sc.name}: shell cache count ${cachedActiveShell.shellCount} !== declared unique count ${UNIQUE_DECLARED_SHELL_ASSETS.length}`);
        assert.deepEqual(cachedActiveShell.missingDeclared, [], `${sc.name}: missing declared SHELL_ASSETS: ${JSON.stringify(cachedActiveShell.missingDeclared)}`);
        assert.deepEqual(cachedActiveShell.dataEntriesInShellCache, [], `${sc.name}: data entries leaked into shell cache`);
        assert.equal(cachedActiveShell.sentinelOk, true, `${sc.name}: data cache sentinel missing or corrupted`);
        const failedAssets = cachedActiveShell.assetReports.filter(r => r.status !== 'PASS');
        assert.equal(failedAssets.length, 0, `${sc.name}: Cached active shell (${ACTIVE_SW_CACHE_VERSION}) verification failed: ${JSON.stringify(failedAssets, null, 2)}`);

        // Step 15: Offline cold start verification
        await ctxSw.setOffline(true);
        const pOff = await ctxSw.newPage();
        pOff.on('pageerror', e => report.pageErrors.push(`offline:${sc.name}:${e.message}`));
        await pOff.goto(sc.url + '#/settings', { waitUntil: 'domcontentloaded' });
        await pOff.waitForSelector('#pf-name', { timeout: 10000 });
        const offCheck = await pOff.evaluate(() => {
          const wEvt = new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, cancelable: true });
          document.dispatchEvent(wEvt);
          return {
            hasShell: Boolean(document.getElementById('shell')),
            rootFontSize: document.documentElement.style.fontSize,
            sizeChips: document.querySelectorAll('[data-act=size]').length,
            wheelBlockedOffline: wEvt.defaultPrevented
          };
        });
        assert.equal(offCheck.hasShell, true);
        assert.equal(offCheck.rootFontSize, '100%');
        assert.equal(offCheck.sizeChips, 0);
        assert.equal(offCheck.wheelBlockedOffline, true);

        report.checks.swUpgradePreviousToActive[sc.name] = {
          status: 'PASS',
          scope: cachedActiveShell.registrationScope,
          controllerScriptURL: cachedActiveShell.controllerScriptURL,
          activeCache: ACTIVE_SW_CACHE_VERSION,
          previousCache: PREV_SW_CACHE_VERSION,
          shellCount: cachedActiveShell.shellCount,
          cacheKeys: cachedActiveShell.allCacheKeys,
          verifiedAssets: cachedActiveShell.assetReports.map(r => ({ asset: r.asset, status: r.status })),
          offCheck
        };
        await ctxSw.close();
      }
    }

    // -----------------------------------------------------------------------
    // 5. Post-Run Integrity Invariance Check
    // -----------------------------------------------------------------------
    const integrityPost = verifyDataIntegrity();
    assert.equal(integrityPost.ok, true);
    assert.equal(integrityPost.DATA_TREE_SHA256, integrityPre.DATA_TREE_SHA256);
    assert.equal(integrityPost.AUDIO_SHA256, integrityPre.AUDIO_SHA256);
    assert.equal(sha1File('data/manifest.json'), protectedHashesBefore.manifest);
    assert.equal(sha1File('data/grammar/lessons.json'), protectedHashesBefore.grammar);
    assert.equal(sha1File('data/readings/reading-library-2.96.18-r8.json'), protectedHashesBefore.readingR8);
    assert.equal(sha1File('data/listening/listening-library-2.96.8.json'), protectedHashesBefore.listening2968);
    assert.equal(report.pageErrors.length, 0, `Unexpected page errors: ${report.pageErrors.join('; ')}`);

    console.log('PHASE_6C_3_8_8_PASS', JSON.stringify({
      viewportsVerified: report.viewportMatrix.length,
      routesPerViewport: ROUTES.length,
      negativeFixturesPassed: Object.keys(report.negativeFixtures).length,
      swCacheVersion: ACTIVE_SW_CACHE_VERSION,
      swPreviousCacheVersion: PREV_SW_CACHE_VERSION,
      swScopesVerified: Object.keys(report.checks.swUpgradePreviousToActive),
      declaredShellAssetsCount: UNIQUE_DECLARED_SHELL_ASSETS.length,
      targetAssetsVerifiedCount: TARGET_ASSETS.length,
      dataIntegritySha256: integrityPost.DATA_TREE_SHA256,
      audioIntegritySha256: integrityPost.AUDIO_SHA256
    }, null, 2));
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
}

run().catch(err => {
  console.error('PHASE_6C_3_8_8_FAILED', err);
  process.exit(1);
});
