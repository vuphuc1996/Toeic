# PHASE 6C.3.8.15 — VOCABULARY COMPLETENESS & LEARNING QUALITY AUDIT

**Mode:** `STRICT READ-ONLY AUDIT — NO IMPLEMENTATION`  
**Date:** `2026-12-30`  
**Scope:** Current TOEIC Dictionary Vocabulary dataset (`data/vocabulary/A.json`–`Z.json`), manifest/QA governance metadata, and historical editorial provenance reports  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- **Dataset size & structural integrity:** All **2,454** active Vocabulary records (**2,454** unique IDs, **2,619** senses, **2,620** examples) across **26** runtime letter shards (`A.json`–`Z.json`) are intact, schema-valid, and **100%** verified by `qa/verify_data_integrity.mjs` (`92` files in `data/**`, `91/91` manifest SHA-1 matches, `DATA_TREE_SHA256 = 7c504d41f4e4128541ac176e91df65fe7fe67121fd6fe38e7c27e78d99030ae1`).
- **Protected baseline 100% preserved:** Multi-sense example coverage stands at **`158 / 158`** (`40/40` P0, `70/70` P1, `3/3` edge cases, `1/1` P2 `date-nv`), **`31 / 31`** Phase 6C.3.8.13/13C IPA corrections match byte-for-byte, and all protected distinct IDs (`per-diem-n`, `perdiem-n`, `dogmatic-a`, `impromptu-adj`, `commute-vn`, plus `7` legacy single-POS ID-suffix exceptions) remain untouched.
- **Single-primary-status record classification (`2,454` total, zero double-counting across priority tiers `P0 > HOLD > P1 > P2 > PASS`):**
  - **`P0` (`1` record):** `coerce-v` — single-sense verb (`pos: "v"`) whose example uses the noun derivative *"coercion"* (*"Contracts signed under coercion are invalid."*), giving learners the wrong POS/word form and failing `learn.js` target masking.
  - **`HOLD` (`2` records):** `dogmatic-a` and `impromptu-adj` — mandatory IPA holds carried over from Phase 6C.3.8.13 pending owner/source resolution.
  - **`P1` (`1,906` unique records):** Composed across four overlapping high-value field backlogs:
    1. **`30`** confirmed IPA symbol/rhotic defects (`29` UK rhotic coda/mixed leaks such as `firm-n`, `observe-v`, `paperwork-n`, `workforce-planning-n`, `per-diem-n`, `perdiem-n`; `1` US UK-vowel mix `covert-a`).
    2. **`933`** Phase-5 `uk === us` records (`auditIssues: ["phonetic_uk_missing"]`) lacking external dictionary verification where copied US symbols may hide UK differences.
    3. **`124`** verb-containing records (`123` primary verbs + `sublease-n`) missing `verb_forms`.
    4. **`1,473`** records (`3,649` collocation items) whose collocations are English-only with `0` Vietnamese glosses.
  - **`P2` (`545` unique records):** Records free of `P0`/`P1`/`HOLD` issues that still require medium-priority verification or enrichment (`1,299` unverified rule-diff/legacy IPA records overall, `2,123` empty `word_family`, `1,993` empty `synonyms`, `308` template/stub `tips`, `1,830` stale `phonetic_uk_missing` `auditIssues` flags, `14` `<5`-word examples, `8` ultra-short definitions, `abridge-v` participle example polish, `4` single-token collocations, `3` deferred stress cases).
  - **`PASS` across all non-optional areas (`0` records):** Every single record in the `2,454`-word dataset still has at least one unverified IPA field, missing bilingual collocation gloss, missing `verb_forms`, empty `word_family`, empty `synonyms`, or stub/template tip — proving why claiming dataset completeness or learner share-readiness is not supported.
- **Why historical counts differ from current state:** Phase 5 (`2026-12-23`) bulk-populated `1,830` UK IPAs, `1,725` tips, and `981` collocation arrays, bringing physically empty `phonetic.uk`, `tips`, and `collocations` to **`0`**, but left **`1,830` stale `auditIssues: ["phonetic_uk_missing"]`** flags, **`231` mechanical `"Mẹo nhớ nhanh"` template tips**, **`77` `<25`-char tip stubs**, and **`2,232` unverified IPAs** without dictionary provenance.

---

## 2. Reconciled Dataset Structure & Governance Metadata

| Metric | Live Count | Notes |
|---|---:|---|
| Active Vocabulary files (`A.json`–`Z.json`) | `26` | `0` shard count mismatches vs `manifest.letters` |
| Archival files in `data/vocabulary/` (`batch-*.json`) | `39` | Historical editorial batches (`0` missing active headwords; `batch-003.json` stores headword strings) |
| Total active Vocabulary records | `2,454` | Manifest `totalWords = 2,454` |
| Unique IDs / Duplicate IDs | `2,454` / `0` | Unique constraint intact |
| Unique raw / normalized headwords | `2,453` / `2,453` | `1` protected intentional pair: `"per diem"` (`per-diem-n` `[n, adj]` & `perdiem-n` `[n]`) |
| Total senses (`2,296` × 1 + `151` × 2 + `7` × 3) | `2,619` | `n: 1346`, `v: 720`, `adj: 509`, `adv: 41`, `prep: 2`, `conj: 1` |
| Total examples | `2,620` | `2,296` single-sense + `324` across `158` multi-sense records |
| Verb-containing records | `717` | `661` primary `v` + `56` secondary `v` (`1,737` non-verb records) |
| CEFR distribution (`A1 / A2 / B1 / B2 / C1`) | `65 / 268 / 499 / 917 / 705` | Sum = `2,454`; matches `manifest.cefrLevels` |
| `auditStatus` (`NEEDS_REVIEW / VERIFIED_COMPLETE / VERIFIED_IPA_CAMBRIDGE`) | `2,100 / 284 / 70` | Sum = `2,454` |
| `auditIssues` (`["phonetic_uk_missing"] / [] / absent`) | `1,830 / 340 / 284` | Sum = `2,454`; **`1,830` stale flags** despite Phase-5 UK IPA population |
| Schema cohort missing optional-style keys | `481` | Exact shared cohort (`284 VERIFIED_COMPLETE + 197 NEEDS_REVIEW`) omitting `word_family`, `level_basis`, `senses[*].synonyms/antonyms`, `examples[*].sense_index` |

---

## 3. Master Field-Level Completeness & Quality Matrix (Areas A–G)

| Area | Scope | `PASS` | `UNVERIFIED` | `INCOMPLETE` / `MISSING` | `INCORRECT` | `OPTIONAL_GAP` | `HOLD` | Priority |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **A. IPA (`phonetic.uk` / `us`)** | `2,454` records | `187` | `2,232` (`933` `uk=us` flagged + `871` diff flagged + `428` legacy unprov.) | `3` (`bank-n`, `dire-a`, `hour-n` stress) | `30` (`29` UK rhotic leak + `1` US `covert-a`) | `0` | `2` (`dogmatic-a`, `impromptu-adj`) | `P1` / `P2` / `HOLD` |
| **B. Verb Forms (`verb_forms`)** | `717` verb records (`1,737` N/A) | `593` | `0` | `124` (`123` key absent + `1` `null` `sublease-n`) | `0` | `0` | `0` | `P1` |
| **C. Word Families (`word_family`)** | `2,454` records | `331` (`428` items) | `0` | `2,123` (`481` absent + `1,642` `[]`) | `0` | `0` | `0` | `P2` |
| **D. Collocations (`collocations`)** | `2,454` records (`5,611` items) | `981` recs (`1,962` glossed) | `0` | `1,473` recs (`3,649` English-only items); `4` 1-token items | `0` | `0` | `0` | `P1` (`P2` on `4` short) |
| **E1. Synonyms (`senses[*].synonyms`)** | `2,454` recs (`2,619` senses) | `461` recs (`572` senses) | `0` | `1,993` recs (`1,566` `[]` + `481` absent = `2,047` senses) | `0` | `0` | `0` | `P2` |
| **E2. Antonyms (`senses[*].antonyms`)** | `2,454` recs (`2,619` senses) | `220` recs (`264` senses) | `0` | `0` | `0` | `2,234` recs (`2,355` senses) | `0` | `OPTIONAL` |
| **F. Examples (`examples`)** | `2,454` recs (`2,620` exs) | `2,438` recs (`158/158` multi-sense) | `0` | `14` short `<5`-word exs + `1` participle polish (`abridge-v`) | `1` (`coerce-v`) | `0` | `0` | `P0` (`1`) / `P2` (`15`) |
| **G1. Usage Tips (`tips`)** | `2,454` records | `2,146` | `0` | `308` (`231` template + `77` `<25`-char stubs) | `0` | `0` | `0` | `P2` |
| **G2. Definitions (`definition_en`)** | `2,619` senses | `2,611` | `0` | `8` (`<=2`-word defs + `yearly-adjadv` S1) | `0` | `0` | `0` | `P2` |
| **G3. Metadata (`auditIssues`)** | `2,454` records | `624` | `0` | `1,830` stale `phonetic_uk_missing` flags | `0` | `0` | `0` | `P2` |

---

## 4. Detailed Findings by Area

### Area A — Pronunciation / IPA (`2,454` records)
- **Zero physically missing strings:** `0` empty/null `us` or `uk`; `0` missing enclosing slashes or invalid spaces (`1,359` `uk === us`, `1,095` `uk !== us`).
- **Provenance reconciliation (`187` `PASS`):** `31` entries verified via Cambridge/Oxford in Phases `6C.3.8.13` / `13C`, `121` net legacy entries from `VOCAB_IPA_PROVENANCE.json` (after subtracting `prosper-v` counted in `31`, `covert-a` in `INCORRECT`, and `dire-a` in `INCOMPLETE`), and `35` net `VERIFIED_IPA_CAMBRIDGE` entries (`70` total minus `34` in `VOCAB_IPA_PROVENANCE.json` and `detour-n` in `INCORRECT`).
- **`30` Confirmed `INCORRECT` Phonetic Symbol / Rhotic Defects (`P1`):**
  - **29 UK non-rhotic leaks** containing pre-consonantal `/r/` or non-linking final non-schwa `/r/` inside `phonetic.uk`: `adverse-adj`, `affirm-v`, `amortizable-adj`, `assert-v`, `avert-v`, `caretaker-n` (mixed `/ˈkerˌteɪ.kə/`), `carte-n`, `certificate-of-origin-n`, `commerce-n`, `deter-v`, `detour-n`, `ductwork-n`, `employee-turnover-n`, `firm-n`, `foreclose-v`, `foreclosure-n`, `observe-v`, `occur-v`, `paperwork-n` (`/ˈpeɪ.pə.wɜːrk/`), `per-diem-n`, `perdiem-n`, `performance-appraisal-n` (`/pərˈfɔː.məns/`), `reimbursement-form-n`, `shareholder-n`, `tuition-reimbursement-n`, `underline-v`, `undermine-v`, `workforce-planning-n` (`/ˈwɜːrk.fɔːs/`), `workplace-safety-n`.
  - **1 US UK-symbol leak:** `covert-a` carries British GOAT `/ˈkəʊvɜːrt/` in `phonetic.us`.
- **`3` `INCOMPLETE` Stress Anomalies (`P2`):** `bank-n`, `dire-a`, `hour-n` (deferred from Phase `6C.3.8.13`).
- **`2` Mandatory `HOLD` Records:** `dogmatic-a` (`us: /dɒɡˈmætɪk/` carries UK `/ɒ/`), `impromptu-adj` (`uk: /ɪmˈprɑːmp.tuː/` carries US `/ɑː/`). Keep frozen pending explicit owner/source resolution.
- **`2,232` `UNVERIFIED` Records:** `933` Phase-5 `uk === us` (`A2:129, B1:259, B2:388, C1:157`) [`P1` risk because identical copy often drops British LOT `/ɒ/`, BATH `/ɑː/`, GOAT `/əʊ/`], `871` Phase-5 rule-converted `uk !== us` (`A2:130, B1:207, B2:401, C1:133`) [`P2`], and `428` legacy records lacking provenance files (`220` `VERIFIED_COMPLETE` + `208` `NEEDS_REVIEW`) [`P2`].

### Area B — Verb Forms (`verb_forms`)
- Out of **717** verb-containing records (`661` primary `v`, `56` secondary `v`), **593** have valid complete `{v1, vs_es, v2, v3, ving}` objects (`0` incomplete keys, `0` morphological failures against `data/verbs/irregular-verbs.json`), and **0** of the `1,737` non-verb records mistakenly carry `verb_forms`.
- **`124` verb records are `MISSING` `verb_forms` (`P1`):** `123` primary verbs in the `VERIFIED_COMPLETE` cohort (key absent) + `1` secondary verb (`sublease-n`, `verb_forms: null`). CEFR split: `B1: 10`, `B2: 25`, `C1: 89`. Representative IDs: `acquaint-v`, `acquire-v`, `adjust-v`, `appreciate-v`, `assist-v`, `conduct-v`, `constitute-v`, `consult-v`, `sublease-n`.

### Area C — Word Families (`word_family`)
- **331** records (`428` structured `{word, pos, meaning_vi}` items) are populated with `0` subkey errors or duplicates; **`2,123` (`86.5%`)** are empty/missing (`481` key absent + `1,642` `[]`).

### Area D — Collocations (`collocations`)
- **2,454 / 2,454** records have non-empty `collocations` (`5,611` items total, `0` intra-record duplicates, `0` target-stem misses).
- **`981`** records (`1,962` items) have Vietnamese glosses `(nghĩa tiếng Việt)` on all items; **`1,473` records (`3,649` items, `A1:56, A2:213, B1:355, B2:622, C1:227`)** remain **English-only** (`P1` pedagogical gap in Dictionary cards). `4` hyphenated/compound items have `< 2` whitespace-delimited tokens (`compliant-a`, `deprive-v`, `sensitive-adj`, `year-n` `"year-end"`).

### Area E — Synonyms & Antonyms (`senses[*].synonyms`, `senses[*].antonyms`)
- **`0`** duplicates, **`0`** self-references; all `461` synonym-populated records (`572` senses) and `220` antonym-populated records (`264` senses) are clean.
- **`1,993` records (`2,047` senses: `1,566` `[]` + `481` key omitted)** lack `synonyms` (`P2`); **`2,234` records (`2,355` senses)** lack `antonyms` (`OPTIONAL_GAP`, since many concrete TOEIC nouns/verbs lack true opposites).

### Area F — Examples, Sense Alignment & Runtime Masking (`2,620` examples)
- **Multi-sense baseline verified intact (`158 / 158`):** `0` missing senses, `0` `examples[0].sense_index !== 0`, all `40` P0 + `70` P1 + `3` edge-case + `1` P2 (`date-nv`) repairs verified preserved.
- **`1` `P0` Single-Sense Defect (`INCORRECT`):** `coerce-v` (`pos: "v"`) — example *"Contracts signed under coercion are invalid."* uses the noun derivative *"coercion"*, failing both POS demonstration and `learn.js:129` `maskTargetWord` blanking.
- **`1` `P2` Single-Sense Participle Polish:** `abridge-v` (`pos: "v"`) — example *"Read the abridged version of the policy guide."* uses *"abridged"* prenominally as an adjective rather than a finite/passive verb.
- **`14` `P2` Ultra-Short Single-Sense Examples (`< 5` words):** `counterfeit-a`, `dexterous-a`, `disgruntled-a`, `disparate-a`, `elusive-a`, `formidable-a`, `frivolous-a`, `hasten-v`, `inflexible-a`, `ominous-a`, `periodic-adj`, `precipitate-v`, `succinct-a`, `vehement-a`.
- **Code-Side Runtime Observation (`learn.js:129`):** Out of `101` `maskTargetWord` regex misses (`95` single-sense + `6` multi-sense), `99` are **valid** silent-`-e` / `-y` / CVC-doubling inflections (`abate -> abated`, `cause -> caused`, `decline -> declined`) or diacritic boundary (`r-sum-n` `"résumé"` where `\b` fails after accented `é`). Only `coerce-v` (`P0`) and `abridge-v` (`P2`) require data fixes; the remaining `99` would be resolved by a future `learn.js` regex improvement (separate engineering scope).

### Area G — Usage Tips, Definitions, Schema & Metadata
- **Tips (`308` low-value `tips`, `P2`):** `0` missing or exact-duplicate tips, but **`231`** carry repetitive mechanical `"Mẹo nhớ nhanh (<pos>, <cefr>): Ghi nhớ nghĩa “...” gắn với ví dụ công sở / ngữ cảnh công việc."` templates and **`77`** are `<25`-char stubs (`e.g., "Mẹo: Dire need/shortage."`).
- **Definitions (`8` `P2` short definitions):** `0` missing `definition_en`/`meaning_vi` and `0` English==Vietnamese strings; `7` `<=2`-word definitions (`clemency-n`, `colossal-a`, `elated-a`, `fatigue-n`, `frequent-adj`, `machinery-n`, `massive-adj`) + `1` fragment (`yearly-adjadv` S1 `"once a year"`).
- **Immutable ID & Metadata Notes (Do Not Rename Without Migration Plan):** `7` legacy single-POS `idSuffixMismatch` (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`) and `14` multi-sense IDs whose suffix follows a secondary sense rather than `s0.pos` must stay frozen to preserve learner SRS keys; `1,830` stale `auditIssues: ["phonetic_uk_missing"]` tags should be cleared progressively during IPA verification batches. `39` `data/vocabulary/batch-*.json` files are purely archival (`0` missing headwords).

---

## 5. Historical vs Current Reconciliation Table

| Dimension | Historical Reported State | Current Live State | Explanation |
|---|---|---|---|
| Physically missing `phonetic.uk` | `1,830` (`2026-12-18`) | **`0`** | Phase 5 populated all `1,830` strings (`187` source-verified today vs `2,232` unverified + `30` incorrect + `3` incomplete + `2` hold) |
| UK IPA differs from US (`uk !== us`) | `183` → `1,064` (`Phase 5`) | **`1,095`** | `1,064` post-Phase 5 + `31` Cambridge/Oxford edits in `6C.3.8.13/13C` |
| Multi-sense example coverage gaps | `110` (`40 P0 + 70 P1`) + `1` P2 | **`0`** (`158/158` PASS) | Closed cleanly across Phases `6C.3.8.14A`–`14H` |
| Missing `verb_forms` on verb records | Not quantified in Phase 5 | **`124`** | `123` primary verbs (`VERIFIED_COMPLETE`) + `sublease-n` |
| Missing / English-only collocations | `981` missing → `0` missing (`Phase 5`) | **`0` missing / `1,473` English-only** | Phase 5 glossed `981` records (`1,962` items); `1,473` older records remain unglossed (`3,649` items) |
| Tips missing / low pedagogical quality | `1,725` missing → claimed `0` boilerplate | **`0` missing / `308` templates+stubs** | String audit uncovered `231` mechanical templates + `77` `<25`-char stubs |
| Empty `word_family` / `synonyms` / `antonyms` | `2,123` / `1,995` / `2,238` | **`2,123` / `1,993` / `2,234`** | Minor multi-sense updates only; core enrichment backlog intact |

---

## 6. Verification Executed (Read-Only)

- `npm run build` → **PASS** (`node --check server.mjs` + all `assets/js/**/*.js`, `sw.js`)
- `npm run lint` → **PASS** (`25` runtime, `71` QA, `5` core JSON, `0` warnings, `0` errors)
- `node qa/verify_data_integrity.mjs` (pre- & post-audit) → **PASS** (`92` data files, `91/91` manifest SHA-1, `DATA_TREE_SHA256 = 7c504d41f4e4128541ac176e91df65fe7fe67121fd6fe38e7c27e78d99030ae1`, `13/13` audio)
- `node qa/test_phase6c3_8_14h_date_nv_closure.mjs` → **PASS** (`PHASE_6C_3_8_14H_PASS`, `158/158` multi-sense, `40/40` P0, `70/70` P1 preserved)
- `node qa/test_phase5_vocabulary.mjs` → **PASS** (`2,454` words, `1,095` `ukDiffUs`, `981` `viGlossCollocEntries`)
- `node qa/test_flashcard_learning_flow.mjs` → **PASS** (`20/20`)
- `node qa/test_srs_classification.mjs` → **PASS** (`21/21`)
- `qa/run_qa.mjs`, `test_data_cache_update.mjs`, `test_phase6c3_8_7_staging_and_ci_integrity.mjs` → **`NOT_RUN_READONLY_GUARD`** (write transient screenshots/reports; previously `28/28` PASS in `6C.3.8.14H`). Milestone scripts `14a`–`14g` → **`NOT_RUN_SUPERSEDED`** (assert historical `2,534`–`2,619` example totals).

---

## 7. Prioritized Execution Roadmap

| Batch ID | Priority | Target Fields | Count | Selection Criteria | Prerequisites | Source / Verification Gates | Rollback & Risk |
|---|---|---|---:|---|---|---|---|
| `6C.3.8.16A` | `P0` / `P2` | `examples`, `definition_en` | `24` | `coerce-v` (`P0`), `abridge-v` (`P2`), `14` `<5`-word exs, `8` short defs | None | Editorial TOEIC review + `build/lint/integrity/flashcard` QA | Low; 24-record diff + manifest SHA-1 |
| `6C.3.8.16B` | `P1` | `verb_forms` | `124` | `10` B1 + `25` B2 + `89` C1 (incl. `sublease-n`) missing `verb_forms` | None | `irregular-verbs.json` morphology check + 5-key gate | Low; 124-record diff + manifest SHA-1 |
| `6C.3.8.16C` | `P1` | `phonetic.uk/us`, `auditIssues` | `33` | `30` `INCORRECT` IPA + `3` deferred stress (`bank-n`, `dire-a`, `hour-n`); preserve `per-diem-n`/`perdiem-n`; skip `HOLD`s | Live Cambridge/Oxford HTTP | Cambridge primary + Oxford secondary JSON provenance + `31/31` intact | Medium; 33-record diff + manifest SHA-1 |
| `6C.3.8.17A` | `P1` | `phonetic.uk`, `auditIssues`, `auditStatus` | `388` | Phase-5 `uk===us` unverified (`A2:129`, `B1:259`) | `16C` | Cambridge/Oxford JSON provenance + zero rhotic leaks | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.17B` | `P1` | `phonetic.uk`, `auditIssues`, `auditStatus` | `388` | Phase-5 `uk===us` unverified (`B2:388`) | `17A` | Cambridge/Oxford JSON provenance + `test_phase5_vocabulary` | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.17C` | `P1` | `phonetic.uk`, `auditIssues`, `auditStatus` | `157` | Phase-5 `uk===us` unverified (`C1:157`) | `17B` | Cambridge/Oxford JSON provenance + `uk===us` closure | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.18A` | `P2` | `phonetic.*`, `auditIssues`, `auditStatus` | `421` | Remaining unverified IPA `A1/A2/B1` (`337` rule-diff + `84` legacy) | `17C` | Cambridge/Oxford verification + flag cleanup | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.18B` | `P2` | `phonetic.*`, `auditIssues`, `auditStatus` | `460` | Remaining unverified IPA `B2` (`401` rule-diff + `59` legacy) | `18A` | Cambridge/Oxford verification + flag cleanup | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.18C` | `P2` | `phonetic.*`, `auditIssues`, `auditStatus` | `418` | Remaining unverified IPA `C1` (`133` rule-diff + `285` legacy) | `18B` | `0` stale `phonetic_uk_missing` flags remaining | Medium; shard diffs + manifest SHA-1 |
| `6C.3.8.19A` | `P1` | `collocations` | `269` | English-only collocations `A1` (`56`) + `A2` (`213`), plus `year-n` | None | Regex `(vi)` gloss gate + `test_phase5_vocabulary` | Low; collocation diffs + manifest SHA-1 |
| `6C.3.8.19B` | `P1` | `collocations` | `355` | English-only collocations `B1` (`355`), plus `3` 1-token polishes | `19A` | Regex `(vi)` gloss gate + build/lint/integrity | Low; collocation diffs + manifest SHA-1 |
| `6C.3.8.19C` | `P1` | `collocations` | `311` | English-only collocations `B2` shards `A–M` (`~311`) | `19B` | Regex `(vi)` gloss gate + build/lint/integrity | Low; collocation diffs + manifest SHA-1 |
| `6C.3.8.19D` | `P1` | `collocations` | `538` | English-only collocations `B2` `N–Z` (`~311`) + `C1` (`227`) *(optionally split 19D/19E)* | `19C` | `5,611/5,611` collocations glossed gate | Low; collocation diffs + manifest SHA-1 |
| `6C.3.8.20` | `P2` | `tips` | `308` | `231` `"Mẹo nhớ nhanh"` templates + `77` `<25`-char stubs | None | Length `>=30`, `0` template regex hits, `2,454` unique | Low; tips diffs + manifest SHA-1 |
| `6C.3.8.21` | `P2` | `word_family` | `2,123` | Empty/missing `word_family` in 6 CEFR stages (`266..400`/batch) | None | Structured `{word, pos, meaning_vi}` schema gate | Low; additive per sub-batch |
| `6C.3.8.22` | `P2` | `synonyms`, `antonyms` | `1,993` | Empty/missing `synonyms` across CEFR stages; opportunistic `antonyms` (`OPTIONAL_GAP`) | None | Same-POS + `0` self-ref/dups gate | Low; additive per sub-batch |

*(Engineering follow-ups outside Vocabulary JSON batches: optional `assets/js/modules/learn.js:129` `maskTargetWord` improvement for `99` valid inflection/diacritic cases including `résumé`; owner decision on mandatory HOLDs `dogmatic-a` / `impromptu-adj` and archival `batch-*.json` cleanup.)*

---

## 8. Final Audit Status

- `PHASE_6C_3_8_15 STATUS`: `PASS (READ-ONLY AUDIT COMPLETE)`
- `OUT-OF-SCOPE FILE CHANGES`: `0` (only the `.md` and `.json` audit reports were created)
- `DATASET INTEGRITY`: `PASS` (`DATA_TREE_SHA256 = 7c504d41f4e4128541ac176e91df65fe7fe67121fd6fe38e7c27e78d99030ae1`, `91/91` manifest matches)
- `PROTECTED BASELINE`: `PASS` (`158/158` multi-sense, `40/40` P0, `70/70` P1, `3/3` edge, `1/1` `date-nv`, `31/31` IPA preserved)
- `NEXT RECOMMENDED IMPLEMENTATION BATCH`: **`6C.3.8.16A`** (24-entry `P0/P2` single-sense example & short-definition closure) followed by **`6C.3.8.16B`** (`124` missing `verb_forms`) and **`6C.3.8.16C`** (`33` IPA defect/stress repairs).
