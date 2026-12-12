# Changed Files Log — Takeover Stabilization Batch

**Note:** Because `.git` is not present in `/app/applet`, this log enumerates every modified and newly added file on disk from the takeover task.  
**Protected Paths Confirmed Untouched:** `/data/**`, `/assets/listening/**`, `/qa/run_qa.py`, `/qa/report.json`, `/qa/REPORT.md`, `/qa/screenshots/*`.

---

## 1. Modified Production Source Files

| File Path | Summary of Changes |
| :--- | :--- |
| `assets/js/app.js` | Stops Listening TTS (`stopSpeak()`) on route navigation away from `#/listening`; clarifies offline toast wording for shell + local sample scope; registers root `./sw.js`. |
| `assets/js/router.js` | Adds `prompting` re-entry lock around async interruption modal so Save & Exit transitions cleanly and never stacks duplicate dialogs. |
| `assets/js/modules/screens.js` | Implements explicit session state machine (`idle`/`active`/`paused`/`saved`/`completed`) with legacy normalization (`normSess`), timestamps, immediate persistence, Pause/Resume toggles, and `touchMk` completed guard; builds symmetrical backup export/import with pre-write schema validation, 2MB cap, DOM-attached download anchor, and atomic `localStorage` rollback; replaces 9s Listening timeout with real `SpeechSynthesisUtterance` `onend`/`onerror` lifecycle + monotonic `speakToken` guard and exported `stopSpeak()`. |
| `assets/js/ui/dialog.js` | Adds `aria-modal="true"`, reduced-motion-aware `closing` exit transition (`75ms`), `cancel` interception, backdrop `pointerdown` drag-out safety, nested `<dialog[open]>` `html.lock` guard, and focus move to `#main` when closing via navigation link (`navigated`) while restoring trigger focus otherwise. |
| `assets/js/ui/buddy.js` | Synchronizes `html.chat-open` root class on `syncBuddy()`, `openBuddy()`, and `shut()` so toast layout coordinates cleanly with open chat panel. |
| `assets/js/ui/toast.js` | Caps simultaneous visible toasts at 3; maintains `html.has-toasts` class and `--toast-h` CSS variable via `syncToastSpace()`. |
| `assets/css/components.css` | Repositions `#toasts` to top edge, coordinates desktop/tablet/mobile placement with `html.chat-open` and `html.has-toasts`, adds top-right docking for short landscape screens (`max-height: 480px`), adds `.dlg`/`.sheet`/`.drawer` `.closing` exit transitions, and removes duplicate `.arm` rule while preserving continuous waving SVG animation. |
| `assets/css/layout.css` | Enforces `html.lock, html.lock body { overflow: hidden }` scroll lock cleanly across desktop and mobile engines. |
| `assets/css/responsive.css` | Adjusts `max-height: 480px` bottom/top padding, compact `.page-h` margin, and compact `.fc` height so Flashcards/Mock Test fit landscape phones cleanly without overlapping fixed top toasts. |
| `assets/js/modules/content.js` | Fixes missing `).join('')` syntax error at line 147 (`reading` `it.documents.map`), removes estimated `lTimer` in favor of `speakWord` callbacks, and replaces stale hardcoded lesson counts (`58`) with dynamic counts. |
| `assets/js/modules/dictionary.js` | Removes nonexistent `marked` import, handles object `manifest.letters` map (`Object.keys`), removes broken `manifest` global reference, adds `POS_ALIAS` normalization, and removes hardcoded `1.573`. |
| `assets/js/modules/learn.js` | Aligns word card/flashcard fields with `senses[0].meaning_vi`, `senses[0].definition_en`, and `phonetic.us`; removes dead variables/hardcoded `1.573`. |
| `assets/js/modules/shared.js` | Upgrades `speakWord` with `onDone`/`onErr` callbacks and stale-token cancellation; expands `POS` label lookup (`noun`, `verb`, `adjective`, `adverb`, `prep`, `preposition`, `conj`). |
| `assets/js/data/progress.js` | Imports missing `manifest` and `letterWords` from `./loader.js` and supports object-keyed `manifest.letters`. |

---

## 2. Newly Created Files

| File Path | Purpose |
| :--- | :--- |
| `sw.js` | Minimal PWA Service Worker (`toeic-workspace-shell-v2.96.6`) precaching the 19-file core app shell only (`ignoreSearch: true`), explicitly bypassing `/data/` routes and legacy `/qa/` routes. |
| `qa/reviews/run_takeover_qa.mjs` | Self-contained Node Playwright QA verification script (15 viewports × 15 routes, Items A–H, screenshots, and JSON report). |
| `qa/reviews/qa_report.json` | Machine-readable output from `run_takeover_qa.mjs`. |
| `qa/reviews/screenshots/*.png` | Visual verification captures (`dashboard` and `chat-toast` checks across representative viewports). |
| `qa/reviews/STABILIZATION_REVIEW.md` | Takeover UI stabilization summary & verification boundaries. |
| `qa/reviews/STABILIZATION_ISSUES.json` | Machine-readable UI stabilization issue ledger. |
| `qa/reviews/DATA_AUDIT_REPORT.md` | Read-only audit report of `/data/**` and `/assets/listening/**`. |
| `qa/reviews/DATA_ISSUES.json` | Machine-readable data anomaly inventory (`DATA-001`..`DATA-011`). |
| `qa/reviews/UI_DATA_INTEGRATION_PLAN.md` | Staged cutover blueprint connecting the UI shell to `/data/**` and IndexedDB. |
| `qa/reviews/CHANGED_FILES.md` | This file. |
