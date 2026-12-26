# PHASE 6C.3.4.1A — WAVE D BATCH 1: PART 2 ENGLISH-TO-VIETNAMESE TRANSLATION REPORT

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Execution Status:** **`PASS`** *(7/7 required test, lint, build, manifest integrity, and snapshot allowlist checks PASS)*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no `.git` directory; no remote HEAD, commit, push, CI, deployment, or candidate branch claims)*

## 1. Pre-Wave-D1A Baseline Verification (Exact Match)

- **Complete workspace before first write (`384` files, `39,155,256` bytes):**
  - Single-space SHA-256: `f2c060fc6198a51aa0e621918dbd7bbc78524eb15199daa9844aa3eea4f865a9` (**MATCH**)
  - Double-space SHA-256: `b941488fecf3ed4024041cd031e1bf8cd6f9b1457d89212a8966d4db3f662a9a` (**MATCH**)

## 2. Scope, Governance & Translated Targets (`20/20`)

- **Approved targets:** `lr-part2-31` through `lr-part2-50` (`20` `Part 2` passages, `1` question each, all `editorialStatus: missing`, all `q.prompt`, zero answer spoilers).
- **DEC-03 retention:** `lr-part2-50` is explicitly retained and translated in this batch; its `title` leak, `answerIndex`, and brief `explanation` remain deferred to later waves.
- **Strict field preservation:** ONLY `transcriptTranslation` changed on each of the `20` targets; all other fields on those `20` targets and all `317` non-target passages remain byte-identical (`c0cde22decbd8ba0cdc3df465b85498c0d80aee54678c16fe6219ea37789686e`).
- **Editorial status disclosures:**
  - All `20` targets remain `missing` / HOLD (`0` passages `approved`, `0` `verified`, `0` learner release).
  - `0` `prompt -> question` normalizations, `0` `q.id` backfills, `0` Review Bank migrations.

| Passage ID | English Spoken Source (Unchanged) | New Vietnamese `transcriptTranslation` (Spoiler-Free) |
|---|---|---|
| `lr-part2-31` | "When is the quarterly budget review scheduled?" | "Cuộc họp rà soát ngân sách quý được lên lịch vào khi nào?" |
| `lr-part2-32` | "Where should I store the extra printer toner?" | "Tôi nên cất hộp mực máy in dự phòng ở đâu?" |
| `lr-part2-33` | "Who is leading the morning safety briefing?" | "Ai sẽ chủ trì buổi phổ biến an toàn buổi sáng?" |
| `lr-part2-34` | "Would you like me to print copies of the agenda?" | "Bạn có muốn tôi in các bản sao chương trình cuộc họp không?" |
| `lr-part2-35` | "Why was the cargo shipment delayed?" | "Tại sao lô hàng vận chuyển bị chậm trễ?" |
| `lr-part2-36` | "How long does the express train take to reach downtown?" | "Tàu tốc hành mất bao lâu để đến khu trung tâm?" |
| `lr-part2-37` | "Didn't Mr. Kim already sign the lease renewal?" | "Chẳng phải ông Kim đã ký gia hạn hợp đồng thuê rồi sao?" |
| `lr-part2-38` | "Should we book the large auditorium or the seminar room?" | "Chúng ta nên đặt hội trường lớn hay phòng hội thảo?" |
| `lr-part2-39` | "Have the new security badges arrived yet?" | "Các thẻ an ninh mới đã được chuyển đến chưa?" |
| `lr-part2-40` | "Could you check if the projector is working?" | "Bạn có thể kiểm tra xem máy chiếu có đang hoạt động không?" |
| `lr-part2-41` | "Who is in charge of ordering office supplies?" | "Ai phụ trách việc đặt mua văn phòng phẩm?" |
| `lr-part2-42` | "How much did the new barcode scanners cost?" | "Các máy quét mã vạch mới có giá bao nhiêu?" |
| `lr-part2-43` | "Which gate does the flight to Tokyo leave from?" | "Chuyến bay đi Tokyo khởi hành từ cổng nào?" |
| `lr-part2-44` | "Would you prefer coffee or green tea?" | "Bạn thích cà phê hay trà xanh hơn?" |
| `lr-part2-45` | "When will the revised budget be ready?" | "Khi nào bản ngân sách sửa đổi sẽ sẵn sàng?" |
| `lr-part2-46` | "Why is the north parking lot closed today?" | "Tại sao bãi đỗ xe phía bắc hôm nay đóng cửa?" |
| `lr-part2-47` | "Hasn't the client signed the contract yet?" | "Khách hàng vẫn chưa ký hợp đồng sao?" |
| `lr-part2-48` | "Could you send me the link to the shared folder?" | "Bạn có thể gửi cho tôi đường liên kết đến thư mục dùng chung được không?" |
| `lr-part2-49` | "How often do we back up the customer database?" | "Chúng ta sao lưu cơ sở dữ liệu khách hàng bao lâu một lần?" |
| `lr-part2-50` | "Where can I validate my parking ticket?" | "Tôi có thể đóng dấu xác nhận vé đỗ xe của mình ở đâu?" |

## 3. Explicit Exclusions (Unchanged on Disk)

- **Quarantined EN-only (`1`):** `lr-part2-56` (`archived-duplicate` per DEC-02).
- **Deferred em-dash Part 2 (`10`):** `part2-monitor-delivery-arrival`, `part2-revised-budget-approval`, `part2-training-session-reschedule`, `part2-customer-survey-sent`, `part2-vendor-credit-note`, `part2-warehouse-shipment-hold`, `part2-purchase-order-return`, `part2-orientation-leader`, `part2-inventory-report-frequency`, `part2-visitor-parking`.
- **Remaining active EN-only Part 2 (`19` — Wave D.1B):** `lr-part2-51`–`55`, `lr-part2-57`–`70`.
- **P3/P4 translation backlog & `prompt -> question` normalization (`280` qs):** untouched and deferred.

## 4. Inventory, Checksums & Manifest

- **Inventory (unchanged):** `337` passages · `710` questions · `647` segments · `0` `approved` · `0` `verified` · `91` `reserve` · `240` `missing` · `6` `archived-duplicate` · `0` `other` · `46` existing / `664` missing `q.id`.

| Item | Before Wave D.1A | After Wave D.1A |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `f1050d289618e52b47d7732f0ce883eb93ef20d8` | **`87e67dde89a7673a1c6b0eb2bada9bea8029eeb0`** |
| `data/listening/listening-library.json` SHA-256 | `4f060ad0713340cfea040191d723271c4e2de81aff67b035366daa1d49cd5aee` | **`54819c13dd8173f159b81ea6e516fa9ecd12cd8fc1e0e8762f7dbcbbdef9c0ad`** |
| `data/manifest.json` version / integrity | `2.96.6` | `2.96.6` *(88/88 OK; only Listening SHA-1 updated)* |
| `data/**` (89 files, double-space) | `2a184e98efa0d6b6672b0ff379ba245476a5f7ecc26f6617e5415220cd4b737a` | **`d0109d11c606ff7995682d3eaeff64d8414f066a5f8986fc612e896a02374f11`** |
| `assets/listening/**` (13 files) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

- **QA regression companion:** `qa/test_phase6c2a_listening_p0.mjs:146` updated strictly for the active `data/**` SHA-256 (`2a184e98...` → `d0109d11...`); prompt-only E2E fixture and all behavior preserved.

## 5. Regression Verification Results (`7/7 PASS`)

| Command | Exit | Result |
|---|---:|---|
| `node qa/test_phase6c3_waveD1A_part2_translation.mjs` | `0` | **PASS** (`targetsVerified: 20`, `nonTargetsVerified: 317`, `protectedVerified: 30`, `manifestEntriesOk: 88`, `eligibleCount: 0`, `reviewBankOk: true`) |
| `node qa/test_phase6c2a_listening_p0.mjs` | `0` | **PASS** (`PHASE_6C_2A_LISTENING_P0_PASS`; statusCounts `0/0/91/240/6/0`; all 5 checks PASS) |
| `node qa/test_phase6c3_waveA_quarantine.mjs` | `0` | **PASS** (`quarantinedCount: 6`, `manifestSha1: 87e67dde89a7673a1c6b0eb2bada9bea8029eeb0`, `rbCheckOk: true`) |
| `node qa/test_phase6c3_waveB_part1_part3.mjs` | `0` | **PASS** (`337/710/647`, `ttsOk: 31/31`, `manifestEntriesOk: 88`, `eligibleCount: 0`) |
| `node qa/test_phase6c3_waveC_part2_stem_spoiler.mjs` | `0` | **PASS** (`targetsVerified: 30`, `remainingPart2StemLeaks: 0`, `manifestEntriesOk: 88`, `reviewBankOk: true`) |
| `npm run lint` | `0` | **PASS** (`25` runtime / `32` QA / `5` core JSON, `0` warnings / `0` errors) |
| `npm run build` | `0` | **PASS** |

## 6. Allowlist Snapshot Comparison & Stop Boundary

- **Modified (3):** `data/listening/listening-library.json`, `data/manifest.json`, `qa/test_phase6c2a_listening_p0.mjs`
- **Added (3):** `qa/test_phase6c3_waveD1A_part2_translation.mjs`, `docs/reports/PHASE_6C_3_4_1A_WAVE_D1A_REPORT.md`, `docs/reports/PHASE_6C_3_4_1A_WAVE_D1A_REPORT.json`
- **Deleted / renamed / unexpected:** `0` (`381` non-allowlisted files byte-identical)
- **Baseline excluding these two self-referential reports (`385` files, `39186145` bytes):**
  - Single-space SHA-256: `ff5154588351f9907e1595a9be0bab40397baf8429f1f0065dda9195431e182b`
  - Double-space SHA-256: `9a613397bcece5be9be5d492095e6cb7b213d562676b0b70862116ba29fcb517`
- **Stop boundary:** `LOCAL_GIT_UNAVAILABLE`. **Wave D.1B and Wave D.2 remain `NOT STARTED`.**
