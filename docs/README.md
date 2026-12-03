# TOEIC Dictionary v2.95.99 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source release acceptance, remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance are tracked as separate gates.

- Current release: `2.95.99`.
- Current candidate branch: `candidate`; Service Worker cache revision `friendly-study-v23`; modal keyboard-focus hardening is retained.
- Current canonical inventory: **1,491** headwords; v2.95.99 adds **50** source-verified TOEIC/business entries in **Batch 036** (35 nouns, 14 verbs, 1 adjective) after the 1,441-headword v2.95.98 baseline.
- Current US IPA inventory: **1,361 / 1,491 (91.28%)** populated; **130** blank.
- Batch 031 application: [guarded US IPA application report](reports/US_IPA_BATCH_031_APPLICATION_v2.95.95.md); 14 values applied (+1 `asphyxiation-n` in IPA-004), 18 of the 33 Batch 031 records remain blank.
- Current remaining backlog: [130-record missing-US-IPA summary](reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md), with A–Z, CEFR, and human-review breakdowns.
- IPA-005 review and application: `reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md`; ledger: `../patches/v2.95.97/batch-001-us-ipa-application.json`.
- IPA-006 review and application: [warehouseman-n source review](reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md); ledger: `../patches/v2.95.97/batch-003-us-ipa-application.json`.
- IPA-007 review and application: [noncompliant-adj source review](reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md); ledger: `../patches/v2.95.97/batch-004-us-ipa-application.json`.
- IPA-008 review and application: [backorder-n and franchisor-n alternate-spelling review](reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md); ledger: `../patches/v2.95.97/batch-005-us-ipa-application.json`.
- IPA-009 review and application: [year-end-n Cambridge US pronunciation review](reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md); ledger: `../patches/v2.95.97/batch-006-us-ipa-application.json`.
- IPA-010 review and application: [five exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md); ledger: `../patches/v2.95.98/batch-001-us-ipa-application.json`.
- IPA-011 review and application: [fourteen exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md); ledger: `../patches/v2.95.98/batch-002-us-ipa-application.json`.
- IPA-012 review and application: [six exact compound-headword Cambridge US pronunciations](reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md); ledger: `../patches/v2.95.98/batch-003-us-ipa-application.json`.
- IPA-013 & IPA-014 review and application: [IPA-013 report](reports/US_IPA_REVIEW_BATCH_013_v2.95.98.md) and [IPA-014 report](reports/US_IPA_REVIEW_BATCH_014_v2.95.98.md).
- Batch 036 source verification: [50 Cambridge-source-backed TOEIC/business headwords](reports/VOCABULARY_BATCH_036_SOURCE_VERIFICATION_v2.95.99.md); all 50/50 have US IPA, POS, bilingual example and collocations.
- Related Glossary Batch 048: [four exact canonical-sense additions](reports/RELATED_GLOSSARY_BATCH_048_v2.95.99.md); glossary now has 571 rows and 560/804 exact joins.
- Vocabulary Batch 037: [candidate review](reports/VOCABULARY_BATCH_037_CANDIDATE_REVIEW.md); 10 candidate headwords, 10 US IPA, 10 bilingual examples and 30 collocation candidates. The staging file is [outside the runtime data tree](https://raw.githubusercontent.com/vuphuc1996/Toeic/candidate/staging/vocabulary/batch-037-candidate.json).
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.99.md`.
- Current change manifest: [change manifest v2.95.99](reports/CHANGE_MANIFEST_v2.95.99.md).
- Current project progress: [v2.95.99 snapshot](reports/PROJECT_PROGRESS_v2.95.99.md) and [weighted index](reports/PROJECT_PROGRESS_INDEX_v2.95.99.md) (**86.11% provisional**, selected build indicator only; not total-system completion). Current headword inventory is **1,491 / 5,000 (29.82%)**.
- Initial v2.95.99 application/data SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` passed Validate [47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135) and Pages [47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872).
- Current candidate QA SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` passed Validate [47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) (190/190 steps, 0 skipped) and Pages [47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647) (build 7/7, report status 3/3, deploy 3/3).
- Missing-US-IPA classification is audited by a read-only 26-shard tool and CI test: 107 compounds, 5 multi-POS, 4 competing variants and 14 policy-locked/specialized IDs, mutually exclusive; `forklift-n` occurs only in the last group.
- Installed-PWA/offline and physical-device behavior: **UNVERIFIED**. FullSource package: **NOT GENERATED**. Production promotion to `main`: **NOT ACCEPTED**.
- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.
- Historical v2.95.87 Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) were executed on historical SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; they do not verify v2.95.99.
- Latest QA evidence: [Candidate QA acceptance v2.95.99](reports/CANDIDATE_QA_ACCEPTANCE_v2.95.99.md).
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
