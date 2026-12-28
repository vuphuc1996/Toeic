# PHASE 6C.3.6.6B — WORKSTREAM G — BATCH G2 REPORT
**Task:** Core Part 3 Answer-Position Rebalancing (Authorized Staging Implementation Only)  
**Date:** 2026-12-28  
**Status:** COMPLETE (STAGING ONLY)

---

## 1. Exact G2 Passage IDs (31 Passages / 93 Questions)
`lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`

---

## 2. Source Baseline Checksums
- `data/listening/listening-library.json` SHA-1: `4cae3f84a52b658cce25d2c8868cea9659c1dda3`
- `data/listening/listening-library.json` SHA-256: `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359`

---

## 3. Immutable G1 Checkpoint Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.g1-checkpoint.json`
- **SHA-1:** `dc1ddcc90207476c89c01a22364817945fa85a4c`
- **SHA-256:** `2f493c5fd4856adf08c6bbdf8507d23e93decfbde6db5a55e80470e1dc0276b3`
- Verified untouched before and after G2 write (`78` G1 questions at `"2.96.7"`, distribution `[26, 26, 26]`).

---

## 4. Original vs. Final G2 `answerIndex` Distributions

| Index | Label | Original G2 Count | Target & Final G2 Count |
|---|---|---:|---:|
| `0` | A | 93 | **23** |
| `1` | B | 0 | **23** |
| `2` | C | 0 | **23** |
| `3` | D | 0 | **24** |
| **Total** | | **93** | **93** |

---

## 5. Omitted-Position Assignment & Quotas

Exact omitted-position quota across the 31 passages:
- Omit `0` (A): **8** passages
- Omit `1` (B): **8** passages
- Omit `2` (C): **8** passages
- Omit `3` (D): **7** passages
- Total: **31** passages; every passage has **3 distinct** `answerIndex` values (0 AAA/BBB/CCC/DDD patterns).

| Passage ID | Omitted Index | Assigned Targets `[q0, q1, q2]` | Passage ID | Omitted Index | Assigned Targets `[q0, q1, q2]` |
|---|---:|---|---|---:|---|
| `lr-part3-51` | 1 | `[0, 2, 3]` | `lr-part3-67` | 1 | `[0, 3, 2]` |
| `lr-part3-52` | 1 | `[2, 0, 3]` | `lr-part3-68` | 1 | `[0, 3, 2]` |
| `lr-part3-53` | 2 | `[0, 1, 3]` | `lr-part3-69` | 3 | `[0, 1, 2]` |
| `lr-part3-54` | 3 | `[1, 2, 0]` | `lr-part3-70` | 2 | `[1, 3, 0]` |
| `lr-part3-55` | 0 | `[3, 1, 2]` | `lr-part3-71` | 0 | `[3, 1, 2]` |
| `lr-part3-56` | 3 | `[1, 2, 0]` | `lr-part3-72` | 2 | `[3, 1, 0]` |
| `lr-part3-57` | 0 | `[1, 3, 2]` | `lr-part3-73` | 3 | `[2, 0, 1]` |
| `lr-part3-58` | 2 | `[1, 0, 3]` | `lr-part3-74` | 1 | `[0, 3, 2]` |
| `lr-part3-59` | 3 | `[1, 0, 2]` | `lr-part3-75` | 0 | `[3, 1, 2]` |
| `lr-part3-60` | 0 | `[1, 2, 3]` | `lr-part3-76` | 1 | `[3, 0, 2]` |
| `lr-part3-61` | 0 | `[1, 3, 2]` | `lr-part3-77` | 3 | `[1, 0, 2]` |
| `lr-part3-62` | 1 | `[0, 2, 3]` | `lr-part3-78` | 0 | `[2, 1, 3]` |
| `lr-part3-63` | 1 | `[0, 3, 2]` | `lr-part3-79` | 2 | `[0, 3, 1]` |
| `lr-part3-64` | 3 | `[2, 0, 1]` | `lr-part3-80` | 2 | `[3, 0, 1]` |
| `lr-part3-65` | 2 | `[3, 1, 0]` | `lr-part3-81` | 0 | `[1, 2, 3]` |
| `lr-part3-66` | 2 | `[0, 3, 1]` | | | |

---

## 6. Deterministic Seed & Permutation Method
1. **Omitted slot multiset (`[0x8, 1x8, 2x8, 3x7]`):** Sorted 31 IDs via code-unit lexicographic order; shuffled multiset via Fisher-Yates + `mulberry32` seeded from first 32 big-endian bits of `SHA-256("toeic-wsG-v2.96.7|G2|omitted")`.
2. **Per-passage target triple ordering:** Remaining 3 indices `[0,1,2,3] \ {omitted}` shuffled using `SHA-256("toeic-wsG-v2.96.7|<passageId>|triple-order")`.
3. **Per-question choice permutation (`qi = 0,1,2`):** Reserved `perm[targetIndex] = oldAnswerIndex (0)`, shuffled distractors `[1,2,3]` with `SHA-256("toeic-wsG-v2.96.7|<passageId>|q<qi>")` (rotating distractors deterministically whenever `targetIndex === 0` produced `[0,1,2,3]`), ensuring **93/93** bijective non-identity permutations without altering choice text, transcripts, segments, explanations, question order, or passage order.

---

## 7. Choice ID Inventory
- **Before G2 (in G1 checkpoint):** `93/93` missing `choiceIds`, `0` generic positional IDs, `0` namespaced IDs.
- **After G2 (in G2 staging):** `93/93` canonical `listening:<passageId>:<1-based-q>:choice:<1..4>` permuted identically with `choices`; `0/93` `previousChoiceIds` (`93/93` absent, matching original absence).

---

## 8. Provenance Counts (G2)
- `previousChoices`: **93/93**
- `previousAnswerIndex`: **93/93** (`0` on all 93)
- `previousChoiceIds` present / absent: **0 / 93**
- `choiceOrderRevision === "2.96.7"`: **93/93** (`171/710` cumulative across G1 + G2)
- `q.id` added in G2: **0** (`46` existing `q.id` occurrences across untouched passages preserved invariant)

---

## 9. Correct-Answer Preservation Results
- `oldChoices[oldAnswerIndex] === newChoices[newAnswerIndex]`: **93/93**
- Exact set equality `Set(newChoices) === Set(oldChoices)` with unique Unicode NFC texts (`size === 4`): **93/93**
- Non-identity bijective permutations: **93/93**
- Unmodified transcripts, segments, question texts, explanations, and ordering across all 31 G2 passages: **31/31**

---

## 10. Pure Migration Helper Validation (`buildWsGChoiceIndexMap`)
- **G2 (`93` questions):** **93/93** returned `{ ok: true, oldToNew: [...] }` with exact inverse mapping `oldToNew[perm[ni]] === ni`.
- **G1 (`78` questions):** **78/78** remained `{ ok: true, oldToNew: [...] }`.
- **Cumulative processed (`171` questions):** **171/171 PASS**.

---

## 11. G1 Preservation Comparison
Deep comparison of all `78` G1 passages in `.workstream-g-staging/listening-library-2.96.7.staging.json` against `.workstream-g-staging/listening-library-2.96.7.g1-checkpoint.json`:
- **78/78** G1 passages strictly deep-equal (`choices`, `answerIndex`, `choiceIds`, `previousChoices`, `previousAnswerIndex`, `previousChoiceIds` presence/values, `choiceOrderRevision`, and authorized `lr-part2-550-06` explanation).
- G1 distribution remains `[26, 26, 26]`.

---

## 12. Deep Comparison of 228 Non-G1 / Non-G2 Passages
Strict deep equality against `data/listening/listening-library.json`:
- **228/228** passages outside G1 and G2 are 100% deep-equal (`337` total passages, `710` total questions).
- All `155` specifically excluded/deferred scope items, `G3` (`27` passages), `G4` (`46` passages), `56` original active passages, `91` reserve passages, `6` quarantined passages, `lr-part2-50`, and `lr-part2-550-10` remain unchanged.
- `13/13` `"2.17.0"` revision questions, `3/3` `legacyChoices`/`legacyChoiceIds` records, `46/46` `q.id` fields, and `337/337` `editorialStatus` values remain invariant.

---

## 13. Protected Baseline File Verification
Verified post-G2:
- `data/listening/listening-library.json`: SHA-1 `4cae3f84a52b658cce25d2c8868cea9659c1dda3`, SHA-256 `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` — **UNCHANGED**
- `data/**` (`89` files): double-space SHA-256 `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` — **UNCHANGED**
- `assets/listening/**` (`13` files): double-space SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` — **UNCHANGED**
- `data/manifest.json`: SHA-256 `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`, `version: "2.96.6"`, `88/88` integrity entries valid, no `listeningDataset` — **UNCHANGED**
- `data/listening/listening-library-2.96.7.json`: **ABSENT**

---

## 14. QA Verification Results

| Suite | Result | Details |
|---|---|---|
| `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs` | **PASS** | 13/13 groups passed |
| `node qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | **PASS** | 18/18 matrix, two-tab, backup, offline & rollback groups passed |
| `node qa/test_storage_integrity.mjs` | **PASS** | 8/8 passed |
| `node qa/test_data_cache_update.mjs` | **PASS** | 6/6 passed |
| `node qa/test_phase6c2a_listening_p0.mjs` | **PASS** | 5/5 passed |
| `node qa/test_p0.mjs` | **PASS** | All P0 flows passed |
| `node qa/test_master_task.mjs` | **PASS** | Flashcards, review, SW r21 & responsive audit passed |
| `npm run lint` & `npm run build` | **PASS** | 0 warnings, 0 errors |

---

## 15. Final Staging Candidate Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **SHA-1:** `250c082f18c4a5c652b4fc37893cd311c84629e1`
- **SHA-256:** `d229d7f000428f1d8e92dc769a845809bd248d2d7ba7e0bea5c8ba08e0756e20`

---

## 16. Modified & Created Files
- **Created:** `.workstream-g-staging/listening-library-2.96.7.g1-checkpoint.json`
- **Updated (atomic rename):** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **Created:** `docs/reports/PHASE_6C_3_6_6B_WORKSTREAM_G2_REPORT.md`
- **Modified in `data/**`, `assets/listening/**`, `data/manifest.json`, `sw.js`, or runtime JS:** **None**

---

## 17. Confirmation of Batch Isolation
- **G3 (Core Part 4, 27 passages / 81 questions):** NOT STARTED
- **G4 (Supplementary Part 3/4, 46 passages / 138 questions):** NOT STARTED
- **Legacy `2.96.6`, `data/manifest.json`, and content release state:** UNCHANGED (`editorialStatus` and quarantine gates intact).
