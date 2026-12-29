# PHASE 6C.3.8.7 — Wave A Staging Corrections & CI Data Integrity Gate Repair

- **Mode:** `APPROVED CONTROLLED IMPLEMENTATION`
- **Status:** Editorial staging defects corrected in separate non-runtime artifacts (`editorial-staging/wave-a/corrections-6c3-8-7/`); CI data integrity gate repaired (`qa/verify_data_integrity.mjs` + `.github/workflows/qa.yml`); all protected runtime datasets & original Wave A files remain unmodified. **No learner content release authorized.**

---

## 1. Protected Runtime Baseline & Git/CI Diagnostics
- **Local Git Metadata:** `LOCAL_GIT_UNAVAILABLE` (`fatal: not a git repository`). Remote CI execution logs are `LOG_NOT_AVAILABLE`.
- **Workspace / Delivery Separation:**
  - A. Code & staging edits completed in workspace: **YES**
  - B. Local commit created: **NO** (`LOCAL_GIT_UNAVAILABLE`)
  - C. Commit pushed: **NO**
  - D. Remote CI workflow completed: **NO** (`LOG_NOT_AVAILABLE`)
  - E. Deployment completed: **NO**
- **Confirmed CI Exit Code 1 Root Cause (`.github/workflows/qa.yml`):**
  1. Line 52 & line 104 hardcoded `test "$DATA_COUNT" -eq 89` and `test "$SITE_DATA_COUNT" -eq 89`, failing immediately with exit code 1 because `data/**` physically contains `92` files (`91` manifest-indexed files + `data/manifest.json`).
  2. Line 53 & line 105 compared `DATA_SHA` against stale 89-file tree digest `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` instead of the `92`-file deterministic tree digest `a329ff42978e4988afad032375e49a329c941625bb836a4600bec6e7b9c4acd3`.
  3. Line 131 also retained stale `toeic-workspace-shell-v2.96.18-r19` assertion against `_site/sw.js` instead of `toeic-workspace-shell-v2.96.18-r25`.

---

## 2. Editorial Staging Corrections Summary (`editorial-staging/wave-a/corrections-6c3-8-7/`)
All corrections preserve `humanReviewed: false`, `ownerApproved: false`, zero status promotions, and original Wave A files untouched:
- **Workstream A (`correction-a1-grammar.json`):** Fixed `prepositions-time-ex-2` typo (`"ngày/thứ thể"` -> `"ngày/thứ cụ thể"`); `13` other A1 items retained cleanly (`14/14` pending human review).
- **Workstream B (`correction-b-reading-evidence.json`):** Fixed all `13` `SOURCE_MATCH_BUT_INSUFFICIENT` Reading items (`rd-lr-part7-warehouse-automation-q1`, `rd-lr-part6-invoice-clarification-q5`, `rd-lr-part7-double-maintenance-email-q3`, `rd-lr-part7-double-training-workshop-q1`, `rd-lr-part7-double-hotel-conference-q3`, `rd-lr-part7-double-hotel-conference-q4`, `rd-lr-part7-double-warranty-service-q1`, `rd-lr-part7-triple-office-catering-q1`, `rd-lr-part7-550-01-q1`, `rd-lr-part7-550-06-q3`, `rd-lr-part7-550-07-q1`, `rd-lr-part7-550-07-q2`, `rd-lr-part7-550-07-q3`) with multi-source/purpose-complete verbatim quote objects verified against `reading-library-2.96.18-r8.json`. Pre-existing `r8` quirk on `mega-rd-03-q2` documented separately without modifying `r8`.
- **Workstream C (`correction-c-vocabulary-disposition.json`):** Rejected Wave A blanket US-rhotic label on all `12` entries (`acquire-v`..`underscore-v`); recorded `0/12` internal pre-consonantal `/r/` defects, linking-`/r/` convention caveat, and phoneme-level UK/US review rules. Preserved `2,271` unique deduplicated IPA candidates (`1,830` flagged + `441` unflagged, `0` overlap), `90` prevocalic `/r/` subset tracked without double-counting, `7` POS suffix mismatches, `48` multi-POS suffixes, `346` short tips (`301` concise / `45` generic fragments), `per-diem-n`, `perdiem-n`, and all `17` legacy IDs.
- **Workstream D (`correction-d-reading-explanations.json`):** Fixed trailing `."."` punctuation on all `9` flagged Reading A4 explanations (`mega-rd-05-q5`, `lr-rd-13-q5`, `lr-rd-15-q5`, `lr-rd-18-q2`, `lr-rd-21-q5`, `lr-rd-26-q1`, `lr-rd-29-q5`, `lr-rd-32-q4`, `rd-lr-part6-550-02-q1`).
- **Workstream E (`correction-e-part5-explanations.json`):** Rewrote all `29` weak sentence-echo Part 5 explanations with rule + context + distractor explanations; retained `2` passed (`p5-sc-874`, `p5-sc-881`) and `8` passed-with-caveat items; documented full `3,897`-Active-question semantic solving backlog explicitly.
- **Workstream F (`correction-f-listening-evidence.json`, `correction-f-tts-disclosure.json`):** Fixed all `5` wrong/incomplete Listening transcript spans (`listening:part3-interview-schedule:3`, `listening:part3-interview-arrangement:1`, `listening:part4-safety-announcement:2`, `listening:lr-part3-07:3`, `listening:lr-part3-550-09:1`) preserving all Workstream G/H fields; drafted bilingual VI/EN Web Speech TTS limitation disclosure.

---

## 3. CI Integrity Repair (`qa/verify_data_integrity.mjs` & `.github/workflows/qa.yml`)
- Explicitly decouples `DATA_TREE_FILE_COUNT = 92` from `MANIFEST_INTEGRITY_ENTRY_COUNT = 91` and `MANIFEST_INTEGRITY_MATCH_COUNT = 91` (`data/manifest.json` excluded from self-integrity).
- Computes deterministic aggregate `DATA_TREE_SHA256 = a329ff42978e4988afad032375e49a329c941625bb836a4600bec6e7b9c4acd3` and `AUDIO_SHA256 = e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (`AUDIO_COUNT = 13`), failing nonzero with full diagnostic JSON on missing/unexpected/duplicate/mismatched files.
