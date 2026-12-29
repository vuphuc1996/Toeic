# PHASE 6C.3.8.9 — Flashcards Session Resume Repair & Complete CI Coverage Integration

## A. Executive Summary
This controlled implementation phase resolved the Flashcards session resume failure reported in GitHub Actions Run `#91` (`qa/run_qa.mjs:471: root: flashcard resume failed`), repaired pre-existing stale baseline/fixture assertions across the `npm run qa` chain, integrated Phase `6C.3.8.7` and Phase `6C.3.8.8` QA suites into `package.json` `"qa"`, bumped the active Service Worker cache revision from `r26` to `r27`, and aligned `.github/workflows/qa.yml` to `r27`.

- Runtime datasets (`data/**`), audio assets (`assets/listening/**`), `data/manifest.json`, and original Wave A staging artifacts (`editorial-staging/wave-a/**`) remained completely untouched.
- All 28 suites configured in `package.json` `"qa"` passed with zero skips, zero `|| true`, and zero `continue-on-error` bypasses.
- Local `.git` metadata is absent in this workspace (`LOCAL_GIT_UNAVAILABLE`), so no git commit/push, remote GitHub Actions execution, or GitHub Pages deployment was performed from this environment.

## B. Root Cause Diagnosis (Run #91 Flashcards Resume Failure)
**Failure classification:** `SESSION_WRITE_NOT_COMMITTED` + `LOCALSTORAGE_MIRROR_NOT_RECOVERED`.

1. **Unawaited async IDB write before advancing UI (`assets/js/modules/learn.js`):**
   - `flashStart`, `flashNext`, `finishProgressiveFlashSession`, and `flashQuizContinue` called `setSession('flashcards', f)` and immediately invoked `redraw()` without awaiting IndexedDB commit completion.
   - Rapidly clicking `fquizans` → `fqcont` rendered `[data-act=flip]` for Word 2 (`i = 1`) before IDB committed the updated session.
2. **Optimistic `baseSeq` stamping (`assets/js/modules/sessions.js`):**
   - When `queueWrite()` / `flushSessions()` queued a follow-up write (`seq=6`) while the prior write (`seq=5`) was still in flight (`committedSeq=4, queuedSeq=5`), `_meta.baseSeq` was stamped with `expectedSeq = 5` instead of actual `committedSeq = 4`.
   - On reload after crash/interruption with IDB still at `seq=4`, `initSessions()` compared `mBase (5) !== idbSeq (4)`, rejected the valid `seq=6` localStorage mirror as `stale_or_diverged_mirror`, moved it to `conflict_backup`, and reverted Flashcards back to Word 1 (`i = 0`, `Từ 1 / 10`).

## C. Pre-Fix Failure Reproduction (Diagnostic Case)
- Deterministic crash-mirror case (`CASE_QUEUED_BASE_SEQ_5_IDB_4`):
  - Pre-fix result: `recoveredI: 0`, `recoveredPhase: "quiz"`, `conflictBackup.reason: "stale_or_diverged_mirror"`.

## D. Runtime Persistence Fixes Applied
1. **`assets/js/modules/sessions.js`** (SHA-256: `aeb49151986d5fcd0007f2e01873d41aaf92ab3b169405a2c8ea3e46c8f1b481`):
   - `queueWrite()` and `flushSessions()` now call `stampSessionMeta(cache, mySeq, committedSeq)` so `_meta.baseSeq` accurately records the last actually committed IDB sequence rather than an optimistic queued sequence.
   - `initSessions()` adds a `sameWriter` check (`parsed._meta?.writerId === idbData?._meta?.writerId`) so mirror recovery accepts `mSeq > idbSeq` when `mBase === idbSeq` OR `(sameWriter && mBase < idbSeq)`. External writer mismatches remain rejected as `stale_or_diverged_mirror`.
2. **`assets/js/modules/learn.js`** (SHA-256: `ac172b1ba0e63e3cf9119790dab0de4a7d059912786d3a47888a6d630ef437d0`):
   - Converted `finishProgressiveFlashSession` to `async` and awaited `await setSession('flashcards', f)` across `flashStart`, `flashNext`, `finishProgressiveFlashSession`, and `flashQuizContinue` before calling `redraw()`.

## E. Service Worker Revision & CI Workflow Alignment
- **`sw.js`** (SHA-1: `498bd3ef63374a70a80e142179997f895ad90453`): bumped `CACHE_VERSION` to `'toeic-workspace-shell-v2.96.18-r27'`.
- **`.github/workflows/qa.yml`** (SHA-256: `98649430e9ef851a38bbe5b9bbf4b5b943dc9f700247cc86101b896706da4d53`): updated expected `CACHE_VERSION` check (line 108) to `'toeic-workspace-shell-v2.96.18-r27'`.

## F. `qa/run_qa.mjs` Upgrade & Post-Fix Reload Verification
- Added strict persistence & restoration assertions on both `/` and `/Toeic/`: `f.state === 'active'`, `f.i === 1`, `f.items.length === 10`, exact `w2Id`/`w1Id`, `w1Completed === true`, `w2Step === 'study'`, unchanged `startedAt` and `w1Srs`, and DOM showing `2 / 10` + `w2Word`.
- Added `flashcards_repeat_reload_3x_root_and_subpath` (`3×` root `/` + `3×` `/Toeic/` rapid reload repetition loop).
- Added `flashcards_same_writer_crash_mirror_recovery` (`mBase=4, idbSeq=5, mSeq=6` -> restores `i=1` with `backup === null`).
- Added explicit `catch` handler so failed runs always write `qa/REPORT_LATEST.md` as `# QA Report (FAILED)` and never emit `PASS`.

## G. CI Coverage Integration (`package.json` `"qa"`)
Appended both required suites to `package.json` `"qa"` (28 total sequential commands, zero skips / zero `|| true`):
- `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs`
- `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`

## H. Responsive Zoom Policy Suite Alignment (`qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`)
- Replaced hardcoded `data/listening/listening-library.json` interception with dynamic `manifest.listeningDataset.path` (`data/listening/listening-library-2.96.8.json`) + consistent synthetic SHA-1 manifest routing (`**/data/manifest.json*` and `**/data/listening/listening-library*.json*`).
- Derived `ACTIVE_SW_CACHE_VERSION` (`r27`) and `PREV_SW_CACHE_VERSION` (`r26`) dynamically from `sw.js`.
- Added `sessions.js` and `learn.js` SHA-256 verification to `TARGET_HASHES` and active SW shell cache check (`cachedR26.hashes`).

## I. Pre-Existing Failing Tests Repaired in `npm run qa`
1. **Legacy Listening path (`listening-library.json` -> dynamic `manifest.listeningDataset.path` + SHA-1 manifest route):**
   - `qa/test_master_task.mjs` (also updated SW assertion from exact `r21` to `>= r21`).
   - `qa/test_global_loading_and_interaction_lock.mjs` (route/unroute both manifest & active listening dataset on HTTP 500 + retry).
   - `qa/test_p0.mjs` (both Practice & Mock Test route blocks).
   - `qa/test_finalization.mjs` (Mock Test route block).
   - `qa/test_phase6c2a_listening_p0.mjs` (tests `4a`, `4b`, `5` + canonical `verify_data_integrity.mjs` constants).
2. **Stale Listening 2.96.8 inventory counts (`qa/test_p1a.mjs`):**
   - Updated assertions from `94 chờ duyệt độc lập / 243 chưa phân loại` to `91 chờ duyệt độc lập / 240 chưa phân loại / 6 đã cách ly` and route pattern to `**/data/listening/listening-library*.json*`.
3. **Stale 89-file / 88-entry baseline constants -> canonical `verify_data_integrity.mjs` (92 files / 91 entries / `a329ff4...`):**
   - `qa/test_flashcard_learning_flow.mjs`
   - `qa/test_srs_classification.mjs`
   - `qa/test_hardening_phase.mjs`
   - `qa/test_phase4b_grammar_expansion.mjs`
   - `qa/test_phase5_vocabulary.mjs` (plus updated `data/readings` 2-file and `data/listening` 3-file directory SHA-256s)
   - `qa/test_phase6a_part5.mjs` (same)
   - `qa/test_phase6b1_reading_pilot.mjs` through `qa/test_phase6b7_reading_final.mjs` (same)
4. **Stale pre-migration Reading Review Bank lookup keys (`:q<n>` -> migrated canonical `rd-<passage.id>-q<n+1>` keys from `reading-library-2.96.18-r8.json`):**
   - `qa/test_phase6b1_reading_pilot.mjs`: `reading:lr-part7-triple-office-catering:rd-lr-part7-triple-office-catering-q1`
   - `qa/test_phase6b2_reading_batch1.mjs`: `reading:lr-part7-triple-conference-refund:rd-lr-part7-triple-conference-refund-q2`
   - `qa/test_phase6b3_reading_batch2.mjs`: `reading:lr-part7-triple-office-relocation:rd-lr-part7-triple-office-relocation-q4`
   - `qa/test_phase6b4_reading_batch3.mjs`: `reading:lr-part7-double-expo-schedule:rd-lr-part7-double-expo-schedule-q3`
   - `qa/test_phase6b6_reading_batch5.mjs`: `reading:lr-part7-double-hotel-conference:rd-lr-part7-double-hotel-conference-q4`
   - `qa/test_phase6b7_reading_final.mjs`: `reading:lr-part7-library-room-booking:rd-lr-part7-library-room-booking-q3`

## J. Historical Snapshot Tests Classification
Preserved untouched (not part of live `npm run qa`):
- `qa/test_phase6c3_6_4_wsG_runtime_compat.mjs` (`r21` snapshot — Groups A–E session/compat checks passed; stops only at `GROUP_F1_sw_r21_and_old_shell_cleanup` line 1021 expecting `toeic-workspace-shell-v2.96.18-r21`).
- `qa/test_phase6c3_7_4_sw_cache_delivery.mjs` (`r23` snapshot).
- `qa/test_phase6c3_8_1_wave1_hardening.mjs` (`r24` snapshot).
- `qa/test_phase6c3_8_x_reading_qid_migration.mjs` (`r25` snapshot).
- `qa/test_phase6c3_8_5_wave_a_content_correctness.mjs` (`r25` snapshot).

## K. Build, Lint & Data Integrity Verification
- `npm run build`: **PASS** (exit 0; `server.mjs`, `assets/js/**/*.js`, `sw.js`).
- `npm run lint`: **PASS** (`{"runtimeFilesChecked":25,"qaFilesChecked":63,"coreJsonChecked":5,"warnings":0,"errors":0}`).
- `node qa/verify_data_integrity.mjs`: **PASS**
  - `DATA: count=92 sha256=a329ff42978e4988afad032375e49a329c941625bb836a4600bec6e7b9c4acd3`
  - `MANIFEST: entries=91 matches=91 self_excluded=true`
  - `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

## L. QA Suite Execution Summary (All 28 Suites in `package.json` `"qa"`)
- `qa/run_qa.mjs`: **PASS** (incl. `root_flashcard_10_resume`, `subpath_Toeic_flashcard_10_resume`, `flashcards_repeat_reload_3x_root_and_subpath`, `flashcards_same_writer_crash_mirror_recovery`; `qa/REPORT_LATEST.md` updated).
- `qa/test_phase6c2a_listening_p0.mjs`: **PASS**
- `qa/test_grammar_shuffle_explanations.mjs`: **PASS**
- `qa/test_phase4a_grammar_srs.mjs`: **PASS**
- `qa/test_phase4b_grammar_expansion.mjs`: **PASS**
- `qa/test_phase5_vocabulary.mjs`: **PASS**
- `qa/test_phase6a_part5.mjs`: **PASS**
- `qa/test_phase6b1_reading_pilot.mjs`: **PASS**
- `qa/test_phase6b2_reading_batch1.mjs`: **PASS**
- `qa/test_phase6b3_reading_batch2.mjs`: **PASS**
- `qa/test_phase6b4_reading_batch3.mjs`: **PASS**
- `qa/test_phase6b5_reading_batch4.mjs`: **PASS**
- `qa/test_phase6b6_reading_batch5.mjs`: **PASS**
- `qa/test_phase6b7_reading_final.mjs`: **PASS**
- `qa/test_data_cache_update.mjs`: **PASS**
- `qa/test_storage_integrity.mjs`: **PASS**
- `qa/test_p0.mjs`: **PASS**
- `qa/test_p1a.mjs`: **PASS**
- `qa/test_p1b.mjs`: **PASS**
- `qa/test_finalization.mjs`: **PASS**
- `qa/test_quality_corrections.mjs`: **PASS**
- `qa/test_master_task.mjs`: **PASS**
- `qa/test_flashcard_learning_flow.mjs`: **PASS**
- `qa/test_srs_classification.mjs`: **PASS** (21/21)
- `qa/test_global_loading_and_interaction_lock.mjs`: **PASS** (5/5)
- `qa/test_hardening_phase.mjs`: **PASS** (22/22)
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs`: **PASS** (Sections A–H)
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`: **PASS** (20 viewports × 15 routes, 7 negative fixtures, SW `r26 -> r27` upgrade + offline cold start + data cache preservation + `sessions.js`/`learn.js` shell cache SHA-256 verification)

*Note: Running all 28 suites sequentially in a single shell invocation exceeded the interactive runner's 6-minute command timeout, so the suites were executed in batched sequential runs covering 28/28 suites with exit code 0.*

## M. Service Worker `r26 -> r27` Verification Summary
- Fresh install, `r26 -> r27` upgrade propagation, stale shell eviction (`toeic-workspace-shell-v2.96.18-r26` removed, `toeic-workspace-shell-v2.96.18-r27` active), `toeic-workspace-data-v1` sentinel preservation, zero `/data/` entries in shell cache, SHA-256 match for all cached shell targets including `sessions.js` and `learn.js`, and offline cold start all verified **PASS** via `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`.

## N. Protected Baseline Hashes (Unchanged)
| Artifact | SHA-1 |
|---|---|
| `data/manifest.json` | `1340636dad064d18b4e3eb620879f6df1d3f768f` |
| `data/grammar/lessons.json` | `c7beeb1a1a5b6f302cdfced36302159709430daf` |
| `data/readings/reading-library-2.96.18-r8.json` | `a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7` |
| `data/listening/listening-library-2.96.8.json` | `bb321fb7ceba985f58206a242f3d1aa0d8ed2983` |
| `data/practice/part5-sentence-completion.json` | `7ff9ab7cbc15327b94cff5f61a84c808fca99230` |

## O. SRS & Learner Data Safety
- SRS scheduling semantics, Review Bank schema/keys, and real learner storage were not modified.
- `test_srs_classification.mjs` (21/21), `test_storage_integrity.mjs`, `test_flashcard_learning_flow.mjs`, and `flashcards_same_writer_crash_mirror_recovery` confirm zero SRS duplication and safe recovery without silent restarts.

## P. Responsive & Fixed-Scale Zoom Lock Policy
- Fixed-scale zoom lock policy remained untouched and passed all 20 viewports × 15 routes and 7 negative fixtures in `test_phase6c3_8_8_responsive_zoom_policy.mjs` plus both `/` and `/Toeic/` checks in `run_qa.mjs`.

## Q. Modified Files
- Runtime: `assets/js/modules/sessions.js`, `assets/js/modules/learn.js`, `sw.js`
- CI & Scripts: `.github/workflows/qa.yml`, `package.json`
- QA: `qa/run_qa.mjs`, `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`, `qa/test_master_task.mjs`, `qa/test_global_loading_and_interaction_lock.mjs`, `qa/test_p0.mjs`, `qa/test_p1a.mjs`, `qa/test_finalization.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_srs_classification.mjs`, `qa/test_hardening_phase.mjs`, `qa/test_phase4b_grammar_expansion.mjs`, `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs`, `qa/test_phase6b4_reading_batch3.mjs`, `qa/test_phase6b5_reading_batch4.mjs`, `qa/test_phase6b6_reading_batch5.mjs`, `qa/test_phase6b7_reading_final.mjs`, `qa/test_phase6c2a_listening_p0.mjs`
- Generated Report / Output: `qa/REPORT_LATEST.md`, `qa/report.json`, `docs/reports/PHASE_6C_3_8_9_FLASHCARDS_CI_REPAIR.md`

## R. Git, GitHub Actions & Deployment Status
- Local `.git` directory: **NOT FOUND (`LOCAL_GIT_UNAVAILABLE`)**
- Commit / Push to `main`: **NOT_CREATED**
- Remote GitHub Actions CI run: **NOT_RUN**
- GitHub Pages deployment: **NOT_DEPLOYED**

## S. Residual Risks & Release Gate
- GitHub Actions must run the full 28-suite `npm run qa` chain after these changes are committed/pushed to `main` from an environment with Git access (where `ubuntu-latest` has `timeout-minutes: 25`).
- **LEARNER RELEASE: NOT AUTHORIZED.**
