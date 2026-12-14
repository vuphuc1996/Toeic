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

## 8. Cập nhật Đợt 8 (`v2.96.13`) – Khóa câu hỏi Thi thử, Part 1 & Service Worker
- **Ghi chú Git / Commit SHA:** Gói ZIP cục bộ không chứa thư mục `.git`, nên **chưa xác minh được trực tiếp** gói ZIP tương ứng với commit SHA nào trên GitHub; bản sửa được áp dụng trên nền đối chiếu commit `988d2d4a51e7e818349e0a127b17f4b5e1ad09d0` (nhánh `candidate`, không sửa `main`).
- **Khóa định danh câu hỏi Thi thử (`assets/js/modules/learn.js`):**
  - `buildMockPool()` và `restoreMockPool()` gắn khóa `_key` duy nhất: Listening `L:<it.id>:<qi>`, Reading `R:<it.id>:<qi>`, Part 5 giữ nguyên `q.id` (không sửa `data/**`, không ghi đè `q.id` gốc, loại bỏ khóa rỗng/trùng).
  - `mockReload()` kiểm tra tính hợp lệ và duy nhất của `saved.qids`; nếu khôi phục thất bại thì **không** tự gọi `mockMode()` ghi đè phiên cũ, giữ nguyên dữ liệu phiên đã lưu và hiển thị thông báo lỗi kèm nút thử lại / tạo đề mới thủ công.
- **Không đảo lựa chọn Part 1 (`assets/js/modules/learn.js`):**
  - `makePerms()` giữ thứ tự gốc `[0..n-1]` cho mọi câu Listening `Part 1`; các Part khác vẫn đảo bình thường.
  - Phiên đang làm dở từ bản cũ có `perms` Part 1 bị đảo được `mockReload()` chuẩn hóa về thứ tự gốc trong khi vẫn giữ `m.ans[i]` theo chỉ số đáp án gốc.
- **Ẩn tiêu đề Part 1 (`assets/js/modules/content.js`):**
  - Ẩn tiêu đề thật trong `<select data-ch="ljump">` và trình phát (`Bài nghe Part 1 · #...`), ẩn nút `🔊 Nghe tiêu đề` và chặn `listeningSpeakTitle()` trước khi nộp; chỉ mở sau khi nộp (`L.confirmed` hoặc `ctx.progress.listeningDone[it.id]` theo đúng ID từng bài).
- **Cache & Phiên bản (`sw.js`, `index.html`, `assets/js/app.js`):** Tăng `CACHE_VERSION` lên `toeic-workspace-shell-v2.96.13`; giữ nguyên `data/**`, `assets/listening/**`, `manifest.webmanifest`.
- **Trạng thái kiểm thử Đợt 8:**
  - `node --check sw.js`, `node --input-type=module --check` toàn bộ `assets/js/**/*.js`, `python3 -m py_compile qa/run_qa.py`, kiểm tra `diff` không đổi `data/**`, `assets/listening/**`, `manifest.webmanifest`: **PASS**.
  - `python3 qa/run_qa.py` (bao gồm L&R 40/200 reload, Part 1 không đảo & phiên cũ, cảnh báo 5p/1p & hết giờ tự nộp, ẩn tiêu đề Part 1, root & `/Toeic/`): **CHƯA KIỂM TRA (SKIP)** do container không cài `playwright`/Chromium.

## 9. Cập nhật Đợt 9 (`v2.96.14`) – Chip chủ đề, `résumé`, Bản đồ câu Xanh/Đỏ, Highlight Ngữ pháp, Hồ sơ & Robot Buddy 2.0
- **Chip chủ đề Từ điển (`assets/js/modules/shared.js`, `assets/css/components.css`):** Thay `<span class="chip" aria-pressed="true">` (bị kéo cao thành hình bầu dục do `min-height: 44px` không căn flex) bằng `<span class="badge topic-tag">` gọn đẹp; đồng thời bổ sung `display: inline-flex; align-items: center; justify-content: center; gap: 4px;` cho `.chip`.
- **Từ đặc biệt `résumé` (`assets/js/modules/dictionary.js`, `assets/js/modules/shared.js`):** Bổ sung `fold()` chuẩn hóa NFD bỏ dấu khi tìm kiếm để gõ `resume` vẫn tìm ra `résumé`, và hiển thị ghi chú phân biệt `résumé` (từ mượn tiếng Pháp = sơ yếu lý lịch) với `resume` (động từ tiếng Anh = tiếp tục) trong chi tiết từ mà không sửa `data/**`.
- **Bản đồ câu hỏi Xanh/Đỏ (`assets/js/modules/learn.js`, `assets/css/components.css`):** Khi xem lại bài Thi thử (`ph === 'review'`), nút trong `qMap()` gắn class `.ok` (xanh) cho câu đúng và `.bad` (đỏ) cho câu sai/bỏ trống, vẫn giữ viền chọn câu đang xem.
- **Highlight Ngữ pháp & Giải thích (`assets/js/modules/content.js`, `assets/css/components.css`):** Bổ sung chú giải màu `.hl-legend` và tô màu ngữ nghĩa (`Nhận biết` `.hl-cue`, `Phạm vi/Tính từ` `.hl-scope`, `Từ loại/Cấu trúc` `.hl-pos`, `Động từ/Phù hợp` `.hl-ok`) trong `grammarCard()` và giải thích Nghe/Đọc.
- **Hồ sơ người học (`assets/js/ui/avatars.js`, `assets/js/ui/util.js`, `assets/js/app.js`, `assets/js/modules/screens.js`):** Thêm 12 ảnh đại diện SVG động vật pastel tích hợp sẵn (`fox`, `panda`, `cat`, `owl`, `bunny`, `penguin`, `turtle`, `dolphin`, `bee`, `squirrel`, `dino`, `unicorn`), cho phép đổi tên + ảnh đại diện từ nút `#who` trên thanh tiêu đề hoặc `#/settings`, lưu vào `prefs` + sao lưu/khôi phục JSON, và kích hoạt Robot Buddy chào theo tên mới.
- **Căn giữa Menu trái thu gọn (`assets/css/layout.css`, `assets/css/ux-polish.css`):** Ẩn `.lb` (`display: none`) và đặt `gap: 0` trên `.shell.col .nv` / `.shell.col .brand` để loại bỏ khoảng trống `13px` làm lệch icon sang trái ~6.5px.
- **Robot Buddy 2.0 (`assets/js/ui/mascot.js`, `assets/js/ui/buddy.js`, `assets/css/components.css`):** Nâng cấp 11 biểu cảm SVG (`happy`, `excited`, `laughing`, `curious`, `thinking`, `listening`, `empathetic`, `sad`, `playfully_grumpy`, `determined`, `proud`), bong bóng gợi ý chủ động theo ngữ cảnh, giao diện chat 3 lớp (`BẮT ĐẦU NHANH`: `Luyện Nói Part 2`, `Lên kế hoạch 10 phút`, `Ôn từ vựng hôm nay`, nút `← Chọn chủ đề khác`), tư vấn dựa trên dữ liệu học thật (`ctx.stats`, từ đến hạn, `speakingBank`) và giữ nguyên luật tác giả `Vũ Nguyễn Hoàng Phúc`.
- **Service Worker & QA (`sw.js`, `index.html`, `qa/run_qa.py`):** Thêm `./assets/js/ui/avatars.js` vào `SHELL_ASSETS`, nâng `CACHE_VERSION` lên `toeic-workspace-shell-v2.96.14`, đồng bộ `?v=2.96.14`.

## 10. Cập nhật Đợt 10 (`v2.96.15`) – Chặn zoom, Modal Ngữ pháp Mobile, Xem lại bài thi & Đồng nhất Nghe/Đọc
- **Chặn zoom & tự phóng to khi nhập liệu (`index.html`, `assets/css/responsive.css`):** Thêm `maximum-scale=1,user-scalable=no` vào `<meta name="viewport">`, `touch-action: manipulation` và `font-size: 16px` cho `input, select, textarea, .field, .in, .chat input` ở `< 900px` để trình duyệt di động không tự zoom khi chạm vào ô nhập liệu.
- **Modal chi tiết Ngữ pháp trên Mobile (`assets/js/modules/content.js`, `assets/css/components.css`):** Ở màn hình `< 768px` (nơi `.pane` bị ẩn), chọn một bài ngữ pháp sẽ mở `<dialog class="dlg gram-dlg">` hiển thị đầy đủ công thức, giải thích, ví dụ nhiều màu, bài tập nhanh 3 câu (`gans`), nút hoàn thành (`gdone`) và nghe/Hỏi Google AI ngay trong modal, đồng thời cập nhật trạng thái danh sách nền.
- **Sửa lỗi "Ôn câu từng sai" & Xem lại chi tiết bài đã thi (`assets/js/modules/learn.js`, `assets/js/modules/screens.js`):**
  - `mockMode()` không còn ném lỗi `Khóa câu hỏi không hợp lệ` khi danh sách `p5Wrong` trống; thay bằng trạng thái rỗng hướng dẫn làm Part 5 Ngẫu nhiên.
  - `finalizeMock()` lưu kèm `qids`, `ans`, `perms`, `marked` vào `mockHistory` (tối đa 15 lần thi gần nhất), cho phép bấm vào từng mục lịch sử để mở lại toàn bộ màn hình **Đáp án và giải thích** (`mockReviewHistory()`).
- **Đồng nhất giao diện Nghe hiểu với Đọc hiểu (`assets/js/modules/content.js`):** Áp dụng `.read-split` (55% trình phát + ảnh Part 1 + transcript sau nộp | 45% câu hỏi `#lis-q` sticky) trên `>= 900px` và thanh chuyển `.rd-tabs` (`Bài nghe | Câu hỏi`) trên `< 900px`.
- **Rà soát Mobile & Web (`assets/css/responsive.css`, `assets/css/ux-polish.css`, `assets/css/components.css`, `assets/js/modules/screens.js`):**
  - Ẩn chữ trên nút `#who` ở mobile `< 600px` (`.hdr .who-btn span { display: none }`) tránh chật thanh tiêu đề.
  - Sửa căn giữa icon thanh bên ở tablet `600–1023px` (`.shell .lb { display: none }`, `gap: 0`).
  - Bổ sung style `.in` cho ô nhập tên hồ sơ và sửa `openProfileModal()` dùng đúng `actions` của `dialog.js`.

## 11. Cập nhật Đợt 11 (`v2.96.16`) – Chuẩn hóa Nghe hiểu & Thi thử 100% theo TOEIC thật
- **Part Directions & Answer Choices chuẩn TOEIC (`assets/js/modules/shared.js`, `content.js`, `learn.js`):**
  - Bổ sung `PART_DIRECTIONS` cho đầy đủ Parts 1–4 (tiếng Anh chuẩn TOEIC + tóm tắt tiếng Việt) ở cả Nghe hiểu và Thi thử.
  - Bổ sung `buildListeningAudioParts()` gộp toàn bộ âm thanh thành **1 lượt phát liền mạch từ đầu**: Part 1 đọc `Statement A..D` theo 4 câu mô tả; Part 2 đọc câu hỏi nối tiếp `(A), (B), (C)` từ `choices` (đồng bộ theo `perm` khi xáo trộn ở Thi thử); Part 3–4 đọc trọn đoạn hội thoại/bài nói.
  - Ẩn nội dung chữ của 3 đáp án Part 2 (`Đáp án A/B/C (nghe trong audio)`) trong lúc làm bài ở cả Nghe hiểu lẫn Thi thử, chỉ mở sau khi nộp.
- **Loại bỏ phát âm thanh rời rạc (`assets/js/modules/content.js`):** Bỏ hoàn toàn các nút nghe câu hỏi (`lquestion`), nghe từng lựa chọn (`lchoice` – sửa lỗi đọc `"Option A. Option A"`), nghe tiêu đề (`ltitle`) và nghe từng lượt thoại (`lseg`); chỉ giữ phát toàn bài từ đầu.
- **Dịch nghĩa tiếng Việt ngay dưới từng câu tiếng Anh (`assets/js/modules/content.js`):** `pairTranscriptTranslations()` ghép bản dịch tiếng Việt nằm ngay dưới mỗi câu tiếng Anh trong transcript sau khi nộp bài.
- **Sửa lỗi highlight chữ cái đơn `a, n, v, s...` (`assets/js/modules/content.js`):** Tách `HL_POS_SINGLE_RE` phân biệt chữ hoa (`S, V, O, N`) không khớp vào `'s` hay chữ thường, chỉ áp dụng ngoài thẻ HTML, và dùng `partLabel()` chuyển đổi các nhãn đơn (`s, o, v, n, a, an...`) sang tên tiếng Việt rõ ràng trong phân tích ví dụ ngữ pháp.

## 12. Cập nhật Đợt 12 (`v2.96.17`) – Sửa triệt để Highlight, Nút thu gọn giữa, Lộ trình %, Nghe đa giọng, Đánh giá L/R/W/S & Huy hiệu ẩn
- **Sửa triệt để lỗi `="hl-pos">` và thẻ `(v)` tách ngoặc (`assets/js/modules/content.js`):** Chuyển `hlText()` và `hlFormula()` sang **bộ tách token một lượt trên văn bản thô** (`HL_TOKEN_RE`, `FORMULA_TOK_RE`) rồi mới escape HTML từng đoạn, loại bỏ hoàn toàn khả năng rò rỉ thuộc tính `="hl-pos">`, bọc trọn dấu ngoặc `(n)`, `(v)`, `(adj)`, `(adv)`, `(S)`, `(V)`, `(O)` và không tô màu chữ cái đơn lẻ trong văn xuôi.
- **Nút Mở / Thu gọn ở giữa (`assets/js/app.js`, `assets/css/layout.css`):** Chuyển `#col` ra cạnh phải của thanh bên ở vị trí `top: 50%; transform: translateY(-50%)`, đổi ký hiệu `«` / `»` theo trạng thái thu gọn/mở rộng.
- **Lộ trình học tự động tính % tiến độ (`assets/js/modules/content.js`, `screens.js`):** Bỏ đánh dấu thủ công; mỗi bài học trong Lộ trình mở trực tiếp nội dung + câu hỏi trắc nghiệm thật (`questionBank` + `applicationTask`), tự động tính `%` đúng (`roadmapScore`) và tự ghi nhận hoàn thành khi đạt `>= 80%`, đồng thời tính `%` trung bình của toàn chặng.
- **Nghe hiểu & Đọc hiểu & Thi thử (`assets/js/modules/shared.js`, `content.js`, `learn.js`):**
  - Hiển thị tiêu đề theo **chủ đề tiếng Việt** (`listeningTopicLabel()`), đổi nút phát thống nhất thành **`▶ Phát`**, bỏ toàn bộ nút nghe rời rạc ở Nghe hiểu, Đọc hiểu và Thi thử.
  - Bổ sung đầy đủ **Directions + Example + cấu trúc đọc A, B, C, D** trong `buildListeningAudioParts()`.
  - Nâng cấp `speakSequence()` hỗ trợ chọn **giọng nam/nữ/người thứ 3 + cao độ (`pitch`) khác nhau** cho hội thoại 2–3 người.
- **Tên người học trên Mobile dọc (`assets/js/app.js`, `screens.js`, `assets/css/responsive.css`):** Giữ hiển thị tên cạnh avatar khi dựng dọc điện thoại và giới hạn tối đa **10 ký tự** (bao gồm khoảng trắng).
- **Dashboard đánh giá L/R/W/S & Huy hiệu ẩn (`assets/js/data/evaluation.js`, `screens.js`, `components.css`, `sw.js`):**
  - Thêm thẻ **Đánh giá năng lực (L · R · W · S)** trên Dashboard hiển thị % từng kỹ năng, huy hiệu **CEFR** (`PRE-A1`–`C1`), ước lượng điểm **TOEIC (/990)** và **IELTS** tham khảo.
  - Thêm **12 huy hiệu chinh phục** trong Hồ sơ người học (`#who` & `#/settings`): huy hiệu chưa đạt bị làm mờ/ẩn (`🔒 Huy hiệu ẩn`), huy hiệu đã đạt hiển thị đầy đủ màu sắc.

## 13. Cập nhật Đợt 13 (`v2.96.18`) – Sửa lỗi Trang chủ, Nhịp ngưng Audio, Giải thích từng dòng A/B/C/D & Hoàn thiện theo đối chiếu QA
- **Sửa lỗi khẩn cấp Trang chủ không hiển thị (`assets/js/modules/screens.js`):** Bổ sung import `bar` từ `./shared.js` (thiếu `bar` trong lần sửa thẻ đánh giá L/R/W/S gây `ReferenceError: bar is not defined` khi mở `#/dashboard`).
- **Nhịp ngưng rõ ràng khi phát audio (`assets/js/modules/shared.js`):** Nâng cấp `speakSequence()` hỗ trợ `pauseAfterMs` riêng cho từng câu/đoạn; `buildListeningAudioParts()` chèn điểm ngưng `650ms` ngay sau các ký tự `A.`, `B.`, `C.`, `D.` và `1100–1500ms` giữa `Directions`, `Example`, câu hỏi và từng phương án.
- **Giải thích đáp án từng dòng A/B/C/D & làm sạch nhãn Part 1 (`assets/js/modules/shared.js`, `content.js`, `learn.js`, `components.css`):**
  - Bổ sung `formatExplanationHtml()` tách giải thích từng phương án `A`, `B`, `C`, `D` thành các dòng `.exp-line` riêng biệt để dễ đối chiếu.
  - Bỏ chữ `Option A / Option B / Option C / Option D` trên nút lựa chọn Part 1: khi đang làm bài hiện `Nghe câu A..D trong audio`, sau khi nộp hiện nội dung tiếng Anh và bản dịch tiếng Việt xuống dòng bên dưới.
  - Xác nhận nguyên tắc xáo trộn: **Học tập (Nghe hiểu / Đọc hiểu)** giữ nguyên thứ tự gốc A–D; **Thi thử** xáo trộn Part 2–7 để tránh học vẹt, còn **Part 1 giữ cố định thứ tự A–D**.
- **Lưu trữ bền vững & Đánh giá trung thực (`assets/js/data/progress.js`, `evaluation.js`, `content.js`, `screens.js`):**
  - Đưa `speakingDone`, `roadmapScore`, `roadmapAns`, `roadmapSel`, `placement` vào `emptyProgress()` và `normalizeProgress()` để không bị rơi khi tải lại hoặc Sao lưu/Khôi phục.
  - Lưu bền vững `roadmapAns`, `roadmapSel` và kết quả `Kiểm tra đầu vào` (`placement`) vào `ctx.progress` qua `writeProgress()`.
  - Tách bạch kỹ năng có chấm điểm (`L`, `R`) khỏi tự luyện chưa chấm (`W` số bài nháp, `S` số bản thu); hiển thị `"Chưa đủ dữ liệu"` khi chưa đủ tối thiểu 3 mục Nghe và 3 mục Đọc/Thi thử, bỏ quy đổi IELTS chưa kiểm chứng.
  - Cho phép lưu `prefs.learnerName` dài 1–24 ký tự trong Hồ sơ/Cài đặt và chỉ rút gọn tối đa 10 ký tự tại `#who` trên thanh đầu trang.
- **Robot Buddy ngữ cảnh & chế độ im lặng khi thi (`assets/js/ui/buddy.js`):** Buddy đọc trực tiếp ngữ cảnh màn hình đang mở (câu Thi thử ở chế độ xem lại, bài Ngữ pháp, bài Nghe/Đọc, hoặc từ Từ điển đang mở) và tự động giữ chế độ im lặng (ẩn bóng thoại chủ động) trong lúc đang làm bài Thi thử (`ph === 'answer'`).
- **Cập nhật bộ kiểm thử (`qa/run_qa.py`):** Cập nhật key phiên học từ `tw.sess.v1` sang `tw.sessions.mirror.v1`, bổ sung kiểm tra Dashboard `.eval-grid`, bản đồ câu hỏi `.chip.ok/.bad`, không rò rỉ `Option A`, lưu trữ Roadmap/Placement khi tải lại, hồ sơ 24 ký tự / header 10 ký tự và điều khiển Sao lưu.
