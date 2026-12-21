# AUDIT REGISTER — Independent Cross-Audit, Final Acceptance & Phase 2 Pilot Tracker

- **Updated:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`main` untouched)
- **External Commit Lineage:**
  - `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` (P0–P2 remediation, `qa/lint.mjs`, `qa.yml`, SW `r19`)
  - `b34dc49e8766876df202052e882e5b21ab44af2e` (`bun.lock` sync repair) → **Run #2 (`50722538042`) SUCCESS**
  - `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` (Phase 1 docs & read-only audit) → **Run #3 (`50725608804`) SUCCESS** (`https://github.com/vuphuc1996/Toeic/actions/runs/50725608804`)
- **SW Version:** `toeic-workspace-shell-v2.96.18-r19` (unchanged) | **Data Cache:** `toeic-workspace-data-v1`
- **Overall P0–P2 Status:** **AUTOMATED_CI_PASSED — PARTIAL_NOT_100%_COMPLETE** (`MOB-001` real-device testing remains `NOT_TESTED`)
- **Phase 1.1 & Phase 2 Local Workspace Status:** `NOT_COMMITTED_OR_PUSHED` (no `.git`/GitHub API in `/app/applet`)

---

## 1. Cross-Audit & Remediation Status

| Finding | Verified Source Result | Automated Status | Real-Device / Completion Status |
| :--- | :--- | :--- | :--- |
| `OFF-001..004` Data Cache, Quota & Offline | Durable `CacheStorage` + `uncachedPaths`/`lastQuotaFlag` + `network_uncached`/`memory_only` badges + `[data-cache-quota-alert="1"]` + on-demand `verifyAllCachedSha1()` (`DEC-007`) | **PASS** (`test_data_cache_update.mjs` `6/6`, Run #3) | `PARTIAL` — pending `MOB-001` real-device quota eviction |
| `GRAM-001` Explanation Remapping | Slash groups (`B/C/D`), Vietnamese verb `thiếu`, correlative quotes, `dedupeLetterLines: true` | **PASS** (`test_grammar_shuffle_explanations.mjs`: `4,669` checks + `480` pilot 24-perm checks) | `COMPLETE_AUTOMATED` |
| `GRAM-002` Grammar Explanations & Overrides | Phase 1 read-only baseline: `523` generic fallback Qs (`3` English-only). **Phase 2 Pilot (local):** `20` curated Vietnamese entries added to `assets/js/modules/grammar-overrides.js` (`3` English-only + `17` representative across all 7 categories); remaining fallback dropped `523 → 503`. | **PASS (local pilot 20/20)** — `480` permutation checks, `0` hardcoded letters | `PARTIAL` (`503` remain + `20` need human editorial sign-off; not pushed yet) |
| `STOR-001/002` IDB & Backup Rollback | Strict `tw.prefs.v1` write inside `importBackup()` `try` + full rollback of IDB/prefs/progress/session mirrors + explicit failure toast | **PASS** (`test_storage_integrity.mjs` Tests `1`, `2`, `6`, Run #3) | `COMPLETE_AUTOMATED` |
| `ROAD-001` Foundation PRE-A1 Datasets | `alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json` wired into `Nền tảng PRE-A1` tab | **PASS** (`test_storage_integrity.mjs` Test `4`, Run #3) | `COMPLETE_AUTOMATED` |
| `READ-001` Reading Session Loss | Reading session state persisted in `sessions.js` | **PASS** (`test_storage_integrity.mjs` Test `5`, Run #3) | `COMPLETE_AUTOMATED` |
| `REV-001` Review Pre-Answer Audio Leak | `rplay` Speak button (and phonetic on `fill`) hidden pre-answer on `fill`/`vi2en`/`def2en` | **PASS** (`test_storage_integrity.mjs` Test `3`, Run #3) | `COMPLETE_AUTOMATED` |
| `MOCK-001` Review Bank ↔ Progress Consistency | Async Progress-first `evaluateReviewAnswer()` + `reviewNext()` `return await` fix + `ok`-gated `persistProgress()` + `finalizeMock()` Progress-first | **PASS** (`test_storage_integrity.mjs` Test `7`, `test_srs_classification.mjs` `21/21`, `test_quality_corrections.mjs`, Run #3) | `COMPLETE_AUTOMATED` |
| `MOCK-002` Mock Test Listening TTS | Decoupled `pauseSpeak()`/`resumeSpeak()`, Part 3/4 dialogue dedup + replay button, Part 1/2 order, route-leave stop, `[data-mk-tts-err="1"]` | **PASS (simulated API, Run #3)** | `PARTIAL` — pending `MOB-001` hardware TTS voices |
| `CONT-001` Speaking/Writing Edge Cases | Fetch error flags, `capturedId` closure, unsaved `WR.txt` modal | **PASS (static/automated, Run #3)** | `PARTIAL` — pending `MOB-001` hardware mic recording |
| `QA-001` / `CI-001` Lint, `bun.lock` & GitHub Actions | `qa/lint.mjs` (`0/0`), `bun.lock` synced (`playwright@1.66.1`, Express removed), `.github/workflows/qa.yml` targeting `candidate` (`--frozen-lockfile`) | **PASS** (Run #2 `50722538042` & **Run #3 `50725608804`** SUCCESS) | `COMPLETE_AT_21D9EF5` (Run #4 pending push of Phase 2) |

---

## 2. Content & Data Backlog Status (`data/**` & `assets/listening/**` UNTOUCHED)

| ID | Verified Summary | Severity | Issue/Decision Status | Verification Status | Completion Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GRAM-002` (Pilot 20) | All `3` English-only + `17` representative items curated in `assets/js/modules/grammar-overrides.js` (zero edit to `data/grammar/lessons.json`) | **P2** | `NEEDS_EDITORIAL_SIGN_OFF` | `AUTOMATED_PASS_LOCAL` (`480` perm checks) | `PILOT_LOCAL_NOT_PUSHED` |
| `GRAM-002` (Remaining 503) | `503/667` runtime questions still emit generic fallback `choiceExplanations` (original Phase 1 inventory preserved in `GRAM002_EDITORIAL_REVIEW.json`) | **P2** | `NEEDS_EDITORIAL_REVIEW` | `AUDITED_READ_ONLY` | `NOT_STARTED` |
| `DATA-001` | `3` normalized duplicate vocab headword groups + `441` `uk === us` (`46` suspect rhotic/US-vowel, `27` strict coda-`r`, `7` prior spot-checked, `39` unverified) | **P2** | `NEEDS_EDITORIAL_REVIEW` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-002` | `1,830` missing UK IPA, `0` missing US IPA, `1,725` missing vocab `tips`, `7` genuine single-POS `idSuffixMismatch` (`195` shorthand/compound/multi-POS), `2,443/4,003` Part 5 missing tips (`2,441` approved + `2` archived-duplicate) | **P2 / P3** | `NEEDS_EDITORIAL_REVIEW` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-003` | Listening `337` (`243` active, `94` reserve, `0` real audio files; `12` `.jpg` + `ATTRIBUTION.csv`). Reading `162` (`127` usable after filtering `13` archived + `22` reserve) | **P2** | `NEEDS_PRODUCT_DECISION` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-004` | `39/39` `batch-*.json` in `manifest.json` (`0` runtime JS refs, `0` missing words from `A–Z.json`; `batch-027.json` absent). `5/5` unlinked `learning-path/*.json` in `manifest.json` (`0` runtime JS refs) | **P3** | `NEEDS_PRODUCT_DECISION` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `A11Y-001` | Viewport zoom policy (WCAG 1.4.4) | **P2** | `NEEDS_PRODUCT_DECISION` | `CODE_INSPECTED` | `OPEN` |
| `MOB-001` | 5 real-device checks: iOS Safari, Android Chrome, VoiceOver/TalkBack, hardware TTS, live Speaking microphone | **P1** | `OPEN_ACCEPTANCE_GATE` | `NOT_TESTED` | `NOT_STARTED` |
