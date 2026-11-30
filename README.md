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

| Item | Current state |
| --- | --- |
| Application version | **v2.95.87** |
| Development branch | `candidate` |
| Validated application source HEAD | `9a469e8b35fe50aac8c23a41640fb7d2741cd095` |
| GitHub Actions Validate run | **SUCCESS** — [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (934 Python tests PASS, all 152 steps completed) |
| GitHub Pages deployment | **DEPLOYED (candidate)** — [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) to `https://vuphuc1996.github.io/Toeic/` (Note: candidate deployed to shared public URL due to repository Pages branch setting; stop-before-push governance active) |
| Production promotion | **Not accepted** — `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` |

The **v2.95.87** candidate release completes Batch 030 source-confirmed US IPA updates (**47** Cambridge `cald4-us` entries added; US IPA coverage rises **1,102 → 1,149 / 1,281**), separates optional `headword.ipa_uk` completeness from false `P3` review debt, adds a read-only Vocabulary Editorial Quality audit (`85` flagged words across `1,281` records for human triage), updates Part 1 Mock-readiness reporting to reflect the **12** existing Part 1 photographs (**8** approved + **4** reserve), strengthens distractor/criterion fail-closed guards and PWA shell checks, and reconciles release governance docs. Listening approved Mock pool stays **102** (reserve **196**, raw inventory **311**); Reading approved stays **200** (Part 7 reserve **87**, Separate Part 5 review-only **80**).

The provisional weighted curriculum-build index is **77.16%**. This is a content/instrumentation build indicator, not learner mastery, an estimated TOEIC score, or a claim that the entire product is complete.

## Acceptance gates (strictly separated)

| Gate | Status | Basis |
| --- | --- | --- |
| Source Release Accepted (`v2.95.87`) | **VERIFIED** | Full Python (934 tests on CI runner) / Node suites, data/schema integrity & release synchronization pass |
| FullSource Package Accepted (`v2.95.87`) | **VERIFIED ON REPLAY** | `TOEIC_Dictionary_v2.95.87_FullSource.zip` clean git archive build, SHA-256 `ae252a423d9cd93125cfdf9f65b67d3d24f935c38f26ebf60cd672f451053d04` & extracted replay checks |
| Candidate CI Verified (`v2.95.87`) | **PASS** | Validated on candidate SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` via GitHub Actions [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) (934 Python tests PASS) |
| Pages Deployment Verified (`v2.95.87`) | **DEPLOYED TO PUBLIC URL** | Executed via GitHub Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on candidate SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` to `https://vuphuc1996.github.io/Toeic/` |
| Installed-PWA / Offline Verified | **UNVERIFIED** | Physical/browser worker update & offline relaunch not yet executed |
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
