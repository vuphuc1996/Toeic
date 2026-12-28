# PHASE 6C.3.6.9 — WORKSTREAM G — CURRENT BASELINE QA RECONCILIATION & SAFE VERSIONED DATASET ACTIVATION REPORT

**Date:** 2026-12-28  
**Final Phase Verdict:** **VERSIONED DATASET ACTIVE — PRE-RELEASE VERIFIED**  
**Release / Workstream H Status:** `manifest.version: "2.96.6"` unchanged · `releaseEligible: 0` unchanged · **NO Workstream H started** · **NO content promotion or learner release**.

---

## 1. Pre-Activation State Verification
- **Legacy dataset (`data/listening/listening-library.json`):**
  - SHA-1: `4cae3f84a52b658cce25d2c8868cea9659c1dda3`
  - SHA-256: `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359`
- **Versioned dataset (`data/listening/listening-library-2.96.7.json` & `.workstream-g-staging/listening-library-2.96.7.staging.json`):**
  - SHA-1: `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115`
  - SHA-256: `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35`
  - Byte-for-byte identity verified (`Buffer.compare(prod, staging) === 0`).
- **Pre-activation backup (`.workstream-g-staging/manifest.pre-6c369.json`, identical to `.workstream-g-staging/manifest.pre-6c368.json`):**
  - `version`: `"2.96.6"` · `listeningDataset`: Absent · Integrity entries: `88 / 88`
  - SHA-1: `0d0bffa866c9607a6edfca7d03d568b479d99e84`
  - SHA-256: `8b5f2d89e972944a81367feb996399d67898097d8e9e4f8ed8334d0b6ba818e8`
- **Protected audio (`assets/listening/**`, `13` files):**
  - SHA-256: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (UNCHANGED).

---

## 2. Frozen Historical QA Files & SHA-256 Unchanged Proof
All 4 historical QA files were frozen without any edits; SHA-256 digests were recorded pre-change and re-verified byte-for-byte post-activation:

| Frozen Historical QA Script | Pre-Activation SHA-256 | Post-Activation SHA-256 | Classification Under Active 2.96.7 |
|---|---|---|---|
| `qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | `2df7638e41fc8dc693a4002eefa71f963ffcd9fc46b655fe9c8aadf2bebfb239` | `2df7638e41fc8dc693a4002eefa71f963ffcd9fc46b655fe9c8aadf2bebfb239` (UNCHANGED) | `HISTORICAL BASELINE MISMATCH` |
| `qa/test_phase6c2a_listening_p0.mjs` | `cacfd25b10c3f9e73cc8ba5124137553baefd86c404169134f21eec11bb94565` | `cacfd25b10c3f9e73cc8ba5124137553baefd86c404169134f21eec11bb94565` (UNCHANGED) | `HISTORICAL BASELINE MISMATCH` |
| `qa/test_p0.mjs` | `d9fb7b06bb738723cca971ed0a784510ceb80a652032cc2231d33d3574648837` | `d9fb7b06bb738723cca971ed0a784510ceb80a652032cc2231d33d3574648837` (UNCHANGED) | `HISTORICAL BASELINE MISMATCH` |
| `qa/test_master_task.mjs` | `6a499fa98eb17314828ef429b09e306f341e8c615f7435446b02e9ba40e664d2` | `6a499fa98eb17314828ef429b09e306f341e8c615f7435446b02e9ba40e664d2` (UNCHANGED) | `HISTORICAL BASELINE MISMATCH` |

---

## 3. Exact Historical Failure Cause & Successor Traceability Matrix

| Historical QA File | Exact Root Cause Under Active `2.96.7` | Current-Baseline Successor Script | Coverage Preserved |
|---|---|---|---|
| `qa/test_phase6c3_6_5_versioned_listening_gate.mjs` | `MATRIX_1A` (lines 236–240, 307–323) & `TWOTAB`/`ROLLBACK` (`mode='legacy'` / `use2967Manifest=false`) call `route.continue()` on `**/data/manifest.json*`, expecting live `data/manifest.json` to lack `listeningDataset`; synthetic fixture collides with `8fe3bfff...` (`LISTENING_INTEGRITY_MISMATCH`). | `qa/test_phase6c3_6_9_current_versioned_dataset.mjs` | Real `90`-file baseline, active `2.96.7` SHA-1 & `390/390` helpers, online+offline `2.96.7` cache hit, legacy `2.96.6` isolation, unknown rev/integrity fail-closed, unmocked quarantine & `data` status, real two-tab `r19 <-> r21` IDB migration & rollback. |
| `qa/test_phase6c2a_listening_p0.mjs` | Hardcodes pre-packaging `89`-file `data/**` hash (`1bdbc925...`, line 145–146) while `listening-library-2.96.7.json` brings `data/**` to `90` files; lines 478 & 550 only intercept `listening-library.json` (bypassing `listening-library-2.96.7.json`). | `qa/test_phase6c3_6_9_current_versioned_dataset.mjs` + `qa/test_phase6c3_6_9_current_p0_regression.mjs` | Inventory counts (`337` passages, `releaseEligible: 0`, `91` reserve, `240` missing, `6` quarantined), normalized `question`-only schema, TTS segment/audio remap, controlled editorial matrix (`19` vs `20` mockable), `LIS-01` prompt-only E2E + Review Bank snapshot. |
| `qa/test_p0.mjs` | Lines 134–136 and 380–382 only intercept `**/data/listening/listening-library.json*` to inject `"editorialStatus": "approved"` fixtures; when `manifest.listeningDataset` routes to `listening-library-2.96.7.json`, `#/listening` & `#/mocktest` fetch real unapproved `2.96.7` (`releaseEligible: 0`). | `qa/test_phase6c3_6_9_current_p0_regression.mjs` | Part 2 P1/P2/P3 permutations, persisted `p2Perms`, TTS option-order sync, Part 3/4 `2.96.7` grading & Part 1 unshuffled checks, legacy session missing-`p2Perms` backfill, `lretry` reshuffle, `lr100` Mock Test on `2.96.7`, historical `2.96.6` `lr40` session restore & `mockHistory` review, Review Bank cross-feature sync. |
| `qa/test_master_task.mjs` | Lines 306–308 only intercept `**/data/listening/listening-library.json*` to approve Part 1 items; under active `2.96.7`, `#/listening` loads real unapproved `listening-library-2.96.7.json` and `[data-act=lans]` never mounts. | `qa/test_master_task_current.mjs` | 10-word Flashcard quiz -> retry wrong-only -> reload recovery -> summary, Unified Review + Mock wrong tracking + Buddy Intelligence flow, Part 1 audio/option practice via active listening descriptor path, Service Worker `r21` shell & mobile/desktop responsive audit. |

---

## 4. Dual-Mode Execution Results (In-Memory Pre-Activation vs. Real Activated Manifest)

### A. Pre-Activation In-Memory Manifest (`data/manifest.json` untouched at `2.96.6` / `88` entries)
- `node qa/test_phase6c3_6_9_current_versioned_dataset.mjs --in-memory-manifest`: **PASS (0)**
- `node qa/test_phase6c3_6_9_current_p0_regression.mjs --in-memory-manifest`: **PASS (0)**
- `node qa/test_master_task_current.mjs --in-memory-manifest`: **PASS (0)**
- `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs`: **PASS (0 — 13/13)**
- `node qa/test_storage_integrity.mjs`: **PASS (0 — 8/8)**
- `node qa/test_data_cache_update.mjs`: **PASS (0 — 6/6)**
- `npm run lint`: **PASS (0 — 25 runtime, 52 QA, 5 JSON, 0 warnings/errors)**
- `npm run build`: **PASS (0)**

### B. Real Activated Manifest (`data/manifest.json` active with `listeningDataset -> 2.96.7`)
- `node qa/test_phase6c3_6_9_current_versioned_dataset.mjs`: **PASS (0)** (`mode: "real-disk-manifest"`, `90` files)
- `node qa/test_phase6c3_6_9_current_p0_regression.mjs`: **PASS (0)**
- `node qa/test_master_task_current.mjs`: **PASS (0)**
- `node qa/test_phase6c3_6_4_wsG_runtime_compat.mjs`: **PASS (0 — 13/13)**
- `node qa/test_storage_integrity.mjs`: **PASS (0 — 8/8)**
- `node qa/test_data_cache_update.mjs`: **PASS (0 — 6/6)**
- `npm run lint`: **PASS (0 — 25 runtime, 52 QA, 5 JSON, 0 warnings/errors)**
- `npm run build`: **PASS (0)**

---

## 5. Final Active Checksums & Integrity Summary
- **Active `data/manifest.json`:**
  - `version`: `"2.96.6"` (preserved)
  - `listeningDataset`: `{ "revision": "2.96.7", "path": "data/listening/listening-library-2.96.7.json", "legacyRevision": "2.96.6", "legacyPath": "data/listening/listening-library.json" }`
  - `integrity`: **`89 / 89`** valid SHA-1 entries (all `88` original entries preserved + `"data/listening/listening-library-2.96.7.json": "8fe3bfff805544dfb4dfed0beaf490e8a9fcc115"`)
  - SHA-1: `cbef32bd042cca2c105331ee4c86639ed1138cec`
  - SHA-256: `4f54ffe2fb4e45111cef55433b8236e86ed1bc86cec94dfba595191878a6452d`
- **`data/**` aggregate tree (`90` files):**
  - SHA-256: `cf4490abfb2cde9901b9d4df606d7cb93ba604c8a4558969560b650c1905820c`
- **Service Worker (`sw.js`):**
  - `CACHE_VERSION`: `toeic-workspace-shell-v2.96.18-r21` (UNCHANGED)
- **Legacy dataset (`data/listening/listening-library.json`):** `4cae3f84a52b658cce25d2c8868cea9659c1dda3` / `23f2ec69f7fdc2dbbb0c22ff9b25849328f5c7e21cf2b13b04f9db3f23283359` (UNCHANGED)
- **Versioned dataset (`data/listening/listening-library-2.96.7.json`):** `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115` / `b7287e0ee005e8a680a836ab185aa769026057f3fd04e0b10a052e9485b97e35` (UNCHANGED)
- **`releaseEligible`:** **`0`** (strictly unpromoted, pre-release verified).
