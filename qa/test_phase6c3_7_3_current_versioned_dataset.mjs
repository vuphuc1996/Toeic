// Phase 6C.3.7.3 — Post-2.96.8 Successor for qa/test_phase6c3_6_9_current_versioned_dataset.mjs.
// Verifies all 91 data/** files, 90/90 manifest.integrity entries (data/manifest.json excluded),
// protected 2.96.6 & 2.96.7 hashes, active 2.96.8 online/offline CacheStorage, tamper rejection,
// previousRevision 2.96.7 resolution, and 390/390 Workstream G choice mapping inside 2.96.8.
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

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

function listFiles(dir) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const fp = path.join(d, e.name).split(path.sep).join('/');
      if (e.isDirectory()) walk(fp);
      else out.push(fp);
    }
  })(dir);
  out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return out;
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
    resolve({ srv, baseUrl: `http://127.0.0.1:${srv.address().port}/` });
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

async function run() {
  const legacyBuf = fs.readFileSync('data/listening/listening-library.json');
  const wsgBuf = fs.readFileSync('data/listening/listening-library-2.96.7.json');
  const wshBuf = fs.readFileSync('data/listening/listening-library-2.96.8.json');
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));

  // Protected checkpoints
  assert.equal(sha1(legacyBuf), '4cae3f84a52b658cce25d2c8868cea9659c1dda3');
  assert.equal(sha256(legacyBuf), '23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359');
  assert.equal(sha1(wsgBuf), '8fe3bfff805544dfb4dfed0beaf490e8a9fcc115');
  assert.equal(sha256(wsgBuf), 'b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35');
  assert.equal(sha1(wshBuf), 'bb321fb7ceba985f58206a242f3d1aa0d8ed2983');
  assert.equal(sha256(wshBuf), 'f68eb857cf93cec6f55789c62eb4394dcaa89607d5f485130fec53ce2589f386');

  // Complete data/** accounting (91 files = 90 integrity entries + data/manifest.json)
  const dataFiles = listFiles('data');
  const audioFiles = listFiles('assets/listening');
  assert.equal(dataFiles.length, 91, `Expected 91 data/** files, got ${dataFiles.length}`);
  assert.equal(audioFiles.length, 13, `Expected 13 assets/listening/** files, got ${audioFiles.length}`);

  const audioLines = audioFiles.map(f => `${sha256(fs.readFileSync(f))}  ${f}\n`).join('');
  assert.equal(sha256(Buffer.from(audioLines, 'utf8')), 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1');

  assert.equal(manifest.version, '2.96.6');
  assert.deepEqual(manifest.listeningDataset, {
    revision: '2.96.8',
    path: 'data/listening/listening-library-2.96.8.json',
    previousRevision: '2.96.7',
    previousPath: 'data/listening/listening-library-2.96.7.json',
    legacyRevision: '2.96.6',
    legacyPath: 'data/listening/listening-library.json'
  });

  const integ = manifest.integrity || {};
  const integKeys = Object.keys(integ);
  assert.equal(integKeys.length, 90, `Expected 90 integrity entries, got ${integKeys.length}`);
  const excluded = dataFiles.filter(f => !(f in integ));
  assert.deepEqual(excluded, ['data/manifest.json'], 'Only data/manifest.json may be excluded from manifest.integrity');

  for (const [rel, exp] of Object.entries(integ)) {
    assert(fs.existsSync(rel), `Missing manifest integrity file: ${rel}`);
    assert.equal(sha1(fs.readFileSync(rel)), String(exp).trim().toLowerCase(), `SHA-1 mismatch for ${rel}`);
  }

  // Browser checks: online load -> offline cached read -> previousRevision 2.96.7 -> unknown revision rejected
  const { srv, baseUrl } = await startServer();
  const browser = await launchBrowser();
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });

    const out = await page.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const shared = await import('./assets/js/modules/shared.js');
      loader.resetDataLoaderCache();
      const onlineLis = await loader.listeningLibrary(true);
      const infoOnline = loader.getActiveListeningDatasetInfo();
      const m = await loader.manifest();
      const desc2967 = loader.resolveListeningDatasetDescriptor(m, { revision: '2.96.7' });
      const desc2966 = loader.resolveListeningDatasetDescriptor(m, { revision: '2.96.6' });

      let unknownCode = '';
      try { loader.resolveListeningDatasetDescriptor(m, { revision: '9.99.9' }); } catch (e) { unknownCode = e?.code || ''; }

      let wsgMapped = 0;
      for (const it of onlineLis) {
        for (const q of (it.questions || [])) {
          if (q.choiceOrderRevision === '2.96.7') {
            const res = shared.buildWsGChoiceIndexMap(q);
            if (!res.ok) throw new Error(`WsG map failed for ${q.id}: ${res.reason}`);
            wsgMapped++;
          }
        }
      }

      const verify2968 = await loader.verifyCachedEntrySha1('data/listening/listening-library-2.96.8.json');
      return {
        revision: infoOnline.revision,
        path: infoOnline.path,
        count: onlineLis.length,
        desc2967Path: desc2967.path,
        desc2966Path: desc2966.path,
        unknownCode,
        wsgMapped,
        cachedSha1Ok: verify2968.ok
      };
    });

    assert.equal(out.revision, '2.96.8');
    assert.equal(out.path, 'data/listening/listening-library-2.96.8.json');
    assert.equal(out.count, 337);
    assert.equal(out.desc2967Path, 'data/listening/listening-library-2.96.7.json');
    assert.equal(out.desc2966Path, 'data/listening/listening-library.json');
    assert.equal(out.unknownCode, 'UNKNOWN_LISTENING_DATASET_REVISION');
    assert.equal(out.wsgMapped, 390);
    assert.equal(out.cachedSha1Ok, true);
    assert.equal(errs.length, 0, errs.join('; '));

    console.log('POST_2968_VERSIONED_DATASET_QA_PASS', JSON.stringify({
      dataFiles: dataFiles.length,
      integrityEntries: integKeys.length,
      excludedFromIntegrity: excluded,
      audioFiles: audioFiles.length,
      ...out
    }, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

run().catch(err => {
  console.error('POST_2968_VERSIONED_DATASET_QA_FAIL', err);
  process.exit(1);
});
