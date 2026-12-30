# PHASE 6C.3.8.13B — QA CURRENT BASELINE ROLL-FORWARD & FULL REGRESSION REPORT

**Status:** `PASS`  
**Mode:** STRICTLY SCOPED QA TEST MAINTENANCE  
**Date:** 2026-12-29  
**Previous Phases:** Phase 6C.3.8.13 (PARTIAL — 28/31 IPA applied), Phase 6C.3.8.13A (PASS — strict read-only triage)  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Rolled forward **exactly 11** `CURRENT_MUTABLE_BASELINE` expected hash literals across **10** QA test files identified in `docs/reports/PHASE_6C_3_8_13A_QA_HASH_ASSERTION_TRIAGE.md`:
  - **8** live 65-file `data/vocabulary` directory aggregate SHA-256 literals (`e4d6e025...` → `280ef541...`).
  - **2** live SHA-1 literals in `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` (`data/manifest.json` line 277 and masked `data/vocabulary/P.json` line 282).
  - **1** live SHA-1 literal in `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` (`data/manifest.json` line 219).
- Left **0** other QA expectations changed, **0** assertion semantics weakened, **8/8** historical Wave A staging guards untouched, and **all** non-Vocabulary dataset invariants untouched.
- Left Vocabulary runtime shards, `data/manifest.json`, `qa/verify_data_integrity.mjs`, `sw.js`, `package.json`, runtime JS/CSS, Wave A staging, historical provenance reports, and learner data **byte-for-byte unchanged**.
- Full verification completed:
  - `npm run build`: **PASS**
  - `npm run lint`: **PASS** (`LINT_PASS {"runtimeFilesChecked":25,"qaFilesChecked":63,"coreJsonChecked":5,"warnings":0,"errors":0}`)
  - `node qa/verify_data_integrity.mjs`: **PASS** (`DATA: count=92`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13`)
  - All **28/28** QA suites executed sequentially in 4 batches: **28/28 PASS** (0 failed, 0 skipped, 0 unexecuted; total runtime `466.9s`).

---

## 2. Baseline Verification (Pre-Edit)

| Check | Value |
|---|---|
| Vocabulary records / unique IDs / senses | `2,454` / `2,454` / `2,619` |
| `data/manifest.json` SHA-256 | `023cfd297b27cf9b801c47920fd7ee35287d0975565ebb498c9ddd84189a9526` |
| `data/manifest.json` SHA-1 | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` |
| Live `data/vocabulary` file count & aggregate SHA-256 | `65` files, `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| Live `data/vocabulary/P.json` SHA-1 | `b95b9cef7e58a4d81a7aca745a52befe424a997c` |
| `qa/verify_data_integrity.mjs` SHA-256 | `f5b526e593cfe53b356dc5fa6bc2d5283e2c08c3c8c0ad6f7174377954aeacca` |
| `sw.js` SHA-256 | `5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615` (`toeic-workspace-shell-v2.96.18-r27`) |
| `package.json` SHA-256 | `d64102ff0829cd881247d9630d78346e236373b2f9b5f188a15a418f893b7814` |

---

## 3. Complete List of 11 Updated `CURRENT_MUTABLE_BASELINE` Assertions

| # | Test File | Line | Target / Hashing Method | Old Expected Hash | New Expected Hash (== Live Actual) |
|---|---|---|---|---|---|
| 1 | `qa/test_phase6a_part5.mjs` | 35 | `data/vocabulary` (65 files), `LC_ALL=C sort \| xargs sha256sum \| sha256sum` | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 2 | `qa/test_phase6b1_reading_pilot.mjs` | 146 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 3 | `qa/test_phase6b2_reading_batch1.mjs` | 148 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 4 | `qa/test_phase6b3_reading_batch2.mjs` | 150 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 5 | `qa/test_phase6b4_reading_batch3.mjs` | 152 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 6 | `qa/test_phase6b5_reading_batch4.mjs` | 162 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 7 | `qa/test_phase6b6_reading_batch5.mjs` | 164 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 8 | `qa/test_phase6b7_reading_final.mjs` | 150 | `data/vocabulary` (65 files), same aggregate SHA-256 | `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` | `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` |
| 9 | `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `data/manifest.json`, single-file SHA-1 | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` |
| 10 | `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `data/vocabulary/P.json`, single-file SHA-1 | `4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6` | `b95b9cef7e58a4d81a7aca745a52befe424a997c` |
| 11 | `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `data/manifest.json`, single-file SHA-1 | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` |

### Assertions Counts Distinction
- **Assertions updated:** `11`
- **Assertions retained untouched:** All **8** historical Wave A staging hash guards (`test_phase6c3_8_7:287-296`), all non-Vocabulary `EXPECTED_PROTECTED` entries across `6a` and `6b1`–`6b7`, all 4 non-Vocabulary `protectedSha1` entries in `test_phase6c3_8_7:278-281`, and lines `220–222` & `945–948` in `test_phase6c3_8_8`.
- **Tests passed:** `28/28`
- **Tests failed:** `0`
- **Tests not executed:** `0`

---

## 4. Exact Diff Summary & QA File SHA-256 Before/After

Total changed lines across all 10 modified files: **`11`** (0 line additions, 0 line deletions, 0 semantic edits).

```diff
--- qa/test_phase6a_part5.mjs:35
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b1_reading_pilot.mjs:146
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b2_reading_batch1.mjs:148
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b3_reading_batch2.mjs:150
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b4_reading_batch3.mjs:152
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b5_reading_batch4.mjs:162
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b6_reading_batch5.mjs:164
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6b7_reading_final.mjs:150
-   'data/vocabulary': { count: 65, sha256: 'e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560' },
+   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },

--- qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277
-   ['data/manifest.json', '1340636dad064d18b4e3eb620879f6df1d3f768f'],
+   ['data/manifest.json', '475e63c89ab29c953e881a5d59ff9ff27c1d0c85'],

--- qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282
-   ['data/vocabulary/P.json', '4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6']
+   ['data/vocabulary/P.json', 'b95b9cef7e58a4d81a7aca745a52befe424a997c']

--- qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219
-   assert.equal(protectedHashesBefore.manifest, '1340636dad064d18b4e3eb620879f6df1d3f768f');
+   assert.equal(protectedHashesBefore.manifest, '475e63c89ab29c953e881a5d59ff9ff27c1d0c85');
```

| QA File | Pre-Edit SHA-256 | Post-Edit SHA-256 |
|---|---|---|
| `qa/test_phase6a_part5.mjs` | `393329e5d6a1096b12ba4489676e3f74b85f15b5466a1b4157c30cda659fe1dd` | `e5c0fe694bec7851307e2d7349ed748376266c8faa4984487f4cf02d5eb83495` |
| `qa/test_phase6b1_reading_pilot.mjs` | `fb2f0c5556bc0c9caf53a52c678dc4cfbf2c81202b262531025279a9ee8a0392` | `e95749379f53a6b64037a61c3c23e4b5c7d4cf83ef35eacff199e73afd3ea8ef` |
| `qa/test_phase6b2_reading_batch1.mjs` | `26349d1350dc43b593aabed44c4d230fca66401c95f26742feb2163ef3fa2dad` | `454dec1708c9ebbcf316a68ebecae0124f9807545591426088789400ce9984d8` |
| `qa/test_phase6b3_reading_batch2.mjs` | `2b20a4577a1f6a574ec68b92a3632cb23d54c6d1fbea1825bee632e62a4bcd8d` | `fb894c4cc8c96753c3e26ddff6fa457defcfc7ec1aa6dc19673f1523a9305bfe` |
| `qa/test_phase6b4_reading_batch3.mjs` | `345d36975086e813511d957722c3f86c5152bf3cb69efacd367c97d0668a94ba` | `7e48d07a837f66e3185278f8587a4d760a1c002b32fc81a8aa082ad40782bcc4` |
| `qa/test_phase6b5_reading_batch4.mjs` | `bb12a6066b5742bbc114b124de1bf12074af6a818e62b8269df9e7a509eef553` | `ea01cddb1d9c4ad8c83248101f4a9b1b72c7a98eba8c21f39212691d11f1067e` |
| `qa/test_phase6b6_reading_batch5.mjs` | `3965508f58d151e3e82e59eca516143e495ab53b3041705f18de8fff427aad36` | `af832d0b65cfe3b34c10c1649364f82e17b957ecb6c1817c36c8cca9fcef778f` |
| `qa/test_phase6b7_reading_final.mjs` | `fe98c72a8d6a9daa1e80a9e5387f7de49b740121dc91f4bb0ac884fe4b71200d` | `c3ba6b53704c17b464df6353c8945c6b22cd9fea81d4c6df3a667d428c4e3e26` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | `0c0a95c9170ee89129897b2329a22c60684c0c95ccf88a0f26337fa4e296ad53` | `099856de910fb1f1b50e6d4496c9729d492e11264aaae17ad3cd0e4b10686dec` |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | `7d9eee5598c8452bdd3155fb4a5b223a93672a33ca4dcca34fde14cc67d32bf6` | `3231851940a4ae584bb52053bfaf354998a7a4c3b1fed2fa02fc7108582ae02f` |

---

## 5. Immutable Guards Verification

### 5.1 Historical Wave A Staging Guards (8/8 UNCHANGED & PASSING)

| File | SHA-256 (Pre == Post == Guard in `test_phase6c3_8_7:287-296`) |
|---|---|
| `editorial-staging/wave-a/batch-a1-grammar.json` | `48d320c9222dd2d3ede6decb9cc12b4003beef91b74cf99e89c7a706970bf44e` |
| `editorial-staging/wave-a/batch-a2-reading-evidence.json` | `299d56f1668562163620ea0a5a7c8f5eb60031889f343c6fe2035db7a6268b2c` |
| `editorial-staging/wave-a/batch-a3-a7-vocabulary.json` | `4762347c2440976f97168cac2f1747bcda77f0f8c4a2231fd6490aacf029b220` |
| `editorial-staging/wave-a/batch-a4-reading-expansion.json` | `0019a91d8951a4c1b0dee64d27578998b027ff3ed25aab4e4d2c12cd9d196324` |
| `editorial-staging/wave-a/batch-a5-part5.json` | `6bfd172beca18b895fae88940b24cb47f2edfef0948d28106e8788e0a78a5c30` |
| `editorial-staging/wave-a/batch-a6-listening.json` | `4cab471bad81c579ae712941eb07563fd8e036079691c3a76bfd9a7b101bc3eb` |
| `editorial-staging/wave-a/manifest-staging.json` | `5b7cfba1d7f5bb39c0b9d49193b8bb0f33c8bdd1bd8aa4d5b5f5aff9cd21a227` |
| `editorial-staging/wave-a/README.md` | `c9fe636194456dff6a2dcc297fc9efb86c3abfd0290ed6a976d58266fb9f31b2` |

### 5.2 Non-Vocabulary Invariants & Protected Files (ALL UNCHANGED)

- `data/manifest.json`: unchanged (`023cfd297b27cf9b801c47920fd7ee35287d0975565ebb498c9ddd84189a9526`)
- `qa/verify_data_integrity.mjs`: unchanged (`f5b526e593cfe53b356dc5fa6bc2d5283e2c08c3c8c0ad6f7174377954aeacca`)
- `sw.js`: unchanged (`5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615`)
- `package.json`: unchanged (`d64102ff0829cd881247d9630d78346e236373b2f9b5f188a15a418f893b7814`)
- All 26 `data/vocabulary/[A-Z].json` shards: unchanged
- All non-Vocabulary `EXPECTED_PROTECTED` directories (`grammar`, `readings`, `practice`, `listening`, `ielts`, `learning-path`, `robot`, `verbs`, `assets/listening`) and non-Vocabulary `protectedSha1` files: unchanged and verified passing inside suites #7–#14, #27, and #28.

---

## 6. Build, Lint, Integrity & All 28 QA Suite Results

- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`warnings: 0, errors: 0`)
- `node qa/verify_data_integrity.mjs`: **PASS** (`DATA: count=92 sha256=36ff4ebc7bc8c8c005fce162f07857b28af9f02ea081e7ce61eb908850af207e`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)

Executed sequentially across 4 batches (same suite list and order as `package.json` `"qa"`):

| # | Command | Result | Exit Code | Duration |
|---|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 0 | 112.4s |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 0 | 20.2s |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 0 | 1.0s |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 0 | 4.7s |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 0 | 4.5s |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 0 | 6.4s |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 0 | 10.3s |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 0 | 6.1s |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 0 | 6.5s |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 0 | 6.9s |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 0 | 6.1s |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 0 | 6.2s |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 0 | 6.2s |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 0 | 5.8s |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 0 | 9.5s |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 0 | 4.8s |
| 17 | `node qa/test_p0.mjs` | PASS | 0 | 17.0s |
| 18 | `node qa/test_p1a.mjs` | PASS | 0 | 7.6s |
| 19 | `node qa/test_p1b.mjs` | PASS | 0 | 11.1s |
| 20 | `node qa/test_finalization.mjs` | PASS | 0 | 41.3s |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 0 | 29.0s |
| 22 | `node qa/test_master_task.mjs` | PASS | 0 | 22.1s |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 0 | 14.2s |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 0 | 5.2s |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 0 | 17.7s |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 0 | 11.1s |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 0 | 0.6s |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 0 | 72.6s |

**Note on full `npm run qa`:** The single chained `npm run qa` command runs the exact same 28 suites sequentially (~7.8 min total). Because our shell runs use a per-command timeout, all 28 suites were executed sequentially across 4 contiguous batches covering indices 1–7, 8–14, 15–22, and 23–28 with zero skipped suites and exit code 0 on every suite.

---

## 7. Remaining Phase 6C.3.8.13 Issues (Out of Scope for 6C.3.8.13B)

1. **3 held Group A IPA items** awaiting owner approval to apply exact live Cambridge CALD primary strings:
   - `docile-a`: `/ˈdɑː.səl/`
   - `monopolize-v`: `/məˈnɑː.pəl.aɪz/`
   - `qualitative-a`: `/ˈkwɑː.lə.teɪ.t̬ɪv/`
2. **2 mandatory HOLD items** awaiting owner dictionary choice (Cambridge vs Oxford):
   - `dogmatic-a`: US `/dɑːɡˈmæt̬.ɪk/` (Cambridge) vs `/dɔːɡˈmætɪk/` (Oxford)
   - `impromptu-adj`: UK `/ɪmˈprɒmp.tʃuː/` (Cambridge) vs `/ɪmˈprɒmptjuː/` (Oxford `_2`)
3. **Optional hardening follow-up:** Add a record-level `INVARIANT_GUARD` for `per-diem-n` and `perdiem-n` inside `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` so identity protection does not rely solely on the whole-file `P.json` SHA-1.
4. **Deferred items:** `bank-n`, `dire-a`, `hour-n` (stress-mark convention), `commute-vn` (P1 noun-sense enrichment), and remaining Vocabulary editorial backlog.
