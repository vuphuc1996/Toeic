import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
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

async function run() {
  const { srv, baseUrl } = await startServer();
  let browser;
  const results = {};
  try {
    browser = await launchBrowser();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({ onboarded: true, learnerName: 'QA Tester', avatar: 'fox', size: 100, buddy: false, anim: false }));
    });
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e)));

    await pg.goto(baseUrl + '#/data');
    await pg.waitForSelector('[data-act=export]');

    // 1. store.js: exportAllStore single-tx + restoreAllStore replace + versionchange reset openP
    const storeRes = await pg.evaluate(async () => {
      const store = await import('./assets/js/data/store.js');
      await store.idb.set('test.k1', { a: 1 });
      await store.idb.set('test.k2', { b: 2 });
      const snap = await store.exportAllStore();
      await store.restoreAllStore({ 'test.k1': { a: 99 } }, { replace: true });
      const afterReplace = await store.exportAllStore();
      // Restore snapshot to test rollback
      await store.restoreAllStore(snap, { replace: true });
      const afterRollback = await store.exportAllStore();
      // Check keys and cleanup
      await store.idb.del('test.k1');
      await store.idb.del('test.k2');
      return {
        hadBoth: snap['test.k1']?.a === 1 && snap['test.k2']?.b === 2,
        replaceClearedK2: afterReplace['test.k1']?.a === 99 && afterReplace['test.k2'] === undefined,
        rollbackRestoredBoth: afterRollback['test.k1']?.a === 1 && afterRollback['test.k2']?.b === 2
      };
    });
    assert.equal(storeRes.hadBoth, true);
    assert.equal(storeRes.replaceClearedK2, true);
    assert.equal(storeRes.rollbackRestoredBoth, true);
    results['1_store_atomic_export_replace_rollback'] = 'PASS';

    // 2. importBackup schema rejection preserves existing IDB state
    const badBackupRes = await pg.evaluate(async () => {
      const prog = await import('./assets/js/data/progress.js');
      const { ctx } = await import('./assets/js/modules/screens.js');
      ctx.progress.words['keep-me'] = { box: 3, seen: 2, right: 2, independentRight: 2, lastResult: 1, due: Date.now() + 86400000 };
      await prog.writeProgress(ctx.progress);

      // Dispatch invalid backup file (corrupt words entry)
      const inp = document.querySelector('#imp');
      const badJson = JSON.stringify({ app: 'toeic-dictionary', version: 2, progress: { words: { bad: 'not-an-obj' }, days: {}, totals: {} } });
      const dt = new DataTransfer();
      dt.items.add(new File([badJson], 'bad.json', { type: 'application/json' }));
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 200));

      const after = await prog.loadProgress();
      return { kept: after.words?.['keep-me']?.box === 3 };
    });
    assert.equal(badBackupRes.kept, true, 'Invalid backup wiped or mutated existing progress!');
    results['2_import_rejects_invalid_schema_safely'] = 'PASS';

    // 3. REV-001: Hide Speak button before answering on vi2en/def2en/fill vocab items in Unified Review
    await pg.goto(baseUrl + '#/review');
    await pg.waitForSelector('#main');
    const revLeakRes = await pg.evaluate(async () => {
      const { setSession, states } = await import('./assets/js/modules/sessions.js');
      const { redraw } = await import('./assets/js/modules/screens.js');
      setSession('review', {
        state: states.ACTIVE,
        cursor: 0,
        answered: false,
        curInput: '',
        stats: { totalUnique: 2, completedKeys: [], firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongLabels: [], sourceWrongs: {} },
        queue: [
          {
            itemType: 'vocab', wordId: 'allergy-n', word: 'allergy', phonetic: '/ˈæl.ər.dʒi/',
            meaning: 'dị ứng', mode: 'fill', dir: 'fill', prompt: 'Điền từ tiếng Anh phù hợp:',
            mask: 'a _ _ _ _ _ y', choices: []
          },
          {
            itemType: 'vocab', wordId: 'audit-n', word: 'audit', phonetic: '/ˈɔː.dɪt/',
            meaning: 'kiểm toán', mode: 'abcd', dir: 'vi2en', prompt: 'Chọn từ tiếng Anh có nghĩa là: “kiểm toán”',
            choices: ['audit', 'budget', 'contract', 'deposit'], answerIndex: 0, perm: [0, 1, 2, 3]
          }
        ]
      });
      redraw();
      const fillPlayBefore = document.querySelectorAll('[data-act=rplay]').length;
      const fillPhonVisible = document.querySelector('#main')?.innerText.includes('/ˈæl.ər.dʒi/');

      // Switch cursor to vi2en
      const { getSession } = await import('./assets/js/modules/sessions.js');
      const r = getSession('review');
      r.cursor = 1;
      setSession('review', r);
      redraw();
      const vi2enPlayBefore = document.querySelectorAll('[data-act=rplay]').length;
      return { fillPlayBefore, fillPhonVisible, vi2enPlayBefore };
    });
    assert.equal(revLeakRes.fillPlayBefore, 0, 'Speak button leaked target word on fill item before answer!');
    assert.equal(revLeakRes.fillPhonVisible, false, 'Phonetic leaked target word on fill item before answer!');
    assert.equal(revLeakRes.vi2enPlayBefore, 0, 'Speak button leaked target word on vi2en item before answer!');
    results['3_rev001_no_pre_answer_audio_leak'] = 'PASS';

    // 4. ROAD-001: Interactive PRE-A1 Foundation tabs render real alphabet, listening, and reading data
    await pg.goto(baseUrl + '#/roadmap');
    await pg.waitForSelector('#main');
    await pg.click('[data-act=rtab][data-arg="Nền tảng PRE-A1"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('apple'), { timeout: 10000 });
    await pg.click('[data-act=fsub][data-arg="Nghe ngắn (36 bài)"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('A Name and a Classroom'), { timeout: 10000 });
    await pg.click('[data-act=fsub][data-arg="Đọc ngắn (23 bài)"]');
    await pg.waitForFunction(() => document.querySelector('#main')?.innerText.includes('A Name Card'), { timeout: 10000 });
    await pg.click('[data-act=fans] >> nth=0');
    await pg.waitForSelector('.chip.ok');
    results['4_road001_foundation_interactive_tabs'] = 'PASS';

    // 5. READ-001: Reading state persists across full reload
    await pg.goto(baseUrl + '#/reading');
    await pg.waitForSelector('#rd-q');
    await pg.click('[data-act=rdans] >> nth=0');
    await pg.waitForTimeout(200);
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#rd-q');
    const rdPersisted = await pg.evaluate(() => !!document.querySelector('#rd-q .opt.sel'));
    assert.equal(rdPersisted, true, 'Reading selected answer did not persist across reload!');
    results['5_read001_reading_session_persists'] = 'PASS';

    // 6. STOR-001: Real post-IDB failure rollback inside importBackup()
    await pg.goto(baseUrl + '#/data');
    await pg.waitForSelector('#imp', { state: 'attached' });
    const rbRes = await pg.evaluate(async () => {
      const store = await import('./assets/js/data/store.js');
      const prog = await import('./assets/js/data/progress.js');
      const sess = await import('./assets/js/modules/sessions.js');
      const { ctx } = await import('./assets/js/modules/screens.js');
      const { prefs, save } = await import('./assets/js/ui/util.js');

      // Seed distinct pre-import state across IDB (progress, sessions, unrelated key) & localStorage
      ctx.progress = prog.emptyProgress();
      ctx.progress.words['orig-word'] = { box: 5, seen: 6, right: 6, independentRight: 6, lastResult: 1, due: 1800000000000 };
      await prog.writeProgress(ctx.progress);
      sess.setSession('grammar', { lessonId: 'orig-lesson', tab: 'theory' });
      await sess.flushSessions();
      await store.idb.set('unrelated.meta.v1', { owner: 'pre-import', count: 42 });
      prefs.learnerName = 'Original Learner';
      prefs.size = 100;
      save();
      localStorage.setItem('tw.sess.v1', JSON.stringify({ marker: 'orig-ls' }));

      const beforeIdb = JSON.parse(JSON.stringify(await store.exportAllStore()));
      const beforePrefsRaw = localStorage.getItem('tw.prefs.v1');
      const beforeLsSess = localStorage.getItem('tw.sess.v1');

      // Inject post-IDB failure: allow restoreAllStore() to succeed, then fail when save() writes tw.prefs.v1!
      const origSetItem = Storage.prototype.setItem;
      let injectedOnce = false;
      Storage.prototype.setItem = function (k, v) {
        if (!injectedOnce && k === 'tw.prefs.v1') {
          injectedOnce = true;
          throw new Error('Injected post-IDB prefs write failure');
        }
        return origSetItem.call(this, k, v);
      };

      const validBackup = JSON.stringify({
        app: 'toeic-dictionary',
        version: 2,
        prefs: { learnerName: 'SHOULD_ROLLBACK', size: 125, onboarded: true, avatar: 'cat', buddy: false, anim: false },
        progress: { words: { 'new-word': { box: 1, seen: 1, right: 1, lastResult: 1, due: 1900000000000 } }, days: {}, totals: {} },
        sessions: { grammar: { lessonId: 'new-lesson' } },
        store: {
          'tw.progress.v1': { words: { 'new-word': { box: 1, seen: 1, right: 1, lastResult: 1, due: 1900000000000 } }, days: {}, totals: {} },
          'tw.sessions.v1': { grammar: { lessonId: 'new-lesson' } }
        }
      });

      const inp = document.querySelector('#imp');
      const dt = new DataTransfer();
      dt.items.add(new File([validBackup], 'valid.json', { type: 'application/json' }));
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 350));
      Storage.prototype.setItem = origSetItem;

      const afterIdb = await store.exportAllStore();
      const afterPrefs = JSON.parse(localStorage.getItem('tw.prefs.v1') || '{}');
      const afterLsSess = localStorage.getItem('tw.sess.v1');
      await store.idb.del('unrelated.meta.v1');
      return {
        injectedOnce,
        beforeKeys: Object.keys(beforeIdb).sort(),
        afterKeys: Object.keys(afterIdb).sort(),
        keysMatch: JSON.stringify(Object.keys(beforeIdb).sort()) === JSON.stringify(Object.keys(afterIdb).sort()),
        exactIdbMatch: JSON.stringify(beforeIdb) === JSON.stringify(afterIdb),
        unrelatedKept: afterIdb['unrelated.meta.v1']?.count === 42,
        origWordKept: afterIdb['tw.progress.v1']?.words?.['orig-word']?.box === 5,
        newWordGone: !afterIdb['tw.progress.v1']?.words?.['new-word'],
        origSessionKept: afterIdb['tw.sessions.v1']?.grammar?.lessonId === 'orig-lesson',
        prefsRestored: afterPrefs.learnerName === JSON.parse(beforePrefsRaw || '{}').learnerName,
        lsSessRestored: afterLsSess === beforeLsSess,
        ctxProgRestored: ctx.progress?.words?.['orig-word']?.box === 5
      };
    });
    assert.equal(rbRes.injectedOnce, true, 'Post-IDB failure injection did not fire');
    assert.equal(rbRes.keysMatch, true, `IDB key set changed after rollback! before=${JSON.stringify(rbRes.beforeKeys)} after=${JSON.stringify(rbRes.afterKeys)}`);
    assert.equal(rbRes.exactIdbMatch, true, 'IDB values do not match pre-import snapshot after rollback!');
    assert.equal(rbRes.unrelatedKept, true, 'Unrelated IDB key lost after rollback!');
    assert.equal(rbRes.origWordKept && rbRes.newWordGone, true, 'Progress did not roll back cleanly!');
    assert.equal(rbRes.origSessionKept, true, 'Sessions did not roll back cleanly!');
    assert.equal(rbRes.prefsRestored, true, 'Prefs did not roll back!');
    assert.equal(rbRes.lsSessRestored, true, 'localStorage session mirror did not roll back!');
    assert.equal(rbRes.ctxProgRestored, true, 'In-memory ctx.progress did not roll back!');
    results['6_stor001_real_import_backup_rollback'] = 'PASS';

    // 7. MOCK-001: Review Bank <-> Progress consistency on IDB write failure + retry + recovered SRS
    await pg.goto(baseUrl + '#/review');
    await pg.waitForSelector('#main');
    const rbConsRes = await pg.evaluate(async () => {
      const prog = await import('./assets/js/data/progress.js');
      const learn = await import('./assets/js/modules/learn.js');
      const rb = await import('./assets/js/modules/review-bank.js');
      const sess = await import('./assets/js/modules/sessions.js');
      const { ctx } = await import('./assets/js/modules/screens.js');

      ctx.progress = prog.emptyProgress();
      ctx.progress.p5Wrong = { 'p5-qa-1': 1700000000000, 'p5-qa-keep': 1700000000000 };
      ctx.progress.mockWrong = { 'part5:p5-qa-1': 1700000000000 };
      await prog.writeProgress(ctx.progress);
      sess.setSession('questionReviewBank', null);
      rb.recordQuestionReview('part5:p5-qa-1', {
        kind: 'part5', sourceId: 'p5-qa-1', questionId: 'p5-qa-1',
        prompt: 'She ___ yesterday.', choices: ['went', 'go', 'goes', 'going'], answerIndex: 0
      }, false, { firstAttempt: true });

      sess.setSession('review', {
        state: sess.states.ACTIVE, cursor: 0, answered: false, curInput: '',
        stats: { totalUnique: 2, completedKeys: [], firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongLabels: [], sourceWrongs: {} },
        queue: [
          {
            itemType: 'question', kind: 'part5', reviewKey: 'part5:p5-qa-1', _origKey: 'part5:p5-qa-1',
            sourceId: 'p5-qa-1', questionId: 'p5-qa-1', prompt: 'She ___ yesterday.',
            choices: ['went', 'go', 'goes', 'going'], answerIndex: 0, perm: [0, 1, 2, 3], mode: 'abcd'
          },
          {
            itemType: 'vocab', kind: 'vocab', reviewKey: 'vocab:allergy-n', _origKey: 'vocab:allergy-n',
            wordId: 'allergy-n', word: 'allergy', meaning: 'dị ứng',
            choices: ['dị ứng', 'ngân sách', 'hợp đồng', 'kiểm toán'], answerIndex: 0, perm: [0, 1, 2, 3], mode: 'abcd'
          }
        ]
      });

      // Inject IDB write failure during Progress save
      const origPut = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (val, key) {
        if (key === 'tw.progress.v1') throw new Error('Simulated IDB progress write failure');
        return origPut.call(this, val, key);
      };

      const failRet = await learn.reviewQuizAns(0); // Answer p5-qa-1 RIGHT while IDB fails
      const afterFailBank = JSON.parse(JSON.stringify(rb.getQuestionReviewBank()));
      const afterFailSess = JSON.parse(JSON.stringify(sess.getSession('review')));
      const afterFailProg = JSON.parse(JSON.stringify(ctx.progress));

      // Restore IDB and retry SAME question
      IDBObjectStore.prototype.put = origPut;
      const okRet = await learn.reviewQuizAns(0);
      const afterOkBank = rb.getQuestionReviewBank();
      const afterOkProg = await prog.loadProgress();

      // Advance to vocab item: wrong first, then right (recovered)
      const r2 = sess.getSession('review');
      r2.cursor = 1; r2.answered = false; r2.lastResult = null;
      sess.setSession('review', r2);
      await learn.reviewQuizAns(1); // wrong
      const vAfterWrong = ctx.progress.words?.['allergy-n'];
      const r3 = sess.getSession('review');
      const retryIdx = r3.queue.findIndex((it, idx) => idx > 1 && it.wordId === 'allergy-n');
      r3.cursor = retryIdx; r3.answered = false; r3.lastResult = null;
      sess.setSession('review', r3);
      const correctDisp = r3.queue[retryIdx].perm.indexOf(r3.queue[retryIdx].answerIndex);
      await learn.reviewQuizAns(correctDisp); // right -> recovered
      const vAfterRecov = ctx.progress.words?.['allergy-n'];

      return {
        failRet,
        keptP5WrongOnFail: !!afterFailProg.p5Wrong?.['p5-qa-1'],
        bankNotMutatedOnFail: (afterFailBank.items['part5:p5-qa-1']?.right || 0) === 0,
        questionNotLostOnFail: afterFailSess.answered === false && afterFailSess.cursor === 0,
        okRet,
        clearedP5WrongOnOk: !afterOkProg.p5Wrong?.['p5-qa-1'] && !!afterOkProg.p5Wrong?.['p5-qa-keep'],
        clearedMockWrongOnOk: !afterOkProg.mockWrong?.['part5:p5-qa-1'],
        bankSyncedOnOk: afterOkBank.items['part5:p5-qa-1']?.right === 1 && Object.keys(afterOkBank.items).filter(k => k === 'part5:p5-qa-1').length === 1,
        vocabWrongRecorded: vAfterWrong?.wrong === 1 && vAfterWrong?.box === 0,
        vocabRecoveredNoIndep: vAfterRecov?.recoveredCount === 1 && (vAfterRecov?.independentRight || 0) === 0
      };
    });
    assert.equal(rbConsRes.failRet, false);
    assert.equal(rbConsRes.keptP5WrongOnFail, true, 'p5Wrong deleted despite IDB write failure!');
    assert.equal(rbConsRes.bankNotMutatedOnFail, true, 'Review Bank mutated despite Progress write failure!');
    assert.equal(rbConsRes.questionNotLostOnFail, true, `Active question marked answered despite write failure! ${JSON.stringify(rbConsRes)}`);
    assert.equal(rbConsRes.okRet, true);
    assert.equal(rbConsRes.clearedP5WrongOnOk, true, 'Retry did not clear matching p5Wrong while keeping unrelated key!');
    assert.equal(rbConsRes.clearedMockWrongOnOk, true, 'Retry did not clear matching mockWrong!');
    assert.equal(rbConsRes.bankSyncedOnOk, true, 'Review Bank did not sync uniquely after retry!');
    assert.equal(rbConsRes.vocabWrongRecorded, true);
    assert.equal(rbConsRes.vocabRecoveredNoIndep, true, 'Recovered vocab answer was misclassified as independent!');
    results['7_mock001_review_bank_progress_consistency'] = 'PASS';

    // 8. MOCK-002: Mock Test Listening TTS pause/resume decoupled from timer, Part 3/4 dialogue dedup, Part 1/2 perms, stop on route leave & unsupported error
    await pg.goto(baseUrl + '#/mocktest');
    await pg.waitForSelector('#main');
    const ttsRes = await pg.evaluate(async () => {
      const learn = await import('./assets/js/modules/learn.js');
      const sess = await import('./assets/js/modules/sessions.js');
      const scr = await import('./assets/js/modules/screens.js');

      // Install controllable speechSynthesis spy (simulated API; real hardware audio remains NOT_TESTED)
      const spoken = [];
      let cancelCount = 0;
      let autoDrain = false;
      let lastUtt = null;
      const origDesc = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
      const origST = window.setTimeout;
      window.SpeechSynthesisUtterance = function (txt) { this.text = txt; this.lang = 'en-US'; this.rate = 1; };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          getVoices: () => [],
          speak(u) {
            spoken.push(u.text);
            lastUtt = u;
            if (autoDrain && spoken.length < 60 && typeof u.onend === 'function') {
              Promise.resolve().then(() => { if (lastUtt === u && autoDrain && typeof u.onend === 'function') u.onend(); });
            }
          },
          cancel() { cancelCount++; lastUtt = null; }
        }
      });

      async function playAndCollect(fn) {
        spoken.length = 0;
        autoDrain = true;
        let hops = 0;
        window.setTimeout = (cb, _ms, ...args) => {
          if (++hops > 120) return origST(cb, 0, ...args);
          Promise.resolve().then(() => cb(...args));
          return hops;
        };
        try {
          fn();
          await new Promise(r => origST(r, 20));
          for (let i = 0; i < 20 && learn.getMockTtsInfo().state === 'playing'; i++) {
            await new Promise(r => origST(r, 10));
          }
        } finally {
          autoDrain = false;
          window.setTimeout = origST;
          learn.mockStop();
        }
        return spoken.join(' | ');
      }

      const sharedSegs = [{ speaker: 'Man', text: 'Did the vendor deliver the new printers yet?' }, { speaker: 'Woman', text: 'Yes, they arrived at loading dock B.' }];
      scr.ctx.p5 = [
        { _key: 'L:p1:0', _sec: 'L', _part: 'Part 1', _hasAudio: true, _rawSegs: [{ text: 'A man is sitting.' }, { text: 'A woman is typing.' }, { text: 'Boxes are stacked.' }, { text: 'A door is open.' }], choices: ['A', 'B', 'C', 'D'], answerIndex: 0 },
        { _key: 'L:p2:0', _sec: 'L', _part: 'Part 2', _hasAudio: true, _rawSegs: [{ speaker: 'Speaker', text: 'Where is the invoice?' }], choices: ['On your desk.', 'Yes, tomorrow.', 'Mr. Lee signed it.'], answerIndex: 0 },
        { _key: 'L:p3:0', _sec: 'L', _part: 'Part 3', _hasAudio: true, _rawSegs: sharedSegs, question: 'What arrived?', choices: ['Printers', 'Desks', 'Chairs', 'Lamps'], answerIndex: 0 },
        { _key: 'L:p3:1', _sec: 'L', _part: 'Part 3', _hasAudio: true, _rawSegs: sharedSegs, question: 'Where did they arrive?', choices: ['Dock B', 'Lobby', 'Room 2', 'Roof'], answerIndex: 0 }
      ];
      sess.setSession('mocktest', {
        mode: 'lr40', state: sess.states.ACTIVE, ph: 'answer', cur: 0, limit: 4,
        timed: true, limitSec: 600, startedAt: Date.now() - 5000, elapsedMs: 0,
        qids: scr.ctx.p5.map(q => q._key),
        perms: [[0, 1, 2, 3], [2, 0, 1], [0, 1, 2, 3], [1, 0, 2, 3]],
        ans: {}, marked: {}
      });
      scr.redraw();

      // Part 1: Directions + unshuffled A-D
      const p1Text = await playAndCollect(() => learn.mockPlay());
      const p1OrderOk = p1Text.includes('Part One') && p1Text.indexOf('A man is sitting.') < p1Text.indexOf('A woman is typing.') && p1Text.indexOf('A woman is typing.') < p1Text.indexOf('Boxes are stacked.');

      // Part 2: permutation [2, 0, 1] -> speaks 'Mr. Lee signed it.' before 'On your desk.'
      learn.mockGo(1);
      const p2Text = await playAndCollect(() => learn.mockPlay());
      const p2PermOrderOk = p2Text.indexOf('Mr. Lee signed it.') > -1 && p2Text.indexOf('Mr. Lee signed it.') < p2Text.indexOf('On your desk.');

      // Pause/resume TTS decoupled from exam timer
      spoken.length = 0;
      learn.mockPlay();
      const p2StateAfterPlay = learn.getMockTtsInfo().state;
      learn.mockPlay(); // pause TTS while keeping exam timer ACTIVE!
      const p2StateAfterPause = learn.getMockTtsInfo().state;
      const timerStillActive = sess.getSession('mocktest').state === sess.states.ACTIVE;
      learn.mockPlay(); // resume TTS cleanly
      const p2StateAfterResume = learn.getMockTtsInfo().state;
      learn.mockPause(); // exam pause pauses BOTH timer and TTS
      const afterExamPause = { exam: sess.getSession('mocktest').state, tts: learn.getMockTtsInfo().state };
      learn.mockResume(); // exam resume resumes timer ONLY (does not auto-blast TTS)
      const afterExamResume = { exam: sess.getSession('mocktest').state, tts: learn.getMockTtsInfo().state };
      learn.mockStop();

      // Part 3 Q1 (includes Directions + dialogue) -> Q2 same conversation (skips repeated dialogue & directions!) -> replayctx includes dialogue again
      learn.mockGo(2);
      const p3q1Spoken = await playAndCollect(() => learn.mockPlay());
      learn.mockGo(3);
      const cancelAfterMove = cancelCount;
      const p3q2Spoken = await playAndCollect(() => learn.mockPlay());
      const p3q2Replay = await playAndCollect(() => learn.mockReplayContext());

      // Unsupported SpeechSynthesisUtterance surfaces honest UI error in [data-mk-tts-err="1"]
      const origUtt = window.SpeechSynthesisUtterance;
      window.SpeechSynthesisUtterance = undefined;
      learn.mockPlay();
      const errEl = document.querySelector('[data-mk-tts-err="1"]');
      const unsupportedErrText = errEl ? errEl.textContent : '';
      window.SpeechSynthesisUtterance = origUtt;
      if (origDesc) Object.defineProperty(window, 'speechSynthesis', origDesc);

      // Route leave stops TTS
      learn.mockPlay();
      await scr.enterRoute('dashboard', 'mocktest');
      const ttsAfterRouteLeave = learn.getMockTtsInfo().state;

      return {
        p1OrderOk,
        p2PermOrderOk,
        p2StateAfterPlay, p2StateAfterPause, p2StateAfterResume, timerStillActive,
        afterExamPause, afterExamResume,
        p3q1HasDialogue: p3q1Spoken.includes('Part Three') && p3q1Spoken.includes('printers') && p3q1Spoken.includes('loading dock'),
        p3q2SkipsDialogue: !p3q2Spoken.includes('loading dock') && !p3q2Spoken.includes('Directions') && p3q2Spoken.includes('Where did they arrive?'),
        p3q2ReplayHasDialogue: p3q2Replay.includes('loading dock') && p3q2Replay.includes('printers'),
        cancelAfterMove: cancelAfterMove > 0,
        ttsAfterRouteLeave,
        unsupportedErrVisible: unsupportedErrText.length > 0
      };
    });
    assert.equal(ttsRes.p1OrderOk, true, 'Part 1 directions or unshuffled A-D order mismatch!');
    assert.equal(ttsRes.p2PermOrderOk, true, 'Part 2 audio did not follow displayed permutation order!');
    assert.equal(ttsRes.p2StateAfterPlay, 'playing');
    assert.equal(ttsRes.p2StateAfterPause, 'paused');
    assert.equal(ttsRes.p2StateAfterResume, 'playing');
    assert.equal(ttsRes.timerStillActive, true, 'Pausing TTS paused the exam timer!');
    assert.equal(ttsRes.afterExamPause.exam, 'paused');
    assert.equal(ttsRes.afterExamPause.tts, 'paused');
    assert.equal(ttsRes.afterExamResume.exam, 'active');
    assert.equal(ttsRes.afterExamResume.tts, 'paused', 'Exam resume auto-blasted audio unexpectedly!');
    assert.equal(ttsRes.p3q1HasDialogue, true, 'Part 3 Q1 did not include Part Three directions and full dialogue!');
    assert.equal(ttsRes.p3q2SkipsDialogue, true, 'Part 3 Q2 repeated full dialogue/directions unnecessarily!');
    assert.equal(ttsRes.p3q2ReplayHasDialogue, true, 'Replay dialogue button failed to include conversation!');
    assert.equal(ttsRes.cancelAfterMove, true);
    assert.equal(ttsRes.ttsAfterRouteLeave, 'idle', 'Leaving #/mocktest did not stop TTS!');
    assert.equal(ttsRes.unsupportedErrVisible, true, 'Unsupported speechSynthesis did not render [data-mk-tts-err="1"]!');
    results['8_mock002_mock_tts_pause_resume_and_part34_dedup'] = 'PASS';

    assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);
    console.log('STORAGE_INTEGRITY_AND_FLOWS_PASS', JSON.stringify(results, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
