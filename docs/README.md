# TOEIC Dictionary v2.95.92 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source changes, local Playwright QA and local release evidence are tracked separately from remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance.

- Current release: `2.95.92`.
- Current candidate release: **Batch 032 Source-Verified Vocabulary Quality Completion** on `candidate`; **40/40** Batch 032 noun records verified against authoritative dictionaries and trade/legal references (**14** verified unchanged, **26** remediated identically in `data/vocabulary/batch-032.json` and 13 letter shards; **0** `HOLD`/`UNVERIFIED`), with recomputed 44-asset Git Blob SHA-1 `integrity` hashes and `friendly-study-v6` cache isolation. The **1,354** canonical headword count, **1,314** predecessor records, and all learning-content banks remain preserved.
- Current Batch 032 source verification report: `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`.
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.92.md`.
- Current project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` and `reports/PROJECT_PROGRESS_INDEX_v2.95.90.md` — provisional weighted measurable curriculum-build index **85.15%** (`6/6` guided pathway stages represented, **1,354** headwords), not learner mastery or TOEIC score readiness.
- Current change manifest: `reports/CHANGE_MANIFEST_v2.95.92.md`.
- Separate command-log index: not published for this snapshot; the change manifest above lists the reviewed source files and changes.
- Current responsive & visual QA: `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` (`288/288` Playwright viewport/zoom/font-scale surface checks, 0 console/page/layout errors; physical devices unverified).
- Current Full-Mock readiness: `reports/TOEIC_MOCK_READINESS_v2.95.88.md` — Listening approved 102 / reserve 196; Reading approved 200 / Part 7 reserve 87; Separate Part 5 review-only 80.
- Current Listening pool readiness: `reports/TOEIC_LISTENING_READINESS_v2.95.88.md` — approved/reserve counts by part and conditional 2-form post-review ceiling (`12/12` Part 1 photos across 8 eligible + 4 reserve).
- Current Part 1 independent-review queue (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`.
- Previous major release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.91.md` and `reports/CHANGE_MANIFEST_v2.95.91.md`.
- Current missing US IPA review queue: `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.90.md` — **1,149 / 1,354 (`84.86%`)** US IPA populated; **205** blank entries (the prior 165-item queue plus 40 Batch 032 entries; zero fabricated IPA).
- Batch 032 source evidence & review history: `reports/VOCABULARY_BATCH_032_SOURCE_REVIEW_v2.95.90.md` and `reports/VOCABULARY_BATCH_032_SOURCE_EVIDENCE_v2.95.90.md` (superseded for final 40/40 verification status by `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`).
- Current project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` — **1,354 / 5,000 (27.08%)** headwords; weighted curriculum index **85.15%** (provisional, not learner mastery).
- Previous read-only vocabulary editorial quality triage: `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.88.md` and `reports/VOCABULARY_QUALITY_DASHBOARD_v2.95.88.md` — **84/1,314** flagged (`P1=8` after `prospect-n` remediation, `P2=29`, `P3=47`).
- Current learning-outcome evidence audit: `reports/TOEIC_LEARNING_OUTCOME_EVIDENCE_v2.95.88.md` — **26/27** TOEIC criteria instrumented (`32/33` total) across **1,163** stable question-to-criterion links and **651** unique stable question IDs; `listening-part-1-paraphrase-recognition` stays deliberately uninstrumented (`0` links).
- Historical candidate v2.95.87 validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; GitHub Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (**934 Python tests PASS**) and GitHub Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) both passed for that predecessor.
- Candidate v2.95.88 predecessor SHA `1e935a582ab95a69864f131b35c41e314513485e` passed Validate [run 46413646387](https://github.com/vuphuc1996/Toeic/actions/runs/46413646387) (**975 Python tests PASS**).
- Candidate v2.95.91 P0–P2 UI/UX source SHA `6e0df07694832c41d1cd3f7506cfcc22375fcb6f` passed Validate [run 46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481) (**1,015/1,015 Python tests PASS**) and Pages [run 46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369). Candidate v2.95.92 requires its own exact-SHA remote Validate and Pages run after push.
- Current version ledger: `versions/CURRENT_VERSION.md`.
- Previous version ledger: `versions/PREVIOUS_VERSION.md`.
- Master project status: `MASTER_STATUS.md`.
- Assessment completion and draft/commit semantics: `ASSESSMENT_FLOW.md`.
- Changelog: `CHANGELOG.md`.

## Content and learner-data boundaries

- Existing canonical vocabulary IDs/headwords and question/choice IDs/answer keys are preserved. Batch 031 appends 33 verified headwords (`1,281 → 1,314`) with blank `/phonetic/us`; only confirmed P1 `prospect-n` was remediated (`P1: 9 → 8`).
- Guided Learning Pathway stages `B1`, `B2`, and `C1` (`30` lessons in `data/learning-path/b1-c1.json`) load alongside the untouched `23`-lesson `data/learning-path/pre-a1-a1.json` foundation bank (`6/6` stages total).
- Listening reserve (**196**: 4 Part 1, 36 Part 2, 84 Part 3, 72 Part 4 Qs), Reading Part 7 reserve (**87**), Separate Part 5 review-only (**80**), and Part 4 practice-only (**13**) remain excluded from Mock.
- Learner IndexedDB v1 schema and local records are unchanged; no migration is introduced.
- Friendly Study visual identity, Robot Buddy boundary, SVG icons, and GitHub Pages-only/offline architecture remain unchanged. No backend or Cloudflare service is introduced.

## Acceptance boundary

Predecessor v2.95.88 has local responsive/visual QA (`288/288` checks) and FullSource replay evidence. For v2.95.89, candidate Pages run 46566404414 passed on SHA ff80c02fbb08cfa27cdc2b674298353f52a4949b; Validate run 46566405403 executed 980 tests (979 PASS, 1 FAIL), the only failure was the stale app-info assertion now updated to read data/manifest.json. The new exact-SHA Validate and Pages runs are pending. Installed-PWA propagation and physical-device QA remain unverified; production promotion to main is not accepted.
