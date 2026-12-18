# FLASHCARD SRS CLASSIFICATION CORRECTION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate` ONLY)
- **GitHub Baseline Reference:** `ca812e230b604043db4151a06bd09a9a36c6518f`
- **Local Git Verification Status:** `LOCAL_GIT_UNVERIFIED` (`/app/applet` contains no `.git` directory; branch ancestry and commit history cannot be verified locally)
- **SOURCE_TREE_SHA256:** `8d2d1fe9808e26dcad2b69eb796b04236fa7faca5d3cb9bd51fd034bcea9f8c7`
- **DATA_TREE_SHA256 (`89` files, `13,736,869` bytes):** `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (`0` files in `data/**` modified)

---

## 1. Root Causes Resolved

### P0-A: Unsafe `independent` Heuristic in `progress.js`
- **Prior Bug:** `stats()` inferred `independent` via `(Number(w.right)||0) > assist && w.lastResult !== 0`, causing shaky (`quality: 1`), recovered-after-wrong (`recovered: true`), and legacy records without hint metadata to be misclassified as `independent`.
- **Fix (`assets/js/data/progress.js`):**
  - Updated `recordAnswer(p, wordId, quality, meta)` to persist explicit classification metadata on `p.words[wordId]`:
    - `independentRight`, `assistedRight`, `recoveredCount`, `shakyRight`
    - `lastQuality`, `lastHintUsed`, `lastRecovered`, `lastClassification`, `classificationVersion: 2`
  - Forced `effQuality = (hintUsed || isRecovered) && quality > 0 ? 1 : quality` so hint-assisted or post-error recovered answers never increment `independentRight` and never advance the Leitner box as independent recall.
  - Introduced `summarizeVocabProgress(wordsMap)` as the single source of truth returning unique-word counts (`viewedOnly`, `tested`, `independent`, `assisted`, `recovered`, `shaky`, `unclassifiedLegacy`, `weak`, `developing`, `learned`, `mastered`) and `attemptTotals`.
  - Records with legacy `right > 0` and zero explicit `independentRight`/`assistedRight`/`recoveredCount`/`shakyRight` metadata are counted under `unclassifiedLegacy` rather than silently promoted to `independent`.

### P0-B: Duplicate SRS & Desynced Telemetry Across Modules
- **Fix (`assets/js/modules/review-bank.js`, `assets/js/modules/learn.js`, `assets/js/data/evaluation.js`, `assets/js/ui/buddy.js`):**
  - `review-bank.js`: Updated `recordQuestionReview()` for `vocab:*` items to synchronize `vocabTelemetry` (`independentRight`, `assistedRight`, `firstAttemptAssisted`, `shakyRight`, `recovered`, `lastHintUsed`) without adding `vocab:*` entries into `bank.items`, and exposed `vocabBreakdown: summarizeVocabProgress(progress?.words)` from `getWeakTopicsSummary()`.
  - `learn.js`: Eliminated duplicate `recordAnswer()` writes on `reviewNext(q)` — Flashcards quiz & Unified Review vocab quiz record SRS once on answer submission and `reviewNext(q)` only transitions/re-queues or logs `logMinutes` when completing the session; Review vocab questions also propagate `hintUsed` and `recovered` metadata instead of calling `recordAnswer(..., 2, ...)` after a prior miss.
  - `evaluation.js` & `buddy.js`: Consumed `summarizeVocabProgress(progress?.words)` / `stats(progress)` as the single source of truth and displayed explicit breakdown chips/metrics (`độc lập`, `cần gợi ý`, `phục hồi`, `chưa vững`, `cũ chưa phân loại`, `mới xem chưa kiểm tra`).

### P1: Incomplete / Synthetic Vocab Questions & Pool Padding Blocked
- **Fix (`assets/js/modules/learn.js`, `assets/js/data/progress.js`, `assets/js/modules/screens.js`):**
  - Exported `buildVocabAbcdQuestion(w, pool, dir)` returning `null` whenever the target item lacks a usable meaning/definition or fewer than 3 distinct real distractors exist in the pool (zero synthetic `option_*` or `Phương án *` fallbacks).
  - Kept `flashcardsPool()` strictly within the selected topic/CEFR filter without padding unrelated words when filtered matches are `< 10`.
  - Added skip actions `flashQuizSkip()` (`data-act="fqskip"`) and `reviewSkip()` (`data-act="rskip"`) when a vocab question cannot be formed cleanly, advancing without mutating SRS counts or `review-bank` telemetry.

---

## 2. Verification Evidence

- **`node qa/test_srs_classification.mjs` (`Exit Code: 0`, `SRS_CLASSIFICATION_PASS`):**
  - `01_first_try_independent`..`10_single_source_stats_parity`: Verified exact separation of `independent`, `assisted`, `recovered`, `shaky`, `viewedOnly`, `unclassifiedLegacy`, and repeated assisted attempts never becoming `independent`.
  - `11_review_bank_vocab_telemetry_sync`..`15_buddy_report_accuracy`: Verified `vocabTelemetry` parity, single-write `reviewNext(q)` (`totals.reviews` delta = 0 on `rnext`), IndexedDB reload persistence, and exact Buddy report counts.
  - `16_block_insufficient_distractors`..`20_data_sha256_unchanged`: Verified `buildVocabAbcdQuestion()` returns `null` when distractors `< 3` or meaning/definition missing, `fqskip`/`rskip` leave SRS untouched, filtered `< 10` pools do not pad, and `data/**` SHA256 is unchanged.
- **`node qa/test_flashcard_learning_flow.mjs` (`Exit Code: 0`, `FLASHCARD_LEARNING_FLOW_PASS`):** All 20 assertions passed, including Word 2 recovery assertions (`recoveredCount === 1`, `independentRight === 0`, `assistedRight === 0`, `lastQuality === 1`, `lastRecovered === true`, `lastClassification === 'recovered'`).
