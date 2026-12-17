# Báo cáo Triển khai: Ngân hàng Ôn tập Thống nhất & Động cơ Ôn tập Chủ động

- **Repository / Branch mục tiêu:** `https://github.com/vuphuc1996/Toeic` · branch `candidate`
- **Tài liệu liên quan:** `assets/js/modules/review-bank.js`, `assets/js/modules/learn.js`, `assets/js/modules/content.js`, `assets/js/data/progress.js`, `sw.js`

---

## 1. Ngân hàng câu hỏi & từ vựng thống nhất (`review-bank.js`)

- Lưu bền vững trong IndexedDB (`tw.sessions.v1['questionReviewBank']`) cùng lịch sử 500 lượt gần nhất và 40 phiên tổng kết gần nhất.
- **Khóa định danh ổn định (`questionReviewKey`):** Hỗ trợ đồng bộ cả các câu đã có `q.id` lẫn 245 câu Ngữ pháp (`toeic-*`), Listening và Reading khuyết `q.id` bằng hash chuẩn hóa FNV-1a (`questionFingerprint`) từ stem + tập lựa chọn.
- **Tích hợp toàn hệ thống (không gộp W/S tự luyện):**
  - **Grammar (`content.js`):** Ghi nhận từng câu làm qua `recordGrammarAttempt()` (cả màn hình chính lẫn modal di động `openGrammarModal`).
  - **Listening (`content.js`):** Ghi nhận tất cả câu sau khi xác nhận nộp (`listeningConfirm`), bảo toàn `photo`, `isPart1: true`, `rawSegments` và transcript.
  - **Reading (`content.js`):** Ghi nhận sau `readingConfirm` kèm ngữ cảnh đoạn văn (`context`).
  - **Roadmap (`content.js`):** Ghi nhận các câu trắc nghiệm kiến thức khách quan trong lộ trình (`roadmapAns`).
  - **Mock Test (`learn.js`):** Ghi nhận các câu Part 5, Listening và Reading sau `finalizeMock`, đồng thời vá lỗi mất `mockWrong` trong `progress.js` (`emptyProgress` + `normalizeProgress`) và `screens.js` (`validateProgressObj`).
  - **Flashcards & Review (`learn.js`):** Ghi nhận kết quả truy xuất theo từng lần làm (`firstAttempt` vs `recovered`).
  - **Chống rò rỉ dữ liệu chưa chấm điểm:** `buildUnifiedReviewQueue` loại bỏ dứt điểm `kind === 'speaking'` và `kind === 'writing'`.

## 2. Thuật toán hàng đợi ưu tiên 4 tầng (`#/review`)

Hàm `buildUnifiedReviewQueue(progress, vocabList, opts)` sắp xếp theo thứ tự ưu tiên nghiêm ngặt (lọc trùng theo `reviewKey` và `fingerprint`):
1. **Tầng 1 (Ưu tiên cao nhất):** Câu/từ đang sai hoặc chưa sửa đúng (`lastResult === 0`, `wrongInCurrentRun`, `rec.box === 0`).
2. **Tầng 2:** Mục hay nhầm / tỉ lệ sai cao (`wrong >= right`, box thấp).
3. **Tầng 3:** Mục đã đến hạn ôn theo lịch SRS `[0, 1, 3, 7, 14, 30, 60]` ngày.
4. **Tầng 4 (~20% ngân sách phiên):** Lấy mẫu ngẫu nhiên có trọng số tuổi từ các mục đã thành thạo (ưu tiên mục lâu chưa gặp lại) để người học vẫn duy trì kiểm tra trí nhớ dài hạn, không bỏ quên hoàn toàn nội dung đã biết.

## 3. Hành vi ôn tập chủ động & Bảo toàn Listening Part 1

- **Không còn lật xem thụ động:** Mọi mục trong `#/review` đều yêu cầu trả lời qua Mode A (A/B/C/D) hoặc Mode B (điền chữ cái với từ vựng có `>= 4` chữ cái, tự ưu tiên Mode B hơn với từ hay sai và có nút đổi mode `rtoggle_fill`).
- **Hoán vị runtime bền vững khi reload:** Mỗi câu hỏi được xáo trộn đáp án (`perm`) một lần khi tạo phiên và lưu thẳng trong session `review`; reload giữ nguyên `perm` (đã xác minh bằng `assert.deepEqual(permAfterReload, permBeforeReload)`).
- **Bảo vệ Listening Part 1:** Các câu `isPart1 === true` luôn giữ nguyên `perm = [0,1,2,3]` không xáo trộn, giữ ảnh minh họa và che nội dung text 4 đoạn audio (`Nghe đáp án A/B/C/D trong audio`) cho đến khi người học chọn xong đáp án mới mở chi tiết giải thích + transcript tùy chọn.
- **Sai làm lại & Tổng kết phiên:** Sai trong phiên sẽ chèn lại bản sao câu/từ đó vào hàng đợi đến khi trả lời đúng; kết thúc phiên hiển thị thẻ Tổng kết tách bạch `Đúng lần 1`, `Sai lần 1`, `Đã làm lại & sửa đúng`, `Tỉ lệ chính xác`, `Tỉ lệ phục hồi` và `Chủ điểm yếu`.
- **Service Worker (`sw.js`):** Đã thêm `./assets/js/modules/review-bank.js` vào `SHELL_ASSETS` và nâng `CACHE_VERSION` lên `toeic-workspace-shell-v2.96.18-r12`.
