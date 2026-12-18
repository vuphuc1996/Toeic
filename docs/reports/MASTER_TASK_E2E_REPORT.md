# MASTER TASK E2E REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate`)
- **Reference Baseline Commit:** `12f2a37387370c2c9ffe78142db52a7d52574cf7`
- **Local Git Verification Status:** `NOT_VERIFIED` (`/app/applet` lacks `.git`)
- **Script:** `qa/test_master_task.mjs` (SHA256: `37a5eb7c1a64bf4a16112a875d92f3ba79ab90247310731278bdfd28f209f29e`)
- **Final Result:** `PASS` (`Exit Code: 0`)

---

## 1. Real Failure Discovered & Root Cause

### Failure Observed Before Fix
- **Command:** `node qa/test_master_task.mjs`
- **Exit Code:** `1`
- **Error Log:**
  ```text
  AssertionError [ERR_ASSERTION]: Mastered vocab failed to resurface in Tier 4 weighted sample!
  false !== true
      at main (file:///app/applet/qa/test_master_task.mjs:297:14)
  ```

### Root Cause Analysis
1. **Strict Tier 4 Rule Enforced in `assets/js/modules/review-bank.js` (lines 308–310 & 373–375):**
   - Tier 4 (`masteredPool`) now strictly admits items with `box >= 5 && lastResult !== 0`. Previously, lower-box items (`box >= 1`, e.g., newly answered Reading/Listening items) could fall into Tier 4, masking missing vocabulary state in memory.
2. **Test Harness Stale In-Memory Progress in `qa/test_master_task.mjs` (lines 254–278):**
   - Lines 251–257 seeded a mastered word (`box: 6`, `due: +50 days`) and `mockWrong['qa_test_wrong_key']` directly into IndexedDB via `writeProgress(p)` inside `pg.evaluate(...)`.
   - Line 276 then executed `await pg.goto(baseUrl + '#/review')`, which only changes `location.hash` inside the already-mounted SPA without re-running `app.js` initialization (`loadProgress()`). Consequently, `ctx.progress` in SPA memory did not contain `masterWord` when `[data-act=rstart]` invoked `buildUnifiedReviewQueue(ctx.progress, pool, ...)`.

### Fixes Applied
1. **`qa/test_master_task.mjs` (line 277):** Added `await pg.reload();` immediately after `await pg.goto(baseUrl + '#/review');` so `app.js` reloads the seeded IndexedDB state (`masterWord` at `box = 6` + `mockWrong`) cleanly into `ctx.progress` prior to starting `#/review`.
2. **`qa/test_master_task.mjs` (lines 380–382):** Updated expected Service Worker cache version to `toeic-workspace-shell-v2.96.18-r13` and added check for `./assets/js/modules/grammar-overrides.js` matching `sw.js`.

---

## 2. Re-Verification Result After Fix

- **Command:** `node qa/test_master_task.mjs`
- **Exit Code:** `0`
- **Output:**
  ```json
  MASTER_TASK_E2E_PASS {
    "flashcards_10word_quiz_retry_reload_summary": "PASS",
    "unified_review_mockwrong_and_buddy_intelligence": "PASS",
    "sw_r12_and_responsive_audit": "PASS"
  }
  ```
- *(Note: Legacy JSON key name `"sw_r12_and_responsive_audit"` in `qa/test_master_task.mjs:403` actually executes assertions against `toeic-workspace-shell-v2.96.18-r13`, `./assets/js/modules/review-bank.js`, and `./assets/js/modules/grammar-overrides.js` across viewports `320x740`, `390x844`, `768x1024`, `1366x768`.)*
