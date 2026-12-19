# AUDIT REGISTER — Independent Cross-Audit & Issue Tracker

- **Updated:** 2026-12-18
- **Scope:** Consolidation of Google AI & ChatGPT independent audits against live source and read-only `data/**` inspection.
- **Local Git:** `LOCAL_GIT_UNVERIFIED` | **SW:** `toeic-workspace-shell-v2.96.18-r18`

---

## 1. Google AI vs ChatGPT Cross-Audit Comparison

| Finding | Google AI Initial | ChatGPT Audit | Verified Live Source Result | Final Status |
| :--- | :--- | :--- | :--- | :--- |
| `OFF-001..004` Data Cache & Offline | Partial / noted `sessionStorage` limits | Confirmed 30 KB limit prevented durable offline JSON & rev eviction | **CONFIRMED** — `loader.js` only cached `<30 KB` in `sessionStorage` | **PASS** (fixed via `CacheStorage` + `tw.data.revs.v1` + atomic parse + SHA-1 verifier + `server.mjs` `no-cache`) |
| `GRAM-001` Explanation Remapping | Noted `dedupe` opportunity | Confirmed letter drift / duplicate lines on shuffle | **CONFIRMED + deeper bugs caught** — missed slash groups (`B/C/D`), Vietnamese verb `thiếu`, and correlative templates (`either A or B`, `Both A and B`, etc.) | **PASS** (fixed in `shared.js` & `content.js`; 4,669 checks, 0 failures) |
| `GRAM-002` Editorial Draft / Distractor Bug | Missed in raw `data/` scan | Flagged `toeic-part5-inversion-conditionals:0` draft note | **CONFIRMED IN `grammar-overrides.js:1271-1273`** (NOT in `data/grammar/lessons.json`). Choice D was `'If'` (second valid answer) + raw author draft note | **PARTIAL** (fixed `If`→`Unless`, cleaned draft note, translated line 701 tip in runtime JS; `523` legacy `choiceExplanations` remain `NEEDS_EDITORIAL_REVIEW`) |
| `STOR-001/002` IDB & Backup Atomicity | Noted IDB lifecycle risk | Confirmed non-atomic export/restore & missing rollback | **CONFIRMED** in `store.js`, `screens.js`, `sessions.js`, `progress.js` | **PASS** (`openP` reset, single-tx export, `{ replace: true }` rollback, `validateProgressObj`, `lastMirrorError`, `onDataCacheReset`) |
| `ROAD-001` Unlinked Foundation JSONs | Noted files existed | Confirmed `alphabet-sounds`, `foundation-listening`, `foundation-reading` unreferenced | **CONFIRMED** — 3 interactive datasets unused; 5 mapping/outcome files remain metadata | **PASS** (3 interactive datasets wired into `Nền tảng PRE-A1` tab; `objective-*` mapping kept `NEEDS_PRODUCT_DECISION`) |
| `READ-001` Reading Session Loss | Not flagged | Confirmed Reading lacked persistence | **CONFIRMED** in `content.js` | **PASS** (Reading state persisted in `sessions.js`, verified in `test_storage_integrity.mjs`) |
| `REV-001` Review Audio/Phonetic Spoiler | Not flagged | Confirmed `rplay` Speak button leaked answer pre-submit | **CONFIRMED** on `fill`, `vi2en`, `def2en` | **PASS** (hidden pre-answer in `learn.js`, verified in `test_storage_integrity.mjs`) |
| `MOCK-001/002` Mock Finalize & Lazy Audio | Not flagged | Confirmed `recordQuestionReview` ran before `writeProgress` & eager audio build | **CONFIRMED** in `learn.js` | **PASS** (deferred until after write succeeds, lazy audio build, `mkTtsPlaying`, Reading `mockEligible === false` check) |
| `CONT-001` Speaking/Writing Edge Cases | Not flagged | Confirmed stale `SP.idx` in `onstop`, silent fetch errors, unsaved `WR.txt` | **CONFIRMED** in `content.js` | **PASS** (`capturedId` closure, error state flags, unsaved confirmation modal) |
| `QA-001` Test Gaps / Stale Assertions | Reported prior passes | Noted missing cold-start offline, grammar shuffle, and storage tests | **CONFIRMED** | **PASS** (added 3 suites, fixed stale `r18`/remapped/cache assumptions; `13/13` `.mjs` suites pass) |

---

## 2. Full Issue Register (Status Taxonomy)

### Fixed & Automated-Test Verified (`PASS`)
- `OFF-001`: Durable `CacheStorage` (`toeic-workspace-data-v1`) + `localStorage['tw.data.revs.v1']` — **PASS** (`test_data_cache_update.mjs`)
- `OFF-002`: Orphaned legacy `tw.cache:*` eviction when revision maps are missing — **PASS** (`test_data_cache_update.mjs`)
- `OFF-003`: Atomic text→parse→validate update before mutating RAM/CacheStorage + `QuotaExceededError` tracking — **PASS** (`test_data_cache_update.mjs`, `test_p1a.mjs`)
- `OFF-004`: `cacheModeFor()` `'default'` when manifest validated, `await syncIntegrity(j)`, byte-level `verifyCachedEntrySha1()`, `server.mjs` `Cache-Control: no-cache` for `data/*.json` — **PASS** (`test_data_cache_update.mjs`)
- `GRAM-001`: `formatExplanationHtml()` slash-group remap, correlative quote guards, `thiếu|đều` verb lookahead, `dedupeLetterLines: true` — **PASS** (`test_grammar_shuffle_explanations.mjs`: 4,669 checks)
- `STOR-001`: Single-tx `exportAllStore()`, atomic `{ replace: true }` `restoreAllStore()`, `importBackup()` rollback & hardened `validateProgressObj()` — **PASS** (`test_storage_integrity.mjs`)
- `STOR-002`: IDB `openP=null` reset on close/versionchange/blocked/error, `lastMirrorError` export, `onDataCacheReset` letterIndex reset, `foundationAns` normalization — **PASS** (`test_storage_integrity.mjs`)
- `ROAD-001`: Interactive `Nền tảng PRE-A1` tab (`alphabet-sounds.json` 26, `foundation-listening.json` 36, `foundation-reading.json` 23) — **PASS** (`test_storage_integrity.mjs`)
- `READ-001`: Reading (`RD`) session persistence in `sessions.js` — **PASS** (`test_storage_integrity.mjs`)
- `REV-001`: Pre-answer hiding of `rplay` Speak button (and phonetic on `fill`) on `fill`/`vi2en`/`def2en` — **PASS** (`test_storage_integrity.mjs`)
- `MOCK-001`: Deferred `recordQuestionReview()` after `writeProgress()`, clearing matching `p5Wrong`/`mockWrong` on right answer — **PASS** (code-verified; `test_finalization.mjs` & `test_master_task.mjs` pass)
- `MOCK-002`: Lazy `buildListeningAudioParts()`, `mkTtsPlaying` + Buddy events, Reading `mockEligible === false` in `restoreMockPool()` — **PASS** (code-verified; `test_finalization.mjs` & `test_p0.mjs` pass)
- `CONT-001`: `speakingLoad()`/`writingLoad()` error flags, `capturedId` in `speakingStart()`, unsaved `WR.txt` confirm modal — **PASS** (code-verified; `lint_applet` & `compile_applet` pass; real mic `NOT_TESTED`)
- `QA-001`: 3 new/upgraded suites + stale assertions repaired across `test_p1b.mjs`, `test_master_task.mjs`, `test_hardening_phase.mjs`, `test_finalization.mjs` — **PASS** (`13/13` `.mjs` suites exit 0)

### Read-Only Data & Editorial Backlog (`data/**` UNTOUCHED)
- `DATA-001` (**NEEDS_EDITORIAL_REVIEW**):
  - **3 normalized duplicate headword groups** in `data/vocabulary/A-Z.json`:
    1. `non-compliance-n` vs `noncompliance-n`
    2. `non-compliant-adj` vs `noncompliant-adj`
    3. `per-diem-n` (`uk: ""`, `us: "/ˌpɜːr ˈdiː.əm/"`, vi: `"phụ cấp theo ngày; tính theo ngày"`) vs `perdiem-n` (`uk: "/pər ˈdiː.əm/"`, `us: "/pər ˈdiː.əm/"`, vi: `"công tác phí theo ngày"`)
  - **Proposed migration design (not executed):** Merge each pair onto the canonical hyphenated ID (keeping a read-only alias lookup table in `progress.js` / `review-bank.js` so existing IndexedDB learner progress keyed under `perdiem-n`/`noncompliance-n`/`noncompliant-adj` is migrated cleanly without loss).
  - **`uk === us` IPA check (`441` words):** `46` match rhotic/US-vowel heuristic (`ər|ɜːr|ɑːr|ɔːr|ɪr|ʊr|er|oʊ|t̬|ɚ|ɝ`), `30` contain coda `/r/`.
  - **Cambridge Dictionary spot-check (7 rhotic + `per diem`):**
    - `per diem`: UK `/ˌpɜː ˈdaɪ.əm/` vs US `/ˌpɝː ˈdaɪ.əm/` (note: dataset currently uses `/diː.əm/` — **NEEDS_SOURCE_VERIFICATION** against secondary Oxford/Merriam-Webster sense for business Latin usage).
    - `decorum`: UK `/dɪˈkɔː.rəm/` vs US `/dɪˈkɔːr.əm/`.
    - `deplore`: UK `/dɪˈplɔː/` vs US `/dɪˈplɔːr/`.
    - `downpour`: UK `/ˈdaʊn.pɔːr/` (or `/ˈdaʊn.pɔː/`) vs US `/ˈdaʊn.pɔːr/`.
    - `quorum`: UK `/ˈkwɔː.rəm/` vs US `/ˈkwɔːr.əm/`.
    - `myriad`: UK `/ˈmɪr.i.əd/` vs US `/ˈmɪr.i.əd/` (legitimately identical).
    - `minibar`: UK `/ˈmɪn.i.bɑːr/` (or `/ˈmɪn.i.bɑː/`) vs US `/ˈmɪn.i.bɑːr/`.
    - Remaining `39` of the `46` suspect words: **NEEDS_SOURCE_VERIFICATION**.
- `DATA-002` (**NEEDS_EDITORIAL_REVIEW**): `2,454` vocab words — `1,830` missing UK IPA, `0` missing US IPA, `1,725` missing tips, `69` `idSuffixMismatch` (strict first-sense POS prefix check), `2,443/4,003` Part 5 questions missing `tip`/`tips` (`3,389` approved, `508` verified, `106` archived-duplicate).
- `DATA-003` (**NEEDS_PRODUCT_DECISION**): Reading `162` total (`28` active, `77` approved, `12` verified, `10` internal-editorial-reviewed, `22` reserve-pending-independent-review, `13` archived-reading-part5). Listening `337` total (`243` active, `94` reserve-pending-independent-review) with **`0` audio files** in `assets/listening/**` (`12` Part 1 images + `ATTRIBUTION.csv`).
- `DATA-004` (**NEEDS_PRODUCT_DECISION**): `39` unreferenced `data/vocabulary/batch-*.json` files (`batch-001.json`..`batch-040.json`, **`batch-027.json` missing**) and `5` unlinked `data/learning-path/*.json` metadata files (`foundation-reading-extended.json`, `objective-criterion-map.json`, `objective-outcomes.json`, `objective-resource-map.json`, `placement-objective-map.json`).
- `GRAM-002` (**PARTIAL**): Fixed `toeic-part5-inv-cond-q1` (`If`→`Unless` + removed draft note) and line 701 English tip in `grammar-overrides.js`. Remaining editorial backlog: `523` runtime questions with generic fallback `choiceExplanations` (preserved honestly without fabricating distractors). Note: raw `data/grammar/lessons.json` has `154` lessons / `770` `questions` (`exercises`/`quiz` legacy structure); runtime overrides produce `667` active quiz questions.

### Pending Decisions / Real-Device Checks
- `A11Y-001`: **NEEDS_PRODUCT_DECISION** — Viewport zoom policy (WCAG 1.4.4). See `docs/reports/DECISION_LOG.md`.
- `MOB-001`: **NOT_TESTED** — Physical iOS Safari / Android Chrome cold-start PWA offline, quota eviction, TalkBack/VoiceOver, and live microphone recording.
- `GIT-001`: **BLOCKED** — `LOCAL_GIT_UNVERIFIED` / `NO_GITHUB_WORKFLOWS` inside `/app/applet`.
