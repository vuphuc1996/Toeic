# DATA QUALITY REMEDIATION REPORT — TOEIC DICTIONARY

- **Ngày kiểm định:** 2026-12-16
- **Repository / Branch mục tiêu:** `github.com/vuphuc1996/Toeic` · branch `candidate`
- **Môi trường làm việc:** `/app/applet` (`localGitVerificationStatus`: `LOCAL_GIT_UNVERIFIED` do không có thư mục `.git`)
- **Chính sách bảo vệ dữ liệu:** Tuyệt đối **KHÔNG** chỉnh sửa, **KHÔNG** xóa ID, **KHÔNG** đổi `answerIndex`/`choices`, **KHÔNG** sửa nội dung bất kỳ tệp nào trong `data/**`. Toàn bộ phát hiện được xuất thành đề xuất cần phê duyệt tại `docs/reports/DATA_CLEANUP_PROPOSALS.json` (`48` đề xuất).

---

## 1. Kết quả kiểm định kỹ thuật toàn bộ `89` tệp JSON (`data/**/*.json`)

- **Tổng số tệp JSON trong `data/`:** `89` tệp (`0` lỗi cú pháp JSON).
- **Tổng số ảnh minh họa Listening trong `assets/listening/`:** `12` ảnh (`part1-*.jpg`), tất cả `12/12` đường dẫn trong `listening-library.json` đều tồn tại trên đĩa (`0` ảnh lỗi/mất tích).
- **Kiểm tra đáp án & giải thích cốt lõi:**
  - Grammar (`154` bài · `770` câu hỏi): `0` `answerIndex` không hợp lệ, `0` câu thiếu `explanation`.
  - Part 5 (`4.003` câu hỏi = `3.897` hoạt động + `106` `archived-duplicate`): `0` `answerIndex` không hợp lệ, `0` câu thiếu `explanation`.
  - Listening (`337` bài = `243` hoạt động + `94` dự trữ): `0` `answerIndex` không hợp lệ, `0` câu thiếu `explanation`.
  - Reading (`162` bài = `127` hoạt động + `22` dự trữ + `13` `archived-reading-part5`): `0` `answerIndex` không hợp lệ, `0` câu thiếu `explanation`, `0` câu Part 6 thiếu thuộc tính `question`.

---

## 2. Phân loại bảng chuẩn hóa `editorialStatus` & `mockEligible` theo 3 nhóm

Do kho dữ liệu gồm nhiều loại tệp khác nhau (ngân hàng đề thi, kho từ điển, bảng tra cứu tĩnh, dữ liệu điều hướng), không áp dụng máy móc một schema duy nhất cho toàn bộ `89` tệp:

| Nhóm | Ý nghĩa áp dụng | Bộ dữ liệu cụ thể | Hiện trạng thực tế đã kiểm tra | Đề xuất chuẩn hóa |
|---|---|---|---|---|
| **Nhóm 1 — Bắt buộc có `editorialStatus` / `mockEligible`** | Bộ câu hỏi & bài tập có thể đi vào luyện tập có chấm điểm hoặc Mock Test L&R / Part 5 | • `data/practice/part5-sentence-completion.json` (`4.003`)<br>• `data/listening/listening-library.json` (`337`)<br>• `data/readings/reading-library.json` (`162`) | • **Part 5:** `3.389` `approved`, `508` `verified`, `106` `archived-duplicate`; `4.003/4.003` chưa có `mockEligible`.<br>• **Listening:** `94` `reserve-pending-independent-review`, `243` chưa gắn `editorialStatus`; `19` dùng `mockExamEligibility: "excluded-until-independent-review"`.<br>• **Reading:** `77` `approved`, `12` `verified`, `10` `internal-editorial-reviewed`, `22` `reserve-pending-independent-review`, `13` `archived-reading-part5`, `28` chưa gắn `editorialStatus`. | Chuẩn hóa `editorialStatus` tường minh cho `243` bài Listening & `28` bài Reading còn thiếu; bổ sung `mockEligible` (hoặc hợp nhất tên trường `mockExamEligibility` → `mockEligible`). |
| **Nhóm 2 — Không áp dụng (`Not Applicable`)** | Tài nguyên từ vựng, tra cứu tĩnh, danh mục, cấu hình hệ thống & UI | • `data/manifest.json`, `data/categories.json`<br>• `data/vocabulary/[A-Z].json` (`2.384` mục từ; `249` có `approved`, `2.135` không cần)<br>• `data/vocabulary/batch-*.json` (`39` tệp nguồn)<br>• `data/verbs/irregular-verbs.json` (`150`)<br>• `data/related-terms.json` (`2.422`)<br>• `data/ielts/academic-vocab-c1-c2.json` (`720`)<br>• `data/robot/robot-library.json` | Chỉ là từ điển / bảng tra cứu / danh mục cấu hình, không sinh đề Mock Test chấm điểm. | **Không** bắt buộc gắn `mockEligible` hay `editorialStatus` cho nhóm tra cứu này. Đề xuất lưu trữ/loại bỏ `39` tệp `batch-*.json` dư thừa sau khi duyệt. |
| **Nhóm 3 — Cần quyết định phạm vi (`Undetermined Schema Ruling`)** | Bài tập học tự luyện / nền tảng / lộ trình có mini-quiz nhưng chưa thuộc ngân hàng Mock Test chuẩn hóa | • `data/grammar/lessons.json` (`154` bài · `770` câu)<br>• `data/learning-path/pre-a1-a1.json` (`23`), `b1-c1.json` (`30`), `placement-diagnostic.json` (`20`)<br>• `data/ielts/speaking-bank.json` (`17`)<br>• `data/ielts/writing-prompts.json` (`140`) | Tất cả hiện chưa có `editorialStatus` và `mockEligible` cấp bản ghi; `writing-prompts.json` chứa cả `74` đề TOEIC Email/Memo/Proposal lẫn `66` đề IELTS Task 1/2. | Đề xuất gắn `editorialStatus` cấp câu hỏi cho `grammar/lessons.json` (để loại bỏ/thay thế `352` khe câu hỏi trùng lặp mẫu) và tách nhãn `curriculum` cho `writing-prompts.json`. |

---

## 3. Kiểm định chuyên sâu theo từng bộ dữ liệu

### 3.1. Từ điển A–Z (`data/vocabulary/[A-Z].json` + `manifest.json` + `related-terms.json`)
- **Đối khớp Manifest vs 26 Shard:** `manifest.json` khai báo `totalWords = 2.384`; tổng đọc trực tiếp từ `26` shard `A..Z.json` đạt chính xác **`2.384`** (`0` chữ cái sai lệch).
- **Chất lượng trường dữ liệu (`2.384` mục từ / `2.546` nghĩa `senses`):**
  - `2.546 / 2.546` nghĩa có đủ `meaning_vi` và `definition_en` (`0` thiếu định nghĩa tiếng Anh, `0` trường hợp `definition_en === meaning_vi`).
  - `514 / 2.546` nghĩa (`405` từ) có `synonyms`; `254 / 2.546` nghĩa (`210` từ) có `antonyms`.
  - `1.978` từ có `word_family`; `588` động từ có `verb_forms` (`v1, v2, v3, ving, vs_es`); `2.384/2.384` có `examples`, `collocations`, `tips`.
  - Trùng headword: `0` từ trùng lặp (`r-sum-n` là `résumé`, không bị trùng với mục khác).
- **Dữ liệu nguồn dư thừa phát hiện:** Thư mục `data/vocabulary/` còn `39` tệp `batch-001.json` … `batch-040.json` chứa `842` mục từ có `id` — **100% (`842/842`) đã được hợp nhất vào `A..Z.json`** và không được bất kỳ tệp `.js` hay `sw.js` nào tham chiếu. Đã đưa vào đề xuất `PROP-VOCAB-BATCH-CLEANUP`.
- **Related Terms (`data/related-terms.json`):** `2.422` thuật ngữ hợp lệ (nay đã hỗ trợ click xem chi tiết và tìm không dấu trong UI).

### 3.2. Học thuật C1–C2 (`data/ielts/academic-vocab-c1-c2.json`)
- Tổng `720` từ, schema `words[].senses[].meaning_vi` & `words[].senses[].definition_en`.
- `720/720` có đủ `definition_en` tiếng Anh (`0` thiếu, `0` trùng `meaning_vi`) và `examples`.
- Ghi nhận thực tế: `720/720` mục có `phonetic.uk === phonetic.us` (đề xuất biên tập `PROP-ACAD-UK-PHONETIC` để bổ sung IPA Anh-Anh cho các từ có khác biệt phát âm).

### 3.3. Ngữ pháp (`data/grammar/lessons.json` — `154` bài · `770` câu hỏi)
- **Phát hiện trùng lặp lớn:** Qua chuẩn hóa thân câu hỏi (`norm_txt`) trên toàn bộ `770` câu:
  - Có **`36` cụm trùng lặp** trải trên **`352` khe câu hỏi** (tức **`316` bản sao dư thừa**):
    - **7 nhóm bài học nhân bản theo mẫu chung (`35` cụm × `5` câu = `350` khe câu hỏi):** nhiều bài học trong cùng nhóm chủ điểm dùng chung bộ `5` câu hỏi giống hệt nhau từng chữ (chỉ khác `id` câu hỏi).
    - **1 cặp trùng trực tiếp (`2` khe câu hỏi):** `toeic-prepositions-of-time-by-until-within-q2` và `toeic-prep-time-by-until-within` câu 2 (câu hỏi thứ hai không có trường `id` tường minh, chỉ đảo thứ tự choices): *"The exhibition will remain open _____ Sunday evening."*
- **Kết quả thẩm định bắt buộc `9` câu hỏi ngữ pháp được gắn cờ:**

| STT | ID câu hỏi (`lessonId`) | Nội dung & Đáp án | Phân loại kiểm định | Kết luận & Hành động đề xuất |
|---|---|---|---|---|
| 1 | `present-perfect-q2` (`present-perfect`) | *"The CEO _____ the annual award ceremony last Friday evening."* → `attended` | `needs_editorial_review` | Trong bài Hiện tại hoàn thành nhưng dùng mốc `last Friday` kiểm tra Quá khứ đơn (`attended`). Cần gắn nhãn rõ *"Câu đối chiếu Hiện tại hoàn thành vs Quá khứ đơn"* hoặc thay bằng câu kiểm tra `has/have + V3`. |
| 2 | `conditionals-q3` (`conditionals`) | *"The warranty is void _____ the product is serviced by an authorized dealer."* → `unless` | `distinct_learning_objective` | Kiểm tra liên từ điều kiện phủ định `unless` (= `if ... not`). Hoàn toàn phù hợp chủ điểm Conditionals → **Giữ nguyên**. |
| 3 | `toeic-prep-time-by-until-within-q2` (`toeic-prep-time-by-until-within`) | *"The exhibition will remain open _____ Sunday evening."* → `until` | `exact_duplicate` | Trùng nguyên văn câu với `toeic-prepositions-of-time-by-until-within-q2`, lại thiếu trường `id` tường minh → **Đề xuất thay bằng câu mới về `by/until/within` và bổ sung `id`**. |
| 4 | `batch025-articles-institutional-nouns-toeic-q1` (`batch025-articles-institutional-nouns-toeic`) | *"The board reached a final _____ on the warehouse expansion."* → `decision` | `same_topic_distinct_objective` | Nằm ở bài Mạo từ & Danh từ tổ chức nhưng thực chất kiểm tra từ loại danh từ sau `a + adj`. Đề xuất thay bằng câu phân biệt `a/an/the/Ø` với danh từ định chế. |
| 5 | `gerund-infinitive-business-verbs-toeic-q3` (`gerund-infinitive-business-verbs-toeic`) | *"The manager recommended that the intern _____ the safety briefing."* → `attend` | `needs_editorial_review` | Kiểm tra **thức giả định** (`recommend that + S + V0`), không phải danh động từ/động từ nguyên mẫu. Đề xuất chuyển sang bài Subjunctive hoặc thay câu V-ing/to-V. |
| 6 | `batch025-parallel-structure-toeic-q3` (`batch025-parallel-structure-toeic`) | *"_____ you need any technical assistance, please call extension 402."* → `Should` | `needs_editorial_review` | Kiểm tra **đảo ngữ điều kiện loại 1**, lệch hoàn toàn khỏi chủ điểm Cấu trúc song song → Đề xuất thay thế. |
| 7 | `batch025-parallel-structure-toeic-q5` (`batch025-parallel-structure-toeic`) | *"All staff members must sign the attendance sheet _____ leaving."* → `before` | `needs_editorial_review` | Kiểm tra **giới từ thời gian trước V-ing** (`before leaving`), lệch chủ điểm Cấu trúc song song → Đề xuất thay thế. |
| 8 | `sentence-svo-q4` (`sentence-svo`) | *"The software is fast, reliable, and _____ to configure."* → `easy` | `distinct_learning_objective` | Kiểm tra bổ ngữ tính từ sau động từ nối `is` kết hợp cấu trúc song song. Chấp nhận được trong bài SVO/C → **Giữ nguyên**. |
| 9 | `batch026-conditionals-toeic-q1` (`batch026-conditionals-toeic`) | *"_____ the heavy traffic, the courier delivered the parcel on schedule."* → `Despite` | `needs_editorial_review` | Kiểm tra **giới từ nhượng bộ** (`Despite`), lệch hoàn toàn khỏi chủ điểm Câu điều kiện → Đề xuất thay thế. |

### 3.4. Part 5 (`data/practice/part5-sentence-completion.json` — `4.003` câu)
- `3.897` câu đang hoạt động (`approved` + `verified`), `106` câu đã được gắn `archived-duplicate`.
- Trong `3.897` câu hoạt động: **`0` câu trùng thân chuẩn hóa chính xác**, nhưng phát hiện **`23` cặp độ tương đồng cao** (cùng tập lựa chọn & độ tương đồng Jaccard `>= 0.60`), bao gồm **5 cặp được rà soát trọng điểm**:

| Cặp ID | Nội dung đối chiếu thực tế | Phân loại | Đề xuất |
|---|---|---|---|
| `p5-sc-533` & `p5-sc-671` | *"Is Ms. Kim familiar _____ the new inventory software?"* vs *"Ms. Kim is familiar _____ the new payroll software."* (cùng đáp án `with` & cùng 4 lựa chọn) | `near_duplicate_same_objective` | Giữ `p5-sc-533`, chuyển `p5-sc-671` sang `archived-duplicate` hoặc viết lại bối cảnh khác. |
| `p5-sc-185` & `p5-new-571` | *"Staff members are encouraged to _____ energy by turning off monitors at night."* vs *"...turning off idle monitors."* (cùng 4 lựa chọn) | `near_duplicate_same_objective` | Giữ `p5-sc-185`, đánh dấu/viết lại `p5-new-571`. |
| `p5-sc-216` & `p5-sc-766` | *"The seminar was _____ informative that attendees requested a follow-up session."* vs *"...that staff requested a follow-up."* (`so`, cùng 4 lựa chọn) | `semantic_duplicate` | Giữ `p5-sc-216`, chuyển `p5-sc-766` sang `archived-duplicate`. |
| `p5-sc-400` & `p5-new-160` | *"All warranty claims must be filed _____ 30 days of purchase."* vs *"..._____ thirty days of the purchase date."* (`within`, cùng 4 lựa chọn) | `semantic_duplicate` | Giữ `p5-sc-400`, chuyển `p5-new-160` sang `archived-duplicate`. |
| `p5-sc-480` & `p5-sc-705` | *"We hired temporary workers to clear the _____ of holiday orders."* vs *"We hired temporary staff to clear..."* (`backlog`, cùng thứ tự 4 lựa chọn) | `semantic_duplicate` | Giữ `p5-sc-480`, chuyển `p5-sc-705` sang `archived-duplicate`. |

### 3.5. Listening (`data/listening/listening-library.json`) & Reading (`data/readings/reading-library.json`)
- **Listening (`337` bài):** `243` hoạt động (`8` Part 1 · `107` Part 2 · `68` Part 3 · `60` Part 4) + `94` `reserve-pending-independent-review`.
  - Toàn bộ `12` Part 1 đều dùng trường `photo` và tệp `.jpg` đều tồn tại trong `assets/listening/`. `8` bài active dùng ảnh `licensed-stock` (gồm `part1-photocopier`, `part1-reception-plant`); `4` bài reserve dùng `ai-generated` (gồm `part1-office-cleaning`, `part1-construction-plans`, `part1-laboratory-bench`, `part1-supermarket-shelf`) và đã bị loại khỏi Mock Exam (`excluded-until-independent-review`).
  - Trong Part 2 dự trữ có **2 cặp `-v2`**: `batch025-part2-client-appointment` (`-v2`) và `batch025-part2-equipment-status` (`-v2`). Hai bản gốc trước `-v2` dùng đáp án dạng mệnh đề gián tiếp (*"Whether..."*, *"Who..."*) không tự nhiên cho hội thoại Part 2, trong khi bản `-v2` đã sửa thành câu phản hồi tự nhiên → đề xuất loại bản gốc trước `-v2`.
  - `512` câu hỏi trong `243` bài hoạt động chưa có trường `q.id` (runtime đã khóa ổn định bằng `L:<item.id>:<qi>`).
- **Reading (`162` bài):** `127` hoạt động (`28` Part 6 · `99` Part 7) + `22` `reserve-pending-independent-review` + `13` `archived-reading-part5`.
  - Tất cả `28` bài Part 6 hiện có `5` câu hỏi/bài (`140` câu), đều có đủ trường `question` (`0` thiếu). Câu thứ 5 đã được UI dán nhãn rõ *Câu bổ trợ – không thuộc 4 câu Part 6 chuẩn*.
  - `2` bài Part 7 hoạt động trùng nguyên văn tiêu đề: `mega-part7-recruitment-ad` và `lr-part7-job-posting-supply-analyst` cùng mang tiêu đề `"Job Posting: Junior Supply Chain Analyst"` dù nội dung đoạn văn khác nhau (`22` bài khác mang tiền tố `"Part 7 · ..."`/`"Part 7: ..."`).
  - `450` câu hỏi trong `127` bài hoạt động chưa có trường `q.id` (runtime khóa ổn định bằng `R:<item.id>:<qi>`).

### 3.6. Speaking (`17` bộ) & Writing (`140` đề) trong `data/ielts/`
- `data/ielts/speaking-bank.json`: `17` bộ IELTS Speaking (Parts 1–3, tiền tố `ielts-sp-*`), hoàn toàn thuộc chuẩn IELTS Speaking, **không phải TOEIC Speaking** → Đã được dán nhãn tường minh trên UI.
- `data/ielts/writing-prompts.json`: `140` đề có ID `ielts-w-*`, nhưng thực tế gồm **`74` đề TOEIC Writing** (`45` Business Email, `11` Email, `10` Business Memo, `5` Business Proposal, `2` Memo, `1` Proposal) và **`66` đề IELTS Writing** (`21` Task 1, `45` Task 2). Đã tách nhóm và dán nhãn rõ trên UI mà không phá vỡ dữ liệu gốc.
