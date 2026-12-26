# PHASE 6C.3.4.1B — WAVE D BATCH 2: PART 2 ENGLISH-TO-VIETNAMESE TRANSLATION REPORT

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Execution Status:** **`PASS`** *(8/8 required test, lint, build, manifest integrity, and snapshot allowlist checks PASS)*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no `.git` directory; no remote HEAD, commit, push, CI, deployment, or candidate branch claims)*

## 1. Pre-Wave-D1B Baseline Verification (Exact Match)

- **Complete workspace before first write (`387` files, `39,210,531` bytes):**
  - Single-space SHA-256: `6c7ebbb6a04429b12dcea0764edb13f1f15cb91a281adc3c6837f8e90a950808` (**MATCH**)
  - Double-space SHA-256: `495a89e5b87b941d3ee26683442c830739561673e7eda2f83200d1d235350dfa` (**MATCH**)
- **Workspace excluding two Wave D.1A reports (`385` files, `39,186,145` bytes):**
  - Single-space SHA-256: `ff5154588351f9907e1595a9be0bab40397baf8429f1f0065dda9195431e182b` (**MATCH**)
  - Double-space SHA-256: `9a613397bcece5be9be5d492095e6cb7b213d562676b0b70862116ba29fcb517` (**MATCH**)

## 2. Scope, Governance & Translated Targets (`19/19`)

- **Approved targets:** `lr-part2-51`–`55`, `lr-part2-57`–`70` (`19` active `Part 2` passages, `1` question each, all `editorialStatus: missing`, all `q.prompt`, zero answer spoilers).
- **Remaining active missing Part 2 EN-only passages:** **`0`**.
- **Strict field preservation:** ONLY `transcriptTranslation` changed on each of the `19` targets; all other fields on those `19` targets and all `318` non-target passages remain byte-identical (`5588343bb9cb03d92c29061918768523b53d1cfc1d1b3d2e5b8121bd170ad07b`).
- **Editorial status disclosures:**
  - All `19` targets remain `missing` / HOLD (`0` passages `approved`, `0` `verified`, `0` learner release).
  - `0` `prompt -> question` normalizations, `0` `q.id` backfills, `0` Review Bank migrations.
  - Historical Wave D.1A reports (`PHASE_6C_3_4_1A_WAVE_D1A_REPORT.{md,json}`) remain untouched.

| Passage ID | English Spoken Source (Unchanged) | New Vietnamese `transcriptTranslation` (Spoiler-Free) |
|---|---|---|
| `lr-part2-51` | "When does the morning shuttle to the airport depart?" | "Xe trung chuyển buổi sáng ra sân bay khởi hành khi nào?" |
| `lr-part2-52` | "Where should I put the signed purchase orders?" | "Tôi nên đặt các đơn đặt hàng đã ký ở đâu?" |
| `lr-part2-53` | "Who approved the new travel reimbursement policy?" | "Ai đã phê duyệt chính sách hoàn trả chi phí công tác mới?" |
| `lr-part2-54` | "Would you like me to reserve a larger conference room?" | "Bạn có muốn tôi đặt một phòng hội nghị lớn hơn không?" |
| `lr-part2-55` | "Why was the product launch pushed back to May?" | "Tại sao lễ ra mắt sản phẩm bị lùi sang tháng Năm?" |
| `lr-part2-57` | "Didn't the technician already inspect the elevator?" | "Chẳng phải kỹ thuật viên đã kiểm tra thang máy rồi sao?" |
| `lr-part2-58` | "Should we ship the samples by sea or by air?" | "Chúng ta nên gửi hàng mẫu bằng đường biển hay đường hàng không?" |
| `lr-part2-59` | "Have you heard whether our booth location changed?" | "Bạn đã nghe tin vị trí gian hàng của chúng ta có thay đổi không?" |
| `lr-part2-60` | "Could you double-check the totals on Page 3?" | "Bạn có thể kiểm tra lại các số tổng ở Trang 3 được không?" |
| `lr-part2-61` | "When did the new quality inspector start?" | "Nhân viên kiểm tra chất lượng mới bắt đầu làm việc từ khi nào?" |
| `lr-part2-62` | "Where is the nearest pharmacy to the hotel?" | "Hiệu thuốc gần khách sạn nhất nằm ở đâu?" |
| `lr-part2-63` | "Who will chair tomorrow's budget committee?" | "Ai sẽ chủ trì ủy ban ngân sách ngày mai?" |
| `lr-part2-64` | "Would you like me to forward the revised floor plan?" | "Bạn có muốn tôi chuyển tiếp sơ đồ mặt bằng đã chỉnh sửa không?" |
| `lr-part2-65` | "Why didn't the printer receive my document?" | "Tại sao máy in không nhận được tài liệu của tôi?" |
| `lr-part2-66` | "How soon can the lab deliver the test report?" | "Phòng thí nghiệm có thể giao báo cáo kiểm nghiệm sớm nhất khi nào?" |
| `lr-part2-67` | "Aren't you flying to Singapore this Thursday?" | "Chẳng phải thứ Năm này bạn sẽ bay sang Singapore sao?" |
| `lr-part2-68` | "Should we order boxed lunches or a buffet?" | "Chúng ta nên đặt cơm hộp hay tiệc buffet?" |
| `lr-part2-69` | "Have all forty badges been printed yet?" | "Tất cả bốn mươi thẻ tên đã được in xong chưa?" |
| `lr-part2-70` | "Could you lock the supply closet before leaving?" | "Bạn có thể khóa tủ vật tư trước khi rời đi không?" |

## 3. Explicit Exclusions (Unchanged on Disk)

- **Quarantined EN-only (`1`):** `lr-part2-56` (`archived-duplicate` per DEC-02).
- **Deferred em-dash Part 2 (`10`):** `part2-monitor-delivery-arrival`, `part2-revised-budget-approval`, `part2-training-session-reschedule`, `part2-customer-survey-sent`, `part2-vendor-credit-note`, `part2-warehouse-shipment-hold`, `part2-purchase-order-return`, `part2-orientation-leader`, `part2-inventory-report-frequency`, `part2-visitor-parking`.
- **Wave D.1A frozen (`20`):** `lr-part2-31`–`50`.
- **P3/P4 translation backlog & `prompt -> question` normalization (`280` qs):** untouched and deferred.

## 4. Inventory, Checksums & Manifest

- **Inventory (unchanged):** `337` passages · `710` questions · `647` segments · `0` `approved` · `0` `verified` · `91` `reserve` · `240` `missing` · `6` `archived-duplicate` · `0` `other` · `46` existing / `664` missing `q.id`.

| Item | Before Wave D.1B | After Wave D.1B |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `87e67dde89a7673a1c6b0eb2bada9bea8029eeb0` | **`899f0c13291a6a0717af34e11e8ddcefce68d3fe`** |
| `data/listening/listening-library.json` SHA-256 | `54819c13dd8173f159b81ea6e516fa9ecd12cd8fc1e0e8762f7dbcbbdef9c0ad` | **`3d82eaec048daef5686a21ee864d902a2b41fcdb8fac0711ddabe9f40be0b973`** |
| `data/manifest.json` version / integrity | `2.96.6` | `2.96.6` *(88/88 OK; only Listening SHA-1 updated)* |
| `data/**` (89 files, double-space) | `d0109d11c606ff7995682d3eaeff64d8414f066a5f8986fc612e896a02374f11` | **`db57e659221ab4d4523d1634a2ac21523fb96261213fbf83afa127849ac8bbab`** |
| `assets/listening/**` (13 files) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

- **QA regression companions:**
  - `qa/test_phase6c2a_listening_p0.mjs:146` updated strictly for active `data/**` SHA-256 (`d0109d11...` → `db57e659...`); prompt-only E2E fixture preserved.
  - `qa/test_phase6c3_waveD1A_part2_translation.mjs` updated per Section 7 to exclude the `19` Wave D.1B targets from its obsolete non-target digest (`317` → `298` remaining non-D1A/non-D1B passages) and protected subset; all `20` D.1A target checks preserved.

## 5. Regression Verification Results (`8/8 PASS`)

| Command | Exit | Result |
|---|---:|---|
| `node qa/test_phase6c3_waveD1B_part2_translation.mjs` | `0` | **PASS** (`targetsVerified: 19`, `nonTargetsVerified: 318`, `protectedVerified: 11`, `d1aVerified: 20`, `remainingActivePart2EnOnly: 0`, `manifestEntriesOk: 88`, `eligibleCount: 0`, `reviewBankOk: true`) |
| `node qa/test_phase6c3_waveD1A_part2_translation.mjs` | `0` | **PASS** (`targetsVerified: 20`, `nonTargetsVerified: 298`, `protectedVerified: 11`, `manifestEntriesOk: 88`, `eligibleCount: 0`, `reviewBankOk: true`) |
| `node qa/test_phase6c2a_listening_p0.mjs` | `0` | **PASS** (`PHASE_6C_2A_LISTENING_P0_PASS`; statusCounts `0/0/91/240/6/0`; all 5 checks PASS) |
| `node qa/test_phase6c3_waveA_quarantine.mjs` | `0` | **PASS** (`quarantinedCount: 6`, `manifestSha1: 899f0c13291a6a0717af34e11e8ddcefce68d3fe`, `rbCheckOk: true`) |
| `node qa/test_phase6c3_waveB_part1_part3.mjs` | `0` | **PASS** (`337/710/647`, `ttsOk: 31/31`, `manifestEntriesOk: 88`, `eligibleCount: 0`) |
| `node qa/test_phase6c3_waveC_part2_stem_spoiler.mjs` | `0` | **PASS** (`targetsVerified: 30`, `remainingPart2StemLeaks: 0`, `manifestEntriesOk: 88`, `reviewBankOk: true`) |
| `npm run lint` | `0` | **PASS** (`25` runtime / `33` QA / `5` core JSON, `0` warnings / `0` errors) |
| `npm run build` | `0` | **PASS** |

## 6. Allowlist Snapshot Comparison & Stop Boundary

- **Modified (4):** `data/listening/listening-library.json`, `data/manifest.json`, `qa/test_phase6c2a_listening_p0.mjs`, `qa/test_phase6c3_waveD1A_part2_translation.mjs`
- **Added (3):** `qa/test_phase6c3_waveD1B_part2_translation.mjs`, `docs/reports/PHASE_6C_3_4_1B_WAVE_D1B_REPORT.md`, `docs/reports/PHASE_6C_3_4_1B_WAVE_D1B_REPORT.json`
- **Deleted / renamed / unexpected:** `0` (`383` non-allowlisted files byte-identical)
- **Baseline excluding these two self-referential reports (`388` files, `39239351` bytes):**
  - Single-space SHA-256: `20b5bb04f07a41cea557ad0653820d190c8eaaa2cbacfe090921f0e48dcdaffb`
  - Double-space SHA-256: `2e9111902fdb984fd286380c66227aa4a15b8af3b9d50a1cbbb656ff7f6fe53b`
- **Stop boundary:** `LOCAL_GIT_UNAVAILABLE`. **Wave D.2 (`prompt -> question` normalization) remains `NOT STARTED`.**
