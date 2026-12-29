// Phase 6C.3.8.1 — Wave 1 Critical Accessibility, Data Safety & UX Hardening E2E Test.
// Isolated synthetic browser contexts only. Never modifies datasets, manifest, or real learner data.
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
  '.jpg': 'image/jpeg'
};

const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const ROOT = process.cwd();

const readBuf = rel => fs.readFileSync(path.join(ROOT, rel));
const readTxt = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const FILES = {
  sw: readTxt('sw.js'),
  index: readTxt('index.html'),
  manifest: readTxt('manifest.webmanifest'),
  app: readTxt('assets/js/app.js'),
  progress: readTxt('assets/js/data/progress.js'),
  screens: readTxt('assets/js/modules/screens.js'),
  learn: readTxt('assets/js/modules/learn.js'),
  layoutCss: readTxt('assets/css/layout.css'),
  responsiveCss: readTxt('assets/css/responsive.css'),
  maskablePng: readBuf('assets/icons/icon-maskable-512.png'),
  maskableSvg: readTxt('assets/icons/icon-maskable.svg')
};

assert(FILES.sw.includes("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r24';"), 'Expected sw.js at r24');
assert(FILES.sw.includes("'./assets/icons/icon-maskable-512.png'"), 'Expected icon-maskable-512.png precached in sw.js');

// Construct realistic simulated pre-Wave-1 r23 assets for transition testing.
const STALE_R23_SW = FILES.sw
  .replace("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r24';", "const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r23';")
  .replace("  './assets/icons/icon-maskable-512.png',\n", '');
const STALE_INDEX = FILES.index.replace(
  'content="width=device-width,initial-scale=1,viewport-fit=cover"',
  'content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"'
);
const STALE_APP = FILES.app + '\n// simulated-r23-pre-wave1\n';
const STALE_PROGRESS = FILES.progress + '\n// simulated-r23-pre-wave1\n';
const STALE_SCREENS = FILES.screens + '\n// simulated-r23-pre-wave1\n';
const STALE_LEARN = FILES.learn + '\n// simulated-r23-pre-wave1\n';
const STALE_LAYOUT = FILES.layoutCss + '\n/* simulated-r23-pre-wave1 */\n';
const STALE_RESPONSIVE = FILES.responsiveCss + '\n/* simulated-r23-pre-wave1 */\n';
const STALE_MANIFEST = JSON.stringify({
  ...JSON.parse(FILES.manifest),
  icons: JSON.parse(FILES.manifest).icons.filter(i => i.purpose !== 'maskable')
}, null, 2);

const TARGET_HASHES = {
  index: sha256(Buffer.from(FILES.index)),
  manifest: sha256(Buffer.from(FILES.manifest)),
  app: sha256(Buffer.from(FILES.app)),
  progress: sha256(Buffer.from(FILES.progress)),
  screens: sha256(Buffer.from(FILES.screens)),
  learn: sha256(Buffer.from(FILES.learn)),
  layoutCss: sha256(Buffer.from(FILES.layoutCss)),
  responsiveCss: sha256(Buffer.from(FILES.responsiveCss)),
  maskablePng: sha256(FILES.maskablePng)
};

let serverMode = 'r24_real';
let shardDelayMs = 0;

function startServer() {
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';

    if (serverMode === 'r23_stale') {
      const overrides = {
        '/sw.js': ['application/javascript; charset=utf-8', STALE_R23_SW],
        '/index.html': ['text/html; charset=utf-8', STALE_INDEX],
        '/manifest.webmanifest': ['application/manifest+json; charset=utf-8', STALE_MANIFEST],
        '/assets/js/app.js': ['application/javascript; charset=utf-8', STALE_APP],
        '/assets/js/data/progress.js': ['application/javascript; charset=utf-8', STALE_PROGRESS],
        '/assets/js/modules/screens.js': ['application/javascript; charset=utf-8', STALE_SCREENS],
        '/assets/js/modules/learn.js': ['application/javascript; charset=utf-8', STALE_LEARN],
        '/assets/css/layout.css': ['text/css; charset=utf-8', STALE_LAYOUT],
        '/assets/css/responsive.css': ['text/css; charset=utf-8', STALE_RESPONSIVE]
      };
      if (overrides[u]) {
        res.writeHead(200, { 'Content-Type': overrides[u][0], 'Cache-Control': 'no-store' });
        res.end(overrides[u][1]);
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
    const send = () => {
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(fp).pipe(res);
    };
    if (shardDelayMs > 0 && /^\/data\/vocabulary\/[A-Z]\.json$/.test(u)) {
      setTimeout(send, shardDelayMs);
    } else {
      send();
    }
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/` });
  }));
}

async function launchBrowser() {
  const fallback = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  try {
    return await chromium.launch({ headless: true });
  } catch (e) {
    if (fs.existsSync(fallback)) return await chromium.launch({ headless: true, executablePath: fallback });
    throw e;
  }
}

async function main() {
  const { srv, baseUrl } = await startServer();
  const browser = await launchBrowser();
  const report = { status: 'PENDING', checks: {}, pageErrors: [] };

  try {
    // =========================================================================
    // 1. STATIC CHECKS (Zoom, Maskable Icon, Manifest)
    // =========================================================================
    const viewportMatch = FILES.index.match(/<meta\s+name="viewport"\s+content="([^"]+)"/i);
    assert(viewportMatch, 'Viewport meta missing');
    const viewportContent = viewportMatch[1];
    assert(!/maximum-scale\s*=\s*1(\b|$)/i.test(viewportContent), `viewport still locks maximum-scale=1: ${viewportContent}`);
    assert(!/user-scalable\s*=\s*no/i.test(viewportContent), `viewport still sets user-scalable=no: ${viewportContent}`);

    assert(!/gesturestart|gesturechange|gestureend/.test(FILES.app), 'app.js still contains Safari gesture blocker');
    assert(!/e\.ctrlKey\|\|e\.metaKey/.test(FILES.app), 'app.js still contains Ctrl/Cmd zoom blocker');
    assert(!/touch-action\s*:\s*pan-x\s+pan-y/i.test(FILES.layoutCss), 'layout.css still locks touch-action:pan-x pan-y');
    assert(!/html\s*,\s*body\s*\{[^}]*touch-action\s*:\s*manipulation/i.test(FILES.responsiveCss), 'responsive.css still sets html,body touch-action:manipulation');

    const manifestObj = JSON.parse(FILES.manifest);
    assert.equal(manifestObj.id, './');
    assert.equal(manifestObj.start_url, './');
    assert.equal(manifestObj.scope, './');
    const anyIcons = manifestObj.icons.filter(i => i.purpose === 'any');
    const maskableIcons = manifestObj.icons.filter(i => i.purpose === 'maskable');
    assert.equal(anyIcons.length, 3, 'Expected all 3 existing any icons preserved');
    assert.equal(maskableIcons.length, 1, 'Expected 1 maskable icon entry');
    assert.equal(maskableIcons[0].src, './assets/icons/icon-maskable-512.png');
    assert.equal(maskableIcons[0].sizes, '512x512');
    assert.equal(maskableIcons[0].type, 'image/png');

    const pngSig = FILES.maskablePng.subarray(0, 8).toString('hex');
    const pngW = FILES.maskablePng.readUInt32BE(16);
    const pngH = FILES.maskablePng.readUInt32BE(20);
    const pngColorType = FILES.maskablePng[25];
    assert.equal(pngSig, '89504e470d0a1a0a');
    assert.equal(pngW, 512);
    assert.equal(pngH, 512);
    assert.equal(pngColorType, 2, 'Expected full-bleed opaque RGB PNG (colorType=2)');
    assert(!/rx="28"/.test(FILES.maskableSvg), 'maskable SVG should not clip corners with rx=28');
    assert(/transform="translate\(64 64\) scale\(0\.72\) translate\(-64 -64\)"/.test(FILES.maskableSvg), 'maskable SVG must center artwork in 80% safe zone');

    report.checks.maskableIcon = {
      status: 'PASS',
      manifestId: manifestObj.id,
      anyIcons: anyIcons.length,
      maskableIcon: maskableIcons[0],
      pngBytes: FILES.maskablePng.length,
      dimensions: `${pngW}x${pngH}`,
      colorType: pngColorType
    };

    // =========================================================================
    // 2. FRESH CONTEXT: ZOOM, #pf-name, MOCK TEST AI, TOUCH TARGETS, VOCABPOOL
    // =========================================================================
    serverMode = 'r24_real';
    const ctxMain = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'allow' });
    const page = await ctxMain.newPage();
    page.on('pageerror', e => report.pageErrors.push(`main:${e.message}`));

    await page.goto(baseUrl + '#/dashboard', { waitUntil: 'networkidle' });
    await page.waitForSelector('#main', { timeout: 10000 });

    // 2a. Zoom runtime event check (Ctrl+wheel, Ctrl+=, Ctrl+-, Ctrl+0 must NOT be defaultPrevented)
    const zoomRuntime = await page.evaluate(() => {
      const wEv = new WheelEvent('wheel', { ctrlKey: true, deltaY: -120, cancelable: true, bubbles: true });
      document.dispatchEvent(wEv);
      const kPlus = new KeyboardEvent('keydown', { key: '=', ctrlKey: true, cancelable: true, bubbles: true });
      document.dispatchEvent(kPlus);
      const kMinus = new KeyboardEvent('keydown', { key: '-', ctrlKey: true, cancelable: true, bubbles: true });
      document.dispatchEvent(kMinus);
      const kZero = new KeyboardEvent('keydown', { key: '0', ctrlKey: true, cancelable: true, bubbles: true });
      document.dispatchEvent(kZero);
      return {
        wheelDefaultPrevented: wEv.defaultPrevented,
        plusDefaultPrevented: kPlus.defaultPrevented,
        minusDefaultPrevented: kMinus.defaultPrevented,
        zeroDefaultPrevented: kZero.defaultPrevented,
        htmlTouchAction: getComputedStyle(document.documentElement).touchAction,
        bodyTouchAction: getComputedStyle(document.body).touchAction,
        viewportMeta: document.querySelector('meta[name="viewport"]')?.content || ''
      };
    });
    assert.equal(zoomRuntime.wheelDefaultPrevented, false);
    assert.equal(zoomRuntime.plusDefaultPrevented, false);
    assert.equal(zoomRuntime.minusDefaultPrevented, false);
    assert.equal(zoomRuntime.zeroDefaultPrevented, false);
    assert.equal(zoomRuntime.htmlTouchAction, 'auto');
    assert.equal(zoomRuntime.bodyTouchAction, 'auto');

    // Check layout remains usable at 1.5x zoom on 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    const zoomLayout = await page.evaluate(() => {
      document.documentElement.style.zoom = '1.5';
      const sw = document.documentElement.scrollWidth;
      const cw = document.documentElement.clientWidth;
      document.documentElement.style.zoom = '';
      return { scrollWidth: sw, clientWidth: cw, hasMain: Boolean(document.querySelector('#main')) };
    });
    assert.equal(zoomLayout.hasMain, true);
    await page.setViewportSize({ width: 1280, height: 800 });

    report.checks.zoomAccessibility = {
      status: 'PASS',
      viewportMeta: zoomRuntime.viewportMeta,
      eventsAllowed: true,
      touchAction: `${zoomRuntime.htmlTouchAction}/${zoomRuntime.bodyTouchAction}`,
      zoom150Usable: zoomLayout.hasMain,
      zoom150Ratio: +(zoomLayout.scrollWidth / Math.max(1, zoomLayout.clientWidth)).toFixed(2)
    };

    // 2b. #pf-name accessible label + save/reload persistence
    await page.goto(baseUrl + '#/settings', { waitUntil: 'networkidle' });
    await page.waitForSelector('#pf-name', { timeout: 10000 });
    const labelCheck = await page.evaluate(() => {
      const inp = document.getElementById('pf-name');
      const explicitLabel = document.querySelector('label[for="pf-name"]');
      const labels = inp?.labels ? Array.from(inp.labels).map(l => l.textContent.trim()) : [];
      inp.focus();
      return {
        hasExplicitFor: Boolean(explicitLabel),
        forValue: explicitLabel?.getAttribute('for') || '',
        labels,
        focused: document.activeElement === inp
      };
    });
    assert.equal(labelCheck.hasExplicitFor, true);
    assert.equal(labelCheck.forValue, 'pf-name');
    assert(labelCheck.labels.some(t => t.includes('Tên hiển thị')), `Unexpected labels: ${JSON.stringify(labelCheck.labels)}`);
    assert.equal(labelCheck.focused, true);

    await page.fill('#pf-name', 'Wave1 Learner');
    await page.click('[data-act=psave]');
    await page.reload({ waitUntil: 'networkidle' });
    await page.goto(baseUrl + '#/settings', { waitUntil: 'networkidle' });
    await page.waitForSelector('#pf-name', { timeout: 10000 });
    const savedName = await page.inputValue('#pf-name');
    assert.equal(savedName, 'Wave1 Learner');

    report.checks.settingsAccessibleLabel = {
      status: 'PASS',
      ...labelCheck,
      savedNameAfterReload: savedName
    };

    // 2c. Active Mock Test Hỏi Google AI suppression + post-test review preserved + practice routes preserved
    await page.goto(baseUrl + '#/mocktest', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-act=mstart], [data-act=mmode]', { timeout: 15000 });
    if (await page.locator('[data-act=mmode][data-arg="mini"]').count()) {
      await page.click('[data-act=mmode][data-arg="mini"]');
      await page.waitForTimeout(400);
    }
    await page.waitForSelector('[data-act=mstart]', { timeout: 15000 });
    await page.click('[data-act=mstart]');
    await page.waitForSelector('[data-act=ans]', { timeout: 10000 });

    const activeMockCheck = await page.evaluate(() => {
      const btnCount = document.querySelectorAll('[data-act="ai"][data-arg="mocktest"]').length;
      const origOpen = window.open;
      let openCalled = false;
      window.open = () => { openCalled = true; return null; };
      // Synthetically dispatch click on a temporary [data-act=ai][data-arg=mocktest] button to test handler guard
      const fake = document.createElement('button');
      fake.dataset.act = 'ai';
      fake.dataset.arg = 'mocktest';
      document.getElementById('main').appendChild(fake);
      fake.click();
      fake.remove();
      const handoffDialog = Boolean(document.querySelector('#dlg-root .dlg, dialog[open]'));
      const toastText = document.getElementById('toasts')?.textContent || '';
      window.open = origOpen;
      return { btnCount, openCalled, handoffDialog, toastText };
    });
    assert.equal(activeMockCheck.btnCount, 0, 'Active mock test answer phase must NOT render Hỏi Google AI button');
    assert.equal(activeMockCheck.openCalled, false, 'ai(mocktest) must NOT call window.open while active');
    assert.equal(activeMockCheck.handoffDialog, false, 'ai(mocktest) must NOT open handoff dialog while active');
    assert(activeMockCheck.toastText.includes('Tạm ẩn'), `Expected guard info toast, got: ${activeMockCheck.toastText}`);

    // Submit & confirm mock test -> review screen MUST retain Hỏi Google AI
    await page.click('[data-act=msubmit]');
    await page.waitForSelector('[data-act=mconfirm]', { timeout: 10000 });
    await page.click('[data-act=mconfirm]');
    await page.waitForSelector('dialog[open] [data-v="ok"]', { timeout: 10000 });
    await page.click('dialog[open] [data-v="ok"]');
    await page.waitForSelector('[data-act=mreset]', { timeout: 10000 });
    const reviewMockAiCount = await page.locator('[data-act="ai"][data-arg="mocktest"]').count();
    assert.equal(reviewMockAiCount, 1, 'Post-test review screen must preserve Hỏi Google AI button');

    // Verify practice routes retain Hỏi Google AI (grammar/reading live; listening is intentionally editorial-gated)
    const practiceAi = {};
    for (const [route, arg] of [['grammar', 'grammar'], ['reading', 'reading']]) {
      await page.goto(baseUrl + '#/' + route, { waitUntil: 'networkidle' });
      await page.waitForSelector(`[data-act="ai"][data-arg="${arg}"]`, { timeout: 10000 });
      practiceAi[route] = await page.locator(`[data-act="ai"][data-arg="${arg}"]`).count();
      assert(practiceAi[route] >= 1, `Expected Hỏi Google AI preserved on #/${route}`);
    }
    const contentJs = readTxt('assets/js/modules/content.js');
    assert(contentJs.includes('data-act="ai" data-arg="listening"'), 'Expected listening Hỏi Google AI markup preserved in content.js');
    await page.goto(baseUrl + '#/listening', { waitUntil: 'networkidle' });
    await page.waitForSelector('#main', { timeout: 10000 });
    practiceAi.listening = {
      editorialGateActive: (await page.locator('#main').innerText()).includes('kiểm duyệt'),
      sourceButtonPreserved: true
    };

    report.checks.activeMockTestHandoff = {
      status: 'PASS',
      activeAnswerButtonCount: activeMockCheck.btnCount,
      handlerGuardBlocked: true,
      reviewButtonCount: reviewMockAiCount,
      practiceRoutesPreserved: practiceAi
    };

    // 2d. Touch target check (>= 28px width & height) across 4 viewports on key routes
    const viewports = [
      { width: 360, height: 740 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 }
    ];
    const routes = ['dashboard', 'settings', 'data', 'dictionary', 'grammar', 'listening', 'reading'];
    const smallTargets = [];
    const footerMetrics = [];
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const rt of routes) {
        await page.goto(baseUrl + '#/' + rt, { waitUntil: 'networkidle' });
        await page.waitForTimeout(200);
        const res = await page.evaluate(({ vpLabel, rt }) => {
          const footerLinks = Array.from(document.querySelectorAll('.app-footer a')).map(el => {
            const r = el.getBoundingClientRect();
            return { vp: vpLabel, rt, text: el.textContent.trim(), w: +r.width.toFixed(1), h: +r.height.toFixed(1) };
          });
          const bad = [];
          const els = document.querySelectorAll('button, a[href], input:not([type=hidden]), select, summary');
          for (const el of els) {
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width < 27.5 || r.height < 27.5) {
              bad.push({
                vp: vpLabel,
                rt,
                tag: el.tagName.toLowerCase(),
                cls: el.className,
                text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
                w: +r.width.toFixed(1),
                h: +r.height.toFixed(1)
              });
            }
          }
          return { footerLinks, bad };
        }, { vpLabel: `${vp.width}x${vp.height}`, rt });
        footerMetrics.push(...res.footerLinks);
        smallTargets.push(...res.bad);
      }
    }
    const minFooterW = Math.min(...footerMetrics.map(m => m.w));
    const minFooterH = Math.min(...footerMetrics.map(m => m.h));
    assert(footerMetrics.length > 0 && minFooterW >= 28 && minFooterH >= 28, `Footer link below 28px: min ${minFooterW}x${minFooterH}`);
    assert.equal(smallTargets.length, 0, `Found <28px interactive targets: ${JSON.stringify(smallTargets.slice(0, 10))}`);
    await page.setViewportSize({ width: 1280, height: 800 });

    report.checks.touchTargets = {
      status: 'PASS',
      viewportsTested: viewports.map(v => `${v.width}x${v.height}`),
      routesTested: routes,
      footerLinkSamples: footerMetrics.length,
      minFooterWidth: minFooterW,
      minFooterHeight: minFooterH,
      targetsBelow28px: smallTargets.length
    };

    // 2e. vocabPool() equivalence, deterministic A–Z order, timing, partial & all-fail error handling
    shardDelayMs = 20;
    const vocabRes = await page.evaluate(async () => {
      const prog = await import('/assets/js/data/progress.js');
      const loader = await import('/assets/js/data/loader.js');

      const m = await loader.manifest();
      const letters = loader.letterList(m);

      const resetCache = async () => {
        loader.resetDataLoaderCache();
        try { await caches.delete('toeic-workspace-data-v1'); } catch {}
      };

      // Clear data cache & measure sequential reference baseline
      await resetCache();
      const seqStart = performance.now();
      const seqOut = [];
      for (const L of letters) {
        const ws = await loader.letterWords(L);
        for (const w of ws) {
          const s0 = w.senses?.[0] || {};
          seqOut.push({
            id: w.id, word: w.word, phonetic: w.phonetic?.us || '', pos: s0.pos || '',
            meaning: s0.meaning_vi || '', definition: s0.definition_en || '', tips: w.tips || w.tip || '',
            cefr: w.cefr_level || '', example: w.examples?.[0] || null, topics: w.topics || [], letter: L
          });
        }
      }
      const seqMs = +(performance.now() - seqStart).toFixed(1);

      // Clear data cache & measure concurrent Promise.all vocabPool()
      await resetCache();
      const parStart = performance.now();
      const parOut = await prog.vocabPool();
      const parMs = +(performance.now() - parStart).toFixed(1);
      const okStatus = prog.getLastVocabPoolStatus();

      const deepEqual = JSON.stringify(seqOut) === JSON.stringify(parOut);
      const uniqueIds = new Set(parOut.map(x => x.id)).size;

      // Fault-inject partial failure (Z fails)
      await resetCache();
      const origFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input.url;
        if (/(^|\/)data\/vocabulary\/Z\.json(\?|$)/.test(url)) {
          return new Response('boom', { status: 500 });
        }
        return origFetch(input, init);
      };
      const partialPool = await prog.vocabPool();
      const partialStatus = prog.getLastVocabPoolStatus();

      // Fault-inject all-shard failure
      await resetCache();
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input.url;
        if (/(^|\/)data\/vocabulary\/[A-Z]\.json(\?|$)/.test(url)) {
          return new Response('boom', { status: 500 });
        }
        return origFetch(input, init);
      };
      let allFailCode = '';
      let allFailCount = 0;
      try {
        await prog.vocabPool();
      } catch (e) {
        allFailCode = e?.code || '';
        allFailCount = e?.failedLetters?.length || 0;
      }
      const allFailStatus = prog.getLastVocabPoolStatus();
      window.fetch = origFetch;

      return {
        letterCount: letters.length,
        seqCount: seqOut.length,
        parCount: parOut.length,
        uniqueIds,
        deepEqual,
        seqMsWith20msShardDelay: seqMs,
        parMsWith20msShardDelay: parMs,
        okStatus,
        partialCount: partialPool.length,
        partialStatus,
        allFailCode,
        allFailCount,
        allFailStatus
      };
    });
    shardDelayMs = 0;

    assert.equal(vocabRes.deepEqual, true, 'Concurrent vocabPool() output must match sequential A–Z reference exactly');
    assert.equal(vocabRes.parCount, vocabRes.uniqueIds, 'Duplicate IDs detected in vocabPool()');
    assert.equal(vocabRes.okStatus.failedLetters.length, 0);
    assert(vocabRes.partialStatus.failedLetters.includes('Z'), 'Partial failure did not record Z');
    assert(vocabRes.partialCount < vocabRes.parCount && vocabRes.partialCount > 0);
    assert.equal(vocabRes.allFailCode, 'VOCAB_POOL_LOAD_FAILED');
    assert.equal(vocabRes.allFailCount, vocabRes.letterCount);
    assert.equal(vocabRes.allFailStatus.okLetters, 0);

    report.checks.vocabPoolOptimization = {
      status: 'PASS',
      ...vocabRes
    };

    // 2f. loadProgress() / writeProgress() data safety Cases A–G
    const progSafety = await page.evaluate(async () => {
      const prog = await import('/assets/js/data/progress.js');
      const storeMod = await import('/assets/js/data/store.js');
      const sess = await import('/assets/js/modules/sessions.js');

      // Ensure clean DB start for Case A
      await storeMod.idb.del(prog.PKEY);
      const aRes = await prog.loadProgress();
      const aStatus = prog.getProgressLoadStatus();
      const aBlocked = prog.isProgressWriteBlocked();

      // Case B: valid existing record
      const seed = prog.emptyProgress();
      seed.totals.reviews = 42;
      seed.words.w_keep = { box: 3, seen: 5, right: 4, wrong: 1, last: 123456, due: 999999 };
      await prog.writeProgress(seed);
      const bRes = await prog.loadProgress();
      const bStatus = prog.getProgressLoadStatus();

      // Case F prep: seed session crash mirror
      localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({ sentinel: 'keep-me' }));

      // Case C: inject IDB read rejection for tw.progress.v1
      const origGet = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        if (key === prog.PKEY) {
          throw new DOMException('Simulated IDB read failure', 'UnknownError');
        }
        return origGet.call(this, key);
      };

      const cRes = await prog.loadProgress();
      const cStatus = prog.getProgressLoadStatus();
      const cBlocked = prog.isProgressWriteBlocked();

      // Case D: attempted writeProgress() while blocked MUST reject with PROGRESS_READ_UNCERTAIN
      let dErrCode = '';
      try {
        const overwrite = prog.emptyProgress();
        overwrite.totals.reviews = 0;
        await prog.writeProgress(overwrite);
      } catch (e) {
        dErrCode = e?.code || '';
      }

      // Restore IDB get and verify original record is COMPLETELY untouched!
      IDBObjectStore.prototype.get = origGet;
      const rawAfterBlockedWrite = await storeMod.idb.get(prog.PKEY);

      // Case E: retry loadProgress() after IDB recovery
      const eRes = await prog.loadProgress();
      const eStatus = prog.getProgressLoadStatus();
      const eBlocked = prog.isProgressWriteBlocked();
      eRes.totals.reviews = 43;
      await prog.writeProgress(eRes);
      const afterRecoveryWrite = await storeMod.idb.get(prog.PKEY);

      // Case F check: session mirror intact
      const mirrorAfter = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || 'null');
      localStorage.removeItem('tw.sessions.mirror.v1');

      return {
        caseA: { state: aStatus.state, failed: aStatus.failed, blocked: aBlocked, reviews: aRes.totals.reviews },
        caseB: { state: bStatus.state, failed: bStatus.failed, reviews: bRes.totals.reviews, hasWord: Boolean(bRes.words.w_keep) },
        caseC: { state: cStatus.state, failed: cStatus.failed, blocked: cBlocked, hasErrorMsg: Boolean(cStatus.error), reviewsReturned: cRes.totals.reviews },
        caseD: { errCode: dErrCode, dbStillIntactReviews: rawAfterBlockedWrite?.totals?.reviews, dbStillHasWord: Boolean(rawAfterBlockedWrite?.words?.w_keep) },
        caseE: { state: eStatus.state, failed: eStatus.failed, blocked: eBlocked, reviewsLoaded: eRes.totals.reviews - 1, reviewsAfterWrite: afterRecoveryWrite?.totals?.reviews },
        caseF: { mirrorSentinel: mirrorAfter?.sentinel, hasSessionMod: Boolean(sess) }
      };
    });

    assert.equal(progSafety.caseA.state, 'empty');
    assert.equal(progSafety.caseA.failed, false);
    assert.equal(progSafety.caseA.blocked, false);
    assert.equal(progSafety.caseB.state, 'ok');
    assert.equal(progSafety.caseB.reviews, 42);
    assert.equal(progSafety.caseB.hasWord, true);
    assert.equal(progSafety.caseC.state, 'error');
    assert.equal(progSafety.caseC.failed, true);
    assert.equal(progSafety.caseC.blocked, true);
    assert.equal(progSafety.caseC.hasErrorMsg, true);
    assert.equal(progSafety.caseD.errCode, 'PROGRESS_READ_UNCERTAIN');
    assert.equal(progSafety.caseD.dbStillIntactReviews, 42);
    assert.equal(progSafety.caseD.dbStillHasWord, true);
    assert.equal(progSafety.caseE.state, 'ok');
    assert.equal(progSafety.caseE.failed, false);
    assert.equal(progSafety.caseE.blocked, false);
    assert.equal(progSafety.caseE.reviewsLoaded, 42);
    assert.equal(progSafety.caseE.reviewsAfterWrite, 43);
    assert.equal(progSafety.caseF.mirrorSentinel, 'keep-me');

    // Case G: full page reload preserves recovered progress
    await page.reload({ waitUntil: 'networkidle' });
    const caseG = await page.evaluate(async () => {
      const prog = await import('/assets/js/data/progress.js');
      const loaded = await prog.loadProgress();
      return { reviews: loaded.totals.reviews, hasWord: Boolean(loaded.words.w_keep), state: prog.getProgressLoadStatus().state };
    });
    assert.equal(caseG.state, 'ok');
    assert.equal(caseG.reviews, 43);
    assert.equal(caseG.hasWord, true);
    progSafety.caseG = caseG;

    // Boot-time UI retry toast check in a separate isolated context
    const ctxRetry = await browser.newContext({ serviceWorkers: 'allow' });
    const pRetry = await ctxRetry.newPage();
    pRetry.on('pageerror', e => report.pageErrors.push(`retry:${e.message}`));
    await pRetry.addInitScript(() => {
      window.__twFailProgressOnce = true;
      const origGet = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        if (window.__twFailProgressOnce && key === 'tw.progress.v1') {
          throw new DOMException('Boot read error', 'UnknownError');
        }
        return origGet.call(this, key);
      };
    });
    await pRetry.goto(baseUrl + '#/dashboard', { waitUntil: 'networkidle' });
    await pRetry.waitForSelector('.toast[data-id="progress-load-err"]', { timeout: 10000 });
    const retryToastVisible = await pRetry.locator('.toast[data-id="progress-load-err"]').isVisible();
    assert.equal(retryToastVisible, true);
    await pRetry.evaluate(() => { window.__twFailProgressOnce = false; });
    await pRetry.click('.toast[data-id="progress-load-err"] [data-a]');
    await pRetry.waitForTimeout(400);
    const afterBootRetry = await pRetry.evaluate(async () => {
      const prog = await import('/assets/js/data/progress.js');
      return prog.getProgressLoadStatus();
    });
    assert.equal(afterBootRetry.failed, false);
    assert.equal(afterBootRetry.state, 'empty');
    progSafety.bootRetryToastRecovery = { status: 'PASS', retryToastVisible, afterBootRetry };
    await ctxRetry.close();
    await ctxMain.close();

    report.checks.loadProgressDataSafety = { status: 'PASS', ...progSafety };

    // =========================================================================
    // 3. SERVICE WORKER r23 -> r24 CACHE PROPAGATION & OFFLINE COLD STARTUP
    // =========================================================================
    const ctxSw = await browser.newContext({ serviceWorkers: 'allow' });
    const pSw = await ctxSw.newPage();
    pSw.on('pageerror', e => report.pageErrors.push(`sw:${e.message}`));

    const hashInBrowser = async (str) => pSw.evaluate(async (s) => {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }, str);

    // Stage 1: Install simulated r23 with stale pre-Wave-1 assets + seed toeic-workspace-data-v1
    serverMode = 'r23_stale';
    await pSw.goto(baseUrl + '#/dashboard', { waitUntil: 'networkidle' });
    await pSw.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 15000 });
    await pSw.waitForFunction(async () => (await caches.keys()).includes('toeic-workspace-shell-v2.96.18-r23'), { timeout: 15000 });
    await pSw.evaluate(async () => {
      const dc = await caches.open('toeic-workspace-data-v1');
      await dc.put('./__sentinel-data-cache__', new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } }));
    });
    const swStage1 = await pSw.evaluate(async () => {
      const c = await caches.open('toeic-workspace-shell-v2.96.18-r23');
      const idx = await (await c.match('./index.html', { ignoreSearch: true })).text();
      return {
        keys: await caches.keys(),
        staleIndexHasLock: idx.includes('maximum-scale=1'),
        hasMaskable: Boolean(await c.match('./assets/icons/icon-maskable-512.png', { ignoreSearch: true }))
      };
    });
    assert.equal(swStage1.staleIndexHasLock, true);
    assert.equal(swStage1.hasMaskable, false);

    // Stage 2: Deploy workspace r24 and trigger update
    serverMode = 'r24_real';
    const swTrans = await pSw.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      let updateFound = false;
      let controllerChanged = false;
      const uf = new Promise(r => reg.addEventListener('updatefound', () => { updateFound = true; r(true); }, { once: true }));
      const cc = new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', () => { controllerChanged = true; r(true); }, { once: true }));
      await reg.update();
      await Promise.race([uf, new Promise((_, rej) => setTimeout(() => rej(new Error('updatefound timeout')), 15000))]);
      await Promise.race([cc, new Promise((_, rej) => setTimeout(() => rej(new Error('controllerchange timeout')), 15000))]);
      const t0 = Date.now();
      let keys = [];
      while (Date.now() - t0 < 10000) {
        keys = await caches.keys();
        if (keys.includes('toeic-workspace-shell-v2.96.18-r24') && !keys.includes('toeic-workspace-shell-v2.96.18-r23')) break;
        await new Promise(r => setTimeout(r, 100));
      }
      return { updateFound, controllerChanged, cacheKeys: keys };
    });
    assert.equal(swTrans.updateFound, true);
    assert.equal(swTrans.controllerChanged, true);
    assert.deepEqual(swTrans.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r24']);
    assert(swTrans.cacheKeys.includes('toeic-workspace-data-v1'), 'toeic-workspace-data-v1 must be preserved across SW bump');

    // Stage 3: Reload onto r24 and verify exact cached SHA-256 hashes + zero data/** entries
    await pSw.reload({ waitUntil: 'networkidle' });
    const cachedAssets = await pSw.evaluate(async () => {
      const c = await caches.open('toeic-workspace-shell-v2.96.18-r24');
      const urls = (await c.keys()).map(r => new URL(r.url).pathname);
      const readStr = async p => (await c.match(p, { ignoreSearch: true })).text();
      const readHexHash = async p => {
        const res = await c.match(p, { ignoreSearch: true });
        if (!res) return '';
        const buf = await res.arrayBuffer();
        const dig = await crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(dig)).map(b => b.toString(16).padStart(2, '0')).join('');
      };
      const dc = await caches.open('toeic-workspace-data-v1');
      const sentinel = await (await dc.match('./__sentinel-data-cache__')).json();
      return {
        shellCount: urls.length,
        dataEntriesInShellCache: urls.filter(u => u.startsWith('/data/')),
        dataCacheSentinel: sentinel?.ok === true,
        hashes: {
          index: await readHexHash('./index.html'),
          manifest: await readHexHash('./manifest.webmanifest'),
          app: await readHexHash('./assets/js/app.js'),
          progress: await readHexHash('./assets/js/data/progress.js'),
          screens: await readHexHash('./assets/js/modules/screens.js'),
          learn: await readHexHash('./assets/js/modules/learn.js'),
          layoutCss: await readHexHash('./assets/css/layout.css'),
          responsiveCss: await readHexHash('./assets/css/responsive.css'),
          maskablePng: await readHexHash('./assets/icons/icon-maskable-512.png')
        },
        idxText: await readStr('./index.html')
      };
    });
    assert.deepEqual(cachedAssets.dataEntriesInShellCache, []);
    assert.equal(cachedAssets.dataCacheSentinel, true);
    assert.deepEqual(cachedAssets.hashes, TARGET_HASHES, 'Cached r24 asset SHA-256 mismatch');
    assert(!cachedAssets.idxText.includes('maximum-scale=1'));

    // Stage 4: Offline cold startup verification
    await ctxSw.setOffline(true);
    const pOff = await ctxSw.newPage();
    pOff.on('pageerror', e => report.pageErrors.push(`offline:${e.message}`));
    await pOff.goto(baseUrl + '#/dashboard', { waitUntil: 'domcontentloaded' });
    await pOff.waitForSelector('#shell', { timeout: 10000 });
    const offlineCheck = await pOff.evaluate(async () => {
      const mRes = await fetch('./assets/icons/icon-maskable-512.png');
      return {
        hasShell: Boolean(document.getElementById('shell')),
        navCount: document.querySelectorAll('.nv').length,
        maskableStatus: mRes.status,
        cacheKeys: await caches.keys()
      };
    });
    await pOff.goto(baseUrl + '#/settings', { waitUntil: 'domcontentloaded' });
    await pOff.waitForSelector('#pf-name', { timeout: 10000 });
    offlineCheck.settingsOfflineOk = await pOff.locator('label[for="pf-name"]').count() === 1;
    assert.equal(offlineCheck.hasShell, true);
    assert(offlineCheck.navCount > 0);
    assert.equal(offlineCheck.maskableStatus, 200);
    assert.equal(offlineCheck.settingsOfflineOk, true);
    assert.deepEqual(offlineCheck.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r24']);
    await ctxSw.setOffline(false);
    await pOff.close();
    await ctxSw.close();

    report.checks.serviceWorkerR23ToR24 = {
      status: 'PASS',
      transition: swTrans,
      shellAssetCount: cachedAssets.shellCount,
      dataEntriesInShellCache: cachedAssets.dataEntriesInShellCache.length,
      dataCachePreserved: cachedAssets.dataCacheSentinel,
      exactHashMatches: Object.keys(TARGET_HASHES).length,
      offlineColdStartup: offlineCheck
    };

    assert.equal(report.pageErrors.length, 0, `Unexpected page errors: ${report.pageErrors.join(' | ')}`);
    report.status = 'PASS';
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('WAVE1_HARDENING_TEST_FAIL:', err?.stack || err);
  process.exit(1);
});
