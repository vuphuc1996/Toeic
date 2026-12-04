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

- Current project progress: [v2.96.0 snapshot](docs/reports/PROJECT_PROGRESS_v2.96.0.md) and [weighted progress index](docs/reports/PROJECT_PROGRESS_INDEX_v2.96.0.md) (**87.07% provisional; not total-system completion**).

Candidate release **v2.96.0 — UI/UX Hardening + IPA-015 Audit + Batches 037–040 (+82 words) + Editorial Remediation + Related Glossary Batch 049 + PWA cache v24** on `candidate`.

Starting from v2.95.99 (`1,491` headwords), candidate **v2.96.0** hardens accessible UI/UX navigation and focus/touch/forced-colors layout, re-audits all 130 blank `phonetic.us` entries (`0` applied, `130` verified kept blank), promotes all **82** source-verified TOEIC/finance/accounting/taxation headwords in **Batches 037–040** (`1,491 → 1,573`), resolves 4 clean `P2` vocabulary editorial defects, resolves both flagged glossary short definitions (`annually`, `directive`), and adds **30** Cambridge-verified related glossary entries in **Batch 049** (`571 → 601`, `0` flags).

| Item | Current state |
|---|---|
| Application version | **v2.96.0** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,573** headwords; 82 Batch 037–040 additions are append-only |
| US IPA coverage | **1,443 / 1,573 (91.74%)**; **130** blank; see [backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md) |
| Manifest integrity | **44** runtime JSON fingerprints; updated for all modified shards and related terms |
| Service Worker | `friendly-study-v24`; shell and manifest version 2.96.0 |
| Related Glossary | **601** entries; **590/804 (73.38%)** exact joins; **214** unique targets / **215** references remain unglossed (`0` canonical candidates) |
| Glossary quality | **601/601 (100.0%)** records without automated flags (`0` flagged) |
| Weighted measurable curriculum-build index | **87.07%** provisional (v2.96.0); headword coverage **1,573 / 5,000 (31.46%)** |
| Local validation & Playwright UI/UX QA | **PASS** locally on `candidate` (`validate-data.py`, `validate-learning-content.py`, `sync-version.py --check`, Python unit suite, Node regressions, Playwright headless Chromium) |
| Current candidate CI & Pages (v2.96.0) | **PENDING** remote push and GitHub Actions Validate / Pages completion on exact v2.96.0 SHA |
| Predecessor v2.95.99 CI & Pages | **PASS** — `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`; [Validate run 47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162), 190/190 steps; [Pages run 47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647), build 7/7 |
| Predecessor v2.95.98 CI & Pages | **PASS** on historical source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; [Validate run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), [Pages run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) |
| Source Release Accepted | **PENDING** — awaiting independent source/editorial review |
| Installed-PWA/offline, physical devices & screen readers | **UNVERIFIED** — iOS Safari, Android WebView, VoiceOver, TalkBack, NVDA require manual testing |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected |

The remaining 130-record IPA backlog is reconciled into mutually exclusive groups (107 multi-word compounds, 5 multi-POS divergent terms, 4 competing-variant terms, and 14 policy-locked/specialized entries) verified in IPA-015. `forklift-n` appears only in the policy-locked group. Historical v2.95.87 runs [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` remain historical provenance only.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.

## Latest candidate QA evidence

- [Candidate QA acceptance v2.96.0](docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.96.0.md).
- [Change manifest v2.96.0](docs/reports/CHANGE_MANIFEST_v2.96.0.md).
- [US IPA audit IPA-015](docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md) and [Missing US IPA backlog summary v2.96.0](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md).
- [Vocabulary Batch 037–040 reviews](docs/reports/VOCABULARY_BATCH_037_CANDIDATE_REVIEW.md).
- [Related Glossary Batch 049 review and ledger](docs/reports/RELATED_GLOSSARY_BATCH_049_v2.96.0.md).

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
