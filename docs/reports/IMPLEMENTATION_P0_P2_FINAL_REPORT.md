# BÁO CÁO TỔNG KẾT TRIỂN KHAI & KIỂM ĐỊNH CHẤT LƯỢNG DỮ LIỆU P0–P2 (ĐÃ ĐỐI CHIẾU)

- **Dự án:** TOEIC Dictionary & Workspace (`v2.96.18`)
- **Kho tham chiếu:** `vuphuc1996/Toeic` · Nhánh bắt buộc: `candidate`
- **Trạng thái GitHub Remote (đối chiếu từ kiểm tra độc lập):**
  - Commit tham chiếu cũ: `22a21ce67def78e926033ca924c6b0166b1eeb97`
  - Commit trung gian trên `candidate`: `bc22aac464b8aec9109a2970490d4c02f0893d71`
  - **Remote HEAD tại thời điểm kiểm tra (`candidate`):** `add75a07ec957d3b60e83fe0da1d1a0641403356` (Parent: `bc22aac464b8aec9109a2970490d4c02f0893d71`)
  - **`main` HEAD đã kiểm tra:** `8c8ade38fab21a0177edc585afb24e12e83adcb0`
  - So sánh `22a21ce` -> `add75a07`: `2` commits ahead, `0` behind; `38` files changed (`8` source/SW files, `18` report files, `12` QA files, `0` `data/**` files changed, `0` report files deleted). Không quy kết tác giả của hai commit trên remote khi chưa có bằng chứng định danh thêm.
- **Xác minh Git cục bộ trên `/app/applet`:** **`NOT_VERIFIED_NO_DOT_GIT`** (thư mục `.git` không tồn tại trong `/app/applet`; hai commit tồn tại trên GitHub remote không được đồng nhất với hành động Git của working copy cục bộ).
- **Bảo toàn dữ liệu `data/**`:** **`0` tệp JSON bị sửa đổi** (`89/89` tệp JSON hợp lệ và có bảng SHA256 độc lập từng tệp trong `docs/reports/FINAL_ACCEPTANCE_AUDIT.md`).
- **Giới hạn thao tác:** **KHÔNG commit · KHÔNG push · KHÔNG deploy · KHÔNG mở PR · KHÔNG chạm `main`.**

---

## 1. Bảng tổng hợp trạng thái từng hạng mục (P0–P2)

| Giai đoạn | Hạng mục | Trạng thái nghiệm thu | Bằng chứng & ghi chú đối chiếu |
| :--- | :--- | :---: | :--- |
| **P0** | Listening Part 2 Runtime Answer Shuffle (`#/listening`, `#/mocktest`, `speechSynthesis` TTS text remap, `formatExplanationHtml`, pause/reload, retry) | **`ACCEPTED_WITH_MANUAL_QA_PENDING`** | `docs/reports/P0_LISTENING_PART2_SHUFFLE_FIX_REPORT.md` · `qa/test_p0.mjs` (`10/10` PASS bằng TTS stub **xác nhận thứ tự nội dung TTS được gửi vào `speechSynthesis`**; nghe âm thanh thực tế trên thiết bị vật lý là **`NOT TESTED`**). |
| **P1-A** | Gia cố `DATA_STATS` trên `#/data` & `loader.js` (per-source state, không số giả, retry, offline/cache, `sw.js` `r9`) | **`ACCEPTED_AUTOMATED_TESTED`** | `docs/reports/P1_DATA_STATS_RESILIENCE_REPORT.md` · `qa/test_p1a.mjs` (`8/8` PASS). Lưu ý: `DATA_STATS.vocab` đọc **`manifest.totalWords` (`Tổng số từ theo manifest`)**, chưa xác nhận đọc/kiểm tra độc lập 26 shard `A.json..Z.json`. |
| **P1-B** | Sửa UX Quiz Ngữ pháp (`#/grammar`: bỏ `.slice(0,3)` mở lại 308 câu Q4–Q5, thêm `.chip.ok`/`.chip.bad` + `q.explanation`, chấm 5/5) | **`ACCEPTED_AUTOMATED_TESTED`** | `docs/reports/P1_GRAMMAR_UX_FIX_REPORT.md` · `qa/test_p1b.mjs` (`8/8` PASS). Không sửa dữ liệu `lessons.json`. |
| **P1-C** | Thẩm định biên tập 351 đề xuất viết lại Grammar (`71` bài, `6` đợt) & đối chiếu 770 câu | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | `docs/reports/P1_GRAMMAR_351_EDITORIAL_REVIEW.md` (`351` hiện tại `duplicate_exact`; `342` đề xuất đạt `distinct_learning_objective`, `9` mục `needs_editorial_review` — **chưa được duyệt**, gồm `present-perfect-q2` đã hiệu đính không dùng `ago`/`since` sai thì). |
| **P2-A** | Thẩm định 5 cặp near-duplicate Part 5 (`p5-sc-533`/`671`, `185`/`new-571`, `216`/`766`, `400`/`new-160`, `480`/`705`) | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | `docs/reports/P2_PART5_NEAR_DUP_REVIEW.md` (`3` `near_duplicate_same_objective`, `2` **`semantic_duplicate_same_objective`** cho `400`/`new-160` và `480`/`705` do khác từ ngữ bề mặt). Không sửa hoặc archive câu hỏi. |
| **P2-B** | Kiểm kê `editorialStatus` & `mockEligible` toàn bộ `data/**` (`89` tệp JSON) theo 3 nhóm applicability | **`REVIEW_COMPLETED_NO_SOURCE_CHANGE`** / **`PROPOSED_ONLY`** | `docs/reports/P2_EDITORIAL_STATUS_AUDIT.md`: Nhóm 1 (`243` Listening active + `28` Reading active [`4` P6 + `24` P7] thiếu status); Nhóm 2 (`irregular-verbs`, `categories`, `manifest`, `robot`, `ielts-bridge`, 9 tệp `learning-path`); Nhóm 3 (`A–Z` 267/2.384 có `approved`, `grammar`, `academic`, `related-terms`, `speaking`, `writing`, `placement`). Bảo toàn `94` Listening reserve, `22` Reading reserve, `13` Reading archived, `106` Part 5 archived duplicate. |
| **Mở rộng & Duyệt nội dung** | Kiểm thử âm thanh thực tế P0 trên thiết bị + phê duyệt áp dụng dữ liệu P1-C / P2-A / P2-B | **`PROPOSED_ONLY`** *(Chờ phê duyệt / Manual QA)* | Xem chi tiết hành động tiếp theo trong `docs/reports/FINAL_ACCEPTANCE_AUDIT.md` & `FINAL_ACCEPTANCE_AUDIT_ISSUES.json`. |

---

## 2. Tệp mã nguồn & kiểm thử đã đối chiếu trên working copy

### 2.1 Tệp mã nguồn runtime (`8` tệp — không sửa thêm ở vòng đối chiếu)
1. `assets/js/modules/shared.js` — `SHA256: c5c25a5e87009b8b48d5d45654a275c52d3ad1f1ff1fb45b100851f53fe3c177`
2. `assets/js/modules/learn.js` — `SHA256: bb2db992f33c476a41064f3726402c5af87b83ebfe5abde4fbc5fbbfb3101b63`
3. `assets/js/ui/buddy.js` — `SHA256: 3c2df3e5fd91f89324c4cde81616e18da1ce22539f99bbe9081990463017d8ba`
4. `assets/js/modules/content.js` — `SHA256: 13a8feda99521af3eab1c5d54844f62bede2a765384e87a1f1bc794c04f2e060`
5. `assets/js/modules/screens.js` — `SHA256: 03fcd58b904edf2b993f7c8d1d4f1ca46b26d1e9110e72b370e4d1f35e22c475`
6. `assets/js/data/loader.js` — `SHA256: c101570af20cf3539a388ab242304dcaf20fb8ec14f00d61fa7b948bfe8d762f`
7. `assets/css/components.css` — `SHA256: d42be95c03f489a49800b70da78be6ea1d6fd78c058fb78dfbefe1e4f4b220d3`
8. `sw.js` (`CACHE_VERSION` -> `toeic-workspace-shell-v2.96.18-r9`) — `SHA256: 804f3e20d7818f247d142446203d3d040c8bf01c73187907c531db1181ba8a57`

### 2.2 Kịch bản kiểm thử Playwright bổ sung (`3` tệp trong `qa/`)
1. `qa/test_p0.mjs` — `SHA256: 36266f144eb68c8e5834fc6d7c905e0af02d6349a31b24de50dae975df7e1213`
2. `qa/test_p1a.mjs` — `SHA256: 57b5f7b765405fff8929de5606349e1f7cb0ef8211451c09824e1e62a498b941`
3. `qa/test_p1b.mjs` — `SHA256: 16e238881ed7e89ed5973ef737ecdd80eb6854efb543ab5e66873cf839c07590`

---

## 3. Dấu vân tay nguồn (`SOURCE_TREE_SHA256`) & SHA256 `data/**`

- **Bảng 89/89 SHA256 độc lập của từng tệp `data/**/*.json`** và **đặc tả đầy đủ thuật toán `SOURCE_TREE_SHA256`** (tập path, sắp xếp, encoding, phân cách dòng, thư mục loại trừ, số lượng tệp) được công bố đầy đủ trong `docs/reports/FINAL_ACCEPTANCE_AUDIT.md`.
- **`SOURCE_TREE_SHA256` cây Ứng dụng + Dữ liệu (138 tệp; loại trừ `docs/`, `qa/`, `.aistudio/`, `node_modules/`, `.git/`):** **`4b25964d3ac02f6a8c0836efcdc010ba8a4fb874b5f7b8cabe3231a913653ad8`**.
