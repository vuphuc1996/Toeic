# MASTER COMPLETION MATRIX — TOEIC DICTIONARY

- **Project:** TOEIC Dictionary & Workspace (`v2.96.18`, SW `toeic-workspace-shell-v2.96.18-r30`)
- **Audit Mode:** **`STRICT_READ_ONLY`** (zero changes to source, `data/**`, `assets/**`, `manifest.json`, SW, tests, or governance)
- **Generated:** `2027-01-01T23:53:06-08:00`
- **Target Branch:** `main` *(local workspace check: **`LOCAL_GIT_UNAVAILABLE`** — `.git` absent)*
- **Listening Release Gate:** **`LOCKED`** (`0` approved / `0` verified / `0` owner-approved out of `337`)

---

## A. Executive Summary

> **OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.**  
> No canonical, owner-approved global weighting model exists across `docs/PROJECT_STATUS.md`, `docs/reports/DECISION_LOG.md`, or `docs/reports/DATA_DEVELOPMENT_ROADMAP.md`. Therefore `official_overall_percentage = null`.

| Milestone / Determination | Status | Honest Summary |
| --- | --- | --- |
| **`IMPLEMENTATION_COMPLETE`** | **`PARTIAL`** | Core runtime modules (`14` nav routes + `welcome` + `word`) and all `4` primary datasets + Part 5 are implemented; optional objective-scoring modules (`foundation-evidence.js`, `learning-outcome-progress.js`) and real audio assets remain absent |
| **`LEARNING_READY`** | **`NO`** | Vocabulary (`2,454`), Grammar (`154`), Reading (`127` active), and Part 5 (`3,897` active) are usable, **but** Listening (`337`) remains **`LOCKED`** (`0` approved/human-verified, `0` real audio), `68` Vocab IPA items are on `HOLD`, and `2,100` Vocab records still carry `auditStatus: NEEDS_REVIEW` |
| **`SHARE_READY`** | **`NO`** | Requires Listening gate resolution (keep locked with disclosure vs pilot sign-off), real-device checks (`0` executed), WebKit/Firefox tests (`BLOCKED`), and owner sign-off on `OBS-A11Y-004/005` & `DEF-A11Y-003` |
| **`RELEASE_READY`** | **`NO`** | Blocked by `BROWSER_COMPATIBILITY_VERIFIED` (`BLOCKED`), `REAL_DEVICE_VERIFIED` (`NOT_TESTED`), `HUMAN_REVIEW_VERIFIED` (`NOT_TESTED`), `OWNER_APPROVAL_VERIFIED` (`PENDING_APPROVAL`), `GIT_COMMIT_VERIFIED` (`BLOCKED`), `CI_VERIFIED` (`NOT_TESTED`), and `DEPLOYMENT_VERIFIED` (`NOT_TESTED`) |

---

## B. Canonical Project Scope & Roadmap Source

Inspected authoritative sources (evidence priority order):
1. **Live workspace & manifest:** `data/manifest.json` (`version: 2.96.6`, `totalWords: 2454`, `listeningDataset: 2.96.8`, `readingDataset: 2.96.18-r8`), live JSON datasets, `assets/js/**`, `sw.js`, `package.json`.
2. **Latest implementation & remediation reports:** `FINAL_ACCEPTANCE_REMEDIATION.{md,json}`, `PHASE_6C_3_8_17{A,B,C}`, `PHASE_6B_7_READING_FINAL_REPORT.json`, `PHASE_6C_3_8_18E`, `LISTENING_PLAYBACK_CORRECTION_AND_IELTS_ARCHITECTURE.json`.
3. **Latest independent/read-only verification:** `FINAL_MANUAL_ACCEPTANCE_AND_RELEASE_GATE_PACK.{md,json}`, `FINAL_CROSS_PLATFORM_ACCEPTANCE_AUDIT.{md,json}`, `PHASE_6C_3_8_18C` (`NOT_INDEPENDENT`), `PHASE_6C_3_8_15`, `PHASE_6C_3_8_16G`.
4. **Decision ledger & roadmap:** `docs/reports/DECISION_LOG.md` (`2026-12-23`), `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` (`2026-12-21`).
5. **Historical context:** `docs/PROJECT_STATUS.md` (`2026-12-21`, `candidate` branch, SW `r19`, superseded by later `main` phases).

**Finding:** **No canonical master roadmap defining approved project-wide workstream weights exists.** Therefore no single official percentage is fabricated.

---

## C. Current Project Baseline & Snapshot

- **Data integrity (`qa/verify_data_integrity.mjs`):** `PASS`
  - `data/**`: `count=92`, `sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`
  - `data/manifest.json`: `entries=91`, `matches=91`, `self_excluded=true`
  - `assets/listening/**`: `count=13` (`12` Part 1 JPGs + `ATTRIBUTION.csv`), `sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **Service Worker:** `toeic-workspace-shell-v2.96.18-r30` (`39` shell assets)
- **Local Git:** `.git` absent (`LOCAL_GIT_UNAVAILABLE`; binary `git 2.34.1` present). Last cited remote `main` SHAs in historical reports: `30d1f434...` (`DECISION_LOG.md`, `2026-12-23`), `ff98d508...` (`PHASE_6B_7`, `2026-12-24`) — **unverifiable from this offline workspace**.
- **Runtime routes:** `14` primary nav items (`dashboard`, `dictionary`, `flashcards`, `review`, `roadmap`, `grammar`, `listening`, `reading`, `speaking`, `writing`, `mocktest`, `buddy`, `settings`, `data`) + `welcome` + `word` (`16` registered routes).
- **Historical/auxiliary files:** `39` `data/vocabulary/batch-*.json` (`996` words, provenance only, `0` runtime refs), `2` legacy Listening snapshots (`2.96.6`, `2.96.7`), `1` legacy Reading snapshot (`reading-library.json`).

---

## D. Overall Progress Methodology & Proposed Weighting Model

Exact formula used wherever denominators are known:

`completion_pct = completed_eligible_units / total_planned_eligible_units × 100`

Strict separation rules: `IN_PROGRESS` ≠ complete; `AI-reviewed` ≠ `human-reviewed`; `human-reviewed` ≠ `owner-approved`; archived/reserve items excluded from active release numerators; optional IELTS/Speaking/Writing extensions excluded from TOEIC core denominator.

### Separate Exact Metrics (Known Denominators)

| Metric | Numerator / Denominator | Exact % | Notes / Limitations |
| --- | --- | ---: | --- |
| **TOEIC Core Content Existence (Records Present)** | `6,963 / 6,963` active non-archived core records *(Vocab `2,454` + Grammar `154` + Part 5 active `3,897` + Reading active `127` + Listening non-archived `331`; excluding `91` Listening reserve = `6,872`; total core library incl. archived & reserve = `7,110`)* | **Structural presence: `100.0%` of present records** | **No approved planned target count exists** beyond current library totals; existence ≠ correctness or approval |
| **TOEIC Core Content Field Completeness (Key Required Fields)** | Vocab `2,454/2,454` (meaning_vi, def_en, examples, tips, uk/us IPA, verb_forms `717/717`, collocs `5,610/5,611`); Grammar `154/154` (formula/examples/tips) & `659/1,078` (`61.1%` 4-opt `choiceExplanations`); Part 5 `3,897/3,897` active (`100%` exp/transVi/optExp/tip); Reading `89/127` active (`70.1%` 4-opt enriched); Listening `0/337` (`0%` real audio, `0/710` 4-opt `optionExplanations`) | **Mixed by dataset** *(see Section F)* | Cannot collapse heterogeneous record fields into one number |
| **Content Quality — Editorial `approved`/`verified` (Core Active Datasets)** | Vocab `267/2,454` (`10.9%`); Grammar raw `0/154` (`0.0%`, overrides cover `18` curated + `71` patched lessons); Part 5 `3,897/3,897` active (`100.0%`: `508` verified + `3,389` approved); Reading active `89/127` (`70.1%`: `12` verified + `77` approved); Listening `0/331` non-archived (`0.0%`) | **`4,253 / 6,963` (`61.1%`)** *(strictly raw `editorialStatus` = `approved` or `verified`, active non-archived core pool)* | Note: Vocab `auditStatus` marks `284` `VERIFIED_COMPLETE` + `70` `VERIFIED_IPA_CAMBRIDGE` (`354/2,454 = 14.4%`); Part 5 `editorialStatus` predates independent human review |
| **Independent Human Review Completion** | `0` across Vocab/Reading/Listening formal human-review sign-offs (`42` Listening pilot passages awaiting `qa/listening-pilot-reviewer.html`) | **`0.0%`** *(formal independent human-review ledger)* | Historical AI reviews (`Phase 18A/B/C`, `Phase 6B`, `Phase 16G`) are **not** counted as independent human review |
| **Owner Approval Completion (Data Governance)** | Formal `ownerApprovalStatus` present on live JSON = `0 / 6,963` active non-archived core records *(`0 / 7,110` total core library incl. archived & reserve; separate `DEC-009` approved `19/20` Grammar pilot overrides & `DEC-011` approved `50` Grammar Batch 1 override items in `DECISION_LOG.md`)* | **`0.0%`** *(in live JSON metadata)* | `DEC-009` (`19` Qs) & `DEC-011` (`50` Qs) are documented owner decisions in `DECISION_LOG.md`, NOT encoded on `lessons.json` |
| **Core Runtime Modules Implemented (UI + Logic)** | `19 / 21` TOEIC core modules fully wired (`foundation` objective scoring & real audio missing) | **`90.5%`** | Excludes optional `Speaking`, `Writing`, `IELTS` |
| **Automated QA Suite Execution (`package.json`)** | `28 / 28` suites PASS + `test_ux_polish_audit.mjs` PASS + build/lint/data integrity PASS | **`100.0%`** *(automated scope only)* | Headless Chromium only; does **not** prove WebKit/Firefox/real devices |
| **Browser / Real-Device Acceptance** | Browser engines: `1 / 4` (Chromium headless only; WebKit/Firefox `BLOCKED`, Edge `NOT_TESTED`); Real devices: `0 / 18` checklist cases | **`25.0%` engines / `0.0%` real devices** | `PASS_REAL_DEVICE: 0` |
| **Git / CI / Deployment Verification (Current Snapshot)** | `0 / 5` gates verified from this container (`LOCAL_GIT_UNAVAILABLE`) | **`0.0%`** *(current snapshot)* | Historical `DECISION_LOG.md` verified earlier SHAs (`30d1f434...`, `ff98d508...`) |

### Proposed Weighting Model (For Owner Approval — NOT Official)

| Domain | Proposed Weight | Rationale |
| --- | ---: | --- |
| Core Learning Data Completeness & Correctness (Vocab, Grammar, Part 5, Reading, Listening) | `35%` | Primary pedagogical value |
| Core Runtime Modules & State Persistence | `25%` | Working study tools & SRS safety |
| Human Editorial Review & Owner Approval Governance | `15%` | Gate between draft/AI content and trustworthy release |
| UI/UX, Responsive & Accessibility | `10%` | Cross-screen usability |
| Automated QA, Offline & PWA Infrastructure | `5%` | Regression & offline reliability |
| Cross-Browser, Real-Device & CI/CD Live Verification | `10%` | Real-world release safety |
| **Total** | **`100%`** | Requires explicit owner sign-off before calculating an official overall % |

---

## E. Overall Completion Percentage

**`OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.`** (`official_overall_percentage: null`)

---

## F. Workstream Completion Scorecard

| Workstream | Planned / Total | Completed (Def. Stated) | Partial | Remaining | Blocked | Deferred | Out-of-Scope | Verification | Confidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `WS-VOCAB` Vocabulary (`A–Z.json`) | `2,454` active | `267` (`editorialStatus: approved`) / `354` (`auditStatus` verified) | `2,100` (`NEEDS_REVIEW`) | `2,187` (unapproved) + `68` IPA HOLD + `1` colloc HOLD + `1` dup headword | `68` (IPA hold) | `0` | `996` (`39` `batch-*.json` archival) | `STRUCTURE_VERIFIED` | `HIGH` |
| `WS-GRAMMAR` Grammar (`lessons.json` + overrides) | `154` lessons / `1,078` quiz Qs | `154` structural lessons; `659/1,078` 4-opt `choiceExplanations` | `419` quiz Qs missing 4-opt `choiceExplanations` | `419` quiz Qs + `169` exercises missing 4-opt `choiceExplanations` + `154` raw `editorialStatus` | `0` | `1` pilot stem (`#4`) + `6` Batch 1 subs | `0` | `STRUCTURE_VERIFIED` | `HIGH` |
| `WS-PART5` Part 5 Practice Bank | `3,897` active (`4,003` total) | `3,897` (`508` verified + `3,389` approved) | `0` | `2,443` missing `contentSource`; `3,897` missing `ownerApprovalStatus` | `0` | `0` | `106` (`archived-duplicate`) | `CONTENT_REVIEWED_BY_AI` | `HIGH` |
| `WS-READING` Reading (`r8`) | `127` active (`162` total) | `89` (`12` verified + `77` approved, `445` Qs enriched) | `10` (`internal-editorial-reviewed`) | `28` `MISSING` status + `365` Qs without 4-opt `optionExplanations` + `162` missing `ownerApprovalStatus` | `0` | `22` (`reserve`) | `13` (`archived-reading-part5`) | `CONTENT_REVIEWED_BY_AI` | `HIGH` |
| `WS-LISTENING` Listening (`2.96.8`) | `240` unflagged + `91` reserve (`337` total) | **`0`** (`0` approved / `0` verified / `0` owner-approved) | `42` pilot AI-reviewed (`NOT_INDEPENDENT`) | `331` non-archived pending review/audio/optExp + `14` device TTS tests | **`331` (`LOCKED`)** | `91` (`reserve`) | `6` (`archived-duplicate`) | `IMPLEMENTED_UNVERIFIED` *(runtime PASS; content LOCKED)* | `HIGH` |
| `WS-RUNTIME` Core TOEIC Modules | `21` modules | `19` implemented & Chromium QA-verified | `2` (Roadmap evidence scoring, Listening audio) | Objective evidence wiring + Listening release unlock | `0` | `1` (`DEC-004` objective maps) | `3` (Speaking/Writing/IELTS optional) | `STRUCTURE_VERIFIED` | `HIGH` |
| `WS-UI-A11Y` UI/UX, Responsive & A11y | `3` P2 + `4` P3 + `2` OBS | `3` P2 fixed (`DEF-A11Y-001/002`, `DEF-UI-001`) | `3` `ACCEPTED_RISK` P3 | `0` P2; `3` `DEFERRED` (`DEF-A11Y-003`, `OBS-A11Y-004/005`) | `0` | `3` | `0` | `STRUCTURE_VERIFIED` | `HIGH` |
| `WS-QA-PWA` Automated QA, SW `r30`, Offline | `28` QA suites + SW `r30` | `28/28` QA + `test_ux_polish_audit` + offline/SWR/IDB | `0` | `0` automated | `0` | `0` | `0` | `PASS` *(Chromium headless)* | `HIGH` |
| `WS-XPLAT` Cross-Browser & Real Devices | `4` engines + `18` device cases | `1` engine (Chromium headless) / `0` device cases | `0` | `3` engines + `18` device cases | `2` (WebKit/Firefox absent) | `0` | `0` | `NOT_TESTED` / `BLOCKED` | `HIGH` |
| `WS-GIT-CI` Git, CI & Deployment | `5` gates | `0` (current snapshot) | `0` | `5` gates | `1` (`LOCAL_GIT_UNAVAILABLE`) | `0` | `0` | `BLOCKED` | `HIGH` |
| `WS-OPTIONAL` Optional Extensions (`Speaking`, `Writing`, `IELTS`) | `3` banks (`720` acad vocab, `17` speaking, `140` writing) | Present & routed (excluded from TOEIC core denominator) | — | Separate IELTS content & audio roadmap | `0` | — | **Excluded from TOEIC core** | `IMPLEMENTED_UNVERIFIED` | `MEDIUM` |

---

## G. Detailed Vocabulary Matrix (`data/vocabulary/A–Z.json`)

- **Total active records:** `2,454` (`uniqueIds: 2,454`, `uniqueHeadwords: 2,453`, `39` archival `batch-*.json` = `996` words excluded from runtime).
- **Duplicate headwords (live):** **`1` pair** — `"per diem"` (`per-diem-n`, `perdiem-n`). *(Historical `2026-12-21` roadmap listed `3` pairs; `non-compliance` & `non-compliant` no longer duplicate normalized headwords.)*
- **Field completeness across `2,454` records:**
  - `meaning_vi` (all senses): `2,454 / 2,454` (`100.0%`) | `2,619 / 2,619` senses
  - `definition_en` (all senses): `2,454 / 2,454` (`100.0%`) | `2,619 / 2,619` senses
  - `pos` (all senses): `2,619 / 2,619` senses (`100.0%`)
  - `phonetic.uk`: `2,454 / 2,454` (`100.0%`) | `phonetic.us`: `2,454 / 2,454` (`100.0%`)
  - `phonetic.uk === phonetic.us`: `1,137 / 2,454` (`46.3%` — valid for non-rhotic/identical words, **not** all errors)
  - Phase 16G `933`-record IPA audit cohort: `274` `CORRECTED`, `591` `VERIFIED_NO_CHANGE`, **`68` `HOLD`** (`HOLD_SCHEMA_REPRESENTATION`, `HOLD_SOURCE_CONFLICT`, `HOLD_NO_WRITTEN_IPA`, `HOLD_NO_STANDALONE_ENTRY`)
  - `cefr_level`: `2,454 / 2,454` (`100.0%`) | `level_basis`: `1,973 / 2,454` (`80.4%`) | `topics`: `2,454 / 2,454` (`100.0%`)
  - Multi-sense records (`>1` sense): `158 / 2,454` (`6.4%`)
  - `examples`: `2,454 / 2,454` (`2,620` total examples, `100%` with VI translation, `2,454/2,454` `≥` sense count)
  - `collocations`: `2,454 / 2,454` (`5,611` items: **`5,610` with inline VI gloss**, **`1` HOLD**: `downtime-n[1]` `" minimize downtime"` leading whitespace)
  - `tips`: `2,454 / 2,454` (`100.0%`)
  - `verb_forms`: `717 / 717` applicable verb records (`100.0%` populated; `1,737` non-verb N/A; `124` + `13` audited in Phases 17A/17B)
  - `word_family` (optional enrichment): `331 / 2,454` (`13.5%`)
  - `synonyms` (optional): `461 / 2,454` (`18.8%`) | `antonyms` (optional): `220 / 2,454` (`9.0%`)
  - **Provenance / Governance:** `auditStatus`: `284` `VERIFIED_COMPLETE`, `70` `VERIFIED_IPA_CAMBRIDGE`, **`2,100` `NEEDS_REVIEW`**; `editorialStatus`: `267` `approved`, **`2,187` `MISSING`**; `ownerApprovalStatus`: **`2,454` `MISSING`**.

---

## H. Detailed Grammar Matrix (`data/grammar/lessons.json` + `grammar-overrides.js`)

- **Raw dataset:** `154` lessons (`uniqueIds: 154`), `1,078` quiz questions (`uniqueQIds: 1,078`, `7` per lesson), `169` exercises.
- **Categories:** `VERB: 37`, `CLAUSE: 30`, `WORD: 28`, `MODIFIER: 26`, `SENTENCE: 15`, `TENSE: 10`, `OTHER: 8`.
- **Levels:** `B1: 47`, `B2: 44`, `B1–B2: 29`, `C1: 13`, `A2–B1: 10`, `A2: 5`, `A2–B2: 3`, `A1–A2: 2`, `A1–B1: 1`.
- **Field completeness (raw JSON):**
  - Lesson `formula`, `examples`, `tips`: `154 / 154` (`100.0%`) | `contentSource`: `17 / 154` (`11.0%`)
  - Quiz `explanation`: `1,078 / 1,078` (`100.0%`)
  - Quiz 4-opt `choiceExplanations`, `grammarRule`, `cefr`: **`659 / 1,078` (`61.1%`)** → `419` remaining
  - Quiz `tip`: `834 / 1,078` (`77.4%`)
  - Exercises `explanation`: `169 / 169` (`100.0%`) | 4-opt `choiceExplanations`: **`0 / 169` (`0.0%`)**
- **Runtime overrides (`assets/js/modules/grammar-overrides.js` — separate from raw JSON):**
  - `18` curated lessons (`90` curated question items)
  - `71` lessons with targeted question patches (`124` override items)
  - `12` curated Part 5 items (`GRAMMAR_OVERRIDES_META`)
- **Governance:** Raw JSON has `editorialStatus: 154/154 MISSING` & `ownerApprovalStatus: 154/154 MISSING`. Separate `DECISION_LOG.md` decisions: `DEC-009` owner-approved `19/20` pilot overrides (`#4` deferred pending stem fix); `DEC-011` owner-approved & deployed `50` Batch 1 overrides (remaining fallback backlog cited as `453`).

---

## I. Detailed Reading Matrix (`data/readings/reading-library-2.96.18-r8.json`) & Part 5 Bank

### Reading (`r8`, `162` passages, `810` questions)
- **By Part & Status:**
  - `Part 5`: `13` (`archived-reading-part5` — excluded from active runtime)
  - `Part 6`: `28` (`4` `verified`, `16` `approved`, `4` `internal-editorial-reviewed`, `4` `MISSING`)
  - `Part 7`: `121` (`8` `verified`, `61` `approved`, `6` `internal-editorial-reviewed`, `22` `reserve-pending-independent-review`, `24` `MISSING`)
- **Totals:** `12` `verified`, `77` `approved` (`89` enriched = `445` Qs in Phases `6B.1–6B.7`), `10` `internal-editorial-reviewed`, `28` `MISSING`, `22` `reserve-pending-independent-review`, `13` `archived-reading-part5`.
- **Active pool (`127`):** `89` enriched (`70.1%`), `10` internal-reviewed (`7.9%`), `28` missing status (`22.0%`).
- **Field completeness:** `translation` & `tips`: `162/162` (`100%`); `q.explanation`: `810/810` (`100%`); 4-opt `optionExplanations` & `singleAnswerReason`: **`445/810` (`54.9%`)**; `evidence`/`evidenceText`: **`317/810` (`39.1%`)**.
- **ID anomaly flagged:** `810` total questions vs **`745` `uniqueQIds`** (`65` duplicate or missing `id`/`qid` — recorded for investigation).
- **Governance:** `ownerApprovalStatus`: **`162 / 162 MISSING`**.

### Part 5 Practice Bank (`data/practice/part5-sentence-completion.json`)
- **Totals:** `4,003` questions (`3,897` active, `106` `archived-duplicate`, `uniqueIds: 4,003`).
- **Editorial status:** `508` `verified`, `3,389` `approved`, `106` `archived-duplicate`.
- **Fields:** `explanation` & `translationVi`: `4,003/4,003` (`100%`); 4-opt `optionExplanations`, `singleAnswerReason`, `tip`: `4,001/4,003` (`2` missing tips/optionExplanations — `archived-duplicate`); `contentSource`: `1,560/4,003` (`2,443` `MISSING`).
- **Governance:** `ownerApprovalStatus`: **`4,003 / 4,003 MISSING`**.

---

## J. Detailed Listening Matrix (`data/listening/listening-library-2.96.8.json`)

- **Totals:** `337` passages (`uniqueIds: 337`), `710` questions (`uniqueQIds: 710`), `647` segments.
- **By Part & Status:**
  - `Part 1` (`12`): `4` `reserve-pending-independent-review`, `8` `MISSING`; **`12/12` have `photo` (`assets/listening/*.jpg`)**.
  - `Part 2` (`145`): `35` `reserve`, `5` `archived-duplicate`, `105` `MISSING`.
  - `Part 3` (`96`): `28` `reserve`, `68` `MISSING`.
  - `Part 4` (`84`): `24` `reserve`, `1` `archived-duplicate`, `59` `MISSING`.
- **Totals by status:** `91` `reserve-pending-independent-review`, `240` `MISSING`, `6` `archived-duplicate` → **`0` approved, `0` verified, `0` release-eligible (`LOCKED`)**.
- **Fields:** `transcriptTranslation` & `tips`: `337/337` (`100%`); `q.explanation`: `710/710` (`100%`); 4-opt `optionExplanations`: **`0/710` (`0%`)**; real TOEIC audio recordings: **`0/337` (`0%`)**.
- **Playback engine:** General/Part directions, Part 1 Example + offline precached image, question-number cues, group-range notices, full Part 3/4 sequence, Mock Test wiring, and concise Synthetic TTS disclosure (`"Giọng đọc tổng hợp"` / `"Web Speech API · Synthetic TTS"`) are implemented and automated-QA verified (`test_listening_playback_engine.mjs`, `test_phase6c3_8_18_listening_l1.mjs`).
- **Human review status:** Phase 18C (`42` passages / `86` Qs) marked **`NOT_INDEPENDENT`** / **`PILOT_REVIEW_INCOMPLETE`**. Consolidated local workbench `qa/listening-pilot-reviewer.html` ready; `14` Synthetic TTS targets await real-device playback.

---

## K. Runtime / Module Completion Matrix (`21` TOEIC Core + `3` Optional)

| Module / Route | UI | Logic | Data Connected | Persistence | Error/Empty | Mobile/Tablet/Desktop (Chromium) | Automated QA | Human Accept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dashboard (`#/dashboard`) | YES | YES | YES | YES | YES | PASS | PASS | `NOT_TESTED` |
| Dictionary search/filter (`#/dictionary`) | YES | YES | YES | YES | YES | PASS (`768`/`1024` split) | PASS | `NOT_TESTED` |
| Vocab detail (`#/word`) | YES | YES | YES | YES | YES | PASS | PASS | `NOT_TESTED` |
| Flashcards (`#/flashcards`) | YES | YES | YES | YES (IDB) | YES | PASS | PASS | `NOT_TESTED` |
| Review Bank & SRS (`#/review`) | YES | YES | YES | YES (IDB) | YES | PASS | PASS | `NOT_TESTED` |
| Grammar (`#/grammar`) | YES | YES | YES (+overrides) | YES | YES | PASS | PASS | `NOT_TESTED` |
| Reading (`#/reading`) | YES | YES | YES (`r8`) | YES | YES | PASS | PASS | `NOT_TESTED` |
| Part 5 Practice (inside `#/reading` / `#/grammar`) | YES | YES | YES | YES | YES | PASS | PASS | `NOT_TESTED` |
| Listening (`#/listening`) | YES | YES | YES (`2.96.8`, **`LOCKED`**) | YES | YES (quarantine) | PASS | PASS | `NOT_TESTED` |
| Mock Test (`#/mocktest`) | YES | YES | YES (Listening locked) | YES | YES | PASS | PASS | `NOT_TESTED` |
| Learning Path / CEFR (`#/roadmap`) | YES | PARTIAL | YES (`pre-a1`, `b1-c1`, `alphabet`, `foundation-l/r`) | PARTIAL (`objectiveProgress` absent) | YES | PASS | PASS | `NOT_TESTED` |
| Onboarding (`#/welcome`) | YES | YES | YES | YES | YES | PASS | PASS | `NOT_TESTED` |
| Profile / Settings / Data (`#/settings`, `#/data`) | YES | YES | YES (backup/restore/SHA-1) | YES | YES | PASS | PASS | `NOT_TESTED` |
| Robot Buddy (`#/buddy`) | YES | YES | YES (`robot-library.json`) | YES | YES | PASS | PASS | `NOT_TESTED` |
| Notifications / Nav / Offline/Error/Empty | YES | YES | YES | YES | YES | PASS | PASS | `NOT_TESTED` |
| *Optional:* Speaking (`#/speaking`), Writing (`#/writing`), IELTS (`data/ielts/`) | YES | YES | YES (`17` / `140` / `720`) | YES | YES | PASS | PASS | `OUT_OF_SCOPE` (TOEIC core) |

---

## L–O. UI/UX, QA, Human Review & Git/CI/Deployment Summary

- **UI/UX & Accessibility (Section L):** `3/3` P2 defects fixed (`DEF-A11Y-001` `.page-h p`: `4.78:1`, `DEF-A11Y-002` `.gt`: `5.13:1`, `DEF-UI-001` `1366×768`/`1024×768` sidebar `0px` overflow); `1280×720` has `24px` **controlled internal sidebar scrolling** (all `14` items reachable by mouse/touch/keyboard at `44px`); `3` P3 `ACCEPTED_RISK` (`DEF-PWA-001`, `DEF-SW-001`, `DEF-META-001`); `3` P3 `DEFERRED` (`DEF-A11Y-003` viewport zoom policy, `OBS-A11Y-004` `.brand small` `4.26:1`, `OBS-A11Y-005` `.mut` outside card `4.19:1`). Screen-reader testing (VoiceOver/TalkBack/NVDA): `NOT_TESTED`.
- **Automated QA & Cross-Platform (Section M):** `compile_applet` PASS, `lint_applet` PASS (`0` warn / `0` err), `28/28` `package.json` QA suites PASS (`run_qa.mjs`: `30` keys true), `test_ux_polish_audit.mjs` PASS (`13` viewports, `0` overflow), SW `r29 → r30` upgrade + offline cold reload + deep-links + IDB + SWR CSS update PASS. **Browser engines:** Chromium PASS; WebKit/Firefox **`BLOCKED`**; Edge **`NOT_TESTED`**. **Real devices:** **`0/18`** executed (`NOT_TESTED`).
- **Human Review & Owner Approval (Section N):** Formal independent human review = **`0%`** across Vocab/Grammar/Reading/Listening. `ownerApprovalStatus` on live JSON = **`0%`**. Prior `DEC-009` (`19/20` Grammar pilot) & `DEC-011` (`50` Grammar Batch 1) approvals are recorded in `DECISION_LOG.md`.
- **Git / CI / Deployment (Section O):** **`LOCAL_GIT_UNAVAILABLE`** (`hasGitDir: false`, `git` CLI `2.34.1`). Commit, push, GitHub Actions QA, Pages deployment, and live-site smoke tests are unverified for this snapshot.

---

## P. Conflicts & Lineage Reconciliation

| ID | Topic | Older / Conflicting Report | Current Authoritative Value | Reason |
| --- | --- | --- | --- | --- |
| `CF-01` | Branch, SW & `data/**` count | `PROJECT_STATUS.md` (`2026-12-21`): `candidate`, `r19`, `89` files | `main` target, **`r30`**, **`92`** files (`data/manifest.json` + live disk) | Historical snapshot superseded by later phases |
| `CF-02` | Vocab duplicate headwords | `DATA_DEVELOPMENT_ROADMAP.md` (`2026-12-21`): `3` pairs | **`1` pair** (`per diem`: `per-diem-n`, `perdiem-n`) | Live `A–Z.json` scan confirms 2 earlier pairs no longer duplicate |
| `CF-03` | Vocab missing UK IPA & tips | `DATA_DEVELOPMENT_ROADMAP.md`: `1,830` missing UK IPA, `1,725` missing tips | **`0`** missing UK IPA, **`0`** missing tips *(but `68` IPA `HOLD` + `2,100` `NEEDS_REVIEW`)* | Enriched in subsequent Phases 13–17 |
| `CF-04` | Listening reserve count | `DATA_DEVELOPMENT_ROADMAP.md`: `94` reserve | **`91`** reserve, `6` archived-duplicate, `240` missing (`337` total) | Live `listening-library-2.96.8.json` |
| `CF-05` | `run_qa.mjs` assertion count | `FINAL_ACCEPTANCE_REMEDIATION.md:115`: "29 internal checks" | **`30`** boolean keys in `QA_COMPLETE` JSON output | Exact count from live stdout |
| `CF-06` | `ux-polish.css` line citations | `FINAL_CROSS_PLATFORM_ACCEPTANCE_AUDIT.md`: lines `93` / `38`, `42px` overflow | Lines **`79`** / **`24`**, **`54px`** (`scrollH - clientH`) before fix | Corrected in remediation report & live DOM |
| `CF-07` | Grammar `503` vs `453` fallbacks | `PROJECT_STATUS.md`: `503` | `DECISION_LOG.md`: `453` after Batch 1 (`-50`) | Sequential phase progression (`DEC-011`) |

---

## Q. Remaining Prioritized Work Roadmap

| Work Item | Scope | Remaining Units | Priority | Owner / Human / Device / Auto | Closure Evidence |
| --- | --- | --- | :---: | --- | --- |
| `REM-P0-01` | Git/CI/Deploy verification on `main` | `5` gates | **P0** *(release)* | Owner / No / No / Yes (CI) | Commit SHA, Actions QA PASS, Pages deploy, live `r30`, SHA-256 check |
| `REM-P1-01` | Listening human review & `DEC-006` audio decision | `42` pilot passages / `86` Qs / `14` TTS targets + `337` gate | **P1** | **Yes / Yes / Yes / Yes** | Exported `listening-pilot-human-review-*.json` + owner decision in `DECISION_LOG.md` |
| `REM-P1-02` | Real-device & WebKit/Firefox/Edge acceptance | `3` engines + `18` test cases | **P1** | No / Yes / **Yes** / Yes (WebKit/Firefox) | Screenshots/videos with exact OS/browser versions |
| `REM-P1-03` | Reading QID uniqueness check (`810` total vs `745` unique) | `65` duplicate/missing IDs | **P1** | Yes / No / No / Yes | Audit report proving no SRS key collision |
| `REM-P1-04` | Vocab `68` IPA `HOLD` + `1` `downtime-n[1]` + `1` `per diem` pair (`DEC-005`) | `70` items | **P1** | Yes / Yes / No / Yes | Source citations + alias map test if IDs change |
| `REM-P2-01` | Grammar remaining `419` quiz Qs + `169` exercises 4-opt explanations + pilot `#4` stem | `588` Qs/ex + `1` stem | **P2** | Yes / Yes / No / Yes | Updated overrides + permutation QA PASS |
| `REM-P2-02` | Reading remaining `28` `MISSING` + `10` internal-reviewed passages (`365` Qs w/o 4-opt optExp) | `38` passages | **P2** | Yes / Yes / No / Yes | Enriched `optionExplanations`/`singleAnswerReason` |
| `REM-P2-03` | Vocab `2,100` `NEEDS_REVIEW` editorial review + `2,187` missing `editorialStatus` | `2,100–2,187` records | **P2** | Yes / Yes / No / Yes | Batch review ledgers + owner sign-off |
| `REM-P2-04` | Deferred A11y (`OBS-A11Y-004` `4.26:1`, `OBS-A11Y-005` `4.19:1`, `DEF-A11Y-003`) | `3` items | **P2** | **Yes** / No / No / Yes | Owner `ACCEPTED_RISK` sign-off or CSS fix |
| `REM-P3-01` | Optional roadmap evidence wiring (`DEC-004`), `word_family`/syn/ant enrichment, `DEC-003` backup UX, `Part 5` `2,443` `contentSource` | Backlog | **P3** | Yes / Optional / No / Yes | Product decision + phased implementation |

---

## R. Accepted Risks & Deferred Items

- **`ACCEPTED_RISK`:** `DEF-PWA-001` (`icon-maskable.svg` vector master), `DEF-SW-001` (`skipWaiting`/`clients.claim` + SWR + `controllerchange` notice), `DEF-META-001` (screenshot mtimes), `1280×720` sidebar `24px` controlled internal scrolling (`44px` floor preserved).
- **`DEFERRED`:** `DEF-A11Y-003` (viewport zoom policy), `OBS-A11Y-004` (`.brand small` `4.26:1`), `OBS-A11Y-005` (`.mut` outside card `4.19:1`), `DEC-003` (backup replace/merge UX), `DEC-004` (unlinked objective maps & `foundation-reading-extended.json`), `91` Listening reserve & `22` Reading reserve passages.

---

## S. Master Definition of Done & Final 10-Question Conclusion

### Milestone Status
- **M1 — `DATA_COMPLETE`:** **`NOT_MET`** (`68` Vocab IPA holds, `2,100` `NEEDS_REVIEW`, `419` Grammar Qs w/o 4-opt `choiceExplanations`, `65` Reading non-unique QIDs, `Listening` `0` audio / `0/710` `optionExplanations`).
- **M2 — `LEARNING_READY`:** **`NOT_MET`** (blocked by Listening `LOCKED` & audio/human review gates).
- **M3 — `CROSS_PLATFORM_READY`:** **`NOT_MET`** (WebKit/Firefox `BLOCKED`, `0/18` real-device checks, screen reader `NOT_TESTED`).
- **M4 — `SHARE_READY`:** **`NOT_MET`** (requires M2 + M3 + owner sign-off on accepted risks).
- **M5 — `RELEASE_READY`:** **`NOT_MET`** (requires M4 + Git/CI/Pages deployment + live `r30` & post-deploy SHA-256 verification).

### 10 Evidence-Based Final Answers
1. **TOEIC learning content implemented:** `2,454` Vocab, `154` Grammar (`1,078` quiz Qs + `169` ex), `3,897` active Part 5 (`4,003` total), `127` active Reading (`162` total), `337` Listening passages (`0` real audio; `LOCKED`).
2. **Quality-verified:** Strict raw `editorialStatus` (`approved`/`verified`) = **`4,253 / 6,963` (`61.1%`)** active non-archived core records; Vocab `auditStatus` verified = `354/2,454` (`14.4%`); Grammar 4-opt quiz explanations = `659/1,078` (`61.1%`); Reading enriched = `89/127` (`70.1%`).
3. **Human-reviewed (independent formal ledger):** **`0.0%`** (`42` Listening pilot passages ready in `qa/listening-pilot-reviewer.html`).
4. **Owner-approved (live JSON metadata):** **`0.0%`** on JSON (`DEC-009` approved `19/20` Grammar pilot overrides & `DEC-011` approved `50` Batch 1 overrides in `DECISION_LOG.md`).
5. **Core runtime modules complete:** **`19 / 21` (`90.5%`)** implemented & Chromium QA-verified (missing objective-evidence modules + real Listening audio).
6. **Automated QA passed:** **`100.0%`** (`28/28` `package.json` suites, `test_ux_polish_audit.mjs`, build, lint `0/0`, data integrity, SW `r30` offline/SWR/IDB) — **headless Chromium only**.
7. **Before real-world acceptance:** Run WebKit/Firefox/Edge + `18` real-device checks (`IPH/IPD/AND/TAB/DT`) + screen reader spot check.
8. **Before `LEARNING_READY`:** Resolve Listening pilot human review + `DEC-006` audio strategy, Vocab `68` IPA holds/`per diem`/`downtime-n[1]`, and Reading `65` non-unique QIDs.
9. **Before `SHARE_READY`:** Achieve `LEARNING_READY` + `CROSS_PLATFORM_READY` + owner sign-off on deferred A11y/zoom items & honest disclosures.
10. **Before `RELEASE_READY`:** Complete `SHARE_READY` + external Git commit/push to `main` + CI PASS + Pages deployment + live `r30` & post-deploy SHA-256 verification.

**OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.** *(See proposed weighting model in Section D for owner sign-off.)*
