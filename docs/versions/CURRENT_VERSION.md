# Current Version — TOEIC Dictionary v2.95.97

- Current candidate release: **v2.95.97 — IPA-005 US IPA review + Vocabulary Batch 034 + Regression Hardening** on `candidate`.
- Current source: **v2.95.97**.
- Release package: `TOEIC_Dictionary_v2.95.97_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.97.md`.
- Runtime version markers: `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` identify v2.95.97.
- Service Worker cache revision: `friendly-study-v17`; release-keyed app-shell, CSS and JS resources use `__release=2.95.97`.
- Candidate UI accessibility hardening: modal initial focus, Tab / Shift+Tab containment, fallback focus and opener restoration; regression coverage in `modal-dismissal-workflow.mjs`. Application/data version remains v2.95.97.
- Candidate tooling baseline HEAD: `23948fb578ac0ba6eb6bdbd10b0312fbdd238182` (starting parent checkpoint for this release; not the final v2.95.97 candidate tip).
- Validated application source SHA: `0665477cac1c5c9baaa1ab6c133317e3bd1c3467` (v2.95.97 modal focus hardening; exact-SHA Validate run `47024691726`, 1,086 Python tests, 181/181 steps PASS; Pages build/deployment run `47024689437` PASS on the same SHA).
- Historical v2.95.87 application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; Validate run `46348913430` and Pages run `46348913087` are historical only.
- Vocabulary inventory increases **1,394 → 1,434** canonical headwords via **Batch 034** (40 source-verified verbs, adjectives, and adverbs).
- IPA-005 guarded application: **9** exact-headword Cambridge US pronunciation values were applied to `phonetic.us` only (`boardroom-n`, `concessionaire-n`, `decontamination-n`, `drainage-n`, `drywall-n`, `gutter-n`, `handrail-n`, `mold-n`, `retrofitting-n`). Application ledger: `patches/v2.95.97/batch-001-us-ipa-application.json`.
- IPA-006 guarded application: **1** exact-headword Cambridge US pronunciation value applied to `warehouseman-n` (`/ˈwer.haʊs.mən/`) from the exact Cambridge US pronunciation page; only `phonetic.us` changed. Ledger: `patches/v2.95.97/batch-003-us-ipa-application.json`.
- IPA-007 guarded application: **1** Cambridge US pronunciation applied to `noncompliant-adj` (`/ˌnɑːn.kəmˈplaɪ.ənt/`); Cambridge explicitly lists `noncompliant` as the alternate spelling of `non-compliant`. Only `phonetic.us` changed. Ledger: `patches/v2.95.97/batch-004-us-ipa-application.json`.
- IPA-008 guarded application: **2** Cambridge US pronunciations applied to `backorder-n` (`/ˈbæk ˌɔːr.dɚ/`; US alternate spelling of `back order`) and `franchisor-n` (`/ˈfræn.tʃaɪ.zɚ/`; alternate spelling of `franchiser`). Only `phonetic.us` changed. Ledger: `patches/v2.95.97/batch-005-us-ipa-application.json`.
- IPA-009 guarded application: **1** exact-hyphenated Cambridge US pronunciation applied to `year-end-n` (`/ˌjɪr ˈend/`; POS `n/adj`, CEFR `B1`); only `phonetic.us` changed. Ledger: `patches/v2.95.97/batch-006-us-ipa-application.json`.
- US IPA inventory: **1,266 / 1,434 (88.28%)** populated; **168** headwords remain blank (**11.72%). Previous v2.95.96 balance was 1,212 populated / 182 blank.
- Intermediate IPA-006 checkpoint before IPA-007: **1,262 / 1,434 (88.01%)** populated; **172** headwords remained blank. IPA-007 subsequently applied one additional verified US pronunciation, producing the pre-IPA-008 checkpoint of 1,263 / 171.
- Remaining missing-US-IPA distribution: A 17, B 12, C 24, D 5, E 7, F 6, G 3, H 0, I 8, J 4, K 2, L 4, M 5, N 4, O 6, P 18, Q 0, R 11, S 16, T 4, U 2, V 3, W 6, X 0, Y 0, Z 1. CEFR editorial tags: A2 7 / B1 40 / B2 92 / C1 29. See [v2.95.97 missing IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.97.md).
- Batch boundaries: Batch 031 has 15 populated (14 in v2.95.95 + 1 in IPA-004) and 18 blank; Batch 032 remains 40/40 deliberately blank; Batch 033 remains 40/40 populated; Batch 034 is 40/40 populated.
- Manifest retains **44** runtime JSON integrity fingerprints refreshed for all modified A–Z shards. Existing 1,394 canonical IDs/headwords remain unchanged.
- Regression coverage includes IPA-005 identity/POS/CEFR/source/empty-value guards, Batch 034 source-evidence/append-only checks, current backlog reconciliation, historical IPA lineage, startup release checks, navigation scroll reset, Service Worker update/cache lifecycle, app-shell precache and Git-blob integrity.
- Batch 034 editorial QA follow-up: all 40 records reviewed; 6 targeted collocation/example corrections are documented in `reports/VOCABULARY_BATCH_034_EDITORIAL_QA_v2.95.97.md` and guarded by `patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json`. POS/CEFR/IPA/IDs and all 40 headwords are unchanged.
- PWA update history: cache revision advanced to `friendly-study-v14` for IPA-007, `friendly-study-v15` for IPA-008 B/F shard changes, and `friendly-study-v16` for IPA-009 Y-shard change; application version remains v2.95.97.
- Missing US IPA editorial groups are now reconciled by a read-only audit and CI regression: 145 multi-word compounds, 5 multi-POS divergent entries, 4 competing variants and 14 policy-locked/specialized entries; categories are mutually exclusive, including forklift-n only in the policy-locked group.
- Weighted measurable curriculum-build index advances to **85.68%**; long-range 5,000-headword coverage is **28.68%**. These are build indicators, not learner attainment or TOEIC readiness.
- Guided pathway stage presence remains **6/6**. Listening reference: **102** approved, **196** reserve, **298** approved + reserve, **311** rows in wider bank inventory. Reading reference: **200** approved, **87** reserve, separate Part 5 review-only **80**. Reserve/review-only content remains excluded from Mock.
- Protected scope: IndexedDB v1 schema and learner-local records; all 1,434 canonical IDs/headwords and existing relationships; question IDs, choice IDs, answer keys, scoring and Mock eligibility. No UI/CSS redesign, Cloudflare, backend or hosted AI change. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.

- Exact candidate QA source SHA: `abc9253ac4f369e51786120a8e6eef253be7d872` (IPA-007 included; full source-data, regression and PWA cache update set).
- Exact-SHA GitHub Validate [run 46868530501](https://github.com/vuphuc1996/Toeic/actions/runs/46868530501) **PASS** on `abc9253ac4f369e51786120a8e6eef253be7d872`; full Python unittest discovery **1,067 tests, OK**.
- Exact-SHA GitHub Pages build and deploy [run 46868528910](https://github.com/vuphuc1996/Toeic/actions/runs/46868528910) **PASS** on the same SHA.
- The missing-US-IPA backlog is reconciled by a read-only audit and CI regression.

- IPA-008 exact-SHA acceptance: **PASS** on `9199f4646c00d266f385cb910ed39ae4c946b03d`; Validate run 46872075099 (1,074 Python tests) and Pages run 46872074195 both succeeded.
- Modal accessibility follow-up: application/runtime source SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467` passed exact-SHA Validate [run 47024691726](https://github.com/vuphuc1996/Toeic/actions/runs/47024691726) (**1,086 Python tests OK; 181/181 steps**) and Pages build/deployment [run 47024689437](https://github.com/vuphuc1996/Toeic/actions/runs/47024689437). Both workflows report the same SHA.
- IPA-009 updated the Y-shard Git blob fingerprint in the 44-entry manifest and advanced cache to v16; the subsequent modal accessibility update advanced Service Worker UI cache to `friendly-study-v17` without changing the application/data version.
- Latest QA report: [Candidate QA acceptance and IPA source triage](../reports/CANDIDATE_QA_ACCEPTANCE_v2.95.97.md), with modal accessibility addendum [UI Accessibility Fix](../reports/UI_ACCESSIBILITY_FIX_v2.95.97.md). Exact application/runtime SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467` has Validate and Pages PASS evidence; earlier runs remain historical.

- Historical IPA-009 checkpoint (superseded): source SHA `07246ffd6d725279d8534567db3d1cee19f0a203`; Validate run `46873970242`; Pages status at that checkpoint was **PENDING**. The current application/runtime source has subsequently passed both Validate and Pages on `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`.

## Acceptance gates

- Source Release Accepted: **PENDING** independent Claude review of the current candidate snapshot.
- Candidate CI Verified: **PASS** — application/runtime SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; Validate run 47024691726; 1,086 Python tests; 181/181 job steps successful.
- Pages Deployment Verified: **PASS** — exact same application/runtime SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; Pages build/deployment run 47024689437.
- Installed-PWA / Offline Verified: **UNVERIFIED**.
- FullSource Package Accepted: **PENDING**; package **NOT GENERATED**.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**.

## Current release artifacts

- [IPA-005 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md)
- [IPA-006 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md)
- [IPA-007 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md)
- [IPA-008 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md)
- [IPA-009 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md)
- [Remaining 168-headword missing US IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.97.md)
- [Batch 034 source evidence verification](../reports/VOCABULARY_BATCH_034_SOURCE_VERIFICATION_v2.95.97.md)
- `patches/v2.95.97/batch-001-us-ipa-application.json`
- [Change manifest](../reports/CHANGE_MANIFEST_v2.95.97.md)
- [Major release quality audit](../reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.97.md)
- [Master status](../MASTER_STATUS.md)
