# BÁO CÁO TỔNG QUAN KIỂM ĐỊNH TOÀN HỆ THỐNG (EXECUTIVE AUDIT — ĐÃ HIỆU ĐÍNH)

- **Dự án:** TOEIC Dictionary & Workspace (`v2.96.18` ở UI / `data/manifest.json` đang ghi `2.96.6`)
- **Phân biệt nguồn đối chiếu (Local Working Copy vs. GitHub Remote):**
  - **Working copy `/app/applet`:** Không chứa thư mục `.git` (`git status` trả `fatal: not a git repository`), nên các commit SHA trên remote **không thể xác minh trực tiếp qua lệnh `git` nội bộ (`NOT VERIFIED` via git)**.
  - **GitHub Remote (`vuphuc1996/Toeic`, nhánh `candidate`):** Remote HEAD được xác nhận là **`22a21ce67def78e926033ca924c6b0166b1eeb97`**, commit cha là **`a6a15bf600e04faefc8de956094081f85d358056`**. Working copy hiện tại chứa đầy đủ mã nguồn khớp trạng thái sau vá UI (`22a21ce`), không thay đổi dữ liệu `data/**`.
  - **Dấu vân tay cây nguồn (`SOURCE_TREE_SHA256`):**
    - Trước bản vá UI (baseline): `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
    - Hiện tại (sau bản vá UI / tương ứng `22a21ce`): `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`
  - **Tài liệu đính chính chi tiết:** Xem thêm `docs/reports/AUDIT_CORRECTION_REPORT.md` và `docs/reports/AUDIT_CORRECTION_ISSUES.json`.

---

## 1. Kết luận nhanh sau rà soát & đính chính (Executive Verdict)

1. **Tính toàn vẹn cấu trúc JSON:** `89/89` tệp JSON trong `data/**` hợp lệ (0 lỗi cú pháp). Hệ thống từ vựng chính (`2.384` từ A–Z, `2.546` senses) khớp tuyệt đối với `data/manifest.json` (`totalWords: 2384`, CEFR `A1:65, A2:264, B1:488, B2:877, C1:690`), có `0` lỗi thiếu US IPA, `0` lỗi `definition_en == meaning_vi`, và `senses[].pos` đã chuẩn hóa.
2. **Đính chính 2 kết luận sai (False Positives) ở vòng kiểm định trước:**
   - **Academic Vocabulary (`data/ielts/academic-vocab-c1-c2.json`, 720 từ):** Kiểm tra lại trên đúng schema **`words[].senses[].definition_en`** và **`words[].senses[].meaning_vi`** xác nhận **`720/720` từ đã có English `definition_en` thật**, **`0` trường hợp trùng chính xác `meaning_vi`**, **`0` trường hợp trùng sau chuẩn hóa**, **`0` trường hợp thiếu `example`**, **`0` trường hợp thiếu `phonetic.uk`** (chỉ lưu ý `720/720` có `phonetic.uk === phonetic.us`). Không có lỗi "720/720 copy `meaning_vi`".
   - **Synonyms & Antonyms trong Vocabulary A–Z (`data/vocabulary/[A-Z].json`, 2.384 từ / 2.546 senses):** Kiểm tra đúng schema **`words[].senses[].synonyms`** và **`words[].senses[].antonyms`** cho thấy **`514 / 2.546` senses (`405 / 2.384` từ)** đã có `synonyms` và **`254 / 2.546` senses (`210 / 2.384` từ)** đã có `antonyms`; còn **`1.978 / 2.384` từ** thiếu cả hai trên toàn bộ senses (không phải `2.384/2.384` rỗng như báo cáo sơ bộ trước đây).
   - **Phân loại `407` từ Academic trùng mặt chữ với A–Z:** Đã kiểm định đủ 8 chiều: **`0`** mục trùng lặp hoàn toàn, **`7`** mục khác sense/POS, **`380`** mục bổ sung ngữ cảnh học thuật IELTS C1–C2 (`96.6%` có academic collocations mới, `100%` có ví dụ IELTS mới), **`20`** mục chia sẻ từ vựng nền tảng với mục đích học tập tách biệt. **Không gộp/xóa chỉ vì trùng headword.**
3. **Các lỗi UI/logic đã được vá trong `22a21ce` (trước đó nêu như P0/P1 mở):**
   - **Đã vá (`patched_in_22a21ce`):** Lỗi trắng câu hỏi `q.prompt` của 49 bài Grammar (`content.js:317`), lỗi `#/writing` thiếu nhãn đề (`x.type`) & tràn chip trên 320px (`content.js:698-706`, `components.css`), lỗi `#/data` hardcode `335`/`149` (`screens.js:245-285`), lỗi format số `#/dictionary` (`dictionary.js:89`), và `sw.js` `r8`.
4. **Các vấn đề thực sự vẫn đang MỞ (Open Issues):**
   - **P0 (Nội dung học tập):** **70 bài Ngữ pháp (350 lượt câu hỏi thuộc Nhóm 1–7)** dùng chung 35 mẫu câu lặp dẫn đến lệch chủ điểm bài học + **1 cặp `by/until`** trùng câu ở Nhóm 8 (`351` đề xuất viết lại trong `DATA_DUPLICATE_REPORT.md`).
   - **P1 (Hiển thị & Runtime):**
     - `renderGrammarQuiz` cắt `.slice(0, 3)` ẩn **308 câu Q4–Q5** và chưa hiển thị `q.explanation`.
     - **Listening Part 2 (`111/145 = 76.6%` đáp án thô `answerIndex: 0`) không được xáo trộn ở bất kỳ màn hình nào** (cả luyện nghe lẫn Mock Test, và `shared.js:454` đang khóa `const perm=ch.map((_,i)=>i)`). Trong khi đó Part 5 (`1.757/3.897 = 45.1%` đáp án `0`) và Reading `lr-*` (`39` bài đáp án `0`) đã được runtime `makePerms`/`displayPerm` xáo trộn khi hiển thị.
     - `#/writing` vẫn render **143 pill chips** kéo dài và chưa khai thác `outline`, `keyVocabulary`, `modelEssay`, `tips`; `#/speaking` chưa khai thác `sampleAnswer`, `usefulPhrases`, `prepNotes`.
     - **Chưa phân loại trạng thái biên tập (`unclassified`):** `243` bài Listening active và `28` bài Reading active thiếu `editorialStatus` (không được tự suy diễn là `approved`).
     - **`DATA_STATS` trên `#/data` (`screens.js:247-283`):** Dùng chung 1 cờ `DATA_STATS.ready = !!(m||g||l||rAll||p5All)`, nên nếu chỉ 1 nguồn tải thành công và các nguồn khác lỗi, UI vẫn gắn cờ `ready=true` và hiện số fallback cũ (`2384`, `243/337`, `127/162`, `3897/4003`) mà không có trạng thái `"Chưa xác minh"` theo từng nguồn hay nút thử lại.
     - Ngữ cảnh ảnh/tiêu đề: `part1-photocopier`, `part1-reception-plant`, ảnh reserve `part1-supermarket-shelf.jpg` (`"Vegetsbles"`), 2 bài Reading trùng tiêu đề `Job Posting: Junior Supply Chain Analyst`, 6 bài Reading reserve mang tên `"Part 7"`.
5. **Kiểm tra giao diện & Responsive (11 viewports × 16 routes):** Đã chạy kiểm định trực tiếp bằng Playwright Chromium trên **11 kích thước màn hình bắt buộc** (`320×740` đến `1920×1080`, gồm `600×360` và `844×390`): **0 tràn ngang, 0 lỗi console, 0 control `<44px` hoặc bị cắt**.
6. **Khuyến nghị dọn dẹp (`CLEANUP_CANDIDATES.md`):** Chưa tự ý xóa bất kỳ dữ liệu nào (`32.2 MB` `docs/archive/PROJECT_HISTORY.md`, `39` tệp `batch-*.json` + `9` tệp chưa import, CSS `.pwa-banner*`, `qa/__pycache__`, `public/assets/aistudio/image_81f5ee6a.png`).

---

## 2. Bảng tổng hợp mức độ nghiêm trọng sau đính chính

| Mức độ | Trạng thái | Nhóm vấn đề chính |
| :--- | :---: | :--- |
| **Đã vá (`22a21ce`)** | 4 mục | (1) `content.js:317` đọc `q.prompt` cho 49 bài Grammar; (2) `content.js:698-706` + `components.css` dùng `x.type` & wrap chip ở `#/writing`; (3) `screens.js:247-283` đọc động `#/data`; (4) `dictionary.js:89` format số + `sw.js` `r8`. |
| **Đính chính / Rút lại** | 2 mục | (1) `academic-vocab-c1-c2.json`: **`720/720` đã có `definition_en` tiếng Anh thật** (lỗi do script cũ đọc sai path); `407` trùng mặt chữ là `0` exact duplicates; (2) `vocabulary/[A-Z].json`: `405` từ có `synonyms`, `210` từ có `antonyms` trong `senses[]` (`1.978` thiếu cả hai, không phải `2.384`). |
| **P0 (Open)** | 1 | `70` bài Grammar (350 câu Nhóm 1–7) lặp 35 mẫu câu + sai chủ điểm (`351` đề xuất viết lại trong `DATA_DUPLICATE_REPORT.md`). |
| **P1 (Open)** | 5 | (1) `Listening Part 2` (`111/145` `answerIndex: 0`) **không shuffle ở runtime** (`shared.js:454`, `content.js:249`, `learn.js:318`); (2) `Grammar` ẩn `308` câu Q4–Q5 & ẩn `q.explanation`; (3) `#/writing` 143 chip dài & ẩn `outline`/`modelEssay`, `#/speaking` ẩn `sampleAnswer`; (4) `243` Listening + `28` Reading thiếu `editorialStatus` (`unclassified`); (5) `part1-photocopier` / `part1-reception-plant` tiêu đề lệch ảnh + `2` bài Part 7 trùng tiêu đề. |
| **P2 (Open)** | 7 | (1) `DATA_STATS` partial-failure flag (`screens.js:247-283`); (2) `1.903` từ thiếu UK IPA & `481` A–Z + `720` Academic có `uk === us`; (3) `1.978/2.384` từ A–Z thiếu cả `synonyms` & `antonyms` (`405` đã có syn, `210` đã có ant); (4) `per-diem-n`/`perdiem-n` & `non-compliance*` song song; (5) `part1-supermarket-shelf.jpg` lỗi `"Vegetsbles"` + `6` reserve Part 7 tên `"Part 7"`; (6) Topic taxonomy phân mảnh (`~90` Reading, `~130` Listening); (7) Chính sách khóa zoom (`WCAG 1.4.4` trade-off). |
| **P3 (Cleanup)** | 5 | (1) `39` `batch-*.json` + `9` tệp chưa import; (2) `169` legacy `exercises` Grammar; (3) `32.2 MB` `PROJECT_HISTORY.md`; (4) CSS `.pwa-banner*`; (5) `qa/__pycache__`, `public/assets/aistudio/image_81f5ee6a.png`. |
