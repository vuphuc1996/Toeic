# KIỂM ĐỊNH TRẠNG THÁI BIÊN TẬP TOÀN HỆ THỐNG (P2-B: EDITORIAL STATUS AUDIT)

- **Phạm vi:** Rà soát toàn bộ `89` tệp JSON dưới `data/**` dựa trên dữ liệu thực tế hiện có trên đĩa.
- **Nguyên tắc phân loại mới (sau rà soát đối chiếu):** Không suy luận rằng mọi dataset thiếu trường `editorialStatus` đều là dữ liệu "chưa được kiểm duyệt" hoặc cần gắn `unclassified`. Mỗi dataset được phân đúng vào **3 nhóm applicability**:
  1. **Nhóm 1 — Dataset có quy trình `editorialStatus` và cần trạng thái tường minh.**
  2. **Nhóm 2 — Dataset không sử dụng `editorialStatus` theo thiết kế schema hiện tại.**
  3. **Nhóm 3 — Dataset chưa xác định rõ applicability của `editorialStatus` (cần quyết định schema trước khi chuẩn hóa).**
- **Nguyên tắc bảo toàn:** **REVIEW_COMPLETED_NO_SOURCE_CHANGE / PROPOSED_ONLY** — bảo toàn nguyên vẹn `data/**`, giữ nguyên `94` Listening reserve, `22` Reading reserve, `13` Reading archived (`archived-reading-part5`), và `106` Part 5 archived-duplicate.

---

## 1. Phân loại toàn bộ `data/**` theo 3 nhóm Applicability

### 1.1 Nhóm 1 — Dataset có quy trình `editorialStatus` và cần trạng thái

| Dataset / Đường dẫn | Tổng trên đĩa | Active Runtime | Trạng thái hiện có trên đĩa | Mục thiếu `editorialStatus` (Cần bổ sung theo quy trình) |
| :--- | :---: | :---: | :--- | :--- |
| **`data/listening/listening-library.json`** | **337** bài (`710` Q) | **243** bài (`512` Q; `499` `mockEligible !== false`, `13` `mockEligible: false`) | `reserve-pending-independent-review`: **94** (`198` Q: P1 `4`, P2 `38`, P3 `28`, P4 `24`) | **243** bài active thiếu `editorialStatus` (`P1: 8, P2: 107, P3: 68, P4: 60`) |
| **`data/readings/reading-library.json`** | **162** bài (`810` Q) | **127** bài (`635` Q; `607` `mockEligible !== false`, `28` `mockEligible: false`) | `approved`: **77** (`P6: 16, P7: 61`) · `verified`: **12** (`P6: 4, P7: 8`) · `internal-editorial-reviewed`: **10** (`P6: 4, P7: 6`) · `reserve-pending-independent-review`: **22** (`P7: 22`) · `archived-reading-part5`: **13** (`P5: 13`) | **28** bài active thiếu `editorialStatus` (**`P6: 4` + `P7: 24`** = `140` Q) |
| **`data/practice/part5-sentence-completion.json`** | **4.003** câu | **3.897** câu | `approved`: **3.389** · `verified`: **508** · `archived-duplicate`: **106** | **0** *(đủ 100%)* |
| **`data/learning-path/foundation-reading-extended.json`** | **13** bài | **0** *(chưa nối UI)* | `pending-independent-editorial-review`: **13** | **0** *(đủ 100%)* |

### 1.2 Nhóm 2 — Dataset KHÔNG sử dụng `editorialStatus` (bình thường khi vắng trường cấp phần tử)

| Dataset / Đường dẫn | Tổng trên đĩa | Vai trò runtime & schema |
| :--- | :---: | :--- |
| **`data/verbs/irregular-verbs.json`** | **150** động từ | Bảng tra cứu 150 động từ bất quy tắc (`#grammar` tab động từ); không áp dụng vòng đời `reserve`/`archived`. |
| **`data/categories.json`** | **32** danh mục | Danh mục chủ điểm tĩnh. |
| **`data/manifest.json`** | `1` tệp chỉ mục | Siêu dữ liệu phát hành (`version`, `totalWords`, `letters`, `releaseAdditionIds`, `releaseRepairProfiles`). |
| **`data/robot/robot-library.json`** | `6` FAQ + `16` prompts | Tri thức trợ lý Buddy trên thiết bị. |
| **`data/ielts/ielts-bridge.json`** | `4` mức map | Bảng quy đổi Band IELTS -> CEFR. |
| **`data/learning-path/*.json` (ngoài `foundation-reading-extended` & `placement-diagnostic`)** | `9` tệp | `pre-a1-a1.json` (`23`), `b1-c1.json` (`30`), `alphabet-sounds.json` (`26`), `foundation-listening.json` (`36`), `foundation-reading.json` (`23`), `objective-criterion-map.json` (`1.163`), `objective-outcomes.json` (`11`), `objective-resource-map.json` (`11`), `placement-objective-map.json` (`3` domains + `20` maps). Không dùng trường `editorialStatus`. |
| **`data/vocabulary/batch-*.json`** (`39` tệp) | `842` dict + stubs | Tệp nhật ký lịch sử các đợt nhập từ; không nạp runtime (trạng thái biên tập nằm ở metadata header cấp tệp). |

### 1.3 Nhóm 3 — Dataset chưa xác định rõ Applicability của `editorialStatus` (Cần quyết định schema)

| Dataset / Đường dẫn | Tổng trên đĩa | Tình trạng thực tế | Lý do cần quyết định schema trước khi gắn nhãn |
| :--- | :---: | :--- | :--- |
| **`data/vocabulary/[A-Z].json`** (`26` shard) | **2.384** từ (`2.546` senses) | **`267`** từ có `editorialStatus: "approved"`, **`2.117`** từ không có trường này. | Hiện đang nửa có nửa không ở cấp từng từ; cần quyết định bỏ thống nhất hay bổ sung schema cho cả 2.384 từ, không tự ý gắn `unclassified` đồng loạt. |
| **`data/grammar/lessons.json`** | **154** bài (`770` Q) | **154** bài chưa có `editorialStatus`. | Hiện chưa khai báo `editorialStatus` trong schema bài học; trong khi P1-C đã phân biệt `71` bài có câu cần viết lại và `83` bài có câu phân biệt. |
| **`data/ielts/academic-vocab-c1-c2.json`** | **720** từ | Không có `editorialStatus`. | Từ điển học thuật bổ trợ; chưa rõ có cần trường trạng thái cấp mục hay không. |
| **`data/related-terms.json`** | **2.422** mục | Không có `editorialStatus`. | Sổ tay thuật ngữ; chưa quy định dùng `editorialStatus`. |
| **`data/ielts/speaking-bank.json`** | **17** bộ | Không có `editorialStatus`. | Ngân hàng đề nói tham khảo; chưa quy định schema `editorialStatus`. |
| **`data/ielts/writing-prompts.json`** | **140** đề | Không có `editorialStatus`. | Ngân hàng đề viết tham khảo; chưa quy định schema `editorialStatus`. |
| **`data/learning-path/placement-diagnostic.json`** | **20** câu | Không có `editorialStatus`. | Bài kiểm tra đầu vào tĩnh; cần quyết định có dùng quy trình `editorialStatus` như ngân hàng câu hỏi hay thuộc nhóm cố định như lộ trình học. |

---

## 2. Xác minh bảo toàn các nhóm dự trữ & lưu trữ

- **Listening `reserve-pending-independent-review`:** Bảo toàn nguyên **`94`** bài (`198` câu), bị lọc ngoài `#/listening` và `#/mocktest`.
- **Reading `reserve-pending-independent-review`:** Bảo toàn nguyên **`22`** bài Part 7 (`110` câu), bị lọc ngoài `#/reading` và `#/mocktest`.
- **Reading `archived-reading-part5`:** Bảo toàn nguyên **`13`** bài Part 5 (`65` câu), bị loại ngay trong `readingLibraryActive()`.
- **Part 5 `archived-duplicate`:** Bảo toàn nguyên **`106`** câu (`100` bản sao `p5-sc-1251..1350` + `6` bản trùng câu dẫn), bị loại ngay trong `practicePart5Active()`.
- **Listening `243` active & Reading `28` active (`4` Part 6 + `24` Part 7):** Vì nằm trong Nhóm 1 (dataset đã dùng quy trình `editorialStatus`), khuyến nghị gắn rõ trạng thái biên tập chính thức ở vòng cập nhật dữ liệu sau thay vì mặc nhiên coi là `approved`.
