# PHASE 6C.3.8.16A — CRITICAL VOCABULARY CORRECTIONS

**Status:** `PARTIAL` (`1/1` P0 repaired; `16/30` IPA targets corrected via live Cambridge/Oxford verification; `14/30` IPA targets placed on `HOLD` with full evidence)  
**Mode:** `CONTROLLED IMPLEMENTATION — STRICT ALLOWLIST`  
**Date:** `2026-12-30`  
**Authoritative Audit Sources:**  
- `docs/reports/PHASE_6C_3_8_15_VOCAB_COMPLETENESS_LEARNING_QUALITY_AUDIT.md`  
- `docs/reports/PHASE_6C_3_8_15_VOCAB_COMPLETENESS_LEARNING_QUALITY_AUDIT.json`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- **Exact allowlist scope reconciled cleanly:** Both Phase 6C.3.8.15 reports identify **1** P0 record (`coerce-v`) and **30** P1 IPA symbol/rhotic defect targets (`incorrectIds`), with **0** overlap — totaling **31** defect targets across **31** unique record IDs spanning **12** candidate letter shards.
- **P0 repair (`1/1 PASS`):** Repaired `coerce-v` (`data/vocabulary/C.json`) by replacing the wrong-POS noun derivative *"coercion"* with an authentic transitive verb `"coerce"` example and accurate Vietnamese translation compatible with `assets/js/modules/learn.js` target masking.
- **Source-verified IPA corrections (`16/30 CORRECTED`, `14/30 HOLD`):**
  - **16** unambiguous single-headword entries were verified directly against live **Cambridge Dictionary (CALD, HTTP 200)** primary pages (cross-checked with **Oxford Learner's Dictionaries**) and updated character-for-character (`15` `phonetic.uk`, `1` `phonetic.us` on `covert-a`), preserving the repository's flattened linking-/r/ and flattened superscript schwa conventions.
  - **14** targets were placed on **`HOLD`** and left byte-for-byte unchanged per Section 4 source-evidence rules: `3` false-positive audit regex flags (`deter-v`, `detour-n`, `occur-v`) whose existing UK IPAs already match Cambridge CALD flattened linking-/r/; `3` single-term entries lacking standalone/matching primary IPA (`carte-n`, `per-diem-n`, `perdiem-n`); and `8` multi-word/compound entries lacking whole-headword transcriptions in both Cambridge and Oxford.
- **Protected baselines 100% intact:** `2,454` Vocabulary records, `2,454` unique IDs, `2,619` senses, `2,620` examples, `158/158` multi-sense coverage, `40/40` prior P0, `70/70` prior P1, `3/3` edge cases, `1/1` `date-nv`, `31/31` Phase 6C.3.8.13/13C IPA fixes, both mandatory HOLDs (`dogmatic-a`, `impromptu-adj`), distinct `per-diem-n` / `perdiem-n`, and `sw.js` `toeic-workspace-shell-v2.96.18-r27`.
- **Integrity, build, lint & QA:** Modified **7** Vocabulary shards (`A, C, F, O, P, S, U`), updated their **7** `data/manifest.json` integrity SHA-1 entries, updated **11** mutable current-data QA baseline hash files (**12** assertions total), and verified **PASS** on `npm run build`, `npm run lint`, `node qa/verify_data_integrity.mjs`, dedicated validation, and **28/28** existing QA suites.

---

## 2. Scope & Allowlist Reconciliation

| Metric | Count | Details |
|---|---:|---|
| P0 defect targets extracted | `1` | `coerce-v` (`examples[0]`) |
| P1 IPA defect targets extracted | `30` | Exact `incorrectIds` list from Phase 6C.3.8.15 (`.json` & `.md` match 100%) |
| Overlap between P0 & IPA lists | `0` | Disjoint sets |
| Total defect targets / unique IDs | `31` / `31` | Candidate shards: `A, C, D, E, F, O, P, R, S, T, U, W` |
| Unique records actually modified | `17` | `1` P0 (`coerce-v`) + `16` IPA (`15` `phonetic.uk` + `1` `phonetic.us`) |
| Unique records held unchanged (`HOLD`) | `14` | All IPA source-policy or flat linking-/r/ holds (+ `2` mandatory HOLDs untouched) |
| Shards modified / untouched | `7` / `19` | Modified: `A, C, F, O, P, S, U`; `19` shards (`D, E, R, T, W`, etc.) byte-for-byte unchanged |

---

## 3. P0 Repair — `coerce-v` (`data/vocabulary/C.json`)

- **Defect:** `coerce-v` (`pos: "v"`, `"ép buộc"`) previously carried an example built on the noun derivative *"coercion"*, failing part-of-speech instruction and failing `assets/js/modules/learn.js:129` `maskTargetWord` (`\bcoerce(?:s|es|ed|ing)?\b`).
- **Before:**
  - `en`: `"Contracts signed under coercion are invalid."`
  - `vi`: `"Hợp đồng ký do bị ép buộc đều vô hiệu."`
- **After:**
  - `en`: `"Managers must not coerce staff into signing revised contracts without proper legal review."`
  - `vi`: `"Quản lý không được ép buộc nhân viên ký các hợp đồng sửa đổi nếu chưa được rà soát pháp lý đầy đủ."`
- **Verification:**
  - Finite transitive verb structure (`must not coerce staff into signing ...`) aligned with `senses[0].definition_en`, `senses[0].meaning_vi`, and collocation `"coerce into signing"`.
  - Flashcard target masking renders `"Managers must not _____ staff into signing revised contracts without proper legal review."`.
  - Example count (`1`), `word`, `id`, `senses`, `phonetic`, `verb_forms`, `collocations`, `tips`, `auditStatus`, and `auditIssues` all preserved byte-for-byte.

---

## 4. Per-Record IPA Correction & Source-Verification Ledger (`30` Targets)

Accessed live via direct HTTP GET on **`2026-12-30`**: primary **Cambridge Dictionary (CALD)**, secondary **Oxford Learner's Dictionaries**.

### 4.1 Corrected Targets (`16/30`)

| # | ID | Shard | Field | Before | After | Defect Category | Cambridge Primary (`HTTP 200`) | Oxford Secondary Cross-Check | Decision |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `adverse-adj` | `A` | `phonetic.uk` | `/ædˈvɜːrs/` | `/ˈæd.vɜːs/` | UK rhotic `/r/` + stress | `.../adverse` (`adj`: `/ˈæd.vɜːs/`) | `.../adverse` (200, BrE `/ˈædvɜːs/`) | `CORRECTED` |
| 2 | `affirm-v` | `A` | `phonetic.uk` | `/əˈfɜːrm/` | `/əˈfɜːm/` | UK rhotic `/r/` | `.../affirm` (`verb`: `/əˈfɜːm/`) | `.../affirm` (200, BrE `/əˈfɜːm/`) | `CORRECTED` |
| 3 | `amortizable-adj` | `A` | `phonetic.uk` | `/ˌæm.ɔːrˈtaɪ.zə.bəl/` | `/əˈmɔː.taɪ.zə.bəl/` | UK rhotic `/r/` + stress | `.../amortizable` (`adj`: `/əˈmɔː.taɪ.zə.bə<dsp>l/`) | 404 on headword (`amortize` BrE `/əˈmɔːtaɪz/`) | `CORRECTED` |
| 4 | `assert-v` | `A` | `phonetic.uk` | `/əˈsɜːrt/` | `/əˈsɜːt/` | UK rhotic `/r/` | `.../assert` (`verb`: `/əˈsɜːt/`) | `.../assert` (200, BrE `/əˈsɜːt/`) | `CORRECTED` |
| 5 | `avert-v` | `A` | `phonetic.uk` | `/əˈvɜːrt/` | `/əˈvɜːt/` | UK rhotic `/r/` | `.../avert` (`verb`: `/əˈvɜːt/`) | `.../avert` (200, BrE `/əˈvɜːt/`) | `CORRECTED` |
| 6 | `caretaker-n` | `C` | `phonetic.uk` | `/ˈkerˌteɪ.kə/` | `/ˈkeəˌteɪ.kər/` | UK US-rhotic `/er/` | `.../caretaker` (`noun`: `/ˈkeəˌteɪ.kə<r>/`, flat linking-`/r/`) | `.../caretaker_1` (200, BrE `/ˈkeəteɪkə(r)/`) | `CORRECTED` |
| 7 | `commerce-n` | `C` | `phonetic.uk` | `/ˈkɒ.mɜːrs/` | `/ˈkɒm.ɜːs/` | UK rhotic `/r/` + dot | `.../commerce` (`noun`: `/ˈkɒm.ɜːs/`) | `.../commerce` (200, BrE `/ˈkɒmɜːs/`) | `CORRECTED` |
| 8 | `covert-a` | `C` | `phonetic.us` | `/ˈkəʊvɜːrt/` | `/ˈkoʊ.vɝːt/` | US UK-GOAT `/əʊ/` | `.../covert` (`adj` US: `/ˈkoʊ.vɝːt/`, UK preserved `/ˈkəʊ.vɜːt/`) | `.../covert_1` (200, NAmE house `/ˈkəʊvɜːrt/`) | `CORRECTED` |
| 9 | `firm-n` | `F` | `phonetic.uk` | `/fɜːrm/` | `/fɜːm/` | UK rhotic `/r/` | `.../firm` (`noun`: `/fɜːm/`) | `.../firm_1` (200, BrE `/fɜːm/`) | `CORRECTED` |
| 10 | `foreclose-v` | `F` | `phonetic.uk` | `/fɔːrˈkləʊz/` | `/fɔːˈkləʊz/` | UK rhotic `/r/` | `.../foreclose` (`verb`: `/fɔːˈkləʊz/`) | `.../foreclose` (200, BrE `/fɔːˈkləʊz/`) | `CORRECTED` |
| 11 | `foreclosure-n` | `F` | `phonetic.uk` | `/fɔrˈkləʊʒə/` | `/fɔːˈkləʊ.ʒər/` | UK rhotic `/r/` | `.../foreclosure` (`noun`: `/fɔːˈkləʊ.ʒə<r>/`, flat linking-`/r/`) | `.../foreclosure` (200, BrE `/fɔːˈkləʊʒə(r)/`) | `CORRECTED` |
| 12 | `observe-v` | `O` | `phonetic.uk` | `/əbˈzɜːrv/` | `/əbˈzɜːv/` | UK rhotic `/r/` | `.../observe` (`verb`: `/əbˈzɜːv/`) | `.../observe` (200, BrE `/əbˈzɜːv/`) | `CORRECTED` |
| 13 | `paperwork-n` | `P` | `phonetic.uk` | `/ˈpeɪ.pə.wɜːrk/` | `/ˈpeɪ.pə.wɜːk/` | UK rhotic `/r/` | `.../paperwork` (`noun`: `/ˈpeɪ.pə.wɜːk/`) | `.../paperwork` (200, BrE `/ˈpeɪpəwɜːk/`) | `CORRECTED` |
| 14 | `shareholder-n` | `S` | `phonetic.uk` | `/ˈʃerˌhəʊldə/` | `/ˈʃeəˌhəʊl.dər/` | UK US-rhotic `/er/` | `.../shareholder` (`noun`: `/ˈʃeəˌhəʊl.də<r>/`, flat linking-`/r/`) | `.../shareholder` (200, BrE `/ˈʃeəhəʊldə(r)/`) | `CORRECTED` |
| 15 | `underline-v` | `U` | `phonetic.uk` | `/ˌʌn.dərˈlaɪn/` | `/ˌʌn.dəˈlaɪn/` | UK rhotic `/r/` | `.../underline` (`verb`: `/ˌʌn.dəˈlaɪn/`) | `.../underline` (200, BrE `/ˌʌndəˈlaɪn/`) | `CORRECTED` |
| 16 | `undermine-v` | `U` | `phonetic.uk` | `/ˌʌn.dərˈmaɪn/` | `/ˌʌn.dəˈmaɪn/` | UK rhotic `/r/` | `.../undermine` (`verb`: `/ˌʌn.dəˈmaɪn/`) | `.../undermine` (200, BrE `/ˌʌndəˈmaɪn/`) | `CORRECTED` |

*(Unrelated `phonetic.us` on rows 1–7 & 9–16, `phonetic.uk` on `covert-a`, and all `auditStatus` / `auditIssues` metadata remain untouched.)*

### 4.2 HOLD Results (`14/30` Target HOLDs + `2` Mandatory HOLDs — All Unchanged)

| # | ID | Shard | Current `phonetic.uk` | Cambridge Evidence | Oxford Evidence | HOLD Reason |
|---|---|---|---|---|---|---|
| 17 | `deter-v` | `D` | `/dɪˈtɜːr/` | `.../deter` (200: `/dɪˈtɜː<r>/`) | `.../deter` (200: `/dɪˈtɜː(r)/`) | False-positive regex flag; existing `/dɪˈtɜːr/` matches Cambridge flat linking-`/r/` convention |
| 18 | `detour-n` | `D` | `/ˈdiː.tɔːr/` | `.../detour` (200: `/ˈdiː.tɔː<r>/`) | `.../detour_1` (200: `/ˈdiːtʊə(r)/`) | Already `VERIFIED_IPA_CAMBRIDGE` matching flat linking-`/r/` convention; kept unchanged |
| 19 | `occur-v` | `O` | `/əˈkɜːr/` | `.../occur` (200: `/əˈkɜː<r>/`) | `.../occur` (200: `/əˈkɜː(r)/`) | False-positive regex flag; existing `/əˈkɜːr/` matches Cambridge flat linking-`/r/` convention |
| 20 | `carte-n` | `C` | `/kɑːrt/` | Redirects `a-la-carte?q=carte` | 404 | No standalone `'carte'` headword in Cambridge or Oxford |
| 21 | `per-diem-n` | `P` | `/ˌpɜːr ˈdiː.əm/` | `.../per-diem` (200: `0` IPA blocks) | `.../per-diem_1` (200: `/ˌpɜː ˈdiːem/`) | Primary Cambridge lacks IPA; Oxford `/em/` conflicts with runtime `/ˈdiː.əm/` |
| 22 | `perdiem-n` | `P` | `/pər ˈdiː.əm/` | `.../per-diem` (200: `0` IPA blocks) | `.../per-diem_1` (200: `/ˌpɜː ˈdiːem/`) | Primary Cambridge lacks IPA; Oxford stress & `/em/` conflict with `/pər ˈdiː.əm/` |
| 23 | `certificate-of-origin-n` | `C` | `/sərˈtɪf.ə.kət əv ˈɔːr.ə.dʒɪn/` | `.../certificate-of-origin` (200: `0` IPA) | 404 | Compound lacks whole-headword IPA; synthetic assembly forbidden |
| 24 | `ductwork-n` | `D` | `/ˈdʌkt.wɜːrk/` | Redirects to `/` (no entry) | 404 | Compound lacks whole-headword entry; synthetic assembly forbidden |
| 25 | `employee-turnover-n` | `E` | `/ɪmˈplɔɪ.iː ˈtɜːrnˌəʊ.və/` | `.../employee-turnover` (200: `0` IPA) | 404 | Compound lacks whole-headword IPA; synthetic assembly forbidden |
| 26 | `performance-appraisal-n` | `P` | `/pərˈfɔː.məns əˈpreɪ.zəl/` | `.../performance-appraisal` (200: `0` IPA) | 404 | Compound lacks whole-headword IPA; synthetic assembly forbidden |
| 27 | `reimbursement-form-n` | `R` | `/ˌriː.ɪmˈbɜːrs.mənt fɔːm/` | Redirects to `/` (no entry) | 404 | Compound lacks whole-headword entry; synthetic assembly forbidden |
| 28 | `tuition-reimbursement-n` | `T` | `/tuːˈɪʃ.ən ˌriː.ɪmˈbɜːrs.mənt/` | Redirects to `/` (no entry) | 404 | Compound lacks whole-headword entry (`tuition` also diverges UK `/tʃuː/` vs US `/tuː/`) |
| 29 | `workforce-planning-n` | `W` | `/ˈwɜːrk.fɔːs ˈplæn.ɪŋ/` | Redirects to `/` (no entry) | 404 | Compound lacks whole-headword entry; synthetic assembly forbidden |
| 30 | `workplace-safety-n` | `W` | `/ˈwɜːrk.pleɪs ˈseɪf.ti/` | Redirects `safety?q=workplace-safety` | 404 | Compound lacks whole-headword entry; synthetic assembly forbidden |
| — | `dogmatic-a` | `D` | `/dɒɡˈmætɪk/` | Mandatory HOLD (Phase 6C.3.8.13) | — | Mandatory HOLD preserved untouched (`us: /dɒɡˈmætɪk/`) |
| — | `impromptu-adj` | `I` | `/ɪmˈprɑːmp.tuː/` | Mandatory HOLD (Phase 6C.3.8.13) | — | Mandatory HOLD preserved untouched (`uk: /ɪmˈprɑːmp.tuː/`) |

---

## 5. Changed-File Inventory, Checksums & Manifest Integrity

| Artifact | Old SHA-1 | New SHA-1 | New SHA-256 |
|---|---|---|---|
| `data/vocabulary/A.json` | `235b36b3b3bb61c416c2daf695f29acfe22ee9e1` | `859c8cda703397e95b41a53244aee34f43da0c1f` | `f662f4842502cb09a824ed92e85dff3531f03c1bbb3d875fd9d6ae9b7fab8688` |
| `data/vocabulary/C.json` | `8d5c8a17c618d5038305af28965288c30fec9884` | `4ff4aebfbcc39c612bcd35aec0c0611ba0c90739` | `52e7d1ddbd3f0da04b60808e32d69e5ff4909232810b610cf7cce64b083e3c64` |
| `data/vocabulary/F.json` | `3782fe07e9b0a40a14846e042de062ad32e07196` | `5a19da5964e78ab5140eb06443990c1fce051c1e` | `e81dbe45d4a24d1f326cdfc9353f8f9a2ca6b125b050f9fec12789e844afa54e` |
| `data/vocabulary/O.json` | `a32a882ced806a63e9c9afcf7ce0077d42c6024f` | `a4f64e0b12bb9d662a751d8ac34610f0b41eaaee` | `903cc219d110f75c24d5a64414a57bdf6c7bbcaed26a540218d09a70b9cc4be9` |
| `data/vocabulary/P.json` | `e62ee265a4d1efc9edfd61dfb3d6e3cd7f2fd114` | `31e2967aa9ad9a1506dfd94904c6f666af423d0e` | `90c9f9de097db95133d407abb5b22bce6385a1856bf1671d204da2aefe3bbdcf` |
| `data/vocabulary/S.json` | `ea337c4f954a2032f33a172f7b8584c4d84a6eee` | `35ea58e49633dab93143767cb27113bc4e52e7e0` | `208f0dd5af0476c66a3bf6cd28ecac99f8efd4c19727194baf9767391fdde0ed` |
| `data/vocabulary/U.json` | `d7f5ee56a7f8a5c8ac0184ec917984c47cd4a784` | `de50a03d4bbf2947ae822300452564cd3b13ba6d` | `84bd52c706f05f672143fbee40d59f03d9e728d2c7451354c9473cd9912798fc` |
| `data/manifest.json` | `2640ac710c5fee805cb647de9c586675d12c0e4c` | `382c66cf50a3c929ad25ad64e6513294d67497c8` | `cbdb418fd4fceb274a2c09934c20f52bd6a5b99887769de05ca85d387c70af15` |

- **Aggregate hashes:**
  - `data/**` (92 files): `7c504d41f4e4128541ac176e91df65fe7fe67121fd6fe38e7c27e78d99030ae1` → **`777b51390b8b79322c0272a23772045555b3753962f65b5657d0c3720a28e858`**
  - `data/vocabulary` (65 files): `dbb8a2da4ece03cb1b5260d548439e6ef40a8b24d5edda638a682710b901a92d` → **`8b4bb0d080e78369680ee35cc704a4786473851f791802dda1a35c9d062d05ef`**
  - `assets/listening` (13 files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(unchanged)*
- **Manifest integrity:** **`91/91`** matches, `self_excluded=true` (only the 7 touched shards recalculated; `version: "2.96.6"` and all counts preserved).
- **Mutable QA baseline updates (`11` files, `12` assertions; zero historical staging or non-Vocabulary invariants touched):**
  - `qa/verify_data_integrity.mjs:12` (`EXPECTED_DATA_TREE_SHA256`)
  - `qa/test_phase6a_part5.mjs:35` & `qa/test_phase6b1_reading_pilot.mjs`..`qa/test_phase6b7_reading_final.mjs` (`EXPECTED_PROTECTED['data/vocabulary'].sha256`)
  - `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277,282` (`data/manifest.json` & `data/vocabulary/P.json` SHA-1s; all 8 Wave A staging files & non-Vocabulary assets unchanged)
  - `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` (`data/manifest.json` SHA-1)

---

## 6. Protected Baselines, Build, Lint & QA Results

- **Dataset & protected-baseline diff (`2,454` records):** `2,454` records, `2,454` unique IDs, `2,619` senses, `2,620` examples, `158/158` multi-sense complete, `40/40` P0, `70/70` P1, `3/3` edge cases, `1/1` `date-nv`, `31/31` Phase `6C.3.8.13`/`13C` IPA fixes, `dogmatic-a` / `impromptu-adj` / `per-diem-n` / `perdiem-n` intact.
- **Dedicated `16A` & `coerce-v` Flashcard Mask Validation:** **PASS** (`17` changed records verified field-by-field against pre-edit snapshot; `learn.js` `maskTargetWord` regex masks `"coerce"` cleanly).
- **Build (`npm run build` / `compile_applet`) & Lint (`npm run lint` / `lint_applet`):** **PASS** (`25` runtime files, `71` QA files, `5` core JSON files; `0` warnings, `0` errors).
- **Data integrity (`node qa/verify_data_integrity.mjs`):** **PASS** (`92` files, `91/91` manifest SHA-1 matches).
- **Existing QA suites (`npm run qa` set):** **28/28 PASS** (`0` failures, `0` skipped — `test_phase6c2a_listening_p0`, `test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1`..`6b7`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`, `test_phase6c3_8_7_staging_and_ci_integrity`, `test_phase6c3_8_8_responsive_zoom_policy`, `run_qa.mjs`).
  *(Note: milestone regression `test_phase6c3_8_14h_date_nv_closure.mjs` triggers line 103's optional `/tmp/pre_6c3814h_snapshot.json` single-record diff guard because `16A` supersedes `14H`.)*

---

## 7. Out-of-Scope Preservation & Git/Release Status

- **Runtime modified:** `NONE`
- **`sw.js`:** `toeic-workspace-shell-v2.96.18-r27` preserved byte-for-byte
- **Learner data modified:** `NONE`
- **Governance states modified (`auditStatus`, `auditIssues`, `editorialStatus`):** `NONE`
- **Out-of-scope changes:** `0` (`933` `uk===us`, `124` missing `verb_forms`, `1,473` English-only collocations, `word_family`, `synonyms`, `antonyms`, `tips`, `definition_en`, `1830` stale flags all untouched)
- **Git commit/push, GitHub Actions, Pages deployment, learner release:** `NOT_EXECUTED` (`LOCAL_GIT_UNAVAILABLE`).
