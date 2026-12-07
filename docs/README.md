# TOEIC Dictionary v2.96.5 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source release acceptance, remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device/screen-reader acceptance are tracked as separate gates.

- Current release: `2.96.0`.
- Current candidate branch: `candidate`; Service Worker cache revision `friendly-study-v24`; UI/UX focus, >=44px touch targets, color-independent markers, header wrapping, `forced-colors`, and font-scale wrapping hardening applied.
- Current canonical inventory: **1,573** headwords; v2.96.0 promotes **82** source-verified TOEIC/finance/accounting/taxation entries across **Batches 037–040** (61 nouns, 15 adjectives, 4 verbs, 2 adverbs) after the 1,491-headword v2.95.99 baseline.
- Current US IPA inventory: **1,443 / 1,573 (91.74%)** populated; **130** blank.
- Batch 031 application: [guarded US IPA application report](reports/US_IPA_BATCH_031_APPLICATION_v2.95.95.md); 14 values applied (+1 `asphyxiation-n` in IPA-004), 18 of the 33 Batch 031 records remain blank.
- Current remaining backlog: [130-record missing-US-IPA summary](reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md), with A–Z, CEFR, and human-review breakdowns; audited in [IPA-015 live Cambridge review](reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md).
- IPA-005 through IPA-014 historical applications: `reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md` through `reports/US_IPA_REVIEW_BATCH_014_v2.95.98.md`.
- Vocabulary Batch 037–040 source reviews: [Batch 037](reports/VOCABULARY_BATCH_037_CANDIDATE_REVIEW.md), [Batch 038](reports/VOCABULARY_BATCH_038_CANDIDATE_REVIEW.md), [Batch 039](reports/VOCABULARY_BATCH_039_CANDIDATE_REVIEW.md), and [Batch 040](reports/VOCABULARY_BATCH_040_CANDIDATE_REVIEW.md); all 82/82 promoted into canonical A–Z shards (`data/vocabulary/batch-037.json` through `batch-040.json`).
- Vocabulary editorial quality remediation: 4 `P2` fixes recorded in `../patches/v2.96.0/batch-001-editorial-quality-remediation.json` (`DEF_POS_NONVERB_INFINITIVE: 3 → 0`, `WF_INVALID_POS: 1 → 0`).
- Related Glossary Batch 049: [30 Cambridge-verified relation additions & 2 short-definition fixes](reports/RELATED_GLOSSARY_BATCH_049_v2.96.0.md); glossary now has **601** rows, **590/804 (73.38%)** exact joins, and **601/601 (0 flagged)** clean automated quality checks.
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.5.md`.
- Current change manifest: [change manifest v2.96.0](reports/CHANGE_MANIFEST_v2.96.0.md).
- Current project progress: [v2.96.0 snapshot](reports/PROJECT_PROGRESS_v2.96.0.md) and [weighted index](reports/PROJECT_PROGRESS_INDEX_v2.96.0.md) (**87.07% provisional**, selected build indicator only; not total-system completion). Current headword inventory is **1,573 / 5,000 (31.46%)**.
- Predecessor v2.95.99 QA SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` passed Validate [47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) (190/190 steps, 0 skipped) and Pages [47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647) (build 7/7, report status 3/3, deploy 3/3); initial v2.95.99 SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` passed Validate [47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135) and Pages [47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872).
- Current v2.96.0 remote CI & Pages deployment: **PENDING** remote push and workflow completion on `candidate`.
- Missing-US-IPA classification is audited by a read-only 26-shard tool and CI test: 107 compounds, 5 multi-POS, 4 competing variants and 14 policy-locked/specialized IDs, mutually exclusive; `forklift-n` occurs only in the last group.
- Installed-PWA/offline, physical-device (iOS Safari, Android WebView), and screen-reader (VoiceOver, TalkBack, NVDA) behavior: **UNVERIFIED**. FullSource package: **NOT GENERATED**. Production promotion to `main`: **NOT ACCEPTED**.
- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.
- Historical v2.95.87 Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) were executed on historical SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; they do not verify v2.96.0.
- Latest QA evidence: [Candidate QA acceptance v2.96.0](reports/CANDIDATE_QA_ACCEPTANCE_v2.96.0.md).
- Master status: `MASTER_STATUS.md`; current version ledger: `versions/CURRENT_VERSION.md`; changelog: `CHANGELOG.md`.

## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords/relationships are preserved. Vocabulary additions across Batches 037–040 (+82) are strictly append-only at the tail of each letter shard.
- Source-verified pronunciation updates from IPA-004 through IPA-014 are recorded in separate guarded application ledgers; IPA-015 re-audited all 130 remaining blank records and kept all 130 blank under strict single-slot POS/variant policy.
- Guided Learning Pathway stages B1, B2 and C1 load alongside the Foundation stages (6/6 stage presence).
- Listening reserve (196), Reading Part 7 reserve (87), Separate Part 5 review-only (80) and Part 4 practice-only (13) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records remain unchanged; no migration is introduced.
- Friendly Study visual identity, Robot Buddy boundary, SVG icons and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Source Release Accepted and Production Deployment Accepted are separate gates. The v2.95.98 application/data SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed exact-SHA Candidate Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (1,108 Python tests; 185/185 workflow steps) and Pages build/deployment run [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308), and predecessor v2.95.99 SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` passed Validate run [47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) and Pages run [47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647). Independent Source Release acceptance remains **PENDING**; Installed-PWA/offline, screen-reader and physical-device QA remain **UNVERIFIED**; FullSource package is **NOT GENERATED** and production promotion to `main` is **NOT ACCEPTED**.
