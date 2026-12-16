# NHẬT KÝ THAY ĐỔI KIỂM ĐỊNH & VÁ LỖI (CHANGELOG)

- **Phạm vi phiên làm việc:** Kiểm định toàn hệ thống TOEIC Dictionary (`v2.96.18`), lập 11 báo cáo kỹ thuật/biên tập trong `docs/reports/`, và chỉ áp dụng các bản vá giao diện/logic an toàn không làm thay đổi dữ liệu học tập (`data/**`).
- **Pre-fix `SOURCE_TREE_SHA256`:** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
- **Post-fix `SOURCE_TREE_SHA256`:** `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`

---

## 1. Tệp mã nguồn đã chỉnh sửa (Safe UI & Logic Fixes)

| Tệp | Thay đổi cụ thể | Lý do kỹ thuật |
| :--- | :--- | :--- |
| `assets/js/modules/content.js` | (1) Dòng `317`: `q.question\|\|q.sentence\|\|''` → `q.question\|\|q.sentence\|\|q.prompt\|\|''`<br>(2) Dòng `698`: `x.title\|\|x.topic\|\|`Đề ${i+1}`` → `x.title\|\|x.topic\|\|x.type\|\|`Đề ${i+1}``<br>(3) Dòng `706`: `.chips` → `.chips.wrap-chips` | (1) Khắc phục lỗi 49 bài Ngữ pháp bị trắng phần câu dẫn do JSON lưu trong `prompt`.<br>(2) Hiển thị tên chủ điểm bài Viết (`x.type`) thay cho nhãn đánh số chung.<br>(3) Cho phép chip tiêu đề dài tự xuống dòng an toàn trên màn hình 320px. |
| `assets/css/components.css` | Thêm `.chips.wrap-chips .chip{height:auto;max-width:100%;padding:8px 14px;text-align:left;overflow-wrap:anywhere}` | Ngăn tràn ngang hoặc cắt chữ trên viewport hẹp (`320×740`) khi chip chứa tiêu đề dài ở `#/writing`. |
| `assets/js/modules/dictionary.js` | Dòng `89`: dùng `D.acad.length.toLocaleString('vi-VN')` và `D.terms.length.toLocaleString('vi-VN')`, bỏ fallback lỗi thời `100` và `815`. | Hiển thị chính xác `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` theo định dạng Việt Nam. |
| `assets/js/modules/screens.js` | Thêm `DATA_STATS`, `dataLoad()`, `triggerDataLoad()` trong `#/data` để tính số lượng active/total trực tiếp từ các hàm `loader.js` (không chặn điều hướng route). | Thay thế số liệu cứng lỗi thời (`335` nghe, `149` đọc) bằng số liệu thực (`243/337` nghe, `127/162` đọc, `3.897/4.003` Part 5). |
| `sw.js` | Tăng `CACHE_VERSION` từ `toeic-workspace-shell-v2.96.18-r7` lên `toeic-workspace-shell-v2.96.18-r8`. | Đảm bảo PWA làm mới App Shell chứa các bản vá JS/CSS ở trên. |

---

## 2. Báo cáo kiểm định mới tạo trong `docs/reports/` (11/11)

1. `docs/reports/SYSTEM_AUDIT_EXECUTIVE.md` — Tóm tắt kết quả kiểm định, mức độ P0–P3, xác nhận git/hash.
2. `docs/reports/SYSTEM_AUDIT_DATA_MATRIX.md` — Ma trận schema, số lượng, khoảng trống chất lượng của toàn bộ kho JSON.
3. `docs/reports/SYSTEM_AUDIT_ISSUES.json` — Danh sách lỗi có cấu trúc JSON (P0–P3), kèm vị trí file, dữ liệu thực tế và hướng xử lý.
4. `docs/reports/DATA_DUPLICATE_REPORT.md` — Tổng hợp trùng lặp toàn hệ thống kèm **bảng 351 dòng viết lại chi tiết cho 70 bài Grammar Nhóm 1–7 + 1 câu trùng Nhóm 8**.
5. `docs/reports/DATA_STATUS_AUDIT.md` — Kiểm định trạng thái `approved`/`verified`/`reserve`/`archived` và đối chiếu runtime vs `#/data`.
6. `docs/reports/CONTENT_LOCATION_CONTEXT_AUDIT.md` — Kiểm định địa điểm, bối cảnh, toán học, lịch, nhân vật và thẩm định trực quan 12 ảnh Part 1.
7. `docs/reports/UI_UX_POSITION_AUDIT.md` — Kiểm định giao diện 16 routes × 11 viewports (`320×740`..`1920×1080`, gồm `600×360`), vị trí, nhãn, Robot Buddy, PWA & WCAG zoom.
8. `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` — Lộ trình 4 giai đoạn nâng chất lượng dữ liệu trước khi mở rộng số lượng.
9. `docs/reports/CLEANUP_CANDIDATES.md` — Danh sách tệp/CSS/dữ liệu dư thừa đề xuất dọn dẹp (chưa xóa tự động).
10. `docs/reports/SYSTEM_QA_FINAL_REPORT.md` — Báo cáo nghiệm thu QA và xác nhận build/lint/Playwright sau chỉnh sửa.
11. `docs/reports/CHANGELOG.md` — Tệp nhật ký này.

---

## 3. Những gì KHÔNG thay đổi

- **Không sửa bất kỳ tệp nào trong `data/**`.**
- **Không sửa `index.html`, `manifest.webmanifest`, `assets/js/data/progress.js`, `assets/js/data/store.js`, `assets/js/data/evaluation.js`, `assets/js/modules/learn.js`, hoặc quy tắc Flashcards 10 từ / Mock Test / IndexedDB.**
- **Không xóa tệp dư thừa** (giữ nguyên cho tới khi chủ sở hữu phê duyệt theo `CLEANUP_CANDIDATES.md`).
- **Không tạo branch, không sửa `main`, không commit, không push.**
