# Current Version — TOEIC Dictionary v2.95.88

- Current source: **v2.95.88** — Friendly Study responsive/visual QA & CSS fixes, Vocabulary Batch 031 intake (33 headwords → 1,314), P1 `prospect-n` editorial remediation, and Guided Learning Pathway Stage B1–C1 completion (30 lessons → 6/6 stages).
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (`candidate`, latest CI-validated predecessor `v2.95.87`)
- Candidate tooling baseline HEAD: `98a26cacf67be75f28b424dc4756f097b0928c7a` (`candidate`, starting point for `v2.95.88`)
- Target development branch: `candidate`
- Protected production branch: `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`
- Release package: `TOEIC_Dictionary_v2.95.88_FullSource.zip`.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.88.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.88.md`
- Command log: no separate index is published for this snapshot; see the change manifest.
- Responsive & visual QA report: `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md`
- Mock & Listening readiness reports: `reports/TOEIC_MOCK_READINESS_v2.95.88.md`, `reports/TOEIC_LISTENING_READINESS_v2.95.88.md`
- Vocabulary IPA & Editorial Quality reports: `reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.88.md`, `reports/VOCABULARY_QUALITY_DASHBOARD_v2.95.88.md`, `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.88.md`, `reports/WORD_FAMILY_GRAPH_AUDIT_v2.95.88.md`, `reports/VOCABULARY_RELATIONSHIP_GRAPH_AUDIT_v2.95.88.md`
- Progress index report: `reports/PROJECT_PROGRESS_v2.95.88.md`, `reports/PROJECT_PROGRESS_INDEX_v2.95.88.md`
- Part 1 review handoff (Batch 018): `reports/PART1_PHOTO_BATCH_018_REVIEW_HANDOFF_v2.95.86.md`

## Acceptance gates (strictly separated)

1. **Source Release Accepted (`v2.95.88`):** **LOCAL VERIFIED** (validators, audits, Playwright responsive audit 288/288, Node suites, and non-`cmudict` Python unit suites PASS locally; `cmudict==1.1.3` unavailable in local offline Python runtime).
2. **FullSource Package Accepted (`v2.95.88`):** Built & replay-verified locally after `candidate` commit (`TOEIC_Dictionary_v2.95.88_FullSource.zip` via `tools/package_source.py`).
3. **Candidate CI Verified (`v2.95.88`):** **PENDING** (latest remote GitHub Actions CI PASS was `v2.95.87` Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) on `9a469e8b35fe50aac8c23a41640fb7d2741cd095` — 152/152 steps, 934 Python tests PASS).
4. **Pages Deployment Verified (`v2.95.88`):** **PENDING** (latest remote GitHub Pages deployment was `v2.95.87` Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on `9a469e8b35fe50aac8c23a41640fb7d2741cd095` to `https://vuphuc1996.github.io/Toeic/`).
   *Governance Note:* Repository Settings -> Pages must remain configured to publish exclusively from `main` once updated by the owner; candidate commits do not target `main`.
5. **Installed-PWA / Offline Verified:** **UNVERIFIED** (physical mobile/tablet hardware and live service-worker cache propagation remain unverified).
6. **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization).

## Inventory & protected boundaries

- **Vocabulary:** **1,314** canonical headwords (`1,149` US IPA populated = `87.44%`; `165` blank missing US IPA = `40` Batch 028 + `60` Batch 029 + `33` Batch 031 + `32` excluded pre-028; zero fabricated IPA); `84` editorial quality triage flags (`P1=8` automated false positives after remediating `prospect-n`, `P2=29`, `P3=47`, `readOnly=true`).
- **Guided Learning Pathway:** **6/6** stages (`100.0%`) across **53** lessons (`23` Pre-A1/A1/A2 in `data/learning-path/pre-a1-a1.json` untouched + `30` B1/B2/C1 in `data/learning-path/b1-c1.json`).
- **Part 1:** **12** resources/questions (**8** approved, **4** reserve-pending independent review).
- **Listening inventory:** **311** raw questions (**102** Mock-approved, **196** reserve, **13** Part 4 practice-only; total potentially available after approval = **298**).
- **Reading inventory:** **200** Mock-approved, **87** Part 7 reserve, **80** Separate Part 5 review-only.
- **Learning outcomes:** **1,163** links / **651** unique stable question IDs; TOEIC **26/27**, Foundation **6/6**, total **32/33** (`listening-part-1-paraphrase-recognition` deliberately uninstrumented).
- **Weighted measurable curriculum-build index:** **84.88%** (provisional; not learner mastery or TOEIC score readiness).
