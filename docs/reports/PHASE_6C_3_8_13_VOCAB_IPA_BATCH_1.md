# PHASE 6C.3.8.13 — CONTROLLED VOCABULARY IPA BATCH 1 IMPLEMENTATION REPORT

**Status:** `PARTIAL` (28/31 authorized corrections applied; 3 held due to exact live Cambridge CALD primary transcription mismatch)  
**Mode:** APPROVED, STRICTLY SCOPED IMPLEMENTATION  
**Access Date:** 2026-12-29 (UTC: `2026-12-30T01:33:00Z`)  
**Workspace Git State:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Directly verified **33/33** entries (**31** authorized targets + **2** mandatory HOLD entries) against live canonical pages on **Cambridge Dictionary** (primary) and **Oxford Learner's Dictionaries** (secondary) via HTTP 200 GET requests.
- Applied **28/31** exact code-point-matching IPA field corrections across **11** Vocabulary runtime shards (`A, B, C, D, E, I, O, P, R, T, V`):
  - **Group A (`phonetic.us`):** **21/24** applied; **3/24** held (`docile-a`, `monopolize-v`, `qualitative-a`) because the proposed strings differed from the live Cambridge CALD primary entry.
  - **Group B (`phonetic.uk`):** **7/7** applied (including protected legacy record `accomplishment-n` corrected to STRUT `/əˈkʌm.plɪʃ.mənt/`).
- Preserved **0** out-of-scope record changes across all **2,454** Vocabulary records, **2,454** unique IDs, and **2,619** senses.
- Kept `dogmatic-a`, `impromptu-adj`, `bank-n`, `dire-a`, `hour-n`, and `commute-vn` byte-for-byte unchanged, plus `docile-a`, `monopolize-v`, and `qualitative-a` byte-for-byte unchanged pending owner confirmation of the exact live Cambridge CALD strings.
- Updated `data/manifest.json` integrity SHA-1 entries for only the **11** modified shard files and updated `EXPECTED_DATA_TREE_SHA256` in `qa/verify_data_integrity.mjs`.
- `sw.js` remains unchanged at `toeic-workspace-shell-v2.96.18-r27` because its precache and fetch interception policy explicitly excludes `data/**`.
- `npm run build`, `npm run lint`, `node qa/verify_data_integrity.mjs`, and **18/28** QA suites **PASS**. The remaining **10/28** QA suites fail **exclusively** on hardcoded historical SHA-1/SHA-256 baseline assertions (8 checking the pre-edit 65-file `data/vocabulary` aggregate SHA-256; 2 checking the pre-edit `data/manifest.json` / `data/vocabulary/P.json` SHA-1s). Those historical baseline assertions were **not** altered or weakened per Sections 8.7 and 9.

---

## 2. Baseline Verification (Pre-Edit)

All pre-edit baseline checks matched the Phase 6C.3.8.12 / 6C.3.8.13 specification identically:

| Check | Expected | Observed (Pre-Edit) | Match |
|---|---|---|---|
| `data/manifest.json` SHA-256 | `102a52e6be79be316eeafca9264867c95571f1ac3d8fcefbeac50e278909a380` | `102a52e6be79be316eeafca9264867c95571f1ac3d8fcefbeac50e278909a380` | YES |
| `data/manifest.json` SHA-1 | `1340636dad064d18b4e3eb620879f6df1d3f768f` | `1340636dad064d18b4e3eb620879f6df1d3f768f` | YES |
| 26 Vocabulary runtime shards aggregate SHA-256 (`${L}:${sha256}\n`) | `3a91a413168a11bffb63664984abb3a55e462ce3e96e8097a476b68597ee5b65` | `3a91a413168a11bffb63664984abb3a55e462ce3e96e8097a476b68597ee5b65` | YES |
| Total Vocabulary records | `2,454` | `2,454` | YES |
| Unique Vocabulary IDs | `2,454` | `2,454` | YES |
| Total senses | `2,619` | `2,619` | YES |
| Service Worker `CACHE_VERSION` | `toeic-workspace-shell-v2.96.18-r27` | `toeic-workspace-shell-v2.96.18-r27` | YES |
| Governance `auditStatus` | `NEEDS_REVIEW: 2100, VERIFIED_COMPLETE: 284, VERIFIED_IPA_CAMBRIDGE: 70` | Identical | YES |
| Governance `editorialStatus` | `UNSET: 2187, approved: 267` | Identical | YES |

---

## 3. Lifecycle Counts Distinction

| Stage | Group A (`phonetic.us`) | Group B (`phonetic.uk`) | Total |
|---|---|---|---|
| Proposed / Owner-authorized | 24 | 7 | 31 |
| Direct-source exact match verified (Cambridge CALD primary) | 21 | 7 | 28 |
| Held — exact proposed string mismatch vs live Cambridge CALD | 3 | 0 | 3 |
| Actually applied to runtime shards | 21 | 7 | 28 |
| Verified by full 2,454-record diff + `verify_data_integrity.mjs` | 21 | 7 | 28 |
| Mandatory HOLD (owner-scope, untouched) | — | — | 2 (`dogmatic-a`, `impromptu-adj`) |
| Deferred / unchanged (stress-mark & P1 sense backlog) | — | — | 4 (`bank-n`, `dire-a`, `hour-n`, `commute-vn`) |
| Requiring further owner decision | 3 + `dogmatic-a` | `impromptu-adj` | 5 IPA records (+ 10 historical QA baseline files) |

---

## 4. Exact Source Evidence & Provenance

Full machine-readable provenance (canonical URLs, HTTP status codes, exact displayed UK/US transcriptions, secondary dictionary blocks, Oxford cross-checks, access timestamps, and spot-check flags) is recorded separately in:

- **New artifact:** `docs/reports/PHASE_6C_3_8_13_VOCAB_IPA_PROVENANCE.json` (33 entries)
- **Historical artifact preserved untouched:** `docs/reports/VOCAB_IPA_PROVENANCE.json` (SHA-256: `3e395cca368f689a6dc2d06a956b02e03d4992c08395a9d8de4f4188a2bb764c`)

All 33 entries were fetched directly from canonical Cambridge Dictionary (`https://dictionary.cambridge.org/dictionary/english/<word>`, HTTP 200) and Oxford Learner's Dictionaries (`https://www.oxfordlearnersdictionaries.com/definition/english/<word>[_1|_2]`, HTTP 200) pages on `2026-12-29` (UTC `2026-12-30T01:33:00Z`).

---

## 5. Applied Corrections — Group A (21/24 `phonetic.us`)

All entries below matched the live Cambridge CALD primary US transcription code-point-for-code-point. `phonetic.uk` and every other field were preserved unchanged.

| ID | Word | Shard | Field | Old Value | New Value | Cambridge URL | Oxford NAmE Cross-Check | Note |
|---|---|---|---|---|---|---|---|---|
| `anomalous-a` | anomalous | `A.json` | `phonetic.us` | `/əˈnɒmələs/` | `/əˈnɑː.mə.ləs/` | https://dictionary.cambridge.org/dictionary/english/anomalous | `/əˈnɑːmələs/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `boast-v` | boast | `B.json` | `phonetic.us` | `/bəʊst/` | `/boʊst/` | https://dictionary.cambridge.org/dictionary/english/boast | `/bəʊst/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `bureaucracy-n` | bureaucracy | `B.json` | `phonetic.us` | `/bjʊəˈrɒkrəsi/` | `/bjʊˈrɑː.krə.si/` | https://dictionary.cambridge.org/dictionary/english/bureaucracy | `/bjʊˈrɑːkrəsi/` | Cambridge CALD primary US /bjʊˈrɑː.krə.si/ applied; Oxford NAmE /bjʊˈrɑːkrəsi/ corroborates primary /bjʊˈrɑː/ stress. |
| `chronic-a` | chronic | `C.json` | `phonetic.us` | `/ˈkrɒnɪk/` | `/ˈkrɑː.nɪk/` | https://dictionary.cambridge.org/dictionary/english/chronic | `/ˈkrɑːnɪk/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `colossal-a` | colossal | `C.json` | `phonetic.us` | `/kəˈlɒsəl/` | `/kəˈlɑː.səl/` | https://dictionary.cambridge.org/dictionary/english/colossal | `/kəˈlɑːsl/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `conscientious-a` | conscientious | `C.json` | `phonetic.us` | `/ˌkɒnʃiˈenʃəs/` | `/ˌkɑːn.ʃiˈen.ʃəs/` | https://dictionary.cambridge.org/dictionary/english/conscientious | `/ˌkɑːnʃiˈenʃəs/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `constitute-v` | constitute | `C.json` | `phonetic.us` | `/ˈkɒnstɪtjuːt/` | `/ˈkɑːn.stə.tuːt/` | https://dictionary.cambridge.org/dictionary/english/constitute | `/ˈkɑːnstɪtuːt/` | Cambridge CALD primary US /ˈkɑːn.stə.tuːt/ applied; Oxford NAmE variant /ˈkɑːnstɪtuːt/ documented without blending. UK unchanged. |
| `despondent-a` | despondent | `D.json` | `phonetic.us` | `/dɪˈspɒndənt/` | `/dɪˈspɑːn.dənt/` | https://dictionary.cambridge.org/dictionary/english/despondent | `/dɪˈspɑːndənt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `devolve-v` | devolve | `D.json` | `phonetic.us` | `/dɪˈvɒlv/` | `/dɪˈvɑːlv/` | https://dictionary.cambridge.org/dictionary/english/devolve | `/dɪˈvɑːlv/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `doctrine-n` | doctrine | `D.json` | `phonetic.us` | `/ˈdɒktrɪn/` | `/ˈdɑːk.trɪn/` | https://dictionary.cambridge.org/dictionary/english/doctrine | `/ˈdɑːktrɪn/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `erode-v` | erode | `E.json` | `phonetic.us` | `/ɪˈrəʊd/` | `/ɪˈroʊd/` | https://dictionary.cambridge.org/dictionary/english/erode | `/ɪˈrəʊd/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `evoke-v` | evoke | `E.json` | `phonetic.us` | `/ɪˈvəʊk/` | `/ɪˈvoʊk/` | https://dictionary.cambridge.org/dictionary/english/evoke | `/ɪˈvəʊk/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `impoverish-v` | impoverish | `I.json` | `phonetic.us` | `/ɪmˈpɒvərɪʃ/` | `/ɪmˈpɑː.vɚ.ɪʃ/` | https://dictionary.cambridge.org/dictionary/english/impoverish | `/ɪmˈpɑːvərɪʃ/` | Cambridge CALD primary US /ɪmˈpɑː.vɚ.ɪʃ/ applied with /ɚ/ preserved exactly; Oxford NAmE /ɪmˈpɑːvərɪʃ/ documented. |
| `ominous-a` | ominous | `O.json` | `phonetic.us` | `/ˈɒmɪnəs/` | `/ˈɑː.mə.nəs/` | https://dictionary.cambridge.org/dictionary/english/ominous | `/ˈɑːmɪnəs/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `opaque-a` | opaque | `O.json` | `phonetic.us` | `/əʊˈpeɪk/` | `/oʊˈpeɪk/` | https://dictionary.cambridge.org/dictionary/english/opaque | `/əʊˈpeɪk/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `predominant-a` | predominant | `P.json` | `phonetic.us` | `/prɪˈdɒmɪnənt/` | `/prɪˈdɑː.mə.nənt/` | https://dictionary.cambridge.org/dictionary/english/predominant | `/prɪˈdɑːmɪnənt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `prone-a` | prone | `P.json` | `phonetic.us` | `/prəʊn/` | `/proʊn/` | https://dictionary.cambridge.org/dictionary/english/prone | `/prəʊn/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `prosper-v` | prosper | `P.json` | `phonetic.us` | `/ˈprɒspər/` | `/ˈprɑː.spɚ/` | https://dictionary.cambridge.org/dictionary/english/prosper | `/ˈprɑːspər/` | Cambridge CALD primary US /ˈprɑː.spɚ/ applied. UK /ˈprɒspər/ preserved unchanged per approved flattened linking-/r/ policy. |
| `robust-a` | robust | `R.json` | `phonetic.us` | `/rəʊˈbʌst/` | `/roʊˈbʌst/` | https://dictionary.cambridge.org/dictionary/english/robust | `/rəʊˈbʌst/` | Cambridge CALD primary US /oʊ/ matches proposed target; Oxford NAmE uses house /əʊ/ notation for GOAT vowel. |
| `tolerate-v` | tolerate | `T.json` | `phonetic.us` | `/ˈtɒləreɪt/` | `/ˈtɑː.lə.reɪt/` | https://dictionary.cambridge.org/dictionary/english/tolerate | `/ˈtɑːləreɪt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `volatile-a` | volatile | `V.json` | `phonetic.us` | `/ˈvɒlətaɪl/` | `/ˈvɑː.lə.t̬əl/` | https://dictionary.cambridge.org/dictionary/english/volatile | `/ˈvɑːlətl/` | Cambridge CALD primary US /ˈvɑː.lə.t̬əl/ applied with tapped /t̬/ (U+032C) preserved; Oxford NAmE /ˈvɑːlətl/ documented. |

---

## 6. Applied Corrections — Group B (7/7 `phonetic.uk`)

All entries below matched the live Cambridge CALD primary UK transcription code-point-for-code-point. `phonetic.us` and every other field were preserved unchanged.

| ID | Word | Shard | Field | Old Value | New Value | Cambridge URL | Oxford BrE Cross-Check | Note |
|---|---|---|---|---|---|---|---|---|
| `accomplishment-n` | accomplishment | `A.json` | `phonetic.uk` | `/əˈkɑːmplɪʃmənt/` | `/əˈkʌm.plɪʃ.mənt/` | https://dictionary.cambridge.org/dictionary/english/accomplishment | `/əˈkʌmplɪʃmənt/` | Protected legacy VERIFIED_COMPLETE record. UK corrected to STRUT /əˈkʌm.plɪʃ.mənt/ (corroborated by Oxford BrE /əˈkʌmplɪʃmənt/). Only phonetic.uk changed; all legacy fields preserved. |
| `chronological-adj` | chronological | `C.json` | `phonetic.uk` | `/ˌkrɑː.nəˈlɑː.dʒɪ.kəl/` | `/ˌkrɒn.əˈlɒdʒ.ɪ.kəl/` | https://dictionary.cambridge.org/dictionary/english/chronological | `/ˌkrɒnəˈlɒdʒɪkl/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `cognizant-adj` | cognizant | `C.json` | `phonetic.uk` | `/ˈkɑːɡ.nɪ.zənt/` | `/ˈkɒɡ.nɪ.zənt/` | https://dictionary.cambridge.org/dictionary/english/cognizant | `/ˈkɒɡnɪzənt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `concomitant-adj` | concomitant | `C.json` | `phonetic.uk` | `/kənˈkɑː.mɪ.tənt/` | `/kənˈkɒm.ɪ.tənt/` | https://dictionary.cambridge.org/dictionary/english/concomitant | `/kənˈkɒmɪtənt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `corroborate-v` | corroborate | `C.json` | `phonetic.uk` | `/kəˈrɑː.bə.reɪt/` | `/kəˈrɒb.ə.reɪt/` | https://dictionary.cambridge.org/dictionary/english/corroborate | `/kəˈrɒbəreɪt/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `prerogative-n` | prerogative | `P.json` | `phonetic.uk` | `/prɪˈrɑː.ɡə.tɪv/` | `/prɪˈrɒɡ.ə.tɪv/` | https://dictionary.cambridge.org/dictionary/english/prerogative | `/prɪˈrɒɡətɪv/` | Exact character-for-character match with live Cambridge CALD primary entry. |
| `prominent-adj` | prominent | `P.json` | `phonetic.uk` | `/ˈprɑː.mɪ.nənt/` | `/ˈprɒm.ɪ.nənt/` | https://dictionary.cambridge.org/dictionary/english/prominent | `/ˈprɒmɪnənt/` | Exact character-for-character match with live Cambridge CALD primary entry. |

---

## 7. Held Due to Direct Cambridge Source Mismatch (3/24 Group A — UNCHANGED)

Per Section 2 and Section 6 (*"If the exact proposed string is not directly supported, do not edit that record"*), these 3 records were **NOT** modified:

| ID | Word | Shard | Proposed Value | Live Cambridge CALD Primary US | Other Cambridge Block(s) | Oxford NAmE | Exact Difference & Status |
|---|---|---|---|---|---|---|---|
| `docile-a` | docile | `D.json` | `/ˈdɑːsəl/` | `/ˈdɑː.səl/` | `/ˈdɑs·əl/`, `/-ˌɑɪl/` | `/ˈdɑːsl/` | Proposed string /ˈdɑːsəl/ lacks syllable dot present on live Cambridge CALD primary entry /ˈdɑː.səl/ (Cambridge American shows /ˈdɑs·əl/; Oxford NAmE shows /ˈdɑːsl/). Held unchanged per exact-match policy. |
| `monopolize-v` | monopolize | `M.json` | `/məˈnɑːpəlaɪz/` | `/məˈnɑː.pəl.aɪz/` | `/məˈnɑp·əˌlɑɪz/` | `/məˈnɑːpəlaɪz/` | Proposed string /məˈnɑːpəlaɪz/ matches Oxford NAmE, NOT live Cambridge CALD primary entry /məˈnɑː.pəl.aɪz/ (which includes syllable dots). Held unchanged per Cambridge-primary exact-match policy. |
| `qualitative-a` | qualitative | `Q.json` | `/ˈkwɑː.lɪ.teɪ.tɪv/` | `/ˈkwɑː.lə.teɪ.t̬ɪv/` | `/ˈkwɑl·ɪˌteɪ·t̬ɪv/`, `/ˈkwɒlɪˌteɪtɪv/` | `/ˈkwɑːlɪteɪtɪv/` | Proposed string /ˈkwɑː.lɪ.teɪ.tɪv/ differs from live Cambridge CALD primary entry /ˈkwɑː.lə.teɪ.t̬ɪv/ (second vowel /ə/ vs /ɪ/ and tapped /t̬/). Oxford NAmE shows /ˈkwɑːlɪteɪtɪv/. Held unchanged per Cambridge-primary exact-match policy. |

Notice that `M.json` (`monopolize-v`) and `Q.json` (`qualitative-a`) remain completely byte-for-byte unchanged as a result.

---

## 8. Mandatory HOLD & Deferred Records (ALL UNCHANGED)

| ID | Word | Shard | Current `phonetic.uk` | Current `phonetic.us` | Live Cambridge CALD | Live Oxford | Status |
|---|---|---|---|---|---|---|---|
| `dogmatic-a` | dogmatic | `D.json` | `/dɒɡˈmætɪk/` | `/dɒɡˈmætɪk/` | UK `/dɒɡˈmæt.ɪk/` / US `/dɑːɡˈmæt̬.ɪk/` | BrE `/dɒɡˈmætɪk/` / NAmE `/dɔːɡˈmætɪk/` | `MANDATORY_HOLD` — unchanged |
| `impromptu-adj` | impromptu | `I.json` | `/ɪmˈprɑːmp.tuː/` | `/ɪmˈprɑːmp.tuː/` | UK `/ɪmˈprɒmp.tʃuː/` / US `/ɪmˈprɑːmp.tuː/` | BrE `/ɪmˈprɒmptjuː/` / NAmE `/ɪmˈprɑːmptuː/` | `MANDATORY_HOLD` — unchanged |
| `bank-n` | bank | `B.json` | `/ˈbæŋk/` | `/bæŋk/` | (out of scope) | (out of scope) | Deferred stress-notation — unchanged |
| `dire-a` | dire | `D.json` | `/daɪər/` | `/ˈdaɪər/` | (out of scope) | (out of scope) | Deferred stress-notation — unchanged |
| `hour-n` | hour | `H.json` | `/ˈaʊər/` | `/aʊr/` | (out of scope) | (out of scope) | Deferred stress-notation — unchanged |
| `commute-vn` | commute | `C.json` | `/kəˈmjuːt/` | `/kəˈmjuːt/` | (out of scope) | (out of scope) | Deferred P1 sense enrichment — unchanged |

---

## 9. Full 2,454-Record Before/After Diff Summary

- **Total records before / after:** `2,454` / `2,454` (**unchanged**)
- **Unique IDs before / after:** `2,454` / `2,454` (**unchanged**)
- **Total senses before / after:** `2,619` / `2,619` (**unchanged**)
- **Record ordering identical:** `true`
- **Records modified:** `28` (21 Group A + 7 Group B)
- **Total field changes:** `28` (21 `phonetic.us` + 7 `phonetic.uk`)
- **Out-of-scope record / field changes:** `0`
- **Shards modified (11/26):** `A, B, C, D, E, I, O, P, R, T, V` (15 shards byte-for-byte unchanged, including `M.json` and `Q.json`)
- **Protected legacy 17 IDs:** All 17 present; 16/16 non-`accomplishment-n` records byte-for-byte unchanged; `accomplishment-n` changed **only** `phonetic.uk`.
- **Protected 7 single-POS suffix-mismatch IDs:** Byte-for-byte unchanged.
- **Protected pairs (`per-diem-n`/`perdiem-n`, `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`):** Separate and byte-for-byte unchanged.
- **Other datasets & runtime untouched:** Reading r8 (`a28fdd2d8bf1e327665bc8885a5b51c20c9da3a7`), Listening 2.96.8 (`bb321fb7ceba985f58206a242f3d1aa0d8ed2983`), Grammar (`c7beeb1a1a5b6f302cdfced36302159709430daf`), Part 5 (`7ff9ab7cbc15327b94cff5f61a84c808fca99230`), `sw.js` (`498bd3ef63374a70a80e142179997f895ad90453`), and audio assets (13 files, SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`) are all byte-for-byte unchanged.
- **Word count invariance:** The total Vocabulary word count remains strictly unchanged at **2,454** words (**2,454** unique IDs, **2,619** senses).

---

## 10. Manifest & Integrity Updates

Updated **only** the 11 changed shard SHA-1 entries inside `data/manifest.json` (`integrity` map); all metadata, counts, CEFR distributions, letter counts, `releaseAdditionIds`, `releaseRepairProfiles`, and version fields remain untouched.

| Shard Path | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/A.json` | `674dcf5231dc0ea74faccb0ac8e75a9af09d3ffc` | `34587e0b2c6e44847e9123ccf0f1de2bca5a2e05` |
| `data/vocabulary/B.json` | `90bba748db2af8a51c97471617a63df78211eb35` | `477d9f0371cc54e360b9e7fa6eefe6b251df1e59` |
| `data/vocabulary/C.json` | `937bad2062da5afc7212108a97d5b8b0dd369c18` | `8227381f421d33144738cc4edffac9ffb2563d24` |
| `data/vocabulary/D.json` | `aafa20e111b8087172c2cdaf2490d7e4a85e55d0` | `69c71fc8e1209ed949aca63441a24eabba59ee35` |
| `data/vocabulary/E.json` | `a6f6ee7f9ee014ed90e429d4b2f29f83d6e6ee96` | `db053c73d5c844316b2f3ff979b212b4fa265628` |
| `data/vocabulary/I.json` | `e507207d875d03037c5d9668283f51fef35abddf` | `40620620a5ad4594a8d77e70749f05912a882f02` |
| `data/vocabulary/O.json` | `b2d2594039cd785b4b26ca787b79e74c83bbb422` | `8ea2a300cb1d14c5b6879c3955db8549b8b97d94` |
| `data/vocabulary/P.json` | `4f8d1b3d9e8b89ae59485e64bc4b411fd00e93d6` | `b95b9cef7e58a4d81a7aca745a52befe424a997c` |
| `data/vocabulary/R.json` | `c412aebb5a1070613ffac179bee2d26494a4b373` | `606167f745399904c50b6d86b9ffd385c6ef2892` |
| `data/vocabulary/T.json` | `f241d8a2e6aca533fb6bcce6a2a61d1cf78451cf` | `ec774894f2257d2d6c58427f1846393f607981e1` |
| `data/vocabulary/V.json` | `33864080cca3078eda29db7860baf6a2c1d42d6b` | `ddaff569b1be9f523894933b3d7bd72699fa8a83` |

Aggregate hashes:
- `data/manifest.json` SHA-256: `102a52e6be79be316eeafca9264867c95571f1ac3d8fcefbeac50e278909a380` → `023cfd297b27cf9b801c47920fd7ee35287d0975565ebb498c9ddd84189a9526`
- `data/manifest.json` SHA-1: `1340636dad064d18b4e3eb620879f6df1d3f768f` → `475e63c89ab29c953e881a5d59ff9ff27c1d0c85`
- 26 Vocabulary runtime shards aggregate SHA-256: `3a91a413168a11bffb63664984abb3a55e462ce3e96e8097a476b68597ee5b65` → `aad81e96790e6b18d4bfbda82584f013012b67771e8db7fdb27a8a96fc72f7ef`
- 65-file `data/vocabulary` directory aggregate SHA-256: `e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560` → `280ef54127a4dbdee81fbb2b377745b19cf7f47ce088633857be1af9be2d2e56`
- 92-file `data/**` aggregate SHA-256 (`qa/verify_data_integrity.mjs`): `a329ff42978e4988afad032375e49a329c941625bb836a4600bec6e7b9c4acd3` → `36ff4ebc7bc8c8c005fce162f07857b28af9f02ea081e7ce61eb908850af207e`
- `sw.js`: **No bump required.** `sw.js:67` explicitly excludes `./data/` from Service Worker fetch interception and shell precaching.

---

## 11. Build, Lint, Integrity & QA Suite Results (28/28 Executed)

- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`LINT_PASS {"runtimeFilesChecked":25,"qaFilesChecked":63,"coreJsonChecked":5,"warnings":0,"errors":0}`)
- `node qa/verify_data_integrity.mjs`: **PASS** (`DATA: count=92 sha256=36ff4ebc7bc8c8c005fce162f07857b28af9f02ea081e7ce61eb908850af207e`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)

| # | Suite | Result | Duration | Notes |
|---|---|---|---|---|
| 1 | `qa/run_qa.mjs` | PASS | 110.1s | — |
| 2 | `qa/test_phase6c2a_listening_p0.mjs` | PASS | 19.9s | — |
| 3 | `qa/test_grammar_shuffle_explanations.mjs` | PASS | 1.0s | — |
| 4 | `qa/test_phase4a_grammar_srs.mjs` | PASS | 4.5s | — |
| 5 | `qa/test_phase4b_grammar_expansion.mjs` | PASS | 4.5s | — |
| 6 | `qa/test_phase5_vocabulary.mjs` | PASS | 6.2s | — |
| 7 | `qa/test_phase6a_part5.mjs` | FAIL (baseline guard) | 1.4s | Line 35/96 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 8 | `qa/test_phase6b1_reading_pilot.mjs` | FAIL (baseline guard) | 1.4s | Line 146/225 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 9 | `qa/test_phase6b2_reading_batch1.mjs` | FAIL (baseline guard) | 1.4s | Line 148/227 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 10 | `qa/test_phase6b3_reading_batch2.mjs` | FAIL (baseline guard) | 1.4s | Line 150/258 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 11 | `qa/test_phase6b4_reading_batch3.mjs` | FAIL (baseline guard) | 1.5s | Line 152/260 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 12 | `qa/test_phase6b5_reading_batch4.mjs` | FAIL (baseline guard) | 1.6s | Line 162/268 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 13 | `qa/test_phase6b6_reading_batch5.mjs` | FAIL (baseline guard) | 1.4s | Line 164/270 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 14 | `qa/test_phase6b7_reading_final.mjs` | FAIL (baseline guard) | 1.4s | Line 150/256 expects old `data/vocabulary` SHA-256 `e4d6e025...` (new: `280ef541...`) |
| 15 | `qa/test_data_cache_update.mjs` | PASS | 9.4s | — |
| 16 | `qa/test_storage_integrity.mjs` | PASS | 4.6s | — |
| 17 | `qa/test_p0.mjs` | PASS | 16.8s | — |
| 18 | `qa/test_p1a.mjs` | PASS | 7.5s | — |
| 19 | `qa/test_p1b.mjs` | PASS | 10.7s | — |
| 20 | `qa/test_finalization.mjs` | PASS | 40.9s | — |
| 21 | `qa/test_quality_corrections.mjs` | PASS | 28.7s | — |
| 22 | `qa/test_master_task.mjs` | PASS | 19.0s | — |
| 23 | `qa/test_flashcard_learning_flow.mjs` | PASS | 15.1s | — |
| 24 | `qa/test_srs_classification.mjs` | PASS | 5.1s | — |
| 25 | `qa/test_global_loading_and_interaction_lock.mjs` | PASS | 17.4s | — |
| 26 | `qa/test_hardening_phase.mjs` | PASS | 11.5s | — |
| 27 | `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | FAIL (baseline guard) | 0.6s | Lines 277/282 expect old `data/manifest.json` SHA-1 `1340636d...` & `P.json` SHA-1 `4f8d1b3d...` (new: `475e63c8...`, `b95b9cef...`) |
| 28 | `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | FAIL (baseline guard) | 1.0s | Line 219 expects old `data/manifest.json` SHA-1 `1340636d...` (new: `475e63c8...`) |

**Diagnosis:** Zero functional regressions. All 10 failing suites fail strictly at hardcoded historical SHA-1/SHA-256 baseline assertions written prior to this authorized Vocabulary edit. Per Sections 8.7 and 9, those historical test assertions were preserved unchanged pending owner approval to roll their expected baselines forward.

---

## 12. Protected Learner & Governance Data Verification

- `auditStatus` after: `{"NEEDS_REVIEW":2100,"VERIFIED_COMPLETE":284,"VERIFIED_IPA_CAMBRIDGE":70}` (identical to pre-edit).
- `editorialStatus` after: `{"UNSET":2187,"approved":267}` (identical to pre-edit).
- No `humanReviewed`, `ownerApprovalStatus`, `ownerApproved`, `approved`, `releaseEligible`, `auditIssues`, or `contentSource` fields were added, removed, or modified.
- No SRS keys, Review Bank, Mock Test history, IndexedDB/localStorage code, or runtime JS logic was modified.

---

## 13. Remaining Vocabulary Backlog & Recommended Next Phase

1. **Owner approval to complete the 3 held Group A items** using the exact live Cambridge CALD primary strings:
   - `docile-a`: `/ˈdɑː.səl/`
   - `monopolize-v`: `/məˈnɑː.pəl.aɪz/`
   - `qualitative-a`: `/ˈkwɑː.lə.teɪ.t̬ɪv/`
2. **Owner decision on the 2 mandatory HOLD items:**
   - `dogmatic-a`: US `/dɑːɡˈmæt̬.ɪk/` (Cambridge CALD) vs `/dɔːɡˈmætɪk/` (Oxford NAmE)
   - `impromptu-adj`: UK `/ɪmˈprɒmp.tʃuː/` (Cambridge CALD) vs `/ɪmˈprɒmptjuː/` (Oxford BrE `_2`)
3. **Owner approval to roll forward the 10 historical QA baseline assertions** listed in Section 11 (8 `data/vocabulary` SHA-256 guards + 2 `data/manifest.json`/`P.json` SHA-1 guards) so the full 28/28 CI QA chain returns green.
4. **Separate future phases:** `commute-vn` P1 noun-sense enrichment; remaining `phonetic_uk_missing` (1,830) and unflagged `uk===us` backlog; stress-notation items (`bank-n`, `dire-a`, `hour-n`); multi-sense examples / short tips / missing `verb_forms`.
