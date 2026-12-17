# Báo cáo Kiểm thử Hồi quy & Nghiệm thu Toàn diện (Master Task Phases 1–8)

- **Repository / Branch mục tiêu:** `https://github.com/vuphuc1996/Toeic` · branch `candidate` (baseline `6fce26869ca9f35449c50150238040a87f093563`; working copy `/app/applet` không có `.git`)
- **Nguyên tắc dữ liệu:** Toàn bộ thư mục `data/**` được **giữ nguyên 100% không chỉnh sửa**; toàn bộ đề xuất chỉnh sửa nội dung Ngữ pháp được lưu riêng tại `docs/reports/GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json`.

---

## 1. Kết quả biên dịch & kiểm tra cú pháp

- `compile_applet` (`npm run build`): **PASS** (exit code `0`).
- `lint_applet` (`npm run lint`: `node --check server.mjs && find assets/js sw.js -name '*.js' -print0 | xargs -0 -n1 node --check`): **PASS** (exit code `0`).

## 2. Kết quả chạy các bộ kiểm thử Playwright E2E (chạy thực tế sau chỉnh sửa cuối cùng)

| Bộ kiểm thử | Phạm vi kiểm tra chính | Kết quả thực tế |
|---|---|---|
| `node qa/test_p0.mjs` | Listening Part 2 shuffle audio/UI sync, persist/reload, Part 1 unshuffled, Mock Test P2 | **PASS** (10/10 checks) |
| `node qa/test_p1a.mjs` | Data status resilience, offline partial/empty cache, retry recovery, malformed JSON | **PASS** (8/8 checks) |
| `node qa/test_p1b.mjs` | Grammar 5 câu không lộ giải thích trước khi chọn, điểm `4/5`, responsive `320×740`, `390×844`, `768×1024` | **PASS** (8/8 checks) |
| `node qa/run_qa.mjs` | Root `/` + `/Toeic/`: anti-zoom, onboarding 1 lần, PWA iOS/iPad/Android/Standalone, Reading Part 6 blanks, Listening pause/resume, Flashcards `2 / 10` reload, Mock Test Buddy lock/unlock, Buddy Report + Identity, SW offline `/Toeic/` | **PASS** (28/28 checks) |
| `node qa/test_finalization.mjs` | Dictionary (abate verb_forms, syn/ant, résumé, C1-C2, Related Terms), Speaking/Writing labels & selectors, Active Unified Review (`#/review`), Data 26-shard verifier (`2.384` từ, 0 lỗi), Mock Test `lr40` + `lr200` + auto-submit, **10 viewports (`320×740` → `1440×900`)** | **PASS** (3 functional suites + 10/10 viewports) |
| `node qa/test_master_task.mjs` | Flashcard 10 thẻ → 10 câu quiz Mode A+B → sai bắt buộc làm lại → reload giữa bài → Buddy không lộ đáp án → Summary Card tách biệt `firstRight`/`recovered`; Review Bank đa nguồn (Grammar/Listening/Reading/Mock) + loại trừ W/S + `mockWrong` persistence + Part 1 guard + Tier 4 mastered check + reload giữ `perm`; Buddy Report + 20 sự kiện + `opengram` CTA + SW `r12` (`review-bank.js`) + responsive | **PASS** (3/3 suites) |

## 3. Khôi phục & chỉnh sửa kỹ thuật đáng chú ý trong đợt

1. **Khôi phục đồng bộ Speaking/Writing trong `screens.js` & `content.js`:** Phục hồi đầy đủ handler `wcat`, `wprev`, `wnext`, `sppart`, `spprev`, `spnext` cùng nhãn nguồn IELTS bổ trợ / TOEIC Writing và đồng bộ đếm từ `#wc`.
2. **Bảo toàn `progress.mockWrong` (`progress.js`, `screens.js`):** Sửa `emptyProgress()`, `normalizeProgress()` và `validateProgressObj()` để các câu sai Listening/Reading từ Mock Test L&R không bị xóa mất khi tải/lưu tiến độ hoặc khôi phục sao lưu.
3. **Loại bỏ cửa sổ bất đồng bộ cuối phiên (`learn.js`):** Chuyển `state = states.COMPLETED`, `summary`, `setSession` và `redraw()` lên trước `await writeProgress()` trong `flashQuizContinue()` và `reviewContinue()` để tránh trạng thái trung gian `active + answered=false` khi chuyển qua màn hình tổng kết.
4. **Cập nhật bộ test `qa/test_finalization.mjs`:** Điều chỉnh block `#/review` (dòng 206–220) để khớp luồng Ôn tập chủ động mới thay vì luồng lật thẻ thụ động cũ (`rrev`).

## 4. Danh sách 6 deliverables trong `docs/reports/`

1. `docs/reports/GRAMMAR_PEDAGOGY_AUDIT.md`
2. `docs/reports/GRAMMAR_CONTENT_CORRECTIONS_PROPOSED.json`
3. `docs/reports/FLASHCARD_RETRIEVAL_QUIZ_REPORT.md`
4. `docs/reports/UNIFIED_REVIEW_ENGINE_REPORT.md`
5. `docs/reports/ROBOT_BUDDY_LEARNING_INTELLIGENCE_REPORT.md`
6. `docs/reports/REGRESSION_QA_REPORT.md`
