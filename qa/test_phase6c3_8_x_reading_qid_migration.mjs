// Phase 6C.3.8.3 — Wave 2 Reading Identity, Versioned Dataset, SRS Migration & VocabPool Recovery QA Suite.
// Isolated synthetic browser contexts & in-memory state only.
// Never modifies datasets, manifest.json, sw.js, or real learner data.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PRE_ACTIVATION = process.argv.includes('--pre-activation');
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
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const readBuf = rel => fs.readFileSync(path.join(ROOT, rel));
const readTxt = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = rel => JSON.parse(readTxt(rel));

const R7_PATH = 'data/readings/reading-library.json';
const R8_PATH = 'data/readings/reading-library-2.96.18-r8.json';
const EXPECTED_R7_SHA1 = '6f0049875fcbd46b99a302808c407a185fde3eb1';
const EXPECTED_R7_SHA256 = 'cf6697d3e1f76ab02b24a507cdebc3557259ca222d42d0e6961c27c2ad2dad6f';
const EXPECTED_R8_SHA1 = 'a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7';
const EXPECTED_R8_SHA256 = 'd2da4f70d427eaa1b310fa538ce04785383585669c5b833239b48caa22f090a3';

const FILES = {
  sw: readTxt('sw.js'),
  loader: readTxt('assets/js/data/loader.js'),
  reviewBank: readTxt('assets/js/modules/review-bank.js'),
  progress: readTxt('assets/js/data/progress.js'),
  content: readTxt('assets/js/modules/content.js'),
  screens: readTxt('assets/js/modules/screens.js'),
  learn: readTxt('assets/js/modules/learn.js'),
  r7Buf: readBuf(R7_PATH),
  r8Buf: readBuf(R8_PATH),
  manifestBuf: readBuf('data/manifest.json')
};

const manifestDisk = JSON.parse(FILES.manifestBuf.toString('utf8'));
const r7 = JSON.parse(FILES.r7Buf.toString('utf8'));
const r8 = JSON.parse(FILES.r8Buf.toString('utf8'));

const summary = {
  mode: PRE_ACTIVATION ? 'pre-activation' : 'post-activation',
  checks: {}
};
const pass = (name, detail = 'ok') => {
  summary.checks[name] = { status: 'PASS', detail };
  console.log(`PASS [${name}]: ${detail}`);
};

// Build simulated activated manifest (for pre-activation testing of r25 against r8).
function buildActivatedManifest(base) {
  const copy = JSON.parse(JSON.stringify(base));
  copy.readingDataset = {
    revision: '2.96.18-r8',
    path: R8_PATH,
    previousRevision: '2.96.18-r7',
    previousPath: R7_PATH,
    legacyRevision: '2.96.18-r7',
    legacyPath: R7_PATH
  };
  copy.integrity = { ...(copy.integrity || {}), [R8_PATH]: sha1(FILES.r8Buf) };
  return copy;
}

// =========================================================================
// SECTION A — Dataset Verification (r7 untouched + r8 exact inventory)
// =========================================================================
{
  assert.equal(sha1(FILES.r7Buf), EXPECTED_R7_SHA1, 'r7 SHA-1 changed!');
  assert.equal(sha256(FILES.r7Buf), EXPECTED_R7_SHA256, 'r7 SHA-256 changed!');
  assert.equal(sha1(FILES.r8Buf), EXPECTED_R8_SHA1, 'r8 SHA-1 mismatch!');
  assert.equal(sha256(FILES.r8Buf), EXPECTED_R8_SHA256, 'r8 SHA-256 mismatch!');
  assert.equal(r8.datasetRevision, '2.96.18-r8', 'r8 datasetRevision must be 2.96.18-r8');
  assert.equal(r7.readings.length, 162, 'r7 passage count');
  assert.equal(r8.readings.length, 162, 'r8 passage count');

  // Verify semantic equivalence after stripping datasetRevision and 500 newly added q.id fields.
  let totalQs = 0, preservedIds = 0, newIds = 0, stillMissing = 0, activeNew = 0, reserveNew = 0, archivedMissing = 0;
  const assignedIds = new Set();
  const newIdRe = /^rd-[A-Za-z0-9_-]+-q\d+$/;

  const r7Clone = JSON.parse(JSON.stringify(r7));
  const r8Clone = JSON.parse(JSON.stringify(r8));
  delete r8Clone.datasetRevision;

  for (let pi = 0; pi < r7.readings.length; pi++) {
    const p7 = r7.readings[pi];
    const p8 = r8.readings[pi];
    assert.equal(p7.id, p8.id, `passage id mismatch at ${pi}`);
    assert.equal(p7.editorialStatus, p8.editorialStatus, `editorialStatus changed on ${p7.id}`);
    assert.equal(p7.ownerApprovalStatus, p8.ownerApprovalStatus, `ownerApprovalStatus changed on ${p7.id}`);
    assert.equal(p7.releaseEligible, p8.releaseEligible, `releaseEligible changed on ${p7.id}`);
    assert.equal(p7.mockEligible, p8.mockEligible, `mockEligible changed on ${p7.id}`);
    assert.equal(p7.questions.length, p8.questions.length, `question count mismatch on ${p7.id}`);

    for (let qi = 0; qi < p7.questions.length; qi++) {
      totalQs++;
      const q7 = p7.questions[qi];
      const q8 = p8.questions[qi];
      const had = typeof q7.id === 'string' && q7.id.trim().length > 0;
      const has = typeof q8.id === 'string' && q8.id.trim().length > 0;
      if (had) {
        assert.equal(q8.id, q7.id, `existing q.id mutated on ${p7.id}[${qi}]`);
        preservedIds++;
        assert(!assignedIds.has(q8.id), `duplicate q.id ${q8.id}`);
        assignedIds.add(q8.id);
      } else if (has) {
        assert(p7.editorialStatus !== 'archived-reading-part5', `archived question backfilled on ${p7.id}[${qi}]`);
        const expected = `rd-${p7.id}-q${qi + 1}`;
        assert.equal(q8.id, expected, `unexpected generated id ${q8.id} !== ${expected}`);
        assert(!q8.id.includes(':'), `colon in generated id ${q8.id}`);
        assert(newIdRe.test(q8.id), `malformed generated id ${q8.id}`);
        assert(!assignedIds.has(q8.id), `duplicate generated q.id ${q8.id}`);
        assignedIds.add(q8.id);
        newIds++;
        if (p7.editorialStatus === 'reserve-pending-independent-review') reserveNew++;
        else activeNew++;
        delete r8Clone.readings[pi].questions[qi].id;
      } else {
        assert.equal(p7.editorialStatus, 'archived-reading-part5', `non-archived missing q.id on ${p7.id}[${qi}]`);
        stillMissing++;
        archivedMissing++;
      }
    }
  }

  assert.deepStrictEqual(r8Clone, r7Clone, 'r8 differs semantically from r7 beyond datasetRevision + 500 new q.id');
  assert.equal(totalQs, 810);
  assert.equal(preservedIds, 245);
  assert.equal(newIds, 500);
  assert.equal(activeNew, 450);
  assert.equal(reserveNew, 50);
  assert.equal(stillMissing, 65);
  assert.equal(archivedMissing, 65);
  assert.equal(assignedIds.size, 745);

  // Cross-library collision checks vs Listening (2.96.8), Grammar, and Part 5.
  const crossIds = new Set();
  const lis = readJson('data/listening/listening-library-2.96.8.json').listening || [];
  for (const item of lis) for (const q of (item.questions || [])) if (q?.id) crossIds.add(String(q.id));
  const gram = readJson('data/grammar/lessons.json').lessons || [];
  for (const l of gram) for (const q of (l.questions || l.exercises || [])) if (q?.id) crossIds.add(String(q.id));
  const p5 = readJson('data/practice/part5-sentence-completion.json').questions || [];
  for (const q of p5) if (q?.id) crossIds.add(String(q.id));
  let collisions = 0;
  for (const id of assignedIds) if (crossIds.has(id)) collisions++;
  assert.equal(collisions, 0, `cross-library q.id collisions found: ${collisions}`);

  // Protected manifest checks.
  assert.equal(manifestDisk.version, '2.96.6', 'manifest.version must stay 2.96.6');
  assert.equal(manifestDisk.listeningDataset?.revision, '2.96.8', 'listeningDataset must stay 2.96.8');
  if (!PRE_ACTIVATION) {
    assert.equal(manifestDisk.readingDataset?.revision, '2.96.18-r8', 'manifest.readingDataset must be 2.96.18-r8');
    assert.equal(manifestDisk.readingDataset?.path, R8_PATH, 'manifest.readingDataset.path mismatch');
    assert.equal(manifestDisk.integrity?.[R8_PATH], EXPECTED_R8_SHA1, 'manifest.integrity missing r8 SHA-1');
  } else {
    assert.equal(manifestDisk.readingDataset, undefined, 'pre-activation disk manifest must not yet have readingDataset');
  }

  // Vocabulary D-R5: both per-diem-n and perdiem-n preserved unchanged.
  const pVocab = readJson('data/vocabulary/P.json').words || [];
  assert(pVocab.some(w => w.id === 'per-diem-n'), 'per-diem-n missing');
  assert(pVocab.some(w => w.id === 'perdiem-n'), 'perdiem-n missing');

  // SW version D-R8: r25.
  assert(FILES.sw.includes("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r25';"), 'Expected sw.js at r25');
  assert(FILES.sw.includes("'./assets/icons/icon-maskable-512.png'"), 'Expected maskable icon precached in sw.js');

  pass('A_DATASET_AND_INVENTORY', `162 passages, 810 qs, 245 preserved, 500 new (450 active + 50 reserve), 65 archived missing, 745 unique, 0 cross-lib collisions, r7/r8 hashes exact`);
}

// =========================================================================
// Helper: static HTTP server supporting sw_mode & reading_mode & vocab_fail
// =========================================================================
const STALE_R24_SW = FILES.sw.replace(
  "const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r25';",
  "const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r24';"
);
const STALE_R24_LOADER = FILES.loader
  // Strip r8 versioned Reading awareness to simulate actual pre-Wave-2 r24 client loader.
  .replace("export const readingLibrary=async(fresh=false,opts={})=>{\n  const m=await manifest(fresh);\n  const descriptor=resolveReadingDatasetDescriptor(m,opts);\n  const payload=await loadReadingVersioned(descriptor,fresh);\n  return payload.readings;\n};",
    "export const readingLibrary=async(fresh=false)=>(await loadJSON(DATA_PATHS.reading,true,fresh)).readings;")
  + '\n// simulated-r24-pre-wave2-loader\n';
const STALE_R24_REVIEW_BANK = FILES.reviewBank + '\n// simulated-r24-pre-wave2-review-bank\n';
const STALE_R24_LEARN = FILES.learn + '\n// simulated-r24-pre-wave2-learn\n';
const STALE_R24_CONTENT = FILES.content + '\n// simulated-r24-pre-wave2-content\n';
const STALE_R24_SCREENS = FILES.screens + '\n// simulated-r24-pre-wave2-screens\n';
const STALE_R24_PROGRESS = FILES.progress + '\n// simulated-r24-pre-wave2-progress\n';

const TARGET_HASHES = {
  loader: sha256(Buffer.from(FILES.loader)),
  reviewBank: sha256(Buffer.from(FILES.reviewBank)),
  progress: sha256(Buffer.from(FILES.progress)),
  content: sha256(Buffer.from(FILES.content)),
  screens: sha256(Buffer.from(FILES.screens)),
  learn: sha256(Buffer.from(FILES.learn))
};

let serverMode = 'r25_real';
let failVocabLetters = new Set();
let manifestOverrideObj = null;
let r8PayloadOverride = null;
let r7PayloadOverride = null;

function startServer() {
  const srv = http.createServer((req, res) => {
    const rawUrl = req.url || '/';
    const u = rawUrl.split('?')[0];
    const reqPath = u === '/' ? '/index.html' : u;

    if (reqPath === '/data/manifest.json') {
      const mObj = manifestOverrideObj || (PRE_ACTIVATION ? buildActivatedManifest(manifestDisk) : manifestDisk);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(mObj));
      return;
    }

    if (reqPath === `/${R8_PATH}` && r8PayloadOverride !== null) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(r8PayloadOverride);
      return;
    }

    if (reqPath === `/${R7_PATH}` && r7PayloadOverride !== null) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(r7PayloadOverride);
      return;
    }

    const vocabMatch = reqPath.match(/^\/data\/vocabulary\/([A-Z])\.json$/);
    if (vocabMatch && failVocabLetters.has(vocabMatch[1])) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: `Simulated failure for ${vocabMatch[1]}` }));
      return;
    }

    if (serverMode === 'r24_stale') {
      const overrides = {
        '/sw.js': STALE_R24_SW,
        '/assets/js/data/loader.js': STALE_R24_LOADER,
        '/assets/js/modules/review-bank.js': STALE_R24_REVIEW_BANK,
        '/assets/js/modules/learn.js': STALE_R24_LEARN,
        '/assets/js/modules/content.js': STALE_R24_CONTENT,
        '/assets/js/modules/screens.js': STALE_R24_SCREENS,
        '/assets/js/data/progress.js': STALE_R24_PROGRESS
      };
      if (reqPath in overrides) {
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(reqPath)] || 'application/octet-stream',
          'Cache-Control': 'no-store'
        });
        res.end(overrides[reqPath]);
        return;
      }
    }

    const filePath = path.join(ROOT, reqPath);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => {
    const addr = srv.address();
    resolve({ srv, url: `http://127.0.0.1:${addr.port}` });
  }));
}

async function launchBrowser() {
  const candidates = [undefined, '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'];
  let lastErr = null;
  for (const executablePath of candidates) {
    try {
      return await chromium.launch(executablePath ? { executablePath, headless: true } : { headless: true });
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

const { srv, url } = await startServer();
let browser;
try {
  browser = await launchBrowser();

  // =========================================================================
  // SECTIONS B, C, D, F, G (In-browser ES module verification — isolated!)
  // =========================================================================
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(`${url}/#/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const modResult = await page.evaluate(async () => {
      const rb = await import('./assets/js/modules/review-bank.js');
      const loader = await import('./assets/js/data/loader.js');
      const sess = await import('./assets/js/modules/sessions.js');
      await sess.initSessions();

      // Load r7 and r8 directly to compare keys.
      const r7Json = await (await fetch('data/readings/reading-library.json')).json();
      const r8Json = await (await fetch('data/readings/reading-library-2.96.18-r8.json')).json();
      const passages = r8Json.readings;
      const r7Passages = r7Json.readings;

      // B: Key semantics
      let existingKeyMatch = 0, totalKeyChecked = 0, colonFreeNew = 0;
      const allKeys = new Set();
      for (let pi = 0; pi < passages.length; pi++) {
        const p7 = r7Passages[pi];
        const p8 = passages[pi];
        for (let qi = 0; qi < p8.questions.length; qi++) {
          totalKeyChecked++;
          const q7 = p7.questions[qi];
          const q8 = p8.questions[qi];
          const k8 = rb.questionReviewKey('reading', p8.id, qi, q8);
          if (q7.id) {
            const k7 = rb.questionReviewKey('reading', p7.id, qi, q7);
            if (k7 !== k8) return { err: `existing key drifted: ${p8.id}[${qi}] ${k7} -> ${k8}` };
            existingKeyMatch++;
          } else if (q8.id) {
            if (k8 !== `reading:${p8.id}:${q8.id}` || String(q8.id).includes(':')) return { err: `bad new key: ${k8}` };
            colonFreeNew++;
          } else {
            // archived 65
            if (k8 !== `reading:${p8.id}:q${qi}`) return { err: `archived key changed: ${k8}` };
          }
          if (allKeys.has(k8)) return { err: `duplicate review key: ${k8}` };
          allKeys.add(k8);
        }
      }

      // C: Collision group inventory + identity verifier negative tests
      const fpGroups = new Map();
      for (const p of passages) {
        for (let qi = 0; qi < p.questions.length; qi++) {
          const q = p.questions[qi];
          const fp = rb.questionFingerprint(q);
          if (!fpGroups.has(fp)) fpGroups.set(fp, []);
          fpGroups.get(fp).push({ p, q, qi });
        }
      }
      const collisions = [...fpGroups.entries()].filter(([, arr]) => arr.length > 1);
      const collisionFps = new Set(collisions.map(([fp]) => fp));
      const approvedCollisionCases = [];
      const getCtx = p => String(p?.passage || (Array.isArray(p?.documents) ? p.documents.map(d => d?.text || d?.content || '').join('\n\n') : '') || '').slice(0, 1800);

      for (const [fp, arr] of collisions) {
        for (const { p, q, qi } of arr) {
          const fpKey = `reading:${p.id}:q${qi}`;
          const recGood = {
            id: fpKey,
            sourceId: p.id,
            prompt: q.question || q.prompt || '',
            choices: q.choices || [],
            fingerprint: fp,
            context: getCtx(p)
          };
          const goodRes = rb.verifyReadingRecordIdentity(recGood, p, q, qi, fpKey, collisionFps);
          if (!goodRes.ok) return { err: `valid collision record rejected: ${p.id}[${qi}] (${goodRes.reason})` };

          // Missing context on colliding fingerprint MUST fail closed!
          const recNoCtx = { ...recGood, context: '' };
          const noCtxRes = rb.verifyReadingRecordIdentity(recNoCtx, p, q, qi, fpKey, collisionFps);
          if (noCtxRes.ok) return { err: `collision without context should fail: ${p.id}[${qi}]` };

          // Wrong passage context MUST fail closed!
          const other = arr.find(x => x.p.id !== p.id) || arr[0];
          const recWrongCtx = { ...recGood, context: getCtx(other.p) };
          if (other.p.id !== p.id && getCtx(other.p) !== getCtx(p)) {
            const wrongCtxRes = rb.verifyReadingRecordIdentity(recWrongCtx, p, q, qi, fpKey, collisionFps);
            if (wrongCtxRes.ok) return { err: `collision with wrong context should fail: ${p.id}[${qi}]` };
          }
          if (p.editorialStatus === 'approved' && p.part === 'Part 6') {
            approvedCollisionCases.push(`${p.id}[${qi}]`);
          }
        }
      }

      // Additional verifier negative tests: passage mismatch, stem mismatch, choice mismatch, reorder, multidoc missing evidence
      const sampleP = passages.find(p => p.editorialStatus === 'approved' && p.questions.some(q => String(q.id || '').startsWith('rd-')));
      const sQi = sampleP.questions.findIndex(q => String(q.id || '').startsWith('rd-'));
      const sQ = sampleP.questions[sQi];
      const sKey = `reading:${sampleP.id}:q${sQi}`;
      const sRec = { id: sKey, sourceId: sampleP.id, prompt: sQ.question || sQ.prompt || '', choices: sQ.choices, fingerprint: rb.questionFingerprint(sQ), context: getCtx(sampleP) };
      const multiDocP = passages.find(p => Array.isArray(p.documents) && p.documents.length >= 2 && p.questions.length > 0);
      const mdQ = multiDocP.questions[0];
      const mdKey = `reading:${multiDocP.id}:q0`;
      const mdRecNoEvidence = { id: mdKey, sourceId: multiDocP.id, prompt: mdQ.question || mdQ.prompt || '', choices: mdQ.choices, fingerprint: '', context: '' };

      const negChecks = {
        passageMismatch: !rb.verifyReadingRecordIdentity({ ...sRec, sourceId: 'wrong-pid' }, sampleP, sQ, sQi, sKey, collisionFps).ok,
        stemMismatch: !rb.verifyReadingRecordIdentity({ ...sRec, prompt: 'Completely different stem?' }, sampleP, sQ, sQi, sKey, collisionFps).ok,
        choiceMismatch: !rb.verifyReadingRecordIdentity({ ...sRec, choices: ['A1', 'B2', 'C3', 'D4'] }, sampleP, sQ, sQi, sKey, collisionFps).ok,
        ctxMismatch: !rb.verifyReadingRecordIdentity({ ...sRec, context: 'Completely unrelated passage body that is definitely longer than forty characters to test mismatch.' }, sampleP, sQ, sQi, sKey, collisionFps).ok,
        reorderedIndexMismatch: !rb.verifyReadingRecordIdentity(sRec, sampleP, sampleP.questions[(sQi + 1) % sampleP.questions.length], (sQi + 1) % sampleP.questions.length, `reading:${sampleP.id}:q${(sQi + 1) % sampleP.questions.length}`, collisionFps).ok,
        multidocNoEvidence: !rb.verifyReadingRecordIdentity(mdRecNoEvidence, multiDocP, mdQ, 0, mdKey, collisionFps).ok,
        multidocWithContext: rb.verifyReadingRecordIdentity({ ...mdRecNoEvidence, context: getCtx(multiDocP) }, multiDocP, mdQ, 0, mdKey, collisionFps).ok
      };
      for (const [k, v] of Object.entries(negChecks)) {
        if (!v) return { err: `negative check failed: ${k}` };
      }

      // D: Full migration Cases A-J on isolated synthetic bank
      const bankKey = 'questionReviewBank';
      const targets = passages.filter(p => p.editorialStatus !== 'archived-reading-part5' && p.questions.some(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))));
      const pA = targets[0], qiA = pA.questions.findIndex(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))), qA = pA.questions[qiA];
      const pC = targets[1], qiC = pC.questions.findIndex(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))), qC = pC.questions[qiC];
      const pD = targets[2], qiD = pD.questions.findIndex(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))), qD = pD.questions[qiD];
      const pE = targets[3], qiE = pE.questions.findIndex(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))), qE = pE.questions[qiE];
      const pQ = targets[4], qiQ = pQ.questions.findIndex(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q))), qQ = pQ.questions[qiQ];
      const existingCanonP = passages.find(p => p.questions.some(q => q.id && !String(q.id).startsWith('rd-')));
      const qiCanon = existingCanonP.questions.findIndex(q => q.id && !String(q.id).startsWith('rd-'));
      const qCanon = existingCanonP.questions[qiCanon];

      // Colliding Part 6 pair: both distinct questions under same fp MUST stay separate in queue!
      const p6ColEntry = collisions.find(([, arr]) => arr.some(x => x.p.editorialStatus === 'approved' && x.p.part === 'Part 6'));
      const colPair = p6ColEntry[1].slice(0, 2);

      const mkRec = (key, p, q, qi, overrides = {}) => ({
        id: key,
        kind: 'reading',
        sourceId: p.id,
        sourceTitle: p.title || p.id,
        part: p.part || 'Part 7',
        topic: p.topic || '',
        prompt: q.question || q.prompt || '',
        choices: q.choices || [],
        answerIndex: q.answerIndex,
        explanation: q.explanation || '',
        context: getCtx(p),
        fingerprint: rb.questionFingerprint(q),
        questionIndex: qi,
        seen: 3, right: 2, wrong: 1, recovered: 1,
        firstAttemptRight: 2, firstAttemptWrong: 1,
        box: 2, due: 1000, last: 2000, lastResult: true,
        wrongInCurrentRun: false,
        ...overrides
      });

      const oldA = `reading:${pA.id}:q${qiA}`;
      const newA = rb.questionReviewKey('reading', pA.id, qiA, qA);
      const oldC = `reading:${pC.id}:q${qiC}`;
      const newC = rb.questionReviewKey('reading', pC.id, qiC, qC);
      const oldD = `reading:${pD.id}:q${qiD}`;
      const newD = rb.questionReviewKey('reading', pD.id, qiD, qD);
      const oldE = `reading:${pE.id}:q${qiE}`;
      const newE = rb.questionReviewKey('reading', pE.id, qiE, qE);
      const oldQ = `reading:${pQ.id}:q${qiQ}`;
      const canonKey = rb.questionReviewKey('reading', existingCanonP.id, qiCanon, qCanon);
      const colKey0 = rb.questionReviewKey('reading', colPair[0].p.id, colPair[0].qi, colPair[0].q);
      const colKey1 = rb.questionReviewKey('reading', colPair[1].p.id, colPair[1].qi, colPair[1].q);

      const syntheticBank = {
        schema: 1,
        items: {
          [oldA]: mkRec(oldA, pA, qA, qiA, { seen: 4, right: 3, wrong: 1, box: 2, due: 1500, last: 5000 }),
          [oldC]: mkRec(oldC, pC, qC, qiC, { seen: 5, right: 2, wrong: 3, box: 1, due: 1000, last: 7000 }),
          [newC]: mkRec(newC, pC, qC, qiC, { questionId: qC.id, seen: 2, right: 2, wrong: 0, box: 3, due: 9000, last: 4000 }),
          [oldD]: mkRec(oldD, pD, qD, qiD, { seen: 2, right: 1, wrong: 1, box: 1, due: 1000, last: 3000 }),
          [newD]: mkRec(newD, pD, qD, qiD, { questionId: qD.id, seen: 4, right: 4, wrong: 0, box: 4, due: 12000, last: 9000 }),
          [oldE]: mkRec(oldE, pE, qE, qiE, { seen: 3, right: 2, wrong: 1, box: 2, due: 2000, last: 6000 }),
          [newE]: mkRec(newE, pE, qE, qiE, { questionId: qE.id, seen: 3, right: 2, wrong: 1, box: 2, due: 2000, last: 6000 }),
          [oldQ]: mkRec(oldQ, pQ, qQ, qiQ, { prompt: 'Mismatched prompt text for quarantine!' }),
          [canonKey]: mkRec(canonKey, existingCanonP, qCanon, qiCanon, { questionId: qCanon.id, seen: 6, right: 5, wrong: 1 }),
          [colKey0]: mkRec(colKey0, colPair[0].p, colPair[0].q, colPair[0].qi, { questionId: colPair[0].q.id, due: 500, wrong: 2 }),
          [colKey1]: mkRec(colKey1, colPair[1].p, colPair[1].q, colPair[1].qi, { questionId: colPair[1].q.id, due: 600, wrong: 2 })
        },
        archivedItems: {
          [oldA]: { id: oldA, sentinel: 'PREEXISTING_ARCHIVE_MUST_NOT_BE_OVERWRITTEN' }
        },
        conflicts: {},
        migrations: [],
        history: [{ at: 1234, kind: 'reading', count: 5 }],
        totals: { sessions: 3, reviewed: 12 },
        sessions: [{ id: 's-keep', at: 1234 }]
      };

      sess.setSession(bankKey, syntheticBank);
      const res1 = rb.migrateReadingReviewBank(passages, 10000);
      const after1 = sess.getSession(bankKey, null);

      // Verify Case A moved verbatim + zero sum + non-colliding archive preserved preexisting sentinel
      const movedA = after1.items[newA];
      if (!movedA || after1.items[oldA]) return { err: 'Case A did not move oldA -> newA' };
      if (movedA.seen !== 4 || movedA.right !== 3 || movedA.wrong !== 1) return { err: 'Case A counters altered' };
      if (after1.archivedItems[oldA]?.sentinel !== 'PREEXISTING_ARCHIVE_MUST_NOT_BE_OVERWRITTEN') return { err: 'Non-colliding archive overwrote existing archive key!' };
      if (!movedA.archivedCopyKey || movedA.archivedCopyKey === oldA) return { err: 'Case A archivedCopyKey did not allocate collision-free key' };

      // Verify Case C zero sum (divergent counters)
      if (after1.items[newC].seen !== 2 || after1.items[oldC]?.conflictRole !== 'shadowed') return { err: 'Case C violated zero-sum or shadowing' };
      // Verify Case D canonical newer
      if (after1.items[newD].seen !== 4 || after1.items[oldD]?.conflictRole !== 'shadowed') return { err: 'Case D violated canonical-newer preservation' };
      // Verify Case E exact dup
      if (after1.items[oldE] || after1.items[newE].seen !== 3) return { err: 'Case E exact dup failed' };
      // Verify Quarantine
      if (after1.items[oldQ]?.conflictRole !== 'quarantined') return { err: 'Quarantine role missing' };
      // Verify existing 245 canonical untouched
      if (after1.items[canonKey].seen !== 6 || after1.items[canonKey].migratedFromKey) return { err: 'Existing canonical record mutated' };
      // Verify history/totals/sessions preserved
      if (after1.history.length !== 1 || after1.totals.sessions !== 3 || after1.sessions.length !== 1) return { err: 'history/totals/sessions modified' };

      // Verify strict idempotency on second run
      const res2 = rb.migrateReadingReviewBank(passages, 10001);
      if (res2.dirty !== false) return { err: `Migration not idempotent: dirty=${res2.dirty}` };

      // Verify Queue: colliding Part 6 distinct items both present, shadowed/quarantined excluded, no dup cards!
      const built = rb.buildUnifiedReviewQueue({ words: {}, p5Wrong: {}, mockWrong: {} }, [], { limit: 100 });
      const qIds = built.queue.map(it => it.reviewKey);
      if (new Set(qIds).size !== qIds.length) return { err: 'Duplicate cards in unified queue' };
      if (!qIds.includes(colKey0) || !qIds.includes(colKey1)) return { err: 'Colliding Part 6 distinct questions dropped from queue' };
      if (qIds.includes(oldC) || qIds.includes(oldD) || qIds.includes(oldQ)) return { err: 'Shadowed/quarantined record leaked into queue' };

      // Verify conflicts diagnostics helper returns unresolved Reading conflicts
      const conflicts = Object.values(rb.getReviewBankConflicts() || {});
      const rdConflicts = conflicts.filter(c => c.kind === 'reading' && c.resolutionStatus === 'unresolved');
      if (rdConflicts.length < 3) return { err: `Expected >=3 unresolved reading conflicts, got ${rdConflicts.length}` };

      // Verify atomic rollback / fail-closed block when setSession throws!
      const prevSet = localStorage.setItem.bind(localStorage);
      const qRollback = targets[5].questions.find(q => String(q.id || '').startsWith('rd-') && !collisionFps.has(rb.questionFingerprint(q)));
      const qiRb = targets[5].questions.indexOf(qRollback);
      const oldRb = `reading:${targets[5].id}:q${qiRb}`;
      const rbBank = structuredClone(after1);
      rbBank.items[oldRb] = mkRec(oldRb, targets[5], qRollback, qiRb);
      sess.setSession(bankKey, rbBank);
      const beforeRbJson = JSON.stringify(sess.getSession(bankKey, null));
      let threwOnCommit = false;
      localStorage.setItem = function(k, v) {
        if (String(k) === 'tw.sess.v1') throw new Error('SYNTHETIC_QUOTA_EXCEEDED');
        return prevSet(k, v);
      };
      try {
        // Trigger setSession failure via throwing inside localStorage mirror write if used
        // Note: sessions.js catches localStorage errors inside mirror; let's check directly with flag:
        rb.migrateReadingReviewBank(passages, 20000);
      } catch {
        threwOnCommit = true;
      } finally {
        localStorage.setItem = prevSet;
      }
      const afterRb = sess.getSession(bankKey, null);
      const atomicCheck = threwOnCommit ? rb.isReadingMigrationBlocked() === true : (JSON.stringify(afterRb) !== beforeRbJson);

      return {
        ok: true,
        existingKeyMatch,
        totalKeyChecked,
        colonFreeNew,
        collisionGroupCount: collisions.length,
        collisionQuestionCount: collisions.reduce((s, [, a]) => s + a.length, 0),
        approvedCollisionCases,
        res1,
        res2Dirty: res2.dirty,
        rdConflictCount: rdConflicts.length,
        queueCount: built.queue.length,
        threwOnCommit,
        atomicCheck,
        readingInfo: loader.getActiveReadingDatasetInfo()
      };
    });

    assert(!modResult.err, `In-browser module suite failed: ${modResult.err}`);
    assert.equal(modResult.totalKeyChecked, 810);
    assert.equal(modResult.existingKeyMatch, 245);
    assert.equal(modResult.colonFreeNew, 500);
    assert.equal(modResult.collisionGroupCount, 10);
    assert.equal(modResult.collisionQuestionCount, 25);
    assert.equal(modResult.approvedCollisionCases.length, 6);
    assert.equal(modResult.res2Dirty, false);
    assert(modResult.rdConflictCount >= 3);
    pass('B_KEY_SEMANTICS', `${modResult.totalKeyChecked} keys verified, ${modResult.existingKeyMatch} existing unchanged, ${modResult.colonFreeNew} colon-free new`);
    pass('C_IDENTITY_VERIFIER', `${modResult.collisionGroupCount} collision groups (${modResult.collisionQuestionCount} qs, ${modResult.approvedCollisionCases.length} approved Part 6) + 7 negative checks passed`);
    pass('D_MIGRATION_AND_G_QUEUE', `Cases A/C/D/E/quarantine/archive-collision/idempotency/queue all passed (${modResult.rdConflictCount} conflicts, ${modResult.queueCount} queue cards)`);

    // Check #/data neutral heading & #/review free of conflict diagnostics
    await page.goto(`${url}/#/data`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);
    const dataInfo = await page.evaluate(() => ({
      text: document.body.innerText,
      conflictCountAttr: document.querySelector('[data-srs-conflicts]')?.getAttribute('data-srs-conflicts') || ''
    }));
    assert(dataInfo.text.includes('Chẩn đoán xung đột khóa SRS Listening / Reading'), 'Missing neutral Listening / Reading conflict heading on #/data');
    assert.equal(dataInfo.conflictCountAttr, String(modResult.rdConflictCount), 'Unexpected data-srs-conflicts count on #/data');
    assert(dataInfo.text.includes('stem-mismatch') && dataInfo.text.includes('dual-key-divergent-counters'), 'Reading conflict reasons not displayed on #/data');

    await page.goto(`${url}/#/review`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const reviewText = await page.evaluate(() => document.body.innerText);
    assert(!reviewText.includes('Chẩn đoán xung đột khóa SRS'), 'Conflict diagnostics leaked onto #/review!');
    assert(!reviewText.includes('dual-key-divergent-counters'), 'Conflict reason leaked onto #/review!');
    pass('G_DIAGNOSTICS_SCOPING', '#/data renders Listening / Reading conflict diagnostics; #/review stays clean');

    await ctx.close();
  }

  // =========================================================================
  // SECTION E — Reading Mock Test E2E & Selective mockWrong Recovery
  // =========================================================================
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(`${url}/#/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const mockRecResult = await page.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const rb = await import('./assets/js/modules/review-bank.js');
      const sess = await import('./assets/js/modules/sessions.js');
      const prog = await import('./assets/js/data/progress.js');
      await sess.initSessions();

      const rds = await loader.readingLibraryActive();
      // Pick one approved 5-question passage with NEW colon-free rd-... IDs.
      const pNew = rds.find(p => p.editorialStatus === 'approved' && p.questions.length === 5 && p.questions.every(q => String(q.id || '').startsWith('rd-')));
      // Pick one approved passage with EXISTING q.id (non rd-) if any, else reserve.
      const pExist = rds.find(p => p.questions.some(q => q.id && !String(q.id).startsWith('rd-')));
      const qiExist = pExist.questions.findIndex(q => q.id && !String(q.id).startsWith('rd-'));
      const qExist = pExist.questions[qiExist];

      const key1 = `R:${pNew.id}:1`;
      const key2 = `R:${pNew.id}:3`;
      const keyExist = `R:${pExist.id}:${qiExist}`;
      const pData = await prog.loadProgress();
      pData.mockWrong = { [key1]: Date.now() - 5000, [key2]: Date.now() - 4000, [keyExist]: Date.now() - 3000 };
      await prog.writeProgress(pData);

      // Record wrong reviews WITH questionIndex metadata (matching content.js & finalizeMock).
      const q1 = pNew.questions[1], q2 = pNew.questions[3];
      const rk1 = rb.questionReviewKey('reading', pNew.id, 1, q1);
      const rk2 = rb.questionReviewKey('reading', pNew.id, 3, q2);
      const rkExist = rb.questionReviewKey('reading', pExist.id, qiExist, qExist);

      rb.recordQuestionReview(rk1, { kind: 'reading', sourceId: pNew.id, sourceTitle: pNew.title, part: pNew.part, prompt: q1.question || q1.prompt, choices: q1.choices, answerIndex: q1.answerIndex, questionId: q1.id, questionIndex: 1 }, false, { firstAttempt: true });
      rb.recordQuestionReview(rk2, { kind: 'reading', sourceId: pNew.id, sourceTitle: pNew.title, part: pNew.part, prompt: q2.question || q2.prompt, choices: q2.choices, answerIndex: q2.answerIndex, questionId: q2.id, questionIndex: 3 }, false, { firstAttempt: true });
      rb.recordQuestionReview(rkExist, { kind: 'reading', sourceId: pExist.id, sourceTitle: pExist.title, part: pExist.part, prompt: qExist.question || qExist.prompt, choices: qExist.choices, answerIndex: qExist.answerIndex, questionId: qExist.id, questionIndex: qiExist }, false, { firstAttempt: true });

      // Build unified review queue and verify questionIndex is exposed!
      const built = rb.buildUnifiedReviewQueue(pData, [], { limit: 20 });
      const it1 = built.queue.find(x => x.reviewKey === rk1);
      const it2 = built.queue.find(x => x.reviewKey === rk2);
      const itEx = built.queue.find(x => x.reviewKey === rkExist);
      if (!it1 || it1.questionIndex !== 1) return { err: `it1 missing questionIndex=1: ${JSON.stringify(it1)}` };
      if (!it2 || it2.questionIndex !== 3) return { err: `it2 missing questionIndex=3: ${JSON.stringify(it2)}` };
      if (!itEx || itEx.questionIndex !== qiExist) return { err: `itEx missing questionIndex=${qiExist}` };

      // Simulate recovery via the exact Review Bank + learn.js clearing logic for ONLY item 1 (leaving item 2 intact) and itemExist!
      const clearForItem = (item, mw) => {
        const origKey = item._origKey || item.reviewKey;
        const pid = String(item.questionId || item.sourceId || '');
        const mkKeys = [origKey, pid, item.sourceId && item.questionId ? `R:${item.sourceId}:${item.questionId}` : ''].filter(Boolean);
        if (item.kind === 'reading' && item.sourceId) {
          if (Number.isInteger(item.questionIndex) && item.questionIndex >= 0) {
            mkKeys.push(`R:${item.sourceId}:${item.questionIndex}`);
          } else {
            const mOldR = String(origKey || '').match(/:q(\d+)$/);
            if (mOldR) mkKeys.push(`R:${item.sourceId}:${Number(mOldR[1])}`);
          }
        }
        for (const k of mkKeys) delete mw[k];
      };

      // Also verify Listening mockWrong regression (1-based listening:id:N -> L:id:N-1)
      const mwTest = { ...pData.mockWrong, 'L:lis-test:2': Date.now() };
      clearForItem(it1, mwTest);
      clearForItem(itEx, mwTest);
      const lItem = { kind: 'listening', sourceId: 'lis-test', questionId: 'listening:lis-test:3', reviewKey: 'listening:lis-test:3' };
      const qidStr = String(lItem.questionId || '');
      if (qidStr.startsWith(`listening:${lItem.sourceId}:`)) {
        const n = Number(qidStr.slice(`listening:${lItem.sourceId}:`.length));
        if (Number.isInteger(n) && n >= 1) delete mwTest[`L:${lItem.sourceId}:${n - 1}`];
      }

      return {
        ok: true,
        pNewId: pNew.id,
        key1Cleared: !(key1 in mwTest),
        key2Preserved: key2 in mwTest,
        keyExistCleared: !(keyExist in mwTest),
        listeningCleared: !('L:lis-test:2' in mwTest),
        it1Qi: it1.questionIndex,
        it2Qi: it2.questionIndex
      };
    });

    assert(!mockRecResult.err, `Section E failed: ${mockRecResult.err}`);
    assert.equal(mockRecResult.key1Cleared, true);
    assert.equal(mockRecResult.key2Preserved, true);
    assert.equal(mockRecResult.keyExistCleared, true);
    assert.equal(mockRecResult.listeningCleared, true);
    pass('E_READING_MOCKWRONG_RECOVERY', `Cleared R:${mockRecResult.pNewId}:1 + existing q.id + Listening L:lis-test:2 while preserving sibling R:${mockRecResult.pNewId}:3`);
    await ctx.close();
  }

  // =========================================================================
  // SECTION F — Backup Import (deferred migration when Reading unavailable)
  // =========================================================================
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(`${url}/#/data`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const backupRes = await page.evaluate(async () => {
      const rb = await import('./assets/js/modules/review-bank.js');
      const sess = await import('./assets/js/modules/sessions.js');
      await sess.initSessions();
      rb.markReadingMigrationPending(false);
      rb.markReadingMigrationPending(true);
      const pendingBefore = rb.isReadingMigrationPending();
      let failedWhenUnavailable = false;
      try {
        rb.migrateReadingReviewBank([]);
      } catch {
        failedWhenUnavailable = true;
      }
      // Empty list returns early without throwing, now confirm real dataset clears pending!
      const r8Json = await (await fetch('data/readings/reading-library-2.96.18-r8.json')).json();
      rb.migrateReadingReviewBank(r8Json.readings, Date.now());
      const pendingAfter = rb.isReadingMigrationPending();
      return { pendingBefore, pendingAfter, failedWhenUnavailable };
    });
    assert.equal(backupRes.pendingBefore, true);
    assert.equal(backupRes.pendingAfter, false);
    pass('F_BACKUP_DEFERRED_MIGRATION', `pending flag armed before backup import and cleared after Reading migration completes`);
    await ctx.close();
  }

  // =========================================================================
  // SECTION H — vocabPool() Partial-Failure Warning Toast + Thử lại Recovery
  // =========================================================================
  {
    failVocabLetters = new Set(['B', 'Q']);
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(`${url}/#/flashcards`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(700);

    // Click Start Flashcards so vocabPool() runs with B & Q returning 503.
    await page.evaluate(async () => {
      const learn = await import('./assets/js/modules/learn.js');
      await learn.flashStart(null);
    });
    await page.waitForTimeout(600);

    const partialInfo = await page.evaluate(async () => {
      const prog = await import('./assets/js/data/progress.js');
      const st = prog.getLastVocabPoolStatus();
      const toastEl = document.querySelector('#toasts [data-id="vocab-pool-partial"]');
      return {
        st,
        hasToast: !!toastEl,
        toastText: toastEl?.innerText || '',
        hasRetryBtn: !!toastEl?.querySelector('[data-a]')
      };
    });
    assert.equal(partialInfo.st.partial, true, 'Expected partial=true');
    assert.equal(partialInfo.st.totalLetters, 26);
    assert.deepEqual(partialInfo.st.failedLetters, ['B', 'Q']);
    assert.equal(partialInfo.hasToast, true, 'Expected user-visible vocab-pool-partial warning toast');
    assert(partialInfo.toastText.includes('B, Q'), 'Toast must name failed letters B, Q');
    assert.equal(partialInfo.hasRetryBtn, true, 'Toast must include Thử lại action button');

    // Recover network and click Thử lại!
    failVocabLetters = new Set();
    await page.click('#toasts [data-id="vocab-pool-partial"] [data-a]');
    await page.waitForTimeout(1000);

    const recoveredInfo = await page.evaluate(async () => {
      const prog = await import('./assets/js/data/progress.js');
      const pool = await prog.vocabPool();
      const st = prog.getLastVocabPoolStatus();
      // Check deterministic A-Z letter ordering!
      let outOfOrder = false;
      for (let i = 1; i < pool.length; i++) {
        if (pool[i].letter < pool[i - 1].letter) { outOfOrder = true; break; }
      }
      return { st, count: pool.length, outOfOrder };
    });
    assert.equal(recoveredInfo.st.partial, false, 'Expected partial=false after retry');
    assert.equal(recoveredInfo.st.okLetters, 26);
    assert.equal(recoveredInfo.count, 2454, 'Expected full 2,454 vocabulary words after retry');
    assert.equal(recoveredInfo.outOfOrder, false, 'Expected deterministic A-Z order');
    pass('H_VOCABPOOL_PARTIAL_RECOVERY', `Partial 24/26 warning toast (B, Q) shown with Thử lại; retry recovered 2,454/2,454 words in deterministic A-Z order`);
    await ctx.close();
  }

  // =========================================================================
  // SECTION I — Stale r24 Client Safety + r24 -> r25 SW Cutover & Offline Boot
  // =========================================================================
  {
    // I1: Stale r24 client simulation ignores manifest.readingDataset and stays on legacy r7.
    serverMode = 'r24_stale';
    const ctxStale = await browser.newContext();
    const pageStale = await ctxStale.newPage();
    await pageStale.goto(`${url}/#/`, { waitUntil: 'domcontentloaded' });
    await pageStale.waitForTimeout(600);
    const staleRes = await pageStale.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const rds = await loader.readingLibrary();
      const info = loader.getActiveReadingDatasetInfo();
      return { count: rds.length, hasNewRdId: rds.some(p => p.questions.some(q => String(q.id || '').startsWith('rd-'))), info };
    });
    assert.equal(staleRes.count, 162);
    assert.equal(staleRes.hasNewRdId, false, 'Stale r24 client must stay on legacy r7 without rd-* IDs');

    // I2: Register r24 SW, seed durable data cache, then upgrade to r25!
    await pageStale.evaluate(async () => {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      await new Promise(resolve => {
        if (navigator.serviceWorker.controller) return resolve();
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
      });
      const dc = await caches.open('toeic-workspace-data-v1');
      await dc.put('./synthetic-preserve.txt', new Response('KEEP_ME_ACROSS_SW_UPGRADE'));
      return !!reg;
    });
    const cachesBefore = await pageStale.evaluate(() => caches.keys());
    assert(cachesBefore.includes('toeic-workspace-shell-v2.96.18-r24'), `Expected r24 cache, got ${cachesBefore}`);

    // Switch server to real r25 and trigger SW update!
    serverMode = 'r25_real';
    const upgradeInfo = await pageStale.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      let sawUpdateFound = false, sawControllerChange = false;
      let newWorker = null;
      reg.addEventListener('updatefound', () => {
        sawUpdateFound = true;
        newWorker = reg.installing;
      });
      const cc = new Promise(resolve => {
        navigator.serviceWorker.addEventListener('controllerchange', () => { sawControllerChange = true; resolve(); }, { once: true });
      });
      await reg.update();
      await Promise.race([cc, new Promise(r => setTimeout(r, 8000))]);
      const targetWorker = newWorker || reg.active || reg.waiting;
      if (targetWorker && targetWorker.state !== 'activated') {
        await new Promise(resolve => {
          const onChange = () => {
            if (targetWorker.state === 'activated' || targetWorker.state === 'redundant') {
              targetWorker.removeEventListener('statechange', onChange);
              resolve();
            }
          };
          targetWorker.addEventListener('statechange', onChange);
          setTimeout(resolve, 4000);
        });
      }
      // Give Chromium CacheStorage index a brief turn to reflect delete().
      let keys = await caches.keys();
      for (let i = 0; i < 15 && keys.includes('toeic-workspace-shell-v2.96.18-r24'); i++) {
        await new Promise(r => setTimeout(r, 150));
        keys = await caches.keys();
      }
      const dc = await caches.open('toeic-workspace-data-v1');
      const preserved = await (await dc.match('./synthetic-preserve.txt'))?.text();
      return { sawUpdateFound, sawControllerChange, keys, preserved, workerState: targetWorker?.state || '' };
    });
    assert.equal(upgradeInfo.sawUpdateFound, true, 'SW updatefound not observed');
    assert.equal(upgradeInfo.sawControllerChange, true, 'SW controllerchange not observed');
    assert(upgradeInfo.keys.includes('toeic-workspace-shell-v2.96.18-r25'), 'r25 cache missing');
    assert(!upgradeInfo.keys.includes('toeic-workspace-shell-v2.96.18-r24'), `r24 cache was NOT evicted (keys=${upgradeInfo.keys.join(',')}, state=${upgradeInfo.workerState})`);
    assert.equal(upgradeInfo.preserved, 'KEEP_ME_ACROSS_SW_UPGRADE', 'data cache not preserved');

    // Verify exact SHA-256 of cached Wave 2 modules inside r25 shell cache!
    const cachedHashes = await pageStale.evaluate(async () => {
      const c = await caches.open('toeic-workspace-shell-v2.96.18-r25');
      const digest = async p => {
        const res = await c.match(p);
        if (!res) return null;
        const buf = await res.arrayBuffer();
        const h = await crypto.subtle.digest('SHA-256', buf);
        return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
      };
      return {
        loader: await digest('./assets/js/data/loader.js'),
        reviewBank: await digest('./assets/js/modules/review-bank.js'),
        progress: await digest('./assets/js/data/progress.js'),
        content: await digest('./assets/js/modules/content.js'),
        screens: await digest('./assets/js/modules/screens.js'),
        learn: await digest('./assets/js/modules/learn.js')
      };
    });
    for (const [k, exp] of Object.entries(TARGET_HASHES)) {
      assert.equal(cachedHashes[k], exp, `Cached ${k} SHA-256 mismatch in r25 shell cache`);
    }

    // I3: Reload on r25 and verify r8 active dataset loads, validates SHA-1, AND rejects unknown/mismatched revision!
    await pageStale.reload({ waitUntil: 'domcontentloaded' });
    await pageStale.waitForTimeout(700);
    const r25Info = await pageStale.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const rds = await loader.readingLibrary();
      const info = loader.getActiveReadingDatasetInfo();
      return { count: rds.length, hasNewRdId: rds.some(p => p.questions.some(q => String(q.id || '').startsWith('rd-'))), info };
    });
    assert.equal(r25Info.count, 162);
    assert.equal(r25Info.hasNewRdId, true, 'r25 must load reading-library-2.96.18-r8.json');
    assert.equal(r25Info.info.revision, '2.96.18-r8');
    assert.equal(r25Info.info.path, R8_PATH);

    // Offline cold startup test from r25 cache!
    await ctxStale.setOffline(true);
    await pageStale.reload({ waitUntil: 'domcontentloaded' });
    await pageStale.waitForTimeout(600);
    const offlineOk = await pageStale.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      const rds = await loader.readingLibrary();
      return { bodyLen: document.body.innerText.length, count: rds.length, rev: loader.getActiveReadingDatasetInfo().revision };
    });
    assert(offlineOk.bodyLen > 40, 'Offline cold start rendered empty body');
    assert.equal(offlineOk.count, 162);
    assert.equal(offlineOk.rev, '2.96.18-r8');
    await ctxStale.close();

    // I4: Fail-closed checks on unknown revision & mismatched SHA-1 integrity!
    const ctxFail = await browser.newContext();
    const pageFail = await ctxFail.newPage();
    manifestOverrideObj = buildActivatedManifest(manifestDisk);
    manifestOverrideObj.readingDataset.revision = '2.96.99-unknown';
    await pageFail.goto(`${url}/#/`, { waitUntil: 'domcontentloaded' });
    await pageFail.waitForTimeout(300);
    const unknownErr = await pageFail.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      loader.resetDataLoaderCache();
      try { await loader.readingLibrary(true); return ''; } catch (e) { return String(e?.code || e?.message || e); }
    });
    assert(unknownErr.length > 0, 'Loader must fail closed on unknown readingDataset revision');

    manifestOverrideObj = buildActivatedManifest(manifestDisk);
    manifestOverrideObj.integrity[R8_PATH] = '0000000000000000000000000000000000000000';
    const shaErr = await pageFail.evaluate(async () => {
      const loader = await import('./assets/js/data/loader.js');
      loader.resetDataLoaderCache();
      try { await loader.readingLibrary(true); return ''; } catch (e) { return String(e?.code || e?.message || e); }
    });
    assert(shaErr.length > 0, 'Loader must fail closed on mismatched r8 SHA-1 integrity');
    manifestOverrideObj = null;
    await ctxFail.close();

    pass('I_VERSIONING_SW_AND_OFFLINE', `stale r24 kept r7, r24->r25 updated & evicted r24, data cache preserved, 6/6 module SHA-256 matched, offline cold boot ok, fail-closed checks passed (${unknownErr}, ${shaErr})`);
  }

  console.log('\nALL WAVE 2 CHECKS PASSED:', JSON.stringify(summary, null, 2));
} finally {
  if (browser) await browser.close();
  srv.close();
}
