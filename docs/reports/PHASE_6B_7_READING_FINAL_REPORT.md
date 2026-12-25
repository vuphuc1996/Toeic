# PHASE 6B.7 — BÁO CÁO READING FINAL ENRICHMENT & ĐÓNG PHASE 6B

- **Ngày thực hiện:** `2026-12-24`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Final Batch: `627b584638842d55fe958e0f1d1287d6d84d99bd` · Phase 6B.7 Implementation HEAD đã xác minh trên GitHub: `ff98d508de5f950f46b84c074412949f14cb8d7e`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Phát hành của Implementation Phase 6B.7 (`feat(reading): add final reading test suite and expand reading library`, parent `627b584638842d55fe958e0f1d1287d6d84d99bd`):**
  - `COMMIT: COMMITTED`
  - `COMMIT_SHA: ff98d508de5f950f46b84c074412949f14cb8d7e`
  - `PUSH: PUSHED`
  - `CI_RUN: SUCCESS` (`51698956607`)
  - `QA_JOB: SUCCESS` (`159815424959`)
  - `DEPLOY_JOB: SUCCESS` (`159817183585`)
  - `DEPLOY_STATUS: DEPLOYED`
  - `PAGES_DEPLOYMENT: SUCCESS`
  - `DEPLOYED_SHA: ff98d508de5f950f46b84c074412949f14cb8d7e`
  - *Ghi chú lịch sử:* Trạng thái `NOT_COMMITTED` / `NOT_PUSHED` ban đầu trong báo cáo chỉ phản ánh môi trường sandbox offline tại thời điểm tạo báo cáo, không phải trạng thái GitHub sau khi implementation commit `ff98d508de5f950f46b84c074412949f14cb8d7e` được commit, push, kiểm tra và deploy lên GitHub Pages (`EXPECTED_SHA` khớp `CURRENT_HEAD`).
- **Trạng thái Documentation Closeout Phase 6B.7.1 (tách biệt với implementation commit Phase 6B.7; sandbox hiện tại không có `.git`, `gh`, hay GitHub token):**
  - `COMMIT: NOT_COMMITTED`
  - `PUSH: NOT_PUSHED`
  - `CI_RUN: NOT_TRIGGERED`
  - `DEPLOY_STATUS: NOT_DEPLOYED`

---

## 1. Baseline & Inventory sau Final Batch (Đóng Phase 6B)

| Chỉ số | Trước Phase 6B.7 | Sau Phase 6B.7 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng Reading passages / questions | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` (77 + 12) | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich trước Phase 6B.7 (6B.1 → 6B.6) | 85 (425 Q) | **85 (425 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Phase 6B.7 (Final Batch) | 0 | **4** (4 Single Part 7, 4/4 `approved`) | Đúng phạm vi |
| Câu hỏi được enrich mới ở Phase 6B.7 | 0 | **20 / 20** | Đúng phạm vi |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **20 / 20** (80 giải thích lựa chọn) | Đầy đủ |
| **Tổng tích lũy Reading đã enrich (Phase 6B hoàn tất)** | 85 (425 Q) | **89 (445 Q)** | **100% `approved` + `verified` hoàn tất** |
| Approved pending | 4 | **0** | Hoàn tất |
| Verified pending | 0 | **0** | Hoàn tất |
| Part 6 pending | 0 | **0** | Hoàn tất |
| Approved Part 7 còn thiếu giải thích | 4 | **0** | Hoàn tất |
| Tồn đọng ngoài scope (giữ nguyên 100%) | 73 (365 Q) | **73 (365 Q)** | `13` archived Part 5 + `22` reserve + `10` internal-editorial-reviewed + `28` chưa phân loại |
| `data/readings/reading-library.json` SHA-1 | `1c8ffcb6c1fd118d56ca730a9eff5ece466a2004` | `6f0049875fcbd46b99a302808c407a185fde3eb1` | Khớp `data/manifest.json` |
| `data/readings/reading-library.json` SHA-256 | `8f352e21600628aa317ee7dfb5eb644224fa748920164cbc64063fca908ca0c5` | `cf6697d3e1f76ab02b24a507cdebc3557259ca222d42d0e6961c27c2ad2dad6f` | Xác minh |
| `data/readings` SHA-256 | `3d3541392a4486f5211922a2b1cf898968e3f4f63a7ff5fcc288afacbec23030` | `f6c0a017b68f4d85e62388049fb6189030ae59ae6d78301f710379bca1122970` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `85d4b43989024521cce915a470777d18294b5266c42b19d5c4094ee99e4962e4` | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

---

## 2. Danh sách 4 Passages Final Batch (20 Câu hỏi)

| # | ID | Tiêu đề | Nhóm | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `lr-part7-library-room-booking` | Guidelines: Central Business Library Study Pod Reservations | Single | Part 7 | `approved` | B1 | EDUCATION | Guidelines | 5 |
| 2 | `lr-part7-warranty-claim-form` | Customer Service: AeroPure Air Purifier Warranty Claim | Single | Part 7 | `approved` | B1 | CUSTOMER | Policy | 5 |
| 3 | `lr-part7-job-posting-supply-analyst` | Job Posting: Junior Supply Chain Analyst | Single | Part 7 | `approved` | B2 | CAREER | Job Posting | 5 |
| 4 | `lr-part7-shuttle-schedule-notice` | Commuter Notice: Airport Express Bus Route 10 | Single | Part 7 | `approved` | B1 | TRANSPORT | Notice | 5 |

---

## 3. Chi tiết Kiểm toán Nội dung & 480 Phép Hoán vị

- **`lr-part7-library-room-booking` (5 câu):** Trích dẫn trực tiếp sức chứa `'up to 4 people'`, thời lượng đặt `'for a maximum of two hours'`, thời hạn giữ chỗ 15 phút (trễ 20 phút nhường cho `'walk-in visitors'`), quy định đồ uống có nắp `'Covered beverages are welcome'` và địa điểm ăn nóng `'ground-floor café'`; phân biệt rõ số phòng (`8`), số người (`4`), số giờ (`2`), số phút (`15`) và bác bỏ chi tiết ngoài bài ($10 late fee, reading terrace, check-in desk).
- **`lr-part7-warranty-claim-form` (5 câu):** Dẫn chứng thời hạn `'two years from the original purchase date'`, linh kiện loại trừ `'Filters and outer grilles are wearable items and are not covered'`, hồ sơ email `'order receipt and a 10-second video'`, mốc `'within 48 hours'` cho nhãn vận chuyển và bên chi trả cước là AeroPure nhờ `'prepaid shipping label'`; tách bạch `48 hours` với `five business days` (gửi máy thay thế sau kiểm tra).
- **`lr-part7-job-posting-supply-analyst` (5 câu):** Trích dẫn nơi làm việc `'Hai Phong Port office'`, nhiệm vụ `'auditing carrier invoices'`, kinh nghiệm `'at least one year of experience with Excel pivot tables or SQL'`, ngôn ngữ bắt buộc `'Fluency in English and Vietnamese'` và hạn nộp `'by August 20'`; loại trừ địa điểm và ngôn ngữ không có trong bài.
- **`lr-part7-shuttle-schedule-notice` (5 câu):** Dẫn chứng chuyến sớm `'4:30 a.m. departure'`, giá vé khứ hồi `'$14 round-trip'` (so với một chiều `$8` và giá cộng lẻ `2 × $8 = $16`), tần suất `'every 20 minutes'` (phân biệt số tuyến `Route 10`), hình thức thanh toán thẻ không chạm hoặc `'MetroGo app'`, và vị trí để hành lý lớn `'lower luggage bay'`.
- **Kiểm toán tự động:**
  - Độ dài `singleAnswerReason`: `107–214` ký tự (đạt chuẩn `50–300` ký tự và `<= 1200`).
  - Độ dài `optionExplanations`: `58–138` ký tự (`<= 400`); đúng `80` giải thích lựa chọn (`20` `Đúng:` + `60` `Sai ...:`) khớp chính xác thứ tự `choices`.
  - `0` boilerplate, `0` `singleAnswerReason` trùng lặp trên toàn bộ `445` câu đã enrich, `0` rò rỉ ký hiệu `A./B./C./D.`.
  - **480 phép hoán vị (`20 × 24`):** `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` khớp 100% nhãn lựa chọn ở mọi hoán vị.

---

## 4. Tổng hợp Đóng Phase 6B Reading (6B.1 → 6B.7)

| Đợt | Phạm vi | Passages | Questions | Commit / Trạng thái Phát hành |
| :--- | :--- | :---: | :---: | :--- |
| **Phase 6B.1 (Pilot)** | 5 Part 6 + 5 Part 7 | 10 | 50 | `d4625efdd413f685a018d6ad10eb9357d910d752` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.2 (Batch 1)** | 5 Part 6 + 10 Part 7 | 15 | 75 | `1b87c09ab23885eae2bff686f48a03383c9a3204` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.3 (Batch 2)** | 5 Part 6 + 10 Part 7 (1 `verified` + 9 `approved`) | 15 | 75 | `91e0764dfdff6010412104f5ea26ac249737c474` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.4 (Batch 3)** | 5 Part 6 + 10 Part 7 | 15 | 75 | `1252adf2cf01c551c2788ff3b9cd1c55a7f3da37` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.5 (Batch 4)** | 8 Single + 7 Double Part 7 | 15 | 75 | `7ff4772ec1767db880b9cbb17934bb3b773d7721` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.6 (Batch 5)** | 13 Single + 2 Double Part 7 (closeout `6B.6.1`: `627b5846...`) | 15 | 75 | `07984b79b4c0286929f53000909cd240c9a3ae6c` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Phase 6B.7 (Final Batch)** | 4 Single Part 7 (closeout `6B.7.1`: `NOT_COMMITTED` trong sandbox) | 4 | 20 | `ff98d508de5f950f46b84c074412949f14cb8d7e` — COMMITTED / PUSHED / CI & Pages SUCCESS |
| **Tổng Phase 6B Reading** | **Toàn bộ `approved` + `verified` (`77` + `12`)** | **89** | **445** | **Đóng Phase 6B Reading (`0` pending)** |

- **Tồn đọng ngoài scope (giữ nguyên, không tự ý xử lý):** `73` passages (`365` câu hỏi) không thuộc nhóm `approved`/`verified`, gồm `13` `archived-reading-part5`, `22` `reserve-pending-independent-review`, `10` `internal-editorial-reviewed`, và `28` chưa gán `editorialStatus`. Không bắt đầu **Phase 6C Listening**.

---

## 5. Danh sách Tệp thay đổi & Kết quả Kiểm thử

- **Tệp thay đổi:**
  - `data/readings/reading-library.json`: chỉ thêm `singleAnswerReason` và `optionExplanations` cho đúng 4 Single passages / 20 câu hỏi Final Batch.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json` (`1c8ffcb6...` → `6f004987...`).
  - `qa/test_phase6b7_reading_final.mjs`: test mới kiểm tra 4 Single passages / 20 câu / 80 giải thích lựa chọn, `480` hoán vị, inventory `89` enriched / `445` Q / `0` pending, và Playwright E2E (`#/reading`, `#/review`, `#/mocktest`).
  - `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs`, `qa/test_phase6b4_reading_batch3.mjs`, `qa/test_phase6b5_reading_batch4.mjs`, `qa/test_phase6b6_reading_batch5.mjs`: miễn trừ có kiểm soát 4 ID Final Batch và đồng bộ kỳ vọng inventory toàn cục (`89` enriched / `445` Q / `0` pending) trong khi giữ nguyên kiểm tra lịch sử của từng batch.
  - `package.json`: thêm `node qa/test_phase6b7_reading_final.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`, `.github/workflows/qa.yml`: đồng bộ baseline SHA-256 của `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_6_READING_BATCH5_REPORT.md` & `.json`: cập nhật trạng thái closeout Phase 6B.6.1 đã xác minh trên GitHub (`627b584638842d55fe958e0f1d1287d6d84d99bd`, Actions run `51570548710`, QA `159387941125`, Deploy `159390396624`, Pages `SUCCESS`).
  - `docs/reports/PHASE_6B_7_READING_FINAL_REPORT.md` & `.json`: báo cáo kết thúc Phase 6B.7 và tổng kết đóng Phase 6B Reading.
  - *Không sửa runtime JS/CSS/HTML, `sw.js`, `CACHE_VERSION`, Listening, Part 5, Grammar, Vocabulary, hoặc branch `candidate`.*
- **Kết quả kiểm thử thực tế:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`, 25 runtime files, 27 QA files, 5 core JSON): **PASS**.
  - `node qa/test_phase6b7_reading_final.mjs`: **PASS** (Playwright E2E trên `#/reading` `lr-part7-library-room-booking` và `lr-part7-shuttle-schedule-notice`, `#/review` với `reading:lr-part7-library-room-booking:q2`, `#/mocktest` hoán vị `[2,0,3,1]` trên `lr-part7-warranty-claim-form`; `0` `pageerror`, `0` `console.error`).
  - **23 / 23** suite hồi quy đã thực thi (`test_grammar_shuffle_explanations`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_phase5_vocabulary`, `test_phase6a_part5`, `test_phase6b1_reading_pilot`, `test_phase6b2_reading_batch1`, `test_phase6b3_reading_batch2`, `test_phase6b4_reading_batch3`, `test_phase6b5_reading_batch4`, `test_phase6b6_reading_batch5`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_flashcard_learning_flow`, `test_srs_classification`, `test_global_loading_and_interaction_lock`, `test_hardening_phase`): **PASS**. (*Ghi chú: Không chạy `qa/run_qa.mjs` để giữ nguyên `qa/REPORT_LATEST.md` và `qa/screenshots/`.*).
