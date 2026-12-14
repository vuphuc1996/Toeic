# Báo cáo Hoàn thiện UX/UI & QA Vòng 2 – TOEIC Dictionary (v2.96.12)

- **Repository:** `https://github.com/vuphuc1996/Toeic` (nhánh `candidate`)
- **Phiên bản nền:** `v2.96.10` (base snapshot `b3862a8aa7f0054281bcf9a6dd06b2bf5371e988`)
- **Phiên bản xử lý:** `v2.96.12`
- **Ghi chú môi trường:** Workspace cục bộ không có `.git` và không cài Playwright/Chromium; các bài kiểm tra trình duyệt thực tế cần chạy trên máy có Chrome/Playwright trước khi commit.

## 1. Danh sách file thay đổi (so với v2.96.10)
- `index.html`: đồng bộ `?v=2.96.12`.
- `sw.js`: `CACHE_VERSION = 'toeic-workspace-shell-v2.96.12'`, precache dùng `new Request(u, { cache: 'reload' })`, `stale-while-revalidate` cho `.js`/`.css`, giữ nguyên bỏ qua `/data/`.
- `assets/css/tokens.css`, `layout.css`, `components.css`, `responsive.css`, `ux-polish.css`:
  - Căn giữa `dialog.dlg` (`margin: auto`).
  - Dùng `[data-status="ok|warn|err"]` (không `!important`), giữ `[aria-current="true"]` nổi bật.
  - `.listening-image` (`aspect-ratio: 4/3`, `object-fit: contain`, `max-height: min(60vh, 420px)`).
  - `.scroll-pane` chỉ giới hạn chiều cao & `overscroll-behavior: contain` từ `>= 768px`.
  - Kiểu chữ & màu sắc mặt sau Flashcard (`.fc-meta`, `.fc-meaning`, `.fc-def`, `.fc-ex-box`, `.fc-tip`).
- `assets/js/app.js`: bổ sung `<footer class="app-footer">` hiển thị tên ứng dụng và phiên bản `v2.96.12`.
- `assets/js/data/progress.js`: bổ sung chuẩn hóa `grammarScore`, `listeningScore`, `readingScore`.
- `assets/js/ui/buddy.js`: import tĩnh `shared.js`, trạng thái `thinking` 280ms với `role="status"` (0ms khi giảm chuyển động), chế độ thu nhỏ ở `mocktest`.
- `assets/js/modules/shared.js`: sửa `openGoogleAiHandoff()` (L1) dùng `window.open(url, '_blank')` đồng bộ không truyền `noopener` vào `windowFeatures`, gán `win.opener = null`, URL `https://www.google.com/search?udm=50&q=...`, thông báo khi vượt 1500 ký tự và giữ nguyên toàn bộ prompt khi sao chép.
- `assets/js/modules/screens.js`: import tĩnh `shared.js` để `actions.ai` gọi `openGoogleAiHandoff()` đồng bộ trong user gesture; bổ sung SVG progress ring & phân tầng `Bắt đầu học` ở Dashboard; giữ `scrollTop` và focus khi `redraw()`; bắt sự kiện `toggle` của `.filter-box`.
- `assets/js/modules/dictionary.js`: đồng bộ `D.filterOpen`, `dictPage()` chỉ cập nhật `#res`.
- `assets/js/modules/learn.js`: mặt sau Flashcard dùng `posLabel()` từ `shared.js` và phân cấp màu sắc/kiểu chữ.
- `assets/js/modules/content.js`: `lessonStatus()` dùng `data-status` + huy hiệu trung tính `"✓ Đã làm"` khi chưa có điểm; `grammarCard` hiển thị `Đã trả lời X/3 câu`; `grammarDone()` không ghi `0/3` khi chưa trả lời câu nào; cập nhật cục bộ `#gram-quiz`, `#lis-q`, `#rd-q`; ảnh Part 1 dùng `.listening-image` (4:3, `width="1448" height="1086"`, `decoding="async"`).

## 2. Kết quả kiểm tra đã chạy
- `node --check sw.js`: **PASS**.
- `node --input-type=module --check` trên toàn bộ `assets/js/**/*.js`: **PASS**.
- Không sửa `data/**`, `assets/listening/**`, `manifest.webmanifest`.

## 3. Những bài kiểm tra chưa chạy và lý do
- `python3 qa/run_qa.py` (13 viewport, 15 routes, offline `/Toeic/` 6 lần): **Chưa chạy** do container không có `playwright`/Chromium.
- Kiểm tra thủ công trên Chrome thực tế (L1 mở 1 tab Google AI không báo chặn popup giả, L2 ảnh Part 1 tại 5 viewport, SW cập nhật từ `v2.96.10`/`v2.96.11` lên `v2.96.12`, CLS/INP/FPS với CPU throttle 4x): **Chưa chạy** trong container, cần thực hiện trước khi commit/push.

## 4. Cập nhật Vòng 3 (B1 + B2)
- **B1 (`assets/css/components.css`):** Cập nhật `.listening-image` thêm `height:auto;max-width:min(100%,560px);margin-inline:auto;` để khung ảnh co khớp đúng tỷ lệ `4:3` (`~328×246` ở `390px`, `560×420` ở `1366px`) không còn dải trống.
- **B2 (`assets/css/ux-polish.css`):** Giữ nền màu trạng thái `[data-status=ok|warn|err]` khi mục danh sách đang có `aria-current="true"` (vẫn giữ viền trái xanh).
- **Còn cần chạy trước khi commit:** `python3 qa/run_qa.py` đầy đủ viewport + offline tại `/Toeic/` và đo CLS/INP/FPS với CPU throttle 4x trên máy có Playwright Python.

## 5. Cập nhật Vòng 4 (Tổng hợp bản 1 Claude & bản 2 ChatGPT)
- **Nghe (`content.js`):** Ẩn `Từng lượt thoại` và `Transcript` trong lúc làm bài (chống lộ đáp án Part 1); nút `Nộp bài (X/N câu)` xác nhận toàn bộ bài trước khi mở lời thoại, bản dịch, giải thích và tô xanh/đỏ kèm `✓`/`✕`.
- **Đọc (`content.js`, `components.css`):** Chia `.read-split` (`55%` bài đọc | `45%` câu hỏi) trên `>= 900px` với cuộn độc lập; trên `< 900px` dùng thanh chuyển `Bài đọc | Câu hỏi` (`.rd-tabs`); nút `Nộp bài (X/N câu)` áp dụng cho toàn bộ bài đọc.
- **Thi thử L&R (`learn.js`, `screens.js`, `components.css`):** Tách `.mock-layout` (`70%` câu hỏi | `30%` bản đồ câu); tách `_transcript`, `_audioParts` và `_photo` khỏi `_context` ở cả `buildMockPool()` và `restoreMockPool()` để **không lộ transcript Listening** trước khi nộp, đồng thời phát TTS (`mplay`/`mstop`) và hiển thị ảnh Part 1 (`4:3`, `.listening-image`).
- **Dashboard `.ring` & Rail (`components.css`, `layout.css`, `ux-polish.css`, `screens.js`, `app.js`):** Sửa `.ring svg` kích thước `100%` căn tâm chuẩn trong khung `clamp(104px, 28vw, 128px)` (hiển thị `x / 20 phút`), xếp dọc trên `< 480px`; rail thu gọn ẩn scrollbar, nút `48×48` và logo căn giữa, bổ sung `aria-label` + `title`.
- **Từ điển 50/50 (`dictionary.js`, `components.css`):** Dùng `.dict-split` hai khung `50/50` cân bằng từ `>= 1100px`, đưa ô tìm kiếm và thanh lọc gọn (kèm hàng chữ cái `A–Z` cuộn ngang `.az-row`) lên phía trên hai cột.
- **Footer & Robot Buddy (`app.js`, `buddy.js`):** Cập nhật ghi nhận tác giả Vũ Nguyễn Hoàng Phúc ở footer và luật trả lời trước FAQ trong `buddy.js` (không sửa `data/robot/**`).

## 6. Rà soát & Sửa bổ sung sau đối chiếu commit `988d2d4a51e7e818349e0a127b17f4b5e1ad09d0`
- **Nghe hiểu (`assets/js/modules/content.js`):** Sửa triệt để phần hiển thị khi làm bài — ẩn `Từng lượt thoại`, tên người nói (`Narrator`/Speaker), `transcript` và bản dịch cho tới khi bấm `Nộp bài (X/N câu)` và xác nhận (câu chưa trả lời có hộp thoại cảnh báo và tính sai nếu vẫn nộp); sửa nút `Câu tiếp →` (`lnqi`/`rdnqi`) tiến tới câu kế tiếp thay vì quay về câu 0.
- **Từ điển (`assets/js/modules/dictionary.js`, `screens.js`):** Giữ bố cục `.dict-split` 50/50 và thanh lọc phía trên; bọc `<ul class="list">` trong `<div class="scroll-pane">` để khớp `dictPage()` cuộn độc lập trong `#res`; thu gọn 32 chip chủ đề thành `<select data-ch="dtopic">`.
- **Thi thử TOEIC (`assets/js/modules/learn.js`, `screens.js`):**
  - Thêm màn hình bắt đầu (`states.IDLE`) hiển thị chế độ thi, số câu (`m.limit`), thời lượng gợi ý (`limitSec` ~10/24/60/120 phút, không dùng nhầm `m.limit`), bật/tắt đồng hồ (`mtimer`), nút `Bắt đầu làm bài` (`mstart`) và lịch sử 10 lần thi gần nhất từ `mockHistory`.
  - Bổ sung đồng hồ `MM:SS` (`#mk-timer`) đổi màu cảnh báo ở `<= 5 phút` và `<= 1 phút`, tự nộp khi hết giờ (`mockAutoSubmit`).
  - Sửa `mockPause()` / `mockResume()` tính `elapsedMs` chính xác (không tính thời gian tạm dừng), ẩn câu hỏi khi tạm dừng, lưu `durationSec` và `limitSec` vào `mockHistory`.
  - Màn hình xem lại (`ph === 'review'`) hiển thị cả `_photo` và `curQ._transcript || curQ._context` (không lộ transcript Listening khi đang làm bài).
- **Kiểm toán Lộ trình (`docs/reports/ROADMAP_EVIDENCE_AUDIT.md`):** Hoàn tất báo cáo kiểm toán chỉ đọc (không sửa `data/**`, chưa triển khai tự hoàn thành 80%).
- **Lưu ý giao diện Rail thu gọn:** Khi ở chế độ thu gọn (`72px`), rail vẫn có thể cuộn dọc trên các màn hình có chiều cao thấp (`< 700px`).

## 7. Trạng thái kiểm thử thực tế (Trung thực theo môi trường)
- `node --check sw.js` & `node --input-type=module --check` toàn bộ `assets/js/**/*.js`: **PASS** (đã chạy trực tiếp).
- `python3 qa/run_qa.py` (đã cập nhật kiểm thử Listening, Reading, Dictionary `.scroll-pane`, Mock L&R/Timer/Pause/History, Buddy identity): **CHƯA KIỂM TRA** (môi trường sandbox không có `playwright`/Chromium).
- Kiểm tra thủ công trên Chrome & chế độ offline `/Toeic/`: **CHƯA KIỂM TRA** (cần chạy trên máy có Chrome/Playwright trước khi commit).
