# AUDIT REGISTER — Independent Cross-Audit, Remote Reconciliation & Phase 2.1 Review

- **Updated:** `2026-12-21T06:38:39+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`96` ahead, `0` behind `main` `8c8ade38...`)
- **Verified Remote Commit Lineage:**
  - `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` — P0–P2 remediation (QA Run #1 `50464428642` failure; Pages #1142 `50464427297` success)
  - `b34dc49e8766876df202052e882e5b21ab44af2e` — `bun.lock` repair → **Run #2 (`50722538042`) SUCCESS** | Pages #1143 SUCCESS
  - `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` — Phase 1 audit → **Run #3 (`50725608804`) SUCCESS** | Pages #1144 SUCCESS
  - **`91e324de9a4cb4a6122cffd483e224d402aad201`** — Phase 1.1 & Phase 2 pilot → **Run #4 (`50731864828`) SUCCESS (`14/14` steps)** | **Pages #1145 (`50731863684`) SUCCESS** (`https://vuphuc1996.github.io/Toeic/`)
- **SW Version:** `toeic-workspace-shell-v2.96.18-r19` | **Data Cache:** `toeic-workspace-data-v1`
- **Overall P0–P2 Status:** **AUTOMATED_CI_PASSED — PARTIAL_NOT_100%_COMPLETE** (`MOB-001` real-device testing remains `NOT_TESTED`)

---

## 1. Cross-Audit & Remediation Status

| Finding | Verified Source Result | Automated Status | Real-Device / Completion Status |
| :--- | :--- | :--- | :--- |
| `OFF-001..004` Data Cache, Quota & Offline | Durable `CacheStorage` + `uncachedPaths`/`lastQuotaFlag` + `network_uncached`/`memory_only` badges + `[data-cache-quota-alert="1"]` + on-demand `verifyAllCachedSha1()` (`DEC-007`) | **PASS** (Run #4) | `PARTIAL` — pending `MOB-001` real-device quota eviction |
| `GRAM-001` Explanation Remapping | Slash groups (`B/C/D`), Vietnamese verb `thiếu`, correlative quotes, `dedupeLetterLines: true` | **PASS** (Run #4; `4,669` + `480` pilot checks) | `COMPLETE_AUTOMATED` |
| `GRAM-002` Pilot (20 Qs) | Live on `candidate` & Pages at `91e324d` (`assets/js/modules/grammar-overrides.js`). **Phase 2.1 AI Editorial Review:** `15` `APPROVED_BY_EDITORIAL_REVIEW`, `4` `MINOR_WORDING_IMPROVEMENT` (`#1,#7,#15,#18`), `1` `NEEDS_STEM_REVIEW` (`#4`) | **PASS** (Run #4, `480` perm checks; note `prompt` test gap at line 152) | **`PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF`** |
| `GRAM-002` Remaining (`503` Qs) | `503/667` runtime questions still emit generic fallback `choiceExplanations` across `135` lessons (`0` English-only remaining). Planned in 10 batches (`GRAM002_BATCH_ROADMAP.md`) | `COUNT_VERIFIED_AUTOMATED` | `ROADMAP_ONLY` |
| `STOR-001/002` IDB & Backup Rollback | Strict `tw.prefs.v1` write inside `importBackup()` `try` + full rollback + explicit failure toast | **PASS** (Run #4) | `COMPLETE_AUTOMATED` |
| `ROAD-001` Foundation PRE-A1 Datasets | `alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json` wired | **PASS** (Run #4) | `COMPLETE_AUTOMATED` |
| `READ-001` Reading Session Loss | Reading session state persisted in `sessions.js` | **PASS** (Run #4) | `COMPLETE_AUTOMATED` |
| `REV-001` Review Pre-Answer Audio Leak | `rplay` Speak button (and phonetic on `fill`) hidden pre-answer | **PASS** (Run #4) | `COMPLETE_AUTOMATED` |
| `MOCK-001` Review Bank ↔ Progress Consistency | Async Progress-first `evaluateReviewAnswer()` + `reviewNext()` `return await` + `ok`-gated `persistProgress()` | **PASS** (Run #4) | `COMPLETE_AUTOMATED` |
| `MOCK-002` Mock Test Listening TTS | Decoupled `pauseSpeak()`/`resumeSpeak()`, Part 3/4 dialogue dedup + replay | **PASS (simulated API, Run #4)** | `PARTIAL` — pending `MOB-001` hardware TTS voices |
| `CONT-001` Speaking/Writing Edge Cases | Fetch error flags, `capturedId` closure, unsaved `WR.txt` modal | **PASS (Run #4)** | `PARTIAL` — pending `MOB-001` hardware mic recording |
| `QA-001` / `CI-001` Lint, `bun.lock` & CI | `qa/lint.mjs` (`0/0`), `bun.lock` synced (`playwright@1.66.1`, Express removed), `qa.yml` (`--frozen-lockfile`) | **PASS** (Run #2, #3, **#4 `50731864828`**) | `COMPLETE_AT_91E324D` |
| **`REL-001` Pages Deployment Risk (NEW)** | `candidate` is the **ungated live source** of `https://vuphuc1996.github.io/Toeic/` (`/` root, dynamic Jekyll, deployed even on QA Run #1 fail!) | **CONFIRMED LIVE** (`Run #1145 / 50731863684`) | **`NEEDS_PRODUCT_DECISION` (`DEC-010`)** |

---

## 2. Backlog Status (`DATA-001..004`, `A11Y-001`, `MOB-001` — UNTOUCHED)

| ID | Summary | Severity | Issue/Decision Status | Verification Status | Completion Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `DATA-001` | `3` normalized duplicate headword groups + `39` unverified rhotic/US-vowel `uk === us` words | **P2** | `NEEDS_EDITORIAL_REVIEW` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-002` | `1,830` missing UK IPA, `1,725` missing vocab `tips`, `7` single-POS `idSuffixMismatch`, `2,443/4,003` Part 5 missing tips | **P2/P3** | `NEEDS_EDITORIAL_REVIEW` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-003` | Listening `337` (`243` active, `94` reserve, `0` real audio); Reading `162` (`127` usable, `13` archived, `22` reserve) | **P2/P3** | `NEEDS_PRODUCT_DECISION` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `DATA-004` | `39/39` `batch-*.json` historical (`0` missing in `A–Z.json`); `5/5` unlinked `learning-path/*.json` | **P3** | `NEEDS_PRODUCT_DECISION` | `AUDITED_READ_ONLY` | `ROADMAP_ONLY` |
| `A11Y-001` | Viewport zoom policy (WCAG 1.4.4) | **P2** | `NEEDS_PRODUCT_DECISION` | `CODE_INSPECTED` | `OPEN` |
| `MOB-001` | 5 real-device checks: iOS Safari, Android Chrome, VoiceOver/TalkBack, hardware TTS, live Speaking mic | **P1** | `OPEN_ACCEPTANCE_GATE` | **`NOT_TESTED`** | `NOT_STARTED` |
