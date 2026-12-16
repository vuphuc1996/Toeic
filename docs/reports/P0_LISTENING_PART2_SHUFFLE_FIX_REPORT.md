# BÁO CÁO SỬA LỖI P0 — RUNTIME SHUFFLE CHO LISTENING PART 2

- **Trạng thái nghiệm thu:** **`ACCEPTED_WITH_MANUAL_QA_PENDING`** *(đã đạt toàn bộ kiểm thử tự động `qa/test_p0.mjs`; kiểm thử âm thanh thực tế trên thiết bị vật lý là **`NOT TESTED`**).*
- **Dữ liệu gốc (`data/listening/listening-library.json`):** Bảo toàn nguyên vẹn 100% (`SHA256: 4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656`, vẫn giữ nguyên `111/145` mục có `answerIndex: 0` trên đĩa).
- **Vấn đề gốc:** Trong `listening-library.json`, `111/145` bài Part 2 đặt đáp án đúng tại vị trí `0` (`A`), đồng thời runtime trước đó (`shared.js`, `learn.js`, `content.js`) **khóa cứng permutation đơn vị `[0,1,2]`** cho cả luyện tập `#/listening` lẫn `#/mocktest`, khiến người học chỉ cần chọn A ở Part 2 mà không phải nghe phân biệt A/B/C.

---

## 1. Các thay đổi đã triển khai (Runtime-only)

1. **`assets/js/modules/shared.js`** (`SHA256: c5c25a5e87009b8b48d5d45654a275c52d3ad1f1ff1fb45b100851f53fe3c177`)
   - Export `isValidPerm(perm, n)` và `randomPerm(n)` dùng chung giữa `shared.js`, `learn.js`, `content.js`.
   - Cập nhật `buildListeningAudioParts()` nhánh Part 2: đọc hoán vị hiển thị từ `opts.perm` hoặc `opts.perms?.[0]` (qua `isValidPerm`), sau đó tạo chuỗi TTS theo đúng thứ tự lựa chọn đã xáo trộn (`A.`, `B.`, `C.` tương ứng `choices[perm[0]]`, `choices[perm[1]]`, `choices[perm[2]]`). Part 1 vẫn cố ý giữ nguyên `[0,1,2,3]` theo bản thu cố định.
   - Sửa lỗi regex ranh giới từ `\b` với chữ cái có dấu tiếng Việt trong `formatExplanationHtml()` bằng Unicode property lookarounds (`(?<![\p{L}\p{N}_])...(?![\p{L}\p{N}_])`) và thay thế một lượt (bảo vệ đoạn đặt trong dấu nháy `'A or B'`), giúp các mẫu tiếng Việt như `Đáp án A`, `Lựa chọn B`, `Phương án C`, `B và C` ánh xạ đúng sang chữ cái hiển thị sau khi hoán vị.

2. **`assets/js/modules/learn.js`** (`SHA256: bb2db992f33c476a41064f3726402c5af87b83ebfe5abde4fbc5fbbfb3101b63`)
   - Cập nhật `makePerms(qs)`: chỉ Part 1 giữ `[0,1,2,3]`; Part 2 được xáo trộn ngang hàng với Part 3–7.
   - Cập nhật `mockReload()` & lịch sử xem lại (`mockReview()`): bỏ điều kiện ép identity cho Part 2 (`q?._part === 'Part 2'`), backfill `perms` an toàn qua `makePerms(restored)` cho phiên cũ thiếu `perms` mà không làm mất `ans`, đảm bảo giữ nguyên cùng hoán vị qua reload / tạm dừng / tiếp tục / xem lại.
   - Cập nhật `mockAiPayload()` gửi kèm `rawChoices` và `perm`.

3. **`assets/js/ui/buddy.js`** (`SHA256: 3c2df3e5fd91f89324c4cde81616e18da1ce22539f99bbe9081990463017d8ba`)
   - Cập nhật lời gọi `formatExplanationHtml` trong khung giải thích câu hỏi Mock Test để truyền `rawChoices || choices`, `rawAnswerIndex ?? answerIndex`, và `{perm: p.perm}`, giúp Buddy giải thích đúng chữ cái hiển thị sau xáo trộn.

4. **`assets/js/modules/content.js`** (`SHA256: 13a8feda99521af3eab1c5d54844f62bede2a765384e87a1f1bc794c04f2e060`) & **`assets/js/modules/screens.js`**
   - Lưu trữ bền vững trạng thái phiên `#/listening` (`p2Perms`, `answeredByItem`, `confirmedByItem`, `part`, `todo`, `itemId`, `qi`, `rate`, `directions`, `viewTab`) trong `setSession('listening', ...)`.
   - `listeningChoicePerm(it, qi)` tạo và lưu hoán vị ngẫu nhiên ổn định theo từng bài Part 2 trong phiên (`L:<id>:<qi>`), đồng thời giữ nguyên `[0,1,2,3]` cho Part 1.
   - Sửa lỗi rò rỉ vị trí gốc trong `listeningQ()` (`Nghe câu ${'ABCD'[di]} trong audio` theo chỉ số hiển thị `di`, không dùng `oi`).
   - Thêm nút & handler `listeningRetry` (`[data-act=lretry]`) để làm lại bài với hoán vị Part 2 mới hoàn toàn.

---

## 2. Kết quả kiểm thử tự động & giới hạn TTS (`qa/test_p0.mjs`)

- **Giới hạn môi trường kiểm thử:** `qa/test_p0.mjs` cài TTS stub (`window.SpeechSynthesisUtterance` và `window.speechSynthesis.speak`) để ghi nhận chuỗi văn bản được đẩy vào `speechSynthesis`. Do đó, kiểm thử tự động **xác nhận thứ tự nội dung TTS được gửi vào `speechSynthesis`**, chưa phải kiểm thử phát âm thanh thực tế trên phần cứng/trình duyệt người dùng.
- **Manual real-device TTS QA:** **`NOT TESTED`** (chưa chạy nghe thử trực tiếp trên loa/tai nghe iOS Safari, Android Chrome, Windows/macOS).

Chạy thực tế qua Playwright (`node qa/test_p0.mjs`, exit code `0`):

| Mã kiểm thử | Nội dung kiểm tra | Kết quả |
| :--- | :--- | :---: |
| `unit_format_and_audio_remap` | `buildListeningAudioParts` Part 2 đẩy đúng thứ tự văn bản TTS sau shuffle; `formatExplanationHtml` ánh xạ đúng các chữ cái tiếng Việt và bảo vệ `'A or B'`. | **PASS** |
| `practice_p2_audio_matches_ui` | Thứ tự nội dung TTS gửi vào `speechSynthesis` tại `#/listening` Part 2 khớp 100% nhãn A/B/C và nội dung text hiển thị trên UI. | **PASS** |
| `practice_p2_persist_pause_switch_reload` | Hoán vị `p2Perms` và câu trả lời giữ nguyên khi pause, đổi tab/route và reload trang. | **PASS** |
| `practice_p2_grade_correct` | Chọn đúng nội dung gốc (dù đang hiển thị ở vị trí B/C) sau khi xác nhận được chấm **Đúng** (`.badge-ok`, `data-status="ok"`). | **PASS** |
| `practice_p2_grade_wrong` | Chọn đáp án sai sau khi xác nhận được chấm **Sai** (`.badge-err`, `data-status="err"`), hiển thị giải thích đã remap. | **PASS** |
| `practice_p2_varied_positions` | Qua nhiều lần thử mới, đáp án đúng Part 2 xuất hiện ở các vị trí hiển thị khác nhau (`[2, 0, 1]`). | **PASS** |
| `practice_p1_unshuffled` | Listening Part 1 giữ nguyên thứ tự gốc `[0,1,2,3]` khớp audio A–D cố định. | **PASS** |
| `practice_p2_legacy_backfill` | Phiên lưu cũ không có `p2Perms` được backfill an toàn mà không mất đáp án cũ. | **PASS** |
| `practice_p2_retry_reshuffles` | Nhấn `Làm lại` (`lretry`) xóa đáp án phiên hiện tại và tạo hoán vị Part 2 mới. | **PASS** |
| `mocktest_p2_full_flow` | Chế độ `#/mocktest` Part 2 xáo trộn lựa chọn, đồng bộ chuỗi TTS gửi vào `speechSynthesis` + UI + chấm điểm + giải thích + giữ hoán vị sau reload/xem lại. | **PASS** |
