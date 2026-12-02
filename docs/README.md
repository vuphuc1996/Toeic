# TOEIC Dictionary v2.95.97 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source release acceptance, remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance are tracked as separate gates.

- Current release: `2.95.97`.
- Current candidate branch: `candidate`; Service Worker cache revision `friendly-study-v16`.
- Current canonical inventory: **1,434** headwords; v2.95.97 applies 9 source-verified Cambridge US IPA values in pass **IPA-005** and adds **40** non-noun headwords in **Batch 034**.
- Current US IPA inventory: **1,266 / 1,434 (88.28%)** populated; **168** blank.
- Batch 031 application: [guarded US IPA application report](reports/US_IPA_BATCH_031_APPLICATION_v2.95.95.md); 14 values applied (+1 `asphyxiation-n` in IPA-004), 18 of the 33 Batch 031 records remain blank.
- Current remaining backlog: [168-record missing-US-IPA summary](reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.97.md), with A–Z, CEFR, and human-review breakdowns.
- IPA-005 review and application: `reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md`; ledger: `../patches/v2.95.97/batch-001-us-ipa-application.json`.
- IPA-006 review and application: [warehouseman-n source review](reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md); ledger: `../patches/v2.95.97/batch-003-us-ipa-application.json`.
- IPA-007 review and application: [noncompliant-adj source review](reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md); ledger: `../patches/v2.95.97/batch-004-us-ipa-application.json`.
- IPA-008 review and application: [backorder-n and franchisor-n alternate-spelling review](reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md); ledger: `../patches/v2.95.97/batch-005-us-ipa-application.json`.
- IPA-009 review and application: [year-end-n Cambridge US pronunciation review](reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md); ledger: `../patches/v2.95.97/batch-006-us-ipa-application.json`.
- Batch 031 original source patch remains immutable: `patches/v2.95.90/batch-003-us-ipa-verified.json`; application ledger: `patches/v2.95.95/batch-001-us-ipa-application.json`.
- Batch 032 source-verification report: `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md` (40/40 noun records reviewed separately); its 40 IPA fields remain deliberately blank.
- Batch 033 evidence ledger: [source-evidence integration audit](reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md); 40/40 US IPA populated and no new relations.
- Batch 034 evidence ledger: [Batch 034 source-evidence verification](reports/VOCABULARY_BATCH_034_SOURCE_VERIFICATION_v2.95.97.md); 40/40 non-noun headwords with US IPA populated and no new relations.
- Batch 034 editorial QA follow-up: [40-record editorial review and six guarded corrections](reports/VOCABULARY_BATCH_034_EDITORIAL_QA_v2.95.97.md); ledger `../patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json`.
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.97.md`.
- Current release audit: [major release quality audit](reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.97.md).
- Current change manifest: [change manifest v2.95.97](reports/CHANGE_MANIFEST_v2.95.97.md).
- Current project progress: [v2.95.95 progress](reports/PROJECT_PROGRESS_v2.95.95.md) and [weighted index](reports/PROJECT_PROGRESS_INDEX_v2.95.95.md). Provisional weighted index **85.68%**; current headword inventory is **1,434 / 5,000 (28.68%)**.
- - Exact-SHA GitHub Validate [run 46872075099](https://github.com/vuphuc1996/Toeic/actions/runs/46872075099) **PASS** on IPA-008 SHA `9199f4646c00d266f385cb910ed39ae4c946b03d`; full Python unittest discovery **1,074 tests, OK**.
- Exact-SHA GitHub Pages build and deploy [run 46872074195](https://github.com/vuphuc1996/Toeic/actions/runs/46872074195) **PASS** on the same SHA.
- IPA-009 exact-SHA Validate and Pages checks are **PENDING** for the current candidate.
- Missing-US-IPA classification is now audited by a read-only 26-shard tool and CI test: 145 compounds, 5 multi-POS, 4 competing variants and 14 policy-locked/specialized IDs, mutually exclusive; `forklift-n` occurs only in the last group.
- Installed-PWA/offline and physical-device behavior: **UNVERIFIED**. FullSource package: **NOT GENERATED**. Production promotion to `main`: **NOT ACCEPTED**.
- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.
- Historical v2.95.87 Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) were executed on historical SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; they do not verify v2.95.97.
- Master status: `MASTER_STATUS.md`; current version ledger: `versions/CURRENT_VERSION.md`; changelog: `CHANGELOG.md`.

## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords/relationships are preserved; 32 source-verified US IPA values have been added across the three guarded applications (Batch 031 14, IPA-004 9, IPA-005 9), only to previously blank `phonetic.us` fields.
- Batch 032 remains 40/40 blank; Batch 033 remains 40/40 populated; Batch 034 is 40/40 populated; 18 remaining blank records from Batch 031 remain in the missing queue.
- Guided Learning Pathway stages B1, B2 and C1 load alongside the Foundation stages (6/6 stage presence).
- Listening reserve (196), Reading Part 7 reserve (87), Separate Part 5 review-only (80) and Part 4 practice-only (13) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records remain unchanged; no migration is introduced.
- Friendly Study visual identity, Robot Buddy boundary, SVG icons and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Source Release Accepted and Production Deployment Accepted are separate gates. Exact-SHA candidate CI and Pages deployment for IPA-007 QA SHA `abc9253ac4f369e51786120a8e6eef253be7d872` are **PASS**; IPA-008 exact-SHA validation and Pages checks are pending. Installed-PWA/offline behavior and physical-device QA remain **UNVERIFIED**; FullSource package is not generated and production promotion to `main` is not accepted.
