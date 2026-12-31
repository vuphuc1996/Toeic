# PHASE 6C.3.8.16E — WAVE B: 158 SUSPICIOUS IPA CANDIDATES

## 1. Executive Summary

- **Phase:** `6C.3.8.16E` (Wave B — Controlled Source Verification & Conditional Implementation)
- **Status:** **`PARTIAL_WITH_SOURCE_HOLDS`**
- **Date:** `2026-12-30`
- **Reconciliation:** **`51 CORRECTED + 84 VERIFIED_NO_CHANGE + 23 HOLD = 158`**
  - `HOLD_SOURCE_CONFLICT`: `6` (5 multi-POS heteronyms + `succession-planning-n`)
  - `HOLD_NO_DIRECT_SOURCE`: `17` (12 Cambridge homepage redirects + 1 collocation page + 3 CBED-no-IPA + 1 CBED UK-only)
  - `HOLD_POS_LEMMA_MISMATCH`: `0` | `HOLD_RATE_LIMITED`: `0`
- **Individual IPA Field Changes:** **`95`** (`47` UK + `48` US; `3` UK-only, `4` US-only, `44` both fields)
- **Source Coverage:** Cambridge `158/158` queried (`146` HTTP 200 entries, `12` redirected home, **`0` HTTP 429**); Oxford secondary cross-check `20` queried (`4` HTTP 200 matches, `16` HTTP 404)
- **Remaining Byte-Identical UK/US:** `1,208` across all `2,454` records (down from `1,238`; `30` turned distinct, `21` corrected staying identical); `791` inside the Phase 16C `933` cohort (down from `821`)
- **Shards Modified:** `15` modified (`D, E, F, H, I, J, L, M, N, P, R, S, T, U, V`), `11` unmodified (`A, B, C, G, K, O, Q, W, X, Y, Z`)
- **Out-of-Scope / Non-IPA Changes:** `0` / `0`
- **Verification:** `npm run build` **PASS**, `npm run lint` **PASS** (`0` warnings, `0` errors), `verify_data_integrity.mjs` **PASS (`91/91`)**, **`28/28` QA suites PASS**
- **Service Worker:** `toeic-workspace-shell-v2.96.18-r27` (unchanged) | **Git / CI / Pages / Release:** `LOCAL_GIT_UNAVAILABLE` / `NOT_EXECUTED` / `NOT_EXECUTED` / `NOT_EXECUTED`

## 2. Exact 158-ID Allowlist Reconciliation

- Source list: `idsByClassification.SUSPICIOUS_POSSIBLE_COPY` (`158` unique IDs; exact 1:1 match with `recordLedger933`).
- Disjointness check: **`0` overlaps** with Wave A `140`, Wave A corrected `137`, Wave A HOLD `3`, valid `206`, variant-policy `48`, conflict `41`, unverified `340`, Phase 16B HOLD `11`, Phase 16B VNC `3`, Phase 16A corrected `16`, and mandatory holds.
- Policy note: Pure dot-boundary differences (where phonemes, stress, and length marks match Cambridge identically) were kept unchanged and classified `VERIFIED_NO_CHANGE` under the established `DOT_BOUNDARY_ONLY_NORMALIZATION` convention (consistent with Phase 16C `VERIFIED_IDENTICAL_WITH_VARIANT_POLICY` and Phase 16D).

## 3. Summary of Dispositions & Field Changes

| Disposition | Records | Notes |
| :--- | ---: | :--- |
| **`CORRECTED`** | 51 | 3 UK-only, 4 US-only, 44 both UK & US (47 UK + 48 US = **95** field edits) |
| **`VERIFIED_NO_CHANGE`** | 84 | Exact match, dot-boundary-only policy, or Oxford-confirmed (`round-trip-adj`) |
| **`HOLD_SOURCE_CONFLICT`** | 6 | `estimate-nv`, `increase-v`, `refund-v`, `succession-planning-n`, `update-nv`, `upgrade-v` |
| **`HOLD_NO_DIRECT_SOURCE`** | 17 | `invoicing-n`, `lease-agreement-n`, `liquidated-damages-n`, `preventive-maintenance-n`, `roof-inspection-n`, `room-upgrade-n`, `safety-inspection-n`, `seat-assignment-n`, `severance-pay-n`, `shipment-tracking-n`, `shuttle-bus-n`, `site-inspection-n`, `structural-damage-n`, `system-backup-n`, `tax-exemption-n`, `trade-agreement-n`, `ventilation-system-n` |
| **`HOLD_POS_LEMMA_MISMATCH`** | 0 | — |
| **`HOLD_RATE_LIMITED`** | 0 | Zero HTTP 429 encountered (`600ms` sequential pacing) |
| **Total** | **158** | **107** targets not modified |

## 4. Remaining HOLDs Detail (23)

| ID | Disposition | Current UK / US | Rationale |
| :--- | :--- | :--- | :--- |
| `estimate-nv` | `HOLD_SOURCE_CONFLICT` | `/ˈes.tə.mət/` / `/ˈes.tə.mət/` | Multi-POS heteronym with distinct Cambridge noun vs verb pronunciations in a single UK/US phonetic field (consistent with Phase 16C MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD policy). |
| `increase-v` | `HOLD_SOURCE_CONFLICT` | `/ɪnˈkriːs/` / `/ɪnˈkriːs/` | Multi-POS heteronym with distinct Cambridge noun vs verb pronunciations in a single UK/US phonetic field (consistent with Phase 16C MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD policy). |
| `invoicing-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈɪn.ˌvɔɪ.sɪŋ/` / `/ˈɪn.ˌvɔɪ.sɪŋ/` | Cambridge Business English lists UK /ˈɪnvɔɪsɪŋ/ only (no US pronunciation); Oxford returned HTTP 404. Insufficient direct US evidence. |
| `lease-agreement-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈliːs əˌɡriː.mənt/` / `/ˈliːs əˌɡriː.mənt/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `liquidated-damages-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` / `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` | Cambridge lists headword in Business English without IPA; Oxford returned HTTP 404. |
| `preventive-maintenance-n` | `HOLD_NO_DIRECT_SOURCE` | `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` / `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `refund-v` | `HOLD_SOURCE_CONFLICT` | `/ˈriː.fʌnd/` / `/ˈriː.fʌnd/` | Multi-POS heteronym with distinct Cambridge noun vs verb pronunciations in a single UK/US phonetic field (consistent with Phase 16C MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD policy). |
| `roof-inspection-n` | `HOLD_NO_DIRECT_SOURCE` | `/ruːf ɪnˈspek.ʃən/` / `/ruːf ɪnˈspek.ʃən/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `room-upgrade-n` | `HOLD_NO_DIRECT_SOURCE` | `/ruːm ˈʌp.ɡreɪd/` / `/ruːm ˈʌp.ɡreɪd/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `safety-inspection-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈseɪf.ti ɪnˈspek.ʃən/` / `/ˈseɪf.ti ɪnˈspek.ʃən/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `seat-assignment-n` | `HOLD_NO_DIRECT_SOURCE` | `/siːt əˈsaɪn.mənt/` / `/siːt əˈsaɪn.mənt/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `severance-pay-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈsev.ər.əns peɪ/` / `/ˈsev.ər.əns peɪ/` | Cambridge page is a collocation/phrase page with no IPA entry; Oxford returned HTTP 404. |
| `shipment-tracking-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈʃɪp.mənt ˌtræk.ɪŋ/` / `/ˈʃɪp.mənt ˌtræk.ɪŋ/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `shuttle-bus-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈʃʌt.əl bʌs/` / `/ˈʃʌt.əl bʌs/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `site-inspection-n` | `HOLD_NO_DIRECT_SOURCE` | `/saɪt ɪnˈspek.ʃən/` / `/saɪt ɪnˈspek.ʃən/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `structural-damage-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` / `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `succession-planning-n` | `HOLD_SOURCE_CONFLICT` | `/səkˈseʃ.ən ˈplæn.ɪŋ/` / `/səkˈseʃ.ən ˈplæn.ɪŋ/` | Cambridge Business English lists noun headword with no IPA; Oxford shows single primary stress /səkˈseʃn plænɪŋ/ vs runtime double primary stress /səkˈseʃ.ən ˈplæn.ɪŋ/. Kept on HOLD pending stress convention review. |
| `system-backup-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈsɪs.təm ˈbæk.ʌp/` / `/ˈsɪs.təm ˈbæk.ʌp/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `tax-exemption-n` | `HOLD_NO_DIRECT_SOURCE` | `/tæks ɪɡˈzemp.ʃən/` / `/tæks ɪɡˈzemp.ʃən/` | Cambridge lists headword in Business English without IPA; Oxford returned HTTP 404. |
| `trade-agreement-n` | `HOLD_NO_DIRECT_SOURCE` | `/treɪd əˈɡriː.mənt/` / `/treɪd əˈɡriː.mənt/` | Cambridge lists headword in Business English without IPA; Oxford returned HTTP 404. |
| `update-nv` | `HOLD_SOURCE_CONFLICT` | `/ʌpˈdeɪt/` / `/ʌpˈdeɪt/` | Multi-POS heteronym with distinct Cambridge noun vs verb pronunciations in a single UK/US phonetic field (consistent with Phase 16C MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD policy). |
| `upgrade-v` | `HOLD_SOURCE_CONFLICT` | `/ʌpˈɡreɪd/` / `/ʌpˈɡreɪd/` | Multi-POS heteronym with distinct Cambridge noun vs verb pronunciations in a single UK/US phonetic field (consistent with Phase 16C MULTI_POS_HOMOGRAPH_SINGLE_IPA_FIELD policy). |
| `ventilation-system-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` / `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |

## 5. Changed Shards, Manifest & Aggregate Checksums

| Artifact | Old Hash | New Hash |
| :--- | :--- | :--- |
| `data/manifest.json` (SHA-1) | `aeba805483ae16fea20ff8fb29de7d861d14361c` | `6980519505677e46a5a5a6616d33a649c51fdbd1` |
| `data/manifest.json` (SHA-256) | `6e9d6d2df4e32ca7926ef83ec3753129af398815758b302a9a000bda3b16a68b` | `323dd23bea08ae84be67873b949ab6ae769e8d04b4e50ce8c464c38bf6785014` |
| `data/**` 92 files (SHA-256) | `6f50816a8407474d36892581e6dc96e828c34b6ca8b6f27e7e576279e0db299b` | `d83469c677ea321c89396cc9435bb013fb1e51e85dbc895bdcbf8de3c3d62d66` |
| `data/vocabulary` 65 files (SHA-256) | `467e3ca10c2de5d4c70405b5bd70d9345871fbed984f370c105745fcb4a855ad` | `e18d4cf9a2b4b4aeca76c2b0b5aa36c73a5dfbb87bf734c1001683bb2617c5df` |
| `data/vocabulary/P.json` (SHA-1) | `939653194b65aa0d685d28886abdbbd058572701` | `a060dfa72e2ae9d49943ceacb098c1b43af3cc48` |
| `assets/listening` 13 files (SHA-256) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(unchanged)* |

### 5.1 Modified Shards (15)

| Shard | Corrected | Old SHA-1 | New SHA-1 |
| :--- | ---: | :--- | :--- |
| `data/vocabulary/D.json` | 1 | `e42ba8463bf94d0482f83221ee34dfc1ba0681f3` | `7df9e7aa90710c41b9060040d0bc3b791f5bf290` |
| `data/vocabulary/E.json` | 8 | `e91623ac28fac9dd9df806a122306ef4d9054546` | `b9a71def9cf4d8e758cdef103d68a6d09f1504db` |
| `data/vocabulary/F.json` | 4 | `64f411b72f7567a8fadddc4d764e777f61f952c6` | `a3ddea16ebb38691a3b9917e21ba5934a445f80b` |
| `data/vocabulary/H.json` | 1 | `8e7873ec090087efb2cdddce1b19451dc754b3f6` | `769a2389930ea3918706518d6a6f200193b150c1` |
| `data/vocabulary/I.json` | 7 | `614a43176a122c0d8f6c38e55ae00e044d959016` | `f7e5fb4a010d85b1bf5c00d6025f0e69271a3576` |
| `data/vocabulary/J.json` | 1 | `4d24422b12f732a40b650a2ae6cc21033354a9e4` | `c6e4e8faf25f0200d119c33c6c51734095440482` |
| `data/vocabulary/L.json` | 6 | `b3cb078d691bb041f5d0732a9e556ad62200f8b5` | `fc7c781b3d2486352b2d9912eec59ef0559d379e` |
| `data/vocabulary/M.json` | 4 | `d0c1d1695750e5a100234be6f7ac9c8d906a7fcc` | `9e1433b854410668c108cd922a79c0829f7e928c` |
| `data/vocabulary/N.json` | 1 | `7a395b523b9002f3b6ccdc5a8f04ee8e07f558c9` | `049cec1c77d65fef405a496feedb760da246018b` |
| `data/vocabulary/P.json` | 3 | `939653194b65aa0d685d28886abdbbd058572701` | `a060dfa72e2ae9d49943ceacb098c1b43af3cc48` |
| `data/vocabulary/R.json` | 6 | `dbbf3fcefab6908716b2a0f0ed77513181a36bd8` | `700f68a0efa8d16e32307126187f64cef1fb58a1` |
| `data/vocabulary/S.json` | 2 | `5c791beae05a8941a5eef9b6a71a1c11f74fcd3c` | `be19eaf1a752584c285b737714f3194366e2ce4a` |
| `data/vocabulary/T.json` | 2 | `6ae3f4be7ef8e034aa3c1c59af831b09f127fc3e` | `65912ae4d57f4fc7dc18b1289615d6b9c5565946` |
| `data/vocabulary/U.json` | 4 | `de50a03d4bbf2947ae822300452564cd3b13ba6d` | `16a3dd7e14666dc765a932eab0ea8a5a12e879b4` |
| `data/vocabulary/V.json` | 1 | `1b45f02dbc68ed60e989077e5032527634ad7071` | `3b57c98e675afb0daf746d4d5ad2adf6aef02617` |

### 5.2 Unmodified Shards (11)

`A.json`, `B.json`, `C.json`, `G.json`, `K.json`, `O.json`, `Q.json`, `W.json`, `X.json`, `Y.json`, `Z.json`

## 6. Mutable QA Hash Updates (12 Assertions / 11 Files)

Zero historical staging guards were modified.

| File | Line | Old Hash | New Hash | Reason |
| :--- | ---: | :--- | :--- | :--- |
| `qa/verify_data_integrity.mjs` | 12 | `6f50816a8407…` | `d83469c677ea…` | Updated mutable aggregate data/** (92 files) SHA-256 baseline after 15 modified Vocabulary shards and data/manifest.json. |
| `qa/test_phase6a_part5.mjs` | 35 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `467e3ca10c2d…` | `e18d4cf9a2b4…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave B Vocabulary shard edits. |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `aeba805483ae…` | `698051950567…` | Updated mutable current data/manifest.json SHA-1 baseline (historical staging guards untouched). |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `939653194b65…` | `a060dfa72e2a…` | Updated mutable current data/vocabulary/P.json SHA-1 baseline after Wave B P-shard IPA corrections. |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `aeba805483ae…` | `698051950567…` | Updated mutable current data/manifest.json SHA-1 baseline. |

## 7. Prior Work & Protected Baselines

- Dataset invariants: `2454` records, `2454` unique IDs, `2619` senses, `2620` examples, `158/158` multi-sense complete.
- Wave A (6C.3.8.16D): **`137/137`** corrected records (`199` individual field edits) and **`3/3`** HOLDs (`cooling-n`, `dining-n`, `dispatching-n`) preserved.
- Phase 6C.3.8.16A: **`16/16`** IPA fixes and `coerce-v` P0 preserved.
- Phase 6C.3.8.13: **`31/31`** earlier IPA fixes preserved.
- Phase 6C.3.8.16B: **`3/3`** `VERIFIED_NO_CHANGE` (`occur-v`, `deter-v`, `detour-n`) and **`11/11`** unresolved HOLDs preserved.
- Phase 6C.3.8.16C cohorts: **`254/254`** valid no-change, **`41/41`** source-conflict, and **`340/340`** unverified untouched.
- Mandatory holds (`dogmatic-a`, `impromptu-adj`, `per-diem-n`, `perdiem-n`), `date-nv`, runtime JS/CSS/HTML (`0`), `sw.js` (`r27`), learner/SRS/governance (`0`), and all prior reports (`0`) preserved.

## 8. Build, Lint & 28-Suite QA Results

- Dedicated Phase 16E validation: **PASS**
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

## 9. Complete 158-Record Ledger (Wave B)

| # | ID | Shard | Risk Signals | Final Disposition | Old UK / US | Final UK / US | Cambridge / Oxford Summary |
| ---: | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `distribution-n` | `D.json` | `BARE_U_CHECK` | **CORRECTED** | `/ˌdɪstrəˈbjuʃən/` / `/ˌdɪstrəˈbjuʃən/` | `/ˌdɪs.trɪˈbjuː.ʃən/` / `/ˌdɪs.trɪˈbjuː.ʃən/` | cald4 /ˌdɪs.trɪˈbjuː.ʃən/ / /ˌdɪs.trɪˈbjuː.ʃən/ |
| 2 | `efficiently-adv` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪ.ˈfɪ.ʃənt.li/` / `/ɪ.ˈfɪ.ʃənt.li/` | `/ɪ.ˈfɪ.ʃənt.li/` / `/ɪ.ˈfɪ.ʃənt.li/` | cald4 /ɪˈfɪʃ.ənt.li/ / /ɪˈfɪʃ.ənt.li/ |
| 3 | `electrical-adj` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪ.ˈlek.trɪ.kəl/` / `/ɪ.ˈlek.trɪ.kəl/` | `/ɪ.ˈlek.trɪ.kəl/` / `/ɪ.ˈlek.trɪ.kəl/` | cald4 /ɪˈlek.trɪ.kəl/ / /ɪˈlek.trɪ.kəl/ |
| 4 | `electrician-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ɪ.lek.ˈtrɪ.ʃən/` / `/ɪ.lek.ˈtrɪ.ʃən/` | `/ˌel.ɪkˈtrɪʃ.ən/` / `/ɪˌlekˈtrɪʃ.ən/` | cald4 /ˌel.ɪkˈtrɪʃ.ən/ / /ɪˌlekˈtrɪʃ.ən/ |
| 5 | `eligibility-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌe.lɪ.dʒə.ˈbɪ.lɪ.ti/` / `/ˌe.lɪ.dʒə.ˈbɪ.lɪ.ti/` | `/ˌel.ɪ.dʒəˈbɪl.ə.ti/` / `/ˌel.ə.dʒəˈbɪl.ə.t̬i/` | cald4+cbed /ˌel.ɪ.dʒəˈbɪl.ə.ti/ / /ˌel.ə.dʒəˈbɪl.ə.t̬i/; Ox /ˌelɪdʒəˈbɪləti/ / /ˌelɪdʒəˈbɪləti/ |
| 6 | `elimination-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ɪ.ˌlɪ.mə.ˈneɪ.ʃən/` / `/ɪ.ˌlɪ.mə.ˈneɪ.ʃən/` | `/iˌlɪm.ɪˈneɪ.ʃən/` / `/iˌlɪm.əˈneɪ.ʃən/` | cald4 /iˌlɪm.ɪˈneɪ.ʃən/ / /iˌlɪm.əˈneɪ.ʃən/ |
| 7 | `emission-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ɪ.ˈmɪ.ʃən/` / `/ɪ.ˈmɪ.ʃən/` | `/iˈmɪʃ.ən/` / `/iˈmɪʃ.ən/` | cald4 /iˈmɪʃ.ən/ / /iˈmɪʃ.ən/ |
| 8 | `employment-agency-n` | `E.json` | `COMPOUND_OR_HYPHENATED` | **CORRECTED** | `/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/` / `/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/` | `/ɪmˈplɔɪ.mənt ˌeɪ.dʒən.si/` / `/ɪmˈplɔɪ.mənt ˌeɪ.dʒən.si/` | cald4 /ɪmˈplɔɪ.mənt ˌeɪ.dʒən.si/ / /ɪmˈplɔɪ.mənt ˌeɪ.dʒən.si/ |
| 9 | `entitlement-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/en.ˈtaɪ.təl.mənt/` / `/en.ˈtaɪ.təl.mənt/` | `/ɪnˈtaɪ.təl.mənt/` / `/ɪnˈtaɪ.t̬əl.mənt/` | cald4 /ɪnˈtaɪ.təl.mənt/ / /ɪnˈtaɪ.t̬əl.mənt/ |
| 10 | `equivalent-adj` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪ.ˈkwɪ.və.lənt/` / `/ɪ.ˈkwɪ.və.lənt/` | `/ɪ.ˈkwɪ.və.lənt/` / `/ɪ.ˈkwɪ.və.lənt/` | cald4 /ɪˈkwɪv.əl.ənt/ / /ɪˈkwɪv.əl.ənt/ |
| 11 | `escalation-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ˌe.skə.ˈleɪ.ʃən/` / `/ˌe.skə.ˈleɪ.ʃən/` | `/ˌe.skə.ˈleɪ.ʃən/` / `/ˌe.skə.ˈleɪ.ʃən/` | cald4 /ˌes.kəˈleɪ.ʃən/ / /ˌes.kəˈleɪ.ʃən/ |
| 12 | `establish-v` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪ.ˈstæ.blɪʃ/` / `/ɪ.ˈstæ.blɪʃ/` | `/ɪ.ˈstæ.blɪʃ/` / `/ɪ.ˈstæ.blɪʃ/` | cald4 /ɪˈstæb.lɪʃ/ / /ɪˈstæb.lɪʃ/ |
| 13 | `estimate-nv` | `E.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **HOLD_SOURCE_CONFLICT** | `/ˈes.tə.mət/` / `/ˈes.tə.mət/` | `/ˈes.tə.mət/` / `/ˈes.tə.mət/` | cald4 |
| 14 | `evacuate-v` | `E.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ɪˈvæk.ju.eɪt/` / `/ɪˈvæk.ju.eɪt/` | `/ɪˈvæk.ju.eɪt/` / `/ɪˈvæk.ju.eɪt/` | cald4 /ɪˈvæk.ju.eɪt/ / /ɪˈvæk.ju.eɪt/ |
| 15 | `evaluate-v` | `E.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ɪˈvæl.ju.eɪt/` / `/ɪˈvæl.ju.eɪt/` | `/ɪˈvæl.ju.eɪt/` / `/ɪˈvæl.ju.eɪt/` | cald4 /ɪˈvæl.ju.eɪt/ / /ɪˈvæl.ju.eɪt/ |
| 16 | `exceed-v` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ɪk.ˈsid/` / `/ɪk.ˈsid/` | `/ɪkˈsiːd/` / `/ɪkˈsiːd/` | cald4 /ɪkˈsiːd/ / /ɪkˈsiːd/ |
| 17 | `excess-baggage-n` | `E.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ɪkˌses ˈbæɡ.ɪdʒ/` / `/ɪkˌses ˈbæɡ.ɪdʒ/` | `/ɪkˌses ˈbæɡ.ɪdʒ/` / `/ɪkˌses ˈbæɡ.ɪdʒ/` | cald4 /ɪkˌses ˈbæɡ.ɪdʒ/ / /ɪkˌses ˈbæɡ.ɪdʒ/ |
| 18 | `exchange-v` | `E.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ɪksˈtʃeɪndʒ/` / `/ɪksˈtʃeɪndʒ/` | `/ɪksˈtʃeɪndʒ/` / `/ɪksˈtʃeɪndʒ/` | cald4 /ɪksˈtʃeɪndʒ/ / /ɪksˈtʃeɪndʒ/ |
| 19 | `executive-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS,MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/ɪɡ.ˈzek.jə.tɪv/` / `/ɪɡ.ˈzek.jə.tɪv/` | `/ɪɡ.ˈzek.jə.tɪv/` / `/ɪɡˈzek.jə.t̬ɪv/` | cald4 /ɪɡˈzek.jə.tɪv/ / /ɪɡˈzek.jə.t̬ɪv/ |
| 20 | `exempt-adj` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS,MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ɪɡ.ˈzempt/` / `/ɪɡ.ˈzempt/` | `/ɪɡ.ˈzempt/` / `/ɪɡ.ˈzempt/` | cald4 /ɪɡˈzempt/ / /ɪɡˈzempt/ |
| 21 | `expense-account-n` | `E.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ɪkˈspens əˌkaʊnt/` / `/ɪkˈspens əˌkaʊnt/` | `/ɪkˈspens əˌkaʊnt/` / `/ɪkˈspens əˌkaʊnt/` | cald4 /ɪkˈspens əˌkaʊnt/ / /ɪkˈspens əˌkaʊnt/ |
| 22 | `expensive-adj` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪk.ˈspen.sɪv/` / `/ɪk.ˈspen.sɪv/` | `/ɪk.ˈspen.sɪv/` / `/ɪk.ˈspen.sɪv/` | cald4 /ɪkˈspen.sɪv/ / /ɪkˈspen.sɪv/ |
| 23 | `extension-n` | `E.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ɪk.ˈsten.ʃən/` / `/ɪk.ˈsten.ʃən/` | `/ɪk.ˈsten.ʃən/` / `/ɪk.ˈsten.ʃən/` | cald4 /ɪkˈsten.ʃən/ / /ɪkˈsten.ʃən/ |
| 24 | `facilitate-v` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/fə.ˈsɪ.lə.ˌteɪt/` / `/fə.ˈsɪ.lə.ˌteɪt/` | `/fəˈsɪl.ɪ.teɪt/` / `/fəˈsɪl.ə.teɪt/` | cald4 /fəˈsɪl.ɪ.teɪt/ / /fəˈsɪl.ə.teɪt/ |
| 25 | `feasibility-n` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌfi.zə.ˈbɪ.lə.ti/` / `/ˌfi.zə.ˈbɪ.lə.ti/` | `/ˌfiː.zəˈbɪl.ə.ti/` / `/ˌfiː.zəˈbɪl.ə.t̬i/` | cald4 /ˌfiː.zəˈbɪl.ə.ti/ / /ˌfiː.zəˈbɪl.ə.t̬i/ |
| 26 | `flexibility-n` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌflek.sə.ˈbɪ.lə.ti/` / `/ˌflek.sə.ˈbɪ.lə.ti/` | `/ˌflek.sə.ˈbɪ.lə.ti/` / `/ˌflek.səˈbɪl.ə.t̬i/` | cald4 /ˌflek.səˈbɪl.ə.ti/ / /ˌflek.səˈbɪl.ə.t̬i/ |
| 27 | `flight-attendant-n` | `F.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈflaɪt əˌten.dənt/` / `/ˈflaɪt əˌten.dənt/` | `/ˈflaɪt əˌten.dənt/` / `/ˈflaɪt əˌten.dənt/` | cald4 /ˈflaɪt əˌten.dənt/ / /ˈflaɪt əˌten.dənt/ |
| 28 | `fluctuate-v` | `F.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˈflʌk.tʃu.eɪt/` / `/ˈflʌk.tʃu.eɪt/` | `/ˈflʌk.tʃu.eɪt/` / `/ˈflʌk.tʃu.eɪt/` | cald4 /ˈflʌk.tʃu.eɪt/ / /ˈflʌk.tʃu.eɪt/ |
| 29 | `franchise-n` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS,MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/ˈfræn.ˌtʃaɪz/` / `/ˈfræn.ˌtʃaɪz/` | `/ˈfræn.tʃaɪz/` / `/ˈfræn.tʃaɪz/` | cald4 /ˈfræn.tʃaɪz/ / /ˈfræn.tʃaɪz/ |
| 30 | `fulfill-v` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/fʊl.ˈfɪl/` / `/fʊl.ˈfɪl/` | `/fʊl.ˈfɪl/` / `/fʊl.ˈfɪl/` | cald4 /fʊlˈfɪl/ / /fʊlˈfɪl/ |
| 31 | `fulfillment-n` | `F.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/fʊl.ˈfɪl.mənt/` / `/fʊl.ˈfɪl.mənt/` | `/fʊl.ˈfɪl.mənt/` / `/fʊl.ˈfɪl.mənt/` | cald4 /fʊlˈfɪl.mənt/ / /fʊlˈfɪl.mənt/ |
| 32 | `function-v` | `F.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈfʌŋk.ʃən/` / `/ˈfʌŋk.ʃən/` | `/ˈfʌŋk.ʃən/` / `/ˈfʌŋk.ʃən/` | cald4 /ˈfʌŋk.ʃən/ / /ˈfʌŋk.ʃən/ |
| 33 | `genuine-adj` | `G.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˈdʒen.ju.ɪn/` / `/ˈdʒen.ju.ɪn/` | `/ˈdʒen.ju.ɪn/` / `/ˈdʒen.ju.ɪn/` | cald4 /ˈdʒen.ju.ɪn/ / /ˈdʒen.ju.ɪn/ |
| 34 | `gradual-adj` | `G.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˈɡrædʒ.u.əl/` / `/ˈɡrædʒ.u.əl/` | `/ˈɡrædʒ.u.əl/` / `/ˈɡrædʒ.u.əl/` | cald4 /ˈɡrædʒ.u.əl/ / /ˈɡrædʒ.u.əl/ |
| 35 | `handle-v` | `H.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈhæn.dəl/` / `/ˈhæn.dəl/` | `/ˈhæn.dəl/` / `/ˈhæn.dəl/` | cald4 /ˈhæn.dəl/ / /ˈhæn.dəl/ |
| 36 | `headcount-n` | `H.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˈhed.ˌkaʊnt/` / `/ˈhed.ˌkaʊnt/` | `/ˈhed.kaʊnt/` / `/ˈhed.kaʊnt/` | cald4 /ˈhed.kaʊnt/ / /ˈhed.kaʊnt/ |
| 37 | `immigration-n` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪ.məɡ.ˈreɪ.ʃən/` / `/ˌɪ.məɡ.ˈreɪ.ʃən/` | `/ˌɪm.ɪˈɡreɪ.ʃən/` / `/ˌɪm.əˈɡreɪ.ʃən/` | cald4 /ˌɪm.ɪˈɡreɪ.ʃən/ / /ˌɪm.əˈɡreɪ.ʃən/ |
| 38 | `inconvenience-n` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪn.kən.ˈvin.jəns/` / `/ˌɪn.kən.ˈvin.jəns/` | `/ˌɪn.kənˈviː.ni.əns/` / `/ˌɪn.kənˈviːn.jəns/` | cald4 /ˌɪn.kənˈviː.ni.əns/ / /ˌɪn.kənˈviːn.jəns/ |
| 39 | `increase-v` | `I.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **HOLD_SOURCE_CONFLICT** | `/ɪnˈkriːs/` / `/ɪnˈkriːs/` | `/ɪnˈkriːs/` / `/ɪnˈkriːs/` | cald4 |
| 40 | `indemnify-v` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪn.ˈdem.nə.ˌfaɪ/` / `/ˌɪn.ˈdem.nə.ˌfaɪ/` | `/ɪnˈdem.nɪ.faɪ/` / `/ɪnˈdem.nə.faɪ/` | cald4 /ɪnˈdem.nɪ.faɪ/ / /ɪnˈdem.nə.faɪ/ |
| 41 | `induct-v` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪn.ˈdʌkt/` / `/ˌɪn.ˈdʌkt/` | `/ɪnˈdʌkt/` / `/ɪnˈdʌkt/` | cald4 /ɪnˈdʌkt/ / /ɪnˈdʌkt/ |
| 42 | `induction-n` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪn.ˈdʌk.ʃən/` / `/ˌɪn.ˈdʌk.ʃən/` | `/ɪnˈdʌk.ʃən/` / `/ɪnˈdʌk.ʃən/` | cald4 /ɪnˈdʌk.ʃən/ / /ɪnˈdʌk.ʃən/ |
| 43 | `inevitable-adj` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪ.ˈne.və.tə.bəl/` / `/ˌɪ.ˈne.və.tə.bəl/` | `/ɪˈnev.ɪ.tə.bəl/` / `/ˌɪnˈev.ə.t̬ə.bəl/` | cald4 /ɪˈnev.ɪ.tə.bəl/ / /ˌɪnˈev.ə.t̬ə.bəl/ |
| 44 | `inspection-n` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌɪn.ˈspek.ʃən/` / `/ˌɪn.ˈspek.ʃən/` | `/ɪnˈspek.ʃən/` / `/ɪnˈspek.ʃən/` | cald4 /ɪnˈspek.ʃən/ / /ɪnˈspek.ʃən/ |
| 45 | `invoicing-n` | `I.json` | `MISPLACED_DOT_BEFORE_STRESS` | **HOLD_NO_DIRECT_SOURCE** | `/ˈɪn.ˌvɔɪ.sɪŋ/` / `/ˈɪn.ˌvɔɪ.sɪŋ/` | `/ˈɪn.ˌvɔɪ.sɪŋ/` / `/ˈɪn.ˌvɔɪ.sɪŋ/` | cbed /ˈɪnvɔɪsɪŋ/ / - |
| 46 | `issue-v` | `I.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈɪʃ.uː/` / `/ˈɪʃ.uː/` | `/ˈɪʃ.uː/` / `/ˈɪʃ.uː/` | cald4 /ˈɪʃ.uː/ / /ˈɪʃ.uː/ |
| 47 | `justify-v` | `J.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˈdʒʌ.stə.ˌfaɪ/` / `/ˈdʒʌ.stə.ˌfaɪ/` | `/ˈdʒʌs.tɪ.faɪ/` / `/ˈdʒʌs.tə.faɪ/` | cald4 /ˈdʒʌs.tɪ.faɪ/ / /ˈdʒʌs.tə.faɪ/ |
| 48 | `label-v` | `L.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈleɪ.bəl/` / `/ˈleɪ.bəl/` | `/ˈleɪ.bəl/` / `/ˈleɪ.bəl/` | cald4 /ˈleɪ.bəl/ / /ˈleɪ.bəl/ |
| 49 | `launch-nv` | `L.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/lɔːntʃ/` / `/lɔːntʃ/` | `/lɔːntʃ/` / `/lɑːntʃ/` | cald4 /lɔːntʃ/ / /lɑːntʃ/ |
| 50 | `lease-nv` | `L.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/liːs/` / `/liːs/` | `/liːs/` / `/liːs/` | cald4 /liːs/ / /liːs/ |
| 51 | `lease-agreement-n` | `L.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈliːs əˌɡriː.mənt/` / `/ˈliːs əˌɡriː.mənt/` | `/ˈliːs əˌɡriː.mənt/` / `/ˈliːs əˌɡriː.mənt/` | cam-home-redirect |
| 52 | `lessee-n` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/le.ˈsi/` / `/le.ˈsi/` | `/lesˈiː/` / `/lesˈiː/` | cald4 /lesˈiː/ / /lesˈiː/ |
| 53 | `liability-n` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌlaɪ.ə.ˈbɪ.lɪ.ti/` / `/ˌlaɪ.ə.ˈbɪ.lɪ.ti/` | `/ˌlaɪ.əˈbɪl.ə.ti/` / `/ˌlaɪ.əˈbɪl.ə.t̬i/` | cald4 /ˌlaɪ.əˈbɪl.ə.ti/ / /ˌlaɪ.əˈbɪl.ə.t̬i/ |
| 54 | `license-v` | `L.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈlaɪ.səns/` / `/ˈlaɪ.səns/` | `/ˈlaɪ.səns/` / `/ˈlaɪ.səns/` | cald4 /ˈlaɪ.səns/ / /ˈlaɪ.səns/ |
| 55 | `limit-v` | `L.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈlɪm.ɪt/` / `/ˈlɪm.ɪt/` | `/ˈlɪm.ɪt/` / `/ˈlɪm.ɪt/` | cald4 /ˈlɪm.ɪt/ / /ˈlɪm.ɪt/ |
| 56 | `liquidate-v` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˈlɪ.kwɪ.ˌdeɪt/` / `/ˈlɪ.kwɪ.ˌdeɪt/` | `/ˈlɪk.wə.deɪt/` / `/ˈlɪk.wə.deɪt/` | cald4 /ˈlɪk.wə.deɪt/ / /ˈlɪk.wə.deɪt/ |
| 57 | `liquidated-damages-n` | `L.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` / `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` | `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` / `/ˈlɪk.wə.deɪ.tɪd ˈdæm.ɪ.dʒɪz/` | cbed |
| 58 | `liquidation-n` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌlɪ.kwɪ.ˈdeɪ.ʃən/` / `/ˌlɪ.kwɪ.ˈdeɪ.ʃən/` | `/ˌlɪk.wəˈdeɪ.ʃən/` / `/ˌlɪk.wəˈdeɪ.ʃən/` | cald4 /ˌlɪk.wəˈdeɪ.ʃən/ / /ˌlɪk.wəˈdeɪ.ʃən/ |
| 59 | `litigation-n` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌlɪ.tə.ˈɡeɪ.ʃən/` / `/ˌlɪ.tə.ˈɡeɪ.ʃən/` | `/ˌlɪt.ɪˈɡeɪ.ʃən/` / `/ˌlɪt̬.əˈɡeɪ.ʃən/` | cald4 /ˌlɪt.ɪˈɡeɪ.ʃən/ / /ˌlɪt̬.əˈɡeɪ.ʃən/ |
| 60 | `logistical-adj` | `L.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/lə.ˈdʒɪ.stɪ.kəl/` / `/lə.ˈdʒɪ.stɪ.kəl/` | `/lə.ˈdʒɪ.stɪ.kəl/` / `/lə.ˈdʒɪ.stɪ.kəl/` | cald4 /ləˈdʒɪs.tɪkəl/ / /ləˈdʒɪs.tɪkəl/ |
| 61 | `malfunction-nv` | `M.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˌmælˈfʌŋk.ʃən/` / `/ˌmælˈfʌŋk.ʃən/` | `/ˌmælˈfʌŋk.ʃən/` / `/ˌmælˈfʌŋk.ʃən/` | cald4 /ˌmælˈfʌŋk.ʃən/ / /ˌmælˈfʌŋk.ʃən/ |
| 62 | `mandate-n` | `M.json` | `MISPLACED_DOT_BEFORE_STRESS,MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/ˈmæn.ˌdeɪt/` / `/ˈmæn.ˌdeɪt/` | `/ˈmæn.deɪt/` / `/ˈmæn.deɪt/` | cald4 /ˈmæn.deɪt/ / /ˈmæn.deɪt/ |
| 63 | `manual-n` | `M.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˈmæn.ju.əl/` / `/ˈmæn.ju.əl/` | `/ˈmæn.ju.əl/` / `/ˈmæn.ju.əl/` | cald4 /ˈmæn.ju.əl/ / /ˈmæn.ju.əl/ |
| 64 | `mediation-n` | `M.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌmi.di.ˈeɪ.ʃən/` / `/ˌmi.di.ˈeɪ.ʃən/` | `/ˌmiː.diˈeɪ.ʃən/` / `/ˌmiː.diˈeɪ.ʃən/` | cald4 /ˌmiː.diˈeɪ.ʃən/ / /ˌmiː.diˈeɪ.ʃən/ |
| 65 | `minimum-n` | `M.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/ˈmɪn.ə.məm/` / `/ˈmɪn.ə.məm/` | `/ˈmɪn.ɪ.məm/` / `/ˈmɪn.ə.məm/` | cald4 /ˈmɪn.ɪ.məm/ / /ˈmɪn.ə.məm/ |
| 66 | `minute-n` | `M.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈmɪn.ɪt/` / `/ˈmɪn.ɪt/` | `/ˈmɪn.ɪt/` / `/ˈmɪn.ɪt/` | cald4 /ˈmɪn.ɪt/ / /ˈmɪn.ɪt/ |
| 67 | `mitigate-v` | `M.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˈmɪ.tə.ˌɡeɪt/` / `/ˈmɪ.tə.ˌɡeɪt/` | `/ˈmɪt.ɪ.ɡeɪt/` / `/ˈmɪt̬.ə.ɡeɪt/` | cald4 /ˈmɪt.ɪ.ɡeɪt/ / /ˈmɪt̬.ə.ɡeɪt/ |
| 68 | `monthly-adjadv` | `M.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈmʌnθ.li/` / `/ˈmʌnθ.li/` | `/ˈmʌnθ.li/` / `/ˈmʌnθ.li/` | cald4 /ˈmʌn.θli/ / /ˈmʌn.θli/ |
| 69 | `net-income-n` | `N.json` | `COMPOUND_OR_HYPHENATED` | **CORRECTED** | `/ˌnet ˈɪn.kʌm/` / `/ˌnet ˈɪn.kʌm/` | `/ˌnet ˈɪŋ.kʌm/` / `/ˌnet ˈɪn.kʌm/` | cald4 /ˌnet ˈɪŋ.kʌm/ / /ˌnet ˈɪn.kʌm/ |
| 70 | `objective-n` | `O.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/əbˈdʒek.tɪv/` / `/əbˈdʒek.tɪv/` | `/əbˈdʒek.tɪv/` / `/əbˈdʒek.tɪv/` | cald4 /əbˈdʒek.tɪv/ / /əbˈdʒek.tɪv/ |
| 71 | `outstanding-adj` | `O.json` | `MISPLACED_DOT_BEFORE_STRESS,TRAP_BATH_ASH_CANDIDATE` | **VERIFIED_NO_CHANGE** | `/ˌaʊt.ˈstæn.dɪŋ/` / `/ˌaʊt.ˈstæn.dɪŋ/` | `/ˌaʊt.ˈstæn.dɪŋ/` / `/ˌaʊt.ˈstæn.dɪŋ/` | cald4 /ˌaʊtˈstæn.dɪŋ/ / /ˌaʊtˈstæn.dɪŋ/ |
| 72 | `package-nv` | `P.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈpæk.ɪdʒ/` / `/ˈpæk.ɪdʒ/` | `/ˈpæk.ɪdʒ/` / `/ˈpæk.ɪdʒ/` | cald4 /ˈpæk.ɪdʒ/ / /ˈpæk.ɪdʒ/ |
| 73 | `parental-leave-n` | `P.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/pəˌren.təl ˈliːv/` / `/pəˌren.təl ˈliːv/` | `/pəˌren.təl ˈliːv/` / `/pəˌren.təl ˈliːv/` | cald4 /pəˌren.təl ˈliːv/ / /pəˌren.təl ˈliːv/ |
| 74 | `pay-raise-n` | `P.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈpeɪ ˌreɪz/` / `/ˈpeɪ ˌreɪz/` | `/ˈpeɪ ˌreɪz/` / `/ˈpeɪ ˌreɪz/` | cald4-us /ˈpeɪ ˌreɪz/ / /ˈpeɪ ˌreɪz/ |
| 75 | `payee-n` | `P.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌpeɪ.ˈi/` / `/ˌpeɪ.ˈi/` | `/peɪˈiː/` / `/peɪˈiː/` | cald4 /peɪˈiː/ / /peɪˈiː/ |
| 76 | `position-n` | `P.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/pəˈzɪʃ.ən/` / `/pəˈzɪʃ.ən/` | `/pəˈzɪʃ.ən/` / `/pəˈzɪʃ.ən/` | cald4 /pəˈzɪʃ.ən/ / /pəˈzɪʃ.ən/ |
| 77 | `potential-adj` | `P.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **CORRECTED** | `/pəˈten.ʃəl/` / `/pəˈten.ʃəl/` | `/pəˈten.ʃəl/` / `/poʊˈten.ʃəl/` | cald4 /pəˈten.ʃəl/ / /poʊˈten.ʃəl/ |
| 78 | `preventive-maintenance-n` | `P.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` / `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` | `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` / `/prɪˌven.tɪv ˈmeɪn.tə.nəns/` | cam-home-redirect |
| 79 | `price-tag-n` | `P.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈpraɪs ˌtæɡ/` / `/ˈpraɪs ˌtæɡ/` | `/ˈpraɪs ˌtæɡ/` / `/ˈpraɪs ˌtæɡ/` | cald4 /ˈpraɪs ˌtæɡ/ / /ˈpraɪs ˌtæɡ/ |
| 80 | `professional-adj` | `P.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/prəˈfeʃ.ən.əl/` / `/prəˈfeʃ.ən.əl/` | `/prəˈfeʃ.ən.əl/` / `/prəˈfeʃ.ən.əl/` | cald4 /prəˈfeʃ.ən.əl/ / /prəˈfeʃ.ən.əl/ |
| 81 | `proficiency-n` | `P.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/prə.ˈfɪ.ʃən.si/` / `/prə.ˈfɪ.ʃən.si/` | `/prə.ˈfɪ.ʃən.si/` / `/prə.ˈfɪ.ʃən.si/` | cald4 /prəˈfɪʃ.ən.si/ / /prəˈfɪʃ.ən.si/ |
| 82 | `provision-n` | `P.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/prə.ˈvɪ.ʒən/` / `/prə.ˈvɪ.ʒən/` | `/prə.ˈvɪ.ʒən/` / `/prə.ˈvɪ.ʒən/` | cald4 /prəˈvɪʒ.ən/ / /prəˈvɪʒ.ən/ |
| 83 | `provisional-adj` | `P.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/prə.ˈvɪ.ʒə.nəl/` / `/prə.ˈvɪ.ʒə.nəl/` | `/prə.ˈvɪ.ʒə.nəl/` / `/prə.ˈvɪ.ʒə.nəl/` | cald4 /prəˈvɪʒ.ən.əl/ / /prəˈvɪʒ.ən.əl/ |
| 84 | `punctual-adj` | `P.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˈpʌŋk.tʃu.əl/` / `/ˈpʌŋk.tʃu.əl/` | `/ˈpʌŋk.tʃu.əl/` / `/ˈpʌŋk.tʃu.əl/` | cald4 /ˈpʌŋk.tʃu.əl/ / /ˈpʌŋk.tʃu.əl/ |
| 85 | `punctuality-n` | `P.json` | `MISPLACED_DOT_BEFORE_STRESS,BARE_U_CHECK` | **CORRECTED** | `/ˌpʌŋk.tʃu.ˈæ.lɪ.ti/` / `/ˌpʌŋk.tʃu.ˈæ.lɪ.ti/` | `/ˌpʌnk.tʃuˈæl.ə.ti/` / `/ˌpʌnk.tʃuˈæl.ə.t̬i/` | cald4 /ˌpʌnk.tʃuˈæl.ə.ti/ / /ˌpʌnk.tʃuˈæl.ə.t̬i/ |
| 86 | `range-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/reɪndʒ/` / `/reɪndʒ/` | `/reɪndʒ/` / `/reɪndʒ/` | cald4 /reɪndʒ/ / /reɪndʒ/ |
| 87 | `rate-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/reɪt/` / `/reɪt/` | `/reɪt/` / `/reɪt/` | cald4 /reɪt/ / /reɪt/ |
| 88 | `real-estate-agent-n` | `R.json` | `COMPOUND_OR_HYPHENATED` | **CORRECTED** | `/ˈriːl ɪˌsteɪt ˌeɪ.dʒənt/` / `/ˈriːl ɪˌsteɪt ˌeɪ.dʒənt/` | `/ˈrɪəl ɪ.steɪt ˌeɪ.dʒənt/` / `/ˈriː.əl ɪ.steɪt ˌeɪ.dʒənt/` | cald4 /ˈrɪəl ɪ.steɪt ˌeɪ.dʒənt/ / /ˈriː.əl ɪ.steɪt ˌeɪ.dʒənt/ |
| 89 | `rebook-v` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ri.ˈbʊk/` / `/ri.ˈbʊk/` | `/ˌriːˈbʊk/` / `/ˌriːˈbʊk/` | cald4 /ˌriːˈbʊk/ / /ˌriːˈbʊk/ |
| 90 | `receivable-adj` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/rɪ.ˈsi.və.bəl/` / `/rɪ.ˈsi.və.bəl/` | `/rɪˈsiːvəbl/` / `/rɪˈsiːvəbl/` | cbed /rɪˈsiːvəbl/ / -; Ox /rɪˈsiːvəbl/ / /rɪˈsiːvəbl/ |
| 91 | `reconciliation-n` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/ˌre.kən.ˌsɪ.li.ˈeɪ.ʃən/` / `/ˌre.kən.ˌsɪ.li.ˈeɪ.ʃən/` | `/ˌre.kən.ˌsɪ.li.ˈeɪ.ʃən/` / `/ˌre.kən.ˌsɪ.li.ˈeɪ.ʃən/` | cald4 /ˌrek.ənˌsɪl.iˈeɪ.ʃən/ / /ˌrek.ənˌsɪl.iˈeɪ.ʃən/ |
| 92 | `redundancy-n` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/rɪ.ˈdʌn.dən.si/` / `/rɪ.ˈdʌn.dən.si/` | `/rɪ.ˈdʌn.dən.si/` / `/rɪ.ˈdʌn.dən.si/` | cald4 /rɪˈdʌn.dən.si/ / /rɪˈdʌn.dən.si/ |
| 93 | `redundant-adj` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/rɪ.ˈdʌn.dənt/` / `/rɪ.ˈdʌn.dənt/` | `/rɪ.ˈdʌn.dənt/` / `/rɪ.ˈdʌn.dənt/` | cald4 /rɪˈdʌn.dənt/ / /rɪˈdʌn.dənt/ |
| 94 | `refund-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **HOLD_SOURCE_CONFLICT** | `/ˈriː.fʌnd/` / `/ˈriː.fʌnd/` | `/ˈriː.fʌnd/` / `/ˈriː.fʌnd/` | cald4 |
| 95 | `release-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/rɪˈliːs/` / `/rɪˈliːs/` | `/rɪˈliːs/` / `/rɪˈliːs/` | cald4 /rɪˈliːs/ / /rɪˈliːs/ |
| 96 | `replacement-n` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/rɪ.ˈpleɪ.smənt/` / `/rɪ.ˈpleɪ.smənt/` | `/rɪ.ˈpleɪ.smənt/` / `/rɪ.ˈpleɪ.smənt/` | cald4 /rɪˈpleɪs.mənt/ / /rɪˈpleɪs.mənt/ |
| 97 | `request-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/rɪˈkwest/` / `/rɪˈkwest/` | `/rɪˈkwest/` / `/rɪˈkwest/` | cald4 /rɪˈkwest/ / /rɪˈkwest/ |
| 98 | `requisition-n` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌre.kwə.ˈzɪ.ʃən/` / `/ˌre.kwə.ˈzɪ.ʃən/` | `/ˌrek.wɪˈzɪʃ.ən/` / `/ˌre.kwə.ˈzɪ.ʃən/` | cald4 /ˌrek.wɪˈzɪʃ.ən/ / /ˌrek.wəˈzɪʃ.ən/ |
| 99 | `retail-n` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈriː.teɪl/` / `/ˈriː.teɪl/` | `/ˈriː.teɪl/` / `/ˈriː.teɪl/` | cald4 /ˈriː.teɪl/ / /ˈriː.teɪl/ |
| 100 | `revalue-v` | `R.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˌriːˈvæl.ju/` / `/ˌriːˈvæl.ju/` | `/ˌriːˈvæl.ju/` / `/ˌriːˈvæl.ju/` | cald4 /ˌriːˈvæl.ju/ / /ˌriːˈvæl.ju/ |
| 101 | `review-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/rɪˈvjuː/` / `/rɪˈvjuː/` | `/rɪˈvjuː/` / `/rɪˈvjuː/` | cald4 /rɪˈvjuː/ / /rɪˈvjuː/ |
| 102 | `revision-n` | `R.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ri.ˈvɪ.ʒən/` / `/ri.ˈvɪ.ʒən/` | `/rɪˈvɪʒ.ən/` / `/rɪˈvɪʒ.ən/` | cald4 /rɪˈvɪʒ.ən/ / /rɪˈvɪʒ.ən/ |
| 103 | `risk-v` | `R.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/rɪsk/` / `/rɪsk/` | `/rɪsk/` / `/rɪsk/` | cald4 /rɪsk/ / /rɪsk/ |
| 104 | `roof-inspection-n` | `R.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ruːf ɪnˈspek.ʃən/` / `/ruːf ɪnˈspek.ʃən/` | `/ruːf ɪnˈspek.ʃən/` / `/ruːf ɪnˈspek.ʃən/` | cam-home-redirect |
| 105 | `roofing-n` | `R.json` | `BARE_U_CHECK` | **CORRECTED** | `/ˈru.fɪŋ/` / `/ˈru.fɪŋ/` | `/ˈruː.fɪŋ/` / `/ˈruː.fɪŋ/` | cald4 /ˈruː.fɪŋ/ / /ˈruː.fɪŋ/ |
| 106 | `room-upgrade-n` | `R.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ruːm ˈʌp.ɡreɪd/` / `/ruːm ˈʌp.ɡreɪd/` | `/ruːm ˈʌp.ɡreɪd/` / `/ruːm ˈʌp.ɡreɪd/` | cam-home-redirect |
| 107 | `round-trip-adj` | `R.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˌraʊnd ˈtrɪp/` / `/ˌraʊnd ˈtrɪp/` | `/ˌraʊnd ˈtrɪp/` / `/ˌraʊnd ˈtrɪp/` | cald4 /ˌraʊnd ˈtrɪp/ / /ˌraʊnd ˈtrɪp/; Ox /ˌraʊnd ˈtrɪp/ / /ˌraʊnd ˈtrɪp/ |
| 108 | `safety-inspection-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈseɪf.ti ɪnˈspek.ʃən/` / `/ˈseɪf.ti ɪnˈspek.ʃən/` | `/ˈseɪf.ti ɪnˈspek.ʃən/` / `/ˈseɪf.ti ɪnˈspek.ʃən/` | cam-home-redirect |
| 109 | `savings-account-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈseɪ.vɪŋz əˌkaʊnt/` / `/ˈseɪ.vɪŋz əˌkaʊnt/` | `/ˈseɪ.vɪŋz əˌkaʊnt/` / `/ˈseɪ.vɪŋz əˌkaʊnt/` | cald4 /ˈseɪ.vɪŋz əˌkaʊnt/ / /ˈseɪ.vɪŋz əˌkaʊnt/ |
| 110 | `scrap-nv` | `S.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/skræp/` / `/skræp/` | `/skræp/` / `/skræp/` | cald4 /skræp/ / /skræp/ |
| 111 | `seat-assignment-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/siːt əˈsaɪn.mənt/` / `/siːt əˈsaɪn.mənt/` | `/siːt əˈsaɪn.mənt/` / `/siːt əˈsaɪn.mənt/` | cam-home-redirect |
| 112 | `severance-pay-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈsev.ər.əns peɪ/` / `/ˈsev.ər.əns peɪ/` | `/ˈsev.ər.əns peɪ/` / `/ˈsev.ər.əns peɪ/` | no-ipa |
| 113 | `shipment-tracking-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈʃɪp.mənt ˌtræk.ɪŋ/` / `/ˈʃɪp.mənt ˌtræk.ɪŋ/` | `/ˈʃɪp.mənt ˌtræk.ɪŋ/` / `/ˈʃɪp.mənt ˌtræk.ɪŋ/` | cam-home-redirect |
| 114 | `shuttle-bus-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈʃʌt.əl bʌs/` / `/ˈʃʌt.əl bʌs/` | `/ˈʃʌt.əl bʌs/` / `/ˈʃʌt.əl bʌs/` | cam-home-redirect |
| 115 | `sick-leave-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈsɪk ˌliːv/` / `/ˈsɪk ˌliːv/` | `/ˈsɪk ˌliːv/` / `/ˈsɪk ˌliːv/` | cald4 /ˈsɪk ˌliːv/ / /ˈsɪk ˌliːv/ |
| 116 | `site-inspection-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/saɪt ɪnˈspek.ʃən/` / `/saɪt ɪnˈspek.ʃən/` | `/saɪt ɪnˈspek.ʃən/` / `/saɪt ɪnˈspek.ʃən/` | cam-home-redirect |
| 117 | `situation-n` | `S.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˌsɪtʃ.uˈeɪ.ʃən/` / `/ˌsɪtʃ.uˈeɪ.ʃən/` | `/ˌsɪtʃ.uˈeɪ.ʃən/` / `/ˌsɪtʃ.uˈeɪ.ʃən/` | cald4 /ˌsɪtʃ.uˈeɪ.ʃən/ / /ˌsɪtʃ.uˈeɪ.ʃən/ |
| 118 | `specify-v` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˈspe.sə.ˌfaɪ/` / `/ˈspe.sə.ˌfaɪ/` | `/ˈspes.ɪ.faɪ/` / `/ˈspes.ə.faɪ/` | cald4 /ˈspes.ɪ.faɪ/ / /ˈspes.ə.faɪ/ |
| 119 | `structural-damage-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` / `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` | `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` / `/ˈstrʌk.tʃər.əl ˈdæm.ɪdʒ/` | cam-home-redirect |
| 120 | `submission-n` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/səb.ˈmɪ.ʃən/` / `/səb.ˈmɪ.ʃən/` | `/səb.ˈmɪ.ʃən/` / `/səb.ˈmɪ.ʃən/` | cald4 /səbˈmɪʃ.ən/ / /səbˈmɪʃ.ən/ |
| 121 | `subscribe-v` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/səb.ˈskraɪb/` / `/səb.ˈskraɪb/` | `/səb.ˈskraɪb/` / `/səb.ˈskraɪb/` | cald4 /səbˈskraɪb/ / /səbˈskraɪb/ |
| 122 | `subscription-n` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/səb.ˈskrɪp.ʃən/` / `/səb.ˈskrɪp.ʃən/` | `/səb.ˈskrɪp.ʃən/` / `/səb.ˈskrɪp.ʃən/` | cald4 /səbˈskrɪp.ʃən/ / /səbˈskrɪp.ʃən/ |
| 123 | `succession-planning-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_SOURCE_CONFLICT** | `/səkˈseʃ.ən ˈplæn.ɪŋ/` / `/səkˈseʃ.ən ˈplæn.ɪŋ/` | `/səkˈseʃ.ən ˈplæn.ɪŋ/` / `/səkˈseʃ.ən ˈplæn.ɪŋ/` | cbed; Ox /səkˈseʃn plænɪŋ/ / /səkˈseʃn plænɪŋ/ |
| 124 | `sufficient-adj` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/sə.ˈfɪ.ʃənt/` / `/sə.ˈfɪ.ʃənt/` | `/sə.ˈfɪ.ʃənt/` / `/sə.ˈfɪ.ʃənt/` | cald4 /səˈfɪʃ.ənt/ / /səˈfɪʃ.ənt/ |
| 125 | `sufficiently-adv` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/sə.ˈfɪ.ʃənt.li/` / `/sə.ˈfɪ.ʃənt.li/` | `/sə.ˈfɪ.ʃənt.li/` / `/sə.ˈfɪ.ʃənt.li/` | cald4 /səˈfɪʃ.ənt.li/ / /səˈfɪʃ.ənt.li/ |
| 126 | `supply-v` | `S.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/səˈplaɪ/` / `/səˈplaɪ/` | `/səˈplaɪ/` / `/səˈplaɪ/` | cald4 /səˈplaɪ/ / /səˈplaɪ/ |
| 127 | `supply-chain-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/səˈplaɪ ˌtʃeɪn/` / `/səˈplaɪ ˌtʃeɪn/` | `/səˈplaɪ ˌtʃeɪn/` / `/səˈplaɪ ˌtʃeɪn/` | cald4 /səˈplaɪ ˌtʃeɪn/ / /səˈplaɪ ˌtʃeɪn/ |
| 128 | `suspension-n` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/sə.ˈspen.ʃən/` / `/sə.ˈspen.ʃən/` | `/sə.ˈspen.ʃən/` / `/sə.ˈspen.ʃən/` | cald4 /səˈspen.ʃən/ / /səˈspen.ʃən/ |
| 129 | `sustain-v` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/sə.ˈsteɪn/` / `/sə.ˈsteɪn/` | `/sə.ˈsteɪn/` / `/sə.ˈsteɪn/` | cald4 /səˈsteɪn/ / /səˈsteɪn/ |
| 130 | `sustainability-n` | `S.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/sə.ˌsteɪ.nə.ˈbɪ.lɪ.ti/` / `/sə.ˌsteɪ.nə.ˈbɪ.lɪ.ti/` | `/səˌsteɪ.nəˈbɪl.ə.ti/` / `/səˌsteɪ.nəˈbɪl.ə.t̬i/` | cald4 /səˌsteɪ.nəˈbɪl.ə.ti/ / /səˌsteɪ.nəˈbɪl.ə.t̬i/ |
| 131 | `system-backup-n` | `S.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˈsɪs.təm ˈbæk.ʌp/` / `/ˈsɪs.təm ˈbæk.ʌp/` | `/ˈsɪs.təm ˈbæk.ʌp/` / `/ˈsɪs.təm ˈbæk.ʌp/` | cam-home-redirect |
| 132 | `tax-avoidance-n` | `T.json` | `TRAP_BATH_ASH_CANDIDATE,COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks əˌvɔɪ.dəns/` / `/ˈtæks əˌvɔɪ.dəns/` | `/ˈtæks əˌvɔɪ.dəns/` / `/ˈtæks əˌvɔɪ.dəns/` | cald4 /ˈtæks əˌvɔɪ.dəns/ / /ˈtæks əˌvɔɪ.dəns/ |
| 133 | `tax-base-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks ˌbeɪs/` / `/ˈtæks ˌbeɪs/` | `/ˈtæks ˌbeɪs/` / `/ˈtæks ˌbeɪs/` | cald4 /ˈtæks ˌbeɪs/ / /ˈtæks ˌbeɪs/ |
| 134 | `tax-credit-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks ˌkred.ɪt/` / `/ˈtæks ˌkred.ɪt/` | `/ˈtæks ˌkred.ɪt/` / `/ˈtæks ˌkred.ɪt/` | cald4 /ˈtæks ˌkred.ɪt/ / /ˈtæks ˌkred.ɪt/ |
| 135 | `tax-evasion-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks ɪˌveɪ.ʒən/` / `/ˈtæks ɪˌveɪ.ʒən/` | `/ˈtæks ɪˌveɪ.ʒən/` / `/ˈtæks ɪˌveɪ.ʒən/` | cald4 /ˈtæks ɪˌveɪ.ʒən/ / /ˈtæks ɪˌveɪ.ʒən/ |
| 136 | `tax-exemption-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/tæks ɪɡˈzemp.ʃən/` / `/tæks ɪɡˈzemp.ʃən/` | `/tæks ɪɡˈzemp.ʃən/` / `/tæks ɪɡˈzemp.ʃən/` | cbed |
| 137 | `tax-haven-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks ˌheɪ.vən/` / `/ˈtæks ˌheɪ.vən/` | `/ˈtæks ˌheɪ.vən/` / `/ˈtæks ˌheɪ.vən/` | cald4 /ˈtæks ˌheɪ.vən/ / /ˈtæks ˌheɪ.vən/ |
| 138 | `tax-relief-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈtæks rɪˌliːf/` / `/ˈtæks rɪˌliːf/` | `/ˈtæks rɪˌliːf/` / `/ˈtæks rɪˌliːf/` | cald4 /ˈtæks rɪˌliːf/ / /ˈtæks rɪˌliːf/ |
| 139 | `trade-v` | `T.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/treɪd/` / `/treɪd/` | `/treɪd/` / `/treɪd/` | cald4 /treɪd/ / /treɪd/ |
| 140 | `trade-agreement-n` | `T.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/treɪd əˈɡriː.mənt/` / `/treɪd əˈɡriː.mənt/` | `/treɪd əˈɡriː.mənt/` / `/treɪd əˈɡriː.mənt/` | cbed |
| 141 | `transact-v` | `T.json` | `MISPLACED_DOT_BEFORE_STRESS` | **VERIFIED_NO_CHANGE** | `/træn.ˈzækt/` / `/træn.ˈzækt/` | `/træn.ˈzækt/` / `/træn.ˈzækt/` | cald4 /trænˈzækt/ / /trænˈzækt/ |
| 142 | `troubleshoot-v` | `T.json` | `MISPLACED_DOT_BEFORE_STRESS,BARE_U_CHECK` | **CORRECTED** | `/ˈtrʌ.bəl.ˌʃut/` / `/ˈtrʌ.bəl.ˌʃut/` | `/ˈtrʌb.əl.ʃuːt/` / `/ˈtrʌb.əl.ʃuːt/` | cald4 /ˈtrʌb.əl.ʃuːt/ / /ˈtrʌb.əl.ʃuːt/ |
| 143 | `troubleshooting-n` | `T.json` | `MISPLACED_DOT_BEFORE_STRESS,BARE_U_CHECK` | **CORRECTED** | `/ˈtrʌ.bəl.ˌʃu.tɪŋ/` / `/ˈtrʌ.bəl.ˌʃu.tɪŋ/` | `/ˈtrʌb.əlˌʃuː.tɪŋ/` / `/ˈtrʌb.əlˌʃuː.t̬ɪŋ/` | cald4 /ˈtrʌb.əlˌʃuː.tɪŋ/ / /ˈtrʌb.əlˌʃuː.t̬ɪŋ/ |
| 144 | `unanimous-adj` | `U.json` | `BARE_U_CHECK` | **CORRECTED** | `/juˈnæn.ə.məs/` / `/juˈnæn.ə.məs/` | `/juːˈnæn.ɪ.məs/` / `/juːˈnæn.ə.məs/` | cald4 /juːˈnæn.ɪ.məs/ / /juːˈnæn.ə.məs/ |
| 145 | `unbiased-adj` | `U.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/ˌʌn.ˈbaɪ.əst/` / `/ˌʌn.ˈbaɪ.əst/` | `/ʌnˈbaɪəst/` / `/ʌnˈbaɪəst/` | cald4 /ʌnˈbaɪəst/ / /ʌnˈbaɪəst/ |
| 146 | `update-nv` | `U.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **HOLD_SOURCE_CONFLICT** | `/ʌpˈdeɪt/` / `/ʌpˈdeɪt/` | `/ʌpˈdeɪt/` / `/ʌpˈdeɪt/` | cald4 |
| 147 | `upgrade-v` | `U.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **HOLD_SOURCE_CONFLICT** | `/ʌpˈɡreɪd/` / `/ʌpˈɡreɪd/` | `/ʌpˈɡreɪd/` / `/ʌpˈɡreɪd/` | cald4 |
| 148 | `utilization-n` | `U.json` | `MISPLACED_DOT_BEFORE_STRESS,BARE_U_CHECK` | **CORRECTED** | `/ˌju.tə.lə.ˈzeɪ.ʃən/` / `/ˌju.tə.lə.ˈzeɪ.ʃən/` | `/ˌjuː.tɪ.laɪˈzeɪ.ʃən/` / `/ˌjuː.t̬əl.əˈzeɪ.ʃən/` | cald4 /ˌjuː.tɪ.laɪˈzeɪ.ʃən/ / /ˌjuː.t̬əl.əˈzeɪ.ʃən/ |
| 149 | `utilize-v` | `U.json` | `MISPLACED_DOT_BEFORE_STRESS,BARE_U_CHECK` | **CORRECTED** | `/ˈju.tə.ˌlaɪz/` / `/ˈju.tə.ˌlaɪz/` | `/ˈjuː.təl.aɪz/` / `/ˈjuː.t̬əl.aɪz/` | cald4 /ˈjuː.təl.aɪz/ / /ˈjuː.t̬əl.aɪz/ |
| 150 | `valuation-n` | `V.json` | `BARE_U_CHECK` | **VERIFIED_NO_CHANGE** | `/ˌvæljuˈeɪʃən/` / `/ˌvæljuˈeɪʃən/` | `/ˌvæljuˈeɪʃən/` / `/ˌvæljuˈeɪʃən/` | cald4 /ˌvæl.juˈeɪ.ʃən/ / /ˌvæl.juˈeɪ.ʃən/ |
| 151 | `value-v` | `V.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/ˈvæl.juː/` / `/ˈvæl.juː/` | `/ˈvæl.juː/` / `/ˈvæl.juː/` | cald4 /ˈvæl.juː/ / /ˈvæl.juː/ |
| 152 | `ventilation-system-n` | `V.json` | `COMPOUND_OR_HYPHENATED` | **HOLD_NO_DIRECT_SOURCE** | `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` / `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` | `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` / `/ˌven.təˈleɪ.ʃən ˈsɪs.təm/` | cam-home-redirect |
| 153 | `viability-n` | `V.json` | `MISPLACED_DOT_BEFORE_STRESS` | **CORRECTED** | `/vaɪ.ə.ˈbɪ.lə.ti/` / `/vaɪ.ə.ˈbɪ.lə.ti/` | `/ˌvaɪ.əˈbɪl.ə.ti/` / `/ˌvaɪ.əˈbɪl.ə.t̬i/` | cald4 /ˌvaɪ.əˈbɪl.ə.ti/ / /ˌvaɪ.əˈbɪl.ə.t̬i/ |
| 154 | `waste-v` | `W.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/weɪst/` / `/weɪst/` | `/weɪst/` / `/weɪst/` | cald4 /weɪst/ / /weɪst/ |
| 155 | `within-adv` | `W.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/wɪˈðɪn/` / `/wɪˈðɪn/` | `/wɪˈðɪn/` / `/wɪˈðɪn/` | cald4 /wɪˈðɪn/ / /wɪˈðɪn/ |
| 156 | `withstand-v` | `W.json` | `TRAP_BATH_ASH_CANDIDATE` | **VERIFIED_NO_CHANGE** | `/wɪðˈstænd/` / `/wɪðˈstænd/` | `/wɪðˈstænd/` / `/wɪðˈstænd/` | cald4 /wɪðˈstænd/ / /wɪðˈstænd/ |
| 157 | `xray-n` | `X.json` | `COMPOUND_OR_HYPHENATED` | **VERIFIED_NO_CHANGE** | `/ˈeks.reɪ/` / `/ˈeks.reɪ/` | `/ˈeks.reɪ/` / `/ˈeks.reɪ/` | cald4 /ˈeks.reɪ/ / /ˈeks.reɪ/ |
| 158 | `yield-nv` | `Y.json` | `MULTI_SENSE_HOMOGRAPH_RISK` | **VERIFIED_NO_CHANGE** | `/jiːld/` / `/jiːld/` | `/jiːld/` / `/jiːld/` | cald4 /jiːld/ / /jiːld/ |

## 10. Rate-Limit, Evidence Limitations & Governance

- Zero HTTP 429 errors occurred during Wave B (polite `600ms` sequential pacing, max `<= 1.67 req/s`).
- 17 compound/business items lacked direct UK+US IPA across both Cambridge and Oxford and were held honestly without inference.
- 5 multi-POS heteronyms + `succession-planning-n` remain on `HOLD_SOURCE_CONFLICT` pending dedicated multi-POS/stress review.
- Local Git: `LOCAL_GIT_UNAVAILABLE` | CI / Pages / Release: `NOT_EXECUTED`.
- Wave C (`340` unverified) and the `41`-record source-conflict review were **not** started.
