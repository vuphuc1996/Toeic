// Phase 6C.3.7.4 — Service Worker r22 -> r23 Cache Propagation & Offline Delivery E2E Test.
// Isolated synthetic browser context only. Never modifies datasets, manifest, or real learner data.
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
const REAL_SW = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const REAL_RB = fs.readFileSync(path.join(ROOT, 'assets/js/modules/review-bank.js'), 'utf8');
const REAL_LEARN = fs.readFileSync(path.join(ROOT, 'assets/js/modules/learn.js'), 'utf8');
const REAL_CONTENT = fs.readFileSync(path.join(ROOT, 'assets/js/modules/content.js'), 'utf8');
const REAL_LOADER = fs.readFileSync(path.join(ROOT, 'assets/js/data/loader.js'), 'utf8');

assert(REAL_SW.includes("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r23';"), 'Expected sw.js at r23');
assert(REAL_RB.includes("questionId:q.questionId||'',"), 'Expected review-bank.js patch at line 307');

const STALE_SW_R22 = REAL_SW.replace(
  "const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r23';",
  "const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r22';"
);
const STALE_RB = REAL_RB.replace("      questionId:q.questionId||'',\n", '');
assert(STALE_RB !== REAL_RB, 'Failed to construct simulated pre-patch review-bank.js');

const HASHES = {
  realRb: sha256(Buffer.from(REAL_RB)),
  staleRb: sha256(Buffer.from(STALE_RB)),
  realLearn: sha256(Buffer.from(REAL_LEARN)),
  realContent: sha256(Buffer.from(REAL_CONTENT)),
  realLoader: sha256(Buffer.from(REAL_LOADER))
};

let serverMode = 'r22_stale';

function startServer() {
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';

    if (u === '/sw.js') {
      const body = serverMode === 'r23_patched' ? REAL_SW : STALE_SW_R22;
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(body);
      return;
    }
    if (u === '/assets/js/modules/review-bank.js') {
      const body = serverMode === 'r22_stale' ? STALE_RB : REAL_RB;
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(body);
      return;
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
  const report = { hashes: HASHES, stages: {} };
  const pageErrors = [];

  try {
    const context = await browser.newContext({ serviceWorkers: 'allow' });
    const page = await context.newPage();
    page.on('pageerror', e => pageErrors.push(e.message));

    const hashInBrowser = async (str) => {
      return await page.evaluate(async (s) => {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }, str);
    };

    // -----------------------------------------------------------------------
    // STAGE 1: Install simulated r22 client with pre-patch review-bank.js
    // -----------------------------------------------------------------------
    serverMode = 'r22_stale';
    await page.goto(baseUrl + '#/dashboard', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 15000 });
    await page.waitForFunction(async () => {
      const keys = await caches.keys();
      return keys.includes('toeic-workspace-shell-v2.96.18-r22');
    }, { timeout: 15000 });

    const stage1 = await page.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open('toeic-workspace-shell-v2.96.18-r22');
      const rbRes = await c.match('./assets/js/modules/review-bank.js', { ignoreSearch: true });
      const rbTxt = rbRes ? await rbRes.text() : '';
      return {
        cacheKeys: keys,
        hasQuestionIdLine: rbTxt.includes("questionId:q.questionId||'',"),
        rbTxt
      };
    });
    const stage1RbHash = await hashInBrowser(stage1.rbTxt);
    assert.deepEqual(stage1.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r22']);
    assert.equal(stage1.hasQuestionIdLine, false);
    assert.equal(stage1RbHash, HASHES.staleRb);
    report.stages.stage1_r22StaleInstalled = {
      status: 'PASS',
      cacheKeys: stage1.cacheKeys,
      cachedRbSha256: stage1RbHash,
      hasQuestionIdLine: stage1.hasQuestionIdLine
    };

    // -----------------------------------------------------------------------
    // STAGE 2: Patch review-bank.js on server WITHOUT bumping SW (still r22)
    // Proves r22 SWR returns stale review-bank.js on load (no updatefound).
    // -----------------------------------------------------------------------
    serverMode = 'r22_patched';
    const stage2 = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      let updateFound = false;
      const onUF = () => { updateFound = true; };
      reg.addEventListener('updatefound', onUF);
      await reg.update();
      await new Promise(r => setTimeout(r, 400));
      reg.removeEventListener('updatefound', onUF);

      // Immediate fetch through r22 SW (exactly what browser module load gets first)
      const fetched = await fetch('./assets/js/modules/review-bank.js');
      const txt = await fetched.text();
      return {
        updateFound,
        cacheKeys: await caches.keys(),
        firstResponseHasPatch: txt.includes("questionId:q.questionId||'',"),
        txt
      };
    });
    const stage2RbHash = await hashInBrowser(stage2.txt);
    assert.equal(stage2.updateFound, false, 'Expected no updatefound while SW remains r22');
    assert.equal(stage2.firstResponseHasPatch, false, 'Expected r22 SWR to return stale cached review-bank.js on first hit');
    assert.equal(stage2RbHash, HASHES.staleRb);
    report.stages.stage2_r22DoesNotGuaranteeDelivery = {
      status: 'PASS',
      updateFound: stage2.updateFound,
      firstResponseHasPatch: stage2.firstResponseHasPatch,
      firstResponseSha256: stage2RbHash,
      cacheKeys: stage2.cacheKeys
    };

    // -----------------------------------------------------------------------
    // STAGE 3: Deploy SW r23 + patched review-bank.js and trigger update
    // -----------------------------------------------------------------------
    serverMode = 'r23_patched';
    const transitionResult = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      let updateFound = false;
      let controllerChanged = false;
      const ufProm = new Promise(resolve => {
        reg.addEventListener('updatefound', () => { updateFound = true; resolve(true); }, { once: true });
      });
      const ccProm = new Promise(resolve => {
        navigator.serviceWorker.addEventListener('controllerchange', () => { controllerChanged = true; resolve(true); }, { once: true });
      });
      await reg.update();
      await Promise.race([ufProm, new Promise((_, rej) => setTimeout(() => rej(new Error('updatefound timeout')), 15000))]);
      await Promise.race([ccProm, new Promise((_, rej) => setTimeout(() => rej(new Error('controllerchange timeout')), 15000))]);
      // Wait for activate cleanup of old r22 cache
      const start = Date.now();
      let keys = [];
      while (Date.now() - start < 10000) {
        keys = await caches.keys();
        if (keys.includes('toeic-workspace-shell-v2.96.18-r23') && !keys.includes('toeic-workspace-shell-v2.96.18-r22')) break;
        await new Promise(r => setTimeout(r, 100));
      }
      return {
        updateFound,
        controllerChanged,
        pendingSwUpdate: Boolean(window.__twRuntimeGuard?.pendingSwUpdate),
        cacheKeys: keys
      };
    });
    assert.equal(transitionResult.updateFound, true);
    assert.equal(transitionResult.controllerChanged, true);
    assert.equal(transitionResult.pendingSwUpdate, true);
    assert.deepEqual(transitionResult.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r23']);

    // Reload onto active r23 shell and verify cached module hashes + zero data/** entries
    await page.reload({ waitUntil: 'networkidle' });
    const stage3 = await page.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open('toeic-workspace-shell-v2.96.18-r23');
      const cachedUrls = (await c.keys()).map(r => new URL(r.url).pathname);
      const readText = async (p) => {
        const res = await c.match(p, { ignoreSearch: true });
        return res ? await res.text() : '';
      };
      const liveRbRes = await fetch('./assets/js/modules/review-bank.js');
      const liveRbTxt = await liveRbRes.text();
      return {
        cacheKeys: keys,
        dataEntriesInShellCache: cachedUrls.filter(u => u.startsWith('/data/')),
        rbCached: await readText('./assets/js/modules/review-bank.js'),
        rbLive: liveRbTxt,
        learnCached: await readText('./assets/js/modules/learn.js'),
        contentCached: await readText('./assets/js/modules/content.js'),
        loaderCached: await readText('./assets/js/data/loader.js'),
        shellCount: cachedUrls.length
      };
    });
    assert.deepEqual(stage3.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r23']);
    assert.deepEqual(stage3.dataEntriesInShellCache, []);
    const rbCachedSha = await hashInBrowser(stage3.rbCached);
    const rbLiveSha = await hashInBrowser(stage3.rbLive);
    const learnCachedSha = await hashInBrowser(stage3.learnCached);
    const contentCachedSha = await hashInBrowser(stage3.contentCached);
    const loaderCachedSha = await hashInBrowser(stage3.loaderCached);

    assert.equal(rbCachedSha, HASHES.realRb, 'r23 cached review-bank.js hash mismatch');
    assert.equal(rbLiveSha, HASHES.realRb, 'r23 live review-bank.js hash mismatch');
    assert.equal(learnCachedSha, HASHES.realLearn, 'r23 cached learn.js hash mismatch');
    assert.equal(contentCachedSha, HASHES.realContent, 'r23 cached content.js hash mismatch');
    assert.equal(loaderCachedSha, HASHES.realLoader, 'r23 cached loader.js hash mismatch');

    report.stages.stage3_r23TransitionAndIntegrity = {
      status: 'PASS',
      ...transitionResult,
      shellAssetCount: stage3.shellCount,
      dataEntriesInShellCache: stage3.dataEntriesInShellCache.length,
      rbCachedSha256: rbCachedSha,
      rbLiveSha256: rbLiveSha,
      all4ModuleHashesExactMatch: true
    };

    // -----------------------------------------------------------------------
    // STAGE 4: Verify live r23 module behavior (questionId, exclusions, Part 1, mockWrong)
    // -----------------------------------------------------------------------
    const behavior = await page.evaluate(async () => {
      const rb = await import('/assets/js/modules/review-bank.js');
      const sess = await import('/assets/js/modules/sessions.js');
      const prog = await import('/assets/js/data/progress.js');
      const lr = await import('/assets/js/modules/learn.js');

      const lData = await (await fetch('./data/listening/listening-library-2.96.8.json')).json();
      const p3 = lData.listening.find(p => p.id === 'part3-shipping-delay');
      const p1s = lData.listening.filter(p => p.part === 'Part 1');
      const p1A = p1s[0], p1B = p1s[1];
      const q0 = p3.questions[0], q1 = p3.questions[1], q2 = p3.questions[2];
      const now = Date.now();

      const mkP = (q) => q.question || q.prompt || '';
      const bank = {
        items: {
          [`listening:${p3.id}:${q1.id}`]: {
            id: `listening:${p3.id}:${q1.id}`,
            kind: 'listening', sourceId: p3.id, sourceTitle: p3.title,
            questionId: q1.id, part: p3.part, prompt: mkP(q1), choices: q1.choices,
            answerIndex: q1.answerIndex, explanation: q1.explanation || '',
            fingerprint: rb.questionFingerprint(q1),
            seen: 1, right: 0, wrong: 5, box: 0, due: 100, last: 5000, lastResult: 0, wrongInCurrentRun: true
          },
          'listening:legacy-p2:q0': {
            id: 'listening:legacy-p2:q0',
            kind: 'listening', sourceId: 'legacy-p2', sourceTitle: 'Legacy P2',
            part: 'Part 2', prompt: 'Where is the invoice?', choices: ['On the desk.', 'Yesterday.', 'Yes, it is.'],
            answerIndex: 0, fingerprint: rb.questionFingerprint({ prompt: 'Where is the invoice?', choices: ['On the desk.', 'Yesterday.', 'Yes, it is.'] }),
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          },
          'reading:r1:r1-q1': {
            id: 'reading:r1:r1-q1',
            kind: 'reading', sourceId: 'r1', sourceTitle: 'Reading 1',
            questionId: 'r1-q1', part: 'Part 7', prompt: 'What is the purpose?', choices: ['Inform', 'Cancel', 'Hire', 'Order'],
            answerIndex: 0, fingerprint: rb.questionFingerprint({ prompt: 'What is the purpose?', choices: ['Inform', 'Cancel', 'Hire', 'Order'] }),
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          },
          'listening:shadowed:q0': {
            id: 'listening:shadowed:q0',
            kind: 'listening', sourceId: 'shadowed', conflictRole: 'shadowed', conflictPending: true,
            prompt: 'Shadowed Q?', choices: ['A', 'B', 'C'], answerIndex: 0,
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          },
          'listening:quarantined:q0': {
            id: 'listening:quarantined:q0',
            kind: 'listening', sourceId: 'quarantined', conflictRole: 'quarantined', conflictPending: true,
            prompt: 'Quarantined Q?', choices: ['A', 'B', 'C'], answerIndex: 0,
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          },
          [`listening:${p1A.id}:${p1A.questions[0].id}`]: {
            id: `listening:${p1A.id}:${p1A.questions[0].id}`,
            kind: 'listening', sourceId: p1A.id, sourceTitle: p1A.title, isPart1: true, photo: p1A.photo,
            questionId: p1A.questions[0].id, part: 'Part 1', prompt: mkP(p1A.questions[0]),
            choices: p1A.questions[0].choices, answerIndex: p1A.questions[0].answerIndex,
            rawSegments: p1A.segments.map(s => s.text), fingerprint: rb.questionFingerprint(p1A.questions[0]),
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          },
          [`listening:${p1B.id}:${p1B.questions[0].id}`]: {
            id: `listening:${p1B.id}:${p1B.questions[0].id}`,
            kind: 'listening', sourceId: p1B.id, sourceTitle: p1B.title, isPart1: true, photo: p1B.photo,
            questionId: p1B.questions[0].id, part: 'Part 1', prompt: mkP(p1B.questions[0]),
            choices: p1B.questions[0].choices, answerIndex: p1B.questions[0].answerIndex,
            rawSegments: p1B.segments.map(s => s.text), fingerprint: rb.questionFingerprint(p1B.questions[0]),
            seen: 1, right: 0, wrong: 1, box: 0, due: now - 1000, last: now - 1000, lastResult: 0
          }
        },
        archivedItems: {},
        conflicts: {},
        vocabTelemetry: {},
        history: [],
        sessions: [],
        migrations: [],
        totals: { attempts: 0, correct: 0, wrong: 0, recovered: 0 }
      };
      sess.setSession('questionReviewBank', bank);
      await sess.flushSessions();

      const qRes = rb.buildUnifiedReviewQueue({}, [], { limit: 20 });
      const keys = qRes.queue.map(x => x.reviewKey);
      const canonEntry = qRes.queue.find(x => x.reviewKey === `listening:${p3.id}:${q1.id}`);
      const legacyEntry = qRes.queue.find(x => x.reviewKey === 'listening:legacy-p2:q0');
      const readEntry = qRes.queue.find(x => x.reviewKey === 'reading:r1:r1-q1');

      // Seed mockWrong and test real review UI recovery
      const seededProg = prog.emptyProgress();
      seededProg.mockWrong = {
        [`L:${p3.id}:0`]: 111,
        [`L:${p3.id}:1`]: 222,
        [`L:${p3.id}:2`]: 333
      };
      await prog.writeProgress(seededProg);
      const scr = await import('/assets/js/modules/screens.js');
      scr.ctx.progress = seededProg;
      scr.ctx.stats = prog.stats(seededProg);

      return {
        canonQuestionId: canonEntry?.questionId,
        expectedCanonQid: q1.id,
        legacyQuestionId: legacyEntry?.questionId,
        readingKey: readEntry?.reviewKey,
        readingQuestionId: readEntry?.questionId,
        shadowedExcluded: !keys.includes('listening:shadowed:q0'),
        quarantinedExcluded: !keys.includes('listening:quarantined:q0'),
        bothPart1Present: keys.includes(`listening:${p1A.id}:${p1A.questions[0].id}`) && keys.includes(`listening:${p1B.id}:${p1B.questions[0].id}`),
        pid: p3.id,
        q1Id: q1.id,
        q1AnswerIndex: q1.answerIndex,
        hasLearn: Boolean(lr)
      };
    });

    assert.equal(behavior.canonQuestionId, behavior.expectedCanonQid);
    assert.equal(behavior.legacyQuestionId, '');
    assert.equal(behavior.readingKey, 'reading:r1:r1-q1');
    assert.equal(behavior.readingQuestionId, 'r1-q1');
    assert.equal(behavior.shadowedExcluded, true);
    assert.equal(behavior.quarantinedExcluded, true);
    assert.equal(behavior.bothPart1Present, true);

    // Real UI recovery of canonical q1 clears ONLY L:<pid>:1
    await page.goto(baseUrl + '#/review', { waitUntil: 'networkidle' });
    await page.click('[data-act=rstart][data-arg="all"]');
    await page.waitForSelector('[data-act=rquizans]', { timeout: 10000 });
    const cardInfo = await page.evaluate(async () => {
      const sess = await import('/assets/js/modules/sessions.js');
      const r = sess.getSession('review');
      const cur = r.queue[r.cursor];
      return {
        reviewKey: cur.reviewKey,
        questionId: cur.questionId,
        rightDisp: cur.perm.indexOf(cur.answerIndex)
      };
    });
    assert.equal(cardInfo.reviewKey, `listening:${behavior.pid}:${behavior.q1Id}`);
    assert.equal(cardInfo.questionId, behavior.q1Id);
    await page.click(`[data-act=rquizans][data-arg="${cardInfo.rightDisp}"]`);
    await page.waitForTimeout(300);

    const mwCheck = await page.evaluate(async ({ pid, q1Id }) => {
      const sess = await import('/assets/js/modules/sessions.js');
      const scr = await import('/assets/js/modules/screens.js');
      const targetKey = `listening:${pid}:${q1Id}`;
      return {
        mockWrong: { ...(scr.ctx.progress?.mockWrong || {}) },
        savedQid: sess.getSession('questionReviewBank')?.items?.[targetKey]?.questionId
      };
    }, { pid: behavior.pid, q1Id: behavior.q1Id });

    assert.equal(mwCheck.mockWrong[`L:${behavior.pid}:1`], undefined, 'Expected L:<pid>:1 cleared on recovery');
    assert.equal(mwCheck.mockWrong[`L:${behavior.pid}:0`], 111, 'Expected neighbor :0 preserved');
    assert.equal(mwCheck.mockWrong[`L:${behavior.pid}:2`], 333, 'Expected neighbor :2 preserved');
    assert.equal(mwCheck.savedQid, behavior.q1Id);

    report.stages.stage4_r23BehaviorAndMockWrong = {
      status: 'PASS',
      ...behavior,
      clearedOnlyMiddle: true,
      mockWrongAfter: mwCheck.mockWrong
    };

    // -----------------------------------------------------------------------
    // STAGE 5: Offline startup verification on r23
    // -----------------------------------------------------------------------
    await context.setOffline(true);
    await page.goto(baseUrl + '#/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#main', { timeout: 10000 });
    const offline = await page.evaluate(async () => {
      const res = await fetch('./assets/js/modules/review-bank.js');
      const txt = await res.text();
      return {
        onlineFlag: navigator.onLine,
        hasShell: Boolean(document.getElementById('shell')),
        hasNav: document.querySelectorAll('.nv').length > 0,
        rbStatus: res.status,
        rbHasPatch: txt.includes("questionId:q.questionId||'',"),
        rbTxt: txt,
        cacheKeys: await caches.keys()
      };
    });
    const offlineRbSha = await hashInBrowser(offline.rbTxt);
    assert.equal(offline.hasShell, true);
    assert.equal(offline.hasNav, true);
    assert.equal(offline.rbStatus, 200);
    assert.equal(offline.rbHasPatch, true);
    assert.equal(offlineRbSha, HASHES.realRb);
    assert.deepEqual(offline.cacheKeys.filter(k => k.startsWith('toeic-workspace-shell-')), ['toeic-workspace-shell-v2.96.18-r23']);

    report.stages.stage5_offlineStartup = {
      status: 'PASS',
      hasShell: offline.hasShell,
      hasNav: offline.hasNav,
      rbStatus: offline.rbStatus,
      rbSha256: offlineRbSha,
      cacheKeys: offline.cacheKeys
    };

    await context.setOffline(false);
    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join(' | ')}`);
    report.pageErrors = 0;
    report.status = 'PASS';
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('SW_CACHE_DELIVERY_TEST_FAIL:', err?.stack || err);
  process.exit(1);
});
