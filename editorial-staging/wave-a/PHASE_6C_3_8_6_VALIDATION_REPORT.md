# PHASE 6C.3.8.6 — Wave A Independent Editorial Validation & Correction Disposition Report

- **Mode:** `STRICT READ-ONLY VALIDATION`
- **Inputs Validated:** `editorial-staging/wave-a/` (`batch-a1` through `batch-a6`, `manifest-staging.json`, `README.md`) against protected workspace datasets.
- **Structured Disposition Companion:** `editorial-staging/wave-a/phase-6c3-8-6-disposition.json`

---

## 1. Overall Validation Status
**`PARTIAL`** — 100% of Wave A staged corrections and inventories were independently examined (`14` Grammar, `276` Reading evidence, `2,271` unique Vocabulary IPA backlog + `12` alleged strict non-prevocalic `/r/` + `90` prevocalic `/r/` + `7` POS mismatches + `48` multi-POS suffixes + `346` short tips, `83` Reading explanations, `39` Part 5 items, `507` Listening Active drafts + TTS disclosure). Zero runtime or original staging files were altered. Every batch retains unresolved human-review items (`humanReviewed: false`) and specific items requiring revision before activation.

---

## 2. Confirmed Staging Coverage
| Domain | Input File | Examined | Passed | Passed w/ Caveat | Requires Revision | Rejected Classification | Human Review Pending | Not Examined |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Grammar (`BATCH_A1`) | `batch-a1-grammar.json` | 14 | 0 | 13 | 1 | 0 | 14 | 0 |
| Reading Evidence (`BATCH_A2`) | `batch-a2-reading-evidence.json` | 276 | 0 | 263 | 13 | 0 | 276 | 0 |
| Vocab 12 Alleged `/r/` (`BATCH_A3_A7`) | `batch-a3-a7-vocabulary.json` | 12 | 0 | 0 | 12 | 12 (Wave A label rejected) | 12 | 0 |
| Vocab 90 Prevocalic / 2,271 IPA / POS / Tips | `batch-a3-a7-vocabulary.json` | 90 / 2,271 / 55 POS / 346 tips | 0 | 90 (`/r/` OK; vowel unverified) | 45 fragment tips | 0 | All | 0 |
| Reading Explanations (`BATCH_A4`) | `batch-a4-reading-expansion.json` | 83 | 0 | 74 | 9 | 0 | 83 | 0 |
| Part 5 (`BATCH_A5`) | `batch-a5-part5.json` | 39 staged | 2 (`p5-sc-874`, `881`) | 8 | 29 | 0 | 39 (plus full 3,897 semantic backlog) | 0 |
| Listening (`BATCH_A6`) | `batch-a6-listening.json` | 507 + TTS | 0 | 502 | 5 + TTS banner | 0 | 507 | 0 |

---

## 3. Grammar 14-Item Disposition (`BATCH_A1`)
All `14` items (`8` quiz questions + `6` inline exercises) match `choices[answerIndex]` in `data/grammar/lessons.json` when solved independently (`0` wrong answer keys):
- **`PASSED_WITH_CAVEAT` (13/14):** `q-dp-5`, `q-ca2-5`, `toeic-causative-have-get-make-let-q5`, `toeic-essential-phrasal-verbs-business-q2`, `toeic-essential-phrasal-verbs-business-q3`, `toeic-essential-phrasal-verbs-business-q5`, `toeic-equal-comparison-and-multiples-q4`, `toeic-modal-verbs-advice-necessity-q3`, `modal-verbs-ex-2`, `prepositions-time-ex-1`, `verb-patterns-toeic-ex-2`, `batch025-parallel-structure-toeic-ex-3`, `batch026-reported-speech-toeic-ex-2` (`STRUCTURAL_VALID`, `SOURCE_MATCH`, `ANSWER_SUPPORTED`, `LINGUISTICALLY_VALID`, `AI_CROSS_REVIEWED`; `HUMAN_REVIEW_PENDING`).
- **`REQUIRES_REVISION` (1/14):** `prepositions-time-ex-2` — stem `"Our annual review takes place _____ September."` correctly takes `'in'`, **but** the staged explanation contains a Vietnamese typo (`"ngày/thứ thể"` instead of `"ngày/thứ cụ thể"`).

---

## 4. Reading Evidence 276-Item Disposition (`BATCH_A2`)
All `276/276` items pass **Test A (`SOURCE_MATCH`)**: every `evidenceText` and `evidence.quotes[]` entry exists verbatim in `reading-library-2.96.18-r8.json`, with `0` `"..."` joins and `0` sub-15-char fragments (`mega-rd-03-q2` carries a pre-existing `r8` passage quirk `[2] prior to Friday evening`).
However, **Test B (`ANSWER_SUPPORTED`)** identifies `13` single-quote / heuristic extractions as **`SOURCE_MATCH_BUT_INSUFFICIENT`** (`REQUIRES_REVISION`):
- **`SOURCE_MATCH_AND_ANSWER_SUPPORTED` (263/276 -> `PASSED_WITH_CAVEAT` pending human review):** Includes all `13` fixed broken `"..."` items, all `3` fixed short items (`lr-rd-21-q2`, `lr-rd-31-q5`, `lr-rd-36-q2`), and `247` of the `260` missing items (including validated inference items such as `rd-lr-part7-clinic-telehealth-q1` `$35 = half` -> `$70` and `rd-lr-part7-clinic-telehealth-q4` `Monday through Saturday` -> `Sunday` excluded).
- **`SOURCE_MATCH_BUT_INSUFFICIENT` (13/276 -> `REQUIRES_REVISION`):**
  1. `rd-lr-part7-warehouse-automation-q1`: Quotes Annex B sorting shift only; omits barcode-scanner equipment upgrade sentence.
  2. `rd-lr-part6-invoice-clarification-q5`: Quotes `"[3] _____ our order totaled $460, that fee should not apply."` only; omits earlier `$25 express shipping fee` error sentence.
  3. `rd-lr-part7-double-maintenance-email-q3`: Quotes auxiliary battery line request only; omits preceding sample coolers/refrigerators context.
  4. `rd-lr-part7-double-training-workshop-q1`: Quotes Document 1 `$240/person (3+)` rate only; omits Document 2 `4 colleagues` count (`$960`).
  5. `rd-lr-part7-double-hotel-conference-q3`: Quotes Document 2 request only; omits Document 1 `$35/person` lunch buffet rate (`$3,500`).
  6. `rd-lr-part7-double-hotel-conference-q4`: Quotes stale `$5,000` total instead of updated `$1,800 + $3,500 + $150 = $5,450` lines across both documents.
  7. `rd-lr-part7-double-warranty-service-q1`: Quotes 90-day descaling compliance only; omits 24-month warranty / 18-month purchase date evidence.
  8. `rd-lr-part7-triple-office-catering-q1`: Quotes `$300` waiver threshold only; omits `$345` order total.
  9. `rd-lr-part7-550-01-q1`: Quotes `Subject: Quarterly Safety Audit Results` only; omits body findings & corrective steps.
  10. `rd-lr-part7-550-06-q3`: Quotes Document 1 `"resume and cover letter"` requirement only; omits Document 2 `"Attached are my resume and references"` showing omission.
  11. `rd-lr-part7-550-07-q1`: Quotes Document 1 `"$19/person"` only; omits Document 2 `"30 Executive Boxes"` (`$570`).
  12. `rd-lr-part7-550-07-q2`: Quotes `"25 boxes or more"` rule only; omits `"30 Executive Boxes"`.
  13. `rd-lr-part7-550-07-q3`: Quotes `"Event Date: Thursday, Oct 24, 12:00 P.M."` only; omits the `"48 hours before"` cutoff sentence.

---

## 5. Vocabulary IPA Classification Review (`BATCH_A3_A7`)
### A. 12 Alleged "Strict Non-Prevocalic `/r/`" Words — Classification Error Identified
Wave A's blanket label (`"Non-prevocalic /r/ present in phonetic.uk; likely copied US rhotic IPA into UK field."`) is **REJECTED**:
- **0/12** contain internal pre-consonantal `/r/`. Every single `/r/` in `phonetic.uk` occurs in **word-final position**, where Cambridge uses superscript `-ʳ` and Oxford uses `-(r)` for potential **linking `/r/`** (not pronounced in isolation, and flattened to plain `r` during project normalization).
- **`persevere-v`** (`uk=/ˌpɜː.sɪˈvɪər/` vs `us=/ˌpɜːrsɪˈvɪər/`) and **`underscore-v`** (`uk=/ˌʌn.dəˈskɔːr/` vs `us=/ˌʌndərˈskɔːr/`) preserve **non-rhotic British internal syllables** (`/pɜː/`, `/də/`) alongside normalized word-final linking `/r/`, proving they are **not** blind US copies.
- **`prosper-v`** (`uk=/ˈprɒspər/`, `us=/ˈprɒspər/`) actually has British LOT `/ɒ/` in both fields rather than a US `/ɑː/` copy.
- Remaining 9 (`acquire-v` `/əˈkwaɪər/`, `austere-a` `/ɔːˈstɪər/`, `decipher-v` `/dɪˈsaɪfər/`, `deplore-v` `/dɪˈplɔːr/`, `dire-a` `/daɪər/` vs US `/ˈdaɪər/`, `engender-v` `/ɪnˈdʒendər/`, `expire-v` `/ɪkˈspaɪər/`, `render-v` `/ˈrendər/`, `trigger-v` `/ˈtrɪɡər/`): segmental strings match US, but cannot be separated from normalized linking-`/r/` convention offline -> all `12/12` remain **`HUMAN_REVIEW_PENDING`** against Cambridge/Oxford.

### B. Remaining Deduplicated IPA Candidates
- `90/90` prevocalic-`/r/` items (`aggravate-v` .. `unprecedented-a`) have `/r/` before a vowel (linking/prevocalic RP `/r/` is phonotactically valid), **caveat:** `90/90` have `uk === us`, leaving UK/US vowel checks (`HUMAN_REVIEW_PENDING`).
- Unique backlog: `1,830` `phonetic_uk_missing` flagged + `441` unflagged `uk === us` = **`2,271` unique non-overlapping IDs** (`0` overlap). All remain **`HUMAN_REVIEW_PENDING`** without invented IPA.

---

## 6. Vocabulary POS & Tips Disposition (`BATCH_A3_A7`)
- **7 Strict Single-POS ID Suffix Mismatches:** `biodegradable-n` (`adj`), `enroll-n` (`v`), `nevertheless-adj` (`adv`), `protective-n` (`adj`), `recycle-n` (`v`), `renewable-n` (`adj`), `sanitize-n` (`v`). Verified `senses[].pos` matches real English lexical usage; legacy IDs and `vocab:<wordId>` SRS keys remain untouched -> **`HUMAN_REVIEW_PENDING` / `OWNER_REVIEW_PENDING`** (UI badge vs archive policy).
- **48 Compound Multi-POS Suffixes** (`access-nv` .. `zero-nadj`): Valid dual-POS designators -> legacy IDs preserved.
- **346 Short Tips (`< 40` chars):** `301` concise/useful tips (`abound-v`, `acumen-n`, `affiliated-a`), `45` overly generic/incomplete fragments (`abscond-v`, `adorn-v`, etc.) -> **`HUMAN_REVIEW_PENDING`** for Wave B enrichment.

---

## 7. Reading 83-Explanation Disposition (`BATCH_A4`)
- All `83/83` correctly identify the passage-supported answer without inventing facts (`0` source contradictions).
- **`PASSED_WITH_CAVEAT` (74/83):** Accurate answer + passage quote, but omits explicit per-distractor rebuttal.
- **`REQUIRES_REVISION` (9/83):** Trailing double-punctuation artifact (`."."`) from quoted evidence strings on `mega-rd-05-q5`, `lr-rd-13-q5`, `lr-rd-15-q5`, `lr-rd-18-q2`, `lr-rd-21-q5`, `lr-rd-26-q1`, `lr-rd-29-q5`, `lr-rd-32-q4`, `rd-lr-part6-550-02-q1`.

---

## 8. Part 5 39-Item & Dataset Scope Disposition (`BATCH_A5`)
- **`PASSED` (2/39, pending human sign-off):** `p5-sc-874` (`have _____` -> `shortlisted`, `have + V3/ed`) and `p5-sc-881` (`the invoice total _____` -> `matches`, singular subject-verb agreement + transitive usage). Independently solved, single defensible answer verified.
- **`PASSED_WITH_CAVEAT` (8/39):** `p5-sc-715`, `p5-sc-737`, `p5-sc-739`, `p5-sc-743`, `p5-sc-983`, `p5-sc-1232`, `p5-sc-1242`, `p5-sc-1405` — valid rule wrap via `singleAnswerReason`, omits explicit wrong-option elimination.
- **`REQUIRES_REVISION` (29/39):** `p5-sc-659`, `667`, `668`, `669`, `714`, `736`, `751`, `777`, `786`, `891`, `901`, `996`, `1051`, `1062`, `1067`, `1082`, `1105`, `1132`, `1173`, `1177`, `1193`, `1204`, `1214`, `1228`, `1358`, `1396`, `1414`, `1431`, `1442` — mechanical sentence-echo template repeats the entire stem without explaining *why* distractors fail.
- **Full `4,003`-Question Scope Clarification:** Wave A executed **structural/regex integrity checks** (`answerIndex` bounds, blanks, choice uniqueness, exact duplicate stems, quote-contradiction patterns), **not** full independent semantic solving of all `3,897` active items. Full semantic ambiguity & distractor auditing remains open for Wave B / human review.

---

## 9. Listening 507-Question & TTS Disclosure Disposition (`BATCH_A6`)
- Workstream G/H fields (`q.id`, `choiceIds`, `choiceOrderRevision`, `previousChoices`, `previousAnswerIndex`, `answerIndex`, `mockEligible`) remain `100%` untouched across all `337` passages / `710` questions.
- **Part 1 (`8/8` active -> `PASSED_WITH_CAVEAT`):** `evidenceText` matches `segments[answerIndex]` and `ATTRIBUTION.csv`; `visualEvidenceNote` is `undefined` on active Part 1 items (visual audit rests on `ATTRIBUTION.csv`, not inline pixel notes), and `choiceExplanations` uses a generic distractor template.
- **Part 2 (`105/105` active -> `PASSED_WITH_CAVEAT`):** `listening:lr-part2-550-10:1` fix is clear and eliminates both distractors; other `104` items anchor `segments[0]` cleanly but use templated `choiceExplanations` without pragmatic distractor notes.
- **Part 3 & Part 4 (`394/394` active):**
  - **`PASSED_WITH_CAVEAT` (389/394):** Valid transcript segment anchor, generic distractor `choiceExplanations`.
  - **`REQUIRES_REVISION` (5/394 — wrong/incomplete segment selected):**
    1. `listening:part3-interview-schedule:3` (picked man's résumé question; missed woman's `"Please also bring your certificates."`)
    2. `listening:part3-interview-arrangement:1` (picked Wednesday preference; missed `"We can schedule the interview for 2:30 p.m..."`)
    3. `listening:part4-safety-announcement:2` (picked opening greeting; missed `"The inspection is expected to finish by 11:30 a.m."`)
    4. `listening:lr-part3-07:3` (picked Flight 810 availability; missed `"Just $25. Shall I confirm the switch..."`)
    5. `listening:lr-part3-550-09:1` (picked Segment 2 detail; missed Segment 1 topic intro `"Did you see the memo about the employee parking garage?"`)
- **TTS Disclosure (`REQUIRES_REVISION`):** Current staged text should explicitly state that playback is synthesized (not authentic TOEIC exam audio) and that voice/accent depend on both **device and browser** (not OS alone).

---

## 10. Exact-Source vs Answer-Support Distinction
- **Batch A2:** `276/276` (`100%`) `SOURCE_MATCH` vs `263/276` (`95.3%`) `ANSWER_SUPPORTED` and `13/276` (`4.7%`) `SOURCE_MATCH_BUT_INSUFFICIENT`.
- **Batch A6 Part 3/4:** `394/394` (`100%`) `SOURCE_MATCH` vs `389/394` (`98.7%`) `ANSWER_SUPPORTED` and `5/394` (`1.3%`) `SOURCE_MATCH_BUT_INSUFFICIENT` / wrong-segment selection.
- Proves deterministic substring matching alone cannot certify educational answer support.

---

## 11. Cross-Batch Conflicts
- **Zero inter-batch answer-key conflicts** detected across `A1`–`A6` (`0` staged drafts alter an answer key or depend on a contradicting staged draft).
- Pre-existing `r8` passage defect identified cleanly on `mega-rd-03-q2` (`[2] prior to Friday evening`).

---

## 12. Items Requiring Human Linguistic Review
- **Grammar:** `14/14` final human editorial sign-off.
- **Reading:** `276` evidence + `83` explanations (`38` active `UNSET`/`internal-editorial-reviewed` passages & `17` multi-doc sets).
- **Vocabulary:** `12` linking-`/r/` vs US-copy cases + `90` prevocalic-`/r/` vowel parity + `1,830` flagged & `441` unflagged UK=US (`2,271` unique) against Cambridge/Oxford + `45` short-tip fragments.
- **Part 5:** `39` staged fixes + full semantic audit across `3,897` active items.
- **Listening:** `507` Active drafts + pixel verification for `8` active Part 1 photos (`visualEvidenceNote` backfill).

---

## 13. Items Requiring Owner Review
- Dataset activation/cutover policy for Wave A fixes (`Reading r9` vs keeping `r8` until Wave A revisions close).
- Vocabulary `7` single-POS suffix mismatches (`legacy id` preservation vs UI display vs reserve policy).
- TTS limitation disclosure placement & wording approval before UI integration.
- Reserve/Archived release or promotion boundaries (remain `NOT AUTHORIZED`).

---

## 14. Items Rejected or Requiring Revision
- **Wave A Classification Rejected (12):** `batch-a3-a7-vocabulary.json` `"Non-prevocalic /r/"` label across all `12` items (`acquire-v` .. `underscore-v`).
- **Staged Drafts Requiring Revision (58):** `1` Grammar (`prepositions-time-ex-2`), `13` Reading Evidence (`BATCH_A2`), `9` Reading Explanations (`BATCH_A4`), `29` Part 5 sentence-echo items (`BATCH_A5`), `5` Listening wrong-segment drafts (`BATCH_A6`), `1` TTS disclosure copy (`BATCH_A6`).

---

## 15. Unresolved P0/P1 Risks
1. Applying `13` insufficient Reading evidence quotes or `5` wrong Listening segment quotes before fixing them would show incomplete/wrong highlight spans to learners.
2. Unverified UK IPA across `2,271` Vocabulary words (`1,830` flagged + `441` unflagged `uk === us`) without authoritative dictionary lookup.
3. Unaudited full semantic distractor ambiguity across `3,897` active Part 5 items beyond structural/pattern checks.
4. Pre-existing `r8` typo in `mega-rd-03-q2` (`[2] prior to Friday evening`).

---

## 16–18. Post-Validation Hashes & Immutability Confirmation
- Verified after validation: **0 active files modified**, **0 original Wave A staging files modified**, **0 statuses promoted** (`editorialStatus`, `ownerApprovalStatus`, `releaseEligible`, `aiAssisted: true`, `humanReviewed: false`, `ownerApproved: false` untouched).
- Protected SHA-1 hashes verified post-validation:
  - `data/manifest.json`: `1340636dad064d18b4e3eb620879f6df1d3f768f` (`91/91` integrity)
  - `sw.js`: `a4718f1d663a0f372d4d584f53363f75f8d041b9` (`r25`)
  - `data/readings/reading-library-2.96.18-r8.json`: `a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7`
  - `data/listening/listening-library-2.96.8.json`: `bb321fb7ceba985f58206a242f3d1aa0d8ed2983`
  - `data/grammar/lessons.json`: `c7beeb1a1a5b6f302cdfced36302159709430daf`
  - `data/practice/part5-sentence-completion.json`: `7ff9ab7cbc15327b94cff5f61a84c808fca99230`
  - `data/vocabulary/P.json`: `4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6`

---

```text
PHASE 6C.3.8.6:
PARTIAL

RUNTIME DATA:
UNCHANGED

WAVE A ORIGINAL STAGING:
PRESERVED

GRAMMAR:
PASSED_WITH_CAVEAT (13/14) / REQUIRES_REVISION (1/14: prepositions-time-ex-2 typo)

READING EVIDENCE:
SOURCE_MATCH_AND_ANSWER_SUPPORTED (263/276) / SOURCE_MATCH_BUT_INSUFFICIENT (13/276 REQUIRES_REVISION)

VOCABULARY IPA:
WAVE_A_12_CLASSIFICATION_REJECTED / HUMAN_REVIEW_PENDING (2,271 unique backlog + 90 prevocalic vowel check)

READING EXPLANATIONS:
PASSED_WITH_CAVEAT (74/83) / REQUIRES_REVISION (9/83 punctuation)

PART 5:
PASSED (2/39) / PASSED_WITH_CAVEAT (8/39) / REQUIRES_REVISION (29/39 echoes; 3,897 semantic audit pending)

LISTENING:
PASSED_WITH_CAVEAT (502/507) / REQUIRES_REVISION (5/507 wrong segments + TTS disclosure wording)

AI CROSS-REVIEW:
COMPLETE

HUMAN REVIEW:
PENDING WHERE IDENTIFIED

OWNER APPROVAL:
UNCHANGED

MANIFEST:
UNCHANGED

SERVICE WORKER:
UNCHANGED

SRS / LEARNER DATA:
UNCHANGED

LEARNER RELEASE:
NOT AUTHORIZED.
```
