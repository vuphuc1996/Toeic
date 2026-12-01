# Current Version — TOEIC Dictionary v2.95.89

- Current source: **v2.95.89** — exact Git Blob SHA-1 verification for all 44 runtime JSON assets; mixed-release startup recovery and Service Worker cache revision hardening. No vocabulary, question, scoring, or learner-storage data changed.
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 baseline; Validate run 46348913430 and Pages run 46348913087)
- Latest exact-SHA Validate: `431a469b834ea98e9cecc650221bdfce26921b95` (`candidate`, run 46574298347, **980/980 tests PASS**)
- Candidate tooling baseline HEAD: `98a26cacf67be75f28b424dc4756f097b0928c7a` (`candidate`, starting point for `v2.95.88`)
- Latest v2.95.88 CI predecessor (not evidence for v2.95.89): `1e935a582ab95a69864f131b35c41e314513485e` — Validate run 46413646387 PASS, 975 Python tests.
- Target development branch: `candidate`
- Protected production branch: `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`
- Release package: `TOEIC_Dictionary_v2.95.89_FullSource.zip`. **NOT GENERATED** for this synchronization/startup-recovery batch.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.89.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.89.md`
- Command log: no separate index is published for this snapshot; see the change manifest.
- Responsive & visual QA report: `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md`
- Mock & Listening readiness reports: `reports/TOEIC_MOCK_READINESS_v2.95.88.md`, `reports/TOEIC_LISTENING_READINESS_v2.95.88.md`
- Vocabulary IPA & Editorial Quality reports: `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.88.md`, `reports/VOCABULARY_QUALITY_DASHBOARD_v2.95.88.md`, `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.88.md`, `reports/WORD_FAMILY_GRAPH_AUDIT_v2.95.88.md`, `reports/VOCABULARY_RELATIONSHIP_GRAPH_AUDIT_v2.95.88.md`
- Progress index report: `reports/PROJECT_PROGRESS_v2.95.88.md`, `reports/PROJECT_PROGRESS_INDEX_v2.95.88.md`
- Part 1 review handoff (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`

## Acceptance gates (strictly separated)

1. **Source Release Accepted (`v2.95.89`):** **PASS** — exact-SHA Validate run 46574298347 completed successfully with 980/980 tests on candidate SHA `431a469b834ea98e9cecc650221bdfce26921b95`.
2. **FullSource Package Accepted (v2.95.89):** **NOT GENERATED** in this synchronization-fix batch.
3. **Candidate CI Verified (`v2.95.89`):** **PENDING RE-TEST**. Validate run [46566405403](https://github.com/vuphuc1996/Toeic/actions/runs/46566405403) on candidate SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b` ran 980 tests (979 PASS, 1 FAIL): a Friendly Study app-info assertion hard-coded v2.95.88. It now derives the expected version from data/manifest.json; a fresh exact-SHA test is pending.
4. **Pages Deployment Verified (`v2.95.89`):** **PASS** — candidate Pages run [46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) completed successfully on SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b`.
*Governance Note:* `candidate` is the active development/QA branch. `main` remains the production comparison baseline and is unchanged.
5. **Installed-PWA / Offline Verified:** **UNVERIFIED** (physical mobile/tablet hardware and live service-worker cache propagation remain unverified).
6. **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization).

- **Batch 031 US IPA source review (v2.95.90 preparation):** 14/33 exact-headword Cambridge US pronunciation candidates captured in review-only patches; independent phonetic review remains required; canonical IPA coverage remains 1,149/1,314 and the 165-item missing queue is unchanged.

## Inventory & protected boundaries

- **Vocabulary:** **1,314** canonical headwords (`1,149` US IPA populated = `87.44%`; `165` blank missing US IPA = `40` Batch 028 + `60` Batch 029 + `33` Batch 031 + `32` excluded pre-028; zero fabricated IPA); `84` editorial quality triage flags (`P1=8` automated false positives after remediating `prospect-n`, `P2=29`, `P3=47`, `readOnly=true`).
- **Guided Learning Pathway:** **6/6** stages (`100.0%`) across **53** lessons (`23` Pre-A1/A1/A2 in `data/learning-path/pre-a1-a1.json` untouched + `30` B1/B2/C1 in `data/learning-path/b1-c1.json`).
- **Part 1:** **12** resources/questions (**8** approved, **4** reserve-pending independent review).
- **Listening inventory:** **311** raw questions (**102** Mock-approved, **196** reserve, **13** Part 4 practice-only; total potentially available after approval = **298**).
- **Reading inventory:** **200** Mock-approved, **87** Part 7 reserve, **80** Separate Part 5 review-only.
- **Learning outcomes:** **1,163** links / **651** unique stable question IDs; TOEIC **26/27**, Foundation **6/6**, total **32/33** (`listening-part-1-paraphrase-recognition` deliberately uninstrumented).
- **Weighted measurable curriculum-build index:** **84.88%** (provisional; not learner mastery or TOEIC score readiness).
