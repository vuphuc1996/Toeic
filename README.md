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

- Current project progress: [v2.95.99 snapshot](docs/reports/PROJECT_PROGRESS_v2.95.99.md) and [weighted progress index](docs/reports/PROJECT_PROGRESS_INDEX_v2.95.99.md) (**86.11% provisional; not total-system completion**).

Candidate release **v2.95.99 — Batch 036 + IPA-013/014 reconciliation + Related Glossary Batch 048 + PWA cache v23** on `candidate`. Vocabulary Batch 037 is staged separately and is not part of runtime data.

Following IPA-013 (+6) and IPA-014 (+7) reconciliation on the 1,441 baseline (`1,311 / 1,441`), candidate **v2.95.99** appends **50** Cambridge-source-verified TOEIC/business headwords in **Batch 036** (35 nouns, 14 verbs, 1 adjective; 50/50 US IPA populated). The canonical dictionary increases from **1,441** to **1,491** headwords. Related Glossary Batch 048 adds four exact canonical-sense records without changing the A–Z inventory.

| Item | Current state |
|---|---|
| Application version | **v2.95.99** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,491** headwords; 50 Batch 036 additions are append-only |
| US IPA coverage | **1,361 / 1,491 (91.28%)**; **130** blank; see [backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md) |
| Manifest integrity | **44** runtime JSON fingerprints; updated for all modified A–Z shards |
| Service Worker | `friendly-study-v23`; shell and manifest version 2.95.99 |
| Related Glossary | **571** entries; **560/804** exact joins; **244** unique targets / **245** references remain unglossed |
| Glossary quality | **569/571** records without automated flags; 2 short-definition reviews remain |
| Weighted measurable curriculum-build index | **86.11%** provisional (v2.95.99); headword coverage **1,491 / 5,000 (29.82%)** |
| Predecessor v2.95.98 CI & Pages | **PASS** on historical source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; [Validate run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), [Pages run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) |
| Initial v2.95.99 data-release CI | **PASS** — `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c`; [Validate run 47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135), 188/188 steps successful |
| Current candidate exact-SHA CI | **PASS** — `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`; [Validate run 47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162), 190/190 steps successful, 0 skipped |
| Initial v2.95.99 data-release Pages | **PASS** — [Pages run 47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872) on `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` |
| Current candidate Pages build/deployment | **PASS** — same current SHA; [Pages run 47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647), build 7/7, status 3/3, deploy 3/3 |
| Source Release Accepted | **PENDING** — awaiting independent source/editorial review |
| Installed-PWA/offline and physical devices | **UNVERIFIED** |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected |

The remaining 130-record IPA backlog is reconciled into mutually exclusive groups (107 multi-word compounds, 5 multi-POS divergent terms, 4 competing-variant terms, and 14 policy-locked/specialized entries). `forklift-n` appears only in the policy-locked group. Historical v2.95.87 runs [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` remain historical provenance only.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.

## Latest candidate QA evidence

- [Candidate QA acceptance v2.95.99](docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.99.md).
- [Batch 036 source verification report](docs/reports/VOCABULARY_BATCH_036_SOURCE_VERIFICATION_v2.95.99.md).
- [Related Glossary Batch 048 exact-sense review and ledger](docs/reports/RELATED_GLOSSARY_BATCH_048_v2.95.99.md).
- [Vocabulary Batch 037 candidate review](docs/reports/VOCABULARY_BATCH_037_CANDIDATE_REVIEW.md); [staging JSON](https://raw.githubusercontent.com/vuphuc1996/Toeic/candidate/staging/vocabulary/batch-037-candidate.json) is outside runtime/Service Worker cache.
- [Missing US IPA backlog summary v2.95.99](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md).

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
