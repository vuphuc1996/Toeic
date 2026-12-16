# MA TRẬN KIỂM ĐỊNH DỮ LIỆU TOÀN HỆ THỐNG (DATA MATRIX)

Tất cả số liệu dưới đây được trích xuất trực tiếp từ các tệp JSON trên working copy (`SOURCE_TREE_SHA256=cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`).

---

## 1. Bảng tổng hợp toàn bộ các nguồn dữ liệu (89 tệp JSON)

| Nguồn dữ liệu | Tổng tệp | Tổng bản ghi | Đang hoạt động (Runtime) | Bị lọc / Reserve / Archived | Vấn đề Schema / Chất lượng chính |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `data/manifest.json` | 1 | 2.384 metadata | 2.384 | 0 | `version: "2.96.6"` lệch với UI `v2.96.18`. |
| `data/vocabulary/[A-Z].json` | 26 | 2.384 từ (2.546 senses) | 2.384 | 0 | `1.903` thiếu `uk`, `481` `uk === us` (0 UK riêng), `2.384` trống `synonyms`/`antonyms`, `981` trống `collocations`, `2.053` trống `word_family`, `1.672` trống `tips`; `per diem` 2 ID; `non-compliance`/`non-compliant` có cả dạng không gạch nối. |
| `data/vocabulary/batch-*.json` | 39 | 842 dict + string/ledger | **0** | 39 tệp chưa load | 0 ID tách biệt ngoài A–Z (`BATCH_ONLY_IDS=0`); thiếu `batch-027.json`; giữ làm ledger lịch sử hoặc archive. |
| `data/grammar/lessons.json` | 1 | 154 bài · 770 `questions` · 169 `exercises` | 154 bài · 462 `questions` hiển thị | 308 câu (Q4–Q5) ẩn; 169 `exercises` không dùng | **49 bài (245 câu) dùng `prompt` bị trống trên UI**; 70 bài chia sẻ 35 câu lặp (350 lượt); 2 bài `by/until` trùng 1 câu; 100% thiếu `editorialStatus`. |
| `data/practice/part5-sentence-completion.json` | 1 | 4.003 câu | **3.897** (`approved: 3.389`, `verified: 508`) | `106` (`archived-duplicate`) | Tất cả 6 cặp trùng nguyên văn đã gán 1 bản `archived-duplicate`. Còn **5 cặp gần trùng** (Jaccard ≥ 0.72). Phân bố `answerIndex` thô thiên lệch A (`1.757 / 3.897 = 45.1%`, riêng `p5-sc`: `884/1456 = 60.7%`). Thiếu trường `mockEligible` rõ ràng (`<missing>` trên 4.003 câu). |
| `data/readings/reading-library.json` | 1 | 162 bài · 810 câu | **127** (`approved: 77`, `verified: 12`, `internal: 10`, `<missing>: 28`) | `13` (`archived-reading-part5`) + `22` (`reserve-pending-independent-review`) | **28 bài hoạt động thiếu `editorialStatus`** (chính là 28 bài Part 6 có 5 câu, câu 5 `mockEligible:false`). **39 bài** (`lr-part6/7`) toàn bộ đáp án thô `answerIndex: 0`. **195 câu** dùng `prompt` thay vì `question`. 2 bài trùng tên `"Job Posting: Junior Supply Chain Analyst"`. 6 bài reserve tên `"Part 7"`. |
| `data/listening/listening-library.json` | 1 | 337 mục · 710 câu (P1:12, P2:145, P3:96, P4:84) | **243 mục** (P1:8, P2:107, P3:68, P4:60) | `94` (`reserve-pending-independent-review`) | **243 bài hoạt động thiếu `editorialStatus`**; `111/145` Part 2 có `answerIndex: 0` (và UI không shuffle Part 2!); `2` cặp Part 2 trùng prompt (`batch025-part2-client-appointment` & `equipment-status`); `part1-photocopier` tiêu đề cũ; `part1-reception-plant` tiêu đề `"at reception"`. |
| `data/ielts/academic-vocab-c1-c2.json` | 1 | 720 từ | 720 (Tab Học thuật C1-C2) | 0 | **720/720** sao chép `meaning_vi` vào `definition_en`; **407/720** từ trùng headword với kho TOEIC A–Z. |
| `data/related-terms.json` | 1 | 2.422 thuật ngữ | 2.422 (Tab Thuật ngữ) | 0 | 619 từ trùng tên với kho TOEIC A–Z; UI `#/dictionary` không có thẻ chi tiết khi bấm vào mục (chỉ hiện list item). |
| `data/ielts/speaking-bank.json` | 1 | 17 bộ đề | 17 | 0 | Khung đề là **IELTS Speaking Part 1/2/3**, chưa phải TOEIC Speaking; `#/speaking` chỉ hiện 1 câu hỏi/cueCard đầu, bỏ qua `sampleAnswer`, `usefulPhrases`, `prepNotes`, `tips`. |
| `data/ielts/writing-prompts.json` | 1 | 140 đề | 140 | 0 | Toàn bộ `140` thiếu `title`/`topic` → UI render `"Đề 1".."Đề 140"`; `bandTarget` lẫn lộn thang IELTS (`6.5+..7.5+`) và TOEIC (`650+..750+`); UI bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`; 2 cặp gần trùng (`ielts-w-toeic-12`/`26`, `16`/`55`). |
| `data/learning-path/pre-a1-a1.json` | 1 | 23 bài (230 QB + 23 App) | 23 | 0 | 3 mẫu câu kiểm tra lặp nội bộ (`"choose the correct sentence."` ×6, `"choose the correct phrase."` ×3, `"choose the correct question."` ×2). |
| `data/learning-path/b1-c1.json` | 1 | 30 bài (300 QB + 30 App) | 30 | 0 | 0 câu trùng, 0 lỗi `answerIndex`, 100% có `rationale`. |
| `data/learning-path/placement-diagnostic.json` | 1 | 20 câu | 20 | 0 | `20/20` thiếu `editorialStatus`, có đủ `explanation`. |
| `data/verbs/irregular-verbs.json` | 1 | 150 động từ | 150 | 0 | Sạch, 0 trùng `v1`. |
| `data/categories.json` | 1 | 32 chủ đề | 32 | 0 | Sạch, khớp hệ ID uppercase trong `vocabulary/[A-Z].json`. |
| `data/robot/robot-library.json` | 1 | 7 cat · 12 feat · 6 faq · 16 prompt | 100% | 0 | Sạch. |
| 8 tệp `learning-path/*.json` khác + `ielts/ielts-bridge.json` | 9 | Foundation & Objective Maps | **0** (Chưa import trong JS) | 9 tệp | Chưa kết nối runtime (`loader.js` không tải `alphabet-sounds`, `foundation-*`, `objective-*`, `placement-objective-map`, `ielts-bridge`). |

---

## 2. Chi tiết kiểm định Vocabulary A–Z (`2.384` từ)

- **Phân bố từ loại (`2.546` senses):** `n: 1.280`, `v: 714`, `adj: 508`, `adv: 41`, `prep: 2`, `conj: 1` (đã chuẩn hóa hoàn toàn).
- **Trình độ CEFR:** `A1: 65`, `A2: 264`, `B1: 488`, `B2: 877`, `C1: 690`.
- **Trạng thái IPA:** `2.384/2.384` có `phonetic.us`; `1.903` thiếu `phonetic.uk`; `481` có `phonetic.uk` nhưng **`481/481` giống hệt `phonetic.us`** (không có biến thể Anh-Anh thực sự như `/ˈʃedjuːl/` hay `/əˈkɒm.ə.deɪt/`).
- **Trạng thái trường làm giàu (enrichment):**
  - `examples`: `2.384/2.384` có ít nhất 1 ví dụ (`0` trống).
  - `definition_en == meaning_vi`: **`0`** (đã sạch).
  - `collocations` trống: **`981`** (`41.1%`).
  - `word_family` trống: **`2.053`** (`86.1%`).
  - `tips`/`tip` trống: **`1.672`** (`70.1%`).
  - `synonyms` trống: **`2.384`** (`100%`).
  - `antonyms` trống: **`2.384`** (`100%`).
- **Mục trùng / biến thể chính tả:**
  - Cùng headword khác ID: `per diem` → `per-diem-n` (C1, `n`+`adj`, thiếu `uk`) và `perdiem-n` (C1, `n`, có `uk=us`).
  - Biến thể gạch nối: `non-compliance-n` (B2) vs `noncompliance-n` (C1); `non-compliant-adj` (B2) vs `noncompliant-adj` (C1) — khác cả mức CEFR lẫn IPA (`/ˌnɑːn.../` vs `/ˌnɑn.../`).
