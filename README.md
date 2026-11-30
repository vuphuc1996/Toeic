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
| Candidate branch baseline HEAD | `678c4ca27c39599252a63b7a6565778441c5717c` (branched cleanly for local v2.95.87 release commit) |
| Last hosted GitHub Validate (predecessor) | **PASS on `d5cefa69` / `cf00856a`** — [run 46137090655](https://github.com/vuphuc1996/Toeic/actions/runs/46137090655) / [run 46158867176](https://github.com/vuphuc1996/Toeic/actions/runs/46158867176); **PENDING** for unpushed v2.95.87 commit |
| Last hosted GitHub Pages (predecessor) | **PASS on `d5cefa69` / `cf00856a`** — [run 46137089787](https://github.com/vuphuc1996/Toeic/actions/runs/46137089787) / [run 46158866095](https://github.com/vuphuc1996/Toeic/actions/runs/46158866095); **PENDING** for unpushed v2.95.87 commit |
| Production promotion | **Not accepted** — `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` |

The **v2.95.87** candidate release completes Batch 030 source-confirmed US IPA updates (**47** Cambridge `cald4-us` entries added; US IPA coverage rises **1,102 → 1,149 / 1,281**), separates optional `headword.ipa_uk` completeness from false `P3` review debt, adds a read-only Vocabulary Editorial Quality audit (`85` flagged words across `1,281` records for human triage), updates Part 1 Mock-readiness reporting to reflect the **12** existing Part 1 photographs (**8** approved + **4** reserve), strengthens distractor/criterion fail-closed guards and PWA shell checks, and reconciles release governance docs. Listening approved Mock pool stays **102** (reserve **196**); Reading approved stays **200** (Part 7 reserve **87**, Separate Part 5 review-only **80**).

The provisional weighted curriculum-build index is **77.16%**. This is a content/instrumentation build indicator, not learner mastery, an estimated TOEIC score, or a claim that the entire product is complete.

## Acceptance gates

| Gate | Status | Basis |
| --- | --- | --- |
| Source Release Accepted (`v2.95.87`) | **LOCAL VERIFIED** | Full local Python/Node suites, schema/integrity/editorial audits & release sync pass (note local container lacks `pip` / `cmudict==1.1.3` for the 4 CMUdict-dependent modules) |
| FullSource Package Accepted (`v2.95.87`) | **VERIFIED ON REPLAY** | `TOEIC_Dictionary_v2.95.87_FullSource.zip` clean git archive build, SHA-256 & extracted replay checks |
| Candidate CI Verified (`v2.95.87`) | **PENDING** | Requires push to `origin/candidate` and remote GitHub Actions execution |
| Pages Deployment Verified (`v2.95.87`) | **PENDING** | Requires remote Pages build/deploy on pushed `candidate` commit |
| Installed-PWA / Offline Verified | **PENDING** | Physical/browser worker update & offline relaunch not yet executed |
| Production Deployment Accepted (`main`) | **NOT ACCEPTED** | `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a` |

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
