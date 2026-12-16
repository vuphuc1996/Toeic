# KIỂM ĐỊNH TRẠNG THÁI BIÊN TẬP TOÀN HỆ THỐNG (P2-B: EDITORIAL STATUS AUDIT)

- **Phạm vi:** Rà soát toàn bộ `89` tệp JSON dưới `data/**` dựa trên dữ liệu thực tế hiện có trên đĩa (không suy diễn bản ghi thiếu trường `editorialStatus` thành `approved`).
- **Nguyên tắc:** **REVIEW_COMPLETED_NO_SOURCE_CHANGE / PROPOSED_ONLY** — bảo toàn nguyên vẹn toàn bộ file `data/**`, bảo toàn `94` bài Listening dự trữ, `22` bài Reading dự trữ, `13` bài Reading lưu trữ (`archived-reading-part5`), và `106` câu Part 5 lưu trữ (`archived-duplicate`).

---

## 1. Bảng kiểm kê trạng thái biên tập trên đĩa (Toàn bộ `data/**`)

| Dataset / Đường dẫn | Tổng bản ghi trên đĩa | Active trên Runtime | `approved` | `verified` | `internal-editorial-reviewed` | `reserve-pending-independent-review` | `pending-independent-editorial-review` | `archived-*` | Thiếu `editorialStatus` (`unclassified` đề xuất) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`data/listening/listening-library.json`** | **337** bài (`710` Q) | **243** bài (`512` Q; `499` `mockEligible !== false`, `13` `mockEligible: false`) | 0 | 0 | 0 | **94** (`198` Q: P1 `4`, P2 `38`, P3 `28`, P4 `24`) | 0 | 0 | **243** active (`P1: 8, P2: 107, P3: 68, P4: 60`) |
| **`data/readings/reading-library.json`** | **162** bài (`810` Q) | **127** bài (`635` Q; `607` `mockEligible !== false`, `28` `mockEligible: false`) | **77** (`P6: 16, P7: 61`) | **12** (`P6: 4, P7: 8`) | **10** (`P6: 4, P7: 6`) | **22** (`P7: 22`, `110` Q) | 0 | **13** (`archived-reading-part5`, P5) | **28** active (**`P6: 4` + `P7: 24`** = `140` Q) |
| **`data/practice/part5-sentence-completion.json`** | **4.003** câu | **3.897** câu | **3.389** | **508** | 0 | 0 | 0 | **106** (`archived-duplicate`) | **0** |
| **`data/vocabulary/[A-Z].json`** (26 shard) | **2.384** từ (`2.546` senses) | **2.384** từ | **267** | 0 | 0 | 0 | 0 | 0 | **2.117** |
| **`data/vocabulary/batch-*.json`** (39 tệp) | **842** dict + các tệp `records` stub | **0** *(không nạp runtime; lưu trữ lịch sử batch)* | — | — | — | — | — | — | — *(metadata cấp tệp ở `editorialStatus` file header, `6` tệp thiếu)* |
| **`data/grammar/lessons.json`** | **154** bài (`770` Q) | **154** bài (`770` Q sau P1-B) | 0 | 0 | 0 | 0 | 0 | 0 | **154** |
| **`data/verbs/irregular-verbs.json`** | **150** động từ | **150** | 0 | 0 | 0 | 0 | 0 | 0 | **150** |
| **`data/ielts/academic-vocab-c1-c2.json`** | **720** từ (`720` senses) | **720** | 0 | 0 | 0 | 0 | 0 | 0 | **720** |
| **`data/related-terms.json`** | **2.422** mục | **2.422** | 0 | 0 | 0 | 0 | 0 | 0 | **2.422** |
| **`data/ielts/speaking-bank.json`** | **17** bộ | **17** | 0 | 0 | 0 | 0 | 0 | 0 | **17** |
| **`data/ielts/writing-prompts.json`** | **140** đề | **140** | 0 | 0 | 0 | 0 | 0 | 0 | **140** |
| **`data/learning-path/pre-a1-a1.json`** | **23** bài | **23** | 0 | 0 | 0 | 0 | 0 | 0 | **23** |
| **`data/learning-path/b1-c1.json`** | **30** bài | **30** | 0 | 0 | 0 | 0 | 0 | 0 | **30** |
| **`data/learning-path/placement-diagnostic.json`** | **20** câu | **20** | 0 | 0 | 0 | 0 | 0 | 0 | **20** |
| **`data/learning-path/foundation-reading-extended.json`** | **13** bài | **0** *(chưa nối runtime)* | 0 | 0 | 0 | 0 | **13** | 0 | **0** |
| **Các tệp phụ trợ khác** (`categories`, `alphabet-sounds`, `foundation-listening`, `foundation-reading`, `objective-*`, `ielts-bridge`, `robot-library`, `manifest`) | `32` cat, `26` chữ cái, `36` clip, `23` đọc cơ bản, `1.163` map, `22` robot FAQ/prompt... | Nạp theo module tương ứng (trừ 8 tệp learning-path phụ chưa nối UI) | 0 | 0 | 0 | 0 | 0 | 0 | Toàn bộ chưa có trường `editorialStatus` cấp phần tử |

---

## 2. Xác minh chi tiết các nhóm trạng thái trọng điểm

### 2.1 Listening (`243` active thiếu `editorialStatus` + `94` reserve)
- Tổng `337` bài (`710` câu):
  - **`94` bài** mang `editorialStatus: "reserve-pending-independent-review"` (`198` câu: Part 1 `4`, Part 2 `38`, Part 3 `28`, Part 4 `24`) đang được lọc chính xác tại `assets/js/modules/content.js` và `assets/js/modules/learn.js`.
  - **`243` bài** còn lại (`8` Part 1, `107` Part 2, `68` Part 3, `60` Part 4 = `512` câu) hiện **thiếu trường `editorialStatus`** (`unclassified`). Trong đó có `13` câu gắn `q.mockEligible === false` nên Mock Test chỉ chọn trong `499` câu `mockEligible !== false`.
- **Lưu ý quy trình:** Không được mặc định xem `243` bài này là `"approved"`. Cần gán nhãn chuẩn hóa `"unclassified"` (hoặc `"legacy-active-unclassified"`) cho đến khi hoàn tất rà soát độc lập, đặc biệt đối với 2 cặp Part 2 `-v2` ở vùng reserve (`batch025-part2-client-appointment*`, `batch025-part2-equipment-status*`) và tiêu đề trùng lặp của Part 1 (`part1-photocopier`, `part1-reception-plant`).

### 2.2 Reading (`28` active thiếu `editorialStatus` + `22` reserve + `13` archived)
- **Đính chính độ chi tiết từ nhận định sơ bộ:** `28` bài Reading active hiện thiếu `editorialStatus` gồm **`4` bài Part 6** và **`24` bài Part 7** (tổng `28` bài = `140` câu; không phải toàn bộ 28 bài đều là Part 6 — `reading-library.json` có tổng cộng `28` bài Part 6 trong đó `16 approved`, `4 verified`, `4 internal-editorial-reviewed`, và `4` bài thiếu `editorialStatus`: có các ID khởi đầu như `office-schedule`, `meeting-notice`, `business-travel`, `invoice-payment`...).
- **Bảo toàn đầy đủ các nhóm không active:**
  - **`22` bài Part 7** (`110` câu) giữ nguyên `reserve-pending-independent-review` (bị loại khỏi `#/reading` và `#/mocktest`).
  - **`13` bài Part 5** (`65` câu) giữ nguyên `archived-reading-part5` (bị loại ngay từ `readingLibraryActive()` trong `assets/js/data/loader.js`).

### 2.3 Part 5 (`3.897` active + `106` archived-duplicate)
- Toàn bộ **`4.003`** câu đều có `editorialStatus` tường minh: `3.389 approved`, `508 verified`, `106 archived-duplicate` (`100` câu nhân bản `p5-sc-1251..1350` + `6` bản trùng câu dẫn). Không có câu Part 5 nào bị thiếu `editorialStatus`.
- Tuy nhiên theo kết quả `P2_PART5_NEAR_DUP_REVIEW.md`, vẫn còn `5` cặp near-duplicate đang ở trạng thái `approved/verified`.

### 2.4 Vocabulary A–Z (`267` `approved` + `2.117` thiếu `editorialStatus`)
- Khác với nhận định giản lược trước đây rằng từ vựng A–Z không dùng `editorialStatus`: kiểm tra thực tế trên 26 shard `A.json..Z.json` cho thấy **`267 / 2.384` từ đã có `editorialStatus: "approved"`**, còn **`2.117 / 2.384` từ thiếu trường `editorialStatus` (`unclassified`)**.
- `39` tệp `data/vocabulary/batch-*.json` là nhật ký lịch sử các đợt nhập từ và bản vá IPA/CEFR, không được `loader.js` hay bất kỳ module runtime nào nạp trực tiếp.

### 2.5 Grammar (`154` bài thiếu `editorialStatus`)
- Toàn bộ `154` bài (`770` câu) hiện chưa có `editorialStatus`.
- Theo `P1_GRAMMAR_351_EDITORIAL_REVIEW.md`, **`83` bài** không nằm trong danh sách 351 trùng lặp (`415` câu + `4` câu không trùng của `toeic-prep-time-by-until-within`) có nội dung phân biệt (ngoại trừ 1 cặp gần giống `toeic-make-keep-find-object-adj[2]` vs `toeic-active-vs-passive-participles-feelings[2]`), trong khi **`70` bài Nhóm 1–7** (`350` câu) + `toeic-prep-time-by-until-within[1]` đang mang câu hỏi trùng lặp cần gắn cờ `needs-rewrite` / `unclassified` trước khi biên tập lại.

---

## 3. Đề xuất chuẩn hóa schema `editorialStatus` (`PROPOSED_ONLY`)

Nếu thực hiện chuẩn hóa dữ liệu trong một phase Data Update riêng về sau (sau khi được phê duyệt), khuyến nghị dùng một từ điển trạng thái thống nhất cho mọi dataset:

| Nhãn chuẩn đề xuất | Ý nghĩa | Hành vi Runtime đề xuất |
| :--- | :--- | :--- |
| `approved` | Đã kiểm định biên tập & đáp ứng chuẩn đầu ra | Hiển thị bình thường (active + mockEligible nếu không tắt) |
| `verified` | Đã kiểm định độc lập nâng cao (single-answer verified) | Hiển thị bình thường |
| `internal-editorial-reviewed` | Đã rà soát nội bộ, chờ hậu kiểm độc lập | Hiển thị bình thường (hoặc gắn badge nội bộ trên `#/data`) |
| `unclassified` | Bản ghi hiện có trên runtime nhưng **chưa có trường `editorialStatus`** | Thay thế giá trị thiếu `undefined` cho `243` Listening, `28` Reading (`4` P6 + `24` P7), `154` Grammar, `2.117` Vocab A–Z, `720` Academic, `2.422` Related Terms... |
| `reserve-pending-independent-review` | Kho dự trữ chờ duyệt độc lập | Ẩn khỏi UI luyện tập & Mock Test (`94` Listening, `22` Reading) |
| `pending-independent-editorial-review` | Kho learning-path mở rộng chờ duyệt | Chưa nối UI (`13` bài `foundation-reading-extended.json`) |
| `archived-duplicate` / `archived-reading-part5` | Dữ liệu lưu trữ do trùng lặp hoặc chuyển phân loại | Lọc loại khỏi runtime (`106` Part 5, `13` Reading) |
