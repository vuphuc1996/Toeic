# GRAM-002 PILOT REMEDIATION REPORT (20 Questions — Phase 2)

- **Date:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`91e324de9a4cb4a6122cffd483e224d402aad201` — **`PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF`**)
- **CI / Pages Verification:** QA **Run #4 (`50731864828`) — `success`** | Pages **Run #1145 (`50731863684`) — `success`** (see Phase 2.1 AI review in `docs/reports/GRAM002_PILOT_EDITORIAL_REVIEW.md`)
- **Decision Ref:** `DEC-009`
- **File Modified:** `assets/js/modules/grammar-overrides.js` (`QUESTION_OVERRIDES_BY_LESSON`)
- **Protected File Preserved Untouched:** `data/grammar/lessons.json` (SHA-256 `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d`)
- **Machine-Readable Mirror:** `docs/reports/GRAM002_PILOT_REMEDIATION.json`

---

## 1. Architectural Conflict & Chosen Resolution (`DEC-009`)

Editing `data/grammar/lessons.json` directly would break **all three** existing integrity gates:
1. `data/manifest.json:6187` SHA-1 (`"data/grammar/lessons.json": "850bb68f057c41b4c27f8450734b537e96dcff02"`) — breaks `loader.js` / `test_data_cache_update.mjs`.
2. `.github/workflows/qa.yml:52` — asserts `data/**` SHA-256 equals `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`.
3. Three QA baseline assertions: `qa/test_flashcard_learning_flow.mjs:9`, `qa/test_hardening_phase.mjs:9`, `qa/test_srs_classification.mjs:9`.

**Resolution:** Store all 20 pilot curated explanations in **`assets/js/modules/grammar-overrides.js`** inside `QUESTION_OVERRIDES_BY_LESSON` (the exact existing runtime override mechanism used across 37 prior lesson groups). Each override sets **both** `explanation` and `answerExplanation`, plus `choiceExplanations` (4 distinct Vietnamese entries), `tip`, and `grammarRule`. Neither `id`, `question`/`stem`, `choices`, nor `answerIndex` is overwritten.

> **Important Note for Owner:** In Phase 3, you may either keep batching curated entries inside `grammar-overrides.js` (zero hash churn) or consolidate them into `data/grammar/lessons.json` in one coordinated PR that updates `data/manifest.json`, `.github/workflows/qa.yml:52`, and the 3 QA baseline hashes together.

---

## 2. Pilot Coverage & Selection Rationale

- **Total pilot items:** **`20`** (`3` mandatory English-only + `17` representative items)
- **Categories covered (7/7):** `WORD` (3), `VERB` (3), `MODIFIER` (3), `CLAUSE` (3), `SENTENCE` (2), `TENSE` (3), `OTHER` (3)
- **CEFR spread:** `A1–B1`, `A2–B1`, `A2–B2`, `B1`, `B1–B2`, `B2`, `C1`
- **Source field spread:** `16` from `exercises[]` (restored cloned lessons) + `4` from `questions[]`
- **Fallback delta:** `523` (Phase 1 baseline) → **`503`** remaining generic fallback questions (20 removed cleanly; 0 templated filler)

| # | Lesson ID | Index / Question ID | Cat | CEFR | Source | Selection Rationale | Answer | Editorial Status |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `verb-patterns-toeic` | `2` / `verb-patterns-toeic-ex-3` | `VERB` | `B1–B2` | `exercises[]` | **Mandatory English-only #1** (`GRAM-002-ENG-001`) | `to complete` | `NEEDS_HUMAN_SIGN_OFF` |
| 2 | `toeic-wish-would-rather-it-is-time` | `1` / `:1` | `TENSE` | `B2` | `questions[]` | **Mandatory English-only #2** (`GRAM-002-ENG-002`) | `called` | `NEEDS_HUMAN_SIGN_OFF` |
| 3 | `toeic-perfect-participle-having-v3` | `3` / `:3` | `CLAUSE` | `C1` | `questions[]` | **Mandatory English-only #3** (`GRAM-002-ENG-003`) | `informed` | `NEEDS_HUMAN_SIGN_OFF` |
| 4 | `parts-of-speech` | `0` / `parts-of-speech-ex-1` | `WORD` | `A1–B1` | `exercises[]` | `WORD` adverb after passive (**stem flagged below**) | `accurately` | `NEEDS_HUMAN_SIGN_OFF` |
| 5 | `nouns-countability` | `0` / `nouns-countability-ex-1` | `WORD` | `A2–B1` | `exercises[]` | `WORD` uncountable noun with `much` | `paper` | `NEEDS_HUMAN_SIGN_OFF` |
| 6 | `participial-adjectives-toeic` | `0` / `participial-adjectives-toeic-ex-1` | `WORD` | `B1` | `exercises[]` | `WORD` `-ing` vs `-ed` participial adjectives | `interesting` | `NEEDS_HUMAN_SIGN_OFF` |
| 7 | `subject-verb-agreement` | `0` / `subject-verb-agreement-ex-1` | `VERB` | `A2–B1` | `exercises[]` | `VERB` singular head noun + `of` + plural | `is` | `NEEDS_HUMAN_SIGN_OFF` |
| 8 | `passive-voice` | `0` / `passive-voice-ex-1` | `VERB` | `B1–B2` | `exercises[]` | `VERB` past simple passive with `by`-agent | `were reviewed` | `NEEDS_HUMAN_SIGN_OFF` |
| 9 | `prepositions-place` | `0` / `prepositions-place-ex-1` | `MODIFIER` | `A2–B1` | `exercises[]` | `MODIFIER` point-location preposition (`at`) | `at` | `NEEDS_HUMAN_SIGN_OFF` |
| 10 | `dependent-prepositions-business-toeic` | `0` / `dependent-prepositions-business-toeic-ex-1` | `MODIFIER` | `B1–B2` | `exercises[]` | `MODIFIER` collocation (`comply with`) | `with` | `NEEDS_HUMAN_SIGN_OFF` |
| 11 | `prepositions-time-deadlines-toeic` | `0` / `prepositions-time-deadlines-toeic-ex-1` | `MODIFIER` | `A2–B2` | `exercises[]` | `MODIFIER` deadline (`by` vs `until`/`within`) | `by` | `NEEDS_HUMAN_SIGN_OFF` |
| 12 | `conditionals` | `0` / `conditionals-ex-1` | `CLAUSE` | `B1–B2` | `exercises[]` | `CLAUSE` first conditional | `submits` | `NEEDS_HUMAN_SIGN_OFF` |
| 13 | `reduced-relative-participial-clauses-toeic` | `0` / `reduced-relative-participial-clauses-toeic-ex-1` | `CLAUSE` | `B1–B2` | `exercises[]` | `CLAUSE` passive reduced relative clause | `stored` | `NEEDS_HUMAN_SIGN_OFF` |
| 14 | `parallel-structure-toeic` | `0` / `parallel-structure-toeic-ex-1` | `SENTENCE` | `B1–B2` | `exercises[]` | `SENTENCE` parallel gerunds after `for` | `coordinating` | `NEEDS_HUMAN_SIGN_OFF` |
| 15 | `batch025-inversion-negative-adverbials-toeic` | `0` / `batch025-inversion-negative-adverbials-toeic-ex-1` | `SENTENCE` | `B2` | `exercises[]` | `SENTENCE` negative adverbial inversion (`Rarely`) | `does` | `NEEDS_HUMAN_SIGN_OFF` |
| 16 | `perfect-tense-sequence-toeic` | `0` / `perfect-tense-sequence-toeic-ex-1` | `TENSE` | `B1–B2` | `exercises[]` | `TENSE` past perfect (`By the time`) | `had finalized` | `NEEDS_HUMAN_SIGN_OFF` |
| 17 | `toeic-future-perfect-continuous` | `0` / `q-futp-1` | `TENSE` | `B2` | `questions[]` | `TENSE` future perfect (`By the end of...`) | `will have opened` | `NEEDS_HUMAN_SIGN_OFF` |
| 18 | `conjunctions` | `0` / `conjunctions-ex-1` | `OTHER` | `B1–B2` | `exercises[]` | `OTHER` causal conjunction vs contrast/preposition | `because` | `NEEDS_HUMAN_SIGN_OFF` |
| 19 | `transition-connectors-part6-toeic` | `0` / `transition-connectors-part6-toeic-ex-1` | `OTHER` | `B1–B2` | `exercises[]` | `OTHER` conjunctive adverb (`; therefore,`) | `therefore` | `NEEDS_HUMAN_SIGN_OFF` |
| 20 | `toeic-compound-prepositions-phrases` | `0` / `q-cprep-1` | `OTHER` | `B2` | `questions[]` | `OTHER` compound preposition (`On behalf of`) | `On behalf of` | `NEEDS_HUMAN_SIGN_OFF` |

> **Flagged Stem Observation (NOT Edited):** `parts-of-speech-ex-1` contains a trailing Vietnamese hint and trailing space inside the English stem: `"The report was completed _____. Chọn dạng đúng của ‘accurate’. "`. It was preserved verbatim per scope guard and flagged for future editorial cleanup.

---

## 3. Quality Criteria Verified on All 20 Pilot Items

- Natural Vietnamese explanation (`explanation === answerExplanation`) + 4 unique Vietnamese `choiceExplanations` explaining the correct answer AND every individual distractor (noting valid-elsewhere usage where relevant, e.g., `'papers'`, `'call'`, `'to'` with `adhere to`/`conform to`, `'on'`/`'in'`/`'into'`, `'until'`/`'within'`, `'coordination of...'`).
- **Zero** hardcoded `A.`/`B.`/`C.`/`D.` or `A/B/C/D` letter references in prose — immune to shuffle letter drift.
- **Zero** generic fallback phrases (`chưa đáp ứng đúng cấu trúc/ngữ cảnh mà câu hỏi yêu cầu`).
- **100% preserved** `choices`, `answerIndex`, and stems vs raw `data/grammar/lessons.json`.
- **Pre-answer explanation hiding** guarded by `answered && hasExp` in `assets/js/modules/content.js:520,529`.
- **Exhaustive `4! = 24` permutation test:** `20 × 24 = 480` checks passed in `qa/test_grammar_shuffle_explanations.mjs` (alongside all `4,669` baseline checks across 154 lessons / 667 questions). Full per-item before/after payloads are stored in `docs/reports/GRAM002_PILOT_REMEDIATION.json`.

---

## 4. Next-Batch Recommendation (Remaining `503` Questions)

1. **Batch A (~60–80 items):** High-frequency TOEIC Part 5 `WORD` & `VERB` core lessons (`parts-of-speech`, `subject-verb-agreement`, `passive-voice`, `verb-patterns-toeic`, `nouns-countability`, `participial-adjectives-toeic`, core `toeic-part5-*` fallbacks).
2. **Batch B (~80–100 items):** `MODIFIER` & `OTHER` (`prepositions-*`, `conjunctions`, `transition-connectors-*`, `compound-prepositions-*`, `correlative-*`).
3. **Batch C (~80–100 items):** `CLAUSE`, `TENSE`, & `SENTENCE` (`conditionals`, `reduced-relative-*`, `perfect-tense-*`, `inversion-*`, `parallel-structure-*`).
4. **Batches D–E (~223–283 items):** Remaining B2/C1 nuance lessons, reviewed by batch (`40–60` items/PR) with human ESL editor sign-off and automated 24-permutation test gating.
5. **Parallel Decision (`DEC-009`):** Before scaling past Batch A, decide whether to keep entries in `grammar-overrides.js` or perform a single coordinated consolidation into `data/grammar/lessons.json` with updated `manifest.json` + baseline SHA-256 checks.
