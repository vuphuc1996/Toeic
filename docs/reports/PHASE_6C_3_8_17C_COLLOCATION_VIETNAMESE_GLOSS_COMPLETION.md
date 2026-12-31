# PHASE 6C.3.8.17C — Collocation Completeness & Vietnamese Gloss Enrichment

- **Status:** `COMPLETE_ALLOWLIST_WITH_ENGLISH_QUALITY_HOLD`
- **Mode:** `CONTROLLED_AUDIT_AND_CONDITIONAL_IMPLEMENTATION`
- **Date:** `2026-12-30`
- **Prerequisite:** Phase 6C.3.8.17B (`COMPLETE`)
- **Authoritative Inputs:** Phase 6C.3.8.15, 17A, 17B JSON/MD reports and live Vocabulary shards (`data/vocabulary/[A-Z].json`). Note: `PHASE_6C_3_8_11_VOCAB_EDITORIAL_BACKLOG_AUDIT.md` is absent from `docs/reports/` (190 files checked); baseline reconciled against Phase 6C.3.8.15 and live shards.

## 1. Schema & Scope Integrity

- **Live schema preserved:** `collocations: string[]` using inline `"english phrase (vietnamese gloss)"`. No conversion to objects.
- **Runtime compatibility verified:** `assets/js/modules/shared.js:323`, `assets/js/modules/dictionary.js:72,82`, and `qa/test_phase5_vocabulary.mjs:118-124,148`.
- **English text preservation:** Zero additions, deletions, reorderings, trims, or rewrites to any existing English collocation string (`verifyPrefixDiffs: 0`).
- **Pre-existing bilingual records:** All 981 bilingual records (1,962 items) remain byte-for-byte unchanged (`verifyBilingualDiffs: 0`).
- **Translation provenance disclosure:** All 3,648 added Vietnamese glosses are contextualized learner translations grounded in each record's live POS, definitions, senses, and examples. No external dictionary validation is claimed for Vietnamese gloss phrasing.

## 2. Record-Level vs Item-Level Reconciliation

### Record-Level Metrics

| Metric | Count |
| --- | ---: |
| Total Vocabulary records | 2,454 |
| Pre-17C bilingual records | 981 |
| Pre-17C mixed records | 0 |
| Pre-17C English-only target records | 1,473 |
| Modified records in Phase 17C | 1,473 |
| Fully completed records (all items bilingual) | 1,472 |
| Partially completed records (contains HOLD item) | 1 (`downtime-n`) |
| Post-17C bilingual records | 2,453 |
| Post-17C mixed records | 1 (`downtime-n`) |
| Post-17C English-only records | 0 |

### Item-Level Metrics

| Metric | Count |
| --- | ---: |
| Total collocation items | 5,611 |
| Pre-17C bilingual items (unchanged) | 1,962 |
| Pre-17C English-only target items | 3,649 |
| Items enriched with inline Vietnamese gloss (`GLOSS_ADDED`) | 3,648 |
| Items held due to English quality defect (`HOLD_ENGLISH_COLLOCATION_QUALITY`) | 1 |
| Post-17C bilingual items | 5,610 |
| Post-17C English-only items remaining | 1 |

### Pre-17C CEFR & Length Breakdown

- **Pre-17C bilingual (981):** A1: 9, A2: 55, B1: 144, B2: 295, C1: 478 (all 981 have 2 items).
- **Pre-17C English-only (1,473):** A1: 56, A2: 213, B1: 355, B2: 622, C1: 227 (1 item: 5, 2 items: 760, 3 items: 708; multi-sense: 156).
- **Valid hyphenated single-token compounds (not defective):** `compliant-a[1]` (`tax-compliant`), `deprive-v[1]` (`sleep-deprived`), `sensitive-adj[1]` (`price-sensitive`), `year-n[2]` (`year-end`).

## 3. English Quality HOLD

| Record ID | Shard | Index | Exact Original String | Disposition | Reason |
| --- | --- | ---: | --- | --- | --- |
| `downtime-n` | `D.json` | 1 | `" minimize downtime"` | `HOLD_ENGLISH_COLLOCATION_QUALITY` | Leading whitespace defect in source English string; English text may not be trimmed or rewritten in Phase 17C. Index 0 (`"system downtime"`) was translated cleanly. |

## 4. Checksums & Changed Shards (26/26 Letter Shards)

| Target | Pre-17C Hash | Post-17C Hash |
| --- | --- | --- |
| `data/manifest.json` SHA-1 | `0829039f4baf2a753f10cc4e476d538bac1a0382` | `bbbb947b9abbe6d9e34bb0839b66217e298cc4af` |
| `data/**` (92 files) SHA-256 | `026be5c63ba6b5399980f9a702acf8476fc30318e0f452307787bbead0a48bfa` | `cab826958ba6d14ffb656e44ae28954eccddaa62d9f9ebf6c08ad5523806ab39` |
| `data/vocabulary/**` (65 files) SHA-256 | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `assets/listening/**` (13 files) SHA-256 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (unchanged) |

| Shard | Recs Modified | Items Modified | Items Held | Pre-17C SHA-1 | Post-17C SHA-1 |
| --- | ---: | ---: | ---: | --- | --- |
| `A.json` | 154 | 380 | 0 | `3f30c953c03e5fac68cd5bc9f079b7e772f4d334` | `e45b095b1ce3bb526ff4cba20d451396dad3c33e` |
| `B.json` | 65 | 170 | 0 | `7b17f10df14ed21c2c034b3c281b71631883ab3e` | `dd97d61f4db4f0d77361a85437f1040ca2192949` |
| `C.json` | 192 | 486 | 0 | `a1ae20dc326f4174a9664d381b0af5ee67faf179` | `b36f6f121f1920858de4de08a8639904c7cf2c60` |
| `D.json` | 107 | 266 | 1 | `acb7b11713624ffe8245371f4baf29e9973280eb` | `624f620b1278415520347a51440f78daecaa5001` |
| `E.json` | 85 | 212 | 0 | `0ac264a90d5c297132fc8ce2211ea9be2365c125` | `9c1c1e71e2558da1c1b4397f9962ef29a038a00b` |
| `F.json` | 57 | 142 | 0 | `c2ebba69b84b2ead4fd51f38ef6ee8f998468a44` | `6fee16fb19d3c140a9cbbc66eefefe9c8a870185` |
| `G.json` | 15 | 36 | 0 | `c9c514fe852a75bd5859ea13f6ab412019f07ed7` | `3409031f84fd442bd20fec9004d4882110333e14` |
| `H.json` | 18 | 46 | 0 | `3bc9e51d35cebf4fe436360274ba37c022d38c1d` | `8fb22e7dbc415979deca52ad1d6374fdd14c5470` |
| `I.json` | 73 | 171 | 0 | `c4190522dd448fe7a345336a1d8b0ba74a77979e` | `9018e638c780c70775b0dbdf0d1a84ead6ffb379` |
| `J.json` | 15 | 39 | 0 | `8db1c8571b8afcce6c7b81528eae3fcb3d235e8c` | `ff84aaba639b143224a3c1bd8f668773b90d432d` |
| `K.json` | 6 | 15 | 0 | `e5cc96fe5af5d2cb6c31a5c2eb1d0e3da2c8036c` | `082949c849f0cd41debe40eb645181c660fccbab` |
| `L.json` | 34 | 82 | 0 | `86a180a3060c9b90d405b7a96471ef8dae86d84f` | `ef12f08c95da1f20995e65ea85ab4cdb9cc0dbd6` |
| `M.json` | 45 | 112 | 0 | `b8880128285aa603124e8798cb802b0b844808c1` | `21a26f8fbe141b8232b6acc3143b685874cd45b8` |
| `N.json` | 22 | 56 | 0 | `100ebd04329ecb0b654d1d87896e140467f6cd9a` | `8d69eccd57c69bc5d82fa0d758db9707dcc89025` |
| `O.json` | 47 | 115 | 0 | `7adeaa9d2bfaad9e01f9cd053632dc7b8a40f7f0` | `0946895aaf10cf7850f28cf2b1a1282529ab7e1e` |
| `P.json` | 114 | 277 | 0 | `7cf668f1205970d3f17bdfebd80fe3142ca9e318` | `c14f3f703c50215c8040d5005d9cbe0eae783dce` |
| `Q.json` | 10 | 22 | 0 | `df99b0f4b7db5b0560099d9978d1de85225c1ae8` | `3b80f88f96f7aa3c6915b4ad98e0e24b8ef00033` |
| `R.json` | 119 | 293 | 0 | `3b53ec3ed7639aa4f8db9d5e63bb984b998582e5` | `a42c32cb07191b321f63afe33ba334af41a7b4d1` |
| `S.json` | 127 | 318 | 0 | `5a4ba607ca2646ae590f0d6159ea2f7fbb37a667` | `0d624b8f3255366d8e912f634c4c2a589fc6cb57` |
| `T.json` | 65 | 168 | 0 | `4d4594b0392663c90d5da035761be595955d8c47` | `c71497cb82600605a3228d58b6973695f6927aa8` |
| `U.json` | 27 | 65 | 0 | `0ea941eebc5667232f70ae006623ee435a69b834` | `5e75d6428cd26f52bfba629f178e37335f6ceaac` |
| `V.json` | 27 | 64 | 0 | `ba35fde8b70c3d130a72cf415801f47850167740` | `3b6bc28143a9794c63c64869c7579fd7fbccecbd` |
| `W.json` | 37 | 87 | 0 | `a9669d30d7608884f7027503c5e438f962023dde` | `b09c7990784f45756700e7d01b6520f4da70a50c` |
| `X.json` | 1 | 2 | 0 | `09205699df3e6d081e8006f44c346cd4f3d452e6` | `bdee8b134456dc056420a4c942cb7bdccdaa4db5` |
| `Y.json` | 6 | 13 | 0 | `1eef1b1c1570b863e9a16ea4a3c19d3c9ac29c10` | `271547e8d81ae29ff0342fe9ef1ebc57319538ab` |
| `Z.json` | 5 | 11 | 0 | `32e359ea6dff764c202084b43562413bff339473` | `6e114da27313d6d377deefe32843b251a824bba5` |

*All 40 historical `batch-*.json` files remain untouched. All 91/91 manifest integrity entries match on disk.*

## 5. Mutable Current-Data QA Hash Updates (12 Assertions / 11 Files)

| File | Line | Assertion | Pre-17C Hash | Post-17C Hash |
| --- | ---: | --- | --- | --- |
| `qa/verify_data_integrity.mjs` | 12 | `EXPECTED_DATA_TREE_SHA256` | `026be5c63ba6b5399980f9a702acf8476fc30318e0f452307787bbead0a48bfa` | `cab826958ba6d14ffb656e44ae28954eccddaa62d9f9ebf6c08ad5523806ab39` |
| `qa/test_phase6a_part5.mjs` | 35 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `data/vocabulary sha256` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` | `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `data/manifest.json sha1` | `0829039f4baf2a753f10cc4e476d538bac1a0382` | `bbbb947b9abbe6d9e34bb0839b66217e298cc4af` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `data/vocabulary/P.json sha1` | `7cf668f1205970d3f17bdfebd80fe3142ca9e318` | `c14f3f703c50215c8040d5005d9cbe0eae783dce` |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `data/manifest.json sha1` | `0829039f4baf2a753f10cc4e476d538bac1a0382` | `bbbb947b9abbe6d9e34bb0839b66217e298cc4af` |

*Zero historical staging guards were modified.*

## 6. Verification Results

- **`node qa/verify_data_integrity.mjs`:** `PASS` (`DATA: count=92`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13`).
- **`npm run build`:** `PASS` (syntax checks on `server.mjs`, `assets/js/**`, `sw.js`).
- **`npm run lint`:** `PASS` (`runtimeFilesChecked=25`, `qaFilesChecked=71`, `coreJsonChecked=5`, `warnings=0`, `errors=0`).
- **QA Suites:** `PASS` (**28/28** suites from `package.json`, exit 0).
- **Dedicated Phase 17C Validation:** `PASS` (0 non-collocation field diffs across 2,454 records, 0 pre-bilingual diffs, 0 English prefix diffs, 0 format errors, `downtime-n[1]` preserved byte-exact, `forecast-v` `v2/v3 = forecast/forecasted`, `sw.js` cache version `toeic-workspace-shell-v2.96.18-r27`).

## 7. Protected Baselines Preserved

- Phase 17A (`124/124`), Phase 17B (`13/13`, incl. `forecast-v`), populated `verb_forms` (`717/717`).
- 933-record IPA cohort (`274 CORRECTED / 591 VNC / 68 HOLD`, `407` edits), multi-sense coverage (`158/158`), `coerce-v`, `date-nv`, `per-diem-n`, `perdiem-n`.
- Runtime JS/CSS/HTML (`0` changes), learner/SRS/governance state (`0` changes), prior reports (`0` changes), `sw.js` (`toeic-workspace-shell-v2.96.18-r27`).

## 8. Git, CI & Release Status

- **Local Git:** `LOCAL_GIT_UNAVAILABLE`
- **Actions CI:** `NOT_EXECUTED`
- **Pages Deploy:** `NOT_EXECUTED`
- **Learner Release:** `NOT_EXECUTED`

The full 3,649-item per-record ledger is recorded in `docs/reports/PHASE_6C_3_8_17C_COLLOCATION_VIETNAMESE_GLOSS_COMPLETION.json` under `itemLedger3649`.
