# AUDIT REGISTER — Independent Cross-Audit & Final Acceptance Tracker

- **Updated:** `2026-12-21T04:01:10+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate`
- **Commits:** P0–P2 implementation `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` → `bun.lock` CI repair `b34dc49e8766876df202052e882e5b21ab44af2e`
- **GitHub Actions:** **Run #2 (`50722538042`) — SUCCESS** (external GitHub verification reference)
- **SW Version:** `toeic-workspace-shell-v2.96.18-r19` | **Data Cache:** `toeic-workspace-data-v1`
- **Overall P0–P2 Status:** **AUTOMATED_CI_PASSED — NOT_100%_COMPLETE** (`MOB-001` real-device testing remains `NOT_TESTED`)

---

## 1. Cross-Audit & Remediation Status

| Finding | Verified Source Result | Automated Status | Real-Device / Final Status |
| :--- | :--- | :--- | :--- |
| `OFF-001..004` Data Cache, Quota & Offline | Durable `CacheStorage` + `uncachedPaths`/`lastQuotaFlag` + `network_uncached`/`memory_only` badges + `[data-cache-quota-alert="1"]` + on-demand `verifyAllCachedSha1()` (`DEC-007`) | **PASS** (`test_data_cache_update.mjs` `6/6`) | Pending `MOB-001` real-device quota eviction |
| `GRAM-001` Explanation Remapping | Slash groups (`B/C/D`), Vietnamese verb `thiếu`, correlative quotes, `dedupeLetterLines: true` | **PASS** (`test_grammar_shuffle_explanations.mjs`: `4,669` checks) | **PASS** (automated) |
| `GRAM-002` Grammar Explanations & Overrides | `toeic-part5-inv-cond-q1` (`If`→`Unless`) & line 701 tip fixed earlier; **Phase 1 read-only audit confirmed `523` runtime questions (`135` lessons) still use generic fallback `choiceExplanations` (`3` English-only rationales)** | **PARTIAL** | **`NEEDS_EDITORIAL_REVIEW`** (see `GRAM002_EDITORIAL_REVIEW.json`) |
| `STOR-001/002` IDB & Backup Rollback | Strict `tw.prefs.v1` write inside `importBackup()` `try` + full rollback of IDB/prefs/progress/session mirrors + explicit failure toast | **PASS** (`test_storage_integrity.mjs` Tests `1`, `2`, `6`) | **PASS** (automated) |
| `ROAD-001` Foundation PRE-A1 Datasets | `alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json` wired into `Nền tảng PRE-A1` tab | **PASS** (`test_storage_integrity.mjs` Test `4`) | **PASS** (automated) |
| `READ-001` Reading Session Loss | Reading session state persisted in `sessions.js` | **PASS** (`test_storage_integrity.mjs` Test `5`) | **PASS** (automated) |
| `REV-001` Review Pre-Answer Audio Leak | `rplay` Speak button (and phonetic on `fill`) hidden pre-answer on `fill`/`vi2en`/`def2en` | **PASS** (`test_storage_integrity.mjs` Test `3`) | **PASS** (automated) |
| `MOCK-001` Review Bank ↔ Progress Consistency | Async Progress-first `evaluateReviewAnswer()` + `reviewNext()` `return await` fix + `ok`-gated `persistProgress()` + `finalizeMock()` Progress-first | **PASS** (`test_storage_integrity.mjs` Test `7`, `test_srs_classification.mjs` `21/21`, `test_quality_corrections.mjs`) | **PASS** (automated) |
| `MOCK-002` Mock Test Listening TTS | Decoupled `pauseSpeak()`/`resumeSpeak()`, Part 3/4 dialogue dedup + replay button, Part 1/2 order, route-leave stop, `[data-mk-tts-err="1"]` | **PASS (simulated API)** (`test_storage_integrity.mjs` Test `8`) | Pending `MOB-001` real-device TTS voices |
| `CONT-001` Speaking/Writing Edge Cases | Fetch error flags, `capturedId` closure, unsaved `WR.txt` modal | **PASS** (static/automated) | Pending `MOB-001` hardware mic recording |
| `QA-001` / `CI-001` Lint, `bun.lock` & GitHub Actions | `qa/lint.mjs` (`0/0`), `bun.lock` synced (`playwright@1.66.1`, Express removed), `.github/workflows/qa.yml` targeting `candidate` (`--frozen-lockfile`) | **PASS** (`Run #2 / 50722538042` SUCCESS) | **PASS** (CI verified externally) |

---

## 2. Phase 1 Read-Only Content & Data Backlog (`data/**` & `assets/listening/**` UNTOUCHED)

| ID | Summary (Verified Read-Only Against Live Files) | Severity | Status |
| :--- | :--- | :--- | :--- |
| `GRAM-002` | `523/667` runtime questions (`135/154` lessons) use generic fallback `choiceExplanations` (`378` from `lessons.json#questions[]`, `145` from `lessons.json#exercises[]`). `0` invalid `answerIndex`, `0` duplicate choices, `0` duplicate stems, `0` rationales `<30` chars. **`3` English-only rationales** (`verb-patterns-toeic-ex-3`, `toeic-wish-would-rather-it-is-time:1`, `toeic-perfect-participle-having-v3:3`). | **P2** | `NEEDS_EDITORIAL_REVIEW` |
| `DATA-001` | `3` normalized duplicate vocab headword groups (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`) + `441` `uk === us` words (`46` rhotic/US-vowel heuristic, `27` strict coda-`r`; `7` spot-checked previously, **`39` unverified**). | **P2** | `NEEDS_EDITORIAL_REVIEW` |
| `DATA-002` | `1,830` missing UK IPA, `0` missing US IPA, `1,725` missing vocab `tips`, **`7` genuine single-POS `idSuffixMismatch`** (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`; `195` others are shorthand `-a`, compound `-nv`/`-vn`/`-nadj`, or match a secondary sense POS), `2,443/4,003` Part 5 missing tips (`2,441` approved + `2` archived-duplicate). | **P2 / P3** | `NEEDS_EDITORIAL_REVIEW` |
| `DATA-003` | Listening `337` (`243` active, `94` reserve-pending-independent-review; `0` real MP3/WAV/OGG/M4A files in `assets/listening/**`, `12` `.jpg` + `ATTRIBUTION.csv`). Reading `162` (`127` usable after filtering `13` archived + `22` reserve: `28` unset, `77` approved, `12` verified, `10` internal-editorial-reviewed). | **P2** | `NEEDS_PRODUCT_DECISION` |
| `DATA-004` | All **`39`** `data/vocabulary/batch-*.json` files are referenced in `data/manifest.json` (`0` in runtime JS) with **`0` words missing from `A–Z.json`** (historical provenance snapshots; `batch-027.json` absent from numbering). **`5`** `learning-path/*.json` files are listed in `manifest.json` (`0` in runtime JS): `foundation-reading-extended.json` (`13` passages) + `4` objective/placement mapping metadata files. | **P3** | `NEEDS_PRODUCT_DECISION` |
| `A11Y-001` | Viewport zoom policy (WCAG 1.4.4). | **P2** | `NEEDS_PRODUCT_DECISION` |
| `MOB-001` | Real-device iOS Safari / Android Chrome PWA cold-start offline, quota eviction, TTS voices, VoiceOver/TalkBack, hardware mic recording. | **P1** | `NOT_TESTED` |
