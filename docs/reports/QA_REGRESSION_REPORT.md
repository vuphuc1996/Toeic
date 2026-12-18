# QA REGRESSION REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate`)
- **Reference Baseline Commit:** `12f2a37387370c2c9ffe78142db52a7d52574cf7`
- **Local Git Verification Status:** `NOT_VERIFIED` (`/app/applet` lacks `.git`)
- **SOURCE_TREE_SHA256 (after code & CSS fixes):** `31d35564d27aecfeef11b05b54d6a7176390e0ee20ea973cf80ff505b7032445`
- **DATA_TREE_SHA256:** `e588de6166df55fc8f8553403a9607c9102ad817f7fb8a9ea2836a765e5856f0` (`89` files in `data/**`, 0 modified)

---

## 1. Execution Summary (Post-Final Code/CSS Edits)

| Suite / Command | Exit Code | Status | Evidence Summary |
|---|---:|---|---|
| `npm run build` | `0` | `PASS` | `node --check server.mjs` + all `assets/js/**/*.js` & `sw.js` syntax checks clean |
| `npm run lint` | `0` | `PASS` | All JS modules & `server.mjs` syntax verified clean |
| `npm run qa` (`node qa/run_qa.mjs`) | `0` | `PASS` | `QA_COMPLETE` — all 28 assertions (`root_*`, `subpath_Toeic_*`, `ios_safari_*`, `ipad_*`, `standalone_*`, `android_*`, `legacy_user_protected`) true |
| `node qa/test_p0.mjs` | `0` | `PASS` | `P0_TESTS_PASS` — 10/10 Part 1/Part 2/Mock Test audio & permutation contracts pass |
| `node qa/test_p1a.mjs` | `0` | `PASS` | `P1A_TESTS_PASS` — 8/8 resilient data-loading & offline cache tests pass |
| `node qa/test_p1b.mjs` | `0` | `PASS` | `P1B_TESTS_PASS` — 8/8 Grammar UX, score `{correct,total}`, empty explanation guard & mobile/tablet tests pass |
| `node qa/test_finalization.mjs` | `0` | `PASS` | `FINALIZATION_TESTS_PASS` — 3 functional + 10 viewports (`320x740`..`1440x900`) pass |
| `node qa/test_master_task.mjs` | `0` | `PASS` | `MASTER_TASK_E2E_PASS` — Flashcards, Unified Review, MockWrong, Buddy Intelligence, SW `r13` & responsive pass |
| `node qa/test_quality_corrections.mjs` | `0` | `PASS` | `QUALITY_CORRECTIONS_QA_PASS` — Grammar runtime (154 lessons), lock/partial/reset, single-source SRS, retry reshuffle, Part 1 guard, Mock blanks, Buddy/Eval & 6 viewports × 9 routes (54 checks) pass |

---

## 2. Responsive & Runtime Audit Matrix (6 Required Viewports × Core Screens)

Executed via `node qa/test_quality_corrections.mjs` (`Exit Code: 0`) across `Home_Eval` (`#/dashboard`), `Dictionary` (`#/dictionary`), `Grammar` (`#/grammar`), `Flashcards` (`#/flashcards`), `Review` (`#/review`), `Listening` (`#/listening`), `Reading` (`#/reading`), `MockTest` (`#/mocktest`), and `Buddy` (`#/buddy`) plus post-load reload:

| Viewport | Horizontal Overflow (`px`) | Touch Targets `< 43.5px` | Page / Console Errors | Failed Requests | Reload Persistence | Status |
|---|---:|---:|---:|---:|---|---|
| `320 × 740` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |
| `390 × 844` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |
| `768 × 1024` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |
| `820 × 1180` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |
| `1180 × 820` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |
| `1366 × 768` | `0` | `0` | `0` | `0` | Verified (`#/buddy`) | `PASS` |

### Touch-Target Regression Fixed During QA
- **Issue Found:** At `320 × 740` on `#/dictionary`, all 26 A–Z filter chips (`[data-act=dletter]`) measured `35..43px × 44px` (`< 43.5px` width).
- **File & Line:** `assets/css/components.css:12`
- **Fix:** Added `min-width:44px;` to `.chip` (while `.az-row` preserves internal horizontal scroll so page `scrollWidth - innerWidth === 0`).
- **Re-Verification:** `smallTargets: 0`, `overflow: 0` across all 6 viewports (`QC_EXIT=0`).
