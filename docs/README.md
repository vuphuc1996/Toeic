# TOEIC Dictionary v2.95.98 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source release acceptance, remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance are tracked as separate gates.

- Current release: `2.95.98`.
- Current candidate branch: `candidate`; Service Worker cache revision `friendly-study-v21`; modal keyboard-focus hardening is retained.
- Current canonical inventory: **1,441** headwords; v2.95.98 adds **7** source-verified TOEIC/business entries in **Batch 035** (six nouns and one verb) after the 1,434-headword v2.95.97 baseline.
- Current US IPA inventory: **1,298 / 1,441 (90.08%)** populated; **143** blank.
- Batch 031 application: [guarded US IPA application report](reports/US_IPA_BATCH_031_APPLICATION_v2.95.95.md); 14 values applied (+1 `asphyxiation-n` in IPA-004), 18 of the 33 Batch 031 records remain blank.
- Current remaining backlog: [143-record missing-US-IPA summary](reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md), with A–Z, CEFR, and human-review breakdowns.
- IPA-005 review and application: `reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md`; ledger: `../patches/v2.95.97/batch-001-us-ipa-application.json`.
- IPA-006 review and application: [warehouseman-n source review](reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md); ledger: `../patches/v2.95.97/batch-003-us-ipa-application.json`.
- IPA-007 review and application: [noncompliant-adj source review](reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md); ledger: `../patches/v2.95.97/batch-004-us-ipa-application.json`.
- IPA-008 review and application: [backorder-n and franchisor-n alternate-spelling review](reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md); ledger: `../patches/v2.95.97/batch-005-us-ipa-application.json`.
- IPA-009 review and application: [year-end-n Cambridge US pronunciation review](reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md); ledger: `../patches/v2.95.97/batch-006-us-ipa-application.json`.
- IPA-010 review and application: [five exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md); ledger: `../patches/v2.95.98/batch-001-us-ipa-application.json`.
- IPA-011 review and application: [fourteen exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md); ledger: `../patches/v2.95.98/batch-002-us-ipa-application.json`.
- IPA-012 review and application: [six exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md); ledger: `../patches/v2.95.98/batch-003-us-ipa-application.json`.
- Batch 031 original source patch remains immutable: `patches/v2.95.90/batch-003-us-ipa-verified.json`; application ledger: `patches/v2.95.95/batch-001-us-ipa-application.json`.
- Batch 032 source-verification report: `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md` (40/40 noun records reviewed separately); the original `leftBlank=40` intake snapshot is preserved, while 2 exact-headword records were populated through IPA-010, 6 through IPA-011 and 3 through IPA-012; 29/40 remain currently blank.
- Batch 033 evidence ledger: [source-evidence integration audit](reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md); 40/40 US IPA populated and no new relations.
- Batch 034 evidence ledger: [Batch 034 source-evidence verification](reports/VOCABULARY_BATCH_034_SOURCE_VERIFICATION_v2.95.97.md); 40/40 non-noun headwords with US IPA populated and no new relations.
- Batch 034 editorial QA follow-up: [40-record editorial review and six guarded corrections](reports/VOCABULARY_BATCH_034_EDITORIAL_QA_v2.95.97.md); ledger `../patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json`.
- Batch 035 source verification: [seven Cambridge-source-backed TOEIC/business headwords](reports/VOCABULARY_BATCH_035_SOURCE_VERIFICATION_v2.95.98.md); all 7/7 have US IPA, POS, bilingual example and at least three collocations.
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.98.md`.
- Current release audit: [major release quality audit](reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.98.md).
- Current change manifest: [change manifest v2.95.98](reports/CHANGE_MANIFEST_v2.95.98.md).
- Current project progress: [v2.95.98 snapshot](reports/PROJECT_PROGRESS_v2.95.98.md) and [weighted index](reports/PROJECT_PROGRESS_INDEX_v2.95.98.md) (**85.73% provisional**, selected build indicator only; not total-system completion). Current headword inventory is **1,441 / 5,000 (28.82%)**.
- Current v2.95.98 exact-SHA Validate [run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) **PASS** on application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; 1,108 Python tests and 185/185 workflow steps succeeded.
- The predecessor IPA-008 SHA `9199f4646c00d266f385cb910ed39ae4c946b03d` had a successful Pages run [46872074195](https://github.com/vuphuc1996/Toeic/actions/runs/46872074195); this is historical and does not verify the current HEAD.
- Current v2.95.98 Pages build/deployment [run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) **PASS** on the same application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`.
- Missing-US-IPA classification is now audited by a read-only 26-shard tool and CI test: 120 compounds, 5 multi-POS, 4 competing variants and 14 policy-locked/specialized IDs, mutually exclusive; `forklift-n` occurs only in the last group.
- Installed-PWA/offline and physical-device behavior: **UNVERIFIED**. FullSource package: **NOT GENERATED**. Production promotion to `main`: **NOT ACCEPTED**.
- Historical IPA-009 checkpoint (superseded): source SHA `07246ffd6d725279d8534567db3d1cee19f0a203`; Validate run `46873970242`; Pages status at that checkpoint was **PENDING**. The current application/runtime source has subsequently passed both Validate and Pages on `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.
- Historical v2.95.87 Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) were executed on historical SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; they do not verify v2.95.98.
- Latest exact-HEAD QA evidence and IPA source triage: [Candidate QA acceptance v2.95.98](reports/CANDIDATE_QA_ACCEPTANCE_v2.95.98.md).
- Master status: `MASTER_STATUS.md`; current version ledger: `versions/CURRENT_VERSION.md`; changelog: `CHANGELOG.md`.

## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords/relationships are preserved. Source-verified pronunciation updates are recorded in separate guarded IPA-004 through IPA-012 application ledgers and only target previously blank `phonetic.us` fields; each pass has an exact-ID/headword/POS/CEFR precondition.
- Batch 032's historical intake metadata remains `leftBlank=40`; two of its records (`annual leave` and `air freight`) were source-verified in IPA-010, six additional records in IPA-011 and three in IPA-012, leaving 29/40 currently blank. Batch 033 remains 40/40 populated; Batch 034 is 40/40 populated; Batch 035 adds 7/7 source-backed records with US IPA; 18 remaining blank records from Batch 031 remain in the missing queue.
- Guided Learning Pathway stages B1, B2 and C1 load alongside the Foundation stages (6/6 stage presence).
- Listening reserve (196), Reading Part 7 reserve (87), Separate Part 5 review-only (80) and Part 4 practice-only (13) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records remain unchanged; no migration is introduced.
- Friendly Study visual identity, Robot Buddy boundary, SVG icons and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Source Release Accepted and Production Deployment Accepted are separate gates. The v2.95.98 application/data SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed exact-SHA Candidate Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (1,108 Python tests; 185/185 workflow steps) and Pages build/deployment run [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308). Independent Source Release acceptance remains **PENDING**; Installed-PWA/offline, screen-reader and physical-device QA remain **UNVERIFIED**; FullSource package is **NOT GENERATED** and production promotion to `main` is **NOT ACCEPTED**.
