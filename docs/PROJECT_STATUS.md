# PROJECT STATUS — TOEIC Dictionary & Workspace

- **Updated:** 2026-12-18
- **Repository Reference:** `vuphuc1996/Toeic` (reference commits: `candidate` = `7e77933854a9b2274803404c30f572cf99863f82`, `main` = `8c8ade38fab21a0177edc585afb24e12e83adcb0`)
- **Local Git Verification:** `LOCAL_GIT_UNVERIFIED` (no `.git` directory in `/app/applet`)
- **CI Workflows:** `NO_GITHUB_WORKFLOWS` (no `.github/workflows` directory)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r18`
- **Data Cache Storage:** `toeic-workspace-data-v1` + `localStorage['tw.data.revs.v1']`

---

## 1. Protected Baseline Integrity (Unchanged)

| Path | File Count | SHA-256 (`find <dir> -type f \| LC_ALL=C sort \| xargs sha256sum \| sha256sum`) | Status |
| :--- | ---: | :--- | :--- |
| `data/**` | 89 | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **UNCHANGED** |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **UNCHANGED** |

---

## 2. Current Verified QA Suite Results (`13/13` PASS)

| Script | Result | Key Coverage |
| :--- | :--- | :--- |
| `qa/test_p0.mjs` | **PASS** (exit 0) | Listening Part 2 shuffle & grading, Mock Test Part 2 flow |
| `qa/test_p1a.mjs` | **PASS** (exit 0) | Data status resilience, offline partial/no cache, malformed JSON → `unknown` |
| `qa/test_p1b.mjs` | **PASS** (exit 0) | Grammar quiz shuffle remapping (`C.`/`D.`), persistence, responsive layouts |
| `qa/test_finalization.mjs` | **PASS** (exit 0) | Review SRS guide, 26-shard live scan, Mock Test `lr40` pause/resume/auto-submit |
| `qa/test_quality_corrections.mjs` | **PASS** (exit 0) | UI/content quality fixes & touch targets |
| `qa/test_data_cache_update.mjs` | **PASS** (exit 0) | Durable CacheStorage, orphan eviction, atomic corrupt-JSON rejection, byte-level SHA-1, cold-start offline |
| `qa/test_grammar_shuffle_explanations.mjs` | **PASS** (exit 0) | `154` lessons, `667` runtime Qs, `4,669` checks, `0` failures, slash groups & correlative quotes |
| `qa/test_storage_integrity.mjs` | **PASS** (exit 0) | Atomic IDB export/replace/rollback, invalid backup rejection, `REV-001`, `ROAD-001`, `READ-001` |
| `qa/test_master_task.mjs` | **PASS** (exit 0) | End-to-end review bank, `mockWrong`, Buddy intelligence, SW `r18`, responsive audit |
| `qa/test_flashcard_learning_flow.mjs` | **PASS** (exit 0) | Progressive flashcards flow, responsive `320–1366`, data SHA-256 unchanged |
| `qa/test_global_loading_and_interaction_lock.mjs` | **PASS** (exit 0) | Blocking overlay, route switch lock cleanup, reduced motion |
| `qa/test_srs_classification.mjs` | **PASS** (exit 0) | `21/21` checks: SRS classification, recovery, telemetry sync, filtered pool no-padding |
| `qa/test_hardening_phase.mjs` | **PASS** (exit 0) | `22/22` checks: R1–R4 review route race, L1–L7 shared control lock, F1–F6 candidate pool |

---

## 3. Known Limitations & Unverified Items

- **Real-device testing:** `NOT_TESTED` (iOS Safari PWA cold-start, Android Chrome install/offline quota eviction, VoiceOver/TalkBack, mobile hardware mic recording in Speaking).
- **Audio assets:** `assets/listening/**` contains `12` Part 1 images + `ATTRIBUTION.csv` (`0` real MP3/WAV/OGG/M4A audio files); Listening playback relies on Web Speech API TTS.
- **Unmodified editorial/data backlog (read-only audit):** See `docs/reports/AUDIT_REGISTER.md` (`DATA-001..004`, `GRAM-002` remaining `523` generic fallback `choiceExplanations`).
- **Product decisions pending:** `A11Y-001` (zoom policy), `importBackup` replace vs merge UX, and `objective-outcomes.json` / `objective-criterion-map.json` scoring integration. See `docs/reports/DECISION_LOG.md`.
- **Source control:** Cannot confirm git branch, HEAD commit, push, PR, or deploy locally (`LOCAL_GIT_UNVERIFIED`).
