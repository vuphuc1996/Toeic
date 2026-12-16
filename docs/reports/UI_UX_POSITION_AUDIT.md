# BÁO CÁO KIỂM ĐỊNH GIAO DIỆN, VỊ TRÍ & RESPONSIVE (16 ROUTES × 11 VIEWPORTS — ĐÃ HIỆU ĐÍNH)

Báo cáo ghi nhận kết quả kiểm định trực tiếp trên **Playwright Chromium (headless)** cho cả **16 routes** (`welcome, dashboard, dictionary, word, flashcards, review, roadmap, grammar, listening, reading, speaking, writing, mocktest, buddy, settings, data`) và **11 kích thước màn hình bắt buộc** (`320×740`, `360×800`, `390×844`, `430×932`, `600×360`, `768×1024`, `844×390`, `1024×768`, `1180×820`, `1366×768`, `1920×1080`), đồng thời cập nhật trạng thái **đã vá trong `22a21ce`** so với các hạng mục còn mở.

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

*(Lưu ý: `qa/run_qa.mjs` mặc định dùng `600×900`; phép đo trực tiếp `600×360` xác nhận `.chat` co gọn còn `344px`, không chạm mép hay cắt nút đóng/form.)*

---

## 2. Bảng kiểm định UI/UX & Vị trí từng thành phần (Cập nhật hậu `22a21ce`)

| Route / Thành phần | Vị trí & Bố cục | Trạng thái sau `22a21ce` | Hiện trạng thực tế (Evidence) | Hạng mục còn mở (nếu có) |
| :--- | :--- | :---: | :--- | :--- |
| **Global Viewport & Zoom** (`index.html:5`, `app.js:8-18`) | Meta viewport & event listeners toàn app | ⚠️ TRADE-OFF | Chặn hoàn toàn pinch-to-zoom, double-tap/multi-touch, `Ctrl + +/-/wheel` bằng `maximum-scale=1,user-scalable=no` (theo yêu cầu khóa zoom trước đó); đánh đổi chuẩn WCAG 1.4.4. | Giữ nút cỡ chữ `100% / 112.5% / 125%` ở `#/settings`; chỉ gỡ khóa zoom nếu đổi chính sách sản phẩm. |
| **PWA Mobile Install Notice & Settings** (`pwa.js`, `screens.js`) | Startup modal trên Mobile/Tablet/iPad + Card trong `#/settings` | ✅ ĐẠT | Không còn `.pwa-banner` trên Dashboard; không có nút `X` thừa trên popup mobile; bản Standalone bỏ qua popup để vào thẳng Onboarding (lần 1) hoặc Dashboard (lần 2+). | Dọn CSS `.pwa-banner*` không còn dùng trong đợt cleanup sau. |
| **Onboarding `#/welcome`** (`screens.js:135-170`) | Fullscreen blur overlay + `inert` trên `.sb`, `.hdr`, `.bn`, `.app-footer` | ✅ ĐẠT | Khóa nền chuẩn xác, ẩn Robot FAB & bottom nav, validate tên khoảng trắng (`"   "` báo lỗi đỏ), cho phép bỏ trống dùng `"Người học"`. | Đạt yêu cầu. |
| **Dashboard `#/dashboard`** (`screens.js:172-241`) | Lưới 12 cột, tách rõ Nhóm 1 (L·R có chấm) & Nhóm 2 (W·S tự luyện) | ✅ ĐẠT | Tách bạch minh bạch điểm L/R thực tế vs W/S chưa hỗ trợ chấm tự động; nhãn CEFR/TOEIC ghi rõ `Chỉ số tham khảo`. | Đạt yêu cầu. |
| **Từ điển `#/dictionary`** (`dictionary.js:87-104`) | Subheader + 3 tabs + Search + Collapsible Filter + Split list/detail | ✅ ĐÃ VÁ (`22a21ce`) · ⚠️ NHỎ | **Đã vá `dictionary.js:89`:** hiển thị đúng `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` (bỏ fallback `100`/`815`, chuẩn `toLocaleString('vi-VN')`). Lưu ý: tab `Thuật ngữ liên quan` chưa có thẻ chi tiết khi bấm vào mục; `acadDetail` có nhánh fallback đọc `w.meaning_vi` nhưng thực tế 720/720 từ đều có `senses[]` nên đi qua `detailCard()`. | Mở chi tiết khi bấm `Thuật ngữ liên quan` & thêm liên kết chéo 407 từ với A–Z. |
| **Ngữ pháp `#/grammar`** (`content.js:313-330`) | Split pane (trái tìm/lọc, phải sticky card + quiz) / Mobile modal | ✅ ĐÃ VÁ P0 (`22a21ce`) · ⚠️ CÒN MỞ UX | **Đã vá `content.js:317`:** bổ sung `\|\| q.prompt` nên 49 bài Nhóm 8 đã hiển thị đủ câu dẫn. **Vẫn còn mở:** `content.js:314` vẫn cắt `.slice(0, 3)` ẩn `308` câu Q4–Q5 và không hiện `q.explanation`; 70 bài Nhóm 1–7 trong JSON vẫn lặp 35 mẫu câu. | Mở Q4–Q5 + `q.explanation` và cập nhật 351 câu theo `DATA_DUPLICATE_REPORT.md`. |
| **Nghe hiểu `#/listening`** (`content.js:419-470`, `shared.js:454`) | Player bên trái + Câu hỏi sticky bên phải / Mobile tabs | ⚠️ CẢNH BÁO | Subheader báo đúng `243` bài hoạt động; Part 1/3/4 ổn định. **Vẫn còn mở (P1):** **Part 2 không xáo trộn đáp án** ở bất kỳ đâu (`shared.js:454` khóa `const perm=ch.map((_,i)=>i)`), trong khi `111/145` câu có `answerIndex == 0` -> người học bấm chọn A đúng >75% số bài. | Bật permutation an toàn cho Part 2 (đồng bộ `shared.js` audio playback + `content.js` + `learn.js`) hoặc cân bằng JSON thô. |
| **Đọc hiểu `#/reading`** (`content.js:550-583`) | Passage bên trái (`[1]–[4]` tương tác ở Part 6) + Câu hỏi phải | ✅ TỐT | `rd-blank` đạt ≥44×44px, nhảy thẳng tới câu tương ứng và đổi sang tab Câu hỏi trên `<900px`; 39 bài `lr-*` đã được `displayPerm`/`makePerms` xáo trộn đáp án lúc hiển thị. | Sửa tiêu đề 2 bài trùng tên và 6 bài `"Part 7"` trong JSON ở bước biên tập. |
| **Luyện Nói `#/speaking`** (`content.js:656-672`) | Chips chọn đề + Câu mẫu + Ghi âm `MediaRecorder` | ⚠️ THIẾU NỘI DUNG | Giao diện ổn, ghi âm thật (không giả lập). Vẫn chưa hiển thị `sampleAnswer`, `usefulPhrases`, `prepNotes`, `tips` sẵn có trong JSON và chưa tách nhãn IELTS vs TOEIC. | Mở rộng hiển thị gợi ý & đáp án mẫu thu gọn (`<details>`) từ JSON thật. |
| **Luyện Viết `#/writing`** (`content.js:688-715`) | Chips chọn đề + Textarea + Đếm từ + Lưu nháp | ✅ ĐÃ VÁ NHÃN (`22a21ce`) · ⚠️ CÒN MỞ UX | **Đã vá `content.js:698-706` & `components.css`:** hiển thị tên `x.type` và `.wrap-chips` không tràn trên `320×740`. **Vẫn còn mở:** **143 pill chips** liên tiếp vẫn chiếm chiều cao lớn và vẫn bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`. | Chuyển 143 chip sang `<select>` hoặc lọc theo `task` + `<details>` xem gợi ý viết. |
| **Quản lý dữ liệu `#/data`** (`screens.js:245-285`) | 2 card: Sao lưu JSON & Trạng thái kho dữ liệu | ✅ ĐÃ VÁ SỐ LIỆU (`22a21ce`) · ⚠️ CÒN MỞ LỖI CỜ | **Đã vá:** hiển thị đúng `243 hoạt động / 337 tổng` (Nghe), `127 hoạt động / 162 tổng` (Đọc), `3.897 hoạt động / 4.003 tổng` (Part 5). **Vẫn còn mở:** `DATA_STATS.ready = !!(m\|\|g\|\|l\|\|rAll\|\|p5All)` khiến chỉ cần 1 nguồn tải thành công là các nguồn lỗi khác vẫn hiện số fallback cũ mà không báo `"Chưa xác minh"` hay nút thử lại. | Tách trạng thái từng nguồn (`idle/loading/ok/error`) + nút thử lại ở vòng sửa code tiếp theo. |
| **Offline & Service Worker** (`sw.js`) | Cache-first cho App Shell (`r8`, 33 tài nguyên); bỏ qua `data/**` | ✅ TRUNG THỰC | Cả `#/settings` và `#/data` nêu rõ **App Shell + IndexedDB** chạy ngoại tuyến ngay, còn JSON bài học cần mạng lần đầu để tải theo nhu cầu. Kiểm thử offline `/Toeic/` hoạt động ổn định. | Giữ nguyên kiến trúc trung thực. |
