# PHASE 6B.2 — BÁO CÁO READING ENRICHMENT BATCH 1

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main` (Baseline trước Batch 1: `84985fdca72bb961a2ac4787c4f0ed184bd48d50` · Batch 1 remote HEAD đã xác minh: `1b87c09ab23885eae2bff686f48a03383c9a3204`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái Git & Phát hành đã xác minh trên GitHub (Phase 6B.2.1 Closeout):**
  - `COMMIT: COMMITTED`
  - `COMMIT_SHA: 1b87c09ab23885eae2bff686f48a03383c9a3204`
  - `PUSH: PUSHED`
  - `CI_RUN_51529928963: SUCCESS`
  - `QA_JOB_159253582849: SUCCESS`
  - `DEPLOY_JOB_159255609445: SUCCESS`
  - `RELEASE_STATUS: COMPLETE_AND_DEPLOYED` (GitHub Pages đã xác nhận triển khai đúng SHA `1b87c09ab23885eae2bff686f48a03383c9a3204`)

---

## 1. Baseline & Phạm vi Batch 1

| Chỉ số | Trước Batch 1 | Sau Batch 1 | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage / câu hỏi Reading | 162 / 810 | **162 / 810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 / 121 / 13 | **28 / 121 / 13** | Bảo toàn |
| Tổng passage `approved` + `verified` | 89 | **89** | Không đổi `editorialStatus` |
| Passages đã enrich ở Phase 6B.1 | 10 (50 Q) | **10 (50 Q)** giữ nguyên 100% | Bảo toàn |
| Passages được enrich mới ở Batch 1 | 0 | **15** (5 Part 6 + 10 Part 7) | Đúng giới hạn |
| Câu hỏi được enrich mới ở Batch 1 | 0 | **75 / 75** (25 Part 6 + 50 Part 7) | Đúng giới hạn `<= 75` |
| Số `singleAnswerReason` / bộ `optionExplanations` thêm mới | 0 / 0 | **75 / 75** (300 giải thích lựa chọn) | Đầy đủ |
| Passages `approved`/`verified` còn lại chưa enrich | 79 | **64** (`63 approved` + `1 verified`: `lr-part7-550-05`) | Chính xác |
| Passages ngoài pilot & ngoài Batch 1 (Part 6/7 + archived Part 5) | 137 | **137** giữ nguyên 100% | Bảo toàn |
| `data/readings/reading-library.json` SHA-1 | `1671168907277e6f4f908e0d6d006fccdd91007e` | `2e105ee830b0f0d131e0b1f26b008b815087294c` | Khớp `data/manifest.json` |
| `data/readings` SHA-256 | `44d73854d94b9fdcbb706ab76efc81cdbe6c37f1dc3e94fd5bd669a7d5ad0945` | `f73aa6c3be649541d5d2e45a0f5270bdd34b6bd767ae33be62cfa808f6030e27` | Đã đồng bộ |
| `data/` SHA-256 (89 tệp) | `96f592147d9da098486521c8effd1e6fc2ebcc5ef54a436773965eb8e1c91745` | `9facb4a66245d0aaf06608539bf3fb403ba4b1982b447f2905b9ec1cd84c2708` | Đã đồng bộ |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

### Phân rã tồn đọng `approved` / `verified` chưa enrich (64 passages)

| Trạng thái (`editorialStatus`) | Part 6 | Part 7 | Tổng | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| `approved` pending | 10 | 53 | **63** | Chưa có `singleAnswerReason` & `optionExplanations` |
| `verified` pending | 0 | 1 | **1** | Duy nhất `lr-part7-550-05` (giữ nguyên `verified`, chưa enrich trong 6B.2.1) |
| **Tổng pending** | **10** | **54** | **64** | Loại trừ đúng 25 passages đã enrich (10 pilot 6B.1 + 15 Batch 1 6B.2) |

---

## 2. Danh sách 15 Passages Batch 1 (5 Part 6 + 10 Part 7)

| # | ID | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `lr-part6-550-03` | Part 6 | `verified` | B1 | HR | Memo | 5 |
| 2 | `lr-part6-550-04` | Part 6 | `verified` | B1 | HOTEL | Advertisement | 5 |
| 3 | `lr-part6-software-renewal` | Part 6 | `approved` | B2 | TECHNOLOGY | Email | 5 |
| 4 | `lr-part6-bank-card-security` | Part 6 | `approved` | B2 | BANKING | Letter | 5 |
| 5 | `lr-part6-warehouse-inventory-email` | Part 6 | `approved` | B2 | SHIPPING | Email | 5 |
| 6 | `lr-part7-550-02` | Part 7 | `verified` | B1 | MARKETING | Notice | 5 |
| 7 | `lr-part7-550-03` | Part 7 | `verified` | B1 | FINANCE | Invoice | 5 |
| 8 | `lr-part7-550-04` | Part 7 | `verified` | B1 | EVENT | Text Message | 5 |
| 9 | `lr-part7-550-07` | Part 7 | `verified` | B1 | FOOD | Double Passage | 5 |
| 10 | `lr-part7-550-08` | Part 7 | `verified` | B2 | CUSTOMER | Article | 5 |
| 11 | `lr-part7-gym-promo` | Part 7 | `approved` | A2 | Health & HR | Advertisement | 5 |
| 12 | `lr-part7-article-solar-factory` | Part 7 | `approved` | B2 | ENVIRONMENT | Article | 5 |
| 13 | `lr-part7-product-manual-printer` | Part 7 | `approved` | B2 | TECHNOLOGY | Manual | 5 |
| 14 | `lr-part7-double-travel-itinerary` | Part 7 | `approved` | B2 | TRAVEL | Double Passage | 5 |
| 15 | `lr-part7-triple-conference-refund` | Part 7 | `approved` | C1 | EVENT | Triple Passage | 5 |

---

## 3. Kiểm toán Ngữ nghĩa & Kiểm tra 24 Hoán vị

- **Part 6 (25 câu):** Phân tích cú pháp trực tiếp quanh chỗ trống (`within + khoảng thời lượng`, `are asked to + V0`, `make + O + Adj`, `can + V0`, `complimentary + N`, `inactive until + mệnh đề`, `giving` rút gọn mệnh đề kết quả, `by + V-ing`, `in case` vs `should`/`whether`), giải thích mạch liên kết câu trước–sau cho các câu chèn (`[2]` ở `lr-part6-550-03`, `[3]` ở `lr-part6-550-04`), và phân tích lỗi riêng cho 100% phương án nhiễu.
- **Part 7 (50 câu):** Trích dẫn trực tiếp văn bản gốc; giải thích paraphrase (`zero enrollment fee` → `$0`, `in under three years` → `Less than three years`, `complimentary` → `It is free`, `tear sensors` → `damage internal sensors`); trình bày phép tính cụ thể (`30 × $19 = $570`, lùi 48 giờ từ `Oct 24 12:00 P.M.` → `Oct 22 12:00 P.M.`); và chỉ rõ tài liệu đối chiếu cho Double/Triple Passage (`Document 1` + `Document 2` ở `lr-part7-550-07` và `lr-part7-double-travel-itinerary`; `Document 1` + `Document 2` + `Document 3` ở `lr-part7-triple-conference-refund`).
- **Kết quả kiểm toán tự động:**
  - `0` câu giải thích sáo rỗng, `0` câu trùng lặp, `0` lỗi lộ chữ cái `A./B./C./D.`.
  - Độ dài tối đa: `singleAnswerReason = 284` ký tự (< `1200`), `optionExplanations = 181` ký tự (< `400`).
  - **24 hoán vị:** `75 × 24 = 1.800` phép thử `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` đều gắn đúng từng lựa chọn sau khi xáo trộn.

---

## 4. Tệp đã chỉnh sửa & Kiểm thử E2E / Regression QA

- **Danh sách tệp thay đổi:**
  - `data/readings/reading-library.json`: thêm `singleAnswerReason` và `optionExplanations` cho 15 passages (75 câu hỏi) Batch 1.
  - `data/manifest.json`: cập nhật SHA-1 của `data/readings/reading-library.json`.
  - `qa/test_phase6b2_reading_batch1.mjs`: bộ kiểm thử Phase 6B.2 (bổ sung assertion phân rã tồn đọng 63 `approved` + 1 `verified` `lr-part7-550-05` trong Phase 6B.2.1).
  - `qa/test_phase6b1_reading_pilot.mjs`: miễn trừ có kiểm soát 15 ID Batch 1 trong kiểm tra non-pilot.
  - `package.json`: bổ sung `node qa/test_phase6b2_reading_batch1.mjs` vào `scripts.qa`.
  - `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_hardening_phase.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `.github/workflows/qa.yml`: đồng bộ hash `data/readings` / `data/`.
  - `docs/reports/PHASE_6B_2_READING_BATCH1_REPORT.md` & `.json`: báo cáo kết quả Batch 1 và hiệu đính tồn kho Phase 6B.2.1.
  - *Không sửa `data/readings/reading-library.json`, `data/manifest.json`, runtime JS/CSS/HTML trong đợt closeout 6B.2.1 và không phát hiện lỗi runtime mới.*
- **Kết quả chạy kiểm thử:**
  - `npm run build` & `npm run lint` (`0 warnings, 0 errors`): **PASS**.
  - `node qa/test_phase6b2_reading_batch1.mjs`: **PASS** (Playwright E2E trên `#/reading` Part 6 `lr-part6-550-03` & Part 7 Triple Passage `lr-part7-triple-conference-refund`, `#/review` Review Bank, và `#/mocktest` renderer; `0` `pageerror`).
  - **18 / 18** suite hồi quy còn lại (`test_phase6b1_reading_pilot`, `test_phase6a_part5`, `test_phase5_vocabulary`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_srs_classification`, `test_flashcard_learning_flow`, `test_hardening_phase`, `test_grammar_shuffle_explanations`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_global_loading_and_interaction_lock`): **PASS**.
  - Không ghi đè hay để lại artifact tự động trong `qa/REPORT_LATEST.md` hoặc `qa/screenshots/`.
