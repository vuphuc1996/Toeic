# MA TRẬN KIỂM ĐỊNH DỮ LIỆU TOÀN HỆ THỐNG (DATA MATRIX — ĐÃ HIỆU ĐÍNH)

- **Working copy (`/app/applet`):** Không có `.git`; chỉ số hash cây nguồn hiện tại `SOURCE_TREE_SHA256 = b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709` (sau bản vá UI; pre-fix baseline = `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`). Toàn bộ `data/**` giữ nguyên SHA256 không thay đổi giữa hai mốc.
- **GitHub Remote (`vuphuc1996/Toeic`, nhánh `candidate`):** `22a21ce67def78e926033ca924c6b0166b1eeb97` (parent `a6a15bf600e04faefc8de956094081f85d358056`, chưa kiểm chứng trực tiếp qua lệnh `git` do thiếu `.git`).

---

## 1. Bảng tổng hợp toàn bộ các nguồn dữ liệu (89 tệp JSON)

| Nguồn dữ liệu | Tổng tệp | Tổng bản ghi | Đang hoạt động (Runtime) | Bị lọc / Reserve / Archived | Vấn đề Schema / Chất lượng chính (Đã hiệu đính) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `data/manifest.json` | 1 | 2.384 metadata | 2.384 | 0 | `version: "2.96.6"` lệch với UI `v2.96.18`. |
| `data/vocabulary/[A-Z].json` | 26 | 2.384 từ (`2.546` senses) | 2.384 | 0 | **`405` từ (`514` senses) đã có `synonyms`, `210` từ (`254` senses) đã có `antonyms`**; còn **`1.978` từ thiếu cả hai** (`2.032` senses thiếu syn, `2.292` senses thiếu ant). `1.903` thiếu `uk`, `481` `uk === us`; `981` trống `collocations`, `2.053` trống `word_family`, `1.672` trống `tips`; `per-diem-n`/`perdiem-n`, `non-compliance*`/`noncompliance*` song song. |
| `data/vocabulary/batch-*.json` | 39 | 842 dict + string/ledger | **0** | 39 tệp chưa load | 0 ID tách biệt ngoài A–Z (`BATCH_ONLY_IDS=0`); thiếu `batch-027.json`; giữ làm ledger lịch sử hoặc archive. |
| `data/grammar/lessons.json` | 1 | 154 bài · 770 `questions` · 169 `exercises` | 154 bài · 462 `questions` hiển thị | 308 câu (Q4–Q5) ẩn; 169 `exercises` không dùng | *Lỗi hiển thị `prompt` ở 49 bài đã vá ở UI (`22a21ce`)*. Còn mở: **70 bài chia sẻ 35 câu lặp (350 lượt) + 1 câu `by/until`**; `308` câu Q4–Q5 bị cắt bởi `.slice(0,3)`; `154/154` chưa gán `editorialStatus` (**unclassified**). |
| `data/practice/part5-sentence-completion.json` | 1 | 4.003 câu | **3.897** (`approved: 3.389`, `verified: 508`) | `106` (`archived-duplicate`) | Tất cả 6 cặp trùng nguyên văn đã gán 1 bản `archived-duplicate`. Còn **5 cặp gần trùng** (Jaccard ≥ 0.72). Phân bố `answerIndex` thô thiên lệch A (`1.757 / 3.897 = 45.1%`, `p5-sc`: `884/1456 = 60.7%`) nhưng **đã được `makePerms` xáo trộn ở runtime**; không tự sửa `answerIndex` máy móc. |
| `data/readings/reading-library.json` | 1 | 162 bài · 810 câu | **127** (`approved: 77`, `verified: 12`, `internal: 10`, `unclassified: 28`) | `13` (`archived-reading-part5`) + `22` (`reserve-pending-independent-review`) | **28 bài hoạt động thiếu `editorialStatus` (`unclassified`, không tự coi là approved)**. **39 bài** (`lr-part6/7`) toàn bộ `answerIndex: 0` ở JSON thô **nhưng đã được `displayPerm`/`makePerms` xáo trộn ở runtime**. **195 câu** dùng `prompt` thay `question`. `2` bài trùng tên `"Job Posting: Junior Supply Chain Analyst"`. `6` bài reserve tên `"Part 7"`. |
| `data/listening/listening-library.json` | 1 | 337 mục · 710 câu (P1:12, P2:145, P3:96, P4:84) | **243 mục** (P1:8, P2:107, P3:68, P4:60) | `94` (`reserve-pending-independent-review`) | **243 bài hoạt động thiếu `editorialStatus` (`unclassified`)**. **`111/145` Part 2 có `answerIndex: 0` VÀ UI/Mock Test KHÔNG xáo trộn Part 2 (`shared.js:454`)** → cần xử lý thực sự ở bước tiếp theo. `2` cặp Part 2 trùng prompt; `part1-photocopier` & `part1-reception-plant` lệch tiêu đề. |
| `data/ielts/academic-vocab-c1-c2.json` | 1 | 720 từ (`720` senses) | 720 (Tab Học thuật C1-C2) | 0 | **ĐÃ ĐÍNH CHÍNH:** `720/720` có `senses[].definition_en` tiếng Anh thật (`0` trùng `meaning_vi`, `0` thiếu `example`); `720/720` có `uk === us`. **`407` từ trùng headword với A–Z gồm: `0` trùng hoàn toàn, `7` khác sense/POS, `380` bổ sung IELTS C1–C2, `20` chia sẻ từ nền tảng có mục đích riêng** (không xóa/gộp chỉ vì trùng headword). |
| `data/related-terms.json` | 1 | 2.422 thuật ngữ | 2.422 (Tab Thuật ngữ) | 0 | `619` từ trùng tên với kho TOEIC A–Z (vai trò sổ tay thuật ngữ, cần liên kết chéo thay vì xóa); UI `#/dictionary` chưa có thẻ chi tiết khi bấm vào mục. |
| `data/ielts/speaking-bank.json` | 1 | 17 bộ đề | 17 | 0 | Khung đề là **IELTS Speaking Part 1/2/3**, chưa phải TOEIC Speaking; `#/speaking` chỉ hiện 1 câu hỏi/cueCard đầu, bỏ qua `sampleAnswer`, `usefulPhrases`, `prepNotes`, `tips`. |
| `data/ielts/writing-prompts.json` | 1 | 140 đề | 140 | 0 | *Nhãn chip dùng `x.type` đã vá ở `22a21ce`*. Còn mở: UI vẫn render 143 chip dài, bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`; `bandTarget` lẫn thang IELTS & TOEIC; 2 cặp gần trùng (`12`/`26`, `16`/`55`). |
| `data/learning-path/pre-a1-a1.json` | 1 | 23 bài (230 QB + 23 App) | 23 | 0 | 3 mẫu câu kiểm tra lặp nội bộ (`"Choose the correct sentence."` ×6, `"Choose the correct phrase."` ×3, `"Choose the correct question."` ×2). |
| `data/learning-path/b1-c1.json` | 1 | 30 bài (300 QB + 30 App) | 30 | 0 | 0 câu trùng, 0 lỗi `answerIndex`, 100% có `rationale`. |
| `data/learning-path/placement-diagnostic.json` | 1 | 20 câu | 20 | 0 | `20/20` chưa gán `editorialStatus` (`unclassified`), có đủ `explanation`. |
| `data/verbs/irregular-verbs.json` | 1 | 150 động từ | 150 | 0 | Sạch, 0 trùng `v1`. |
| `data/categories.json` | 1 | 32 chủ đề | 32 | 0 | Sạch, khớp hệ ID uppercase trong `vocabulary/[A-Z].json`. |
| `data/robot/robot-library.json` | 1 | 7 cat · 12 feat · 6 faq · 16 prompt | 100% | 0 | Sạch. |
| 8 tệp `learning-path/*.json` khác + `ielts/ielts-bridge.json` | 9 | Foundation & Objective Maps | **0** (Chưa import trong JS) | 9 tệp | Chưa kết nối runtime (`loader.js` không tải `alphabet-sounds`, `foundation-*`, `objective-*`, `placement-objective-map`, `ielts-bridge`). |

---

## 2. Chi tiết kiểm định Vocabulary A–Z (`2.384` từ / `2.546` senses)

- **Phân bố từ loại (`2.546` senses):** `n: 1.280`, `v: 714`, `adj: 508`, `adv: 41`, `prep: 2`, `conj: 1` (đã chuẩn hóa hoàn toàn).
- **Trình độ CEFR:** `A1: 65`, `A2: 264`, `B1: 488`, `B2: 877`, `C1: 690`.
- **Trạng thái IPA:** `2.384/2.384` có `phonetic.us`; `1.903` thiếu `phonetic.uk`; `481` có `phonetic.uk` nhưng **`481/481` giống hệt `phonetic.us`** (chưa có biến thể Anh-Anh phân biệt).
- **Trạng thái trường làm giàu (kiểm tra đúng cấp `word` vs `senses[]`):**
  - `senses[].examples`: `2.384/2.384` từ có ít nhất 1 ví dụ (`0` trống).
  - `senses[].definition_en == meaning_vi`: **`0`** (đã sạch).
  - `collocations` trống (cấp `word`): **`981 / 2.384`** (`1.403` từ đã có).
  - `word_family` trống: **`2.053 / 2.384`** (`331` từ đã có).
  - `tips`/`tip` trống: **`1.672 / 2.384`** (`712` từ đã có).
  - **`senses[].synonyms`:** **`514 / 2.546` senses (`20.19%`)** / **`405 / 2.384` từ (`16.99%`)** ĐÃ CÓ; còn **`2.032 / 2.546` senses (`1.979` từ)** trống.
  - **`senses[].antonyms`:** **`254 / 2.546` senses (`9.98%`)** / **`210 / 2.384` từ (`8.81%`)** ĐÃ CÓ; còn **`2.292 / 2.546` senses (`2.174` từ)** trống.
  - **Thiếu cả `synonyms` lẫn `antonyms` trên mọi sense:** **`1.978 / 2.384` từ (`82.97%`)** (`406` từ có ít nhất 1 trong 2).
- **Mục trùng / biến thể chính tả:**
  - Cùng headword khác ID: `per diem` → `per-diem-n` (C1, `n`+`adj`, thiếu `uk`) và `perdiem-n` (C1, `n`, có `uk=us`).
  - Biến thể gạch nối: `non-compliance-n` (B2) vs `noncompliance-n` (C1); `non-compliant-adj` (B2) vs `noncompliant-adj` (C1).
