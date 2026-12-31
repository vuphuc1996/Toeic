# PHASE 6C.3.8.16F — WAVE C: 340 UNVERIFIED IPA RECORDS

## 1. Executive Summary

- **Phase:** `6C.3.8.16F` (Wave C — Direct Source Verification & Conditional UK/US IPA Corrections)
- **Status:** **`PARTIAL_WITH_SOURCE_HOLDS`**
- **Date:** `2026-12-30`
- **Reconciliation:** **`84 CORRECTED + 248 VERIFIED_NO_CHANGE + 8 HOLD = 340`**
  - `HOLD_SOURCE_CONFLICT`: `2` (`financing-n`, `revaluation-n`)
  - `HOLD_NO_DIRECT_SOURCE`: `6` (`groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `pretax-adj`, `vested-adj`, `waybill-n`)
  - `HOLD_POS_LEMMA_MISMATCH`: `0` | `HOLD_RATE_LIMITED`: `0`
- **Individual IPA Field Changes:** **`109`** (`53` UK + `56` US; `28` UK-only, `31` US-only, `25` both fields)
- **Source Coverage:** Cambridge `340/340` queried (`337` HTTP 200 entry pages, `3` redirected home, **`0` HTTP 429**); Oxford secondary cross-check `11` queried (`5` HTTP 200 matches, `6` HTTP 404)
- **Remaining Byte-Identical UK/US:** `1,139` across all `2,454` records (down from `1,208` pre-Wave C / `1,350` pre-Wave A; `69` turned distinct in Wave C, `15` corrected staying identical); `722` inside the original `933` cohort (down from `791`)
- **Shards Modified:** `18` (`D, E, F, G, H, I, J, L, M, N, P, R, S, T, U, V, W, Y`), `8` unmodified (`A, B, C, K, O, Q, X, Z`)
- **Out-of-Scope / Non-IPA Changes:** `0` / `0`
- **Verification:** `npm run build` **PASS**, `npm run lint` **PASS** (`0` warnings, `0` errors), `verify_data_integrity.mjs` **PASS (`91/91`)**, **`28/28` QA suites PASS**
- **Service Worker:** `toeic-workspace-shell-v2.96.18-r27` (unchanged) | **Git / CI / Pages / Release:** `LOCAL_GIT_UNAVAILABLE` / `NOT_EXECUTED` / `NOT_EXECUTED` / `NOT_EXECUTED`

## 2. Exact 340-ID Allowlist & Disjointness

- Source: `idsByClassification.UNVERIFIED_NO_DIRECT_SOURCE` (`340` unique single-word headwords; `0` drift vs Phase 16C `recordLedger933`).
- Disjointness: **`0` overlaps** with `valid206`, `variant48`, `waveA140`, `conflict41`, `waveB158`, `hold16B`, `vnc16B`, `corrected16A`, and mandatory holds.
- Cumulative Waves A–C outcome across `638` records (`140 + 158 + 340`): **`272` corrected records (`403` individual IPA field edits)**, **`332` verified-no-change**, **`34` HOLDs** (`3` Wave A + `23` Wave B + `8` Wave C).

## 3. Summary of Wave C Dispositions

| Disposition | Records | Notes |
| :--- | ---: | :--- |
| **`CORRECTED`** | 84 | 28 UK-only, 31 US-only, 25 both UK & US (53 UK + 56 US = **109** field edits) |
| **`VERIFIED_NO_CHANGE`** | 248 | 236 exact CALD + 10 dot-boundary-only CALD + `vest-v` + `goods-n` |
| **`HOLD_SOURCE_CONFLICT`** | 2 | `financing-n`, `revaluation-n` |
| **`HOLD_NO_DIRECT_SOURCE`** | 6 | `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `pretax-adj`, `vested-adj`, `waybill-n` |
| **`HOLD_POS_LEMMA_MISMATCH`** | 0 | — |
| **`HOLD_RATE_LIMITED`** | 0 | Zero HTTP 429 encountered (`600ms` sequential pacing) |
| **Total** | **340** | **256** targets not modified |

## 4. Remaining Wave C HOLDs (8)

| ID | Disposition | Current UK / US | Rationale |
| :--- | :--- | :--- | :--- |
| `financing-n` | `HOLD_SOURCE_CONFLICT` | `/ˈfaɪ.næn.sɪŋ/` / `/ˈfaɪ.næn.sɪŋ/` | Cambridge CACD lists primary US /fəˈnæn·sɪŋ/ (secondary /ˈfɑɪ·næn-/) while Oxford lists UK & US /ˈfaɪnænsɪŋ/ (matching runtime). Held due to primary US stress/vowel source discrepancy. |
| `groundskeeping-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈɡraʊndzˌkiː.pɪŋ/` / `/ˈɡraʊndzˌkiː.pɪŋ/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `incurrence-n` | `HOLD_NO_DIRECT_SOURCE` | `/ɪnˈkɜːr.əns/` / `/ɪnˈkɜːr.əns/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `invoiceable-adj` | `HOLD_NO_DIRECT_SOURCE` | `/ˈɪn.vɔɪ.sə.bəl/` / `/ˈɪn.vɔɪ.sə.bəl/` | Cambridge URL redirected to dictionary homepage (no dedicated entry); Oxford returned HTTP 404. |
| `pretax-adj` | `HOLD_NO_DIRECT_SOURCE` | `/ˌpriˈtæks/` / `/ˌpriˈtæks/` | Cambridge CACD lists US /ˌpriˈtæks/ only (no UK); Oxford returned HTTP 404. Insufficient direct UK evidence. |
| `revaluation-n` | `HOLD_SOURCE_CONFLICT` | `/riːˌvæljuːˈeɪ.ʃən/` / `/riːˌvæljuːˈeɪ.ʃən/` | No CALD entry; Cambridge CBED UK /riːˌvæljuːˈeɪʃən/ (matches runtime) differs from Oxford UK & US /ˌriːvæljuˈeɪʃn/ on stress and /uː/ length. Held pending editorial resolution. |
| `vested-adj` | `HOLD_NO_DIRECT_SOURCE` | `/ˈve.stɪd/` / `/ˈve.stɪd/` | Cambridge CBED lists UK /ˈvestɪd/ only (no US); Oxford returned HTTP 404. Insufficient direct US evidence. |
| `waybill-n` | `HOLD_NO_DIRECT_SOURCE` | `/ˈweɪ.bɪl/` / `/ˈweɪ.bɪl/` | Cambridge CBED lists UK /ˈweɪbɪl/ only (no US); Oxford returned HTTP 404. Insufficient direct US evidence. |

## 5. Changed Shards, Manifest & Aggregate Checksums

| Artifact | Old Hash | New Hash |
| :--- | :--- | :--- |
| `data/manifest.json` (SHA-1) | `6980519505677e46a5a5a6616d33a649c51fdbd1` | `342b753c37b25810932a5269cc77ce62c0092061` |
| `data/manifest.json` (SHA-256) | `323dd23bea08ae84be67873b949ab6ae769e8d04b4e50ce8c464c38bf6785014` | `d3db5e4461a1273f655ffd0d0712a6397b3681c91e4cee6cb5943007fb51c1e4` |
| `data/**` 92 files (SHA-256) | `d83469c677ea321c89396cc9435bb013fb1e51e85dbc895bdcbf8de3c3d62d66` | `d4d275df0ed701d483157ae25cb6d1f88106089f36e93ebc7d3869befae8900e` |
| `data/vocabulary` 65 files (SHA-256) | `e18d4cf9a2b4b4aeca76c2b0b5aa36c73a5dfbb87bf734c1001683bb2617c5df` | `0318de94f09d7ce03a2beb1d24e45c0908cbee216abdf9bc62f5c5b43e09bfc3` |
| `data/vocabulary/P.json` (SHA-1) | `a060dfa72e2ae9d49943ceacb098c1b43af3cc48` | `c6c8aca6003455f75c75e3933e1846b4a205fe32` |
| `assets/listening` 13 files (SHA-256) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(unchanged)* |

### 5.1 Modified Shards (18)

| Shard | Corrected | Old SHA-1 | New SHA-1 |
| :--- | ---: | :--- | :--- |
| `data/vocabulary/D.json` | 1 | `7df9e7aa90710c41b9060040d0bc3b791f5bf290` | `aadf3a4b025e309c02e5318fa4cdfe40c84aa169` |
| `data/vocabulary/E.json` | 14 | `b9a71def9cf4d8e758cdef103d68a6d09f1504db` | `91dcc55c3c9c70f7067bc60206b3e7b91a3e1d42` |
| `data/vocabulary/F.json` | 4 | `a3ddea16ebb38691a3b9917e21ba5934a445f80b` | `af2bb4b229bf7ff2c943127b837d91996a5db6fe` |
| `data/vocabulary/G.json` | 4 | `0e118c3040788615c4a57c227f103c8bdba72ab0` | `6b3a0465fee86e2ae39d31489aa5180e69f1bbcf` |
| `data/vocabulary/H.json` | 5 | `769a2389930ea3918706518d6a6f200193b150c1` | `886e33362a2693c6e595e472acd20659c9f04575` |
| `data/vocabulary/I.json` | 11 | `f7e5fb4a010d85b1bf5c00d6025f0e69271a3576` | `57dec36c5edfc83cc3532b940b91c61f71546538` |
| `data/vocabulary/J.json` | 1 | `c6e4e8faf25f0200d119c33c6c51734095440482` | `8db1c8571b8afcce6c7b81528eae3fcb3d235e8c` |
| `data/vocabulary/L.json` | 3 | `fc7c781b3d2486352b2d9912eec59ef0559d379e` | `39cf2c3b4a073ee9bfb1b3156cefcc0508917b17` |
| `data/vocabulary/M.json` | 4 | `9e1433b854410668c108cd922a79c0829f7e928c` | `1c3fa97025b30e34c1b7c2ceb13e01e00197e45f` |
| `data/vocabulary/N.json` | 5 | `049cec1c77d65fef405a496feedb760da246018b` | `100ebd04329ecb0b654d1d87896e140467f6cd9a` |
| `data/vocabulary/P.json` | 2 | `a060dfa72e2ae9d49943ceacb098c1b43af3cc48` | `c6c8aca6003455f75c75e3933e1846b4a205fe32` |
| `data/vocabulary/R.json` | 8 | `700f68a0efa8d16e32307126187f64cef1fb58a1` | `6c80751a97a2f631d768917b121c41e9fc8b786c` |
| `data/vocabulary/S.json` | 12 | `be19eaf1a752584c285b737714f3194366e2ce4a` | `fbba083b4850aa485581d436bb0cfcd1f1e90ceb` |
| `data/vocabulary/T.json` | 1 | `65912ae4d57f4fc7dc18b1289615d6b9c5565946` | `50019986758ac6914aa0f542b38a4d74dd5a1d6b` |
| `data/vocabulary/U.json` | 2 | `16a3dd7e14666dc765a932eab0ea8a5a12e879b4` | `99abbd0fdfc5ff16cf2aa39de0ed17c5621f5233` |
| `data/vocabulary/V.json` | 3 | `3b57c98e675afb0daf746d4d5ad2adf6aef02617` | `1f3fd977f32124d539e147762066cc2c0aa72060` |
| `data/vocabulary/W.json` | 3 | `0152dacb2a30495076f0d6c2cf49b8ba186a95bb` | `a9669d30d7608884f7027503c5e438f962023dde` |
| `data/vocabulary/Y.json` | 1 | `5cc9de6c921e8b353e22f98d3d27e860eb9cf7cc` | `1eef1b1c1570b863e9a16ea4a3c19d3c9ac29c10` |

### 5.2 Unmodified Shards (8)

`A.json`, `B.json`, `C.json`, `K.json`, `O.json`, `Q.json`, `X.json`, `Z.json`

## 6. Mutable QA Hash Updates (12 Assertions / 11 Files)

Zero historical staging guards were modified.

| File | Line | Old Hash | New Hash | Reason |
| :--- | ---: | :--- | :--- | :--- |
| `qa/verify_data_integrity.mjs` | 12 | `d83469c677ea…` | `d4d275df0ed7…` | Updated mutable aggregate data/** (92 files) SHA-256 baseline after 18 modified Vocabulary shards and data/manifest.json. |
| `qa/test_phase6a_part5.mjs` | 35 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `e18d4cf9a2b4…` | `0318de94f09d…` | Updated mutable current data/vocabulary (65 files) aggregate SHA-256 baseline after Wave C Vocabulary shard edits. |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `698051950567…` | `342b753c37b2…` | Updated mutable current data/manifest.json SHA-1 baseline (historical staging guards untouched). |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `a060dfa72e2a…` | `c6c8aca60034…` | Updated mutable current data/vocabulary/P.json SHA-1 baseline after Wave C P-shard IPA corrections. |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `698051950567…` | `342b753c37b2…` | Updated mutable current data/manifest.json SHA-1 baseline. |

## 7. Prior Work & Protected Baselines

- Dataset invariants: `2454` records, `2454` unique IDs, `2619` senses, `2620` examples, `158/158` multi-sense complete.
- Wave A (`6C.3.8.16D`): **`137/137`** corrected (`199` field edits) + **`3/3`** HOLDs (`cooling-n`, `dining-n`, `dispatching-n`) preserved.
- Wave B (`6C.3.8.16E`): **`51/51`** corrected (`95` field edits) + **`84/84`** VNC + **`23/23`** HOLDs preserved.
- Phase `6C.3.8.16A`: **`16/16`** IPA fixes and `coerce-v` P0 preserved.
- Phase `6C.3.8.13`: **`31/31`** earlier IPA fixes preserved.
- Phase `6C.3.8.16B`: **`3/3`** VNC (`occur-v`, `deter-v`, `detour-n`) + **`11/11`** HOLDs preserved.
- Phase `6C.3.8.16C`: **`254/254`** valid no-change + **`41/41`** source-conflict untouched.
- Mandatory holds (`dogmatic-a`, `impromptu-adj`, `per-diem-n`, `perdiem-n`), `date-nv`, runtime JS/CSS/HTML (`0`), `sw.js` (`r27`), learner/SRS/governance (`0`), and prior reports (`0`) preserved.

## 8. Build, Lint & 28-Suite QA Results

- Dedicated Phase 16F validation: **PASS**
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

## 9. Complete 340-Record Ledger (Wave C)

| # | ID | Shard | Disposition | Old UK / US | Final UK / US | Source Summary |
| ---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 1 | `dividend-n` | `D.json` | **CORRECTED** | `/ˈdɪv.ɪ.dend/` / `/ˈdɪv.ɪ.dend/` | `/ˈdɪv.ɪ.dend/` / `/ˈdɪv.ə.dend/` | cald4 /ˈdɪv.ɪ.dend///ˈdɪv.ə.dend/ |
| 2 | `downsize-v` | `D.json` | **VERIFIED_NO_CHANGE** | `/ˈdaʊn.saɪz/` / `/ˈdaʊn.saɪz/` | `/ˈdaʊn.saɪz/` / `/ˈdaʊn.saɪz/` | cald4 /ˈdaʊn.saɪz///ˈdaʊn.saɪz/ |
| 3 | `drainage-n` | `D.json` | **VERIFIED_NO_CHANGE** | `/ˈdreɪ.nɪdʒ/` / `/ˈdreɪ.nɪdʒ/` | `/ˈdreɪ.nɪdʒ/` / `/ˈdreɪ.nɪdʒ/` | cald4 /ˈdreɪ.nɪdʒ///ˈdreɪ.nɪdʒ/ |
| 4 | `drought-n` | `D.json` | **VERIFIED_NO_CHANGE** | `/draʊt/` / `/draʊt/` | `/draʊt/` / `/draʊt/` | cald4 /draʊt///draʊt/ |
| 5 | `edit-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ˈed.ɪt/` / `/ˈed.ɪt/` | `/ˈed.ɪt/` / `/ˈed.ɪt/` | cald4 /ˈed.ɪt///ˈed.ɪt/ |
| 6 | `educate-v` | `E.json` | **CORRECTED** | `/ˈedʒ.ə.keɪt/` / `/ˈedʒ.ə.keɪt/` | `/ˈedʒ.u.keɪt/` / `/ˈedʒ.ə.keɪt/` | cald4 /ˈedʒ.u.keɪt///ˈedʒ.ə.keɪt/ |
| 7 | `effective-adj` | `E.json` | **CORRECTED** | `/ɪˈfek.tɪv/` / `/ɪˈfek.tɪv/` | `/ɪˈfek.tɪv/` / `/əˈfek.tɪv/` | cald4 /ɪˈfek.tɪv///əˈfek.tɪv/ |
| 8 | `efficiency-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪˈfɪʃənsi/` / `/ɪˈfɪʃənsi/` | `/ɪˈfɪʃənsi/` / `/ɪˈfɪʃənsi/` | cald4 /ɪˈfɪʃ.ən.si///ɪˈfɪʃ.ən.si/ |
| 9 | `efficient-adj` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪˈfɪʃ.ənt/` / `/ɪˈfɪʃ.ənt/` | `/ɪˈfɪʃ.ənt/` / `/ɪˈfɪʃ.ənt/` | cald4 /ɪˈfɪʃ.ənt///ɪˈfɪʃ.ənt/ |
| 10 | `elaborate-adj` | `E.json` | **CORRECTED** | `/ɪˈlæb.ər.ət/` / `/ɪˈlæb.ər.ət/` | `/iˈlæb.ər.ət/` / `/iˈlæb.ɚ.ət/` | cald4 /iˈlæb.ər.ət///iˈlæb.ɚ.ət/ |
| 11 | `elapse-v` | `E.json` | **CORRECTED** | `/ɪˈlæps/` / `/ɪˈlæps/` | `/iˈlæps/` / `/iˈlæps/` | cald4 /iˈlæps///iˈlæps/ |
| 12 | `elect-v` | `E.json` | **CORRECTED** | `/ɪˈlekt/` / `/ɪˈlekt/` | `/iˈlekt/` / `/ɪˈlekt/` | cald4 /iˈlekt///ɪˈlekt/ |
| 13 | `elevate-v` | `E.json` | **CORRECTED** | `/ˈel.ɪ.veɪt/` / `/ˈel.ɪ.veɪt/` | `/ˈel.ɪ.veɪt/` / `/ˈel.ə.veɪt/` | cald4 /ˈel.ɪ.veɪt///ˈel.ə.veɪt/ |
| 14 | `elicit-v` | `E.json` | **CORRECTED** | `/ɪˈlɪs.ɪt/` / `/ɪˈlɪs.ɪt/` | `/iˈlɪs.ɪt/` / `/iˈlɪs.ɪt/` | cald4 /iˈlɪs.ɪt///iˈlɪs.ɪt/ |
| 15 | `eligible-adj` | `E.json` | **CORRECTED** | `/ˈel.ə.dʒə.bəl/` / `/ˈel.ə.dʒə.bəl/` | `/ˈel.ɪ.dʒə.bəl/` / `/ˈel.ə.dʒə.bəl/` | cald4 /ˈel.ɪ.dʒə.bəl///ˈel.ə.dʒə.bəl/ |
| 16 | `eliminate-v` | `E.json` | **CORRECTED** | `/ɪˈlɪm.ə.neɪt/` / `/ɪˈlɪm.ə.neɪt/` | `/iˈlɪm.ɪ.neɪt/` / `/iˈlɪm.ə.neɪt/` | cald4 /iˈlɪm.ɪ.neɪt///iˈlɪm.ə.neɪt/ |
| 17 | `embassy-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ˈem.bə.si/` / `/ˈem.bə.si/` | `/ˈem.bə.si/` / `/ˈem.bə.si/` | cald4 /ˈem.bə.si///ˈem.bə.si/ |
| 18 | `embed-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪmˈbed/` / `/ɪmˈbed/` | `/ɪmˈbed/` / `/ɪmˈbed/` | cald4 /ɪmˈbed///ɪmˈbed/ |
| 19 | `embezzlement-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪmˈbez.əl.mənt/` / `/ɪmˈbez.əl.mənt/` | `/ɪmˈbez.əl.mənt/` / `/ɪmˈbez.əl.mənt/` | cald4 /ɪmˈbez.əl.mənt///ɪmˈbez.əl.mənt/ |
| 20 | `embrace-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪmˈbreɪs/` / `/ɪmˈbreɪs/` | `/ɪmˈbreɪs/` / `/ɪmˈbreɪs/` | cald4 /ɪmˈbreɪs///ɪmˈbreɪs/ |
| 21 | `eminent-adj` | `E.json` | **CORRECTED** | `/ˈem.ɪ.nənt/` / `/ˈem.ɪ.nənt/` | `/ˈem.ɪ.nənt/` / `/ˈem.ə.nənt/` | cald4 /ˈem.ɪ.nənt///ˈem.ə.nənt/ |
| 22 | `emit-v` | `E.json` | **CORRECTED** | `/iˈmɪt/` / `/iˈmɪt/` | `/ɪˈmɪt/` / `/ɪˈmɪt/` | cald4 /ɪˈmɪt///ɪˈmɪt/ |
| 23 | `emphasize-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ˈem.fə.saɪz/` / `/ˈem.fə.saɪz/` | `/ˈem.fə.saɪz/` / `/ˈem.fə.saɪz/` | cald4 /ˈem.fə.saɪz///ˈem.fə.saɪz/ |
| 24 | `employ-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪmˈplɔɪ/` / `/ɪmˈplɔɪ/` | `/ɪmˈplɔɪ/` / `/ɪmˈplɔɪ/` | cald4 /ɪmˈplɔɪ///ɪmˈplɔɪ/ |
| 25 | `employment-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪmˈplɔɪ.mənt/` / `/ɪmˈplɔɪ.mənt/` | `/ɪmˈplɔɪ.mənt/` / `/ɪmˈplɔɪ.mənt/` | cald4 /ɪmˈplɔɪ.mənt///ɪmˈplɔɪ.mənt/ |
| 26 | `enable-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪˈneɪ.bəl/` / `/ɪˈneɪ.bəl/` | `/ɪˈneɪ.bəl/` / `/ɪˈneɪ.bəl/` | cald4 /ɪˈneɪ.bəl///ɪˈneɪ.bəl/ |
| 27 | `enact-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪˈnækt/` / `/ɪˈnækt/` | `/ɪˈnækt/` / `/ɪˈnækt/` | cald4 /ɪˈnækt///ɪˈnækt/ |
| 28 | `endowment-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈdaʊ.mənt/` / `/ɪnˈdaʊ.mənt/` | `/ɪnˈdaʊ.mənt/` / `/ɪnˈdaʊ.mənt/` | cald4 /ɪnˈdaʊ.mənt///ɪnˈdaʊ.mənt/ |
| 29 | `engage-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈɡeɪdʒ/` / `/ɪnˈɡeɪdʒ/` | `/ɪnˈɡeɪdʒ/` / `/ɪnˈɡeɪdʒ/` | cald4 /ɪnˈɡeɪdʒ///ɪnˈɡeɪdʒ/ |
| 30 | `equipment-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪˈkwɪp.mənt/` / `/ɪˈkwɪp.mənt/` | `/ɪˈkwɪp.mənt/` / `/ɪˈkwɪp.mənt/` | cald4 /ɪˈkwɪp.mənt///ɪˈkwɪp.mənt/ |
| 31 | `escalate-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ˈes.kə.leɪt/` / `/ˈes.kə.leɪt/` | `/ˈes.kə.leɪt/` / `/ˈes.kə.leɪt/` | cald4 /ˈes.kə.leɪt///ˈes.kə.leɪt/ |
| 32 | `evidence-n` | `E.json` | **CORRECTED** | `/ˈe.və.dəns/` / `/ˈe.və.dəns/` | `/ˈev.ɪ.dəns/` / `/ˈe.və.dəns/` | cald4 /ˈev.ɪ.dəns///ˈev.ə.dəns/ |
| 33 | `exemption-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪɡˈzemp.ʃən/` / `/ɪɡˈzemp.ʃən/` | `/ɪɡˈzemp.ʃən/` / `/ɪɡˈzemp.ʃən/` | cald4 /ɪɡˈzemp.ʃən///ɪɡˈzemp.ʃən/ |
| 34 | `exhibit-v` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪɡˈzɪb.ɪt/` / `/ɪɡˈzɪb.ɪt/` | `/ɪɡˈzɪb.ɪt/` / `/ɪɡˈzɪb.ɪt/` | cald4 /ɪɡˈzɪb.ɪt///ɪɡˈzɪb.ɪt/ |
| 35 | `exhibition-n` | `E.json` | **CORRECTED** | `/ˌek.səˈbɪʃ.ən/` / `/ˌek.səˈbɪʃ.ən/` | `/ˌek.sɪˈbɪʃ.ən/` / `/ˌek.səˈbɪʃ.ən/` | cald4 /ˌek.sɪˈbɪʃ.ən///ˌek.səˈbɪʃ.ən/ |
| 36 | `expedite-v` | `E.json` | **CORRECTED** | `/ˈekspɪˌdaɪt/` / `/ˈekspɪˌdaɪt/` | `/ˈek.spə.daɪt/` / `/ˈek.spə.daɪt/` | cald4 /ˈek.spə.daɪt///ˈek.spə.daɪt/ |
| 37 | `expense-n` | `E.json` | **VERIFIED_NO_CHANGE** | `/ɪkˈspens/` / `/ɪkˈspens/` | `/ɪkˈspens/` / `/ɪkˈspens/` | cald4 /ɪkˈspens///ɪkˈspens/ |
| 38 | `fabricate-v` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfæb.rɪ.keɪt/` / `/ˈfæb.rɪ.keɪt/` | `/ˈfæb.rɪ.keɪt/` / `/ˈfæb.rɪ.keɪt/` | cald4 /ˈfæb.rɪ.keɪt///ˈfæb.rɪ.keɪt/ |
| 39 | `faculty-n` | `F.json` | **CORRECTED** | `/ˈfæk.əl.ti/` / `/ˈfæk.əl.ti/` | `/ˈfæk.əl.ti/` / `/ˈfæk.əl.t̬i/` | cald4 /ˈfæk.əl.ti///ˈfæk.əl.t̬i/ |
| 40 | `fatigue-n` | `F.json` | **VERIFIED_NO_CHANGE** | `/fəˈtiːɡ/` / `/fəˈtiːɡ/` | `/fəˈtiːɡ/` / `/fəˈtiːɡ/` | cald4 /fəˈtiːɡ///fəˈtiːɡ/ |
| 41 | `favorable-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfeɪ.vər.ə.bəl/` / `/ˈfeɪ.vər.ə.bəl/` | `/ˈfeɪ.vər.ə.bəl/` / `/ˈfeɪ.vər.ə.bəl/` | cald4 /ˈfeɪ.vər.ə.bəl///ˈfeɪ.vər.ə.bəl/ |
| 42 | `feasible-adj` | `F.json` | **CORRECTED** | `/ˈfi.zə.bəl/` / `/ˈfi.zə.bəl/` | `/ˈfiː.zə.bəl/` / `/ˈfiː.zə.bəl/` | cald4 /ˈfiː.zə.bəl///ˈfiː.zə.bəl/ |
| 43 | `federal-adj` | `F.json` | **CORRECTED** | `/ˈfed.ər.əl/` / `/ˈfed.ər.əl/` | `/ˈfed.ər.əl/` / `/ˈfed.ɚ.əl/` | cald4 /ˈfed.ər.əl///ˈfed.ɚ.əl/ |
| 44 | `feedback-n` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfiːd.bæk/` / `/ˈfiːd.bæk/` | `/ˈfiːd.bæk/` / `/ˈfiːd.bæk/` | cald4 /ˈfiːd.bæk///ˈfiːd.bæk/ |
| 45 | `fetch-v` | `F.json` | **VERIFIED_NO_CHANGE** | `/fetʃ/` / `/fetʃ/` | `/fetʃ/` / `/fetʃ/` | cald4 /fetʃ///fetʃ/ |
| 46 | `file-v` | `F.json` | **VERIFIED_NO_CHANGE** | `/faɪl/` / `/faɪl/` | `/faɪl/` / `/faɪl/` | cald4 /faɪl///faɪl/ |
| 47 | `final-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfaɪ.nəl/` / `/ˈfaɪ.nəl/` | `/ˈfaɪ.nəl/` / `/ˈfaɪ.nəl/` | cald4 /ˈfaɪ.nəl///ˈfaɪ.nəl/ |
| 48 | `finalize-v` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfaɪ.nəl.aɪz/` / `/ˈfaɪ.nəl.aɪz/` | `/ˈfaɪ.nəl.aɪz/` / `/ˈfaɪ.nəl.aɪz/` | cald4 /ˈfaɪ.nəl.aɪz///ˈfaɪ.nəl.aɪz/ |
| 49 | `financial-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/faɪˈnæn.ʃəl/` / `/faɪˈnæn.ʃəl/` | `/faɪˈnæn.ʃəl/` / `/faɪˈnæn.ʃəl/` | cald4 /faɪˈnæn.ʃəl///faɪˈnæn.ʃəl/ |
| 50 | `financially-adv` | `F.json` | **VERIFIED_NO_CHANGE** | `/faɪˈnæn.ʃə.li/` / `/faɪˈnæn.ʃə.li/` | `/faɪˈnæn.ʃə.li/` / `/faɪˈnæn.ʃə.li/` | cald4 /faɪˈnæn.ʃəl.i///faɪˈnæn.ʃəl.i/ |
| 51 | `financing-n` | `F.json` | **HOLD_SOURCE_CONFLICT** | `/ˈfaɪ.næn.sɪŋ/` / `/ˈfaɪ.næn.sɪŋ/` | `/ˈfaɪ.næn.sɪŋ/` / `/ˈfaɪ.næn.sɪŋ/` | cbed+cacd /ˈfaɪnænsɪŋ///fəˈnæn·sɪŋ, ˈfɑɪ·næn-/; Ox /ˈfaɪnænsɪŋ///ˈfaɪnænsɪŋ/ |
| 52 | `fine-n` | `F.json` | **VERIFIED_NO_CHANGE** | `/faɪn/` / `/faɪn/` | `/faɪn/` / `/faɪn/` | cald4 /faɪn///faɪn/ |
| 53 | `fiscal-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfɪ.skəl/` / `/ˈfɪ.skəl/` | `/ˈfɪ.skəl/` / `/ˈfɪ.skəl/` | cald4 /ˈfɪs.kəl///ˈfɪs.kəl/ |
| 54 | `fiscally-adv` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfɪs.kə.li/` / `/ˈfɪs.kə.li/` | `/ˈfɪs.kə.li/` / `/ˈfɪs.kə.li/` | cald4 /ˈfɪs.kəl.i///ˈfɪs.kəl.i/ |
| 55 | `fleet-n` | `F.json` | **CORRECTED** | `/flit/` / `/flit/` | `/fliːt/` / `/fliːt/` | cald4 /fliːt///fliːt/ |
| 56 | `flexible-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈflek.sə.bəl/` / `/ˈflek.sə.bəl/` | `/ˈflek.sə.bəl/` / `/ˈflek.sə.bəl/` | cald4 /ˈflek.sə.bəl///ˈflek.sə.bəl/ |
| 57 | `flexibly-adv` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈflek.sə.bli/` / `/ˈflek.sə.bli/` | `/ˈflek.sə.bli/` / `/ˈflek.sə.bli/` | cald4 /ˈflek.sə.bli///ˈflek.sə.bli/ |
| 58 | `franchisee-n` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˌfræn.tʃaɪˈziː/` / `/ˌfræn.tʃaɪˈziː/` | `/ˌfræn.tʃaɪˈziː/` / `/ˌfræn.tʃaɪˈziː/` | cald4 /ˌfræn.tʃaɪˈziː///ˌfræn.tʃaɪˈziː/ |
| 59 | `freight-n` | `F.json` | **VERIFIED_NO_CHANGE** | `/freɪt/` / `/freɪt/` | `/freɪt/` / `/freɪt/` | cald4 /freɪt///freɪt/ |
| 60 | `frequent-adj` | `F.json` | **VERIFIED_NO_CHANGE** | `/ˈfriː.kwənt/` / `/ˈfriː.kwənt/` | `/ˈfriː.kwənt/` / `/ˈfriː.kwənt/` | cald4 /ˈfriː.kwənt///ˈfriː.kwənt/ |
| 61 | `gadget-n` | `G.json` | **CORRECTED** | `/ˈɡædʒ.ɪt/` / `/ˈɡædʒ.ɪt/` | `/ˈɡædʒ.ɪt/` / `/ˈɡædʒ.ət/` | cald4 /ˈɡædʒ.ɪt///ˈɡædʒ.ət/ |
| 62 | `gala-n` | `G.json` | **CORRECTED** | `/ˈɡeɪ.lə/` / `/ˈɡeɪ.lə/` | `/ˈɡɑː.lə/` / `/ˈɡeɪ.lə/` | cald4 /ˈɡɑː.lə///ˈɡeɪ.lə/ |
| 63 | `gap-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡæp/` / `/ɡæp/` | `/ɡæp/` / `/ɡæp/` | cald4 /ɡæp///ɡæp/ |
| 64 | `gauge-v` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡeɪdʒ/` / `/ɡeɪdʒ/` | `/ɡeɪdʒ/` / `/ɡeɪdʒ/` | cald4 /ɡeɪdʒ///ɡeɪdʒ/ |
| 65 | `general-adj` | `G.json` | **VERIFIED_NO_CHANGE** | `/ˈdʒen.ər.əl/` / `/ˈdʒen.ər.əl/` | `/ˈdʒen.ər.əl/` / `/ˈdʒen.ər.əl/` | cald4 /ˈdʒen.ər.əl///ˈdʒen.ər.əl/ |
| 66 | `generous-adj` | `G.json` | **VERIFIED_NO_CHANGE** | `/ˈdʒen.ər.əs/` / `/ˈdʒen.ər.əs/` | `/ˈdʒen.ər.əs/` / `/ˈdʒen.ər.əs/` | cald4 /ˈdʒen.ər.əs///ˈdʒen.ər.əs/ |
| 67 | `giant-adj` | `G.json` | **VERIFIED_NO_CHANGE** | `/ˈdʒaɪ.ənt/` / `/ˈdʒaɪ.ənt/` | `/ˈdʒaɪ.ənt/` / `/ˈdʒaɪ.ənt/` | cald4 /ˈdʒaɪ.ənt///ˈdʒaɪ.ənt/ |
| 68 | `goods-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡʊdz/` / `/ɡʊdz/` | `/ɡʊdz/` / `/ɡʊdz/` | cbed /ɡʊdz//-; Ox /ɡʊdz///ɡʊdz/ |
| 69 | `grade-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡreɪd/` / `/ɡreɪd/` | `/ɡreɪd/` / `/ɡreɪd/` | cald4 /ɡreɪd///ɡreɪd/ |
| 70 | `grateful-adj` | `G.json` | **VERIFIED_NO_CHANGE** | `/ˈɡreɪt.fəl/` / `/ˈɡreɪt.fəl/` | `/ˈɡreɪt.fəl/` / `/ˈɡreɪt.fəl/` | cald4 /ˈɡreɪt.fəl///ˈɡreɪt.fəl/ |
| 71 | `gravity-n` | `G.json` | **CORRECTED** | `/ˈɡræv.ə.ti/` / `/ˈɡræv.ə.ti/` | `/ˈɡræv.ə.ti/` / `/ˈɡræv.ə.t̬i/` | cald4 /ˈɡræv.ə.ti///ˈɡræv.ə.t̬i/ |
| 72 | `grid-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡrɪd/` / `/ɡrɪd/` | `/ɡrɪd/` / `/ɡrɪd/` | cald4 /ɡrɪd///ɡrɪd/ |
| 73 | `grievance-n` | `G.json` | **CORRECTED** | `/ˈɡri.vəns/` / `/ˈɡri.vəns/` | `/ˈɡriː.vəns/` / `/ˈɡriː.vəns/` | cald4 /ˈɡriː.vəns///ˈɡriː.vəns/ |
| 74 | `ground-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ɡraʊnd/` / `/ɡraʊnd/` | `/ɡraʊnd/` / `/ɡraʊnd/` | cald4 /ɡraʊnd///ɡraʊnd/ |
| 75 | `groundskeeping-n` | `G.json` | **HOLD_NO_DIRECT_SOURCE** | `/ˈɡraʊndzˌkiː.pɪŋ/` / `/ˈɡraʊndzˌkiː.pɪŋ/` | `/ˈɡraʊndzˌkiː.pɪŋ/` / `/ˈɡraʊndzˌkiː.pɪŋ/` | cam-home-redirect |
| 76 | `guidance-n` | `G.json` | **VERIFIED_NO_CHANGE** | `/ˈɡaɪ.dəns/` / `/ˈɡaɪ.dəns/` | `/ˈɡaɪ.dəns/` / `/ˈɡaɪ.dəns/` | cald4 /ˈɡaɪ.dəns///ˈɡaɪ.dəns/ |
| 77 | `habit-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhæb.ɪt/` / `/ˈhæb.ɪt/` | `/ˈhæb.ɪt/` / `/ˈhæb.ɪt/` | cald4 /ˈhæb.ɪt///ˈhæb.ɪt/ |
| 78 | `halt-v` | `H.json` | **CORRECTED** | `/hɔːlt/` / `/hɔːlt/` | `/hɒlt/` / `/hɑːlt/` | cald4 /hɒlt///hɑːlt/ |
| 79 | `handbook-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhænd.bʊk/` / `/ˈhænd.bʊk/` | `/ˈhænd.bʊk/` / `/ˈhænd.bʊk/` | cald4 /ˈhænd.bʊk///ˈhænd.bʊk/ |
| 80 | `handling-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhænd.lɪŋ/` / `/ˈhænd.lɪŋ/` | `/ˈhænd.lɪŋ/` / `/ˈhænd.lɪŋ/` | cald4 /ˈhænd.lɪŋ///ˈhænd.lɪŋ/ |
| 81 | `handrail-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhænd.reɪl/` / `/ˈhænd.reɪl/` | `/ˈhænd.reɪl/` / `/ˈhænd.reɪl/` | cald4 /ˈhænd.reɪl///ˈhænd.reɪl/ |
| 82 | `handy-adj` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhæn.di/` / `/ˈhæn.di/` | `/ˈhæn.di/` / `/ˈhæn.di/` | cald4 /ˈhæn.di///ˈhæn.di/ |
| 83 | `haste-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/heɪst/` / `/heɪst/` | `/heɪst/` / `/heɪst/` | cald4 /heɪst///heɪst/ |
| 84 | `heal-v` | `H.json` | **VERIFIED_NO_CHANGE** | `/hiːl/` / `/hiːl/` | `/hiːl/` / `/hiːl/` | cald4 /hiːl///hiːl/ |
| 85 | `heating-n` | `H.json` | **CORRECTED** | `/ˈhi.tɪŋ/` / `/ˈhi.tɪŋ/` | `/ˈhiː.tɪŋ/` / `/ˈhiː.t̬ɪŋ/` | cald4 /ˈhiː.tɪŋ///ˈhiː.t̬ɪŋ/ |
| 86 | `heighten-v` | `H.json` | **CORRECTED** | `/ˈhaɪ.tən/` / `/ˈhaɪ.tən/` | `/ˈhaɪ.tən/` / `/ˈhaɪ.t̬ən/` | cald4 /ˈhaɪ.tən///ˈhaɪ.t̬ən/ |
| 87 | `hesitate-v` | `H.json` | **CORRECTED** | `/ˈhez.ɪ.teɪt/` / `/ˈhez.ɪ.teɪt/` | `/ˈhez.ɪ.teɪt/` / `/ˈhez.ə.teɪt/` | cald4 /ˈhez.ɪ.teɪt///ˈhez.ə.teɪt/ |
| 88 | `highlight-v` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhaɪ.laɪt/` / `/ˈhaɪ.laɪt/` | `/ˈhaɪ.laɪt/` / `/ˈhaɪ.laɪt/` | cald4 /ˈhaɪ.laɪt///ˈhaɪ.laɪt/ |
| 89 | `hint-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/hɪnt/` / `/hɪnt/` | `/hɪnt/` / `/hɪnt/` | cald4 /hɪnt///hɪnt/ |
| 90 | `horizon-n` | `H.json` | **VERIFIED_NO_CHANGE** | `/həˈraɪ.zən/` / `/həˈraɪ.zən/` | `/həˈraɪ.zən/` / `/həˈraɪ.zən/` | cald4 /həˈraɪ.zən///həˈraɪ.zən/ |
| 91 | `housekeeping-n` | `H.json` | **CORRECTED** | `/ˈhaʊsˌkiː.pɪŋ/` / `/ˈhaʊsˌkiː.pɪŋ/` | `/ˈhaʊs.kiː.pɪŋ/` / `/ˈhaʊs.kiː.pɪŋ/` | cald4 /ˈhaʊs.kiː.pɪŋ///ˈhaʊs.kiː.pɪŋ/ |
| 92 | `huge-adj` | `H.json` | **VERIFIED_NO_CHANGE** | `/hjuːdʒ/` / `/hjuːdʒ/` | `/hjuːdʒ/` / `/hjuːdʒ/` | cald4 /hjuːdʒ///hjuːdʒ/ |
| 93 | `humid-adj` | `H.json` | **VERIFIED_NO_CHANGE** | `/ˈhjuː.mɪd/` / `/ˈhjuː.mɪd/` | `/ˈhjuː.mɪd/` / `/ˈhjuː.mɪd/` | cald4 /ˈhjuː.mɪd///ˈhjuː.mɪd/ |
| 94 | `identical-adj` | `I.json` | **CORRECTED** | `/aɪˈden.tɪ.kəl/` / `/aɪˈden.tɪ.kəl/` | `/aɪˈden.tɪ.kəl/` / `/aɪˈden.t̬ə.kəl/` | cald4 /aɪˈden.tɪ.kəl///aɪˈden.t̬ə.kəl/ |
| 95 | `idle-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˈaɪ.dəl/` / `/ˈaɪ.dəl/` | `/ˈaɪ.dəl/` / `/ˈaɪ.dəl/` | cald4 /ˈaɪ.dəl///ˈaɪ.dəl/ |
| 96 | `illegal-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈliː.ɡəl/` / `/ɪˈliː.ɡəl/` | `/ɪˈliː.ɡəl/` / `/ɪˈliː.ɡəl/` | cald4 /ɪˈliː.ɡəl///ɪˈliː.ɡəl/ |
| 97 | `illustrate-v` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˈɪl.ə.streɪt/` / `/ˈɪl.ə.streɪt/` | `/ˈɪl.ə.streɪt/` / `/ˈɪl.ə.streɪt/` | cald4 /ˈɪl.ə.streɪt///ˈɪl.ə.streɪt/ |
| 98 | `imagine-v` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈmædʒ.ɪn/` / `/ɪˈmædʒ.ɪn/` | `/ɪˈmædʒ.ɪn/` / `/ɪˈmædʒ.ɪn/` | cald4 /ɪˈmædʒ.ɪn///ɪˈmædʒ.ɪn/ |
| 99 | `imitate-v` | `I.json` | **CORRECTED** | `/ˈɪm.ɪ.teɪt/` / `/ˈɪm.ɪ.teɪt/` | `/ˈɪm.ɪ.teɪt/` / `/ˈɪm.ə.teɪt/` | cald4 /ˈɪm.ɪ.teɪt///ˈɪm.ə.teɪt/ |
| 100 | `immediate-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈmiː.di.ət/` / `/ɪˈmiː.di.ət/` | `/ɪˈmiː.di.ət/` / `/ɪˈmiː.di.ət/` | cald4 /ɪˈmiː.di.ət///ɪˈmiː.di.ət/ |
| 101 | `immediately-adv` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈmiː.di.ət.li/` / `/ɪˈmiː.di.ət.li/` | `/ɪˈmiː.di.ət.li/` / `/ɪˈmiː.di.ət.li/` | cald4 /ɪˈmiː.di.ət.li///ɪˈmiː.di.ət.li/ |
| 102 | `immense-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈmens/` / `/ɪˈmens/` | `/ɪˈmens/` / `/ɪˈmens/` | cald4 /ɪˈmens///ɪˈmens/ |
| 103 | `imminent-adj` | `I.json` | **CORRECTED** | `/ˈɪm.ɪ.nənt/` / `/ˈɪm.ɪ.nənt/` | `/ˈɪm.ɪ.nənt/` / `/ˈɪm.ə.nənt/` | cald4 /ˈɪm.ɪ.nənt///ˈɪm.ə.nənt/ |
| 104 | `immune-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪˈmjuːn/` / `/ɪˈmjuːn/` | `/ɪˈmjuːn/` / `/ɪˈmjuːn/` | cald4 /ɪˈmjuːn///ɪˈmjuːn/ |
| 105 | `impact-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˈɪm.pækt/` / `/ˈɪm.pækt/` | `/ˈɪm.pækt/` / `/ˈɪm.pækt/` | cald4 /ˈɪm.pækt///ˈɪm.pækt/ |
| 106 | `implement-v` | `I.json` | **CORRECTED** | `/ˈɪm.plə.mənt/` / `/ˈɪm.plə.mənt/` | `/ˈɪm.plɪ.ment/` / `/ˈɪm.plə.ment/` | cald4 /ˈɪm.plɪ.ment///ˈɪm.plə.ment/ |
| 107 | `implementation-n` | `I.json` | **CORRECTED** | `/ˌɪm.plə.menˈteɪ.ʃən/` / `/ˌɪm.plə.menˈteɪ.ʃən/` | `/ˌɪm.plɪ.menˈteɪ.ʃən/` / `/ˌɪm.plə.menˈteɪ.ʃən/` | cald4 /ˌɪm.plɪ.menˈteɪ.ʃən///ˌɪm.plə.menˈteɪ.ʃən/ |
| 108 | `income-n` | `I.json` | **CORRECTED** | `/ˈɪn.kʌm/` / `/ˈɪn.kʌm/` | `/ˈɪŋ.kʌm/` / `/ˈɪn.kʌm/` | cald4 /ˈɪŋ.kʌm///ˈɪn.kʌm/ |
| 109 | `incurrence-n` | `I.json` | **HOLD_NO_DIRECT_SOURCE** | `/ɪnˈkɜːr.əns/` / `/ɪnˈkɜːr.əns/` | `/ɪnˈkɜːr.əns/` / `/ɪnˈkɜːr.əns/` | cam-home-redirect |
| 110 | `indicate-v` | `I.json` | **CORRECTED** | `/ˈɪn.də.keɪt/` / `/ˈɪn.də.keɪt/` | `/ˈɪn.dɪ.keɪt/` / `/ˈɪn.də.keɪt/` | cald4 /ˈɪn.dɪ.keɪt///ˈɪn.də.keɪt/ |
| 111 | `indispensable-adj` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˌɪn.dɪˈspen.sə.bəl/` / `/ˌɪn.dɪˈspen.sə.bəl/` | `/ˌɪn.dɪˈspen.sə.bəl/` / `/ˌɪn.dɪˈspen.sə.bəl/` | cald4 /ˌɪn.dɪˈspen.sə.bəl///ˌɪn.dɪˈspen.sə.bəl/ |
| 112 | `industry-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˈɪn.də.stri/` / `/ˈɪn.də.stri/` | `/ˈɪn.də.stri/` / `/ˈɪn.də.stri/` | cald4 /ˈɪn.də.stri///ˈɪn.də.stri/ |
| 113 | `inflation-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈfleɪ.ʃən/` / `/ɪnˈfleɪ.ʃən/` | `/ɪnˈfleɪ.ʃən/` / `/ɪnˈfleɪ.ʃən/` | cald4 /ɪnˈfleɪ.ʃən///ɪnˈfleɪ.ʃən/ |
| 114 | `infringement-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈfrɪndʒ.mənt/` / `/ɪnˈfrɪndʒ.mənt/` | `/ɪnˈfrɪndʒ.mənt/` / `/ɪnˈfrɪndʒ.mənt/` | cald4 /ɪnˈfrɪndʒ.mənt///ɪnˈfrɪndʒ.mənt/ |
| 115 | `ingredient-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈɡriː.di.ənt/` / `/ɪnˈɡriː.di.ənt/` | `/ɪnˈɡriː.di.ənt/` / `/ɪnˈɡriː.di.ənt/` | cald4 /ɪnˈɡriː.di.ənt///ɪnˈɡriː.di.ənt/ |
| 116 | `innovative-adj` | `I.json` | **CORRECTED** | `/ˈɪn.ə.veɪ.tɪv/` / `/ˈɪn.ə.veɪ.tɪv/` | `/ˈɪn.ə.və.tɪv/` / `/ˈɪn.ə.veɪ.t̬ɪv/` | cald4 /ˈɪn.ə.və.tɪv///ˈɪn.ə.veɪ.t̬ɪv/ |
| 117 | `inspect-v` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈspekt/` / `/ɪnˈspekt/` | `/ɪnˈspekt/` / `/ɪnˈspekt/` | cald4 /ɪnˈspekt///ɪnˈspekt/ |
| 118 | `install-v` | `I.json` | **CORRECTED** | `/ɪnˈstɔːl/` / `/ɪnˈstɔːl/` | `/ɪnˈstɔːl/` / `/ɪnˈstɑːl/` | cald4 /ɪnˈstɔːl///ɪnˈstɑːl/ |
| 119 | `installation-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ˌɪn.stəˈleɪ.ʃən/` / `/ˌɪn.stəˈleɪ.ʃən/` | `/ˌɪn.stəˈleɪ.ʃən/` / `/ˌɪn.stəˈleɪ.ʃən/` | cald4 /ˌɪn.stəˈleɪ.ʃən///ˌɪn.stəˈleɪ.ʃən/ |
| 120 | `instruction-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈstrʌk.ʃən/` / `/ɪnˈstrʌk.ʃən/` | `/ɪnˈstrʌk.ʃən/` / `/ɪnˈstrʌk.ʃən/` | cald4 /ɪnˈstrʌk.ʃən///ɪnˈstrʌk.ʃən/ |
| 121 | `insulation-n` | `I.json` | **CORRECTED** | `/ˌɪn.səˈleɪ.ʃən/` / `/ˌɪn.səˈleɪ.ʃən/` | `/ˌɪn.sjəˈleɪ.ʃən/` / `/ˌɪn.səˈleɪ.ʃən/` | cald4 /ˌɪn.sjəˈleɪ.ʃən///ˌɪn.səˈleɪ.ʃən/ |
| 122 | `integration-n` | `I.json` | **CORRECTED** | `/ˌɪn.təˈɡreɪ.ʃən/` / `/ˌɪn.təˈɡreɪ.ʃən/` | `/ˌɪn.tɪˈɡreɪ.ʃən/` / `/ˌɪn.t̬əˈɡreɪ.ʃən/` | cald4 /ˌɪn.tɪˈɡreɪ.ʃən///ˌɪn.t̬əˈɡreɪ.ʃən/ |
| 123 | `investment-n` | `I.json` | **VERIFIED_NO_CHANGE** | `/ɪnˈvest.mənt/` / `/ɪnˈvest.mənt/` | `/ɪnˈvest.mənt/` / `/ɪnˈvest.mənt/` | cald4 /ɪnˈvest.mənt///ɪnˈvest.mənt/ |
| 124 | `invoiceable-adj` | `I.json` | **HOLD_NO_DIRECT_SOURCE** | `/ˈɪn.vɔɪ.sə.bəl/` / `/ˈɪn.vɔɪ.sə.bəl/` | `/ˈɪn.vɔɪ.sə.bəl/` / `/ˈɪn.vɔɪ.sə.bəl/` | cam-home-redirect |
| 125 | `joint-adj` | `J.json` | **VERIFIED_NO_CHANGE** | `/dʒɔɪnt/` / `/dʒɔɪnt/` | `/dʒɔɪnt/` / `/dʒɔɪnt/` | cald4 /dʒɔɪnt///dʒɔɪnt/ |
| 126 | `jointly-adv` | `J.json` | **VERIFIED_NO_CHANGE** | `/ˈdʒɔɪnt.li/` / `/ˈdʒɔɪnt.li/` | `/ˈdʒɔɪnt.li/` / `/ˈdʒɔɪnt.li/` | cald4 /ˈdʒɔɪnt.li///ˈdʒɔɪnt.li/ |
| 127 | `judge-v` | `J.json` | **VERIFIED_NO_CHANGE** | `/dʒʌdʒ/` / `/dʒʌdʒ/` | `/dʒʌdʒ/` / `/dʒʌdʒ/` | cald4 /dʒʌdʒ///dʒʌdʒ/ |
| 128 | `judicial-adj` | `J.json` | **VERIFIED_NO_CHANGE** | `/dʒuːˈdɪʃ.əl/` / `/dʒuːˈdɪʃ.əl/` | `/dʒuːˈdɪʃ.əl/` / `/dʒuːˈdɪʃ.əl/` | cald4 /dʒuːˈdɪʃ.əl///dʒuːˈdɪʃ.əl/ |
| 129 | `junction-n` | `J.json` | **VERIFIED_NO_CHANGE** | `/ˈdʒʌŋk.ʃən/` / `/ˈdʒʌŋk.ʃən/` | `/ˈdʒʌŋk.ʃən/` / `/ˈdʒʌŋk.ʃən/` | cald4 /ˈdʒʌŋk.ʃən///ˈdʒʌŋk.ʃən/ |
| 130 | `juvenile-adj` | `J.json` | **CORRECTED** | `/ˈdʒuː.və.nəl/` / `/ˈdʒuː.və.nəl/` | `/ˈdʒuː.vən.aɪl/` / `/ˈdʒuː.və.nəl/` | cald4 /ˈdʒuː.vən.aɪl///ˈdʒuː.vən.aɪl/ |
| 131 | `keen-adj` | `K.json` | **VERIFIED_NO_CHANGE** | `/kiːn/` / `/kiːn/` | `/kiːn/` / `/kiːn/` | cald4 /kiːn///kiːn/ |
| 132 | `kit-n` | `K.json` | **VERIFIED_NO_CHANGE** | `/kɪt/` / `/kɪt/` | `/kɪt/` / `/kɪt/` | cald4 /kɪt///kɪt/ |
| 133 | `lack-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/læk/` / `/læk/` | `/læk/` / `/læk/` | cald4 /læk///læk/ |
| 134 | `lag-v` | `L.json` | **VERIFIED_NO_CHANGE** | `/læɡ/` / `/læɡ/` | `/læɡ/` / `/læɡ/` | cald4 /læɡ///læɡ/ |
| 135 | `landfill-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/ˈlænd.fɪl/` / `/ˈlænd.fɪl/` | `/ˈlænd.fɪl/` / `/ˈlænd.fɪl/` | cald4 /ˈlænd.fɪl///ˈlænd.fɪl/ |
| 136 | `lane-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/leɪn/` / `/leɪn/` | `/leɪn/` / `/leɪn/` | cald4 /leɪn///leɪn/ |
| 137 | `lapse-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/læps/` / `/læps/` | `/læps/` / `/læps/` | cald4 /læps///læps/ |
| 138 | `latest-adj` | `L.json` | **CORRECTED** | `/ˈleɪ.tɪst/` / `/ˈleɪ.tɪst/` | `/ˈleɪ.tɪst/` / `/ˈleɪ.t̬ɪst/` | cald4 /ˈleɪ.tɪst///ˈleɪ.t̬ɪst/ |
| 139 | `layout-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/ˈleɪ.aʊt/` / `/ˈleɪ.aʊt/` | `/ˈleɪ.aʊt/` / `/ˈleɪ.aʊt/` | cald4 /ˈleɪ.aʊt///ˈleɪ.aʊt/ |
| 140 | `legal-adj` | `L.json` | **VERIFIED_NO_CHANGE** | `/ˈliː.ɡəl/` / `/ˈliː.ɡəl/` | `/ˈliː.ɡəl/` / `/ˈliː.ɡəl/` | cald4 /ˈliː.ɡəl///ˈliː.ɡəl/ |
| 141 | `levy-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/ˈlevi/` / `/ˈlevi/` | `/ˈlevi/` / `/ˈlevi/` | cald4 /ˈlev.i///ˈlev.i/ |
| 142 | `lien-n` | `L.json` | **CORRECTED** | `/liːn/` / `/liːn/` | `/ˈliː.ən/` / `/ˈliː.ən/` | cald4 /ˈliː.ən///ˈliː.ən/ |
| 143 | `logistics-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/ləˈdʒɪs.tɪks/` / `/ləˈdʒɪs.tɪks/` | `/ləˈdʒɪs.tɪks/` / `/ləˈdʒɪs.tɪks/` | cald4 /ləˈdʒɪs.tɪks///ləˈdʒɪs.tɪks/ |
| 144 | `loyalty-n` | `L.json` | **CORRECTED** | `/ˈlɔɪ.əl.ti/` / `/ˈlɔɪ.əl.ti/` | `/ˈlɔɪ.əl.ti/` / `/ˈlɔɪ.əl.t̬i/` | cald4 /ˈlɔɪ.əl.ti///ˈlɔɪ.əl.t̬i/ |
| 145 | `luggage-n` | `L.json` | **VERIFIED_NO_CHANGE** | `/ˈlʌɡ.ɪdʒ/` / `/ˈlʌɡ.ɪdʒ/` | `/ˈlʌɡ.ɪdʒ/` / `/ˈlʌɡ.ɪdʒ/` | cald4 /ˈlʌɡ.ɪdʒ///ˈlʌɡ.ɪdʒ/ |
| 146 | `maintain-v` | `M.json` | **VERIFIED_NO_CHANGE** | `/meɪnˈteɪn/` / `/meɪnˈteɪn/` | `/meɪnˈteɪn/` / `/meɪnˈteɪn/` | cald4 /meɪnˈteɪn///meɪnˈteɪn/ |
| 147 | `maintenance-n` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˈmeɪn.tən.əns/` / `/ˈmeɪn.tən.əns/` | `/ˈmeɪn.tən.əns/` / `/ˈmeɪn.tən.əns/` | cald4 /ˈmeɪn.tən.əns///ˈmeɪn.tən.əns/ |
| 148 | `manage-v` | `M.json` | **CORRECTED** | `/ˈmæn.ɪdʒ/` / `/ˈmæn.ɪdʒ/` | `/ˈmæn.ɪdʒ/` / `/ˈmæn.ədʒ/` | cald4 /ˈmæn.ɪdʒ///ˈmæn.ədʒ/ |
| 149 | `manifest-n` | `M.json` | **CORRECTED** | `/ˈmæn.ə.fest/` / `/ˈmæn.ə.fest/` | `/ˈmæn.ɪ.fest/` / `/ˈmæn.ə.fest/` | cald4 /ˈmæn.ɪ.fest///ˈmæn.ə.fest/ |
| 150 | `masonry-n` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˈmeɪ.sən.ri/` / `/ˈmeɪ.sən.ri/` | `/ˈmeɪ.sən.ri/` / `/ˈmeɪ.sən.ri/` | cald4 /ˈmeɪ.sən.ri///ˈmeɪ.sən.ri/ |
| 151 | `massive-adj` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˈmæs.ɪv/` / `/ˈmæs.ɪv/` | `/ˈmæs.ɪv/` / `/ˈmæs.ɪv/` | cald4 /ˈmæs.ɪv///ˈmæs.ɪv/ |
| 152 | `maximize-v` | `M.json` | **CORRECTED** | `/ˈmæk.sə.maɪz/` / `/ˈmæk.sə.maɪz/` | `/ˈmæk.sɪ.maɪz/` / `/ˈmæk.sə.maɪz/` | cald4 /ˈmæk.sɪ.maɪz///ˈmæk.sə.maɪz/ |
| 153 | `menu-n` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˈmen.juː/` / `/ˈmen.juː/` | `/ˈmen.juː/` / `/ˈmen.juː/` | cald4 /ˈmen.juː///ˈmen.juː/ |
| 154 | `method-n` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˈmeθ.əd/` / `/ˈmeθ.əd/` | `/ˈmeθ.əd/` / `/ˈmeθ.əd/` | cald4 /ˈmeθ.əd///ˈmeθ.əd/ |
| 155 | `minimize-v` | `M.json` | **CORRECTED** | `/ˈmɪn.ə.maɪz/` / `/ˈmɪn.ə.maɪz/` | `/ˈmɪn.ɪ.maɪz/` / `/ˈmɪn.ə.maɪz/` | cald4 /ˈmɪn.ɪ.maɪz///ˈmɪn.ə.maɪz/ |
| 156 | `misstatement-n` | `M.json` | **VERIFIED_NO_CHANGE** | `/ˌmɪsˈsteɪt.mənt/` / `/ˌmɪsˈsteɪt.mənt/` | `/ˌmɪsˈsteɪt.mənt/` / `/ˌmɪsˈsteɪt.mənt/` | cald4 /ˌmɪsˈsteɪt.mənt///ˌmɪsˈsteɪt.mənt/ |
| 157 | `naive-adj` | `N.json` | **VERIFIED_NO_CHANGE** | `/naɪˈiːv/` / `/naɪˈiːv/` | `/naɪˈiːv/` / `/naɪˈiːv/` | cald4 /naɪˈiːv///naɪˈiːv/ |
| 158 | `native-adj` | `N.json` | **CORRECTED** | `/ˈneɪ.tɪv/` / `/ˈneɪ.tɪv/` | `/ˈneɪ.tɪv/` / `/ˈneɪ.t̬ɪv/` | cald4 /ˈneɪ.tɪv///ˈneɪ.t̬ɪv/ |
| 159 | `navigate-v` | `N.json` | **CORRECTED** | `/ˈnæv.ɪ.ɡeɪt/` / `/ˈnæv.ɪ.ɡeɪt/` | `/ˈnæv.ɪ.ɡeɪt/` / `/ˈnæv.ə.ɡeɪt/` | cald4 /ˈnæv.ɪ.ɡeɪt///ˈnæv.ə.ɡeɪt/ |
| 160 | `neat-adj` | `N.json` | **VERIFIED_NO_CHANGE** | `/niːt/` / `/niːt/` | `/niːt/` / `/niːt/` | cald4 /niːt///niːt/ |
| 161 | `necessity-n` | `N.json` | **CORRECTED** | `/nəˈses.ə.ti/` / `/nəˈses.ə.ti/` | `/nəˈses.ə.ti/` / `/nəˈses.ə.t̬i/` | cald4 /nəˈses.ə.ti///nəˈses.ə.t̬i/ |
| 162 | `neglect-v` | `N.json` | **VERIFIED_NO_CHANGE** | `/nɪˈɡlekt/` / `/nɪˈɡlekt/` | `/nɪˈɡlekt/` / `/nɪˈɡlekt/` | cald4 /nɪˈɡlekt///nɪˈɡlekt/ |
| 163 | `negligence-n` | `N.json` | **CORRECTED** | `/ˈneɡ.lə.dʒəns/` / `/ˈneɡ.lə.dʒəns/` | `/ˈneɡ.lɪ.dʒəns/` / `/ˈneɡ.lə.dʒəns/` | cald4 /ˈneɡ.lɪ.dʒəns///ˈneɡ.lə.dʒəns/ |
| 164 | `negligible-adj` | `N.json` | **CORRECTED** | `/ˈneɡ.lə.dʒə.bəl/` / `/ˈneɡ.lə.dʒə.bəl/` | `/ˈneɡ.lɪ.dʒə.bəl/` / `/ˈneɡ.lə.dʒə.bəl/` | cald4 /ˈneɡ.lɪ.dʒə.bəl///ˈneɡ.lə.dʒə.bəl/ |
| 165 | `oblige-v` | `O.json` | **VERIFIED_NO_CHANGE** | `/əˈblaɪdʒ/` / `/əˈblaɪdʒ/` | `/əˈblaɪdʒ/` / `/əˈblaɪdʒ/` | cald4 /əˈblaɪdʒ///əˈblaɪdʒ/ |
| 166 | `obtain-v` | `O.json` | **VERIFIED_NO_CHANGE** | `/əbˈteɪn/` / `/əbˈteɪn/` | `/əbˈteɪn/` / `/əbˈteɪn/` | cald4 /əbˈteɪn///əbˈteɪn/ |
| 167 | `occasion-n` | `O.json` | **VERIFIED_NO_CHANGE** | `/əˈkeɪ.ʒən/` / `/əˈkeɪ.ʒən/` | `/əˈkeɪ.ʒən/` / `/əˈkeɪ.ʒən/` | cald4 /əˈkeɪ.ʒən///əˈkeɪ.ʒən/ |
| 168 | `offend-v` | `O.json` | **VERIFIED_NO_CHANGE** | `/əˈfend/` / `/əˈfend/` | `/əˈfend/` / `/əˈfend/` | cald4 /əˈfend///əˈfend/ |
| 169 | `outcome-n` | `O.json` | **VERIFIED_NO_CHANGE** | `/ˈaʊt.kʌm/` / `/ˈaʊt.kʌm/` | `/ˈaʊt.kʌm/` / `/ˈaʊt.kʌm/` | cald4 /ˈaʊt.kʌm///ˈaʊt.kʌm/ |
| 170 | `outlay-n` | `O.json` | **VERIFIED_NO_CHANGE** | `/ˈaʊt.leɪ/` / `/ˈaʊt.leɪ/` | `/ˈaʊt.leɪ/` / `/ˈaʊt.leɪ/` | cald4 /ˈaʊt.leɪ///ˈaʊt.leɪ/ |
| 171 | `outlook-n` | `O.json` | **VERIFIED_NO_CHANGE** | `/ˈaʊt.lʊk/` / `/ˈaʊt.lʊk/` | `/ˈaʊt.lʊk/` / `/ˈaʊt.lʊk/` | cald4 /ˈaʊt.lʊk///ˈaʊt.lʊk/ |
| 172 | `packaging-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpæk.ɪ.dʒɪŋ/` / `/ˈpæk.ɪ.dʒɪŋ/` | `/ˈpæk.ɪ.dʒɪŋ/` / `/ˈpæk.ɪ.dʒɪŋ/` | cald4 /ˈpæk.ɪ.dʒɪŋ///ˈpæk.ɪ.dʒɪŋ/ |
| 173 | `pact-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/pækt/` / `/pækt/` | `/pækt/` / `/pækt/` | cald4 /pækt///pækt/ |
| 174 | `pallet-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpæl.ɪt/` / `/ˈpæl.ɪt/` | `/ˈpæl.ɪt/` / `/ˈpæl.ɪt/` | cald4 /ˈpæl.ɪt///ˈpæl.ɪt/ |
| 175 | `pamphlet-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpæm.flət/` / `/ˈpæm.flət/` | `/ˈpæm.flət/` / `/ˈpæm.flət/` | cald4 /ˈpæm.flət///ˈpæm.flət/ |
| 176 | `panel-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpæn.əl/` / `/ˈpæn.əl/` | `/ˈpæn.əl/` / `/ˈpæn.əl/` | cald4 /ˈpæn.əl///ˈpæn.əl/ |
| 177 | `patronage-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpæt.rə.nɪdʒ/` / `/ˈpæt.rə.nɪdʒ/` | `/ˈpæt.rə.nɪdʒ/` / `/ˈpæt.rə.nɪdʒ/` | cald4 /ˈpæt.rə.nɪdʒ///ˈpæt.rə.nɪdʒ/ |
| 178 | `payable-adj` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpeɪ.ə.bəl/` / `/ˈpeɪ.ə.bəl/` | `/ˈpeɪ.ə.bəl/` / `/ˈpeɪ.ə.bəl/` | cald4 /ˈpeɪ.ə.bəl///ˈpeɪ.ə.bəl/ |
| 179 | `payment-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpeɪ.mənt/` / `/ˈpeɪ.mənt/` | `/ˈpeɪ.mənt/` / `/ˈpeɪ.mənt/` | cald4 /ˈpeɪ.mənt///ˈpeɪ.mənt/ |
| 180 | `penalty-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpe.nəl.ti/` / `/ˈpe.nəl.ti/` | `/ˈpe.nəl.ti/` / `/ˈpe.nəl.ti/` | cald4 /ˈpen.əl.ti///ˈpen.əl.ti/ |
| 181 | `pending-adj` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpen.dɪŋ/` / `/ˈpen.dɪŋ/` | `/ˈpen.dɪŋ/` / `/ˈpen.dɪŋ/` | cald4 /ˈpen.dɪŋ///ˈpen.dɪŋ/ |
| 182 | `penetrate-v` | `P.json` | **CORRECTED** | `/ˈpen.ə.treɪt/` / `/ˈpen.ə.treɪt/` | `/ˈpen.ɪ.treɪt/` / `/ˈpen.ə.treɪt/` | cald4 /ˈpen.ɪ.treɪt///ˈpen.ə.treɪt/ |
| 183 | `pension-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpenʃən/` / `/ˈpenʃən/` | `/ˈpenʃən/` / `/ˈpenʃən/` | cald4 /ˈpen.ʃən///ˈpen.ʃən/ |
| 184 | `placement-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpleɪ.smənt/` / `/ˈpleɪ.smənt/` | `/ˈpleɪ.smənt/` / `/ˈpleɪ.smənt/` | cald4 /ˈpleɪs.mənt///ˈpleɪs.mənt/ |
| 185 | `plumbing-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈplʌm.ɪŋ/` / `/ˈplʌm.ɪŋ/` | `/ˈplʌm.ɪŋ/` / `/ˈplʌm.ɪŋ/` | cald4 /ˈplʌm.ɪŋ///ˈplʌm.ɪŋ/ |
| 186 | `premise-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈprem.ɪs/` / `/ˈprem.ɪs/` | `/ˈprem.ɪs/` / `/ˈprem.ɪs/` | cald4 /ˈprem.ɪs///ˈprem.ɪs/ |
| 187 | `premises-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈprem.ɪ.sɪz/` / `/ˈprem.ɪ.sɪz/` | `/ˈprem.ɪ.sɪz/` / `/ˈprem.ɪ.sɪz/` | cald4 /ˈprem.ɪ.sɪz///ˈprem.ɪ.sɪz/ |
| 188 | `premium-n` | `P.json` | **CORRECTED** | `/ˈpri.mi.əm/` / `/ˈpri.mi.əm/` | `/ˈpriː.mi.əm/` / `/ˈpriː.mi.əm/` | cald4 /ˈpriː.mi.əm///ˈpriː.mi.əm/ |
| 189 | `prepayment-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˌpriːˈpeɪ.mənt/` / `/ˌpriːˈpeɪ.mənt/` | `/ˌpriːˈpeɪ.mənt/` / `/ˌpriːˈpeɪ.mənt/` | cald4 /ˌpriːˈpeɪ.mənt///ˌpriːˈpeɪ.mənt/ |
| 190 | `prescribe-v` | `P.json` | **VERIFIED_NO_CHANGE** | `/prɪˈskraɪb/` / `/prɪˈskraɪb/` | `/prɪˈskraɪb/` / `/prɪˈskraɪb/` | cald4 /prɪˈskraɪb///prɪˈskraɪb/ |
| 191 | `prescription-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/prɪˈskrɪp.ʃən/` / `/prɪˈskrɪp.ʃən/` | `/prɪˈskrɪp.ʃən/` / `/prɪˈskrɪp.ʃən/` | cald4 /prɪˈskrɪp.ʃən///prɪˈskrɪp.ʃən/ |
| 192 | `preside-v` | `P.json` | **VERIFIED_NO_CHANGE** | `/prɪˈzaɪd/` / `/prɪˈzaɪd/` | `/prɪˈzaɪd/` / `/prɪˈzaɪd/` | cald4 /prɪˈzaɪd///prɪˈzaɪd/ |
| 193 | `pretax-adj` | `P.json` | **HOLD_NO_DIRECT_SOURCE** | `/ˌpriˈtæks/` / `/ˌpriˈtæks/` | `/ˌpriˈtæks/` / `/ˌpriˈtæks/` | cacd -//ˌpriˈtæks/ |
| 194 | `prevent-v` | `P.json` | **VERIFIED_NO_CHANGE** | `/prɪˈvent/` / `/prɪˈvent/` | `/prɪˈvent/` / `/prɪˈvent/` | cald4 /prɪˈvent///prɪˈvent/ |
| 195 | `previous-adj` | `P.json` | **VERIFIED_NO_CHANGE** | `/ˈpriː.vi.əs/` / `/ˈpriː.vi.əs/` | `/ˈpriː.vi.əs/` / `/ˈpriː.vi.əs/` | cald4 /ˈpriː.vi.əs///ˈpriː.vi.əs/ |
| 196 | `projection-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/prəˈdʒekʃən/` / `/prəˈdʒekʃən/` | `/prəˈdʒekʃən/` / `/prəˈdʒekʃən/` | cald4 /prəˈdʒek.ʃən///prəˈdʒek.ʃən/ |
| 197 | `protective-n` | `P.json` | **VERIFIED_NO_CHANGE** | `/prəˈtek.tɪv/` / `/prəˈtek.tɪv/` | `/prəˈtek.tɪv/` / `/prəˈtek.tɪv/` | cald4 /prəˈtek.tɪv///prəˈtek.tɪv/ |
| 198 | `provisionally-adv` | `P.json` | **VERIFIED_NO_CHANGE** | `/prəˈvɪʒ.ən.əl.i/` / `/prəˈvɪʒ.ən.əl.i/` | `/prəˈvɪʒ.ən.əl.i/` / `/prəˈvɪʒ.ən.əl.i/` | cald4 /prəˈvɪʒ.ən.əl.i///prəˈvɪʒ.ən.əl.i/ |
| 199 | `radical-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈræd.ɪ.kəl/` / `/ˈræd.ɪ.kəl/` | `/ˈræd.ɪ.kəl/` / `/ˈræd.ɪ.kəl/` | cald4 /ˈræd.ɪ.kəl///ˈræd.ɪ.kəl/ |
| 200 | `rail-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/reɪl/` / `/reɪl/` | `/reɪl/` / `/reɪl/` | cald4 /reɪl///reɪl/ |
| 201 | `rainfall-n` | `R.json` | **CORRECTED** | `/ˈreɪn.fɔːl/` / `/ˈreɪn.fɔːl/` | `/ˈreɪn.fɔːl/` / `/ˈreɪn.fɑːl/` | cald4 /ˈreɪn.fɔːl///ˈreɪn.fɑːl/ |
| 202 | `random-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈræn.dəm/` / `/ˈræn.dəm/` | `/ˈræn.dəm/` / `/ˈræn.dəm/` | cald4 /ˈræn.dəm///ˈræn.dəm/ |
| 203 | `rank-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ræŋk/` / `/ræŋk/` | `/ræŋk/` / `/ræŋk/` | cald4 /ræŋk///ræŋk/ |
| 204 | `rapid-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈræp.ɪd/` / `/ˈræp.ɪd/` | `/ˈræp.ɪd/` / `/ˈræp.ɪd/` | cald4 /ˈræp.ɪd///ˈræp.ɪd/ |
| 205 | `rational-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈræʃ.ən.əl/` / `/ˈræʃ.ən.əl/` | `/ˈræʃ.ən.əl/` / `/ˈræʃ.ən.əl/` | cald4 /ˈræʃ.ən.əl///ˈræʃ.ən.əl/ |
| 206 | `raw-adj` | `R.json` | **CORRECTED** | `/rɔː/` / `/rɔː/` | `/rɔː/` / `/rɑː/` | cald4 /rɔː///rɑː/ |
| 207 | `react-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/riˈækt/` / `/riˈækt/` | `/riˈækt/` / `/riˈækt/` | cald4 /riˈækt///riˈækt/ |
| 208 | `readily-adv` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈred.əl.i/` / `/ˈred.əl.i/` | `/ˈred.əl.i/` / `/ˈred.əl.i/` | cald4 /ˈred.əl.i///ˈred.əl.i/ |
| 209 | `reallocate-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌriːˈæl.ə.keɪt/` / `/ˌriːˈæl.ə.keɪt/` | `/ˌriːˈæl.ə.keɪt/` / `/ˌriːˈæl.ə.keɪt/` | cald4 /ˌriːˈæl.ə.keɪt///ˌriːˈæl.ə.keɪt/ |
| 210 | `reasonable-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈriː.zən.ə.bəl/` / `/ˈriː.zən.ə.bəl/` | `/ˈriː.zən.ə.bəl/` / `/ˈriː.zən.ə.bəl/` | cald4 /ˈriː.zən.ə.bəl///ˈriː.zən.ə.bəl/ |
| 211 | `rebate-n` | `R.json` | **CORRECTED** | `/ˈribeɪt/` / `/ˈribeɪt/` | `/ˈriː.beɪt/` / `/ˈriː.beɪt/` | cald4 /ˈriː.beɪt///ˈriː.beɪt/ |
| 212 | `receipt-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈsiːt/` / `/rɪˈsiːt/` | `/rɪˈsiːt/` / `/rɪˈsiːt/` | cald4 /rɪˈsiːt///rɪˈsiːt/ |
| 213 | `recent-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈriː.sənt/` / `/ˈriː.sənt/` | `/ˈriː.sənt/` / `/ˈriː.sənt/` | cald4 /ˈriː.sənt///ˈriː.sənt/ |
| 214 | `recipient-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈsɪp.i.ənt/` / `/rɪˈsɪp.i.ənt/` | `/rɪˈsɪp.i.ənt/` / `/rɪˈsɪp.i.ənt/` | cald4 /rɪˈsɪp.i.ənt///rɪˈsɪp.i.ənt/ |
| 215 | `recommend-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌrek.əˈmend/` / `/ˌrek.əˈmend/` | `/ˌrek.əˈmend/` / `/ˌrek.əˈmend/` | cald4 /ˌrek.əˈmend///ˌrek.əˈmend/ |
| 216 | `reconcile-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈrek.ən.saɪl/` / `/ˈrek.ən.saɪl/` | `/ˈrek.ən.saɪl/` / `/ˈrek.ən.saɪl/` | cald4 /ˈrek.ən.saɪl///ˈrek.ən.saɪl/ |
| 217 | `recruit-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈkruːt/` / `/rɪˈkruːt/` | `/rɪˈkruːt/` / `/rɪˈkruːt/` | cald4 /rɪˈkruːt///rɪˈkruːt/ |
| 218 | `recruitment-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈkruːt.mənt/` / `/rɪˈkruːt.mənt/` | `/rɪˈkruːt.mənt/` / `/rɪˈkruːt.mənt/` | cald4 /rɪˈkruːt.mənt///rɪˈkruːt.mənt/ |
| 219 | `rectify-v` | `R.json` | **CORRECTED** | `/ˈrek.tə.faɪ/` / `/ˈrek.tə.faɪ/` | `/ˈrek.tɪ.faɪ/` / `/ˈrek.tə.faɪ/` | cald4 /ˈrek.tɪ.faɪ///ˈrek.tə.faɪ/ |
| 220 | `recycle-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌriːˈsaɪ.kəl/` / `/ˌriːˈsaɪ.kəl/` | `/ˌriːˈsaɪ.kəl/` / `/ˌriːˈsaɪ.kəl/` | cald4 /ˌriːˈsaɪ.kəl///ˌriːˈsaɪ.kəl/ |
| 221 | `redemption-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈdemp.ʃən/` / `/rɪˈdemp.ʃən/` | `/rɪˈdemp.ʃən/` / `/rɪˈdemp.ʃən/` | cald4 /rɪˈdemp.ʃən///rɪˈdemp.ʃən/ |
| 222 | `registration-n` | `R.json` | **CORRECTED** | `/ˌredʒ.əˈstreɪ.ʃən/` / `/ˌredʒ.əˈstreɪ.ʃən/` | `/ˌredʒ.ɪˈstreɪ.ʃən/` / `/ˌredʒ.əˈstreɪ.ʃən/` | cald4 /ˌredʒ.ɪˈstreɪ.ʃən///ˌredʒ.əˈstreɪ.ʃən/ |
| 223 | `regulation-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌreɡ.jəˈleɪ.ʃən/` / `/ˌreɡ.jəˈleɪ.ʃən/` | `/ˌreɡ.jəˈleɪ.ʃən/` / `/ˌreɡ.jəˈleɪ.ʃən/` | cald4 /ˌreɡ.jəˈleɪ.ʃən///ˌreɡ.jəˈleɪ.ʃən/ |
| 224 | `reject-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈdʒekt/` / `/rɪˈdʒekt/` | `/rɪˈdʒekt/` / `/rɪˈdʒekt/` | cald4 /rɪˈdʒekt///rɪˈdʒekt/ |
| 225 | `reliability-n` | `R.json` | **CORRECTED** | `/rɪˌlaɪ.əˈbɪl.ə.ti/` / `/rɪˌlaɪ.əˈbɪl.ə.ti/` | `/rɪˌlaɪ.əˈbɪl.ə.ti/` / `/rɪˌlaɪ.əˈbɪl.ə.t̬i/` | cald4 /rɪˌlaɪ.əˈbɪl.ə.ti///rɪˌlaɪ.əˈbɪl.ə.t̬i/ |
| 226 | `reliable-adj` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈlaɪ.ə.bəl/` / `/rɪˈlaɪ.ə.bəl/` | `/rɪˈlaɪ.ə.bəl/` / `/rɪˈlaɪ.ə.bəl/` | cald4 /rɪˈlaɪ.ə.bəl///rɪˈlaɪ.ə.bəl/ |
| 227 | `remain-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈmeɪn/` / `/rɪˈmeɪn/` | `/rɪˈmeɪn/` / `/rɪˈmeɪn/` | cald4 /rɪˈmeɪn///rɪˈmeɪn/ |
| 228 | `remediation-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˌmiː.diˈeɪ.ʃən/` / `/rɪˌmiː.diˈeɪ.ʃən/` | `/rɪˌmiː.diˈeɪ.ʃən/` / `/rɪˌmiː.diˈeɪ.ʃən/` | cald4 /rɪˌmiː.diˈeɪ.ʃən///rɪˌmiː.diˈeɪ.ʃən/ |
| 229 | `remind-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈmaɪnd/` / `/rɪˈmaɪnd/` | `/rɪˈmaɪnd/` / `/rɪˈmaɪnd/` | cald4 /rɪˈmaɪnd///rɪˈmaɪnd/ |
| 230 | `remit-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈmɪt/` / `/rɪˈmɪt/` | `/rɪˈmɪt/` / `/rɪˈmɪt/` | cald4 /rɪˈmɪt///rɪˈmɪt/ |
| 231 | `renovate-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˈren.ə.veɪt/` / `/ˈren.ə.veɪt/` | `/ˈren.ə.veɪt/` / `/ˈren.ə.veɪt/` | cald4 /ˈren.ə.veɪt///ˈren.ə.veɪt/ |
| 232 | `renovation-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌren.əˈveɪ.ʃən/` / `/ˌren.əˈveɪ.ʃən/` | `/ˌren.əˈveɪ.ʃən/` / `/ˌren.əˈveɪ.ʃən/` | cald4 /ˌren.əˈveɪ.ʃən///ˌren.əˈveɪ.ʃən/ |
| 233 | `repayment-n` | `R.json` | **CORRECTED** | `/riˈpeɪmənt/` / `/riˈpeɪmənt/` | `/rɪˈpeɪ.mənt/` / `/rɪˈpeɪ.mənt/` | cald4 /rɪˈpeɪ.mənt///rɪˈpeɪ.mənt/ |
| 234 | `replace-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈpleɪs/` / `/rɪˈpleɪs/` | `/rɪˈpleɪs/` / `/rɪˈpleɪs/` | cald4 /rɪˈpleɪs///rɪˈpleɪs/ |
| 235 | `replenish-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈplen.ɪʃ/` / `/rɪˈplen.ɪʃ/` | `/rɪˈplen.ɪʃ/` / `/rɪˈplen.ɪʃ/` | cald4 /rɪˈplen.ɪʃ///rɪˈplen.ɪʃ/ |
| 236 | `replenishment-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈplen.ɪʃ.mənt/` / `/rɪˈplen.ɪʃ.mənt/` | `/rɪˈplen.ɪʃ.mənt/` / `/rɪˈplen.ɪʃ.mənt/` | cald4 /rɪˈplen.ɪʃ.mənt///rɪˈplen.ɪʃ.mənt/ |
| 237 | `repossession-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌriː.pəˈzeʃ.ən/` / `/ˌriː.pəˈzeʃ.ən/` | `/ˌriː.pəˈzeʃ.ən/` / `/ˌriː.pəˈzeʃ.ən/` | cald4 /ˌriː.pəˈzeʃ.ən///ˌriː.pəˈzeʃ.ən/ |
| 238 | `rescind-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈsɪnd/` / `/rɪˈsɪnd/` | `/rɪˈsɪnd/` / `/rɪˈsɪnd/` | cald4 /rɪˈsɪnd///rɪˈsɪnd/ |
| 239 | `resignation-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ˌrez.ɪɡˈneɪ.ʃən/` / `/ˌrez.ɪɡˈneɪ.ʃən/` | `/ˌrez.ɪɡˈneɪ.ʃən/` / `/ˌrez.ɪɡˈneɪ.ʃən/` | cald4 /ˌrez.ɪɡˈneɪ.ʃən///ˌrez.ɪɡˈneɪ.ʃən/ |
| 240 | `retain-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈteɪn/` / `/rɪˈteɪn/` | `/rɪˈteɪn/` / `/rɪˈteɪn/` | cald4 /rɪˈteɪn///rɪˈteɪn/ |
| 241 | `retention-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈten.ʃən/` / `/rɪˈten.ʃən/` | `/rɪˈten.ʃən/` / `/rɪˈten.ʃən/` | cald4 /rɪˈten.ʃən///rɪˈten.ʃən/ |
| 242 | `retiree-n` | `R.json` | **CORRECTED** | `/rɪˌtaɪəˈriː/` / `/rɪˌtaɪəˈriː/` | `/rɪˌtaɪəˈriː/` / `/rɪˈtaɪ.riː/` | cald4 /rɪˌtaɪəˈriː///rɪˈtaɪ.riː/ |
| 243 | `retrieve-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈtriːv/` / `/rɪˈtriːv/` | `/rɪˈtriːv/` / `/rɪˈtriːv/` | cald4 /rɪˈtriːv///rɪˈtriːv/ |
| 244 | `revaluation-n` | `R.json` | **HOLD_SOURCE_CONFLICT** | `/riːˌvæljuːˈeɪ.ʃən/` / `/riːˌvæljuːˈeɪ.ʃən/` | `/riːˌvæljuːˈeɪ.ʃən/` / `/riːˌvæljuːˈeɪ.ʃən/` | cbed /riːˌvæljuːˈeɪʃən//-; Ox /ˌriːvæljuˈeɪʃn///ˌriːvæljuˈeɪʃn/ |
| 245 | `revise-v` | `R.json` | **VERIFIED_NO_CHANGE** | `/rɪˈvaɪz/` / `/rɪˈvaɪz/` | `/rɪˈvaɪz/` / `/rɪˈvaɪz/` | cald4 /rɪˈvaɪz///rɪˈvaɪz/ |
| 246 | `revocation-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/re.vəˈkeɪ.ʃən/` / `/re.vəˈkeɪ.ʃən/` | `/re.vəˈkeɪ.ʃən/` / `/re.vəˈkeɪ.ʃən/` | cald4 /re.vəˈkeɪ.ʃən///re.vəˈkeɪ.ʃən/ |
| 247 | `route-n` | `R.json` | **VERIFIED_NO_CHANGE** | `/ruːt/` / `/ruːt/` | `/ruːt/` / `/ruːt/` | cald4 /ruːt///ruːt/ |
| 248 | `routinely-adv` | `R.json` | **VERIFIED_NO_CHANGE** | `/ruːˈtiːn.li/` / `/ruːˈtiːn.li/` | `/ruːˈtiːn.li/` / `/ruːˈtiːn.li/` | cald4 /ruːˈtiːn.li///ruːˈtiːn.li/ |
| 249 | `safety-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈseɪf.ti/` / `/ˈseɪf.ti/` | `/ˈseɪf.ti/` / `/ˈseɪf.ti/` | cald4 /ˈseɪf.ti///ˈseɪf.ti/ |
| 250 | `salient-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈseɪ.li.ənt/` / `/ˈseɪ.li.ənt/` | `/ˈseɪ.li.ənt/` / `/ˈseɪ.li.ənt/` | cald4 /ˈseɪ.li.ənt///ˈseɪ.li.ənt/ |
| 251 | `salvage-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈsæl.vɪdʒ/` / `/ˈsæl.vɪdʒ/` | `/ˈsæl.vɪdʒ/` / `/ˈsæl.vɪdʒ/` | cald4 /ˈsæl.vɪdʒ///ˈsæl.vɪdʒ/ |
| 252 | `sanction-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈsæŋk.ʃən/` / `/ˈsæŋk.ʃən/` | `/ˈsæŋk.ʃən/` / `/ˈsæŋk.ʃən/` | cald4 /ˈsæŋk.ʃən///ˈsæŋk.ʃən/ |
| 253 | `sanitation-n` | `S.json` | **CORRECTED** | `/ˌsæn.əˈteɪ.ʃən/` / `/ˌsæn.əˈteɪ.ʃən/` | `/ˌsæn.ɪˈteɪ.ʃən/` / `/ˌsæn.əˈteɪ.ʃən/` | cald4 /ˌsæn.ɪˈteɪ.ʃən///ˌsæn.əˈteɪ.ʃən/ |
| 254 | `sanitize-n` | `S.json` | **CORRECTED** | `/ˈsæn.ə.taɪz/` / `/ˈsæn.ə.taɪz/` | `/ˈsæn.ɪ.taɪz/` / `/ˈsæn.ə.taɪz/` | cald4 /ˈsæn.ɪ.taɪz///ˈsæn.ə.taɪz/ |
| 255 | `scan-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/skæn/` / `/skæn/` | `/skæn/` / `/skæn/` | cald4 /skæn///skæn/ |
| 256 | `screen-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/skriːn/` / `/skriːn/` | `/skriːn/` / `/skriːn/` | cald4 /skriːn///skriːn/ |
| 257 | `seal-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/siːl/` / `/siːl/` | `/siːl/` / `/siːl/` | cald4 /siːl///siːl/ |
| 258 | `segment-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈseɡ.mənt/` / `/ˈseɡ.mənt/` | `/ˈseɡ.mənt/` / `/ˈseɡ.mənt/` | cald4 /ˈseɡ.mənt///ˈseɡ.mənt/ |
| 259 | `select-v` | `S.json` | **CORRECTED** | `/səˈlekt/` / `/səˈlekt/` | `/sɪˈlekt/` / `/səˈlekt/` | cald4 /sɪˈlekt///səˈlekt/ |
| 260 | `sensitive-adj` | `S.json` | **CORRECTED** | `/ˈsen.sə.tɪv/` / `/ˈsen.sə.tɪv/` | `/ˈsen.sɪ.tɪv/` / `/ˈsen.sə.t̬ɪv/` | cald4 /ˈsen.sɪ.tɪv///ˈsen.sə.t̬ɪv/ |
| 261 | `session-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈseʃ.ən/` / `/ˈseʃ.ən/` | `/ˈseʃ.ən/` / `/ˈseʃ.ən/` | cald4 /ˈseʃ.ən///ˈseʃ.ən/ |
| 262 | `settlement-n` | `S.json` | **CORRECTED** | `/ˈsetəlmənt/` / `/ˈsetəlmənt/` | `/ˈsetəlmənt/` / `/ˈset̬.əl.mənt/` | cald4 /ˈset.əl.mənt///ˈset̬.əl.mənt/ |
| 263 | `shipment-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈʃɪp.mənt/` / `/ˈʃɪp.mənt/` | `/ˈʃɪp.mənt/` / `/ˈʃɪp.mənt/` | cald4 /ˈʃɪp.mənt///ˈʃɪp.mənt/ |
| 264 | `shipping-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈʃɪ.pɪŋ/` / `/ˈʃɪ.pɪŋ/` | `/ˈʃɪ.pɪŋ/` / `/ˈʃɪ.pɪŋ/` | cald4 /ˈʃɪp.ɪŋ///ˈʃɪp.ɪŋ/ |
| 265 | `shuttle-n` | `S.json` | **CORRECTED** | `/ˈʃʌ.təl/` / `/ˈʃʌ.təl/` | `/ˈʃʌ.təl/` / `/ˈʃʌt̬.əl/` | cald4 /ˈʃʌt.əl///ˈʃʌt̬.əl/ |
| 266 | `significant-adj` | `S.json` | **CORRECTED** | `/sɪɡˈnɪf.ɪ.kənt/` / `/sɪɡˈnɪf.ɪ.kənt/` | `/sɪɡˈnɪf.ɪ.kənt/` / `/sɪɡˈnɪf.ə.kənt/` | cald4 /sɪɡˈnɪf.ɪ.kənt///sɪɡˈnɪf.ə.kənt/ |
| 267 | `solicit-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/səˈlɪs.ɪt/` / `/səˈlɪs.ɪt/` | `/səˈlɪs.ɪt/` / `/səˈlɪs.ɪt/` | cald4 /səˈlɪs.ɪt///səˈlɪs.ɪt/ |
| 268 | `solicitation-n` | `S.json` | **CORRECTED** | `/səˌlɪs.əˈteɪ.ʃən/` / `/səˌlɪs.əˈteɪ.ʃən/` | `/səˌlɪs.ɪˈteɪ.ʃən/` / `/səˌlɪs.əˈteɪ.ʃən/` | cald4 /səˌlɪs.ɪˈteɪ.ʃən///səˌlɪs.əˈteɪ.ʃən/ |
| 269 | `spacious-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈspeɪ.ʃəs/` / `/ˈspeɪ.ʃəs/` | `/ˈspeɪ.ʃəs/` / `/ˈspeɪ.ʃəs/` | cald4 /ˈspeɪ.ʃəs///ˈspeɪ.ʃəs/ |
| 270 | `specific-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/spəˈsɪf.ɪk/` / `/spəˈsɪf.ɪk/` | `/spəˈsɪf.ɪk/` / `/spəˈsɪf.ɪk/` | cald4 /spəˈsɪf.ɪk///spəˈsɪf.ɪk/ |
| 271 | `specification-n` | `S.json` | **CORRECTED** | `/ˌspes.ə.fəˈkeɪ.ʃən/` / `/ˌspes.ə.fəˈkeɪ.ʃən/` | `/ˌspes.ɪ.fɪˈkeɪ.ʃən/` / `/ˌspes.ə.fəˈkeɪ.ʃən/` | cald4 /ˌspes.ɪ.fɪˈkeɪ.ʃən///ˌspes.ə.fəˈkeɪ.ʃən/ |
| 272 | `statement-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈsteɪt.mənt/` / `/ˈsteɪt.mənt/` | `/ˈsteɪt.mənt/` / `/ˈsteɪt.mənt/` | cald4 /ˈsteɪt.mənt///ˈsteɪt.mənt/ |
| 273 | `stipulate-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈstɪp.jə.leɪt/` / `/ˈstɪp.jə.leɪt/` | `/ˈstɪp.jə.leɪt/` / `/ˈstɪp.jə.leɪt/` | cald4 /ˈstɪp.jə.leɪt///ˈstɪp.jə.leɪt/ |
| 274 | `stipulation-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˌstɪp.jəˈleɪ.ʃən/` / `/ˌstɪp.jəˈleɪ.ʃən/` | `/ˌstɪp.jəˈleɪ.ʃən/` / `/ˌstɪp.jəˈleɪ.ʃən/` | cald4 /ˌstɪp.jəˈleɪ.ʃən///ˌstɪp.jəˈleɪ.ʃən/ |
| 275 | `streamline-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈstriːm.laɪn/` / `/ˈstriːm.laɪn/` | `/ˈstriːm.laɪn/` / `/ˈstriːm.laɪn/` | cald4 /ˈstriːm.laɪn///ˈstriːm.laɪn/ |
| 276 | `stringent-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈstrɪn.dʒənt/` / `/ˈstrɪn.dʒənt/` | `/ˈstrɪn.dʒənt/` / `/ˈstrɪn.dʒənt/` | cald4 /ˈstrɪn.dʒənt///ˈstrɪn.dʒənt/ |
| 277 | `subcontracting-n` | `S.json` | **CORRECTED** | `/ˌsʌbkənˈtræktɪŋ/` / `/ˌsʌbkənˈtræktɪŋ/` | `/ˌsʌbkənˈtræktɪŋ/` / `/ˌsʌbˈkɑːntræktɪŋ/` | cbed /ˌsʌbkənˈtræktɪŋ//-; Ox /ˌsʌbkənˈtræktɪŋ///ˌsʌbˈkɑːntræktɪŋ/ |
| 278 | `submit-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/səbˈmɪt/` / `/səbˈmɪt/` | `/səbˈmɪt/` / `/səbˈmɪt/` | cald4 /səbˈmɪt///səbˈmɪt/ |
| 279 | `subsequent-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈsʌb.sɪ.kwənt/` / `/ˈsʌb.sɪ.kwənt/` | `/ˈsʌb.sɪ.kwənt/` / `/ˈsʌb.sɪ.kwənt/` | cald4 /ˈsʌb.sɪ.kwənt///ˈsʌb.sɪ.kwənt/ |
| 280 | `subsidize-v` | `S.json` | **CORRECTED** | `/ˈsʌb.sə.daɪz/` / `/ˈsʌb.sə.daɪz/` | `/ˈsʌb.sɪ.daɪz/` / `/ˈsʌb.sə.daɪz/` | cald4 /ˈsʌb.sɪ.daɪz///ˈsʌb.sə.daɪz/ |
| 281 | `subsidy-n` | `S.json` | **CORRECTED** | `/ˈsʌbsədi/` / `/ˈsʌbsədi/` | `/ˈsʌb.sɪ.di/` / `/ˈsʌbsədi/` | cald4 /ˈsʌb.sɪ.di///ˈsʌb.sə.di/ |
| 282 | `substantial-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/səbˈstæn.ʃəl/` / `/səbˈstæn.ʃəl/` | `/səbˈstæn.ʃəl/` / `/səbˈstæn.ʃəl/` | cald4 /səbˈstæn.ʃəl///səbˈstæn.ʃəl/ |
| 283 | `substantially-adv` | `S.json` | **VERIFIED_NO_CHANGE** | `/səbˈstæn.ʃəl.i/` / `/səbˈstæn.ʃəl.i/` | `/səbˈstæn.ʃəl.i/` / `/səbˈstæn.ʃəl.i/` | cald4 /səbˈstæn.ʃəl.i///səbˈstæn.ʃəl.i/ |
| 284 | `succession-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/səkˈseʃ.ən/` / `/səkˈseʃ.ən/` | `/səkˈseʃ.ən/` / `/səkˈseʃ.ən/` | cald4 /səkˈseʃ.ən///səkˈseʃ.ən/ |
| 285 | `suggest-v` | `S.json` | **VERIFIED_NO_CHANGE** | `/səˈdʒest/` / `/səˈdʒest/` | `/səˈdʒest/` / `/səˈdʒest/` | cald4 /səˈdʒest///səˈdʒest/ |
| 286 | `suite-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/swiːt/` / `/swiːt/` | `/swiːt/` / `/swiːt/` | cald4 /swiːt///swiːt/ |
| 287 | `sustainable-adj` | `S.json` | **VERIFIED_NO_CHANGE** | `/səˈsteɪ.nə.bəl/` / `/səˈsteɪ.nə.bəl/` | `/səˈsteɪ.nə.bəl/` / `/səˈsteɪ.nə.bəl/` | cald4 /səˈsteɪ.nə.bəl///səˈsteɪ.nə.bəl/ |
| 288 | `symptom-n` | `S.json` | **VERIFIED_NO_CHANGE** | `/ˈsɪmp.təm/` / `/ˈsɪmp.təm/` | `/ˈsɪmp.təm/` / `/ˈsɪmp.təm/` | cald4 /ˈsɪmp.təm///ˈsɪmp.təm/ |
| 289 | `tackle-v` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtæk.əl/` / `/ˈtæk.əl/` | `/ˈtæk.əl/` / `/ˈtæk.əl/` | cald4 /ˈtæk.əl///ˈtæk.əl/ |
| 290 | `tactic-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtæk.tɪk/` / `/ˈtæk.tɪk/` | `/ˈtæk.tɪk/` / `/ˈtæk.tɪk/` | cald4 /ˈtæk.tɪk///ˈtæk.tɪk/ |
| 291 | `talent-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtæl.ənt/` / `/ˈtæl.ənt/` | `/ˈtæl.ənt/` / `/ˈtæl.ənt/` | cald4 /ˈtæl.ənt///ˈtæl.ənt/ |
| 292 | `tangible-adj` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtæn.dʒə.bəl/` / `/ˈtæn.dʒə.bəl/` | `/ˈtæn.dʒə.bəl/` / `/ˈtæn.dʒə.bəl/` | cald4 /ˈtæn.dʒə.bəl///ˈtæn.dʒə.bəl/ |
| 293 | `taxable-adj` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtæk.sə.bəl/` / `/ˈtæk.sə.bəl/` | `/ˈtæk.sə.bəl/` / `/ˈtæk.sə.bəl/` | cald4 /ˈtæk.sə.bəl///ˈtæk.sə.bəl/ |
| 294 | `taxation-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/tækˈseɪ.ʃən/` / `/tækˈseɪ.ʃən/` | `/tækˈseɪ.ʃən/` / `/tækˈseɪ.ʃən/` | cald4 /tækˈseɪ.ʃən///tækˈseɪ.ʃən/ |
| 295 | `technical-adj` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtek.nɪ.kəl/` / `/ˈtek.nɪ.kəl/` | `/ˈtek.nɪ.kəl/` / `/ˈtek.nɪ.kəl/` | cald4 /ˈtek.nɪ.kəl///ˈtek.nɪ.kəl/ |
| 296 | `technician-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/tekˈnɪʃ.ən/` / `/tekˈnɪʃ.ən/` | `/tekˈnɪʃ.ən/` / `/tekˈnɪʃ.ən/` | cald4 /tekˈnɪʃ.ən///tekˈnɪʃ.ən/ |
| 297 | `technique-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/tekˈniːk/` / `/tekˈniːk/` | `/tekˈniːk/` / `/tekˈniːk/` | cald4 /tekˈniːk///tekˈniːk/ |
| 298 | `tedious-adj` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtiː.di.əs/` / `/ˈtiː.di.əs/` | `/ˈtiː.di.əs/` / `/ˈtiː.di.əs/` | cald4 /ˈtiː.di.əs///ˈtiː.di.əs/ |
| 299 | `tenant-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈten.ənt/` / `/ˈten.ənt/` | `/ˈten.ənt/` / `/ˈten.ənt/` | cald4 /ˈten.ənt///ˈten.ənt/ |
| 300 | `throughput-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈθruː.pʊt/` / `/ˈθruː.pʊt/` | `/ˈθruː.pʊt/` / `/ˈθruː.pʊt/` | cald4 /ˈθruː.pʊt///ˈθruː.pʊt/ |
| 301 | `ticketing-n` | `T.json` | **CORRECTED** | `/ˈtɪ.kə.tɪŋ/` / `/ˈtɪ.kə.tɪŋ/` | `/ˈtɪk.ɪ.tɪŋ/` / `/ˈtɪk.ɪ.t̬ɪŋ/` | cald4 /ˈtɪk.ɪ.tɪŋ///ˈtɪk.ɪ.t̬ɪŋ/ |
| 302 | `timely-adj` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtaɪm.li/` / `/ˈtaɪm.li/` | `/ˈtaɪm.li/` / `/ˈtaɪm.li/` | cald4 /ˈtaɪm.li///ˈtaɪm.li/ |
| 303 | `timesheet-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtaɪm.ʃiːt/` / `/ˈtaɪm.ʃiːt/` | `/ˈtaɪm.ʃiːt/` / `/ˈtaɪm.ʃiːt/` | cald4 /ˈtaɪm.ʃiːt///ˈtaɪm.ʃiːt/ |
| 304 | `training-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtreɪ.nɪŋ/` / `/ˈtreɪ.nɪŋ/` | `/ˈtreɪ.nɪŋ/` / `/ˈtreɪ.nɪŋ/` | cald4 /ˈtreɪ.nɪŋ///ˈtreɪ.nɪŋ/ |
| 305 | `transaction-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/trænˈzæk.ʃən/` / `/trænˈzæk.ʃən/` | `/trænˈzæk.ʃən/` / `/trænˈzæk.ʃən/` | cald4 /trænˈzæk.ʃən///trænˈzæk.ʃən/ |
| 306 | `transit-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtræn.zɪt/` / `/ˈtræn.zɪt/` | `/ˈtræn.zɪt/` / `/ˈtræn.zɪt/` | cald4 /ˈtræn.zɪt///ˈtræn.zɪt/ |
| 307 | `transition-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/trænˈzɪʃ.ən/` / `/trænˈzɪʃ.ən/` | `/trænˈzɪʃ.ən/` / `/trænˈzɪʃ.ən/` | cald4 /trænˈzɪʃ.ən///trænˈzɪʃ.ən/ |
| 308 | `treatment-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˈtriːt.mənt/` / `/ˈtriːt.mənt/` | `/ˈtriːt.mənt/` / `/ˈtriːt.mənt/` | cald4 /ˈtriːt.mənt///ˈtriːt.mənt/ |
| 309 | `trustee-n` | `T.json` | **VERIFIED_NO_CHANGE** | `/ˌtrʌsˈtiː/` / `/ˌtrʌsˈtiː/` | `/ˌtrʌsˈtiː/` / `/ˌtrʌsˈtiː/` | cald4 /ˌtrʌsˈtiː///ˌtrʌsˈtiː/ |
| 310 | `ultimate-adj` | `U.json` | **CORRECTED** | `/ˈʌl.tɪ.mət/` / `/ˈʌl.tɪ.mət/` | `/ˈʌl.tɪ.mət/` / `/ˈʌl.tə.mət/` | cald4 /ˈʌl.tɪ.mət///ˈʌl.tə.mət/ |
| 311 | `unable-adj` | `U.json` | **VERIFIED_NO_CHANGE** | `/ʌnˈeɪ.bəl/` / `/ʌnˈeɪ.bəl/` | `/ʌnˈeɪ.bəl/` / `/ʌnˈeɪ.bəl/` | cald4 /ʌnˈeɪ.bəl///ʌnˈeɪ.bəl/ |
| 312 | `unanimously-adv` | `U.json` | **CORRECTED** | `/juːˈnæn.ə.məs.li/` / `/juːˈnæn.ə.məs.li/` | `/juːˈnæn.ɪ.məs.li/` / `/juːˈnæn.ə.məs.li/` | cald4 /juːˈnæn.ɪ.məs.li///juːˈnæn.ə.məs.li/ |
| 313 | `unique-adj` | `U.json` | **VERIFIED_NO_CHANGE** | `/juːˈniːk/` / `/juːˈniːk/` | `/juːˈniːk/` / `/juːˈniːk/` | cald4 /juːˈniːk///juːˈniːk/ |
| 314 | `unite-v` | `U.json` | **VERIFIED_NO_CHANGE** | `/juːˈnaɪt/` / `/juːˈnaɪt/` | `/juːˈnaɪt/` / `/juːˈnaɪt/` | cald4 /juːˈnaɪt///juːˈnaɪt/ |
| 315 | `upcoming-adj` | `U.json` | **VERIFIED_NO_CHANGE** | `/ˈʌpˌkʌm.ɪŋ/` / `/ˈʌpˌkʌm.ɪŋ/` | `/ˈʌpˌkʌm.ɪŋ/` / `/ˈʌpˌkʌm.ɪŋ/` | cald4 /ˈʌpˌkʌm.ɪŋ///ˈʌpˌkʌm.ɪŋ/ |
| 316 | `vacancy-n` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈveɪ.kən.si/` / `/ˈveɪ.kən.si/` | `/ˈveɪ.kən.si/` / `/ˈveɪ.kən.si/` | cald4 /ˈveɪ.kən.si///ˈveɪ.kən.si/ |
| 317 | `vacant-adj` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈveɪ.kənt/` / `/ˈveɪ.kənt/` | `/ˈveɪ.kənt/` / `/ˈveɪ.kənt/` | cald4 /ˈveɪ.kənt///ˈveɪ.kənt/ |
| 318 | `valid-adj` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈvæl.ɪd/` / `/ˈvæl.ɪd/` | `/ˈvæl.ɪd/` / `/ˈvæl.ɪd/` | cald4 /ˈvæl.ɪd///ˈvæl.ɪd/ |
| 319 | `valuable-adj` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈvæl.jə.bəl/` / `/ˈvæl.jə.bəl/` | `/ˈvæl.jə.bəl/` / `/ˈvæl.jə.bəl/` | cald4 /ˈvæl.jə.bəl///ˈvæl.jə.bəl/ |
| 320 | `vanish-v` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈvæn.ɪʃ/` / `/ˈvæn.ɪʃ/` | `/ˈvæn.ɪʃ/` / `/ˈvæn.ɪʃ/` | cald4 /ˈvæn.ɪʃ///ˈvæn.ɪʃ/ |
| 321 | `vehicle-n` | `V.json` | **CORRECTED** | `/ˈviː.ə.kəl/` / `/ˈviː.ə.kəl/` | `/ˈvɪə.kəl/` / `/ˈviː.ə.kəl/` | cald4 /ˈvɪə.kəl///ˈviː.ə.kəl/ |
| 322 | `ventilation-n` | `V.json` | **CORRECTED** | `/ˌven.təˈleɪ.ʃən/` / `/ˌven.təˈleɪ.ʃən/` | `/ˌven.tɪˈleɪ.ʃən/` / `/ˌven.t̬əlˈeɪ.ʃən/` | cald4 /ˌven.tɪˈleɪ.ʃən///ˌven.t̬əlˈeɪ.ʃən/ |
| 323 | `venue-n` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈven.juː/` / `/ˈven.juː/` | `/ˈven.juː/` / `/ˈven.juː/` | cald4 /ˈven.juː///ˈven.juː/ |
| 324 | `vest-v` | `V.json` | **VERIFIED_NO_CHANGE** | `/vest/` / `/vest/` | `/vest/` / `/vest/` | cbed+cacd /vest///vest/; Ox /vest///vest/ |
| 325 | `vested-adj` | `V.json` | **HOLD_NO_DIRECT_SOURCE** | `/ˈve.stɪd/` / `/ˈve.stɪd/` | `/ˈve.stɪd/` / `/ˈve.stɪd/` | cbed /ˈvestɪd//- |
| 326 | `viable-adj` | `V.json` | **VERIFIED_NO_CHANGE** | `/ˈvaɪ.ə.bəl/` / `/ˈvaɪ.ə.bəl/` | `/ˈvaɪ.ə.bəl/` / `/ˈvaɪ.ə.bəl/` | cald4 /ˈvaɪ.ə.bəl///ˈvaɪ.ə.bəl/ |
| 327 | `visa-n` | `V.json` | **CORRECTED** | `/ˈvi.zə/` / `/ˈvi.zə/` | `/ˈviː.zə/` / `/ˈviː.zə/` | cald4 /ˈviː.zə///ˈviː.zə/ |
| 328 | `wage-n` | `W.json` | **VERIFIED_NO_CHANGE** | `/weɪdʒ/` / `/weɪdʒ/` | `/weɪdʒ/` / `/weɪdʒ/` | cald4 /weɪdʒ///weɪdʒ/ |
| 329 | `waive-v` | `W.json` | **VERIFIED_NO_CHANGE** | `/weɪv/` / `/weɪv/` | `/weɪv/` / `/weɪv/` | cald4 /weɪv///weɪv/ |
| 330 | `waybill-n` | `W.json` | **HOLD_NO_DIRECT_SOURCE** | `/ˈweɪ.bɪl/` / `/ˈweɪ.bɪl/` | `/ˈweɪ.bɪl/` / `/ˈweɪ.bɪl/` | cbed /ˈweɪbɪl//- |
| 331 | `wealth-n` | `W.json` | **VERIFIED_NO_CHANGE** | `/welθ/` / `/welθ/` | `/welθ/` / `/welθ/` | cald4 /welθ///welθ/ |
| 332 | `weekday-n` | `W.json` | **VERIFIED_NO_CHANGE** | `/ˈwiːk.deɪ/` / `/ˈwiːk.deɪ/` | `/ˈwiːk.deɪ/` / `/ˈwiːk.deɪ/` | cald4 /ˈwiːk.deɪ///ˈwiːk.deɪ/ |
| 333 | `wellness-n` | `W.json` | **VERIFIED_NO_CHANGE** | `/ˈwel.nəs/` / `/ˈwel.nəs/` | `/ˈwel.nəs/` / `/ˈwel.nəs/` | cald4 /ˈwel.nəs///ˈwel.nəs/ |
| 334 | `widespread-adj` | `W.json` | **CORRECTED** | `/ˈwaɪd.spred/` / `/ˈwaɪd.spred/` | `/ˌwaɪdˈspred/` / `/ˌwaɪdˈspred/` | cald4 /ˌwaɪdˈspred///ˌwaɪdˈspred/ |
| 335 | `willing-adj` | `W.json` | **VERIFIED_NO_CHANGE** | `/ˈwɪl.ɪŋ/` / `/ˈwɪl.ɪŋ/` | `/ˈwɪl.ɪŋ/` / `/ˈwɪl.ɪŋ/` | cald4 /ˈwɪl.ɪŋ///ˈwɪl.ɪŋ/ |
| 336 | `withdraw-v` | `W.json` | **CORRECTED** | `/wɪðˈdrɔː/` / `/wɪðˈdrɔː/` | `/wɪðˈdrɔː/` / `/wɪðˈdrɑː/` | cald4 /wɪðˈdrɔː///wɪðˈdrɑː/ |
| 337 | `withdrawal-n` | `W.json` | **CORRECTED** | `/wɪðˈdrɔː.əl/` / `/wɪðˈdrɔː.əl/` | `/wɪðˈdrɔː.əl/` / `/wɪðˈdrɑː.əl/` | cald4 /wɪðˈdrɔː.əl///wɪðˈdrɑː.əl/ |
| 338 | `witness-v` | `W.json` | **VERIFIED_NO_CHANGE** | `/ˈwɪt.nəs/` / `/ˈwɪt.nəs/` | `/ˈwɪt.nəs/` / `/ˈwɪt.nəs/` | cald4 /ˈwɪt.nəs///ˈwɪt.nəs/ |
| 339 | `yielding-adj` | `Y.json` | **CORRECTED** | `/ˈjil.dɪŋ/` / `/ˈjil.dɪŋ/` | `/ˈjiːl.dɪŋ/` / `/ˈjiːl.dɪŋ/` | cald4 /ˈjiːl.dɪŋ///ˈjiːl.dɪŋ/ |
| 340 | `zeal-n` | `Z.json` | **VERIFIED_NO_CHANGE** | `/ziːl/` / `/ziːl/` | `/ziːl/` / `/ziːl/` | cald4 /ziːl///ziːl/ |

## 10. Governance & Next Step

- Local Git: `LOCAL_GIT_UNAVAILABLE` | CI / Pages / Release: `NOT_EXECUTED`.
- The 41-record original `HOLD_SOURCE_CONFLICT` cohort was **not** started.
