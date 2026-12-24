# PHASE 6B.4 — BÁO CÁO READING ENRICHMENT BATCH 3

- **Ngày thực hiện:** `2026-12-24`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Batch 3: `5c69316b40bc271e63ee863f96d4f1e9ae3b9c55` · Implementation HEAD đã xác minh trên GitHub: `1252adf2cf01c551c2788ff3b9cd1c55a7f3da37`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Phát hành của Implementation Batch 3 (`test(qa): add reading batch 3 QA test and update data hashes`):**
  - `COMMIT: COMMITTED`
  - `COMMIT_SHA: 1252adf2cf01c551c2788ff3b9cd1c55a7f3da37`
  - `PUSH: PUSHED`
  - `CI_RUN_51556926804: SUCCESS`
  - `QA_JOB_159342315248: SUCCESS`
  - `DEPLOY_JOB_159344783051: SUCCESS`
  - `RELEASE_STATUS: COMPLETE_AND_DEPLOYED`
  - `DEPLOYED_SHA: 1252adf2cf01c551c2788ff3b9cd1c55a7f3da37`
  - *Ghi chú phân biệt:* Đây là trạng thái phát hành đã được GitHub Actions & GitHub Pages xác nhận cho implementation Batch 3 (`1252adf2cf01c551c2788ff3b9cd1c55a7f3da37`), tách biệt với bước closeout cập nhật báo cáo tiếp theo (`Phase 6B.4.1`).

---

## 1. Baseline & Inventory sau Batch 3

| Chỉ số | Trước Batch 3 | Sau Batch 3 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage / câu hỏi Reading | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich trước Batch 3 (6B.1 + 6B.2 + 6B.3) | 40 (200 Q) | **40 (200 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Batch 3 | 0 | **15** (5 Part 6 + 10 Part 7: 15 `approved` + 0 `verified`) | Đúng giới hạn |
| Câu hỏi được enrich mới ở Batch 3 | 0 | **75 / 75** (25 Part 6 + 50 Part 7) | Đúng giới hạn `<= 75` |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **75 / 75** (300 giải thích lựa chọn) | Đầy đủ |
| Tổng tích lũy Reading đã enrich (6B.1 + 6B.2 + 6B.3 + 6B.4) | 40 (200 Q) | **55 (275 Q)** | Chính xác |
| Passages ngoài 55 passage đã enrich (Part 6/7 + archived Part 5) | 122 | **107** giữ nguyên 100% chưa chạm | Bảo toàn |
| `data/readings/reading-library.json` SHA-1 | `224fbad0a2d5d9528c7ef8a0ed952ac3bc6d8829` | `52f301056d3aaf37ef356e5b1d8a556c4d4a78c2` | Khớp `data/manifest.json` |
| `data/readings/reading-library.json` SHA-256 | `92e4df883f65fff3a3e7c06528c55a5ff099adad45ce6910c98a126f01f1e748` | `e759e69a37298433926c4b4c673db341acf230a4291ce0d72dd67cecd5183c56` | Xác minh |
| `data/readings` SHA-256 | `fdd6ac9f8a41a31efba0fb1cdf4d90943fe49aae66061c00204f833baf17bdf2` | `cc6fce66bd2e7ca8001c141f1559a73c020eeef5d2cfbd0358f2ddb482f490c4` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `f8a2104feb7852dfefed9912a8b791fe02d5ada8f74033428062f9369d120ddc` | `fb55e57ea2585154fc2460adb0745e4b8ae0e795beaea1ad306759dad036285b` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

### Phân rã tồn đọng `approved` / `verified` còn lại sau Batch 3 (34 passages)

| Trạng thái (`editorialStatus`) | Part 6 | Part 7 | Tổng | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| `approved` pending | 0 | 34 | **34** | Toàn bộ Part 6 (`approved`) đã hoàn tất 100%; còn 34 Part 7 `approved` |
| `verified` pending | 0 | 0 | **0** | Không còn passage `verified` chưa enrich |
| **Tổng pending** | **0** | **34** | **34** | Đã kiểm chứng tách riêng từng chỉ số trong `test_phase6b4_reading_batch3.mjs` |

---

## 2. Danh sách 15 Passages Batch 3 (5 Part 6 + 10 Part 7)

| # | ID | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `mega-part6-software-upgrade` | Part 6 | `approved` | B1 | Technology & IT | Memo | 5 |
| 2 | `lr-part6-onboarding-01` | Part 6 | `approved` | B1 | HR & Careers | Email | 5 |
| 3 | `lr-part6-client-apology` | Part 6 | `approved` | B1 | Customer Service | Email | 5 |
| 4 | `lr-part6-survey-invite` | Part 6 | `approved` | B1 | HR | Email | 5 |
| 5 | `lr-part6-warehouse-policy` | Part 6 | `approved` | B1 | Logistics | Memo | 5 |
| 6 | `lr-part7-parking-rules` | Part 7 | `approved` | A2 | Facilities | Notice | 5 |
| 7 | `lr-part7-coworking-membership` | Part 7 | `approved` | B1 | REAL_ESTATE | Advertisement | 5 |
| 8 | `lr-part7-courier-rates` | Part 7 | `approved` | B1 | Logistics | Notice | 5 |
| 9 | `mega-part7-invoice-discrepancy` | Part 7 | `approved` | B2 | Finance & Purchasing | Email | 5 |
| 10 | `lr-part7-expense-policy` | Part 7 | `approved` | B2 | Finance & Travel | Policy | 5 |
| 11 | `lr-part7-article-ev-delivery` | Part 7 | `approved` | B2 | ENVIRONMENT | Article | 5 |
| 12 | `lr-part7-memo-cybersecurity` | Part 7 | `approved` | B2 | TECHNOLOGY | Memo | 5 |
| 13 | `lr-part7-double-03` | Part 7 | `approved` | B2 | Events & Marketing | Double Passage (Price List + Email) | 5 |
| 14 | `lr-part7-double-05` | Part 7 | `approved` | B2 | Technology & Purchasing | Double Passage (Quote + Email) | 5 |
| 15 | `lr-part7-double-expo-schedule` | Part 7 | `approved` | C1 | EVENT | Double Passage | 5 |

---

## 3. Kiểm toán Nội dung, Distractor & 24 Hoán vị

- **Part 6 (25 câu):** Phân tích trực tiếp ngữ pháp và mạch văn tại từng chỗ trống (`require + N`, bị động tương lai `will be performed`, đại từ sở hữu `your`, danh từ ghép `user interface`, trạng từ tương phản `However`, bị động tiếp diễn `is being expanded`, cấu trúc danh động từ `look forward to working`, trạng từ bổ nghĩa `successfully`, hoàn thành tiếp diễn `have been investigating`, động từ quá khứ đơn `was dispatched`, tính từ sở hữu `any`, bị động hoàn tất `are kept`, bổ nghĩa tần suất `strictly`, liên từ nguyên nhân `Because`, giới từ thời hạn `within 48 hours`...). Từng phương án nhiễu có giải thích lỗi riêng biệt về từ loại, thì, dạng bị động/chủ động hoặc logic ngữ cảnh.
- **Part 7 (50 câu):** Trích dẫn trực tiếp chứng cứ gốc từ passage cho 100% câu hỏi; đối chiếu paraphrase (`12 hours a day, six days a week` ↔ `less noisy and cooler`; `unlimited` / `complimentary`; `submit receipts within 14 business days`); trình bày phép tính rõ ràng (`$240 - $180 = $60` mức ưu đãi hoặc chênh lệch hóa đơn, `$50/kg` / mức phụ phí trọng lượng, `$45/người × 80 khách = $3,600` trừ giảm giá ở `lr-part7-double-03`, chi phí thiết bị & hỗ trợ ở `lr-part7-double-05`, tính thời lượng phiên/phí tham dự hội chợ ở `lr-part7-double-expo-schedule`); đối chiếu đa tài liệu (`Document 1` + `Document 2`) cho 3 Double Passages.
- **Kết quả kiểm toán tự động:**
  - `0` boilerplate, `0` `singleAnswerReason` trùng lặp trong toàn bộ 275 câu đã enrich, `0` lỗi lộ chữ cái `A./B./C./D.`.
  - Chiều dài `singleAnswerReason`: `102–263` ký tự (`<= 1200`); `optionExplanations`: `48–149` ký tự (`<= 400`).
  - **24 hoán vị:** `75 × 24 = 1.800` phép kiểm tra `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` đều khớp chính xác từng lựa chọn sau xáo trộn.

---

## 4. Tệp thay đổi & Kết quả E2E / Regression QA

- **Danh sách tệp thay đổi:**
  - `data/readings/reading-library.json`: chỉ thêm `singleAnswerReason` và `optionExplanations` cho đúng 15 passages / 75 câu hỏi Batch 3.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json` (`224fbad0a2d5d9528c7ef8a0ed952ac3bc6d8829` → `52f301056d3aaf37ef356e5b1d8a556c4d4a78c2`).
  - `qa/test_phase6b4_reading_batch3.mjs`: bộ kiểm thử mới cho Phase 6B.4 (kiểm tra 15 điều kiện dữ liệu, inventory `34` `approved` / `0` `verified` / `0` Part 6 / `34` Part 7, `1.800` hoán vị và Playwright E2E).
  - `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs` & `qa/test_phase6b3_reading_batch2.mjs`: miễn trừ có kiểm soát 15 ID Batch 3 và đồng bộ kỳ vọng inventory sau Batch 3 (`34`/`0`/`0`/`34`).
  - `package.json`: thêm `node qa/test_phase6b4_reading_batch3.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`, `.github/workflows/qa.yml`: đồng bộ baseline SHA-256 của `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_4_READING_BATCH3_REPORT.md` & `.json`: báo cáo tổng kết Phase 6B.4.
  - *Không sửa runtime JS/CSS/HTML, `sw.js`, `CACHE_VERSION`, và không để lại thay đổi trong `qa/REPORT_LATEST.md` hoặc `qa/screenshots/`.*
- **Kết quả chạy kiểm thử:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`, 25 runtime files, 24 QA files, 5 core JSON): **PASS**.
  - `node qa/test_phase6b4_reading_batch3.mjs`: **PASS** (Playwright E2E trên `#/reading` `mega-part6-software-upgrade`, `lr-part7-double-expo-schedule`, `#/review` Review Bank, và `#/mocktest` với `lr-part7-double-05`; `0` `pageerror`).
  - **20 / 20** suite hồi quy còn lại (`test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1_reading_pilot`, `test_phase6b2_reading_batch1`, `test_phase6b3_reading_batch2`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`): **PASS**.
