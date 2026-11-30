# Test Report — TOEIC Dictionary v2.95.87

**Branch:** `candidate`
**Candidate baseline HEAD:** `678c4ca27c39599252a63b7a6565778441c5717c` (`v2.95.86` app snapshot `d5cefa69610bc381a802127d5f9f000d88e48df8`)
**Protected `main` branch:** `256ca21461e78a7685bed773ddd622a64050e33a` (unchanged)

## Local verification summary

- **Python unit test modules (`tools/tests/test_*.py`):** **125 / 126 modules PASSED** (**927** passing cases across 125 modules in 30.57s).
  - **1 module unverified locally (`cmudict` container boundary):** `test_missing_ipa_current_inventory.py` (1 case) failed locally with `ModuleNotFoundError: No module named 'cmudict'` because the local Python 3.11 runtime has no `pip` / `cmudict==1.1.3` (installed in CI step `Install pinned CMUdict source for IPA review inventory`). All non-`cmudict` IPA tests (`test_ipa_backfill_v29587.py`, `test_cmudict_ipa_backfill.py`, `test_missing_ipa_review_queue.py`, `test_missing_ipa_markdown_report.py`, `test_missing_ipa_safe_backfill.py`) PASSED locally.
- **Node syntax & regression suites:**
  - `node --check` on `sw.js`, `server.js`, and all `assets/js/*.js` modules: **PASS**.
  - All **`tools/tests/*.mjs` suites:** **46 / 46 PASS**.
- **Validators & read-only audits (`v2.95.87`):**
  - `python3 -m compileall -q tools`: **PASS**.
  - `python3 tools/audit-repository-integrity.py`: **PASS**.
  - `python3 tools/validate-data.py`: **PASS** (`1,281` headwords, `1,149` US IPA populated = `89.70%`, `132` missing US IPA, `0` errors, `0` warnings).
  - `python3 tools/validate-learning-content.py`: **PASS**.
  - `python3 tools/validate-part1-photo-assets.py`: **PASS**.
  - `python3 tools/sync-version.py --check`: **PASS** (`19` single-instance markers + `17` app imports + `42` SW precache URLs + `1` mock-engine key synced to `2.95.87`; `docs/CHANGELOG.md` includes `2.95.87`).
  - `python3 tools/sync-design-profile.py --check`: **PASS** (`54` tokens, `406` selector groups).
  - `python3 tools/audit-design-tokens.py`: **PASS** (`0` new violations, `2,773` legacy findings).
  - `python3 tools/audit-vocabulary-record-completeness.py --summary-json`: **PASS** (`P1=0, P2=132, P3=0`, `optionalMissingByField={"headword.ipa_uk": 1281}`, `structuralErrorCount=0`).
  - `python3 tools/audit-vocabulary-editorial-quality.py --summary-json`: **PASS** (`words=1281`, `flaggedWords=85` [`P1=9, P2=29, P3=47`], `readOnly=true`).
  - `python3 tools/audit-assessment-bank-contracts.py --summary-json`: **PASS** (`blockingPolicyFlagCount=0`, `duplicateChoiceIdCount=0`, `uniqueChoiceIds=3007`, `structuralErrorCount=0`).
  - `python3 tools/audit-objective-resources.py`: **PASS** (`11` objectives, `382/382` resource links).
  - `python3 tools/audit-learning-outcomes.py`: **PASS** (`11/11` objectives, `33` criteria, `32/33` instrumented).
  - `python3 tools/audit-objective-criterion-map.py`: **PASS** (`1,163/1,163` links, `651` unique keys, `26/27` TOEIC criteria, `0` Listening reserve mapped).
  - `python3 tools/audit-mock-readiness.py`: **PASS** (`L_approved=102`, `R_approved=200`, `2nd_L_overlap=98%`, `R_2x_disjoint=True`).
  - `python3 tools/audit-distractors.py`: **PASS** (`264` audit-scope questions + `13` practice-only + `156` P3/P4 reserve checked; `0` errors).
  - `python3 tools/audit-foundation-a2-assessment.py`: **PASS**.
  - `python3 tools/build-vocabulary-quality-dashboard.py --summary-json`: **PASS** (`567` glossary rows, `2` flagged, `1,281` canonical headwords, `readOnly=true`).
- **Focused Batch A–F regressions:**
  - `test_ipa_backfill_v29587.py`: **6/6 PASS**.
  - `test_vocabulary_editorial_quality.py`: **5/5 PASS**.
  - `test_vocabulary_record_completeness.py`: **9/9 PASS**.
  - `test_mock_readiness_audit.py`: **3/3 PASS**.
  - `test_distractor_quality.py`: **7/7 PASS**.
  - `test_objective_criterion_map.py`: **12/12 PASS**.
  - `test_pwa_readiness.py`: **4/4 PASS**.
  - `test_release_doc_sync.py`: **4/4 PASS**.
  - `test_ci_coverage.py`: **13/13 PASS**.

## Acceptance gates

- **Source Release Accepted (`v2.95.87`):** **LOCAL VERIFIED** (all non-`cmudict` suites and validators pass; `test_missing_ipa_current_inventory.py` requires CI `cmudict==1.1.3`).
- **FullSource Package Accepted (`v2.95.87`):** Verified after commit via `tools/package_source.py` + SHA-256 + extracted replay in `/tmp`.
- **Candidate CI Verified (`v2.95.87`):** **PENDING** (awaiting push to `origin/candidate` and hosted GitHub Actions run).
- **Pages Deployment Verified (`v2.95.87`):** **PENDING**.
- **Installed-PWA / Offline Verified:** **PENDING**.
- **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` untouched at `256ca21461e78a7685bed773ddd622a64050e33a`).
