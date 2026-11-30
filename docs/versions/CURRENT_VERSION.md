# Current Version — TOEIC Dictionary v2.95.87

- Current source: **v2.95.87** — Batch 030 source-confirmed US IPA completion, UK-IPA completeness separation, read-only editorial quality audit, Mock/criterion/PWA test hardening and release governance reconciliation.
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (`candidate`)
- Candidate tooling baseline HEAD: `9a469e8b35fe50aac8c23a41640fb7d2741cd095`
- Target development branch: `candidate`
- Protected production branch: `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`
- Release package: `TOEIC_Dictionary_v2.95.87_FullSource.zip`.
- Test report: `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.87.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.87.md`
- Command log: `reports/COMMAND_LOG_INDEX_v2.95.87.md`
- Mock & Listening readiness reports: `reports/TOEIC_MOCK_READINESS_v2.95.87.md`, `reports/TOEIC_LISTENING_READINESS_v2.95.87.md`
- Vocabulary IPA & Editorial Quality reports: `reports/US_IPA_BACKFILL_v2.95.87.md`, `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.md`, `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.87.md`, `reports/VOCABULARY_P1_HUMAN_REVIEW_WORKSHEET.md`, `reports/VOCABULARY_BATCH_031_CANDIDATE_QUEUE.md`
- Part 1 review handoff (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`

## Acceptance gates (strictly separated)

1. **Source Release Accepted (`v2.95.87`):** **VERIFIED** (validators, audits, Node suites, and full Python discovery PASS; 934 Python test cases verified on CI runner).
2. **FullSource Package Accepted (`v2.95.87`):** **VERIFIED** (`TOEIC_Dictionary_v2.95.87_FullSource.zip` clean git archive build, SHA-256 `ae252a423d9cd93125cfdf9f65b67d3d24f935c38f26ebf60cd672f451053d04`, extracted replay passed 11/11 checks).
3. **Candidate CI Verified (`v2.95.87`):** **PASS** — GitHub Actions Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) passed on candidate SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (152/152 steps; 934 Python tests PASS).
4. **Pages Deployment Verified (`v2.95.87`):** **DEPLOYED TO PUBLIC URL** — GitHub Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) built and deployed candidate SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` to `https://vuphuc1996.github.io/Toeic/`.
   *Governance Note:* In repository Settings -> Pages, publishing is currently configured to "Deploy from a branch" with Branch set to `candidate`. Therefore, pushing to candidate automatically published to the public URL. To enforce that candidate is review-only and only production releases reach the public site, the owner must update Settings -> Pages to publish exclusively from `main`.
5. **Installed-PWA / Offline Verified:** **UNVERIFIED** (service worker caching operates, but physical-device and offline relaunch QA remains unverified).
6. **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization).

## Inventory & protected boundaries

- **Vocabulary:** **1,281** canonical headwords (`1,149` US IPA populated = `89.70%`; `132` missing US IPA = `40` Batch 028 + `60` Batch 029 + `32` excluded pre-028); `0` P3 false UK-IPA debt; `85` editorial quality triage flags (`readOnly=true`; P1 worksheet documented in `VOCABULARY_P1_HUMAN_REVIEW_WORKSHEET.md`).
- **Part 1:** **12** resources/questions (**8** approved, **4** reserve-pending independent review); Mock-readiness post-review prose reconciled to `12/12`.
- **Listening inventory:** **311** raw questions (**102** Mock-approved, **196** reserve, **13** Part 4 practice-only; total potentially available after approval = **298**).
- **Reading inventory:** **200** Mock-approved, **87** Part 7 reserve, **80** Separate Part 5 review-only.
- **Learning outcomes:** **1,163** links / **651** unique stable question IDs; TOEIC **26/27**, Foundation **6/6**, total **32/33** (`listening-part-1-paraphrase-recognition` deliberately uninstrumented).
- **Weighted measurable curriculum-build index:** **77.16%** (provisional; not learner mastery or TOEIC score readiness).
