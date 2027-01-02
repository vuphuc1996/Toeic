# PHASE 6C.3.8.19 — Vocabulary Remaining Correctness & Source-Verified IPA Completion

- **Mode:** `EVIDENCE_BASED_IMPLEMENTATION`
- **Target:** `main` workspace
- **Status:** `COMPLETED_WITH_REMAINING_HOLDS`
- **Date:** `2027-01-02`
- **Git Status:** `LOCAL_GIT_UNAVAILABLE` (`.git` absent)
- **Governance:** `ownerApprovalStatus: MISSING`, `releaseEligible: MISSING`, `independentHumanReview: NOT_TESTED`

---

## 1. Executive Summary

| Metric | Count | Notes |
| --- | ---: | --- |
| Initial backlog | **69** | `68` IPA `HOLD` records (`16D=3`, `16E=23`, `16F=8`, `16G=34`) + `1` collocation defect (`17C`) |
| Resolved & modified | **13** | `12` source-verified IPA corrections + `1` collocation whitespace/gloss fix |
| Verified, no change needed | **4** | `dining-n`, `financing-n`, `groundskeeping-n`, `waybill-n` |
| Remaining IPA `HOLD` | **52** | Heteronyms, source conflicts, compounds without standalone entries, rare derivatives |
| Remaining collocation whitespace defects | **0** | `downtime-n[1]` fixed |

Reconciliation: `12 + 4 + 52 = 68` IPA items; `1/1` collocation defect resolved; total `69/69` accounted for.

---

## 2. Modified Records (13 records across 7 shards)

| # | ID | Shard | Prior Phase | Field | Before | After | Source / Basis |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `cooling-n` | `C.json` | 16D | `phonetic` | UK `/ˈku.lɪŋ/`, US `/ˈku.lɪŋ/` | UK `/ˈkuː.lɪŋ/`, US `/ˈkuː.lɪŋ/` | Cambridge Dictionary (`cooling`: missing `ː`) |
| 2 | `cash-advance-n` | `C.json` | 16G | `phonetic.uk` | `/kæʃ ədˈvæns/` | `/kæʃ ədˈvɑːns/` | Cambridge Dictionary (`advance`: UK `/ədˈvɑːns/`, US `/ədˈvæns/`) |
| 3 | `criteria-n` | `C.json` | 16G | `phonetic` | UK `/kraɪ.ˈtɪ.ri.ə/`, US `/kraɪ.ˈtɪ.ri.ə/` | UK `/kraɪˈtɪə.ri.ə/`, US `/kraɪˈtɪr.i.ə/` | Cambridge Dictionary (`criteria`: stray `.ˈ` + UK/US vowels) |
| 4 | `customs-clearance-n` | `C.json` | 16G | `phonetic.uk` | `/ˈkʌs.təmz ˈklɪr.əns/` | `/ˈkʌs.təmz ˈklɪə.rəns/` | Cambridge Dictionary (`customs clearance`) & sibling `clearance-n` |
| 5 | `capacity-utilization-n` | `C.json` | 16G | `phonetic` | UK/US `/kəˈpæs.ə.ti ˌju.tə.ləˈzeɪ.ʃən/` | UK `/kəˈpæs.ə.ti ˌjuː.tɪ.laɪˈzeɪ.ʃən/`, US `/kəˈpæs.ə.ti ˌjuː.t̬əl.əˈzeɪ.ʃən/` | Cambridge Dictionary (`utilization`) & sibling `utilization-n` |
| 6 | `dispatching-n` | `D.json` | 16D | `phonetic` | UK/US `/dɪ.ˈspæ.tʃɪŋ/` | UK/US `/dɪˈspætʃ.ɪŋ/` | Cambridge Dictionary (`dispatch` / `dispatching`: stray `.ˈ` & `.tʃ`) |
| 7 | `downtime-n` | `D.json` | 17C | `collocations[1]` | `" minimize downtime"` | `"minimize downtime (giảm thiểu thời gian ngừng hoạt động)"` | Trims leading space & adds VI gloss matching record `tips` |
| 8 | `invoicing-n` | `I.json` | 16E | `phonetic` | UK/US `/ˈɪn.ˌvɔɪ.sɪŋ/` | UK `/ˈɪn.vɔɪ.sɪŋ/`, US `/ˈɪnˌvɔɪ.sɪŋ/` | Cambridge Dictionary (`invoicing`: removes stray `.ˌ`, UK primary-only) |
| 9 | `itinerary-change-n` | `I.json` | 16G | `phonetic.uk` | `/aɪˈtɪn.ə.rer.i tʃeɪndʒ/` | `/aɪˈtɪn.ə.rə.ri tʃeɪndʒ/` | Cambridge Dictionary (`itinerary`) & sibling `itinerary-n` |
| 10 | `pretax-adj` | `P.json` | 16F | `phonetic.uk` | `/ˌpriˈtæks/` | `/ˌpriːˈtæks/` | Cambridge Dictionary (`pre-tax` UK `/ˌpriːˈtæks/`, US `pretax` `/ˌpriˈtæks/`) |
| 11 | `revaluation-n` | `R.json` | 16F | `phonetic` | UK/US `/riːˌvæljuːˈeɪ.ʃən/` | UK/US `/riːˌvæl.juˈeɪ.ʃən/` | Cambridge Dictionary (`revaluation`: `/riːˌvæl.juˈeɪ.ʃən/`) |
| 12 | `vested-adj` | `V.json` | 16F | `phonetic` | UK/US `/ˈve.stɪd/` | UK/US `/ˈves.tɪd/` | Cambridge/Oxford syllable boundary & sibling `vest-v` |
| 13 | `warranty-claim-n` | `W.json` | 16G | `phonetic.uk` | `/ˈwɔːr.ən.ti kleɪm/` | `/ˈwɒr.ən.ti kleɪm/` | Cambridge Dictionary (`warranty`: UK `/ˈwɒr.ən.ti/`, US `/ˈwɔːr.ən.t̬i/`) |

`auditStatus`, `ownerApprovalStatus` (`MISSING`), and `releaseEligible` (`MISSING`) were left unchanged.

---

## 3. Source-Verified — No Change Required (4 records)

- `dining-n` (`D.json`, 16D): `/ˈdaɪ.nɪŋ/` — matches Cambridge/Oxford.
- `financing-n` (`F.json`, 16F): `/ˈfaɪ.næn.sɪŋ/` — accepted primary variant in Cambridge/Oxford.
- `groundskeeping-n` (`G.json`, 16F): `/ˈɡraʊndzˌkiː.pɪŋ/` — matches Collins/Wiktionary.
- `waybill-n` (`W.json`, 16F): `/ˈweɪ.bɪl/` — matches Cambridge.

---

## 4. Remaining Holds (52 IPA records) & Out-of-Scope Notes

- **A. `HOLD_SCHEMA_REPRESENTATION` (11 multi-POS heteronyms):** `advocate-vn`, `affiliate-n`, `aggregate-nv`, `attribute-nv`, `delegate-v`, `discount-nv`, `estimate-nv`, `increase-v`, `refund-v`, `update-nv`, `upgrade-v` (require schema/UI support for dual POS stress).
- **B. `HOLD_SOURCE_CONFLICT` (3):** `accounts-payable-n`, `accounts-receivable-n`, `pay-stub-n`.
- **C. `HOLD_NO_WRITTEN_IPA` compounds (7):** `accrued-interest-n`, `aisle-seat-n`, `breakout-session-n`, `bulk-discount-n`, `customs-declaration-n`, `cycle-count-n`, `packing-list-n`.
- **D. `HOLD_NO_STANDALONE_ENTRY` compounds (29):** `access-badge-n`, `access-panel-n`, `agenda-item-n`, `applicant-pool-n`, `building-inspection-n`, `building-maintenance-n`, `cancellation-fee-n`, `connecting-flight-n`, `consignment-agreement-n`, `maintenance-log-n`, `packaging-line-n`, `roof-leak-n`, `lease-agreement-n`, `liquidated-damages-n`, `preventive-maintenance-n`, `roof-inspection-n`, `room-upgrade-n`, `safety-inspection-n`, `seat-assignment-n`, `severance-pay-n`, `shipment-tracking-n`, `shuttle-bus-n`, `site-inspection-n`, `structural-damage-n`, `succession-planning-n`, `system-backup-n`, `tax-exemption-n`, `trade-agreement-n`, `ventilation-system-n`.
- **E. Rare derivatives / intervocalic `/r/` (2):** `incurrence-n` (intervocalic `/r/` before `/ə/` is valid in UK/US), `invoiceable-adj` (no standalone learner entry).
- **F. Out-of-scope observations (not modified):**
  - `1,830` records still carry the stale historical tag `auditIssues: ["phonetic_uk_missing"]` even though `phonetic.uk` is populated.
  - `warranty-n` (`W.json`) carries `UK=/ˈwɔːr.ən.ti/` (outside the 68 HOLD list).
  - `noncompliance-n` (`N.json`) carries `UK=/ˌnɒn.kəm.ˈplaɪ.əns/ US=/ˌnɑn.kəm.ˈplaɪ.əns/` (outside the 68 HOLD list).

---

## 5. Integrity Checksums & Updated QA Guards

- `data/**` SHA-256: `ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d` → `8377ae43f5fa0243d78547422977bba31e7313a33eb0f0378b7bd6edce4755b5`
- `data/vocabulary` dir SHA-256: `5ab8c8f1f22bf7fae8716934f223a311d374b5d6b73a6367fcd07eb054d35cf1` → `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
- `data/manifest.json` SHA-1: `90e793c2b9428a795f9ce92541e006f6622e764e` → `b0557fef8e26c4d654833e6c2ae01dc6936481cb`
- `data/manifest.json` SHA-256: `a0f422243d8f8f9db045c83b97d31ffa0787154f5d2425e576a8d093cb59cd8c` → `a5c6f8845dccd6e704a91cc4bb5ee41cbb28fece34125aefd728e4184d9621a6`

| Shard | SHA-1 Before | SHA-1 After | SHA-256 After |
| --- | --- | --- | --- |
| `data/vocabulary/C.json` | `b36f6f121f1920858de4de08a8639904c7cf2c60` | `a10e710bd222b560ab523c36fa67d68b22bfd90c` | `ee68a75ee63b874c92e427cdf9183d9d25ac495451fed007cd5d3cb71cc64bf0` |
| `data/vocabulary/D.json` | `624f620b1278415520347a51440f78daecaa5001` | `c78cfc4ed9eb012e5e48755f497a6c275a3938ae` | `2277920672e6e14a740b68027750db59cd0dd116638658af6f9f0d16a4a62178` |
| `data/vocabulary/I.json` | `9018e638c780c70775b0dbdf0d1a84ead6ffb379` | `d30401d046c54b433e088dda8ceb0130a636ec4a` | `6eb5d0911516c7d9c057d7ea7ba8037bc41ab4a5094eadeaae17ce2d5ec8abb7` |
| `data/vocabulary/P.json` | `c14f3f703c50215c8040d5005d9cbe0eae783dce` | `9dda9e722ec04e682c19851ca37ca3f403dcf573` | `311f6429e42fa68f43ad0e585df2e61cdde7cc53b12f3fcfc2c4ec65dbc71556` |
| `data/vocabulary/R.json` | `a42c32cb07191b321f63afe33ba334af41a7b4d1` | `d79d9cd1b44fe9397899a483cf41c14b5bac8985` | `a773ebc5cda34808953bc8baa364a4d9a40009589edad066566f143b93219c82` |
| `data/vocabulary/V.json` | `3b6bc28143a9794c63c64869c7579fd7fbccecbd` | `b2631fe94094e5922d689d370e6f00ca6c8bf39b` | `926b44a0ec7dd5c702879efc1f320232d895076cdcfcfd0444603e81cf43cc3c` |
| `data/vocabulary/W.json` | `b09c7990784f45756700e7d01b6520f4da70a50c` | `ef852e8256b69674414248e8f127636eb781bc68` | `2040334c85127a81982d72a45e3116fb82da6698fd8b8bc217fd0062b08189fb` |

Protected baselines verified unchanged:
- `data/grammar`: `ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57`
- `data/readings`: `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
- `data/listening`: `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
- `data/practice`: `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
- `assets/listening`: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

Mutable QA guard files updated (`11` files, `12` assertions): `qa/verify_data_integrity.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_phase6b1_reading_pilot.mjs`..`qa/test_phase6b7_reading_final.mjs`, `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs`, `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`.

---

## 6. Verification Results

- **Invariants:** `2,454` records / `2,454` unique IDs / `2,619` senses / `158/158` multi-sense coverage / `0` IPA syntax errors / `0` missing `cefr_level`, `meaning_vi`, or `definition_en` / `0` collocation whitespace defects / all `3` duplicate pairs preserved / Service Worker unchanged (`toeic-workspace-shell-v2.96.18-r30`).
- **Build:** `PASS`
- **Lint:** `PASS` (`runtimeFilesChecked=28`, `qaFilesChecked=75`, `coreJsonChecked=5`, `warnings=0`, `errors=0`)
- **Integrity:** `PASS` (`DATA: count=92`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13`)
- **Executed QA Suites (16/16 PASS):** `verify_data_integrity.mjs`, `test_phase5_vocabulary.mjs`, `test_phase6a_part5.mjs`, `test_phase6b1`..`test_phase6b7`, `test_phase6c2a_listening_p0.mjs`, `test_phase6c3_8_7_staging_and_ci_integrity.mjs`, `test_phase6c3_8_8_responsive_zoom_policy.mjs`, `test_data_cache_update.mjs`, `test_storage_integrity.mjs`, `test_quality_corrections.mjs`.
- **Legacy Snapshot Note:** `qa/test_phase6c3_8_14b_multi_sense_example_batch2.mjs` (not part of `npm run qa`) still asserts the pre-14c count (`2,550` examples vs current `2,620`) and was left untouched.
