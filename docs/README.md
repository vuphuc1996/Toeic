# TOEIC Dictionary v2.95.94 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source release acceptance, remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance are tracked as separate gates.

- Current release: `2.95.94`.
- Current candidate branch: `candidate`; Service Worker cache revision `friendly-study-v8`.
- Current candidate data release: 40 Batch 033 headwords (17 verbs, 15 adjectives, 8 adverbs), bringing the canonical dictionary to **1,394** headwords.
- Batch 033 evidence ledger: [source-evidence integration audit](reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md). It verifies internal record/evidence alignment and URLs; it does not claim all external pages were reopened or that all content passed independent editorial review.
- Batch 032 source-verification report: `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md` (40/40 reviewed; separate from Batch 033).
- Current release audit: [major release quality audit](reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.94.md).
- Current change manifest: [change manifest v2.95.94](reports/CHANGE_MANIFEST_v2.95.94.md).
- Current project progress: [v2.95.94 progress](reports/PROJECT_PROGRESS_v2.95.94.md) and [weighted index](reports/PROJECT_PROGRESS_INDEX_v2.95.94.md). Provisional weighted index **85.42%**; current vocabulary is **1,394 / 5,000 (27.88%)**.
- Current blank-US-IPA backlog summary: `reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md` — **205** blank canonical headwords; no automatic IPA backfill.
- US IPA inventory: **1,189 / 1,394 (85.29%)** populated; **205** blank. The 40 Batch 032 entries remain blank; Batch 033 contributes 40 populated US IPA fields.
- Current responsive/visual QA reference: `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` (historical 288/288 surface checks; physical devices remain unverified).
- Current Full-Mock readiness reference: `reports/TOEIC_MOCK_READINESS_v2.95.88.md` — Listening approved 102 / reserve 196; Reading approved 200 / Part 7 reserve 87; Separate Part 5 review-only 80.
- Current Listening pool reference: `reports/TOEIC_LISTENING_READINESS_v2.95.88.md`.
- Current outcome evidence reference: `reports/TOEIC_LEARNING_OUTCOME_EVIDENCE_v2.95.88.md` — 32/33 total criteria instrumented (Foundation 6/6, TOEIC 26/27), 1,163 criterion/question links across 651 unique question IDs.
- Protected production comparison baseline: `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`; `candidate` is not promoted.
- Candidate CI and Pages acceptance for the final v2.95.94 SHA: **PENDING**. Previous SHA success does not substitute for exact-SHA verification.
- Installed-PWA/offline and physical-device behavior: **UNVERIFIED**. FullSource package: **NOT GENERATED**. Production promotion to `main`: **NOT ACCEPTED**.
- Master status: `MASTER_STATUS.md`; current version ledger: `versions/CURRENT_VERSION.md`; changelog: `CHANGELOG.md`.

## Historical verification reference

The v2.95.87 source snapshot previously recorded Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on application source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`. These are historical predecessor results and do **not** verify the current v2.95.94 candidate HEAD.


## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords and question/choice IDs/answer keys are preserved. Batch 031 appends 33 verified headwords (`1,281 → 1,314`) with blank `/phonetic/us`; only confirmed P1 `prospect-n` was remediated (`P1: 9 → 8`).
- Guided Learning Pathway stages `B1`, `B2`, and `C1` (`30` lessons in `data/learning-path/b1-c1.json`) load alongside the untouched `23`-lesson `data/learning-path/pre-a1-a1.json` foundation bank (`6/6` stages total).
- Listening reserve (**196**: 4 Part 1, 36 Part 2, 84 Part 3, 72 Part 4 Qs), Reading Part 7 reserve (**87**), Separate Part 5 review-only (**80**), and Part 4 practice-only (**13**) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records are unchanged; no migration is introduced.
- Friendly Study visual identity, Robot Buddy boundary, SVG icons, and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Predecessor v2.95.88 has local responsive/visual QA (`288/288` checks) and FullSource replay evidence. For v2.95.89, candidate Pages run 46566404414 passed on SHA ff80c02fbb08cfa27cdc2b674298353f52a4949b; Validate run 46566405403 executed 980 tests (979 PASS, 1 FAIL), the only failure was the stale app-info assertion now updated to read data/manifest.json. The new exact-SHA Validate and Pages runs are pending. Installed-PWA propagation and physical-device QA remain unverified; production promotion to main is not accepted.
