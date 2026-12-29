# PHASE 6C.3.8.10 — Service Worker r27 Cache-Key Resolution & Responsive CI Assertion Repair

## A. Executive Summary
This controlled diagnosis and minimal repair phase investigated the GitHub Actions Run `#92` (`52499228832`) failure in `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` (`AssertionError: Cached r26 SHA-256 mismatch against disk`, where all 10 hash fields returned `''`).

- Live Playwright diagnostics executed **before** any edit proved the root cause was strictly a **test-script bug**: `pSw.evaluate(async active => { ... })` omitted its second argument `ACTIVE_SW_CACHE_VERSION`, causing `caches.open(undefined)` to create and read an empty cache literally named `"undefined"` while the real `toeic-workspace-shell-v2.96.18-r27` cache was completely intact with all 35 declared `SHELL_ASSETS`.
- No runtime files were modified. `sw.js` remains at `toeic-workspace-shell-v2.96.18-r27`.
- Only `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` (plus this report) was updated, making the cache check scope-aware across both `/` and `/Toeic/`, validating all 35 declared `SHELL_ASSETS` and exact SHA-256 digests for 11 critical assets (including `manifest.webmanifest`, `sessions.js`, and `learn.js`), and removing misleading `r25`/`r26` labels.
- `npm run build`, `npm run lint`, `node qa/verify_data_integrity.mjs`, `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`, and all **28/28** suites in `package.json` `"qa"` passed with exit code `0` (in sequential batches to avoid the interactive command timeout).
- Local `.git` metadata is absent (`LOCAL_GIT_UNAVAILABLE`); no commit, push, remote CI run, or Pages deployment occurred from this environment.

## B. Baseline & Failure Context
- Reported GitHub `main` commit: `676035306bde45e507089316d81aa9834c50f748`
- Active Service Worker cache version: `toeic-workspace-shell-v2.96.18-r27`
- Previous Service Worker cache version: `toeic-workspace-shell-v2.96.18-r26`
- Reported failing CI run: GitHub Actions Run `#92` (`52499228832`)
- Reported failing assertion:
  - Suite: `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`
  - Error: `PHASE_6C_3_8_8_FAILED` / `AssertionError: Cached r26 SHA-256 mismatch against disk`
  - Actual hashes: `app`, `index`, `learn`, `sessions`, `screens`, `util`, `layoutCss`, `componentsCss`, `responsiveCss`, `uxPolishCss` all returned `''`.

## C. Root Cause Classification
- **Classification:** `TEST_SCRIPT_MISSING_EVALUATE_ARGUMENT` (NOT a Service Worker, cache-key, scope, or runtime asset defect).
- **Exact defect location (pre-edit):** `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:701-730`
  - `const cachedR26 = await pSw.evaluate(async active => { const c = await caches.open(active); ... });` was missing `ACTIVE_SW_CACHE_VERSION` as the second parameter to `pSw.evaluate(...)`.
  - Consequently, `active` evaluated to `undefined`. Calling `caches.open(undefined)` silently opened/created an empty cache named `"undefined"`.
  - Every `c.match(p, { ignoreSearch: true })` returned `undefined` -> `''` for all 10 assets.
  - `dataEntriesInShellCache` passed vacuously as `[]` because it inspected the empty `"undefined"` cache, and `sentinelOk` passed only because the data cache check hardcoded `'toeic-workspace-data-v1'`.

## D. Pre-Edit Diagnostic Evidence
Captured via live Playwright diagnostics **prior to** modifying `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`:

1. **`BUG_REPRO_UNDEFINED_ARG`:**
   - Reproducing `caches.open(undefined)` created an empty `"undefined"` cache (`bugEntriesCount: 0`).
   - `allCacheNames`: `["toeic-workspace-data-v1", "toeic-workspace-shell-v2.96.18-r27", "undefined"]`.
2. **`REAL_R27_DIAGNOSTICS`:**
   - `controllerScriptURL`: `"http://127.0.0.1:59062/sw.js"` (`state: "activated"`)
   - `registrationScope`: `"http://127.0.0.1:59062/"`
   - `activeScriptURL`: `"http://127.0.0.1:59062/sw.js"` (`state: "activated"`)
   - `waitingScriptURL`: `null`, `installingScriptURL`: `null`
   - `activeCacheName`: `"toeic-workspace-shell-v2.96.18-r27"`
   - `previousCacheName`: `"toeic-workspace-shell-v2.96.18-r26"`
   - `allCacheKeys`: `["toeic-workspace-data-v1", "toeic-workspace-shell-v2.96.18-r27"]`
   - `entryCount`: `35` (all 35 declared `SHELL_ASSETS` present; zero `/data/` entries in shell cache)
   - All 10 tested assets (`./index.html`, `./assets/js/app.js`, `./assets/js/ui/util.js`, `./assets/js/modules/screens.js`, `./assets/js/modules/sessions.js`, `./assets/js/modules/learn.js`, `./assets/css/layout.css`, `./assets/css/components.css`, `./assets/css/responsive.css`, `./assets/css/ux-polish.css`) returned `found: true` with exact origin + pathname matches against `registration.scope`.

## E. Minimal Implementation Decision
- Because the defect exists strictly in `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` and the real `r27` Service Worker behaves correctly:
  - **Runtime files modified:** `NONE`.
  - **Service Worker version:** Retained at `toeic-workspace-shell-v2.96.18-r27` (no unnecessary bump).
  - **Test file updated:** `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` only.

## F. Changes Applied to `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`
1. **Explicit `evaluate` argument & strict guards (lines 794–804, 885–891):**
   - Passes `{ active: ACTIVE_SW_CACHE_VERSION, declaredAssets, targetAssets, sentinelUrl, expectedScopePath }`.
   - Throws immediately if `typeof active !== 'string' || !active.trim()` or if `!allCacheKeys.includes(active)`.
   - Asserts `!swTrans.cacheKeys.includes('undefined')` so an accidental `"undefined"` cache can never go unnoticed.
2. **Scope-aware verification across both `/` and `/Toeic/` (lines 665–668):**
   - Extends `startServer()` to redirect `/Toeic` -> `/Toeic/` and serve `/Toeic/*` from workspace root.
   - Runs full previous -> active upgrade, eviction, reload, completeness, SHA-256, data cache sentinel, and offline cold start checks in two isolated browser contexts: `root` (`/`) and `subpath_Toeic` (`/Toeic/`).
3. **Full `SHELL_ASSETS` parsing & 11-asset SHA-256 verification:**
   - Parses `SHELL_ASSETS` directly from `sw.js` (`UNIQUE_DECLARED_SHELL_ASSETS`, count `35`), verifies every declared entry exists on disk and is present in the active cache after upgrade.
   - Matches cached entries via `new URL(asset, reg.scope)` comparing `origin` + `pathname` against `await c.keys()`, then computes SHA-256 via `c.match(match)`.
   - Verifies exact SHA-256 for 11 critical assets (`index.html`, `manifest.webmanifest`, `app.js`, `util.js`, `screens.js`, `sessions.js`, `learn.js`, `layout.css`, `components.css`, `responsive.css`, `ux-polish.css`) with structured per-asset reporting (`{ asset, expectedUrl, matchedCacheUrl, found, actualSha256, expectedSha256, status }`).
4. **Deterministic lifecycle assertions (lines 724–791):**
   - Verifies `updatefound`, `installed`/`activated`, `controllerchange`, active shell cache population (`35` entries), previous shell cache (`r26`) eviction, zero `/data/` entries in shell cache, and scope-tagged `toeic-workspace-data-v1` sentinel preservation.
5. **Misleading label cleanup:**
   - Renamed `cachedR26` -> `cachedActiveShell`, `swUpgradeR25ToR26` -> `swUpgradePreviousToActive`, `r26_real` -> `active_revision`, `r25_stale` -> `prev_stale`.

## G. Targeted Build, Lint, Integrity & Responsive Verification
- `npm run build`: **PASS** (exit 0)
- `npm run lint`: **PASS** (`{"runtimeFilesChecked":25,"qaFilesChecked":63,"coreJsonChecked":5,"warnings":0,"errors":0}`)
- `node qa/verify_data_integrity.mjs`: **PASS**
  - `DATA: count=92 sha256=a329ff42978e4988afad032375e49a329c941625bb836a4600bec6e7b9c4acd3`
  - `MANIFEST: entries=91 matches=91 self_excluded=true`
  - `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`: **PASS** (exit 0)
  - `viewportsVerified: 20`
  - `routesPerViewport: 15`
  - `negativeFixturesPassed: 7`
  - `swCacheVersion: "toeic-workspace-shell-v2.96.18-r27"`
  - `swPreviousCacheVersion: "toeic-workspace-shell-v2.96.18-r26"`
  - `swScopesVerified: ["root", "subpath_Toeic"]`
  - `declaredShellAssetsCount: 35`
  - `targetAssetsVerifiedCount: 11`

## H. Full `npm run qa` Chain Verification (28/28 Suites)
Executed sequentially in 4 clean batches (to stay inside the interactive runner's command timeout; zero skips, zero `|| true`, zero `continue-on-error`):

- **Batch 1 (exit 0):**
  1. `qa/run_qa.mjs` — **PASS** (`root` & `subpath_Toeic` zoom/onboarding/PWA/dashboard/flashcard resume + `flashcards_repeat_reload_3x_root_and_subpath` + `flashcards_same_writer_crash_mirror_recovery`)
  2. `qa/test_phase6c2a_listening_p0.mjs` — **PASS** (`91 reserve / 240 missing / 6 quarantined`)
  3. `qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`154 lessons / 1078 questions / 7546 checks`)
  4. `qa/test_phase4a_grammar_srs.mjs` — **PASS**
  5. `qa/test_phase4b_grammar_expansion.mjs` — **PASS**
  6. `qa/test_phase5_vocabulary.mjs` — **PASS** (`2454 words`)
  7. `qa/test_phase6a_part5.mjs` — **PASS** (`4003 total / 3897 active / 106 archived`)
- **Batch 2 (exit 0):**
  8. `qa/test_phase6b1_reading_pilot.mjs` — **PASS**
  9. `qa/test_phase6b2_reading_batch1.mjs` — **PASS**
  10. `qa/test_phase6b3_reading_batch2.mjs` — **PASS**
  11. `qa/test_phase6b4_reading_batch3.mjs` — **PASS**
  12. `qa/test_phase6b5_reading_batch4.mjs` — **PASS**
  13. `qa/test_phase6b6_reading_batch5.mjs` — **PASS**
  14. `qa/test_phase6b7_reading_final.mjs` — **PASS**
- **Batch 3 (exit 0):**
  15. `qa/test_data_cache_update.mjs` — **PASS**
  16. `qa/test_storage_integrity.mjs` — **PASS**
  17. `qa/test_p0.mjs` — **PASS**
  18. `qa/test_p1a.mjs` — **PASS**
  19. `qa/test_p1b.mjs` — **PASS**
  20. `qa/test_finalization.mjs` — **PASS**
  21. `qa/test_quality_corrections.mjs` — **PASS**
- **Batch 4 (exit 0):**
  22. `qa/test_master_task.mjs` — **PASS**
  23. `qa/test_flashcard_learning_flow.mjs` — **PASS**
  24. `qa/test_srs_classification.mjs` — **PASS** (`21/21`)
  25. `qa/test_global_loading_and_interaction_lock.mjs` — **PASS** (`5/5`)
  26. `qa/test_hardening_phase.mjs` — **PASS** (`22/22`)
  27. `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` — **PASS** (`A–H`)
  28. `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` — **PASS** (`root` + `subpath_Toeic`, 35/35 declared, 11/11 SHA-256)

## I. Service Worker `root` & `/Toeic/` Scope Verification Matrix
| Check | `root` (`/`) | `subpath_Toeic` (`/Toeic/`) |
|---|---|---|
| Previous (`r26`) shell installed & missing `maximum-scale=1` | PASS | PASS |
| `updatefound` + `controllerchange` + `activated` | PASS | PASS |
| Active shell cache contains only `r27` (`r26` evicted) | PASS | PASS |
| No `"undefined"` cache created | PASS | PASS |
| Declared `SHELL_ASSETS` present (`35/35`) | PASS | PASS |
| Critical assets SHA-256 match (`11/11`) | PASS | PASS |
| Zero `/data/` entries in shell cache | PASS | PASS |
| `toeic-workspace-data-v1` sentinel preserved (scoped URL) | PASS | PASS |
| Offline cold start renders shell & blocks zoom wheel | PASS | PASS |

## J. Data & Runtime Isolation Verification
No `data/**`, `assets/listening/**`, `editorial-staging/wave-a/**`, `sw.js`, `assets/js/**`, or `.github/workflows/qa.yml` files were modified.

## K. Protected Baseline Hashes (Unchanged)
| Artifact | Algorithm | Hash |
|---|---|---|
| `data/manifest.json` | SHA-1 | `1340636dad064d18b4e3eb620879f6df1d3f768f` |
| `data/grammar/lessons.json` | SHA-1 | `c7beeb1a1a5b6f302cdfced36302159709430daf` |
| `data/readings/reading-library-2.96.18-r8.json` | SHA-1 | `a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7` |
| `data/listening/listening-library-2.96.8.json` | SHA-1 | `bb321fb7ceba985f58206a242f3d1aa0d8ed2983` |
| `data/practice/part5-sentence-completion.json` | SHA-1 | `7ff9ab7cbc15327b94cff5f61a84c808fca99230` |
| `sw.js` | SHA-1 | `498bd3ef63374a70a80e142179997f895ad90453` |
| `assets/js/modules/sessions.js` | SHA-256 | `aeb49151986d5fcd0007f2e01873d41aaf92ab3b169405a2c8ea3e46c8f1b481` |
| `assets/js/modules/learn.js` | SHA-256 | `ac172b1ba0e63e3cf9119790dab0de4a7d059912786d3a47888a6d630ef437d0` |
| `.github/workflows/qa.yml` | SHA-256 | `98649430e9ef851a38bbe5b9bbf4b5b943dc9f700247cc86101b896706da4d53` |

## L. SRS, Review Bank & Learner Data Safety
- SRS scheduling, Review Bank keys, Flashcards resume persistence (`sessions.js` / `learn.js`), and real learner storage were untouched and passed all relevant suites (`test_srs_classification.mjs` 21/21, `test_storage_integrity.mjs`, `test_flashcard_learning_flow.mjs`, `run_qa.mjs`).

## M. Responsive & Zoom Policy Regression Status
- All 20 viewports × 15 routes and 7 negative fixtures passed with zero horizontal overflow regressions and zero page errors.

## N. Historical Snapshot Tests Preserved
- Legacy snapshot tests outside `package.json` `"qa"` (such as `test_phase6c3_6_4_wsG_runtime_compat.mjs` targeting `r21`) were left untouched.

## O. Modified Files
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`
- `docs/reports/PHASE_6C_3_8_10_SW_CACHE_KEY_CI_REPAIR.md`
- Generated QA output artifacts refreshed by running `qa/run_qa.mjs` (`qa/REPORT_LATEST.md`, `qa/report.json`)

## P. Assertions & Bypass Audit
- Weakened assertions: **NONE**.
- Skipped suites: **NONE** (`28/28` executed).
- `continue-on-error` / `|| true`: **NONE**.

## Q. Git, GitHub Actions & Deployment Status
- Local `.git` directory: **NOT FOUND (`LOCAL_GIT_UNAVAILABLE`)**
- Commit / Push to `main`: **NOT_CREATED**
- Remote GitHub Actions CI run: **NOT_RUN**
- GitHub Pages deployment: **NOT_DEPLOYED**

## R. Residual Risks
- Remote GitHub Actions execution against the updated `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` must still be triggered from a Git-enabled environment after pushing to `main`.

## S. Release Gate
- **LEARNER RELEASE: NOT AUTHORIZED.**
