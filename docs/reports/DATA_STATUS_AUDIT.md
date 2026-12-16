# KIỂM ĐỊNH TRẠNG THÁI DỮ LIỆU & LUỒNG NẠP RUNTIME (DATA STATUS AUDIT — ĐÃ HIỆU ĐÍNH)

- **Mục tiêu:** Đối chiếu toàn bộ trạng thái biên tập (`editorialStatus`, `mockEligible`), số lượng bản ghi đang hoạt động (active), dự trữ (`reserve-pending-independent-review`), lưu trữ (`archived-*`), các mục **chưa phân loại biên tập (`unclassified`)**, và độ khớp với runtime + `#/data`.
- **Nguyên tắc phân loại mới:** Các bài đang thiếu `editorialStatus` (`243` Listening active, `28` Reading active, `154` Grammar, `20` Placement Diagnostic) được ghi rõ là **`unclassified` (chưa phân loại biên tập)** — tuyệt đối không tự suy diễn thành `approved`.

---

## 1. Bảng tổng hợp trạng thái trên đĩa vs. Runtime thực tế

| Kho dữ liệu | Tổng trên đĩa | Đang hoạt động (Active) | Dự trữ (`reserve-pending-independent-review`) | Lưu trữ (`archived-*`) | Thiếu `editorialStatus` (`unclassified`) | Hành vi bộ lọc Runtime & Lưu ý Permutation |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Từ vựng chính A–Z (`data/vocabulary/[A-Z].json`)** | `2.384` từ (`2.546` senses) | `2.384` | `0` | `0` | `2.384` (không dùng field này) | Khớp 100% `data/manifest.json` (`totalWords: 2384`; A1 `65`, A2 `264`, B1 `488`, B2 `877`, C1 `690`). Trong `senses[]`, `405` từ đã có `synonyms`, `210` từ đã có `antonyms`, `1.978` thiếu cả hai. |
| **Batch Vocabulary (`data/vocabulary/batch-*.json`)** | `39` tệp (`842` mục dict) | `0` nạp riêng | `0` | `0` | `—` | Không được JS import; `842/842` từ đã hợp nhất vào 26 shard A–Z. |
| **Học thuật C1–C2 (`data/ielts/academic-vocab-c1-c2.json`)** | `720` từ (`720` senses) | `720` | `0` | `0` | `720` (`unclassified`) | Tải ở `#/dictionary` tab `Học thuật C1-C2`. **`720/720` có `senses[].definition_en` tiếng Anh thật** (`0` trùng `meaning_vi`). |
| **Thuật ngữ liên quan (`data/related-terms.json`)** | `2.422` mục | `2.422` | `0` | `0` | `2.422` (`unclassified`) | Tải ở `#/dictionary` tab `Thuật ngữ liên quan`. |
| **Ngữ pháp (`data/grammar/lessons.json`)** | `154` bài (`770` Qs + `169` legacy `exercises`) | `154` bài (`462` Q hiển thị / `770` Q trên đĩa) | `0` | `0` | **`154` (`unclassified`)** | `content.js:317` đã vá đọc `q.prompt` (`22a21ce`). `content.js:314` vẫn cắt `.slice(0, 3)` ẩn **308 câu Q4–Q5**. Runtime `content.js:247` có dùng `displayPerm` xáo trộn đáp án. |
| **Động từ bất quy tắc (`data/verbs/irregular-verbs.json`)** | `150` mục | `150` | `0` | `0` | `150` (`unclassified`) | Nạp đủ ở `#/grammar` tab `150 Động từ bất quy tắc`. |
| **Nghe hiểu (`data/listening/listening-library.json`)** | `337` bài (`710` Q) | **`243`** (`512` Q; `499` `mockEligible !== false`) | **`94`** (`198` Q: P1 `4`, P2 `38`, P3 `28`, P4 `24`) | `0` | **`243` active (`unclassified`)** | `content.js:415` & `learn.js:292` lọc `reserve-pending-independent-review`. **Part 3 & 4 được xáo trộn đáp án tại runtime**, nhưng **Part 1 (có chủ đích theo audio A–D) và Part 2 (`111/145` `answerIndex: 0`) KHÔNG được xáo trộn** (`shared.js:454`). |
| **Đọc hiểu (`data/readings/reading-library.json`)** | `162` bài (`810` Q) | **`127`** (`approved: 77`, `verified: 12`, `internal: 10`, **`unclassified: 28`**) | **`22`** (Part 7, `110` Q) | **`13`** (`archived-reading-part5`, `65` Q) | **`28` (`unclassified`: 4 Part 6 + 24 Part 7)** | `loader.js:30` loại `archived-reading-part5`; `content.js:532` & `learn.js:304` loại `reserve`. **Tất cả Reading đều được `displayPerm`/`makePerms` xáo trộn đáp án lúc hiển thị**, nên `39` bài `lr-*` có `answerIndex: 0` thô không làm lộ đáp án A trên UI. |
| **Part 5 (`data/practice/part5-sentence-completion.json`)** | `4.003` câu | **`3.897`** (`approved: 3.389`, `verified: 508`) | `0` | **`106`** (`archived-duplicate`) | `0` | `loader.js:32` loại `archived-duplicate`; `learn.js:281` nạp vào Mock Test. **`makePerms` (`learn.js:154`) xáo trộn đáp án lúc hiển thị và lưu `m.perms`**, nên tỷ lệ thô `45.1%` đáp án `0` không lệch đáp án hiển thị A/B/C/D cho người học. |
| **Speaking (`data/ielts/speaking-bank.json`)** | `17` bộ | `17` | `0` | `0` | `17` (`unclassified`) | Tải ở `#/speaking` (`content.js:102`). Nội dung là IELTS Speaking Parts 1–3; `sampleAnswer`, `usefulPhrases`, `prepNotes` chưa render trên UI. |
| **Writing (`data/ielts/writing-prompts.json`)** | `140` đề | `140` | `0` | `0` | `140` (`unclassified`) | Đã vá đọc `x.type` (`22a21ce`), nhưng vẫn hiển thị 143 chip dài và bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`. |
| **Lộ trình & Đầu vào (`data/learning-path/*.json`)** | `11` tệp | `3` tệp (`pre-a1-a1.json` 23 bài, `b1-c1.json` 30 bài, `placement-diagnostic.json` 20 câu) | `8` tệp JSON bổ sung chưa nối runtime | `0` | `20` câu Placement (`unclassified`) | `content.js:122` chỉ tải `pre-a1-a1.json` & `b1-c1.json`, plus `placementDiagnostic()`. |

---

## 2. Chi tiết phân tích theo nhóm trạng thái

### 2.1 Listening (`data/listening/listening-library.json`)
| `editorialStatus` | Part 1 | Part 2 | Part 3 | Part 4 | Tổng bài | Tổng câu hỏi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`unclassified` *(Thiếu trường / đang chạy active)*** | 8 | 107 | 68 | 60 | **243** | **512** (`499` `mockEligible !== false`) |
| `reserve-pending-independent-review` | 4 | 38 | 28 | 24 | **94** | **198** |
| **Tổng cộng** | **12** | **145** | **96** | **84** | **337** | **710** |

### 2.2 Reading (`data/readings/reading-library.json`)
| `editorialStatus` | Part 5 | Part 6 | Part 7 | Tổng bài | Tổng câu hỏi | Đưa vào `#/reading`? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `approved` | 0 | 16 | 61 | **77** | 385 | Có |
| `verified` | 0 | 4 | 8 | **12** | 60 | Có |
| `internal-editorial-reviewed` | 0 | 4 | 6 | **10** | 50 | Có |
| **`unclassified` *(Thiếu trường / đang active)*** | 0 | 4 | 24 | **28** | 140 | Có (chờ gán status biên tập) |
| `reserve-pending-independent-review` | 0 | 0 | 22 | **22** | 110 | Không (bị lọc ở `content.js:532` & `learn.js:304`) |
| `archived-reading-part5` | 13 | 0 | 0 | **13** | 65 | Không (bị lọc ở `loader.js:30`) |
| **Tổng cộng** | **13** | **28** | **121** | **162** | **810** | **127 active** (`635` Qs) |

### 2.3 Part 5 (`data/practice/part5-sentence-completion.json`)
- `approved`: `3.389` | `verified`: `508` | `archived-duplicate`: `106` (`100` nhân bản `p5-sc-1251..1350` + `6` trùng câu dẫn).
- Tổng `3.897` active (`mockEligible` chưa khai báo tường minh nên mặc định vào Mock Test; `makePerms` xáo trộn khi làm bài).

---

## 3. Sai lệch `#/data` & `#/dictionary` (đã vá trong `22a21ce`) & Hạn chế `DATA_STATS` cần gia cố

| Vị trí | Trước `22a21ce` | Hiện tại (`22a21ce`) | Khoảng trống còn lại trong `screens.js:247-283` |
| :--- | :--- | :--- | :--- |
| `screens.js` (`#/data`) | Hardcode `335` nghe / `149` đọc | Đọc động `243/337` nghe, `127/162` đọc, `3.897/4.003` Part 5 | `DATA_STATS.ready = !!(m \|\| g \|\| l \|\| rAll \|\| p5All)` chỉ cần **1 trong 5 nguồn** thành công là coi toàn bộ `ready = true`! Các nguồn fetch lỗi giữ nguyên giá trị mặc định cũ (`2384`, `243/337`, `127/162`, `3897/4003`), không báo `"Chưa xác minh"` theo từng nguồn và không có nút tải lại. |
| `dictionary.js:89` | `D.acad.length\|\|100` · `D.terms.length\|\|815` (`2422`) | `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` | Đã chuẩn `toLocaleString('vi-VN')`. |

**Kế hoạch thiết kế gia cố `DATA_STATS` (chỉ lập kế hoạch, chưa sửa mã nguồn ở vòng này):**
- Tách `DATA_STATS` thành bản đồ từng nguồn (`manifest`, `grammar`, `listening`, `reading`, `part5`) với `{ status: 'idle'|'loading'|'ok'|'error', active, total, errorAt }`, giữ `ready` chỉ dùng cho tương thích hoặc suy từ trạng thái từng dòng.
- Chỉ cập nhật số đếm cho nguồn nào `Promise.allSettled` trả về `'fulfilled'` và dữ liệu hợp lệ; nguồn `'rejected'` giữ `status: 'error'`, UI hiển thị rõ `"Chưa xác minh (lỗi nạp)"` kèm nút `"Thử kiểm tra lại"` xóa `error` và gọi lại `triggerDataLoad(true)`.
