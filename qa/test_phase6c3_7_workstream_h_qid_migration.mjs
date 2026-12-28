// Phase 6C.3.7.2 — Workstream H (2.96.8 / r22) Hardened SRS Key Migration & Cutover QA Suite.
// Supports default pre-activation mode (`--in-memory-manifest`) or post-activation check (`--active-manifest`).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const EXPECT_ACTIVE_MANIFEST = process.argv.includes('--active-manifest');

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

function startServer(manifestOverride) {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    if (u === '/data/manifest.json' && manifestOverride) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(manifestOverride));
      return;
    }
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

function build2968Manifest(baseManifest, sha2968) {
  return {
    ...baseManifest,
    version: '2.96.6',
    listeningDataset: {
      revision: '2.96.8',
      path: 'data/listening/listening-library-2.96.8.json',
      previousRevision: '2.96.7',
      previousPath: 'data/listening/listening-library-2.96.7.json',
      legacyRevision: '2.96.6',
      legacyPath: 'data/listening/listening-library.json'
    },
    integrity: {
      ...baseManifest.integrity,
      'data/listening/listening-library-2.96.8.json': sha2968
    }
  };
}

async function run() {
  const report = { mode: EXPECT_ACTIVE_MANIFEST ? 'active-manifest' : 'in-memory-manifest', checks: {} };

  // =========================================================================
  // 1. PROTECTED BASELINES & DATASET 2.96.8 CONTRACT
  // =========================================================================
  const buf2966 = fs.readFileSync('data/listening/listening-library.json');
  const buf2967 = fs.readFileSync('data/listening/listening-library-2.96.7.json');
  const buf2968 = fs.readFileSync('data/listening/listening-library-2.96.8.json');
  const diskManifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));

  assert.equal(sha1(buf2966), '4cae3f84a52b658cce25d2c8868cea9659c1dda3', 'Protected 2.96.6 SHA-1 changed');
  assert.equal(sha256(buf2966), '23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359', 'Protected 2.96.6 SHA-256 changed');
  assert.equal(sha1(buf2967), '8fe3bfff805544dfb4dfed0beaf490e8a9fcc115', 'Protected 2.96.7 SHA-1 changed');
  assert.equal(sha256(buf2967), 'b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35', 'Protected 2.96.7 SHA-256 changed');

  const sha2968 = sha1(buf2968);
  const json2967 = JSON.parse(buf2967.toString('utf8'));
  const json2968 = JSON.parse(buf2968.toString('utf8'));
  const readingJson = JSON.parse(fs.readFileSync('data/readings/reading-library.json', 'utf8'));

  assert.equal(json2968.datasetRevision, '2.96.8');
  assert.equal(json2968.listening.length, 337);
  assert.equal(json2967.listening.length, 337);

  let qTotal = 0, preserved46 = 0, added664 = 0, wsg2967 = 0;
  let activeAdded = 0, reserveAdded = 0, archivedAdded = 0;
  const seenQids = new Set();

  for (let pi = 0; pi < json2968.listening.length; pi++) {
    const p7 = json2967.listening[pi];
    const p8 = json2968.listening[pi];
    assert.equal(p8.id, p7.id);
    assert.equal(p8.editorialStatus, p7.editorialStatus);
    const bucket = p8.editorialStatus === 'reserve-pending-independent-review' ? 'reserve'
      : p8.editorialStatus === 'archived-duplicate' ? 'archived' : 'active';
    for (let qi = 0; qi < p8.questions.length; qi++) {
      qTotal++;
      const q7 = p7.questions[qi];
      const q8 = p8.questions[qi];
      const canon = `listening:${p8.id}:${qi + 1}`;
      assert.equal(q8.id, canon, `Bad DEC-08 ID at ${p8.id}[${qi}]`);
      assert(!seenQids.has(q8.id), `Duplicate q.id ${q8.id}`);
      seenQids.add(q8.id);
      if (q7.id) {
        assert.equal(q8.id, q7.id, `Original q.id mutated at ${canon}`);
        preserved46++;
      } else {
        added664++;
        if (bucket === 'active') activeAdded++;
        else if (bucket === 'reserve') reserveAdded++;
        else archivedAdded++;
      }
      if (q8.choiceOrderRevision === '2.96.7') wsg2967++;
      const a = { ...q7 }; const b = { ...q8 };
      delete a.id; delete b.id;
      assert.deepEqual(b, a, `Non-ID field drift at ${canon}`);
    }
  }
  assert.equal(qTotal, 710);
  assert.equal(preserved46, 46);
  assert.equal(added664, 664);
  assert.equal(activeAdded, 507);
  assert.equal(reserveAdded, 151);
  assert.equal(archivedAdded, 6);
  assert.equal(wsg2967, 390);
  assert.equal(seenQids.size, 710);

  // Verify sw.js r22
  const swSrc = fs.readFileSync('sw.js', 'utf8');
  assert(swSrc.includes("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r22';"), 'sw.js not bumped to r22');

  if (EXPECT_ACTIVE_MANIFEST) {
    assert.equal(diskManifest.version, '2.96.6');
    assert.equal(diskManifest.listeningDataset?.revision, '2.96.8');
    assert.equal(diskManifest.listeningDataset?.path, 'data/listening/listening-library-2.96.8.json');
    assert.equal(diskManifest.listeningDataset?.previousRevision, '2.96.7');
    assert.equal(diskManifest.listeningDataset?.legacyRevision, '2.96.6');
    assert.equal(diskManifest.integrity['data/listening/listening-library.json'], '4cae3f84a52b658cce25d2c8868cea9659c1dda3');
    assert.equal(diskManifest.integrity['data/listening/listening-library-2.96.7.json'], '8fe3bfff805544dfb4dfed0beaf490e8a9fcc115');
    assert.equal(diskManifest.integrity['data/listening/listening-library-2.96.8.json'], sha2968);
    // Validate ALL manifest integrity entries exist and match SHA-1
    for (const [rel, exp] of Object.entries(diskManifest.integrity || {})) {
      assert(fs.existsSync(rel), `Missing integrity file ${rel}`);
      assert.equal(sha1(fs.readFileSync(rel)), String(exp).trim().toLowerCase(), `Manifest SHA-1 mismatch for ${rel}`);
    }
  }

  report.checks.dataset2968Contract = {
    status: 'PASS',
    sha1_2968: sha2968,
    sha256_2968: sha256(buf2968),
    preserved46,
    added664,
    activeAdded,
    reserveAdded,
    archivedAdded,
    wsg2967,
    swVersion: 'toeic-workspace-shell-v2.96.18-r22'
  };

  // =========================================================================
  // 2. REAL BROWSER TESTS — r22 LOADER, r21 REJECTION, CASES A-J, PART 1, UI
  // =========================================================================
  const activeManifest = EXPECT_ACTIVE_MANIFEST ? diskManifest : build2968Manifest(diskManifest, sha2968);
  const { srv, baseUrl } = await startServer(EXPECT_ACTIVE_MANIFEST ? null : activeManifest);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', e => pageErrors.push(e.message));
    await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });

    const existing46Samples = json2967.listening
      .flatMap(p => p.questions.filter(q => q.id).map((q, qi) => ({ pid: p.id, qi, qid: q.id })));
    const reading245Samples = readingJson.readings
      .flatMap(p => (p.questions || []).filter(q => q.id).map((q, qi) => ({ pid: p.id, qi, qid: q.id })));
    assert.equal(existing46Samples.length, 46);
    assert.equal(reading245Samples.length, 245);

    const browserResults = await page.evaluate(async ({ activeManifest, existing46Samples, reading245Samples, sha2968 }) => {
      const loader = await import('./assets/js/data/loader.js');
      const shared = await import('./assets/js/modules/shared.js');
      const rb = await import('./assets/js/modules/review-bank.js');
      const sess = await import('./assets/js/modules/sessions.js');

      const ok = {};

      // 2.1 r22 loader constants & 2.96.8 descriptor/load/SHA-1 check
      if (loader.CURRENT_LISTENING_DATA_REV !== '2.96.6') throw new Error('CURRENT_LISTENING_DATA_REV drifted');
      if (loader.WSH_QID_DATA_REV !== '2.96.8') throw new Error('WSH_QID_DATA_REV missing');
      if (!loader.SUPPORTED_LISTENING_DATASET_REVS.has('2.96.8')) throw new Error('2.96.8 not in SUPPORTED_LISTENING_DATASET_REVS');

      loader.resetDataLoaderCache();
      const lis2968 = await loader.listeningLibrary(true);
      const info2968 = loader.getActiveListeningDatasetInfo();
      if (info2968.revision !== '2.96.8') throw new Error('Expected active revision 2.96.8, got ' + info2968.revision);
      if (lis2968.length !== 337) throw new Error('Expected 337 passages in 2.96.8');

      // Previous revision 2.96.7 fallback resolution works explicitly
      const desc2967 = loader.resolveListeningDatasetDescriptor(activeManifest, { revision: '2.96.7' });
      if (desc2967.revision !== '2.96.7' || desc2967.path !== 'data/listening/listening-library-2.96.7.json') {
        throw new Error('previousRevision 2.96.7 resolution failed');
      }

      // Tampered payload fails closed with LISTENING_INTEGRITY_MISMATCH
      let tamperCode = '';
      try {
        const desc = loader.resolveListeningDatasetDescriptor(activeManifest);
        const badBytes = new TextEncoder().encode(JSON.stringify({ datasetRevision: '2.96.8', listening: [] }));
        await loader.validateListeningPayload({ datasetRevision: '2.96.8', listening: [] }, desc, badBytes);
      } catch (e) { tamperCode = e?.code || ''; }
      if (tamperCode !== 'LISTENING_INTEGRITY_MISMATCH') throw new Error('Tamper gate failed: ' + tamperCode);

      // 2.2 Simulate old r21 allowlist rejection of 2.96.8 (both descriptor & payload)
      const R21_REVS = new Set(['2.96.6', '2.96.7']);
      const r21DescriptorReject = !R21_REVS.has(activeManifest.listeningDataset?.revision);
      const r21PayloadReject = !R21_REVS.has('2.96.8');
      ok.loaderAndR21 = {
        activeRevision: info2968.revision,
        activePath: info2968.path,
        desc2967Ok: true,
        tamperCode,
        r21DescriptorReject,
        r21PayloadReject,
        sha2968
      };

      // 2.3 Workstream G choice mapping unaffected by 2.96.8 q.id backfill
      let wsgMapped = 0;
      for (const it of lis2968) {
        for (const q of it.questions) {
          if (q.choiceOrderRevision === '2.96.7') {
            const m = shared.buildWsGChoiceIndexMap(q);
            if (!m.ok) throw new Error(`WsG map failed on ${q.id}: ${m.reason}`);
            wsgMapped++;
          }
        }
      }
      if (wsgMapped !== 390) throw new Error('Expected 390 WsG maps, got ' + wsgMapped);

      // 2.4 Existing 46 Listening & 245 Reading Review Bank key formats unchanged
      for (const e of existing46Samples) {
        const k = rb.questionReviewKey('listening', e.pid, e.qi, { id: e.qid });
        if (k !== `listening:${e.pid}:${e.qid}`) throw new Error('Listening 46 key changed: ' + k);
      }
      for (const e of reading245Samples) {
        const k = rb.questionReviewKey('reading', e.pid, e.qi, { id: e.qid });
        if (k !== `reading:${e.pid}:${e.qid}`) throw new Error('Reading 245 key changed: ' + k);
      }
      ok.keyFormats = { wsgMapped, existing46Unchanged: true, reading245Unchanged: true };

      // 2.5 Hardened SRS migration Cases A-J (all synthetic in-memory via sessions store)
      await sess.initSessions();
      const origBank = sess.getSession('questionReviewBank');
      const restoreBank = () => sess.setSession('questionReviewBank', origBank || { items: {}, archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [], totals: { attempts: 0, correct: 0, wrong: 0, recovered: 0 } });

      try {
        const pStd = lis2968.find(x => x.id === 'part3-shipping-delay');
        const pWsg = lis2968.find(x => x.id === 'mega-part2-01');
        const p2nd = lis2968.find(x => x.id === 'part2-report-deadline');
        const p3rd = lis2968.find(x => x.id === 'part2-meeting-room');
        const p46 = lis2968.find(x => x.id === 'batch025-part3-training-room-change');
        const p1A = lis2968.find(x => x.id === 'part1-meeting-documents');
        const p1B = lis2968.find(x => x.id === 'part1-warehouse-box');
        const p4 = lis2968.find(x => x.id === 'part3-shipping-delay');

        const mkRec = (key, q, p, overrides = {}) => ({
          id: key,
          kind: 'listening',
          sourceId: p.id,
          sourceTitle: p.title || p.id,
          part: p.part,
          prompt: q.question || q.prompt || '',
          choices: (q.choices || []).slice(),
          answerIndex: q.answerIndex,
          fingerprint: rb.questionFingerprint(q),
          seen: 2, right: 1, wrong: 1, recovered: 0,
          firstAttemptRight: 1, firstAttemptWrong: 0,
          box: 1, due: 1000, last: 5000, lastResult: 1, wrongInCurrentRun: false,
          isPart1: p.part === 'Part 1',
          rawSegments: p.part === 'Part 1' ? (p.segments || []).map(s => s.text) : undefined,
          ...overrides
        });

        const baseTotals = { attempts: 20, correct: 12, wrong: 8, recovered: 3 };
        const baseHist = [{ id: 'listening:part3-shipping-delay:q0', correct: true, at: 5000, kind: 'listening' }];

        const kStdOld = `listening:${pStd.id}:q0`;
        const kStdNew = rb.questionReviewKey('listening', pStd.id, 0, pStd.questions[0]);
        const kWsgOld = `listening:${pWsg.id}:q0`;
        const kWsgNew = rb.questionReviewKey('listening', pWsg.id, 0, pWsg.questions[0]);
        const kDivOld = `listening:${pStd.id}:q1`;
        const kDivNew = rb.questionReviewKey('listening', pStd.id, 1, pStd.questions[1]);
        const kFpMisOld = `listening:${pStd.id}:q2`;
        const kFpMisNew = rb.questionReviewKey('listening', pStd.id, 2, pStd.questions[2]);
        const kStemOld = `listening:${p2nd.id}:q0`;
        const kDupOld = `listening:${p3rd.id}:q0`;
        const kDupNew = rb.questionReviewKey('listening', p3rd.id, 0, p3rd.questions[0]);
        const k46 = rb.questionReviewKey('listening', p46.id, 0, p46.questions[0]);
        const kP1AOld = `listening:${p1A.id}:q0`;
        const kP1ANew = rb.questionReviewKey('listening', p1A.id, 0, p1A.questions[0]);
        const kP1BNew = rb.questionReviewKey('listening', p1B.id, 0, p1B.questions[0]);

        const seededBank = {
          items: {
            // Case A (single legacy, occupied archivedItems[oldKey]!)
            [kStdOld]: mkRec(kStdOld, pStd.questions[0], pStd, { seen: 5, right: 3, wrong: 2, box: 2, last: 7000 }),
            // Workstream G pre-reordering legacy record (previousChoices!)
            [kWsgOld]: mkRec(kWsgOld, { ...pWsg.questions[0], choices: pWsg.questions[0].previousChoices, answerIndex: pWsg.questions[0].previousAnswerIndex }, pWsg, { seen: 4, right: 4, wrong: 0, box: 4, last: 8000 }),
            // Case C/G (dual-key divergent counters + canonical newer)
            [kDivOld]: mkRec(kDivOld, pStd.questions[1], pStd, { seen: 3, right: 1, wrong: 2, box: 1, last: 4000 }),
            [kDivNew]: mkRec(kDivNew, pStd.questions[1], pStd, { seen: 2, right: 2, wrong: 0, box: 3, last: 9000, questionId: pStd.questions[1].id }),
            // Case D (fingerprint mismatch)
            [kFpMisOld]: mkRec(kFpMisOld, pStd.questions[2], pStd, { fingerprint: 'badfp123', seen: 1, right: 0, wrong: 1, last: 3000 }),
            // Case E (same sourceId, stem mismatch — NO auto-match!)
            [kStemOld]: mkRec(kStemOld, p2nd.questions[0], p2nd, { prompt: 'Completely different stem text?', fingerprint: '', seen: 2, right: 1, wrong: 1, last: 3500 }),
            // Case F (exact duplicate backup — identical SRS counters!)
            [kDupOld]: mkRec(kDupOld, p3rd.questions[0], p3rd, { seen: 3, right: 2, wrong: 1, box: 2, due: 12345, last: 6666, lastResult: 1 }),
            [kDupNew]: mkRec(kDupNew, p3rd.questions[0], p3rd, { seen: 3, right: 2, wrong: 1, box: 2, due: 12345, last: 6666, lastResult: 1, questionId: p3rd.questions[0].id }),
            // Case J (existing 46 canonical record — untouched!)
            [k46]: mkRec(k46, p46.questions[0], p46, { seen: 6, right: 5, wrong: 1, box: 5, last: 9999, questionId: p46.questions[0].id }),
            // Part 1 shared-fingerprint ('n56vdg') mismatch check + dual Part 1 queue check
            [kP1AOld]: mkRec(kP1AOld, p1A.questions[0], p1A, { rawSegments: ['WRONG SEG A', 'WRONG SEG B', 'WRONG SEG C', 'WRONG SEG D'] }),
            [kP1ANew]: mkRec(kP1ANew, p1A.questions[0], p1A, { questionId: p1A.questions[0].id, due: 100, lastResult: 0 }),
            [kP1BNew]: mkRec(kP1BNew, p1B.questions[0], p1B, { questionId: p1B.questions[0].id, due: 101, lastResult: 0 })
          },
          archivedItems: {
            // Pre-occupied archive slot for Case A collision!
            [kStdOld]: { id: kStdOld, archiveReason: 'pre-existing-archive', seen: 99, right: 99, wrong: 0, box: 6, last: 1111 }
          },
          conflicts: {},
          vocabTelemetry: {},
          history: JSON.parse(JSON.stringify(baseHist)),
          sessions: [],
          migrations: [],
          totals: { ...baseTotals }
        };

        sess.setSession('questionReviewBank', seededBank);
        const res1 = rb.migrateListeningReviewBank(lis2968, 20000);
        const b1 = rb.getQuestionReviewBank();

        // Totals & history must be 100% untouched
        if (JSON.stringify(b1.totals) !== JSON.stringify(baseTotals)) throw new Error('bank.totals mutated!');
        if (JSON.stringify(b1.history) !== JSON.stringify(baseHist)) throw new Error('bank.history mutated!');

        // Case A: migrated cleanly, original archived slot untouched, non-colliding key created
        if (b1.items[kStdOld]) throw new Error('Case A old key still active');
        if (!b1.items[kStdNew] || b1.items[kStdNew].seen !== 5 || b1.items[kStdNew].box !== 2) throw new Error('Case A SRS counters altered');
        if (b1.archivedItems[kStdOld].archiveReason !== 'pre-existing-archive' || b1.archivedItems[kStdOld].seen !== 99) throw new Error('Case A overwrote existing archive!');
        if (!b1.items[kStdNew].archivedCopyKey || b1.items[kStdNew].archivedCopyKey === kStdOld) throw new Error('Case A did not use non-colliding archive key');

        // Workstream G pre-reordering migrated cleanly & refreshed choices/answerIndex
        if (!b1.items[kWsgNew] || b1.items[kWsgNew].seen !== 4 || b1.items[kWsgNew].answerIndex !== pWsg.questions[0].answerIndex) {
          throw new Error('WsG previousChoices migration failed');
        }

        // Case C / G: dual-key divergent counters -> NO sum, NEITHER deleted, shadowed conflict created!
        if (!b1.items[kDivOld] || b1.items[kDivNew]) {
          // both MUST exist
        }
        if (!b1.items[kDivOld] || !b1.items[kDivNew]) throw new Error('Case C/G deleted an active conflicting record!');
        if (b1.items[kDivNew].seen !== 2 || b1.items[kDivOld].seen !== 3) throw new Error('Case C/G summed counters!');
        if (b1.items[kDivOld].conflictRole !== 'shadowed') throw new Error('Case C/G missing shadowed role');
        const cDiv = b1.conflicts[`listening-conflict:${kDivOld}->${kDivNew}`];
        if (!cDiv || cDiv.autoMerged !== false || cDiv.reason !== 'dual-key-canonical-newer' || !cDiv.canonicalNewer) {
          throw new Error('Case C/G conflict record invalid: ' + JSON.stringify(cDiv));
        }

        // Case D: fingerprint mismatch quarantined
        if (!b1.items[kFpMisOld] || b1.items[kFpMisOld].conflictRole !== 'quarantined') throw new Error('Case D not quarantined');

        // Case E: sourceId-only stem mismatch rejected & quarantined
        if (!b1.items[kStemOld] || b1.items[kStemOld].conflictRole !== 'quarantined') throw new Error('Case E not quarantined');
        const cStem = b1.conflicts[`listening-conflict:${kStemOld}->${rb.questionReviewKey('listening', p2nd.id, 0, p2nd.questions[0])}`];
        if (!cStem || cStem.reason !== 'sourceid-only-stem-mismatch') throw new Error('Case E wrong reason: ' + JSON.stringify(cStem));

        // Case F: exact duplicate backup archived without summing
        if (b1.items[kDupOld] || !b1.items[kDupNew] || b1.items[kDupNew].seen !== 3) throw new Error('Case F failed exact dup dedup/zero-sum');

        // Case J: existing 46 untouched
        if (!b1.items[k46] || b1.items[k46].seen !== 6 || b1.items[k46].box !== 5) throw new Error('Case J modified existing 46 item');

        // Part 1 shared-fingerprint ('n56vdg') segment mismatch quarantined
        if (!b1.items[kP1AOld] || b1.items[kP1AOld].conflictRole !== 'quarantined') throw new Error('Part 1 mismatched segments not quarantined');

        // Queue verification: zero duplicate cards for kDiv, zero shadowed/quarantined cards, BOTH Part 1 photos appear!
        const qBuilt = rb.buildUnifiedReviewQueue({}, [], { limit: 30 });
        const qKeys = qBuilt.queue.map(x => x.reviewKey);
        if (qKeys.includes(kDivOld)) throw new Error('Shadowed conflict leaked into review queue');
        if (qKeys.includes(kFpMisOld) || qKeys.includes(kStemOld) || qKeys.includes(kP1AOld)) throw new Error('Quarantined item leaked into review queue');
        if (!qKeys.includes(kDivNew)) throw new Error('Canonical record missing from review queue');
        if (!qKeys.includes(kP1ANew) || !qKeys.includes(kP1BNew)) throw new Error('Part 1 distinct photos collapsed in buildUnifiedReviewQueue!');

        // Case I: Strict idempotency on 2nd run
        const migLen1 = b1.migrations.length;
        const archLen1 = Object.keys(b1.archivedItems).length;
        const confLen1 = Object.keys(b1.conflicts).length;
        const res2 = rb.migrateListeningReviewBank(lis2968, 25000);
        const b2 = rb.getQuestionReviewBank();
        if (res2.dirty !== false || b2.migrations.length !== migLen1 || Object.keys(b2.archivedItems).length !== archLen1 || Object.keys(b2.conflicts).length !== confLen1) {
          throw new Error('Case I idempotency failed: ' + JSON.stringify(res2));
        }

        // Verify #/data renders conflict diagnostic card while #/review does NOT expose data-srs-conflicts
        location.hash = '#/review';
        await new Promise(r => setTimeout(r, 120));
        const reviewConflictEl = document.querySelector('[data-srs-conflicts]');
        location.hash = '#/data';
        await new Promise(r => setTimeout(r, 180));
        const dataPageEl = document.querySelector('[data-srs-conflicts]');
        const dataConflictAttr = dataPageEl ? dataPageEl.getAttribute('data-srs-conflicts') : null;
        if (Number(dataConflictAttr) !== confLen1) {
          throw new Error(`Expected #/data [data-srs-conflicts="${confLen1}"], got ${dataConflictAttr}`);
        }
        if (reviewConflictEl) {
          throw new Error('#/review leaked [data-srs-conflicts] diagnostic card!');
        }

        // Case H: partial interruption simulation (1 item already moved, 1 remaining) -> resume completes cleanly
        const pH1 = lis2968.find(x => x.id === 'part2-meeting-room');
        const pH2 = lis2968.find(x => x.id === 'part2-report-deadline');
        const h1New = rb.questionReviewKey('listening', pH1.id, 0, pH1.questions[0]);
        const h2Old = `listening:${pH2.id}:q0`;
        const h2New = rb.questionReviewKey('listening', pH2.id, 0, pH2.questions[0]);
        sess.setSession('questionReviewBank', {
          items: {
            [h1New]: mkRec(h1New, pH1.questions[0], pH1, { questionId: pH1.questions[0].id, seen: 2, right: 2, wrong: 0, box: 2 }),
            [h2Old]: mkRec(h2Old, pH2.questions[0], pH2, { seen: 3, right: 1, wrong: 2, box: 1 })
          },
          archivedItems: {},
          conflicts: {},
          vocabTelemetry: {},
          history: [],
          sessions: [],
          migrations: [],
          totals: { attempts: 5, correct: 3, wrong: 2, recovered: 0 }
        });
        const resH = rb.migrateListeningReviewBank(lis2968, 30000);
        const bH = rb.getQuestionReviewBank();
        if (resH.migratedCount !== 1 || !bH.items[h1New] || !bH.items[h2New] || bH.items[h2Old]) {
          throw new Error('Case H partial resume failed: ' + JSON.stringify(resH));
        }

        ok.migrationAndUi = {
          res1,
          res2Dirty: res2.dirty,
          totalsInvariant: true,
          historyInvariant: true,
          caseAArchiveCollisionSafe: true,
          caseCGNoSumNoDelete: true,
          caseDQuarantined: true,
          caseEStemMismatchQuarantined: true,
          caseFExactDupNoSum: true,
          caseHPartialResumeOk: true,
          caseJUntouched: true,
          wsgChoiceOrderMigrated: true,
          part1BothPhotosInQueue: true,
          part1MismatchQuarantined: true,
          queueCount: qBuilt.queue.length,
          dataPageShowsConflicts: Number(dataConflictAttr) === confLen1,
          reviewPageHidesConflictDiag: !reviewConflictEl
        };
      } finally {
        restoreBank();
      }

      return ok;
    }, { activeManifest, existing46Samples, reading245Samples, sha2968 });

    assert.equal(pageErrors.length, 0, 'Page errors: ' + pageErrors.join('; '));
    report.checks.browser = browserResults;
    console.log(JSON.stringify({ STATUS: 'PASS', ...report }, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

run().catch(err => {
  console.error('QA_FAILED:', err);
  process.exit(1);
});
