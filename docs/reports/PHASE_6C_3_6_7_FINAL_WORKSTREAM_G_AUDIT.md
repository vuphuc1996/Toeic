# PHASE 6C.3.6.7 — WORKSTREAM G — FINAL AGGREGATE AUDIT & VERSIONED DATASET PACKAGING READINESS

**Task:** Workstream G (Batches G1–G4) Final Aggregate Audit & Versioned Dataset Packaging Readiness (`MODE: STRICT READ-ONLY`)  
**Date:** 2026-12-28  
**Verdict:** **READY FOR VERSIONED DATASET PACKAGING**  
**Status:** COMPLETE (AGGREGATE AUDIT ONLY — NO PROMOTION, NO RELEASE, NO MANIFEST OR LIVE DATA MUTATION)

---

## 1. Executive Summary & Readiness Verdict

All four sequential Workstream G staging batches (**G1, G2, G3, G4**) totaling **182 passages / 390 questions** have been independently re-audited against the protected `2.96.6` baseline (`data/listening/listening-library.json`) and all intermediate staging checkpoints (`.g1-checkpoint.json`, `.g2-checkpoint.json`, `.g3-checkpoint.json`).

- **Aggregate Scope Verified:** **182 / 182** authorized passages (**390 / 390** questions) rebalanced to `choiceOrderRevision: "2.96.7"`, while **155 / 155** excluded passages remain byte-for-byte / deep-equal to legacy `2.96.6` (**337 passages / 710 questions** total).
- **Live Runtime & Compatibility Gate:** The real `337`-passage / `710`-question staging candidate loaded, SHA-1 validated, and passed `buildWsGChoiceIndexMap(q)` (**390 / 390 PASS**) inside the live Chromium module runtime via non-destructive route interception, while fail-closed gates (`LEGACY_PATH_ISOLATION_VIOLATION`, `UNKNOWN_LISTENING_DATASET_REVISION`, `MISSING_LISTENING_MANIFEST_INTEGRITY`, `LISTENING_INTEGRITY_MISMATCH`, and `VERSIONED_LISTENING_UNAVAILABLE`) all enforced cleanly.
- **Protection State:** Legacy `2.96.6` dataset, `data/**`, `assets/listening/**`, and `data/manifest.json` remain completely untouched; `data/listening/listening-library-2.96.7.json` does not exist; Workstream H has not started.
- **Final Verdict:** **READY FOR VERSIONED DATASET PACKAGING** (pending explicit owner authorization for the packaging/promotion phase).

---

## 2. Protected Baseline & Staging Artifact Checksums

Recomputed and verified pre-QA and post-QA:

| Artifact / Scope | Count / State | Expected Digest / Rule | Observed Digest / Result | Status |
|---|---|---|---|---|
| `data/listening/listening-library.json` (SHA-1) | 337p / 710q (`2.96.6`) | `4cae3f84a52b658cce25d2c8868cea9659c1dda3` | `4cae3f84a52b658cce25d2c8868cea9659c1dda3` | **MATCH** |
| `data/listening/listening-library.json` (SHA-256) | 337p / 710q (`2.96.6`) | `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` | `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` | **MATCH** |
| `data/**` (`find data -type f \| LC_ALL=C sort \| xargs sha256sum \| sha256sum`) | 89 files | `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` | `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a` | **MATCH** |
| `assets/listening/**` (`find assets/listening ...`) | 13 files | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **MATCH** |
| `data/manifest.json` (SHA-256 & integrity) | `version: "2.96.6"`, `88/88` valid | `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`, no `listeningDataset` | `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`, `88/88` valid, `hasListeningDataset: false` | **MATCH** |
| `data/listening/listening-library-2.96.7.json` | Live versioned path | Must remain absent | Absent | **VERIFIED** |
| `.workstream-g-staging/listening-library-2.96.7.staging.json` | Final candidate | Retained unchanged | SHA-1 `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`<br>SHA-256 `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35` | **VERIFIED** |
| `.workstream-g-staging/listening-library-2.96.7.g1-checkpoint.json` | Batch G1 snapshot | Immutable G1 checkpoint | SHA-1 `dc1ddcc90207476c89c01a22364817945fa85a4c`<br>SHA-256 `2f493c5fd4856adf08c6bbdf8507d23e93decfbde6db5a55e80470e1dc0276b3` | **VERIFIED** |
| `.workstream-g-staging/listening-library-2.96.7.g2-checkpoint.json` | Batch G2 snapshot | Immutable G2 checkpoint | SHA-1 `250c082f18c4a5c652b4fc37893cd311c84629e1`<br>SHA-256 `d229d7f000428f1d8e92dc769a845809bd248d2d7ba7e0bea5c8ba08e0756e20` | **VERIFIED** |
| `.workstream-g-staging/listening-library-2.96.7.g3-checkpoint.json` | Batch G3 snapshot | Immutable G3 checkpoint | SHA-1 `c1c9a59f92b5daf82477d89b2454f70221c53c2f`<br>SHA-256 `d013aee4d12ccc62ac49b3764a57aa6345ff460bdd3c32af04536c95e79db59b` | **VERIFIED** |

---

## 3. Complete Dataset Inventory & Batch Boundaries

- **Top-level staging keys:** `['schemaVersion', 'source', 'listening']` (matches legacy schema keys).
- **Dataset totals:** **337 passages / 710 questions** across Parts 1–4 (`Part 1`: 12p/12q, `Part 2`: 145p/145q, `Part 3`: 96p/288q, `Part 4`: 84p/265q).
- **Passage & question ordering:** `337/337` passage IDs and per-passage question lengths match legacy `2.96.6` in identical index order.
- **Exact Batch Partition (Zero Overlap, Zero Omission):**
  - **G1 (Part 2):** `78` passages / `78` questions (`mega-part2-01..04`, `lr-part2-05..49`, `51..55`, `57..70`, `550-02..09`, `550-11`, `550-12`).
  - **G2 (Core Part 3):** `31` passages / `93` questions (`lr-part3-51..81`).
  - **G3 (Core Part 4):** `27` passages / `81` questions (`lr-part4-41..67`).
  - **G4 (Supplementary Part 3/4):** `46` passages / `138` questions — Part 3: `24` passages / `72` questions (`mega-part3-01..04`, `lr-part3-05..14`, `lr-part3-550-01..10`); Part 4: `22` passages / `66` questions (`mega-part4-01..04`, `lr-part4-05..15`, `lr-part4-550-01..03`, `lr-part4-550-05..08`).
  - **Workstream G Total:** **182 passages / 390 questions** (`390/390` carry `choiceOrderRevision === "2.96.7"`, exact set match against `182` target passage IDs).
  - **Excluded Outside Scope:** **155 passages / 320 questions** (zero `2.96.7` markers).

---

## 4. Independent `answerIndex` Distribution Audit

Independently recomputed directly from `data/listening/listening-library.json` (`2.96.6`) and `.workstream-g-staging/listening-library-2.96.7.staging.json` (`2.96.7`):

### A. Workstream G Batches & Global Target Totals

| Subset | Passages | Questions | Legacy `2.96.6` `[A, B, C, D]` | Staged `2.96.7` `[A, B, C, D]` | Target Quorum Status |
|---|---:|---:|---|---|---|
| **G1 — Part 2** | 78 | 78 | `[75, 3, 0]` | **`[26, 26, 26]`** | Exact `[26,26,26]` PASS |
| **G2 — Core Part 3** | 31 | 93 | `[93, 0, 0, 0]` | **`[23, 23, 23, 24]`** | Exact `[23,23,23,24]` PASS |
| **G3 — Core Part 4** | 27 | 81 | `[81, 0, 0, 0]` | **`[20, 20, 20, 21]`** | Exact `[20,20,20,21]` PASS |
| **G4 — Part 3** | 24 | 72 | `[5, 56, 11, 0]` | **`[18, 18, 18, 18]`** | Exact `[18,18,18,18]` PASS |
| **G4 — Part 4** | 22 | 66 | `[1, 50, 14, 1]` | **`[16, 17, 17, 16]`** | Exact `[16,17,17,16]` PASS |
| **G4 Combined** | 46 | 138 | `[6, 106, 25, 1]` | **`[34, 35, 35, 34]`** | Exact `[34,35,35,34]` PASS |
| **Global Target Part 3 (G2 + G4 P3)** | 55 | 165 | `[98, 56, 11, 0]` | **`[41, 41, 41, 42]`** | Exact PASS |
| **Global Target Part 4 (G3 + G4 P4)** | 49 | 147 | `[82, 50, 14, 1]` | **`[36, 37, 37, 37]`** | Exact PASS |
| **Total Workstream G Target** | **182** | **390** | `[255, 109, 25, 1]` | **`[103, 104, 104, 79]`** | **PASS** |

### B. Full Dataset Overview (`2.96.7` Staging Candidate)

- **Active-only Learner Inventory (`240` passages / `507` questions):**
  - `Part 1` (`8q`): `[2, 2, 2, 2]`
  - `Part 2` (`105q`): `[39, 33, 33]`
  - `Part 3` (`204q`): **`[51, 51, 51, 51]`**
  - `Part 4` (`190q`): **`[48, 48, 47, 47]`**
- **Entire Staging File (`337` passages / `710` questions, incl. `91` reserve + `6` archived):**
  - `Part 1` (`12q`): `[4, 3, 3, 2]`
  - `Part 2` (`145q`): `[62, 47, 36]`
  - `Part 3` (`288q`): `[77, 83, 74, 54]`
  - `Part 4` (`265q`): `[67, 80, 67, 51]`

---

## 5. Part 3 / Part 4 Per-Passage Distinct Positions & Omission Quotas

Verified across all **104** three-question Part 3 and Part 4 passages in Workstream G:

| Batch / Part | Passages Checked | 3 Distinct Positions (`|Set|=3`, `0..3`) | Observed Omitted Position Counts `[omit A, omit B, omit C, omit D]` | Quota Match |
|---|---:|---:|---|---|
| **G2 (Core Part 3)** | 31 | **31 / 31 PASS** | `[8, 8, 8, 7]` | Exact |
| **G3 (Core Part 4)** | 27 | **27 / 27 PASS** | `[7, 7, 7, 6]` | Exact |
| **G4 — Part 3** | 24 | **24 / 24 PASS** | `[6, 6, 6, 6]` | Exact |
| **G4 — Part 4** | 22 | **22 / 22 PASS** | `[6, 5, 5, 6]` | Exact |
| **Combined Part 3 / Part 4 Target** | **104** | **104 / 104 PASS** | `[27, 26, 26, 25]` | **PASS** |

---

## 6. Choice ID, Provenance & Runtime Helper Reconciliation

Verified across all **390 / 390** rebalanced questions:

| Field / Metric | G1 (`78q`) | G2 (`93q`) | G3 (`81q`) | G4 (`138q`) | Total (`390q`) |
|---|---:|---:|---:|---:|---:|
| `choiceOrderRevision === "2.96.7"` | 78 | 93 | 81 | 138 | **390 / 390** |
| Canonical `choiceIds` (`listening:<pid>:<qnum>:choice:<orig+1>`) | 78 | 93 | 81 | 138 | **390 / 390** |
| `previousChoices` exact match to legacy `choices` | 78 | 93 | 81 | 138 | **390 / 390** |
| `previousAnswerIndex` exact match to legacy `answerIndex` | 78 | 93 | 81 | 138 | **390 / 390** |
| `previousChoiceIds` present & preserved | 30 | 0 | 0 | 87 | **117 / 390** |
| `previousChoiceIds` absent (legacy lacked `choiceIds`) | 48 | 93 | 81 | 51 | **273 / 390** |
| Newly added `q.id` fields | 0 | 0 | 0 | 0 | **0** |
| Modified `legacyChoices` fields | 0 | 0 | 0 | 0 | **0** |
| `buildWsGChoiceIndexMap(q)` (`ok === true` & bijective match) | 78 | 93 | 81 | 138 | **390 / 390 PASS** |

---

## 7. Correct-Answer Preservation & Choice Permutation Integrity

Across all **390 / 390** target questions:
- `staged.choices[staged.answerIndex] === legacy.choices[legacy.answerIndex]`: **390 / 390 PASS**
- Unicode NFC normalized answer match & unique choice set (`Set.size === choices.length`): **390 / 390 PASS**
- Exact bijective permutation vs `legacy.choices`: **390 / 390 PASS**
- Strictly non-identity permutation (`choices` reordered relative to `previousChoices`): **390 / 390 PASS**
- Passage metadata, audio/image paths, scripts, translations, `question` prompts, and `editorialStatus` (`337/337`) invariant: **PASS**

---

## 8. Excluded `155` Passages Deep-Equality & Invariance Audit

Strict deep equality comparison (`JSON.stringify(legacyPassage) === JSON.stringify(stagedPassage)`) between `data/listening/listening-library.json` and `.workstream-g-staging/listening-library-2.96.7.staging.json`:

- **Excluded Passages Unchanged:** **155 / 155 PASS**
- **Preserved Sub-groups Verified Within Excluded Set:**
  - Pre-existing `"2.17.0"` choice-order questions (`choiceOrderRevision: "2.17.0"`): **13 / 13 untouched**
  - Legacy choice provenance records (`Array.isArray(q.legacyChoices)`): **3 / 3 untouched**
  - Editorial reserve passages (`editorialStatus: "reserve-pending-independent-review"`): **91 / 91 untouched**
  - Quarantined/archived passages (`editorialStatus: "archived-duplicate"`, including `lr-part2-56`, `lr-part2-550-01`, `lr-part4-550-04`): **6 / 6 untouched**
  - Explicit Part 2 balance/other exclusions (`lr-part2-50`, `lr-part2-550-10`): **2 / 2 untouched**
  - Pre-existing `q.id` attributes across entire dataset: **46 / 46 invariant** (`46` legacy vs `46` staged)

---

## 9. Explanation Diff Audit

Comparing all **710 / 710** question `explanation` fields between legacy `2.96.6` and staged `2.96.7`:

- **Total explanations changed:** **1 / 710**
- **Modified item:** `lr-part2-550-06` (Q1)
  - **Before:** `"Chọn phương án thứ 3 lịch sự — rất hay ra trong TOEIC!"`
  - **After:** `"Người nói được mời chọn cà phê hoặc trà; yêu cầu một ly nước lọc là cách lịch sự để chọn đồ uống khác. “Yes, I would.” không nêu lựa chọn đồ uống, còn “At 9:00 A.M. sharp.” trả lời về thời gian."`
- **Other `709 / 710` explanations:** **0 changes (100% invariant)**.

---

## 10. Cross-Batch Checkpoint Reconciliation

Strict deep-equality reconciliation across `.g1-checkpoint.json` -> `.g2-checkpoint.json` -> `.g3-checkpoint.json` -> `.staging.json`:

- **G1 (`78` passages):** Finalized in `.g1-checkpoint.json`; **78 / 78** preserved unchanged across `.g2`, `.g3`, and final `.staging.json`.
- **G2 (`31` passages):** Untouched through `.g1`; finalized in `.g2-checkpoint.json`; **31 / 31** preserved unchanged across `.g3` and final `.staging.json`.
- **G3 (`27` passages):** Untouched through `.g2`; finalized in `.g3-checkpoint.json`; **27 / 27** preserved unchanged in final `.staging.json`.
- **G4 (`46` passages):** Untouched through `.g3`; finalized in `.staging.json` (**46 / 46**).
- **Excluded (`155` passages):** Unchanged across all four artifacts (**155 / 155**).

---

## 11. Live Versioned-Loader Compatibility Verification (Actual Staging Candidate)

Executed inside real Chromium against an in-memory HTTP server intercepting `**/data/manifest.json*` and `**/data/listening/listening-library-2.96.7.json*` with the **unmodified staging bytes and SHA-1 (`8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`)** — zero files written to `data/`:

| Check ID | Scenario Tested Against Real Runtime (`assets/js/data/loader.js` & `shared.js`) | Result |
|---|---|---|
| **10A** | New runtime booting legacy `2.96.6` (`data/manifest.json` + `data/listening/listening-library.json`) | **PASS** (`337p / 710q`, `0` `2.96.7` markers) |
| **10B** | Real staging `2.96.7` bytes via `resolveListeningDatasetDescriptor` + `listeningLibrary(true)` + SHA-1 check + `validateListeningPayload` + `buildWsGChoiceIndexMap(q)` | **PASS** (`revision: "2.96.7"`, `337p / 710q`, `390/390` `buildWsGChoiceIndexMap` ok, `13` `"2.17.0"`, `46` `q.id`) |
| **10C** | Optional top-level `"version": "2.96.7"` packaged payload variant via `validateListeningPayload` | **PASS** |
| **10D** | Serving `2.96.7` staging payload under legacy `2.96.6` path/descriptor | **PASS** (rejected: `LEGACY_PATH_ISOLATION_VIOLATION`) |
| **10E** | Unsupported dataset revision (`2.96.9`) in manifest | **PASS** (rejected: `UNKNOWN_LISTENING_DATASET_REVISION`) |
| **10F** | Missing SHA-1 entry in `manifest.integrity` for versioned dataset | **PASS** (rejected: `MISSING_LISTENING_MANIFEST_INTEGRITY`) |
| **10G** | SHA-1 mismatch against manifest integrity | **PASS** (rejected: `LISTENING_INTEGRITY_MISMATCH`) |
| **10H** | Offline boot when `2.96.7` dataset is not yet in `CacheStorage` | **PASS** (rejected: `VERSIONED_LISTENING_UNAVAILABLE`, no silent downgrade to `2.96.6`) |

---

## 12. Versioned Dataset Packaging Readiness Plan (NOT Executed)

When the owner authorizes the packaging/promotion phase in a future turn, the codebase and staging candidate are ready for the exact non-destructive sequence below (none of which has been run):

1. **Create Versioned Asset:** Write the promoted `2.96.7` dataset to `data/listening/listening-library-2.96.7.json` (either byte-identical copy of `.workstream-g-staging/listening-library-2.96.7.staging.json` — which already passes `validateListeningPayload` cleanly because `declaredRaw` is optional and per-question `choiceOrderRevision: "2.96.7"` is present — or with top-level `"version": "2.96.7"` added deterministically). **Do not** alter `data/listening/listening-library.json` (`2.96.6` stays isolated at `4cae3f84a52b658cce25d2c8868cea9659c1dda3`).
2. **Compute Packaged SHA-1 After Final File Creation:** Record exact SHA-1 of the finalized `data/listening/listening-library-2.96.7.json` file (if byte-identical to staging: `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`).
3. **Update `data/manifest.json` Atomically:**
   - Set `"version": "2.96.7"`.
   - Set `"listeningDataset": { "revision": "2.96.7", "path": "data/listening/listening-library-2.96.7.json", "legacyRevision": "2.96.6", "legacyPath": "data/listening/listening-library.json" }`.
   - Add `"data/listening/listening-library-2.96.7.json": "<SHA-1>"` under `"integrity"` while preserving all `88` existing integrity hashes (including `"data/listening/listening-library.json"`).
4. **Verify Packaged Equivalency & Cache Bump:** Confirm live `2.96.7` load, verify legacy `2.96.6` checksum unchanged, decide shell/precache bump if shipping a live release, and execute full QA + two-tab compatibility suite before retiring `.workstream-g-staging/`.

---

## 13. Full Regression QA, Lint & Build Matrix

All checks executed on the final read-only workspace state:

| Command | Result | Verified Scope |
|---|---|---|
| `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs` | **PASS** | 13 / 13 groups passed |
| `node qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | **PASS** | 18 / 18 matrix, two-tab, backup, offline & rollback groups passed |
| `node qa/test_storage_integrity.mjs` | **PASS** | 8 / 8 passed |
| `node qa/test_data_cache_update.mjs` | **PASS** | 6 / 6 passed |
| `node qa/test_phase6c2a_listening_p0.mjs` | **PASS** | 5 / 5 passed |
| `node qa/test_p0.mjs` | **PASS** | All Listening Part 1/2/Mock flows passed |
| `node qa/test_master_task.mjs` | **PASS** | Flashcards, Unified Review, SW shell & responsive audit passed |
| `npm run lint` | **PASS** | 25 runtime files, 49 QA files, 5 core JSON files (`0` warnings, `0` errors) |
| `npm run build` | **PASS** | All JS/SW syntax checks passed |

---

## 14. Post-QA Final Integrity Confirmation

- Legacy `data/listening/listening-library.json`, `data/**` (`89` files), `assets/listening/**` (`13` files), and `data/manifest.json` remain byte-for-byte unchanged after all audits and tests.
- Staging candidate `.workstream-g-staging/listening-library-2.96.7.staging.json` and checkpoints `.g1`, `.g2`, `.g3` remain retained and unmodified.
- No Workstream H (`q.id`) changes, no versioned packaging, no manifest promotion, and no learner release occurred.
