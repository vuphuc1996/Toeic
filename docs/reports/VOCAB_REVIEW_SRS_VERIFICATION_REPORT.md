# VOCABULARY, UNIFIED REVIEW & SRS VERIFICATION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate`)
- **Reference Baseline Commit:** `12f2a37387370c2c9ffe78142db52a7d52574cf7`
- **Local Git Verification Status:** `NOT_VERIFIED`
- **Relevant Files:**
  - `assets/js/data/progress.js` (`4a55620d20aabce35d69ed2172efce0f1f6fadeb566466c3221eb634fb3a3ae`)
  - `assets/js/modules/review-bank.js` (`d736d10ee76860ce2f1311a17e0599e632303bebbf5dc80d3c3e88377f10e3f5`)
  - `assets/js/modules/learn.js` (`f69537db086907f6203f212b287cf5765921cbd29ae9abe12d6f963e39123d09`)
  - `assets/js/data/evaluation.js` (`2d4234a4abd740c9344071f69cc32e6bb70f402fda6e6e93967dcf`)
  - `assets/js/ui/buddy.js` (`a9ccd19f0bb732e190eeb63798193fa5215f8d7ca04d8708db7660b7b6c9f6bf`)
- **Status:** `PASS`

---

## 1. Single-Source Vocabulary SRS & Zero Duplication (`PASS`)

- **Single Source Verified:** Vocabulary Leitner box (`0–6`), `seen`, `right`, `wrong`, `last`, `due`, and `lastResult` live exclusively in `progress.words` (`assets/js/data/progress.js`).
- **No `vocab:*` Duplication in `questionReviewBank.items`:**
  - `recordQuestionReview` (`review-bank.js:95–142`) routes `vocab` / `flashcard` events to `bank.vocabTelemetry[wid]`, `bank.totals`, and `bank.history`, deleting any legacy `bank.items['vocab:...']` key instead of duplicating SRS items inside `bank.items`.
  - Verified by `qa/test_quality_corrections.mjs`: `hasVocabInItems: false`, `vocabTelRecorded: true`.
- **Aligned Mastered Threshold (`box >= 5`):**
  - `progress.js:58` (`stats`), `review-bank.js:234` (`questionReviewStats`), `review-bank.js:308,373` (Tier 4), and `review-bank.js:528` (`vocabBreakdown`) all enforce `box >= 5 && lastResult !== 0`.
  - Verified: `box = 4` -> `stBox4Mastered: 0`, `box4InTier4: false`; `box = 5` -> `stBox5Mastered: 1`, `box5Tier: 4`.
- **Viewed-Only vs Tested Separation:**
  - Viewed-only words (`seen > 0, right === 0, wrong === 0`) are counted in `stats().viewedOnly` and routed to Tier 3 (`'Từ mới xem · chưa kiểm tra'`), NEVER into `weakWords` or Tier 1 (`viewedInWeakWords: false`, `viewedTier: 3`).
- **Immediate SRS Sync in Flashcard & Review Quizzes:**
  - Wrong answers in `evaluateFlashQuizAnswer()` and `evaluateReviewAnswer()` call `recordAnswer(ctx.progress, item.wordId, 0)` immediately (`immediateWrongSrs.wrong >= 1 && lastResult === 0`), while recovered answers use `quality = 1` (not `0`) and 1st-try right answers use `quality = 2`.

---

## 2. Queue Deduplication, Retry Reshuffling & Part 1 Audio Mapping (`PASS`)

- **Queue Deduplication:** `buildUnifiedReviewQueue()` enforces `seenKeys`, `seenWordIds`, and `seenFingerprints` (`uniqueKeys: true`, `uniqueWordIds: true`, `uniqueFingerprints: true`).
- **Retry Reshuffling vs Part 1 Guard:**
  - **Flashcards (`learn.js:465–482`):** When continuing after a wrong ABCD answer, `flashQuizContinue()` calls `reshufflePerm()` on `prevItem.perm` (`[1,2,0,3]` -> `[0,3,1,2]`) and saves session state cleanly across page reload.
  - **Unified Review (`learn.js:785–805`):** Non-Part 1 question retries reshuffle `perm` (`[0,2,1,3]` -> `[3,0,2,1]`), vocab retries alternate `abcd <-> fill` or reshuffle `perm`, and Part 1 retries strictly preserve `[0, 1, 2, 3]` (`p1RetryPerm: [0,1,2,3]`) so audio A–D mapping never drifts.
- **Stable Review Keys (`content.js` & `learn.js`):**
  - `grammar:<lessonId>:<qid|qIdx>`, `listening:<itemId>:<qid|qIdx>`, `reading:<itemId>:<qid|qIdx>`, `roadmap:<lessonId>:<qid>`, `part5:<qid>`.

---

## 3. Mock Test Blanks & Legacy Data Preservation (`PASS`)

- Unanswered Mock Test questions (`m.ans[i] === undefined`) do NOT enter `p5Wrong`, `mockWrong`, or `questionReviewBank`, are stored as `{ answered: 2, unanswered: 18 }` in `mockHistory`, display `18` `[data-unanswered="1"]` map chips (`.chip.mk`), and show badge `'Bỏ trống (Chưa trả lời)'`.
- Legacy user fields (`progress.words`, `progress.mockWrong`, `progress.p5Wrong`, `progress.grammarScore`, `progress.mockHistory`) remain preserved across `loadProgress()`/`writeProgress()` (`legacyPreserved: true`).
- `computeEvaluation()` and `Buddy` (`renderBuddyReportCard`, `resolveCompanionReply`, `buildContextReply`) reflect tested vs viewed-only vocab, grammar question counts, partial lessons, and small-sample warnings (`'cần theo dõi thêm'` when `attempts < 3`) without revealing pre-answer solutions.
