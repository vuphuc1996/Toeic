# Báo cáo Triển khai: Flashcards 10 Từ & Bài Kiểm tra Ghi nhớ Chủ động

- **Repository / Branch mục tiêu:** `https://github.com/vuphuc1996/Toeic` · branch `candidate` (working copy `/app/applet`, không có `.git`)
- **Trạng thái nghiệm thu:** Đã triển khai và kiểm thử E2E PASS (`qa/run_qa.mjs`, `qa/test_master_task.mjs`)

---

## 1. Kiến trúc phiên 2 giai đoạn (`assets/js/modules/learn.js`)

Phiên Flashcards vẫn giữ nguyên chuẩn **đúng 10 từ mỗi phiên**, nhưng thay vì kết thúc ngay sau thẻ thứ 10, người học chuyển liền sang giai đoạn kiểm tra truy xuất trí nhớ 10 câu (`f.phase = 'cards' → 'quiz' → 'done'`):

1. **Giai đoạn 1 — Xem 10 thẻ Flashcards (`f.phase === 'cards'`):**
   - Giữ nguyên nút `fstart`, `flip`, `fnext`, bộ đếm `Thẻ X / 10`, phát âm từ (`speak`), nghĩa tiếng Việt, định nghĩa tiếng Anh, ví dụ song ngữ và mẹo ghi nhớ.
   - Bấm hoàn thành thẻ 10 tự động dựng `f.quiz` gồm 10 câu kiểm tra cho đúng 10 từ vừa xem (`buildFlashcardQuiz`), giữ trạng thái phiên là `ACTIVE`.

2. **Giai đoạn 2 — Bài kiểm tra 10 câu (`f.phase === 'quiz'`):**
   - **Mode A (`abcd`):** Hỏi 3 chiều (`en2vi`, `vi2en`, `def2en`) kèm 3 phương án nhiễu thông minh từ `vocabPool()` ưu tiên cùng loại từ (`pos`) / trình độ (`cefr`), loại trùng tuyệt đối theo text chuẩn hóa, và hoán vị thứ tự A/B/C/D một lần duy nhất rồi lưu vào session (`item.perm`).
   - **Mode B (`fill`):** Áp dụng cho từ có `>= 4` chữ cái (~40% câu trong phiên, tối thiểu 3 câu nếu kho có đủ từ `>= 4` ký tự). Hàm `buildFillMask()` giữ lại khoảng 20–30% chữ cái gợi ý phân bố đều, bảo toàn khoảng trắng, dấu gạch nối (`-`) và dấu nháy (`'`), kèm nút nghe phát âm (`Nghe từ`) và chuẩn hóa khi chấm (`normFill`: cắt khoảng trắng đầu/cuối, gộp đa khoảng trắng, không phân biệt hoa/thường). Có phím tắt `Enter` để nộp bài nhanh (`screens.js`).

3. **Cơ chế Sai bắt buộc làm lại (`Wrong-Must-Retry`):**
   - Câu trả lời sai ở lần 1 được đánh dấu `wrongInSession = true`, ghi vào `questionReviewBank` và chèn lại vào hàng đợi (`q.queue.splice(cursor + 3, 0, itemIdx)`).
   - Phiên không cho phép chuyển sang `COMPLETED` cho tới khi toàn bộ câu sai đã được người học trả lời đúng lại.
   - Sau khi qua hết hàng đợi, `recordAnswer(ctx.progress, item.wordId, item.wrongInSession ? 0 : 2)` cập nhật SRS: từ từng sai giữ/lùi box (`0`) để hẹn ôn sớm, còn từ đúng ngay lần đầu tăng bậc giãn ngày (`[0, 1, 3, 7, 14, 30, 60]` ngày).

4. **Thẻ Tổng kết sau phiên (`renderSummaryCardHtml`):**
   - Hiển thị tách bạch: **Tổng mục kiểm tra (`10`)**, **Tổng lượt trả lời**, **Đúng ngay lần 1**, **Sai ở lần 1**, **Đã làm lại & sửa đúng (`recovered`)**, **Tỉ lệ chính xác lần 1 (%)**, **Tỉ lệ phục hồi (%)**, **Số mục đến hạn tiếp theo** và danh sách từ yếu vừa sai.
   - Tách biệt hoàn toàn `firstRight` khỏi `recovered` — câu sai làm lại đúng **không** được cộng gộp vào số đúng lần đầu.

## 2. Kết quả kiểm thử thực tế

- `qa/run_qa.mjs`: Xác nhận bảo toàn bộ chọn `fstart` → `flip` → `fnext` → reload giữ đúng thẻ `2 / 10` trên cả `/` và `/Toeic/`.
- `qa/test_master_task.mjs`:
  - Kiểm chứng đủ 10 thẻ chuyển sang `quiz` hỗn hợp Mode A + Mode B.
  - Cố tình làm sai 1 câu → queue tăng lên 11, reload ngay tại màn hình feedback vẫn khôi phục nguyên trạng thái `answered=true`, `firstWrong=1`, `queueLen=11`.
  - Xác nhận Robot Buddy không làm lộ đáp án khi mở chat giữa lúc câu chưa trả lời.
  - Kiểm chứng nhập chữ hoa kèm khoảng trắng hai đầu cho Mode B vẫn chấm đúng.
  - Hoàn thành toàn phiên cho kết quả Summary Card chính xác (`firstRight=9`, `firstWrong=1`, `recovered=1`) và `0px` tràn ngang tại `320×740`.
