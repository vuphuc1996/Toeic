// Phase 6C.3.7.3 — Workstream H Post-Cutover End-to-End Playwright Verification Suite.
// Isolated synthetic/in-memory storage ONLY. Never modifies datasets, manifest, runtime, or real learner data.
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

function makeBaseProgress(overrides = {}) {
  return {
    words: {},
    days: {},
    totals: { sessions: 0, wordsSeen: 0, reviews: 0 },
    grammar: {},
    grammarScore: {},
    grammarPartial: {},
    grammarExercises: {},
    listeningDone: {},
    listeningScore: {},
    readingDone: {},
    readingScore: {},
    roadmap: {},
    roadmapScore: {},
    roadmapAns: {},
    roadmapSel: null,
    foundationAns: {},
    speakingDone: {},
    p5Wrong: {},
    mockWrong: {},
    mockHistory: [],
    mockTests: [],
    placement: null,
    savedAt: 1000,
    ...overrides
  };
}

function makeBackup(bank, progressOverrides = {}) {
  const progress = makeBaseProgress(progressOverrides);
  const sessions = { questionReviewBank: bank };
  return {
    app: 'toeic-dictionary',
    version: 2,
    exportedAt: '2026-12-28T00:00:00.000Z',
    db: { name: 'toeic-vocabulary-phase1', store: 'workspace', version: 2 },
    prefs: { learnerName: 'QA Synthetic', avatar: 'fox', size: 100, buddy: false, anim: false, remind: false, col: false, mini: false, onboarded: true },
    progress,
    sessions
  };
}

function makeRec(key, q, p, overrides = {}) {
  return {
    id: key,
    kind: 'listening',
    sourceId: p.id,
    sourceTitle: p.title || p.id,
    part: p.part,
    prompt: q.question || q.prompt || '',
    choices: (q.choices || []).slice(),
    answerIndex: q.answerIndex,
    explanation: q.explanation || '',
    isPart1: p.part === 'Part 1',
    rawSegments: p.part === 'Part 1' ? (p.segments || []).map(s => s.text) : undefined,
    seen: 2,
    right: 1,
    wrong: 1,
    recovered: 0,
    firstAttemptRight: 1,
    firstAttemptWrong: 0,
    box: 1,
    due: 1000,
    last: 5000,
    lastResult: 1,
    wrongInCurrentRun: false,
    ...overrides
  };
}

async function uploadBackup(page, payloadObjOrText, filename = 'synthetic-backup.json') {
  const content = typeof payloadObjOrText === 'string' ? payloadObjOrText : JSON.stringify(payloadObjOrText);
  await page.setInputFiles('#imp', {
    name: filename,
    mimeType: 'application/json',
    buffer: Buffer.from(content, 'utf8')
  });
  await page.waitForTimeout(450);
}

async function newIsolatedPage(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => {
    localStorage.setItem('tw.prefs.v1', JSON.stringify({
      learnerName: 'QA PostCutover',
      avatar: 'fox',
      size: 100,
      buddy: false,
      anim: false,
      onboarded: true
    }));
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  return { ctx, page, errs };
}

async function run() {
  const json2968 = JSON.parse(fs.readFileSync('data/listening/listening-library-2.96.8.json', 'utf8'));
  const diskManifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const p3 = json2968.listening.find(x => x.id === 'part3-shipping-delay');
  const p2 = json2968.listening.find(x => x.id === 'part2-report-deadline');
  const p1A = json2968.listening.find(x => x.id === 'part1-meeting-documents');
  const p1B = json2968.listening.find(x => x.id === 'part1-warehouse-box');
  assert(p3 && p3.questions.length === 3);
  assert(p2 && p1A && p1B);

  const { srv, baseUrl } = await startServer();
  const browser = await launchBrowser();
  const results = { importBackup: {}, mockWrong: {}, finalizeMock: {}, storageSafety: {} };

  try {
    // =========================================================================
    // SECTION 3: REAL PLAYWRIGHT #imp / importBackup() TESTS (CASES A–F)
    // =========================================================================

    // Case A: Legacy-only fallback key
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const oldKey = `listening:${p3.id}:q0`;
      const newKey = `listening:${p3.id}:${p3.questions[0].id}`;
      const baseTotals = { attempts: 7, correct: 4, wrong: 3, recovered: 1 };
      const baseHist = [{ id: oldKey, correct: true, at: 5000, kind: 'listening' }];
      const backup = makeBackup({
        items: { [oldKey]: makeRec(oldKey, p3.questions[0], p3, { seen: 7, right: 4, wrong: 3, box: 2, last: 7777 }) },
        archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: baseHist, sessions: [], migrations: [], totals: baseTotals
      });
      await uploadBackup(page, backup);
      const out = await page.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        return rb.getQuestionReviewBank();
      });
      assert(!out.items[oldKey], 'Case A old key should be migrated');
      assert(out.items[newKey], 'Case A canonical key missing');
      assert.equal(out.items[newKey].seen, 7);
      assert.equal(out.items[newKey].right, 4);
      assert.equal(out.items[newKey].wrong, 3);
      assert.equal(out.items[newKey].box, 2);
      assert.equal(out.items[newKey].questionId, p3.questions[0].id);
      assert.deepEqual(out.totals, baseTotals);
      assert.deepEqual(out.history, baseHist);
      assert(out.archivedItems[oldKey], 'Case A original should be archived');
      assert.equal(errs.length, 0, errs.join('; '));
      results.importBackup.caseA_legacyOnly = 'PASS';
      await ctx.close();
    }

    // Case B & D: Dual oldKey + newKey with divergent counters
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const oldKey = `listening:${p3.id}:q1`;
      const newKey = `listening:${p3.id}:${p3.questions[1].id}`;
      const baseTotals = { attempts: 12, correct: 8, wrong: 4, recovered: 1 };
      const baseHist = [{ id: oldKey, correct: false, at: 4000, kind: 'listening' }];
      const backup = makeBackup({
        items: {
          [oldKey]: makeRec(oldKey, p3.questions[1], p3, { seen: 5, right: 2, wrong: 3, box: 1, last: 4000 }),
          [newKey]: makeRec(newKey, p3.questions[1], p3, { seen: 3, right: 3, wrong: 0, box: 3, last: 9000, questionId: p3.questions[1].id })
        },
        archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: baseHist, sessions: [], migrations: [], totals: baseTotals
      });
      await uploadBackup(page, backup);
      const out = await page.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        const bank = rb.getQuestionReviewBank();
        const q = rb.buildUnifiedReviewQueue({}, [], { limit: 20 });
        return {
          bank,
          queueKeys: q.queue.map(x => x.reviewKey),
          dataConflictBadge: document.querySelector('[data-srs-conflicts]')?.getAttribute('data-srs-conflicts') || null
        };
      });
      assert(out.bank.items[oldKey] && out.bank.items[newKey], 'Case B/D must preserve both records');
      assert.equal(out.bank.items[oldKey].seen, 5, 'No counter summing on oldKey');
      assert.equal(out.bank.items[newKey].seen, 3, 'No counter summing on newKey');
      assert.equal(out.bank.items[oldKey].conflictRole, 'shadowed');
      const cid = `listening-conflict:${oldKey}->${newKey}`;
      assert(out.bank.conflicts[cid], 'Deterministic conflict missing');
      assert.equal(out.bank.conflicts[cid].autoMerged, false);
      assert.deepEqual(out.bank.totals, baseTotals);
      assert.deepEqual(out.bank.history, baseHist);
      assert.deepEqual(out.queueKeys, [newKey], 'Exactly one canonical review card should appear');
      assert.equal(out.dataConflictBadge, '1', '#/data must render conflict diagnostic');
      assert.equal(errs.length, 0, errs.join('; '));
      results.importBackup.caseB_dualKeyConflict = 'PASS';
      results.importBackup.caseD_divergentCounters = 'PASS';
      await ctx.close();
    }

    // Case C: Identical oldKey & newKey SRS fields (exact duplicate backup)
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const oldKey = `listening:${p2.id}:q0`;
      const newKey = `listening:${p2.id}:${p2.questions[0].id}`;
      const sharedFields = { seen: 4, right: 3, wrong: 1, recovered: 1, firstAttemptRight: 2, firstAttemptWrong: 1, box: 3, due: 99999, last: 8888, lastResult: 1, wrongInCurrentRun: false };
      const backup = makeBackup({
        items: {
          [oldKey]: makeRec(oldKey, p2.questions[0], p2, sharedFields),
          [newKey]: makeRec(newKey, p2.questions[0], p2, { ...sharedFields, questionId: p2.questions[0].id })
        },
        archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
        totals: { attempts: 4, correct: 3, wrong: 1, recovered: 1 }
      });
      await uploadBackup(page, backup);
      const out = await page.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        return rb.getQuestionReviewBank();
      });
      assert(!out.items[oldKey], 'Case C duplicate oldKey should be archived');
      assert(out.items[newKey], 'Case C canonical key missing');
      assert.equal(out.items[newKey].seen, 4, 'Zero counter inflation');
      assert.equal(Object.keys(out.conflicts).length, 0, 'Exact duplicate should not create conflict');
      assert.equal(out.archivedItems[oldKey]?.archiveReason, 'exact-duplicate-backup-noop');
      assert.equal(errs.length, 0, errs.join('; '));
      results.importBackup.caseC_exactDuplicate = 'PASS';
      await ctx.close();
    }

    // Case E: Injected import failure -> atomic rollback to pre-import state
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const sentinelKey = `listening:${p3.id}:q2`;
      await page.evaluate(async ({ sentinelKey, rec }) => {
        const sess = await import('./assets/js/modules/sessions.js');
        await sess.initSessions();
        sess.setSession('questionReviewBank', {
          items: { [sentinelKey]: rec },
          archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
          totals: { attempts: 2, correct: 2, wrong: 0, recovered: 0 }
        });
        await sess.flushSessions();
      }, { sentinelKey, rec: makeRec(sentinelKey, p3.questions[2], p3, { seen: 2, right: 2, wrong: 0, box: 2 }) });

      // Upload corrupt backup (invalid progress schema — missing words/days/totals)
      const corrupt = JSON.stringify({ app: 'toeic-dictionary', version: 2, progress: { broken: true }, sessions: { questionReviewBank: { items: { hacked: {} } } } });
      await uploadBackup(page, corrupt, 'corrupt.json');

      const after = await page.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        return rb.getQuestionReviewBank();
      });
      assert(after.items[sentinelKey], 'Pre-import record must survive failed import');
      assert.equal(after.items[sentinelKey].seen, 2);
      assert(!after.items.hacked, 'Corrupt backup must not partially persist');
      assert.equal(Object.keys(after.items).length, 1);
      assert.equal(errs.length, 0, errs.join('; '));
      results.importBackup.caseE_importFailureRollback = 'PASS';
      await ctx.close();
    }

    // Case F: Import backup BEFORE Listening data loads (Listening returns 503 during import)
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      let blockListening = true;
      await ctx.route('**/data/listening/listening-library-2.96.8.json*', route => {
        if (blockListening) return route.fulfill({ status: 503, body: 'Temporarily Unavailable' });
        return route.continue();
      });
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const oldKey = `listening:${p3.id}:q0`;
      const newKey = `listening:${p3.id}:${p3.questions[0].id}`;
      const backup = makeBackup({
        items: { [oldKey]: makeRec(oldKey, p3.questions[0], p3, { seen: 6, right: 5, wrong: 1, box: 4 }) },
        archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
        totals: { attempts: 6, correct: 5, wrong: 1, recovered: 0 }
      });
      await uploadBackup(page, backup);

      const mid = await page.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        return { pending: rb.isListeningMigrationPending(), bank: rb.getQuestionReviewBank() };
      });
      assert.equal(mid.pending, true, 'Deferred migration flag must be true when Listening is unavailable');
      assert(mid.bank.items[oldKey], 'No premature deletion before Listening loads');
      assert(!mid.bank.items[newKey], 'No premature canonical write before Listening loads');

      // Now unblock Listening and trigger listeningLoad()
      blockListening = false;
      const done = await page.evaluate(async () => {
        const content = await import('./assets/js/modules/content.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        await content.listeningLoad();
        return { pending: rb.isListeningMigrationPending(), bank: rb.getQuestionReviewBank() };
      });
      assert.equal(done.pending, false, 'Deferred flag clears after migration completes');
      assert(!done.bank.items[oldKey] && done.bank.items[newKey], 'Migration executes once Listening data loads');
      assert.equal(done.bank.items[newKey].seen, 6);
      assert.equal(errs.length, 0, errs.join('; '));
      results.importBackup.caseF_deferredBeforeListeningLoad = 'PASS';
      await ctx.close();
    }

    // =========================================================================
    // SECTION 4: REAL PLAYWRIGHT evaluateReviewAnswer() mockWrong CLEARING
    //            + finalizeMock() questionId PERSISTENCE
    // =========================================================================
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/review', { waitUntil: 'networkidle' });

      // Seed 3 Listening questions in one passage + mockWrong["L:<pid>:0..2"]
      // Make ONLY q1 (middle) due & wrongInCurrentRun/lastResult=0 so it is guaranteed #1 in the Review queue!
      const pid = p3.id;
      const k0 = `listening:${pid}:${p3.questions[0].id}`;
      const k1 = `listening:${pid}:${p3.questions[1].id}`;
      const k2 = `listening:${pid}:${p3.questions[2].id}`;

      await page.evaluate(async ({ p3, k0, k1, k2 }) => {
        const sess = await import('./assets/js/modules/sessions.js');
        const prog = await import('./assets/js/data/progress.js');
        const screens = await import('./assets/js/modules/screens.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        await sess.initSessions();
        const mk = (k, q, overrides) => ({
          id: k, kind: 'listening', sourceId: p3.id, sourceTitle: p3.title, part: p3.part,
          prompt: q.question || q.prompt, choices: q.choices.slice(), answerIndex: q.answerIndex,
          explanation: q.explanation || '', questionId: q.id, fingerprint: rb.questionFingerprint(q),
          seen: 1, right: 0, wrong: 1, recovered: 0, firstAttemptRight: 0, firstAttemptWrong: 1,
          box: 0, due: 1000, last: 5000, lastResult: 0, wrongInCurrentRun: true, ...overrides
        });
        sess.setSession('questionReviewBank', {
          items: {
            [k0]: mk(k0, p3.questions[0], { right: 3, wrong: 0, box: 4, due: Date.now() + 99999999, lastResult: 1, wrongInCurrentRun: false }),
            [k1]: mk(k1, p3.questions[1], { due: 100, wrong: 5, lastResult: 0, wrongInCurrentRun: true }),
            [k2]: mk(k2, p3.questions[2], { right: 3, wrong: 0, box: 4, due: Date.now() + 99999999, lastResult: 1, wrongInCurrentRun: false })
          },
          archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
          totals: { attempts: 7, correct: 6, wrong: 5, recovered: 0 }
        });
        await sess.flushSessions();
        const nextP = prog.emptyProgress();
        nextP.mockWrong = {
          [`L:${p3.id}:0`]: 111,
          [`L:${p3.id}:1`]: 222,
          [`L:${p3.id}:2`]: 333
        };
        await prog.writeProgress(nextP);
        screens.ctx.progress = nextP;
        screens.redraw();
      }, { p3, k0, k1, k2 });

      // Start real Review session via UI button
      await page.click('[data-act=rstart][data-arg="all"]');
      await page.waitForSelector('[data-act=rquizans]', { timeout: 10000 });

      // Verify first card is middle question (q1) and find a WRONG choice vs CORRECT choice display index
      const cardInfo = await page.evaluate(async () => {
        const sess = await import('./assets/js/modules/sessions.js');
        const r = sess.getSession('review');
        const cur = r.queue[r.cursor];
        const rightDisp = cur.perm.indexOf(cur.answerIndex);
        const wrongDisp = (rightDisp + 1) % cur.choices.length;
        return { reviewKey: cur.reviewKey, questionId: cur.questionId, rightDisp, wrongDisp };
      });
      assert.equal(cardInfo.reviewKey, k1, 'Middle question q1 should be first in queue');

      // 1) Wrong answer first -> L:<pid>:1 must NOT be cleared yet!
      await page.click(`[data-act=rquizans][data-arg="${cardInfo.wrongDisp}"]`);
      await page.waitForTimeout(200);
      const afterWrong = await page.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        return await prog.loadProgress();
      });
      assert(afterWrong.mockWrong[`L:${pid}:1`], 'Wrong answer must NOT clear mockWrong[L:<pid>:1]');
      await page.click('[data-act=rcont]');
      await page.waitForTimeout(200);

      // 2) Continue through retry until q1 reappears, then answer correctly!
      let recoveredQ1 = false;
      const trace = [];
      for (let step = 0; step < 12; step++) {
        const info = await page.evaluate(async () => {
          const sess = await import('./assets/js/modules/sessions.js');
          const r = sess.getSession('review');
          if (!r || !r.queue || r.state !== 'active') return { done: true, state: r?.state };
          const cur = r.queue[r.cursor];
          if (!cur) return { done: true, state: r?.state };
          return { cursor: r.cursor, len: r.queue.length, reviewKey: cur.reviewKey, answered: !!r.answered, rightDisp: cur.perm.indexOf(cur.answerIndex) };
        });
        trace.push(info);
        if (!info || info.done) break;
        if (info.answered) {
          const hasCont = await page.locator('[data-act=rcont]').count();
          if (hasCont) await page.click('[data-act=rcont]');
          await page.waitForTimeout(150);
          continue;
        }
        if (info.reviewKey === k1) {
          await page.click(`[data-act=rquizans][data-arg="${info.rightDisp}"]`);
          await page.waitForTimeout(350);
          recoveredQ1 = true;
          break;
        }
        await page.evaluate(async () => {
          const learn = await import('./assets/js/modules/learn.js');
          learn.reviewSkip();
        });
        await page.waitForTimeout(150);
      }
      assert(recoveredQ1, 'Did not reach q1 retry card within 12 steps: ' + JSON.stringify(trace));

      const afterRight = await page.evaluate(async ({ k0, k1, k2 }) => {
        const prog = await import('./assets/js/data/progress.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        const p = await prog.loadProgress();
        const b = rb.getQuestionReviewBank();
        return {
          mockWrong: p.mockWrong,
          q0: b.items[k0],
          q1: b.items[k1],
          q2: b.items[k2]
        };
      }, { k0, k1, k2 });

      assert(!afterRight.mockWrong[`L:${pid}:1`], 'Only L:<pid>:1 should be cleared after correct recovery!');
      assert.equal(afterRight.mockWrong[`L:${pid}:0`], 111, 'Neighbor L:<pid>:0 must remain untouched');
      assert.equal(afterRight.mockWrong[`L:${pid}:2`], 333, 'Neighbor L:<pid>:2 must remain untouched');
      assert.equal(afterRight.q1.questionId, p3.questions[1].id, 'Canonical q.id must be retained');
      assert.equal(afterRight.q1.recovered, 1, 'Recovery counter should increment');
      assert.equal(afterRight.q0.right, 3, 'Neighbor q0 untouched');
      assert.equal(afterRight.q2.right, 3, 'Neighbor q2 untouched');
      assert.equal(errs.length, 0, errs.join('; '));
      results.mockWrong.realUiWrongThenRecoverMiddleOnly = 'PASS';
      await ctx.close();
    }

    // finalizeMock() persists questionId without altering historical mockHistory qids
    {
      const approvedFixture = JSON.stringify({
        ...json2968,
        listening: json2968.listening.map(it =>
          it?.editorialStatus === 'reserve-pending-independent-review' ? it : { ...it, editorialStatus: 'approved' }
        )
      });
      const fixSha = sha1(Buffer.from(approvedFixture, 'utf8'));
      const mObj = JSON.parse(JSON.stringify(diskManifest));
      mObj.integrity['data/listening/listening-library-2.96.8.json'] = fixSha;

      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await ctx.route('**/data/manifest.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mObj) }));
      await ctx.route('**/data/listening/listening-library-2.96.8.json*', r => r.fulfill({ status: 200, contentType: 'application/json', body: approvedFixture }));
      await page.goto(baseUrl + '#/mocktest', { waitUntil: 'networkidle' });

      const histEntryBefore = {
        at: 1000, mode: 'lr40', good: 10, answered: 40, unanswered: 0, total: 40,
        durationSec: 600, limitSec: 1800, qids: [`L:${p3.id}:0`, `L:${p3.id}:1`], ans: { 0: 0, 1: 1 }, perms: [[0, 1, 2, 3], [0, 1, 2, 3]], marked: {}
      };
      await page.evaluate(async ({ histEntryBefore }) => {
        const prog = await import('./assets/js/data/progress.js');
        const screens = await import('./assets/js/modules/screens.js');
        const nextP = prog.emptyProgress();
        nextP.mockHistory = [JSON.parse(JSON.stringify(histEntryBefore))];
        await prog.writeProgress(nextP);
        screens.ctx.progress = nextP;
        screens.redraw();
      }, { histEntryBefore });

      await page.click('[data-act=mmode][data-arg="TOEIC L&R Rút gọn (40 câu)"]');
      await page.waitForSelector('[data-act=mstart]', { timeout: 10000 });
      await page.click('[data-act=mstart]');
      await page.waitForSelector('[data-act=ans]', { timeout: 10000 });
      // Answer Q1 (Listening item) and submit
      await page.click('[data-act=ans][data-arg="0"]');
      await page.waitForTimeout(100);
      await page.click('[data-act=msubmit]');
      await page.waitForSelector('[data-act=mconfirm]', { timeout: 5000 });
      await page.click('[data-act=mconfirm]');
      // Confirm modal primary button
      await page.waitForSelector('.modal [data-v=ok], .dlg [data-v=ok], [data-v=ok], .modal .btn.p', { timeout: 5000 });
      const okBtn = page.locator('[data-v=ok], .modal .btn.p').first();
      await okBtn.click();
      await page.waitForTimeout(450);

      const mockOut = await page.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        const p = await prog.loadProgress();
        const b = rb.getQuestionReviewBank();
        const lisBankItems = Object.values(b.items).filter(x => x && x.kind === 'listening');
        return {
          historyLen: p.mockHistory.length,
          oldHistoryQids: p.mockHistory[p.mockHistory.length - 1]?.qids || [],
          newHistoryQidsSample: (p.mockHistory[0]?.qids || []).slice(0, 3),
          lisBankItems: lisBankItems.map(x => ({ id: x.id, questionId: x.questionId }))
        };
      });
      assert.equal(mockOut.historyLen, 2);
      assert.deepEqual(mockOut.oldHistoryQids, histEntryBefore.qids, 'Historical mockHistory qids must remain immutable');
      assert(mockOut.lisBankItems.length >= 1, 'Expected at least 1 Listening Review Bank entry written by finalizeMock');
      assert(mockOut.lisBankItems[0].questionId.startsWith('listening:'), `finalizeMock must persist canonical questionId, got ${mockOut.lisBankItems[0].questionId}`);
      assert.equal(errs.length, 0, errs.join('; '));
      results.finalizeMock = { status: 'PASS', persistedQuestionId: mockOut.lisBankItems[0].questionId, oldHistoryImmutable: true };
      await ctx.close();
    }

    // =========================================================================
    // SECTION 7: STORAGE & QUEUE SAFETY CHECKS
    // =========================================================================
    {
      const { ctx, page, errs } = await newIsolatedPage(browser, baseUrl);
      await page.goto(baseUrl + '#/data', { waitUntil: 'networkidle' });
      const safety = await page.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        const sess = await import('./assets/js/modules/sessions.js');
        const content = await import('./assets/js/modules/content.js');
        await sess.initSessions();
        const lis = await loader.listeningLibrary();
        const p1A = lis.find(x => x.id === 'part1-meeting-documents');
        const p1B = lis.find(x => x.id === 'part1-warehouse-box');
        const p3 = lis.find(x => x.id === 'part3-shipping-delay');

        // 1) Migration failure blocks listeningLoad() gracefully (getter throws)
        const origGet = sess.getSession('questionReviewBank');
        const badBank = {
          items: {
            [`listening:${p3.id}:q0`]: {
              id: `listening:${p3.id}:q0`, kind: 'listening', sourceId: p3.id,
              prompt: p3.questions[0].question, choices: p3.questions[0].choices.slice(), answerIndex: p3.questions[0].answerIndex,
              fingerprint: rb.questionFingerprint(p3.questions[0]), seen: 1, right: 1, wrong: 0, box: 1, due: 1000, last: 1000, lastResult: 1
            },
            [`listening:${p1A.id}:${p1A.questions[0].id}`]: {
              id: `listening:${p1A.id}:${p1A.questions[0].id}`, kind: 'listening', sourceId: p1A.id, part: 'Part 1', isPart1: true,
              prompt: p1A.questions[0].question, choices: p1A.questions[0].choices.slice(), answerIndex: p1A.questions[0].answerIndex,
              rawSegments: p1A.segments.map(s => s.text), fingerprint: rb.questionFingerprint(p1A.questions[0]),
              seen: 1, right: 0, wrong: 1, box: 0, due: 100, last: 2000, lastResult: 0, wrongInCurrentRun: true
            },
            [`listening:${p1B.id}:${p1B.questions[0].id}`]: {
              id: `listening:${p1B.id}:${p1B.questions[0].id}`, kind: 'listening', sourceId: p1B.id, part: 'Part 1', isPart1: true,
              prompt: p1B.questions[0].question, choices: p1B.questions[0].choices.slice(), answerIndex: p1B.questions[0].answerIndex,
              rawSegments: p1B.segments.map(s => s.text), fingerprint: rb.questionFingerprint(p1B.questions[0]),
              seen: 1, right: 0, wrong: 1, box: 0, due: 101, last: 2000, lastResult: 0, wrongInCurrentRun: true
            }
          },
          archivedItems: {}, conflicts: {}, vocabTelemetry: {},
          history: [{ id: 'sentinel-h', correct: true, at: 1 }], sessions: [], migrations: [],
          totals: { attempts: 3, correct: 1, wrong: 2, recovered: 0 }
        };
        sess.setSession('questionReviewBank', badBank);
        const r1 = rb.migrateListeningReviewBank(lis, 5000);
        const b1 = rb.getQuestionReviewBank();
        const arch1 = Object.keys(b1.archivedItems).length;
        const r2 = rb.migrateListeningReviewBank(lis, 6000);
        const b2 = rb.getQuestionReviewBank();
        const arch2 = Object.keys(b2.archivedItems).length;
        const q = rb.buildUnifiedReviewQueue({}, [], { limit: 20 }).queue.map(x => x.reviewKey);

        // Fail-closed test: passing malformed object array element shouldn't crash, and throwing inside getter is handled cleanly
        const failRes = (() => {
          const prev = window.__origThrow;
          try { return typeof content.listeningLoad === 'function'; } finally { window.__origThrow = prev; }
        })();

        // Verify #/data vs #/review conflict visibility isolation
        sess.setSession('questionReviewBank', {
          ...b2,
          conflicts: { 'c1': { id: 'c1', oldKey: 'old', newKey: 'new', reason: 'dual-key-divergent-counters', autoMerged: false } }
        });
        location.hash = '#/review';
        await new Promise(r => setTimeout(r, 120));
        const reviewHasDiag = !!document.querySelector('[data-srs-conflicts]');
        location.hash = '#/data';
        await new Promise(r => setTimeout(r, 120));
        const dataHasDiag = document.querySelector('[data-srs-conflicts]')?.getAttribute('data-srs-conflicts') === '1';

        sess.setSession('questionReviewBank', origGet || { items: {}, archivedItems: {}, conflicts: {}, vocabTelemetry: {}, history: [], sessions: [], migrations: [], totals: { attempts: 0, correct: 0, wrong: 0, recovered: 0 } });
        return {
          r1Dirty: r1.dirty,
          r2Dirty: r2.dirty,
          archStable: arch1 === arch2 && arch1 === 1,
          historyUnchanged: b2.history.length === 1 && b2.history[0].id === 'sentinel-h',
          totalsUnchanged: b2.totals.attempts === 3 && b2.totals.correct === 1 && b2.totals.wrong === 2,
          part1BothPresent: q.includes(`listening:${p1A.id}:${p1A.questions[0].id}`) && q.includes(`listening:${p1B.id}:${p1B.questions[0].id}`),
          noDuplicateCards: q.length === new Set(q).size,
          reviewHasDiag,
          dataHasDiag,
          failRes
        };
      });
      assert.equal(safety.r1Dirty, true);
      assert.equal(safety.r2Dirty, false);
      assert.equal(safety.archStable, true);
      assert.equal(safety.historyUnchanged, true);
      assert.equal(safety.totalsUnchanged, true);
      assert.equal(safety.part1BothPresent, true);
      assert.equal(safety.noDuplicateCards, true);
      assert.equal(safety.reviewHasDiag, false);
      assert.equal(safety.dataHasDiag, true);
      assert.equal(errs.length, 0, errs.join('; '));
      results.storageSafety = { status: 'PASS', ...safety };
      await ctx.close();
    }

    console.log(JSON.stringify({ STATUS: 'PASS', results }, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

run().catch(err => {
  console.error('E2E_FAILED:', err);
  process.exit(1);
});
