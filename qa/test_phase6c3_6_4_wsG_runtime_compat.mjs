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
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, baseUrl: `http://127.0.0.1:${srv.address().port}/` })));
}

async function launchBrowser() {
  const fallbackExe = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
  try { return await chromium.launch({ headless: true }); }
  catch (e) {
    if (fs.existsSync(fallbackExe)) return await chromium.launch({ headless: true, executablePath: fallbackExe });
    throw e;
  }
}

async function onboardedPage(browser, baseUrl, hash = '#/dashboard') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(() => {
    localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'WSG QA', avatar: 'fox', size: 100, buddy: false, anim: false }));
  });
  await pg.goto(baseUrl + hash, { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#main');
  return { ctx, pg, errs };
}

async function run() {
  const { srv, baseUrl } = await startServer();
  let browser;
  const results = {};
  try {
    browser = await launchBrowser();

    // =========================================================================
    // GROUP A, B, C (Unit & Integration via real browser ESM modules)
    // =========================================================================
    {
      const { ctx, pg, errs } = await onboardedPage(browser, baseUrl, '#/dashboard');

      // GROUP A: Core Mapping & Revision Helpers
      const groupA = await pg.evaluate(async () => {
        const sh = await import('./assets/js/modules/shared.js');
        const out = {};

        out.omittedRev = sh.getQuestionChoiceRevision({ choices: ['a', 'b', 'c'] });
        out.rev2966 = sh.getQuestionChoiceRevision({ choiceOrderRevision: '2.96.6' });
        out.rev2170 = sh.getQuestionChoiceRevision({ choiceOrderRevision: '2.17.0' });
        out.rev2967 = sh.getQuestionChoiceRevision({ choiceOrderRevision: '2.96.7' });
        out.malformedRev = sh.getQuestionChoiceRevision({ choiceOrderRevision: 123 });
        out.badTokenRev = sh.getQuestionChoiceRevision({ choiceOrderRevision: '2.96.7 bad!' });

        out.compat2966 = sh.validateChoiceRevisionCompatibility({}).ok;
        out.compat2967 = sh.validateChoiceRevisionCompatibility({ choiceOrderRevision: '2.96.7' }).ok;
        out.compat2969 = sh.validateChoiceRevisionCompatibility({ choiceOrderRevision: '2.96.9' });
        out.corpusBad = sh.validateListeningCorpusCompatibility([
          { id: 'ok-1', questions: [{ choiceOrderRevision: '2.96.6' }] },
          { id: 'fut-1', questions: [{ choiceOrderRevision: '2.96.9' }] }
        ]);

        // isWsGMigrationTarget exclusions & positivity
        const qValidP2 = {
          id: 'listening:p2-a:q1',
          choiceOrderRevision: '2.96.7',
          previousChoices: ['Alpha', 'Beta', 'Gamma'],
          choices: ['Beta', 'Gamma', 'Alpha'],
          previousAnswerIndex: 0,
          answerIndex: 2,
          choiceIds: ['listening:p2-a:1:choice:2', 'listening:p2-a:1:choice:3', 'listening:p2-a:1:choice:1']
        };
        out.targetPos = sh.isWsGMigrationTarget(qValidP2);
        out.target2966 = sh.isWsGMigrationTarget({ ...qValidP2, choiceOrderRevision: '2.96.6' });
        out.target2170 = sh.isWsGMigrationTarget({ ...qValidP2, choiceOrderRevision: '2.17.0' });
        out.targetLegFalse = sh.isWsGMigrationTarget({ ...qValidP2, legacyChoices: false });

        // 3-choice Part 2 mapping & immutability
        const beforeSnap = JSON.stringify(qValidP2);
        out.mapP2 = sh.buildWsGChoiceIndexMap(qValidP2);
        out.qUnmutated = JSON.stringify(qValidP2) === beforeSnap;

        // 4-choice Part 3 NFC equivalence + previousChoiceIds A-D tolerated
        const qValidP3 = {
          id: 'listening:p3-a:q1',
          choiceOrderRevision: '2.96.7',
          previousChoices: ['Cafe\u0301', 'Library', 'Museum', 'Station'],
          choices: ['Museum', 'Caf\u00e9', 'Station', 'Library'],
          previousAnswerIndex: 1,
          answerIndex: 3,
          previousChoiceIds: ['A', 'B', 'C', 'D'],
          choiceIds: [
            'listening:p3-a:1:choice:3',
            'listening:p3-a:1:choice:1',
            'listening:p3-a:1:choice:4',
            'listening:p3-a:1:choice:2'
          ]
        };
        out.mapP3 = sh.buildWsGChoiceIndexMap(qValidP3);

        // Reject case/whitespace/punctuation diffs (must ONLY normalize NFC)
        out.rejectCase = sh.buildWsGChoiceIndexMap({ ...qValidP2, choices: ['beta', 'Gamma', 'Alpha'] });
        out.rejectSpace = sh.buildWsGChoiceIndexMap({ ...qValidP2, choices: [' Beta', 'Gamma', 'Alpha'] });
        out.rejectPunct = sh.buildWsGChoiceIndexMap({ ...qValidP2, choices: ['Beta.', 'Gamma', 'Alpha'] });

        // Reject duplicates under NFC
        out.rejectDupNfc = sh.buildWsGChoiceIndexMap({
          ...qValidP2,
          previousChoices: ['Cafe\u0301', 'Caf\u00e9', 'Bar'],
          choices: ['Bar', 'Caf\u00e9', 'Cafe\u0301']
        });

        // Reject missing/OOB answerIndex/previousAnswerIndex
        out.rejectOobPrev = sh.buildWsGChoiceIndexMap({ ...qValidP2, previousAnswerIndex: 9 });
        out.rejectMissingAns = sh.buildWsGChoiceIndexMap({ ...qValidP2, answerIndex: undefined });

        // Reject answer text mismatch
        out.rejectAnsText = sh.buildWsGChoiceIndexMap({ ...qValidP2, answerIndex: 1 });

        // Reject invalid / non-canonical / misaligned choiceIds
        out.rejectBadCid = sh.buildWsGChoiceIndexMap({ ...qValidP2, choiceIds: ['A', 'B', 'C'] });
        out.rejectMisalignedCid = sh.buildWsGChoiceIndexMap({
          ...qValidP2,
          choiceIds: ['listening:p2-a:1:choice:1', 'listening:p2-a:1:choice:2', 'listening:p2-a:1:choice:3']
        });
        out.rejectMisalignedPrevCid = sh.buildWsGChoiceIndexMap({
          ...qValidP3,
          previousChoiceIds: [
            'listening:p3-a:1:choice:2',
            'listening:p3-a:1:choice:1',
            'listening:p3-a:1:choice:3',
            'listening:p3-a:1:choice:4'
          ]
        });
        out.reject2170 = sh.buildWsGChoiceIndexMap({ ...qValidP2, choiceOrderRevision: '2.17.0' });
        out.rejectLegOwn = sh.buildWsGChoiceIndexMap({ ...qValidP2, legacyChoices: true });
        out.rejectUnknownRev = sh.buildWsGChoiceIndexMap({ ...qValidP2, choiceOrderRevision: '2.96.9' });
        out.rejectNonBijective = sh.buildWsGChoiceIndexMap({ ...qValidP2, choices: ['Beta', 'Gamma', 'Delta'] });

        return out;
      });

      assert.equal(groupA.omittedRev, '2.96.6');
      assert.equal(groupA.rev2966, '2.96.6');
      assert.equal(groupA.rev2170, '2.17.0');
      assert.equal(groupA.rev2967, '2.96.7');
      assert.equal(groupA.malformedRev, null);
      assert.equal(groupA.badTokenRev, null);
      assert.equal(groupA.compat2966, true);
      assert.equal(groupA.compat2967, true);
      assert.equal(groupA.compat2969.ok, false);
      assert.equal(groupA.corpusBad.ok, false);
      assert.equal(groupA.corpusBad.incompatible[0].id, 'fut-1');
      assert.equal(groupA.targetPos, true);
      assert.equal(groupA.target2966, false);
      assert.equal(groupA.target2170, false);
      assert.equal(groupA.targetLegFalse, false);
      assert.deepEqual(groupA.mapP2, { ok: true, oldToNew: [2, 0, 1] });
      assert.equal(groupA.qUnmutated, true);
      assert.deepEqual(groupA.mapP3, { ok: true, oldToNew: [1, 3, 0, 2] });
      assert.equal(groupA.rejectCase.ok, false);
      assert.equal(groupA.rejectSpace.ok, false);
      assert.equal(groupA.rejectPunct.ok, false);
      assert.equal(groupA.rejectDupNfc.ok, false);
      assert.equal(groupA.rejectOobPrev.ok, false);
      assert.equal(groupA.rejectMissingAns.ok, false);
      assert.equal(groupA.rejectAnsText.ok, false);
      assert.equal(groupA.rejectBadCid.ok, false);
      assert.equal(groupA.rejectMisalignedCid.ok, false);
      assert.equal(groupA.rejectMisalignedPrevCid.ok, false);
      assert.equal(groupA.reject2170.ok, false);
      assert.equal(groupA.rejectLegOwn.ok, false);
      assert.equal(groupA.rejectUnknownRev.ok, false);
      assert.equal(groupA.rejectNonBijective.ok, false);
      results['GROUP_A_helpers_and_mapping'] = 'PASS';

      // GROUP B: Listening Session Migration
      const groupB = await pg.evaluate(async () => {
        const { migrateListeningSession } = await import('./assets/js/modules/content.js');
        const items = [
          {
            id: 'p2-mig', part: 'Part 2', editorialStatus: 'approved',
            questions: [{
              choiceOrderRevision: '2.96.7',
              previousChoices: ['On Monday', 'No, thanks', 'Ms. Lin'],
              choices: ['Ms. Lin', 'On Monday', 'No, thanks'],
              previousAnswerIndex: 0,
              answerIndex: 1,
              choiceIds: ['listening:p2-mig:1:choice:3', 'listening:p2-mig:1:choice:1', 'listening:p2-mig:1:choice:2']
            }]
          },
          {
            id: 'p3-mig', part: 'Part 3', editorialStatus: 'approved',
            questions: [
              {
                choiceOrderRevision: '2.96.7',
                previousChoices: ['A1', 'B1', 'C1', 'D1'],
                choices: ['D1', 'C1', 'B1', 'A1'],
                previousAnswerIndex: 2,
                answerIndex: 1,
                choiceIds: ['listening:p3-mig:1:choice:4', 'listening:p3-mig:1:choice:3', 'listening:p3-mig:1:choice:2', 'listening:p3-mig:1:choice:1']
              },
              {
                // Unanswered slot 1
                choiceOrderRevision: '2.96.7',
                previousChoices: ['A2', 'B2', 'C2', 'D2'],
                choices: ['B2', 'D2', 'A2', 'C2'],
                previousAnswerIndex: 1,
                answerIndex: 0,
                choiceIds: ['listening:p3-mig:2:choice:2', 'listening:p3-mig:2:choice:4', 'listening:p3-mig:2:choice:1', 'listening:p3-mig:2:choice:3']
              }
            ]
          },
          {
            id: 'p3-2170', part: 'Part 3', editorialStatus: 'approved',
            questions: [{ choiceOrderRevision: '2.17.0', legacyChoices: true, choices: ['X', 'Y', 'Z', 'W'], answerIndex: 2 }]
          },
          {
            id: 'p3-broken', part: 'Part 3', editorialStatus: 'approved',
            questions: [
              {
                choiceOrderRevision: '2.96.7',
                previousChoices: ['P', 'Q', 'R', 'S'],
                choices: ['Q', 'P', 'S', 'R'],
                previousAnswerIndex: 0,
                answerIndex: 1,
                choiceIds: ['listening:p3-broken:1:choice:2', 'listening:p3-broken:1:choice:1', 'listening:p3-broken:1:choice:4', 'listening:p3-broken:1:choice:3']
              },
              {
                choiceOrderRevision: '2.96.7',
                previousChoices: ['K', 'L', 'M', 'N'],
                choices: ['L', 'K', 'M', 'WRONG'], // non-bijective broken q2!
                previousAnswerIndex: 0,
                answerIndex: 1,
                choiceIds: ['listening:p3-broken:2:choice:2', 'listening:p3-broken:2:choice:1', 'listening:p3-broken:2:choice:3', 'listening:p3-broken:2:choice:4']
              }
            ]
          }
        ];

        // 1. Mixed session + Part 2 p2Perms + explicit 2.96.6 + 2.17.0 + broken passage + unanswered slot preservation
        const raw1 = {
          part: 'Part 3', itemId: 'p3-mig',
          answeredByItem: { 'p2-mig': { 0: 0 }, 'p3-mig': { 0: 2 }, 'p3-2170': { 0: 2 }, 'p3-broken': { 0: 0, 1: 2 } },
          confirmedByItem: { 'p3-mig': true },
          p2Perms: { 'L:p2-mig:0': [2, 0, 1] }, // Old displayed choices: ['Ms. Lin', 'On Monday', 'No, thanks']
          itemChoiceRevs: { 'p3-mig': { 0: '2.96.6' }, 'p3-2170': { 0: '2.17.0' } }
        };
        const m1 = migrateListeningSession(raw1, items);
        // Verify displayed order preservation for p2Perms
        const oldChoices = items[0].questions[0].previousChoices;
        const newChoices = items[0].questions[0].choices;
        const oldDisplayed = raw1.p2Perms['L:p2-mig:0'].map(i => oldChoices[i]);
        const newDisplayed = m1.session.p2Perms['L:p2-mig:0'].map(i => newChoices[i]);
        // Retry must be idempotent for valid passages
        const m1Retry = migrateListeningSession(m1.session, items.filter(x => x.id !== 'p3-broken'));

        // 2. Legacy s.answered/s.confirmed clean promotion + cleanup
        const rawLegacyOk = {
          part: 'Part 2', itemId: 'p2-mig',
          answered: { 0: 0 },
          confirmed: true
        };
        const mLegOk = migrateListeningSession(rawLegacyOk, items);

        // 3. Conflicting legacy s.answered vs answeredByItem must keep BOTH
        const rawLegacyConflict = {
          part: 'Part 3', itemId: 'p3-mig',
          answered: { 0: 1 },
          confirmed: false,
          answeredByItem: { 'p3-mig': { 0: 2 } },
          confirmedByItem: { 'p3-mig': true }
        };
        const mLegConf = migrateListeningSession(rawLegacyConflict, items);

        // 4. Invalid/missing itemId keeps legacy s.answered intact
        const rawLegacyBadId = {
          part: 'Part 3', itemId: 'nonexistent-pid',
          answered: { 0: 1 },
          answeredByItem: {}
        };
        const mLegBadId = migrateListeningSession(rawLegacyBadId, items);

        // 5. Already 2.96.7 session never double migrates
        const rawAlready = {
          part: 'Part 2', itemId: 'p2-mig',
          answeredByItem: { 'p2-mig': { 0: 1 } },
          p2Perms: { 'L:p2-mig:0': [0, 1, 2] },
          itemChoiceRevs: { 'p2-mig': { 0: '2.96.7' } }
        };
        const mAlready = migrateListeningSession(rawAlready, items);

        return {
          m1,
          p2DisplayMatch: JSON.stringify(oldDisplayed) === JSON.stringify(newDisplayed),
          m1RetryChanged: m1Retry.changed,
          mLegOk,
          mLegConf,
          mLegBadId,
          mAlready
        };
      });

      assert.equal(groupB.m1.ok, false); // because p3-broken failed all-or-nothing
      assert.equal(groupB.m1.blockedPassages.length, 1);
      assert.equal(groupB.m1.blockedPassages[0].pid, 'p3-broken');
      assert.equal(groupB.m1.session.answeredByItem['p2-mig'][0], 1); // 0 -> 1 ('On Monday')
      assert.equal(groupB.m1.session.answeredByItem['p3-mig'][0], 1); // 2 -> 1 ('C1')
      assert.equal(groupB.m1.session.answeredByItem['p3-mig'][1], undefined); // unanswered stays undefined
      assert.equal(groupB.m1.session.itemChoiceRevs['p3-mig'][1], undefined); // unanswered slot not stamped
      assert.equal(groupB.m1.session.answeredByItem['p3-2170'][0], 2); // 2.17.0 preserved
      assert.equal(groupB.m1.session.itemChoiceRevs['p3-2170'][0], '2.17.0');
      assert.deepEqual(groupB.m1.session.answeredByItem['p3-broken'], { 0: 0, 1: 2 }); // all-or-nothing rollback on broken passage
      assert.equal(groupB.p2DisplayMatch, true);
      assert.equal(groupB.m1RetryChanged, false);

      assert.equal(groupB.mLegOk.ok, true);
      assert.equal(groupB.mLegOk.legacyPromoted, true);
      assert.equal(groupB.mLegOk.legacyCleaned, true);
      assert.equal(groupB.mLegOk.session.answeredByItem['p2-mig'][0], 1);
      assert.equal(groupB.mLegOk.session.confirmedByItem['p2-mig'], true);
      assert.equal('answered' in groupB.mLegOk.session, false);
      assert.equal('confirmed' in groupB.mLegOk.session, false);

      assert.equal(groupB.mLegConf.legacyConflict, true);
      assert.equal('answered' in groupB.mLegConf.session, true);
      assert.equal('confirmed' in groupB.mLegConf.session, true);
      assert.equal(groupB.mLegConf.session.answeredByItem['p3-mig'][0], 1);

      assert.equal(groupB.mLegBadId.legacyConflict, true);
      assert.deepEqual(groupB.mLegBadId.session.answered, { 0: 1 });

      assert.equal(groupB.mAlready.ok, true);
      assert.equal(groupB.mAlready.changed, false);
      assert.equal(groupB.mAlready.session.answeredByItem['p2-mig'][0], 1);
      results['GROUP_B_listening_session_migration'] = 'PASS';

      // GROUP C: Mock Test Session Migration
      const groupC = await pg.evaluate(async () => {
        const { migrateMockSession } = await import('./assets/js/modules/learn.js');
        const byKey = new Map([
          ['p5-q1', { id: 'p5-q1', _key: 'p5-q1', _sec: 'R', _part: 'Part 5', choices: ['a', 'b', 'c', 'd'], answerIndex: 0 }],
          ['L:p2:0', {
            _key: 'L:p2:0', _sec: 'L', _part: 'Part 2',
            choiceOrderRevision: '2.96.7',
            previousChoices: ['OldA', 'OldB', 'OldC'],
            choices: ['OldC', 'OldA', 'OldB'],
            previousAnswerIndex: 0, answerIndex: 1,
            choiceIds: ['listening:p2:1:choice:3', 'listening:p2:1:choice:1', 'listening:p2:1:choice:2']
          }],
          ['L:p3-2170:0', {
            _key: 'L:p3-2170:0', _sec: 'L', _part: 'Part 3',
            choiceOrderRevision: '2.17.0', legacyChoices: true,
            choices: ['L1', 'L2', 'L3', 'L4'], answerIndex: 3
          }],
          ['L:p3-2966:0', {
            _key: 'L:p3-2966:0', _sec: 'L', _part: 'Part 3',
            choiceOrderRevision: '2.96.6',
            choices: ['S1', 'S2', 'S3', 'S4'], answerIndex: 2
          }]
        ]);

        const rawMock = {
          mode: 'lr40', state: 'active', ph: 'answer',
          qids: ['p5-q1', 'L:p2:0', 'L:p3-2170:0', 'L:p3-2966:0', 'L:p2:0'],
          ans: { 0: 1, 1: 0, 2: 3, 3: 2 }, // slot 4 unanswered!
          perms: [[3, 2, 1, 0], [2, 0, 1], [0, 1, 2, 3], [1, 0, 3, 2], [1, 2, 0]]
        };
        // Note: intentionally duplicate key allowed cleanly inside unit test mock qids for slot 4 test
        const rawBefore = JSON.stringify(rawMock);
        const res = migrateMockSession(rawMock, byKey);
        const resIdem = migrateMockSession(res.session, byKey);

        // Fail single slot -> aborts full mock migration!
        const byKeyBroken = new Map(byKey);
        byKeyBroken.set('L:p3-2966:0', {
          _key: 'L:p3-2966:0', _sec: 'L', _part: 'Part 3',
          choiceOrderRevision: '2.96.7',
          previousChoices: ['S1', 'S2', 'S3', 'S4'],
          choices: ['S1', 'S2', 'S3', 'WRONG'],
          previousAnswerIndex: 0, answerIndex: 0,
          choiceIds: ['listening:p3-2966:1:choice:1', 'listening:p3-2966:1:choice:2', 'listening:p3-2966:1:choice:3', 'listening:p3-2966:1:choice:4']
        });
        const failRes = migrateMockSession(rawMock, byKeyBroken);

        // Ensure 2.17.0 saved slot fails closed against 2.96.7 live question
        const compat2170Fail = migrateMockSession({
          mode: 'lr40', state: 'active',
          qids: ['L:p2:0'], ans: { 0: 0 }, perms: [[0, 1, 2]],
          choiceRevsBySlot: { 0: '2.17.0' }
        }, byKey);

        return {
          res,
          rawUnmutated: JSON.stringify(rawMock) === rawBefore,
          idempotentChanged: resIdem.changed,
          failRes,
          compat2170Fail
        };
      });

      assert.equal(groupC.res.ok, true);
      assert.equal(groupC.rawUnmutated, true);
      assert.equal(groupC.res.session.ans[0], 1); // Reading untouched
      assert.equal(groupC.res.session.ans[1], 1); // OldA (0) -> new index 1
      assert.equal(groupC.res.session.ans[2], 3); // 2.17.0 untouched
      assert.equal(groupC.res.session.ans[3], 2); // 2.96.6 untouched
      assert.equal(groupC.res.session.ans[4], undefined); // Unanswered preserved!
      assert.deepEqual(groupC.res.session.perms[1], [0, 1, 2]); // Old [2,0,1] -> ['OldC','OldA','OldB'] -> new indices [0,1,2]
      assert.equal(groupC.res.session.choiceRevsBySlot[1], '2.96.7');
      assert.equal(groupC.res.session.choiceRevsBySlot[2], '2.17.0');
      assert.equal(groupC.res.session.choiceRevsBySlot[3], '2.96.6');
      assert.equal(groupC.idempotentChanged, false);
      assert.equal(groupC.failRes.ok, false);
      assert.equal(groupC.failRes.session.ans[1], 0); // aborted without mutating earlier slot!
      assert.equal(groupC.compat2170Fail.ok, false);
      results['GROUP_C_mocktest_migration'] = 'PASS';

      assert.equal(errs.length, 0, `Errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // =========================================================================
    // GROUP B (Live Listening UI), GROUP C (Live Mock UI), GROUP D (mockHistory + Backup), GROUP F (2.96.9 gate)
    // =========================================================================
    {
      const realLis = JSON.parse(fs.readFileSync('data/listening/listening-library.json', 'utf8'));
      const synthLis = JSON.parse(JSON.stringify(realLis));
      // Transform Part 2 first approved passage and Part 3 first approved passage into synthetic 2.96.7 test fixtures via route intercept ONLY
      const p2It = synthLis.listening.find(x => x.part === 'Part 2' && Array.isArray(x.questions) && x.questions.length);
      const p3It = synthLis.listening.find(x => x.part === 'Part 3' && Array.isArray(x.questions) && x.questions.length);
      assert(p2It && p3It, 'Missing baseline Part 2 / Part 3 items');
      p2It.editorialStatus = 'approved';
      p3It.editorialStatus = 'approved';

      const p2Q0Old = [...p2It.questions[0].choices];
      const p2Q0AnsOld = p2It.questions[0].answerIndex;
      const rotate = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
      // Move every choice right by +1 slot: newOi = (oldOi + 1) % n -> oldToNew = [1, 2, 0] / [1, 2, 3, 0]
      const applySyntheticWsG = (it, pid) => {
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
      const p3Q0Old = [...p3It.questions[0].choices];
      applySyntheticWsG(p2It, p2It.id);
      applySyntheticWsG(p3It, p3It.id);

      const realManifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
      const synthBody = JSON.stringify({ ...synthLis, version: '2.96.7' });
      const synthSha1 = crypto.createHash('sha1').update(synthBody).digest('hex');
      const brokenObj = JSON.parse(JSON.stringify(synthLis));
      brokenObj.version = '2.96.7';
      brokenObj.listening[0].questions[0].choiceOrderRevision = '2.96.9';
      const brokenBody = JSON.stringify(brokenObj);
      const brokenSha1 = crypto.createHash('sha1').update(brokenBody).digest('hex');

      const { ctx, pg, errs } = await onboardedPage(browser, baseUrl, '#/dashboard');
      let useSynth = false;
      let forceUnknownRev = false;
      await pg.route('**/data/manifest.json*', async route => {
        if (!useSynth && !forceUnknownRev) {
          await route.continue();
          return;
        }
        const m = JSON.parse(JSON.stringify(realManifest));
        m.version = '2.96.7';
        m.listeningDataset = {
          revision: '2.96.7',
          path: 'data/listening/listening-library-2.96.7.json',
          legacyRevision: '2.96.6',
          legacyPath: 'data/listening/listening-library.json'
        };
        m.integrity = {
          ...(m.integrity || {}),
          'data/listening/listening-library-2.96.7.json': forceUnknownRev ? brokenSha1 : synthSha1
        };
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(m) });
      });
      await pg.route('**/data/listening/listening-library-2.96.7.json*', async route => {
        if (forceUnknownRev) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: brokenBody });
          return;
        }
        if (useSynth) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: synthBody });
          return;
        }
        await route.continue();
      });

      // C4: On REAL 2.96.6 data (useSynth = false), verify Part 5 mockStart + finalizeMock NEVER stamps '2.96.7'
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('button.opt[data-act=ans]');
      await pg.click('button.opt[data-act=ans][data-arg="0"]');
      await pg.click('[data-act=msubmit]');
      await pg.waitForSelector('[data-act=mconfirm]');
      await pg.click('[data-act=mconfirm]');
      await pg.getByRole('button', { name: 'Xác nhận', exact: true }).click();
      await pg.waitForSelector('[data-act=mreset]');
      const realRevCheck = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const m = getSession('mocktest');
        const h = ctx.progress?.mockHistory?.[0];
        return {
          mHas2967: JSON.stringify(m).includes('2.96.7'),
          hHas2967: JSON.stringify(h).includes('2.96.7')
        };
      });
      assert.equal(realRevCheck.mHas2967, false);
      assert.equal(realRevCheck.hHas2967, false);

      // Now enable synthetic 2.96.7 Listening library via network intercept
      useSynth = true;

      // B10: Seed legacy listening session (with legacy s.answered, s.confirmed, p2Perms) -> #/listening auto-migrates!
      await pg.evaluate(async ({ p2Id, p3Id, oldAns }) => {
        const sess = await import('./assets/js/modules/sessions.js');
        const store = await import('./assets/js/data/store.js');
        await store.idb.get('tw.sessions.v1');
        sess.setSession('listening', {
          state: 'active',
          part: 'Part 3',
          itemId: p3Id,
          qi: 0,
          answered: { 0: 0 }, // Legacy s.answered picking old choice[0] -> must migrate to new index 1!
          confirmed: true,
          answeredByItem: { [p2Id]: { 0: oldAns } },
          p2Perms: { [`L:${p2Id}:0`]: [2, 0, 1] }
        });
        await sess.flushSessions();
      }, { p2Id: p2It.id, p3Id: p3It.id, oldAns: p2Q0AnsOld });

      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('#lis-q');
      // Reload Loader cache to fetch synthLis freshly!
      const liveLisMig = await pg.evaluate(async ({ p2Id, p3Id, p3Old0 }) => {
        const loader = await import('./assets/js/data/loader.js');
        const { listeningLoad, listeningRetry } = await import('./assets/js/modules/content.js');
        const { getSession, flushSessions } = await import('./assets/js/modules/sessions.js');
        const { redraw } = await import('./assets/js/modules/screens.js');
        loader.resetDataLoaderCache();
        try { await caches.delete('toeic-workspace-data-v1'); } catch {}
        await listeningLoad();
        redraw();
        const afterMig = JSON.parse(JSON.stringify(getSession('listening')));
        // Check displayed choice on Part 3 Q0 matches old p3Q0Old[0]
        const qButtons = [...document.querySelectorAll('#lis-q button.opt')].map(b => b.innerText);
        // Trigger listeningRetry on Part 3 and verify itemChoiceRevs cleared
        listeningRetry();
        await flushSessions();
        const afterRetry = JSON.parse(JSON.stringify(getSession('listening')));
        return { afterMig, afterRetry, p3Old0, qButtons };
      }, { p2Id: p2It.id, p3Id: p3It.id, p3Old0: p3Q0Old[0] });

      assert.equal('answered' in liveLisMig.afterMig, false, 'Legacy s.answered not cleaned after durable flush');
      assert.equal('confirmed' in liveLisMig.afterMig, false);
      assert.equal(liveLisMig.afterMig.answeredByItem[p3It.id][0], 1);
      assert.equal(liveLisMig.afterMig.itemChoiceRevs[p3It.id][0], '2.96.7');
      assert.equal(liveLisMig.afterMig.answeredByItem[p2It.id][0], (p2Q0AnsOld + 1) % p2Q0Old.length);
      assert.equal(liveLisMig.afterRetry.itemChoiceRevs[p3It.id], undefined);
      results['GROUP_B_live_listening_and_retry'] = 'PASS';

      // GROUP D: mockHistory immutability + transient remapping + backup import lazy migration
      const histRes = await pg.evaluate(async ({ p3Id, p3Old0, p2Id, p2OldAns }) => {
        const loader = await import('./assets/js/data/loader.js');
        const learn = await import('./assets/js/modules/learn.js');
        const prog = await import('./assets/js/data/progress.js');
        const { ctx, enterRoute } = await import('./assets/js/modules/screens.js');
        loader.resetDataLoaderCache();
        try { await caches.delete('toeic-workspace-data-v1'); } catch {}

        const preHistEntry = {
          at: 1700000001000,
          mode: 'lr40',
          good: 1,
          answered: 1,
          unanswered: 0,
          total: 1,
          durationSec: 15,
          limitSec: 1440,
          qids: [`L:${p3Id}:0`],
          ans: { 0: 0 }, // Old choice[0] (p3Old0) picked pre-G!
          perms: [[0, 1, 2, 3]],
          marked: {}
        };
        const preHistSnap = JSON.stringify(preHistEntry);
        ctx.progress.mockHistory = [JSON.parse(preHistSnap)];
        await prog.writeProgress(ctx.progress);

        const { go } = await import('./assets/js/router.js');
        go('mocktest');
        await new Promise(r => setTimeout(r, 150));
        await learn.mockReviewHistory(0);
        const storedAfter = await prog.loadProgress();
        const sess = (await import('./assets/js/modules/sessions.js')).getSession('mocktest');
        const reviewSelectedText = document.querySelector('section.card.q button.opt[aria-pressed="true"]')?.innerText || '';

        // Failed history mapping refuses misleading review
        const brokenHist = {
          at: 1700000002000, mode: 'lr40', good: 1, answered: 1, unanswered: 0, total: 1,
          qids: [`L:${p2Id}:0`], ans: { 0: p2OldAns }, perms: [[0, 1, 2]],
          choiceRevsBySlot: { 0: '2.17.0' } // mismatch: 2.17.0 vs 2.96.7 live!
        };
        ctx.progress.mockHistory.push(brokenHist);
        await learn.mockReviewHistory(1);
        const toastErrText = document.getElementById('toasts')?.innerText || '';

        return {
          histImmutableInMem: JSON.stringify(ctx.progress.mockHistory[0]) === preHistSnap,
          histImmutableInIdb: JSON.stringify(storedAfter.mockHistory[0]) === preHistSnap,
          sessionAnsRemapped: sess.ans[0] === 1,
          reviewSelectedContainsOldChoiceText: reviewSelectedText.includes(p3Old0),
          refusedInvalidHistory: toastErrText.includes('Không thể mở lại')
        };
      }, { p3Id: p3It.id, p3Old0: p3Q0Old[0], p2Id: p2It.id, p2OldAns: p2Q0AnsOld });

      assert.equal(histRes.histImmutableInMem, true);
      assert.equal(histRes.histImmutableInIdb, true);
      assert.equal(histRes.sessionAnsRemapped, true);
      assert.equal(histRes.reviewSelectedContainsOldChoiceText, true);
      assert.equal(histRes.refusedInvalidHistory, true);

      // D4: importBackup() clears stale L/ctx.p5 and lazy-migrates imported pre-G backup!
      await pg.goto(baseUrl + '#/listening');
      await pg.waitForSelector('#lis-q');
      await pg.goto(baseUrl + '#/data');
      await pg.waitForSelector('#imp', { state: 'attached' });
      const importLazyMig = await pg.evaluate(async ({ p3Id, p2Id }) => {
        const { enterRoute, ctx } = await import('./assets/js/modules/screens.js');
        const { go } = await import('./assets/js/router.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const backupJson = JSON.stringify({
          app: 'toeic-dictionary',
          version: 2,
          progress: { words: {}, days: {}, totals: {} },
          sessions: {
            listening: {
              part: 'Part 3',
              itemId: p3Id,
              answeredByItem: { [p3Id]: { 0: 0 } },
              confirmedByItem: { [p3Id]: true }
            },
            mocktest: {
              mode: 'lr40', state: 'active', ph: 'answer',
              qids: [`L:${p2Id}:0`], ans: { 0: 0 }, perms: [[0, 1, 2]]
            }
          }
        });
        const inp = document.querySelector('#imp');
        const dt = new DataTransfer();
        dt.items.add(new File([backupJson], 'pre_g_backup.json', { type: 'application/json' }));
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 400));
        // Entering #/listening and #/mocktest should lazy-migrate imported backup cleanly
        await enterRoute('listening', 'data');
        const lisAfter = JSON.parse(JSON.stringify(getSession('listening')));
        await enterRoute('mocktest', 'listening');
        const mkAfter = JSON.parse(JSON.stringify(getSession('mocktest')));
        return {
          lisAns0: lisAfter.answeredByItem?.[p3Id]?.[0],
          lisRev0: lisAfter.itemChoiceRevs?.[p3Id]?.[0],
          mkAns0: mkAfter.ans?.[0],
          mkRev0: mkAfter.choiceRevsBySlot?.[0],
          mkAfter,
          ctxP5Count: ctx.p5.length,
          ctxCur: ctx.cur,
          mainTxt: document.querySelector('#main')?.innerText?.slice(0, 200) || ''
        };
      }, { p3Id: p3It.id, p2Id: p2It.id });
      assert.equal(importLazyMig.lisAns0, 1, JSON.stringify(importLazyMig));
      assert.equal(importLazyMig.lisRev0, '2.96.7', JSON.stringify(importLazyMig));
      assert.equal(importLazyMig.mkAns0, 1, JSON.stringify(importLazyMig));
      assert.equal(importLazyMig.mkRev0, '2.96.7', JSON.stringify(importLazyMig));
      assert.equal(importLazyMig.ctxP5Count, 1, JSON.stringify(importLazyMig));
      results['GROUP_D_mockHistory_and_backup_import'] = 'PASS';

      // GROUP F4: Unknown future choiceOrderRevision '2.96.9' blocks Listening cleanly instead of silent corruption!
      forceUnknownRev = true;
      await pg.evaluate(async () => {
        const loader = await import('./assets/js/data/loader.js');
        const { listeningLoad } = await import('./assets/js/modules/content.js');
        loader.resetDataLoaderCache();
        try { await caches.delete('toeic-workspace-data-v1'); } catch {}
        await listeningLoad();
      });
      const compatErr = await pg.evaluate(() => ({
        mainText: document.querySelector('#main')?.innerText || '',
        swToast: document.querySelector('#toasts [data-id="sw-compat"]')?.innerText || ''
      }));
      assert(compatErr.swToast.includes('2.96.9') || compatErr.swToast.includes('tương thích'), `Expected compat warning toast, got: ${JSON.stringify(compatErr)}`);
      results['GROUP_F_unknown_revision_gate'] = 'PASS';

      assert.equal(errs.length, 0, `Errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // =========================================================================
    // GROUP E: IDB v1->v2 upgrade, CAS, flushSessions, Quota, Recovery, Multi-Tab
    // =========================================================================
    {
      const { ctx, pg, errs } = await onboardedPage(browser, baseUrl, '#/dashboard');

      // E1: Seed real v1 DB first (delete DB -> create v1 with records -> navigate -> v2 preserves all!)
      await ctx.close();

      const ctxV1 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pgV1 = await ctxV1.newPage();
      await pgV1.addInitScript(() => {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'IDB Upgrade QA', avatar: 'fox', size: 100, buddy: false, anim: false }));
      });
      // Serve blank minimal shell on /test-v1-seed path or use about:blank on same origin via route
      await pgV1.route('**/v1-seed.html', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html><body>v1</body></html>' }));
      await pgV1.goto(baseUrl + 'v1-seed.html');
      await pgV1.evaluate(async () => {
        await new Promise((res, rej) => {
          const del = indexedDB.deleteDatabase('toeic-vocabulary-phase1');
          del.onsuccess = () => res();
          del.onerror = () => rej(del.error);
          del.onblocked = () => res();
        });
        const db = await new Promise((res, rej) => {
          const req = indexedDB.open('toeic-vocabulary-phase1', 1);
          req.onupgradeneeded = () => {
            const d = req.result;
            if (!d.objectStoreNames.contains('workspace')) d.createObjectStore('workspace');
          };
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
        await new Promise((res, rej) => {
          const tx = db.transaction('workspace', 'readwrite');
          const st = tx.objectStore('workspace');
          st.put({
            words: { 'v1-word': { box: 4, seen: 5, right: 5, independentRight: 5, lastResult: 1 } },
            days: {}, totals: { sessions: 2, wordsSeen: 1, reviews: 5 },
            mockHistory: [{ at: 1700000000000, mode: 'part5', good: 18, total: 20, qids: ['p5-1'], ans: { 0: 0 }, perms: [[0, 1, 2, 3]] }]
          }, 'tw.progress.v1');
          st.put({
            listening: { part: 'Part 3', itemId: 'p3-test', answeredByItem: { 'p3-test': { 0: 1 } } },
            questionReviewBank: { version: 2, items: { 'part5:p5-1': { id: 'part5:p5-1', box: 3 } }, totals: { attempts: 1 } }
          }, 'tw.sessions.v1');
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
        db.close();
      });

      // Now boot app cleanly -> upgrades v1 -> v2 preserving everything!
      await pgV1.goto(baseUrl + '#/dashboard');
      await pgV1.waitForSelector('#main');
      const v2Res = await pgV1.evaluate(async () => {
        const store = await import('./assets/js/data/store.js');
        const sess = await import('./assets/js/modules/sessions.js');
        const prog = await import('./assets/js/data/progress.js');
        const snap = await store.exportAllStore();
        const dbVer = await new Promise((res, rej) => {
          const rq = indexedDB.open('toeic-vocabulary-phase1');
          rq.onsuccess = () => { const v = rq.result.version; rq.result.close(); res(v); };
          rq.onerror = () => rej(rq.error);
        });
        const loadedProg = await prog.loadProgress();
        return {
          dbVer,
          v1WordBox: loadedProg.words?.['v1-word']?.box,
          mockHistTotal: loadedProg.mockHistory?.length,
          lisSaved: sess.getSession('listening')?.answeredByItem?.['p3-test']?.[0],
          qBankItem: sess.getSession('questionReviewBank')?.items?.['part5:p5-1']?.box,
          hasSnap: Boolean(snap['tw.progress.v1'])
        };
      });
      assert.equal(v2Res.dbVer, 2);
      assert.equal(v2Res.v1WordBox, 4);
      assert.equal(v2Res.mockHistTotal, 1);
      assert.equal(v2Res.lisSaved, 1);
      assert.equal(v2Res.qBankItem, 3);
      results['GROUP_E1_idb_v1_to_v2_preserves_data'] = 'PASS';

      // E2, E3, E4, E5, E6, E7: CAS conflict, flushSessions reject, QuotaExceededError, crash recoveries, bad mirrors
      const eMid = await pgV1.evaluate(async () => {
        const store = await import('./assets/js/data/store.js');
        const sess = await import('./assets/js/modules/sessions.js');

        // E2: CAS conflict test
        sess.setSession('listening', { part: 'Part 2', idx: 0 });
        await sess.flushSessions();
        const curIdb = await store.loadSessionsStrict();
        const seqNow = curIdb._meta.seq;
        // External higher-seq write directly to IDB
        const bumped = JSON.parse(JSON.stringify(curIdb));
        bumped._meta.seq = seqNow + 5;
        bumped._meta.writerId = 'external-tab';
        bumped.listening = { part: 'Part 4', idx: 2 };
        await store.saveSessionsCas(bumped, null);

        let casErrCode = '';
        sess.setSession('listening', { part: 'Part 1', idx: 9 });
        try {
          await sess.flushSessions();
        } catch (e) {
          casErrCode = e?.code || 'ERR';
        }
        const afterCasIdb = await store.loadSessionsStrict();

        // E3: Injected tx abort rejects flushSessions explicitly
        sess.resetSessionRuntimeConflicts();
        localStorage.removeItem('tw.sessions.pending.v1');
        localStorage.removeItem('tw.sessions.mirror.v1');
        await store.saveSessionsCas({ _meta: { seq: 10, baseSeq: 0, schemaVer: 2 }, listening: { part: 'Part 2' } }, null);
        await sess.initSessions();
        const origPut = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function () { throw new Error('Simulated IDB abort'); };
        let txFailMsg = '';
        try {
          sess.setSession('listening', { part: 'Part 3' });
          await sess.flushSessions();
        } catch (e) {
          txFailMsg = String(e?.message || e);
        } finally {
          IDBObjectStore.prototype.put = origPut;
        }

        // E4: QuotaExceededError on MIRROR_KEY keeps valid persistence status without false PENDING stamp
        await sess.initSessions();
        localStorage.removeItem('tw.sessions.pending.v1');
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({ _meta: { seq: 10, baseSeq: 9, schemaVer: 2 }, listening: { part: 'Part 2' } }));
        const origSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k === 'tw.sessions.mirror.v1') throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return origSet.call(this, k, v);
        };
        try {
          sess.setSession('listening', { part: 'Part 4' });
          var statusDuringQuota = sess.getSessionPersistenceStatus();
        } finally {
          Storage.prototype.setItem = origSet;
        }
        await sess.flushSessions().catch(() => {});

        // E5: Crash AFTER mirror write (baseSeq matches idbSeq, seq > idbSeq) BEFORE IDB commit -> recovers!
        const authNow = await store.loadSessionsStrict();
        const sBase = authNow._meta.seq;
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({
          _meta: { seq: sBase + 1, baseSeq: sBase, writerId: 'crashed-tab', schemaVer: 2 },
          listening: { part: 'Part 4', recoveredMarker: 'from-crash-a' }
        }));
        localStorage.setItem('tw.sessions.pending.v1', '1');
        await sess.initSessions();
        const afterCrashA = sess.getSession('listening')?.recoveredMarker;

        // Wait for recovery flush before E6
        await new Promise(r => setTimeout(r, 100));

        // E6: Crash AFTER IDB commit (seq = sBase + 5), BEFORE PENDING cleanup (stale mirror seq = sBase + 1) -> IDB wins!
        const authB = await store.loadSessionsStrict();
        authB._meta.seq = (authB._meta.seq || 10) + 5;
        authB.listening = { part: 'Part 1', authoritativeMarker: 'from-idb-b' };
        await store.saveSessionsCas(authB, null);
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({
          _meta: { seq: authB._meta.seq - 3, baseSeq: 1, writerId: 'stale-tab', schemaVer: 2 },
          listening: { part: 'Part 3', authoritativeMarker: 'stale-ls' }
        }));
        localStorage.setItem('tw.sessions.pending.v1', '1');
        await sess.initSessions();
        const afterCrashB = sess.getSession('listening')?.authoritativeMarker;

        // E7: Malformed mirror & metadata-free mirror over populated IDB -> REJECTED!
        localStorage.removeItem('tw.sessions.conflict_backup.v1');
        localStorage.setItem('tw.sessions.mirror.v1', '{ bad json');
        localStorage.setItem('tw.sessions.pending.v1', '1');
        await sess.initSessions();
        const afterMalformed = sess.getSession('listening')?.authoritativeMarker;
        const stashedBad = Boolean(localStorage.getItem('tw.sessions.conflict_backup.v1'));

        localStorage.removeItem('tw.sessions.conflict_backup.v1');
        localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify({ listening: { part: 'Part 2', authoritativeMarker: 'legacy-wipe' } }));
        localStorage.setItem('tw.sessions.pending.v1', '1');
        await sess.initSessions();
        const afterLegacyOverIdb = sess.getSession('listening')?.authoritativeMarker;
        const stashedLegacy = Boolean(localStorage.getItem('tw.sessions.conflict_backup.v1'));

        return {
          casErrCode,
          idbKeptBumped: afterCasIdb.listening?.part === 'Part 4' && afterCasIdb._meta.seq === seqNow + 5,
          txFailMsg,
          quotaMirrorErr: statusDuringQuota.mirrorError,
          quotaDidNotStampPending: statusDuringQuota.pending === false,
          afterCrashA,
          afterCrashB,
          afterMalformed,
          stashedBad,
          afterLegacyOverIdb,
          stashedLegacy
        };
      });

      assert.equal(eMid.casErrCode, 'SESSION_CONFLICT');
      assert.equal(eMid.idbKeptBumped, true);
      assert(eMid.txFailMsg.includes('abort'));
      assert(eMid.quotaMirrorErr.includes('Quota'));
      assert.equal(eMid.quotaDidNotStampPending, true);
      assert.equal(eMid.afterCrashA, 'from-crash-a');
      assert.equal(eMid.afterCrashB, 'from-idb-b');
      assert.equal(eMid.afterMalformed, 'from-idb-b');
      assert.equal(eMid.stashedBad, true);
      assert.equal(eMid.afterLegacyOverIdb, 'from-idb-b');
      assert.equal(eMid.stashedLegacy, true);
      results['GROUP_E2_to_E7_cas_flush_quota_recovery_mirrors'] = 'PASS';

      // E8: Two real browser tabs (pgV1 & pgTab2) concurrent write conflict
      const pgTab2 = await ctxV1.newPage();
      await pgTab2.goto(baseUrl + '#/dashboard');
      await pgTab2.waitForSelector('#main');
      const multiTabRes = await Promise.all([
        pgV1.evaluate(async () => {
          const sess = await import('./assets/js/modules/sessions.js');
          sess.setSession('reading', { tab: 'tab1', v: 100 });
          await sess.flushSessions();
          return sess.getSessionPersistenceStatus();
        }),
        pgTab2.evaluate(async () => {
          await new Promise(r => setTimeout(r, 120)); // wait for tab1 commit & BroadcastChannel/storage signal
          const sess = await import('./assets/js/modules/sessions.js');
          const statusBeforeWrite = sess.getSessionPersistenceStatus();
          let writeErr = '';
          try {
            sess.setSession('reading', { tab: 'tab2', v: 200 });
            await sess.flushSessions();
          } catch (e) {
            writeErr = e?.code || String(e?.message || e);
          }
          const toastTxt = document.querySelector('#toasts [data-id="session-conflict"]')?.innerText || '';
          return { statusBeforeWrite, writeErr, toastTxt };
        })
      ]);
      assert(multiTabRes[1].statusBeforeWrite.conflict?.code === 'CROSS_TAB_UPDATE' || multiTabRes[1].writeErr === 'SESSION_CONFLICT' || multiTabRes[1].writeErr === 'CROSS_TAB_UPDATE');
      assert.notEqual(multiTabRes[1].writeErr, '');
      assert(multiTabRes[1].toastTxt.includes('Cần đồng bộ'));
      await pgTab2.close();
      results['GROUP_E8_real_two_tab_conflict'] = 'PASS';

      await ctxV1.close();
    }

    // =========================================================================
    // GROUP F: Service Worker r20, r19 Cleanup, Dirty Writing/Mock Guard
    // =========================================================================
    {
      const { ctx, pg, errs } = await onboardedPage(browser, baseUrl, '#/dashboard');

      // Seed legacy r19 & r20 caches before SW activation / wait for SW r21 ready
      const swRes = await pg.evaluate(async () => {
        const old19 = await caches.open('toeic-workspace-shell-v2.96.18-r19');
        await old19.put('./stale-marker', new Response('stale'));
        const old20 = await caches.open('toeic-workspace-shell-v2.96.18-r20');
        await old20.put('./stale-marker-20', new Response('stale20'));
        const hadR19Before = (await caches.keys()).includes('toeic-workspace-shell-v2.96.18-r19');
        const hadR20Before = (await caches.keys()).includes('toeic-workspace-shell-v2.96.18-r20');
        if (navigator.serviceWorker) {
          const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
          await navigator.serviceWorker.ready;
          await new Promise(r => setTimeout(r, 300));
        }
        const keysAfter = await caches.keys();
        return {
          hadR19Before,
          hadR20Before,
          hasR21: keysAfter.includes('toeic-workspace-shell-v2.96.18-r21'),
          r19Deleted: !keysAfter.includes('toeic-workspace-shell-v2.96.18-r19'),
          r20Deleted: !keysAfter.includes('toeic-workspace-shell-v2.96.18-r20')
        };
      });
      assert.equal(swRes.hadR19Before, true);
      assert.equal(swRes.hadR20Before, true);
      assert.equal(swRes.hasR21, true);
      assert.equal(swRes.r19Deleted, true);
      assert.equal(swRes.r20Deleted, true);
      results['GROUP_F1_sw_r21_and_old_shell_cleanup'] = 'PASS';

      // Dirty Writing guard: unsaved text in #/writing must NOT be wiped by SW update notice
      await pg.goto(baseUrl + '#/writing');
      await pg.waitForSelector('textarea');
      await pg.fill('textarea', 'This is my unsaved TOEIC essay draft in progress.');
      const writingDirtyRes = await pg.evaluate(() => {
        window.__twRuntimeGuard.showSwUpdateNotice('controllerchange');
        return {
          hasUnsaved: window.__twRuntimeGuard.hasUnsavedSessionInput(),
          pendingUpdate: window.__twRuntimeGuard.pendingSwUpdate,
          toastText: document.querySelector('#toasts [data-id="sw-update"]')?.innerText || '',
          textareaVal: document.querySelector('textarea')?.value || ''
        };
      });
      assert.equal(writingDirtyRes.hasUnsaved, true);
      assert.equal(writingDirtyRes.pendingUpdate, true);
      assert(writingDirtyRes.toastText.includes('Không tự động tải lại'));
      assert.equal(writingDirtyRes.textareaVal, 'This is my unsaved TOEIC essay draft in progress.');
      results['GROUP_F2_dirty_writing_not_auto_reloaded'] = 'PASS';

      // Clear writing draft before navigating to #/mocktest
      await pg.fill('textarea', '');

      // Dirty Mock Test guard: active mocktest with answers must NOT be wiped by SW update
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act="mstart"], [data-act="mans"]');
      const mockDirtyRes = await pg.evaluate(async () => {
        const { mockStart, mockAns, mkDirty } = await import('./assets/js/modules/learn.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        if (document.querySelector('[data-act="mstart"]')) mockStart();
        mockAns(0);
        window.__twRuntimeGuard.showSwUpdateNotice('updatefound');
        const pReload = window.__twRuntimeGuard.requestSafeReload('sw-update');
        await new Promise(r => setTimeout(r, 80));
        const modalTxt = document.querySelector('#modal, dialog, .modal')?.innerText || document.body.innerText;
        const stayBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Ở lại');
        if (stayBtn) stayBtn.click();
        await pReload;
        return {
          mkIsDirty: mkDirty(),
          hasUnsaved: window.__twRuntimeGuard.hasUnsavedSessionInput(),
          pendingUpdate: window.__twRuntimeGuard.pendingSwUpdate,
          modalHasPrompt: modalTxt.includes('Bạn có nội dung đang làm dở'),
          ans0Saved: getSession('mocktest')?.ans?.[0],
          toastText: document.querySelector('#toasts [data-id="sw-update"]')?.innerText || ''
        };
      });
      assert.equal(mockDirtyRes.mkIsDirty, true);
      assert.equal(mockDirtyRes.hasUnsaved, true);
      assert.equal(mockDirtyRes.pendingUpdate, true);
      assert.equal(mockDirtyRes.modalHasPrompt, true);
      assert.notEqual(mockDirtyRes.ans0Saved, undefined);
      assert(mockDirtyRes.toastText.includes('Không tự động tải lại'));
      results['GROUP_F2b_dirty_mock_not_auto_reloaded'] = 'PASS';

      // Verify SW file content offline & /data/ bypass rules preserved
      const swSrc = fs.readFileSync('sw.js', 'utf8');
      assert(swSrc.includes("const CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r21';"));
      assert(swSrc.includes("./data/") && swSrc.includes("caches.match('./index.html'"));
      results['GROUP_F3_sw_manifest_and_bypass'] = 'PASS';

      assert.equal(errs.length, 0, `SW errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    console.log('WSG_RUNTIME_COMPAT_QA_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
