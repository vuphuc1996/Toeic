# PHASE 6C.3.8.13A — VOCABULARY QA HISTORICAL HASH ASSERTION RECONCILIATION

**Mode:** STRICT READ-ONLY — FAILURE TRIAGE AND BASELINE CLASSIFICATION  
**Date:** 2026-12-29  
**Previous Phase:** Phase 6C.3.8.13 — PARTIAL (28/31 IPA corrections applied; 3 held on exact live Cambridge CALD mismatch)  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Inspected all **10 failing QA suites** in `package.json` (`npm run qa`, 28 suites total) and confirmed **11 distinct failing/masked hash assertions** across those 10 files:
  - **8 assertions** checking the live 65-file `data/vocabulary` directory aggregate SHA-256 (`e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` → `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56`).
  - **2 assertions** in `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` (`data/manifest.json` SHA-1 at line 277, and masked `data/vocabulary/P.json` SHA-1 at line 282; both asserted at line 285).
  - **1 assertion** in `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` (`data/manifest.json` SHA-1 at line 219; post-run check at line 945 compares dynamically to `protectedHashesBefore.manifest`).
- Confirmed by read-only scan across all **28/28** suites in `package.json` that **no other suite** contains any pre-6C.3.8.13 Vocabulary or manifest hash literal. The 8 + 2 failing suites (11 assertions including the masked `P.json` check) account for **100%** of the reported QA failures.
- **Classification result:** All **11/11** failing/masked assertions read the **current live workspace files** inside active `npm run qa` checks and are classified **`CURRENT_MUTABLE_BASELINE`** — zero regressions, zero historical-fixture failures, zero obsolete path bindings.
- **Important preservation distinction:** Inside those same files sit **passing** `HISTORICAL_SNAPSHOT_GUARD` assertions (8 `origStagingSha256` entries in `test_phase6c3_8_7:287-296`) and **passing** `INVARIANT_GUARD` assertions (Reading r8, Listening 2.96.8, Grammar, Part 5, IELTS, learning-path, robot, verbs, audio assets, and `test_phase6c3_8_8` lines 220–222 & 945–948). **None** of those passing guards may ever be rolled forward.
- Independently reproduced the Phase 6C.3.8.13 before/after diff using the existing workspace snapshot `/tmp/vocab_before_6c3813.json`: **exactly 28** authorized IPA field changes across **11** shards, **0** out-of-scope changes, **91/91** manifest integrity entries matching disk, **2,454** records / **2,454** unique IDs / **2,619** senses intact.
- **Zero files** were modified during this phase (strict read-only; only this report was created).

---

## 2. Exact Inventory of All 10 Failing QA Suites (11 Individual Assertions)

Note: Suite #27 (`qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs`) fails at line 285 on its **first** mismatched entry (`data/manifest.json`, line 277), masking the **second** mismatched entry (`data/vocabulary/P.json`, line 282). Both are listed individually below.

| # | QA Suite | File Path | Def Line | Assert Line | Identifier | Algorithm | Target File(s) Hashed | Live vs Fixture | Historical Origin |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `test_phase6a_part5` | `qa/test_phase6a_part5.mjs` | 35 | 96 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files: 26 shards + 39 batch JSONs) | Live | Phase 5 (`PHASE_5_VOCABULARY_DEVELOPMENT_REPORT.md:59`) / Phase 6A (`PHASE_6A_PART5_DEVELOPMENT_REPORT.md:156`) |
| 2 | `test_phase6b1_reading_pilot` | `qa/test_phase6b1_reading_pilot.mjs` | 146 | 225 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 3 | `test_phase6b2_reading_batch1` | `qa/test_phase6b2_reading_batch1.mjs` | 148 | 227 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 4 | `test_phase6b3_reading_batch2` | `qa/test_phase6b3_reading_batch2.mjs` | 150 | 258 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 5 | `test_phase6b4_reading_batch3` | `qa/test_phase6b4_reading_batch3.mjs` | 152 | 260 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 6 | `test_phase6b5_reading_batch4` | `qa/test_phase6b5_reading_batch4.mjs` | 162 | 268 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 7 | `test_phase6b6_reading_batch5` | `qa/test_phase6b6_reading_batch5.mjs` | 164 | 270 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 8 | `test_phase6b7_reading_final` | `qa/test_phase6b7_reading_final.mjs` | 150 | 256 | `EXPECTED_PROTECTED['data/vocabulary'].sha256` | SHA-256 (aggregate) | `data/vocabulary/**` (65 files) | Live | Copied from Phase 5 / Phase 6A |
| 9a | `test_phase6c3_8_7_staging_and_ci_integrity` | `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | 285 | `protectedSha1[0]` (`data/manifest.json`) | SHA-1 | `data/manifest.json` | Live | Phase 6C.3.8.6 / 6C.3.8.7 (`PHASE_6C_3_8_6_VALIDATION_REPORT.md:154`) |
| 9b | `test_phase6c3_8_7_staging_and_ci_integrity` *(masked by 9a)* | `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | 285 | `protectedSha1[5]` (`data/vocabulary/P.json`) | SHA-1 | `data/vocabulary/P.json` | Live | Phase 6C.3.8.6 / 6C.3.8.7 (`PHASE_6C_3_8_6_VALIDATION_REPORT.md:160`) |
| 10 | `test_phase6c3_8_8_responsive_zoom_policy` | `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | 219 | `protectedHashesBefore.manifest` | SHA-1 | `data/manifest.json` | Live | Phase 6C.3.8.6 / 6C.3.8.8 (re-verified in 6C.3.8.9/10 reports) |

### Confirmation of Coverage
- `package.json` `"qa"` defines exactly **28** suites.
- Phase 6C.3.8.13 recorded **18 PASS / 10 FAIL**.
- Read-only literal scan of all **28** suites confirms **only** the 10 files above reference any pre-6C.3.8.13 hash literal (`e4d6e025...`, `1340636d...`, `4f8d1b3d...`, `a329ff42...`, `102a52e6...`, `3a91a413...`).
- **Caveat on masked checks:** Because suites #1–#8 fail inside `checkProtectedAndManifest()` on the first loop iteration (`data/vocabulary`), suites #1–#8 have not re-executed their downstream Reading/Part 5 checks since the 28 IPA edits. Those downstream checks are unrelated to the 28 Vocabulary IPA fields, and should be re-run in full after any approved baseline roll-forward.

---

## 3. Per-Assertion Expected / Actual Comparison & Exact Failure Output

| # | Assertion | Expected Old Hash | Actual Current Hash | Exact Failure Output (from Phase 6C.3.8.13 run) | Why It Fails |
|---|---|---|---|---|---|
| 1 | `test_phase6a_part5.mjs:96` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6a_part5.mjs:96:12)` (`actual: '280ef541...'`, `expected: 'e4d6e025...'`) | 11 of 26 Vocabulary shards inside `data/vocabulary/` changed for the 28 approved IPA edits; 39 batch files are unchanged. |
| 2 | `test_phase6b1_reading_pilot.mjs:225` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b1_reading_pilot.mjs:225:12)` | Same 11 modified live Vocabulary shards. |
| 3 | `test_phase6b2_reading_batch1.mjs:227` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b2_reading_batch1.mjs:227:12)` | Same 11 modified live Vocabulary shards. |
| 4 | `test_phase6b3_reading_batch2.mjs:258` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b3_reading_batch2.mjs:258:12)` | Same 11 modified live Vocabulary shards. |
| 5 | `test_phase6b4_reading_batch3.mjs:260` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b4_reading_batch3.mjs:260:12)` | Same 11 modified live Vocabulary shards. |
| 6 | `test_phase6b5_reading_batch4.mjs:268` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b5_reading_batch4.mjs:268:12)` | Same 11 modified live Vocabulary shards. |
| 7 | `test_phase6b6_reading_batch5.mjs:270` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b6_reading_batch5.mjs:270:12)` | Same 11 modified live Vocabulary shards. |
| 8 | `test_phase6b7_reading_final.mjs:256` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | `ERR_ASSERTION` at `checkProtectedAndManifest (qa/test_phase6b7_reading_final.mjs:256:12)` | Same 11 modified live Vocabulary shards. |
| 9a | `test_phase6c3_8_7_staging_and_ci_integrity.mjs:277,285` | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` | `ERR_ASSERTION` at `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:285:10` (`actual: '475e63c8...'`, `expected: '1340636d...'`) | `data/manifest.json` updated exactly 11 `integrity` SHA-1 entries for the 11 changed Vocabulary shards. |
| 9b | `test_phase6c3_8_7_staging_and_ci_integrity.mjs:282,285` | `4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6` | `b95b9cef7e58a4d81a7aca745a52befe424a997c` | *Masked by 9a during run; verified mismatched directly on disk* | `data/vocabulary/P.json` contains 5 of the 28 approved IPA targets (`predominant-a`, `prone-a`, `prosper-v`, `prerogative-n`, `prominent-adj`). `per-diem-n` and `perdiem-n` are untouched. |
| 10 | `test_phase6c3_8_8_responsive_zoom_policy.mjs:219` | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` | `ERR_ASSERTION` at `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219:10` (`actual: '475e63c8...'`, `expected: '1340636d...'`) | Same live `data/manifest.json` integrity update (11 entries). |

---

## 4. Classification & Supporting Evidence

### 4.1 Classification Summary

| Classification | Count (Assertions / Suites) | Assertions |
|---|---|---|
| `CURRENT_MUTABLE_BASELINE` | **11** assertions across **10** suites | #1–#8, #9a, #9b, #10 |
| `HISTORICAL_SNAPSHOT_GUARD` | **0** failing *(8 passing guards in `test_phase6c3_8_7:287-296`)* | — |
| `INVARIANT_GUARD` | **0** failing *(all non-vocab `EXPECTED_PROTECTED` & non-manifest SHA-1 checks passing)* | — |
| `OBSOLETE_OR_MISBOUND_ASSERTION` | **0** *(see granularity note on #9b below)* | — |

### 4.2 Detailed Evidence Per Group

- **Group 1 — Assertions #1–#8 (`EXPECTED_PROTECTED['data/vocabulary']`):**
  - All 8 suites already import live `EXPECTED_DATA_TREE_FILE_COUNT`, `EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT`, and `verifyDataIntegrity()` from `./verify_data_integrity.mjs` (line 8).
  - Inside `checkProtectedAndManifest()`, they call `verifyDataIntegrity()` (which already uses the updated `EXPECTED_DATA_TREE_SHA256`) and then hash the **live** `data/vocabulary/` directory to verify no Part 5 or Reading change silently mutated Vocabulary.
  - Because no Vocabulary shard changed between Phase 5 and Phase 6C.3.8.12, the Phase 5 SHA-256 stayed valid until Phase 6C.3.8.13 legitimately edited 11 shards. All 39 non-shard historical `batch-*.json` files remain untouched (`data/vocabulary` path:hash aggregate `8cd35e4f0c6866a2939d7429b4447c8de9264efbb0abd7f826f176b01ba9a4a8`, matching Phase 6C.3.8.11 identically).
  - **Verdict:** `CURRENT_MUTABLE_BASELINE`.

- **Group 2 — Assertion #9a (`test_phase6c3_8_7:277`) & #9b (`test_phase6c3_8_7:282`):**
  - Both read **live** runtime files (`data/manifest.json` and `data/vocabulary/P.json`), not an archived snapshot.
  - Section H runs inside the active `npm run qa` CI chain and follows Section G (which dynamically checks `EXPECTED_DATA_TREE_SHA256`).
  - `data/manifest.json` changed strictly because 11 Vocabulary shard integrity SHA-1s were updated (`91/91` match disk; `0` mismatches).
  - `data/vocabulary/P.json` changed strictly on 5 authorized IPA targets:
    - `predominant-a` `phonetic.us`: `/prɪˈdɒmɪnənt/` → `/prɪˈdɑː.mə.nənt/`
    - `prone-a` `phonetic.us`: `/prəʊn/` → `/proʊn/`
    - `prosper-v` `phonetic.us`: `/ˈprɒspər/` → `/ˈprɑː.spɚ/`
    - `prerogative-n` `phonetic.uk`: `/prɪˈrɑː.ɡə.tɪv/` → `/prɪˈrɒɡ.ə.tɪv/`
    - `prominent-adj` `phonetic.uk`: `/ˈprɑː.mɪ.nənt/` → `/ˈprɒm.ɪ.nənt/`
  - **Granularity note on #9b:** `P.json` was originally pinned during Wave A to ensure `per-diem-n` and `perdiem-n` (which live in `P.json`) remained untouched. Both records are independently verified byte-for-byte unchanged. Pinning the whole shard file is a coarse `CURRENT_MUTABLE_BASELINE`; in a future improvement phase, adding an explicit record-level `INVARIANT_GUARD` for `per-diem-n` and `perdiem-n` would protect identity regardless of future IPA edits in `P.json`.
  - **Alternative policy note:** Because `.git` is unavailable and no pre-6C.3.8.13 copy of `manifest.json`/`P.json` is archived in the repo, if the owner prefers `test_phase6c3_8_7` to represent a permanently frozen Phase 6C.3.8.7 record rather than a live CI check, #9a/#9b cannot be faithfully reproduced from current live files. Keeping #9a/#9b in active `npm run qa` requires rolling them forward as `CURRENT_MUTABLE_BASELINE`.

- **Group 3 — Assertion #10 (`test_phase6c3_8_8:219`):**
  - Pre-check verifies `verifyDataIntegrity()` (line 211), pins **live** dataset SHA-1s (`manifest`, `grammar`, `readingR8`, `listening2968`), runs responsive/SW tests, and re-asserts at lines 945–948 that the test itself did not mutate any of those files.
  - Because line 945 compares dynamically to `protectedHashesBefore.manifest`, updating only line 219 preserves full pre- and post-run invariance protection.
  - **Verdict:** `CURRENT_MUTABLE_BASELINE`.

---

## 5. Verification of the 28 Authorized IPA Changes

### 5.1 Independently Reproducible Now (Live Workspace + `/tmp/vocab_before_6c3813.json`)

The pre-edit snapshot `/tmp/vocab_before_6c3813.json` and `/tmp/apply_summary_6c3813.json` are still present in the current session container, allowing **direct independent diffing** against the live workspace files (not merely trusting the prior markdown report):

| Verification Check | Result | Verification Basis |
|---|---|---|
| Changed Vocabulary shards | **11/26**: `A, B, C, D, E, I, O, P, R, T, V` | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| Records modified | **28** | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| Field changes | **28** (all matched `PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json` `APPLIED` entries) | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| Out-of-scope record / field changes | **0** | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| 39 historical `batch-*.json` files | Unchanged (`8cd35e4f0c6866a2939d7429b4447c8de9264efbb0abd7f826f176b01ba9a4a8`) | Recomputed on live disk; matches Phase 6C.3.8.11 |
| Manifest integrity entries | **91** entries, **0** mismatches against disk | Recomputed SHA-1 on live disk |
| Manifest integrity entries updated | **11** (exactly the 11 modified Vocabulary shards) | Checked against `/tmp/apply_summary_6c3813.json` |
| `EXPECTED_DATA_TREE_SHA256` | Matches live 92-file `data/**` tree (`36ff4ebc7bc8c8c005fce162f07857b28af9f02ea081e7ce61eb908850af207e`) | Recomputed via `verify_data_integrity.mjs` in 6C.3.8.13 & matches live shards |
| Total records / unique IDs / senses | **2,454** / **2,454** / **2,619** | Recomputed on live disk |
| Governance `auditStatus` | `NEEDS_REVIEW: 2100, VERIFIED_COMPLETE: 284, VERIFIED_IPA_CAMBRIDGE: 70` | Recomputed on live disk |
| Governance `editorialStatus` | `UNSET: 2187, approved: 267` | Recomputed on live disk |
| 3 held mismatch records (`docile-a`, `monopolize-v`, `qualitative-a`) | Byte-for-byte unchanged | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| `dogmatic-a`, `impromptu-adj`, `bank-n`, `dire-a`, `hour-n`, `commute-vn` | Byte-for-byte unchanged | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| 17 legacy `VERIFIED_COMPLETE` IDs | All 17 present; 16/16 non-`accomplishment-n` byte-for-byte unchanged (`accomplishment-n` changed only `phonetic.uk`) | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| `per-diem-n` & `perdiem-n`, `non-compliance*`, `non-compliant*` | Separate and byte-for-byte unchanged | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| 7 legacy single-POS suffix-mismatch IDs | Byte-for-byte unchanged | Independent diff vs `/tmp/vocab_before_6c3813.json` |
| Other datasets (`grammar`, `readings`, `practice`, `listening`, `ielts`, `learning-path`, `robot`, `verbs`, `assets/listening`) | All match hardcoded SHA-256 & SHA-1 guards identically | Recomputed on live disk |
| Original 8 Wave A staging files (`editorial-staging/wave-a/*`) | All 8 match `test_phase6c3_8_7:287-296` SHA-256s identically | Recomputed on live disk |

### 5.2 Evidence Boundaries
- Because `.git` is unavailable (`LOCAL_GIT_UNAVAILABLE`), `/tmp/vocab_before_6c3813.json` is ephemeral session storage (not version-controlled repository history). Once the container resets, pre-6C.3.8.13 byte-level comparison will rely on the recorded provenance/reports (`docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_BATCH_1.md` and `docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json`) and canonical GitHub history outside this workspace.

---

## 6. Historical Snapshot Preservation Assessment

No pre-6C.3.8.13 immutable fixture exists inside the repository for `data/vocabulary/[A-Z].json`, `data/manifest.json`, or `data/vocabulary/P.json` (only the 39 legacy `batch-001..040.json` files and the 8 `editorial-staging/wave-a/*` artifacts exist as immutable historical snapshots).

All 11 failing/masked assertions target **live mutable runtime files** inside active `npm run qa` scripts rather than archived historical fixtures. Therefore:
- Rolling forward these 11 live-baseline hashes does **not** destroy any historical artifact (the historical hashes remain permanently documented in `PHASE_5_VOCABULARY_DEVELOPMENT_REPORT.md`, `PHASE_6A_PART5_DEVELOPMENT_REPORT.md`, `PHASE_6C_3_8_6_VALIDATION_REPORT.md`, `PHASE_6C_3_8_13_VOCAB_IPA_BATCH_1.md`, and this report).
- **Do not** manufacture fake pre-6C.3.8.13 fixtures from current data.

---

## 7. Minimum Safe Repair Plan (PROPOSED — NOT APPLIED)

| Assertion (File:Line) | Classification | Current Expected Hash | Current Actual Hash | Recommended Disposition | Owner Approval Required |
|---|---|---|---|---|---|
| `qa/test_phase6a_part5.mjs:35` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b1_reading_pilot.mjs:146` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b2_reading_batch1.mjs:148` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b3_reading_batch2.mjs:150` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b4_reading_batch3.mjs:152` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b5_reading_batch4.mjs:162` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b6_reading_batch5.mjs:164` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6b7_reading_final.mjs:150` | `CURRENT_MUTABLE_BASELINE` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` | Roll forward exact SHA-256 | YES |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277` | `CURRENT_MUTABLE_BASELINE` | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` | Roll forward exact SHA-1 | YES |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282` | `CURRENT_MUTABLE_BASELINE` | `4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6` | `b95b9cef7e58a4d81a7aca745a52befe424a997c` | Roll forward exact SHA-1 (optional follow-up: add record-level `per-diem-n`/`perdiem-n` guard) | YES |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` | `CURRENT_MUTABLE_BASELINE` | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` | Roll forward exact SHA-1 (post-run line 945 unchanged) | YES |

### Smallest Future Repair Scope
- Touch **only** the 11 literal hash strings across the 10 QA files listed above (zero logic edits, zero weakened assertions, zero `npm run qa` changes).
- **Efficiency recommendation for owner:** If the owner also approves completing the 3 held Group A IPA items (`docile-a`, `monopolize-v`, `qualitative-a`) and/or deciding `dogmatic-a` & `impromptu-adj` first, apply those IPA changes **before** rolling forward these 11 QA hash literals so the baseline is rolled forward **once** rather than twice.

---

## 8. Assertions That Must NEVER Be Rolled Forward

1. **8 `origStagingSha256` entries** in `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:287-296` (`HISTORICAL_SNAPSHOT_GUARD` — immutable original Wave A staging artifacts).
2. **4 non-Vocabulary `protectedSha1` entries** in `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:278-281` (`reading-library-2.96.18-r8.json`, `listening-library-2.96.8.json`, `lessons.json`, `part5-sentence-completion.json` — `INVARIANT_GUARD`).
3. **3 non-manifest `protectedHashesBefore` entries** in `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:220-222` and post-run checks at lines `945-948` (`INVARIANT_GUARD`).
4. **All non-Vocabulary `EXPECTED_PROTECTED` entries** in `test_phase6a_part5.mjs` and `test_phase6b1`–`6b7` (`data/grammar`, `data/readings`, `data/practice`, `data/listening`, `data/ielts`, `data/learning-path`, `data/robot`, `data/verbs`, `assets/listening` — `INVARIANT_GUARD`).
5. **Historical documentation reports** (`PHASE_5_VOCABULARY_DEVELOPMENT_REPORT.*`, `PHASE_6A_PART5_DEVELOPMENT_REPORT.*`, `PHASE_6C_3_8_6_VALIDATION_REPORT.md`, `PHASE_6C_3_8_9/10` reports, `VOCAB_IPA_PROVENANCE.json`).

---

## 9. Exact Owner Decisions Required

1. **Batch 1 remaining 3 held Group A items** — approve applying live Cambridge CALD primary strings:
   - `docile-a`: `/ˈdɑː.səl/`
   - `monopolize-v`: `/məˈnɑː.pəl.aɪz/`
   - `qualitative-a`: `/ˈkwɑː.lə.teɪ.t̬ɪv/`
2. **2 mandatory HOLD items** — select Cambridge CALD vs Oxford:
   - `dogmatic-a`: US `/dɑːɡˈmæt̬.ɪk/` (Cambridge) vs `/dɔːɡˈmætɪk/` (Oxford)
   - `impromptu-adj`: UK `/ɪmˈprɒmp.tʃuː/` (Cambridge) vs `/ɪmˈprɒmptjuː/` (Oxford `_2`)
3. **QA baseline roll-forward authorization** — approve updating the exact 11 `CURRENT_MUTABLE_BASELINE` literals listed in Section 7 (and confirm whether to do it once after decisions 1–2, plus whether to add a dedicated record-level `per-diem-n`/`perdiem-n` guard in `test_phase6c3_8_7`).

---

## 10. Recommended Next Implementation Phase

**Phase 6C.3.8.13B (or 6C.3.8.14):**
1. Apply any owner-approved remaining IPA entries (`docile-a`, `monopolize-v`, `qualitative-a`, and optionally `dogmatic-a`, `impromptu-adj`) with full live provenance.
2. Update `data/manifest.json` integrity SHA-1s for any newly touched shards and `EXPECTED_DATA_TREE_SHA256` in `qa/verify_data_integrity.mjs`.
3. Roll forward **only** the 11 owner-approved `CURRENT_MUTABLE_BASELINE` literals (never touching any `HISTORICAL_SNAPSHOT_GUARD` or `INVARIANT_GUARD`!).
4. Run `npm run build`, `npm run lint`, `node qa/verify_data_integrity.mjs`, and **all 28/28** QA suites end-to-end (including the previously masked downstream checks in `6a` and `6b1`–`6b7`).
