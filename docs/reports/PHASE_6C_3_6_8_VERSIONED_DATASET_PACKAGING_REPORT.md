# PHASE 6C.3.6.8 — WORKSTREAM G — VERSIONED DATASET PACKAGING & MANIFEST DESCRIPTOR ACTIVATION REPORT

**Date:** 2026-12-28  
**Overall Phase Status:** **BLOCKED** (Versioned dataset `data/listening/listening-library-2.96.7.json` packaged & verified byte-for-byte; `manifest.listeningDataset` activation passed all real loader/runtime integration QA Checks A–S, then **rolled back safely per Section 11** because 4 pre-existing Section 9 regression QA scripts hardcode pre-packaging `manifest.json`/`89`-file/`listening-library.json`-route assumptions and cannot be modified under Section 9 constraints).  
**Release / Workstream H Status:** `releaseEligible: 0` unchanged · **NO Workstream H started** · **NO content promotion or learner release**.

---

## 1. Approved Staging Candidate Hashes
- **Path:** `.workstream-g-staging/listening-library-2.96.7.staging.json` (retained intact)
- **SHA-1:** `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`
- **SHA-256:** `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35`

---

## 2. Production File Hashes (Retained Unreferenced Packaged Artifact)
- **Path:** `data/listening/listening-library-2.96.7.json` (did not exist pre-packaging; created via atomic copy + rename; retained unreferenced per Section 11 Rule 3)
- **SHA-1:** `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`
- **SHA-256:** `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35`

---

## 3. Exact Byte-Copy Verification
- Copied raw file bytes (`fs.copyFileSync` -> temp file `data/listening/.listening-library-2.96.7.tmp.json` -> `fs.renameSync` -> `data/listening/listening-library-2.96.7.json`) with **zero JSON parse/reserialize mutation**.
- Verified `Buffer.compare(prodBuf, stagingBuf) === 0` and exact equality of both SHA-1 and SHA-256 digests.

---

## 4. `data/manifest.json` Before / During-Packaging / Post-Rollback Hashes

| State | `version` | `listeningDataset` | SHA-1 | SHA-256 |
|---|---|---|---|---|
| **Pre-Packaging Backup** (`.workstream-g-staging/manifest.pre-6c368.json`) | `"2.96.6"` | Absent | `0d0bffa866c9607a6edfca7d03d568b479d99e84` | `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8` |
| **During Packaging Test** (Sections 5–9) | `"2.96.6"` | Active (`2.96.7`) | `552628f752fe955dff4ce2858682e733c325b943` | `b1c74acef34887d573dc610dab4573e1facb9e57f7f60bffbdd66815b7c37a79` |
| **Post-Rollback Restored** (`data/manifest.json` byte-for-byte restored) | `"2.96.6"` | Absent | `0d0bffa866c9607a6edfca7d03d568b479d99e84` | `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8` |

### `data/**` Aggregate Digest Evolution
- **Pre-Packaging Baseline (`89` files):** `1bdbc9252c7c48c24f64e4832c73ec474df9491bc5d5f24770ba35d7e148776a`
- **Packaged Active Window (`90` files, with updated `manifest.json`):** `45b981cd9fb2981ad9fdb57097c5c16c7d8f2bbcb923645c6e92b3f44df9a0d5`
- **Post-Rollback Final State (`90` files, restored `manifest.json` + retained unreferenced `listening-library-2.96.7.json`):** `93b93c57485e9d9934ee75f18f6b8f8dac78099ed545ed2d5f1d9f24c3b53f3d`

---

## 5. Old & New Integrity Entry Counts
- **Pre-Packaging:** `88 / 88` valid SHA-1 entries.
- **Activated Packaging Test Window:** `89 / 89` valid SHA-1 entries (`88` original entries byte-identical + `"data/listening/listening-library-2.96.7.json": "8fe3bfff805544dfb4dfed0beaf490e8a9fcc115"`).
- **Post-Rollback Final State:** Restored cleanly to original **`88 / 88`** valid entries (`version: "2.96.6"`).

---

## 6. Descriptor Schema Verified & Current Descriptor Status
Descriptor validated against `resolveListeningDatasetDescriptor()` (`assets/js/data/loader.js`) before writing and live in Chromium during Section 8:
```json
{
  "revision": "2.96.7",
  "path": "data/listening/listening-library-2.96.7.json",
  "legacyRevision": "2.96.6",
  "legacyPath": "data/listening/listening-library.json"
}
```
*(Removed from live `data/manifest.json` upon Section 11 rollback until blocking Section 9 QA suites are authorized for update.)*

---

## 7. Legacy Dataset Preservation Proof
Verified pre-packaging, during packaging, and post-rollback:
- **Path:** `data/listening/listening-library.json`
- **SHA-1:** `4cae3f84a52b658cce25d2c8868cea9659c1dda3` (UNCHANGED)
- **SHA-256:** `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` (UNCHANGED)

---

## 8. 390-Question Aggregate Distribution (Verified on `data/listening/listening-library-2.96.7.json`)
- **G1 (Part 2, 78p / 78q):** `[26, 26, 26]`
- **G2 (Core Part 3, 31p / 93q):** `[23, 23, 23, 24]`
- **G3 (Core Part 4, 27p / 81q):** `[20, 20, 20, 21]`
- **G4 (Supplementary Part 3/4, 46p / 138q):** `[34, 35, 35, 34]`
- **Total Workstream G:** **182 / 182** passages, **390 / 390** `choiceOrderRevision: "2.96.7"` questions, **390 / 390** `buildWsGChoiceIndexMap(q)` PASS.

---

## 9. `104 / 104` Distinct-Position Validation
Verified live on `data/listening/listening-library-2.96.7.json`: **104 / 104** three-question Part 3 and Part 4 target passages contain **3 distinct** `answerIndex` positions in `0..3`.

---

## 10. `155 / 155` Excluded-Data Validation
Verified live comparing `data/listening/listening-library-2.96.7.json` against `data/listening/listening-library.json`: **155 / 155** non-Workstream G passages are strictly identical (`diff === 0`), preserving all `13` `"2.17.0"` questions, `3` `legacyChoices` records, `91` reserve passages, `6` quarantined passages, `lr-part2-50`, `lr-part2-550-10`, and `46` pre-existing `q.id` attributes.

---

## 11. Runtime & Loader Integration QA (Real Packaged `manifest.json` + `listening-library-2.96.7.json`)

| Check | Description | Result |
|---|---|---|
| **A** | Legacy URL `data/listening/listening-library.json` returns `2.96.6` (`337p`, `0` `2.96.7` markers) | **PASS** |
| **B** | Versioned URL `data/listening/listening-library-2.96.7.json` returns `2.96.7` (`337p`, `390` `2.96.7` markers) | **PASS** |
| **C** | Real `manifest.listeningDataset` selects `2.96.7` (`versioned: true`, `m.version: "2.96.6"`) | **PASS** |
| **D** | SHA-1 integrity (`8fe3bfff...`) matches production file (`verifyCachedEntrySha1` `ok: true`) | **PASS** |
| **E** | All `390 / 390` `buildWsGChoiceIndexMap(q)` validations pass on real packaged data | **PASS** |
| **F** | All `155 / 155` excluded passages match legacy `2.96.6` | **PASS** |
| **G** | G1–G4 distributions match aggregate report | **PASS** |
| **H** | Unknown future revision `2.96.9` fails closed (`UNKNOWN_LISTENING_DATASET_REVISION`) | **PASS** |
| **I** | Missing integrity fails closed (`MISSING_LISTENING_MANIFEST_INTEGRITY`) | **PASS** |
| **J** | Integrity mismatch fails closed (`LISTENING_INTEGRITY_MISMATCH`) | **PASS** |
| **K** | `2.96.6` data served at `2.96.7` path fails closed (`LISTENING_INTEGRITY_MISMATCH`) | **PASS** |
| **L** | `2.96.7` data served at legacy path fails closed (`LEGACY_PATH_ISOLATION_VIOLATION`) | **PASS** |
| **M** | Offline cache hit for `2.96.7` succeeds only after valid online fetch + SHA-1 check | **PASS** |
| **N** | Offline cache miss fails closed (`VERSIONED_LISTENING_UNAVAILABLE`, no downgrade to `2.96.6`) | **PASS** |
| **O** | Old r19 client isolated to legacy `data/listening/listening-library.json` (`2.96.6`) | **PASS** |
| **P** | Runtime r21 (`toeic-workspace-shell-v2.96.18-r21`) loads descriptor-selected `2.96.7` data | **PASS** |
| **Q / R / S** | Legacy session migration, Mock Test history preservation, backup compat & storage/cache checks pass | **PASS** |

---

## 12. Offline Behavior
- Validated live in Playwright Chromium: after a verified `2.96.7` network fetch populates `CacheStorage` (`toeic-workspace-data-v1`) and `tw.data.revs.v1`, setting `ctx.setOffline(true)` loads `2.96.7` (`sourceKind: 'cache'`) cleanly.
- On a cold context with `manifest.json` (`2.96.7`) cached but zero `2.96.7` data in `CacheStorage`, setting `ctx.setOffline(true)` throws `VERSIONED_LISTENING_UNAVAILABLE` rather than downgrading silently to `2.96.6`.

---

## 13. Regression Suite Results (Executed Without Modifying Tests)

### A. Executed Against Activated Packaging (`manifest.listeningDataset` Active)
| Suite | Exit | Details / Exact Cause |
|---|---:|---|
| `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs` | **0 (PASS)** | 13 / 13 passed |
| `node qa/test_storage_integrity.mjs` | **0 (PASS)** | 8 / 8 passed |
| `node qa/test_data_cache_update.mjs` | **0 (PASS)** | 6 / 6 passed |
| `npm run lint` | **0 (PASS)** | 25 runtime, 49 QA, 5 JSON, 0 warnings/errors |
| `npm run build` | **0 (PASS)** | All JS/SW syntax checks passed |
| `node qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | **1 (FAIL)** | Line 307 (`MATRIX_1A`): `mode === 'legacy'` calls `route.continue()` on `**/data/manifest.json*` while serving synthetic `synthBody`, hitting `LISTENING_INTEGRITY_MISMATCH` once live `manifest.listeningDataset` points to `2.96.7`. |
| `node qa/test_phase6c2a_listening_p0.mjs` | **1 (FAIL)** | Line 145: asserts historical baseline `dataHash.count === 89` & `1bdbc925...` (actual `90` files); also routes `**/data/listening/listening-library.json*` only at lines 478/550. |
| `node qa/test_p0.mjs` | **1 (FAIL)** | Line 142: routes `**/data/listening/listening-library.json*` only (lines 134, 380) so `loader.listeningLibrary()` fetches real unapproved `2.96.7` (`0` approved items). |
| `node qa/test_master_task.mjs` | **1 (FAIL)** | Line 331: routes `**/data/listening/listening-library.json*` only (line 306) so `loader.listeningLibrary()` fetches real unapproved `2.96.7` (`0` approved items). |

### B. Executed Post-Rollback (`data/manifest.json` Restored to Pre-Packaging `2.96.6`)
- `node qa/test_phase6c3_6_5_versioned_listening_gate.mjs`: **0 (PASS — 18/18)**
- `node qa/test_p0.mjs`: **0 (PASS)**
- `node qa/test_master_task.mjs`: **0 (PASS)**

---

## 14. Protected Audio Verification
- **`assets/listening/**` (`13` files):** SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` — **UNCHANGED**.

---

## 15. Release Eligibility Status
- `summarizeListeningInventory()` `releaseEligible`: **`0`** pre-packaging, **`0`** during packaging, **`0`** post-rollback.
- No `editorialStatus` altered; no Workstream H (`q.id` backfill) started.

---

## 16. Modified & Created Files
- **Created:** `data/listening/listening-library-2.96.7.json` (byte-identical copy of staging candidate; retained as unreferenced packaged artifact after manifest rollback).
- **Created:** `.workstream-g-staging/manifest.pre-6c368.json` (verified pre-packaging exact manifest backup).
- **Modified & Restored:** `data/manifest.json` (updated during integration testing, then restored byte-for-byte to pre-packaging state `0d0bffa866c9607a6edfca7d03d568b479d99e84` per Section 11).
- **Created:** `docs/reports/PHASE_6C_3_6_8_VERSIONED_DATASET_PACKAGING_REPORT.md`.

---

## 17. Rollback Actions Taken & Cache Cleanup Notes
1. Restored `data/manifest.json` byte-for-byte from `.workstream-g-staging/manifest.pre-6c368.json` via atomic write + rename.
2. Verified restored `manifest.version === "2.96.6"`, `88/88` original integrity entries valid, `listeningDataset` absent, SHA-1 `0d0bffa866c9607a6edfca7d03d568b479d99e84`.
3. Retained `data/listening/listening-library-2.96.7.json` intact as an unreferenced packaged artifact (`8fe3bfff...`) and left `data/listening/listening-library.json` untouched (`4cae3f84...`).
4. **Browser Cache Cleanup Note:** QA ran in ephemeral incognito Playwright browser contexts so persistent browser `CacheStorage` (`toeic-workspace-data-v1`) / `localStorage` (`tw.data.revs.v1`) on developer/user machines remain unaffected unless tested manually against a live server during the brief packaging window (in which case reloading with `resetDataLoaderCache()` or clearing `toeic-workspace-data-v1` + `tw.data.revs.v1` re-syncs to `data/manifest.json`).

---

## 18. Outstanding Limitations & Path to Unblock
`data/listening/listening-library-2.96.7.json` is packaged and production-ready byte-for-byte, and `assets/js/data/loader.js` + `manifest.listeningDataset` activate cleanly. However, keeping `manifest.listeningDataset` active is **blocked** until the owner authorizes updating the 4 pre-packaging QA suites listed in Section 13 (`qa/test_phase6c3_6_5_versioned_listening_gate.mjs`, `qa/test_phase6c2a_listening_p0.mjs`, `qa/test_p0.mjs`, and `qa/test_master_task.mjs`) so their mocked intercepts match `listeningDataset` (`**/data/listening/listening-library*.json*` / explicit `2.96.6` manifest fixture in `MATRIX_1A`) and `90`-file post-packaging `data/**` baseline.
