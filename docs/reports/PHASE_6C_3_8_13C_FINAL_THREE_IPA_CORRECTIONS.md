# PHASE 6C.3.8.13C — FINAL THREE VOCABULARY IPA CORRECTIONS & BASELINE RECONCILIATION

**Status:** `PASS`  
**Mode:** APPROVED, STRICTLY SCOPED IMPLEMENTATION  
**Access Date:** 2026-12-29  
**Previous Phases:** 6C.3.8.13 (PARTIAL — 28/31), 6C.3.8.13A (PASS — triage), 6C.3.8.13B (PASS — 11 QA baselines rolled forward)  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Freshly verified **3/3** remaining Group A targets (`docile-a`, `monopolize-v`, `qualitative-a`) directly against live canonical **Cambridge Dictionary** (HTTP 200) and **Oxford Learner's Dictionaries** (HTTP 200) entry pages with exact Unicode code-point agreement.
- Applied **3/3** `phonetic.us` corrections across **3** shards (`D.json`, `M.json`, `Q.json`), bringing the authorized Batch 1 total to **31/31** (`24/24` Group A + `7/7` Group B).
- Updated **only** those 3 shard SHA-1 entries in `data/manifest.json` and `EXPECTED_DATA_TREE_SHA256` in `qa/verify_data_integrity.mjs`.
- Rolled forward **10** affected `CURRENT_MUTABLE_BASELINE` QA hash literals (`8` live 65-file `data/vocabulary` SHA-256 literals + `2` live `data/manifest.json` SHA-1 literals). Left `data/vocabulary/P.json` (`b95b9cef7e58a4d81a7aca745a52befe424a997c`), all **8** historical Wave A staging hashes, and all non-Vocabulary invariants untouched.
- Full verification: `npm run build` **PASS**, `npm run lint` **PASS**, `node qa/verify_data_integrity.mjs` **PASS**, and **28/28** QA suites **PASS** (suite #28 hit a transient Playwright input-typing race on its first run and passed cleanly on immediate retry without code changes).
- `sw.js` remains untouched at `toeic-workspace-shell-v2.96.18-r27` (`./data/` excluded from precaching and interception).

---

## 2. Fresh Live Source Verification (3/3 EXACT CODE-POINT MATCH)

Full machine-readable provenance saved to `docs/reports/PHASE_6C_3_8_13C_IPA_PROVENANCE.json`. Historical provenance files (`VOCAB_IPA_PROVENANCE.json`, `PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json`) and prior reports (13, 13A, 13B) remain untouched.

| ID | Word | Shard | Field | Old Value | New Value (Exact Cambridge CALD) | `phonetic.uk` (Unchanged) | Live Cambridge URL | Oxford NAmE Variant | Raw HTML Note |
|---|---|---|---|---|---|---|---|---|---|
| `docile-a` | docile | `D.json` | `phonetic.us` | `/ˈdəʊsaɪl/` | `/ˈdɑː.səl/` | `/ˈdəʊsaɪl/` | https://dictionary.cambridge.org/dictionary/english/docile | `/ˈdɑːsl/` | `ˈdɑː.s<span class="sp dsp">ə</span>l` — Cambridge CALD superscript schwa flattened to /ˈdɑː.səl/ per repo convention; Oxford NAmE /ˈdɑːsl/ documented as secondary variant. |
| `monopolize-v` | monopolize | `M.json` | `phonetic.us` | `/məˈnɒpəlaɪz/` | `/məˈnɑː.pəl.aɪz/` | `/məˈnɒpəlaɪz/` | https://dictionary.cambridge.org/dictionary/english/monopolize | `/məˈnɑːpəlaɪz/` | `məˈnɑː.p<span class="sp dsp">ə</span>l.aɪz` — Cambridge CALD primary /məˈnɑː.pəl.aɪz/ (superscript schwa flattened) applied; Oxford NAmE /məˈnɑːpəlaɪz/ documented as secondary variant. |
| `qualitative-a` | qualitative | `Q.json` | `phonetic.us` | `/ˈkwɒlɪtətɪv/` | `/ˈkwɑː.lə.teɪ.t̬ɪv/` | `/ˈkwɒlɪtətɪv/` | https://dictionary.cambridge.org/dictionary/english/qualitative | `/ˈkwɑːlɪteɪtɪv/` | `ˈkwɑː.lə.teɪ.t̬ɪv` — Cambridge CALD primary /ˈkwɑː.lə.teɪ.t̬ɪv/ with tapped /t̬/ (U+032C) preserved; Oxford NAmE /ˈkwɑːlɪteɪtɪv/ documented as secondary variant. |

**Verification stage counts (distinct):**
- Source verified (fresh live HTTP 200): **3/3**
- Applied to runtime shards: **3/3**
- Manifest integrity updated: **3/3**
- QA `CURRENT_MUTABLE_BASELINE` updated: **10/10** affected literals (`P.json` intentionally unchanged)
- Full QA verified: **28/28** PASS (with transparent retry note on #28)

---

## 3. Cumulative 31-Record Batch 1 Reconciliation

| # | Phase | Group | ID | Word | Field | Old Value | New Value | Cambridge URL |
|---|---|---|---|---|---|---|---|---|
| 1 | 6C.3.8.13 | A | `anomalous-a` | anomalous | `phonetic.us` | `/əˈnɒmələs/` | `/əˈnɑː.mə.ləs/` | https://dictionary.cambridge.org/dictionary/english/anomalous |
| 2 | 6C.3.8.13 | A | `boast-v` | boast | `phonetic.us` | `/bəʊst/` | `/boʊst/` | https://dictionary.cambridge.org/dictionary/english/boast |
| 3 | 6C.3.8.13 | A | `bureaucracy-n` | bureaucracy | `phonetic.us` | `/bjʊəˈrɒkrəsi/` | `/bjʊˈrɑː.krə.si/` | https://dictionary.cambridge.org/dictionary/english/bureaucracy |
| 4 | 6C.3.8.13 | A | `chronic-a` | chronic | `phonetic.us` | `/ˈkrɒnɪk/` | `/ˈkrɑː.nɪk/` | https://dictionary.cambridge.org/dictionary/english/chronic |
| 5 | 6C.3.8.13 | A | `colossal-a` | colossal | `phonetic.us` | `/kəˈlɒsəl/` | `/kəˈlɑː.səl/` | https://dictionary.cambridge.org/dictionary/english/colossal |
| 6 | 6C.3.8.13 | A | `conscientious-a` | conscientious | `phonetic.us` | `/ˌkɒnʃiˈenʃəs/` | `/ˌkɑːn.ʃiˈen.ʃəs/` | https://dictionary.cambridge.org/dictionary/english/conscientious |
| 7 | 6C.3.8.13 | A | `constitute-v` | constitute | `phonetic.us` | `/ˈkɒnstɪtjuːt/` | `/ˈkɑːn.stə.tuːt/` | https://dictionary.cambridge.org/dictionary/english/constitute |
| 8 | 6C.3.8.13 | A | `despondent-a` | despondent | `phonetic.us` | `/dɪˈspɒndənt/` | `/dɪˈspɑːn.dənt/` | https://dictionary.cambridge.org/dictionary/english/despondent |
| 9 | 6C.3.8.13 | A | `devolve-v` | devolve | `phonetic.us` | `/dɪˈvɒlv/` | `/dɪˈvɑːlv/` | https://dictionary.cambridge.org/dictionary/english/devolve |
| 10 | 6C.3.8.13 | A | `doctrine-n` | doctrine | `phonetic.us` | `/ˈdɒktrɪn/` | `/ˈdɑːk.trɪn/` | https://dictionary.cambridge.org/dictionary/english/doctrine |
| 11 | 6C.3.8.13 | A | `erode-v` | erode | `phonetic.us` | `/ɪˈrəʊd/` | `/ɪˈroʊd/` | https://dictionary.cambridge.org/dictionary/english/erode |
| 12 | 6C.3.8.13 | A | `evoke-v` | evoke | `phonetic.us` | `/ɪˈvəʊk/` | `/ɪˈvoʊk/` | https://dictionary.cambridge.org/dictionary/english/evoke |
| 13 | 6C.3.8.13 | A | `impoverish-v` | impoverish | `phonetic.us` | `/ɪmˈpɒvərɪʃ/` | `/ɪmˈpɑː.vɚ.ɪʃ/` | https://dictionary.cambridge.org/dictionary/english/impoverish |
| 14 | 6C.3.8.13 | A | `ominous-a` | ominous | `phonetic.us` | `/ˈɒmɪnəs/` | `/ˈɑː.mə.nəs/` | https://dictionary.cambridge.org/dictionary/english/ominous |
| 15 | 6C.3.8.13 | A | `opaque-a` | opaque | `phonetic.us` | `/əʊˈpeɪk/` | `/oʊˈpeɪk/` | https://dictionary.cambridge.org/dictionary/english/opaque |
| 16 | 6C.3.8.13 | A | `predominant-a` | predominant | `phonetic.us` | `/prɪˈdɒmɪnənt/` | `/prɪˈdɑː.mə.nənt/` | https://dictionary.cambridge.org/dictionary/english/predominant |
| 17 | 6C.3.8.13 | A | `prone-a` | prone | `phonetic.us` | `/prəʊn/` | `/proʊn/` | https://dictionary.cambridge.org/dictionary/english/prone |
| 18 | 6C.3.8.13 | A | `prosper-v` | prosper | `phonetic.us` | `/ˈprɒspər/` | `/ˈprɑː.spɚ/` | https://dictionary.cambridge.org/dictionary/english/prosper |
| 19 | 6C.3.8.13 | A | `robust-a` | robust | `phonetic.us` | `/rəʊˈbʌst/` | `/roʊˈbʌst/` | https://dictionary.cambridge.org/dictionary/english/robust |
| 20 | 6C.3.8.13 | A | `tolerate-v` | tolerate | `phonetic.us` | `/ˈtɒləreɪt/` | `/ˈtɑː.lə.reɪt/` | https://dictionary.cambridge.org/dictionary/english/tolerate |
| 21 | 6C.3.8.13 | A | `volatile-a` | volatile | `phonetic.us` | `/ˈvɒlətaɪl/` | `/ˈvɑː.lə.t̬əl/` | https://dictionary.cambridge.org/dictionary/english/volatile |
| 22 | 6C.3.8.13 | B | `accomplishment-n` | accomplishment | `phonetic.uk` | `/əˈkɑːmplɪʃmənt/` | `/əˈkʌm.plɪʃ.mənt/` | https://dictionary.cambridge.org/dictionary/english/accomplishment |
| 23 | 6C.3.8.13 | B | `chronological-adj` | chronological | `phonetic.uk` | `/ˌkrɑː.nəˈlɑː.dʒɪ.kəl/` | `/ˌkrɒn.əˈlɒdʒ.ɪ.kəl/` | https://dictionary.cambridge.org/dictionary/english/chronological |
| 24 | 6C.3.8.13 | B | `cognizant-adj` | cognizant | `phonetic.uk` | `/ˈkɑːɡ.nɪ.zənt/` | `/ˈkɒɡ.nɪ.zənt/` | https://dictionary.cambridge.org/dictionary/english/cognizant |
| 25 | 6C.3.8.13 | B | `concomitant-adj` | concomitant | `phonetic.uk` | `/kənˈkɑː.mɪ.tənt/` | `/kənˈkɒm.ɪ.tənt/` | https://dictionary.cambridge.org/dictionary/english/concomitant |
| 26 | 6C.3.8.13 | B | `corroborate-v` | corroborate | `phonetic.uk` | `/kəˈrɑː.bə.reɪt/` | `/kəˈrɒb.ə.reɪt/` | https://dictionary.cambridge.org/dictionary/english/corroborate |
| 27 | 6C.3.8.13 | B | `prerogative-n` | prerogative | `phonetic.uk` | `/prɪˈrɑː.ɡə.tɪv/` | `/prɪˈrɒɡ.ə.tɪv/` | https://dictionary.cambridge.org/dictionary/english/prerogative |
| 28 | 6C.3.8.13 | B | `prominent-adj` | prominent | `phonetic.uk` | `/ˈprɑː.mɪ.nənt/` | `/ˈprɒm.ɪ.nənt/` | https://dictionary.cambridge.org/dictionary/english/prominent |
| 29 | 6C.3.8.13C | A | `docile-a` | docile | `phonetic.us` | `/ˈdəʊsaɪl/` | `/ˈdɑː.səl/` | https://dictionary.cambridge.org/dictionary/english/docile |
| 30 | 6C.3.8.13C | A | `monopolize-v` | monopolize | `phonetic.us` | `/məˈnɒpəlaɪz/` | `/məˈnɑː.pəl.aɪz/` | https://dictionary.cambridge.org/dictionary/english/monopolize |
| 31 | 6C.3.8.13C | A | `qualitative-a` | qualitative | `phonetic.us` | `/ˈkwɒlɪtətɪv/` | `/ˈkwɑː.lə.teɪ.t̬ɪv/` | https://dictionary.cambridge.org/dictionary/english/qualitative |

---

## 4. Full 2,454-Record Diff & Preservation Verification

- **Vocabulary total before / after:** `2,454` / `2,454`
- **Unique IDs before / after:** `2,454` / `2,454`
- **Senses before / after:** `2,619` / `2,619`
- **Record ordering identical:** `true`
- **Shards changed:** `D, M, Q` (23 other shards byte-for-byte unchanged, including `P.json`)
- **Records changed / field changes / out-of-scope changes:** `3` / `3` / `0`
- **Protected legacy 17 IDs:** `true` (all 17 byte-for-byte unchanged in 13C)
- **Protected 7 single-POS suffix-mismatch IDs:** `true`
- **Protected pairs (`per-diem-n`/`perdiem-n`, `non-compliance*`, `non-compliant*`):** `true`
- **Hold / deferred records (`dogmatic-a`, `impromptu-adj`, `bank-n`, `dire-a`, `hour-n`, `commute-vn`):** `true`
- **Governance counts unchanged:** `auditStatus={"NEEDS_REVIEW":2100,"VERIFIED_COMPLETE":284,"VERIFIED_IPA_CAMBRIDGE":70}`, `editorialStatus={"UNSET":2187,"approved":267}`
- **`sw.js`, `package.json`, 8 historical Wave A staging files:** ALL unchanged (`sw.js` at `toeic-workspace-shell-v2.96.18-r27`)

---

## 5. Manifest, Integrity & QA Baseline Updates

### 5.1 `data/manifest.json` Integrity Map (3/91 Entries Updated)

| Path | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/D.json` | `69c71fc8e1209ed949aca63441a24eabba59ee35` | `7a1d940f0316c6b4172e5ebdf9fb2969052b792a` |
| `data/vocabulary/M.json` | `7ec6ddbed160dfe86a8416d17799689cbbcd6a07` | `d73ce213f590fbfad5f46309b3fc8629fef7decf` |
| `data/vocabulary/Q.json` | `7ee37751acfa33fa7b2b6a76e7816bbf57b10794` | `748d6a1d2a56a3aa02d86236804cb169f95d5f3f` |

Aggregate hashes:
- `data/manifest.json` SHA-256: `023cfd297b27cf9b801c47920fd7ee35287d0975565ebb498c9ddd84189a9526` → `09b7cdda7b03392b21dfca54ea69a30b4ff5396d0e80b191616bc353fbbced2c`
- `data/manifest.json` SHA-1: `475e63c89ab29c953e881a5d59ff9ff27c1d0c85` → `a87a007b7296b174dda215a84223de3ba62f8a3f`
- `EXPECTED_DATA_TREE_SHA256` (`qa/verify_data_integrity.mjs`): `36ff4ebc7bc8c8c005fce162f07857b28af9f02ea081e7ce61eb908850af207e` → `53f598f91cf0e6e91696eb064500e4f45301e8d1334687e1ea8d826d62f4fa5e` (92 files)
- 65-file `data/vocabulary` SHA-256: `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56` → `65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383`
- 26-shard runtime aggregate SHA-256: `aad81e96790e6b18d4bfbda82584f013012b67771e8db7fdb27a8a96fc72f7ef` → `2e6da21f6ea16fd6295e6fb7ae17795517853d97f9106fbaf2cf602ec16440d5`
- `data/vocabulary/P.json` SHA-1: **UNCHANGED** (`b95b9cef7e58a4d81a7aca745a52befe424a997c`)

### 5.2 QA `CURRENT_MUTABLE_BASELINE` Updates (10 Lines Across 10 Files)

```diff
--- qa/test_phase6a_part5.mjs:35
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b1_reading_pilot.mjs:146
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b2_reading_batch1.mjs:148
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b3_reading_batch2.mjs:150
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b4_reading_batch3.mjs:152
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b5_reading_batch4.mjs:162
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b6_reading_batch5.mjs:164
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6b7_reading_final.mjs:150
-   'data/vocabulary': { count: 65, sha256: '280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56' },
+   'data/vocabulary': { count: 65, sha256: '65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383' },

--- qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277
-   ['data/manifest.json', '475e63c89ab29c953e881a5d59ff9ff27c1d0c85'],
+   ['data/manifest.json', 'a87a007b7296b174dda215a84223de3ba62f8a3f'],

--- qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219
-   assert.equal(protectedHashesBefore.manifest, '475e63c89ab29c953e881a5d59ff9ff27c1d0c85');
+   assert.equal(protectedHashesBefore.manifest, 'a87a007b7296b174dda215a84223de3ba62f8a3f');
```

---

## 6. Build, Lint, Integrity & All 28 QA Suite Results

- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`LINT_PASS {"runtimeFilesChecked":25,"qaFilesChecked":63,"coreJsonChecked":5,"warnings":0,"errors":0}`)
- `node qa/verify_data_integrity.mjs`: **PASS** (`DATA: count=92 sha256=53f598f91cf0e6e91696eb064500e4f45301e8d1334687e1ea8d826d62f4fa5e`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)

| # | Command | Result | Exit Code | Duration | Notes |
|---|---|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 0 | 109.7s | — |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 0 | 19.8s | — |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 0 | 1.0s | — |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 0 | 4.8s | — |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 0 | 4.5s | — |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 0 | 6.1s | — |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 0 | 10.1s | — |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 0 | 6.3s | — |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 0 | 6.5s | — |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 0 | 6.7s | — |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 0 | 6.2s | — |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 0 | 6.4s | — |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 0 | 6.2s | — |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 0 | 6.1s | — |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 0 | 9.4s | — |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 0 | 4.6s | — |
| 17 | `node qa/test_p0.mjs` | PASS | 0 | 17.0s | — |
| 18 | `node qa/test_p1a.mjs` | PASS | 0 | 7.3s | — |
| 19 | `node qa/test_p1b.mjs` | PASS | 0 | 10.8s | — |
| 20 | `node qa/test_finalization.mjs` | PASS | 0 | 41.4s | — |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 0 | 28.8s | — |
| 22 | `node qa/test_master_task.mjs` | PASS | 0 | 19.0s | — |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 0 | 15.1s | — |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 0 | 5.0s | — |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 0 | 17.2s | — |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 0 | 10.9s | — |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 0 | 0.6s | — |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS (on retry) | 1 → 0 | 2.6s | First run hit transient Playwright typing race (`Nguyen MinLegacy Learner` vs `Nguyen Minh` at line 366); immediate re-run passed cleanly (`PHASE_6C_3_8_8_PASS`, 20 viewports × 15 routes, 7 neg fixtures, SW r26→r27). |

---

## 7. Remaining Out-of-Scope Items

1. `dogmatic-a` (mandatory HOLD — Cambridge US `/dɑːɡˈmæt̬.ɪk/` vs Oxford NAmE `/dɔːɡˈmætɪk/`).
2. `impromptu-adj` (mandatory HOLD — Cambridge UK `/ɪmˈprɒmp.tʃuː/` vs Oxford BrE `/ɪmˈprɒmptjuː/`).
3. `bank-n`, `dire-a`, `hour-n` (deferred stress-notation convention).
4. `commute-vn` (deferred P1 noun-sense enrichment).
5. Remaining Vocabulary editorial backlog (`phonetic_uk_missing`, unflagged `uk===us`, multi-sense examples, short tips, missing `verb_forms`).
