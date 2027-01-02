# Phase 6C.3.8.23 — Grammar Exact Wording Approval Pack

- **Date:** 2027-01-02
- **Mode:** Strictly Read-Only (`NO SOURCE, OVERRIDE, DATASET, MANIFEST, QA, OR HISTORY CHANGES`)
- **Target:** `main` | **Project:** TOEIC Dictionary
- **Final Status:** **`APPROVAL_PACK_COMPLETE`**
- **Git / Remote CI / Deploy:** **`LOCAL_GIT_UNAVAILABLE`** (`.git` absent) / **`NOT_RUN`**
- **QA Note:** No QA suites were rerun in this strictly read-only wording phase (`NOT_RUN`); all protected checksums were directly re-verified unchanged against Phase 6C.3.8.22 / Batch 2B (`69` prior owner-approved overrides, `20` Batch 2B overrides, `1,247` unique SRS keys, `302` quiz / `137` exercise / `439` combined runtime generic fallbacks).

---

## 1. Three Text-Only Stem Proposals (Before → Proposed After)

### `APPR-2C-01` — `toeic-perfect-participle-having-v3-q1` (`READY_FOR_OWNER_APPROVAL`)
- **Source field:** `data/grammar/lessons.json` → `toeic-perfect-participle-having-v3.questions[0].question`
- **Before:** `"Having _____ all safety checks, the plane cleared for takeoff."`
- **Proposed After:** `"Having _____ all safety checks, the plane was cleared for takeoff."`
- **Rule tested:** Active perfect participle clause (`Having + V3/ed, S + V`).
- **Defect & fix:** Inserts omitted passive auxiliary `'was'` in standard aviation English. Choices `["passed", "pass", "passing", "to pass"]`, answer key `0` (`"passed"`), and SRS key (`grammar:toeic-perfect-participle-having-v3:q0:58kjmt`) remain unchanged.
- **Uniqueness:** Closest sibling is `toeic-participle-clauses-dangling-q5` (Jaccard `0.385`, distinct grammar target).
- **Companion sync if approved:** Trim obsolete `"lược gọn 'was'"` caveat in `grammar-overrides.js` + update `data/manifest.json` SHA-1 and 3 QA hash guards.

### `APPR-2C-02` — `toeic-prepositions-of-time-by-until-within-q1` (`READY_FOR_OWNER_APPROVAL`)
- **Source field:** `data/grammar/lessons.json` → `toeic-prepositions-of-time-by-until-within.questions[0].question`
- **Before:** `"All expense claims must be filed _____ the end of the month."`
- **Proposed After:** `"Final vendor invoices must be approved _____ 5:00 p.m. on Friday."`
- **Rule tested:** Deadline preposition (`by + point in time` vs `until` / `during` / `for`).
- **Defect & fix:** Removes Jaccard `0.778` cross-bucket near-duplicate of Pilot-approved **`prepositions-time-deadlines-toeic-ex-1`** (which remains **strictly untouched**). Choices `["by", "until", "during", "for"]` and answer key `0` (`"by"`) remain unchanged.
- **Uniqueness:** **0 items ≥ `0.35` Jaccard similarity** across all 1,247 Grammar items.
- **Companion sync if approved:** Update scenario wording in `grammar-overrides.js` (`"hồ sơ hoàn chi"` / `"the end of the month"` → `"hóa đơn nhà cung cấp"` / `"5:00 p.m. on Friday"`) + manifest SHA-1 + 3 QA hash guards. Owner to confirm `contentVersion: 1` (keep SRS key) vs `contentVersion: 2` (separate learner history).

### `APPR-2C-03` — `modal-verbs-ex-1` (`READY_FOR_OWNER_APPROVAL`)
- **Source field:** `data/grammar/lessons.json` → `modal-verbs.exercises[0].question`
- **Before:** `"Applicants _____ submit the form before Friday. (bắt buộc)"`
- **Proposed After:** `"All applicants _____ submit the form before Friday to be considered for the position."`
- **Rule tested:** Modal verb of obligation (`must + V0` vs `might` / `would` / `could have`).
- **Defect & fix:** Removes Vietnamese giveaway `"(bắt buộc)"` and adds minimal English eligibility context so `"might"` cannot be defended as a speculative forecast. Choices `["must", "might", "would", "could have"]`, `choiceIds`, answer key `0` (`"must"`), and SRS key remain unchanged.
- **Uniqueness:** **0 other items ≥ `0.35` Jaccard similarity** across all 1,247 Grammar items (`0.462` only against itself).
- **Companion sync if approved:** Update `data/manifest.json` SHA-1 + 3 QA hash guards + verify Batch 2A override wording.

---

## 2. Two Choice-Text Proposals (Before → Proposed After)

### `APPR-2C-04` — `toeic-pronouns-reflexive-indefinite-q3` (`READY_FOR_OWNER_APPROVAL` — Option A Choice-Only)
- **Stem (unchanged under Option A):** `"Two crates arrived today; _____ will arrive Friday."`
- **Choices:** `["the others", "other", "another", "the other N"]` | **Answer:** `0` (`"the others"`)
- **Adjudication of `"the other N"`:** **Unique** across all 1,247 items (no other choice has standalone uppercase `'N'`). Sibling items `q2` and `p4b-2` use `["another", "other", "others", "the others"]`. `"N"` is an accidentally exposed placeholder (`"the other + N"` shorthand), not intentional notation or a valid distractor.
- **Option A — Choice-Only Replacement (`APPR-2C-04`, 1 source field):**
  - **Source field:** `data/grammar/lessons.json` → `toeic-pronouns-reflexive-indefinite.questions[2].choices[3]`
  - **Before:** `"the other N"` → **Proposed After:** **`"themselves"`** *(equally unambiguous alternative: `"each other"`)*
  - **Why valid:** Belongs to this lesson's reflexive-pronoun syllabus and is strictly ungrammatical as a standalone subject (`*themselves will arrive Friday`). Introduces **zero** new ambiguity; preserves `answerIndex: 0`, stem, and SRS key. Pair with a 4-option Vietnamese rationale override in `grammar-overrides.js` + manifest SHA-1 + 3 QA hash guards.
- **Pre-Existing Ambiguity Disclosed:** Existing `choices[2]` (`"another"`) is grammatically possible when total crate count is unstated because `"will"` agrees with both singular and plural subjects. Option A does **not** worsen this.
- **Separate Unbundled Alternative — Option B (`REQUIRES_OWNER_REVIEW`, NOT bundled into `APPR-2C-04`):**
  - Stem: `"Two of the five crates arrived today; _____ are scheduled to arrive Friday."`
  - `choices[3]`: `"the other"` (singular; now unmistakably wrong alongside singular `"another"` because 3 crates remain and verb is `"are"`). Requires two separate approvals and recommends `contentVersion: 2`.

### `APPR-2C-05` — `q-gvi-4` (`READY_FOR_OWNER_APPROVAL`)
- **Stem (unchanged):** `"If the screen freezes, try _____ the power button for 5 seconds."`
- **Source field:** `data/grammar/lessons.json` → `toeic-gerund-vs-infinitive-pairs.questions[3].choices[2]`
- **Before:** `"to held"` → **Proposed After:** **`"to hold"`** | **Answer (unchanged):** `1` (`"holding"`)
- **Justification:** **Unique** across all 1,247 items (no other choice has `to + past/V3`). All sibling items in `toeic-gerund-vs-infinitive-pairs` follow `[V0, V-ing, to V0, V2/V3]` (`to return`, `to inform`, `to use`, `to meet`). Fixes an accidental source typo and restores the real lesson test (`try + V-ing` = experiment/method vs `try + to V` = effort/attempt).
- **Mandatory companion sync:** Add a 4-option Vietnamese rationale override contrasting `try holding` vs `try to hold` + manifest SHA-1 + 3 QA hash guards.

---

## 3. Independent Human Review Brief (`APPR-2C-06` — `HOLD`)

- **ID:** `toeic-active-vs-passive-participles-feelings-q3` | **Answer:** `0` (`"helpful"`)
- **Stem:** `"New hires found the onboarding checklist very _____."` | **Choices:** `["helpful", "helped", "helpingly", "help"]`
- **Current explanations:** Raw `"Mô tả 'checklist' hữu ích -> 'helpful'."`; Batch 2A runtime override warns `'helpingly'` is unnatural/rare and teaches `find + O + (very) + Adj`.
- **Why disputed:** (1) Unnatural distractor `'helpingly'`; (2) Objective drift (`find + O + Adj` instead of `-ing/-ed` participle adjectives); (3) Jaccard `0.75` near-duplicate of Batch 1 `q-mka-3`.
- **Question for independent reviewer:** Keep current stem/objective with `'helpingly' → 'helpfully'` despite duplicating `q-mka-3`, **or** replace with a new `-ing/-ed` participle-adjective question (with `contentVersion: 2`)?
- **Exit-HOLD gate:** Written sign-off from an independent human English pedagogy reviewer + explicit owner decision. No default replacement proposed.

---

## 4. Six Deferred `DEC-011` Items (All Remain `HOLD`, Not Bundled)

- **`q-advt-1`** (sub: `q-ca2-2`) — `'already'` valid in surprise yes/no questions (`DEC-011` deferred queue; requires owner framing + human review).
- **`q-quant-3`** (sub: `q-quant-4`) — `'Most every'` occurs in informal AmE (`DEC-011` deferred queue; requires owner register framing + human review).
- **`q-subj-1`** (sub: `q-vp-1`) — BrE indicative `'conducts'` / collective `'team'` (`DEC-011` deferred queue; requires owner AmE/BrE framing + human review).
- **`q-subj-2`** (sub: `q-int-3`) — BrE indicative `'is'` after `'imperative that'` (`DEC-011` deferred queue; requires owner AmE/BrE framing + human review).
- **`q-subj-5`** (sub: `q-prv-4`) — BrE indicative `'is'` in UK policy writing (`DEC-011` deferred queue; requires owner AmE/BrE framing + human review).
- **`q-caus-1`** (sub: `q-prv-2`) — `'have + person + V-ing'` possible without single-event lock (`DEC-011` deferred queue; requires owner context/aspect framing + human review).

---

## 5. Independent Owner Approval Matrix (No Blanket Approvals)

| Approval ID | Exact ID | Before → Proposed After | Permitted Source Field | Prohibited Fields | Key / SRS Unchanged? |
|---|---|---|---|---|---|
| `APPR-2C-01` | `toeic-perfect-participle-having-v3-q1` | `...plane cleared for takeoff.` → `...plane was cleared for takeoff.` | `questions[0].question` (+ caveat trim, manifest, 3 QA guards) | `id`, `choices`, `answerIndex`, `legacySrsKey`, `contentVersion`, all others | Yes / Yes |
| `APPR-2C-02` | `toeic-prepositions-of-time-by-until-within-q1` | `All expense claims must be filed...` → `Final vendor invoices must be approved _____ 5:00 p.m. on Friday.` | `questions[0].question` (+ scenario override update, manifest, 3 QA guards) | Pilot `ex-1`, `id`, `choices`, `answerIndex`, `legacySrsKey`, all others | Yes / Yes (or `:v2`) |
| `APPR-2C-03` | `modal-verbs-ex-1` | `Applicants _____ submit... (bắt buộc)` → `All applicants _____ submit the form before Friday to be considered for the position.` | `exercises[0].question` (+ manifest, 3 QA guards) | `id`, `choices`, `choiceIds`, `answerIndex`, all others | Yes / Yes |
| `APPR-2C-04` | `toeic-pronouns-reflexive-indefinite-q3` | `"the other N"` → `"themselves"` *(alt: `"each other"`)* | `questions[2].choices[3]` (+ new 4-opt override, manifest, 3 QA guards) | `question` (unless Opt B), `choices[0..2]`, `id`, `answerIndex`, `legacySrsKey`, `contentVersion` | Yes / Yes |
| `APPR-2C-05` | `q-gvi-4` | `"to held"` → `"to hold"` | `questions[3].choices[2]` (+ new 4-opt override, manifest, 3 QA guards) | `question`, `choices[0,1,3]`, `id`, `answerIndex`, `contentVersion` | Yes / Yes |
| `APPR-2C-06` | `toeic-active-vs-passive-participles-feelings-q3` | `HOLD` (no default edit) | `NONE` until human review + owner sign-off | All fields while `HOLD` | Yes / Yes |

*Required post-implementation validation for any approved entry:* `verify_data_integrity`, `test_grammar_shuffle_explanations` (adjust fallback assertion `302 → 301` or `300` if `APPR-2C-04`/`05` add 4-option overrides), `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `lint`, and `build`.

---

## 6. Out-of-Scope Observation

- **`q-gvi-3`** (`toeic-gerund-vs-infinitive-pairs`): choice `[2]` currently reads `"sending of"` (`choices: ["send", "to send", "sending of", "sent"]`, answer `1`: `"to send"`). Logged **strictly as an out-of-scope observation**; not modified, bundled, or authorized.

---

## 7. Protected-State Checksums & Unresolved Limitations

- `data/grammar/lessons.json`: `1,770,663` B | SHA-1 `d85b780a72f7763b023c95a3ecd4a29d16d5d3a2` | SHA-256 `37a7d8a3bb33ba7e8221b9ab2726b6d8ac9abd949b777c5eae93b6ecedfd6a8f`
- `data/manifest.json`: `158,044` B | SHA-1 `870e15f1f74c87bc5269041237d597aa1ddd6170` | SHA-256 `d17573dfb21d51baf9f3ab177b7d894815035f4d235f2c3a967b3ac3259c7a45`
- `assets/js/modules/grammar-overrides.js`: `298,902` B | SHA-1 `a96265bd3d9513fe112c19f43d697b4648188529` | SHA-256 `b5471e6a4987dc8796a224c90bf3278489503cddfb7f6a2c6f366fbb78d71253`
- Protected trees (`sha256sum` format — unchanged):
  - `data` (`92`): `5ec8fbe290f88e5ee12d0e7a02b07d09ccfe9612ff09a921124e85eecfadaba5`
  - `data/vocabulary` (`65`): `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
  - `data/readings` (`2`): `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
  - `data/listening` (`3`): `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
  - `data/practice` (`1`): `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
  - `assets/listening` (`13`): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **Confidence limitations:** (1) Pre-existing `'another'` ambiguity in `toeic-pronouns-reflexive-indefinite-q3`; (2) `contentVersion: 1` vs `2` owner choice on `APPR-2C-02` (and Option B of `APPR-2C-04`); (3) mandatory rationale pairing for `q-gvi-4`; (4) `0/154` raw Grammar lessons have received independent human review.
