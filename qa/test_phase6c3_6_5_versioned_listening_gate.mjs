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

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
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

function buildSyntheticFixtures() {
  const realManifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const realLis = JSON.parse(fs.readFileSync('data/listening/listening-library.json', 'utf8'));

  const synthLis = JSON.parse(JSON.stringify(realLis));
  const p2It = synthLis.listening.find(x => x.part === 'Part 2' && Array.isArray(x.questions) && x.questions.length);
  const p3It = synthLis.listening.find(x => x.part === 'Part 3' && Array.isArray(x.questions) && x.questions.length);
  assert(p2It && p3It, 'Missing Part 2 / Part 3 fixtures');
  p2It.editorialStatus = 'approved';
  p3It.editorialStatus = 'approved';

  const p3Q0OldChoices = [...p3It.questions[0].choices];
  const p3Q0OldAns = p3It.questions[0].answerIndex;

  const rotateItem = (it, pid) => {
    it.questions = it.questions.map((q, qi) => {
      const oldCh = [...q.choices];
      const n = oldCh.length;
      const oldAns = q.answerIndex;
      const newCh = oldCh.map((_, newOi) => oldCh[(newOi - 1 + n) % n]);
      const newAns = (oldAns + 1) % n;
      const cids = newCh.map((_, newOi) => `listening:${pid}:${qi + 1}:choice:${((newOi - 1 + n) % n) + 1}`);
      return {
        ...q,
        choiceOrderRevision: '2.96.7',
        previousChoices: oldCh,
        choices: newCh,
        previousAnswerIndex: oldAns,
        answerIndex: newAns,
        choiceIds: cids
      };
    });
  };
  rotateItem(p2It, p2It.id);
  rotateItem(p3It, p3It.id);
  synthLis.version = '2.96.7';

  const synthBody = JSON.stringify(synthLis);
  const synthSha1 = crypto.createHash('sha1').update(synthBody).digest('hex');

  const manifest2967 = JSON.parse(JSON.stringify(realManifest));
  manifest2967.version = '2.96.7';
  manifest2967.listeningDataset = {
    revision: '2.96.7',
    path: 'data/listening/listening-library-2.96.7.json',
    legacyRevision: '2.96.6',
    legacyPath: 'data/listening/listening-library.json'
  };
  manifest2967.integrity = {
    ...(manifest2967.integrity || {}),
    'data/listening/listening-library-2.96.7.json': synthSha1
  };

  return {
    realManifest,
    realLis,
    synthLis,
    synthBody,
    synthSha1,
    manifest2967,
    p2Id: p2It.id,
    p3Id: p3It.id,
    p3Q0OldChoices,
    p3Q0OldAns
  };
}

function r19LegacyPageHtml(p3Id) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>TOEIC r19 Legacy Tab</title></head>
<body>
  <div id="r19-status">booting</div>
  <div id="r19-choice-0"></div>
  <div id="r19-grade"></div>
  <script>
    window.__R19 = {
      revLoaded: null,
      legacyUrlOnly: true,
      requestedUrls: [],
      db: null,
      inMemSession: { state: 'active', part: 'Part 3', itemId: ${JSON.stringify(p3Id)}, qi: 0, answered: { 0: 0 }, confirmed: true },
      async loadLegacyListening() {
        const url = './data/listening/listening-library.json';
        this.requestedUrls.push(url);
        let resText = '';
        if (navigator.onLine === false) {
          const cache = await caches.open('toeic-workspace-data-v1');
          const hit = await cache.match(new URL(url, location.href).href, { ignoreSearch: true });
          if (!hit) throw new Error('r19 offline cache miss');
          resText = await hit.text();
        } else {
          const r = await fetch(url, { cache: 'no-cache' });
          if (!r.ok) throw new Error('HTTP ' + r.status);
          resText = await r.text();
          const cache = await caches.open('toeic-workspace-data-v1');
          await cache.put(new URL(url, location.href).href, new Response(resText, { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        const json = JSON.parse(resText);
        const item = (json.listening || []).find(x => x.id === this.inMemSession.itemId);
        const q = item && item.questions && item.questions[0];
        this.revLoaded = json.version || (q && q.choiceOrderRevision) || '2.96.6';
        const pickedIdx = this.inMemSession.answered[0];
        document.getElementById('r19-choice-0').textContent = (q && q.choices && q.choices[pickedIdx]) || '';
        document.getElementById('r19-grade').textContent = (q && pickedIdx === q.answerIndex) ? 'correct' : 'wrong';
        document.getElementById('r19-status').textContent = 'ready:' + this.revLoaded;
        return {
          revLoaded: this.revLoaded,
          choice0: document.getElementById('r19-choice-0').textContent,
          grade: document.getElementById('r19-grade').textContent,
          answerIndex: q ? q.answerIndex : -1
        };
      },
      async openV1AndSeed() {
        const db = await new Promise((res, rej) => {
          const req = indexedDB.open('toeic-vocabulary-phase1', 1);
          req.onupgradeneeded = () => {
            const d = req.result;
            if (!d.objectStoreNames.contains('workspace')) d.createObjectStore('workspace');
          };
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
        db.onversionchange = () => {
          try { db.close(); } catch {}
          this.db = null;
        };
        this.db = db;
        await new Promise((res, rej) => {
          const tx = db.transaction('workspace', 'readwrite');
          tx.objectStore('workspace').put({ listening: this.inMemSession }, 'tw.sessions.v1');
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
        return { seededV1: true, dbVer: db.version };
      },
      async tryStaleV1Write() {
        try {
          const db = await new Promise((res, rej) => {
            const req = indexedDB.open('toeic-vocabulary-phase1', 1);
            req.onsuccess = () => res(req.result);
            req.onerror = () => rej(req.error);
          });
          await new Promise((res, rej) => {
            const tx = db.transaction('workspace', 'readwrite');
            tx.objectStore('workspace').put({ listening: { staleOverwrite: true, answered: { 0: 0 } } }, 'tw.sessions.v1');
            tx.oncomplete = () => res();
            tx.onerror = () => rej(tx.error);
          });
          db.close();
          return { wrote: true, errorName: '' };
        } catch (e) {
          return { wrote: false, errorName: e && e.name ? e.name : 'Error', errorMsg: String(e && e.message || e) };
        }
      }
    };
  </script>
</body>
</html>`;
}

async function run() {
  const { srv, baseUrl } = await startServer();
  const fx = buildSyntheticFixtures();
  const results = {};
  let browser;

  try {
    browser = await launchBrowser();

    // =========================================================================
    // 1. LOADER COMPATIBILITY MATRIX & ISOLATION GATES
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          onboarded: true, learnerName: 'Gate QA', avatar: 'fox', size: 100, buddy: false, anim: false
        }));
      });
      const pg = await ctx.newPage();

      let mode = 'legacy'; // 'legacy' | '2967' | '2969_manifest' | '2967_on_legacy_url' | '2967_missing_integrity' | '2967_bad_sha1' | '2967_downgrade_payload' | '2967_payload_on_legacy_choice_only' | '2967_404'
      const requestedListeningUrls = [];

      await pg.route('**/data/manifest.json*', async route => {
        if (mode === 'legacy' || mode === '2967_payload_on_legacy_choice_only') {
          await route.continue();
          return;
        }
        if (mode === '2969_manifest') {
          const m = JSON.parse(JSON.stringify(fx.realManifest));
          m.version = '2.96.9';
          m.listeningDataset = {
            revision: '2.96.9',
            path: 'data/listening/listening-library-2.96.9.json'
          };
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === '2967_on_legacy_url') {
          const m = JSON.parse(JSON.stringify(fx.realManifest));
          m.version = '2.96.7';
          m.listeningDataset = {
            revision: '2.96.7',
            path: 'data/listening/listening-library.json'
          };
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === '2967_missing_integrity') {
          const m = JSON.parse(JSON.stringify(fx.manifest2967));
          delete m.integrity['data/listening/listening-library-2.96.7.json'];
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === '2967_bad_sha1') {
          const m = JSON.parse(JSON.stringify(fx.manifest2967));
          m.integrity['data/listening/listening-library-2.96.7.json'] = '0'.repeat(40);
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fx.manifest2967) });
      });

      await pg.route('**/data/listening/listening-library*.json*', async route => {
        const u = route.request().url();
        requestedListeningUrls.push(u);
        if (u.includes('listening-library-2.96.7.json')) {
          if (mode === '2967_404') {
            await route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
            return;
          }
          if (mode === '2967_downgrade_payload') {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({ ...fx.realLis, version: '2.96.6' })
            });
            return;
          }
          await route.fulfill({ status: 200, contentType: 'application/json', body: fx.synthBody });
          return;
        }
        // Legacy URL
        if (mode === '2967_payload_on_legacy_choice_only') {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...fx.synthLis, version: undefined }) });
          return;
        }
        await route.continue();
      });

      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main');

      // 1A: Legacy 2.96.6 resolution & caching
      const legRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const list = await loader.listeningLibrary();
        const info = loader.getActiveListeningDatasetInfo();
        let downgradeBlockCode = '';
        try {
          await loader.listeningLibrary(false, { revision: '2.96.7' });
        } catch (e) {
          downgradeBlockCode = e?.code || '';
        }
        return { count: list.length, info, downgradeBlockCode };
      });
      assert.equal(legRes.info.revision, '2.96.6');
      assert.equal(legRes.info.path, 'data/listening/listening-library.json');
      assert.equal(legRes.info.versioned, false);
      assert.equal(legRes.downgradeBlockCode, 'REQUESTED_REVISION_UNAVAILABLE');
      results['MATRIX_1A_legacy_2966_and_no_silent_upgrade'] = 'PASS';

      // 1B: Legacy URL returning 2.96.7 items is REJECTED (Legacy path isolation)
      mode = '2967_payload_on_legacy_choice_only';
      const legIso = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        try {
          await loader.listeningLibrary(true);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '', msg: String(e?.message || e) };
        }
      });
      assert.equal(legIso.ok, false);
      assert.equal(legIso.code, 'LEGACY_PATH_ISOLATION_VIOLATION');
      results['MATRIX_1B_legacy_url_rejects_2967_payload'] = 'PASS';

      // 1C: Manifest pointing 2.96.7 onto legacy path is REJECTED
      mode = '2967_on_legacy_url';
      const metaIso = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        try {
          await loader.listeningLibrary(true);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '' };
        }
      });
      assert.equal(metaIso.ok, false);
      assert.equal(metaIso.code, 'LEGACY_PATH_ISOLATION_VIOLATION');
      results['MATRIX_1C_manifest_2967_cannot_alias_legacy_path'] = 'PASS';

      // 1D: Manifest missing SHA-1 for 2.96.7 asset is REJECTED
      mode = '2967_missing_integrity';
      const missInt = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        try {
          await loader.listeningLibrary(true);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '' };
        }
      });
      assert.equal(missInt.ok, false);
      assert.equal(missInt.code, 'MISSING_LISTENING_MANIFEST_INTEGRITY');
      results['MATRIX_1D_missing_versioned_manifest_integrity_rejected'] = 'PASS';

      // 1E: SHA-1 mismatch rejects BEFORE polluting cache and preserves valid legacy 2.96.6 cache!
      mode = '2967_bad_sha1';
      const badShaRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        let errCode = '';
        try {
          await loader.listeningLibrary(true);
        } catch (e) {
          errCode = e?.code || '';
        }
        const cache = await caches.open('toeic-workspace-data-v1');
        const legCached = await cache.match(new URL('./data/listening/listening-library.json', location.href).href);
        const badCached = await cache.match(new URL('./data/listening/listening-library-2.96.7.json', location.href).href);
        return { errCode, hasLegCached: Boolean(legCached), hasBadCached: Boolean(badCached) };
      });
      assert.equal(badShaRes.errCode, 'LISTENING_INTEGRITY_MISMATCH');
      assert.equal(badShaRes.hasLegCached, true);
      assert.equal(badShaRes.hasBadCached, false);
      results['MATRIX_1E_sha1_mismatch_rejected_legacy_cache_preserved'] = 'PASS';

      // 1F: Unknown future revision 2.96.9 fails closed without fetching or falling back!
      const reqCountBefore2969 = requestedListeningUrls.length;
      mode = '2969_manifest';
      const unkRevRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const { listeningLoad } = await import('./assets/js/modules/content.js');
        loader.resetDataLoaderCache();
        await listeningLoad();
        return {
          toast: document.querySelector('#toasts [data-id="sw-compat"]')?.innerText || ''
        };
      });
      assert.equal(requestedListeningUrls.length, reqCountBefore2969, 'Unknown 2.96.9 manifest must fail closed before fetching asset');
      assert(unkRevRes.toast.includes('2.96.9'), `Expected 2.96.9 toast, got: ${unkRevRes.toast}`);
      results['MATRIX_1F_unknown_2969_fails_closed'] = 'PASS';

      // 1G: Versioned 2.96.7 URL returning a 2.96.6 payload is REJECTED (no silent downgrade)
      mode = '2967_downgrade_payload';
      const badDownRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await (await fetch('./data/manifest.json', { cache: 'no-store' })).json();
        const desc = loader.resolveListeningDatasetDescriptor(m);
        // Simulate mismatched version on versioned payload via direct validate call too
        try {
          const r = await fetch('./data/listening/listening-library-2.96.7.json', { cache: 'no-store' });
          const buf = await r.arrayBuffer();
          const j = JSON.parse(new TextDecoder().decode(buf));
          await loader.validateListeningPayload(j, { ...desc, requireSha1: false }, buf);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '' };
        }
      });
      assert.equal(badDownRes.ok, false);
      assert.equal(badDownRes.code, 'VERSIONED_PATH_DOWNGRADE_REJECTED');
      results['MATRIX_1G_versioned_url_rejects_downgraded_payload'] = 'PASS';

      // 1H: Failed 404 future fetch preserves valid 2.96.6 cache & Rollback to 2.96.6 works cleanly!
      mode = '2967_404';
      const fail404 = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        try {
          await loader.listeningLibrary(true);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '' };
        }
      });
      assert.equal(fail404.ok, false);
      assert.equal(fail404.code, 'VERSIONED_LISTENING_FETCH_FAILED');
      mode = 'legacy';
      const rollbackRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        const arr = await loader.listeningLibrary(true);
        const info = loader.getActiveListeningDatasetInfo();
        return { count: arr.length, info };
      });
      assert.equal(rollbackRes.info.revision, '2.96.6');
      assert.equal(rollbackRes.info.path, 'data/listening/listening-library.json');
      results['MATRIX_1H_failed_future_fetch_and_rollback_to_2966'] = 'PASS';

      // 1I: Valid 2.96.7 load passes + #/data reflects active versioned path
      mode = '2967';
      await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        await loader.listeningLibrary(true);
      });
      await pg.goto(baseUrl + '#/data');
      await pg.waitForSelector('[data-stat-src="Bài nghe"]:not([data-stat-status="loading"])');
      const v2967Check = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        return {
          info: loader.getActiveListeningDatasetInfo(),
          guardCaps: window.__twRuntimeGuard?.listeningCapabilities,
          dataStatStatus: document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus || ''
        };
      });
      assert.equal(v2967Check.info.revision, '2.96.7');
      assert.equal(v2967Check.info.path, 'data/listening/listening-library-2.96.7.json');
      assert.equal(v2967Check.info.versioned, true);
      assert(v2967Check.guardCaps?.supportedDatasetRevisions?.includes('2.96.7'));
      assert(v2967Check.dataStatStatus === 'loaded' || v2967Check.dataStatStatus === 'cache', v2967Check.dataStatStatus);
      results['MATRIX_1I_valid_2967_versioned_load_and_data_status'] = 'PASS';

      await ctx.close();
    }

    // =========================================================================
    // 2. SAME-ORIGIN TWO-TAB TEST: OLD TAB (r19) vs NEW TAB (r21) (Checks A–I)
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          onboarded: true, learnerName: 'TwoTab QA', avatar: 'fox', size: 100, buddy: false, anim: false
        }));
      });

      // Route shared server behavior cleanly:
      // - Legacy path ALWAYS returns real 2.96.6
      // - Versioned 2.96.7 path returns synthBody (only requested by new runtime Tab B)
      // - r19-old-tab.html runs explicit pre-6C.3.6.4 r19 legacy client logic
      await ctx.route('**/r19-old-tab.html', route => {
        route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: r19LegacyPageHtml(fx.p3Id) });
      });
      let serve2967Manifest = false;
      await ctx.route('**/data/manifest.json*', async route => {
        if (!serve2967Manifest) {
          await route.continue();
          return;
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fx.manifest2967) });
      });
      await ctx.route('**/data/listening/listening-library-2.96.7.json*', async route => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: fx.synthBody });
      });

      // Clear any leftover DB cleanly, open Tab A (r19) first, seed IDB v1 & load legacy 2.96.6 Listening
      const tabA = await ctx.newPage();
      const errsA = [];
      tabA.on('pageerror', e => errsA.push(String(e)));
      await tabA.goto(baseUrl + 'r19-old-tab.html');
      const tabAInit = await tabA.evaluate(async () => {
        await new Promise((res, rej) => {
          const del = indexedDB.deleteDatabase('toeic-vocabulary-phase1');
          del.onsuccess = () => res();
          del.onerror = () => rej(del.error);
          del.onblocked = () => res();
        });
        const seeded = await window.__R19.openV1AndSeed();
        const loaded = await window.__R19.loadLegacyListening();
        return { seeded, loaded, requestedUrls: window.__R19.requestedUrls };
      });
      // Checks A, C, F: Tab A receives ONLY 2.96.6, never 2.96.7, and displays/grades legacy 2.96.6 choice[0] correctly
      assert.equal(tabAInit.seeded.dbVer, 1);
      assert.equal(tabAInit.loaded.revLoaded, '2.96.6');
      assert.equal(tabAInit.loaded.choice0, fx.p3Q0OldChoices[0]);
      assert.equal(tabAInit.requestedUrls.every(u => u.includes('listening-library.json') && !u.includes('2.96.7')), true);
      results['TWOTAB_A_C_F_tabA_r19_receives_only_2966_and_grades_2966_choices'] = 'PASS';

      // Now deploy 2.96.7 manifest on network and open Tab B (new runtime) on SAME origin!
      // Note: Tab A closes its v1 handle cleanly on browser `versionchange` when Tab B upgrades to IDB v2.
      serve2967Manifest = true;
      const tabB = await ctx.newPage();
      const errsB = [];
      tabB.on('pageerror', e => errsB.push(String(e)));
      await tabB.goto(baseUrl + '#/listening');
      await tabB.waitForSelector('#lis-q');

      // Inspect Tab B's naturally booted & migrated 2.96.7 session committed to IDB v2
      const tabBMig = await tabB.evaluate(async ({ p3Id, expectedOldChoice0 }) => {
        const loader = await import('./assets/js/data/loader.js');
        const { flushSessions, getSession } = await import('./assets/js/modules/sessions.js');
        const store = await import('./assets/js/data/store.js');

        await flushSessions().catch(() => {});
        const snap = await store.loadSessionsStrict();
        const dbVer = await new Promise((res, rej) => {
          const rq = indexedDB.open('toeic-vocabulary-phase1');
          rq.onsuccess = () => { const v = rq.result.version; rq.result.close(); res(v); };
          rq.onerror = () => rej(rq.error);
        });
        return {
          info: loader.getActiveListeningDatasetInfo(),
          dbVer,
          metaSeq: snap?._meta?.seq,
          memSession: getSession('listening'),
          snap,
          ansByItem0: snap?.listening?.answeredByItem?.[p3Id]?.[0],
          rev0: snap?.listening?.itemChoiceRevs?.[p3Id]?.[0],
          selectedBtnText: (() => {
            const btns = [...document.querySelectorAll('#lis-q button.opt')];
            const picked = btns.find(b => b.textContent.includes('✕ Bạn chọn')) || btns.find(b => b.classList.contains('ok'));
            return (picked?.innerText || '') + '\n' + (document.querySelector('#lis-q')?.innerText || '');
          })(),
          expectedOldChoice0
        };
      }, { p3Id: fx.p3Id, expectedOldChoice0: fx.p3Q0OldChoices[0] });

      // Check B: Tab B loads 2.96.7 after SHA-1/revision checks & upgrades IDB to v2 safely
      assert.equal(tabBMig.info.revision, '2.96.7');
      assert.equal(tabBMig.info.path, 'data/listening/listening-library-2.96.7.json');
      assert.equal(tabBMig.dbVer, 2);
      assert.ok(tabBMig.metaSeq >= 1);
      assert.equal(tabBMig.ansByItem0, 1);
      assert.equal(tabBMig.rev0, '2.96.7');
      assert(tabBMig.selectedBtnText.includes(fx.p3Q0OldChoices[0]), 'Tab B DOM missing original choice text');
      results['TWOTAB_B_tabB_loads_2967_after_compat_and_upgrades_idb_v2'] = 'PASS';

      // Checks D & E: Stale Tab A (r19) tries to open/write IDB v1 -> gets explicit VersionError & CANNOT overwrite Tab B's v2 state!
      const staleWriteAttempt = await tabA.evaluate(async () => {
        return await window.__R19.tryStaleV1Write();
      });
      assert.equal(staleWriteAttempt.wrote, false);
      assert.equal(staleWriteAttempt.errorName, 'VersionError');

      const tabBStillIntact = await tabB.evaluate(async p3Id => {
        const store = await import('./assets/js/data/store.js');
        const snap = await store.loadSessionsStrict();
        return {
          staleOverwrite: Boolean(snap?.listening?.staleOverwrite),
          ans0: snap?.listening?.answeredByItem?.[p3Id]?.[0],
          rev0: snap?.listening?.itemChoiceRevs?.[p3Id]?.[0]
        };
      }, fx.p3Id);
      assert.equal(tabBStillIntact.staleOverwrite, false);
      assert.equal(tabBStillIntact.ans0, 1);
      assert.equal(tabBStillIntact.rev0, '2.96.7');
      results['TWOTAB_D_E_stale_tabA_gets_VersionError_cannot_overwrite_tabB_v2'] = 'PASS';

      // Also check Check F again on Tab A after 2.96.7 deployment (even if manifest is now 2.96.7, Tab A reload/fetch still uses legacy URL -> 2.96.6 only!)
      const tabAAfterDeploy = await tabA.evaluate(async () => window.__R19.loadLegacyListening());
      assert.equal(tabAAfterDeploy.revLoaded, '2.96.6');
      assert.equal(tabAAfterDeploy.choice0, fx.p3Q0OldChoices[0]);

      // Check G: Tab B reloads and recovers its committed 2.96.7 session cleanly from IDB v2!
      await tabB.reload();
      await tabB.waitForSelector('#lis-q');
      const tabBReloaded = await tabB.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const s = getSession('listening');
        return {
          info: loader.getActiveListeningDatasetInfo(),
          ans0: s?.answeredByItem?.[p3Id]?.[0],
          rev0: s?.itemChoiceRevs?.[p3Id]?.[0],
          domText: document.querySelector('#lis-q')?.innerText || ''
        };
      }, fx.p3Id);
      assert.equal(tabBReloaded.info.revision, '2.96.7');
      assert.equal(tabBReloaded.ans0, 1);
      assert.equal(tabBReloaded.rev0, '2.96.7');
      assert(tabBReloaded.domText.includes(fx.p3Q0OldChoices[0]), 'Reloaded Tab B lost original choice text');
      results['TWOTAB_G_tabB_reload_recovers_committed_2967_session'] = 'PASS';

      // Check H: Offline Tab A continues using its legacy 2.96.6 dataset from CacheStorage!
      await ctx.setOffline(true);
      const tabAOffline = await tabA.evaluate(async () => window.__R19.loadLegacyListening());
      assert.equal(tabAOffline.revLoaded, '2.96.6');
      assert.equal(tabAOffline.choice0, fx.p3Q0OldChoices[0]);
      results['TWOTAB_H_offline_tabA_uses_legacy_2966_dataset'] = 'PASS';

      // Check I: Offline Tab B when versioned 2.96.7 asset is MISSING from CacheStorage MUST NOT fall back to cached 2.96.6!
      const tabBOfflineMissing2967 = await tabB.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const cache = await caches.open('toeic-workspace-data-v1');
        // Delete ONLY 2.96.7 cached payload while keeping cached 2.96.7 manifest & cached legacy 2.96.6 asset!
        await cache.delete(new URL('./data/listening/listening-library-2.96.7.json', location.href).href, { ignoreSearch: true });
        loader.resetDataLoaderCache();
        try {
          await loader.listeningLibrary(false);
          return { ok: true };
        } catch (e) {
          return { ok: false, code: e?.code || '', msg: String(e?.message || e) };
        }
      });
      assert.equal(tabBOfflineMissing2967.ok, false);
      assert.equal(tabBOfflineMissing2967.code, 'VERSIONED_LISTENING_UNAVAILABLE');
      results['TWOTAB_I_offline_tabB_fails_closed_when_2967_asset_missing'] = 'PASS';

      await ctx.setOffline(false);
      assert.equal(errsA.length, 0, `Tab A errors: ${errsA.join('; ')}`);
      assert.equal(errsB.length, 0, `Tab B errors: ${errsB.join('; ')}`);
      await ctx.close();
    }

    // =========================================================================
    // 3. LEGACY 2.96.6 BACKUP IMPORT (ON 2.96.6 & 2.96.7) + OFFLINE + ROLLBACK
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          onboarded: true, learnerName: 'Backup QA', avatar: 'fox', size: 100, buddy: false, anim: false
        }));
      });
      let use2967Manifest = false;
      await ctx.route('**/data/manifest.json*', async route => {
        if (!use2967Manifest) {
          await route.continue();
          return;
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fx.manifest2967) });
      });
      await ctx.route('**/data/listening/listening-library-2.96.7.json*', async route => {
        await route.fulfill({ status: 200, contentType: 'application/json', body: fx.synthBody });
      });

      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/data');
      await pg.waitForSelector('#imp', { state: 'attached' });

      // Ensure 2.96.6 cached online first, then import 2.96.6 backup and verify offline reuse on new runtime
      await pg.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        await loader.manifest();
        await loader.listeningLibrary();
        const backupJson = JSON.stringify({
          app: 'toeic-dictionary',
          version: 2,
          progress: { words: {}, days: {}, totals: {} },
          sessions: {
            listening: { part: 'Part 3', itemId: p3Id, answeredByItem: { [p3Id]: { 0: 0 } }, confirmedByItem: { [p3Id]: true } }
          }
        });
        const inp = document.querySelector('#imp');
        const dt = new DataTransfer();
        dt.items.add(new File([backupJson], 'backup_2966.json', { type: 'application/json' }));
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }, fx.p3Id);
      await pg.waitForFunction(() => document.querySelector('#toasts')?.innerText.includes('Đã khôi phục dữ liệu'));

      await ctx.setOffline(true);
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('#main .empty, #lis-q');
      const offlineNewOnOld = await pg.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        const { getSession, flushSessions } = await import('./assets/js/modules/sessions.js');
        await flushSessions().catch(() => {});
        const s = getSession('listening') || {};
        return {
          info: loader.getActiveListeningDatasetInfo(),
          ans0: s?.answeredByItem?.[p3Id]?.[0],
          rev0: s?.itemChoiceRevs?.[p3Id]?.[0],
          lisStr: JSON.stringify(s)
        };
      }, fx.p3Id);
      assert.equal(offlineNewOnOld.info.revision, '2.96.6');
      assert.equal(offlineNewOnOld.ans0, 0);
      assert.equal(offlineNewOnOld.rev0, '2.96.6');
      assert.equal(offlineNewOnOld.lisStr.includes('2.96.7'), false);
      results['BACKUP_2966_AND_OFFLINE_NEW_RUNTIME_ON_2966'] = 'PASS';

      // Go online with 2.96.7 manifest -> import 2.96.6 backup again -> navigate to Listening -> migrates cleanly to 2.96.7
      await ctx.setOffline(false);
      use2967Manifest = true;
      await pg.goto(baseUrl + '#/data');
      await pg.waitForSelector('#imp', { state: 'attached' });
      await pg.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        const backupJson = JSON.stringify({
          app: 'toeic-dictionary',
          version: 2,
          progress: { words: {}, days: {}, totals: {} },
          sessions: {
            listening: { part: 'Part 3', itemId: p3Id, answeredByItem: { [p3Id]: { 0: 0 } }, confirmedByItem: { [p3Id]: true } }
          }
        });
        const inp = document.querySelector('#imp');
        const dt = new DataTransfer();
        dt.items.add(new File([backupJson], 'backup_2966_on_2967.json', { type: 'application/json' }));
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }, fx.p3Id);
      await pg.waitForFunction(() => document.querySelector('#toasts')?.innerText.includes('Đã khôi phục dữ liệu'));
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('#lis-q');
      const import2966On2967 = await pg.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        const { flushSessions } = await import('./assets/js/modules/sessions.js');
        const store = await import('./assets/js/data/store.js');
        await flushSessions().catch(() => {});
        const snap = await store.loadSessionsStrict();
        return {
          info: loader.getActiveListeningDatasetInfo(),
          ans0: snap?.listening?.answeredByItem?.[p3Id]?.[0],
          rev0: snap?.listening?.itemChoiceRevs?.[p3Id]?.[0]
        };
      }, fx.p3Id);
      assert.equal(import2966On2967.info.revision, '2.96.7');
      assert.equal(import2966On2967.ans0, 1);
      assert.equal(import2966On2967.rev0, '2.96.7');
      results['BACKUP_2966_MIGRATES_CLEANLY_ON_2967'] = 'PASS';

      // Rollback scenario: manifest reverts from 2.96.7 back to 2.96.6
      use2967Manifest = false;
      const rollbackRes = await pg.evaluate(async p3Id => {
        const loader = await import('./assets/js/data/loader.js');
        const { listeningLoad, migrateListeningSession } = await import('./assets/js/modules/content.js');
        const store = await import('./assets/js/data/store.js');
        loader.resetDataLoaderCache();
        await listeningLoad();
        const raw2966 = await loader.listeningLibrary();
        const snap = await store.loadSessionsStrict();
        const migChk = migrateListeningSession(snap?.listening, raw2966);
        return {
          info: loader.getActiveListeningDatasetInfo(),
          snapAns0: snap?.listening?.answeredByItem?.[p3Id]?.[0],
          snapRev0: snap?.listening?.itemChoiceRevs?.[p3Id]?.[0],
          migChanged: migChk.changed,
          migBlocked: migChk.blockedPassages
        };
      }, fx.p3Id);
      assert.equal(rollbackRes.info.revision, '2.96.6');
      assert.equal(rollbackRes.info.path, 'data/listening/listening-library.json');
      // Committed 2.96.7 session is blocked fail-closed when rolled back to 2.96.6, never silently re-graded or erased
      assert.equal(rollbackRes.snapAns0, 1);
      assert.equal(rollbackRes.snapRev0, '2.96.7');
      assert.equal(rollbackRes.migChanged, false);
      assert.equal(rollbackRes.migBlocked?.[0]?.reason, 'saved_revision_newer_than_live_data');
      results['ROLLBACK_2967_TO_2966_FAIL_CLOSED_PRESERVED'] = 'PASS';

      await ctx.close();
    }

    console.log('WSG_VERSIONED_GATE_QA_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
