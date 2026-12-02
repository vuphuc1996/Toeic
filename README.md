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

Batch 032 source verification & vocabulary quality completion (**v2.95.92**): verified all **40/40** Batch 032 noun records against opened Cambridge, Oxford, Merriam-Webster, Longman, eCFR, IRS, WTO, Britannica, and ASCM/APICS sources (**14** verified unchanged, **26** remediated identically across `data/vocabulary/batch-032.json` and 13 letter shards; **0 `HOLD`**). Canonical inventory remains **1,354** headwords (**1,314** predecessor records untouched in exact `v2.95.89` order; US IPA **1,149 / 1,354 = 84.86%** populated with **205** intentionally blank; zero inferred Word Family links). Exact-SHA remote CI and Pages verification for `v2.95.92` remain pending until pushed; `main` remains untouched.

| Item | Current state |
| --- | --- |
| Application version | **v2.95.92** |
| Development branch | `candidate` |
| Starting baseline HEAD (`v2.95.91`) | `6d74a917f2d23da698ac6928221c9e66c7edbfb6` |
| Latest CI-validated predecessor SHA (`v2.95.87`) | `9a469e8b35fe50aac8c23a41640fb7d2741cd095` |
| GitHub Actions Validate (`v2.95.87` historical predecessor) | **SUCCESS** — [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (934 Python tests PASS) |
| Recent candidate exact-SHA Validate predecessors | **SUCCESS** — `v2.95.89` [run 46574298347](https://github.com/vuphuc1996/Toeic/actions/runs/46574298347) (980/980 tests on `431a469b834ea98e9cecc650221bdfce26921b95`); `v2.95.91` [run 46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481) (1,015/1,015 tests on `6e0df07694832c41d1cd3f7506cfcc22375fcb6f`); not evidence for `v2.95.92` |
| GitHub Pages deployment (`v2.95.87` historical predecessor) | **DEPLOYED (candidate)** — [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) |
| Recent candidate Pages deployments | **SUCCESS (predecessor SHAs)** — `v2.95.89` [run 46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) (`ff80c02fbb08cfa27cdc2b674298353f52a4949b`); `v2.95.91` [run 46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369) (`6e0df07694832c41d1cd3f7506cfcc22375fcb6f`) |
| Production promotion | **Not accepted** — `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` |

The **v2.95.88** predecessor release completes the Friendly Study responsive/visual audit across 15 viewports/zoom/font-scale combinations (`288/288` surface checks, 0 errors), adds Vocabulary Batch 031 (**33** verified headwords; canonical inventory **1,281 → 1,314** with blank US IPA and `1,149` populated = `87.44%`), remediates confirmed P1 `prospect-n` (`P1: 9 → 8`, `flaggedWords: 85 → 84`), and adds the **30**-lesson Guided Learning Pathway Stage `B1`–`C1` (`data/learning-path/b1-c1.json` loaded alongside the untouched `23`-lesson Pre-A1/A1/A2 bank → **6/6 stages represented**). Listening approved Mock pool stays **102** (reserve **196**, raw inventory **311**); Reading approved stays **200** (Part 7 reserve **87**, Separate Part 5 review-only **80**).

Fourteen Batch 031 US IPA candidates remain in the guarded, unapplied patch (`patches/v2.95.90/batch-003-us-ipa-verified.json`) pending a dedicated phonetic release. See [the v2.95.90 review report](docs/reports/US_IPA_SOURCE_REVIEW_BATCHES_v2.95.90.md) and [the Batch 032 verification report](docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md).

The provisional weighted curriculum-build index is **85.15%** after recalculating the vocabulary workstream at 1,354 headwords. This is a content/instrumentation build indicator, not learner mastery, an estimated TOEIC score, or a claim that the entire product is complete.

## Acceptance gates (strictly separated)

| Gate | Status | Basis |
| --- | --- | --- |
| Source Release Accepted (`v2.95.92`) | **PENDING** | Local workspace validation passes; remote exact-SHA CI has not yet executed for `v2.95.92` |
| FullSource Package Accepted (`v2.95.92`) | **NOT GENERATED** | FullSource package has not been created for `v2.95.92` |
| Candidate CI Verified (`v2.95.92`) | **PENDING** | `v2.95.92` requires a fresh exact-SHA remote Validate run |
| Pages Deployment Verified (`v2.95.92`) | **PENDING** | No remote Pages deployment for the `v2.95.92` commit SHA is claimed |
| Installed-PWA / Offline Verified | **UNVERIFIED** | Physical smartphone/tablet hardware & live service-worker cache propagation remain unverified |
| Production Deployment Accepted (`main`) | **NOT ACCEPTED** | `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization |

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
