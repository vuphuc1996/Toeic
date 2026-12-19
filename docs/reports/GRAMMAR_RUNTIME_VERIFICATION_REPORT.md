> **STATUS: SUPERSEDED (2026-12-18)** — `GRAM-001` (slash-separated groups, correlative quote guards, Vietnamese verb lookahead, `dedupeLetterLines`) and `toeic-part5-inv-cond-q1` (`If`→`Unless` + draft note removal) have been fixed and verified across 4,669 shuffle checks. See `docs/PROJECT_STATUS.md` and `docs/reports/AUDIT_REGISTER.md`.

# GRAMMAR RUNTIME VERIFICATION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate`)
- **Reference Baseline Commit:** `12f2a37387370c2c9ffe78142db52a7d52574cf7`
- **Local Git Verification Status:** `NOT_VERIFIED`
- **Relevant Files:**
  - `assets/js/modules/grammar-overrides.js` (SHA256: `23faaccbce60d38e8794cda88a04ccea0a73a1913e172b2130424f0a2400592a`)
  - `assets/js/data/loader.js` (SHA256: `3c808a33734529cacc649fc4a7a663c0cd68d5687bb9ef31286d8c080285e68f`)
  - `assets/js/modules/content.js` (SHA256: `67a52fc99f6da3ba71070b65fce2a16afd84069ee33a67777aa744d9255d8d53`)
  - `assets/js/modules/shared.js` (SHA256: `48dce384a465c4663e031b926c5fec1e8faa25525fdff7d1c702d25bd5b365a6`)
- **Status:** `PASS` (Runtime & UX verified; `523` legacy non-cloned/unmasked questions remain in `PROPOSED` editorial backlog for hand-authored 4-choice breakdowns)

---

## 1. Critical Bug Found & Fixed During Verification

- **Initial Test Failure (`test_quality_corrections.mjs`):**
  - `AssertionError: Expected 70 raw cloned lessons, got 6 !== 70`
- **Root Cause (`assets/js/modules/grammar-overrides.js:21–63` & `2122–2130`):**
  1. Only 1 of the 7 `CLONED_SIGNATURES` (`sentence-svo` group, 6 lessons) matched `data/grammar/lessons.json`; the other 6 signatures (covering 64 cloned lessons) had mismatched stems on items 3–5, so `isClonedTemplateQuestions()` returned `false` and left **64 out of 70** cloned lessons unreplaced at runtime.
  2. When unmasking the 52 `exercises[]` lessons (`157` questions), 12 questions had `<35`-char explanations and `getResolvedGrammarQuestions` branch 2 did not apply `QUESTION_OVERRIDES_BY_LESSON`.
- **Fix Applied:**
  1. Replaced `CLONED_SIGNATURES` (lines 13–63) with exact 5-stem signatures extracted from all 7 cloned groups in `data/grammar/lessons.json`.
  2. Added 12 curated overrides (with 4-choice breakdowns, tips, and `grammarRule`) for the 12 thin `exercises[]` items inside `QUESTION_OVERRIDES_BY_LESSON`, and wired `exPatches` into branch 2 of `getResolvedGrammarQuestions()`.

---

## 2. Verified Dataset Breakdown (`data/grammar/lessons.json` Unmodified)

Measured directly via `node qa/test_quality_corrections.mjs` (`Exit Code: 0`) and `applyGrammarRuntimeOverrides`:

- **Total lessons:** `154` raw -> `154` resolved
- **70 Cloned Category-Template Lessons Identified:**
  - Group sizes: `6 + 11 + 17 + 6 + 10 + 15 + 5 = 70`
  - Breakdown by `exercises[]` presence: `58` with `exercises[]`, `12` without `exercises[]`
  - Runtime resolution applied:
    - `18` curated 5-question lessons (`90` questions: `6` foundational lessons replacing 2-item `exercises[]` + all `12` `toeic-part5-*` lessons missing `exercises[]`)
    - `52` lessons with unmasked original `exercises[]` (`157` questions, `2–4` per lesson, `badAns: 0`)
- **84 Non-Cloned Lessons (`420` questions):**
  - Fixed `toeic-prep-time-by-until-within[1]` duplicate stem (`prep01Distinct: true`).
  - Upgraded all `<35`-char explanations across both raw `questions[]` (`41` items) and unmasked `exercises[]` (`12` items).
- **Post-Resolution Metrics Across All `154` Lessons / `667` Questions:**
  - `resolvedClonedCount`: `0`
  - `duplicateStemLessons`: `[]` (`0` across all `154` lessons)
  - `missingExp`: `0`
  - `shortExp (< 35 chars)`: `0`
  - `withChoiceBreakdown` (hand-authored 4-choice breakdowns): `144`
  - `fallbackChoiceHint` (rule-based non-guessed distractor hint + verified top rationale): `523` (**PROPOSED editorial backlog**)

---

## 3. UI, Answer Handler, Review Bank & Buddy Alignment (`PASS`)

- `loader.js` wraps `grammarLessons()` with `applyGrammarRuntimeOverrides(...)`, ensuring UI renderer (`content.js`), Review Bank (`recordGrammarAttempt`), and Buddy (`contentAiPayload`) consume the identical resolved questions.
- Option click disables `.chip[data-act=gans]` (`allDisabled: true`); forced 2nd click is ignored (`seenAfterFirstClick: 1`, zero duplicate `questionReviewBank` logs).
- `formatExplanationHtml()` renders top explanation verbatim (`qa/test_p1b.mjs` compatible), permutation-aligned per-choice breakdown (`[data-gram-exp]`), and `grammarRule` while omitting `[data-gram-exp]` cleanly when empty (`test_p1b.mjs` test #6).
- `"Làm lại bài tập"` (`[data-act=greset]` -> `grammarReset`) unlocks a fresh attempt (`seen: 2, recovered: 1`).
- Incomplete quiz (`1/5` answered + `"Đánh dấu đã học"`) writes `progress.grammarPartial[id]` (`answered: 1, total: 5`) without marking `progress.grammar[id]` complete, without writing `grammarScore[id]`, and without pushing 4 unanswered items into `questionReviewBank`.
