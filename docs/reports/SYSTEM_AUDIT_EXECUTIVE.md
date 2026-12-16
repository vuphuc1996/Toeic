# BÁO CÁO TỔNG QUAN KIỂM ĐỊNH TOÀN HỆ THỐNG (EXECUTIVE AUDIT)

- **Dự án:** TOEIC Dictionary & Workspace (`v2.96.18` ở UI / `data/manifest.json` đang ghi `2.96.6`)
- **Kiểm tra Git Baseline:** `.git` **không tồn tại** trong working directory `/app/applet` (`git status` trả `fatal: not a git repository`), do đó SHA kỳ vọng `a6a15bf600e04faefc8de956094081f85d358056` trên nhánh `candidate` **chưa thể xác minh qua git**. Không có nhánh nào được tạo, không có thay đổi nào tới `main`, không có commit/push nào được thực hiện.
- **Dấu vân tay mã nguồn kiểm định (`SOURCE_TREE_SHA256`):** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528` (tính trên `index.html`, `manifest.webmanifest`, `sw.js`, `server.mjs`, `package.json`, `assets/**`, `data/**`).

---

## 1. Kết luận nhanh (Executive Verdict)

1. **Tính toàn vẹn cấu trúc JSON:** `89/89` tệp JSON trong `data/**` hợp lệ (0 lỗi cú pháp). Hệ thống từ vựng chính (`2.384` từ A–Z) khớp tuyệt đối với `data/manifest.json` (`totalWords: 2384`, CEFR `A1:65, A2:264, B1:488, B2:877, C1:690`), có `0` lỗi thiếu US IPA, `0` lỗi `definition_en == meaning_vi` (đã được khắc phục trước đó), và `senses[].pos` đã chuẩn hóa.
2. **Lỗi nghiêm trọng nhất đang ảnh hưởng trực tiếp người học (P0):**
   - **49 bài Ngữ pháp (245 câu hỏi)** trong `data/grammar/lessons.json` lưu đề bài ở khóa `prompt` thay vì `question`/`sentence`, trong khi `assets/js/modules/content.js:317` chỉ đọc `q.question || q.sentence || ''`. **Kết quả thực tế trên trình duyệt:** cả 3 câu hỏi hiển thị của 49 bài này bị **trống hoàn toàn phần câu dẫn** (`qs: ["", "", ""]`), người dùng chỉ thấy 4 lựa chọn A/B/C/D.
   - **70 bài Ngữ pháp khác (350 lượt câu hỏi)** dùng chung **35 mẫu câu lặp y hệt theo 7 nhóm**, khiến nhiều bài kiểm tra sai chủ điểm (ví dụ `present-simple` lại kiểm tra thì hiện tại hoàn thành `"since last year"` ở câu 1; `question-forms` kiểm tra câu trần thuật SVO; `batch026-reported-speech-toeic` kiểm tra `"Despite"`). Ngoài ra `renderGrammarQuiz` cắt `.slice(0, 3)`, ẩn **308 câu hỏi (Q4–Q5)** của 154 bài.
   - **720/720 từ trong `data/ielts/academic-vocab-c1-c2.json`** vẫn sao chép nguyên nghĩa tiếng Việt (`meaning_vi`) vào trường `definition_en`.
   - **`#/writing` (`assets/js/modules/content.js:699`)** đọc `x.title || x.topic || "Đề ..."`, nhưng `writing-prompts.json` (140 bài) dùng khóa `type`, làm toàn bộ 140 chip chỉ hiện `"Đề 1" .. "Đề 140"`, đồng thời bỏ qua `outline`, `keyVocabulary`, `modelEssay`, `tips`.
3. **Số liệu hiển thị sai lệch ở `#/data` (`assets/js/modules/screens.js:246`):** Trang Quản lý dữ liệu đang hardcode `Bài nghe: 335 mục` và `Bài đọc: 149 mục hoạt động`, trong khi dữ liệu đang hoạt động thực tế là **`243` bài nghe hoạt động (`337` tổng, `94` reserve)** và **`127` bài đọc hoạt động (`162` tổng, `13` archived-reading-part5, `22` reserve)**.
4. **Kiểm tra giao diện & Responsive (11 viewports × 16 routes):** Đã chạy kiểm định trực tiếp bằng Playwright Chromium trên **11 kích thước màn hình bắt buộc** (`320×740` đến `1920×1080`, bao gồm `600×360` và `844×390`). **0 tràn ngang, 0 lỗi console, 0 control `<44px` hoặc bị cắt**, Robot Buddy nằm trọn trong viewport không đè thanh điều hướng dưới.
5. **Khuyến nghị dọn dẹp (`CLEANUP_CANDIDATES.md`):** Chưa tự ý xóa bất kỳ dữ liệu nào. Tồn tại `32.2 MB` lịch sử cũ (`docs/archive/PROJECT_HISTORY.md`), `48` tệp JSON chưa nạp bởi runtime (`39` file `batch-*.json` + `8` file `learning-path` bổ sung + `ielts-bridge.json`), `11` selector CSS thừa (`.pwa-banner*`, `.g4`, `.lv`, `.span2`, `.tbl`, `.tgt`), `qa/__pycache__/run_qa.cpython-311.pyc`, `qa/run_qa.py`, `public/assets/aistudio/image_81f5ee6a.png` (ảnh đính kèm AI Studio).

---

## 2. Bảng tổng hợp mức độ nghiêm trọng (Summary Severity Matrix)

| Mức độ | Số lượng phát hiện | Nhóm vấn đề chính |
| :--- | :---: | :--- |
| **P0 (Critical)** | 2 | (1) 49 bài Grammar (`245` câu) trắng phần đề bài trên UI vì `prompt` vs `question`; (2) 70 bài Grammar lặp 35 câu theo 7 nhóm + sai chủ điểm bài học. |
| **P1 (High)** | 6 | (1) `720/720` từ `academic-vocab-c1-c2.json` copy `meaning_vi` vào `definition_en`; (2) `#/data` hardcode sai số lượng (`335`/`149` vs `243`/`127`); (3) `#/writing` hiện `"Đề 1..140"` và bỏ trống `outline`/`modelEssay`/`keyVocabulary`; (4) `1.903` từ thiếu UK IPA và `481` từ có `uk === us` (0 từ có UK IPA phân biệt); (5) `111/145` Part 2 Nghe hiểu và `1.757/3.897` Part 5 hoạt động có `answerIndex == 0` ở JSON thô (Part 2 không xáo trộn cả ở runtime!); (6) `part1-photocopier` sai tiêu đề cũ (`Collecting printed documents` dù ảnh/audio là `Operating a photocopier`) và `part1-reception-plant` tiêu đề `"at reception"` không khớp ảnh bối cảnh. |
| **P2 (Medium)** | 7 | (1) `308` câu Grammar Q4–Q5 bị cắt bởi `.slice(0,3)`; (2) `2` bài Part 7 trùng tiêu đề (`Job Posting: Junior Supply Chain Analyst`) + `6` bài Part 7 reserve tiêu đề `"Part 7"`; (3) `per-diem-n`/`perdiem-n`, `non-compliance`/`noncompliance`, `non-compliant`/`noncompliant` song song; (4) `106` Part 5 + `94` Listening + `22` Reading + `13` Part 5-trong-Reading bị loại khỏi runtime nhưng chiếm dung lượng JSON; (5) Topic taxonomy phân mảnh (`~90` nhãn Reading, `~130` nhãn Listening); (6) Ảnh AI `part1-supermarket-shelf.jpg` lỗi chính tả `"Vegetsbles"` trên biển treo; (7) Chính sách chặn zoom (`maximum-scale=1,user-scalable=no` theo yêu cầu trước đó) vi phạm WCAG 1.4.4. |
| **P3 (Low / Cleanup)** | 5 | (1) `39` `batch-*.json` + `8` `learning-path/*.json` + `ielts-bridge.json` chưa dùng ở runtime; (2) `169` legacy `exercises` trong Grammar; (3) `docs/archive/PROJECT_HISTORY.md` nặng `32.2 MB`; (4) CSS `.pwa-banner*` và helper `pwa.js` cũ chưa dọn; (5) `qa/__pycache__`, `qa/run_qa.py`, `qa/reviews/*` tồn dư sau kiểm thử. |
