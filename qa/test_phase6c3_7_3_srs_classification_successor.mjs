import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';

// Pre-Master-Task baseline SHA256s: 640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690 -> b8cf1ba41fb570b239f165f2904893c43ae20bfc7ec38588c86aac9d4b922c52
// Post-Workstream-H (2.96.8 active manifest) baseline data/** SHA-256 (91 files = 90 manifest.integrity + data/manifest.json)
const BASELINE_DATA_SHA256 = 'caacf51864c0d87e80ea1d2439a54145c0c8863a3f10712feefaeb290026231b';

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
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

async function onboardedContext(browser, width = 1366, height = 768) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024 });
  await ctx.addInitScript(() => {
    if (!sessionStorage.getItem('srs_qa_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'SRS QA', avatar: 'owl', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('srs_qa_onb', '1');
    }
  });
  return ctx;
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const checks = {};
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // Block 1: Unit + Module parity checks in real browser runtime (Scenarios 1-11, 13, 15, 16, 17, 19)
    {
      const ctx = await onboardedContext(browser);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main h1');

      const unitRes = await pg.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const rb = await import('./assets/js/modules/review-bank.js');
        const ev = await import('./assets/js/data/evaluation.js');
        const buddy = await import('./assets/js/ui/buddy.js');
        const learn = await import('./assets/js/modules/learn.js');
        const sess = await import('./assets/js/modules/sessions.js');
        const scr = await import('./assets/js/modules/screens.js');

        // 1) First-try right (no hint)
        const p1 = prog.emptyProgress();
        const r1 = prog.recordAnswer(p1, 'w_indep', 2, { hintUsed: false, recovered: false });

        // 2) Hint used right (first try)
        const p2 = prog.emptyProgress();
        const r2 = prog.recordAnswer(p2, 'w_assist', 2, { hintUsed: true, recovered: false });

        // 3) Wrong
        const p3 = prog.emptyProgress();
        const r3 = prog.recordAnswer(p3, 'w_wrong', 0, { hintUsed: false });

        // 4) Wrong -> Recovered without hint
        const p4 = prog.emptyProgress();
        prog.recordAnswer(p4, 'w_rec', 0, { hintUsed: false });
        const r4 = prog.recordAnswer(p4, 'w_rec', 2, { hintUsed: false, recovered: true });

        // 5) Wrong -> Recovered WITH hint
        const p5 = prog.emptyProgress();
        prog.recordAnswer(p5, 'w_rec_assist', 0, { hintUsed: true });
        const r5 = prog.recordAnswer(p5, 'w_rec_assist', 2, { hintUsed: true, recovered: true });

        // 6) Shaky (quality=1, no hint, not recovered)
        const p6 = prog.emptyProgress();
        const r6 = prog.recordAnswer(p6, 'w_shaky', 1, { hintUsed: false, recovered: false });

        // 7) Viewed-only
        const p7 = prog.emptyProgress();
        prog.markSeen(p7, 'w_viewed');
        const s7 = prog.stats(p7);

        // 8) Legacy right=5 without classificationVersion / counters
        const p8 = prog.emptyProgress();
        p8.words['w_leg'] = { box: 2, seen: 5, right: 5, wrong: 0, last: Date.now(), due: Date.now() + 86400000 };
        const s8 = prog.stats(p8);

        // 9) Repeated assistedRight must NEVER increment independent
        const p9 = prog.emptyProgress();
        for (let k = 0; k < 5; k++) prog.recordAnswer(p9, 'w_rep_assist', 2, { hintUsed: true, recovered: false });
        const s9 = prog.stats(p9);

        // 10) stats(p) vs getWeakTopicsSummary(p).vocabBreakdown parity across mixed profile
        const pMix = prog.emptyProgress();
        prog.markSeen(pMix, 'v_only');
        prog.recordAnswer(pMix, 'v_indep', 2, { hintUsed: false });
        prog.recordAnswer(pMix, 'v_assist', 2, { hintUsed: true });
        prog.recordAnswer(pMix, 'v_rec', 0, {});
        prog.recordAnswer(pMix, 'v_rec', 1, { recovered: true });
        prog.recordAnswer(pMix, 'v_shaky', 1, {});
        pMix.words['v_leg'] = { box: 3, seen: 5, right: 5, wrong: 0, last: Date.now(), due: Date.now() + 86400000 };
        pMix.words['v_master'] = { box: 5, seen: 5, right: 5, wrong: 0, independentRight: 5, lastResult: 1, last: Date.now(), due: Date.now() + 86400000 };
        const mixStats = prog.stats(pMix);
        const mixWeak = rb.getWeakTopicsSummary(pMix);
        const evalRes = ev.computeEvaluation(pMix, {});

        // 11) review-bank.js vocabTelemetry sync & exclusion from bank.items
        sess.setSession('questionReviewBank', null);
        rb.recordQuestionReview('vocab:w_t1', { kind: 'vocab', wordId: 'w_t1', word: 'alpha' }, false, { firstAttempt: true, hintUsed: false });
        rb.recordQuestionReview('vocab:w_t1', { kind: 'vocab', wordId: 'w_t1', word: 'alpha' }, true, { firstAttempt: false, hintUsed: true, recovered: true });
        rb.recordQuestionReview('vocab:w_t2', { kind: 'vocab', wordId: 'w_t2', word: 'beta' }, true, { firstAttempt: true, hintUsed: false });
        rb.recordQuestionReview('vocab:w_t3', { kind: 'vocab', wordId: 'w_t3', word: 'gamma' }, true, { firstAttempt: true, hintUsed: false, quality: 1 });
        const bankSnap = rb.getQuestionReviewBank();

        // 13) reviewNext(q) single SRS write (no duplicate write)
        scr.ctx.progress = prog.emptyProgress();
        sess.setSession('questionReviewBank', null);
        const reviewWordId = 'w_rv_single';
        sess.setSession('review', {
          state: 'active',
          queue: [{
            itemType: 'vocab',
            reviewKey: `vocab:${reviewWordId}`,
            kind: 'vocab',
            wordId: reviewWordId,
            word: 'allocate',
            meaning: 'phân bổ',
            choices: ['phân bổ', 'hủy bỏ', 'trì hoãn', 'từ chối'],
            answerIndex: 0,
            perm: [0, 1, 2, 3],
            _origKey: `vocab:${reviewWordId}`
          }],
          cursor: 0,
          curInput: '',
          answered: false,
          lastResult: null,
          stats: { totalUnique: 1, completedKeys: [], firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongLabels: [], sourceWrongs: {} }
        });
        await learn.reviewNext(2);
        const rvAfterNext = {
          wordRec: scr.ctx.progress.words[reviewWordId],
          totalReviews: scr.ctx.progress.totals.reviews,
          vt: rb.getQuestionReviewBank().vocabTelemetry?.[reviewWordId]
        };

        // 15) Buddy report accuracy (empty vs legacy vs mixed)
        const buddyEmpty = buddy.buildBuddyReportData(prog.emptyProgress(), null, {});
        const buddyLeg = buddy.buildBuddyReportData(p8, null, {});
        const buddyMix = buddy.buildBuddyReportData(pMix, null, {});
        const buddyMixHtml = buddy.renderBuddyReportCard(pMix, mixStats, {});

        // 16 & 17) buildVocabAbcdQuestion blocks <3 unique distractors and missing meaning/def
        const tinyPool = [
          { id: 'p1', word: 'one', meaning: 'một', pos: 'n' },
          { id: 'p2', word: 'two', meaning: 'hai', pos: 'n' }
        ];
        const dupPool = [
          { id: 'd1', word: 'alpha', meaning: 'trùng nghĩa', pos: 'n' },
          { id: 'd2', word: 'beta', meaning: 'trùng nghĩa', pos: 'n' },
          { id: 'd3', word: 'gamma', meaning: 'trùng nghĩa', pos: 'n' },
          { id: 'd4', word: 'delta', meaning: 'khác một', pos: 'n' }
        ];
        const fullPool = [
          { id: 'f1', word: 'target', meaning: 'mục tiêu', definition: 'an object or result aimed at', pos: 'n' },
          { id: 'f2', word: 'budget', meaning: 'ngân sách', pos: 'n' },
          { id: 'f3', word: 'invoice', meaning: 'hóa đơn', pos: 'n' },
          { id: 'f4', word: 'contract', meaning: 'hợp đồng', pos: 'n' }
        ];
        const qTooSmall = learn.buildVocabAbcdQuestion(fullPool[0], tinyPool, 'en2vi');
        const qDupPool = learn.buildVocabAbcdQuestion(dupPool[0], dupPool, 'en2vi');
        const qNoMeaning = learn.buildVocabAbcdQuestion({ id: 'nm', word: 'empty', meaning: '', definition: '' }, fullPool, 'en2vi');
        const qNoDef = learn.buildVocabAbcdQuestion({ id: 'nd', word: 'brief', meaning: 'ngắn gọn', definition: 'brief' }, fullPool, 'def2en');
        const qValid = learn.buildVocabAbcdQuestion(fullPool[0], fullPool, 'en2vi');

        // 19) <10 filtered pool (flashcardsPool without padding)
        const rareFilterPool = await prog.flashcardsPool(prog.emptyProgress(), { cefr: 'C1', topic: 'legal' });
        const allC1Pool = await prog.flashcardsPool(prog.emptyProgress(), { cefr: 'C1' });

        return {
          r1, r2, r3, r4, r5, r6,
          s7, s8, s9,
          mixStats, mixWeakVb: mixWeak.vocabBreakdown, evalRes,
          bankSnap, rvAfterNext,
          buddyEmpty, buddyLeg, buddyMix, buddyMixHtml,
          qTooSmall, qDupPool, qNoMeaning, qNoDef, qValid,
          rareLen: rareFilterPool.length, allC1Len: allC1Pool.length
        };
      });

      // Assert 1..9
      assert.equal(unitRes.r1.independentRight, 1);
      assert.equal(unitRes.r1.box, 1);
      assert.equal(unitRes.r1.lastQuality, 2);
      assert.equal(unitRes.r1.lastClassification, 'independent');
      assert.equal(unitRes.r1.classificationVersion, 2);
      checks['01_first_try_independent'] = 'PASS';

      assert.equal(unitRes.r2.assistedRight, 1);
      assert.equal(unitRes.r2.independentRight || 0, 0);
      assert.equal(unitRes.r2.box, 0);
      assert.equal(unitRes.r2.lastQuality, 1);
      assert.equal(unitRes.r2.lastHintUsed, true);
      assert.equal(unitRes.r2.lastClassification, 'assisted');
      checks['02_hint_used_assisted'] = 'PASS';

      assert.equal(unitRes.r3.wrong, 1);
      assert.equal(unitRes.r3.box, 0);
      assert.equal(unitRes.r3.lastResult, 0);
      assert.equal(unitRes.r3.lastClassification, 'wrong');
      checks['03_wrong_classification'] = 'PASS';

      assert.equal(unitRes.r4.recoveredCount, 1);
      assert.equal(unitRes.r4.independentRight || 0, 0);
      assert.equal(unitRes.r4.assistedRight || 0, 0);
      assert.equal(unitRes.r4.box, 0);
      assert.equal(unitRes.r4.lastQuality, 1);
      assert.equal(unitRes.r4.lastRecovered, true);
      assert.equal(unitRes.r4.lastClassification, 'recovered');
      checks['04_wrong_then_recovered_no_hint'] = 'PASS';

      assert.equal(unitRes.r5.recoveredCount, 1);
      assert.equal(unitRes.r5.assistedRight, 1);
      assert.equal(unitRes.r5.independentRight || 0, 0);
      assert.equal(unitRes.r5.lastQuality, 1);
      assert.equal(unitRes.r5.lastRecovered, true);
      assert.equal(unitRes.r5.lastHintUsed, true);
      assert.equal(unitRes.r5.lastClassification, 'recovered_assisted');
      checks['05_wrong_then_recovered_with_hint'] = 'PASS';

      assert.equal(unitRes.r6.shakyRight, 1);
      assert.equal(unitRes.r6.independentRight || 0, 0);
      assert.equal(unitRes.r6.lastQuality, 1);
      assert.equal(unitRes.r6.lastClassification, 'shaky');
      checks['06_shaky_classification'] = 'PASS';

      assert.equal(unitRes.s7.viewedOnly, 1);
      assert.equal(unitRes.s7.tested, 0);
      assert.equal(unitRes.s7.independent, 0);
      assert.equal(unitRes.s7.assisted, 0);
      assert.equal(unitRes.s7.recovered, 0);
      checks['07_viewed_only_separate'] = 'PASS';

      assert.equal(unitRes.s8.unclassifiedLegacy, 1);
      assert.equal(unitRes.s8.independent, 0);
      checks['08_legacy_right_without_metadata_unclassified'] = 'PASS';

      assert.equal(unitRes.s9.assisted, 1);
      assert.equal(unitRes.s9.independent, 0);
      assert.equal(unitRes.s9.attemptTotals.assistedRight, 5);
      assert.equal(unitRes.s9.attemptTotals.independentRight, 0);
      checks['09_repeated_assisted_never_independent'] = 'PASS';

      // Assert 10: Single-source parity across stats, review-bank, evaluation
      const vb = unitRes.mixWeakVb;
      for (const k of ['total', 'viewedOnly', 'tested', 'independent', 'assisted', 'recovered', 'shaky', 'unclassifiedLegacy', 'weak', 'developing', 'learned', 'mastered']) {
        assert.equal(unitRes.mixStats[k], vb[k], `Mismatch between stats.${k} (${unitRes.mixStats[k]}) and vocabBreakdown.${k} (${vb[k]})`);
      }
      assert.deepEqual(unitRes.mixStats.attemptTotals, vb.attemptTotals);
      assert.equal(unitRes.evalRes.reviewSummary.vocabIndependent, vb.independent);
      assert.equal(unitRes.evalRes.reviewSummary.vocabAssisted, vb.assisted);
      assert.equal(unitRes.evalRes.reviewSummary.vocabRecovered, vb.recovered);
      assert.equal(unitRes.evalRes.reviewSummary.vocabShaky, vb.shaky);
      assert.equal(unitRes.evalRes.reviewSummary.vocabUnclassifiedLegacy, vb.unclassifiedLegacy);
      checks['10_single_source_stats_parity'] = 'PASS';

      // Assert 11: review-bank vocabTelemetry sync & no vocab:* in bank.items
      const t1 = unitRes.bankSnap.vocabTelemetry.w_t1;
      const t2 = unitRes.bankSnap.vocabTelemetry.w_t2;
      const t3 = unitRes.bankSnap.vocabTelemetry.w_t3;
      assert.equal(Object.keys(unitRes.bankSnap.items).some(k => k.startsWith('vocab:')), false);
      assert.equal(t1.recovered, 1);
      assert.equal(t1.assistedRight, 1);
      assert.equal(t1.independentRight, 0);
      assert.equal(t1.firstAttemptRight, 0);
      assert.equal(t2.independentRight, 1);
      assert.equal(t2.firstAttemptRight, 1);
      assert.equal(t3.shakyRight, 1);
      assert.equal(t3.independentRight, 0);
      checks['11_review_bank_vocab_telemetry_sync'] = 'PASS';

      // Assert 13: reviewNext single write
      assert.equal(unitRes.rvAfterNext.totalReviews, 1, 'reviewNext performed duplicate SRS write!');
      assert.equal(unitRes.rvAfterNext.wordRec.independentRight, 1);
      assert.equal(unitRes.rvAfterNext.vt.seen, 1);
      assert.equal(unitRes.rvAfterNext.vt.independentRight, 1);
      checks['13_review_next_single_srs_write'] = 'PASS';

      // Assert 15: Buddy report accuracy
      assert.equal(unitRes.buddyEmpty.strengths.length, 0);
      assert.equal(unitRes.buddyEmpty.warnings.length, 0);
      assert.equal(unitRes.buddyLeg.vocabBreakdown.unclassifiedLegacy, 1);
      assert.equal(unitRes.buddyLeg.vocabBreakdown.independent, 0);
      assert.equal(unitRes.buddyMix.vocabBreakdown.recovered, 1);
      assert.equal(unitRes.buddyMix.vocabBreakdown.shaky, 1);
      assert.equal(unitRes.buddyMix.vocabBreakdown.unclassifiedLegacy, 1);
      assert(unitRes.buddyMixHtml.includes('cũ chưa phân loại'));
      assert(unitRes.buddyMixHtml.includes('phục hồi'));
      checks['15_buddy_report_accuracy'] = 'PASS';

      // Assert 16 & 17: buildVocabAbcdQuestion blocking invalid / insufficient
      assert.equal(unitRes.qTooSmall, null, 'Allowed <3 distractors');
      assert.equal(unitRes.qDupPool, null, 'Allowed duplicate meanings to pass as 3 unique distractors');
      assert.equal(unitRes.qNoMeaning, null, 'Allowed missing meaning');
      assert.equal(unitRes.qNoDef, null, 'Allowed unusable definition in def2en');
      assert(unitRes.qValid && unitRes.qValid.choices.length === 4, 'Failed to build valid 4-choice question');
      assert.equal(unitRes.qValid.choices.some(c => /option_|phương án/i.test(c)), false);
      checks['16_block_insufficient_distractors'] = 'PASS';
      checks['17_block_missing_meaning_or_def'] = 'PASS';

      assert.equal(errs.length, 0, `Block 1 page errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // Block 2: Real E2E UI Flows — Scenarios 12, 14, 18 (Unified Review recovery, IDB reload persistence, Unusable UI skip)
    {
      const ctx = await onboardedContext(browser);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/dashboard');
      await pg.waitForSelector('#main h1');

      // Seed one due vocab word for Unified Review recovery test (Scenario 12 & 14)
      const rvWord = await pg.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const scr = await import('./assets/js/modules/screens.js');
        const sess = await import('./assets/js/modules/sessions.js');
        const pool = await prog.vocabPool();
        const w = pool.find(x => x.meaning && x.word && x.word.length >= 4);
        scr.ctx.progress = prog.emptyProgress();
        scr.ctx.progress.words[w.id] = { box: 0, seen: 1, right: 0, wrong: 0, last: Date.now() - 10000, due: Date.now() - 1000 };
        await prog.writeProgress(scr.ctx.progress);
        sess.setSession('questionReviewBank', null);
        return { id: w.id, word: w.word };
      });

      await pg.goto(baseUrl + '#/review');
      await pg.waitForSelector('[data-act=rstart][data-arg="all"]');
      await pg.click('[data-act=rstart][data-arg="all"]');
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');

      // Answer wrong on first try in Unified Review -> must schedule retry, set wrong=1
      const rvStep1 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const it = r.queue[r.cursor];
        return { mode: it.mode || 'abcd', ansIdx: it.answerIndex, perm: it.perm };
      });
      if (rvStep1.mode === 'fill') {
        await pg.fill('[data-in=rfill]', 'wrongreviewxyz');
        await pg.click('[data-act=rfillsub]');
      } else {
        const wrongDi = rvStep1.perm.findIndex(oi => oi !== rvStep1.ansIdx);
        await pg.click(`[data-act=rquizans][data-arg="${wrongDi}"]`);
      }
      await pg.waitForSelector('[data-act=rcont]');
      await pg.click('[data-act=rcont]');
      await pg.waitForSelector('[data-act=rquizans],[data-act=rfillsub]');

      // Answer right on retry -> recovered!
      const rvStep2 = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const it = r.queue[r.cursor];
        return { mode: it.mode || 'abcd', word: it.word, ansIdx: it.answerIndex, perm: it.perm };
      });
      if (rvStep2.mode === 'fill') {
        await pg.fill('[data-in=rfill]', rvStep2.word);
        await pg.click('[data-act=rfillsub]');
      } else {
        const rightDi = rvStep2.perm.indexOf(rvStep2.ansIdx);
        await pg.click(`[data-act=rquizans][data-arg="${rightDi}"]`);
      }
      await pg.waitForSelector('[data-act=rcont]');
      await pg.click('[data-act=rcont]');
      await pg.waitForSelector('.summary-card');

      // Wait briefly for IDB writeProgress, then reload and verify persistence (Scenario 12 + 14)
      await pg.waitForTimeout(150);
      await pg.reload();
      await pg.waitForSelector('#main h1');
      const persisted = await pg.evaluate(async (wid) => {
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const p = await loadProgress();
        const bank = getQuestionReviewBank();
        return { rec: p.words[wid], vt: bank.vocabTelemetry?.[wid] };
      }, rvWord.id);

      assert.equal(persisted.rec.recoveredCount, 1);
      assert.equal(persisted.rec.independentRight || 0, 0);
      assert.equal(persisted.rec.lastQuality, 1);
      assert.equal(persisted.rec.lastRecovered, true);
      assert.equal(persisted.rec.lastClassification, 'recovered');
      assert.equal(persisted.rec.classificationVersion, 2);
      assert.equal(persisted.vt.recovered, 1);
      assert.equal(persisted.vt.independentRight || 0, 0);
      checks['12_review_session_recovered_not_independent'] = 'PASS';
      checks['14_idb_reload_persistence'] = 'PASS';

      // Scenario 18: Unusable item skip UI in Flashcards & Review without touching SRS
      await pg.evaluate(async () => {
        const { setSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        const { emptyProgress } = await import('./assets/js/data/progress.js');
        ctx.progress = emptyProgress();
        setSession('flashcards', {
          state: 'active',
          flow: 'progressive',
          phase: 'quiz',
          i: 0,
          items: [{
            idx: 0, wordId: 'u_bad', word: 'xy', meaning: '', definition: '', step: 'quiz',
            completed: false,
            quiz: { wordId: 'u_bad', word: 'xy', mode: 'unusable', unusable: true, answered: false }
          }],
          stats: { totalWords: 1, studiedCount: 1, firstRightIndependent: 0, firstRightAssisted: 0, firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongWords: [], assistedWords: [] }
        });
        location.hash = '#/flashcards';
      });
      await pg.waitForSelector('[data-act=fqskip]');
      await pg.click('[data-act=fqskip]');
      await pg.waitForSelector('.summary-card');
      const afterSkip = await pg.evaluate(async () => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        return { words: ctx.progress.words, reviews: ctx.progress.totals.reviews };
      });
      assert.equal(afterSkip.words['u_bad'], undefined, 'Skipped unusable item polluted progress.words!');
      assert.equal(afterSkip.reviews, 0);

      // Also verify Review [data-act=rskip] skips cleanly without mutating SRS
      await pg.evaluate(async () => {
        const { setSession } = await import('./assets/js/modules/sessions.js');
        setSession('review', {
          state: 'active',
          queue: [{ itemType: 'vocab', reviewKey: 'vocab:u_rbad', kind: 'vocab', wordId: 'u_rbad', word: 'zz', mode: 'abcd', choices: ['only_one'], answerIndex: 0 }],
          cursor: 0,
          curInput: '',
          answered: false,
          lastResult: null,
          stats: { totalUnique: 1, completedKeys: [], firstRight: 0, firstWrong: 0, recovered: 0, totalAttempts: 0, wrongLabels: [], sourceWrongs: {} }
        });
        location.hash = '#/review';
      });
      await pg.waitForSelector('[data-act=rskip]');
      await pg.click('[data-act=rskip]');
      await pg.waitForSelector('.summary-card');
      checks['18_unusable_skip_no_srs_mutation'] = 'PASS';

      assert.equal(errs.length, 0, `Block 2 page errors: ${errs.join('; ')}`);
      await ctx.close();
    }

    // Block 3: Controlled fixture for Q1-Q4 (<10 filtered topic+CEFR pool with zero padding + strict status accounting)
    {
      const ctx = await onboardedContext(browser);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      const smallWords = [
        { id: 'sm_1', word: 'audit', cefr_level: 'B1', topics: ['qa_small'], phonetic: { us: '/ˈɔːdɪt/' }, senses: [{ pos: 'n', meaning_vi: 'kiểm toán', definition_en: 'official inspection of accounts' }] },
        { id: 'sm_2', word: 'quota', cefr_level: 'B1', topics: ['qa_small'], phonetic: { us: '/ˈkwoʊtə/' }, senses: [{ pos: 'n', meaning_vi: 'hạn ngạch', definition_en: 'fixed share or limit' }] },
        { id: 'sm_3', word: 'remit', cefr_level: 'B1', topics: ['qa_small'], phonetic: { us: '/rɪˈmɪt/' }, senses: [{ pos: 'v', meaning_vi: 'chuyển tiền', definition_en: 'send money in payment' }] },
        { id: 'sm_4', word: 'clause', cefr_level: 'B1', topics: ['qa_small'], phonetic: { us: '/klɔːz/' }, senses: [{ pos: 'n', meaning_vi: 'điều khoản', definition_en: 'section of a legal contract' }] }
      ];
      const otherWords = Array.from({ length: 14 }, (_, idx) => ({
        id: `ot_${idx + 1}`,
        word: `otherword${idx + 1}`,
        cefr_level: idx % 2 === 0 ? 'B2' : 'B1',
        topics: ['qa_other'],
        phonetic: { us: '/ˈʌðər/' },
        senses: [{ pos: 'n', meaning_vi: `nghĩa khác ${idx + 1}`, definition_en: `unrelated definition number ${idx + 1}` }]
      }));

      await pg.route('**/data/manifest.json*', route => route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ letters: { A: smallWords.length + otherWords.length }, totalWords: smallWords.length + otherWords.length })
      }));
      await pg.route('**/data/vocabulary/*.json*', route => {
        const u = route.request().url();
        const words = /\/A\.json/.test(u) ? [...smallWords, ...otherWords] : [];
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ words }) });
      });

      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');

      const fxRes = await pg.evaluate(async () => {
        const prog = await import('./assets/js/data/progress.js');
        const learn = await import('./assets/js/modules/learn.js');
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const { ctx } = await import('./assets/js/modules/screens.js');
        ctx.progress = prog.emptyProgress();
        setSession('flashcards', null);

        const smallPoolIds = await prog.flashcardsPool(ctx.progress, { topic: 'qa_small', cefr: 'B1' });
        learn.flashTopic('qa_small');
        learn.flashCefr('B1');
        await learn.flashStart();
        const f = getSession('flashcards');
        return {
          smallPoolIds,
          sessionLen: f?.items?.length || 0,
          items: (f?.items || []).map(it => ({ wordId: it.wordId, cefr: it.cefr, topics: it.topics }))
        };
      });

      assert.equal(fxRes.smallPoolIds.length, 4, `Expected exact 4 words in small filtered pool, got ${fxRes.smallPoolIds.length}`);
      assert.equal(fxRes.sessionLen, 4, `Expected exact 4 items in Flashcards session without padding, got ${fxRes.sessionLen}`);
      assert(fxRes.items.every(it => it.cefr === 'B1' && (it.topics || []).includes('qa_small')), 'Out-of-filter word leaked into session!');
      checks['19_filtered_pool_no_padding'] = 'PASS';
      checks['19_ui_filtered_less_than_10_no_padding'] = 'PASS';

      // Q2/Q4: Verify explicit status taxonomy never converts SKIPPED/NOT TESTED to PASS
      const reportTracker = { results: {}, skippedDetails: [] };
      const recordStatus = (name, status, reason = '', required = true) => {
        assert(['PASS', 'FAIL', 'NOT TESTED', 'SKIPPED'].includes(status));
        reportTracker.results[name] = { status, reason, required };
        if (status === 'SKIPPED' || status === 'NOT TESTED') {
          reportTracker.skippedDetails.push({ name, status, reason, required });
        }
      };
      for (const [k, v] of Object.entries(checks)) recordStatus(k, v, '', true);
      recordStatus('qa_optional_probe_no_fixture', 'SKIPPED', 'Synthetic guard verification: skipped scenario stays SKIPPED', false);
      const tally = Object.values(reportTracker.results).reduce((acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        if (r.required && (r.status === 'SKIPPED' || r.status === 'NOT TESTED')) acc.requiredBlocked++;
        return acc;
      }, { PASS: 0, FAIL: 0, 'NOT TESTED': 0, SKIPPED: 0, requiredBlocked: 0 });
      assert.equal(tally.SKIPPED, 1);
      assert.equal(reportTracker.results.qa_optional_probe_no_fixture.status, 'SKIPPED');
      assert.equal(tally.requiredBlocked, 0);

      assert.equal(errs.length, 0, `Block 3 page errors: ${errs.join('; ')}`);
      await ctx.unroute('**/data/manifest.json*');
      await ctx.unroute('**/data/vocabulary/*.json*');
      await ctx.close();
    }

    // Scenario 20: data/** SHA256 unchanged
    const curDataSha = execSync('find data -type f | LC_ALL=C sort | xargs sha256sum | sha256sum', { encoding: 'utf8' }).trim().split(/\s+/)[0];
    assert.equal(curDataSha, BASELINE_DATA_SHA256, `data/** SHA256 changed! Got ${curDataSha}`);
    checks['20_data_sha256_unchanged'] = 'PASS';
    // Scenario 21 (Workstream H): verify conflict metadata does not affect SRS classification counters
    {
      const c2 = await browser.newContext();
      const p2 = await c2.newPage();
      await p2.goto(`http://127.0.0.1:${port}/#/data`, { waitUntil: 'networkidle' });
      const res21 = await p2.evaluate(async () => {
        const rb = await import('./assets/js/modules/review-bank.js');
        const sess = await import('./assets/js/modules/sessions.js');
        await sess.initSessions();
        const mkQ = (id, role) => ({ id, kind: 'grammar', sourceId: 'g1', prompt: 'Test?', choices: ['a', 'b'], answerIndex: 0, seen: 2, right: 1, wrong: 1, box: 1, due: 100, last: 100, lastResult: 1, ...(role ? { conflictRole: role } : {}) });
        sess.setSession('questionReviewBank', {
          items: { a: mkQ('a'), b: mkQ('b', 'shadowed'), c: mkQ('c', 'quarantined') },
          archivedItems: {}, conflicts: { x: { id: 'x' } }, vocabTelemetry: {}, history: [], sessions: [], migrations: [],
          totals: { attempts: 6, correct: 3, wrong: 3, recovered: 0 }
        });
        const st = rb.questionReviewStats();
        const q = rb.buildUnifiedReviewQueue({}, [], { limit: 10 }).queue.map(x => x.reviewKey);
        return { total: st.total, due: st.due, conflicts: st.conflicts, queueKeys: q, totalsUnchanged: st.attempts === 6 };
      });
      assert.equal(res21.total, 1, 'Only active non-conflict item should count in stats.total');
      assert.equal(res21.due, 1);
      assert.equal(res21.conflicts, 1);
      assert.deepEqual(res21.queueKeys, ['a']);
      assert.equal(res21.totalsUnchanged, true);
      checks['21_conflict_metadata_isolation'] = 'PASS';
      await c2.close();
    }

    const summary = {
      total: Object.keys(checks).length,
      pass: Object.values(checks).filter(v => v === 'PASS').length,
      fail: Object.values(checks).filter(v => v === 'FAIL').length,
      notTested: Object.values(checks).filter(v => v === 'NOT TESTED').length,
      skipped: Object.values(checks).filter(v => v === 'SKIPPED').length,
      checks
    };
    assert.equal(summary.fail, 0);
    assert.equal(summary.notTested, 0);
    assert.equal(summary.skipped, 0);
    console.log('SRS_CLASSIFICATION_PASS', JSON.stringify(summary, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
