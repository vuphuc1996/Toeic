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

Batch 032 source update: **40** original editorial headwords added across HR/payroll, accounting, purchasing, logistics, customs, facilities and trade compliance (**1,314 → 1,354**, 27.08% of the 5,000-word expansion target). New records intentionally have blank US IPA and no inferred Word Family links. Exact-SHA CI and Pages verification for v2.95.90 are pending; `main` remains untouched.

| Item | Current state |
| --- | --- |
| Application version | **v2.95.90** |
| Development branch | `candidate` |
| Batch 032 parent HEAD | `ef12384bfd08e416c496b6cd3f153e5c3d2b94c0` |
| Latest CI-validated predecessor SHA (`v2.95.87`) | `9a469e8b35fe50aac8c23a41640fb7d2741cd095` |
| GitHub Actions Validate (`v2.95.87` historical predecessor) | **SUCCESS** — [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (934 Python tests PASS) |
| Previous release exact-SHA Validate | **SUCCESS — 980/980 tests** — [run 46574298347](https://github.com/vuphuc1996/Toeic/actions/runs/46574298347) on predecessor SHA `431a469b834ea98e9cecc650221bdfce26921b95`; not evidence for v2.95.90 |
| GitHub Pages deployment (`v2.95.87` historical predecessor) | **DEPLOYED (candidate)** — [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) |
| v2.95.89 candidate Pages deployment | **SUCCESS (previous candidate SHA)** — [run 46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) on candidate SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b` |
| Production promotion | **Not accepted** — `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` |

The **v2.95.88** predecessor release completes the Friendly Study responsive/visual audit across 15 viewports/zoom/font-scale combinations (`288/288` surface checks, 0 errors), adds Vocabulary Batch 031 (**33** verified headwords; canonical inventory **1,281 → 1,314** with blank US IPA and `1,149` populated = `87.44%`), remediates confirmed P1 `prospect-n` (`P1: 9 → 8`, `flaggedWords: 85 → 84`), and adds the **30**-lesson Guided Learning Pathway Stage `B1`–`C1` (`data/learning-path/b1-c1.json` loaded alongside the untouched `23`-lesson Pre-A1/A1/A2 bank → **6/6 stages represented**). Listening approved Mock pool stays **102** (reserve **196**, raw inventory **311**); Reading approved stays **200** (Part 7 reserve **87**, Separate Part 5 review-only **80**).

Fourteen Batch 031 US IPA candidates now have source-check records against Cambridge pronunciation pages; all remain unapplied pending independent phonetic review. See [the v2.95.90 review report](docs/reports/US_IPA_SOURCE_REVIEW_BATCHES_v2.95.90.md).

The provisional weighted curriculum-build index is **85.15%** after recalculating the vocabulary workstream at 1,354 headwords. This is a content/instrumentation build indicator, not learner mastery, an estimated TOEIC score, or overall production completion. This is a content/instrumentation build indicator, not learner mastery, an estimated TOEIC score, or a claim that the entire product is complete.

## Acceptance gates (strictly separated)

| Gate | Status | Basis |
| --- | --- | --- |
| Source Release Accepted (`v2.95.90`) | **PENDING** | Exact-SHA validation has not yet run for Batch 032 |
| FullSource Package Accepted (`v2.95.90`) | **NOT GENERATED** | FullSource package has not been created for Batch 032 |
| Candidate CI Verified (`v2.95.90`) | **PENDING** | Batch 032 requires a fresh exact-SHA run |
| Pages Deployment Verified (`v2.95.90`) | **PENDING** | No Pages deployment for the Batch 032 source commit is claimed |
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
