# PHASE 6B.3 — BÁO CÁO READING ENRICHMENT BATCH 2

- **Ngày thực hiện:** `2026-12-24`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Batch 2: `64cc9c7c0123ac68f8a8d498c3977a507a9a81fe` · Implementation HEAD đã xác minh trên GitHub: `91e0764dfdff6010412104f5ea26ac249737c474`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Phát hành của Implementation Batch 2 (`feat(reading): add reading batch 2 tests and update data checksums`):**
  - `COMMIT: COMMITTED`
  - `COMMIT_SHA: 91e0764dfdff6010412104f5ea26ac249737c474`
  - `PUSH: PUSHED`
  - `CI_RUN_51545840646: SUCCESS`
  - `QA_JOB_159305666304: SUCCESS`
  - `DEPLOY_JOB_159308189813: SUCCESS`
  - `RELEASE_STATUS: COMPLETE_AND_DEPLOYED`
  - `DEPLOYED_SHA: 91e0764dfdff6010412104f5ea26ac249737c474`
  - *Ghi chú phân biệt:* Đây là trạng thái phát hành đã được GitHub Actions & GitHub Pages xác nhận cho implementation Batch 2 (`91e0764dfdff6010412104f5ea26ac249737c474`), tách biệt với commit closeout cập nhật báo cáo tiếp theo (`Phase 6B.3.1`).

---

## 1. Baseline & Inventory sau Batch 2

| Chỉ số | Trước Batch 2 | Sau Batch 2 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage / câu hỏi Reading | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich trước Batch 2 (6B.1 + 6B.2) | 25 (125 Q) | **25 (125 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Batch 2 | 0 | **15** (5 Part 6 + 10 Part 7: 14 `approved` + 1 `verified`) | Đúng giới hạn |
| Câu hỏi được enrich mới ở Batch 2 | 0 | **75 / 75** (25 Part 6 + 50 Part 7) | Đúng giới hạn `<= 75` |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **75 / 75** (300 giải thích lựa chọn) | Đầy đủ |
| Tổng tích lũy Reading đã enrich (6B.1 + 6B.2 + 6B.3) | 25 (125 Q) | **40 (200 Q)** | Chính xác |
| Passages ngoài 40 passage đã enrich (Part 6/7 + archived Part 5) | 137 | **122** giữ nguyên 100% chưa chạm | Bảo toàn |
| `data/readings/reading-library.json` SHA-1 | `2e105ee830b0f0d131e0b1f26b008b815087294c` | `224fbad0a2d5d9528c7ef8a0ed952ac3bc6d8829` | Khớp `data/manifest.json` |
| `data/readings/reading-library.json` SHA-256 | `921b2adbe73802b11a5f2ac755f077f3286442056cc2e11a11d2915898022cee` | `92e4df883f65fff3a3e7c06528c55a5ff099adad45ce6910c98a126f01f1e748` | Xác minh |
| `data/readings` SHA-256 | `f73aa6c3be649541d5d2e45a0f5270bdd34b6bd767ae33be62cfa808f6030e27` | `fdd6ac9f8a41a31efba0fb1cdf4d90943fe49aae66061c00204f833baf17bdf2` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `9facb4a66245d0aaf06608539bf3fb403ba4b1982b447f2905b9ec1cd84c2708` | `f8a2104feb7852dfefed9912a8b791fe02d5ada8f74033428062f9369d120ddc` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

### Phân rã tồn đọng `approved` / `verified` còn lại sau Batch 2 (49 passages)

| Trạng thái (`editorialStatus`) | Part 6 | Part 7 | Tổng | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| `approved` pending | 5 | 44 | **49** | Chưa có `singleAnswerReason` & `optionExplanations` |
| `verified` pending | 0 | 0 | **0** | Passage `verified` cuối cùng (`lr-part7-550-05`) đã enrich trong Batch 2 |
| **Tổng pending** | **5** | **44** | **49** | Đã kiểm chứng tách riêng từng chỉ số trong `test_phase6b3_reading_batch2.mjs` |

---

## 2. Danh sách 15 Passages Batch 2 (5 Part 6 + 10 Part 7)

| # | ID | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `lr-part6-warehouse-safety-memo` | Part 6 | `approved` | B1 | QUALITY | Memo | 5 |
| 2 | `lr-part6-employee-survey` | Part 6 | `approved` | B1 | HR | Email | 5 |
| 3 | `lr-part6-hotel-spa-promo` | Part 6 | `approved` | B1 | HOTEL | Newsletter | 5 |
| 4 | `mega-part6-green-office` | Part 6 | `approved` | B2 | Environment & Business | Article | 5 |
| 5 | `lr-part6-branch-opening` | Part 6 | `approved` | B2 | Banking | Article | 5 |
| 6 | `lr-part7-550-05` | Part 7 | `verified` | B1 | TRANSPORT | Notice | 5 |
| 7 | `lr-part7-museum-membership` | Part 7 | `approved` | A2 | EVENT | Brochure | 5 |
| 8 | `lr-part7-clinic-lab-results` | Part 7 | `approved` | B1 | HEALTHCARE | Guide | 5 |
| 9 | `lr-part7-product-review` | Part 7 | `approved` | B1 | Retail & Customer Service | Review & Reply | 5 |
| 10 | `lr-part7-invoice-dispute-email` | Part 7 | `approved` | B2 | FINANCE | Email | 5 |
| 11 | `lr-part7-job-posting-qa-lead` | Part 7 | `approved` | B2 | CAREER | Job Posting | 5 |
| 12 | `lr-part7-double-catering-order` | Part 7 | `approved` | B2 | FOOD | Double Passage | 5 |
| 13 | `lr-part7-double-warranty-service` | Part 7 | `approved` | B2 | CUSTOMER | Double Passage | 5 |
| 14 | `lr-part7-article-port-expansion` | Part 7 | `approved` | C1 | SHIPPING | Article | 5 |
| 15 | `lr-part7-triple-office-relocation` | Part 7 | `approved` | C1 | OFFICE | Triple Passage | 5 |

---

## 3. Kiểm toán Nội dung, Distractor & 24 Hoán vị

- **Part 6 (25 câu):** Phân tích trực tiếp cấu trúc ngữ pháp và ngữ cảnh câu (`please + V0`, `designated + N`, `If + S + V`, `keep + O + Adj`, `flexible schedules`, `completely anonymous`, `to + V0`, `unlimited access`, `weather permitting`, `save 20% on`, `has + V3`, phân từ rút gọn đồng chủ ngữ `Encouraged by these results`, `can + V0`, hòa hợp chủ vị `Every small habit contributes`, `will + V0`, liên từ bổ sung `In addition`, giới từ vị trí `at the adjacent Market Garage`). Từng phương án sai đều có lý do lỗi riêng biệt về từ loại, thì, chia ngôi, nghĩa logic hoặc cấu trúc giới từ.
- **Part 7 (50 câu):** Trích dẫn bằng chứng gốc từ passage cho 100% câu hỏi; phân tích paraphrase (`super quiet at night and cools my bedroom quickly` → `Quiet operation and fast cooling`, `already 85% full` → `already 85% booked`, `every 90 days` ↔ `every 3 months`); trình bày phép tính rõ ràng (`$2,400 - $300 = $2,100`, `40 + 20 = 60` hộp ăn trưa, `36 - 22 = 14` giờ nhanh hơn); đối chiếu đa tài liệu cho Double/Triple Passage (`Document 1` + `Document 2` ở `lr-part7-double-catering-order` và `lr-part7-double-warranty-service`; `Document 1`, `Document 2`, `Document 3` ở `lr-part7-triple-office-relocation`).
- **Kết quả kiểm toán tự động:**
  - `0` boilerplate, `0` `singleAnswerReason` trùng lặp trong toàn bộ 200 câu đã enrich, `0` lỗi lộ chữ cái `A./B./C./D.`.
  - Chiều dài `singleAnswerReason`: `101–280` ký tự (`<= 1200`); `optionExplanations`: `53–161` ký tự (`<= 400`).
  - **24 hoán vị:** `75 × 24 = 1.800` phép kiểm tra `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` đều khớp chính xác từng lựa chọn sau xáo trộn.

---

## 4. Tệp thay đổi & Kết quả E2E / Regression QA

- **Danh sách tệp thay đổi:**
  - `data/readings/reading-library.json`: chỉ thêm `singleAnswerReason` và `optionExplanations` cho đúng 15 passages / 75 câu hỏi Batch 2.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json` (`2e105ee8...` → `224fbad0...`).
  - `qa/test_phase6b3_reading_batch2.mjs`: bộ kiểm thử mới cho Phase 6B.3 (kiểm tra 15 điều kiện dữ liệu, inventory 49 `approved` / 0 `verified` / 5 Part 6 / 44 Part 7, 1.800 hoán vị và Playwright E2E).
  - `qa/test_phase6b1_reading_pilot.mjs` & `qa/test_phase6b2_reading_batch1.mjs`: miễn trừ có kiểm soát 15 ID Batch 2 và đồng bộ kỳ vọng inventory sau Batch 2.
  - `package.json`: thêm `node qa/test_phase6b3_reading_batch2.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`, `.github/workflows/qa.yml`: đồng bộ baseline SHA-256 của `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_3_READING_BATCH2_REPORT.md` & `.json`: báo cáo tổng kết Phase 6B.3.
  - *Không sửa runtime JS/CSS/HTML, `sw.js`, `CACHE_VERSION`, và không để lại thay đổi trong `qa/REPORT_LATEST.md` hoặc `qa/screenshots/`.*
- **Kết quả chạy kiểm thử:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`, 25 runtime files, 23 QA files, 5 core JSON): **PASS**.
  - `node qa/test_phase6b3_reading_batch2.mjs`: **PASS** (Playwright E2E trên `#/reading` `lr-part6-warehouse-safety-memo`, `lr-part7-550-05` `verified`, `lr-part7-triple-office-relocation`, `#/review` Review Bank, và `#/mocktest` formatter; `0` `pageerror`).
  - **19 / 19** suite hồi quy còn lại (`test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1_reading_pilot`, `test_phase6b2_reading_batch1`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`): **PASS**.
