# PHASE 6C.3.8.14F — `complement-nv` TARGETED MULTI-SENSE INDEX REPAIR

**Mode:** AUTONOMOUS, STRICTLY SCOPED CONTENT REPAIR  
**Date:** 2026-12-30  
**Source References:** `PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md`, `PHASE_6C_3_8_14D_DEFERRED_MULTI_SENSE_EDGE_CASES.md`, `PHASE_6C_3_8_14E_P1_MULTI_SENSE_EXAMPLE_BATCH2.md`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Repaired the deferred Vocabulary record **`complement-nv`** (`data/vocabulary/C.json`), which was discovered during Phase 6C.3.8.14E to have an active transitive verb sentence (*"The two services complement each other."*) mislabeled under `sense_index: 0` (the `n` primary sense slot).
- Preserved the valid existing verb sentence verbatim (`"The two services complement each other."` / `"Hai dịch vụ bổ trợ cho nhau."`), reassigned it to `examples[1]` with corrected `sense_index: 1` (`pos: "v"`), and authored an unmistakable countable noun `S0` example at `examples[0]` (`sense_index: 0`, `pos: "n"`): *"The automated billing dashboard is a useful complement to our monthly audit reports."*
- Modified only `complement-nv.examples`; preserved all other 2,453 records, all 2,619 senses, all 31 IPA corrections, all 40 P0 repairs, both 14D edge cases, all 25 P1 Batch 1 + 25 P1 Batch 2 entries, all governance/approval fields, and Service Worker `r27` byte-for-byte.
- **Verification:** Dedicated QA `PASS` (`PHASE_6C_3_8_14F_PASS`), `npm run build` `PASS`, `npm run lint` `PASS` (`0` errors, `0` warnings), `verify_data_integrity.mjs` `PASS` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites `PASS` on the first run with **0** retries.

---

## 2. Before / After Examples

| ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|
| `complement-nv` | `C.json` | B2 | S0(`n`), S1(`v`) | E0 (si=0): "The two services complement each other." / "Hai dịch vụ bổ trợ cho nhau." | E0 (si=0): "The automated billing dashboard is a useful complement to our monthly audit reports." / "Bảng điều khiển lập hóa đơn tự động là một phần bổ trợ hữu ích cho các báo cáo kiểm toán hằng tháng của chúng tôi."<br>E1 (si=1): "The two services complement each other." / "Hai dịch vụ bổ trợ cho nhau." |

---

## 3. Sense Mapping & Reason for Correction

| Sense Index | POS | Meaning (VI) | Definition (EN) | Assigned Example | `examples[]` Index | Status |
|---|---|---|---|---|---|---|
| `0` | `n` | phần bổ trợ, thứ giúp hoàn thiện | a thing that adds to or improves something else by combining well with it | "The automated billing dashboard is a useful complement to our monthly audit reports." | `0` | PASS |
| `1` | `v` | bổ sung, làm hài hòa/hoàn thiện thêm | to add to something in a way that enhances or completes it | "The two services complement each other." | `1` | PASS |

- **Root defect resolved:** In the prior baseline, `examples[0]` was *"The two services **complement** each other."* (`S + V + reciprocal pronoun object`), which exclusively demonstrates `senses[1]` (`pos: "v"`), yet carried `sense_index: 0` (`pos: "n"`). As a result, `learn.js` paired a verb example sentence with a noun primary definition, and noun sense `0` lacked example coverage. Moving the preserved verb sentence to `examples[1]` (`sense_index: 1`) and inserting the noun sentence at `examples[0]` (`sense_index: 0`) aligns both runtime display and semantic accuracy.

---

## 4. Three-Pass Editorial Review (Linguistic, Semantic/POS & Flashcards)

- **Pass A (Linguistic EN & VI):** Natural B2 TOEIC workplace sentence pairing automated billing tools with monthly audits, avoiding overlap with `"services"` / `"each other"` in `E1`. Vietnamese translation (*"Bảng điều khiển lập hóa đơn tự động là một phần bổ trợ hữu ích cho các báo cáo kiểm toán hằng tháng của chúng tôi."*) accurately conveys noun sense `S0` (*phần bổ trợ*).
- **Pass B (Semantic & POS):** `[determiner "a"] + [adjective "useful"] + [head noun "complement"] + ["to" prepositional complement]` unambiguously identifies singular countable noun `S0`, cleanly contrasted with transitive verb `will/two services complement each other` at `S1`.
- **Pass C (Flashcards Compatibility):** Verified against `assets/js/modules/learn.js:80,129`, `progress.js:221`, `shared.js:303`, and `buddy.js:504` (no runtime changes). `examples[0].sense_index === 0` is satisfied, and both `examples[0].en` and `examples[1].en` match strict `maskTargetWord` (`\bcomplement(?:s|es|ed|ing)?\b`).

---

## 5. Exact Record-Level Diff (All 2,454 Vocabulary Entries)

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,602 | 2,603 | +1 |
| Modified shards | — | 1 (`data/vocabulary/C.json`) | 1 |
| Changed records | — | 1 (`complement-nv`) | 1 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| All 31 IPA corrections preserved | Match | Identical (`true`) | 0 |
| All 40 P0 repairs preserved | 40 | 40 | 0 |
| P1 Batch 1 + Batch 2 preserved | 25 + 25 | 25 + 25 | 0 |
| 14D edge cases (`repair-nv`, `emergency-nadj`) preserved | 2 | 2 | 0 |
| Governance / approval fields | Match | Identical (`true`) | 0 |

---

## 6. Manifest & Mutable QA Baseline Changes

| Artifact | Before | After |
|---|---|---|
| `data/vocabulary/C.json` SHA-1 | `77e714d057d1f46287660b04527ef877ba1961d8` | `6dc4207ada3d1f42a72681fa7183b1466ee73875` |
| `data/manifest.json` SHA-256 | `f3ce2470a009ddd940fa9ab5a060e7bfc897d02493abd849c2e38078728241ad` | `ca53be3254478999f0fb5d628a656cc82690a05da509cf95705fdab0c84bfd79` |
| `data/manifest.json` SHA-1 | `26b5d5d8b37293e9334f4f92719e1509d8a576b9` | `2588f99ad759efacc15b25badf479c2c65f02749` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `25c74d3a112d62e1c60bce9b1f07fd4bbfbe3fb9e7f9b02ce588b074991b7c60` | `3d1bd4d6c2379d2f5455912323caa8ce9ac7fb7e5fe1c808433641bc6c72ab08` |
| `data/vocabulary` (65 files) SHA-256 | `026bb9bb1cca25fa1c4fabd76530191cec4eadc29e6a494b46bec530b9faf8fd` | `5ce57d361a9d006e4a852ae74943d0049373f6eeb580077e8b52fff78f7c7887` |
| 26 runtime shards aggregate SHA-256 | `db4c6118f2f3d8685e1f864ba852e27193b86ab1fa4250c9dbbba6a6a5142bbd` | `0a6a3e438acbc3f8f616c001bf31a0bab6be8f5e043728db34d8b8a13e8c808f` |

- **Updated strictly `CURRENT_MUTABLE_BASELINE` literals:** `qa/verify_data_integrity.mjs:12`, 8 × `EXPECTED_PROTECTED['data/vocabulary'].sha256` (`test_phase6a_part5`, `test_phase6b1..6b7`), `test_phase6c3_8_7:277` (`data/manifest.json`), `test_phase6c3_8_8:219` (`data/manifest.json`).
- **Preserved untouched:** `data/vocabulary/P.json` (`test_phase6c3_8_7:282`), all 8 historical Wave A staging guards, all non-Vocabulary dataset invariants, `package.json` QA order/count, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).

---

## 7. Dedicated QA, Build, Lint, Integrity & 28-Suite Results

- **Dedicated QA (`qa/test_phase6c3_8_14f_complement_nv_index_repair.mjs`):** `PHASE_6C_3_8_14F_PASS` (`targetId: "complement-nv"`, `totalExamples: 2603`, `snapshotOutOfScopeChecked: true`).
- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 69, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=3d1bd4d6c2379d2f5455912323caa8ce9ac7fb7e5fe1c808433641bc6c72ab08 | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 113968 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 19479 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 1025 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4638 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4722 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 7042 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10819 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 6103 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 5502 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6392 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6624 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 6494 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 6122 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 6476 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 8841 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 4608 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 17245 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 6969 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 10285 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 41608 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 29097 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 18625 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 16507 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 5364 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 19780 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 11745 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 559 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 73137 ms |

---

## 8. Remaining P1 / P2 Backlog (Zero Double-Counting)

- In Phase 6C.3.8.14E, `complement-nv` was included inside the reported **18** remaining P1 entries (`13 B2 + 5 C1`). Closing `complement-nv` here reduces that remaining P1 count by exactly 1:
- **Remaining P1 entries lacking `S1` (`17` entries: `12` B2 + `5` C1):**
  - **12 B2:** `attribute-nv`, `bias-nv`, `compost-n`, `consent-n`, `contemporary-nv`, `debate-nv`, `franchise-n`, `interim-adj`, `mandate-n`, `overhaul-n`, `subcontract-v`, `tender-n`.
  - **5 C1:** `aggregate-nv`, `breach-nv`, `per-diem-n`, `retrofit-nv`, `sublease-n`.
- **Remaining P2 (`1` entry):** `date-nv`.
- **Total valid complete multi-sense entries:** Now **141 / 158** (`48` pre-existing + `40` P0 + `25` P1 Batch 1 + `2` 14D edge cases + `25` P1 Batch 2 + `1` `complement-nv`).

---

## 9. Final Status

- `PHASE 6C.3.8.14F STATUS`: `PASS`
- `TARGET ID`: `complement-nv`
- `VERB EXAMPLE SENSE ASSIGNMENT`: `PASS`
- `NOUN EXAMPLE COVERAGE`: `PASS`
- `SENSE 0 FIRST EXAMPLE`: `PASS`
- `ALL SENSES COVERED`: `PASS`
- `FLASHCARDS COMPATIBILITY`: `PASS`
- `DEDICATED QA`: `PASS`
- `ALL 31 IPA CORRECTIONS PRESERVED`: `YES`
- `ALL 40 P0 REPAIRS PRESERVED`: `YES`
- `P1 BATCHES PRESERVED`: `YES`
- `VOCABULARY TOTAL`: `2,454`
- `UNIQUE IDS`: `2,454`
- `SENSES`: `2,619`
- `OUT-OF-SCOPE CHANGES`: `0`
- `MANIFEST INTEGRITY`: `PASS`
- `BUILD`: `PASS`
- `LINT`: `PASS`
- `DATA INTEGRITY`: `PASS`
- `EXISTING QA SUITES`: `28/28`
- `RUNTIME MODIFIED`: `NONE`
- `LEARNER DATA MODIFIED`: `NONE`
- `GOVERNANCE STATES MODIFIED`: `NONE`
- `GIT COMMIT/PUSH`: `NOT PERFORMED`
- `GITHUB ACTIONS`: `NOT RUN`
- `PAGES DEPLOYMENT`: `NOT PERFORMED`
- `LEARNER RELEASE`: `NOT AUTHORIZED`
