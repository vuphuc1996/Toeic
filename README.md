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

Candidate release **v2.95.97 — IPA-005 US IPA review + Vocabulary Batch 034 + Regression Hardening** on `candidate`.

Nine additional exact-headword Cambridge US pronunciation values have been applied in pass **IPA-005** (`boardroom-n`, `concessionaire-n`, `decontamination-n`, `drainage-n`, `drywall-n`, `gutter-n`, `handrail-n`, `mold-n`, `retrofitting-n`), followed by **Batch 034** adding **40** source-verified non-noun TOEIC headwords (17 verbs, 15 adjectives, 8 adverbs; 40/40 US IPA populated). The dictionary increases from **1,394** to **1,434** canonical headwords.

| Item | Current state |
|---|---|
| Application version | **v2.95.97** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,434** headwords; existing IDs unchanged |
| US IPA coverage | **1,266 / 1,434 (88.28%)**; **168** blank; see [backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.97.md) |
| Batch 031 IPA remediation | **14** guarded values applied (+1 `asphyxiation-n` in IPA-004); 18 Batch 031 entries remain blank |
| IPA-004 & IPA-005 review | **18** total guarded US IPA values applied across IPA-004 (9) and IPA-005 (9) from exact Cambridge headword pages |
| Batch 032 | **40/40** remain deliberately blank |
| Batch 033 & Batch 034 | **40/40** (Batch 033) and **40/40** (Batch 034) have US IPA |
| Batch 034 editorial QA | **40/40** reviewed; **6** collocation/example corrections applied with guarded ledger |
| IPA-006 | **1** exact-headword Cambridge US IPA applied (`warehouseman-n`); backlog **173 → 172** |
| IPA-007 | **1** Cambridge US IPA applied to `noncompliant-adj` (alternate spelling explicitly listed); backlog **172 → 171** |
| IPA-008 | **2** Cambridge US IPA values applied to `backorder-n` and `franchisor-n` via explicitly listed alternate spellings; backlog **171 → 169** |
| IPA-009 | **1** Cambridge US pronunciation applied to exact hyphenated `year-end-n`; backlog **169 → 168** |
| Manifest integrity | **44** runtime JSON fingerprints; updated for all modified A–Z shards |
| Service Worker | `friendly-study-v17`; shell and manifest version 2.95.97; modal focus accessibility hardening included |
| Weighted measurable curriculum-build index | **85.68%** provisional (`1,434 / 3,000` minimum; `28.68%` of 5,000 target) |
| Candidate exact-SHA CI | **PASS** on application/runtime source SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; [Validate run 47024691726](https://github.com/vuphuc1996/Toeic/actions/runs/47024691726), 1,086 Python tests and 181/181 successful job steps |
| Candidate Pages build/deployment | **PASS** on the same application/runtime source SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; [Pages run 47024689437](https://github.com/vuphuc1996/Toeic/actions/runs/47024689437) completed build and artifact upload |
| Last accepted IPA-008 source QA SHA | `9199f4646c00d266f385cb910ed39ae4c946b03d` (1,074 Python tests; exact-SHA Validate and Pages PASS) |
| Current IPA-009 + modal accessibility QA | **CI + Pages PASS** on application/runtime source SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`; independent Claude review is the next gate |
| Batch 034 editorial follow-up | **OPEN** — manual collocation review remains; no vocabulary content changed in the QA-only follow-up |
| Installed-PWA/offline and physical devices | **UNVERIFIED** |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected |

The remaining 168-record IPA backlog is based on canonical A–Z data, now reconciled into mutually exclusive groups (145 multi-word compounds, 5 multi-POS divergent terms, 4 competing-variant terms, and 14 policy-locked/specialized entries). `forklift-n` appears only in the policy-locked group. Ambiguous or unverified pronunciations remain blank; CMUdict candidates are not automatically converted or applied.

The v2.95.97 application/runtime source snapshot `0665477cac1c5c9baaa1ab6c133317e3bd1c3467` has exact-SHA Validate and Pages evidence linked above. This docs-only status reconciliation follows that validated application snapshot without changing runtime code. The older v2.95.87 source snapshot's Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` remain historical predecessor results.

- Historical IPA-009 checkpoint (superseded): source SHA `07246ffd6d725279d8534567db3d1cee19f0a203`; Validate run `46873970242`; Pages status at that checkpoint was **PENDING**. The current application/runtime source has subsequently passed both Validate and Pages on `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.

## Latest candidate QA evidence

- [Exact-HEAD Validate evidence and next IPA source triage](docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.97.md).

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
