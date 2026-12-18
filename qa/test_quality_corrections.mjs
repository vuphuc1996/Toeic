import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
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
    if (!sessionStorage.getItem('qc_onb')) {
      localStorage.setItem('tw.prefs.v1', JSON.stringify({
        learnerName: 'Quality QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
      }));
      sessionStorage.setItem('qc_onb', '1');
    }
  });
  return ctx;
}

async function main() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  const report = {
    grammarRuntime: null,
    grammarUiAndPartial: null,
    vocabSrsAndDedup: null,
    retryReshuffleAndPart1: null,
    mockBlankDistinction: null,
    buddyAndEvaluation: null,
    responsive: {}
  };

  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});

    // 1. Grammar Runtime Verification over all 154 raw vs resolved lessons
    {
      const ctx = await onboardedContext(browser, 1280, 800);
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(String(e)));

      await pg.goto(baseUrl + '#/grammar');
      await pg.waitForSelector('#gram-quiz [data-gram-q]');

      const rawData = JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8'));
      const gAudit = await pg.evaluate(async (rawLessons) => {
        const { grammarLessons } = await import('./assets/js/data/loader.js');
        const {
          GRAMMAR_OVERRIDES_META,
          CURATED_LESSON_QUESTIONS,
          QUESTION_OVERRIDES_BY_LESSON,
          getResolvedGrammarQuestions,
          isClonedTemplateQuestions
        } = await import('./assets/js/modules/grammar-overrides.js');
        const { formatExplanationHtml } = await import('./assets/js/modules/shared.js');

        const resolved = await grammarLessons();
        let rawClonedCount = 0;
        let rawClonedWithExercises = 0;
        let rawClonedWithoutExercises = 0;
        let resolvedClonedCount = 0;
        let duplicateStemLessons = [];
        let shortExpRemaining = 0;
        let shortExpFixed = 0;
        let totalQuestions = 0;

        for (let i = 0; i < rawLessons.length; i++) {
          const r = rawLessons[i];
          const res = resolved[i];
          const rawWasCloned = isClonedTemplateQuestions(r.questions);
          if (rawWasCloned) {
            rawClonedCount++;
            if (Array.isArray(r.exercises) && r.exercises.length > 0) rawClonedWithExercises++;
            else rawClonedWithoutExercises++;
          }
          if (isClonedTemplateQuestions(res.questions)) resolvedClonedCount++;

          const qs = getResolvedGrammarQuestions(res);
          totalQuestions += qs.length;
          const stems = qs.map(q => String(q.prompt || q.question || q.sentence || '').trim().toLowerCase());
          if (new Set(stems).size !== stems.length) duplicateStemLessons.push(res.id);

          for (let qi = 0; qi < (r.questions || []).length; qi++) {
            const rq = r.questions[qi];
            const nq = qs[qi];
            if (rq && String(rq.explanation || '').trim().length < 35) {
              if (nq && String(nq.answerExplanation || nq.explanation || '').trim().length >= 35) shortExpFixed++;
              else shortExpRemaining++;
            }
          }
        }

        const prepLesson = resolved.find(l => l.id === 'toeic-prep-time-by-until-within');
        const prepQs = getResolvedGrammarQuestions(prepLesson);
        const prep01Distinct = prepQs[0]?.prompt !== prepQs[1]?.prompt;

        // Check perm alignment in formatExplanationHtml
        const curatedSample = getResolvedGrammarQuestions(resolved.find(l => l.id === 'toeic-part5-noun-suffixes'))[0];
        const permHtml = formatExplanationHtml(curatedSample, { perm: [3, 2, 1, 0], userChoice: 3 });

        return {
          rawCount: rawLessons.length,
          resolvedCount: resolved.length,
          totalQuestions,
          clonedSigCount: GRAMMAR_OVERRIDES_META?.clonedSignaturesCount || 7,
          curatedLessonCount: Object.keys(CURATED_LESSON_QUESTIONS).length,
          overrideGroupCount: Object.keys(QUESTION_OVERRIDES_BY_LESSON).length,
          rawClonedCount,
          rawClonedWithExercises,
          rawClonedWithoutExercises,
          resolvedClonedCount,
          duplicateStemLessons,
          shortExpFixed,
          shortExpRemaining,
          prep01Distinct,
          hasChoiceBreakdown: permHtml.includes('exp-line') && permHtml.includes('✓ Đáp án đúng') && permHtml.includes('exp-detail') && permHtml.includes('Cấu trúc:')
        };
      }, rawData.lessons);

      assert.equal(gAudit.rawCount, 154);
      assert.equal(gAudit.resolvedCount, 154);
      assert.equal(gAudit.rawClonedCount, 70, `Expected 70 raw cloned lessons, got ${gAudit.rawClonedCount}`);
      assert.equal(gAudit.resolvedClonedCount, 0, `Cloned lessons still remaining: ${gAudit.resolvedClonedCount}`);
      assert.deepEqual(gAudit.duplicateStemLessons, [], `Duplicate stems found in lessons: ${gAudit.duplicateStemLessons}`);
      assert.equal(gAudit.prep01Distinct, true, 'toeic-prep-time-by-until-within[0..1] duplicate stem not fixed');
      assert.equal(gAudit.shortExpRemaining, 0, `Short explanations (<35 chars) still remaining: ${gAudit.shortExpRemaining}`);
      assert.equal(gAudit.hasChoiceBreakdown, true, 'Structured per-choice breakdown missing in formatExplanationHtml');
      assert.equal(errs.length, 0, `Grammar runtime pageerrors: ${errs.join('; ')}`);
      report.grammarRuntime = { status: 'PASS', ...gAudit };

      // 2. Grammar UI Lock + Reset + Partial Progress Check (using a curated lesson)
      await pg.evaluate(async () => {
        const { grammarFocusLesson } = await import('./assets/js/modules/content.js');
        grammarFocusLesson('toeic-part5-word-families');
      });
      await pg.waitForSelector('#gram-quiz [data-gram-q="0"]');

      const q0Ans = await pg.evaluate(async () => {
        const { grammarLessons } = await import('./assets/js/data/loader.js');
        const ls = await grammarLessons();
        const l = ls.find(x => x.id === 'toeic-part5-word-families');
        return { id: l.id, ans: l.questions[0].answerIndex };
      });
      const wrongDi = [0, 1, 2, 3].find(x => x !== q0Ans.ans);
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${q0Ans.id}:0:${wrongDi}"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="0"] .badge-err');

      // Check disabled & click-lock (no duplicate bank log)
      const lockedState = await pg.evaluate(async (id) => {
        const btns = [...document.querySelectorAll('#gram-quiz [data-gram-q="0"] [data-act=gans]')];
        const allDisabled = btns.every(b => b.disabled);
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const bank = getQuestionReviewBank();
        const item = Object.values(bank.items).find(x => x.kind === 'grammar' && x.sourceId === id);
        return { allDisabled, seenAfterFirstClick: item?.seen || 0, wrongAfterFirstClick: item?.wrong || 0, attemptsTotal: bank.totals.attempts };
      }, q0Ans.id);
      assert.equal(lockedState.allDisabled, true, 'Grammar option buttons were not disabled after answering');
      assert.equal(lockedState.seenAfterFirstClick, 1);

      // Force click another option on locked Q0 -> must NOT log duplicate
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${q0Ans.id}:0:${q0Ans.ans}"]`, { force: true });
      await pg.waitForTimeout(80);
      const afterSecondClick = await pg.evaluate(async (id) => {
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const bank = getQuestionReviewBank();
        const item = Object.values(bank.items).find(x => x.kind === 'grammar' && x.sourceId === id);
        return { seen: item?.seen || 0, attempts: bank.totals.attempts };
      }, q0Ans.id);
      assert.equal(afterSecondClick.seen, 1, 'Locked Grammar option logged duplicate review entry on 2nd click!');

      // Click Đánh dấu đã học with 1/5 answered -> saves grammarPartial, NOT grammar[id]
      await pg.click('[data-act=gdone]');
      await pg.waitForTimeout(100);
      const partialCheck = await pg.evaluate(async (id) => {
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const p = await loadProgress();
        const bank = getQuestionReviewBank();
        return {
          inGrammarDone: !!p.grammar?.[id],
          hasGrammarScore: !!p.grammarScore?.[id],
          partial: p.grammarPartial?.[id] || null,
          bankGramCount: Object.values(bank.items).filter(x => x.kind === 'grammar' && x.sourceId === id).length
        };
      }, q0Ans.id);
      assert.equal(partialCheck.inGrammarDone, false, 'Incomplete 1/5 lesson was falsely marked complete!');
      assert.equal(partialCheck.hasGrammarScore, false, 'Incomplete 1/5 lesson falsely wrote grammarScore!');
      assert.deepEqual({ answered: partialCheck.partial?.answered, total: partialCheck.partial?.total }, { answered: 1, total: 5 });
      assert.equal(partialCheck.bankGramCount, 1, 'Unanswered questions entered questionReviewBank!');

      // Click Làm lại bài tập -> re-enables options and unlocks new attempt
      await pg.click('[data-act=greset]');
      await pg.waitForTimeout(80);
      const resetState = await pg.evaluate(() => ({
        enabledCount: [...document.querySelectorAll('#gram-quiz [data-gram-q="0"] [data-act=gans]')].filter(b => !b.disabled).length
      }));
      assert.equal(resetState.enabledCount, 4, 'Làm lại bài tập did not unlock options');
      await pg.click(`#gram-quiz [data-act=gans][data-arg="${q0Ans.id}:0:${q0Ans.ans}"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="0"] .badge-ok');
      const secondAttempt = await pg.evaluate(async (id) => {
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const item = Object.values(getQuestionReviewBank().items).find(x => x.kind === 'grammar' && x.sourceId === id);
        return { seen: item?.seen || 0, recovered: item?.recovered || 0 };
      }, q0Ans.id);
      assert.equal(secondAttempt.seen, 2, 'Reset attempt did not record 2nd attempt');
      assert.equal(secondAttempt.recovered, 1, '2nd attempt right did not mark recovered');
      report.grammarUiAndPartial = { status: 'PASS', lockedState, partialCheck, secondAttempt };
      await ctx.close();
    }

    // 3. Single-Source Vocab SRS, Mastered Box>=5 Threshold, Viewed-Only Exclusion, Queue Dedup, Retry Perm Reshuffle & Part 1 Guard
    {
      const ctx = await onboardedContext(browser, 1280, 800);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/review');
      await pg.waitForSelector('#main');

      const srsAndQueueAudit = await pg.evaluate(async () => {
        const {
          recordQuestionReview,
          questionReviewKey,
          questionReviewStats,
          buildUnifiedReviewQueue,
          getWeakTopicsSummary,
          getQuestionReviewBank
        } = await import('./assets/js/modules/review-bank.js');
        const { emptyProgress, stats, vocabPool, writeProgress, loadProgress } = await import('./assets/js/data/progress.js');

        const pool = await vocabPool();
        const wViewed = pool[0];
        const wBox4 = pool[1];
        const wBox5 = pool[2];
        const wWrong = pool[3];

        // Route vocab telemetry through recordQuestionReview -> must NOT enter bank.items
        recordQuestionReview(questionReviewKey('vocab', wViewed.id, 0), { kind: 'vocab', wordId: wViewed.id, word: wViewed.word }, false, { firstAttempt: true });
        recordQuestionReview('gram:g1:q0', { kind: 'grammar', sourceId: 'g1', sourceTitle: 'G1', prompt: 'Q1 ___?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }, true);
        // Promote gram:g1:q0 to box 4 -> NOT mastered yet; box 5 -> mastered
        for (let k = 0; k < 3; k++) recordQuestionReview('gram:g1:q0', { kind: 'grammar', sourceId: 'g1' }, true);
        const stBox4 = questionReviewStats();
        recordQuestionReview('gram:g1:q0', { kind: 'grammar', sourceId: 'g1' }, true);
        const stBox5 = questionReviewStats();

        const bank = getQuestionReviewBank();
        const hasVocabInItems = Object.keys(bank.items).some(k => k.startsWith('vocab:'));

        const p = emptyProgress();
        const now = Date.now();
        p.words[wViewed.id] = { box: 0, seen: 2, right: 0, wrong: 0, last: now, due: now - 1000 };
        p.words[wBox4.id] = { box: 4, seen: 4, right: 4, wrong: 0, last: now, due: now + 10 * 86400000, lastResult: 1 };
        p.words[wBox5.id] = { box: 5, seen: 6, right: 6, wrong: 0, last: now - 5 * 86400000, due: now + 20 * 86400000, lastResult: 1 };
        p.words[wWrong.id] = { box: 0, seen: 2, right: 0, wrong: 2, last: now, due: now - 1000, lastResult: 0 };
        p.mockWrong = { legacy_key_1: now };
        p.p5Wrong = { legacy_p5_1: now };
        await writeProgress(p);
        const loaded = await loadProgress();

        const st = stats(loaded);
        const weak = getWeakTopicsSummary(loaded);
        const built = buildUnifiedReviewQueue(loaded, pool, { limit: 12 });

        const viewedItem = built.queue.find(x => x.wordId === wViewed.id);
        const box4Item = built.queue.find(x => x.wordId === wBox4.id);
        const box5Item = built.queue.find(x => x.wordId === wBox5.id);
        const reviewKeys = built.queue.map(x => x.reviewKey);
        const wordIds = built.queue.map(x => x.wordId).filter(Boolean);
        const fps = built.queue.map(x => x.fingerprint).filter(Boolean);

        return {
          hasVocabInItems,
          vocabTelRecorded: !!bank.vocabTelemetry[wViewed.id],
          stBox4Mastered: stBox4.mastered,
          stBox5Mastered: stBox5.mastered,
          statsViewedOnly: st.viewedOnly,
          statsTested: st.tested,
          viewedInWeakWords: weak.weakWords.some(x => x.id === wViewed.id),
          wrongInWeakWords: weak.weakWords.some(x => x.id === wWrong.id),
          viewedTier: viewedItem?.tier,
          viewedTierLabel: viewedItem?.tierLabel,
          box4InTier4: box4Item?.tier === 4,
          box5Tier: box5Item?.tier,
          uniqueKeys: new Set(reviewKeys).size === reviewKeys.length,
          uniqueWordIds: new Set(wordIds).size === wordIds.length,
          uniqueFingerprints: new Set(fps).size === fps.length,
          legacyPreserved: !!loaded.mockWrong?.legacy_key_1 && !!loaded.p5Wrong?.legacy_p5_1
        };
      });

      assert.equal(srsAndQueueAudit.hasVocabInItems, false, 'vocab:* leaked into bank.items');
      assert.equal(srsAndQueueAudit.vocabTelRecorded, true);
      assert.equal(srsAndQueueAudit.stBox4Mastered, 0, 'Box 4 wrongly counted as mastered');
      assert.equal(srsAndQueueAudit.stBox5Mastered, 1, 'Box 5 failed to count as mastered');
      assert.equal(srsAndQueueAudit.statsViewedOnly, 1);
      assert.equal(srsAndQueueAudit.statsTested, 3);
      assert.equal(srsAndQueueAudit.viewedInWeakWords, false, 'Viewed-only word leaked into weakWords');
      assert.equal(srsAndQueueAudit.wrongInWeakWords, true);
      assert.equal(srsAndQueueAudit.viewedTier, 3, 'Viewed-only word must be in Tier 3, not Tier 1');
      assert.equal(srsAndQueueAudit.box4InTier4, false, 'Box 4 entered Tier 4 masteredPool');
      assert.equal(srsAndQueueAudit.box5Tier, 4, 'Box 5 missing from Tier 4 masteredPool');
      assert.equal(srsAndQueueAudit.uniqueKeys, true);
      assert.equal(srsAndQueueAudit.uniqueWordIds, true);
      assert.equal(srsAndQueueAudit.uniqueFingerprints, true);
      assert.equal(srsAndQueueAudit.legacyPreserved, true);
      report.vocabSrsAndDedup = { status: 'PASS', ...srsAndQueueAudit };

      // 4. Flashcard Retry Permutation Reshuffle + Immediate Wrong SRS Write + Reload
      await pg.goto(baseUrl + '#/flashcards');
      await pg.waitForSelector('[data-act=fstart]');
      await pg.click('[data-act=fstart]');
      await pg.waitForSelector('[data-act=fnext]');
      for (let i = 0; i < 10; i++) await pg.click('[data-act=fnext]');
      await pg.waitForSelector('[data-act=fquizans],[data-act=ffillsub]');

      // Find an ABCD item to fail intentionally & verify perm reshuffles on retry
      const fcResult = await pg.evaluate(async () => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const { redraw } = await import('./assets/js/modules/screens.js');
        const f = getSession('flashcards');
        const abcdIdx = f.quiz.queue.findIndex(idx => f.quiz.items[idx].mode === 'abcd');
        f.quiz.cursor = abcdIdx;
        setSession('flashcards', f);
        redraw();
        const it = f.quiz.items[f.quiz.queue[abcdIdx]];
        return { wordId: it.wordId, ansIdx: it.answerIndex, permBefore: [...it.perm], qIdx: f.quiz.queue[abcdIdx] };
      });
      const fcWrongDi = fcResult.permBefore.findIndex(oi => oi !== fcResult.ansIdx);
      await pg.click(`[data-act=fquizans][data-arg="${fcWrongDi}"]`);
      await pg.waitForSelector('[data-act=fqcont]');

      const immediateWrongSrs = await pg.evaluate(async (wid) => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        return { wrong: ctx.progress.words[wid]?.wrong || 0, lastResult: ctx.progress.words[wid]?.lastResult };
      }, fcResult.wordId);
      assert(immediateWrongSrs.wrong >= 1 && immediateWrongSrs.lastResult === 0, 'Flashcard wrong did not immediately sync SRS recordAnswer(..., 0)');

      await pg.click('[data-act=fqcont]');
      await pg.waitForTimeout(80);
      const fcAfterContinue = await pg.evaluate(async (qIdx) => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        return getSession('flashcards').quiz.items[qIdx].perm;
      }, fcResult.qIdx);
      assert.notDeepEqual(fcAfterContinue, fcResult.permBefore, 'Flashcard retry did not reshuffle perm!');

      // Review Engine Part 1 guard vs non-Part 1 reshuffle on wrong retry
      await pg.evaluate(async () => {
        const { setSession } = await import('./assets/js/modules/sessions.js');
        const { recordQuestionReview } = await import('./assets/js/modules/review-bank.js');
        setSession('questionReviewBank', null);
        recordQuestionReview('listening:p1_test:0', {
          kind: 'listening', sourceId: 'p1_test', sourceTitle: 'Part 1 Photo', part: 'Part 1', isPart1: true,
          prompt: 'Select statement describing the photo', choices: ['A opt', 'B opt', 'C opt', 'D opt'], answerIndex: 1,
          rawSegments: ['He is typing.', 'She is reading.', 'They are walking.', 'A desk is empty.']
        }, false);
        recordQuestionReview('grammar:g_test:0', {
          kind: 'grammar', sourceId: 'g_test', sourceTitle: 'Tense Check', isPart1: false,
          prompt: 'She ___ yesterday.', choices: ['go', 'went', 'goes', 'going'], answerIndex: 1
        }, false);
      });
      await pg.goto(baseUrl + '#/review');
      await pg.reload();
      await pg.waitForSelector('[data-act=rstart][data-arg="all"]');
      await pg.click('[data-act=rstart][data-arg="all"]');
      await pg.waitForSelector('[data-act=rquizans]');

      const rvPermTest = await pg.evaluate(async () => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const p1 = r.queue.find(x => x.isPart1);
        const nonP1 = r.queue.find(x => x.itemType === 'question' && !x.isPart1);
        return {
          p1Perm: p1?.perm,
          nonP1Key: nonP1?.reviewKey,
          nonP1PermBefore: nonP1?.perm ? [...nonP1.perm] : null,
          nonP1Ans: nonP1?.answerIndex
        };
      });
      assert.deepEqual(rvPermTest.p1Perm, [0, 1, 2, 3], 'Part 1 shuffled on initial Review queue build!');

      // Force failure on both Part 1 and non-Part 1 -> verify retryClone perms
      const retryQueueCheck = await pg.evaluate(async () => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const { redraw } = await import('./assets/js/modules/screens.js');
        const r = getSession('review');
        const p1Idx = r.queue.findIndex(x => x.isPart1);
        r.cursor = p1Idx;
        setSession('review', r);
        redraw();
        return { p1Idx, p1Ans: r.queue[p1Idx].answerIndex, p1Perm: r.queue[p1Idx].perm };
      });
      const p1WrongDi = retryQueueCheck.p1Perm.findIndex(oi => oi !== retryQueueCheck.p1Ans);
      await pg.click(`[data-act=rquizans][data-arg="${p1WrongDi}"]`);
      await pg.click('[data-act=rcont]');
      await pg.waitForTimeout(60);

      const nonP1Trigger = await pg.evaluate(async (nonP1Key) => {
        const { getSession, setSession } = await import('./assets/js/modules/sessions.js');
        const { redraw } = await import('./assets/js/modules/screens.js');
        const r = getSession('review');
        const idx = r.queue.findIndex(x => x.reviewKey === nonP1Key && !x._wrongInRun);
        r.cursor = idx;
        setSession('review', r);
        redraw();
        return { ans: r.queue[idx].answerIndex, perm: [...r.queue[idx].perm] };
      }, rvPermTest.nonP1Key);
      const nonP1WrongDi = nonP1Trigger.perm.findIndex(oi => oi !== nonP1Trigger.ans);
      await pg.click(`[data-act=rquizans][data-arg="${nonP1WrongDi}"]`);
      await pg.click('[data-act=rcont]');
      await pg.waitForTimeout(60);

      const afterRetryPerms = await pg.evaluate(async (nonP1Key) => {
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const r = getSession('review');
        const p1Retry = r.queue.findLast(x => x.isPart1 && x._wrongInRun);
        const nonP1Retry = r.queue.findLast(x => x.reviewKey === nonP1Key && x._wrongInRun);
        return { p1RetryPerm: p1Retry?.perm, nonP1RetryPerm: nonP1Retry?.perm };
      }, rvPermTest.nonP1Key);
      assert.deepEqual(afterRetryPerms.p1RetryPerm, [0, 1, 2, 3], 'Part 1 was shuffled on wrong retry!');
      assert.notDeepEqual(afterRetryPerms.nonP1RetryPerm, nonP1Trigger.perm, 'Non-Part 1 question was NOT reshuffled on wrong retry!');
      report.retryReshuffleAndPart1 = { status: 'PASS', fcPermBefore: fcResult.permBefore, fcPermAfter: fcAfterContinue, p1RetryPerm: afterRetryPerms.p1RetryPerm, nonP1PermBefore: nonP1Trigger.perm, nonP1PermAfter: afterRetryPerms.nonP1RetryPerm };
      await ctx.close();
    }

    // 5. Mock Test Unanswered Blanks Distinction & Buddy Analytics
    {
      const ctx = await onboardedContext(browser, 1280, 800);
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '#/mocktest');
      await pg.waitForSelector('[data-act=mstart]');
      await pg.click('[data-act=mstart]');
      await pg.waitForSelector('[data-act=ans]');

      // Answer Q0 right, Q1 wrong, leave Q2..Q19 blank!
      const qAnswers = await pg.evaluate(async () => {
        const { ctx } = await import('./assets/js/modules/screens.js');
        const { getSession } = await import('./assets/js/modules/sessions.js');
        const m = getSession('mocktest');
        return {
          q0Ans: ctx.p5[0].answerIndex, q0Perm: m.perms[0],
          q1Ans: ctx.p5[1].answerIndex, q1Perm: m.perms[1],
          total: m.limit
        };
      });
      await pg.click(`[data-act=ans][data-arg="${qAnswers.q0Perm.indexOf(qAnswers.q0Ans)}"]`);
      await pg.click('[data-act=mnext]');
      const q1WrongDi = qAnswers.q1Perm.findIndex(oi => oi !== qAnswers.q1Ans);
      await pg.click(`[data-act=ans][data-arg="${q1WrongDi}"]`);
      await pg.click('[data-act=msubmit]');
      await pg.click('[data-act=mconfirm]');
      await pg.waitForSelector('dialog[open]');
      await pg.click('dialog [data-v=ok]');
      await pg.waitForSelector('.qmap .chip.ok');

      // Navigate to Q2 (unanswered blank)
      await pg.click('.qmap [data-act=goq][data-arg="2"]');
      await pg.waitForTimeout(60);
      const mockBlankAudit = await pg.evaluate(async () => {
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
        const p = await loadProgress();
        const bank = getQuestionReviewBank();
        return {
          hist0: p.mockHistory[0] ? { good: p.mockHistory[0].good, answered: p.mockHistory[0].answered, unanswered: p.mockHistory[0].unanswered, total: p.mockHistory[0].total } : null,
          blankChips: document.querySelectorAll('.qmap [data-unanswered="1"]').length,
          okChips: document.querySelectorAll('.qmap .chip.ok').length,
          badChips: document.querySelectorAll('.qmap .chip.bad').length,
          blankBadgeText: [...document.querySelectorAll('#main .badge-warn')].map(e => e.textContent).join(' | '),
          bankPart5Count: Object.values(bank.items).filter(x => x.kind === 'part5').length
        };
      });
      assert.deepEqual(mockBlankAudit.hist0, { good: 1, answered: 2, unanswered: 18, total: 20 });
      assert.equal(mockBlankAudit.blankChips, 18);
      assert.equal(mockBlankAudit.okChips, 1);
      assert.equal(mockBlankAudit.badChips, 1);
      assert(mockBlankAudit.blankBadgeText.includes('Bỏ trống (Chưa trả lời)'));
      assert.equal(mockBlankAudit.bankPart5Count, 2, 'Unanswered mock questions leaked into review-bank');
      report.mockBlankDistinction = { status: 'PASS', ...mockBlankAudit };

      // Verify Buddy Report & Evaluation metrics
      await pg.goto(baseUrl + '#/buddy');
      await pg.waitForSelector('.buddy-report');
      const buddyAudit = await pg.evaluate(async () => {
        const { loadProgress } = await import('./assets/js/data/progress.js');
        const { computeEvaluation } = await import('./assets/js/data/evaluation.js');
        const p = await loadProgress();
        const ev = computeEvaluation(p, {});
        const txt = document.querySelector('.buddy-report')?.innerText || '';
        return {
          hasTestedLabel: txt.includes('đã kiểm tra'),
          hasViewedOnlyLabel: txt.includes('mới xem'),
          hasTimeLabel: txt.includes('Thời gian đã ghi nhận (7 ngày)'),
          hasGrammarQuesLabel: txt.includes('câu NP đã ôn'),
          evalFields: {
            grammarPartialCount: ev.details.R.grammarPartialCount,
            grammarQuestionsCount: ev.details.R.grammarQuestionsCount,
            vocabViewedOnly: ev.reviewSummary.vocabViewedOnly,
            vocabTested: ev.reviewSummary.vocabTested,
            vocabMastered: ev.reviewSummary.vocabMastered
          }
        };
      });
      assert(buddyAudit.hasTestedLabel && buddyAudit.hasViewedOnlyLabel && buddyAudit.hasTimeLabel && buddyAudit.hasGrammarQuesLabel, `Buddy report missing breakdown: ${JSON.stringify(buddyAudit)}`);
      assert(typeof buddyAudit.evalFields.vocabViewedOnly === 'number' && typeof buddyAudit.evalFields.grammarPartialCount === 'number');
      report.buddyAndEvaluation = { status: 'PASS', ...buddyAudit };
      await ctx.close();
    }

    // 6. Responsive & Runtime QA across all 6 required viewports & 10 core screens
    const viewports = [
      [320, 740],
      [390, 844],
      [768, 1024],
      [820, 1180],
      [1180, 820],
      [1366, 768]
    ];
    const routes = [
      { name: 'Home_Eval', hash: '#/dashboard', waitSel: '.eval-groups' },
      { name: 'Dictionary', hash: '#/dictionary', waitSel: '[data-in=dict]' },
      { name: 'Grammar', hash: '#/grammar', waitSel: '[data-act=gsel],#gram-quiz' },
      { name: 'Flashcards', hash: '#/flashcards', waitSel: '[data-act=fstart]' },
      { name: 'Review', hash: '#/review', waitSel: '[data-act=rstart]' },
      { name: 'Listening', hash: '#/listening', waitSel: '#lis-q,#main .card' },
      { name: 'Reading', hash: '#/reading', waitSel: '#rd-q,#main .card' },
      { name: 'MockTest', hash: '#/mocktest', waitSel: '[data-act=mstart]' },
      { name: 'Buddy', hash: '#/buddy', waitSel: '.buddy-report' }
    ];

    for (const [w, h] of viewports) {
      const vpKey = `${w}x${h}`;
      const ctx = await onboardedContext(browser, w, h);
      const pg = await ctx.newPage();
      const pageErrors = [];
      const consoleErrors = [];
      const failedRequests = [];
      pg.on('pageerror', e => pageErrors.push(String(e)));
      pg.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      pg.on('requestfailed', req => failedRequests.push(`${req.method()} ${req.url()} -> ${req.failure()?.errorText}`));
      pg.on('response', res => { if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`); });

      const screenChecks = {};
      for (const rt of routes) {
        await pg.goto(baseUrl + rt.hash);
        await pg.waitForSelector(rt.waitSel, { timeout: 6000 });
        if (await pg.locator('dialog.pwa-mobile-notice[open]').count()) {
          await pg.click('dialog.pwa-mobile-notice [data-v=continue]');
          await pg.waitForTimeout(80);
        }
        await pg.waitForTimeout(120);
        const chk = await pg.evaluate(() => {
          const ov = document.documentElement.scrollWidth - innerWidth;
          const smallTargets = [];
          for (const el of document.querySelectorAll('#main .btn, #main .chip, #main .opt')) {
            const rc = el.getBoundingClientRect();
            if (!rc.width || !rc.height) continue;
            if (rc.width < 43.5 || rc.height < 43.5) {
              smallTargets.push({ tag: el.tagName, act: el.dataset.act || '', text: (el.innerText || '').trim().slice(0, 30), w: Math.round(rc.width), h: Math.round(rc.height) });
            }
          }
          return { ov, smallTargets };
        });
        assert.equal(chk.ov, 0, `${vpKey} ${rt.name} horizontal overflow: ${chk.ov}px`);
        assert.equal(chk.smallTargets.length, 0, `${vpKey} ${rt.name} small touch targets: ${JSON.stringify(chk.smallTargets)}`);
        screenChecks[rt.name] = { overflow: chk.ov, smallTargets: chk.smallTargets.length };
      }

      // Check reload persistence on last screen
      await pg.reload();
      await pg.waitForSelector('.buddy-report');
      assert.equal(pageErrors.length, 0, `${vpKey} pageErrors: ${pageErrors.join('; ')}`);
      assert.equal(consoleErrors.length, 0, `${vpKey} consoleErrors: ${consoleErrors.join('; ')}`);
      assert.equal(failedRequests.length, 0, `${vpKey} failedRequests: ${failedRequests.join('; ')}`);
      report.responsive[vpKey] = { status: 'PASS', screens: screenChecks };
      await ctx.close();
    }

    console.log('QUALITY_CORRECTIONS_QA_PASS', JSON.stringify(report, null, 2));
  } finally {
    await browser?.close();
    srv.close();
  }
}

main().catch(err => {
  console.error('QUALITY_CORRECTIONS_QA_FAIL', err);
  process.exit(1);
});
