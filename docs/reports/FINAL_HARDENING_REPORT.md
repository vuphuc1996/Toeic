> **STATUS: SUPERSEDED (2026-12-18)** — This report reflects `sw.js` `r16`. Subsequent fixes (`OFF-001..004`, `GRAM-001`, `STOR-001/002`, `ROAD-001`, `READ-001`, `REV-001`, `MOCK-001/002`, `CONT-001`, `r18`) are tracked in `docs/PROJECT_STATUS.md` and `docs/reports/AUDIT_REGISTER.md`.

# FINAL HARDENING REPORT — TOEIC DICTIONARY & WORKSPACE

- **Repository:** `vuphuc1996/Toeic`
- **Target Branch:** `candidate` ONLY (`main` untouched)
- **GitHub Baseline Reference:** `751a73202e3533f9b2995b94aca7e13f7d056130`
- **Local Git Status:** `LOCAL_GIT_UNVERIFIED` (`/app/applet` working copy does not contain a `.git` directory; git branch and HEAD could not be verified locally)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r16`

---

## 1. Executive Summary

Đợt **Final Hardening Phase** đã xử lý triệt để cả bốn vấn đề tồn đọng sau các đợt SRS Classification và Global Loading trước nghiệm thu:

1. **Issue 1 — Review Start Route Race Condition:** Ngăn tuyệt đối callback `reviewStartWithFocus()` cũ ghi đè session, điều hướng ngược về `#/review`, hoặc kích hoạt sau khi người dùng chuyển route (bao gồm multi-hop và quay lại `#/review`) hoặc sau khi một yêu cầu Review mới hơn được khởi chạy.
2. **Issue 2 — Shared Control Lock Reference Count:** Thay thế snapshot đóng băng theo từng task trong `lockControl(el)` bằng bộ đếm tham chiếu dựa trên `WeakMap`, chỉ khôi phục trạng thái ban đầu (`disabled`, `aria-disabled`, `aria-busy`, `.busy`, `style.minWidth`) khi reference count về `0`, kèm cơ chế unlock lũy đẳng và an toàn khi element bị detach.
3. **Issue 3 — SRS QA False PASS / Skipped Scenarios:** Loại bỏ hoàn toàn assertion luôn đúng (`|| unitRes.allC1Len >= 0`) và nhánh bỏ qua ngầm (`if (!smallStartRes.skipped)`) trong `qa/test_srs_classification.mjs`, thay bằng fixture kiểm soát `<10` từ qua Playwright route interception và hạch toán minh bạch `PASS` / `FAIL` / `NOT TESTED` / `SKIPPED`.
4. **Issue 4 — Flashcards Candidate Pool Truncation:** Bỏ giới hạn cắt `10` ID trước khi kiểm tra `isWordTestable()` bằng cách tách `flashcardsCandidates()` (trả danh sách ID ứng viên đầy đủ trong bộ lọc, ưu tiên từ chưa học trước rồi đến từ xem lâu nhất) và tải/kiểm định theo batch kích thước `need = 10 - validWords.length`, dừng ngay khi đủ 10 từ hợp lệ (hoặc đúng số từ hợp lệ nếu `<10`, không tạo phiên nếu `0` từ hợp lệ).

Toàn bộ `npm run build`, `npm run lint` và toàn bộ **11/11 QA suites** (`npm run qa`, bao gồm `qa/test_hardening_phase.mjs` với **22/22 PASS**) đều hoàn tất với **Exit Code 0**, `0` FAIL, `0` NOT TESTED và `0` SKIPPED; toàn bộ dữ liệu gốc trong `data/**` (`89` files) và `assets/listening/**` (`13` files) giữ nguyên SHA256.

---

## 2. Issue Resolution Matrix

| ID | Nhóm | Mô tả kiểm thử | Trạng thái | Ghi chú xác minh |
|---|---|---|---|---|
| `R1` | Issue 1 | Bắt đầu Review khi load chậm rồi chuyển sang `#/grammar` → callback cũ bị hủy, không redirect hay ghi session | `PASS` | `R1_review_switch_to_grammar_cancels_stale` |
| `R2` | Issue 1 | Multi-hop (`#/grammar` → `#/dashboard` → `#/review` và `#/grammar` → `#/dashboard` → `#/dictionary`) không bị request Review cũ chiếm quyền | `PASS` | `R2_multi_hop_and_return_blocks_stale` |
| `R3` | Issue 1 | Bắt đầu Review và giữ nguyên trên `#/review` → session dựng và mở bình thường | `PASS` | `R3_stay_on_route_completes_normally` |
| `R4` | Issue 1 | Gọi 2 lần `reviewStartWithFocus()` liên tiếp với focus khác nhau, request 1 resolve trễ sau request 2 → request mới nhất thắng | `PASS` | `R4_consecutive_review_latest_wins` |
| `L1` | Issue 2 | Task A và B cùng lock một button, A xong trước B → button giữ nguyên trạng thái khóa tới khi B xong | `PASS` | `L1_shared_lock_A_before_B` |
| `L2` | Issue 2 | Task A và B cùng lock một button, B xong trước A → button giữ nguyên trạng thái khóa tới khi A xong | `PASS` | `L2_shared_lock_B_before_A` |
| `L3` | Issue 2 | 3 task cùng lock một button → chỉ mở khóa khi cả 3 task hoàn tất (`count === 0`) | `PASS` | `L3_shared_lock_three_tasks` |
| `L4` | Issue 2 | Control ban đầu có `disabled = true` vẫn giữ nguyên `disabled = true` sau khi unlock | `PASS` | `L4_initial_disabled_preserved` |
| `L5` | Issue 2 | Control ban đầu có `aria-disabled`, `aria-busy`, `.busy`, `style.minWidth` được khôi phục chính xác | `PASS` | `L5_initial_a11y_and_style_preserved` |
| `L6` | Issue 2 | `clearLoadingScope('route')` giữ nguyên khóa cho task thuộc scope `'other'`, và kết thúc trễ của task route không làm lệch refcount | `PASS` | `L6_clearLoadingScope_preserves_other_scope` |
| `L7` | Issue 2 | Gọi hàm unlock nhiều lần là idempotent và xử lý an toàn khi element đã detach khỏi DOM | `PASS` | `L7_unlock_idempotence_and_detached_safe` |
| `Q1` | Issue 3 | Kiểm thử `<10` từ trong bộ lọc bằng controlled fixture qua Playwright route, không phụ thuộc dữ liệu thật hay skip ngầm | `PASS` | `Q1_controlled_fixture_under_10_words` & Block 3 `test_srs_classification.mjs` |
| `Q2` | Issue 3 | Kịch bản `SKIPPED` / `NOT TESTED` không bao giờ bị hạch toán thành `PASS` | `PASS` | `Q2_skipped_never_marked_pass` |
| `Q3` | Issue 3 | Không còn assertion luôn đúng (`>= 0`, silent skip bypass) trong bộ kiểm thử | `PASS` | `Q3_no_vacuous_always_true_assertions` |
| `Q4` | Issue 3 | Báo cáo kết quả QA hạch toán rõ `PASS` / `FAIL` / `NOT TESTED` / `SKIPPED` | `PASS` | `Q4_structured_status_reporting_tally` |
| `F1` | Issue 4 | 10 ứng viên đầu tiên không hợp lệ (`isWordTestable() === false`), 12 ứng viên sau hợp lệ → phiên nhận đủ 10 từ hợp lệ | `PASS` | `F1_skip_first_10_invalid_and_fill_10_valid` |
| `F2` | Issue 4 | Bộ lọc chỉ có đúng 6 từ hợp lệ trên tổng 15 ứng viên → phiên có đúng 6 từ, không bù từ ngoài bộ lọc | `PASS` | `F2_exact_6_valid_no_padding` |
| `F3` | Issue 4 | Bộ lọc có 0 từ hợp lệ → không tạo phiên, không ghi nhận SRS, hiển thị cảnh báo hợp lệ | `PASS` | `F3_zero_valid_no_session_no_srs` |
| `F4` | Issue 4 | Giữ nguyên lọc theo `topic` và `cefr` sau khi mở rộng ứng viên | `PASS` | `F4_preserve_topic_and_cefr_filters` |
| `F5` | Issue 4 | Từ bị loại không ghi vào `progress.words` hay `vocabTelemetry` | `PASS` | `F5_rejected_candidates_no_srs_or_telemetry_mutation` |
| `F6` | Issue 4 | Tải có giới hạn (dừng ngay khi đủ 10 từ hợp lệ), không fetch trùng shard, không race khi gọi trùng `flashStart()` | `PASS` | `F6_bounded_loading_no_dup_fetches_no_race` |
| `INT` | Data Integrity | `data/**` (`89` files) và `assets/listening/**` (`13` files) giữ nguyên SHA256 | `PASS` | `DATA_AND_LISTENING_UNCHANGED` |

---

## 3. Technical Changes

### Issue 1 — Review Route Race & Stale Navigation Guard (`assets/js/modules/screens.js`, `assets/js/modules/learn.js`)
- **Trước:** `reviewStartWithFocus()` chỉ chụp token sau/ngoài phạm vi route navigation một cách chưa đồng bộ với `enterRoute()` khi người dùng chuyển đi rồi quay lại `#/review` (hoặc nhảy multi-hop), và nếu `nextToken('review')` nằm ngoài `withLoading` thì dedup click cùng key làm token tự mất hiệu lực.
- **Sau:**
  - Trong `enterRoute()` (`assets/js/modules/screens.js`, dòng 536–538), mỗi lần điều hướng route đều tăng cả `nextToken('route')`, `nextToken('review')`, và `nextToken('flash')`.
  - Trong `reviewStartWithFocus()` (`assets/js/modules/learn.js`, dòng 1507–1545), `navGen = currentToken('route')` và `revTok = nextToken('review')` được cấp **bên trong** callback `fn` của `withLoading` (sau khi dedup chạy), kiểm tra `isValid = () => isLatestToken('review', revTok) && isLatestToken('route', navGen)` ngay sau `await vocabPool()` và ngay trước `setSession('review', r)` / `go('review')` / `redraw()`. Nếu stale, callback kết thúc sớm và tuyệt đối không ghi session hay điều hướng.

### Issue 2 — Shared Control Lock Reference Count (`assets/js/ui/loading.js`)
- **Trước:** Mỗi lần gọi `lockControl(el)` tự lưu closure snapshot riêng; khi task đầu tiên xong trước task thứ hai trên cùng một nút, nó gỡ khóa của task kia hoặc khôi phục sai thuộc tính gốc.
- **Sau:**
  - Quản lý khóa theo từng DOM element qua `elementLockStates = new WeakMap()` (`assets/js/ui/loading.js`, dòng 44–98), xuất thêm `getElementLockCount(el)` để kiểm chứng.
  - Chỉ chụp snapshot ban đầu (`disabled`, `aria-disabled`, `aria-busy`, `.busy`, `style.minWidth`) khi chưa có entry (`!state`).
  - Tăng `state.count += 1` cho mỗi lượt lock; hàm unlock trả về có cờ `released` bảo đảm **idempotent** khi gọi lại (ví dụ kết hợp `clearLoadingScope('route')` + `finally`).
  - Chỉ khi `cur.count === 0` mới xóa entry khỏi `WeakMap` và khôi phục chính xác trạng thái ban đầu (bao bọc `try/catch` an toàn khi element đã bị detach khỏi DOM).

### Issue 3 — SRS QA False PASS Removal (`qa/test_srs_classification.mjs`)
- **Trước:** Chứa assertion luôn đúng `unitRes.allC1Len >= 0` và nhánh `if (!smallStartRes.skipped)` cho phép kịch bản không chạy vẫn trượt qua thành PASS.
- **Sau:**
  - Xóa bỏ hoàn toàn các điều kiện luôn đúng và nhánh skip ngầm.
  - Bổ sung Block 3 với Playwright route interception (`**/data/manifest.json*`, `**/data/vocabulary/*.json*`) tạo controlled fixture gồm `4` từ khớp `qa_small` + `B1` và `14` từ ngoài bộ lọc (`qa_other`), xác thực `flashcardsPool` và `flashStart()` trả đúng `4` từ không bù từ ngoài bộ lọc.
  - Chuẩn hóa bộ hạch toán trạng thái tường minh `PASS` / `FAIL` / `NOT TESTED` / `SKIPPED` (`requiredBlocked = 0`).

### Issue 4 — Flashcards Candidate Pool Truncation (`assets/js/data/progress.js`, `assets/js/modules/learn.js`)
- **Trước:** `flashcardsPool()` cắt `.slice(0, 10)` trước khi kiểm tra `isWordTestable()`, khiến nếu các từ đầu bị loại thì cả phiên bị hụt xuống `<10` từ hoặc thất bại dù kho từ phù hợp vẫn còn từ hợp lệ.
- **Sau:**
  - Thêm `flashcardsCandidates(p, opts)` trong `assets/js/data/progress.js` (dòng 179–188): áp dụng nguyên bộ lọc `topic` và `cefr`, giữ nguyên thứ tự ưu tiên từ mới (`fresh` đã shuffle) rồi đến từ đã học có `last` nhỏ nhất trước, tái sử dụng `opts.pool` để tránh fetch lại nhiều lần. Giữ `flashcardsPool()` cắt theo `opts.limit` (mặc định `10`) cho caller cần danh sách giới hạn sẵn.
  - Trong `flashStart()` (`assets/js/modules/learn.js`, dòng 678–780): loại bỏ cờ `fcStarting` dễ kẹt sau route switch; dùng cặp token `navGen = currentToken('route')` + `flashTok = nextToken('flash')` kết hợp `withLoading`; lặp qua `candidateIds` theo batch kích thước động `need = 10 - validWords.length`, dùng `shardCache` tại chỗ qua `letterWords(letter)` fallback `wordById(id)`, kiểm tra `isWordTestable(w, pool)` và dừng ngay khi đạt `10` từ hợp lệ (hoặc đúng số từ hợp lệ nếu `<10`, và không tạo phiên nếu `0` từ hợp lệ).

### Service Worker & Build Config (`sw.js`, `package.json`, `qa/test_master_task.mjs`)
- Nâng `CACHE_VERSION` trong `sw.js` lên `'toeic-workspace-shell-v2.96.18-r16'` (đồng bộ assertion trong `qa/test_master_task.mjs`).
- Thêm `qa/test_hardening_phase.mjs` vào `scripts.qa` trong `package.json` (tổng 11 suites).

---

## 4. QA Evidence

Tất cả lệnh sau đã được chạy trực tiếp trên mã nguồn cuối cùng sau mọi chỉnh sửa:

| Lệnh kiểm thử | Exit Code | Kết quả chính |
|---|---|---|
| `npm run build` | `0` | Syntax check `server.mjs`, `assets/js/**/*.js`, `sw.js` hợp lệ |
| `npm run lint` | `0` | Kiểm tra cú pháp toàn bộ JS modules đạt |
| `npm run qa` (11 suites tuần tự) | `0` | Toàn bộ 11/11 suites đều PASS, `0` FAIL, `0` NOT TESTED, `0` SKIPPED |
| └─ `node qa/run_qa.mjs` | `0` | `QA_COMPLETE` (28 checks) |
| └─ `node qa/test_p0.mjs` | `0` | `P0_TESTS_PASS` (10 checks) |
| └─ `node qa/test_p1a.mjs` | `0` | `P1A_TESTS_PASS` (8 checks) |
| └─ `node qa/test_p1b.mjs` | `0` | `P1B_TESTS_PASS` (8 checks) |
| └─ `node qa/test_finalization.mjs` | `0` | `FINALIZATION_TESTS_PASS` (3 functional + 10 viewports) |
| └─ `node qa/test_quality_corrections.mjs` | `0` | `QUALITY_CORRECTIONS_QA_PASS` |
| └─ `node qa/test_master_task.mjs` | `0` | `MASTER_TASK_E2E_PASS` (gồm SW `r16` & responsive audit) |
| └─ `node qa/test_flashcard_learning_flow.mjs` | `0` | `FLASHCARD_LEARNING_FLOW_PASS` (20 checks) |
| └─ `node qa/test_srs_classification.mjs` | `0` | `SRS_CLASSIFICATION_PASS` (`total: 21, pass: 21, fail: 0, notTested: 0, skipped: 0`) |
| └─ `node qa/test_global_loading_and_interaction_lock.mjs` | `0` | `GLOBAL_LOADING_AND_LOCK_PASS` (5 checks) |
| └─ `node qa/test_hardening_phase.mjs` | `0` | `HARDENING_PHASE_PASS` (`total: 22, PASS: 22, FAIL: 0, NOT TESTED: 0, SKIPPED: 0, requiredBlocked: 0`) |

---

## 5. Data Integrity

Kiểm tra đếm file và hash SHA256 trước và sau đợt hardening xác nhận **0** thay đổi đối với dữ liệu học tập và audio:

- **`data/**`:** `89` files — SHA256: `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (khớp baseline, không đổi).
- **`assets/listening/**`:** `13` files — SHA256: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (khớp baseline, không đổi).

---

## 6. Regression Results

- **Flashcards Progressive Flow:** `test_flashcard_learning_flow.mjs` đạt 20/20 PASS (ẩn nghĩa mặc định, mở/ẩn nghĩa theo nhu cầu, SRS assisted vs independent, retry khi sai, reload giữa phiên, tổng kết 10 từ, tương thích legacy session).
- **SRS Classification & Review Bank:** `test_srs_classification.mjs` đạt 21/21 PASS (`0` FAIL, `0` NOT TESTED, `0` SKIPPED), xác nhận phân loại `independent` / `assisted` / `recovered` / `shaky` / `viewedOnly` / `unclassifiedLegacy`, giữ nguyên lọc `<10` từ qua controlled fixture, và bảo toàn thống kê Review Bank + Robot Buddy.
- **Global Loading & Interaction Lock:** `test_global_loading_and_interaction_lock.mjs` đạt 5/5 PASS (overlay blocking + dedup, non-blocking inline lock + stale guard, error recovery HTTP 500/throw, route switch scope cleanup, reduced-motion + responsive 320→1366px).
- **PWA / Service Worker:** `sw.js` ở phiên bản `toeic-workspace-shell-v2.96.18-r16`, được kiểm chứng trong `test_master_task.mjs`.

---

## 7. Remaining Risks

1. **`LOCAL_GIT_UNVERIFIED`:** Thư mục làm việc `/app/applet` không chứa `.git`, do đó không thể xác minh cục bộ `git branch`, `git status` hay commit HEAD thực tế so với nhánh `candidate` trên GitHub (`751a73202e3533f9b2995b94aca7e13f7d056130`). Cần đối chiếu diff trước khi commit/push lên `candidate`.
2. **Mạng/API phụ thuộc nội bộ trình duyệt khi tải shard lớn:** Dù `flashStart()` đã giới hạn nạp theo batch vừa đủ 10 từ hợp lệ, lần gọi `vocabPool()` đầu tiên vẫn đọc nhẹ metadata các shard chữ cái (`A`–`Z`) một lần (đã cache qua `inflight`/`mem` trong `loader.js`). Điều này hợp lệ với kiến trúc static JSON offline-first hiện tại và không phát sinh fetch trùng lặp.

---

## 8. Final Acceptance

- Mọi tiêu chí cho 4 issues (`R1–R4`, `L1–L7`, `Q1–Q4`, `F1–F6`) đều đạt `PASS`.
- `npm run build`, `npm run lint` và toàn bộ 11 QA suites (`npm run qa`) đều thoát với mã `0`, `0` FAIL, `0` NOT TESTED, `0` SKIPPED.
- `data/**` và `assets/listening/**` toàn vẹn tuyệt đối (SHA256 không đổi).

**Kết luận:** **READY FOR ACCEPTANCE**
