# BÁO CÁO QA TỔNG KẾT HỆ THỐNG (SYSTEM QA FINAL REPORT — ĐÃ HIỆU ĐÍNH)

- **Phiên bản:** `v2.96.18` (Service Worker shell cache `toeic-workspace-shell-v2.96.18-r8`; `data/manifest.json` đang ghi `2.96.6`)
- **Phân biệt Git Remote vs. Working Copy Local:**
  - **Working copy `/app/applet`:** Không có `.git` (`git status` → `fatal: not a git repository`).
  - **GitHub Remote (`vuphuc1996/Toeic`, nhánh `candidate`):** Commit `22a21ce67def78e926033ca924c6b0166b1eeb97` (parent `a6a15bf600e04faefc8de956094081f85d358056`) chứa các bản vá UI/SW. Trong sandbox không có `.git`, nên đối chiếu remote bằng hash `git` ở trạng thái **`NOT VERIFIED` via git**; thay vào đó đối chiếu bằng dấu vân tay tệp:
    - **Pre-fix `SOURCE_TREE_SHA256` (baseline):** `cc0d41c77ad595ef1669eb90ea07b59b1f05228eaf9920cecf6dee1db0b00528`
    - **Current `SOURCE_TREE_SHA256` (sau bản vá UI / tương ứng `22a21ce`):** `b6e75c40d6d99c1a121e4c9957bd0b6ab89ef95cf7a9f927f9fd8a2e67a3c709`
- **Báo cáo đính chính bổ sung:** `docs/reports/AUDIT_CORRECTION_REPORT.md` và `docs/reports/AUDIT_CORRECTION_ISSUES.json`.

---

## 1. Các lệnh kiểm thử thực tế đã chạy trên working copy hiện tại (`b6e75c40...`)

| Hạng mục / Lệnh chạy | Kết quả | Chi tiết xác minh |
| :--- | :---: | :--- |
| `npm run build` / `npm run lint` (`node --check server.mjs && find assets/js sw.js -name '*.js' -print0 \| xargs -0 -n1 node --check`) | **PASS** | 0 lỗi cú pháp trên toàn bộ tệp JS (`server.mjs`, `sw.js`, `assets/js/**`). |
| `node qa/run_qa.mjs` (`15` viewports × `16` routes + `28` luồng hành vi trên `/` và `/Toeic/`) | **PASS** | `0` tràn ngang, `0` lỗi console/pageerror, `0` nút `<44px`, `0` control bị cắt, pass iOS/iPadOS/Android/Standalone PWA, pass offline `/Toeic/`, pass Legacy User protection, pass Mocktest Buddy Lock, pass Evaluation L/R vs W/S. |
| Kiểm thử bổ sung viewport `600×360` (mobile landscape) × `16` routes + Robot Buddy | **PASS** | `0` tràn ngang, `0` control `<44px`, `0` control bị cắt, Buddy chat cao `343.47px` nằm trọn trong viewport (`inVp: true`). |
| Kiểm thử 4 bản vá `22a21ce` trực tiếp trên Chromium (`#/grammar`, `#/writing`, `#/data`, `#/dictionary`) + `#/writing` trên `320×740` | **PASS** | (1) `toeic-inversion-negative-adverbs` hiển thị đủ 3 câu dẫn thật; (2) `#/writing` hiển thị tên đề thực (`x.type`) & `0px` tràn ngang trên `320×740`; (3) `#/data` hiển thị đúng `243 / 337` (Nghe), `127 / 162` (Đọc), `3.897 / 4.003` (Part 5); (4) `#/dictionary` hiển thị `2.384 mục từ chính · 720 học thuật · 2.422 thuật ngữ.` |
| Kiểm định lại schema thật (`Academic senses[].definition_en` & `A–Z senses[].synonyms/antonyms` & `answerIndex` flow) | **PASS** | Xác nhận `720/720` từ Academic có `definition_en` tiếng Anh thật (`0` trùng `meaning_vi`); `405` từ A–Z có `synonyms` (`514` senses), `210` có `antonyms` (`254` senses), `1.978` thiếu cả hai; `Part 2` chưa shuffle tại runtime còn `Part 5` & `Reading lr-*` đã shuffle. |
| Xác minh git remote qua lệnh `git` cục bộ | **NOT VERIFIED** | Không có `.git` trong `/app/applet` (tham chiếu remote `22a21ce...` được đối chiếu bằng hash nội dung cây nguồn `b6e75c40...`). |

---

## 2. Những lỗi UI đã được vá ở bản `22a21ce` (không đụng tới dữ liệu `data/**`)

1. **`assets/js/modules/content.js:317`:** Bổ sung `q.prompt` (`esc(q.question||q.sentence||q.prompt||'')`) cho 49 bài Grammar.
2. **`assets/js/modules/content.js:698-706` & `assets/css/components.css:13`:** Dùng `x.type` thay `"Đề 1..140"` và thêm `.chips.wrap-chips .chip` cho `320×740`.
3. **`assets/js/modules/screens.js:17,245-285`:** Thay số cứng `335`/`149` bằng `DATA_STATS` đọc động từ `loader.js` *(lưu ý: còn hạng mục nâng cấp lỗi cục bộ `ready = !!(m||g||l||rAll||p5All)` đã lập kế hoạch ở `AUDIT_CORRECTION_REPORT.md`)*.
4. **`assets/js/modules/dictionary.js:89`:** Chuẩn hóa `.toLocaleString('vi-VN')` và bỏ fallback `100` / `815`.
5. **`sw.js:1`:** Tăng `CACHE_VERSION` lên `'toeic-workspace-shell-v2.96.18-r8'`.

---

## 3. Bảo toàn dữ liệu & Các vấn đề nội dung/logic còn mở (sau đính chính)

- **Bảo toàn tuyệt đối:** `0` thay đổi trong `data/**`; `0` thay đổi ID, `answerIndex`, `choices`, thuật toán SRS, quy tắc Flashcards 10 từ/phiên, cơ chế Mock Test, Robot Buddy, IndexedDB, `localStorage`.
- **Các hạng mục thực sự còn mở chờ xử lý ở vòng tiếp theo:**
  1. Thay thế **70 bài Ngữ pháp Nhóm 1–7 (`350` câu)** + **1 câu trùng Nhóm 8** (`by/until`) theo bảng **351 dòng chi tiết** trong `docs/reports/DATA_DUPLICATE_REPORT.md`, chuẩn hóa `prompt` → `question` + `q.id`, mở hiển thị Q4–Q5 và `q.explanation`.
  2. **Listening Part 2 (`111/145` `answerIndex == 0`):** Bật permutation an toàn cho Part 2 ở runtime (`shared.js:454`, `content.js:249`, `learn.js:318`) hoặc cân bằng JSON thô trong vòng biên tập dữ liệu *(không sửa máy móc `answerIndex` của Part 5 và Reading `lr-*` vốn đã shuffle ở runtime)*.
  3. **Trạng thái `unclassified`:** Rà soát và gán `editorialStatus` cho `243` Listening active, `28` Reading active, `154` Grammar, `20` Placement Diagnostic (không auto-approve).
  4. **Ngữ cảnh & tiêu đề:** Sửa tiêu đề `part1-photocopier` / `part1-reception-plant`, thay ảnh `part1-supermarket-shelf.jpg` (`"Vegetsbles"`), phân biệt 2 bài Reading `Job Posting: Junior Supply Chain Analyst`, đặt tên 6 bài `"Part 7"`.
  5. **UX & hardening code vòng sau:** Gia cố `DATA_STATS` theo từng nguồn trên `#/data`; nâng cấp chọn đề & tài liệu tham khảo cho `#/writing` (`outline`, `keyVocabulary`, `modelEssay`, `tips`) và `#/speaking` (`sampleAnswer`, `usefulPhrases`); bổ sung liên kết chéo cho `407` từ Academic và `619` Related Terms; bổ sung `uk` IPA phân biệt & `synonyms`/`antonyms` cho `1.978` từ A–Z còn thiếu.
  6. **Chú ý đã rút lại:** **Không** sửa `definition_en` của `academic-vocab-c1-c2.json` (`720/720` đã là tiếng Anh thật) và **không** xóa `407` từ Academic trùng mặt chữ với A–Z.

---

## 4. Danh sách đầy đủ các báo cáo kiểm định trong `docs/reports/`

1. `docs/reports/SYSTEM_AUDIT_EXECUTIVE.md` *(đã hiệu đính)*
2. `docs/reports/SYSTEM_AUDIT_DATA_MATRIX.md` *(đã hiệu đính)*
3. `docs/reports/SYSTEM_AUDIT_ISSUES.json` *(đã hiệu đính)*
4. `docs/reports/DATA_DUPLICATE_REPORT.md` *(đã hiệu đính phần tóm tắt, giữ nguyên 351 dòng Grammar)*
5. `docs/reports/DATA_STATUS_AUDIT.md` *(đã hiệu đính)*
6. `docs/reports/CONTENT_LOCATION_CONTEXT_AUDIT.md`
7. `docs/reports/UI_UX_POSITION_AUDIT.md` *(đã hiệu đính)*
8. `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` *(đã hiệu đính)*
9. `docs/reports/CLEANUP_CANDIDATES.md`
10. `docs/reports/SYSTEM_QA_FINAL_REPORT.md` *(đã hiệu đính)*
11. `docs/reports/CHANGELOG.md`
12. `docs/reports/AUDIT_CORRECTION_REPORT.md` *(Báo cáo đính chính mới)*
13. `docs/reports/AUDIT_CORRECTION_ISSUES.json` *(JSON đính chính mới)*
