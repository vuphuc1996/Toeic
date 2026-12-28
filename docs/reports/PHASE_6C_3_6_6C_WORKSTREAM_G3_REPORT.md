# PHASE 6C.3.6.6C — WORKSTREAM G — BATCH G3 REPORT
**Task:** Core Part 4 Answer-Position Rebalancing (Authorized Staging Implementation Only)  
**Date:** 2026-12-28  
**Status:** COMPLETE (STAGING ONLY)

---

## 1. Exact G3 Passage IDs (27 Passages / 81 Questions)
`lr-part4-41`, `lr-part4-42`, `lr-part4-43`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-58`, `lr-part4-59`, `lr-part4-60`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`

---

## 2. Baseline Source Checksums
- `data/listening/listening-library.json` SHA-1: `4cae3f84a52b658cce25d2c8868cea9659c1dda3`
- `data/listening/listening-library.json` SHA-256: `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359`

---

## 3. Immutable G2 Checkpoint Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.g2-checkpoint.json`
- **SHA-1:** `250c082f18c4a5c652b4fc37893cd311c84629e1`
- **SHA-256:** `d229d7f000428f1d8e92dc769a845809bd248d2d7ba7e0bea5c8ba08e0756e20`
- Previous G1 checkpoint `.workstream-g-staging/listening-library-2.96.7.g1-checkpoint.json` verified untouched (`SHA-1: dc1ddcc90207476c89c01a22364817945fa85a4c`).

---

## 4. Original vs. Final G3 `answerIndex` Distribution

| Index | Label | Original G3 Count | Target & Final G3 Count |
|---|---|---:|---:|
| `0` | A | 81 | **20** |
| `1` | B | 0 | **20** |
| `2` | C | 0 | **20** |
| `3` | D | 0 | **21** |
| **Total** | | **81** | **81** |

---

## 5. Omitted-Position Assignment & Quotas

Exact omitted-position quota across the 27 passages:
- Omit `0` (A): **7** passages
- Omit `1` (B): **7** passages
- Omit `2` (C): **7** passages
- Omit `3` (D): **6** passages
- Total: **27** passages; every passage has **3 distinct** `answerIndex` values (0 AAA/BBB/CCC/DDD patterns).

| Passage ID | Omitted Index | Assigned Targets `[q0, q1, q2]` | Passage ID | Omitted Index | Assigned Targets `[q0, q1, q2]` |
|---|---:|---|---|---:|---|
| `lr-part4-41` | 1 | `[3, 2, 0]` | `lr-part4-55` | 1 | `[2, 0, 3]` |
| `lr-part4-42` | 2 | `[0, 3, 1]` | `lr-part4-56` | 2 | `[3, 1, 0]` |
| `lr-part4-43` | 3 | `[1, 0, 2]` | `lr-part4-57` | 0 | `[3, 1, 2]` |
| `lr-part4-44` | 1 | `[2, 0, 3]` | `lr-part4-58` | 0 | `[1, 2, 3]` |
| `lr-part4-45` | 0 | `[1, 2, 3]` | `lr-part4-59` | 3 | `[0, 1, 2]` |
| `lr-part4-46` | 0 | `[2, 1, 3]` | `lr-part4-60` | 1 | `[0, 3, 2]` |
| `lr-part4-47` | 1 | `[2, 0, 3]` | `lr-part4-61` | 2 | `[3, 1, 0]` |
| `lr-part4-48` | 2 | `[0, 1, 3]` | `lr-part4-62` | 3 | `[2, 1, 0]` |
| `lr-part4-49` | 0 | `[3, 2, 1]` | `lr-part4-63` | 0 | `[3, 2, 1]` |
| `lr-part4-50` | 3 | `[1, 0, 2]` | `lr-part4-64` | 3 | `[2, 0, 1]` |
| `lr-part4-51` | 2 | `[1, 3, 0]` | `lr-part4-65` | 3 | `[0, 2, 1]` |
| `lr-part4-52` | 2 | `[3, 0, 1]` | `lr-part4-66` | 1 | `[3, 0, 2]` |
| `lr-part4-53` | 1 | `[2, 3, 0]` | `lr-part4-67` | 2 | `[0, 3, 1]` |
| `lr-part4-54` | 0 | `[1, 3, 2]` | | | |

---

## 6. Deterministic Seeds & Permutation Method
1. **Omitted slot multiset (`[0x7, 1x7, 2x7, 3x6]`):** Sorted 27 IDs via code-unit lexicographic order; shuffled multiset via Fisher-Yates + `mulberry32` seeded from first 32 big-endian bits of `SHA-256("toeic-wsG-v2.96.7|G3|omitted")`.
2. **Per-passage target triple ordering:** Remaining 3 indices `[0,1,2,3] \ {omitted}` shuffled via `SHA-256("toeic-wsG-v2.96.7|<passageId>|triple-order")`.
3. **Per-question choice permutation (`qi = 0,1,2`):** Reserved `perm[targetIndex] = oldAnswerIndex (0)`, shuffled distractors `[1,2,3]` via `SHA-256("toeic-wsG-v2.96.7|<passageId>|q<qi>")` (deterministically rotating distractors if `targetIndex === 0` yielded `[0,1,2,3]`), ensuring **81/81** bijective non-identity permutations with zero edits to choice text, English transcripts, segments, Vietnamese translations, explanations, question order, or passage order.

---

## 7. Choice ID Inventory
- **Before G3 (in G2 checkpoint):** `81/81` missing `choiceIds`, `0` generic positional IDs, `0` namespaced IDs.
- **After G3 (in G3 staging):** `81/81` canonical `listening:<passageId>:<1-based-q>:choice:<1..4>` permuted identically with `choices`; `0/81` `previousChoiceIds` (`81/81` absent).

---

## 8. Provenance Field Counts (G3)
- `previousChoices`: **81/81**
- `previousAnswerIndex`: **81/81** (`0` on all 81)
- `previousChoiceIds` present / absent: **0 / 81**
- `choiceOrderRevision === "2.96.7"`: **81/81** (`252/710` cumulative across G1 + G2 + G3)
- `q.id` added in G3: **0** (`46` existing `q.id` occurrences across untouched passages invariant)

---

## 9. Correct-Answer Preservation
- `oldChoices[oldAnswerIndex] === newChoices[newAnswerIndex]`: **81/81**
- Exact set equality `Set(newChoices) === Set(oldChoices)` with unique Unicode NFC texts (`size === 4`): **81/81**
- Non-identity bijective permutations: **81/81**
- Unmodified transcripts, segments, Vietnamese translations, question stems, explanations, and ordering across all 27 G3 passages: **27/27**

---

## 10. Migration Helper Results (`buildWsGChoiceIndexMap`)
- **G3 (`81` questions):** **81/81 PASS** (`{ ok: true, oldToNew: [...] }`, inverse invariant `oldToNew[perm[ni]] === ni` verified)
- **G1 + G2 (`171` questions):** **171/171 PASS**
- **Cumulative processed (`252` questions):** **252/252 PASS**

---

## 11. G1 and G2 Preservation Results
Deep equality check against `.workstream-g-staging/listening-library-2.96.7.g2-checkpoint.json`:
- **G1 (`78/78` passages):** Deep-equal, distribution `[26, 26, 26]`, authorized `lr-part2-550-06` explanation unchanged, `buildWsGChoiceIndexMap` **78/78 PASS**.
- **G2 (`31/31` passages / `93/93` questions):** Deep-equal, distribution `[23, 23, 23, 24]`, omission quotas `[8, 8, 8, 7]`, 3 distinct positions invariant preserved, `buildWsGChoiceIndexMap` **93/93 PASS**.

---

## 12. Deep Comparison of 201 Non-G1 / Non-G2 / Non-G3 Passages
Strict deep equality against `data/listening/listening-library.json`:
- **201/201** passages outside G1, G2, and G3 are 100% deep-equal (`337` total passages, `710` total questions).
- All `G4` (`46` passages / `138` questions), all `155` explicitly excluded/out-of-scope passages, `56` original active passages, `91` reserve passages, `6` quarantined passages, `lr-part2-50`, and `lr-part2-550-10` remain unchanged.
- `13/13` `"2.17.0"` revision questions, `3/3` `legacyChoices`/`legacyChoiceIds` records, `46/46` `q.id` fields, and `337/337` `editorialStatus` values remain invariant.

---

## 13. Protected Baseline Verification
Verified post-G3:
- `data/listening/listening-library.json`: SHA-1 `4cae3f84a52b658cce25d2c8868cea9659c1dda3`, SHA-256 `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` — **UNCHANGED**
- `data/**` (`89` files): double-space SHA-256 `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` — **UNCHANGED**
- `assets/listening/**` (`13` files): double-space SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` — **UNCHANGED**
- `data/manifest.json`: SHA-256 `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`, `version: "2.96.6"`, `88/88` integrity entries valid, no `listeningDataset` — **UNCHANGED**
- `data/listening/listening-library-2.96.7.json`: **ABSENT**

---

## 14. QA Verification Results & Limitations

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

**Limitations:** Staging file `.workstream-g-staging/listening-library-2.96.7.staging.json` remains isolated outside `data/**` and has NOT been promoted to `data/listening/listening-library-2.96.7.json` or referenced in `data/manifest.json`, awaiting Batch G4 and final publication authorization.

---

## 15. Final Staging Candidate Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **SHA-1:** `c1c9a59f92b5daf82477d89b2454f70221c53c2f`
- **SHA-256:** `d013aee4d12ccc62ac49b3764a57aa6345ff460bdd3c32af04536c95e79db59b`

---

## 16. Modified & Created Files
- **Created:** `.workstream-g-staging/listening-library-2.96.7.g2-checkpoint.json`
- **Updated (atomic rename):** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **Created:** `docs/reports/PHASE_6C_3_6_6C_WORKSTREAM_G3_REPORT.md`
- **Modified in `data/**`, `assets/listening/**`, `data/manifest.json`, `sw.js`, or runtime JS:** **None**

---

## 17. Confirmation of Batch Isolation
- **G4 (Supplementary Part 3/4, 46 passages / 138 questions):** NOT STARTED
- **Legacy `2.96.6`, `data/manifest.json`, and content release state:** UNCHANGED (`editorialStatus` and quarantine gates remain untouched; no promotion or learner release occurred).
