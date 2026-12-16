# BÁO CÁO SỬA LỖI UX QUIZ NGỮ PHÁP P1-B (`#/grammar`)

- **Trạng thái nghiệm thu:** **`ACCEPTED_AUTOMATED_TESTED`**
- **Dữ liệu gốc (`data/grammar/lessons.json`):** Bảo toàn nguyên vẹn 100% (`SHA256: 3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d`, `154` bài × `5` câu = `770` câu).
- **Vấn đề gốc:**
  1. `renderGrammarQuiz` và `grammarDone` trong `assets/js/modules/content.js` cắt `.slice(0, 3)`, làm ẩn **308 câu hỏi Q4–Q5** trên cả 154 bài và chỉ chấm điểm trên 3 câu.
  2. `assets/css/components.css` thiếu CSS cho `.chip.ok` và `.chip.bad` (chỉ có rule cho `.qmap .chip`), khiến người học sau khi chọn đáp án trên `#/grammar` không thấy màu xanh/đỏ trực quan và cũng không thấy phần giải thích `q.explanation`.

---

## 1. Các thay đổi đã triển khai

1. **`assets/js/modules/content.js`** (`SHA256: 13a8feda99521af3eab1c5d54844f62bede2a765384e87a1f1bc794c04f2e060`)
   - Bổ sung helper `grammarLessonQuestions(l)` lọc các câu hỏi hợp lệ mà **không cắt `.slice(0, 3)`**, đọc nội dung linh hoạt theo `q.question || q.sentence || q.prompt || ''`.
   - Cập nhật `renderGrammarQuiz(l)`:
     - Hiển thị toàn bộ câu hỏi của bài (`5/5` câu đối với 154 bài trong `lessons.json`, hoặc `N/N` đối với bài ít hơn 5 câu).
     - Tuyệt đối không lộ đáp án hay giải thích trước khi người học chọn.
     - Ngay sau khi người học chọn đáp án cho câu `qi`: đánh dấu `.chip.ok` (xanh) cho đáp án đúng và `.chip.bad` (đỏ) nếu chọn sai, kèm huy hiệu `✓ Đúng` / `✕ Sai`, và hiển thị `formatExplanationHtml(q, {perm})` ngay dưới câu hỏi **chỉ khi `q.explanation` thực sự tồn tại** (không bịa giải thích giả khi dữ liệu trống).
   - Cập nhật `openGrammarModal`, `grammarAns`, và `grammarDone()` chấm điểm trên toàn bộ `qs.length` câu (lưu `{correct, total: qs.length}` vào `ctx.progress.grammarScore[id]`).

2. **`assets/css/components.css`** (`SHA256: d42be95c03f489a49800b70da78be6ea1d6fd78c058fb78dfbefe1e4f4b220d3`)
   - Bổ sung `.chip.ok` (`--ok-bg`, `--ok`) và `.chip.bad` (`--err-bg`, `--err`) kèm spacing cho phản hồi `.g-q-fb` / `.g-q-exp`, đồng thời giữ nguyên độ ưu tiên cao hơn cho `.qmap .chip.ok` / `.qmap .chip.bad`.

---

## 2. Kết quả kiểm thử tự động (`qa/test_p1b.mjs`)

Chạy thực tế qua Playwright (`node qa/test_p1b.mjs`, exit code `0`):

| Kịch bản kiểm thử | Mô tả & xác minh | Kết quả |
| :--- | :--- | :---: |
| `1_2_all_5_questions_no_pre_leak` | Bài ngữ pháp hiển thị đủ 5/5 câu (kể cả Q4–Q5 trước đây bị ẩn); chưa có `.chip.ok`, `.chip.bad` hoặc `.g-q-exp` trước khi chọn. | **PASS** |
| `3_right_feedback_and_exp` | Chọn đúng Q1 -> hiện `.chip.ok`, huy hiệu `✓ Đúng`, và giải thích `q.explanation` đúng nội dung. | **PASS** |
| `4_wrong_feedback_and_q4_exp` | Chọn sai trên Q4 (câu từng bị ẩn) -> nút chọn gắn `.chip.bad`, đáp án đúng gắn `.chip.ok`, hiện huy hiệu `✕ Sai` và giải thích Q4. | **PASS** |
| `5_score_4_of_5_persisted` | Trả lời 4 đúng / 1 sai, bấm `Đánh dấu đã học` -> lưu đúng `4/5` vào `grammarScore` và hiển thị bền vững qua reload. | **PASS** |
| `6_lt5_sentence_prompt_no_fake_exp` | Bài ít hơn 5 câu dùng hỗn hợp `sentence` và `prompt`, 1 câu rỗng `explanation` -> render đủ câu, không tự bịa giải thích khi `explanation` trống. | **PASS** |
| `7_responsive_390x844` | Kiểm tra `#/grammar` tại `390×844` -> `0px` tràn ngang, phản hồi & giải thích vừa khung màn hình. | **PASS** |
| `7_responsive_320x740` | Kiểm tra `#/grammar` tại `320×740` -> `0px` tràn ngang, mọi chip & card co giãn gọn. | **PASS** |
| `7_responsive_768x1024` | Kiểm tra `#/grammar` tại `768×1024` -> `0px` tràn ngang, bố cục 2 cột ổn định. | **PASS** |
