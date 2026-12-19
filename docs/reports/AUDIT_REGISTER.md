# AUDIT REGISTER — Independent Cross-Audit & Issue Tracker

- **Updated:** `2026-12-19T08:04:35+00:00`
- **Git Status:** `LOCAL_GIT_UNVERIFIED` | `NOT_COMMITTED` | `NOT_PUSHED` | `BASELINE_REFERENCE: 44e8b7197057dbd246f92b4a2659ebe33d001562`
- **SW Version:** `toeic-workspace-shell-v2.96.18-r19` | **Data Cache:** `toeic-workspace-data-v1`
- **Scope:** Option 1 remediation of P0–P2 items on `/app/applet`, verified with static lint + Playwright QA without altering `data/**` or `assets/listening/**`.

---

## 1. Google AI vs ChatGPT Cross-Audit & Remediation Status

| Finding | Google AI Initial | ChatGPT Audit | Verified Live Source Result | Final Status |
| :--- | :--- | :--- | :--- | :--- |
| `OFF-001..004` Data Cache, Quota & Offline | Partial / noted `sessionStorage` limits | Confirmed 30 KB limit + quota failure under-reporting + SHA-1 check | **CONFIRMED** — `writeDurableCache()` now tracks `uncachedPaths`/`lastQuotaFlag`, surfaces `network_uncached`/`memory_only` badges + `[data-cache-quota-alert="1"]` on `#/data`, and runs on-demand `verifyAllCachedSha1()` diagnostic (`DEC-007`) | **PASS** (`test_data_cache_update.mjs` `6/6`, incl. QuotaExceededError & Flashcards cold-start offline) |
| `GRAM-001` Explanation Remapping | Noted `dedupe` opportunity | Confirmed letter drift / duplicate lines on shuffle | **CONFIRMED + deeper bugs caught** — slash groups (`B/C/D`), Vietnamese verb `thiếu`, correlative templates | **PASS** (`test_grammar_shuffle_explanations.mjs`: `4,669` checks, `0` failures) |
| `GRAM-002` Editorial Draft / Distractor Bug | Missed in raw `data/` scan | Flagged `toeic-part5-inversion-conditionals:0` draft note | **CONFIRMED IN `grammar-overrides.js:1271-1273`** (fixed `If`→`Unless`, draft note cleaned, line 701 tip translated) | **PARTIAL** (`523` legacy `choiceExplanations` remain `NEEDS_EDITORIAL_REVIEW`) |
| `STOR-001/002` IDB & Backup Rollback | Noted IDB lifecycle risk | Confirmed non-atomic restore & untested post-IDB rollback | **CONFIRMED + BUG CAUGHT** — `save()` silently swallowed `localStorage.setItem` throws inside `importBackup()`, skipping rollback and wiping `unrelated.meta.v1`. Fixed via strict `localStorage.setItem('tw.prefs.v1', ...)` inside `try` + snapshot/restore of `tw.sessions.mirror.v1`, `tw.sessions.pending.v1`, `tw.sess.v1` + explicit rollback-failure toast | **PASS** (`test_storage_integrity.mjs` Test `6_stor001_real_import_backup_rollback`) |
| `ROAD-001` Unlinked Foundation JSONs | Noted files existed | Confirmed 3 interactive foundation datasets unused | **CONFIRMED** — wired into `Nền tảng PRE-A1` tab; 5 metadata files remain `NEEDS_PRODUCT_DECISION` | **PASS** (`test_storage_integrity.mjs` Test `4`) |
| `READ-001` Reading Session Loss | Not flagged | Confirmed Reading lacked persistence | **CONFIRMED** in `content.js` | **PASS** (`test_storage_integrity.mjs` Test `5`) |
| `REV-001` Review Audio/Phonetic Spoiler | Not flagged | Confirmed `rplay` Speak button leaked answer pre-submit | **CONFIRMED** on `fill`, `vi2en`, `def2en` | **PASS** (`test_storage_integrity.mjs` Test `3`) |
| `MOCK-001` Review Bank ↔ Progress Consistency | Not flagged | Confirmed Review Bank could diverge from Progress on IDB write failure | **CONFIRMED + BUG CAUGHT** — `evaluateReviewAnswer()` converted to `async` with double-click guard, writing `writeProgress(nextProgress)` *before* mutating `ctx.progress`, clearing `p5Wrong`/`mockWrong`, committing Review Bank, or setting `r.answered`. Also caught missing `return await` in `reviewNext()` (via `test_srs_classification.mjs:313`) and gated `rnext` `persistProgress()` on `ok` | **PASS** (`test_storage_integrity.mjs` Test `7` + `test_srs_classification.mjs` `21/21` + `test_quality_corrections.mjs`) |
| `MOCK-002` Mock Test Listening TTS | Not flagged | Confirmed timer coupling & repeated Part 3/4 dialogue/directions | **CONFIRMED** — real `pauseSpeak()`/`resumeSpeak()` decoupled from exam timer; Part 3/4 skips repeated Directions/Example/Dialogue on consecutive questions in same conversation with `"↻ Phát lại hội thoại"` (`mreplayctx`); Part 1 unshuffled & Part 2 perm audio order preserved; stops on move/route leave; surfaces `[data-mk-tts-err="1"]` on unsupported TTS | **PASS (simulated API)** (`test_storage_integrity.mjs` Test `8`); real-device hardware TTS `NOT_TESTED` |
| `CONT-001` Speaking/Writing Edge Cases | Not flagged | Confirmed stale `SP.idx` in `onstop`, silent fetch errors, unsaved `WR.txt` | **CONFIRMED** in `content.js` | **PASS** (code-verified + `compile_applet`/`lint_applet`); live mic `NOT_TESTED` |
| `QA-001` / `CI-001` QA, Lint & CI Separation | Reported prior passes | Noted missing real lint, missing CI workflow, syntax conflated with lint | **CONFIRMED** — added zero-dependency `qa/lint.mjs` (`npm run lint`), kept `npm run build` as syntax check, added `.github/workflows/qa.yml` targeting `candidate` only (`DEC-008`) | **PASS locally** (`build`, `lint`, `run_qa.mjs` `28/28`, `13/13` `.mjs` suites); GitHub Actions run `NOT_EXECUTED` |

---

## 2. Detailed Issue Register (Status Taxonomy)

### Fixed & Automated-Test Verified (`PASS`)
- `OFF-001`: Durable `CacheStorage` (`toeic-workspace-data-v1`) + `localStorage['tw.data.revs.v1']` — **PASS** (`test_data_cache_update.mjs`)
- `OFF-002`: Orphaned legacy `tw.cache:*` eviction when revision maps are missing — **PASS** (`test_data_cache_update.mjs`)
- `OFF-003`: Atomic text→parse→validate update + honest `QuotaExceededError` tracking (`uncachedPaths`, `network_uncached`, `memory_only`, `#/data` warning alert) + Flashcards cold-start offline — **PASS** (`test_data_cache_update.mjs` `6/6`, `test_p1a.mjs`)
- `OFF-004`: `cacheModeFor()` `'default'` when manifest validated, `await syncIntegrity(j)`, on-demand `verifyAllCachedSha1()` diagnostic (`#/data`), `server.mjs` `Cache-Control: no-cache` for `data/*.json` — **PASS** (`test_data_cache_update.mjs`)
- `GRAM-001`: `formatExplanationHtml()` slash-group remap, correlative quote guards, `thiếu|đều` verb lookahead, `dedupeLetterLines: true` — **PASS** (`test_grammar_shuffle_explanations.mjs`: `4,669` checks)
- `STOR-001`: Single-tx `exportAllStore()`, atomic `{ replace: true }` `restoreAllStore()`, strict `tw.prefs.v1` persistence inside `importBackup()` so post-IDB failure triggers full rollback (IDB keys/values/unrelated key, progress, sessions, prefs, `tw.sessions.mirror.v1`, `tw.sessions.pending.v1`, `tw.sess.v1`, `ctx.progress`) + explicit rollback-failure warning — **PASS** (`test_storage_integrity.mjs` Tests `1`, `2`, `6`)
- `STOR-002`: IDB `openP=null` reset on close/versionchange/blocked/error, `lastMirrorError` export, `onDataCacheReset` letterIndex reset, `foundationAns` normalization — **PASS** (`test_storage_integrity.mjs`)
- `ROAD-001`: Interactive `Nền tảng PRE-A1` tab (`alphabet-sounds.json` 26, `foundation-listening.json` 36, `foundation-reading.json` 23) — **PASS** (`test_storage_integrity.mjs`)
- `READ-001`: Reading (`RD`) session persistence in `sessions.js` — **PASS** (`test_storage_integrity.mjs`)
- `REV-001`: Pre-answer hiding of `rplay` Speak button (and phonetic on `fill`) on `fill`/`vi2en`/`def2en` — **PASS** (`test_storage_integrity.mjs`)
- `MOCK-001`: Authoritative Progress-first async `evaluateReviewAnswer()` (double-click guard, safe retry on IDB failure, zero duplicate Review Bank entries, recovered SRS never counted as independent), `await` fix in `reviewNext()`, `ok`-gated `persistProgress()` in `rnext`, and `finalizeMock()` Progress-first — **PASS** (`test_storage_integrity.mjs` Test `7`, `test_srs_classification.mjs` `21/21`, `test_quality_corrections.mjs`, `test_master_task.mjs`)
- `MOCK-002`: Decoupled Mock Test TTS `pauseSpeak()`/`resumeSpeak()` vs exam timer, Part 3/4 conversation dedup + `"↻ Phát lại hội thoại"` (`mreplayctx`), Part 1 unshuffled / Part 2 perm audio order verified via drained utterance spy, stop on move/route leave, honest `[data-mk-tts-err="1"]` on unsupported TTS — **PASS (simulated API)** (`test_storage_integrity.mjs` Test `8`); real-device audio `NOT_TESTED`
- `QA-001` / `CI-001`: `qa/lint.mjs` (`0` errors, `0` warnings; `npm run lint` separated from `npm run build` syntax check), `.github/workflows/qa.yml` targeting `candidate` only, SW bumped to `r19` (`test_master_task.mjs` updated), `run_qa.mjs` (`28/28`) & `13/13` `.mjs` suites pass — **PASS locally** (remote GitHub Actions `NOT_EXECUTED`)

### Read-Only Data & Editorial Backlog (`data/**` UNTOUCHED)
- `DATA-001` (**NEEDS_EDITORIAL_REVIEW**): `3` normalized duplicate headword groups in `data/vocabulary/A-Z.json` (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`); `441` `uk === us` words (`46` rhotic/US-vowel heuristic, `30` coda `/r/`; `7` spot-checked previously, `39` pending verification).
- `DATA-002` (**NEEDS_EDITORIAL_REVIEW**): `2,454` vocab words (`1,830` missing UK IPA, `0` missing US IPA, `1,725` missing tips, `69` `idSuffixMismatch`), `2,443/4,003` Part 5 missing `tip`/`tips`.
- `DATA-003` (**NEEDS_PRODUCT_DECISION**): Reading `162` total (`28` active), Listening `337` total (`243` active, `0` real MP3/WAV/OGG/M4A files in `assets/listening/**`).
- `DATA-004` (**NEEDS_PRODUCT_DECISION**): `39` unreferenced `data/vocabulary/batch-*.json` (`batch-027.json` missing) and `5` unlinked `data/learning-path/*.json` metadata files.
- `GRAM-002` (**PARTIAL**): Fixed `toeic-part5-inv-cond-q1` and line 701 tip in `grammar-overrides.js`; `523` runtime questions remain generic fallback `choiceExplanations`.

### Pending Decisions / Unverified Checks
- `A11Y-001`: **NEEDS_PRODUCT_DECISION** — Viewport zoom policy (WCAG 1.4.4).
- `MOB-001`: **NOT_TESTED** — Physical iOS Safari / Android Chrome PWA cold-start offline, quota eviction, native VoiceOver/TalkBack, hardware TTS voices, and live microphone recording.
- `CI-001` (remote): **NOT_EXECUTED** — `.github/workflows/qa.yml` has not run on GitHub Actions yet.
- `GIT-001`: **BLOCKED** — `LOCAL_GIT_UNVERIFIED` / `NOT_COMMITTED` / `NOT_PUSHED` inside `/app/applet`.
