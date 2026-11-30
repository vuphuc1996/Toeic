# Change Manifest — TOEIC Dictionary v2.95.88

**Branch:** `candidate`
**Starting Candidate HEAD:** `98a26cacf67be75f28b424dc4756f097b0928c7a` (`v2.95.87` app snapshot `9a469e8b35fe50aac8c23a41640fb7d2741cd095`)
**Protected `main`:** `256ca21461e78a7685bed773ddd622a64050e33a` (untouched)

## Phase 2 — Friendly Study Responsive & Visual QA (`assets/css/friendly-study.css`)

- Fixed narrow-phone horizontal overflow in `#dashboardAlphabet` (tighter `.alphabet-grid` column counts and scroll containment inside `.alphabet-row`).
- Fixed flex-item overflow on `.mock-hero-score > i` across desktop viewports.
- Fixed `#page-mock .mock-question-line` wrapping, tablet `#page-grammar .grammar-library-toolbar` 2-column grid compression (`641px–1199px`), and `320x640` `.mock-guided-flow-copy` horizontal push.
- Fixed cramped mobile 4-column `#page-progress .toeic-part-grid` cards identified in screenshot review (`progress_390x844.png`) to 2 columns (`@media (max-width: 640px)`).
- Updated `tools/tests/test_friendly_study_ui.py` to enforce version-dynamic manifest checks and all responsive CSS rules, inspected screenshots in `docs/reports/qa_screenshots_v2.95.88/`, and published `docs/reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` (`288/288` Playwright Chromium checks, `0` console/page/layout errors).

## Phase 3 — Vocabulary Batch 031 Intake & Editorial Remediation

- **D1 (`data/vocabulary/batch-031.json`, letter JSONs, `data/manifest.json`, `tools/baseline-ids.json`):** added **33** verified non-duplicate TOEIC workplace headwords (**1,281 → 1,314** headwords; `43.8%` of 3,000 minimum), extended `assets/js/vocabulary-release-integrity.js` repair profiles, updated cumulative batch regression tests, and added `tools/tests/test_vocabulary_batch_031.py`. Preserved historical `v2.95.87` US IPA integrity checks via `tools/tests/test_ipa_backfill_v29587.py`.
- **D2 (`docs/reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.88.md/.json`):** preserved blank US IPA on Batch 031 (`33`), Batch 029 (`60`), Batch 028 (`40`), and excluded pre-028 (`32`) entries = `165` queued (`1,149 / 1,314 = 87.44%` populated; zero fabricated IPA).
- **D3 (`data/vocabulary/P.json`):** remediated confirmed P1 headword `prospect-n` POS/definition/example alignment (`P1: 9 → 8`, `flaggedWords: 85 → 84`); retained all `8` automated false positives untouched.

## Phase 4 — Guided Learning Pathway Stage B1–C1 (`data/learning-path/b1-c1.json`)

- Created `data/learning-path/b1-c1.json` with **30** curated lessons (**10 B1**, **10 B2**, **10 C1**), **90** balanced recognition questions (`3/lesson`), and **30** contextual application tasks.
- Wired `assets/js/app.js` `loadData()` to fetch and merge `b1-c1.json` alongside untouched `pre-a1-a1.json` (`23` foundation lessons preserved), expanded `renderFoundationOutcomeDashboard` `stageOrder` to `PRE-A1..C1` (`applyPlacementLevel` supporting `B1/B2/C1`), and added `b1-c1.json` to `sw.js` `REQUIRED` and `APP_SHELL`.
- Updated `tools/project-progress-index.py` and `tools/report-project-progress.py` (`Guided pathway stages represented: 6/6 = 100.0%`; provisional weighted index `77.16% → 84.88%`), updated progress tests, added `tools/tests/test_learning_pathway_b1_c1.py`, and registered Batch 031 and B1–C1 suites in `.github/workflows/validate-data.yml`.

## Phase 1 & 5 — Release Governance & Protected Assessments

- Synchronized all application, Service Worker, HTML, manifest, package, and documentation markers to `v2.95.88` via `tools/sync-version.py`.
- Preserved zero mutations across Listening (`102/196/13/311`, `12` Part 1 photos), Reading (`200/87`), Separate Part 5 (`80`), criterion mapping (`32/33`, `listening-part-1-paraphrase-recognition` uninstrumented), and IndexedDB v1 learner storage.
