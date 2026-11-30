# Current Version — TOEIC Dictionary v2.95.87

- Current source: **v2.95.87** — Batch 030 source-confirmed US IPA completion (47 Cambridge `cald4-us` entries), UK-IPA completeness separation, read-only editorial quality audit, Mock/criterion/PWA test hardening and release governance reconciliation.
- Candidate branch baseline HEAD: `678c4ca27c39599252a63b7a6565778441c5717c` (`candidate`; branched cleanly into the local v2.95.87 release commit).
- Predecessor: `v2.95.86` (app snapshot `d5cefa69610bc381a802127d5f9f000d88e48df8`, candidate tooling baseline `678c4ca27c39599252a63b7a6565778441c5717c`).
- Target branch: `candidate`; `main` baseline remains `256ca21461e78a7685bed773ddd622a64050e33a`.
- Release package: `TOEIC_Dictionary_v2.95.87_FullSource.zip`.
- Test report: `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.87.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.87.md`.
- Command log: `reports/COMMAND_LOG_INDEX_v2.95.87.md`.
- Mock & Listening readiness reports: `reports/TOEIC_MOCK_READINESS_v2.95.87.md`, `reports/TOEIC_LISTENING_READINESS_v2.95.87.md`.
- Vocabulary IPA & Editorial Quality reports: `reports/US_IPA_BACKFILL_v2.95.87.md`, `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.md`.
- Part 1 review handoff (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`.

## Acceptance gates (strictly separated)

- **Source Release Accepted (`v2.95.87`):** **LOCAL VERIFIED** (validators, audits, Node suites, and non-CMUdict Python suites PASS; 4 `cmudict`-importing modules remain CI-verified upon push because local Python 3.11 container lacks `cmudict==1.1.3`).
- **FullSource Package Accepted (`v2.95.87`):** **VERIFIED** via `tools/package_source.py` + SHA-256 + extracted replay in `/tmp`.
- **Candidate CI Verified (`v2.95.87`):** **PENDING** (prior hosted Validate [run 46137090655](https://github.com/vuphuc1996/Toeic/actions/runs/46137090655) / [run 46158867176](https://github.com/vuphuc1996/Toeic/actions/runs/46158867176) covered v2.95.86 only).
- **Pages Deployment Verified (`v2.95.87`):** **PENDING** (prior Pages [run 46137089787](https://github.com/vuphuc1996/Toeic/actions/runs/46137089787) / [run 46158866095](https://github.com/vuphuc1996/Toeic/actions/runs/46158866095) covered v2.95.86 only).
- **Installed-PWA / Offline Verified:** **PENDING / UNVERIFIED**.
- **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` untouched at `256ca21461e78a7685bed773ddd622a64050e33a`).

## Inventory & protected boundaries

- **Vocabulary:** **1,281** canonical headwords (`1,149` US IPA populated = `89.70%`; `132` missing US IPA = `40` Batch 028 + `60` Batch 029 + `32` excluded pre-028); `0` P3 false UK-IPA debt; `85` editorial quality triage flags (`readOnly=true`).
- **Part 1:** **12** resources/questions (**8** approved, **4** reserve-pending independent review); Mock-readiness post-review prose reconciled to `12/12`.
- **Listening / Reading pools:** **102** Listening Mock-approved (**196** reserve, **13** Part 4 practice-only); **200** Reading Mock-approved (**87** Part 7 reserve, **80** Separate Part 5 review-only).
- **Learning outcomes:** **1,163** links / **651** unique stable question IDs; TOEIC **26/27**, Foundation **6/6**, total **32/33** (`listening-part-1-paraphrase-recognition` deliberately uninstrumented).
- **Weighted measurable curriculum-build index:** **77.16%** (provisional; not learner mastery or TOEIC score readiness).
