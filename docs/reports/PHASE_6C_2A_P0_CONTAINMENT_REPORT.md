# PHASE 6C.2A — LISTENING P0 RUNTIME CONTAINMENT & PROMPT COMPATIBILITY

- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `main`
- **Scope:** Phase 6C.2A ONLY — P0 fixes `LIS-01` & `LIS-02`, `#/data` inventory honesty, QA regression alignment, and closeout reports (reconciled in Phase 6C.2A.1).
- **Candidate Backup:** `120259d96773bca267c0f9e918e4c398a45f14ba` *(unchanged)*
- **Local Workspace Git Status:** `LOCAL_GIT_UNAVAILABLE` *(sandbox has no `.git` directory; `git status` returns `fatal: not a git repository (or any of the parent directories): .git`. Sandbox itself did not commit or push.)*
- **Remote GitHub Release Status (Independently Verified):**
  - `COMMIT`: `COMMITTED`
  - `COMMIT_SHA`: `710f1a6af823d4c8db934493bd230d6fa12d3b49`
  - `COMMIT_MESSAGE`: `feat: add mock history and listening inventory tools`
  - `PARENT_SHA` / Phase 6C.2A baseline: `6f044cd8ddfb0a4ba88badf2e92dd6922823813b`
  - `MAIN_HEAD`: `710f1a6af823d4c8db934493bd230d6fa12d3b49`
  - `PUSH`: `PUSHED`
  - `CI_RUN`: `SUCCESS` — run ID `51709813855` (run number `41`)
  - `QA_JOB`: `SUCCESS` — job ID `159851032716`
  - `DEPLOY_JOB`: `SUCCESS` — job ID `159853050784`
  - `DEPLOY_STATUS`: `DEPLOYED`
  - `PAGES_DEPLOYMENT`: `SUCCESS` (`Reported success!`)
  - `DEPLOYED_SHA`: `710f1a6af823d4c8db934493bd230d6fa12d3b49` *(deploy log verified `EXPECTED_SHA` matched `CURRENT_HEAD`)*

---

## 1. Baseline & Protected Asset Integrity

Verified before and after all edits (zero mutations to `data/**`, `assets/listening/**`, `sw.js`, or `assets/js/ui/**`):

| Asset | File Count | SHA-256 | Status |
|---|---:|---|---|
| `data/**` | 89 | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | UNCHANGED |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | UNCHANGED |
| `data/listening/listening-library.json` | 1 | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | UNCHANGED |

Real Listening baseline counts (`data/listening/listening-library.json`):
- **Passages:** `337` (`0` approved, `0` verified, `94` `reserve-pending-independent-review`, `243` missing/unclassified, `0` other)
- **Segments:** `562`
- **Questions:** `710` (`430` with `question`, `280` `prompt`-only, `0` empty stem)
  - Part 1: `12` total (`12` `question`, `0` `prompt`-only)
  - Part 2: `145` total (`93` `question`, `52` `prompt`-only)
  - Part 3: `288` total (`165` `question`, `123` `prompt`-only)
  - Part 4: `265` total (`160` `question`, `105` `prompt`-only)

---

## 2. Changes Implemented

### 2.1 LIS-01 — Prompt / Question Compatibility
Added shared helper `getListeningQuestionText(q)` in `assets/js/modules/shared.js` (`q?.question ?? q?.prompt ?? ''`, trimmed):
- `assets/js/modules/shared.js`:
  - `buildListeningAudioParts()` Part 3/4 branch uses `getListeningQuestionText(q)` so `Question n.` and prompt text are spoken for prompt-only Part 3/4 questions (Part 1 and Part 2 early-return branches remain untouched; Part 2 does NOT repeat `q.prompt` and keeps `p2Perms` intact).
  - `buildAiPrompt()` for `listening` uses `getListeningQuestionText(data)`.
- `assets/js/modules/content.js`:
  - `listeningQ()` renders `esc(getListeningQuestionText(q))` instead of blank `<h3></h3>`.
  - `listeningSpeakQuestion()` speaks `getListeningQuestionText(...)`.
  - `listeningConfirm()` Review Bank snapshot records `prompt: getListeningQuestionText(q)`.
  - `contentAiPayload('listening')` passes `question: getListeningQuestionText(q)`.
- `assets/js/modules/learn.js`:
  - Mock Test render/review/snapshot/AI payload standardized to `q.sentence || getListeningQuestionText(q)`.

### 2.2 LIS-02 — Strict Editorial Allowlist Release Gate & Mock Test Preflight
Added shared allowlist policy in `assets/js/modules/shared.js`:
- `LISTENING_RELEASE_STATUSES = new Set(['approved', 'verified'])`
- `isListeningReleaseEligible(it)` checks `Boolean(it?.id && LISTENING_RELEASE_STATUSES.has(String(it.editorialStatus || '').trim()))`
- `summarizeListeningInventory(list)` computes `{ total, releaseEligible, approved, verified, reserve, missing, other }`

Runtime enforcement:
- `assets/js/modules/content.js` (`listeningLoad()` + `reg('listening')`):
  - Filters Listening Practice strictly via `isListeningReleaseEligible`.
  - Shows exact quarantine empty state when `0` items pass: `“Thư viện Listening đang trong quá trình kiểm duyệt. Hiện chưa có bài nghe được phê duyệt để phát hành.”`
- `assets/js/modules/learn.js` (`buildMockPool()`, `restoreMockPool()`, `reg('mocktest')`, `mockHistoryCard()`):
  - `buildMockPool()` and `restoreMockPool()` (when `!allowReserve`) require `isListeningReleaseEligible(it)` in addition to `q.mockEligible !== false`.
  - `lr40`, `lr100`, `lr200` validate `pickedL.length >= half` (`20`, `50`, `100`) and `pickedR.length >= half` before creating a mock test; otherwise throw `LISTENING_MOCK_UNAVAILABLE` (or `READING_MOCK_UNAVAILABLE`) so no half-empty/substituted exam is created.
  - `reg('mocktest')` renders `empty('Mock Test Listening tạm thời chưa khả dụng', ...)` with quick buttons to `part5` / `wrong`, **and preserves `mockHistoryCard()`** underneath so learners can always access past exam history (`allowReserve: true`). Network/500 errors continue showing `badData('Không tải được ngân hàng câu hỏi.', ...)`.
  - Legacy active sessions and `mockHistory` entries keep restoring via `allowReserve: true`.
  - Existing Review Bank items (`questionReviewBank`) are untouched.

### 2.3 `#/data` Inventory Honesty
- `assets/js/modules/screens.js`:
  - `DATA_SOURCES` `'listening'` uses `summarizeListeningInventory(l)`.
  - Row `Bài nghe` now renders explicit status breakdown:
    `337 tổng (0 đạt chuẩn phát hành · 94 chờ duyệt độc lập (reserve) · 243 chưa phân loại (missing))` (and appends `· X trạng thái khác` when `other > 0`).
  - No longer displays `243 hoạt động / 337 tổng`.

---

## 3. Modified & Added Files

### Runtime Files
- `assets/js/modules/shared.js` — exported `LISTENING_RELEASE_STATUSES`, `isListeningReleaseEligible`, `getListeningQuestionText`, `summarizeListeningInventory`; updated `buildListeningAudioParts()` (Part 3/4 only) and `buildAiPrompt('listening')`.
- `assets/js/modules/content.js` — applied LIS-01 and LIS-02 allowlist gate + quarantine empty state in Listening Practice.
- `assets/js/modules/learn.js` — applied LIS-01, LIS-02 allowlist gate, L&R preflight validation (`LISTENING_MOCK_UNAVAILABLE`), and preserved `mockHistoryCard()` on unavailable state.
- `assets/js/modules/screens.js` — updated `#/data` Listening inventory row to show explicit editorial status breakdown.

### QA & Config Files
- **Added:** `qa/test_phase6c2a_listening_p0.mjs` — baseline/checksum verification, unmocked quarantine & preflight tests, legacy Review Bank/history/session preservation, controlled 6-status editorial matrix + `mockEligible: false` + 19/20 vs 20/20 preflight, and E2E LIS-01 verification on `lr-part2-31`, `lr-part3-61`, `lr-part4-47`, `lr-part4-550-01` + `lr40` prompt-only mock.
- **Modified:** `package.json` — registered `node qa/test_phase6c2a_listening_p0.mjs` inside `npm run qa` (CI workflow `.github/workflows/qa.yml` already executes `npm run build`, `npm run lint`, and `npm run qa`, so no workflow file edit was needed).
- **Modified:** `qa/test_p1a.mjs` — updated `Bài nghe` inventory assertions to expect the truthful breakdown (`337 tổng`, `0 đạt chuẩn phát hành`, `94 chờ duyệt độc lập`, `243 chưa phân loại`) while preserving HTTP 500, offline, retry, and no-fake-fallback checks.
- **Adapted Existing Interactive Regression Tests (Necessity Justification):**
  Because real disk `data/listening/listening-library.json` has `0` `approved`/`verified` items and must remain untouched in Phase 6C.2A, 5 pre-existing Playwright scripts that test interactive `#/listening` or `lr40`/`lr100`/`lr200` flows were adapted strictly inside their Playwright browser contexts using an in-transit `route.fulfill` marking non-reserve items `editorialStatus: 'approved'` (never altering disk data or production bypasses):
  1. `qa/run_qa.mjs` (section 2 interactive TTS & Play/Pause/Resume check)
  2. `qa/test_p0.mjs` (Part 2 shuffle/perm/TTS & `lr100` Mock Test checks; also updated its internal helper filter from `!== 'reserve-pending-independent-review'` to `['approved', 'verified'].includes(...)`)
  3. `qa/test_finalization.mjs` (purged CacheStorage and routed approved fixture right before `lr40`/`lr200` pause/resume/reload/expiry test, after `#/data` had loaded the real unmocked JSON)
  4. `qa/test_master_task.mjs` (multi-source Review Bank block B testing Listening Part 1 wrong answer + `lr40`)
  5. `qa/test_global_loading_and_interaction_lock.mjs` (retry fulfillment after simulated HTTP 500 on `lr40`)

### Reports
- `docs/reports/PHASE_6C_2A_P0_CONTAINMENT_REPORT.md`
- `docs/reports/PHASE_6C_2A_P0_CONTAINMENT_REPORT.json`

---

## 4. Verification Results

- **`npm run build`:** PASS
- **`npm run lint`:** PASS (`runtimeFilesChecked: 25`, `qaFilesChecked: 28`, `coreJsonChecked: 5`, `warnings: 0`, `errors: 0`)
- **`node qa/test_phase6c2a_listening_p0.mjs`:** PASS (all 5 test groups PASS)
  - **`lr40` / `lr100` / `lr200` Coverage Breakdown (Direct vs Shared Logic):**
    - Unmocked preflight rejection (`LISTENING_MOCK_UNAVAILABLE`): **directly tested** on all three modes (`lr40`, `lr100`, `lr200`).
    - Controlled sufficient-pool boundary (`19/20` vs `20/20`) and prompt-only E2E mock: **directly tested** on `lr40`; sufficient-pool handling for `lr100` and `lr200` relies on the shared `buildMockPool()` logic.
    - Existing regression suite with in-transit approved Listening fixtures: directly exercised `lr40` (`test_finalization.mjs`, `test_master_task.mjs`, `test_global_loading_and_interaction_lock.mjs`), `lr100` (`test_p0.mjs`), and `lr200` (`test_finalization.mjs`).
- **Full Regression Suite (`npm run qa`):**
  - First pass ran `run_qa.mjs` through `test_p1b.mjs` (all PASS) and surfaced a test cache timing issue in `qa/test_finalization.mjs` (fixed by clearing CacheStorage & reloading onto `#/mocktest` with approved fixture).
  - Second pass ran `test_finalization.mjs` and `test_quality_corrections.mjs` (both PASS) and surfaced route placement in `qa/test_master_task.mjs` (moved `ctx.route` from block A to block B).
  - Third pass ran `test_master_task.mjs`, `test_flashcard_learning_flow.mjs`, `test_srs_classification.mjs`, `test_global_loading_and_interaction_lock.mjs`, and `test_hardening_phase.mjs` (all PASS).
  - Result across all 26 scripts in `npm run qa`: **26/26 PASS** (verified with zero skipped/failed assertions after the two test-script fixes above).
  - Note: after the `mockHistoryCard()` refactor in `assets/js/modules/learn.js`, `test_phase6c2a_listening_p0.mjs` and all downstream mocktest/QA scripts ran and passed cleanly.

---

## 5. Remaining Out-of-Scope Issues (From Phase 6C.1)

The following items remain intentionally deferred past Phase 6C.2A:
- Editorial classification / independent audit of the `243` missing-status and `94` reserve Listening passages (Phase 6C.2B / Editorial Track)
- Deduplication, `answerIndex` distribution rebalancing, and schema normalization (`prompt` -> `question`) in JSON
- TTS voice/accent selection, `voiceschanged`, Pause/Resume edge cases (`LIS-07`)
- Review Bank Part 2–4 `rawSegments` / replay context overhaul (`LIS-06`)
- Listening enrichment (`singleAnswerReason` / `optionExplanations` — `LIS-08`)

Phase 6C.2A is **complete** and stopped cleanly at this boundary.
