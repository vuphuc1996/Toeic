# PHASE 6C.3.8.14D — DEFERRED MULTI-SENSE EDGE-CASE REPAIR

**Mode:** OWNER-AUTHORIZED AUTONOMOUS, STRICTLY SCOPED IMPLEMENTATION  
**Date:** 2026-12-30  
**Source References:** `PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md`, `PHASE_6C_3_8_14C_P1_MULTI_SENSE_EXAMPLE_BATCH1.md`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Repaired both edge-case entries deferred from P1 Batch 1: **`repair-nv`** (`data/vocabulary/R.json`) and **`emergency-nadj`** (`data/vocabulary/E.json`).
- On **`repair-nv`**, preserved the mis-indexed verb sentence verbatim at `examples[1]` (`sense_index: 0 → 1`) and authored an unmistakable noun sentence (`"The technician completed the repair..."`) at `examples[0]` (`sense_index: 0`).
- On **`emergency-nadj`**, disambiguated the attributive pre-noun modifier `"Call the emergency number if assistance is required."` (`senses[1]`, `adj`: *"intended for use... in an urgent or dangerous situation"*) by preserving it verbatim at `examples[1]` (`sense_index: 1`) and placing a standalone countable noun example (`"In an emergency, all visitors should follow the exit signs to the parking lot."`) at `examples[0]` (`sense_index: 0`).
- Zero out-of-scope record changes across all **2,454** Vocabulary entries; all **40/40** completed P0 fixes, **25/25** P1 Batch 1 entries, and **31/31** IPA corrections remain byte-for-byte unchanged.
- Dedicated QA (`PHASE_6C_3_8_14D_PASS`), `npm run build`, `npm run lint` (`0` errors, `0` warnings), `verify_data_integrity.mjs` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites passed on the first run.

---

## 2. Before / After Examples

| ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|
| `repair-nv` | `R.json` | A2 | S0(`n`), S1(`v`) | E0 (si=0): "The maintenance team will repair the elevator controls after the replacement parts arrive." / "Đội bảo trì sẽ sửa bộ điều khiển thang máy sau khi linh kiện thay thế được chuyển đến." | E0 (si=0): "The technician completed the repair on the copy machine before the morning meeting." / "Kỹ thuật viên đã hoàn thành việc sửa chữa máy photocopy trước cuộc họp buổi sáng."<br>E1 (si=1): "The maintenance team will repair the elevator controls after the replacement parts arrive." / "Đội bảo trì sẽ sửa bộ điều khiển thang máy sau khi linh kiện thay thế được chuyển đến." |
| `emergency-nadj` | `E.json` | A2 | S0(`n`), S1(`adj`) | E0 (si=0): "Call the emergency number if assistance is required." / "Gọi số khẩn cấp nếu cần hỗ trợ." | E0 (si=0): "In an emergency, all visitors should follow the exit signs to the parking lot." / "Trong tình huống khẩn cấp, tất cả khách tham quan nên đi theo biển chỉ dẫn lối ra tới bãi đỗ xe."<br>E1 (si=1): "Call the emergency number if assistance is required." / "Gọi số khẩn cấp nếu cần hỗ trợ." |

---

## 3. Sense-by-Sense Mapping

| ID | Sense | POS | Meaning (VI) | Assigned Example | `examples[]` Index | `sense_index` | Status |
|---|---|---|---|---|---|---|---|
| `repair-nv` | S0 | `n` | sự sửa chữa; tình trạng được bảo dưỡng | "The technician completed the repair on the copy machine before the morning meeting." | `0` | `0` | PASS |
| `repair-nv` | S1 | `v` | sửa chữa, khôi phục lại tình trạng tốt | "The maintenance team will repair the elevator controls after the replacement parts arrive." | `1` | `1` | PASS |
| `emergency-nadj` | S0 | `n` | tình huống khẩn cấp | "In an emergency, all visitors should follow the exit signs to the parking lot." | `0` | `0` | PASS |
| `emergency-nadj` | S1 | `adj` | khẩn cấp, dùng khi có sự cố | "Call the emergency number if assistance is required." | `1` | `1` | PASS |

---

## 4. Detailed Repair Analysis

### 4.1 `repair-nv` — Mis-Indexed Verb Correction
- `senses[0]` is noun (`pos: "n"` — *"sự sửa chữa; tình trạng được bảo dưỡng"*); `senses[1]` is verb (`pos: "v"` — *"sửa chữa, khôi phục lại tình trạng tốt"*).
- The existing `examples[0]` (*"The maintenance team **will repair** the elevator controls..."*) used modal verb phrase `will repair`, yet carried `sense_index: 0` (the noun slot), causing Flashcards (`learn.js`) to pair a verb sentence with a noun primary definition.
- Preserved the valid verb sentence verbatim, moved it to `examples[1]` with corrected `sense_index: 1`, and added `"The technician completed the repair on the copy machine before the morning meeting."` (`examples[0]`, `sense_index: 0`) where `the repair` is an unambiguous singular noun object.

### 4.2 `emergency-nadj` — Noun / Adjective Disambiguation
- `senses[0]` is standalone countable noun (`pos: "n"` — *"tình huống khẩn cấp"*, *"a serious, unexpected situation requiring immediate action"*); `senses[1]` is pre-nominal adjective (`pos: "adj"` — *"khẩn cấp, dùng khi có sự cố"*, *"intended for use or done quickly in an urgent or dangerous situation"*).
- Notice `emergency` in modern English is attributive-only (`[only before noun]`: *emergency exit*, *emergency number*) when used adjectivally (never predicative *`"it is emergency"`*). The existing example *"Call the **emergency number** if assistance is required."* (*"Gọi số khẩn cấp..."*) explicitly realizes `senses[1]` (*intended for use in an urgent situation*), not `senses[0]` (*a serious, unexpected situation*).
- Preserved *"Call the emergency number if assistance is required."* verbatim at `examples[1]` with corrected `sense_index: 1`, and authored *"In an emergency, all visitors should follow the exit signs to the parking lot."* at `examples[0]` with `sense_index: 0` (`an emergency` = unmistakable noun object of preposition).

---

## 5. Three-Pass English, Vietnamese & Semantic Review

- **Pass A (Linguistic EN & VI):** Both new EN sentences are natural A2 workplace safety/maintenance sentences avoiding `elevator` overlap between `repair-nv` and `emergency-nadj`. Both VI translations (*"Kỹ thuật viên đã hoàn thành việc sửa chữa máy photocopy trước cuộc họp buổi sáng."*; *"Trong tình huống khẩn cấp, tất cả khách tham quan nên đi theo biển chỉ dẫn lối ra tới bãi đỗ xe."*) faithfully reflect tense, subject, and sense.
- **Pass B (Semantic & POS):** `repair` (`the repair` after transitive verb `completed`) is unambiguously noun `S0`; `will repair` is unambiguously verb `S1`. `emergency` (`an emergency` with indefinite article + no following noun) is unambiguously noun `S0`; `the emergency number` unambiguously illustrates `S1` (`adj` / `[only before noun]`).
- **Pass C (Flashcards Compatibility):** Verified against `assets/js/modules/learn.js:80,129`, `progress.js:221`, `shared.js:303`, and `buddy.js:504` (no runtime edits). Both entries have `examples[0].sense_index === 0` and match `maskTargetWord` (`repair` and `emergency`).

---

## 6. Full Record-Level Diff (All 2,454 Vocabulary Entries)

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,575 | 2,577 | +2 |
| Modified shards | — | 2 (`E.json`, `R.json`) | 2 |
| Changed records | — | 2 (`emergency-nadj`, `repair-nv`) | 2 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| Completed P0 repairs preserved | 40 | 40 | 0 |
| P1 Batch 1 entries preserved | 25 | 25 | 0 |
| All 31 IPA corrections preserved | Match | Identical (`true`) | 0 |
| Governance / approval states | Match | Identical (`true`) | 0 |

---

## 7. Manifest & Current QA Baseline Changes

| Shard | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/E.json` | `fd3f84d68ba5552ffb0498600bcc6a94d5faee45` | `a668718db7637a51fb2d60b42cda0c26c5ee2246` |
| `data/vocabulary/R.json` | `9f005b33d4dea0317b9b15465b58251e77dbafb9` | `e241277080a7b3d6ec94dfec74ac383dcea55ec3` |

| Artifact | Before | After |
|---|---|---|
| `data/manifest.json` SHA-256 | `cfc9e943b02a99643a5feb209277254a090c97101f2974e856ba2a21814d61d0` | `b2c0ff46bc48efb51c03b0d6c8c246c37f11f17136389828fba1e4d9bf8cc55d` |
| `data/manifest.json` SHA-1 | `816815c4936a6a6a7b83185cf4e4609a7fcec59f` | `b898d1754547aaf0223809c75063f589263d77a3` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `e2492a2b947d58d75443b8cbfe819878170e4c0940b312f4e13918431c3cd62c` | `70d875b56528d1bf68a263df8e37925729964c9ec36d7f5ee8a607b1c34368fb` |
| `data/vocabulary` (65 files) SHA-256 | `6e7dc1ed1659901635d69a65296b8d20b5122325b9ca7a0a0619251ef9c6439f` | `0d69f2b03d7e8634e0b8243153da38feeabf5f8d9f8adcb08d37a73386194180` |
| 26 runtime shards aggregate SHA-256 | `76c08990de3dce2e020dae1c6c74fc81eb2f8a26fe075e271e07943d3dc55ea8` | `66f5fa20eaeef3b3d12438ced9bebfb5b79c69fdcddb27ec73d67963298edb06` |

- **Updated strictly `CURRENT_MUTABLE_BASELINE` literals:** `qa/verify_data_integrity.mjs:12`, 8 × `EXPECTED_PROTECTED['data/vocabulary'].sha256` (`test_phase6a_part5`, `test_phase6b1..6b7`), `test_phase6c3_8_7:277` (`data/manifest.json`), `test_phase6c3_8_8:219` (`data/manifest.json`).
- **Preserved untouched:** `data/vocabulary/P.json` (`test_phase6c3_8_7:282`), all 8 historical Wave A staging guards, all non-Vocabulary invariants, `package.json` QA order/count, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).

---

## 8. Dedicated QA, Build, Lint, Integrity & 28-Suite Results

- **Dedicated QA (`qa/test_phase6c3_8_14d_deferred_multi_sense_edge_cases.mjs`):** `PHASE_6C_3_8_14D_PASS` (`targetsVerified: 2`, `p0Preserved: 40`, `p1Batch1Preserved: 25`, `totalExamples: 2577`, `snapshotOutOfScopeChecked: true`).
- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 67, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=70d875b56528d1bf68a263df8e37925729964c9ec36d7f5ee8a607b1c34368fb | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 111987 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 20782 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 1039 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4660 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4587 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 6358 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10365 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 6183 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 5872 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6970 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6340 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 6215 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 6280 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 6169 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 9523 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 4762 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 16933 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 7534 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 10784 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 41632 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 28672 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 18615 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 15664 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 5662 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 16974 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 11323 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 558 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 75722 ms |

---

## 9. Remaining Multi-Sense Backlog Counts

- **P0 remaining:** **0** (all 40 original P0 entries + newly discovered `repair-nv` closed).
- **Remaining P1 entries lacking `S1` (outside `emergency-nadj` and `repair-nv`):** **43 entries** (`aggregate-nv`, `retrofit-nv`, `commute`-excluded, plus remaining 41 clean A2/B1/B2/C1 P1 entries: `commercial-adj`, `contract-v`, `challenge-nv`, `encounter-nv`, `lead-v`, `monitor-v`, `objective-n`, `professional-adj`, `quote-v`, `release-v`, `retail-n`, `terminal-n`, `upgrade-v`, `worldwide-adj`, `year-end-n`, and 28 B2/C1 items).
- **Remaining P2:** **1 entry** (`date-nv`).
- **Valid complete multi-sense entries:** **115 / 158** (48 pre-existing + 40 P0 + 25 P1 Batch 1 + 2 deferred edge cases).
