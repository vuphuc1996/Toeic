# QA REGRESSION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate` ONLY)
- **GitHub Baseline Reference:** `ca812e230b604043db4151a06bd09a9a36c6518f`
- **Local Git Verification Status:** `LOCAL_GIT_UNVERIFIED` (`/app/applet` contains no `.git` directory; `git status/branch/rev-parse` returned `fatal: not a git repository`)
- **SOURCE_TREE_SHA256:** `8d2d1fe9808e26dcad2b69eb796b04236fa7faca5d3cb9bd51fd034bcea9f8c7`
- **DATA_TREE_SHA256 (`89` files, `13,736,869` bytes):** `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (`0` files in `data/**` modified)

---

## 1. Build, Lint & Full 10-Suite QA Execution (Post-Final Edits)

| Suite / Command | Exit Code | Status | Observed Output / Summary |
|---|---:|---|---|
| `npm run build` (`compile_applet`) | `0` | `PASS` | `node --check server.mjs` + all `assets/js/**/*.js` & `sw.js` clean |
| `npm run lint` (`lint_applet`) | `0` | `PASS` | `node --check server.mjs` + all `assets/js/**/*.js` & `sw.js` clean |
| `node qa/run_qa.mjs` | `0` | `PASS` | `QA_COMPLETE` — all 28 root/subpath/PWA/offline/legacy assertions passed |
| `node qa/test_p0.mjs` | `0` | `PASS` | `P0_TESTS_PASS` — all 10 Part 1/Part 2/Mock audio & shuffle contracts passed |
| `node qa/test_p1a.mjs` | `0` | `PASS` | `P1A_TESTS_PASS` — all 8 resilient data loading & offline cache tests passed |
| `node qa/test_p1b.mjs` | `0` | `PASS` | `P1B_TESTS_PASS` — all 8 Grammar UX & responsive tests passed |
| `node qa/test_finalization.mjs` | `0` | `PASS` | `FINALIZATION_TESTS_PASS` — 3 functional + 10 viewports (`320×740`..`1440×900`) passed |
| `node qa/test_quality_corrections.mjs` | `0` | `PASS` | `QUALITY_CORRECTIONS_QA_PASS` — Grammar runtime (154 lessons, 667 questions), SRS, retry, Mock blanks, Buddy/Eval & 6×9 responsive matrix passed |
| `node qa/test_master_task.mjs` | `0` | `PASS` | `MASTER_TASK_E2E_PASS` — Flashcards 10-word quiz, Unified Review, MockWrong, Buddy Intelligence, SW `r15` (`loading.js` precached) & responsive audit passed |
| `node qa/test_flashcard_learning_flow.mjs` | `0` | `PASS` | `FLASHCARD_LEARNING_FLOW_PASS` — all 20 assertions passed (including recovered SRS classification, telemetry parity, and `data/**` SHA256) |
| `node qa/test_srs_classification.mjs` | `0` | `PASS` | `SRS_CLASSIFICATION_PASS` — all 21 assertions (`01`..`20`, including `19_ui_filtered_less_than_10_no_padding`) passed |
| `node qa/test_global_loading_and_interaction_lock.mjs` | `0` | `PASS` | `GLOBAL_LOADING_AND_LOCK_PASS` — all 5 checks (blocking overlay + dedup, inline overlap + stale guard, error unlock, route switch clear, reduced-motion + 5-viewport overlay geometry) passed |

> Note: `package.json` `"qa"` chains all 10 suites above sequentially via `&&`. Every one of the 10 suites exited `0` on the final codebase.

---

## 2. QA Issues Found & Fixed During This Sprint

1. **`withLoading` single-object `fn` signature (`assets/js/ui/loading.js`):** Callers in `learn.js`, `content.js`, `dictionary.js`, and `screens.js` passed `withLoading({ ..., fn: async () => ... })` with 1 argument while `loading.js` initially only read the 2nd parameter `fn`. Fixed `loading.js` to accept both `withLoading(opts, fn)` and `opts.fn`.
2. **Concurrent `manifest.json` fetch duplication (`assets/js/data/loader.js`):** `flashStart()` invoked `flashcardsPool()` and `vocabPool()` concurrently before `mem['data/manifest.json']` populated. Added `inflight` `Map` deduplication in `cached()` so concurrent uncached loads share one `fetch()`.
3. **QA Test Alignment (`qa/test_flashcard_learning_flow.mjs`, `qa/test_master_task.mjs`, `qa/test_srs_classification.mjs`, `qa/test_global_loading_and_interaction_lock.mjs`):**
   - Aligned `test_flashcard_learning_flow.mjs` Word 2 recovery assertions with the corrected SRS rule (`recoveredCount === 1`, `independentRight === 0`, `lastQuality === 1`, `lastClassification === 'recovered'`).
   - Updated `test_master_task.mjs` to assert SW `toeic-workspace-shell-v2.96.18-r15` and `./assets/js/ui/loading.js`.
   - Fixed `test_global_loading_and_interaction_lock.mjs` Test 2 so initial `B.json`/`C.json` requests during `#/dictionary` boot/route-entry bypass `loader.js` memory caching before testing live async inline letter locking and stale-response guards.
