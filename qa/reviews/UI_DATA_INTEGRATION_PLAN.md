# UI ↔ Data Integration Plan

**Current State Verified:**  
- `assets/js/app.js` imports **only** `./modules/screens.js`, `router.js`, and `ui/{icons,util,toast,dialog,buddy}.js`.  
- All 15 screens in `screens.js` run on compact in-memory sample fixtures (`W`, `Q`, `GR`, `STG`, `LIS`) persisted in `localStorage` (`tw.prefs.v1`, `tw.sess.v1`).  
- The underlying data/storage modules (`assets/js/data/{loader,progress,store}.js` and `assets/js/modules/{dictionary,learn,content,sessions,shared}.js`) already exist, now parse/resolve cleanly as ES modules, and talk to `/data/**` + IndexedDB (`toeic-vocabulary-phase1`, object store `workspace`). However, they remain **unwired** until data remediation and staged cutover.

---

## Architecture Principles

1. **Preserve Static Zero-Build Architecture:** Pure ES modules under `assets/js/`, no bundler/Node backend/external APIs required.
2. **Respect Schema Contracts Found in Data Audit:**
   - Read `Object.keys(manifest.letters || {})` when indexing shards (`letters` is a map, not an array).
   - Read `senses[0].meaning_vi`, `senses[0].definition_en`, `senses[0].pos` (normalized via `POS_ALIAS`: `noun -> n`, `verb -> v`, `adjective -> adj`, `preposition -> prep`), and `phonetic.us`.
   - Hide `definition_en` when `definition_en.trim() === meaning_vi.trim()` until the 197 TOEIC + 100 IELTS definitions are backfilled.
   - Read Grammar exercises from `lesson.questions` (all 154 lessons) with fallback to legacy `lesson.exercises` (58 lessons).
   - Filter Practice/Mock/Listening/Reading pools by `editorialStatus !== 'reserve-pending-independent-review'` and `mockEligible !== false`, deduplicating `p5-sc-1251..1350` until cleaned.
3. **Keep Service Worker Shell Light:** Do NOT blindly precache all 2,384 words/reading/listening JSONs in `sw.js` `install`; provide an explicit user-triggered "Tải gói dữ liệu ngoại tuyến" action in `Quản lý dữ liệu` (`#/data`).

---

## Phased Cutover Sequence

| Phase | Target Modules / Routes | Integration Steps |
| :--- | :--- | :--- |
| **Phase A: Progress & Backup Unification** | `data/store.js`, `data/progress.js`, `screens.js` (`#/data`, `#/settings`) | Keep `localStorage` for lightweight UI prefs + instant boot; sync IndexedDB (`tw.progress.v1`, `tw.sessions.v1`) cleanly with Data Backup export/import (`version: 2` forward-compatible schema adding optional `progress` payload alongside `prefs` + `sessions`). |
| **Phase B: Dictionary & Word Detail (`#/dictionary`, `#/word`)** | `modules/dictionary.js`, `data/loader.js` | Lazy-load `manifest.json` + `categories.json`; fetch `vocabulary/[A-Z].json` on demand per letter/search/topic filter with normalized POS badges and clean empty/loading states (`sk` skeleton). Link `related-terms.json` cross-references cleanly on `#/word`. |
| **Phase C: Flashcards & Spaced Repetition (`#/flashcards`, `#/review`, `#/dashboard`)** | `modules/learn.js`, `data/progress.js` | Wire 10-card Flashcard sessions (`flashcardsPool`) and Leitner due-queue Review (`reviewQueue`) back to IndexedDB `recordAnswer` / `markSeen` / `logMinutes`, replacing static Dashboard counters (`645`, `138 phút`, `24 từ đến hạn`) with real computed `stats(progress)` plus live Chart/Ring SVG values. |
| **Phase D: Grammar, Reading, Listening, Practice & Mock Test** | `modules/content.js`, `modules/sessions.js`, `screens.js` | Connect `#/grammar` (154 lessons + `questions`), `#/listening` (335 items + 12 Part 1 images + `SpeechSynthesis` playback with stale-token protection), `#/reading` (162 Part 5/6/7 items), `#/mocktest` (curated verified subset of `part5-sentence-completion.json` + Reading/Listening after `DATA-001..003` fixes), `#/roadmap` (`learning-path/*.json` + diagnostic), and `#/speaking` + `#/writing` (`ielts/*.json` bridge once IELTS definitions are fixed). |
| **Phase E: Offline Data Pack (Opt-In)** | `sw.js`, `#/data` | Add opt-in Cache Storage population (`toeic-workspace-data-v...`) triggered from `#/data` so users on metered mobile connections control full corpus offline caching. |
