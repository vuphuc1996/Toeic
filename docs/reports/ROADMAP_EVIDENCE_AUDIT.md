> **STATUS: SUPERSEDED (2026-12-18)** — `alphabet-sounds.json`, `foundation-listening.json`, and `foundation-reading.json` are now loaded interactively inside the `Nền tảng PRE-A1` tab (`ROAD-001`). Evidence scoring (`objective-outcomes.json`, `objective-criterion-map.json`) remains unlinked pending product approval; see `docs/reports/DECISION_LOG.md`.

# Kiểm toán Bằng chứng Lộ trình Học tập (Roadmap Evidence Audit)

- **Phạm vi:** Kiểm toán chỉ đọc (`read-only`), **không** chỉnh sửa `data/**` và **không** triển khai cơ chế tự hoàn thành 80% trong đợt này.
- **Trạng thái dữ liệu nguồn (`data/learning-path/`):**
  - `data/learning-path/objective-outcomes.json`: Định nghĩa **11 mục tiêu (objectives)** cùng chính sách đánh giá đạt chuẩn (`policy`, `criteria`).
  - `data/learning-path/objective-criterion-map.json`: Chứa **1.163 ánh xạ** (`mappings`) giữa câu hỏi và tiêu chí, bao phủ **651 câu hỏi duy nhất** (`uniqueQuestionCount`), kèm `mappingCountsByCriterion`. Mục tiêu `listening-part-1-paraphrase-recognition` hiện chưa đủ ngưỡng ngân hàng tối thiểu nên chưa được gắn ánh xạ đầy đủ.
- **Khoảng trống mã nguồn hiện tại:**
  1. **Thiếu module tính bằng chứng:** Hai tệp `assets/js/foundation-evidence.js` và `assets/js/learning-outcome-progress.js` **chưa tồn tại** trong `assets/js/` (hiện chỉ có `app.js` và `router.js`).
  2. **Thiếu cấu trúc lưu trữ trong `progress.js`:** `assets/js/data/progress.js` (`emptyProgress()` và `normalizeProgress()`) hiện chưa chuẩn hóa trường `objectiveProgress` để lưu tiến độ theo từng tiêu chí/mục tiêu.
  3. **Kiểm tra đầu vào chưa ghi vào `ctx.progress`:** Trong `assets/js/modules/content.js`, `placementSubmit()` hiện chỉ đặt `R.diagDone = true` và `redraw()`, chưa ghi kết quả `placement` hoặc ánh xạ sang `ctx.progress` / `writeProgress()`.
- **Khuyến nghị cho giai đoạn tiếp theo:** Bổ sung `foundation-evidence.js` và `learning-outcome-progress.js`, mở rộng `normalizeProgress()` thêm `objectiveProgress`, và lưu kết quả `placementSubmit()` vào `ctx.progress.placement` khi triển khai tính năng Lộ trình tự động.
