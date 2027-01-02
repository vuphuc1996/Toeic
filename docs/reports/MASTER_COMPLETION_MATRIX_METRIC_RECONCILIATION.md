# MASTER COMPLETION MATRIX — METRIC RECONCILIATION & OFFICIAL PROGRESS VALIDATION

- **Project:** TOEIC Dictionary & Workspace (`v2.96.18`, SW `toeic-workspace-shell-v2.96.18-r30`)
- **Audit Mode:** **`STRICT_READ_ONLY`** (zero changes to source, `data/**`, `assets/**`, `manifest.json`, CSS, SW, governance, or original `MASTER_COMPLETION_MATRIX.{md,json}`)
- **Generated:** `2027-01-02T00:05:00-08:00`
- **Target Branch:** `main` *(`LOCAL_GIT_UNAVAILABLE` — `.git` absent)*
- **Listening Release Gate:** **`LOCKED`** (`0` approved / `0` verified / `0` owner-approved / `0` authentic recordings)
- **Official Overall Percentage:** **`null`** (**`NOT YET ESTABLISHED`**)

---

## 1. Executive Verdict

> **Official Verdict:**  
> **`4,253 / 6,963 = 61.1%` is classified as `INVALID_FOR_OVERALL_PROGRESS`.**  
> It is arithmetically reproducible from raw fields (`(267 + 0 + 3,897 + 89 + 0) / (2,454 + 154 + 3,897 + 127 + 331) = 4,253 / 6,963 = 61.08%`), **but semantically and methodologically invalid** because it sums heterogeneous units, treats Reading and Listening `reserve` pools inconsistently, lets Part 5 dominate `56.0%` of the denominator (`91.6%` of the numerator), and conflates incompatible `editorialStatus` meanings.  
> **It is NOT replaced with another mixed aggregate.**  
> **`OFFICIAL OVERALL COMPLETION PERCENTAGE: NOT YET ESTABLISHED.`** (`official_overall_percentage: null`)

### Status Summary
- **`IMPLEMENTATION_COMPLETE`:** `PARTIAL` (`18 / 20` core capabilities `IMPLEMENTED`, `2 / 20` `IMPLEMENTED_PARTIAL` — Listening authentic audio/unlock & Mock Test Listening gate; `DEC-004` objective-evidence engine reclassified as `OPTIONAL_OUT_OF_SCOPE`)
- **`LEARNING_READY`:** **`NO`**
- **`SHARE_READY`:** **`NO`**
- **`RELEASE_READY`:** **`NO`**

---

## 2. All Detected Arithmetic, Schema & Factual Inconsistencies (Original `MASTER_COMPLETION_MATRIX`)

| ID | Original Claim (`MASTER_COMPLETION_MATRIX`) | Verified Live Evidence | Classification | Impact |
| --- | --- | --- | --- | --- |
| `REC-01` | `4,253 / 6,963 = 61.1%` combined `editorialStatus` | Arithmetically `4,253 / 6,963 = 61.08%`, **but** mixes headwords, lessons, single Part 5 Qs, multi-Q Reading passages & multi-Q Listening passages; Part 5 is **`56.0%`** of denominator & **`91.6%`** of numerator; Reading excludes `22` reserve while Listening includes `91` reserve | **`INVALID_FOR_OVERALL_PROGRESS`** | Masks `0%` Listening, `0%` Grammar raw, `10.9%` Vocab |
| `REC-02` | `CF-02`: Vocab has only `1` duplicate headword (`per diem`) | Punctuation-stripped normalized scan proves **ALL `3` pairs still exist**: `noncompliance` (`non-compliance-n`/`noncompliance-n`), `noncompliant` (`non-compliant-adj`/`noncompliant-adj`), `perdiem` (`per-diem-n`/`perdiem-n`) | **`FACTUAL_ERROR`** | Original audit understated `DEC-005` duplicate scope (`3` pairs, not `1`) |
| `REC-03` | `REM-P1-03`: Reading has `65` "duplicate or missing QIDs" posing SRS collision risk | `qDupIdCount = 0`; **100% (`65 / 65`)** of missing QIDs are inside **`archived-reading-part5`** (`13` archived passages × `5` Qs). Active Reading (`127` / **`635` Qs**) & Reserve (`22` / **`110` Qs**) have **100% unique QIDs** | **`OVERSTATED_ACTIVE_RISK`** | Reclassifies `REM-P1-03` from P1 active SRS risk to archived-only hygiene |
| `REC-04` | Grammar `grammar-overrides.js` described as `18` curated lessons + `12` curated Part 5 items (easily read as `30`) | `GRAMMAR_OVERRIDES_META`: **`curatedLessonsCount = 18`** (**`12` `toeic-part5-*` + `6` non-Part 5**, `90` total curated items) + **`questionPatchLessonsCount = 71`** (`124` override items) + `clonedSignaturesCount = 7` | **`AMBIGUOUS_COUNTING`** | Eliminates risk of double-counting `12` Part 5 curated lessons |
| `REC-05` | `placementSubmit()` noted as not persisting (echoing superseded `ROADMAP_EVIDENCE_AUDIT.md`) | Live `assets/js/modules/content.js:363-371` calls `savePlacement()`, writing `{ans, done, score, total, cefr, at}` to `ctx.progress.placement` in IndexedDB | **`STALE_EVIDENCE`** | Diagnostic persistence works today; only `objectiveProgress` (`DEC-004`) is absent |
| `REC-06` | `19 / 21` core modules (only `15` grouped rows in Section K; treated `DEC-004` as missing core) | Reconciled explicit list = **`20` approved core capabilities** (`18` `IMPLEMENTED` + `2` `IMPLEMENTED_PARTIAL`) + `1` `OPTIONAL_OUT_OF_SCOPE` (`DEC-004` objective-evidence engine, `NEEDS_PRODUCT_DECISION`) + `3` optional banks (`speaking`, `writing`, `ielts`). Also Part 5 is **not** inside `#/reading` or `#/grammar`; `practicePart5Active()` is loaded by **`learn.js` (`#/mocktest`)** | **`DENOMINATOR_SCOPE_ERROR`** | Clarifies exact `IMPLEMENTATION_COMPLETE` scope |
| `REC-07` | `28 / 28` QA = "`100.0%` automated QA" | `package.json` registers `28` commands (`run_qa.mjs` + `27` `test_*.mjs`). On disk in `qa/` there are **`71` `test_*.mjs` + `run_qa.mjs` = `72` test scripts** (**`44` `test_*.mjs` NOT wired into `package.json`**, incl. `test_listening_playback_engine.mjs`, `test_listening_pilot_review_harness.mjs`, `test_phase6c3_8_18_listening_l1.mjs`, `test_ux_polish_audit.mjs`) | **`OVERBROAD_COVERAGE_LABEL`** | `100%` applies strictly to *registered `package.json` suite execution*, NOT total scripts or requirement coverage |
| `REC-08` | Listening omitted `reviewStatus`, `mockExamEligibility`, `photoSourceType`, and Q/segment status breakdowns | Live `listening-library-2.96.8.json`: `reviewStatus` = `16` reserve / `321` `MISSING`; `mockExamEligibility` = `19` `excluded-until-independent-review` / `318` `MISSING`; Part 1 `photoSourceType` = `8` `licensed-stock` + `4` `ai-generated`; Qs = `195` reserve / `507` `MISSING` / `8` archived (`710`); segments = `194` reserve / `447` `MISSING` / `6` archived (`647`) | **`OMITTED_GOVERNANCE_FIELDS`** | Completes Listening release-gate audit |
| `REC-09` | Part 5 `2` missing `optExp4`/`tip` and `2,443` missing `contentSource` unsplit by status | Cross-tab proves both missing `optExp4`/`tip` items are **`archived-duplicate`** (`3,897 / 3,897` active = **`100.0%`** core learning fields!). Missing `contentSource` = **`2,441` active `approved` + `2` `archived-duplicate`** (`1,456 / 3,897 = 37.4%` active sourced) | **`MINOR_POOL_CONFLATION`** | Active Part 5 field completeness is `100%` except `contentSource` (`37.4%`) |
| `REC-10` | Vocabulary `synonyms`/`antonyms` stored on `senses[]`, not top-level; `collocationsHold` script note | Confirmed live: `synonyms` (`461` words) & `antonyms` (`220` words) live on `senses[]`; `word_family` (`331` words) is top-level. `downtime-n[1]` (`" minimize downtime"`) has leading whitespace | **`SCHEMA_CLARIFIED`** | Prevents future top-level field misreads returning `0` |

---

## 3. Homogeneous Dataset-Level Inventory (No Mixed Denominators)

Each dataset uses its own **native homogeneous units**. Units are **never summed across datasets** without an owner-approved normalization/weighting rule.

### A. Vocabulary (`data/vocabulary/A–Z.json` — `26` active files; `39` archival `batch-*.json` = `996` words excluded)

| Unit | Total | Populated / Valid | Remaining / Issue | % |
| --- | ---: | ---: | ---: | ---: |
| Headword records (`id` unique: `2,454`) | `2,454` | `2,454` present (`2,451` unique normalized; `3` dup pairs) | `3` normalized dup pairs (`DEC-005`) | `100.0%` present |
| Senses (`meaning_vi`, `definition_en`, `pos`) | `2,619` | `2,619` (`158` multi-sense words) | `0` missing core sense fields | `100.0%` |
| Examples (with VI translation) | `2,620` | `2,620` (`2,454/2,454` words covered) | `0` missing VI | `100.0%` |
| IPA (`phonetic.uk` / `phonetic.us`) | `2,454` | `2,454` UK / `2,454` US (`1,137` `uk === us`) | `68` Phase 16G `HOLD` items | `100.0%` populated / `92.7%` of `933` cohort resolved |
| Collocations | `5,611` | `5,610` inline VI gloss (`2,454/2,454` words) | `1` trim issue (`downtime-n[1]`) | `99.98%` |
| Optional/secondary fields (`verb_forms`, `cefr_level`, `level_basis`, `topics`, `tips`, `word_family`, `synonyms`, `antonyms`) | `2,454` (`717` verbs) | `verb_forms`: `717`; `cefr_level`: `2,454`; `level_basis`: `1,973`; `topics`: `2,454`; `tips`: `2,454`; `word_family`: `331`; `senses[].synonyms`: `461`; `senses[].antonyms`: `220` | `level_basis`: `481` missing; optional enrichments open | By field |

**Vocabulary Status Cross-Tabulation (`2,454` records — NO field interchange):**
- `VERIFIED_COMPLETE` + `editorialStatus: approved` + `ownerApprovalStatus: MISSING` = **`267`** (`10.9%`)
- `VERIFIED_COMPLETE` + `editorialStatus: MISSING` + `ownerApprovalStatus: MISSING` = **`17`** (`0.7%`)
- `VERIFIED_IPA_CAMBRIDGE` + `editorialStatus: MISSING` + `ownerApprovalStatus: MISSING` = **`70`** (`2.9%`)
- `NEEDS_REVIEW` + `editorialStatus: MISSING` + `ownerApprovalStatus: MISSING` = **`2,100`** (`85.6%`)
- `auditStatus` sum: `284 + 70 + 2,100 = 2,454` | `editorialStatus: approved` = `267/2,454` (`10.9%`) | `auditStatus` verified = `354/2,454` (`14.4%`) | `ownerApprovalStatus` = **`0/2,454` (`0.0%`)** | `releaseEligible` = **`0/2,454` (`MISSING`)** | `auditDate` = **`0/2,454` (`MISSING`)**.

---

### B. Grammar (`data/grammar/lessons.json` + `assets/js/modules/grammar-overrides.js`)

| Unit | Total | Populated / Valid | Remaining | % |
| --- | ---: | ---: | ---: | ---: |
| Lessons (unique `id`: `154`; `contentBatch: batch-025`: `9`, `MISSING`: `145`) | `154` | `154` `formula`, `examples`, `tips`; `17` `contentSource` | `137` missing `contentSource` | `100.0%` core fields |
| Quiz questions (`lesson.questions`, unique `id`: `1,078`) | `1,078` | `1,078` `explanation`; `834` `tip`; **`659` 4-opt `choiceExplanations` / `grammarRule` / `cefr`** | `419` missing 4-opt `choiceExplanations`; `244` missing `tip` | **`61.1%`** 4-opt |
| Exercises (`lesson.exercises`, unique `id`: `169`) | `169` | `169` 4-choice & `explanation` | `169` missing 4-opt `choiceExplanations` | `0.0%` 4-opt |
| Runtime overrides (`grammar-overrides.js`, separate from raw JSON) | — | **`18` curated lessons** (`12` `toeic-part5-*` + `6` non-Part 5 = **`90` items**) + **`71` patched lessons** (`124` items) | Pilot `#4` stem deferred + `6` Batch 1 subs | Runtime overlay |

**Grammar Raw Status Fields:** `editorialStatus`: `154/154` `MISSING` (`1,078/1,078` Qs `MISSING`); `auditStatus`: `154/154` `MISSING`; `ownerApprovalStatus`: `154/154` `MISSING` (`1,078/1,078` Qs `MISSING`); `releaseEligible`: `154/154` `MISSING`. *(Separate `DECISION_LOG.md` approvals: `DEC-009` `19/20` pilot overrides; `DEC-011` `50` Batch 1 overrides.)*

---

### C. Part 5 Sentence Completion (`data/practice/part5-sentence-completion.json`)

| Unit / Cross-Tab | Active (`3,897`) | Archived-Duplicate (`106`) | Total (`4,003`) | % of Active |
| --- | ---: | ---: | ---: | ---: |
| `answerIndex` | `3,897` | `106` | `4,003` | `100.0%` |
| `explanation` & `translationVi` | `3,897` | `106` | `4,003` | `100.0%` |
| 4-opt `optionExplanations`, `singleAnswerReason`, `tip` | **`3,897`** | `104` (`2` missing) | `4,001` | **`100.0%`** |
| `contentSource` populated | **`1,456`** (`508` verified + `948` approved) | `104` | `1,560` | **`37.4%`** |
| `editorialStatus: verified` | `508` | `0` | `508` | `13.0%` |
| `editorialStatus: approved` | `3,389` | `0` | `3,389` | `87.0%` |
| `auditStatus` / `ownerApprovalStatus` / `releaseEligible` | `0` (`MISSING`) | `0` (`MISSING`) | `0` (`MISSING`) | **`0.0%`** |

---

### D. Reading (`data/readings/reading-library-2.96.18-r8.json`)

| Pool / Status | Passages | Questions | `uniqueQIds` / Missing QID | 4-opt `optionExplanations` & `singleAnswerReason` | `evidence`/`evidenceText` | `mock: false` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Active: `verified`** (P6: `4`, P7: `8`) | `12` | `60` | `60` / `0` | `60` | `0` | `4` |
| **Active: `approved`** (P6: `16`, P7: `61`) | `77` | `385` | `385` / `0` | `385` | `185` | `16` |
| **Active: `internal-editorial-reviewed`** (P6: `4`, P7: `6`) | `10` | `50` | `50` / `0` | `0` | `24` | `4` |
| **Active: `MISSING`** (P6: `4`, P7: `24`) | `28` | `140` | `140` / `0` | `0` | `21` | `4` |
| **Subtotal Active** | **`127`** | **`635`** | **`635` / `0`** | **`445` (`70.1%`)** | **`230` (`36.2%`)** | `28` |
| **Reserve (`reserve-pending-independent-review`, P7)** | `22` | `110` | `110` / `0` | `0` | `87` | `0` |
| **Archived (`archived-reading-part5`, P5)** | `13` | `65` | **`0` / `65`** | `0` | `0` | `0` |
| **Grand Total** | **`162`** | **`810`** | **`745` / `65`** | `445` (`54.9%`) | `317` (`39.1%`) | `28` |

- **Document shapes (`162` passages):** `single_text: 132`, `docs:1: 13`, `docs:2: 12`, `docs:3: 5`.
- **Governance fields:** `translation` & `tips`: `162/162` (`100%`); `q.explanation`: `810/810` (`100%`); `auditStatus`, `ownerApprovalStatus`, `releaseEligible`, and question-level `q.editorialStatus`: **`0` (`MISSING` across all `162` passages / `810` Qs)**.

---

### E. Listening (`data/listening/listening-library-2.96.8.json` — **`LOCKED`**)

**Confirmed:** The `331` non-archived Listening passages **DO include the `91` `reserve-pending-independent-review` passages** (`240 MISSING + 91 reserve = 331`, plus `6 archived-duplicate` = `337`).

| Status | Passages | P1 / P2 / P3 / P4 | Questions | Segments | Authentic Audio | Synthetic TTS Available |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| `reserve-pending-independent-review` | **`91`** | `4 / 35 / 28 / 24` | `195` | `194` | `0` | Script/TTS runtime only (`LOCKED`) |
| `MISSING` (`editorialStatus` absent) | **`240`** | `8 / 105 / 68 / 59` | `507` | `447` | `0` | Script/TTS runtime only (`LOCKED`) |
| `archived-duplicate` | **`6`** | `0 / 5 / 0 / 1` | `8` | `6` | `0` | Quarantined |
| **Total** | **`337`** | **`12 / 145 / 96 / 84`** | **`710`** | **`647`** | **`0 / 337` (`0.0%`)** | **Web Speech API (unverified on real devices)** |

- **Additional Listening live fields:**
  - `reviewStatus`: `16` `reserve-pending-independent-review`, `321` `MISSING`
  - `mockExamEligibility`: `19` `excluded-until-independent-review`, `318` `MISSING`
  - `photo` (Part 1): `12 / 12` (`8` `licensed-stock`, `4` `ai-generated`)
  - `transcriptTranslation` & `tips`: `337 / 337` (`100%`) | `q.explanation`: `710 / 710` (`100%`) | 4-opt `optionExplanations`: **`0 / 710` (`0.0%`)**
  - `q.mockEligible: false`: `13` (`MISSING` passages) + `2` (`archived-duplicate`) = `15`
  - `auditStatus`, `ownerApprovalStatus`, `releaseEligible`, `q.editorialStatus`: **`0` (`MISSING` across all `337` passages / `710` Qs)**
  - **Runtime gate (`shared.js:summarizeListeningInventory`):** `releaseEligible = 0` (`approved = 0`, `verified = 0`, `reserve = 91`, `missing = 240`, `quarantined = 6`, `other = 0`).

---

## 4. Why `4,253 / 6,963 = 61.1%` Is `INVALID_FOR_OVERALL_PROGRESS`

1. **Non-homogeneous unit addition:** Sums `2,454` vocabulary headwords + `154` grammar lessons + `3,897` single Part 5 questions + `127` Reading passages (`635` Qs) + `331` Listening passages (`702` Qs).
2. **Part 5 domination:** Part 5 single questions represent **`56.0%`** of the denominator (`3,897 / 6,963`) and **`91.6%`** of the numerator (`3,897 / 4,253`). Equal weighting across the 5 datasets drops raw `editorialStatus` from `61.1%` to **`36.2%`**.
3. **Asymmetric reserve inclusion:** Excludes Reading's `22` `reserve` passages while including Listening's `91` `reserve` passages. (Excluding both reserves gives `6,872`, still heterogeneous and still invalid.)
4. **Incompatible status semantics:** `editorialStatus = approved/verified` reflects AI batch enrichment in Part 5/Reading, partial legacy verification in Vocab (`267` of `284` `VERIFIED_COMPLETE`), and is wholly absent on raw Grammar (`0/154`) despite owner-approved runtime overrides (`DEC-009`/`DEC-011`).

**Conclusion:** Marked **`INVALID_FOR_OVERALL_PROGRESS`**. Track each dataset in its own native unit and denominator.

---

## 5. Owner Approval & Human Review Reconciliation (7 Separate Categories)

| Category | Exact Count / % | Evidence Source | Notes |
| --- | ---: | --- | --- |
| 1. **Product / Scope Decisions** (`DEC-001..011`) | **`6 / 11` (`54.5%`)** decided/scoped (`DEC-002, 007, 008, 009, 010, 011`) | `docs/reports/DECISION_LOG.md` | `5` open `NEEDS_PRODUCT_DECISION`: `DEC-001, 003, 004, 005, 006` |
| 2. **Content Policy Approvals** | `DEC-009` (`2026-12-21`) & `DEC-011` (`2026-12-23`) | `docs/reports/DECISION_LOG.md` | Approves `grammar-overrides.js` pattern & Batch 1 (`50` items) — **policy/override ≠ full dataset approval** |
| 3. **Individual Record Owner Approval (`ownerApprovalStatus` live JSON)** | Vocab `0/2,454` (`0.0%`); Grammar `0/154` (`0.0%`, `69` override items in `DECISION_LOG.md`); Part 5 `0/3,897` (`0.0%`); Reading `0/127` (`0.0%`); Listening `0/331` (`0.0%`) | Live JSON datasets | Missing JSON metadata does **not** erase `DEC-009`/`DEC-011`, but `DEC-009`/`DEC-011` do **not** approve unreviewed records |
| 4. **Human Content Review (non-AI)** | Grammar `69` owner-reviewed override items (`19` pilot + `50` Batch 1); Vocab/Reading/Listening **`0` formal ledgers** | `DECISION_LOG.md` / report register | AI self-reviews (`Phase 6B`, `16G`, `18A/B/C`) are **excluded** |
| 5. **Independent Human Review** | **`0.0%`** across all `5` core datasets (`42` Listening pilot passages / `86` Qs pending) | `qa/listening-pilot-reviewer.html` | `PHASE_6C_3_8_18C` explicitly marked `NOT_INDEPENDENT` |
| 6. **Physical-Device Listening Acceptance** | **`0 / 14`** TTS targets (`0.0%`); **`0 / 18`** device cases (`0.0%`) | `FINAL_MANUAL_ACCEPTANCE_AND_RELEASE_GATE_PACK.json` | Playwright emulation ≠ physical device |
| 7. **Release Eligibility** | Listening runtime gate **`0 / 337` (`0.0%`, `LOCKED`)**; `releaseEligible` field `MISSING` across all 5 datasets | `shared.js:summarizeListeningInventory` + live JSON | Cannot claim release eligibility without formal sign-offs |

---

## 6. Reconciled Module Implementation Inventory (`20` Approved Core + `1` Unapproved `DEC-004` + `3` Optional)

| # | Module / Capability | Status | Source Evidence | Runtime / Data Dependency | QA Coverage (Chromium) | Remaining Acceptance |
| --- | --- | :---: | --- | --- | --- | --- |
| 1 | Dashboard | `IMPLEMENTED` | `screens.js` (`reg('dashboard')`) | `progress.js`, `evaluation.js` | `run_qa.mjs`, `ux_polish` | Real-device & human visual |
| 2 | Dictionary search/filter | `IMPLEMENTED` | `dictionary.js` (`reg('dictionary')`) | `data/vocabulary/A–Z.json` | `test_phase5_vocabulary.mjs` | Real-device split-view check |
| 3 | Vocabulary detail | `IMPLEMENTED` | `dictionary.js` (`reg('word')`) | `A–Z.json`, `related-terms.json` | `test_phase5_vocabulary.mjs` | Real-device check |
| 4 | Flashcards | `IMPLEMENTED` | `learn.js` (`reg('flashcards')`) | IDB SRS state | `test_flashcard_learning_flow.mjs` | Real-device touch/flip check |
| 5 | Review Bank & SRS | `IMPLEMENTED` | `learn.js` (`reg('review')`), `review-bank.js` | IDB SRS keys | `test_srs_classification.mjs` | Real-device check |
| 6 | Grammar & Quiz | `IMPLEMENTED` | `content.js`, `grammar-overrides.js` | `lessons.json`, `irregular-verbs.json` | `test_phase4a/4b`, `shuffle` | Remaining `419` 4-opt Qs |
| 7 | Reading (Parts 6/7) | `IMPLEMENTED` | `content.js` | `reading-library-2.96.18-r8.json` | `test_phase6b1..6b7` | `28` `MISSING` + `10` internal |
| 8 | Part 5 Practice Bank | `IMPLEMENTED` | `loader.js:practicePart5Active()`, `learn.js` | `part5-sentence-completion.json` | `test_phase6a_part5.mjs` | No standalone route; active in Mock Test |
| 9 | Learning Path CEFR & Diagnostic | `IMPLEMENTED` | `content.js` (`savePlacement()` persists!) | `pre-a1-a1`, `b1-c1`, `alphabet`, `foundation-l/r`, `placement-diagnostic` | `run_qa.mjs` | Real-device check |
| 10 | Onboarding | `IMPLEMENTED` | `screens.js` (`reg('welcome')`) | `progress.js` | `run_qa.mjs` | Real-device check |
| 11 | Profile & Settings | `IMPLEMENTED` | `screens.js` (`reg('settings')`) | `store.js`, `avatars.js` | `run_qa.mjs` | Real-device check |
| 12 | Data Management / Backup / SHA-1 | `IMPLEMENTED` | `screens.js` (`reg('data')`) | `loader.js`, `verifyAllCachedSha1` | `test_data_cache_update.mjs`, `storage_integrity` | `DEC-003` UX choice |
| 13 | Robot Buddy | `IMPLEMENTED` | `screens.js` (`reg('buddy')`), `ui/buddy.js` | `robot-library.json` | `run_qa.mjs` | Real-device check |
| 14 | Navigation & Dirty-Route Guards | `IMPLEMENTED` | `router.js` | Hash routes (`14` nav / `16` total) | `ux_polish`, `run_qa.mjs` | Keyboard/real-device check |
| 15 | Notifications / Modals / Loading Lock | `IMPLEMENTED` | `ui/toast.js`, `dialog.js`, `loading.js` | Global UI layer | `test_global_loading_and_interaction_lock.mjs` | Screen-reader check |
| 16 | Offline App Shell / PWA / SWR | `IMPLEMENTED` | `sw.js` (`r30`, `39` assets), `ui/pwa.js` | CacheStorage `toeic-workspace-data-v1` | `test_phase6c3_7_4`, `ux_polish` | Real iOS/Android Airplane Mode |
| 17 | Progress Store & Normalization | `IMPLEMENTED` | `data/store.js`, `data/progress.js` | IndexedDB | `test_storage_integrity.mjs` | Real-device quota test |
| 18 | Evaluation / Skill Summary | `IMPLEMENTED` | `data/evaluation.js` | L/R scored vs W/S self-practice | `test_master_task.mjs` | Real-device check |
| 19 | **Listening** | **`IMPLEMENTED_PARTIAL`** | `content.js`, `listening/{playback-engine,profiles,question-renderer}.js` | `listening-library-2.96.8.json` (**`LOCKED`**) | `test_phase6c2a`, `test_listening_playback_engine`, `18_l1` | **`0` authentic audio**, `14` device TTS tests, human review |
| 20 | **Mock Test** | **`IMPLEMENTED_PARTIAL`** | `learn.js` (`reg('mocktest')`), `sessions.js` | Part 5/6/7 live; **Listening locked** | `run_qa.mjs`, `test_phase6c2a` | Listening portion unavailable until unlocked |
| — | *Objective-Evidence Scoring (`DEC-004`)* | **`OPTIONAL_OUT_OF_SCOPE`** | `foundation-evidence.js` / `learning-outcome-progress.js` absent | `5` unlinked `data/learning-path/*.json` | None | **Pending `DEC-004` product decision — NOT approved core** |
| — | *Speaking / Writing / IELTS Bridge* | **`OPTIONAL_OUT_OF_SCOPE`** | `#/speaking`, `#/writing`, `data/ielts/*` | `17` / `140` / `720` items | Basic route checks | Excluded from TOEIC core denominator |

**Reconciled core implementation ratio:**
- Excluding `DEC-004` (`OPTIONAL_OUT_OF_SCOPE`): **`18 / 20` (`90.0%`)** `IMPLEMENTED`, **`2 / 20` (`10.0%`)** `IMPLEMENTED_PARTIAL`, **`0 / 20`** `NOT_IMPLEMENTED`.
- Under the old `21`-item framing (only if owner approves `DEC-004` as mandatory core): **`18 / 21` (`85.7%`)** `IMPLEMENTED`, `2 / 21` `IMPLEMENTED_PARTIAL`, `1 / 21` `NOT_IMPLEMENTED`.

---

## 7. QA Suites vs. Platform Coverage Distinction

| Dimension | Numerator / Denominator | Exact % | Scope / Limitation |
| --- | ---: | ---: | --- |
| Registered `package.json` QA script execution | **`28 / 28`** | `100.0%` | Pass rate of registered commands **only** — NOT project test coverage |
| Total `qa/` test scripts wired into `package.json` | **`28 / 72`** | `38.9%` | `44` `qa/test_*.mjs` scripts exist outside `package.json` (`1` `run_qa.mjs` + `71` `test_*.mjs`) |
| Approved requirement-level test coverage | `NOT_ESTABLISHED` | `null` | No formal requirement-to-test traceability matrix exists |
| Chromium headless runtime verification | `1 / 1` | `100.0%` | Automated emulation only (not physical Chrome/Android) |
| WebKit verification | `0 / 1` | `0.0%` | `BLOCKED` (binary absent in `/ms-playwright`) |
| Firefox verification | `0 / 1` | `0.0%` | `BLOCKED` (binary absent in `/ms-playwright`) |
| Edge verification | `0 / 1` | `0.0%` | `NOT_TESTED` |
| Physical-device acceptance checklist | **`0 / 18`** | `0.0%` | `IPH-01..05`, `IPD-01..04`, `AND-01..03`, `TAB-01..02`, `DT-01..04` |
| Accessibility (automated contrast + keyboard) | `2 / 2` P2 fixed (`3` P3 `DEFERRED`) | Partial | Screen reader (VoiceOver/TalkBack/NVDA): **`NOT_TESTED`** (`0%`) |
| Human visual acceptance | `0 / 14` routes | `0.0%` | `NOT_TESTED` |

---

## 8. Consistent 11-Indicator Progress Model (No Cross-Indicator Masking)

| # | Indicator | Unit | Denominator | Numerator | Value | Inclusion / Exclusion Policy | Confidence |
| --- | --- | --- | ---: | ---: | ---: | --- | :---: |
| 1 | `CONTENT_IMPLEMENTATION` | Native record existence | No approved target count (`6,872` active excl. reserves / `6,963` non-archived) | Present | Structural presence only | Existence ≠ quality or approval | `HIGH` |
| 2 | `CONTENT_STRUCTURAL_VALIDATION` | Dataset integrity & active schema | `92` files / `91` manifest entries | `92` / `91` (`0` active QID dups) | **`100.0%`** | Excludes `65` archived Reading missing QIDs | `HIGH` |
| 3 | `CONTENT_QUALITY_VERIFICATION` | Equal-weight mean across 5 core datasets | `5` datasets | Vocab `10.9%`, Grammar 4-opt `61.1%`, Part 5 `100.0%`, Reading `70.1%`, Listening `0.0%` | **`48.4%`** *(strict raw `editorialStatus`: **`36.2%`**)* | Excludes archived/reserve; **never** uses Part 5 record count as weight | `HIGH` |
| 4 | `HUMAN_REVIEW` | Formal non-AI human review ledgers | `5` core datasets | `0` complete ledgers (`69` Grammar overrides in `DECISION_LOG.md`) | **`0.0%`** formal | AI reviews excluded | `HIGH` |
| 5 | `INDEPENDENT_REVIEW` | Independent human sign-offs | `5` core datasets (`42` pilot Listening priority) | `0` signed exports | **`0.0%`** | `18C` marked `NOT_INDEPENDENT` | `HIGH` |
| 6 | `OWNER_APPROVAL` | `ownerApprovalStatus` on live JSON | `5` core datasets | `0` live JSON records | **`0.0%`** live JSON | `DEC-009`/`DEC-011` tracked separately (`69` override items) | `HIGH` |
| 7 | `CORE_RUNTIME_IMPLEMENTATION` | Approved core TOEIC capabilities | `20` (excl. `DEC-004`) | `18` full (`2` partial) | **`90.0%`** | Excludes Speaking/Writing/IELTS/`DEC-004` | `HIGH` |
| 8 | `AUTOMATED_QA` | Registered `package.json` commands | `28` registered (`72` on disk) | `28` PASS | **`100.0%`** reg / **`38.9%`** wired | Chromium headless only | `HIGH` |
| 9 | `BROWSER_COMPATIBILITY` | Browser engines | `4` (Chromium, WebKit, Firefox, Edge) | `1` (Chromium headless) | **`25.0%`** | WebKit/Firefox `BLOCKED`, Edge `NOT_TESTED` | `HIGH` |
| 10 | `REAL_DEVICE_ACCEPTANCE` | Physical-device test cases | `18` | `0` | **`0.0%`** | Emulation excluded | `HIGH` |
| 11 | `DEPLOYMENT_READINESS` | Current-snapshot Git/CI/Deploy gates | `5` | `0` | **`0.0%`** | `LOCAL_GIT_UNAVAILABLE` | `HIGH` |

---

## 9. Proposed Weights (Owner Review Only) & Sensitivity Analysis

**`approved_weights: null`** | **`official_overall_percentage: null`**

### Proposed Weights (Sum = `100%`)
| Bucket | Proposed Weight | Rationale | Current Input (Traceable) |
| --- | ---: | --- | ---: |
| Core Content Quality (equal 5-dataset mean) | `35%` | Primary pedagogical value; equal dataset weight prevents Part 5 skew | `48.4%` *(strict raw: `36.2%`)* |
| Core Runtime Implementation | `25%` | Working study modules & IndexedDB persistence | `18 / 20` = `90.0%` |
| Human Review & Owner Approval Governance | `15%` | Separates AI drafts from trustworthy release content | `0.0%` |
| UI/UX, Responsive & Accessibility | `10%` | Cross-screen usability | `6 / 9` = `66.7%` (`3` P2 fixed + `3` P3 accepted) |
| Automated QA & Offline/PWA | `5%` | Regression safety & offline reliability | `28 / 28` = `100.0%` *(wired: `38.9%`)* |
| Cross-Browser, Real Device & CI/CD | `10%` | Real-world release safety | `(1/4 + 0/18 + 0/5) / 3` = `8.3%` |

### Sensitivity Analysis (**PROVISIONAL ILLUSTRATION ONLY — NOT OFFICIAL**)
| Scenario | Weights (DQ / RT / HO / UI / QA / XP) | DQ Basis | QA Basis | Provisional Illustrative % |
| --- | --- | --- | --- | ---: |
| **A. Proposed Balanced** | `35 / 25 / 15 / 10 / 5 / 10` | `48.4%` (Eq5) | `100.0%` (`28/28`) | **`51.9%`** |
| **B. Strict Governance / Release-Gate** | `25 / 15 / 30 / 5 / 5 / 20` | `36.2%` (Eq5 strict) | `38.9%` (`28/72`) | **`29.5%`** |
| **C. Engineering / Implementation-Heavy** | `20 / 40 / 5 / 15 / 10 / 10` | `48.4%` (Eq5) | `100.0%` (`28/28`) | **`66.5%`** |
| **D. Content-First** | `50 / 20 / 15 / 5 / 5 / 5` | `48.4%` (Eq5) | `100.0%` (`28/28`) | **`51.0%`** |
| **E. Balanced + Strict Raw `editorialStatus`** | `35 / 25 / 15 / 10 / 5 / 10` | `36.2%` (Eq5 strict) | `100.0%` (`28/28`) | **`47.7%`** |

**Spread:** **`29.5%` to `66.5%`** (`37.0` percentage points) from identical evidence — proving why an official overall percentage **must wait** for owner approval of weights and scoring rules.

---

## 10. Consolidated Prioritized Remaining-Work Register

| Workstream | Priority | Remaining Units | Dependencies | Human Reviewer | Owner Decision | Real Device | Definition of Completion |
| --- | :---: | ---: | --- | :---: | :---: | :---: | --- |
| **Git / CI / Deployment Verification** | **P0** *(release)* | `5` gates | External Git repo | No | Yes | No | Commit SHA on `main`, Actions QA PASS, Pages deploy, live `r30`, SHA-256 unchanged |
| **Listening Human Review & Audio Decision** | **P1** | `42` pilot / `86` Qs / `14` TTS (`337` gate) | `qa/listening-pilot-reviewer.html`, `DEC-006` | **Yes** | **Yes** | **Yes** | Exported human ledger + `DEC-006` strategy + authentic audio or signed TTS-only policy |
| **Browser & Physical-Device Acceptance** | **P1** | `3` engines + `18` cases + screen reader | WebKit/Firefox installs + devices | **Yes** | No | **Yes** | Dated screenshots/clips with OS/browser versions & `PASS` log |
| **Vocabulary Correctness & Enrichment** | **P1/P2** | `68` IPA `HOLD` + `3` dup pairs (`DEC-005`) + `1` colloc trim + `2,100` `NEEDS_REVIEW` | `DEC-005` + IDB alias map if IDs change | **Yes** | **Yes** | No | Source-cited fixes, `0` unapproved dups, batch editorial sign-offs |
| **Grammar Pedagogical Quality** | **P2** | `419` quiz Qs + `169` ex 4-opt + pilot `#4` stem + `6` Batch 1 subs | `DEC-009`/`DEC-011` overlay pattern | **Yes** | **Yes** | No | Complete 4-opt explanations + permutation QA PASS |
| **Reading Content & Identity** | **P2** | `28` `MISSING` + `10` internal (`190` active Qs w/o 4-opt); `22` reserve; `65` archived missing QIDs | Editorial batch workflow | **Yes** | **Yes** | No | Enriched `optionExplanations`/`singleAnswerReason`; archived-only QID policy documented |
| **Part 5 Explanation & Provenance** | **P3** | `2,441` active missing `contentSource` + `ownerApprovalStatus` | Owner provenance policy | Optional | **Yes** | No | `contentSource` backfilled or signed `ACCEPTED_RISK`; owner batch sign-off |
| **Runtime Scoring & Deferred Decisions** | **P3** | `DEC-004` (`objectiveProgress` / `foundation-reading-extended`), `DEC-003` backup UX, `DEF-A11Y-003`, `OBS-A11Y-004/005` | Product decisions | No | **Yes** | No | Written `DEC` resolution + targeted code/QA only if promoted to scope |

---

## 11. Limitations & Unresolved Questions

1. **No owner-approved global weighting model** (`official_overall_percentage = null`).
2. **No approved master target count** for each content library (current library sizes are used as operational denominators).
3. **`LOCAL_GIT_UNAVAILABLE`** — `.git` is absent; remote SHAs (`30d1f434...`, `ff98d508...`) cannot be verified here.
4. **No requirement-to-test traceability matrix** — `28/28` reflects registered `package.json` suite execution only.
5. **Unresolved owner decisions:** `DEC-001` (zoom policy), `DEC-003` (backup replace/merge), `DEC-004` (objective-evidence modules), `DEC-005` (`3` duplicate Vocab pairs + `7` ID mismatches), `DEC-006` (authentic Listening audio vs TTS-only disclosure), `OBS-A11Y-004/005` (AA contrast strictness).
6. **Listening remains `LOCKED`; `RELEASE_READY = false`.**
