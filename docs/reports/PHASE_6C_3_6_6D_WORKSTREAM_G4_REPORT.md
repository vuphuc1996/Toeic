# PHASE 6C.3.6.6D — WORKSTREAM G — BATCH G4 REPORT
**Task:** Supplementary Part 3 / Part 4 Answer-Position Rebalancing (Authorized Staging Implementation Only)  
**Date:** 2026-12-28  
**Status:** COMPLETE (STAGING ONLY)

---

## 1. Exact G4 Passage IDs (46 Passages / 138 Questions)

### Part 3 (24 passages / 72 questions)
- **mega Part 3 (4):** `mega-part3-01`, `mega-part3-02`, `mega-part3-03`, `mega-part3-04`
- **lr Part 3 (10):** `lr-part3-05`, `lr-part3-06`, `lr-part3-07`, `lr-part3-08`, `lr-part3-09`, `lr-part3-10`, `lr-part3-11`, `lr-part3-12`, `lr-part3-13`, `lr-part3-14`
- **lr Part 3 supplementary (10):** `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`

### Part 4 (22 passages / 66 questions)
- **mega Part 4 (4):** `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `mega-part4-04`
- **lr Part 4 (11):** `lr-part4-05`, `lr-part4-06`, `lr-part4-07`, `lr-part4-08`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `lr-part4-12`, `lr-part4-13`, `lr-part4-14`, `lr-part4-15`
- **lr Part 4 supplementary (7):** `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`  
  *(Excluded: `lr-part4-550-04`, `editorialStatus: "archived-duplicate"`)*

---

## 2. Source Baseline Checksums
- `data/listening/listening-library.json` SHA-1: `4cae3f84a52b658cce25d2c8868cea9659c1dda3`
- `data/listening/listening-library.json` SHA-256: `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359`

---

## 3. Immutable G3 Checkpoint Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.g3-checkpoint.json`
- **SHA-1:** `c1c9a59f92b5daf82477d89b2454f70221c53c2f`
- **SHA-256:** `d013aee4d12ccc62ac49b3764a57aa6345ff460bdd3c32af04536c95e79db59b`
- Prior checkpoints (`.g1-checkpoint.json` SHA-1 `dc1ddcc90207476c89c01a22364817945fa85a4c`, `.g2-checkpoint.json` SHA-1 `250c082f18c4a5c652b4fc37893cd311c84629e1`) verified intact.

---

## 4. G4 Original `answerIndex` Inventory

| Subset | `0` (A) | `1` (B) | `2` (C) | `3` (D) | Total |
|---|---:|---:|---:|---:|---:|
| G4 Part 3 (24 passages) | 5 | 56 | 11 | 0 | **72** |
| G4 Part 4 (22 passages) | 1 | 50 | 14 | 1 | **66** |
| **G4 Combined (46 passages)** | **6** | **106** | **25** | **1** | **138** |

---

## 5. G4 Target Distributions & Global Workstream G Totals

| Scope | `0` (A) | `1` (B) | `2` (C) | `3` (D) | Total |
|---|---:|---:|---:|---:|---:|
| G4 Part 3 (24 passages) | 18 | 18 | 18 | 18 | **72** |
| G4 Part 4 (22 passages) | 16 | 17 | 17 | 16 | **66** |
| **G4 Combined (46 passages)** | **34** | **35** | **35** | **34** | **138** |
| **Global Part 2 / G1 (78 passages)** | 26 | 26 | 26 | — | **78** |
| **Global Part 3 / G2 + G4 P3 (55 passages)** | 41 | 41 | 41 | 42 | **165** |
| **Global Part 4 / G3 + G4 P4 (49 passages)** | 36 | 37 | 37 | 37 | **147** |
| **Global Workstream G (182 passages)** | **103** | **104** | **104** | **79** | **390** |

All `104` three-question Part 3/4 passages (`31 + 27 + 46`) have **3 distinct** target `answerIndex` positions (zero repeated indices within any passage).

---

## 6. Omitted-Position Assignments & Quotas

- **G4 Part 3 omitted quota:** `[6, 6, 6, 6]`
- **G4 Part 4 omitted quota:** `[6, 5, 5, 6]`
- **G4 Combined omitted quota:** `[12, 11, 11, 12]`

### G4 Part 3 Assignments (24 Passages)
| Passage ID | Omit | Targets `[q0,q1,q2]` | Passage ID | Omit | Targets `[q0,q1,q2]` |
|---|---:|---|---|---:|---|
| `mega-part3-01` | 0 | `[2, 3, 1]` | `lr-part3-13` | 0 | `[1, 2, 3]` |
| `mega-part3-02` | 3 | `[1, 0, 2]` | `lr-part3-14` | 3 | `[2, 0, 1]` |
| `mega-part3-03` | 2 | `[3, 1, 0]` | `lr-part3-550-01` | 3 | `[2, 1, 0]` |
| `mega-part3-04` | 1 | `[3, 2, 0]` | `lr-part3-550-02` | 3 | `[0, 2, 1]` |
| `lr-part3-05` | 1 | `[2, 0, 3]` | `lr-part3-550-03` | 1 | `[2, 0, 3]` |
| `lr-part3-06` | 0 | `[1, 2, 3]` | `lr-part3-550-04` | 0 | `[3, 1, 2]` |
| `lr-part3-07` | 2 | `[3, 1, 0]` | `lr-part3-550-05` | 1 | `[3, 2, 0]` |
| `lr-part3-08` | 0 | `[1, 2, 3]` | `lr-part3-550-06` | 2 | `[3, 0, 1]` |
| `lr-part3-09` | 1 | `[0, 3, 2]` | `lr-part3-550-07` | 1 | `[0, 2, 3]` |
| `lr-part3-10` | 2 | `[1, 3, 0]` | `lr-part3-550-08` | 3 | `[0, 2, 1]` |
| `lr-part3-11` | 0 | `[2, 3, 1]` | `lr-part3-550-09` | 2 | `[0, 1, 3]` |
| `lr-part3-12` | 3 | `[2, 0, 1]` | `lr-part3-550-10` | 2 | `[1, 0, 3]` |

### G4 Part 4 Assignments (22 Passages)
| Passage ID | Omit | Targets `[q0,q1,q2]` | Passage ID | Omit | Targets `[q0,q1,q2]` |
|---|---:|---|---|---:|---|
| `mega-part4-01` | 0 | `[1, 3, 2]` | `lr-part4-12` | 3 | `[0, 2, 1]` |
| `mega-part4-02` | 3 | `[1, 2, 0]` | `lr-part4-13` | 0 | `[3, 2, 1]` |
| `mega-part4-03` | 1 | `[3, 0, 2]` | `lr-part4-14` | 3 | `[0, 2, 1]` |
| `mega-part4-04` | 1 | `[3, 2, 0]` | `lr-part4-15` | 2 | `[1, 0, 3]` |
| `lr-part4-05` | 0 | `[2, 1, 3]` | `lr-part4-550-01` | 2 | `[0, 1, 3]` |
| `lr-part4-06` | 1 | `[0, 2, 3]` | `lr-part4-550-02` | 0 | `[2, 3, 1]` |
| `lr-part4-07` | 2 | `[3, 1, 0]` | `lr-part4-550-03` | 0 | `[1, 3, 2]` |
| `lr-part4-08` | 3 | `[1, 0, 2]` | `lr-part4-550-05` | 3 | `[0, 2, 1]` |
| `lr-part4-09` | 1 | `[2, 3, 0]` | `lr-part4-550-06` | 2 | `[3, 1, 0]` |
| `lr-part4-10` | 1 | `[3, 2, 0]` | `lr-part4-550-07` | 0 | `[3, 1, 2]` |
| `lr-part4-11` | 2 | `[3, 1, 0]` | `lr-part4-550-08` | 3 | `[1, 0, 2]` |

---

## 7. Deterministic Seeds & Permutation Method
- **Omitted multiset shuffles:** Code-unit lexicographic sorted IDs per Part; Fisher-Yates + `mulberry32` seeded from first 32 big-endian bits of `SHA-256("toeic-wsG-v2.96.7|G4-P3|omitted")` and `SHA-256("toeic-wsG-v2.96.7|G4-P4|omitted")`.
- **Per-passage target triples:** Shuffled `[0,1,2,3] \ {omitted}` via `SHA-256("toeic-wsG-v2.96.7|<passageId>|triple-order")`.
- **Per-question choice permutation (`qi = 0,1,2`):** Reserved `perm[targetIndex] = oldAnswerIndex`, shuffled remaining 3 distractor indices via `SHA-256("toeic-wsG-v2.96.7|<passageId>|q<qi>")`, deterministically rotating distractors if `targetIndex === oldAnswerIndex` yielded `[0,1,2,3]`, guaranteeing **138/138** non-identity bijective permutations with zero text, transcript, segment, translation, explanation, order, or `q.id` changes.

---

## 8. Choice ID Inventory (Before / After)
- **Before G4:** `87` generic `["A","B","C","D"]` (`mega` + `lr` passages), `51` absent (`lr-*-550-*` passages), `0` namespaced.
- **After G4:** `138/138` canonical `listening:<passageId>:<1-based-q>:choice:<1..4>` permuted identically with `choices`; `87` `previousChoiceIds` preserved cleanly as `["A","B","C","D"]`; `51` without `previousChoiceIds`.

---

## 9. Provenance Counts (G4 & Cumulative)
- G4 `previousChoices`: **138/138**
- G4 `previousAnswerIndex`: **138/138**
- G4 `previousChoiceIds` present / absent: **87 / 51**
- G4 canonical `choiceIds`: **138/138**
- G4 `choiceOrderRevision === "2.96.7"`: **138/138** (**390/710** cumulative across G1 + G2 + G3 + G4)
- New `q.id` introduced: **0**

---

## 10. Correct-Answer Preservation
- `oldChoices[oldAnswerIndex] === newChoices[newAnswerIndex]`: **138/138** (`390/390` cumulative)
- Exact set equality `Set(newChoices) === Set(oldChoices)` and Unicode NFC distinctness (`size === 4`): **138/138**
- Non-identity bijective permutations: **138/138**

---

## 11. Migration Helper Validation (`buildWsGChoiceIndexMap`)
- **G4 (`138` questions):** **138/138 PASS** (`{ ok: true, oldToNew: [...] }`, inverse mapping verified)
- **Cumulative Workstream G (`G1 + G2 + G3 + G4` = `390` questions):** **390/390 PASS**

---

## 12. G1 / G2 / G3 Preservation Results
Strict deep-equality comparison against `.workstream-g-staging/listening-library-2.96.7.g3-checkpoint.json`:
- **G1 (`78/78`):** Unchanged (`[26,26,26]`, `lr-part2-550-06` explanation intact, `78/78` helper PASS).
- **G2 (`31/31` passages / `93/93` questions):** Unchanged (`[23,23,23,24]`, omission `[8,8,8,7]`, `93/93` helper PASS).
- **G3 (`27/27` passages / `81/81` questions):** Unchanged (`[20,20,20,21]`, omission `[7,7,7,6]`, `81/81` helper PASS).

---

## 13. Deep Comparison of All 155 Excluded Passages
Strict deep equality between final staging candidate and `data/listening/listening-library.json`:
- **155/155** passages outside the 182 Workstream G scope are 100% deep-equal (`337` total passages, `710` total questions).
- Includes all `56` original active passages, `91` reserve passages (`editorialStatus: "reserve-pending-independent-review"`), `6` archived/quarantined passages (including `lr-part4-550-04`), `lr-part2-50`, and `lr-part2-550-10`.
- All `46/46` existing `q.id` fields and `337/337` `editorialStatus` values remain invariant.

---

## 14. Preservation of All 13 `"2.17.0"` Questions
Verified strictly deep-equal to `data/listening/listening-library.json`:
`part3-shipping-delay#q1`, `part3-business-trip#q1`, `part3-interview-schedule#q0`, `part3-invoice-error#q0`, `part3-facility-repair#q0`, `part4-office-announcement#q0`, `part4-conference-update#q2`, `part3-budget-review#q0`, `part3-software-upgrade#q0`, `part4-safety-announcement#q0`, `part4-product-launch#q0`, `part3-procurement-quotation#q0`, `part4-quarterly-town-hall#q2` (**13/13** untouched).

---

## 15. Preservation of All 3 `legacyChoices` Records
Verified strictly deep-equal to `data/listening/listening-library.json`:
`part3-client-presentation#q2`, `part3-hotel-reservation#q0`, `part4-training-registration#q0` (**3/3** untouched).

---

## 16. Protected Data & Asset Checksums
Verified post-G4:
- `data/listening/listening-library.json`: SHA-1 `4cae3f84a52b658cce25d2c8868cea9659c1dda3`, SHA-256 `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` — **UNCHANGED**
- `data/**` (`89` files): double-space SHA-256 `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` — **UNCHANGED**
- `assets/listening/**` (`13` files): double-space SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` — **UNCHANGED**
- `data/manifest.json`: SHA-256 `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`, `version: "2.96.6"`, `88/88` integrity entries valid, no `listeningDataset` — **UNCHANGED**
- `data/listening/listening-library-2.96.7.json`: **ABSENT**

---

## 17. Regression Test Results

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

## 18. Final Staging Candidate Checksums
- **Path:** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **SHA-1:** `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`
- **SHA-256:** `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35`

---

## 19. Modified & Created Files
- **Created:** `.workstream-g-staging/listening-library-2.96.7.g3-checkpoint.json`
- **Updated (atomic rename):** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **Created:** `docs/reports/PHASE_6C_3_6_6D_WORKSTREAM_G4_REPORT.md`
- **Modified in `data/**`, `assets/listening/**`, `data/manifest.json`, `sw.js`, or runtime JS:** **None**

---

## 20. Release & Activation Gate Confirmation
- No `data/listening/listening-library-2.96.7.json` production file created.
- No `data/manifest.json` or `manifest.listeningDataset` activation performed.
- No Service Worker change, Workstream H, `editorialStatus` promotion, or learner release performed.
