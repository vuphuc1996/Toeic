# TOEIC Dictionary v2.95.87 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source changes and local release evidence are tracked separately from remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance.

- Current release: `2.95.87`.
- Current release test report: `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.87.md`.
- Current project progress: `reports/PROJECT_PROGRESS_v2.95.87.md` — provisional weighted measurable curriculum-build index **77.16%**, not learner mastery or TOEIC score readiness.
- Current change manifest: `reports/CHANGE_MANIFEST_v2.95.87.md`.
- Current command-log index: `reports/COMMAND_LOG_INDEX_v2.95.87.md`.
- Current Full-Mock readiness: `reports/TOEIC_MOCK_READINESS_v2.95.87.md` — Listening approved 102 / reserve 196; Reading approved 200 / Part 7 reserve 87; Separate Part 5 review-only 80.
- Current Listening pool readiness: `reports/TOEIC_LISTENING_READINESS_v2.95.87.md` — approved/reserve counts by part and conditional 2-form post-review ceiling (`12/12` Part 1 photos across 8 eligible + 4 reserve).
- Current Part 1 independent-review queue (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`.
- Current major release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.87.md`.
- Current source-confirmed US IPA backfill (Batch 030): `reports/US_IPA_BACKFILL_v2.95.87.md` — **47** Cambridge `cald4-us` entries applied (`1,102 → 1,149 / 1,281`; `89.70%`); Batch 028 (**40**), Batch 029 (**60**), `ventilation-n`, and **31** excluded pre-028 entries stay blank (`132` `P2` missing US IPA; see `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.87.md`).
- Current read-only vocabulary editorial quality triage: `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.md` — **85/1,281** flagged (`P1=9, P2=29, P3=47`; see `reports/VOCABULARY_P1_HUMAN_REVIEW_WORKSHEET.md`); optional UK IPA is tracked outside `P3` reviewQueue debt (`VOCABULARY_RECORD_COMPLETENESS_AUDIT.md`).
- Vocabulary Batch 031 candidate queue: `reports/VOCABULARY_BATCH_031_CANDIDATE_QUEUE.md` — 33 verified non-duplicate candidate headwords across 6 under-covered business domains staged for future intake.
- Current learning-outcome evidence audit: `reports/TOEIC_LEARNING_OUTCOME_EVIDENCE_v2.95.87.md` — **26/27** TOEIC criteria instrumented (`32/33` total) across **1,163** stable question-to-criterion links and **651** unique stable question IDs; `listening-part-1-paraphrase-recognition` stays deliberately uninstrumented (`0` links).
- Candidate v2.95.87 exact-SHA hosted evidence: application source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` passed GitHub Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (**152/152 steps; 934 Python tests PASS**) and GitHub Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) (deployed candidate SHA to `https://vuphuc1996.github.io/Toeic/`).
- Current version ledger: `versions/CURRENT_VERSION.md`.
- Previous version ledger: `versions/PREVIOUS_VERSION.md`.
- Master project status: `MASTER_STATUS.md`.
- Assessment completion and draft/commit semantics: `ASSESSMENT_FLOW.md`.
- Changelog: `CHANGELOG.md`.

## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords/senses and question/choice IDs/answer keys are preserved. Batch 030 modifies only blank `/phonetic/us` fields via guarded patch `patches/v2.95.87/batch-001-us-ipa.json`.
- Listening reserve (**196** across 12 Part 1 + 18 Part 2 + 28 Part 3 + 24 Part 4 — specifically 4 Part 1, 36 Part 2, 84 Part 3, 72 Part 4 Qs), Reading Part 7 reserve (**87**), Separate Part 5 review-only (**80**), and Part 4 practice-only (**13**) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records are unchanged; no migration is introduced.
- UI/UX layout, navigation, Robot Buddy access boundary and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Application source validation, FullSource ZIP packaging/replay, candidate CI verification (Validate run 46348913430, 934 Python tests PASS), and Pages build/deployment (run 46348913087) apply to the **v2.95.87** candidate snapshot (`9a469e8b35fe50aac8c23a41640fb7d2741cd095`). Because repository Pages publishing is currently configured to the candidate branch, candidate deployed to the public URL. Installed-PWA cache propagation, physical-device QA, and production promotion to `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remain **UNVERIFIED / NOT ACCEPTED**.
