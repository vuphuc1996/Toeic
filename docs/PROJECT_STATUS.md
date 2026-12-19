# PROJECT STATUS — TOEIC Dictionary & Workspace

- **Updated:** `2026-12-19T08:04:35+00:00`
- **Git Status:** `LOCAL_GIT_UNVERIFIED` | `NOT_COMMITTED` | `NOT_PUSHED` (no `.git` directory in `/app/applet`)
- **Repository Reference:** `vuphuc1996/Toeic`
  - `BASELINE_REFERENCE`: `44e8b7197057dbd246f92b4a2659ebe33d001562` (reference only; not verified locally)
  - Prior reference commit: `7e77933854a9b2274803404c30f572cf99863f82`
  - Protected `main` reference: `8c8ade38fab21a0177edc585afb24e12e83adcb0` (untouched)
- **CI Workflow:** `.github/workflows/qa.yml` created (targets `candidate` only; no deploy, no `main`; **not yet executed on GitHub Actions**)
- **Build & Lint:** `npm run build` = syntax check (`node --check`, static app with no bundler); `npm run lint` = zero-dependency static linter (`qa/lint.mjs`, preserving `bun.lock`)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r19`
- **Data Cache Storage:** `toeic-workspace-data-v1` + `localStorage['tw.data.revs.v1']`

---

## 1. Protected Baseline Integrity (Unchanged)

| Path | File Count | SHA-256 (`find <dir> -type f \| LC_ALL=C sort \| xargs sha256sum \| sha256sum`) | Status |
| :--- | ---: | :--- | :--- |
| `data/**` | 89 | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **UNCHANGED** |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **UNCHANGED** |

---

## 2. Current Verified Checks (2026-12-19)

### Static Checks
| Command | Result | Details |
| :--- | :--- | :--- |
| `npm run build` | **PASS** (exit 0) | Syntax check across `server.mjs`, `sw.js`, and `assets/js/**/*.js` (no bundler) |
| `npm run lint` (`qa/lint.mjs`) | **PASS** (exit 0) | `25` runtime JS, `16` QA `.mjs`, `5` core JSON, `0` warnings, `0` errors |

### Main Browser QA Runner (`qa/run_qa.mjs`) — Separate from the 13 Regression Suites
| Script | Result | Checks |
| :--- | :--- | :--- |
| `qa/run_qa.mjs` | **PASS** (exit 0) | `28/28` checks (`15` viewports × `16` routes, root + `/Toeic/` subpath, offline no-HTTP-cache, iOS/iPad/Android/standalone PWA notices, legacy user protection) |

### Regression Suites (`13/13` `.mjs` PASS, all exit 0)
| Script | Result | Key Coverage |
| :--- | :--- | :--- |
| `qa/test_data_cache_update.mjs` | **PASS** (exit 0) | `6/6`: orphan eviction, SHA-1, cache modes, atomic update, cold-start offline, **`QuotaExceededError` RAM+UI warning+IDB intact**, **Flashcards cold-start offline persistent profile** |
| `qa/test_storage_integrity.mjs` | **PASS** (exit 0) | `8/8`: store replace/rollback, invalid schema, `REV-001`, `ROAD-001`, `READ-001`, **real `importBackup()` post-IDB rollback**, **`MOCK-001` Review Bank ↔ Progress failure+retry+recovered SRS**, **`MOCK-002` Mock TTS pause/resume, Part 1/2 order, Part 3 dialogue dedup, replay, route-leave stop, unsupported error UI** |
| `qa/test_grammar_shuffle_explanations.mjs` | **PASS** (exit 0) | `154` lessons, `667` runtime Qs, `4,669` checks, `0` failures, slash groups & correlative quotes |
| `qa/test_p0.mjs` | **PASS** (exit 0) | Listening Part 2 shuffle & grading, Mock Test Part 2 flow |
| `qa/test_p1a.mjs` | **PASS** (exit 0) | Data status resilience, offline partial/no cache, malformed JSON → `unknown` |
| `qa/test_p1b.mjs` | **PASS** (exit 0) | Grammar quiz shuffle remapping (`C.`/`D.`), persistence, responsive layouts |
| `qa/test_finalization.mjs` | **PASS** (exit 0) | Dictionary/Speaking/Writing UX, Review, 26-shard scan, Mock Test `40/200`, `10` viewports |
| `qa/test_quality_corrections.mjs` | **PASS** (exit 0) | Re-run after `reviewNext`/`rnext` fix (`exit 0`); grammar runtime/UI, SRS/dedup, retry reshuffle, blank distinction, `6` viewports |
| `qa/test_master_task.mjs` | **PASS** (exit 0) | Flashcards 10-word flow, unified review, `mockWrong`, Buddy intelligence, SW `r19` assertion, responsive audit |
| `qa/test_flashcard_learning_flow.mjs` | **PASS** (exit 0) | `20/20`: progressive flashcards flow, retry, reload, responsive `320–1366`, data SHA-256 unchanged |
| `qa/test_srs_classification.mjs` | **PASS** (exit 0) | `21/21`: SRS classification, recovery, telemetry sync, `reviewNext` single write, filtered pool no-padding |
| `qa/test_global_loading_and_interaction_lock.mjs` | **PASS** (exit 0) | `5/5`: blocking overlay, inline lock, error recovery, route switch lock cleanup, reduced motion |
| `qa/test_hardening_phase.mjs` | **PASS** (exit 0) | `22/22`: R1–R4 review route race, L1–L7 shared control lock, F1–F6 candidate pool, protected baselines |

---

## 3. Known Limitations & Unverified Items

- **GitHub Actions CI:** `.github/workflows/qa.yml` has been authored and checked locally; **not yet run on GitHub Actions** (`NOT_COMMITTED` / `NOT_PUSHED`).
- **Real-device testing:** `NOT_TESTED` (physical iOS Safari PWA cold-start, Android Chrome install/offline quota eviction, native VoiceOver/TalkBack, mobile hardware TTS voices, hardware microphone recording in Speaking).
- **Audio assets:** `assets/listening/**` contains `12` Part 1 images + `ATTRIBUTION.csv` (`0` MP3/WAV/OGG/M4A audio files); Listening playback relies on Web Speech API TTS.
- **Read-only editorial/data backlog:** See `docs/reports/AUDIT_REGISTER.md` (`DATA-001..004`, `GRAM-002` remaining `523` generic fallback `choiceExplanations`).
- **Pending product decisions:** `A11Y-001` (zoom policy), `importBackup` replace vs merge UX, and `objective-outcomes.json` / `objective-criterion-map.json` scoring integration. See `docs/reports/DECISION_LOG.md`.
- **Source control:** Local `.git` is unavailable (`LOCAL_GIT_UNVERIFIED`, `NOT_COMMITTED`, `NOT_PUSHED`).
