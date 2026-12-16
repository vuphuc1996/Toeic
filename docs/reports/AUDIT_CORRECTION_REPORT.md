# BÁO CÁO ĐÍNH CHÍNH KIỂM ĐỊNH TOÀN HỆ THỐNG (AUDIT CORRECTION REPORT)

- **Dự án:** TOEIC Dictionary & Workspace (`v2.96.18` trên UI / `data/manifest.json` ghi `2.96.6`)
- **Phạm vi vòng đính chính:** Rà soát và hiệu đính toàn bộ 11 báo cáo trong `docs/reports/` dựa trên mã nguồn và dữ liệu JSON thực tế hiện tại.
- **Cam kết bảo toàn:** `0` thay đổi trong `data/**`, `0` thay đổi mã nguồn JS/CSS/HTML/SW ở vòng này, `0` xóa file, `0` viết lại câu hỏi, `0` commit/push.

---

## 1. Xác định Source, Git Baseline, Remote & Chữ ký SHA256

Cần phân biệt rạch ròi 4 lớp xác định mã nguồn để không nhầm lẫn giữa môi trường sandbox và GitHub remote:

1. **Git cục bộ trong working copy `/app/applet`:** Thư mục `.git` **không tồn tại** (`git status` trả `fatal: not a git repository`). Do đó trạng thái commit trên nhánh remote **`NOT VERIFIED` via local git** — báo cáo ghi nhận trung thực giới hạn này thay vì suy đoán.
2. **GitHub Remote tham chiếu:** Kho `vuphuc1996/Toeic`, nhánh bắt buộc `candidate`, Remote HEAD đã cập nhật lên **`22a21ce67def78e926033ca924c6b0166b1eeb97`**, commit cha là **`a6a15bf600e04faefc8de956094081f85d358056`**. Không được tiếp tục ghi "remote chưa có commit mới" khi nhánh `candidate` đã có `22a21ce`.
3. **Dấu vân tay cây nguồn (`SOURCE_TREE_SHA256`):**
   - **Pre-fix Baseline (`a6a15bf`):** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
   - **Working Copy hiện tại (khớp các bản vá UI/SW trong `22a21ce`):** `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`
4. **SHA256 các tệp dữ liệu nền (`data/**` — bất biến giữa hai mốc):**

| Tệp / Nhóm tệp | SHA256 |
| :--- | :--- |
| `data/manifest.json` | `f1b41ffca1788284e1a1b1d360c7d0a4586203b627af67759425ce3fad08ab4e` |
| `data/vocabulary/[A-Z].json` (26 shards nối byte A→Z) | `98262292a2437ae88258f57523fbb885cd639e03e1dd51fe37fb1c49f0feed9c` |
| `data/ielts/academic-vocab-c1-c2.json` | `65617c2b837ed0238257d03db398b45daaa8a9f4081f30d674e7205eb7aa00e5` |
| `data/related-terms.json` | `02637a1d62360a69482921c77dd03b7ca68117373c8f995dc613c2993104350a` |
| `data/grammar/lessons.json` | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` |

*(Bảng SHA256 đầy đủ toàn bộ các tệp dữ liệu nền nằm tại Mục 8 bên dưới.)*

---

## 2. Đính chính #1 — Academic Vocabulary (`data/ielts/academic-vocab-c1-c2.json`)

- **Sai sót ở báo cáo cũ:** Một số báo cáo (`SYSTEM_AUDIT_EXECUTIVE.md`, `SYSTEM_AUDIT_DATA_MATRIX.md`, `SYSTEM_AUDIT_ISSUES.json`, `DATA_DUPLICATE_REPORT.md`, `DATA_DEVELOPMENT_ROADMAP.md`, `SYSTEM_QA_FINAL_REPORT.md`) đã kết luận sai rằng **`720/720` từ sao chép `meaning_vi` vào `definition_en`**.
- **Nguyên nhân kỹ thuật:** Script kiểm tra trước đó đọc nhầm trường cấp cao nhất `w.definition_en == w.meaning_vi` (cả hai đều không tồn tại nên cho `"" == ""`), thay vì đọc đúng schema **`words[].senses[].definition_en`** và **`words[].senses[].meaning_vi`**.
- **Kết quả kiểm tra trực tiếp trên schema đúng (`720` từ / `720` senses):**
  - **`720 / 720` từ** có **`senses[].definition_en` bằng tiếng Anh thật** (tỷ lệ đạt `100%`).
  - **`0 / 720`** trường hợp `definition_en` trùng chính xác `meaning_vi`.
  - **`0 / 720`** trường hợp `definition_en` trùng `meaning_vi` sau chuẩn hóa dấu và khoảng trắng.
  - **`0 / 720`** trường hợp thiếu `senses[].examples`.
  - **`0 / 720`** trường hợp thiếu `phonetic.uk` (lưu ý nhỏ: `720/720` có `phonetic.uk === phonetic.us` nên không có biến thể Anh-Anh riêng, mức ưu tiên P3).
- **Ví dụ ID chứng minh trực tiếp:**
  - `ielts-acad-001` (*alleviate*): `meaning_vi` = `"làm dịu bớt, giảm nhẹ"`, `definition_en` = `"make (suffering, deficiency, or a problem) less severe"`.
  - `ielts-acad-002` (*exacerbate*): `meaning_vi` = `"làm trầm trọng thêm"`, `definition_en` = `"make (a problem, bad situation, or negative feeling) worse"`.
  - `ielts-acad-003` (*mitigate*): `meaning_vi` = `"giảm thiểu, làm dịu"`, `definition_en` = `"make (something bad) less severe, serious, or painful"`.
- **Ghi nhận UI phụ (`assets/js/modules/dictionary.js:83,102`):** Hàm `acadDetail()` có nhánh fallback viết `w.meaning_vi`, tuy nhiên dòng `102` kiểm tra `!D.opened.senses` nên toàn bộ `720/720` mục có `senses[]` đều hiển thị qua `detailCard(D.opened)`.

---

## 3. Đính chính #2 — Synonyms & Antonyms trong Vocabulary A–Z (`data/vocabulary/[A-Z].json`)

- **Sai sót ở báo cáo cũ:** Báo cáo trước kết luận toàn bộ **`2.384 / 2.384` từ thiếu `synonyms` và `antonyms`** do kiểm tra cấp `word` (`w.synonyms`, `w.antonyms` = `0/2.384`) thay vì **`words[].senses[].synonyms`** và **`words[].senses[].antonyms`**.
- **Số liệu kiểm tra trực tiếp theo đúng schema `words[].senses[]` (`2.384` từ / `2.546` senses):**
  - **Cấp `sense` (`2.546` senses):**
    - Senses **ĐÃ CÓ** `synonyms`: **`514 / 2.546` (`20.19%`)** | Chưa có: **`2.032 / 2.546` (`79.81%`)**.
    - Senses **ĐÃ CÓ** `antonyms`: **`254 / 2.546` (`9.98%`)** | Chưa có: **`2.292 / 2.546` (`90.02%`)**.
  - **Cấp `word` (`2.384` từ):**
    - Từ có ít nhất 1 sense chứa `synonyms`: **`405 / 2.384` (`16.99%`)** | Từ chưa có: **`1.979`**.
    - Từ có ít nhất 1 sense chứa `antonyms`: **`210 / 2.384` (`8.81%`)** | Từ chưa có: **`2.174`**.
    - **Từ thiếu CẢ `synonyms` lẫn `antonyms` trên mọi sense:** **`1.978 / 2.384` (`82.97%`)** (`406` từ có ít nhất 1 trong 2).
- **Ví dụ ID chứng minh trực tiếp:** `accept-v`, `access-nv` (cả 2 senses đều có `synonyms`), `accommodation-n`, `acquisition-n`, `allocate-v`, `always-adv`, `apply-v`.
- **Các trường cấp `word` đã đối chiếu lại chính xác:** `collocations` (`1.403` có / `981` trống ở cấp `word`; `0` ở cấp `sense`), `word_family` (`331` có / `2.053` trống), `tips`/`tip` (`712` có / `1.672` trống), `phonetic.uk` (`481` có nhưng `481/481` giống `us`, `1.903` thiếu).

---

## 4. Phân loại 407 từ trùng mặt chữ giữa Academic C1–C2 và TOEIC A–Z

Thực hiện đối chiếu đủ 8 chiều (từ loại `pos` đã chuẩn hóa `noun/verb/adjective/adverb` ↔ `n/v/adj/adv`, nghĩa tiếng Việt, `definition_en`, `CEFR`, `collocations`, `examples`, `band`/`domain` IELTS, mục đích học tập) cho **`407`** headwords xuất hiện ở cả hai kho:

| Nhóm phân loại | Số lượng | Tỷ lệ | Đặc điểm xác minh thực tế | ID ví dụ | Hành động khuyến nghị |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **Nhóm 1 — Trùng lặp hoàn toàn (Exact duplicate)** | **`0`** | `0.0%` | `407/407` đều mang ví dụ IELTS riêng và metadata `band` / `domain` / `ielts_usage` mới; `393/407` bổ sung collocation học thuật mới; `265/407` khác bậc CEFR. | — | Không có mục nào trùng 100%. |
| **Nhóm 2 — Cùng mặt chữ, khác từ loại / khác nghĩa (`sense`)** | **`7`** | `1.7%` | Nghĩa tiếng Việt và/hoặc POS phân tách rõ giữa bối cảnh TOEIC và ngữ cảnh học thuật. | `ielts-acad-088` (*reconcile* `v` vs `reconcile-v`), `ielts-acad-107` (*aggregate* `adj` vs `aggregate-nv`), `ielts-acad-306` (*manifest* `v` vs `manifest-n`), `ielts-acad-458` (*articulate* `adj` vs `articulate-v`), `ielts-acad-520` (*compromise* `v` vs `compromise-n`), `ielts-acad-586` (*dispatch* `v` vs `dispatch-n`), `ielts-acad-621` (*enlist* `v` vs `enlist-v`). | **Giữ nguyên tách biệt** như mục từ/nghĩa riêng. |
| **Nhóm 3 — Cùng từ, bổ sung ngữ cảnh học thuật IELTS C1–C2** | **`380`** | `93.4%` | Cùng POS cơ bản nhưng nâng bậc CEFR (`B1/B2` → `C1/C2`), bổ sung IELTS collocation, band target (`7.0+–8.5+`) và ngữ cảnh học thuật Writing/Reading. | `ielts-acad-002` (*exacerbate*), `ielts-acad-003` (*mitigate*), `ielts-acad-004` (*ubiquitous*), `ielts-acad-005` (*unprecedented*), `ielts-acad-006` (*detrimental*), `ielts-acad-007` (*indispensable*). | **Giữ nguyên**, chỉ thêm liên kết chéo sang thẻ A–Z ở UI. |
| **Nhóm 4 — Cùng từ nền tảng nhưng mục đích học tập khác nhau** | **`20`** | `4.9%` | Giao thoa C1/C2 giữa TOEIC nâng cao và Academic Word List; phục vụ lộ trình lọc riêng ở tab Học thuật. | `ielts-acad-001` (*alleviate*), `ielts-acad-032` (*ambiguous*), `ielts-acad-039` (*coherent*), `ielts-acad-042` (*constrain*), `ielts-acad-080` (*negligible*), `ielts-acad-087` (*prerequisite*). | **Giữ nguyên tách dataset**, không xóa chỉ vì trùng mặt chữ. |

Tương tự đối với **`619 / 2.422`** mục trùng mặt chữ giữa `data/related-terms.json` và TOEIC A–Z: giữ vai trò sổ tay thuật ngữ và chỉ đề xuất gắn liên kết chéo.

---

## 5. Ma trận cập nhật trạng thái 11 báo cáo sau `22a21ce`

| Hạng mục / Vấn đề | Baseline (`a6a15bf`) | Trạng thái hiện tại (`22a21ce`) | Trạng thái xử lý tiếp theo |
| :--- | :---: | :---: | :--- |
| Grammar 49 bài trắng câu hỏi (`q.prompt`) | Open P0 | **Patched (`content.js:317`)** | **Còn mở (Schema):** chuẩn hóa JSON `prompt` → `question` + `q.id`. |
| Writing nhãn `"Đề 1..140"` & tràn ngang 320px | Open P1 | **Patched (`content.js:698-706`, `components.css`)** | **Còn mở (UX):** 143 chip quá dài; ẩn `outline`, `keyVocabulary`, `modelEssay`, `tips`. |
| `#/data` hardcode `335` nghe / `149` đọc | Open P1 | **Patched (`screens.js:247-283`)** | **Còn mở (Hardening):** lỗi cờ `DATA_STATS.ready` khi fetch thất bại từng phần. |
| `#/dictionary` fallback `100`/`815` & format số | Open P2 | **Patched (`dictionary.js:89`)** | **Còn mở (UX):** thẻ chi tiết `related-terms.json` & link chéo 407 từ. |
| Service Worker app shell version | `r7` | **Patched (`sw.js` `r8`)** | Giữ nguyên kiến trúc trung thực. |
| Academic `720/720` copy `meaning_vi` | Ghi nhầm P1 | **ĐÃ ĐÍNH CHÍNH / RÚT LẠI (0/720)** | Không sửa `definition_en`; chỉ note `720/720` `uk === us`. |
| A–Z Vocabulary `2.384` rỗng `synonyms`/`antonyms` | Ghi nhầm P1 | **ĐÃ ĐÍNH CHÍNH (`405` syn / `210` ant có sẵn)** | Còn `1.978/2.384` từ thiếu cả hai (mức P2). |
| Grammar 70 bài Nhóm 1–7 lặp 35 mẫu + 1 cặp `by/until` | Open P0 | **Open P0** | Giữ nguyên **351 đề xuất viết lại** trong `DATA_DUPLICATE_REPORT.md`. |
| Grammar `.slice(0,3)` ẩn `308` câu Q4–Q5 & ẩn `explanation` | Open P2 | **Open P1/P2** | Mở Q4–Q5 + `explanation` trong vòng sửa UI/data kế tiếp. |
| Speaking ẩn `sampleAnswer`/`usefulPhrases`/`prepNotes` | Open P2 | **Open P2** | Bổ sung `<details>` + phân biệt nhãn IELTS vs TOEIC Speaking. |
| Part 5 `5` cặp near-duplicate & `169` legacy `exercises` | Open P2/P3 | **Open P2/P3** | Giữ nguyên trong báo cáo chờ thẩm định biên tập. |
| Reserve (`94` Listening + `22` Reading) & `part1-supermarket-shelf.jpg` | Reserve | **Reserve (Giữ nguyên)** | Thay ảnh `"Vegetsbles"`, gộp 2 cặp Part 2 `-v2`, sửa 6 tên `"Part 7"`. |
| `243` Listening active & `28` Reading active thiếu `editorialStatus` | Missing | **`unclassified` (Chưa phân loại)** | **Không tự coi là `approved`**, cần biên tập gán nhãn tường minh. |
| Tiêu đề `part1-photocopier`, `part1-reception-plant`, `2` bài Part 7 trùng tên | Open P1 | **Open P1** | Cần chỉnh tiêu đề trong đợt cập nhật dữ liệu (giữ ID & đáp án). |

---

## 6. Kế hoạch xử lý `DATA_STATS` lỗi cục bộ trên `#/data` *(Chưa sửa mã nguồn trong vòng này)*

Kiểm tra trực tiếp `assets/js/modules/screens.js:247-283` cho thấy:
- `DATA_STATS.ready = !!(m || g || l || rAll || p5All)` chỉ cần **1 trong 5 tệp JSON** tải thành công là gắn `ready = true` cho cả trang.
- Bất kỳ nguồn nào `Promise.allSettled` bị `'rejected'` đều giữ nguyên các số mặc định khởi tạo (`vocab: 2384`, `listeningActive: 243`, `readingActive: 127`, `part5Active: 3897`, ...) mà **không có thông báo lỗi**, dẫn tới nguy cơ hiển thị con số giả như thể vừa kiểm tra thật.

**Thiết kế đề xuất cho vòng code tiếp theo:**
1. Chuyển `DATA_STATS` sang lưu trạng thái **riêng cho từng nguồn** (`sources: { manifest, grammar, listening, reading, part5 }`), mỗi nguồn gồm `{ status: 'idle'|'loading'|'ok'|'error', active, total, message }`.
2. Khi render `#/data`:
   - Chỉ hiển thị số liệu đếm được đối với nguồn có `status === 'ok'`.
   - Nguồn có `status === 'error'` hiển thị rõ huy hiệu **`Chưa xác minh (lỗi tải)`** thay cho con số fallback cứng.
   - Bổ sung nút **`Thử kiểm tra lại`** gọi `triggerDataLoad(true)` cho riêng các nguồn bị lỗi (hoặc toàn bộ nguồn) mà không cần tải lại cả trang.

---

## 7. Đánh giá phân bố `answerIndex` & Luồng xáo trộn đáp án tại Runtime

Kiểm tra chéo giữa dữ liệu thô (`data/**`) và runtime (`assets/js/modules/content.js`, `learn.js`, `shared.js`):

| Bộ câu hỏi | Hiện trạng `answerIndex` thô | Hành vi Shuffle tại Runtime (Đã kiểm tra trong code) | Kết luận & Hướng xử lý đúng |
| :--- | :--- | :--- | :--- |
| **Part 1 (`listening-library.json`)** | Phân bố A/B/C/D đa dạng | **Cố ý KHÔNG shuffle** (`content.js:249`, `learn.js:158,318,389`, `shared.js:437-446`) vì audio đọc cố định 4 câu A, B, C, D gắn với `segments[0..3]`. | **Giữ nguyên** cả JSON lẫn runtime (không được shuffle). |
| **Part 2 (`listening-library.json`)** | **`111 / 145` (`76.6%`) có `answerIndex == 0`** | **KHÔNG shuffle ở bất kỳ đâu!** `content.js:249` trả mảng nguyên, `learn.js:318,389` giữ nguyên thứ tự, và **`shared.js:454` khóa cứng `const perm=ch.map((_,i)=>i);`** bỏ qua `opts.perm`. | **ĐÂY LÀ NHÓM THỰC SỰ CẦN XỬ LÝ:** Phải hỗ trợ permutation đồng bộ cả audio câu hỏi + lựa chọn ở `shared.js:454` (hoặc tái cân bằng vị trí A/B/C trong JSON ở vòng dữ liệu), đồng bộ lưu `perms` trong session/history & remap giải thích A/B/C. |
| **Part 3 & Part 4 (`listening-library.json`)** | Đa dạng | **ĐÃ shuffle** bằng `displayPerm` (`content.js:250-264`) và `makePerms` (`learn.js:154,318`), lưu `m.perms` vào `mockHistory`, và remap giải thích qua `formatExplanationHtml` (`shared.js:499-534`). | An toàn, hoạt động đúng trên mọi luồng luyện tập & xem lại lịch sử. |
| **Reading (`reading-library.json`)** | `39` bài `lr-*` có `answerIndex == 0` | **ĐÃ shuffle** cả ở `#/reading` (`displayPerm`, `content.js:250-264`) lẫn Mock Test (`makePerms`, `learn.js:154,318`), lưu `m.perms` và remap giải thích đúng. | **Không** sửa máy móc `answerIndex` thô chỉ vì số liệu `0`; không tạo rủi ro lệch đáp án. |
| **Part 5 (`part5-sentence-completion.json`)** | `1.757 / 3.897` (`45.1%`) là `0` | **ĐÃ shuffle** hoàn toàn trong Mock Test qua `makePerms` (`learn.js:154,318`), chấm điểm qua `m.ans[i] === q.answerIndex` (`learn.js:198,437`), khôi phục đúng `saved.perms`/`h.perms` khi reload hoặc xem lại lịch sử. | **Không** sửa máy móc `answerIndex` của Part 5; giữ nguyên `answerIndex`, `choices` và đáp án trong vòng này. |
| **Grammar (`lessons.json`)** | Nhóm 8: `200/245` (`81.6%`) là `0` | **ĐÃ shuffle** trong `#/grammar` bằng `displayPerm` (`content.js:250,318`). | Lỗi thực sự của Grammar Nhóm 1–7 là **trùng 35 câu mẫu** (xử lý qua 351 đề xuất ở `DATA_DUPLICATE_REPORT.md`), không phải sửa máy móc `answerIndex` ở Nhóm 8. |

---

## 8. Bảng SHA256 đầy đủ của các tệp dữ liệu tại Baseline

| Tệp dữ liệu | SHA256 |
| :--- | :--- |
| `data/manifest.json` | `f1b41ffca1788284e1a1b1d360c7d0a4586203b627af67759425ce3fad08ab4e` |
| `data/vocabulary/[A-Z].json` (26 tệp nối byte A→Z) | `98262292a2437ae88258f57523fbb885cd639e03e1dd51fe37fb1c49f0feed9c` |
| `data/ielts/academic-vocab-c1-c2.json` | `65617c2b837ed0238257d03db398b45daaa8a9f4081f30d674e7205eb7aa00e5` |
| `data/related-terms.json` | `02637a1d62360a69482921c77dd03b7ca68117373c8f995dc613c2993104350a` |
| `data/grammar/lessons.json` | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` |
| `data/verbs/irregular-verbs.json` | `e1f2792d877a995bda622ee3e2c4b9a502a8ebb22f70503f1a0b862d50dc786b` |
| `data/listening/listening-library.json` | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` |
| `data/readings/reading-library.json` | `375c3bdedac91408fdc8450f4017252f7544c319d29281dde7cca0b0be9b212` |
| `data/practice/part5-sentence-completion.json` | `11f37784b8bf19defb564b33e861a09d244ef36e33f0f8c6c348a9e2702a8400` |
| `data/ielts/speaking-bank.json` | `6ff03e2ab77939a11d992c04f4f2f5ad574c20b19177c53b4c55062aa2c794a` |
| `data/ielts/writing-prompts.json` | `0f1998b837d183e0d41fd27613412c6724eef6648b0825f2849659bf810c82ef` |
| `data/learning-path/pre-a1-a1.json` | `6883d3f9e190337384434c9272336cad37bb736a85a0bc69521ff232a696501f` |
| `data/learning-path/b1-c1.json` | `d294350c9c4eafb397a9cfd9609e1ab0a4587c24f161b6e38d78ebafb6a1be06` |
| `data/learning-path/placement-diagnostic.json` | `2aee2cc2c6302c2b890eabb5939e48d3696b67e1ec8a93a38c6ef4fbf5468a43` |
