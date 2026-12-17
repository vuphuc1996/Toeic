# Báo cáo Triển khai: Trí tuệ Học tập của Robot Buddy (Learning Intelligence)

- **Repository / Branch mục tiêu:** `https://github.com/vuphuc1996/Toeic` · branch `candidate`
- **Tài liệu liên quan:** `assets/js/ui/buddy.js`, `assets/js/modules/review-bank.js`, `assets/js/data/evaluation.js`, `assets/js/modules/content.js`, `assets/js/modules/screens.js`

---

## 1. Phân tích điểm yếu thật từ dữ liệu học tập (`getWeakTopicsSummary`)

Thay vì phản hồi chung chung, Robot Buddy đọc trực tiếp `questionReviewBank` (`review-bank.js`), `progress.words`, `progress.grammarScore`, `progress.p5Wrong`, `progress.mockWrong` và lịch sử 20 lượt trả lời gần nhất:
- **Ngữ pháp yếu:** Thống kê theo `sourceId` (id bài học Ngữ pháp) số câu sai, số câu đúng và số câu đang ở trạng thái chưa phục hồi (`unresolved`), xếp hạng giảm dần theo mức độ cấp bách.
- **Từ vựng hay quên/sai:** Lọc các từ có `wrong > 0` hoặc `box === 0` để đề xuất luyện điền chữ cái.
- **Xu hướng gần đây (`recentTrend`):** So sánh độ chính xác 20 lượt trả lời gần nhất với tỉ lệ trung bình toàn bộ ngân hàng ôn tập để cảnh báo sớm nếu độ chính xác giảm `>= 10%`.

## 2. Báo cáo học tập & Hành động nhanh trên `#/buddy` (`renderBuddyReportCard`)

- Bảo toàn toàn bộ 4 thẻ KPI gốc (gồm `Thời gian đã ghi nhận (7 ngày)`, `Từ vựng đã ghi nhận`, `Bài học đã hoàn thành`, `Lịch sử Thi thử`) và bố cục tách riêng nhóm L/R chấm điểm với W/S tự luyện.
- Bổ sung khối **Phân tích điểm yếu & Hành động nhanh (Buddy Learning Intelligence)**:
  - Hiển thị số mục trong ngân hàng ôn tập, tỉ lệ đúng chung, tỉ lệ phục hồi lỗi (`recovered / wrong`), số mục đang chờ sửa và xu hướng 20 lượt gần nhất.
  - Hiển thị nút mở thẳng từng bài Ngữ pháp yếu nhất (`data-act="opengram"`, gọi `grammarFocusLesson(id)` mở thẳng bài học đó tại `#/grammar`).
  - Cung cấp 2 CTA hành động nhanh: **Ôn câu & từ đang yếu (`focusreview`)** và **Luyện điền từ hay sai (`focusvocabfill`)** để khởi tạo phiên `#/review` tập trung đúng lỗ hổng.

## 3. Sự kiện học tập (`buddyEvent`) & Hội thoại ngữ cảnh

- Mở rộng từ 14 lên **20 sự kiện có handler thực tế** (và cập nhật khớp danh sách trong Accordion `Robot Buddy 2.0 – Biểu cảm, hiệu ứng và tương tác` trên `#/buddy`):
  - 6 sự kiện mới: `review_answered`, `review_wrong`, `review_recovered`, `review_session_completed`, `vocab_mastered`, `grammar_weakness_detected`.
  - Khi hoàn thành bài Ngữ pháp có `>= 2` câu sai, `grammarDone()` kích hoạt `grammar_weakness_detected` kèm tên bài học và số lỗi.
- **Hội thoại Chat thông minh (`resolveCompanionReply` & `buildContextReply`):**
  - Thêm nút hỏi nhanh **Phân tích điểm yếu ngữ pháp** (`Ngữ pháp yếu`) trả về danh sách các bài ngữ pháp đang sai nhiều kèm nút mở thẳng bài và ôn câu yếu.
  - Hỗ trợ ngữ cảnh khi người học đang mở bài kiểm tra Flashcards hoặc Ôn tập tổng hợp: **tuyệt đối không lộ đáp án/từ vựng trước khi trả lời** (chỉ cung cấp loại từ, trình độ CEFR, mẹo làm bài hoặc nhắc dùng nút nghe); chỉ hiển thị giải thích chi tiết sau khi câu đã được trả lời.
