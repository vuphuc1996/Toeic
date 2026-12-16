# BÁO CÁO QA TỔNG KẾT HỆ THỐNG (SYSTEM QA FINAL REPORT)

- **Phiên bản:** `v2.96.18` (Service Worker shell cache `toeic-workspace-shell-v2.96.18-r8`; `data/manifest.json` đang ghi `2.96.6`)
- **Kiểm tra Git Baseline:** `.git` không hiện diện trong môi trường `/app/applet` (`git status` trả `fatal: not a git repository`). Trạng thái branch `candidate` / SHA `a6a15bf600e04faefc8de956094081f85d358056` **NOT VERIFIED** qua git (được thay bằng chữ ký nội dung cây nguồn `SOURCE_TREE_SHA256`).
- **Dấu vân tay cây nguồn trước khi vá UI (`pre-fix`):** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
- **Dấu vân tay cây nguồn sau khi vá UI (`post-fix`):** `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`

---

## 1. Các lệnh kiểm thử thực tế đã chạy sau chỉnh sửa (Pass / Fail)

| Hạng mục / Lệnh chạy | Kết quả | Chi tiết xác minh |
| :--- | :---: | :--- |
| `npm run build` / `npm run lint` (`node --check server.mjs && find assets/js sw.js -name '*.js' -print0 \| xargs -0 -n1 node --check`) | **PASS** | 0 lỗi cú pháp trên toàn bộ tệp JS (`server.mjs`, `sw.js`, `assets/js/**`). |
| `node qa/run_qa.mjs` (`15` viewports × `16` routes + `28` luồng hành vi trên `/` và `/Toeic/`) | **PASS** | `0` tràn ngang, `0` lỗi console/pageerror, `0` nút `<44px`, `0` control bị cắt, pass iOS/iPadOS/Android/Standalone PWA decision tree, pass offline `/Toeic/` 3 lần xóa cache, pass Legacy User protection, pass Mocktest Buddy Lock, pass Evaluation L/R vs W/S. |
| Kiểm thử bổ sung viewport `600×360` (mobile landscape) × `16` routes + Robot Buddy | **PASS** | `0` tràn ngang, `0` control `<44px`, `0` control bị cắt, Buddy chat cao `343.47px` nằm trọn trong viewport (`inVp: true`). |
| Kiểm thử 4 bản vá P0/P1 trực tiếp trên Chromium (`#/grammar`, `#/writing`, `#/data`, `#/dictionary`) + `#/writing` trên `320×740` | **PASS** | (1) `toeic-inversion-negative-adverbs` hiển thị đủ 3 câu dẫn thật (không còn trống); (2) `#/writing` hiển thị tên đề thực (`Line Graph`, `Bar Chart`, ...) và `0px` tràn ngang trên `320×740`; (3) `#/data` hiển thị đúng `243 hoạt động / 337 tổng` (Nghe), `127 hoạt động / 162 tổng` (Đọc), `3.897 hoạt động / 4.003 tổng` (Part 5); (4) `#/dictionary` hiển thị `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` |
| Kiểm tra cấu trúc JSON & liên kết tài sản (`89` tệp JSON, `12` ảnh Part 1, `33` tài sản `sw.js`) | **PASS** | `89/89` JSON hợp lệ cú pháp; `12/12` ảnh Part 1 đã kiểm tra thị giác trực tiếp; `33/33` tệp trong `SHELL_ASSETS` tồn tại trên đĩa. |
| Xác minh git remote (`candidate` vs `a6a15bf600e04faefc8de956094081f85d358056`) | **NOT VERIFIED** | Không có `.git` trong sandbox (`/app/applet`). |

---

## 2. Những lỗi đã sửa an toàn trong phiên này (không đụng tới dữ liệu `data/**`)

1. **`assets/js/modules/content.js:317` (P0 — Ngữ pháp trắng câu dẫn):** Bổ sung `q.prompt` vào chuỗi fallback (`esc(q.question||q.sentence||q.prompt||'')`), khắc phục ngay lỗi mất hoàn toàn phần đề bài của **49 bài Ngữ pháp (245 câu hỏi)** trên giao diện thực tế.
2. **`assets/js/modules/content.js:698-706` & `assets/css/components.css:13` (P1 — Nhãn bài Viết & wrap trên 320px):** Đọc thêm khóa `x.type` trong `writingLoad()` để thay thế nhãn chung `"Đề 1 .. Đề 140"` bằng tên dạng bài cụ thể, đồng thời thêm `.chips.wrap-chips .chip` bảo đảm không tràn ngang trên `320×740`.
3. **`assets/js/modules/screens.js:17,245-285` (P1 — Sai số liệu `#/data`):** Bỏ số liệu cứng lỗi thời `335 mục` / `149 mục hoạt động`, thay bằng `DATA_STATS` + `dataLoad()` tải bất đồng bộ không chặn chuyển trang để hiển thị số liệu thực tế (`243 / 337` Nghe, `127 / 162` Đọc, `3.897 / 4.003` Part 5, `2.384` Từ vựng, `154 bài · 150 ĐTBQT`).
4. **`assets/js/modules/dictionary.js:89` (P2 — Số liệu Từ điển):** Gỡ fallback lỗi thời `100` / `815` và chuẩn hóa `.toLocaleString('vi-VN')` thành `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.`
5. **`sw.js:1`:** Tăng `CACHE_VERSION` lên `'toeic-workspace-shell-v2.96.18-r8'` để trình duyệt cập nhật shell mới.

---

## 3. Bảo toàn dữ liệu & Các vấn đề nội dung chờ duyệt biên tập (chưa tự sửa `data/**`)

- **Bảo toàn tuyệt đối:** `0` thay đổi trong `data/**`; `0` thay đổi ID, `answerIndex`, `choices`, thuật toán SRS, quy tắc Flashcards 10 từ/phiên, cơ chế Mock Test, Robot Buddy, IndexedDB, `localStorage`.
- **Các hạng mục dữ liệu cần xử lý theo phê duyệt biên tập tiếp theo (theo 11 báo cáo):**
  1. Thay thế **70 bài Ngữ pháp Nhóm 1–7 (`350` câu)** + **1 câu trùng Nhóm 8** (`by/until`) theo bảng **351 dòng chi tiết** trong `docs/reports/DATA_DUPLICATE_REPORT.md` và chuẩn hóa khóa `prompt` → `question` + cấp `id` cho 49 bài Nhóm 8.
  2. Điền nghĩa tiếng Anh thật (`definition_en`) cho **720/720 từ** trong `data/ielts/academic-vocab-c1-c2.json`.
  3. Cân bằng `answerIndex` ở **111/145 bài Part 2** (`listening-library.json`) và `part5-sentence-completion.json` (`1.757/3.897` đang là `0`), hoặc bật xáo trộn khéo cho Part 2 ở runtime nếu chọn phương án code.
  4. Sửa tiêu đề `part1-photocopier` (`Collecting printed documents` → `Operating a photocopier`), làm rõ bối cảnh `part1-reception-plant`, thay ảnh AI `part1-supermarket-shelf.jpg` (lỗi `"Vegetsbles"`), phân biệt 2 bài Reading trùng tiêu đề `Job Posting: Junior Supply Chain Analyst`, và gắn `editorialStatus` cho `243` Listening active + `28` Reading active + `154` Grammar.
  5. Quyết định dọn dẹp theo `docs/reports/CLEANUP_CANDIDATES.md` (chưa tự động xóa file).

---

## 4. Danh sách đầy đủ 11 báo cáo kiểm định trong `docs/reports/`

1. `docs/reports/SYSTEM_AUDIT_EXECUTIVE.md`
2. `docs/reports/SYSTEM_AUDIT_DATA_MATRIX.md`
3. `docs/reports/SYSTEM_AUDIT_ISSUES.json`
4. `docs/reports/DATA_DUPLICATE_REPORT.md`
5. `docs/reports/DATA_STATUS_AUDIT.md`
6. `docs/reports/CONTENT_LOCATION_CONTEXT_AUDIT.md`
7. `docs/reports/UI_UX_POSITION_AUDIT.md`
8. `docs/reports/DATA_DEVELOPMENT_ROADMAP.md`
9. `docs/reports/CLEANUP_CANDIDATES.md`
10. `docs/reports/SYSTEM_QA_FINAL_REPORT.md`
11. `docs/reports/CHANGELOG.md`
