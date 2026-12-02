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

Candidate release **v2.95.96 — IPA-004 source-verified US IPA review** on `candidate`.

Nine additional exact-headword Cambridge US pronunciation values have been applied with ID, headword, POS and empty-field preconditions. Only `phonetic.us` was changed in seven affected letter shards. The dictionary remains at **1,394** headwords; no new lexical records were added in this release.

| Item | Current state |
|---|---|
| Application version | **v2.95.96** |
| Development and QA branch | `candidate` |
| Canonical vocabulary | **1,394** headwords; IDs unchanged |
| US IPA coverage | **1,212 / 1,394 (86.94%)**; **182** blank; see [backlog summary](docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md) |
| Batch 031 IPA remediation | **14** guarded values applied; 19 Batch 031 entries remain blank |
| IPA-004 review | **9** additional guarded US IPA values applied from exact Cambridge headword pages |
| Batch 032 | **40/40** remain deliberately blank |
| Batch 033 | **40/40** have US IPA |
| Manifest integrity | **44** runtime JSON fingerprints; 7 letter-shard hashes updated |
| Service Worker | `friendly-study-v10`; shell and manifest version 2.95.96 |
| Weighted measurable curriculum-build index | **85.42%** provisional; unchanged because headword total is unchanged |
| Candidate exact-SHA CI | **PENDING** on final candidate HEAD |
| Candidate Pages build/deployment | **PENDING** on final candidate HEAD |
| Installed-PWA/offline and physical devices | **UNVERIFIED** |
| FullSource package | **NOT GENERATED** |
| Production promotion | **NOT ACCEPTED** — `main` remains protected |

The remaining 182-record IPA backlog is based on canonical A–Z data. Ambiguous or unverified pronunciations remain blank; CMUdict candidates are not automatically converted or applied. No new TOEIC vocabulary batch is being mixed into this IPA remediation release.

The v2.95.87 source snapshot previously recorded Validate run [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages run [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`. These are historical predecessor results, not verification for v2.95.96.

- Protected production comparison baseline: `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; candidate is not promoted.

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
