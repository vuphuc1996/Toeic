// Current-baseline successor to:
// - qa/test_phase6c3_6_5_versioned_listening_gate.mjs
// - qa/test_phase6c2a_listening_p0.mjs (Sections 1 & 2 baseline/inventory/quarantine)
// Supports `--in-memory-manifest` (pre-activation testing against restored 88-entry manifest)
// or direct validation against the active on-disk data/manifest.json (`listeningDataset` -> 2.96.7).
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
  '.jpg': 'image/jpeg'
};

const sha1 = (b) => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

function dirTreeSha256(dir) {
  const files = [];
  (function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else files.push(full.split(path.sep).join('/'));
    }
  })(dir);
  files.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const lines = files.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join('');
  return { count: files.length, sha256: sha256(Buffer.from(lines, 'utf8')) };
}

function buildExpectedActiveManifest() {
  const raw = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  if (!IN_MEMORY_MANIFEST) return raw;
  const prodSha1 = sha1(fs.readFileSync('data/listening/listening-library-2.96.7.json'));
  return {
    ...raw,
    version: '2.96.6',
    listeningDataset: {
      revision: '2.96.7',
      path: 'data/listening/listening-library-2.96.7.json',
      legacyRevision: '2.96.6',
      legacyPath: 'data/listening/listening-library.json'
    },
    integrity: {
      ...raw.integrity,
      'data/listening/listening-library-2.96.7.json': prodSha1
    }
  };
}

function buildLegacyOnlyManifest(activeManifest) {
  const copy = JSON.parse(JSON.stringify(activeManifest));
  delete copy.listeningDataset;
  delete copy.listeningDatasets;
  delete copy.integrity['data/listening/listening-library-2.96.7.json'];
  copy.version = '2.96.6';
  return copy;
}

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
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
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
          requestedUrls: this.requestedUrls.slice()
        };
      },
      openV1AndSeed() {
        return new Promise((resolve, reject) => {
          const req = indexedDB.open('toeic-vocabulary-phase1', 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('workspace')) db.createObjectStore('workspace');
          };
          req.onsuccess = () => {
            const db = req.result;
            this.db = db;
            db.onversionchange = () => { try { db.close(); } catch {} this.db = null; };
            const tx = db.transaction('workspace', 'readwrite');
            const st = tx.objectStore('workspace');
            st.put({ listening: this.inMemSession }, 'tw.sessions.v1');
            tx.oncomplete = () => resolve({ dbVer: db.version, seeded: true });
            tx.onerror = () => reject(tx.error);
          };
          req.onerror = () => reject(req.error);
        });
      },
      tryStaleV1Write() {
        return new Promise(resolve => {
          try {
            const req = indexedDB.open('toeic-vocabulary-phase1', 1);
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('workspace', 'readwrite');
              tx.objectStore('workspace').put({ listening: { staleOverwrite: true } }, 'tw.sessions.v1');
              tx.oncomplete = () => { db.close(); resolve({ wrote: true, errorName: '' }); };
              tx.onerror = () => { const n = tx.error?.name || 'TxError'; db.close(); resolve({ wrote: false, errorName: n }); };
            };
            req.onerror = () => resolve({ wrote: false, errorName: req.error?.name || 'VersionError' });
          } catch (e) {
            resolve({ wrote: false, errorName: e?.name || 'Error' });
          }
        });
      }
    };
  </script>
</body>
</html>`;
}

async function run() {
  const results = {};

  // =========================================================================
  // 1. CURRENT BASELINE FILE & PAYLOAD CONTRACT VALIDATION
  // =========================================================================
  const legacyBuf = fs.readFileSync('data/listening/listening-library.json');
  const prodBuf = fs.readFileSync('data/listening/listening-library-2.96.7.json');
  const stagingBuf = fs.readFileSync('.workstream-g-staging/listening-library-2.96.7.staging.json');
  const activeManifest = buildExpectedActiveManifest();
  const legacyOnlyManifest = buildLegacyOnlyManifest(activeManifest);

  assert.equal(sha1(legacyBuf), '4cae3f84a52b658cce25d2c8868cea9659c1dda3');
  assert.equal(sha256(legacyBuf), '23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359');
  assert.equal(sha1(prodBuf), '8fe3bfff805544dfb4dfed0beaf490e8a9fcc115');
  assert.equal(sha256(prodBuf), 'b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35');
  assert.equal(Buffer.compare(prodBuf, stagingBuf), 0, 'Production 2.96.7 diverges from approved staging');

  const dataTree = dirTreeSha256('data');
  const audioTree = dirTreeSha256('assets/listening');
  assert.equal(dataTree.count, 90, `Expected 90 files in current data/** tree, got ${dataTree.count}`);
  assert.equal(audioTree.count, 13);
  assert.equal(audioTree.sha256, 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  assert.equal(activeManifest.version, '2.96.6');
  assert.deepEqual(activeManifest.listeningDataset, {
    revision: '2.96.7',
    path: 'data/listening/listening-library-2.96.7.json',
    legacyRevision: '2.96.6',
    legacyPath: 'data/listening/listening-library.json'
  });
  const integEntries = Object.entries(activeManifest.integrity || {});
  assert.equal(integEntries.length, 89, `Expected 89 integrity entries, got ${integEntries.length}`);
  for (const [rel, exp] of integEntries) {
    assert(fs.existsSync(rel), `Missing manifest integrity file: ${rel}`);
    assert.equal(sha1(fs.readFileSync(rel)), String(exp).trim().toLowerCase(), `SHA-1 mismatch for ${rel}`);
  }

  const legJson = JSON.parse(legacyBuf.toString('utf8'));
  const prodJson = JSON.parse(prodBuf.toString('utf8'));
  assert.equal(legJson.listening.length, 337);
  assert.equal(prodJson.listening.length, 337);

  let qTotal = 0, hasQ = 0, promptOnly = 0, segTotal = 0, rev2967Count = 0, diff155 = 0, exDiff = 0;
  let p34Count = 0, distinctP34 = 0;
  const g1D = [0, 0, 0], g2D = [0, 0, 0, 0], g3D = [0, 0, 0, 0], g4D = [0, 0, 0, 0];
  const stCounts = { approved: 0, verified: 0, reserve: 0, missing: 0, quarantined: 0, other: 0 };

  for (let i = 0; i < prodJson.listening.length; i++) {
    const lp = legJson.listening[i];
    const sp = prodJson.listening[i];
    const st = typeof sp.editorialStatus === 'string' ? sp.editorialStatus.trim() : '';
    if (!st) stCounts.missing++;
    else if (st === 'approved') stCounts.approved++;
    else if (st === 'verified') stCounts.verified++;
    else if (st === 'reserve-pending-independent-review') stCounts.reserve++;
    else if (st === 'archived-duplicate') stCounts.quarantined++;
    else stCounts.other++;

    segTotal += (sp.segments || []).length;
    const isTarget = sp.questions.some(q => q.choiceOrderRevision === '2.96.7');
    if (!isTarget) {
      if (JSON.stringify(lp) !== JSON.stringify(sp)) diff155++;
    } else if (sp.part === 'Part 2') {
      g1D[sp.questions[0].answerIndex]++;
    } else {
      p34Count++;
      if (new Set(sp.questions.map(q => q.answerIndex)).size === 3) distinctP34++;
      const m = /^lr-part([34])-(\d+)$/.exec(sp.id);
      const isG2 = sp.part === 'Part 3' && m && Number(m[2]) >= 51 && Number(m[2]) <= 81;
      const isG3 = sp.part === 'Part 4' && m && Number(m[2]) >= 41 && Number(m[2]) <= 67;
      for (const q of sp.questions) {
        if (isG2) g2D[q.answerIndex]++;
        else if (isG3) g3D[q.answerIndex]++;
        else g4D[q.answerIndex]++;
      }
    }

    for (let qi = 0; qi < sp.questions.length; qi++) {
      const lq = lp.questions[qi];
      const sq = sp.questions[qi];
      qTotal++;
      if (typeof sq.question === 'string' && sq.question.trim()) hasQ++;
      else if (typeof sq.prompt === 'string' && sq.prompt.trim()) promptOnly++;
      if (sq.choiceOrderRevision === '2.96.7') rev2967Count++;
      if (sq.explanation !== lq.explanation) exDiff++;
    }
  }

  assert.equal(qTotal, 710);
  assert.equal(segTotal, 647);
  assert.equal(hasQ, 705);
  assert.equal(promptOnly, 5);
  assert.equal(rev2967Count, 390);
  assert.equal(diff155, 0);
  assert.equal(exDiff, 1);
  assert.equal(p34Count, 104);
  assert.equal(distinctP34, 104);
  assert.deepEqual(g1D, [26, 26, 26]);
  assert.deepEqual(g2D, [23, 23, 23, 24]);
  assert.deepEqual(g3D, [20, 20, 20, 21]);
  assert.deepEqual(g4D, [34, 35, 35, 34]);
  assert.deepEqual(stCounts, { approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 });
  results['1_current_baseline_and_checksums'] = { status: 'PASS', dataFiles: dataTree.count, dataSha256: dataTree.sha256, mode: IN_MEMORY_MANIFEST ? 'in-memory-manifest' : 'real-disk-manifest' };

  const { srv, baseUrl } = await startServer();
  const browser = await launchBrowser();
  const realProdText = prodBuf.toString('utf8');
  const realLegText = legacyBuf.toString('utf8');
  // Sample Part 3 passage shifted by Workstream G (`lr-part3-51` moved from answerIndex 0 -> target != 0)
  const targetSampleP3 = prodJson.listening.find(p => p.part === 'Part 3' && p.questions[0]?.choiceOrderRevision === '2.96.7' && p.questions[0].answerIndex !== p.questions[0].previousAnswerIndex);
  assert(targetSampleP3, 'Expected real 2.96.7 Part 3 passage with shifted answerIndex');
  const sampleOldAns = targetSampleP3.questions[0].previousAnswerIndex;
  const sampleOldChoices = targetSampleP3.questions[0].previousChoices;

  try {
    // =========================================================================
    // 2. DESCRIPTOR RESOLUTION, FAIL-CLOSED MATRIX, OFFLINE & UNMOCKED QUARANTINE
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          onboarded: true, learnerName: 'CurrentGate', avatar: 'fox', size: 100, buddy: false, anim: false
        }));
      });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      let mode = 'active';
      const requestedListeningUrls = [];
      await pg.route('**/data/manifest.json*', async route => {
        if (mode === 'active') {
          if (IN_MEMORY_MANIFEST) {
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(activeManifest) });
          } else {
            await route.continue();
          }
          return;
        }
        if (mode === 'legacy_manifest') {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(legacyOnlyManifest) });
          return;
        }
        if (mode === '2969_manifest') {
          const m = JSON.parse(JSON.stringify(activeManifest));
          m.version = '2.96.9';
          m.listeningDataset = { revision: '2.96.9', path: 'data/listening/listening-library-2.96.9.json' };
          m.integrity['data/listening/listening-library-2.96.9.json'] = '0'.repeat(40);
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === '2967_on_legacy_url') {
          const m = JSON.parse(JSON.stringify(activeManifest));
          m.listeningDataset = { revision: '2.96.7', path: 'data/listening/listening-library.json' };
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === 'missing_integrity') {
          const m = JSON.parse(JSON.stringify(activeManifest));
          delete m.integrity['data/listening/listening-library-2.96.7.json'];
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        if (mode === 'bad_sha1') {
          const m = JSON.parse(JSON.stringify(activeManifest));
          m.integrity['data/listening/listening-library-2.96.7.json'] = '0'.repeat(40);
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
          return;
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(activeManifest) });
      });

      await pg.route('**/data/listening/listening-library*.json*', async route => {
        const u = route.request().url();
        requestedListeningUrls.push(u);
        if (u.includes('listening-library-2.96.7.json')) {
          if (mode === '404_2967') {
            await route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
            return;
          }
          if (mode === 'downgrade_at_2967') {
            await route.fulfill({ status: 200, contentType: 'application/json', body: realLegText });
            return;
          }
          await route.continue();
          return;
        }
        if (mode === '2967_at_legacy') {
          await route.fulfill({ status: 200, contentType: 'application/json', body: realProdText });
          return;
        }
        await route.continue();
      });

      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main');

      // 2A: Active 2.96.7 descriptor loads real 337p/710q + 390/390 buildWsGChoiceIndexMap + SHA-1 verified
      const actRes = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const shared = await import('./assets/js/modules/shared.js');
        loader.resetDataLoaderCache();
        const lib = await loader.listeningLibrary(true);
        const info = loader.getActiveListeningDatasetInfo();
        const shaCheck = await loader.verifyCachedEntrySha1('data/listening/listening-library-2.96.7.json');
        let mapOk = 0, rev2967 = 0;
        for (const it of lib) {
          for (const q of (it.questions || [])) {
            if (q.choiceOrderRevision === '2.96.7') {
              rev2967++;
              if (shared.buildWsGChoiceIndexMap(q).ok) mapOk++;
            }
          }
        }
        return { count: lib.length, info, shaCheck, rev2967, mapOk, inv: shared.summarizeListeningInventory(lib) };
      });
      assert.equal(actRes.count, 337);
      assert.equal(actRes.info.revision, '2.96.7');
      assert.equal(actRes.info.path, 'data/listening/listening-library-2.96.7.json');
      assert.equal(actRes.info.versioned, true);
      assert.equal(actRes.shaCheck.ok, true);
      assert.equal(actRes.rev2967, 390);
      assert.equal(actRes.mapOk, 390);
      assert.equal(actRes.inv.releaseEligible, 0);
      results['2A_active_2967_real_dataset_and_390_helpers'] = 'PASS';

      // 2B: Offline valid 2.96.7 cache hit succeeds
      await ctx.setOffline(true);
      const offHit = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        const lib = await loader.listeningLibrary(false);
        return { count: lib.length, info: loader.getActiveListeningDatasetInfo() };
      });
      assert.equal(offHit.count, 337);
      assert.equal(offHit.info.revision, '2.96.7');
      assert.equal(offHit.info.sourceKind, 'cache');
      await ctx.setOffline(false);
      results['2B_offline_valid_2967_cache_hit'] = 'PASS';

      // 2C: Legacy manifest baseline resolves only 2.96.6, blocks silent upgrade & offline works on legacy
      mode = 'legacy_manifest';
      const legBase = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        const lib = await loader.listeningLibrary(true);
        const info = loader.getActiveListeningDatasetInfo();
        let upErr = '';
        try { await loader.listeningLibrary(false, { revision: '2.96.7' }); } catch (e) { upErr = e?.code || ''; }
        return { count: lib.length, info, upErr };
      });
      assert.equal(legBase.count, 337);
      assert.equal(legBase.info.revision, '2.96.6');
      assert.equal(legBase.info.path, 'data/listening/listening-library.json');
      assert.equal(legBase.upErr, 'REQUESTED_REVISION_UNAVAILABLE');
      await ctx.setOffline(true);
      const legOff = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        const lib = await loader.listeningLibrary(false);
        return { count: lib.length, info: loader.getActiveListeningDatasetInfo() };
      });
      assert.equal(legOff.info.revision, '2.96.6');
      await ctx.setOffline(false);
      results['2C_legacy_2966_isolation_no_silent_upgrade_and_offline'] = 'PASS';

      // 2D: Fail-closed matrix (2967_at_legacy, 2967_on_legacy_url, missing_integrity, bad_sha1, 2969, downgrade, 404 + offline miss)
      const failExpectations = [
        ['2967_at_legacy', 'LEGACY_PATH_ISOLATION_VIOLATION', async () => { mode = 'legacy_manifest'; /* special */ }],
      ];
      // Verify 2967_at_legacy explicitly with legacy manifest + 2967 payload at legacy URL
      mode = 'legacy_manifest';
      await pg.route('**/data/listening/listening-library.json*', async route => route.fulfill({ status: 200, contentType: 'application/json', body: realProdText }), { times: 1 });
      const isoLeg = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        loader.resetDataLoaderCache();
        try { await loader.listeningLibrary(true); return ''; } catch (e) { return e?.code || ''; }
      });
      assert.equal(isoLeg, 'LEGACY_PATH_ISOLATION_VIOLATION');

      for (const [mName, expCode] of [
        ['2967_on_legacy_url', 'LEGACY_PATH_ISOLATION_VIOLATION'],
        ['missing_integrity', 'MISSING_LISTENING_MANIFEST_INTEGRITY'],
        ['bad_sha1', 'LISTENING_INTEGRITY_MISMATCH'],
        ['downgrade_at_2967', 'LISTENING_INTEGRITY_MISMATCH'],
        ['404_2967', 'VERSIONED_LISTENING_FETCH_FAILED']
      ]) {
        mode = mName;
        const c = await pg.evaluate(async () => {
          const loader = await import('./assets/js/data/loader.js');
          loader.resetDataLoaderCache();
          try { await loader.listeningLibrary(true); return ''; } catch (e) { return e?.code || ''; }
        });
        assert.equal(c, expCode, `Expected ${expCode} for ${mName}, got ${c}`);
      }

      // Unknown 2.96.9 blocks before fetch
      const before2969 = requestedListeningUrls.length;
      mode = '2969_manifest';
      const u2969 = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const { listeningLoad } = await import('./assets/js/modules/content.js');
        loader.resetDataLoaderCache();
        await listeningLoad();
        return document.querySelector('#toasts [data-id="sw-compat"]')?.innerText || '';
      });
      assert.equal(requestedListeningUrls.length, before2969);
      assert(u2969.includes('2.96.9'));

      // Explicit version 2.96.6 downgrade tag check
      mode = 'active';
      const explicitDown = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const m = await loader.manifest(true);
        const desc = loader.resolveListeningDatasetDescriptor(m);
        const r = await fetch('./data/listening/listening-library.json', { cache: 'no-store' });
        const j = await r.json();
        j.version = '2.96.6';
        try { await loader.validateListeningPayload(j, { ...desc, requireSha1: false }, null); return ''; }
        catch (e) { return e?.code || ''; }
      });
      assert.equal(explicitDown, 'VERSIONED_PATH_DOWNGRADE_REJECTED');

      // Delete cached 2.96.7 & verify offline cache miss throws VERSIONED_LISTENING_UNAVAILABLE without falling back to 2.96.6
      await ctx.setOffline(true);
      const offMiss = await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const cache = await caches.open('toeic-workspace-data-v1');
        await cache.delete(new URL('./data/listening/listening-library-2.96.7.json', location.href).href, { ignoreSearch: true });
        loader.resetDataLoaderCache();
        try { await loader.listeningLibrary(false); return ''; } catch (e) { return e?.code || ''; }
      });
      assert.equal(offMiss, 'VERSIONED_LISTENING_UNAVAILABLE');
      await ctx.setOffline(false);
      results['2D_fail_closed_security_downgrade_and_offline_miss'] = 'PASS';

      // 2E: Unmocked quarantine on #/listening, preflight on #/mocktest, and #/data breakdown on active 2.96.7
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('Thư viện Listening đang trong quá trình kiểm duyệt'));
      const lisTxt = await pg.innerText('#main');
      assert(lisTxt.includes('Thư viện Listening đang trong quá trình kiểm duyệt. Hiện chưa có bài nghe được phê duyệt để phát hành.'));
      assert.equal(await pg.locator('[data-act=lplay]').count(), 0);

      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      for (const lbl of ['TOEIC L&R Rút gọn (40 câu)', 'TOEIC L&R Trung bình (100 câu)', 'TOEIC L&R Đầy đủ (200 câu)']) {
        await pg.click(`[data-act=mmode][data-arg="${lbl}"]`);
        await pg.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('Mock Test Listening tạm thời chưa khả dụng'));
        assert.equal(await pg.locator('[data-act=mstart]').count(), 0);
      }
      await pg.click('[data-act=mmode][data-arg="part5"]');
      await pg.waitForSelector('[data-act=mstart]');

      await pg.goto(baseUrl + '#/data');
      await pg.waitForFunction(() => document.querySelector('[data-stat-src="Bài nghe"]')?.dataset?.statStatus === 'loaded');
      const statTxt = await pg.innerText('[data-stat-src="Bài nghe"]');
      assert(statTxt.includes('337 tổng') && statTxt.includes('0 đạt chuẩn phát hành') && statTxt.includes('91 chờ duyệt độc lập (reserve)') && statTxt.includes('240 chưa phân loại (missing)') && statTxt.includes('6 đã cách ly (quarantined)'));
      assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);
      results['2E_unmocked_quarantine_preflight_and_data_status'] = 'PASS';
      await ctx.close();
    }

    // =========================================================================
    // 3. TWO-TAB ISOLATION (r19 vs r21) + REAL 2.96.6->2.96.7 MIGRATION + BACKUP/ROLLBACK
    // =========================================================================
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          onboarded: true, learnerName: 'TwoTabCurrent', avatar: 'fox', size: 100, buddy: false, anim: false
        }));
      });
      await ctx.route('**/r19-old-tab.html', route => {
        route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: r19LegacyPageHtml(targetSampleP3.id) });
      });
      let useActiveManifest = false;
      await ctx.route('**/data/manifest.json*', async route => {
        if (!useActiveManifest) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(legacyOnlyManifest) });
          return;
        }
        if (IN_MEMORY_MANIFEST) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(activeManifest) });
        } else {
          await route.continue();
        }
      });

      const tabA = await ctx.newPage();
      await tabA.goto(baseUrl + 'r19-old-tab.html');
      // Adjust sample inMemSession to match real passage answer index in 2.96.6
      await tabA.evaluate((oldAns) => { window.__R19.inMemSession.answered = { 0: oldAns }; }, sampleOldAns);
      const tabAInit = await tabA.evaluate(async () => {
        await new Promise((res) => { const d = indexedDB.deleteDatabase('toeic-vocabulary-phase1'); d.onsuccess = d.onerror = d.onblocked = () => res(); });
        const seeded = await window.__R19.openV1AndSeed();
        const loaded = await window.__R19.loadLegacyListening();
        return { seeded, loaded, urls: window.__R19.requestedUrls };
      });
      assert.equal(tabAInit.seeded.dbVer, 1);
      assert.equal(tabAInit.loaded.revLoaded, '2.96.6');
      assert.equal(tabAInit.loaded.choice0, sampleOldChoices[sampleOldAns]);
      assert.equal(tabAInit.urls.every(u => u.includes('listening-library.json') && !u.includes('2.96.7')), true);

      // Now activate 2.96.7 manifest & open Tab B (r21) on real packaged data
      useActiveManifest = true;
      const tabB = await ctx.newPage();
      // Route ONLY to approve targetSampleP3 for UI render verification while preserving real 2.96.7 payload & hashes!
      const swTxt = fs.readFileSync('sw.js', 'utf8');
      assert(swTxt.includes('toeic-workspace-shell-v2.96.18-r21'));

      await tabB.goto(baseUrl + '#/listening');
      await tabB.waitForFunction(() => (document.getElementById('main')?.innerText || '').includes('Thư viện Listening đang trong quá trình kiểm duyệt'));
      const tabBMig = await tabB.evaluate(async ({ pid, oldAns, expectedText }) => {
        const loader = await import('./assets/js/data/loader.js');
        const { migrateListeningSession } = await import('./assets/js/modules/content.js');
        const store = await import('./assets/js/data/store.js');
        const { getSession, setSession, flushSessions } = await import('./assets/js/modules/sessions.js');
        const lib = await loader.listeningLibrary(true);
        const cur = getSession('listening');
        const mig = migrateListeningSession(cur, lib);
        if (mig.changed) { setSession('listening', mig.session); await flushSessions(); }
        const snap = await store.loadSessionsStrict();
        const it = lib.find(x => x.id === pid);
        const migratedIdx = snap?.listening?.answeredByItem?.[pid]?.[0];
        const dbVer = await new Promise(res => { const rq = indexedDB.open('toeic-vocabulary-phase1'); rq.onsuccess = () => { const v = rq.result.version; rq.result.close(); res(v); }; });
        return {
          info: loader.getActiveListeningDatasetInfo(),
          dbVer,
          migratedIdx,
          expectedIdx: it.questions[0].answerIndex,
          migratedChoiceText: it.questions[0].choices[migratedIdx],
          rev: snap?.listening?.itemChoiceRevs?.[pid]?.[0],
          oldAns,
          expectedText
        };
      }, { pid: targetSampleP3.id, oldAns: sampleOldAns, expectedText: sampleOldChoices[sampleOldAns] });
      assert.equal(tabBMig.info.revision, '2.96.7');
      assert.equal(tabBMig.dbVer, 2);
      assert.equal(tabBMig.migratedIdx, tabBMig.expectedIdx);
      assert.equal(tabBMig.migratedChoiceText, tabBMig.expectedText);
      assert.equal(tabBMig.rev, '2.96.7');

      const staleAttempt = await tabA.evaluate(() => window.__R19.tryStaleV1Write());
      assert.equal(staleAttempt.wrote, false);
      assert.equal(staleAttempt.errorName, 'VersionError');

      // Rollback back to legacy manifest fails closed on committed 2.96.7 session
      useActiveManifest = false;
      const rollbackChk = await tabB.evaluate(async (pid) => {
        const loader = await import('./assets/js/data/loader.js');
        const { migrateListeningSession } = await import('./assets/js/modules/content.js');
        const store = await import('./assets/js/data/store.js');
        loader.resetDataLoaderCache();
        const raw2966 = await loader.listeningLibrary(true);
        const snap = await store.loadSessionsStrict();
        const res = migrateListeningSession(snap?.listening, raw2966);
        return {
          info: loader.getActiveListeningDatasetInfo(),
          blockedReason: res.blockedPassages?.[0]?.reason,
          preservedRev: snap?.listening?.itemChoiceRevs?.[pid]?.[0]
        };
      }, targetSampleP3.id);
      assert.equal(rollbackChk.info.revision, '2.96.6');
      assert.equal(rollbackChk.blockedReason, 'saved_revision_newer_than_live_data');
      assert.equal(rollbackChk.preservedRev, '2.96.7');
      results['3_two_tab_r19_r21_real_migration_and_rollback'] = 'PASS';
      await ctx.close();
    }

    console.log('WSG_CURRENT_VERSIONED_DATASET_QA_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

run().catch(err => {
  console.error('WSG_CURRENT_VERSIONED_DATASET_QA_FAIL', err);
  process.exit(1);
});
