# Phase 6C.3.8.22 — Grammar Owner Decision Dossier

- **Date:** 2027-01-02
- **Mode:** Strictly Read-Only Adjudication (`NO SOURCE OR DATA CHANGES`)
- **Target:** `main` | **Project:** TOEIC Dictionary
- **Final Status:** **`READ_ONLY_DOSSIER_COMPLETE`**
- **Git / Remote CI / Deploy:** **`LOCAL_GIT_UNAVAILABLE`** (`.git` absent) / **`NOT_RUN`**
- **Governance Notice:** AI inspection and passing QA suites are **not** owner approval or independent human review. All unresolved items remain **`HOLD`**, and `editorialStatus` / `ownerApprovalStatus` / release eligibility are unchanged (`0/154` raw lessons release-eligible).

---

## 1. Authoritative Baseline Reconciliation (Raw Source vs Effective Runtime)

Reconciled against `DECISION_LOG.md`, Batch 2A reports, Batch 2B reports, live `data/grammar/lessons.json`, and `assets/js/modules/grammar-overrides.js` (`applyGrammarRuntimeOverrides`):

| Layer | Metric | Verified Value |
|---|---|---:|
| **Raw Source** (`lessons.json`) | Lessons / Quiz / Exercises / Total | `154` / `1,078` / `169` / **`1,247`** |
| **Raw Source** | Quiz items with raw `choiceExplanations` | `659` (`0` match runtime fallback template) |
| **Raw Source** | Exercises with raw `choiceExplanations` | `0` |
| **Raw Source** | `editorialStatus` / `ownerApprovalStatus` set | `0 / 154` (all `unset`) |
| **Effective Runtime** | Quiz specific 4-option rationales | **`776 / 1,078` (`72.0%`)** |
| **Effective Runtime** | Quiz generic fallbacks | **`302`** |
| **Effective Runtime** | Exercise specific 4-option rationales | **`32 / 169` (`18.9%`)** |
| **Effective Runtime** | Exercise generic fallbacks | **`137`** |
| **Effective Runtime** | Combined specific 4-option / generic fallbacks | **`808` (`64.8%`) / `439`** |
| **Identity & Governance** | Unique IDs / Duplicate IDs / Unique SRS keys | **`1,247` / `0` / `1,247`** |
| **Approved Overrides** | Prior owner-approved (`DEC-009` `19` + `DEC-011` `50`) | **`69` preserved** |
| **Batch 2B Overrides** | New 4-option Vietnamese rationale overrides | **`20` preserved** |
| **Deferred `DEC-011`** | Substituted editorial queue items | **`6` remain `HOLD`** |

- **Note on Pilot `#2` (`toeic-prep-time-by-until-within-q2`):** One entry in `QUESTION_OVERRIDES_BY_LESSON` (keyed by index `'1'`) intentionally replaces raw stem/choices/answer at runtime under owner-approved `DEC-009`. This is **not** unintended drift.
- **SRS / Review Bank Key Mechanics (`assets/js/modules/review-bank.js`):** Grammar keys use `grammar:${lessonId}:${questionId}` (adding `:v${contentVersion}` when `contentVersion >= 2`); exercises use `grammar-ex:${lessonId}:${exerciseId}`. Preserving `lessonId`, `id`, and `contentVersion` preserves the SRS key, though `questionFingerprint(q)` changes whenever stem or choices change. For substantive rewrites that alter what is tested, bumping `contentVersion: 2` is recommended.

---

## 2. Four Existing Unresolved Items (Full Context)

1. **`toeic-active-vs-passive-participles-feelings-q3`** (`B1`, `MODIFIER`, `questions[2]`, legacy key `grammar:toeic-active-vs-passive-participles-feelings:q2:eh800u`)
   - **Stem:** `"New hires found the onboarding checklist very _____."` | **Choices:** `["helpful", "helped", "helpingly", "help"]` | **Answer:** `0` (`"helpful"`)
   - **Lesson objective:** Distinguish `-ing` vs `-ed` participle adjectives.
   - **Active override (Batch 2A):** Explains `find + O + very + Adj` and warns `'helpingly'` is unnatural/rare.
   - **Defects:** `DISTRACTOR_DEFECT` (`'helpingly'` unnatural; standard adverb is `'helpfully'`), `NEAR_DUPLICATE` (Jaccard `0.75` vs Batch 1 `q-mka-3`), `STEM_DEFECT` (objective drift — tests `find + O + Adj`).
   - **Options:** (A) Minimal choice-only fix `'helpingly' → 'helpfully'` + override update (preserves stem/key/ID/SRS, leaves duplicate/drift intact). (B) Full `-ing/-ed` rewrite with `contentVersion: 2` (requires owner & human review). **Status: `HOLD`.**

2. **`toeic-perfect-participle-having-v3-q1`** (`C1`, `CLAUSE`, `questions[0]`, legacy key `grammar:toeic-perfect-participle-having-v3:q0:58kjmt`)
   - **Stem:** `"Having _____ all safety checks, the plane cleared for takeoff."` | **Choices:** `["passed", "pass", "passing", "to pass"]` | **Answer:** `0` (`"passed"`)
   - **Active override (Batch 2B):** Teaches `Having + V3/ed` and notes `'the plane was cleared for takeoff'` ellipsis caveat.
   - **Defect:** `STEM_DEFECT` — omitted passive auxiliary `'was'`.
   - **Proposed correction:** Change `'cleared'` → `'was cleared'` in `data/grammar/lessons.json`, trim obsolete caveat in `grammar-overrides.js`, update manifest SHA-1 and 3 QA hash guards. Choices, answer key, and SRS key unchanged. **Status: `HOLD`.**

3. **`toeic-prepositions-of-time-by-until-within-q1`** (`B1`, `WORD`, `questions[0]`, legacy key `grammar:toeic-prepositions-of-time-by-until-within:q0:1nkizst`)
   - **Stem:** `"All expense claims must be filed _____ the end of the month."` | **Choices:** `["by", "until", "during", "for"]` | **Answer:** `0` (`"by"`)
   - **Active override (Batch 2B):** Contrasts `by` / `until` / `during` / `for` + `within` duration.
   - **Defect:** `NEAR_DUPLICATE` — cross-bucket Jaccard `0.778` duplicate of `DEC-009` Pilot-approved `prepositions-time-deadlines-toeic-ex-1` (`"submitted"` vs `"filed"`). Grammar and answer are valid.
   - **Proposed correction:** Rewrite **`q1` stem only** (Pilot `ex-1` untouched) to a distinct deadline scenario keeping answer `'by'` (e.g., `"Final vendor invoices must be approved _____ 5:00 p.m. on Friday."`). Owner to choose `contentVersion: 1` vs `2`. **Status: `HOLD`.**

4. **`modal-verbs-ex-1`** (`B1–B2`, `VERB`, `exercises[0]`, choiceIds `grammar:modal-verbs:1:choice:1..4`)
   - **Stem:** `"Applicants _____ submit the form before Friday. (bắt buộc)"` | **Choices:** `["must", "might", "would", "could have"]` | **Answer:** `0` (`"must"`)
   - **Active override (Batch 2A):** 4-option Vietnamese rationale (`minCE = 86`).
   - **Defect:** `HINT_DEFECT` — Vietnamese parenthetical cue `'(bắt buộc)'` gives away `'must'`.
   - **Proposed correction:** Remove `'(bắt buộc)'` and add minimal English obligation context (e.g., `"All applicants _____ submit the form before Friday to be considered for the position."`) so `'might'` cannot be read as a speculative forecast. Choices, `choiceIds`, answer key, and SRS key unchanged. **Status: `HOLD`.**

---

## 3. Six Deferred `DEC-011` Items (All Remain `HOLD`)

All 6 items have `OVERRIDE: null` and currently render the runtime generic fallback template for their 3 wrong choices. `DEC-011` (`2026-12-23`) explicitly substituted and deferred them due to valid alternative dialect/pragmatic/aspect readings. **No new evidence or owner approval satisfies that gate.**

| ID | Lesson | Substituted By | Original Deferral Reason | Required Gate | Status |
|---|---|---|---|---|---|
| `q-advt-1` | `toeic-even-still-yet-already` | `q-ca2-2` | `'already'` valid in surprise/expectation yes/no questions | Owner editorial framing + human review | **`HOLD`** |
| `q-quant-3` | `toeic-quantity-expressions` | `q-quant-4` | `'Most every'` occurs in some informal AmE | Owner register framing + human review | **`HOLD`** |
| `q-subj-1` | `toeic-subjunctive-mood` | `q-vp-1` | BrE indicative `'conducts'` / collective `'team'` | Owner AmE/BrE framing + human review | **`HOLD`** |
| `q-subj-2` | `toeic-subjunctive-mood` | `q-int-3` | BrE indicative `'is'` after `'imperative that'` | Owner AmE/BrE framing + human review | **`HOLD`** |
| `q-subj-5` | `toeic-subjunctive-mood` | `q-prv-4` | BrE indicative `'is'` in UK policy writing | Owner AmE/BrE framing + human review | **`HOLD`** |
| `q-caus-1` | `toeic-causative-verbs` | `q-prv-2` | `'have + person + V-ing'` possible without single-event lock | Owner context/aspect framing + human review | **`HOLD`** |

---

## 4. Two Newly Flagged Choice-Text Items

1. **`toeic-pronouns-reflexive-indefinite-q3`** (`B1`, `WORD`, `questions[2]`, flagged text: **`"the other N"`**)
   - **Stem:** `"Two crates arrived today; _____ will arrive Friday."` | **Choices:** `["the others", "other", "another", "the other N"]` | **Answer:** `0` (`"the others"`)
   - **Corpus evidence:** **Unique** across all 1,247 items (no other choice contains standalone uppercase `'N'`). Sibling items `q2` and `p4b-2` use `["another", "other", "others", "the others"]`.
   - **Adjudication:** **Malformed choice placeholder defect** (`DISTRACTOR_DEFECT` + `EXPLANATION_DEFECT` generic fallback) — authorial shorthand `"the other + N"` leaked directly into learner-facing option text. Not intentional notation or a valid error distractor.
   - **Ambiguity caution:** Because the stem omits total crate count, replacing `"the other N"` with `"the other"`, `"others"`, or `"the other crate"` would introduce a **second defensible answer**. Owner must choose an unambiguous replacement distractor (or clarify total count in the stem) plus a 4-option rationale override. **Status: `HOLD`.**

2. **`q-gvi-4`** (`B2`, `VERB`, `questions[3]`, flagged text: **`"to held"`**)
   - **Stem:** `"If the screen freezes, try _____ the power button for 5 seconds."` | **Choices:** `["hold", "holding", "to held", "held"]` | **Answer:** `1` (`"holding"`)
   - **Corpus evidence:** **Unique** across all 1,247 items (no other choice contains `to + past/V3`). All sibling items in `toeic-gerund-vs-infinitive-pairs` follow the paradigm `[V0, V-ing, to V0, V2/V3]` (`to return`, `to inform`, `to use`, `to meet`).
   - **Adjudication:** **Source typo / unintended choice defect** (`DISTRACTOR_DEFECT` + `EXPLANATION_DEFECT` generic fallback) for **`"to hold"`**. Not an intentional error distractor.
   - **Ambiguity caution:** Restoring `"to hold"` directly tests `try + V-ing` (experiment/method) vs `try + to V` (attempt with effort), so pairing this edit with a 4-option Vietnamese rationale override is mandatory. **Status: `HOLD`.**

- **Incidental Out-of-Scope Observation (Not Modified / Not Bundled):** While inspecting sibling items in `toeic-gerund-vs-infinitive-pairs`, `q-gvi-3` choice `[2]` was observed as `"sending of"` instead of `"sending"`. Recorded for future triage only.

---

## 5. Owner Decision Matrix

| Exact ID | Current Status | Classification | Changes Choices? | Changes Key? | Changes SRS? | Recommended Decision |
|---|---|---|---|---|---|---|
| `toeic-active-vs-passive-participles-feelings-q3` | `HOLD` | `DISTRACTOR_DEFECT`, `NEAR_DUPLICATE`, `STEM_DEFECT` | Yes | No (Opt A) / Likely (Opt B) | No (Opt A) / `:v2` (Opt B) | **`NEEDS_INDEPENDENT_HUMAN_REVIEW`** |
| `toeic-perfect-participle-having-v3-q1` | `HOLD` | `STEM_DEFECT` | No | No | No | **`APPROVE_TEXT_ONLY_CORRECTION`** |
| `toeic-prepositions-of-time-by-until-within-q1` | `HOLD` | `NEAR_DUPLICATE` | No | No | Optional (`:v2`) | **`APPROVE_TEXT_ONLY_CORRECTION`** |
| `modal-verbs-ex-1` | `HOLD` | `HINT_DEFECT` | No | No | No | **`APPROVE_TEXT_ONLY_CORRECTION`** |
| `q-advt-1` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `q-quant-3` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `q-subj-1` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `q-subj-2` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `q-subj-5` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `q-caus-1` | `HOLD` (`DEC-011`) | `ANSWER_KEY_CONCERN`, `EXPLANATION_DEFECT` | No | No | No | **`KEEP_HOLD`** |
| `toeic-pronouns-reflexive-indefinite-q3` | `HOLD` (new) | `DISTRACTOR_DEFECT`, `EXPLANATION_DEFECT` | Yes | No | No | **`APPROVE_CHOICE_TEXT_CORRECTION`** |
| `q-gvi-4` | `HOLD` (new) | `DISTRACTOR_DEFECT`, `EXPLANATION_DEFECT` | Yes | No | No | **`APPROVE_CHOICE_TEXT_CORRECTION`** |

- **Decision Bucket Counts:** `APPROVE_TEXT_ONLY_CORRECTION: 3` | `APPROVE_CHOICE_TEXT_CORRECTION: 2` | `REQUIRES_ANSWER_KEY_REVIEW: 0` | `KEEP_HOLD: 6` | `NO_CHANGE_NEEDED: 0` | `NEEDS_INDEPENDENT_HUMAN_REVIEW: 1`.
- **No broad approvals combined:** Each requested approval requires explicit sign-off naming exact IDs, exact replacement wording, and permitted fields.

---

## 6. Protected-State Checksums & Read-Only Verification

### Files (100% Unchanged vs Batch 2B)
- `data/grammar/lessons.json`: `1,770,663` B | SHA-1 `d85b780a72f7763b023c95a3ecd4a29d16d5d3a2` | SHA-256 `37a7d8a3bb33ba7e8221b9ab2726b6d8ac9abd949b777c5eae93b6ecedfd6a8f`
- `data/manifest.json`: `158,044` B | SHA-1 `870e15f1f74c87bc5269041237d597aa1ddd6170` | SHA-256 `d17573dfb21d51baf9f3ab177b7d894815035f4d235f2c3a967b3ac3259c7a45`
- `assets/js/modules/grammar-overrides.js`: `298,902` B | SHA-1 `a96265bd3d9513fe112c19f43d697b4648188529` | SHA-256 `b5471e6a4987dc8796a224c90bf3278489503cddfb7f6a2c6f366fbb78d71253`

### Protected Trees (`sha256sum` Format — 6/6 Match Batch 2B)
- `data` (`92` files): `5ec8fbe290f88e5ee12d0e7a02b07d09ccfe9612ff09a921124e85eecfadaba5`
- `data/vocabulary` (`65` files): `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
- `data/readings` (`2` files): `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
- `data/listening` (`3` files): `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
- `data/practice` (`1` file): `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
- `assets/listening` (`13` files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

### Read-Only QA Executed This Phase
- `node qa/verify_data_integrity.mjs` — **PASS** (`92` files, `91/91` manifest, `self_excluded=true`, `13` audio)
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`154` lessons, `1,078` Qs, `7,546` checks, `480` pilot, `1,200` batch1, `302` remaining fallback, `0` failures)
- `node qa/test_srs_classification.mjs` — **PASS** (`21/21`, Review Bank sync & data SHA-256 unchanged)
- Full build / deploy / other QA suites: **`NOT_RUN`** (strictly read-only phase) | Git / Remote CI: **`LOCAL_GIT_UNAVAILABLE` / `NOT_RUN`**

---

## 7. Recommended Next Implementation Batch (`Batch 2C`)

Execute **only** after explicit owner approval specifying exact item IDs, exact replacement wording, and permitted fields:
1. **3 stem-only fixes:** `toeic-perfect-participle-having-v3-q1`, `toeic-prepositions-of-time-by-until-within-q1`, `modal-verbs-ex-1`.
2. **2 choice-text fixes + 4-option overrides:** `toeic-pronouns-reflexive-indefinite-q3` (exact distractor wording required), `q-gvi-4` (`'to held'` → `'to hold'`).
3. **Separate review tracks:** `toeic-active-vs-passive-participles-feelings-q3` (minimal `'helpfully'` vs full `contentVersion: 2` rewrite), the `6` deferred `DEC-011` items, and the remaining `115` `GENERIC_AND_UNHELPFUL` items (`83` quiz + `32` exercises).
