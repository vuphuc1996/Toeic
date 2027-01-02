# MASTER COMPLETION MATRIX — FINAL SCOPE & DEFINITION RECONCILIATION ADDENDUM

- **Project:** TOEIC Dictionary & Workspace (`v2.96.18`, SW `toeic-workspace-shell-v2.96.18-r30`)
- **Audit Mode:** **`STRICT_READ_ONLY`** (zero changes to source, `data/**`, `assets/**`, `manifest.json`, CSS, SW, governance, or existing reports)
- **Generated:** `2027-01-02T00:15:00-08:00`
- **Target Branch:** `main` *(`LOCAL_GIT_UNAVAILABLE` — `.git` absent)*
- **Listening Release Gate:** **`LOCKED`**
- **Official Overall Percentage:** **`null`** (**`OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.`**)
- **Companion Source Reports (preserved untouched):** `MASTER_COMPLETION_MATRIX.{md,json}`, `MASTER_COMPLETION_MATRIX_METRIC_RECONCILIATION.{md,json}`

---

## 1. Resolved Contradictions Summary

| ID | Contradiction Detected | Resolution | Impact |
| --- | --- | --- | --- |
| `SC-01` | Metric reconciliation marked `DEC-004` objective scoring as `OPTIONAL_OUT_OF_SCOPE`, while original executive conclusion cited missing target-scoring as a core `IMPLEMENTATION_COMPLETE` blocker | **`DEC-004` is strictly `OPTIONAL_OUT_OF_SCOPE`.** Excluded from the `20`-module core denominator, removed from all core/release blockers, and tracked solely in the Optional/Future Enhancement Register. | Removes contradictory blocker; `IMPLEMENTATION_COMPLETE = PARTIAL` rests strictly on `#19 Listening` & `#20 Mock Test` (below). |
| `SC-02` | Authentic recorded audio was treated as a mandatory core defect (`0 / 337`) despite `DEC-006` remaining open and existing product policy permitting clearly disclosed Synthetic TTS | **Audio tiers separated into A/B/C/D.** Synthetic TTS runtime & concise UI disclosure are **implemented & QA-verified**; authentic TOEIC audio is **`DECISION_PENDING` (`DEC-006`)**, NOT automatically a mandatory core blocker unless explicitly mandated by the owner. Multi-speaker/multi-accent recordings apply to **IELTS only** (`playback-engine.js:214`). | Prevents over-stating audio blockers while keeping Listening **`LOCKED`**. |
| `SC-03` | Core module denominator shifted from historical `21` to reconciled `20` without an explicit 1-to-1 mapping | Explicit mapping produced in Section 4 (`21` historical → `20` approved core + `1` `OPTIONAL_OUT_OF_SCOPE` `DEC-004`). | Eliminates silent denominator drift. |
| `SC-04` | `28 / 72` test-script ratio risked being misread as requirement test coverage | **All `72` `.mjs` test scripts on disk classified** (`28` registered + `4` active standalone PASS + `4` active successor unexecuted + `36` legacy/historical = `72`). `28 / 72` is strictly **CI script-wiring ratio**, NOT requirement coverage. | Prevents misrepresenting historical one-shot scripts as missing core tests. |
| `SC-05` | Status gates (`IMPLEMENTATION_COMPLETE`, `DATA_COMPLETE`, `LEARNING_READY`, `SHARE_READY`, `RELEASE_READY`) mixed optional enhancements with mandatory blockers | Authoritative definitions formalized in Section 6 with explicit required conditions, evidence, mandatory blockers, optional non-blocking items, and approval authority. | Clean baseline ready for owner sign-off. |

---

## 2. Objective Scoring Scope Resolution (`DEC-004`)

- **Governance evidence:** `docs/reports/DECISION_LOG.md:25-27` classifies `DEC-004` (`foundation-reading-extended.json`, `objective-outcomes.json`, `objective-criterion-map.json`, `objective-resource-map.json`, `placement-objective-map.json`, plus absent `foundation-evidence.js`, `learning-outcome-progress.js`, `objectiveProgress`) as **`NEEDS_PRODUCT_DECISION`** — **NOT** an approved core requirement.
- **Confirmed status:** **`OPTIONAL_OUT_OF_SCOPE`**
  - Excluded from the `20`-module core denominator.
  - Removed as a blocker for `IMPLEMENTATION_COMPLETE`, `DATA_COMPLETE`, `LEARNING_READY`, `SHARE_READY`, and `RELEASE_READY`.
  - Retained inside the **Optional / Future Enhancement Register** (Section 8) pending owner product decision.
- **Note on diagnostic persistence:** `placementSubmit()` in live `assets/js/modules/content.js:363-371` already persists `{ans, done, score, total, cefr, at}` via `savePlacement()` to IndexedDB (`ctx.progress.placement`).

### Actual Core Capabilities Causing `18 / 20` (`IMPLEMENTATION_COMPLETE = PARTIAL`)
1. **`#19 Listening` (`#/listening` — `IMPLEMENTED_PARTIAL`):** Playback engine, TOEIC directions, Part 1 Example + offline precached image, concise Synthetic TTS disclosure, and quarantine UI are complete in headless Chromium, **but** live Listening remains **`LOCKED`** (`0` approved/verified items) and **physical-device Synthetic TTS playback** (`14` targets) + **independent human review** (`42` pilot passages / `86` Qs) are unexecuted.
2. **`#20 Mock Test` (`#/mocktest` — `IMPLEMENTED_PARTIAL`):** Exam runner, Part 5/6/7 pool, strictExam `once_per_recording` rules, and Part 3/4 full-group sequence work in test harnesses, **but** the live TOEIC Listening section has **`0` release-eligible items** while Listening remains `LOCKED`, so a full released L+R Mock Test cannot execute end-to-end yet.

**No replacement blockers are invented.**

---

## 3. Listening Audio Policy & 8-Gate Reconciliation (`DEC-006`)

### 4-Tier Audio Taxonomy (Never Conflated)
| Tier | Description | Live Status | Mandatory Core Blocker? | Evidence / Policy |
| :---: | --- | :---: | :---: | --- |
| **A** | Browser/device Web Speech Synthetic TTS implementation | **`IMPLEMENTED`** | Yes (met) | `shared.js:92-95` (`"Giọng đọc tổng hợp"` / `"Web Speech API · Synthetic TTS"`), `playback-engine.js:73-77` |
| **B** | Synthetic TTS playback tested by humans on real devices | **`NOT_TESTED` (`0 / 14`)** | Yes (if TTS ships) | Headless container has `0` English voices; `IPH-05` & `AND-03` required |
| **C** | Authentic recorded TOEIC-style audio | **`NOT_IMPLEMENTED` (`0 / 337`)** | **NO — `DECISION_PENDING` (`DEC-006`)** | `DATA_DEVELOPMENT_ROADMAP.md:57` permits **either** disclosed TTS-only **or** phased authentic audio pilot |
| **D** | Licensed multi-accent / multi-speaker audio assets | **`OUT_OF_SCOPE` (TOEIC core)** | **NO** | `playback-engine.js:214` requires multi-speaker/multi-accent recordings **for IELTS only** (deferred) |

### 8 Separate Listening Gates (`LOCKED` Preserved)
| # | Gate | Status | Evidence / Notes |
| --- | --- | :---: | --- |
| 1 | TTS runtime implemented | **`PASS`** | `playback-engine.js`, `content.js`, `learn.js` |
| 2 | Synthetic disclosure verified (automated Chromium) | **`PASS`** | Pure spoken directions + UI banner (`data-mk-tts-disclosure='1'`, `data-rv-tts-disclosure`) |
| 3 | Human listening review completed | **`NOT_TESTED`** | `42` pilot / `86` Qs / `8` findings ready at `qa/listening-pilot-reviewer.html` |
| 4 | Physical-device playback verified | **`NOT_TESTED`** | `0 / 14` Synthetic TTS targets (`IPH-05`, `AND-03`) |
| 5 | Authentic recording requirement satisfied *(conditional)* | **`DECISION_PENDING`** | Applies **only if** owner chooses authentic audio in `DEC-006` |
| 6 | Listening editorial approval | **`0.0%` (`LOCKED`)** | `0` approved / `0` verified / `91` reserve / `240` `MISSING` / `6` archived |
| 7 | Owner approval (`ownerApprovalStatus`) | **`PENDING_APPROVAL`** | `0 / 337` on live JSON |
| 8 | Release eligibility (runtime gate) | **`0 / 337` (`LOCKED`)** | `shared.js:summarizeListeningInventory` → `releaseEligible: 0` |

---

## 4. Explicit `21` → `20` Core Module Denominator Mapping

The original `MASTER_COMPLETION_MATRIX` wrote `19 / 21` while grouping rows into `15` table entries and mixing `DEC-004` into the core denominator. Reconciling every individual module yields **exactly `20` approved core capabilities** (`18` `IMPLEMENTED` + `2` `IMPLEMENTED_PARTIAL` + `0` `NOT_IMPLEMENTED`):

| Historical Ref (21) | Current Core ID (20) | Relationship | Scope Status | Owner Scope Evidence | Current Status |
| --- | --- | --- | :---: | --- | :---: |
| Dashboard | `CORE-01` Dashboard | 1:1 | Approved core | `router.js` (`NAV`) | `IMPLEMENTED` |
| Dictionary search/filter | `CORE-02` Dictionary | 1:1 | Approved core | `router.js` (`NAV`) | `IMPLEMENTED` |
| Vocab detail | `CORE-03` Vocab Detail | 1:1 | Approved core | `router.js` (`#/word`) | `IMPLEMENTED` |
| Flashcards | `CORE-04` Flashcards | 1:1 | Approved core | `router.js` (`NAV`) | `IMPLEMENTED` |
| Review Bank & SRS | `CORE-05` Review Bank & SRS | 1:1 | Approved core | `router.js` (`NAV`) | `IMPLEMENTED` |
| Grammar | `CORE-06` Grammar & Quiz | 1:1 | Approved core | `router.js` (`NAV`) + `DEC-009/011` | `IMPLEMENTED` |
| Reading | `CORE-07` Reading (Parts 6/7) | 1:1 | Approved core | `router.js` (`NAV`) | `IMPLEMENTED` |
| Part 5 Practice | `CORE-08` Part 5 Bank (`learn.js`) | 1:1 (location clarified: `#/mocktest`) | Approved core | `loader.js:practicePart5Active()` | `IMPLEMENTED` |
| Learning Path / CEFR | `CORE-09` Learning Path & Diagnostic | 1:1 (split from `DEC-004`!) | Approved core | `ROAD-001` (`SUPERSEDED` note) + `savePlacement()` | `IMPLEMENTED` |
| Onboarding | `CORE-10` Onboarding | 1:1 | Approved core | `screens.js` (`#/welcome`) | `IMPLEMENTED` |
| Profile / Settings | `CORE-11` Profile & Settings | Split from grouped row | Approved core | `router.js` (`#/settings`) | `IMPLEMENTED` |
| Data Management | `CORE-12` Data / Backup / SHA-1 | Split from grouped row | Approved core | `router.js` (`#/data`), `DEC-007` | `IMPLEMENTED` |
| Robot Buddy | `CORE-13` Robot Buddy | 1:1 | Approved core | `router.js` (`#/buddy`) | `IMPLEMENTED` |
| Nav / Route Guards | `CORE-14` Navigation & Dirty Guards | Split from grouped row | Approved core | `router.js` | `IMPLEMENTED` |
| Notifications / Error / Empty | `CORE-15` Toasts / Modals / Loading Lock | Split from grouped row | Approved core | `ui/{toast,dialog,loading}.js` | `IMPLEMENTED` |
| Offline / PWA | `CORE-16` App Shell / SW `r30` / SWR | Split from grouped row | Approved core | `sw.js`, `ui/pwa.js`, `DEC-002` | `IMPLEMENTED` |
| Persistence | `CORE-17` IndexedDB Store & Normalization | Core foundation | Approved core | `data/{store,progress}.js` | `IMPLEMENTED` |
| Skill Evaluation | `CORE-18` Evaluation Summary | Core foundation | Approved core | `data/evaluation.js` | `IMPLEMENTED` |
| Listening | `CORE-19` Listening | 1:1 | Approved core | `router.js` (`#/listening`) | **`IMPLEMENTED_PARTIAL`** |
| Mock Test | `CORE-20` Mock Test | 1:1 | Approved core | `router.js` (`#/mocktest`) | **`IMPLEMENTED_PARTIAL`** |
| *Objective-evidence scoring (`#21`)* | `OPT-01` Objective-Evidence Engine | **Excluded from core (`21 − 1 = 20`)** | **`OPTIONAL_OUT_OF_SCOPE`** | `DECISION_LOG.md` `DEC-004` (`NEEDS_PRODUCT_DECISION`) | Not built (`0` core impact) |
| *Optional banks* | `OPT-02` Speaking, `OPT-03` Writing, `OPT-04` IELTS | Already excluded | `OPTIONAL_OUT_OF_SCOPE` | Separate extensions | Routed / deferred |

**Why the denominator is `20` (not `21`):** Historical item `#21` (`DEC-004` objective-evidence scoring) is an **unapproved product proposal**, not an approved core requirement. Removing it cleanly leaves `20` approved core capabilities (`18` `IMPLEMENTED` + `2` `IMPLEMENTED_PARTIAL` = **`90.0%`**).

---

## 5. Complete `72`-Script QA Inventory Classification

> **Important:** `28 / 72` (`38.9%`) is **strictly the CI script-wiring ratio** (registered `package.json` commands ÷ `.mjs` test files on disk). It is **NOT** a requirement coverage percentage.

| Category | Count | Execution Status | Notes |
| --- | ---: | --- | --- |
| **1. Registered `package.json` tests (CI-run on `main`)** | **`28`** | **`28 / 28` PASS (`100.0%`)** | Executed via `npm run qa` in `.github/workflows/qa.yml` (Chromium headless) |
| **2. Targeted / standalone active tests (not in `package.json`)** | **`4`** | **`4 / 4` PASS** (latest reports) | `test_listening_playback_engine.mjs`, `test_listening_pilot_review_harness.mjs`, `test_phase6c3_8_18_listening_l1.mjs`, `test_ux_polish_audit.mjs` |
| **3. Active-baseline successor standalone tests (not in `package.json`)** | **`4`** | Not re-run in latest `r30` audit | `test_master_task_current.mjs`, `test_phase6c3_6_9_current_p0_regression.mjs`, `test_phase6c3_6_9_current_versioned_dataset.mjs`, `test_phase6c3_7_3_current_versioned_dataset.mjs` |
| **4. Legacy / historical phase-completion & migration scripts** | **`36`** | Historical one-shot audits (preserved) | One-time batch/wave/migration checks (`phase6c3_6_4..wave/wsF/wsJ/14a..14h`) |
| **5. Environment-blocked scripts** | **`0`** | — | None of the `72` scripts is WebKit/Firefox-only; browser engines WebKit/Firefox are blocked at runtime binary level (`/ms-playwright`) |
| **6. Manual tests (separate from `.mjs` count)** | *(separate)* | **`0 / 18`** devices / **`0 / 42`** pilot | `qa/listening-pilot-reviewer.html` + `18` device cases |
| **7. Deprecated / unmaintained** | **`0`** | — | No deleted/broken test confirmed; `qa/run_qa.py` exists as non-`.mjs` legacy helper |
| **8. Unclassified** | **`0`** | — | **`28 + 4 + 4 + 36 = 72` exact** |

### Complete File Lists by Category (`72 / 72`)
1. **Registered (`28`):** `run_qa.mjs`, `test_phase6c2a_listening_p0.mjs`, `test_grammar_shuffle_explanations.mjs`, `test_phase4a_grammar_srs.mjs`, `test_phase4b_grammar_expansion.mjs`, `test_phase5_vocabulary.mjs`, `test_phase6a_part5.mjs`, `test_phase6b1_reading_pilot.mjs`, `test_phase6b2_reading_batch1.mjs`, `test_phase6b3_reading_batch2.mjs`, `test_phase6b4_reading_batch3.mjs`, `test_phase6b5_reading_batch4.mjs`, `test_phase6b6_reading_batch5.mjs`, `test_phase6b7_reading_final.mjs`, `test_data_cache_update.mjs`, `test_storage_integrity.mjs`, `test_p0.mjs`, `test_p1a.mjs`, `test_p1b.mjs`, `test_finalization.mjs`, `test_quality_corrections.mjs`, `test_master_task.mjs`, `test_flashcard_learning_flow.mjs`, `test_srs_classification.mjs`, `test_global_loading_and_interaction_lock.mjs`, `test_hardening_phase.mjs`, `test_phase6c3_8_7_staging_and_ci_integrity.mjs`, `test_phase6c3_8_8_responsive_zoom_policy.mjs`.
2. **Targeted / standalone active PASS (`4`):** `test_listening_playback_engine.mjs`, `test_listening_pilot_review_harness.mjs`, `test_phase6c3_8_18_listening_l1.mjs`, `test_ux_polish_audit.mjs`.
3. **Active-baseline successor standalone (`4`):** `test_master_task_current.mjs`, `test_phase6c3_6_9_current_p0_regression.mjs`, `test_phase6c3_6_9_current_versioned_dataset.mjs`, `test_phase6c3_7_3_current_versioned_dataset.mjs`.
4. **Legacy / historical (`36`):**
   - Cutover/migration/wave verification (`9`): `test_phase6c3_6_4_wsG_runtime_compat.mjs`, `test_phase6c3_6_5_versioned_listening_gate.mjs`, `test_phase6c3_7_3_post_cutover_e2e.mjs`, `test_phase6c3_7_3_srs_classification_successor.mjs`, `test_phase6c3_7_4_sw_cache_delivery.mjs`, `test_phase6c3_7_workstream_h_qid_migration.mjs`, `test_phase6c3_8_1_wave1_hardening.mjs`, `test_phase6c3_8_5_wave_a_content_correctness.mjs`, `test_phase6c3_8_x_reading_qid_migration.mjs`.
   - Multi-sense Vocab closure batches (`8`): `test_phase6c3_8_14a_multi_sense_example_batch1.mjs` .. `test_phase6c3_8_14h_date_nv_closure.mjs` (`14a, 14b, 14c, 14d, 14e, 14f, 14g, 14h`).
   - Listening wave scripts (`6`): `test_phase6c3_waveA_quarantine.mjs`, `test_phase6c3_waveB_part1_part3.mjs`, `test_phase6c3_waveC_part2_stem_spoiler.mjs`, `test_phase6c3_waveD1A_part2_translation.mjs`, `test_phase6c3_waveD1B_part2_translation.mjs`, `test_phase6c3_waveD2_prompt_normalization.mjs`.
   - Listening explanation batches (`9`): `test_phase6c3_wsF_batch1..4_explanation_enrichment.mjs` (`4`) + `test_phase6c3_wsF_suppB1_part2..suppB5_part4_explanation_enrichment.mjs` (`5`).
   - Listening translation batches (`4`): `test_phase6c3_wsJ_batch1..4_translation.mjs` (`4`).
- **Non-test utilities in `qa/` (outside the `72`):** `lint.mjs`, `verify_data_integrity.mjs`, `listening-pilot-reviewer.html`, `run_qa.py`, `REPORT.md`, `REPORT_LATEST.md`, `report.json`, `fixtures/`, `reviews/`, `screenshots/`.

### Separated QA & Coverage Metrics
- **Registered test pass rate:** **`28 / 28` (`100.0%`)**
- **Standalone active targeted test pass rate (latest reports):** **`4 / 4` (`100.0%`)**
- **Unexecuted active-baseline successor scripts:** **`4`** (`test_master_task_current.mjs` + `3` current-baseline successors)
- **Approved requirement test coverage:** **`null` (`NOT_ESTABLISHED`)** — no traceability matrix exists
- **Browser / real-device coverage:** Chromium headless **`1 / 1`**, all engines **`1 / 4` (`25.0%`)**, physical devices **`0 / 18` (`0.0%`)**

---

## 6. Authoritative Final Status Definitions (Zero Optional-Item Leakage)

| Status | Current State | Exact Required Conditions | Required Evidence | Mandatory Blockers | Optional / Non-Blocking | Approval Authority |
| --- | :---: | --- | --- | --- | --- | --- |
| **`IMPLEMENTATION_COMPLETE`** | **`PARTIAL`** (`18 / 20`) | All `20` approved core capabilities `IMPLEMENTED` with working UI, persistence, and error handling | Live source + automated QA PASS (Chromium) | `#19 Listening` (gate unlock & real-device TTS); `#20 Mock Test` (Listening section live) | **`DEC-004` (`OPT-01`)**, Speaking/Writing/IELTS, `DEC-003` UX choice, authentic TOEIC audio *(unless `DEC-006` mandates it)* | Engineering + Owner scope confirmation |
| **`DATA_COMPLETE`** | **`NOT_MET`** | Required fields valid, duplicate/hold issues resolved, editorial status recorded per dataset in native units | Live dataset scan + SHA-256 + `verify_data_integrity.mjs` | Vocab `68` IPA `HOLD` + `3` dup pairs (`DEC-005`) + `1` colloc trim + `2,100` `NEEDS_REVIEW`; Grammar `419` quiz Qs + `169` ex 4-opt + pilot `#4`; Reading `28` `MISSING` + `10` internal; Listening `0` approved/verified & `0/710` `optionExplanations` | `DEC-004` files, `65` archived Reading missing QIDs, `Part 5` `contentSource` if owner waives, `word_family`/syn/ant enrichment, reserve pools (`91` L / `22` R) | Editorial lead + Owner |
| **`LEARNING_READY`** | **`NO`** | Safe, accurate learner experience across all active TOEIC skills (incl. `DEC-006` signed decision & honest disclosures) | Exported Listening pilot human ledger (`42`/`86`), `14` device TTS clips (if TTS-only), resolved P1 Vocab holds | Listening pilot human review + `DEC-006` decision + `14` TTS device checks (if TTS chosen); Vocab `68` IPA `HOLD` + `3` dup pairs + `1` trim | `DEC-004`, optional IELTS/S/W, `2,441` Part 5 `contentSource`, reserve pools | Independent human reviewer + Owner |
| **`SHARE_READY`** | **`NO`** | `LEARNING_READY` + cross-browser & physical-device acceptance + owner sign-off on deferred A11y/UI items | WebKit/Firefox/Edge + `18` real-device cases + screen-reader check + signed `ACCEPTED_RISK` list | `LEARNING_READY`, `3` untested engines, `18` device cases, screen reader, owner decisions on `DEF-A11Y-003` & `OBS-A11Y-004/005` | `DEC-004`, IELTS/S/W, authentic audio *(if `DEC-006` selects TTS-only)* | Owner (`vuphuc1996@gmail.com`) |
| **`RELEASE_READY`** | **`NO`** | `SHARE_READY` + verified Git commit/push on `main`, Actions QA CI PASS, Pages deploy, live `r30`, post-deploy SHA-256 | Exact commit SHA, Actions run ID/URL, Pages URL, live HTTP 200 / `r30` / SHA-256 match | `SHARE_READY` + `5` Git/CI/Deploy gates (`LOCAL_GIT_UNAVAILABLE` blocks verification here) | `DEC-004`, IELTS/S/W, optional future enrichments | Owner (`vuphuc1996@gmail.com`) |

---

## 7. Preserved 11-Indicator Progress Model & Provisional Sensitivity Analysis

**`official_overall_percentage = null`** (**`OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.`**)  
**`approved_weights = null`** (no scenario selected automatically)

- All **11 separate indicators** from `MASTER_COMPLETION_MATRIX_METRIC_RECONCILIATION.{md,json}` are preserved unchanged:
  1. `CONTENT_IMPLEMENTATION`: structural presence only (no approved target count)
  2. `CONTENT_STRUCTURAL_VALIDATION`: `91 / 91` manifest (`100.0%`)
  3. `CONTENT_QUALITY_VERIFICATION`: **`48.4%`** equal 5-dataset mean *(strict raw `editorialStatus`: **`36.2%`**)*
  4. `HUMAN_REVIEW`: **`0.0%`** formal non-AI ledgers
  5. `INDEPENDENT_REVIEW`: **`0.0%`** signed exports
  6. `OWNER_APPROVAL`: **`0.0%`** live JSON `ownerApprovalStatus`
  7. `CORE_RUNTIME_IMPLEMENTATION`: **`18 / 20` (`90.0%`)**
  8. `AUTOMATED_QA`: **`28 / 28` (`100.0%`)** registered *(CI script-wiring ratio: `28 / 72` = `38.9%`)*
  9. `BROWSER_COMPATIBILITY`: **`1 / 4` (`25.0%`)**
  10. `REAL_DEVICE_ACCEPTANCE`: **`0 / 18` (`0.0%`)**
  11. `DEPLOYMENT_READINESS`: **`0 / 5` (`0.0%`)**
- All **5 provisional weighting scenarios** preserved verbatim as **sensitivity analysis ONLY (NOT official)**:
  - **A. Proposed Balanced (`35/25/15/10/5/10`, DQ `48.4%`, QA `100.0%`):** **`51.9%`**
  - **B. Strict Governance / Release-Gate (`25/15/30/5/5/20`, DQ `36.2%`, QA `38.9%`):** **`29.5%`**
  - **C. Engineering / Implementation-Heavy (`20/40/5/15/10/10`, DQ `48.4%`, QA `100.0%`):** **`66.5%`**
  - **D. Content-First (`50/20/15/5/5/5`, DQ `48.4%`, QA `100.0%`):** **`51.0%`**
  - **E. Balanced + Strict Raw `editorialStatus` (`35/25/15/10/5/10`, DQ `36.2%`, QA `100.0%`):** **`47.7%`**
  - Spread: **`37.0` percentage points** (`29.5%` – `66.5%`).

---

## 8. Updated Mandatory Blockers vs. Optional / Future Enhancements

### Mandatory Blockers (for `RELEASE_READY` — Current Approved Scope)
1. Listening `DEC-006` audio decision + `42`-passage human pilot review + `14` real-device TTS checks (if TTS chosen) + editorial/owner approval to unlock `#19 Listening` & `#20 Mock Test`.
2. WebKit, Firefox, Edge verification + `18` physical-device cases + screen-reader check.
3. Vocab `68` IPA `HOLD` + `3` normalized duplicate pairs (`DEC-005`) + `1` `downtime-n[1]` trim + `2,100` `NEEDS_REVIEW` editorial review.
4. Grammar `419` quiz Qs + `169` exercises 4-opt explanations + pilot `#4` stem remediation.
5. Reading `28` `MISSING` + `10` internal-reviewed passages (`190` active Qs w/o 4-opt).
6. Owner decisions on `DEF-A11Y-003` (zoom policy), `OBS-A11Y-004` (`4.26:1`), `OBS-A11Y-005` (`4.19:1`).
7. External Git commit/push on `main` + Actions QA CI PASS + Pages deployment + live `r30` & post-deploy SHA-256 verification.

### Optional / Future Enhancements (Non-Blocking Unless Owner Promotes)
- `DEC-004` objective-evidence scoring (`foundation-evidence.js`, `learning-outcome-progress.js`, `objectiveProgress`, `5` unlinked `learning-path/*.json` files).
- Authentic recorded TOEIC audio *(only non-blocking if owner chooses disclosed TTS-only in `DEC-006`)*.
- IELTS multi-speaker / multi-accent audio & learner UI route (`data/ielts/*`).
- Speaking (`#/speaking`) & Writing (`#/writing`) expansion.
- `DEC-003` backup import `replace` vs `merge` UX enhancement.
- `Part 5` `2,441` active `contentSource` backfill *(if owner accepts provenance as-is)*, `word_family`/synonyms/antonyms enrichment, `65` archived Reading missing QIDs hygiene, `91` Listening & `22` Reading reserve pools.
- Requirement-to-test traceability matrix & decision on wiring/archiving the `4` unexecuted active successor scripts and `36` historical scripts.
