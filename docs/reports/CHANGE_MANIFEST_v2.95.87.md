# Change Manifest — TOEIC Dictionary v2.95.87

**Branch:** `candidate`
**Baseline:** `v2.95.86` candidate baseline HEAD `678c4ca27c39599252a63b7a6565778441c5717c` (app snapshot `d5cefa69610bc381a802127d5f9f000d88e48df8`)
**Protected `main`:** `256ca21461e78a7685bed773ddd622a64050e33a` (untouched)

## Batch A — Release governance & documentation reconciliation

- Removed duplicate `Latest candidate branch HEAD` lines from `docs/versions/CURRENT_VERSION.md`.
- Separated **Application Version** (`v2.95.87`), **Candidate Tooling Baseline** (`678c4ca27c39599252a63b7a6565778441c5717c`), and all **Acceptance Gates** cleanly across `README.md`, `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, and `docs/MASTER_STATUS.md`.
- Updated `docs/versions/PREVIOUS_VERSION.md` to track `v2.95.86` as the explicit predecessor.
- Added `tools/tests/test_release_doc_sync.py` to enforce link integrity in `docs/README.md`, single-HEAD/marker discipline across governance docs, and report file existence.

## Batch B — Vocabulary completeness, US IPA completion & editorial triage

- **B1:** Updated `tools/audit-vocabulary-record-completeness.py` so optional `headword.ipa_uk` (`ipaCoverage.uk`) reports only under `optionalMissingByField` without creating false `P3` reviewQueue debt; expanded `tools/tests/test_vocabulary_record_completeness.py` (9/9) and updated `docs/VOCABULARY_RECORD_COMPLETENESS_AUDIT.md`.
- **B2:** Applied **47** source-confirmed Cambridge `cald4-us` US IPA pronunciations across 16 `data/vocabulary/[A-Z].json` files via guarded patch `patches/v2.95.87/batch-001-us-ipa.json` and provenance ledger `data/vocabulary/batch-030.json`. US IPA coverage increases **1,102 → 1,149 / 1,281 (89.70%)**; missing US IPA `P2` drops **179 → 132**; Batch 028 (40), Batch 029 (60), `ventilation-n`, and 31 excluded pre-028 candidates remain blank. Added historical patch reversal in `tools/tests/glossary_test_helpers.py` and added `tools/tests/test_ipa_backfill_v29587.py`.
- **B3:** Added read-only `tools/audit-vocabulary-editorial-quality.py` and `tools/tests/test_vocabulary_editorial_quality.py`, generating `docs/reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.md` & `.json` (**85/1,281** flagged for human review; `readOnly: true`).

## Batch C — Mock readiness prose & distractor structural hygiene

- Updated `tools/audit-mock-readiness.py` lines 230 & 270–271 to dynamically reflect Part 1's **12** photos (`8` approved + `4` reserve) and conditional `2x` post-review Listening ceiling instead of stale `9Q` / `3 short of 12` strings; added regression assertions in `tools/tests/test_mock_readiness_audit.py`.
- Factored `check_question_integrity` in `tools/audit-distractors.py` to also reject missing non-empty `explanation` strings and option-letter prefix leaks (`(A) ` etc.) across Mock-eligible, practice-only, and reserve questions without altering any answer key or choice; added negative & full-bank tests in `tools/tests/test_distractor_quality.py`.

## Batch D — Objective-criterion mapping guards

- Factored `audit_mapping_data` in `tools/audit-objective-criterion-map.py` and added fail-closed rejection of Reading reserve mappings outside `reading-part-7-information-location`.
- Added negative tests in `tools/tests/test_objective_criterion_map.py` covering duplicate tuples, empty `questionKey`, reserve misuse, and uninstrumented `listening-part-1-paraphrase-recognition` mapping (`1,163` links / `651` unique keys / `26/27` TOEIC / `32/33` total).

## Batch E & F — PWA, packaging, CI registration & v2.95.87 reports

- Expanded `tools/tests/test_pwa_readiness.py` to check `OPTIONAL` file existence, cache-prefix isolation (`toeic-vocab-github-only-v`), active runtime `data/` JSON inclusion in `REQUIRED`, and release version alignment.
- Registered all new Python test modules (`test_ipa_backfill_v29587.py`, `test_vocabulary_editorial_quality.py`, `test_release_doc_sync.py`) in `.github/workflows/validate-data.yml`.
- Synchronized all version/cache markers to `2.95.87` via `tools/sync-version.py`, generated all `v2.95.87` audit/test/command-log reports, and verified `TOEIC_Dictionary_v2.95.87_FullSource.zip` via SHA-256 and extracted replay.
