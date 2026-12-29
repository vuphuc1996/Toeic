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

async function onboardedContext(browser, width = 1366, height = 768, extraPrefs = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript((prefsOverride) => {
    if (!sessionStorage.getItem('gl_qa_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Loading QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true, ...prefsOverride
      }));
      sessionStorage.setItem('gl_qa_onb', '1');
    }
  }, extraPrefs);
  return ctx;
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const checks = {};
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. Slow request blocking overlay + #main inert + nav clickable + rapid double/multi-click dedup on Flashcards
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');

      let manifestHits = 0;
      await pg.route('**/data/manifest.json', async route => {
        manifestHits++;
        await new Promise(r => setTimeout(r, 700));
        await route.continue();
      });

      // Fire rapid multi-clicks on [data-act=fstart]
      await pg.evaluate(() => {
        const b = document.querySelector('[data-act=fstart]');
        for (let k = 0; k < 8; k++) b.click();
      });
      await pg.waitForSelector('#global-loading-overlay:not([hidden])');

      const duringBlock = await pg.evaluate(() => {
        const ov = document.getElementById('global-loading-overlay');
        const main = document.getElementById('main');
        const sbLink = document.querySelector('.sb a[href="#/grammar"]');
        const btn = document.querySelector('[data-act=fstart]');
        return {
          ovRole: ov?.getAttribute('role'),
          ovLive: ov?.getAttribute('aria-live'),
          ovMsg: ov?.querySelector('.gl-msg')?.textContent?.trim(),
          mainBusy: main?.getAttribute('aria-busy'),
          mainInert: main?.hasAttribute('inert'),
          sbInert: sbLink?.closest('[inert]') !== null,
          btnBusy: btn?.classList.contains('busy') || false,
          btnAriaDisabled: btn?.getAttribute('aria-disabled')
        };
      });

      assert.equal(duringBlock.ovRole, 'status');
      assert.equal(duringBlock.ovLive, 'polite');
      assert(duringBlock.ovMsg && duringBlock.ovMsg.length > 0, 'Missing loading message');
      assert.equal(duringBlock.mainBusy, 'true');
      assert.equal(duringBlock.mainInert, true);
      assert.equal(duringBlock.sbInert, false, 'Sidebar nav must remain clickable during #main blocking lock!');
      assert.equal(duringBlock.btnBusy, true);
      assert.equal(duringBlock.btnAriaDisabled, 'true');

      await pg.waitForSelector('.fc-study', { timeout: 10000 });
      await pg.waitForFunction(() => document.getElementById('global-loading-overlay')?.hidden === true);
      const afterBlock = await pg.evaluate(() => ({
        mainBusy: document.getElementById('main')?.getAttribute('aria-busy'),
        mainInert: document.getElementById('main')?.hasAttribute('inert')
      }));
      assert.equal(afterBlock.mainBusy, null);
      assert.equal(afterBlock.mainInert, false);
      assert.equal(manifestHits, 1, `Expected 1 manifest fetch under dedup, got ${manifestHits}`);
      checks['01_blocking_overlay_and_dedup'] = 'PASS';

      await pg.unroute('**/data/manifest.json');
      assert.equal(errs.length, 0, `Errors in test 1: ${errs.join('; ')}`);
      await ctx.close();
    }

    // 2. Non-blocking inline busy lock + overlapping distinct keys + stale-response guard on Dictionary
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      let allowFilterRequests = false;
      let bHits = 0;
      await pg.route('**/data/vocabulary/B.json', async route => {
        if (!allowFilterRequests) {
          await route.fulfill({ status: 503, body: 'Initial shard miss' });
          return;
        }
        bHits++;
        await new Promise(r => setTimeout(r, 900));
        await route.continue();
      });
      await pg.route('**/data/vocabulary/C.json', async route => {
        if (!allowFilterRequests) {
          await route.fulfill({ status: 503, body: 'Initial shard miss' });
          return;
        }
        await new Promise(r => setTimeout(r, 150));
        await route.continue();
      });

      await pg.goto(baseUrl + '#/dictionary');
      await pg.waitForSelector('.filter-summary');
      await pg.click('.filter-summary');
      await pg.waitForSelector('[data-act=dletter][data-arg="B"]');
      allowFilterRequests = true;

      // Click B rapidly (non-blocking inline lock), verify chip.busy & dedup & NO blocking overlay
      await pg.evaluate(() => {
        const b = document.querySelector('[data-act=dletter][data-arg="B"]');
        for (let i = 0; i < 6; i++) b.click();
      });
      await pg.waitForTimeout(80);
      const inlineCheck = await pg.evaluate(async () => {
        const { isLoadingKey, hasBlockingLoading } = await import('./assets/js/ui/loading.js');
        const chipB = document.querySelector('[data-act=dletter][data-arg="B"]');
        return {
          keyLoading: isLoadingKey('dict:letter:B'),
          blocking: hasBlockingLoading(),
          ovHidden: document.getElementById('global-loading-overlay')?.hidden !== false,
          chipBusy: chipB?.classList.contains('busy'),
          chipDisabled: chipB?.disabled
        };
      });
      assert.equal(inlineCheck.keyLoading, true);
      assert.equal(inlineCheck.blocking, false);
      assert.equal(inlineCheck.ovHidden, true);
      assert.equal(inlineCheck.chipBusy, true);
      assert.equal(inlineCheck.chipDisabled, true);

      // Overlap distinct key C while B is still slow -> C completes first, slow B resolves later and MUST NOT overwrite C!
      await pg.click('[data-act=dletter][data-arg="C"]');
      await pg.waitForFunction(async () => {
        const { dictState } = await import('./assets/js/modules/dictionary.js');
        return dictState.ready && dictState.letter === 'C';
      });
      // Wait long enough for slow B response to finish and verify C stayed rendered
      await pg.waitForTimeout(1050);
      const staleGuard = await pg.evaluate(async () => {
        const { dictState } = await import('./assets/js/modules/dictionary.js');
        const { isLoadingKey } = await import('./assets/js/ui/loading.js');
        const firstWord = document.querySelector('#res .item b')?.textContent?.trim() || '';
        return {
          letter: dictState.letter,
          loadingB: isLoadingKey('dict:letter:B'),
          loadingC: isLoadingKey('dict:letter:C'),
          firstWord
        };
      });
      assert.equal(bHits, 1, `Rapid clicks on B triggered ${bHits} fetches`);
      assert.equal(staleGuard.letter, 'C');
      assert.equal(staleGuard.loadingB, false);
      assert.equal(staleGuard.loadingC, false);
      assert(staleGuard.firstWord.toLowerCase().startsWith('c'), `Slow B clobbered C list: ${staleGuard.firstWord}`);
      checks['02_inline_lock_overlap_and_stale_guard'] = 'PASS';

      await pg.unroute('**/data/vocabulary/B.json');
      await pg.unroute('**/data/vocabulary/C.json');
      assert.equal(errs.length, 0, `Errors in test 2: ${errs.join('; ')}`);
      await ctx.close();
    }

    // 3. Error recovery (HTTP 500 & thrown exception in withLoading) -> guaranteed unlock & retry succeeds
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');

      let failOnce = true;
      const manifestObj = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
      const lsRel = manifestObj.listeningDataset?.path || 'data/listening/listening-library.json';
      const rawLis = JSON.parse(fs.readFileSync(lsRel, 'utf8'));
      const retryListeningBody = JSON.stringify({
        ...rawLis,
        listening: (rawLis.listening || []).map(it =>
          it?.editorialStatus === 'reserve-pending-independent-review' || it?.editorialStatus === 'archived-duplicate'
            ? it
            : { ...it, editorialStatus: 'approved' }
        )
      });
      manifestObj.integrity[lsRel] = crypto.createHash('sha1').update(retryListeningBody, 'utf8').digest('hex');
      const retryManifestBody = JSON.stringify(manifestObj);
      await pg.route('**/data/manifest.json*', async route => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: retryManifestBody });
      });
      await pg.route('**/data/listening/listening-library*.json*', async route => {
        if (failOnce) {
          failOnce = false;
          await new Promise(r => setTimeout(r, 250));
          await route.fulfill({ status: 500, body: 'Server Error' });
          return;
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: retryListeningBody });
      });

      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.waitForFunction(() => document.getElementById('global-loading-overlay')?.hidden === true, { timeout: 5000 });
      const errRecovery = await pg.evaluate(async () => {
        const { hasBlockingLoading, getLoadingState } = await import('./assets/js/ui/loading.js');
        const main = document.getElementById('main');
        return {
          blocking: hasBlockingLoading(),
          activeCount: getLoadingState().activeCount,
          mainInert: main?.hasAttribute('inert'),
          hasBadData: main?.innerText?.includes('Không tải được') || false
        };
      });
      assert.equal(errRecovery.blocking, false);
      assert.equal(errRecovery.activeCount, 0);
      assert.equal(errRecovery.mainInert, false);
      assert.equal(errRecovery.hasBadData, true);

      // Direct withLoading exception cleanup check + UI retry succeeds
      const throwCleanup = await pg.evaluate(async () => {
        const { withLoading, isLoadingKey, hasBlockingLoading } = await import('./assets/js/ui/loading.js');
        let caught = false;
        try {
          await withLoading({ key: 'qa:throw', block: true }, async () => {
            throw new Error('simulated failure');
          });
        } catch {
          caught = true;
        }
        return {
          caught,
          stillKey: isLoadingKey('qa:throw'),
          stillBlocking: hasBlockingLoading(),
          mainInert: document.getElementById('main')?.hasAttribute('inert')
        };
      });
      assert.equal(throwCleanup.caught, true);
      assert.equal(throwCleanup.stillKey, false);
      assert.equal(throwCleanup.stillBlocking, false);
      assert.equal(throwCleanup.mainInert, false);

      // Retry mockMode now succeeds cleanly
      await pg.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await pg.waitForSelector('[data-act=mstart]', { timeout: 8000 });
      assert((await pg.innerText('#main')).includes('40 câu hỏi'));
      checks['03_error_recovery_guaranteed_unlock'] = 'PASS';

      await pg.unroute('**/data/manifest.json*');
      await pg.unroute('**/data/listening/listening-library*.json*');
      assert.equal(errs.length, 0, `Errors in test 3: ${errs.join('; ')}`);
      await ctx.close();
    }

    // 4. Route switch mid-request clears 'route' loading scope & discards stale late route
    {
      const ctx = await onboardedContext(browser, 1366, 768);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main h1');

      await pg.route('**/data/readings/reading-library.json*', async route => {
        await new Promise(r => setTimeout(r, 1100));
        await route.continue();
      });

      // Navigate via sidebar link to #/reading (triggers blocking route loading), then immediately switch to #/grammar
      await pg.click('.sb a[href="#/reading"]');
      await pg.waitForSelector('#global-loading-overlay:not([hidden])');
      await pg.click('.sb a[href="#/grammar"]');
      await pg.waitForSelector('.gf-wrap', { timeout: 5000 });

      // Wait for slow reading.json to finish in background & ensure it does NOT clobber #/grammar
      await pg.waitForTimeout(1250);
      const afterSwitch = await pg.evaluate(async () => {
        const { ctx: appCtx } = await import('./assets/js/modules/screens.js');
        const { hasBlockingLoading, getLoadingState } = await import('./assets/js/ui/loading.js');
        return {
          cur: appCtx.cur,
          hash: location.hash,
          ovHidden: document.getElementById('global-loading-overlay')?.hidden !== false,
          blocking: hasBlockingLoading(),
          activeCount: getLoadingState().activeCount,
          mainInert: document.getElementById('main')?.hasAttribute('inert'),
          h1: document.querySelector('#main h1')?.textContent?.trim()
        };
      });
      assert.equal(afterSwitch.cur, 'grammar');
      assert(afterSwitch.hash.includes('#/grammar'));
      assert.equal(afterSwitch.ovHidden, true);
      assert.equal(afterSwitch.blocking, false);
      assert.equal(afterSwitch.activeCount, 0);
      assert.equal(afterSwitch.mainInert, false);
      assert(afterSwitch.h1.includes('Ngữ pháp'));
      checks['04_route_switch_mid_request_clears_lock'] = 'PASS';

      await pg.unroute('**/data/readings/reading-library.json*');
      assert.equal(errs.length, 0, `Errors in test 4: ${errs.join('; ')}`);
      await ctx.close();
    }

    // 5. Reduced-motion & Responsive layout (320, 390, 768, 1024, 1366) while overlay active
    {
      for (const [w, h] of [[320, 740], [390, 844], [768, 1024], [1024, 768], [1366, 768]]) {
        const ctx = await onboardedContext(browser, w, h, { anim: false });
        const pg = await ctx.newPage();
        await pg.emulateMedia({ reducedMotion: 'reduce' });
        await pg.goto(baseUrl + '#/flashcards');
        await pg.waitForSelector('[data-act=fstart]');
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
          await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
        }

        await pg.route('**/data/manifest.json', async route => {
          await new Promise(r => setTimeout(r, 450));
          await route.continue();
        });
        await pg.click('[data-act=fstart]');
        await pg.waitForSelector('#global-loading-overlay:not([hidden])');

        const geom = await pg.evaluate(() => {
          const ov = document.getElementById('global-loading-overlay');
          const card = ov?.querySelector('.gl-card');
          const sp = ov?.querySelector('.gl-spinner');
          const cr = card?.getBoundingClientRect();
          const cs = sp ? getComputedStyle(sp) : null;
          return {
            ovOverflow: document.documentElement.scrollWidth - innerWidth,
            cardInVp: !!cr && cr.left >= 0 && cr.top >= 0 && cr.right <= innerWidth + 0.5 && cr.bottom <= innerHeight + 0.5,
            spinnerBorderStyle: cs?.borderTopStyle,
            spinnerAnimName: cs?.animationName
          };
        });
        assert.equal(geom.ovOverflow, 0, `Horizontal overflow during loading overlay at ${w}x${h}: ${geom.ovOverflow}`);
        assert.equal(geom.cardInVp, true, `Overlay card outside viewport at ${w}x${h}`);
        assert.equal(geom.spinnerBorderStyle, 'dashed', `Reduced-motion spinner did not use dashed fallback at ${w}x${h}`);
        assert.equal(geom.spinnerAnimName, 'none', `Reduced-motion spinner kept spinning animation at ${w}x${h}`);

        await pg.waitForSelector('.fc-study', { timeout: 10000 });
        await pg.unroute('**/data/manifest.json');
        await ctx.close();
      }
      checks['05_reduced_motion_and_responsive_overlay'] = 'PASS';
    }

    console.log('GLOBAL_LOADING_AND_LOCK_PASS', JSON.stringify(checks, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
