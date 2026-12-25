# PHASE 6B.6 — BÁO CÁO READING ENRICHMENT BATCH 5

- **Ngày thực hiện:** `2026-12-24`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Batch 5: `d1935b1f89f0fb389ba603707f137df96d31d998` · Batch 5 Implementation HEAD đã xác minh trên GitHub: `07984b79b4c0286929f53000909cd240c9a3ae6c`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Phát hành của Implementation Batch 5 (`feat(reading): add batch 5 reading materials and update QA test suite`, parent `d1935b1f89f0fb389ba603707f137df96d31d998`):**
  - `COMMIT: COMMITTED` (`COMMIT_SHA: 07984b79b4c0286929f53000909cd240c9a3ae6c`)
  - `PUSH: PUSHED`
  - `CI_RUN: SUCCESS` (`CI_RUN_ID: 51565706496`)
  - `QA_JOB_STATUS: SUCCESS` (`QA_JOB_ID: 159371695553`)
  - `DEPLOY_JOB_STATUS: SUCCESS` (`DEPLOY_JOB_ID: 159382848373`)
  - `DEPLOY_STATUS: DEPLOYED` (`DEPLOYED_SHA: 07984b79b4c0286929f53000909cd240c9a3ae6c`)
  - `PAGES_DEPLOYMENT: SUCCESS`
  - *Ghi chú lịch sử:* Trạng thái `NOT_COMMITTED` / `NOT_PUSHED` ban đầu trong bản báo cáo trước chỉ phản ánh môi trường sandbox offline tại thời điểm lập báo cáo, không phản ánh trạng thái GitHub sau khi implementation commit `07984b79b4c0286929f53000909cd240c9a3ae6c` được push, kiểm tra và deploy thành công.
- **Trạng thái Documentation Closeout Phase 6B.6.1 (`docs(reports): update reading batch 5 deployment and CI status` — đã xác minh trên GitHub):**
  - `COMMIT: COMMITTED` (`COMMIT_SHA: 627b584638842d55fe958e0f1d1287d6d84d99bd`)
  - `PUSH: PUSHED`
  - `CI_RUN: SUCCESS` (`CI_RUN_ID: 51570548710`)
  - `QA_JOB_STATUS: SUCCESS` (`QA_JOB_ID: 159387941125`)
  - `DEPLOY_JOB_STATUS: SUCCESS` (`DEPLOY_JOB_ID: 159390396624`)
  - `DEPLOY_STATUS: DEPLOYED` (`DEPLOYED_SHA: 627b584638842d55fe958e0f1d1287d6d84d99bd`)
  - `PAGES_DEPLOYMENT: SUCCESS`

---

## 1. Baseline & Inventory sau Batch 5

| Chỉ số | Trước Batch 5 | Sau Batch 5 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage / câu hỏi Reading | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich trước Batch 5 (6B.1 → 6B.5) | 70 (350 Q) | **70 (350 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Batch 5 | 0 | **15** (13 Single + 2 Double Part 7, 15/15 `approved`) | Đúng phạm vi |
| Câu hỏi được enrich mới ở Batch 5 | 0 | **75 / 75** (65 Single + 10 Double) | Đúng phạm vi |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **75 / 75** (300 giải thích lựa chọn) | Đầy đủ |
| Tổng tích lũy Reading đã enrich (6B.1 → 6B.6) | 70 (350 Q) | **85 (425 Q)** | Chính xác |
| Passages ngoài 85 passage đã enrich (4 Approved pending + 13 archived Part 5 + 22 reserve + 28 chưa phân loại) | 92 | **67** giữ nguyên 100% chưa chạm | Bảo toàn |
| `data/readings/reading-library.json` SHA-1 | `d55d538a430de44fddfa6ede87d3ca051ebe45aa` | `1c8ffcb6c1fd118d56ca730a9eff5ece466a2004` | Khớp `data/manifest.json` |
| `data/readings/reading-library.json` SHA-256 | `1ce9cc5a4e88365846b8c6dc46a4254f83e2b3d1bffaee695e7483b192364f93` | `8f352e21600628aa317ee7dfb5eb644224fa748920164cbc64063fca908ca0c5` | Xác minh |
| `data/readings` SHA-256 | `d617c6dcac4839fa77592603cca46c6f7e7bfbdf4a41abb54a412de334d6973e` | `3d3541392a4486f5211922a2b1cf898968e3f4f63a7ff5fcc288afacbec23030` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `0642996659f4774d89db0668373003b95cab2ac76ae1b9c8400d1905b997377b` | `85d4b43989024521cce915a470777d18294b5266c42b19d5c4094ee99e4962e4` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

### Phân rã tồn đọng `approved` / `verified` còn lại sau Batch 5 (4 passages)

| Trạng thái (`editorialStatus`) | Part 6 | Part 7 | Tổng | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| `approved` pending | 0 | 4 | **4** | Đúng 4 passage để dành cho batch cuối (`lr-part7-library-room-booking`, `lr-part7-warranty-claim-form`, `lr-part7-job-posting-supply-analyst`, `lr-part7-shuttle-schedule-notice`) |
| `verified` pending | 0 | 0 | **0** | Không còn passage `verified` chưa enrich |
| **Tổng pending** | **0** | **4** | **4** | Đã kiểm chứng tách riêng từng chỉ số và ID chính xác trong `test_phase6b6_reading_batch5.mjs` |

---

## 2. Danh sách 15 Passages Batch 5 (13 Single + 2 Double Part 7)

| # | ID | Nhóm | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `mega-part7-training-workshop` | Single | Part 7 | `approved` | B1 | HR & Training | Email | 5 |
| 2 | `lr-part7-utility-notice` | Single | Part 7 | `approved` | B1 | Facilities | Notice | 5 |
| 3 | `lr-part7-newsletter-awards` | Single | Part 7 | `approved` | B1 | HR & Events | Article | 5 |
| 4 | `lr-part7-product-recall` | Single | Part 7 | `approved` | B2 | Quality & Legal | Notice | 5 |
| 5 | `lr-part7-it-phishing` | Single | Part 7 | `approved` | B2 | Technology | Memo | 5 |
| 6 | `lr-part7-press-expansion` | Single | Part 7 | `approved` | B2 | Business & Manufacturing | Article | 5 |
| 7 | `lr-part7-training-feedback` | Single | Part 7 | `approved` | B1 | Education & HR | Email | 5 |
| 8 | `lr-part7-supplier-award` | Single | Part 7 | `approved` | B2 | Logistics & Business | Article | 5 |
| 9 | `lr-part7-warehouse-automation` | Single | Part 7 | `approved` | B2 | SHIPPING | Memo | 5 |
| 10 | `lr-part7-hotel-loyalty-update` | Single | Part 7 | `approved` | B1 | HOTEL | Notice | 5 |
| 11 | `lr-part7-clinic-telehealth` | Single | Part 7 | `approved` | B1 | HEALTHCARE | Announcement | 5 |
| 12 | `lr-part7-rail-maintenance` | Single | Part 7 | `approved` | B1 | TRANSPORT | Alert | 5 |
| 13 | `lr-part7-office-parking-permit` | Single | Part 7 | `approved` | B1 | FACILITY | Notice | 5 |
| 14 | `lr-part7-double-ad-and-review` | Double | Part 7 | `approved` | B2 | SHIPPING | Double Passage | 5 |
| 15 | `lr-part7-double-hotel-conference` | Double | Part 7 | `approved` | B2 | HOTEL | Double Passage | 5 |

---

## 3. Kiểm toán Ngữ nghĩa, Distractors & 24 Hoán vị

- **Single Passage (13 passages / 65 câu):** Trích dẫn trực tiếp chứng cứ từ văn bản gốc; giải thích rõ paraphrase (`notified` → thông báo, `reduced water pressure` → áp suất nước giảm, `reimbursed` → hoàn tiền theo hóa đơn, `mandatory` → bắt buộc, `exempt` → được miễn, `complimentary` → miễn phí, `temporary` → tạm thời); nêu rõ phép tính và mốc thời gian cụ thể (`8 hours + 2 hours = 10 hours` hoặc các khung giờ bảo trì/hạn đăng ký/chi phí).
- **Double Passage (2 passages / 10 câu):** Ghi rõ nguồn từ `Document 1` và/hoặc `Document 2`; chỉ rõ mối liên hệ tổng hợp chéo hai văn bản (quảng cáo dịch vụ giao hàng `SwiftShip` ở `Document 1` đối chiếu đánh giá thực tế của khách hàng ở `Document 2` trong `lr-part7-double-ad-and-review`; thông báo gói hội nghị khách sạn ở `Document 1` đối chiếu email đặt phòng/thay đổi yêu cầu ở `Document 2` trong `lr-part7-double-hotel-conference`).
- **Kết quả kiểm toán tự động:**
  - `0` boilerplate, `0` `singleAnswerReason` trùng lặp trong toàn bộ 425 câu đã enrich, `0` lỗi lộ chữ cái `A./B./C./D.`.
  - Chiều dài `singleAnswerReason`: `86–272` ký tự (`<= 1200`); `optionExplanations`: `53–199` ký tự (`<= 400`).
  - Mỗi câu có đúng 4 `optionExplanations` khớp thứ tự `choices` (1 `Đúng:` + 3 `Sai chi tiết/thời gian/đối tượng/phép tính/nguyên nhân/suy luận/không có trong bài:`).
  - **24 hoán vị:** `75 × 24 = 1.800` phép kiểm tra `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` đều khớp chính xác từng lựa chọn sau xáo trộn.

---

## 4. Tệp thay đổi & Kết quả E2E / Regression QA

- **Danh sách tệp thay đổi:**
  - `data/readings/reading-library.json`: chỉ thêm `singleAnswerReason` và `optionExplanations` cho đúng 15 passages (13 Single + 2 Double) / 75 câu hỏi Batch 5.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json` (`d55d538a...` → `1c8ffcb6...`).
  - `qa/test_phase6b6_reading_batch5.mjs`: bộ kiểm thử mới cho Phase 6B.6 (kiểm tra 13 Single + 2 Double, inventory `4` `approved` / `0` `verified` / `0` Part 6 / `4` Part 7 với đúng 4 ID chờ cuối cùng, `1.800` hoán vị và Playwright E2E).
  - `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs`, `qa/test_phase6b4_reading_batch3.mjs` & `qa/test_phase6b5_reading_batch4.mjs`: miễn trừ có kiểm soát 15 ID Batch 5 và đồng bộ kỳ vọng inventory sau Batch 5 (`85` enriched / `425` Q / `4` `approved` / `0` `verified` / `0` Part 6 / `4` Part 7).
  - `package.json`: thêm `node qa/test_phase6b6_reading_batch5.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`, `.github/workflows/qa.yml`: đồng bộ baseline SHA-256 của `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_6_READING_BATCH5_REPORT.md` & `.json`: báo cáo tổng kết Phase 6B.6.
  - *Không sửa runtime JS/CSS/HTML, `sw.js`, `CACHE_VERSION`, và không để lại thay đổi trong `qa/REPORT_LATEST.md` hoặc `qa/screenshots/`.*
- **Kết quả chạy kiểm thử:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`, 25 runtime files, 26 QA files, 5 core JSON): **PASS**.
  - `node qa/test_phase6b6_reading_batch5.mjs`: **PASS** (Playwright E2E trên `#/reading` `lr-part7-clinic-telehealth` và `lr-part7-double-hotel-conference`, `#/review` Review Bank với `reading:lr-part7-double-hotel-conference:q3`, và `#/mocktest` hoán vị `[2,0,3,1]` trên `lr-part7-double-ad-and-review`; `0` `pageerror`, `0` `console.error`).
  - **22 / 22** suite hồi quy còn lại (`test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1_reading_pilot`, `test_phase6b2_reading_batch1`, `test_phase6b3_reading_batch2`, `test_phase6b4_reading_batch3`, `test_phase6b5_reading_batch4`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`): **PASS**.
