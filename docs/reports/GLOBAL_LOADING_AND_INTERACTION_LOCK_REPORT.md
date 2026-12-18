# GLOBAL LOADING & INTERACTION LOCK REPORT

- **Repository:** `vuphuc1996/Toeic` (Branch target: `candidate` ONLY)
- **GitHub Baseline Reference:** `ca812e230b604043db4151a06bd09a9a36c6518f`
- **Local Git Verification Status:** `LOCAL_GIT_UNVERIFIED` (`/app/applet` contains no `.git` directory)
- **SOURCE_TREE_SHA256:** `8d2d1fe9808e26dcad2b69eb796b04236fa7faca5d3cb9bd51fd034bcea9f8c7`
- **DATA_TREE_SHA256 (`89` files, `13,736,869` bytes):** `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (`0` files in `data/**` modified)

---

## 1. Architecture & Implementation Summary

### Coordinator (`assets/js/ui/loading.js`)
- Implemented an in-memory-only global loading & interaction lock coordinator (zero persistence to `localStorage`, `sessionStorage`, or IndexedDB) supporting:
  - `withLoading(opts, fn)` (accepting both `withLoading(opts, fn)` and single-object `{ ..., fn }` signatures).
  - Same-key deduplication (`dedup !== false` via `activeByKey`), returning the active promise when the same `key` is already running while allowing distinct keys (e.g. `dict:letter:B` vs `dict:letter:C`) to run concurrently.
  - Monotonic stale-response channel tokens (`nextToken`, `currentToken`, `isLatestToken`) so late-resolving responses never overwrite newer selections or routes.
  - Scoped cleanup (`clearLoadingScope('route')`) when navigating routes mid-request.
  - Two-tier UI locking:
    - **Blocking (`block: true`, default):** Mounts `#global-loading-overlay` (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) inside `.main` (keeping sidebar `.sb` and mobile bottom nav `.bn` clickable so users can switch away), toggles `html.is-loading-blocking`, and sets `aria-busy="true"` + `inert` on `#main`.
    - **Non-blocking (`block: false`):** Applies `.busy`, `aria-disabled="true"`, `aria-busy="true"`, `disabled`, and measured `minWidth` only on resolved `targetEl`/`lockSelector` controls without blocking the workspace.
  - Guaranteed `try / finally` unlock and UI sync even when the underlying request throws or returns HTTP 500.

### Concurrent Request Deduplication & Module Wiring
- **`assets/js/data/loader.js`:** Added an `inflight` `Map` in `cached()` so concurrent calls to the same uncached JSON path (e.g., `manifest.json`) share a single `fetch()` call.
- **Wired Async Paths:**
  - `assets/js/modules/screens.js`: Route loading (`enterRoute`, `retry`), backup import (`data:import`), data diagnostics (`dataretry`, `datarefresh`, `datashards`), and action locks (`gdone`, `rnext`, `rans`, `pwainstall`, `pwaguide`, `export`).
  - `assets/js/modules/dictionary.js`: Non-blocking inline locks and stale-token guards for `dictLoad()`, `dictFilter('letter', ...)`, `dictReset()`, and `dictAddReview()`.
  - `assets/js/modules/learn.js`: Blocking/non-blocking locks with stale tokens for `flashStart()`, `flashNext()`, `flashQuizContinue()`, `reviewStart()`, `reviewStartWithFocus()`, `reviewToggleFill()`, `reviewContinue()`, `mockMode()`, `mockReload()`, `mockConfirm()`, and `mockReviewHistory()`.
  - `assets/js/modules/content.js`: Inline control locks on `grammarLoad`, `listeningLoad`, `listeningConfirm`, `readingLoad`, `readingQi`, `readingConfirm`, `roadmapLoad`, `roadmapToggle`, `speakingLoad`, and `writingLoad`.
- **Styles & Service Worker:**
  - `assets/css/layout.css` & `assets/css/components.css`: Styled `#global-loading-overlay` (`left: var(--sb)` adapting to collapsed `72px` / expanded `248px` rail, and `left: 0; bottom: calc(var(--nav-h) + var(--safe-b))` under `@media (max-width: 599.98px)`), `.busy` inline spinner, and `prefers-reduced-motion: reduce` / `[data-anim="off"]` dashed static spinner fallback.
  - `sw.js`: Precached `./assets/js/ui/loading.js` and bumped `CACHE_VERSION` to `toeic-workspace-shell-v2.96.18-r15`.

---

## 2. Verification Evidence

Executed `node qa/test_global_loading_and_interaction_lock.mjs` (`Exit Code: 0`, `GLOBAL_LOADING_AND_LOCK_PASS`):
1. **`01_blocking_overlay_and_dedup` (`PASS`):** Verified rapid 8x clicks on `[data-act=fstart]` fired only `1` `data/manifest.json` request, `#global-loading-overlay` showed `role="status"` / `aria-live="polite"`, `#main` had `aria-busy="true"` and `inert`, sidebar `.sb a[href="#/grammar"]` remained non-inert, and unlock completed cleanly.
2. **`02_inline_lock_overlap_and_stale_guard` (`PASS`):** Verified non-blocking inline busy lock on `dict:letter:B` (`6` rapid clicks -> `1` fetch, no blocking overlay), concurrent `dict:letter:C` resolved cleanly, and slow `B.json` (900ms) never overwrote `C`.
3. **`03_error_recovery_guaranteed_unlock` (`PASS`):** Verified HTTP 500 on `listening-library.json` during `mockMode` and a thrown `withLoading` error both unlocked `#main`, cleared `activeCount` to `0`, and allowed subsequent retry to succeed.
4. **`04_route_switch_mid_request_clears_lock` (`PASS`):** Verified navigating `#/reading` -> `#/grammar` mid-request cleared the `'route'` loading scope immediately and prevented late `reading-library.json` resolution from overwriting `#/grammar`.
5. **`05_reduced_motion_and_responsive_overlay` (`PASS`):** Verified `0px` horizontal overflow, overlay card fully inside viewport, and dashed non-spinning fallback (`animationName === 'none'`) across `320×740`, `390×844`, `768×1024`, `1024×768`, and `1366×768`.
