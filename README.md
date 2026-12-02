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

Candidate release **v2.95.94 — Vocabulary Batch 033 + release/runtime synchronization**:
40 canonical headwords were appended (17 verbs, 15 adjectives, 8 adverbs), taking the dictionary from **1,354 to 1,394** headwords. The batch has 40 unique IDs and 40 structured Cambridge dictionary / US pronunciation evidence rows; all 40 US IPA fields are populated. The integration report validates the evidence ledger's internal consistency but does not claim that every external page was independently reopened or that the batch has passed separate editorial review. Batch 032's 40 intentionally blank IPA fields remain unchanged.

The runtime shell, manifest, package and Service Worker are synchronized to **v2.95.94**; the Service Worker cache revision is **friendly-study-v8**. The 44 manifest integrity entries were checked against the GitHub blobs for the runtime JSON payloads before this version-only manifest marker update. Batch 033 added no relationship edges. IndexedDB v1, learner records, assessment banks, question/choice IDs, answer keys, scoring and Mock eligibility are protected.

| Item | Current state |
| --- | --- |
| Application version | **v2.95.94** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,394** headwords |
| US IPA coverage | **1,189 / 1,394 (85.29%)**; **205** blank; see [current backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md) |
| Batch 033 | **40** records; source-evidence ledger internally complete; editorial review remains separate |
| Runtime manifest integrity | **44/44** payload blob fingerprints matched at the audited pre-marker snapshot; marker update does not alter payload hashes |
| Weighted measurable curriculum-build index | **85.42%** provisional; see [v2.95.94 progress index](docs/reports/PROJECT_PROGRESS_INDEX_v2.95.94.md) |
| Candidate exact-SHA CI | **PENDING** — must be verified on the final candidate HEAD |
| Candidate Pages build/deployment | **PENDING** — must be verified on the final candidate HEAD |
| Installed-PWA/offline and physical devices | **UNVERIFIED** |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected and untouched |

- Protected production comparison baseline: `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`; `candidate` is not promoted.

The long-range vocabulary target remains **5,000**; current inventory is **27.88%** of that target. The weighted index uses the pre-existing **3,000** minimum denominator and unchanged workstream weights; only the live vocabulary numerator increased from 1,354 to 1,394. This is not learner mastery or a TOEIC score prediction.

## Historical verification reference

The v2.95.87 source snapshot previously recorded Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on application source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`. These are historical predecessor results and do **not** verify the current v2.95.94 candidate HEAD.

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
