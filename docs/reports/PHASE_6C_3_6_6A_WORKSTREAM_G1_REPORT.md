# PHASE 6C.3.6.6A — WORKSTREAM G — BATCH G1 REPORT
**Task:** Part 2 Answer-Position Rebalancing (Authorized Staging Implementation Only)  
**Date:** 2026-12-28  
**Status:** COMPLETE (STAGING ONLY)

---

## 1. Exact G1 Scope & Passage IDs (78 Passages / 78 Questions)

### A. `mega-part2` (4 passages)
`mega-part2-01`, `mega-part2-02`, `mega-part2-03`, `mega-part2-04`

### B. `lr-part2` (64 passages)
- `lr-part2-05` through `lr-part2-49` inclusive (45 passages):  
  `lr-part2-05`, `lr-part2-06`, `lr-part2-07`, `lr-part2-08`, `lr-part2-09`, `lr-part2-10`, `lr-part2-11`, `lr-part2-12`, `lr-part2-13`, `lr-part2-14`, `lr-part2-15`, `lr-part2-16`, `lr-part2-17`, `lr-part2-18`, `lr-part2-19`, `lr-part2-20`, `lr-part2-21`, `lr-part2-22`, `lr-part2-23`, `lr-part2-24`, `lr-part2-25`, `lr-part2-26`, `lr-part2-27`, `lr-part2-28`, `lr-part2-29`, `lr-part2-30`, `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`
- `lr-part2-51` through `lr-part2-55` inclusive (5 passages):  
  `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`
- `lr-part2-57` through `lr-part2-70` inclusive (14 passages):  
  `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`

### C. `lr-part2-550` (10 passages)
- `lr-part2-550-02` through `lr-part2-550-09` inclusive (8 passages):  
  `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-05`, `lr-part2-550-06`, `lr-part2-550-07`, `lr-part2-550-08`, `lr-part2-550-09`
- Additional authorized IDs (2 passages):  
  `lr-part2-550-11`, `lr-part2-550-12`

### Explicit Exclusions Preserved Untouched
`lr-part2-50`, `lr-part2-56`, `lr-part2-550-01`, `lr-part2-550-10`, plus all 255 non-G1 passages (259 total non-G1 passages).

---

## 2. Source & Protected Baseline Checksums

Verified pre-edit and post-edit:

| Asset / Scope | Count / Version | Expected | Observed | Status |
|---|---|---|---|---|
| `data/listening/listening-library.json` SHA-1 | 337 passages / 710 questions | `4cae3f84a52b658cce25d2c8868cea9659c1dda3` | `4cae3f84a52b658cce25d2c8868cea9659c1dda3` | MATCH |
| `data/listening/listening-library.json` SHA-256 | 337 passages / 710 questions | `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` | `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` | MATCH |
| `data/**` aggregate double-space SHA-256 | 89 files | `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` | `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` | MATCH |
| `assets/listening/**` double-space SHA-256 | 13 files | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | MATCH |
| `data/manifest.json` | `version: "2.96.6"`, `88/88` valid | Unchanged (`8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`) | `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8` (`88/88`) | MATCH |
| `data/listening/listening-library-2.96.7.json` | Absent | Must not exist | Does not exist | VERIFIED |

---

## 3. Original vs. Final `answerIndex` Distribution (G1)

| Index | Label | Original G1 Count | Target & Final G1 Count |
|---|---|---:|---:|
| `0` | A | 75 | **26** |
| `1` | B | 3 | **26** |
| `2` | C | 0 | **26** |
| **Total** | | **78** | **78** |

---

## 4. Deterministic Seed & Permutation Method

1. **Target slot assignment:**
   - G1 passage IDs were sorted by deterministic UTF-16 code-unit lexicographic order (`a < b ? -1 : a > b ? 1 : 0`).
   - Exact multiset `[0 x 26, 1 x 26, 2 x 26]` was shuffled via Fisher-Yates using `mulberry32` seeded from the first 32 big-endian bits of `SHA-256("toeic-wsG-v2.96.7|G1|slots")`.
2. **Per-question choice permutation (`qi = 0`):**
   - Reserved `perm[targetIndex] = oldAnswerIndex`.
   - Shuffled the 2 distractor original indices using Fisher-Yates + `mulberry32` seeded from the first 32 big-endian bits of `SHA-256("toeic-wsG-v2.96.7|<passageId>|q0")`.
   - When `targetIndex === oldAnswerIndex`, swapped the 2 distractors if the shuffle yielded `[0, 1, 2]` so **78/78** questions received a strictly non-identity bijective permutation.

Sample permutations observed:
- `mega-part2-01`: `oldAnswerIndex=0 -> targetIndex=2`, `perm=[2,1,0]`, `oldToNew=[2,1,0]`
- `mega-part2-02`: `oldAnswerIndex=0 -> targetIndex=1`, `perm=[1,0,2]`, `oldToNew=[1,0,2]`
- `mega-part2-03`: `oldAnswerIndex=0 -> targetIndex=2`, `perm=[1,2,0]`, `oldToNew=[2,0,1]`
- `lr-part2-06`: `oldAnswerIndex=0 -> targetIndex=0`, `perm=[0,2,1]`, `oldToNew=[0,2,1]`
- `lr-part2-550-06`: `oldAnswerIndex=1 -> targetIndex=0`, `perm=[1,0,2]`, `oldToNew=[1,0,2]`

---

## 5. Choice ID Inventory (Before / After)

- **Before G1 (2.96.6):**
  - Generic `["A","B","C"]` `choiceIds`: **30**
  - Absent `choiceIds`: **48**
  - Namespaced `choiceIds`: **0**
- **After G1 (Staged `2.96.7`):**
  - Canonical `listening:<passageId>:1:choice:<1..3>` arrays permuted identically to `choices`: **78/78**
  - `previousChoiceIds` preserved cleanly (`["A","B","C"]` unchanged): **30**
  - Without `previousChoiceIds` (none originally present): **48**

---

## 6. Provenance Fields & Counts

For all **78/78** G1 questions:
- `previousChoices`: **78** (exact pre-rebalance `choices` array)
- `previousAnswerIndex`: **78** (exact pre-rebalance integer `answerIndex`)
- `previousChoiceIds`: **30** present / **48** absent (matching pre-rebalance `choiceIds` presence)
- `choiceOrderRevision`: **78** set to `"2.96.7"`
- `q.id`: **0** introduced on G1 questions (`46` existing `q.id` occurrences across untouched passages remain invariant)

---

## 7. Correct-Answer Preservation & Choice Integrity Assertions

Verified across all **78/78** G1 questions:
- `oldChoices[oldAnswerIndex] === newChoices[newAnswerIndex]`: **78/78**
- Exact set equality `Set(newChoices) === Set(oldChoices)` with zero text edits: **78/78**
- Unique Unicode NFC normalized choices (`size === 3`): **78/78**
- Non-identity bijective permutations: **78/78**
- Canonical `choiceIds[ni]` matches original slot `perm[ni] + 1`: **78/78**

---

## 8. Approved Explanation Change (`lr-part2-550-06`)

- **Passage:** `lr-part2-550-06` (`"Would you like coffee or tea before we begin?"`, correct answer `"Just a glass of water, please."`)
- **Before:** `"Chọn phương án thứ 3 lịch sự — rất hay ra trong TOEIC!"`
- **After:** `"Người nói được mời chọn cà phê hoặc trà; yêu cầu một ly nước lọc là cách lịch sự để chọn đồ uống khác. “Yes, I would.” không nêu lựa chọn đồ uống, còn “At 9:00 A.M. sharp.” trả lời về thời gian."`
- **Other G1 & non-G1 explanations changed:** **0** (`1/1` exact authorized explanation change).

---

## 9. Pure Migration Helper Validation (`buildWsGChoiceIndexMap`)

Executed `buildWsGChoiceIndexMap(q)` from `assets/js/modules/shared.js` against all **78** G1 questions in the staged file:
- `{ ok: true, oldToNew: [...] }`: **78/78 PASS**
- Inverse permutation invariant `oldToNew[perm[ni]] === ni` verified: **78/78 PASS**

---

## 10. Deep Comparison of Excluded Data

Deep-equality verification between `.workstream-g-staging/listening-library-2.96.7.staging.json` and `data/listening/listening-library.json`:
- Total passages: **337** (order and IDs identical)
- Total questions: **710** (order and structures identical)
- Non-G1 passages strictly deep-equal: **259/259**
- Explicit Part 2 exclusions unchanged (`lr-part2-50`, `lr-part2-56`, `lr-part2-550-01`, `lr-part2-550-10`): **4/4** unchanged
- Future Workstream G batches (G2, G3, G4) and reserve/out-of-scope passages: **100% unchanged**
- Existing `choiceOrderRevision === "2.17.0"` questions preserved intact: **13/13**
- Existing `legacyChoices` / `legacyChoiceIds` records preserved intact: **3/3**
- Existing `q.id` presence and values across entire corpus: **46/46** unchanged
- `editorialStatus` values across all 337 passages: **337/337** unchanged
- Unintended changes across entire corpus: **0**

---

## 11. Modified & Created Files

- **Created (staging outside `data/**`):** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **Created (report):** `docs/reports/PHASE_6C_3_6_6A_WORKSTREAM_G1_REPORT.md`
- **Modified in `data/**`, `assets/listening/**`, `data/manifest.json`, `sw.js`, or runtime JS:** **None**

---

## 12. QA Verification Results & Limitations

| Suite | Result | Details |
|---|---|---|
| `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs` | **PASS** | All 13 runtime compatibility groups passed. |
| `node qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | **PASS** | All 18 compatibility matrix, two-tab, backup, offline, and rollback groups passed. |
| `npm run lint` (`node qa/lint.mjs`) | **PASS** | 25 runtime files, 49 QA files, 5 core JSON manifests (`0` warnings, `0` errors). |
| `npm run build` | **PASS** | Syntax verification across `server.mjs`, `assets/js/**`, and `sw.js`. |

**Limitations:** Staging file `.workstream-g-staging/listening-library-2.96.7.staging.json` is stored outside `data/**` and has NOT been deployed into `data/listening/listening-library-2.96.7.json` or referenced in `data/manifest.json` yet, awaiting G2, G3, and G4 completion.

---

## 13. Staging Candidate File Path & Digests

- **Path:** `.workstream-g-staging/listening-library-2.96.7.staging.json`
- **SHA-1:** `dc1ddcc90207476c89c01a22364817945fa85a4c`
- **SHA-256:** `2f493c5fd4856adf08c6bbdf8507d23e93decfbde6db5a55e80470e1dc0276b3`

---

## 14. Confirmation of Batch Isolation

- **G2 (93 Core Part 3 questions):** NOT STARTED
- **G3 (81 Core Part 4 questions):** NOT STARTED
- **G4 (138 supplementary Part 3/4 questions):** NOT STARTED
- **Live `2.96.6` data, manifest, and release state:** UNCHANGED (`editorialStatus` and quarantine gates remain untouched; no promotion or learner release occurred).
