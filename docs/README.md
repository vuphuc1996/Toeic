# TOEIC Dictionary v2.95.91 — Project Documentation

This documentation describes the current TOEIC-first GitHub Pages candidate. Source changes, local Playwright QA and local release evidence are tracked separately from remote GitHub Actions CI, Pages deployment, installed-PWA behavior and physical-device acceptance.

- Current release: `2.95.91`.
- Current candidate release: UI/UX P0–P2 accessibility and responsive refinement on `candidate`; the 1,354 canonical headword inventory and learning-content banks remain unchanged. Vocabulary and editorial source reports remain keyed to v2.95.90 because their data inventory is unchanged.
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.91.md`.
- Current project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` and `reports/PROJECT_PROGRESS_INDEX_v2.95.90.md` — provisional weighted measurable curriculum-build index **85.15%** (`6/6` guided pathway stages represented, **1,354** headwords), not learner mastery or TOEIC score readiness.
- Current change manifest: `reports/CHANGE_MANIFEST_v2.95.91.md`.
- Separate command-log index: not published for this snapshot; the change manifest above lists the reviewed source files and changes.
- Current responsive & visual QA: `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` (`288/288` Playwright viewport/zoom/font-scale surface checks, 0 console/page/layout errors; physical devices unverified).
- Current Full-Mock readiness: `reports/TOEIC_MOCK_READINESS_v2.95.88.md` — Listening approved 102 / reserve 196; Reading approved 200 / Part 7 reserve 87; Separate Part 5 review-only 80.
- Current Listening pool readiness: `reports/TOEIC_LISTENING_READINESS_v2.95.88.md` — approved/reserve counts by part and conditional 2-form post-review ceiling (`12/12` Part 1 photos across 8 eligible + 4 reserve).
- Current Part 1 independent-review queue (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`.
- Previous major release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.89.md`.
- Current missing US IPA review queue: `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.90.md` — **1,149 / 1,354 (`84.86%`)** US IPA populated; **205** blank entries (the prior 165-item queue plus 40 Batch 032 entries; zero fabricated IPA).
- Batch 032 source review: `reports/VOCABULARY_BATCH_032_SOURCE_REVIEW_v2.95.90.md` — 40 original editorial drafts; independent lexical review pending; IPA intentionally blank.
- Current project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` — **1,354 / 5,000 (27.08%)** headwords; weighted curriculum index **85.15%** (provisional, not learner mastery).
- Previous read-only vocabulary editorial quality triage: `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.88.md` and `reports/VOCABULARY_QUALITY_DASHBOARD_v2.95.88.md` — **84/1,314** flagged (`P1=8` after `prospect-n` remediation, `P2=29`, `P3=47`).
- Current learning-outcome evidence audit: `reports/TOEIC_LEARNING_OUTCOME_EVIDENCE_v2.95.88.md` — **26/27** TOEIC criteria instrumented (`32/33` total) across **1,163** stable question-to-criterion links and **651** unique stable question IDs; `listening-part-1-paraphrase-recognition` stays deliberately uninstrumented (`0` links).
- Historical candidate v2.95.87 validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095`; GitHub Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (**934 Python tests PASS**) and GitHub Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) both passed for that predecessor.
- Candidate v2.95.88 predecessor SHA `1e935a582ab95a69864f131b35c41e314513485e` passed Validate [run 46413646387](https://github.com/vuphuc1996/Toeic/actions/runs/46413646387) (**975 Python tests PASS**).
- Candidate v2.95.89 Validate [run 46566405403](https://github.com/vuphuc1996/Toeic/actions/runs/46566405403) ran 980 tests (979 PASS, 1 FAIL); the sole failure was a stale hard-coded v2.95.88 app-info assertion, now changed to read data/manifest.json. Candidate Pages [run 46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) succeeded on SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b`. The latest test-only follow-up needs a fresh exact-SHA run.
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
