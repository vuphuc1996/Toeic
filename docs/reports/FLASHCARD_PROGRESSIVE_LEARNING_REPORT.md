# FLASHCARD PROGRESSIVE LEARNING REPORT

**Repository tham chiếu:** `vuphuc1996/Toeic` (branch mục tiêu: `candidate`, baseline commit tham chiếu `18ce3866819e931007f91a1ab2224dc6147fb900`)  
**Trạng thái Git tại working copy `/app/applet`:** `NOT_VERIFIED` (môi trường `/app/applet` không chứa thư mục `.git`; không thực hiện commit/push/deploy/PR)  
**Toàn vẹn dữ liệu `data/**`:** `DATA_TREE_SHA256 = 640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (0 tệp `data/**` bị thay đổi)

---

## 1. Tóm tắt tái thiết kế luồng học Flashcards

- Chuyển mô hình cũ (`10 thẻ liên tiếp → 10 câu kiểm tra cuối phiên`) sang mô hình **Học từng từ theo từng bước (`Study 1 word → Quiz 1 word → Next word`)** trên phiên 10 từ (`flow: 'progressive'`), đồng thời giữ tương thích lùi với các phiên lưu cũ (`phase: 'cards' | 'quiz'`).
- **Mặt trước thẻ học (`renderProgressiveStudy`):** Chỉ hiển thị từ tiếng Anh, phiên âm IPA (`phonetic.us`), loại từ (`pos`), trình độ `CEFR`, nút `Nghe phát âm` và nút `Xem nghĩa tiếng Việt`. **Không tự động hiển thị nghĩa tiếng Việt** ở trạng thái ban đầu.
- **Xem nghĩa theo nhu cầu (`flip`):** Khi người học bấm `Xem nghĩa tiếng Việt`, mở khung `[data-fc-meaning]` hiển thị `meaning_vi`, `definition_en` (nếu khác nghĩa tiếng Việt), ví dụ song ngữ ưu tiên `sense_index === 0` (`senses[0]`), và `tips` (chỉ hiển thị trường thực có, không bịa đặt dữ liệu); nút chuyển thành `Ẩn nghĩa tiếng Việt` (`aria-expanded="true"`), nút tiếp tục đổi nhãn thành `Tiếp tục học từ này · Kiểm tra →`.
- **Chuyển ngay sang kiểm tra từng từ (`flashNext`):** Bấm `fnext` trên Từ `i` chuyển ngay sang bước `quiz` của chính Từ `i` (`slot.step = 'quiz'`, `f.phase = 'quiz'`). `markSeen(ctx.progress, slot.wordId)` được khóa đồng bộ bằng `slot.seenRecorded` + `slot._advancing` trước khi `await` để chống đúp lượt xem khi bấm nhanh hoặc tải lại trang.

## 2. Gợi ý nghĩa trong khi kiểm tra & phân tách Độc lập vs Có gợi ý

- **Nút `Xem lại nghĩa tiếng Việt` (`[data-act=fqhint]` → `flashQuizHint`):** Xuất hiện ở bước `quiz` trước khi trả lời (`!item.answered`). Khi bấm:
  - Mở/đóng `[data-quiz-hint]` hiển thị nghĩa tiếng Việt, loại từ, CEFR, ví dụ (ẩn từ đích bằng `maskTargetWord` khi ở chế độ `vi2en`/`def2en`/`fill` để tránh lộ nguyên đáp án), và mẹo ghi nhớ.
  - **Không tự chọn đáp án, không tự chuyển câu, không khóa nút chọn hoặc ô nhập.**
  - Đặt `item.hintUsed = true` (chỉ áp dụng nếu xem nghĩa ở bước `quiz`; xem nghĩa ở bước `study` không đặt `hintUsed`).
- **Chấm điểm & SRS (`assets/js/data/progress.js`, `assets/js/modules/learn.js`):**
  - Trả lời đúng **không** mở gợi ý quiz và không sai trước đó: `quality = 2`, tăng `independentRight`, tăng `box` (tối đa 6), tính vào `firstRightIndependent`.
  - Trả lời đúng **có** mở gợi ý quiz (`hintUsed: true`): `effQuality = 1` (ép hạ từ `2` xuống `1`), tăng `assistedRight`, **không** tăng `box`, **không** đánh dấu `mastered`, **không** phát sự kiện `vocab_mastered`, tính vào `firstRightAssisted`.
  - Trả lời sai: `quality = 0`, tăng `wrong`, đặt `lastResult = 0`, giảm `box` (`Math.max(0, box - 1)`), buộc làm lại (`Làm lại từ này →`) cho tới khi trả lời đúng mới qua từ tiếp theo.
- **Chống lộ audio trước khi trả lời:** Nút `Nghe phát âm` trước khi trả lời chỉ hiển thị ở `en2vi`; bị ẩn trước khi trả lời ở `vi2en`, `def2en`, `fill` để không làm lộ đáp án tiếng Anh.

## 3. Độ khó tăng dần theo SRS (`selectVocabDifficulty`)

Hàm `selectVocabDifficulty(w, srsRec)` dùng chung cho cả Flashcards (`buildSingleWordQuiz`) và Review Engine (`prepareReviewQueueItems`):

1. **Cấp 1 (`en2vi`, trắc nghiệm 4 lựa chọn):** `box <= 1 || right === 0 || lastResult === 0 || wrong > right`.
2. **Cấp 2 (`vi2en`, trắc nghiệm 4 lựa chọn):** `box 2–3 && right >= 1 && lastResult !== 0`.
3. **Cấp 3 (`fill`, điền chữ cái còn thiếu):** `box === 4 && right >= 3` (khi từ có `>= 4` chữ cái và có `meaning_vi`; ngược lại lùi về `vi2en`).
4. **Cấp 4 (`def2en`, trắc nghiệm định nghĩa EN):** `box >= 5 && right >= 4` (khi `definition_en` dài `>= 12` ký tự và khác từ gốc/nghĩa TV; ngược lại lùi về `fill` hoặc `vi2en`).
5. **Hạ bậc khi sai liên tiếp:** Trong `flashQuizContinue`, khi người học sai lại nhiều lần ở bước retry (`fill` sai `>= 2` → `en2vi`, `def2en` sai `>= 1` → `vi2en`, `vi2en` sai `>= 2` → `en2vi`), câu hỏi tự hạ bậc để người học không bị kẹt. Việc chỉ xem thẻ (`seen > 0, right === 0`) không bao giờ tăng độ khó.

## 4. Review Bank, Lưu trạng thái tải lại trang, Robot Buddy & Service Worker

- **Review Bank một nguồn duy nhất (`assets/js/modules/review-bank.js`):** Không ghi `vocab:*` vào `questionReviewBank.items`. `vocabTelemetry[wordId]` ghi nhận đầy đủ `independentRight`, `assistedRight`, `firstAttemptAssisted`, `lastHintUsed`, `hintUsed` trong `history` và chỉ tính `firstAttemptRight` khi `!hintUsed`. `vocabBreakdown` tách đủ 6 trạng thái: `viewedOnly`, `tested`, `independent`, `assisted`, `mastered` (`box >= 5 && lastResult !== 0`), `weak`.
- **Tương thích trường SRS cũ:** Toàn bộ 7 trường cũ trong `progress.words` (`seen`, `right`, `wrong`, `box`, `last`, `due`, `lastResult`) được giữ nguyên; `evaluation.js` bổ sung `vocabIndependent` và `vocabAssisted` trong `reviewSummary`.
- **Persistence khi reload (`sessions.js` + `learn.js`):** Giữ nguyên trạng thái giữa bước học (`meaningOpen`, `meaningViewed`, `f.i`) và giữa bước kiểm tra (`hintUsed`, `hintOpen`, `curInput`, `perm`, `answered`, `lastResult`, `wrongCount`).
- **Robot Buddy (`assets/js/ui/buddy.js`):**
  - `buildContextReply` hỗ trợ `flow === 'progressive'` ở cả bước `study` (không lộ nghĩa khi chưa mở) và bước `quiz` (không lộ từ/nghĩa khi chưa trả lời).
  - `buildBuddyReportData` và `renderBuddyReportCard` hiển thị đủ 6 chỉ số từ vựng (`viewedOnly`, `tested`, `independent`, `assisted`, `mastered`, `weak`) và điều chỉnh lời khuyên theo hồ sơ mới học / hay dùng gợi ý / hay sai / đã thành thạo.
  - `buddyEvent` không tăng chuỗi `laughing` khi trả lời có gợi ý (`hintUsed: true`), đồng thời cập nhật mô tả trong Accordion (giữ nguyên `20 sự kiện`).
- **Service Worker (`sw.js`):** Nâng `CACHE_VERSION` lên `toeic-workspace-shell-v2.96.18-r14`.

## 5. Danh sách tệp đã tạo / cập nhật

- **Ứng dụng:**
  - `assets/js/modules/learn.js`
  - `assets/js/data/progress.js`
  - `assets/js/modules/review-bank.js`
  - `assets/js/modules/screens.js`
  - `assets/js/data/evaluation.js`
  - `assets/js/ui/buddy.js`
  - `assets/css/components.css`
  - `sw.js`
- **Kiểm thử QA & Báo cáo:**
  - `qa/test_flashcard_learning_flow.mjs` (tạo mới, 20 kiểm tra chuyên sâu)
  - `qa/run_qa.mjs` (cập nhật bước kiểm tra resume Flashcards)
  - `qa/test_master_task.mjs` (cập nhật Mục A theo luồng từng từ & Mục C kiểm tra `r14`)
  - `qa/test_quality_corrections.mjs` (cập nhật Mục 2 sử dụng lesson hợp lệ `toeic-part5-noun-suffixes` và Mục 4 theo luồng từng từ)
  - `docs/reports/FLASHCARD_PROGRESSIVE_LEARNING_REPORT.md`

## 6. Kết quả kiểm thử thực tế trên trạng thái đĩa cuối cùng

Tất cả các lệnh bên dưới đã được chạy trực tiếp và trả về **Exit 0**:

- `npm run build` / `compile_applet`: **PASS**
- `npm run lint` (`node --check server.mjs && find assets/js sw.js -name '*.js' -print0 | xargs -0 -n1 node --check`): **PASS**
- `node qa/test_flashcard_learning_flow.mjs` (20/20 kiểm tra: mặt trước không tự lộ nghĩa, mở/ẩn nghĩa, TTS stub, `sense_index === 0`, chuyển ngay Study→Quiz, độ khó SRS 4 cấp, gợi ý trong quiz không tự chọn/khóa/không lên box, trả lời độc lập tăng box, sai buộc làm lại, chống đúp `seen` & double-click, reload giữa study & giữa quiz, tổng kết 10 từ, tương thích session cũ, Review Bank không chứa `vocab:*`, Buddy 6 trạng thái, responsive 320/390/768/1024/1366, SHA256 `data/**`): **PASS** (`20/20`)
- `node qa/test_master_task.mjs`: **PASS** (`3/3` nhóm lớn)
- `node qa/test_quality_corrections.mjs`: **PASS** (`grammarRuntime`, `grammarUiAndPartial`, `vocabSrsAndDedup`, `retryReshuffleAndPart1`, `mockBlankDistinction`, `buddyAndEvaluation`, `responsive` 6 viewport)
- `npm run qa` (`node qa/run_qa.mjs`, bao gồm cả offline Service Worker & `/Toeic/` subpath): **PASS** (`28/28` flags)
- `node qa/test_p0.mjs`: **PASS**
- `node qa/test_p1a.mjs`: **PASS**
- `node qa/test_p1b.mjs`: **PASS**
- `node qa/test_finalization.mjs`: **PASS**
