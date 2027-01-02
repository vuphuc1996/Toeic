# PHASE 6C.3.8.20 — Grammar Content Correctness & Pedagogical Quality Completion

- **Mode:** `EVIDENCE_BASED_IMPLEMENTATION`
- **Target:** `main` workspace
- **Date:** `2027-01-02`
- **Outcome:** `HOLD_PENDING_OWNER_AUTHORIZATION` — **`0` source/data edits applied** (all `69` owner-approved overrides pass with `0` defects; every remaining defect/backlog item sits explicitly outside existing `DEC-009` / `DEC-011` authorization).
- **Git Status:** `LOCAL_GIT_UNAVAILABLE`

---

## A. Live Grammar Inventory (Raw vs Runtime vs Overrides vs Approved)

| Inventory | Lessons | Quiz Qs | Exercises | 4-Opt `choiceExplanations` | Non-Generic Specific 4-Opt | Generic Fallback | Tips | Rule |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **A. Raw (`data/grammar/lessons.json`)** | `154` | `1,078` | `169` (`58` lessons) | `659/1,078` (`419` missing) | — | — | `834` | `659` |
| **B. Effective Runtime (post-override)** | `154` | `1,078` | `169` (`58` lessons) | `1,078/1,078` + `169/169` | `754` quiz (`69.9%`) + `28` ex (`16.6%`) | `324` quiz + `141` ex (`465` total) | `868` quiz + `28` ex | `754` quiz + `28` ex |
| **C. Overrides (`grammar-overrides.js`)** | `18` curated / `71` patch | `0` curated active* / `95` patched | `28` patched | `0` double-counted | — | — | — | — |
| **D. Owner-Approved (`DECISION_LOG.md`)** | `0/154` raw | `69` runtime overrides | incl. in `19` pilot | `69/69` verified clean | `69/69` | `0` | `69/69` | `69/69` |

\* All `18` legacy `CURATED_LESSON_QUESTIONS` (`12` `toeic-part5-*` + `6` non-Part-5 = `90` items) are **inactive at runtime** because Phase 4A replaced those lessons with `7` `contentVersion >= 2` questions in `data/grammar/lessons.json`. Zero double-counting occurs.

- **Structure:** `154/154` lessons have exactly `7` quiz questions (`419` original + `351` Phase 4A + `308` Phase 4B = `1,078` unique QIDs, `0` duplicate stems, `0` cloned lessons, `1,078/1,078` valid answer keys).
- **By Category (quiz Qs):** `VERB 259`, `CLAUSE 210`, `WORD 196`, `MODIFIER 182`, `SENTENCE 105`, `TENSE 70`, `OTHER 56`.
- **By Level (quiz Qs):** `B1 329`, `B2 308`, `B1–B2 203`, `C1 91`, `A2–B1 70`, `A2 35`, `A2–B2 21`, `A1–A2 14`, `A1–B1 7`.
- **Raw metadata:** `editorialStatus=MISSING` (`154/154`), `ownerApprovalStatus=MISSING` (`154/154`), `auditStatus=MISSING` (`154/154`).
- **Lesson theory:** `154/154` have `title`, `summary`, `formula`, `formulaCue`, Vietnamese `explanation`, and `≥5` translated examples; `49` lessons lack lesson-level `tips[]`.
- **Raw answer-key skew:** `[426, 256, 222, 174]` (`A = 39.5%`), mitigated at runtime by deterministic `displayPerm()` shuffling.
- **Raw short/non-VI vs runtime:** `41` short (`<35` chars) and `10` English-only raw explanations all become **`0`** short and **`0`** English-only at effective runtime.

---

## B. Source & Historical Count Reconciliation

- **Generic fallback reconciliation:** Historical `GRAM002_BATCH_ROADMAP.md` listed `503` → `453` after Batch 1 (pre-Phase 4A). After Phase 4A reconstructed the `70` cloned lessons into `351` `contentVersion >= 2` items, **live effective quiz generic fallback count is `324`** (asserted in `qa/test_grammar_shuffle_explanations.mjs:397`), broken down as:
  - **Tier:** `hasRT: 114`, `noRT_ge60: 38`, `noRT_lt60: 172`
  - **Category:** `VERB: 78`, `WORD: 62`, `MODIFIER: 62`, `CLAUSE: 58`, `SENTENCE: 36`, `TENSE: 16`, `OTHER: 12`
  - **Level:** `B2: 137`, `B1: 129`, `C1: 52`, `A2: 6`
  - **Origin:** `original: 114`, `phase4b: 0`, `other: 210`
- **Preserved exercises (`169`):** `28` have specific 4-option rationales; **`141`** use generic fallback (`465` combined across quiz + exercises).
- All `8` flagged items from `P1_GRAMMAR_351_EDITORIAL_REVIEW.md` (`sentence-svo-q4`, `present-perfect-q2`, `conditionals-q3`, `gerund-infinitive-business-verbs-toeic-q3`, `batch025-parallel-structure-toeic-q3`, `batch025-parallel-structure-toeic-q5`, `batch025-articles-institutional-nouns-toeic-q1`, `batch026-conditionals-toeic-q1`) are already resolved in live `contentVersion >= 2` data.

---

## C. Exact Owner-Authorized Scope (`DEC-009` & `DEC-011`)

- **`DEC-009` (`2026-12-21`, `OWNER_APPROVED_19_OF_20_PILOT4_DEFERRED`):** Approves `19/20` pilot overrides in `assets/js/modules/grammar-overrides.js` (`#1–#3, #5–#20`). Excludes `#4` (`parts-of-speech-ex-1`). **Explicitly does NOT authorize modifying `data/grammar/lessons.json`.**
- **`DEC-011` (`2026-12-23`, `IMPLEMENTED_PUSHED_CI_VERIFIED_DEPLOYED`):** Approves `50` Batch 1 overrides in `assets/js/modules/grammar-overrides.js`. Excludes `6` deferred items (`q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`) and `3` protected-data stem items (`parts-of-speech-ex-1`, `parts-of-speech-ex-2`, `q-mka-1`). **Zero edits authorized to `data/grammar/lessons.json`.**
- **`GRAM002_BATCH_ROADMAP.md` (Batches 2–10):** Explicitly marked `PLANNED / NOT_STARTED` (*"scope is NOT yet locked by the owner"*).
- **Result:** Because all `69` authorized items (`19 + 50`) passed live inspection with **`0` real defects**, and every open defect/backlog item falls outside existing authorization, **`0` source or data files were edited** in this phase.

---

## D–F. Confirmed Defects, Explanations & Distractors

- **Confirmed grammar correctness defect (`1`, `HOLD` — unauthorized in `data/grammar/lessons.json`):**
  - `toeic-make-keep-find-object-adj` / `q-mka-1`: `"Automated templates make report writing much _____."` (`efficient`) — `much` cannot modify positive-degree gradable adjective `efficient`. Proposed fix: `"much more _____."` (or drop `"much"`). Explicitly excluded by `DEC-011`.
- **Stem format defects (`2`, `HOLD` — unauthorized in `data/grammar/lessons.json`):**
  - `parts-of-speech-ex-1` (Pilot `#4`) & `parts-of-speech-ex-2`: Vietnamese instruction + trailing space inside English stem. Explicitly excluded by `DEC-009` / `DEC-011`.
- **Explanation quality classification (effective runtime):**
  - Quiz (`1,078`): `COMPLETE_AND_CLEAR: 748`, `COMPLETE_BUT_NEEDS_CLARITY: 6`, `PARTIAL: 0`, `GENERIC_OR_NON_SPECIFIC: 323`, `INCORRECT: 1` (`q-mka-1`), `MISSING: 0`.
  - Exercises (`169`): `COMPLETE_AND_CLEAR: 28`, `GENERIC_OR_NON_SPECIFIC: 141`.
  - `6` terse-rationale items outside Pilot/Batch 1 (`PROPOSED_SCOPE`): `toeic-causative-have-get-make-let-q5`, `toeic-correlative-conjunctions-agreement-q3`, `toeic-perfect-participle-having-v3-q3`, `toeic-perfect-participle-having-v3-q5`, `toeic-modal-verbs-advice-necessity-q3`, `toeic-noun-modifiers-vs-adjectives-q3`.
  - **`0`** hardcoded `A/B/C/D` letters inside any `choiceExplanations[]`; `41` legacy `A./B.` prefixes in `explanation` are stripped/deduped at render time by `formatExplanationHtml(..., { dedupeLetterLines: true })`.
- **Weak distractor & near-duplicate (`1` pair, `HOLD`):**
  - `toeic-active-vs-passive-participles-feelings-q3` (`"New hires found the onboarding checklist very _____."`, choices `helpful / helped / helpingly / help`) vs approved Batch 1 `q-mka-3` (`"New hires found the onboarding checklist extremely _____."`, Jaccard `0.75`). Unnatural distractor `helpingly` and objective drift; rewrite proposed for Batch 2+.

---

## G–H. Duplicates & Override Hygiene

- **Exact duplicate stems:** `0` raw, `0` runtime.
- **Cloned lessons:** `0` raw, `0` runtime.
- **Dead legacy overrides (`DEFERRED` cleanup, `0` learner impact):** `18` `CURATED_LESSON_QUESTIONS` arrays (bypassed by `contentVersion >= 2`) + `1` unused patch entry (`toeic-prep-time-by-until-within[1]`).

---

## I–K. Changed Files & Checksums (Unchanged)

- **Changed lesson/question IDs:** None (`0`).
- **Files created:** `docs/reports/PHASE_6C_3_8_20_GRAMMAR_QUALITY_COMPLETION_REPORT.{md,json}`.
- **Checksums verified unchanged:**
  - `data/grammar/lessons.json`: SHA-1 `c7beeb1a1a5b6f302cdfced36302159709430daf` · SHA-256 `16561e45ccb18006109f24039bb93ba15fb192365ab06568b2049fca1e6ca084` (`1,770,742` bytes)
  - `assets/js/modules/grammar-overrides.js`: SHA-1 `963d9f5721e1de4c67b2240160ab6224be2a467c` · SHA-256 `f999d150e715696a70da3ee1814d4fcb0051c03efb31069b849679128dd3ba38` (`256,015` bytes)
  - `data/manifest.json`: SHA-1 `b0557fef8e26c4d654833e6c2ae01dc6936481cb` · SHA-256 `a5c6f8845dccd6e704a91cc4bb5ee41cbb28fece34125aefd728e4184d9621a6`
  - `data/**`: `8377ae43f5fa0243d78547422977bba31e7313a33eb0f0378b7bd6edce4755b5`
  - Protected `data/vocabulary` (post-19): `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
  - Protected `data/readings`: `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
  - Protected `data/listening`: `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
  - Protected `data/practice`: `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
  - Protected `assets/listening`: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
  - Service Worker unchanged: `toeic-workspace-shell-v2.96.18-r30`

---

## L–M. Verification & Preservation Proof

- **Build:** `PASS`
- **Lint:** `PASS` (`runtimeFilesChecked=28`, `qaFilesChecked=75`, `coreJsonChecked=5`, `warnings=0`, `errors=0`)
- **Integrity:** `PASS` (`count=92`, `matches=91/91`, `self_excluded=true`, `audio=13`)
- **Grammar & SRS QA Suites (`5/5 PASS`):** `test_grammar_shuffle_explanations.mjs` (`7,546` checks, `480` pilot, `1,200` batch1, `324` remaining fallback, `0` failures), `test_phase4a_grammar_srs.mjs` (`8,424` perms), `test_phase4b_grammar_expansion.mjs` (`7,392` perms, `1,247` unique SRS keys), `test_p1b.mjs` (`7Q` + responsive), `test_srs_classification.mjs` (`21/21`).
- **Preservation:** `154/154` lesson IDs, `1,078/1,078` quiz QIDs, `169/169` exercise IDs, `1,247/1,247` unique SRS keys, Review Bank identities, Mock Test history, and all protected datasets intact.

---

## N–P. Outstanding Items, Approvals Required & Completion Metrics

- **Required owner approvals to proceed:**
  1. Lock scope for **Batches 2–10** (`324` remaining quiz generic fallbacks, starting with `114` Tier 1 `hasRT` items) and decide on `141` exercise fallbacks.
  2. Approve a dedicated source-data PR for **`data/grammar/lessons.json`** stem fixes (`q-mka-1`, `parts-of-speech-ex-1`, `parts-of-speech-ex-2`) with coordinated manifest/SHA-256 updates.
  3. Decide editorial disposition for the `6` deferred Batch 1 items (`q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`) and near-duplicate rewrite (`toeic-active-vs-passive-participles-feelings-q3`).
  4. Complete independent human review & owner sign-off for raw lessons.
- **Separate completion statuses:**
  - `IMPLEMENTED` (7-question structure): `154/154` (`100%`)
  - `STRUCTURE_VERIFIED`: `1,078/1,078` quiz + `169/169` exercises (`100%`)
  - `CONTENT_REVIEWED_BY_AI`: `1,078/1,078` quiz + `169/169` exercises scanned
  - Specific non-generic 4-option explanations: **`754/1,078` (`69.9%`)** quiz · **`28/169` (`16.6%`)** exercises · **`782/1,247` (`62.7%`)** combined
  - `OWNER_APPROVED` runtime overrides (`DEC-009` + `DEC-011`): **`69`**
  - `HUMAN_REVIEWED` / `INDEPENDENTLY_REVIEWED` / `OWNER_APPROVED` / `RELEASE_ELIGIBLE` (raw lessons): **`0/154` (`0%`)**
