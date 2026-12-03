# TOEIC Dictionary

An offline-first, TOEIC-focused English vocabulary and practice PWA. The project is hosted on GitHub Pages and is designed to keep learner progress in the browser rather than depend on a cloud account or application backend.

**Open the candidate app:** https://vuphuc1996.github.io/Toeic/

## What the app includes

- Searchable TOEIC vocabulary, word details, related terms and examples.
- Flashcards, grammar practice and guided learning paths for beginners.
- Listening and Reading practice organized around the seven TOEIC parts.
- TOEIC mock-exam modes with a final result and post-test review.
- Local learning-progress and objective-evidence tracking.
- Robot Buddy, which operates within the app's local/offline boundary.

## Architecture and data protection

- Static GitHub Pages delivery with a service worker for PWA caching.
- Learner records remain in browser IndexedDB; the current learner-data schema is IndexedDB v1.
- No Cloudflare Worker, D1 database, hosted AI chatbot or external API key is required for the GitHub Pages learning experience.
- Vocabulary identities, question/choice IDs and answer keys are treated as canonical data and must not be silently rewritten.
- Listening/Reading reserve and review-only pools remain excluded from Mock until their stated review gates are satisfied.

## Current candidate status

- Current project progress: [v2.95.98 snapshot](docs/reports/PROJECT_PROGRESS_v2.95.98.md) and [weighted progress index](docs/reports/PROJECT_PROGRESS_INDEX_v2.95.98.md) (**85.73% provisional; not total-system completion**).

Candidate release **v2.95.98 — Batch 035 + US IPA reviews IPA-010/011/012** on `candidate`.

The v2.95.97 predecessor applied nine exact-headword Cambridge US pronunciations and Batch 034 added 40 non-noun headwords. Candidate v2.95.98 adds **7** further source-verified TOEIC/business headwords in **Batch 035** (accountability, debrief, follow-up, shortfall, turnaround, warehousing and workstation; six nouns and one verb). The canonical dictionary increases from **1,434** to **1,441** headwords.

| Item | Current state |
|---|---|
| Application version | **v2.95.98** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,441** headwords; seven additions are append-only |
| US IPA coverage | **1,298 / 1,441 (90.08%)**; **143** blank; see [backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md) |
| Batch 031 IPA remediation | **14** guarded values applied (+1 `asphyxiation-n` in IPA-004); 18 Batch 031 entries remain blank |
| IPA-004 & IPA-005 review | **18** total guarded US IPA values applied across IPA-004 (9) and IPA-005 (9) from exact Cambridge headword pages |
| Batch 032 | **29/40** remain blank after eleven exact-headword applications across IPA-010/011/012 |
| Batch 033 & Batch 034 | **40/40** (Batch 033) and **40/40** (Batch 034) have US IPA |
| Batch 034 editorial QA | **40/40** reviewed; **6** collocation/example corrections applied with guarded ledger |
| IPA-006 | **1** exact-headword Cambridge US IPA applied (`warehouseman-n`); backlog **173 → 172** |
| IPA-007 | **1** Cambridge US IPA applied to `noncompliant-adj` (alternate spelling explicitly listed); backlog **172 → 171** |
| IPA-008 | **2** Cambridge US IPA values applied to `backorder-n` and `franchisor-n` via explicitly listed alternate spellings; backlog **171 → 169** |
| IPA-009 | **1** Cambridge US pronunciation applied to exact hyphenated `year-end-n`; backlog **169 → 168** |
| IPA-010 | **5** exact compound-headword Cambridge US pronunciations applied; backlog **168 → 163** |
| IPA-011 | **14** exact compound-headword Cambridge US pronunciations applied; backlog **163 → 149** |
| IPA-012 | **6** exact compound-headword Cambridge US pronunciations applied; backlog **149 → 143** |
| Manifest integrity | **44** runtime JSON fingerprints; updated for all modified A–Z shards |
| Service Worker | `friendly-study-v21`; shell and manifest version 2.95.98; prior modal focus accessibility hardening retained |
| Weighted measurable curriculum-build index | **85.73%** provisional (v2.95.98); headword coverage **1,441 / 5,000 (28.82%)** |
| Candidate exact-SHA CI | **PASS** on application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; [Validate run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), 1,108 Python tests and 185/185 successful workflow steps |
| Candidate Pages build/deployment | **PASS** on the same exact application/data SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; [Pages run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) |
| Last accepted IPA-008 source QA SHA | `9199f4646c00d266f385cb910ed39ae4c946b03d` (1,074 Python tests; exact-SHA Validate and Pages PASS) |
| Prior v2.95.97 IPA-009 + modal accessibility QA | **CI + Pages PASS** on predecessor source SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; does not validate v2.95.98 or IPA-010 |
| Batch 034 editorial follow-up | **OPEN** — manual collocation review remains; no vocabulary content changed in the QA-only follow-up |
| Installed-PWA/offline and physical devices | **UNVERIFIED** |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected |

The remaining 143-record IPA backlog is based on canonical A–Z data, now reconciled into mutually exclusive groups (120 multi-word compounds, 5 multi-POS divergent terms, 4 competing-variant terms, and 14 policy-locked/specialized entries). `forklift-n` appears only in the policy-locked group. Ambiguous or unverified pronunciations remain blank; CMUdict candidates are not automatically converted or applied.

The v2.95.98 application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed exact-SHA Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (1,108 tests; 185/185 steps) and Pages build/deployment run [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308). Earlier v2.95.97 runs remain historical predecessor evidence only. Historical v2.95.87 runs [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087), source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`, remain historical only.

- Historical IPA-009 checkpoint (superseded): source SHA `07246ffd6d725279d8534567db3d1cee19f0a203`; Validate run `46873970242`; Pages status at that checkpoint was **PENDING**. This is retained as historical provenance only; current v2.95.98 application/data verification is recorded in Validate run `47057554605` and Pages run `47057552308` on SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.

## Latest candidate QA evidence

- [Exact-HEAD Candidate QA acceptance and Batch 035 evidence](docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.98.md).
- [Batch 035 source verification report](docs/reports/VOCABULARY_BATCH_035_SOURCE_VERIFICATION_v2.95.98.md).
- [IPA-010 exact-headword pronunciation review](docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md).
- [IPA-011 exact-headword pronunciation review](docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md).
- [IPA-012 exact-headword pronunciation review](docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md).

## Project documentation

- [Project documentation](docs/README.md)
- [Master status and release history](docs/MASTER_STATUS.md)
- [Current version ledger](docs/versions/CURRENT_VERSION.md)
- [Changelog](docs/CHANGELOG.md)
- [Assessment and review semantics](docs/ASSESSMENT_FLOW.md)

## Local development

Node.js is required for the repository's local development and validation utilities.

```bash
npm install
npm run dev
```

The local development server is not required for the deployed GitHub Pages app. Do not add secrets or a Gemini API key for normal TOEIC Dictionary use.
