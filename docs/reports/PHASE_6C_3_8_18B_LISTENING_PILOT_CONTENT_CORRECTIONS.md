# PHASE 6C.3.8.18B — LISTENING PILOT CONTENT CORRECTIONS

## 1. Executive Summary

- **Phase:** `PHASE 6C.3.8.18B` (`CONTROLLED_CONTENT_CORRECTION`)
- **Status:** `COMPLETE_CORRECTIONS_APPLIED_AND_VALIDATED`
- **P1 Findings:** `2/2 RESOLVED` (`F-P1-01`, `F-P1-02`)
- **P2 Findings:** `6/6` dispositioned (`4 RESOLVED`, `1 NOT_APPLICABLE_TO_ATTRIBUTION_FIELD`, `1 VERIFIED_NO_CHANGE`)
- **Changed Listening Data Files:** `1` (`data/listening/listening-library-2.96.8.json`, `8` fields across `5` passages)
- **Pilot Regression:** `42/42` passages, `86/86` questions `PASS`
- **QA Suites:** `28/28 PASS`, `ALL_PHASE_6C3_8_18_L1_PASS`, post-cutover E2E `PASS`, data integrity `92/91/13 PASS`
- **Governance & Release:** `LOCKED` (`0 approved`, `0 verified`, `91 reserve`, `240 missing`, `6 archived-duplicate`); `sw.js` `r27` preserved
- **Reviewer Independence:** `NOT_INDEPENDENT` — genuine independent second-person review and owner approval remain `PENDING`

## 2. Exact Initial Target Allowlists

- **Authorized Passages (7):** `part3-hotel-reservation`, `part1-photocopier`, `part1-reception-plant`, `part2-sales-figures`, `part2-wrong-branch`, `part3-business-trip`, `part3-client-presentation`
- **Modified in Dataset (5):** `part3-hotel-reservation`, `part2-sales-figures`, `part2-wrong-branch`, `part3-business-trip`, `part3-client-presentation`
- **Unchanged Authorized Passages (2):** `part1-photocopier` (`NOT_APPLICABLE_TO_ATTRIBUTION_FIELD`), `part1-reception-plant` (`VERIFIED_NO_CHANGE`)
- **Authorized Questions (4):** `listening:part3-hotel-reservation:2`, `listening:part2-sales-figures:1`, `listening:part2-wrong-branch:1` *(passage-level `transcriptTranslation` updated)*, `listening:part3-client-presentation:3`
- **Out-of-Scope Changes:** `0`

## 3. Finding Dispositions & Before/After Field Ledger

| Finding | Severity | Passage / Question | Disposition | Field(s) | Before | After |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `F-P1-01` | `P1_MAJOR` | `part3-hotel-reservation` | `RESOLVED` | `segments[2].text` | `...arrange a late checkout on Friday?...` | `...arrange a late checkout on Thursday?...` |
| `F-P1-01` | `P1_MAJOR` | `part3-hotel-reservation` | `RESOLVED` | `transcriptTranslation` (line 3) | `...trả phòng muộn vào thứ Sáu giúp không...` | `...trả phòng muộn vào thứ Năm giúp không...` |
| `F-P1-02` | `P1_MAJOR` | `part3-hotel-reservation` / `listening:part3-hotel-reservation:2` | `RESOLVED` | `questions[1].choices[0]` | `The room number` | `The departure date` |
| `F-P2-01` | `P2_MINOR` | `part1-photocopier` | `NOT_APPLICABLE_TO_ATTRIBUTION_FIELD` | *(none)* | `ATTRIBUTION.csv:9` `editorial_note` unchanged | `ATTRIBUTION.csv:9` `editorial_note` unchanged |
| `F-P2-02` | `P2_MINOR` | `part1-reception-plant` | `VERIFIED_NO_CHANGE` | *(none)* | Title: `Watering a potted plant` | Title: `Watering a potted plant` |
| `F-P2-03` | `P2_MINOR` | `part2-sales-figures` / `listening:part2-sales-figures:1` | `RESOLVED` | `questions[0].choices[2]` | `The latest figures are higher than last year?` | `The latest figures are higher than last year.` |
| `F-P2-04` | `P2_MINOR` | `part2-wrong-branch` / `listening:part2-wrong-branch:1` | `RESOLVED` | `transcriptTranslation` | `Tại sao lô hàng lại được gửi nhầm đến chi nhánh?` | `Tại sao lô hàng lại bị gửi đến nhầm chi nhánh?` |
| `F-P2-05` | `P2_MINOR` | `part3-business-trip` | `RESOLVED` | `segments[2].text` | `Does it provide transportation to the airport? Our flight arrives quite late.` | `Does it provide transportation from the airport? Our flight arrives quite late.` |
| `F-P2-05` | `P2_MINOR` | `part3-business-trip` | `RESOLVED` | `transcriptTranslation` (line 3) | `...có dịch vụ đưa đón sân bay không...` | `...có dịch vụ đón từ sân bay không...` |
| `F-P2-06` | `P2_MINOR` | `part3-client-presentation` / `listening:part3-client-presentation:3` | `RESOLVED` | `questions[2].question` | `What does the man plan to add to the slides?` | `What does the man agree to do?` |

## 4. P1 & P2 Rationale

- **F-P1-01 (`RESOLVED`):** `segments[0]` specifies the return flight moved to `Thursday evening` (one additional night, i.e. staying Wednesday night). Changing Turn 3 late checkout from `Friday` to `Thursday` (and `thứ Sáu` to `thứ Năm`) aligns the 2:00 P.M. airport transfer with the Thursday evening departure without moving the original flight anchor date.
- **F-P1-02 (`RESOLVED`):** Turn 2 states `The same room is available`, making `The room number` arguably defensible. Replacing `choices[0]` with `The departure date` (explicitly changed in Turn 1) makes `answerIndex: 2` (`The corporate rate`) uniquely defensible while preserving choice order, `choiceIds`, and the existing explanation.
- **F-P2-01 (`NOT_APPLICABLE_TO_ATTRIBUTION_FIELD`):** `assets/listening/ATTRIBUTION.csv` line 9 column 8 (`editorial_note`) is internal provenance/audit metadata—never rendered by runtime code as a learner caption or alt-text. All legal attribution columns (`photographer`, `source_page`, `direct_download`, `license`, `source_type`, `provider`, `usage_basis`) are untouched. Moreover, `ATTRIBUTION.csv` is included in the `assets/listening/**` SHA-256 baseline (`e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`) pinned across 31 QA suites. Leaving it unchanged preserves provenance integrity and avoids unrelated QA churn.
- **F-P2-02 (`VERIFIED_NO_CHANGE`):** Visual inspection of `assets/listening/part1-reception-plant.jpg` confirms an indoor potted plant scene against a black studio wall with cardboard cutouts (no reception desk). The dataset title `Watering a potted plant` contains no `reception` reference and matches existing Part 1 title conventions (`Operating a photocopier`, `Setting a restaurant table`, `Preparing a conference room`).
- **F-P2-03 (`RESOLVED`):** Corrected erroneous trailing `?` to `.` on declarative distractor C.
- **F-P2-04 (`RESOLVED`):** Refined Vietnamese word order to accurately translate `sent to the wrong branch`.
- **F-P2-05 (`RESOLVED`):** Aligned both EN (`from the airport`) and VI (`đón từ sân bay`) to match `Our flight arrives quite late.`
- **F-P2-06 (`RESOLVED`):** Changed only the stem to `What does the man agree to do?` to match the four verb-phrase choices and existing explanation.

## 5. Full 42-Passage / 86-Question Pilot Regression

- **Pilot scope:** `42/42` unique passages, `86/86` unique questions (`8` Part 1, `12` Part 2, `36` Part 3, `30` Part 4)
- **Part 1 images:** `8/8` exist on disk and remain unchanged
- **Part 2 pre-submit leakage:** `0/12` pilot overlap with `lr-part2-31..70` (excl. `lr-part2-56`) leak39 cohort; all `39/39` verified in Phase 18 L1 exhaustive DOM pass
- **Part 3 alignment:** `12/12` pilot passages aligned 1-to-1; `35/35` Part 3 passages passed exhaustive DOM pass in Phase 18 L1 test
- **Part 4 review:** `10/10` passages intact
- **Answer-key distribution:** `Part 1: [2,2,2,2]`, `Part 2: [6,3,3]`, `Part 3: [10,8,10,8]`, `Part 4: [8,6,8,8]`

## 6. Build, Lint, Data Integrity & QA Results

- **Build (`compile_applet`):** `PASS`
- **Lint (`lint_applet`):** `LINT_PASS` (`25` runtime, `72` QA, `5` core JSON, `0` warnings, `0` errors)
- **Data Integrity (`qa/verify_data_integrity.mjs`):** `PASS` — `DATA: count=92 sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`, `MANIFEST: entries=91 matches=91 self_excluded=true`, `AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **Phase 18 L1 Suite (`qa/test_phase6c3_8_18_listening_l1.mjs`):** `ALL_PHASE_6C3_8_18_L1_PASS` (includes Review Bank context, TTS failure/retry, Part 1/2/3 DOM pass, responsive 1366/768/390)
- **Post-Cutover E2E (`qa/test_phase6c3_7_3_post_cutover_e2e.mjs`):** `PASS`
- **All `package.json` QA suites:** `28/28 PASS` *(note: `test_phase6c3_8_8_responsive_zoom_policy.mjs` experienced one transient typing race when run in parallel and passed cleanly standalone)*
- **Historical unrelated check note:** `qa/test_phase6c3_8_5_wave_a_content_correctness.mjs` fails only on its historical `SW must remain at r25` assertion (`sw.js` is `r27`).

## 7. Changed Files & Checksums

| File | Change Type | Before SHA-1 | After SHA-1 | After SHA-256 |
| :--- | :--- | :--- | :--- | :--- |
| `data/listening/listening-library-2.96.8.json` | 8 dataset fields (5 passages) | `fde56784a521f117d939cc7e53f035e285556989` | `b1ee2b2e31b9c74c756b34da8363395c9a154648` | `615939202b43a7b1a8c89a171657fdae8f4c793f171810140ef28e57d379da24` |
| `data/manifest.json` | Integrity SHA-1 for Listening dataset | `bd5d3ce6574f3e25fd77864d3c7f849cde44707b` | `90e793c2b9428a795f9ce92541e006f6622e764e` | `a0f422243d8f8f9db045c83b97d31ffa0787154f5d2425e576a8d093cb59cd8c` |
| `assets/listening/ATTRIBUTION.csv` | **Unchanged** | `a55713954c4fc55c8a4824bf1464576c24495640` | `a55713954c4fc55c8a4824bf1464576c24495640` | `994c7c2544ec570f3b87aff6c2f4eeab1a8f3fc6148d3235274ab8d3d9c2096a` |
| `sw.js` | **Unchanged (`r27`)** | `498bd3ef63374a70a80e142179997f895ad90453` | `498bd3ef63374a70a80e142179997f895ad90453` | `5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615` |

**Mutable QA hash assertions updated (no tests removed/weakened; historical Wave A staging hashes preserved):**
- `qa/verify_data_integrity.mjs` (`EXPECTED_DATA_TREE_SHA256`)
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` (`protectedSha1` for `manifest.json` and `listening-library-2.96.8.json`)
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` (`protectedHashesBefore.manifest` and `listening2968`)
- `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs`, `qa/test_phase6b4_reading_batch3.mjs`, `qa/test_phase6b5_reading_batch4.mjs`, `qa/test_phase6b6_reading_batch5.mjs`, `qa/test_phase6b7_reading_final.mjs` (`data/listening` directory SHA-256: `f37bb545...` → `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`, `count=3` unchanged)

## 8. Governance, Independence & Release Status

- **Corpus governance (337 passages):** `0 approved`, `0 verified`, `91 reserve-pending-independent-review`, `240 missing approval`, `6 archived-duplicate` (unchanged)
- **Runtime / `sw.js` / Learner data / SRS identities:** `NONE` modified
- **Reviewer independence:** `NOT_INDEPENDENT`
- **Independent second-person review:** `PENDING`
- **Owner approval:** `PENDING`
- **Listening release gate:** `LOCKED`
- **Git / CI / Pages / Release:** `PENDING` (no `.git` repository present in container)
