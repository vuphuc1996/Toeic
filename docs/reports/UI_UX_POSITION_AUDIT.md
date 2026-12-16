# BÁO CÁO KIỂM ĐỊNH GIAO DIỆN, VỊ TRÍ & RESPONSIVE (16 ROUTES × 11 VIEWPORTS)

Báo cáo được thực hiện bằng kiểm thử trực tiếp trên **Playwright Chromium (headless)** cho cả **16 routes** (`welcome, dashboard, dictionary, word, flashcards, review, roadmap, grammar, listening, reading, speaking, writing, mocktest, buddy, settings, data`) và **11 kích thước màn hình bắt buộc** (`320×740`, `360×800`, `390×844`, `430×932`, `600×360`, `768×1024`, `844×390`, `1024×768`, `1180×820`, `1366×768`, `1920×1080`).

---

## 1. Kết quả đo đạc tự động trên 11 Viewports

| Viewport | Nhóm thiết bị | Tràn ngang (`scrollWidth > innerWidth`) | Touch target `<44px` | Control bị cắt (`clip`) | Lỗi Console / JS | Vị trí Robot Buddy Chat (`.chat`) |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| `320×740` | Mobile hẹp | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `360×800` | Mobile Android phổ thông | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `390×844` | Mobile iOS chuẩn | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `430×932` | Mobile màn lớn | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `600×360` | Mobile xoay ngang / landscape nhỏ | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 344px`, `navOverlap: false` |
| `768×1024` | Tablet dọc (iPad Mini/Air) | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 559px`, `navOverlap: false` |
| `844×390` | Phone ngang / landscape | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 373px`, `navOverlap: false` |
| `1024×768` | Tablet ngang / Laptop nhỏ | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `1180×820` | iPad Air/Pro ngang | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 560px`, `navOverlap: false` |
| `1366×768` | Laptop phổ thông | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 559px`, `navOverlap: false` |
| `1920×1080` | Desktop Full HD | 0 / 16 routes | 0 | 0 | 0 | `inVp: true`, `h: 559px`, `navOverlap: false` |

*(Lưu ý: Tệp `qa/run_qa.mjs` hiện tại dùng `600×900` thay vì `600×360`; lần kiểm định này đã đo riêng `600×360` trực tiếp và xác nhận `.chat` co gọn còn `344px`, không chạm mép hay cắt nút đóng/form.)*

---

## 2. Bảng kiểm định UI/UX & Vị trí từng thành phần

| Route / Thành phần | Vị trí & Bố cục | Trạng thái thực tế | Vấn đề phát hiện (Evidence) | Đề xuất xử lý |
| :--- | :--- | :---: | :--- | :--- |
| **Global Viewport & Zoom** (`index.html:5`, `app.js:8-18`) | Meta viewport & event listeners toàn app | ⚠️ TRADE-OFF | Chặn hoàn toàn pinch-to-zoom, double-tap/multi-touch, `Ctrl + +/-/wheel` bằng `maximum-scale=1,user-scalable=no` và `preventDefault()`. Dù có lý do từ yêu cầu sản phẩm trước đó (chặn zoom mọi nền tảng), điều này vi phạm **WCAG 2.1 SC 1.4.4** (người dùng thị lực kém cần phóng to hình/chữ bằng trình duyệt). | Giữ theo yêu cầu khóa zoom hiện hành nếu sản phẩm yêu cầu chế độ app cố định, đồng thời đảm bảo nút cỡ chữ `100% / 112.5% / 125%` ở `#/settings` hoạt động tốt; cân nhắc gỡ `user-scalable=no` nếu ưu tiên Accessibility công cộng. |
| **PWA Mobile Install Notice & Settings** (`pwa.js`, `screens.js`) | Startup modal trên Mobile/Tablet/iPad + Card trong `#/settings` | ✅ ĐẠT | Không còn `.pwa-banner` trên Dashboard; không có nút `X` thừa trên popup mobile (chỉ giữ nút `"Tiếp tục trên trình duyệt"`); bản Standalone bỏ qua popup để vào thẳng Onboarding (lần 1) hoặc Dashboard (lần 2+). | Không sửa logic. Chỉ nên dọn CSS `.pwa-banner*` không còn dùng. |
| **Onboarding `#/welcome`** (`screens.js:135-170`) | Fullscreen blur overlay + `inert` trên `.sb`, `.hdr`, `.bn`, `.app-footer` | ✅ ĐẠT | Khóa nền chuẩn xác, ẩn Robot FAB & bottom nav, validate tên khoảng trắng (`"   "` báo lỗi đỏ), cho phép bỏ trống dùng `"Người học"`. | Đạt yêu cầu. |
| **Dashboard `#/dashboard`** (`screens.js:172-241`) | Lưới 12 cột, tách rõ Nhóm 1 (L·R có chấm) & Nhóm 2 (W·S tự luyện) | ✅ ĐẠT | Tách bạch minh bạch điểm L/R thực tế vs W/S chưa hỗ trợ chấm tự động; nhãn CEFR/TOEIC ghi rõ `Chỉ số tham khảo`. | Đạt yêu cầu. |
| **Từ điển `#/dictionary`** (`dictionary.js:87-104`) | Subheader + 3 tabs + Search + Collapsible Filter + Split list/detail | ⚠️ LỆCH NHỎ | Dòng subheader hiển thị `2.384 mục từ chính · 720 học thuật · 2422 thuật ngữ.` (`2422` thiếu dấu chấm phân nghìn so với `2.384`); fallback hardcode `100` / `815` đã lỗi thời nếu fetch lỗi; tab `Thuật ngữ liên quan` không cho bấm mở chi tiết từ. | Chuẩn hóa `toLocaleString('vi-VN')` cho cả 3 số và bỏ fallback sai lệch. |
| **Ngữ pháp `#/grammar`** (`content.js:313-330`) | Split pane (trái tìm/lọc, phải sticky card + quiz) / Mobile modal | ❌ **LỖI P0** | **49 bài nhóm 8 (`toeic-inversion-negative-adverbs` v.v.) render câu hỏi TRỐNG HOÀN TOÀN (`qs: ['', '', '']`)** vì `content.js:317` đọc `q.question \|\| q.sentence \|\| ''` mà dữ liệu lưu ở `q.prompt`! Ngoài ra `slice(0,3)` ẩn Q4–Q5 (`308` câu) và không hiện giải thích (`q.explanation`) sau khi chọn đáp án. | Bắt buộc sửa `q.question \|\| q.sentence \|\| q.prompt \|\| ''` ngay; cân nhắc hiện đủ 5 câu và giải thích sau khi chọn. |
| **Nghe hiểu `#/listening`** (`content.js:419-470`) | Player bên trái + Câu hỏi sticky bên phải / Mobile tabs | ⚠️ CẢNH BÁO | Subheader báo đúng `243` bài hoạt động. Tuy nhiên **Part 2 không xáo trộn đáp án** trong khi `111/145` câu có `answerIndex == 0` -> người học bấm chọn A đúng >75% số bài. | Bật permutation cho Part 2 hoặc cân bằng lại JSON thô. |
| **Đọc hiểu `#/reading`** (`content.js:550-583`) | Passage bên trái (`[1]–[4]` tương tác ở Part 6) + Câu hỏi phải | ✅ TỐT | `rd-blank` đạt ≥44×44px, nhảy thẳng tới câu tương ứng và đổi sang tab Câu hỏi trên `<900px`. | Sửa tiêu đề 2 bài trùng tên và 6 bài `"Part 7"` trong JSON ở bước biên tập. |
| **Luyện Nói `#/speaking`** (`content.js:656-672`) | Chips chọn đề + Câu mẫu + Ghi âm `MediaRecorder` | ⚠️ THIẾU NỘI DUNG | Giao diện ổn, ghi âm thật (không giả lập). Tuy nhiên không hiển thị `sampleAnswer`, `usefulPhrases`, `prepNotes`, `tips` sẵn có trong JSON, và `ielts-sp-p2-06` chỉ lấy câu đầu tiên. | Mở rộng hiển thị gợi ý & đáp án mẫu thu gọn (`<details>`) từ JSON thật. |
| **Luyện Viết `#/writing`** (`content.js:688-715`) | Chips chọn đề + Textarea + Đếm từ + Lưu nháp | ❌ **LỖI P1** | Hiển thị **143 pill chips** liên tiếp (`Đề 1`..`Đề 140`) chiếm chiều cao quá dài (`1229px` trên desktop, gấp 3–4 lần trên mobile) và **không hiện tên đề** vì `content.js:699` bỏ qua `x.type`. Toàn bộ `outline`, `keyVocabulary`, `modelEssay`, `tips` bị bỏ phí. | Dùng `x.type` làm nhãn tiêu đề và chuyển sang `<select>` hoặc bộ lọc theo `task` thay cho 143 chip nối dài. |
| **Quản lý dữ liệu `#/data`** (`screens.js:246`) | 2 card: Sao lưu JSON & Trạng thái kho dữ liệu | ❌ **LỖI P1** | **Hardcode sai số liệu thực tế:** hiển thị `Bài nghe: 335 mục` (thực tế: `243` hoạt động / `337` tổng) và `Bài đọc: 149 mục hoạt động` (thực tế: `127` hoạt động / `162` tổng). | Nạp số liệu động hoặc cập nhật trung thực Active vs Reserve/Archived. |
| **Offline & Service Worker** (`sw.js`) | Cache-first cho App Shell (33 tài nguyên); bỏ qua `data/**` | ✅ TRUNG THỰC | Cả `#/settings` và `#/data` nêu rõ **App Shell + IndexedDB** chạy ngoại tuyến ngay, còn JSON bài học cần mạng lần đầu để tải theo nhu cầu. Kiểm thử offline `/Toeic/` trong `qa/run_qa.mjs` hoạt động ổn định, không màn hình trắng. | Giữ nguyên kiến trúc trung thực. |
