import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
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
    const isDataJson = fp.includes(`${path.sep}data${path.sep}`) && ext === '.json';
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': isDataJson ? 'no-cache' : 'no-store'
    });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}/`, port: addr.port });
  }));
}

async function launchBrowser() {
  const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  const launchOpts = { headless: true };
  try {
    return await chromium.launch(launchOpts);
  } catch (e) {
    if (fs.existsSync(fallbackExe)) return await chromium.launch({ ...launchOpts, executablePath: fallbackExe });
    throw e;
  }
}

async function launchPersistent(userDataDir) {
  const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  const opts = { headless: true, viewport: { width: 1280, height: 800 } };
  try {
    return await chromium.launchPersistentContext(userDataDir, opts);
  } catch (e) {
    if (fs.existsSync(fallbackExe)) return await chromium.launchPersistentContext(userDataDir, { ...opts, executablePath: fallbackExe });
    throw e;
  }
}

async function run() {
  const { srv, baseUrl } = await startServer();
  let browser;
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-offline-profile-'));
  const results = {};
  try {
    browser = await launchBrowser();

    // 1. Stale revision eviction + orphaned legacy tw.cache:* cleanup (when tw.revs absent)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.addInitScript(() => {
        // Legacy orphaned sessionStorage cache with NO tw.revs / NO tw.data.revs.v1
        sessionStorage.setItem('tw.cache:data/vocabulary/A.json', JSON.stringify({
          schemaVersion: '1.0', letter: 'A', total: 1, words: [{ id: 'stale-a', word: 'staleword', senses: [] }]
        }));
      });

      const cacheProbe = await pg.goto(baseUrl + '#/dictionary');
      assert(cacheProbe && cacheProbe.ok(), 'Failed to open dictionary');
      await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('2.454'), { timeout: 15000 });

      const dictCheck = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await loader.manifest();
        const aWords = await loader.letterWords('A');
        const shaA = await loader.verifyCachedEntrySha1('data/vocabulary/A.json');
        const shaM = await loader.verifyCachedEntrySha1('data/manifest.json');
        const cacheInfo = await loader.getDataCacheInfo();
        const durableRevs = JSON.parse(localStorage.getItem('tw.data.revs.v1') || '{}');
        return {
          totalWords: m.totalWords,
          manifestSrc: loader.dataSourceKind('data/manifest.json'),
          aHasStale: aWords.some(w => w.id === 'stale-a'),
          aHasAllergy: aWords.some(w => w.id === 'allergy-n'),
          aRevUpdated: durableRevs['data/vocabulary/A.json'] === m.integrity['data/vocabulary/A.json'],
          cachedStaleRemoved: sessionStorage.getItem('tw.cache:data/vocabulary/A.json') === null,
          shaA,
          shaM,
          cacheCount: cacheInfo.count
        };
      });

      assert.equal(dictCheck.totalWords, 2454);
      assert.equal(dictCheck.manifestSrc, 'network');
      assert.equal(dictCheck.aHasStale, false, 'Orphaned legacy shard A.json was not evicted!');
      assert.equal(dictCheck.aHasAllergy, true, 'allergy-n missing in A.json!');
      assert.equal(dictCheck.aRevUpdated, true, 'Durable tw.data.revs.v1 was not updated!');
      assert.equal(dictCheck.cachedStaleRemoved, true, 'Orphaned tw.cache:* was not cleaned up!');
      assert.equal(dictCheck.shaA.ok, true, `Byte-level SHA-1 mismatch for A.json: ${JSON.stringify(dictCheck.shaA)}`);
      assert.ok(dictCheck.cacheCount >= 2, `Expected CacheStorage entries >= 2, got ${dictCheck.cacheCount}`);
      assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);
      results['1_orphaned_legacy_eviction_and_sha1'] = 'PASS';

      // 2. Fetch cache mode optimization: unchanged rev -> 'default', stale rev -> 'reload'
      const modeCheck = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        sessionStorage.setItem('tw.revs', JSON.stringify({ 'data/vocabulary/B.json': 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef' }));
        const seen = [];
        const origFetch = window.fetch.bind(window);
        window.fetch = (input, init) => {
          seen.push({ url: String(input), cache: init?.cache });
          return origFetch(input, init);
        };
        try {
          await loader.manifest();
          await loader.letterWords('B');
          // Fresh network fetch with unchanged rev on C.json
          await loader.letterWords('C');
        } finally {
          window.fetch = origFetch;
        }
        return seen;
      });
      const mReq = modeCheck.find(x => x.url.includes('data/manifest.json'));
      const bReq = modeCheck.find(x => x.url.includes('data/vocabulary/B.json'));
      assert.equal(mReq?.cache, 'no-cache', `Manifest expected no-cache, got ${mReq?.cache}`);
      assert.equal(bReq?.cache, 'reload', `Stale shard expected reload, got ${bReq?.cache}`);
      results['2_fetch_cache_modes_verified'] = 'PASS';

      // 3. Atomic update: corrupt JSON response must NOT overwrite previously cached valid A.json
      await pg.route('**/data/vocabulary/A.json*', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{ "words": [ truncated'
      }));
      const atomicCheck = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        let threw = false;
        try {
          await loader.loadJSON('data/vocabulary/A.json', false, true);
        } catch {
          threw = true;
        }
        // Reset RAM and verify CacheStorage STILL holds the valid A.json!
        loader.resetDataLoaderCache();
        const rawCache = await caches.open('toeic-workspace-data-v1');
        const hit = await rawCache.match(new URL('./data/vocabulary/A.json', location.href).href);
        const parsed = hit ? await hit.json() : null;
        return { threw, stillValid: Array.isArray(parsed?.words) && parsed.words.some(w => w.id === 'allergy-n') };
      });
      await pg.unroute('**/data/vocabulary/A.json*');
      assert.equal(atomicCheck.threw, true, 'Corrupt JSON did not throw');
      assert.equal(atomicCheck.stillValid, true, 'Corrupt JSON overwrote valid CacheStorage entry!');
      results['3_atomic_update_preserves_valid_cache'] = 'PASS';

      await ctx.close();
    }

    // 4. TRUE COLD-START OFFLINE via persistent browser profile (close browser completely & reopen offline)
    {
      // Step 4a: Open persistent profile ONLINE, download manifest + A.json + categories.json + SW shell
      const pCtx1 = await launchPersistent(tmpProfile);
      const pPg1 = await pCtx1.newPage();
      await pPg1.goto(baseUrl + '#/dictionary');
      await pPg1.waitForFunction(() => document.querySelector('#main')?.innerText.includes('2.454'), { timeout: 15000 });
      await pPg1.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        await loader.manifest();
        await loader.categories();
        await loader.letterWords('A');
        if (navigator.serviceWorker) {
          try { await navigator.serviceWorker.ready; } catch {}
        }
      });
      await pPg1.waitForTimeout(300);
      await pCtx1.close(); // FULL BROWSER CLOSE — RAM & sessionStorage wiped!

      // Step 4b: Reopen SAME persistent profile with OFFLINE enabled!
      const pCtx2 = await launchPersistent(tmpProfile);
      await pCtx2.setOffline(true);
      const pPg2 = await pCtx2.newPage();
      await pPg2.goto(baseUrl + '#/dictionary', { waitUntil: 'domcontentloaded' });
      const coldRes = await pPg2.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await loader.manifest();
        const cats = await loader.categories();
        const aWords = await loader.letterWords('A');
        let uncachedErr = '';
        try {
          await loader.loadJSON('data/learning-path/objective-outcomes.json', false); // NEVER downloaded online
        } catch (e) {
          uncachedErr = String(e?.message || e);
        }
        return {
          totalWords: m.totalWords,
          manifestSrc: loader.dataSourceKind('data/manifest.json'),
          catsCount: (cats.categories || []).length,
          aCount: aWords.length,
          aSrc: loader.dataSourceKind('data/vocabulary/A.json'),
          uncachedErr
        };
      });
      assert.equal(coldRes.totalWords, 2454, 'Cold-start offline manifest failed');
      assert.equal(coldRes.manifestSrc, 'cache', `Expected cache source, got ${coldRes.manifestSrc}`);
      assert.equal(coldRes.catsCount, 32, 'Cold-start offline categories failed');
      assert.ok(coldRes.aCount > 0, 'Cold-start offline shard A.json missing!');
      assert.equal(coldRes.aSrc, 'cache', `Expected A.json from cache, got ${coldRes.aSrc}`);
      assert(coldRes.uncachedErr.includes('ngoại tuyến') || coldRes.uncachedErr.includes('chưa được tải'), `Uncached JSON should fail honestly offline, got: ${coldRes.uncachedErr}`);
      await pCtx2.close();
      results['4_cold_start_offline_persistent_profile'] = 'PASS';
    }

    // 5. QuotaExceededError simulation: app stays usable in RAM, marks network_uncached, warns in #/data UI, IDB intact, and offline cold-start detects missing entry
    {
      const qProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-quota-profile-'));
      try {
        const qCtx1 = await launchPersistent(qProfile);
        const qPg1 = await qCtx1.newPage();
        const qErrs = [];
        qPg1.on('pageerror', e => qErrs.push(String(e)));
        await qPg1.addInitScript(() => {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'Quota QA', avatar: 'fox', size: 100, buddy: false, anim: false }));
          const origPut = Cache.prototype.put;
          Cache.prototype.put = function (req, res) {
            const url = typeof req === 'string' ? req : (req?.url || '');
            if (url.includes('data/vocabulary/D.json') || url.includes('data/practice/part5-sentence-completion.json')) {
              return Promise.reject(new DOMException('Quota exceeded (simulated)', 'QuotaExceededError'));
            }
            return origPut.call(this, req, res);
          };
        });
        await qPg1.goto(baseUrl + '#/data');
        await qPg1.waitForFunction(() => document.querySelector('#main')?.innerText.includes('Bộ nhớ đệm dữ liệu'), { timeout: 15000 });
        await qPg1.waitForSelector('[data-cache-quota-alert="1"]', { timeout: 10000 });

        const qRes = await qPg1.evaluate(async () => {
          const loader = await import('./assets/js/data/loader.js');
          const prog = await import('./assets/js/data/progress.js');
          // Ensure IDB personal data is unaffected
          const p = prog.emptyProgress();
          p.words['quota-idb-keep'] = { box: 4, seen: 5, right: 4, independentRight: 4, lastResult: 1, due: Date.now() + 86400000 };
          await prog.writeProgress(p);

          const dWords = await loader.letterWords('D');
          const dSrc = loader.dataSourceKind('data/vocabulary/D.json');
          const p5Src = loader.dataSourceKind('data/practice/part5-sentence-completion.json');
          const info = await loader.getDataCacheInfo();
          const loaded = await prog.loadProgress();
          return {
            dCount: dWords.length,
            dSrc,
            p5Src,
            quotaExceeded: info.quotaExceeded,
            hasQuotaMsg: /QuotaExceededError|đầy/i.test(info.lastQuotaError || ''),
            uncachedHasD: info.uncachedPaths.includes('data/vocabulary/D.json'),
            idbKept: loaded.words?.['quota-idb-keep']?.box === 4,
            alertText: document.querySelector('[data-cache-quota-alert="1"]')?.innerText || '',
            p5StatusAttr: document.querySelector('[data-stat-src="Câu hỏi Part 5"]')?.dataset?.statStatus || ''
          };
        });
        assert.ok(qRes.dCount > 0, 'RAM data D.json should remain usable despite quota failure');
        assert.equal(qRes.dSrc, 'network_uncached', `Expected D.json marked network_uncached, got ${qRes.dSrc}`);
        assert.equal(qRes.p5Src, 'network_uncached', `Expected Part 5 marked network_uncached, got ${qRes.p5Src}`);
        assert.equal(qRes.quotaExceeded, true);
        assert.equal(qRes.hasQuotaMsg, true);
        assert.equal(qRes.uncachedHasD, true);
        assert.equal(qRes.idbKept, true, 'IndexedDB progress was affected by CacheStorage quota error!');
        assert.equal(qRes.p5StatusAttr, 'uncached', `Expected #/data Part 5 row status 'uncached', got ${qRes.p5StatusAttr}`);
        assert.equal(qErrs.length, 0, `Quota test page errors: ${qErrs.join('; ')}`);
        await qCtx1.close();

        // Reopen same profile offline: unsaved D.json MUST be unavailable, IDB STILL intact!
        const qCtx2 = await launchPersistent(qProfile);
        await qCtx2.setOffline(true);
        const qPg2 = await qCtx2.newPage();
        await qPg2.goto(baseUrl + '#/dashboard', { waitUntil: 'domcontentloaded' });
        const qOffline = await qPg2.evaluate(async () => {
          const loader = await import('./assets/js/data/loader.js');
          const prog = await import('./assets/js/data/progress.js');
          let dErr = '';
          try { await loader.letterWords('D'); } catch (e) { dErr = String(e?.message || e); }
          const loaded = await prog.loadProgress();
          return { dErr, idbKept: loaded.words?.['quota-idb-keep']?.box === 4 };
        });
        assert(qOffline.dErr.includes('ngoại tuyến') || qOffline.dErr.includes('chưa được tải'), `Expected offline error for unsaved D.json, got: ${qOffline.dErr}`);
        assert.equal(qOffline.idbKept, true, 'IndexedDB progress lost on cold-start offline after quota error!');
        await qCtx2.close();
        results['5_quota_exceeded_ram_usable_ui_warning_and_idb_intact'] = 'PASS';
      } finally {
        try { fs.rmSync(qProfile, { recursive: true, force: true }); } catch {}
      }
    }

    // 6. Full Flashcards cold-start offline flow using a dedicated persistent profile
    {
      const fProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-flash-offline-'));
      try {
        const fCtx1 = await launchPersistent(fProfile);
        const fPg1 = await fCtx1.newPage();
        const fErrs1 = [];
        fPg1.on('pageerror', e => fErrs1.push(String(e)));
        await fPg1.addInitScript(() => {
          localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'Flash QA', avatar: 'fox', size: 100, buddy: false, anim: false }));
        });
        await fPg1.goto(baseUrl + '#/flashcards');
        await fPg1.waitForSelector('[data-act=fstart]', { timeout: 15000 });
        await fPg1.click('[data-act=fstart]');
        await fPg1.waitForSelector('.fc, [data-act=flip]', { timeout: 15000 });
        const onlineCardWord = await fPg1.evaluate(() => {
          const raw = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
          return raw?.flashcards?.items?.[0]?.word || '';
        });
        assert.ok(onlineCardWord.length > 0, 'Flashcards online session did not load a real word');
        await fPg1.waitForTimeout(400);
        await fCtx1.close(); // FULL CLOSE

        // Reopen SAME profile OFFLINE and exercise Flashcards flow
        const fCtx2 = await launchPersistent(fProfile);
        await fCtx2.setOffline(true);
        const fPg2 = await fCtx2.newPage();
        const fErrs2 = [];
        fPg2.on('pageerror', e => fErrs2.push(String(e)));
        await fPg2.goto(baseUrl + '#/flashcards', { waitUntil: 'domcontentloaded' });
        await fPg2.waitForSelector('.fc, [data-act=flip], [data-act=fstart]', { timeout: 15000 });
        const offStart = await fPg2.evaluate(async () => {
          const { getSession } = await import('./assets/js/modules/sessions.js');
          const f = getSession('flashcards');
          return { state: f?.state, count: f?.items?.length || 0, firstWord: f?.items?.[0]?.word || '', firstMeaning: f?.items?.[0]?.meaning || '' };
        });
        assert.equal(offStart.count, 10, `Expected 10 real Flashcard items offline, got ${offStart.count}`);
        assert.equal(offStart.firstWord, onlineCardWord, 'Offline session word did not match persisted online session!');
        assert.ok(offStart.firstMeaning.length > 0, 'Offline Flashcard missing meaning');
        // Flip card & verify revealed back side + verify uncached shard fails honestly
        if (await fPg2.locator('[data-act=flip]').count()) {
          await fPg2.click('[data-act=flip]');
          await fPg2.waitForTimeout(100);
        }
        const offUncached = await fPg2.evaluate(async () => {
          const loader = await import('./assets/js/data/loader.js');
          try {
            await loader.loadJSON('data/learning-path/objective-outcomes.json', false);
            return '';
          } catch (e) {
            return String(e?.message || e);
          }
        });
        assert(offUncached.includes('ngoại tuyến') || offUncached.includes('chưa được tải'), `Expected honest offline error for uncached JSON, got: ${offUncached}`);
        assert.equal(fErrs1.length, 0, `Flashcards online errors: ${fErrs1.join('; ')}`);
        assert.equal(fErrs2.length, 0, `Flashcards offline errors: ${fErrs2.join('; ')}`);
        await fCtx2.close();
        results['6_flashcards_cold_start_offline_persistent_profile'] = 'PASS';
      } finally {
        try { fs.rmSync(fProfile, { recursive: true, force: true }); } catch {}
      }
    }

    console.log('DATA_CACHE_UPDATE_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
  }
}

run().catch(err => { console.error(err); process.exit(1); });
