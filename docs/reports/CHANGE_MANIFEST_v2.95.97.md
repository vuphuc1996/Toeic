# Change Manifest — TOEIC Dictionary v2.95.97

Date: 2026-12-02 · Branch: `candidate` · Base release: v2.95.96

## Changed source and data scope

| Path/group | Change |
|---|---|
| `data/vocabulary/{B,C,D,G,H,M,R}.json` | Applied **9** exact-headword Cambridge US IPA values in pass **IPA-005** to previously blank `phonetic.us` fields |
| `patches/v2.95.97/batch-001-us-ipa-application.json` | Guarded IPA-005 ledger with exact ID/headword/POS/CEFR/empty-value guards and Cambridge US source URLs |
| `data/vocabulary/batch-034.json` & `data/vocabulary/{A,B,C,D,E,I,M,O,P,R,S,T,U}.json` | Appended **40** source-verified non-noun TOEIC headwords (17 verbs, 15 adjectives, 8 adverbs; 40/40 US IPA populated) |
| `data/vocabulary/{C,D,I,P}.json` & `data/vocabulary/batch-034.json` | Applied six guarded Batch 034 collocation/example editorial corrections; canonical IDs/POS/CEFR/IPA and inventory unchanged |
| `patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json` | Guarded old-value/new-value ledger for six editorial corrections |
| `sw.js` | Advanced Service Worker cache revision advanced to `friendly-study-v16` after IPA-009 changed the Y vocabulary shard; previous revisions v14/v15 covered IPA-007/IPA-008 |
| `data/vocabulary/W.json` & `patches/v2.95.97/batch-003-us-ipa-application.json` | IPA-006 applied one exact-headword Cambridge US pronunciation to `warehouseman-n`; updated manifest Git-blob SHA-1 for W shard |
| `data/vocabulary/N.json` & `patches/v2.95.97/batch-004-us-ipa-application.json` | IPA-007 applied one Cambridge US IPA to `noncompliant-adj` (explicit alternate spelling); updated manifest Git-blob SHA-1 for N shard |
| `data/vocabulary/{B,F}.json` & `patches/v2.95.97/batch-005-us-ipa-application.json` | IPA-008 applied two Cambridge US IPA values to `backorder-n` and `franchisor-n` using explicit alternate-spelling entries; updated manifest Git-blob SHA-1 for B and F shards |
| `data/vocabulary/Y.json` & `patches/v2.95.97/batch-006-us-ipa-application.json` | IPA-009 applied the exact Cambridge US pronunciation to `year-end-n`; updated manifest Git-blob SHA-1 for Y shard |
| `docs/reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md` | IPA-008 source evidence, canonical ID/POS/CEFR/empty-value preconditions, raw Cambridge US IPA and applied values |
| `docs/reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md` | IPA-007 source evidence, canonical ID/POS/CEFR/empty-value precondition and applied US IPA |
| `docs/reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md` | IPA-006 source evidence, canonical ID/POS/CEFR/empty-value precondition and applied US IPA |
| `data/manifest.json` | Version `2.95.97`; `totalWords: 1434`, `previousReleaseTotalWords: 1394`; updated letter counts, CEFR counts, legacy repair profiles, and all 44 Git blob SHA-1 integrity fingerprints |
| `tools/baseline-ids.json` | Updated canonical baseline ID set to **1,434** unique sorted IDs and updated `idSetSha256` |
| `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` | Synchronized runtime release markers and asset cache keys (`__release=2.95.97`) |
| `sw.js` | Synchronized release version `2.95.97`; IPA-009 advanced the UI cache to `friendly-study-v16`, and the 2026-12-03 modal accessibility update advances it to `friendly-study-v17` |
| `assets/js/app.js`, `index.html` | Added modal initial focus, Tab / Shift+Tab containment, opener restoration and a focusable dialog fallback; no learning or assessment behavior changed |
| `tools/tests/modal-dismissal-workflow.mjs` | Added regression assertions for initial focus, keyboard wrapping, focus recovery and opener restoration; the existing CI workflow already executes this test |
| `tools/tests/test_pwa_readiness.py`, `tools/tests/test_release_shell_coherence.py`, `tools/tests/test_friendly_study_ui.py` | Replaced stale hard-coded v16 cache revision assertions with format checks; the release-hardening test continues to require current v17 |
| `tools/tests/` & `.github/workflows/validate-data.yml` | Added `test_ipa_review_batch_v29597.py`, `test_vocabulary_batch_034.py`, `test_regression_hardening_v29597.py`; updated release-sync/integrity assertions and registered new suites in CI |
| `docs/reports/` & `docs/` | Added IPA-005, Missing US IPA Backlog v2.95.97, Batch 034 Source Verification, Major Release Quality Audit, and updated `CURRENT_VERSION.md`, `MASTER_STATUS.md`, `CHANGELOG.md`, `docs/README.md` |

## Explicitly unchanged

- Existing canonical vocabulary IDs/headwords/senses/meanings/examples/collocations/word_family edges (1,394 baseline records).
- IndexedDB v1 schema and learner-local records.
- Question IDs, choice IDs, answer keys, scoring, Mock eligibility and reserve exclusions.
- UI/CSS design tokens and layout.
- Protected production branch `main` (`256ca21461e78a7685bed773ddd622a64050e33a`).
