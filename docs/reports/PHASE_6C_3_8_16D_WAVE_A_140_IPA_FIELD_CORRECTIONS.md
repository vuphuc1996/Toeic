# PHASE 6C.3.8.16D — WAVE A: 140 CONFIRMED IPA CORRECTIONS

## 1. Executive Summary

- **Phase:** `6C.3.8.16D` (Wave A — Controlled UK/US IPA Field Repair)
- **Mode:** `CONTROLLED_IMPLEMENTATION`
- **Status:** **`PARTIAL_WITH_SOURCE_HOLDS`**
- **Date:** `2026-12-30`
- **Allowlist Reconciliation:** **`137 CORRECTED + 0 VERIFIED_NO_CHANGE + 3 HOLD = 140`**
- **Records Modified:** **`137`** unique records (`52` UK-only, `23` US-only, `62` both UK & US)
- **Individual IPA Field Changes:** **`199`** (`114` UK fields + `85` US fields)
- **Shards Modified:** `19` modified (`A, B, C, D, E, F, G, H, I, J, L, M, N, P, R, S, T, V, W`), `7` unmodified (`K, O, Q, U, X, Y, Z`)
- **Out-of-Scope / Non-IPA Changes:** `0` / `0`
- **Remaining UK/US Identical Records (Post-Wave A):** `1,238` across all `2,454` records (down from `1,350`; `112` turned distinct, `25` notation-corrected stayed identical). Inside the Phase 16C `933`-record cohort: `821` remain byte-identical (down from `933`).
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r27` (unchanged)
- **Verification:** `npm run build` **PASS**, `npm run lint` **PASS**, `verify_data_integrity.mjs` **PASS (91/91)**, **28/28 QA suites PASS**
- **Git / CI / Pages / Release:** `LOCAL_GIT_UNAVAILABLE` / `NOT_EXECUTED` / `NOT_EXECUTED` / `NOT_EXECUTED`

> **Important distinction:** `137` unique records were edited, resulting in **`199` individual IPA field changes** (`114` UK + `85` US). Three Group D records (`cooling-n`, `dining-n`, `dispatching-n`) were placed on honest **`HOLD`** prior to shard editing after POS/lemma auditing detected mismatched Cambridge entries.

## 2. Authoritative Inputs & Allowlist Reconciliation

- `docs/reports/PHASE_6C_3_8_15_VOCAB_COMPLETENESS_LEARNING_QUALITY_AUDIT.md`
- `docs/reports/PHASE_6C_3_8_15_VOCAB_COMPLETENESS_LEARNING_QUALITY_AUDIT.json`
- `docs/reports/PHASE_6C_3_8_16A_CRITICAL_VOCABULARY_CORRECTIONS.md`
- `docs/reports/PHASE_6C_3_8_16A_CRITICAL_VOCABULARY_CORRECTIONS.json`
- `docs/reports/PHASE_6C_3_8_16B_IPA_SOURCE_HOLD_RESOLUTION.md`
- `docs/reports/PHASE_6C_3_8_16B_IPA_SOURCE_HOLD_RESOLUTION.json`
- `docs/reports/PHASE_6C_3_8_16C_IDENTICAL_IPA_FORENSIC_AUDIT.md`
- `docs/reports/PHASE_6C_3_8_16C_IDENTICAL_IPA_FORENSIC_AUDIT.json`

- Exact `VERIFIED_FIELD_ERROR` count in Phase 16C: **`140`**
- Unique allowlist IDs reconciled: **`140`**
- Pre-edit notation sanity check: malformed slashes `0`, mid-dots `0`, unusual superscripts `0`.
- Overlaps with protected sets: `0` across all cohorts (`with16ACorrected=0`, `with16BVnc=0`, `with16BHolds=0`, `withValidIdentical206=0`, `withVariantPolicy48=0`, `withConflict41=0`, `withSuspicious158=0`, `withUnverified340=0`).

## 3. Internal Group Results & Field Counts

| Group | Scope | Allowlist | Corrected | VNC | HOLD | UK Fields Changed | US Fields Changed |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **A** | UK-only corrections | 52 | 52 | 0 | 0 | 52 | 0 |
| **B** | US-only corrections | 23 | 23 | 0 | 0 | 0 | 23 |
| **C** | Both-field regional corrections | 36 | 36 | 0 | 0 | 36 | 36 |
| **D** | Both-field notation/length corrections | 29 | 26 | 0 | 3 | 26 | 26 |
| **Total** | **Wave A Allowlist** | **140** | **137** | **0** | **3** | **114** | **85** |

- Unique records with **UK-only** change: `52`
- Unique records with **US-only** change: `23`
- Unique records with **both UK & US** changed: `62`
- Total unique records corrected: `137`
- Total individual IPA fields changed: `114 + 85 = 199`

## 4. The 3 Wave A HOLDs (Excluded Prior to Editing)

| ID | Shard | Group | Current UK / US | Cambridge POS / IPA Matched | Hold Reason |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `cooling-n` | `C.json` | D | `/ˈku.lɪŋ/` / `/ˈku.lɪŋ/` | `adj` — `/ˈkuː.lɪŋ/` / `/ˈkuː.lɪŋ/` | Cambridge Dictionary lists cooling under adjective headword only (no standalone noun entry matching cooling-n POS). |
| `dining-n` | `D.json` | D | `/ˈdaɪ.nɪŋ/` / `/ˈdaɪ.nɪŋ/` | `v` — `/daɪn/` / `/daɪn/` | Phase 16C evidence matched verb lemma dine (/daɪn/) rather than headword dining. |
| `dispatching-n` | `D.json` | D | `/dɪ.ˈspæ.tʃɪŋ/` / `/dɪ.ˈspæ.tʃɪŋ/` | `v` — `/dɪˈspætʃ/` / `/dɪˈspætʃ/` | Phase 16C evidence matched verb lemma dispatch (/dɪˈspætʃ/) rather than headword dispatching. |

## 5. POS & Live Single-GET Verification Spot-Checks

| ID | POS Matched | Decision | Verification Note |
| :--- | :--- | :---: | :--- |
| `diligently-adv` | `adverb` | **CORRECTED** | Live single-GET HTTP 200 confirmed Cambridge adverb headword matches diligently-adv POS. |
| `staffing-n` | `adjective/noun` | **CORRECTED** | Live single-GET HTTP 200 confirmed Cambridge headword matches staffing-n noun POS. |
| `necessarily-adv` | `adverb` | **CORRECTED** | Live single-GET HTTP 200 confirmed Cambridge adverb headword matches necessarily-adv POS. |
| `insurance-n` | `noun` | **CORRECTED** | Live single-GET HTTP 200 confirmed Cambridge primary UK /ɪnˈʃɔː.rəns/ (secondary /ɪnˈʃʊə.rəns/) and US /ɪnˈʃɝː.əns/. |
| `cooling-n` | `adj` | **HOLD** | Live POS check found Cambridge lists cooling under adjective headword only (no standalone noun entry matching cooling-n POS). |
| `dining-n` | `v` | **HOLD** | Live POS check found Phase 16C evidence matched verb lemma dine (/daɪn/) rather than headword dining. |
| `dispatching-n` | `v` | **HOLD** | Live POS check found Phase 16C evidence matched verb lemma dispatch (/dɪˈspætʃ/) rather than headword dispatching. |

## 6. Shard, Manifest & Aggregate Checksums

### 6.1 Manifest & Aggregate Hashes

| Artifact | Old Hash | New Hash |
| :--- | :--- | :--- |
| `data/manifest.json` (SHA-1) | `382c66cf50a3c929ad25ad64e6513294d67497c8` | `aeba805483ae16fea20ff8fb29de7d861d14361c` |
| `data/manifest.json` (SHA-256) | `cbdb418fd4fceb274a2c09934c20f52bd6a5b99887769de05ca85d387c70af15` | `6e9d6d2df4e32ca7926ef83ec3753129af398815758b302a9a000bda3b16a68b` |
| `data/**` 92 files (SHA-256) | `777b51390b8b79322c0272a23772045555b3753962f65b5657d0c3720a28e858` | `6f50816a8407474d36892581e6dc96e828c34b6ca8b6f27e7e576279e0db299b` |
| `data/vocabulary` 65 files (SHA-256) | `8b4bb0d080e78369680ee35cc704a4786473851f791802dda1a35c9d062d05ef` | `467e3ca10c2de5d4c70405b5bd70d9345871fbed984f370c105745fcb4a855ad` |
| `data/vocabulary/P.json` (SHA-1) | `31e2967aa9ad9a1506dfd94904c6f666af423d0e` | `939653194b65aa0d685d28886abdbbd058572701` |
| `assets/listening` 13 files (SHA-256) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(unchanged)* |

Live manifest self-check: **`91/91`** entries match, `self_excluded=true`.

### 6.2 Modified Shards (19)

| Shard | Corrected | HOLD | Old SHA-1 | New SHA-1 |
| :--- | ---: | ---: | :--- | :--- |
| `data/vocabulary/A.json` | 30 | 0 | `859c8cda703397e95b41a53244aee34f43da0c1f` | `202af985822b5bb141a20c9d584257366f546a8d` |
| `data/vocabulary/B.json` | 11 | 0 | `2f76666f1425ada71e91a872d30906f0679bcbcc` | `f52bd2ba45602753b854d55c6da046f379f12c06` |
| `data/vocabulary/C.json` | 28 | 1 | `4ff4aebfbcc39c612bcd35aec0c0611ba0c90739` | `c295cc9352c63129cd5a54ef9e8cb20eade0e684` |
| `data/vocabulary/D.json` | 24 | 2 | `c55591fa2faefa9cff774d471b969816bff39a0b` | `e42ba8463bf94d0482f83221ee34dfc1ba0681f3` |
| `data/vocabulary/E.json` | 2 | 0 | `7f72064c79b80ff0e2dc76e366d1327d807eabb5` | `e91623ac28fac9dd9df806a122306ef4d9054546` |
| `data/vocabulary/F.json` | 2 | 0 | `5a19da5964e78ab5140eb06443990c1fce051c1e` | `64f411b72f7567a8fadddc4d764e777f61f952c6` |
| `data/vocabulary/G.json` | 3 | 0 | `d9b25f09bf33a1a1b5bf55d1da23658aa39be10f` | `0e118c3040788615c4a57c227f103c8bdba72ab0` |
| `data/vocabulary/H.json` | 1 | 0 | `5bbfe332561fa711a99ca8a24c890ca09c753501` | `8e7873ec090087efb2cdddce1b19451dc754b3f6` |
| `data/vocabulary/I.json` | 4 | 0 | `56aa5e0fda6c7a266858e47e5c3c4f76e3c8a551` | `614a43176a122c0d8f6c38e55ae00e044d959016` |
| `data/vocabulary/J.json` | 2 | 0 | `e7c371d957bbdf6e963bbfa35ea5172f6c393093` | `4d24422b12f732a40b650a2ae6cc21033354a9e4` |
| `data/vocabulary/L.json` | 2 | 0 | `f0f001cf9d0e098eea5409fed1e3fec8617d5ca2` | `b3cb078d691bb041f5d0732a9e556ad62200f8b5` |
| `data/vocabulary/M.json` | 3 | 0 | `b5b1c5f7c73854b5175bcf02254720b4186127bb` | `d0c1d1695750e5a100234be6f7ac9c8d906a7fcc` |
| `data/vocabulary/N.json` | 2 | 0 | `0fb58879785e2c5faa61418a6ea747e20ee8cc51` | `7a395b523b9002f3b6ccdc5a8f04ee8e07f558c9` |
| `data/vocabulary/P.json` | 8 | 0 | `31e2967aa9ad9a1506dfd94904c6f666af423d0e` | `939653194b65aa0d685d28886abdbbd058572701` |
| `data/vocabulary/R.json` | 4 | 0 | `b3747b2f4d13a3e6da7280925989d2ead1d991c9` | `dbbf3fcefab6908716b2a0f0ed77513181a36bd8` |
| `data/vocabulary/S.json` | 2 | 0 | `35ea58e49633dab93143767cb27113bc4e52e7e0` | `5c791beae05a8941a5eef9b6a71a1c11f74fcd3c` |
| `data/vocabulary/T.json` | 2 | 0 | `edfa944be90dde6bc3d1afeb89bb0bfa79452537` | `6ae3f4be7ef8e034aa3c1c59af831b09f127fc3e` |
| `data/vocabulary/V.json` | 5 | 0 | `9fadfc652311ac90f1113770ea534eb2e625a96a` | `1b45f02dbc68ed60e989077e5032527634ad7071` |
| `data/vocabulary/W.json` | 2 | 0 | `b392aaa542b2d7e1da7597a356d7423638d0df39` | `0152dacb2a30495076f0d6c2cf49b8ba186a95bb` |

### 6.3 Unmodified Shards (7)

`K.json`, `O.json`, `Q.json`, `U.json`, `X.json`, `Y.json`, `Z.json`

## 7. Mutable QA Hash Updates (12 Assertions / 11 Files)

Zero historical staging guards were modified.

| File | Line | Old Hash | New Hash | Reason |
| :--- | ---: | :--- | :--- | :--- |
| `qa/verify_data_integrity.mjs` | 12 | `777b51390b8b…` | `6f50816a8407…` | Updated mutable aggregate data/** (92 files) SHA-256 baseline after 19 modified Vocabulary shards and data/manifest.json. |
| `qa/test_phase6a_part5.mjs` | 35 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `8b4bb0d080e7…` | `467e3ca10c2d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave A Vocabulary shard edits. |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `382c66cf50a3…` | `aeba805483ae…` | Updated mutable current data/manifest.json SHA-1 baseline (historical staging guards untouched). |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `31e2967aa9ad…` | `939653194b65…` | Updated mutable current data/vocabulary/P.json SHA-1 baseline after Wave A P-shard IPA corrections. |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `382c66cf50a3…` | `aeba805483ae…` | Updated mutable current data/manifest.json SHA-1 baseline. |

## 8. Dataset Invariants & Protected Baselines

- Total records: `2454` | Unique IDs: `2454` | Total senses: `2619` | Total examples: `2620`
- Multi-sense example coverage: `158/158`
- Phase 6C.3.8.13 + 13C IPA baseline: `31/31` preserved
- Phase 6C.3.8.16A corrected IPA baseline: `16/16` preserved (`changed=0`); `coerce-v` P0 preserved (`changed=0`)
- Phase 6C.3.8.16B `VERIFIED_NO_CHANGE`: `occur-v, deter-v, detour-n` preserved (`changed=0`)
- Phase 6C.3.8.16B remaining HOLDs (`11`): untouched (`changed=0`)
- Phase 6C.3.8.16C other cohorts: `206` valid identical, `48` variant-policy, `41` source-conflict, `158` suspicious, `340` unverified — all untouched
- Deferred/other holds untouched: `dogmatic-a`, `impromptu-adj`, `per-diem-n / perdiem-n`
- Runtime JS/CSS/HTML modified: `0` | `sw.js`: `toeic-workspace-shell-v2.96.18-r27` | Prior reports modified: `0` | Learner/SRS/governance modified: `0`

## 9. Verification Results

- Dedicated Phase 16D validation: **PASS** (`outOfScope=0`, `nonIpaChanged=0`, `actualChangedIds=137`)
- `node qa/verify_data_integrity.mjs`: **PASS** (`data=92`, `manifest=91/91`, `audio=13`)
- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`25` runtime, `71` QA, `5` core JSON, `0` warnings, `0` errors)
- Full QA suite matrix: **28/28 PASS**

1. `qa/run_qa.mjs` — **PASS**
2. `qa/test_phase6c2a_listening_p0.mjs` — **PASS**
3. `qa/test_grammar_shuffle_explanations.mjs` — **PASS**
4. `qa/test_phase4a_grammar_srs.mjs` — **PASS**
5. `qa/test_phase4b_grammar_expansion.mjs` — **PASS**
6. `qa/test_phase5_vocabulary.mjs` — **PASS**
7. `qa/test_phase6a_part5.mjs` — **PASS**
8. `qa/test_phase6b1_reading_pilot.mjs` — **PASS**
9. `qa/test_phase6b2_reading_batch1.mjs` — **PASS**
10. `qa/test_phase6b3_reading_batch2.mjs` — **PASS**
11. `qa/test_phase6b4_reading_batch3.mjs` — **PASS**
12. `qa/test_phase6b5_reading_batch4.mjs` — **PASS**
13. `qa/test_phase6b6_reading_batch5.mjs` — **PASS**
14. `qa/test_phase6b7_reading_final.mjs` — **PASS**
15. `qa/test_data_cache_update.mjs` — **PASS**
16. `qa/test_storage_integrity.mjs` — **PASS**
17. `qa/test_p0.mjs` — **PASS**
18. `qa/test_p1a.mjs` — **PASS**
19. `qa/test_p1b.mjs` — **PASS**
20. `qa/test_finalization.mjs` — **PASS**
21. `qa/test_quality_corrections.mjs` — **PASS**
22. `qa/test_master_task.mjs` — **PASS**
23. `qa/test_flashcard_learning_flow.mjs` — **PASS**
24. `qa/test_srs_classification.mjs` — **PASS**
25. `qa/test_global_loading_and_interaction_lock.mjs` — **PASS**
26. `qa/test_hardening_phase.mjs` — **PASS**
27. `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` — **PASS**
28. `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` — **PASS**

## 10. Complete 140-Record Ledger (Wave A)

| # | ID | Shard | Grp | Decision | Old UK | New UK | Old US | New US | Source / Note |
| ---: | :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `absenteeism-n` | `A.json` | D | **CORRECTED** | `/ˌæb.sən.ˈti.ɪ.zəm/` | `/ˌæb.sənˈtiː.ɪ.zəm/` | `/ˌæb.sən.ˈti.ɪ.zəm/` | `/ˌæb.sənˈtiː.ɪ.zəm/` | n (2026-12-30) |
| 2 | `accessibility-n` | `A.json` | C | **CORRECTED** | `/ˌæk.se.sə.ˈbɪ.lɪ.ti/` | `/əkˌses.əˈbɪl.ə.ti/` | `/ˌæk.se.sə.ˈbɪ.lɪ.ti/` | `/əkˌses.əˈbɪl.ə.t̬i/` | n (2026-12-30) |
| 3 | `accessible-adj` | `A.json` | D | **CORRECTED** | `/æk.ˈse.sə.bəl/` | `/əkˈses.ə.bəl/` | `/æk.ˈse.sə.bəl/` | `/əkˈses.ə.bəl/` | adj (2026-12-30) |
| 4 | `accident-n` | `A.json` | A | **CORRECTED** | `/ˈæk.sə.dənt/` | `/ˈæk.sɪ.dənt/` | `/ˈæk.sə.dənt/` | `/ˈæk.sə.dənt/` | n (2026-12-30) |
| 5 | `accreditation-n` | `A.json` | A | **CORRECTED** | `/əˌkredəˈteɪʃən/` | `/əˌkred.ɪˈteɪ.ʃən/` | `/əˌkredəˈteɪʃən/` | `/əˌkredəˈteɪʃən/` | n (2026-12-30) |
| 6 | `acquisition-n` | `A.json` | A | **CORRECTED** | `/ˌæk.wəˈzɪʃ.ən/` | `/ˌæk.wɪˈzɪʃ.ən/` | `/ˌæk.wəˈzɪʃ.ən/` | `/ˌæk.wəˈzɪʃ.ən/` | n (2026-12-30) |
| 7 | `activate-v` | `A.json` | A | **CORRECTED** | `/ˈæk.tə.veɪt/` | `/ˈæk.tɪ.veɪt/` | `/ˈæk.tə.veɪt/` | `/ˈæk.tə.veɪt/` | v (2026-12-30) |
| 8 | `actuarial-adj` | `A.json` | A | **CORRECTED** | `/ˌæk.tʃuˈer.i.əl/` | `/ˌæk.tʃuˈeə.ri.əl/` | `/ˌæk.tʃuˈer.i.əl/` | `/ˌæk.tʃuˈer.i.əl/` | adj (2026-12-30) |
| 9 | `adherence-n` | `A.json` | A | **CORRECTED** | `/əd.ˈhɪ.rəns/` | `/ədˈhɪə.rəns/` | `/əd.ˈhɪ.rəns/` | `/əd.ˈhɪ.rəns/` | n (2026-12-30) |
| 10 | `administration-n` | `A.json` | A | **CORRECTED** | `/ədˌmɪn.əˈstreɪ.ʃən/` | `/ədˌmɪn.ɪˈstreɪ.ʃən/` | `/ədˌmɪn.əˈstreɪ.ʃən/` | `/ədˌmɪn.əˈstreɪ.ʃən/` | n (2026-12-30) |
| 11 | `administrative-adj` | `A.json` | C | **CORRECTED** | `/əd.ˈmɪ.nə.ˌstreɪ.tɪv/` | `/ədˈmɪn.ɪ.strə.tɪv/` | `/əd.ˈmɪ.nə.ˌstreɪ.tɪv/` | `/ædˈmɪn.ɪˌstreɪ.t̬ɪv/` | adj (2026-12-30) |
| 12 | `albeit-conj` | `A.json` | C | **CORRECTED** | `/ɔl.ˈbi.ɪt/` | `/ɔːlˈbiː.ɪt/` | `/ɔl.ˈbi.ɪt/` | `/ɑːlˈbiː.ɪt/` | conj (2026-12-30) |
| 13 | `amplify-v` | `A.json` | A | **CORRECTED** | `/ˈæm.plə.faɪ/` | `/ˈæm.plɪ.faɪ/` | `/ˈæm.plə.faɪ/` | `/ˈæm.plə.faɪ/` | v (2026-12-30) |
| 14 | `analyze-v` | `A.json` | D | **CORRECTED** | `/ˈæ.nə.ˌlaɪz/` | `/ˈæn.əl.aɪz/` | `/ˈæ.nə.ˌlaɪz/` | `/ˈæn.əl.aɪz/` | v (2026-12-30) |
| 15 | `annex-n` | `A.json` | D | **CORRECTED** | `/ˈæn.eks/` | `/ˈæn.ɪks/` | `/ˈæn.eks/` | `/ˈæn.ɪks/` | n (2026-12-30) |
| 16 | `anticipate-v` | `A.json` | C | **CORRECTED** | `/æn.ˈtɪ.sə.ˌpeɪt/` | `/ænˈtɪs.ɪ.peɪt/` | `/æn.ˈtɪ.sə.ˌpeɪt/` | `/ænˈtɪs.ə.peɪt/` | v (2026-12-30) |
| 17 | `apparatus-n` | `A.json` | C | **CORRECTED** | `/ˌæp.əˈræt.əs/` | `/ˌæp.əˈreɪ.təs/` | `/ˌæp.əˈræt.əs/` | `/ˌæp.əˈræt̬.əs/` | n (2026-12-30) |
| 18 | `apparent-adj` | `A.json` | A | **CORRECTED** | `/ə.ˈpe.rənt/` | `/əˈpær.ənt/` | `/ə.ˈpe.rənt/` | `/ə.ˈpe.rənt/` | adj (2026-12-30) |
| 19 | `applaud-v` | `A.json` | B | **CORRECTED** | `/əˈplɔːd/` | `/əˈplɔːd/` | `/əˈplɔːd/` | `/əˈplɑːd/` | v (2026-12-30) |
| 20 | `applicant-n` | `A.json` | A | **CORRECTED** | `/ˈæp.lə.kənt/` | `/ˈæp.lɪ.kənt/` | `/ˈæp.lə.kənt/` | `/ˈæp.lə.kənt/` | n (2026-12-30) |
| 21 | `application-n` | `A.json` | A | **CORRECTED** | `/ˌæp.ləˈkeɪ.ʃən/` | `/ˌæp.lɪˈkeɪ.ʃən/` | `/ˌæp.ləˈkeɪ.ʃən/` | `/ˌæp.ləˈkeɪ.ʃən/` | n (2026-12-30) |
| 22 | `apprenticeship-n` | `A.json` | C | **CORRECTED** | `/ə.ˈpren.təs.ˌʃɪp/` | `/əˈpren.tɪs.ʃɪp/` | `/ə.ˈpren.təs.ˌʃɪp/` | `/əˈpren.t̬ɪs.ʃɪp/` | n (2026-12-30) |
| 23 | `asbestos-n` | `A.json` | C | **CORRECTED** | `/æsˈbes.təs/` | `/æsˈbes.tɒs/` | `/æsˈbes.təs/` | `/æsˈbes.tɑːs/` | n (2026-12-30) |
| 24 | `assimilate-v` | `A.json` | A | **CORRECTED** | `/əˈsɪm.ə.leɪt/` | `/əˈsɪm.ɪ.leɪt/` | `/əˈsɪm.ə.leɪt/` | `/əˈsɪm.ə.leɪt/` | v (2026-12-30) |
| 25 | `augment-v` | `A.json` | B | **CORRECTED** | `/ɔːɡˈment/` | `/ɔːɡˈment/` | `/ɔːɡˈment/` | `/ɑːɡˈment/` | v (2026-12-30) |
| 26 | `authentic-adj` | `A.json` | B | **CORRECTED** | `/ɔːˈθen.tɪk/` | `/ɔːˈθen.tɪk/` | `/ɔːˈθen.tɪk/` | `/ɑːˈθen.t̬ɪk/` | adj (2026-12-30) |
| 27 | `authenticate-v` | `A.json` | B | **CORRECTED** | `/ɔːˈθen.tɪ.keɪt/` | `/ɔːˈθen.tɪ.keɪt/` | `/ɔːˈθen.tɪ.keɪt/` | `/ɑːˈθen.t̬ə.keɪt/` | v (2026-12-30) |
| 28 | `authentication-n` | `A.json` | C | **CORRECTED** | `/ɔ.ˌθen.tə.ˈkeɪ.ʃən/` | `/ɔːˌθen.tɪˈkeɪ.ʃən/` | `/ɔ.ˌθen.tə.ˈkeɪ.ʃən/` | `/ɑːˌθen.t̬əˈkeɪ.ʃən/` | n (2026-12-30) |
| 29 | `automate-v` | `A.json` | B | **CORRECTED** | `/ˈɔː.tə.meɪt/` | `/ˈɔː.tə.meɪt/` | `/ˈɔː.tə.meɪt/` | `/ˈɑː.t̬ə.meɪt/` | v (2026-12-30) |
| 30 | `automated-adj` | `A.json` | C | **CORRECTED** | `/ˈɔ.tə.ˌmeɪ.tɪd/` | `/ˈɔː.tə.meɪ.tɪd/` | `/ˈɔ.tə.ˌmeɪ.tɪd/` | `/ˈɑː.t̬ə.meɪ.t̬ɪd/` | adj (2026-12-30) |
| 31 | `backup-n` | `B.json` | D | **CORRECTED** | `/ˈbæ.ˌkʌp/` | `/ˈbæk.ʌp/` | `/ˈbæ.ˌkʌp/` | `/ˈbæk.ʌp/` | n (2026-12-30) |
| 32 | `beneficial-adj` | `B.json` | A | **CORRECTED** | `/ˌbe.nə.ˈfɪ.ʃəl/` | `/ˌben.ɪˈfɪʃ.əl/` | `/ˌbe.nə.ˈfɪ.ʃəl/` | `/ˌbe.nə.ˈfɪ.ʃəl/` | adj (2026-12-30) |
| 33 | `benefit-nv` | `B.json` | A | **CORRECTED** | `/ˈben.ə.fɪt/` | `/ˈben.ɪ.fɪt/` | `/ˈben.ə.fɪt/` | `/ˈben.ə.fɪt/` | n (2026-12-30) |
| 34 | `bilateral-adj` | `B.json` | B | **CORRECTED** | `/ˌbaɪˈlæt.ər.əl/` | `/ˌbaɪˈlæt.ər.əl/` | `/ˌbaɪˈlæt.ər.əl/` | `/ˌbaɪˈlæt̬.ɚ.əl/` | adj (2026-12-30) |
| 35 | `bounty-n` | `B.json` | B | **CORRECTED** | `/ˈbaʊn.ti/` | `/ˈbaʊn.ti/` | `/ˈbaʊn.ti/` | `/ˈbaʊn.t̬i/` | n (2026-12-30) |
| 36 | `breach-nv` | `B.json` | D | **CORRECTED** | `/britʃ/` | `/briːtʃ/` | `/britʃ/` | `/briːtʃ/` | n (2026-12-30) |
| 37 | `breakdown-n` | `B.json` | D | **CORRECTED** | `/ˈbreɪk.ˌdaʊn/` | `/ˈbreɪk.daʊn/` | `/ˈbreɪk.ˌdaʊn/` | `/ˈbreɪk.daʊn/` | n (2026-12-30) |
| 38 | `brevity-n` | `B.json` | B | **CORRECTED** | `/ˈbrev.ə.ti/` | `/ˈbrev.ə.ti/` | `/ˈbrev.ə.ti/` | `/ˈbrev.ə.t̬i/` | n (2026-12-30) |
| 39 | `briefing-n` | `B.json` | D | **CORRECTED** | `/ˈbri.fɪŋ/` | `/ˈbriː.fɪŋ/` | `/ˈbri.fɪŋ/` | `/ˈbriː.fɪŋ/` | n (2026-12-30) |
| 40 | `bullish-adj` | `B.json` | D | **CORRECTED** | `/ˈbʊl.ɪʃ/` | `/ˈbʊl.iʃ/` | `/ˈbʊl.ɪʃ/` | `/ˈbʊl.iʃ/` | adj (2026-12-30) |
| 41 | `bylaw-n` | `B.json` | B | **CORRECTED** | `/ˈbaɪ.lɔː/` | `/ˈbaɪ.lɔː/` | `/ˈbaɪ.lɔː/` | `/ˈbaɪ.lɑː/` | n (2026-12-30) |
| 42 | `calamity-n` | `C.json` | B | **CORRECTED** | `/kəˈlæm.ə.ti/` | `/kəˈlæm.ə.ti/` | `/kəˈlæm.ə.ti/` | `/kəˈlæm.ə.t̬i/` | n (2026-12-30) |
| 43 | `calibrate-v` | `C.json` | C | **CORRECTED** | `/ˈkæl.əˌbreɪt/` | `/ˈkæl.ɪ.breɪt/` | `/ˈkæl.əˌbreɪt/` | `/ˈkæl.ə.breɪt/` | v (2026-12-30) |
| 44 | `calibration-n` | `C.json` | A | **CORRECTED** | `/ˌkæl.əˈbreɪ.ʃən/` | `/ˌkæl.ɪˈbreɪ.ʃən/` | `/ˌkæl.əˈbreɪ.ʃən/` | `/ˌkæl.əˈbreɪ.ʃən/` | n (2026-12-30) |
| 45 | `cancellation-n` | `C.json` | D | **CORRECTED** | `/ˌkæn.sə.ˈleɪ.ʃən/` | `/ˌkæn.səlˈeɪ.ʃən/` | `/ˌkæn.sə.ˈleɪ.ʃən/` | `/ˌkæn.səlˈeɪ.ʃən/` | n (2026-12-30) |
| 46 | `catalyst-n` | `C.json` | B | **CORRECTED** | `/ˈkæt.əl.ɪst/` | `/ˈkæt.əl.ɪst/` | `/ˈkæt.əl.ɪst/` | `/ˈkæt̬.əl.ɪst/` | n (2026-12-30) |
| 47 | `cause-v` | `C.json` | B | **CORRECTED** | `/kɔːz/` | `/kɔːz/` | `/kɔːz/` | `/kɑːz/` | n (2026-12-30) |
| 48 | `cautious-adj` | `C.json` | B | **CORRECTED** | `/ˈkɔː.ʃəs/` | `/ˈkɔː.ʃəs/` | `/ˈkɔː.ʃəs/` | `/ˈkɑː.ʃəs/` | adj (2026-12-30) |
| 49 | `cease-v` | `C.json` | D | **CORRECTED** | `/sis/` | `/siːs/` | `/sis/` | `/siːs/` | v (2026-12-30) |
| 50 | `cessation-n` | `C.json` | D | **CORRECTED** | `/seˈseɪ.ʃən/` | `/sesˈeɪ.ʃən/` | `/seˈseɪ.ʃən/` | `/sesˈeɪ.ʃən/` | n (2026-12-30) |
| 51 | `challenging-adj` | `C.json` | D | **CORRECTED** | `/ˈtʃæ.lən.dʒɪŋ/` | `/ˈtʃæl.ɪn.dʒɪŋ/` | `/ˈtʃæ.lən.dʒɪŋ/` | `/ˈtʃæl.ɪn.dʒɪŋ/` | adj (2026-12-30) |
| 52 | `clarify-v` | `C.json` | A | **CORRECTED** | `/ˈkler.ə.faɪ/` | `/ˈklær.ɪ.faɪ/` | `/ˈkler.ə.faɪ/` | `/ˈkler.ə.faɪ/` | v (2026-12-30) |
| 53 | `clause-n` | `C.json` | C | **CORRECTED** | `/klɔz/` | `/klɔːz/` | `/klɔz/` | `/klɑːz/` | n (2026-12-30) |
| 54 | `clearance-n` | `C.json` | A | **CORRECTED** | `/ˈklɪ.rəns/` | `/ˈklɪə.rəns/` | `/ˈklɪ.rəns/` | `/ˈklɪ.rəns/` | n (2026-12-30) |
| 55 | `clientele-n` | `C.json` | C | **CORRECTED** | `/ˌklaɪ.ən.ˈtel/` | `/ˌkliː.ɒnˈtel/` | `/ˌklaɪ.ən.ˈtel/` | `/ˌkliː.ɑːnˈtel/` | n (2026-12-30) |
| 56 | `collaborative-adj` | `C.json` | B | **CORRECTED** | `/kəˈlæb.ə.rə.tɪv/` | `/kəˈlæb.ə.rə.tɪv/` | `/kəˈlæb.ə.rə.tɪv/` | `/kəˈlæb.ɚ.ə.t̬ɪv/` | adj (2026-12-30) |
| 57 | `communal-adj` | `C.json` | C | **CORRECTED** | `/kəˈmjuː.nəl/` | `/ˈkɒm.jə.nəl/` | `/kəˈmjuː.nəl/` | `/ˈkɑː.mjə.nəl/` | adj (2026-12-30) |
| 58 | `communicate-v` | `C.json` | A | **CORRECTED** | `/kəˈmjuː.nə.keɪt/` | `/kəˈmjuː.nɪ.keɪt/` | `/kəˈmjuː.nə.keɪt/` | `/kəˈmjuː.nə.keɪt/` | v (2026-12-30) |
| 59 | `completion-n` | `C.json` | D | **CORRECTED** | `/kəm.ˈpli.ʃən/` | `/kəmˈpliː.ʃən/` | `/kəm.ˈpli.ʃən/` | `/kəmˈpliː.ʃən/` | n (2026-12-30) |
| 60 | `consecutive-adj` | `C.json` | B | **CORRECTED** | `/kən.ˈsek.jə.tɪv/` | `/kən.ˈsek.jə.tɪv/` | `/kən.ˈsek.jə.tɪv/` | `/kənˈsek.jə.t̬ɪv/` | adj (2026-12-30) |
| 61 | `consignee-n` | `C.json` | C | **CORRECTED** | `/kənˈsaɪ.niː/` | `/ˌkɒn.saɪˈniː/` | `/kənˈsaɪ.niː/` | `/ˌkɑːn.saɪˈniː/` | n (2026-12-30) |
| 62 | `consumable-n` | `C.json` | C | **CORRECTED** | `/kən.ˈsu.mə.bəl/` | `/kənˈsjuː.mə.bəl/` | `/kən.ˈsu.mə.bəl/` | `/kənˈsuː.mə.bəl/` | n (2026-12-30) |
| 63 | `contaminate-v` | `C.json` | C | **CORRECTED** | `/kənˈtæm.əˌneɪt/` | `/kənˈtæm.ɪ.neɪt/` | `/kənˈtæm.əˌneɪt/` | `/kənˈtæm.ə.neɪt/` | v (2026-12-30) |
| 64 | `contamination-n` | `C.json` | A | **CORRECTED** | `/kənˌtæm.əˈneɪ.ʃən/` | `/kənˌtæm.ɪˈneɪ.ʃən/` | `/kənˌtæm.əˈneɪ.ʃən/` | `/kənˌtæm.əˈneɪ.ʃən/` | n (2026-12-30) |
| 65 | `contribute-v` | `C.json` | D | **CORRECTED** | `/kən.ˈtrɪb.jut/` | `/kənˈtrɪb.juːt/` | `/kən.ˈtrɪb.jut/` | `/kənˈtrɪb.juːt/` | v (2026-12-30) |
| 66 | `convenience-n` | `C.json` | D | **CORRECTED** | `/kən.ˈvin.jəns/` | `/kənˈviː.ni.əns/` | `/kən.ˈvin.jəns/` | `/kənˈviː.ni.əns/` | n (2026-12-30) |
| 67 | `cooling-n` | `C.json` | D | **HOLD** | `/ˈku.lɪŋ/` | `/ˈku.lɪŋ/` | `/ˈku.lɪŋ/` | `/ˈku.lɪŋ/` | HOLD: Cambridge Dictionary lists cooling under adjective headword only (no standalone noun entry matching cooling-n POS). |
| 68 | `cruise-n` | `C.json` | D | **CORRECTED** | `/kruz/` | `/kruːz/` | `/kruz/` | `/kruːz/` | n (2026-12-30) |
| 69 | `cumulative-adj` | `C.json` | B | **CORRECTED** | `/ˈkjuː.mjə.lə.tɪv/` | `/ˈkjuː.mjə.lə.tɪv/` | `/ˈkjuː.mjə.lə.tɪv/` | `/ˈkjuː.mjə.lə.t̬ɪv/` | adj (2026-12-30) |
| 70 | `customization-n` | `C.json` | A | **CORRECTED** | `/ˌkʌs.tə.məˈzeɪ.ʃən/` | `/ˌkʌs.tə.maɪˈzeɪ.ʃən/` | `/ˌkʌs.tə.məˈzeɪ.ʃən/` | `/ˌkʌs.tə.məˈzeɪ.ʃən/` | n (2026-12-30) |
| 71 | `decontamination-n` | `D.json` | A | **CORRECTED** | `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | `/ˌdiː.kən.tæm.ɪˈneɪ.ʃən/` | `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | n (2026-12-30) |
| 72 | `dedicate-v` | `D.json` | C | **CORRECTED** | `/ˈde.də.ˌkeɪt/` | `/ˈded.ɪ.keɪt/` | `/ˈde.də.ˌkeɪt/` | `/ˈded.ə.keɪt/` | v (2026-12-30) |
| 73 | `deficit-n` | `D.json` | C | **CORRECTED** | `/ˈde.fə.sət/` | `/ˈdef.ɪ.sɪt/` | `/ˈde.fə.sət/` | `/ˈdef.ə.sɪt/` | n (2026-12-30) |
| 74 | `definitive-adj` | `D.json` | C | **CORRECTED** | `/dɪˈfɪn.ə.tɪv/` | `/dɪˈfɪn.ɪ.tɪv/` | `/dɪˈfɪn.ə.tɪv/` | `/dɪˈfɪn.ə.t̬ɪv/` | adj (2026-12-30) |
| 75 | `delegation-n` | `D.json` | A | **CORRECTED** | `/ˌde.lə.ˈɡeɪ.ʃən/` | `/ˌdel.ɪˈɡeɪ.ʃən/` | `/ˌde.lə.ˈɡeɪ.ʃən/` | `/ˌde.lə.ˈɡeɪ.ʃən/` | n (2026-12-30) |
| 76 | `deliberate-adj` | `D.json` | B | **CORRECTED** | `/dɪˈlɪb.ər.ət/` | `/dɪˈlɪb.ər.ət/` | `/dɪˈlɪb.ər.ət/` | `/dɪˈlɪb.ɚ.ət/` | adj (2026-12-30) |
| 77 | `delicate-adj` | `D.json` | B | **CORRECTED** | `/ˈdel.ɪ.kət/` | `/ˈdel.ɪ.kət/` | `/ˈdel.ɪ.kət/` | `/ˈdel.ə.kət/` | adj (2026-12-30) |
| 78 | `depreciation-n` | `D.json` | D | **CORRECTED** | `/dɪ.ˌpri.ʃi.ˈeɪ.ʃən/` | `/dɪˌpriː.ʃiˈeɪ.ʃən/` | `/dɪ.ˌpri.ʃi.ˈeɪ.ʃən/` | `/dɪˌpriː.ʃiˈeɪ.ʃən/` | n (2026-12-30) |
| 79 | `deputy-n` | `D.json` | B | **CORRECTED** | `/ˈdep.jə.ti/` | `/ˈdep.jə.ti/` | `/ˈdep.jə.ti/` | `/ˈdep.jə.t̬i/` | n (2026-12-30) |
| 80 | `desirable-adj` | `D.json` | A | **CORRECTED** | `/dɪˈzaɪr.ə.bəl/` | `/dɪˈzaɪə.rə.bəl/` | `/dɪˈzaɪr.ə.bəl/` | `/dɪˈzaɪr.ə.bəl/` | adj (2026-12-30) |
| 81 | `destination-n` | `D.json` | A | **CORRECTED** | `/ˌdes.təˈneɪ.ʃən/` | `/ˌdes.tɪˈneɪ.ʃən/` | `/ˌdes.təˈneɪ.ʃən/` | `/ˌdes.təˈneɪ.ʃən/` | n (2026-12-30) |
| 82 | `deteriorate-v` | `D.json` | A | **CORRECTED** | `/dɪˈtɪr.i.ə.reɪt/` | `/dɪˈtɪə.ri.ə.reɪt/` | `/dɪˈtɪr.i.ə.reɪt/` | `/dɪˈtɪr.i.ə.reɪt/` | v (2026-12-30) |
| 83 | `detrimental-adj` | `D.json` | B | **CORRECTED** | `/ˌdet.rɪˈmen.təl/` | `/ˌdet.rɪˈmen.təl/` | `/ˌdet.rɪˈmen.təl/` | `/ˌdet.rəˈmen.t̬əl/` | adj (2026-12-30) |
| 84 | `diligent-adj` | `D.json` | A | **CORRECTED** | `/ˈdɪl.ə.dʒənt/` | `/ˈdɪl.ɪ.dʒənt/` | `/ˈdɪl.ə.dʒənt/` | `/ˈdɪl.ə.dʒənt/` | adj (2026-12-30) |
| 85 | `diligently-adv` | `D.json` | A | **CORRECTED** | `/ˈdɪl.ə.dʒənt.li/` | `/ˈdɪl.ɪ.dʒənt.li/` | `/ˈdɪl.ə.dʒənt.li/` | `/ˈdɪl.ə.dʒənt.li/` | v (2026-12-30) |
| 86 | `dining-n` | `D.json` | D | **HOLD** | `/ˈdaɪ.nɪŋ/` | `/ˈdaɪ.nɪŋ/` | `/ˈdaɪ.nɪŋ/` | `/ˈdaɪ.nɪŋ/` | HOLD: Phase 16C evidence matched verb lemma dine (/daɪn/) rather than headword dining. |
| 87 | `direct-debit-n` | `D.json` | A | **CORRECTED** | `/ˌdɪ.rekt ˈdeb.ɪt/` | `/ˌdaɪ.rekt ˈdeb.ɪt/` | `/ˌdɪ.rekt ˈdeb.ɪt/` | `/ˌdɪ.rekt ˈdeb.ɪt/` | n (2026-12-30) |
| 88 | `discriminate-v` | `D.json` | A | **CORRECTED** | `/dɪˈskrɪm.ə.neɪt/` | `/dɪˈskrɪm.ɪ.neɪt/` | `/dɪˈskrɪm.ə.neɪt/` | `/dɪˈskrɪm.ə.neɪt/` | v (2026-12-30) |
| 89 | `discrimination-n` | `D.json` | A | **CORRECTED** | `/dɪ.ˌskrɪ.mə.ˈneɪ.ʃən/` | `/dɪˌskrɪm.ɪˈneɪ.ʃən/` | `/dɪ.ˌskrɪ.mə.ˈneɪ.ʃən/` | `/dɪ.ˌskrɪ.mə.ˈneɪ.ʃən/` | n (2026-12-30) |
| 90 | `dispatching-n` | `D.json` | D | **HOLD** | `/dɪ.ˈspæ.tʃɪŋ/` | `/dɪ.ˈspæ.tʃɪŋ/` | `/dɪ.ˈspæ.tʃɪŋ/` | `/dɪ.ˈspæ.tʃɪŋ/` | HOLD: Phase 16C evidence matched verb lemma dispatch (/dɪˈspætʃ/) rather than headword dispatching. |
| 91 | `dispute-nv` | `D.json` | D | **CORRECTED** | `/dɪ.ˈspjut/` | `/dɪˈspjuːt/` | `/dɪ.ˈspjut/` | `/dɪˈspjuːt/` | n (2026-12-30) |
| 92 | `dissatisfied-adj` | `D.json` | C | **CORRECTED** | `/dɪ.ˈsæ.təs.ˌfaɪd/` | `/ˌdɪsˈsæt.ɪs.faɪd/` | `/dɪ.ˈsæ.təs.ˌfaɪd/` | `/ˌdɪsˈsæt̬.əs.faɪd/` | adj (2026-12-30) |
| 93 | `disseminate-v` | `D.json` | A | **CORRECTED** | `/dɪˈsem.ə.neɪt/` | `/dɪˈsem.ɪ.neɪt/` | `/dɪˈsem.ə.neɪt/` | `/dɪˈsem.ə.neɪt/` | v (2026-12-30) |
| 94 | `distribute-v` | `D.json` | D | **CORRECTED** | `/dɪ.ˈstrɪb.jut/` | `/dɪˈstrɪb.juːt/` | `/dɪ.ˈstrɪb.jut/` | `/dɪˈstrɪb.juːt/` | v (2026-12-30) |
| 95 | `downtime-n` | `D.json` | D | **CORRECTED** | `/ˈdaʊn.ˌtaɪm/` | `/ˈdaʊn.taɪm/` | `/ˈdaʊn.ˌtaɪm/` | `/ˈdaʊn.taɪm/` | noun (2026-12-30) |
| 96 | `durable-adj` | `D.json` | A | **CORRECTED** | `/ˈdʊ.rə.bəl/` | `/ˈdʒʊə.rə.bəl/` | `/ˈdʊ.rə.bəl/` | `/ˈdʊ.rə.bəl/` | adjective (2026-12-30) |
| 97 | `empirical-adj` | `E.json` | B | **CORRECTED** | `/ɪmˈpɪr.ɪ.kəl/` | `/ɪmˈpɪr.ɪ.kəl/` | `/ɪmˈpɪr.ɪ.kəl/` | `/emˈpɪr.ɪ.kəl/` | adjective (2026-12-30) |
| 98 | `experience-v` | `E.json` | A | **CORRECTED** | `/ɪkˈspɪr.i.əns/` | `/ɪkˈspɪə.ri.əns/` | `/ɪkˈspɪr.i.əns/` | `/ɪkˈspɪr.i.əns/` | noun (2026-12-30) |
| 99 | `faulty-adj` | `F.json` | C | **CORRECTED** | `/ˈfɔl.ti/` | `/ˈfɒl.ti/` | `/ˈfɔl.ti/` | `/ˈfɑːl.t̬i/` | adjective (2026-12-30) |
| 100 | `flooring-n` | `F.json` | D | **CORRECTED** | `/ˈflɔ.rɪŋ/` | `/ˈflɔː.rɪŋ/` | `/ˈflɔ.rɪŋ/` | `/ˈflɔːr.ɪŋ/` | noun (2026-12-30) |
| 101 | `glance-v` | `G.json` | A | **CORRECTED** | `/ɡlæns/` | `/ɡlɑːns/` | `/ɡlæns/` | `/ɡlæns/` | verb (2026-12-30) |
| 102 | `guarantee-nv` | `G.json` | A | **CORRECTED** | `/ˌɡer.ənˈtiː/` | `/ˌɡær.ənˈtiː/` | `/ˌɡer.ənˈtiː/` | `/ˌɡer.ənˈtiː/` | noun (2026-12-30) |
| 103 | `guideline-n` | `G.json` | D | **CORRECTED** | `/ˈɡaɪd.ˌlaɪn/` | `/ˈɡaɪd.laɪn/` | `/ˈɡaɪd.ˌlaɪn/` | `/ˈɡaɪd.laɪn/` | noun (2026-12-30) |
| 104 | `hiring-n` | `H.json` | A | **CORRECTED** | `/ˈhaɪ.rɪŋ/` | `/ˈhaɪə.rɪŋ/` | `/ˈhaɪ.rɪŋ/` | `/ˈhaɪ.rɪŋ/` | noun (2026-12-30) |
| 105 | `illuminate-v` | `I.json` | B | **CORRECTED** | `/ɪˈluː.mɪ.neɪt/` | `/ɪˈluː.mɪ.neɪt/` | `/ɪˈluː.mɪ.neɪt/` | `/ɪˈluː.mə.neɪt/` | verb (2026-12-30) |
| 106 | `installment-n` | `I.json` | C | **CORRECTED** | `/ˌɪn.ˈstɔl.mənt/` | `/ɪnˈstɔːl.mənt/` | `/ˌɪn.ˈstɔl.mənt/` | `/ɪnˈstɑːl.mənt/` | noun (2026-12-30) |
| 107 | `insurance-n` | `I.json` | C | **CORRECTED** | `/ɪnˈʃʊr.əns/` | `/ɪnˈʃɔː.rəns/` | `/ɪnˈʃʊr.əns/` | `/ɪnˈʃɝː.əns/` | noun (2026-12-30) |
| 108 | `interest-rate-n` | `I.json` | C | **CORRECTED** | `/ˈɪn.trəst ˌreɪt/` | `/ˈɪn.trest ˌreɪt/` | `/ˈɪn.trəst ˌreɪt/` | `/ˈɪn.trɪst ˌreɪt/` | noun (2026-12-30) |
| 109 | `janitorial-adj` | `J.json` | D | **CORRECTED** | `/ˌdʒæ.nɪ.ˈtɔ.ri.əl/` | `/dʒæn.ɪˈtɔː.ri.əl/` | `/ˌdʒæ.nɪ.ˈtɔ.ri.əl/` | `/dʒæn.ɪˈtɔː.ri.əl/` | adjective (2026-12-30) |
| 110 | `jurisdiction-n` | `J.json` | A | **CORRECTED** | `/ˌdʒʊr.ɪsˈdɪk.ʃən/` | `/ˌdʒʊə.rɪsˈdɪk.ʃən/` | `/ˌdʒʊr.ɪsˈdɪk.ʃən/` | `/ˌdʒʊr.ɪsˈdɪk.ʃən/` | noun (2026-12-30) |
| 111 | `lawsuit-n` | `L.json` | B | **CORRECTED** | `/ˈlɔː.suːt/` | `/ˈlɔː.suːt/` | `/ˈlɔː.suːt/` | `/ˈlɑː.suːt/` | noun (2026-12-30) |
| 112 | `layoff-n` | `L.json` | C | **CORRECTED** | `/ˈleɪ.ɔːf/` | `/ˈleɪ.ɒf/` | `/ˈleɪ.ɔːf/` | `/ˈleɪ.ɑːf/` | noun (2026-12-30) |
| 113 | `majority-n` | `M.json` | C | **CORRECTED** | `/məˈdʒɔːr.ə.ti/` | `/məˈdʒɒr.ə.ti/` | `/məˈdʒɔːr.ə.ti/` | `/məˈdʒɔː.rə.t̬i/` | noun (2026-12-30) |
| 114 | `material-n` | `M.json` | A | **CORRECTED** | `/məˈtɪr.i.əl/` | `/məˈtɪə.ri.əl/` | `/məˈtɪr.i.əl/` | `/məˈtɪr.i.əl/` | noun (2026-12-30) |
| 115 | `moratorium-n` | `M.json` | C | **CORRECTED** | `/ˌmɔ.rə.ˈtɔ.ri.əm/` | `/ˌmɒr.əˈtɔː.ri.əm/` | `/ˌmɔ.rə.ˈtɔ.ri.əm/` | `/ˌmɔːr.əˈtɔːr.i.əm/` | noun (2026-12-30) |
| 116 | `necessarily-adv` | `N.json` | D | **CORRECTED** | `/ˌne.sə.ˈse.rə.li/` | `/nes.əˈser.əl.i/` | `/ˌne.sə.ˈse.rə.li/` | `/nes.əˈser.əl.i/` | adverb (2026-12-30) |
| 117 | `neutral-adj` | `N.json` | A | **CORRECTED** | `/ˈnuː.trəl/` | `/ˈnjuː.trəl/` | `/ˈnuː.trəl/` | `/ˈnuː.trəl/` | adjective (2026-12-30) |
| 118 | `parallel-adj` | `P.json` | A | **CORRECTED** | `/ˈper.ə.lel/` | `/ˈpær.ə.lel/` | `/ˈper.ə.lel/` | `/ˈper.ə.lel/` | adjective (2026-12-30) |
| 119 | `paramount-adj` | `P.json` | A | **CORRECTED** | `/ˈper.ə.maʊnt/` | `/ˈpær.ə.maʊnt/` | `/ˈper.ə.maʊnt/` | `/ˈper.ə.maʊnt/` | adjective (2026-12-30) |
| 120 | `precaution-n` | `P.json` | C | **CORRECTED** | `/pri.ˈkɔ.ʃən/` | `/prɪˈkɔː.ʃən/` | `/pri.ˈkɔ.ʃən/` | `/prɪˈkɑː.ʃən/` | noun (2026-12-30) |
| 121 | `prerequisite-n` | `P.json` | A | **CORRECTED** | `/ˌpriːˈrek.wə.zɪt/` | `/ˌpriːˈrek.wɪ.zɪt/` | `/ˌpriːˈrek.wə.zɪt/` | `/ˌpriːˈrek.wə.zɪt/` | noun (2026-12-30) |
| 122 | `prioritize-v` | `P.json` | A | **CORRECTED** | `/praɪˈɔːr.ə.taɪz/` | `/praɪˈɒr.ɪ.taɪz/` | `/praɪˈɔːr.ə.taɪz/` | `/praɪˈɔːr.ə.taɪz/` | verb (2026-12-30) |
| 123 | `priority-n` | `P.json` | C | **CORRECTED** | `/praɪ.ˈɔ.rə.ti/` | `/praɪˈɒr.ə.ti/` | `/praɪ.ˈɔ.rə.ti/` | `/praɪˈɔːr.ə.t̬i/` | noun (2026-12-30) |
| 124 | `prolong-v` | `P.json` | C | **CORRECTED** | `/prə.ˈlɔŋ/` | `/prəˈlɒŋ/` | `/prə.ˈlɔŋ/` | `/prəˈlɑːŋ/` | verb (2026-12-30) |
| 125 | `prolonged-adj` | `P.json` | C | **CORRECTED** | `/prə.ˈlɔŋd/` | `/prəˈlɒŋd/` | `/prə.ˈlɔŋd/` | `/prəˈlɑːŋd/` | adjective (2026-12-30) |
| 126 | `renew-v` | `R.json` | C | **CORRECTED** | `/rɪ.ˈnu/` | `/rɪˈnjuː/` | `/rɪ.ˈnu/` | `/rɪˈnuː/` | verb (2026-12-30) |
| 127 | `renewal-n` | `R.json` | C | **CORRECTED** | `/rɪ.ˈnu.əl/` | `/rɪˈnjuː.əl/` | `/rɪ.ˈnu.əl/` | `/rɪˈnuː.əl/` | noun (2026-12-30) |
| 128 | `reschedule-v` | `R.json` | C | **CORRECTED** | `/ri.ˈske.dʒul/` | `/ˌriːˈʃedʒ.uːl/` | `/ri.ˈske.dʒul/` | `/ˌriːˈskedʒ.uːl/` | verb (2026-12-30) |
| 129 | `resolution-n` | `R.json` | D | **CORRECTED** | `/ˌre.zə.ˈlu.ʃən/` | `/ˌrez.əˈluː.ʃən/` | `/ˌre.zə.ˈlu.ʃən/` | `/ˌrez.əˈluː.ʃən/` | noun (2026-12-30) |
| 130 | `security-n` | `S.json` | C | **CORRECTED** | `/sɪk.ˈjʊ.rə.ti/` | `/sɪˈkjʊə.rə.ti/` | `/sɪk.ˈjʊ.rə.ti/` | `/səˈkjʊr.ə.t̬i/` | noun (2026-12-30) |
| 131 | `staffing-n` | `S.json` | A | **CORRECTED** | `/ˈstæf.ɪŋ/` | `/ˈstɑː.fɪŋ/` | `/ˈstæf.ɪŋ/` | `/ˈstæf.ɪŋ/` | adjective (2026-12-30) |
| 132 | `tariff-n` | `T.json` | A | **CORRECTED** | `/ˈter.ɪf/` | `/ˈtær.ɪf/` | `/ˈter.ɪf/` | `/ˈter.ɪf/` | noun (2026-12-30) |
| 133 | `transparency-n` | `T.json` | A | **CORRECTED** | `/trænˈsperənsi/` | `/trænˈspær.ən.si/` | `/trænˈsperənsi/` | `/trænˈsperənsi/` | noun (2026-12-30) |
| 134 | `variable-adj` | `V.json` | A | **CORRECTED** | `/ˈver.i.ə.bəl/` | `/ˈveə.ri.ə.bəl/` | `/ˈver.i.ə.bəl/` | `/ˈver.i.ə.bəl/` | adjective (2026-12-30) |
| 135 | `various-adj` | `V.json` | A | **CORRECTED** | `/ˈver.i.əs/` | `/ˈveə.ri.əs/` | `/ˈver.i.əs/` | `/ˈver.i.əs/` | adjective (2026-12-30) |
| 136 | `verifiable-adj` | `V.json` | C | **CORRECTED** | `/ˈve.rə.ˌfaɪ.ə.bəl/` | `/ˈver.ɪ.faɪ.ə.bəl/` | `/ˈve.rə.ˌfaɪ.ə.bəl/` | `/ˌver.əˈfaɪ.ə.bəl/` | adjective (2026-12-30) |
| 137 | `verification-n` | `V.json` | A | **CORRECTED** | `/ˌve.rə.fə.ˈkeɪ.ʃən/` | `/ˌver.ɪ.fɪˈkeɪ.ʃən/` | `/ˌve.rə.fə.ˈkeɪ.ʃən/` | `/ˌve.rə.fə.ˈkeɪ.ʃən/` | noun (2026-12-30) |
| 138 | `verify-v` | `V.json` | A | **CORRECTED** | `/ˈver.ə.faɪ/` | `/ˈver.ɪ.faɪ/` | `/ˈver.ə.faɪ/` | `/ˈver.ə.faɪ/` | verb (2026-12-30) |
| 139 | `warrant-v` | `W.json` | A | **CORRECTED** | `/ˈwɔːr.ənt/` | `/ˈwɒr.ənt/` | `/ˈwɔːr.ənt/` | `/ˈwɔːr.ənt/` | verb (2026-12-30) |
| 140 | `wiring-n` | `W.json` | A | **CORRECTED** | `/ˈwaɪ.rɪŋ/` | `/ˈwaɪə.rɪŋ/` | `/ˈwaɪ.rɪŋ/` | `/ˈwaɪ.rɪŋ/` | noun (2026-12-30) |

## 11. Governance & Next Step

- Local Git: `LOCAL_GIT_UNAVAILABLE`
- CI / GitHub Pages Deploy / Release: `NOT_EXECUTED`
- Wave B, Wave C, and source-conflict reviews were **not** started. Awaiting owner authorization.
