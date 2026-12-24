# PHASE 6B.1 — BÁO CÁO PILOT BỔ SUNG GIẢI THÍCH READING

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch làm việc:** `main`
  - Baseline trước Phase 6B.1: `3195a18c8665b7dee89e787ca20d6011cfd6a15b`
  - Commit Phase 6B.1 đã xác minh trên remote `main`: `d4625efdd413f685a018d6ad10eb9357d910d752` (`feat(reading): add reading pilot tests and update question explanations`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái phát hành & GitHub CI (`d4625efdd413f685a018d6ad10eb9357d910d752`):**
  - `COMMIT: COMMITTED`
  - `COMMIT_SHA: d4625efdd413f685a018d6ad10eb9357d910d752`
  - `PUSH: PUSHED`
  - `CI_RUN_51500880748: SUCCESS`
  - `QA_JOB_159158926503: SUCCESS`
  - `DEPLOY_JOB_159161018533: SUCCESS`
  - `RELEASE_STATUS: COMPLETE_AND_DEPLOYED`
  - *Xác minh phát hành:* Commit `d4625efdd413f685a018d6ad10eb9357d910d752` là phiên bản đã được GitHub Actions Run `51500880748` xác minh đầy đủ và deploy lên GitHub Pages (`deployment #8810751347`, `state: success`, `https://vuphuc1996.github.io/Toeic/`).

---

## 1. Baseline & Phạm vi Pilot đã xác minh

| Chỉ số | Trước Pilot | Sau Pilot | Kết quả |
| :--- | :---: | :---: | :---: |
| Tổng số passage trong `data/readings/reading-library.json` | 162 | **162** | Bảo toàn |
| Tổng số câu hỏi | 810 | **810** | Bảo toàn |
| Part 6 / Part 7 / Part 5 (archived) | 28 (140 Q) / 121 (605 Q) / 13 (65 Q) | **28 / 121 / 13** | Bảo toàn |
| Số passage được enrich trong Pilot | 0 | **10** (5 Part 6 + 5 Part 7) | Đúng giới hạn |
| Số câu hỏi được enrich | 0 | **50 / 50** (25 Part 6 + 25 Part 7) | Đúng giới hạn `<= 50` |
| Passages Part 6/7 không thuộc pilot | 139 (695 Q) | **139 (695 Q)** giữ nguyên 100% | Bảo toàn |
| Passages `archived-reading-part5` / `reserve` / thiếu status | 13 / 22 / 28 | **0** mục bị chọn vào pilot | Tuân thủ |
| `data/readings/reading-library.json` SHA-1 | `738f10c92de454b5c973b347453a494fa67fde57` | `1671168907277e6f4f908e0d6d006fccdd91007e` | Khớp `data/manifest.json` |
| `data/readings` SHA-256 | `7189ef7fcc6dc7c90341c471c10a68f0e12f1b2f069f7540c77887b1da7ed7c0` | `44d73854d94b9fdcbb706ab76efc81cdbe6c37f1dc3e94fd5bd669a7d5ad0945` | Đã cập nhật baseline |
| `data/` SHA-256 (89 tệp) | `5a25944d0d3971a11bf2ef6130a7ba3261ecc86c5d571badc85fb4dee1581df4` | `96f592147d9da098486521c8effd1e6fc2ebcc5ef54a436773965eb8e1c91745` | Đã cập nhật baseline |
| 9 thư mục dữ liệu/âm thanh bảo vệ khác | Khớp baseline | **9 / 9** giữ nguyên 100% SHA-256 | Bảo toàn |

---

## 2. Danh sách 10 Passages Pilot (5 Part 6 + 5 Part 7)

Tất cả 10 passages đều thuộc tập `verified` hoặc `approved`, không có lỗi rò rỉ đáp án trong đoạn văn, và phủ đủ dải trình độ A2–C1 cùng nhiều dạng văn bản TOEIC:

| # | ID | Part | Trạng thái | Level | Chủ đề | Dạng tài liệu | Số câu |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| 1 | `lr-part6-550-01` | Part 6 | `verified` | B1 | OFFICE | Notice | 5 |
| 2 | `lr-part6-550-02` | Part 6 | `verified` | B1 | CUSTOMER | Email | 5 |
| 3 | `lr-part6-cafeteria-menu` | Part 6 | `approved` | A2 | FOOD | Announcement | 5 |
| 4 | `lr-part6-invoice-clarification` | Part 6 | `approved` | B2 | FINANCE | Email | 5 |
| 5 | `lr-part6-policy-remote-stipend` | Part 6 | `approved` | B2 | HR | Policy | 5 |
| 6 | `lr-part7-550-01` | Part 7 | `verified` | B1 | QUALITY | Email | 5 |
| 7 | `lr-part7-550-06` | Part 7 | `verified` | B2 | CAREER | Double Passage | 5 |
| 8 | `lr-part7-museum-schedule` | Part 7 | `approved` | A2 | Events & Tourism | Schedule | 5 |
| 9 | `lr-part7-chat-booth-setup` | Part 7 | `approved` | B1 | EVENT | Chat Chain | 5 |
| 10 | `lr-part7-triple-office-catering` | Part 7 | `approved` | C1 | FOOD | Triple Passage | 5 |

---

## 3. Tóm tắt Enrich 50 câu hỏi & Kiểm toán ngữ nghĩa

- **Phạm vi trường thay đổi:** Chỉ bổ sung đúng 2 trường `singleAnswerReason` và `optionExplanations` (mảng 4 phần tử tương ứng đúng chỉ số `0..3` của `choices`) cho 50 câu thuộc 10 passage pilot.
- **Bảo toàn dữ liệu gốc:** Giữ nguyên toàn bộ `passage`, `documents`, `question`, `prompt`, `choices`, `answerIndex`, `id`, `choiceIds`, `explanation`, `translation`, `vocabulary`, `tips`, `wordCount`, `editorialStatus`, `contentSource`, `editorialBatch`, `contentBatch`.
- **Tiêu chuẩn sư phạm & chống xáo trộn:**
  - **Part 6 (25 câu):** Giải thích theo cấu trúc cú pháp quanh chỗ trống (`be informed that`, `will be temporarily paused`, `apologize for any inconvenience`, `out of stock`, `roll over into`), liên kết mạch văn cho câu chèn đoạn (`[3]` ở `lr-part6-550-01`, `[2]` ở `lr-part6-550-02`), và phân tích lỗi cụ thể của từng phương án nhiễu.
  - **Part 7 (25 câu):** Trích dẫn bằng chứng văn bản cụ thể; phân biệt rõ câu hỏi chi tiết trực tiếp, diễn đạt lại (`isn't live` → `has no power`), tính toán giá vé (`$12 + $6 = $18`), và đối chiếu liên văn bản (`Document 1` + `Document 2` ở `lr-part7-550-06`; `Document 1` + `Document 2` + `Document 3` ở `lr-part7-triple-office-catering`).
  - **Kiểm toán độc lập:** `0` câu sáo rỗng, `0` câu lộ chữ cái `A./B./C./D.`, độ dài tối đa `singleAnswerReason = 223` ký tự (< `1200`) và `optionExplanations = 156` ký tự (< `400`), đảm bảo không bị cắt ngắn khi lưu vào `questionReviewBank`.
  - **Kiểm tra 24 hoán vị:** `50 × 24 = 1.200` phép kiểm thử `formatExplanationHtml(..., { perm, dedupeLetterLines: true })` khớp 100% nhãn lựa chọn sau khi xáo trộn.

---

## 4. Kiểm tra Runtime & Bản vá tối thiểu

Qua kiểm tra thực tế luồng chạy của 3 màn hình:

1. **Mock Test (`assets/js/modules/learn.js:1932, 2211-2214`):** Đã hỗ trợ sẵn `dedupeLetterLines: true` và truyền `singleAnswerReason` + `choiceExplanations` vào Review Bank.
2. **Review Bank (`assets/js/modules/learn.js:1313` & `assets/js/modules/review-bank.js:73, 85-86`):** Đã hỗ trợ hiển thị và lưu trữ đầy đủ cả `singleAnswerReason` và `choiceExplanations` (`optionExplanations`).
3. **Reading (`assets/js/modules/content.js:1127, 1199`) — phát hiện & đã vá tối thiểu:**
   - `readingQ()` trước đây thiếu `dedupeLetterLines: true`, khiến `#/reading` bỏ qua `singleAnswerReason` ngay cả khi câu đã có đủ 4 `optionExplanations`. Đã thêm `dedupeLetterLines: true` (chỉ tác động các câu có đủ 4 `optionExplanations`, giữ nguyên hành vi 139 passage còn lại).
   - `readingConfirm()` trước đây thiếu `singleAnswerReason` và `choiceExplanations` khi gọi `recordQuestionReview(...)`. Đã bổ sung 2 trường này đồng bộ với Mock Test để người học ôn lại trong `#/review` xem được đầy đủ giải thích.

---

## 5. Kết quả Kiểm thử & Bảo toàn Hệ thống

- `npm run build` (Node `--check` toàn bộ JS): **PASS**
- `npm run lint` (`qa/lint.mjs` — 25 runtime files, 21 QA files, 5 core JSON): **PASS (`0 warnings, 0 errors`)**
- `node qa/test_phase6b1_reading_pilot.mjs`: **PASS**
  - Xác thực `162` passages / `810` câu, chỉ đúng `10` passage (`50` câu) có `singleAnswerReason` & `optionExplanations`, `139` passage Part 6/7 còn lại và `13` passage Part 5 lưu trữ không thay đổi.
  - Playwright E2E trên `#/reading` (Part 6 `lr-part6-550-01` & Part 7 Triple Passage `lr-part7-triple-office-catering`), `#/review`, và `#/mocktest`: hiển thị đủ 4 dòng giải thích `.exp-line .sm.mut`, `.exp-detail` có `singleAnswerReason`, `questionReviewBank` lưu đủ dữ liệu, `0` `pageerror`.
- **Kiểm thử hồi quy & đồng bộ hash CI:**
  - Đã cập nhật hash `data/readings` / `data/` tương ứng trong `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_hardening_phase.mjs`, `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, và `.github/workflows/qa.yml`. Không chỉnh sửa `sw.js` hay `CACHE_VERSION`.
  - Đã chạy PASS **18 / 18** script kiểm thử: `test_phase6b1_reading_pilot`, `test_phase6a_part5`, `test_phase5_vocabulary`, `test_phase4a_grammar_srs`, `test_phase4b_grammar_expansion`, `test_data_cache_update`, `test_storage_integrity`, `test_p0`, `test_p1a`, `test_p1b`, `test_srs_classification`, `test_flashcard_learning_flow`, `test_hardening_phase`, `test_grammar_shuffle_explanations`, `test_finalization`, `test_quality_corrections`, `test_master_task`, `test_global_loading_and_interaction_lock`.

---

## 6. Xác nhận Phát hành & Đóng Phase 6B.1 (Phase 6B.1.1)

- Commit `d4625efdd413f685a018d6ad10eb9357d910d752` (parent `3195a18c8665b7dee89e787ca20d6011cfd6a15b`) đã được push lên `main` và xác minh toàn bộ bởi GitHub Actions Run `51500880748`:
  - `QA_JOB_159158926503` (`Syntax, Lint & Playwright QA`): `SUCCESS`
  - `DEPLOY_JOB_159161018533` (`Deploy Verified Build to GitHub Pages`): `SUCCESS`
  - GitHub Pages deployment `8810751347` khớp SHA `d4625efdd413f685a018d6ad10eb9357d910d752` (`state: success`, URL `https://vuphuc1996.github.io/Toeic/`).
- Branch `candidate` giữ nguyên tại `120259d96773bca267c0f9e918e4c398a45f14ba`.
- Mọi dữ liệu (`data/**`, `data/manifest.json`), runtime JS/CSS/HTML, test và workflow giữ nguyên trạng thái đã được xác minh trong commit `d4625efdd413f685a018d6ad10eb9357d910d752`.

