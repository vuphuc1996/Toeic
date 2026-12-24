# PHASE 6B.5 — BÁO CÁO READING ENRICHMENT BATCH 4

- **Ngày thực hiện:** `2026-12-24`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Batch 4: `360c61c76bbaa0568f8ffaa31ca861eaade6549b` · Batch 4 Implementation HEAD đã xác minh trên GitHub: `7ff4772ec1767db880b9cbb17934bb3b773d7721`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Phát hành của Implementation Batch 4 (`feat(reading): add reading batch 4 and update QA tests`):**
  - `COMMIT: COMMITTED` (`7ff4772ec1767db880b9cbb17934bb3b773d7721`)
  - `PUSH: PUSHED`
  - `CI_RUN: SUCCESS` (Actions run `51561139186`)
  - `QA_JOB: SUCCESS` (Job `159356393815`)
  - `DEPLOY_JOB: SUCCESS` (Job `159358801046`)
  - `DEPLOY_STATUS: DEPLOYED` (GitHub Pages deployment: `SUCCESS`, `DEPLOYED_SHA: 7ff4772ec1767db880b9cbb17934bb3b773d7721`, khớp chính xác `main` HEAD)
  - *Ghi chú lịch sử:* Trạng thái `NOT_COMMITTED` / `NOT_PUSHED` ban đầu trong bản báo cáo trước chỉ phản ánh môi trường sandbox tại thời điểm lập báo cáo, không phản ánh trạng thái GitHub sau khi commit `7ff4772ec1767db880b9cbb17934bb3b773d7721` được push và phát hành thành công (tách biệt với bước closeout tài liệu Phase 6B.5.1).

---

## 1. Baseline & Inventory sau Batch 4

| Chỉ số | Trước Batch 4 | Sau Batch 4 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage / câu hỏi Reading | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich trước Batch 4 (6B.1 + 6B.2 + 6B.3 + 6B.4) | 55 (275 Q) | **55 (275 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Batch 4 | 0 | **15** (8 Single + 7 Double Part 7, 15/15 `approved`) | Đúng phạm vi |
| Câu hỏi được enrich mới ở Batch 4 | 0 | **75 / 75** (40 Single + 35 Double) | Đúng phạm vi |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **75 / 75** (300 giải thích lựa chọn) | Đầy đủ |
| Tổng tích lũy Reading đã enrich (6B.1 → 6B.5) | 55 (275 Q) | **70 (350 Q)** | Chính xác |
| Passages ngoài 70 passage đã enrich (19 Approved pending + 13 archived Part 5 + 22 reserve + 28 chưa phân loại) | 107 | **92** giữ nguyên 100% chưa chạm | Bảo toàn |
| `data/readings/reading-library.json` SHA-1 | `52f301056d3aaf37ef356e5b1d8a556c4d4a78c2` | `d55d538a430de44fddfa6ede87d3ca051ebe45aa` | Khớp `data/manifest.json` |
| `data/readings/reading-library.json` SHA-256 | `e759e69a37298433926c4b4c673db341acf230a4291ce0d72dd67cecd5183c56` | `1ce9cc5a4e88365846b8c6dc46a4254f83e2b3d1bffaee695e7483b192364f93` | Xác minh |
| `data/readings` SHA-256 | `cc6fce66bd2e7ca8001c141f1559a73c020eeef5d2cfbd0358f2ddb482f490c4` | `d617c6dcac4839fa77592603cca46c6f7e7bfbdf4a41abb54a412de334d6973e` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `fb55e57ea2585154fc2460adb0745e4b8ae0e795beaea1ad306759dad036285b` | `0642996659f4774d89db0668373003b95cab2ac76ae1b9c8400d1905b997377b` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

### Phân rã tồn đọng `approved` / `verified` còn lại sau Batch 4 (19 passages)

| Trạng thái (`editorialStatus`) | Part 6 | Part 7 | Tổng | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| `approved` pending | 0 | 19 | **19** | Còn 19 Part 7 `approved` chưa enrich |
| `verified` pending | 0 | 0 | **0** | Không còn passage `verified` chưa enrich |
| **Tổng pending** | **0** | **19** | **19** | Đã kiểm chứng tách riêng từng chỉ số trong `test_phase6b5_reading_batch4.mjs` |

---

## 2. Danh sách 15 Passages Batch 4 (8 Single + 7 Double Part 7)

| # | ID | Nhóm | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `mega-part7-office-relocation` | Single | Part 7 | `approved` | B1 | Facilities & Operations | Notice | 5 |
| 2 | `mega-part7-hotel-conference` | Single | Part 7 | `approved` | B2 | Hospitality & Events | Email | 5 |
| 3 | `mega-part7-warranty-policy` | Single | Part 7 | `approved` | B1 | Customer Service | Policy | 5 |
| 4 | `mega-part7-warehouse-safety` | Single | Part 7 | `approved` | B2 | Logistics & Safety | Memo | 5 |
| 5 | `mega-part7-recruitment-ad` | Single | Part 7 | `approved` | B1 | HR & Careers | Advertisement | 5 |
| 6 | `mega-part7-airline-schedule` | Single | Part 7 | `approved` | B1 | Travel | Notice | 5 |
| 7 | `mega-part7-customer-survey` | Single | Part 7 | `approved` | B2 | Marketing & PR | Article | 5 |
| 8 | `mega-part7-library-membership` | Single | Part 7 | `approved` | B1 | Education & Services | Notice | 5 |
| 9 | `lr-part7-double-01` | Double | Part 7 | `approved` | B2 | Events & Hospitality | Double Passage (Email + Invoice) | 5 |
| 10 | `lr-part7-double-02` | Double | Part 7 | `approved` | B2 | Customer Service | Double Passage (Form + Email) | 5 |
| 11 | `lr-part7-double-04` | Double | Part 7 | `approved` | B2 | Real Estate | Double Passage (Notice + Email) | 5 |
| 12 | `lr-part7-double-06` | Double | Part 7 | `approved` | B2 | Travel & Hospitality | Double Passage (Confirmation + Email) | 5 |
| 13 | `lr-part7-double-07` | Double | Part 7 | `approved` | B1 | Events | Double Passage (Schedule + Email) | 5 |
| 14 | `lr-part7-double-maintenance-email` | Double | Part 7 | `approved` | B2 | FACILITY | Double Passage | 5 |
| 15 | `lr-part7-double-training-workshop` | Double | Part 7 | `approved` | B2 | EDUCATION | Double Passage | 5 |

---

## 3. Kiểm toán Ngữ nghĩa, Distractors & 24 Hoán vị

- **Single Passage (8 passages / 40 câu):** Nêu trực tiếp trích dẫn chứng cứ từ văn bản gốc; phân biệt thông tin nêu thẳng với paraphrase (`complimentary` → miễn phí, `so that fire sprinklers remain unobstructed` → không che chắn vòi phun chữa cháy, `an advantage but not mandatory` → hữu ích nhưng không bắt buộc); trình bày rõ phép tính (`18 + 6 = 24` suất ăn đặc biệt); gắn câu hỏi mục đích và quy trình với chi tiết thực tế từng tài liệu.
- **Double Passage (7 passages / 35 câu):** Chỉ rõ nguồn từ `Document 1` và/hoặc `Document 2`; phân biệt rành mạch dữ kiện nằm trong từng tài liệu đơn lẻ với câu tổng hợp chéo hai tài liệu (tính số bánh gà ban đầu `40 - 10 = 30` ở `lr-part7-double-01`, tiền thuê cũ `$1,450 - $50 = $1,400` ở `lr-part7-double-04`, giữ nguyên phòng `Room 205` cho CRM ở `lr-part7-double-07`, đấu nối ắc quy cho tầng 9 `Suite 904` nằm trong phạm vi `floors 1–12` ở `lr-part7-double-maintenance-email`, tổng học phí nhóm 4 người `4 × $240 = $960` và thời lượng `16,5 - 9 = 7,5` giờ ở `lr-part7-double-training-workshop`).
- **Kết quả kiểm toán tự động:**
  - `0` boilerplate, `0` `singleAnswerReason` trùng lặp trong toàn bộ 350 câu đã enrich, `0` lỗi lộ chữ cái `A./B./C./D.`.
  - Chiều dài `singleAnswerReason`: `84–267` ký tự (`<= 1200`); `optionExplanations`: `50–151` ký tự (`<= 400`).
  - Mỗi câu có đúng 4 `optionExplanations` khớp thứ tự `choices` (1 `Đúng:` + 3 `Sai chi tiết/thời gian/đối tượng/phép tính/nguyên nhân/suy luận/không có trong bài:`).
  - **24 hoán vị:** `75 × 24 = 1.800` phép kiểm tra `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` đều khớp chính xác từng lựa chọn sau xáo trộn.

---

## 4. Tệp thay đổi & Kết quả E2E / Regression QA

- **Danh sách tệp thay đổi:**
  - `data/readings/reading-library.json`: chỉ thêm `singleAnswerReason` và `optionExplanations` cho đúng 15 passages / 75 câu hỏi Batch 4.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json` (`52f30105...` → `d55d538a...`).
  - `qa/test_phase6b5_reading_batch4.mjs`: bộ kiểm thử mới cho Phase 6B.5 (kiểm tra 8 Single + 7 Double, inventory `19` `approved` / `0` `verified` / `0` Part 6 / `19` Part 7, `1.800` hoán vị và Playwright E2E).
  - `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs` & `qa/test_phase6b4_reading_batch3.mjs`: miễn trừ có kiểm soát 15 ID Batch 4 và đồng bộ kỳ vọng inventory sau Batch 4 (`70` enriched / `350` Q / `19` `approved` / `0` `verified` / `0` Part 6 / `19` Part 7).
  - `package.json`: thêm `node qa/test_phase6b5_reading_batch4.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`, `.github/workflows/qa.yml`: đồng bộ baseline SHA-256 của `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_5_READING_BATCH4_REPORT.md` & `.json`: báo cáo tổng kết Phase 6B.5.
  - *Không sửa runtime JS/CSS/HTML, `sw.js`, `CACHE_VERSION`, và không để lại thay đổi trong `qa/REPORT_LATEST.md` hoặc `qa/screenshots/`.*
- **Kết quả chạy kiểm thử:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`, 25 runtime files, 25 QA files, 5 core JSON): **PASS**.
  - `node qa/test_phase6b5_reading_batch4.mjs`: **PASS** (Playwright E2E trên `#/reading` `mega-part7-hotel-conference` và `lr-part7-double-01`, `#/review` Review Bank, và `#/mocktest` hoán vị `[2,0,3,1]` trên `lr-part7-double-training-workshop`; `0` `pageerror`, `0` `console.error`).
  - **21 / 21** suite hồi quy còn lại (`test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1_reading_pilot`, `test_phase6b2_reading_batch1`, `test_phase6b3_reading_batch2`, `test_phase6b4_reading_batch3`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`): **PASS**.
