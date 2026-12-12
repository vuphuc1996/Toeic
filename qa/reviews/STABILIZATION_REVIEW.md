# UI Stabilization Review — TOEIC Dictionary & Workspace Takeover

**Generated:** 2026-12-12  
**Workspace Scope:** Imported repository snapshot in `/app/applet` (no `.git` directory present locally; GitHub remote/local commit `5418ef7` could not be inspected directly and all fixes were verified independently against the imported source).  
**Environment Verified:** Headless Chromium (`155.0.8059.12`, `/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell`) via Node Playwright `1.66.0`, plus Node `v22.23.5` ES module syntax/import checks.  
**Not Tested Here:** Physical iOS Safari, physical Android Chrome, desktop Firefox, WebKit, VoiceOver/NVDA/TalkBack screen readers, and real OS speech engine audio output.

---

## Executive Summary

All 8 requested stabilization areas (**Items A–H**) were implemented and verified via automated Playwright browser checks (`qa/reviews/run_takeover_qa.mjs`, output in `qa/reviews/qa_report.json`) across **15 viewports** (`320x740` through `1920x1080`, including mobile portrait, compact tablet `600x900`/`600x360`, mobile landscape `844x390`/`932x430`, desktop, and large desktop) and **all 15 routes**. Zero runtime console errors, zero page errors, zero horizontal overflows, and zero clipped/sub-44px interactive controls occurred across all viewports.

Baseline QA artifacts (`/qa/run_qa.py`, `/qa/report.json`, `/qa/REPORT.md`, `/qa/screenshots/*`) were left **untouched**.

---

## Item-by-Item Results

| Item | Scope & Changes | Automated Verification Status |
| :--- | :--- | :--- |
| **A. Learning Session State Machine & Dirty Guards** | Explicit `idle`/`active`/`paused`/`saved`/`completed` states + legacy `tw.sess.v1` normalization (`normSess`), `startedAt`/`savedAt`/`updatedAt` timestamps in `assets/js/modules/screens.js`; `prompting` re-entry guard in `assets/js/router.js`; immediate `save()` transition clearing `dirty()` on exit; non-dirty guard in Mock Test review navigation (`touchMk`). | **PASS (Chromium headless)** — Flashcards Save & Exit returns clean navigation (`noRepeatPromptAfterSave: true`), restores `Thẻ 2 / 10` + flip after reload, Pause/Resume toggles; Review, Mock Test, and Writing dirty/save/resume flows pass. |
| **B. Symmetrical Backup Export / Import & Rollback** | Unified export schema (`app: "toeic-workspace-proto"`, `v: 1`, `version: 1`, `exportedAt`, `prefs`, `sessions`), pre-write schema/range/type validator (`validateBackup`), 2MB limit, atomic `localStorage` update, and full in-memory + `localStorage` rollback on failure (`assets/js/modules/screens.js`). | **PASS (Chromium headless)** — Exported JSON verified; re-import restores both `prefs` (`size`, `anim`) and `sessions` (`fl`, `dict`, `mk`); 5 invalid backup cases (malformed JSON, bad `app`, bad `version`, bad `prefs.size`, out-of-range `mk.ans`) rejected with error toast and byte-identical `localStorage` preservation. |
| **C. Toast Positioning & Viewport Non-Overlap** | Top-anchored `#toasts`, `html.chat-open` + `html.has-toasts` + `--toast-h` synchronization (`assets/js/ui/buddy.js`, `assets/js/ui/toast.js`), 3-toast cap, top-right landscape docking (`max-height: 480px`), compact landscape flashcard layout (`assets/css/components.css`, `assets/css/responsive.css`). | **PASS (Chromium headless)** — Zero overlap against `.fab`, `.bn`, `.chat`, `.chat form`, Flashcards controls, and Mocktest options across `390x844`, `768x1024`, `844x390`, `1366x768`, and all 15 viewports; `error` toast outlives `3.5s` while `success` expires cleanly. |
| **D. Listening SpeechSynthesis Lifecycle** | Removed hardcoded `setTimeout(..., 9000)` timer; implemented `SpeechSynthesisUtterance` `onend`/`onerror`, `speechSynthesis.cancel()`, monotonic `speakToken` stale-event guard, `stopSpeak()` on route leave and speed change (`assets/js/modules/screens.js`, `assets/js/app.js`). | **PASS (Mocked Web Speech API in Chromium)** — Play, natural `onend`, `onerror`, Replay stale-event rejection, speed change stop, and route-exit cancellation all pass without timer leaks. |
| **E. Dialog & Drawer Lifecycle / Focus** | `aria-modal="true"`, `closing` exit transition (`75ms`, skipped under `prefers-reduced-motion: reduce` / `anim=off`), `cancel` interception, backdrop `pointerdown` drag-out guard, nested `<dialog[open]>` scroll-lock guard, and post-close focus to `#main` on route link navigation (`assets/js/ui/dialog.js`, `assets/css/components.css`, `assets/css/layout.css`). | **PASS (Chromium headless)** — Esc restores trigger focus; drag-inside-to-backdrop does not close; nav link navigation closes sheet and lands focus cleanly on `#main`; `html.lock` cleans up; reduced motion closes immediately. |
| **F. Brand Logo & Robot Buddy Preservation** | Verified existing TOEIC SVG logo (`./assets/icons/icon.svg`), standalone transparent `.fab` Robot Buddy button, and continuous `.arm` waving animation remain intact while removing duplicate CSS `.arm` rule. | **PASS (Chromium headless + Screenshot Audit)** — Logo loads with `naturalWidth > 0` across all 15 viewports; `.arm` animation active (`wave`). |
| **G. Retained / Unwired ES Modules Repaired** | Fixed syntax error (`content.js` line 147), missing `marked` removal and object `letters` lookup (`dictionary.js`), missing `loader.js` import (`progress.js`), `senses[0]` schema alignment (`learn.js`), TTS callbacks + expanded `POS` map (`shared.js`). | **PASS (Node v22.23.5 ES Module Import)** — All 17 files in `assets/js/**` parse and resolve imports with zero syntax/export errors. *(Runtime execution of unwired modules remains `NOT TESTED` because `app.js` only mounts `screens.js`.)* |
| **H. PWA / Service Worker App Shell** | Created root `/sw.js` (`toeic-workspace-shell-v2.96.6`) caching core shell assets only (`ignoreSearch: true`), explicitly excluding `/data/` routes; registered `./sw.js` in `assets/js/app.js`; updated offline toast copy. | **PASS (Chromium headless)** — SW activates and serves offline app shell (`19` cached shell assets, `0` `/data/*` entries cached) with `setOffline(true)` reload rendering `#main h1` and offline badge. |

---

## Residual Scope & Untested Real Environments

- **Real Mobile & Screen Readers (`NOT TESTED`):** iOS Safari `100dvh`/keyboard behavior, Android Chrome Web Speech engine quirks, Firefox `document.fonts` / `<dialog>` timing, and VoiceOver/NVDA live-region announcements have not been verified on physical devices.
- **PWA Scope Choice:** `/sw.js` caches only the 19-file app shell by design (sample/mock workspace); connecting the `2,384`-word `/data/vocabulary/` shards will require an opt-in offline pack download flow rather than blind `install`-time precaching.
