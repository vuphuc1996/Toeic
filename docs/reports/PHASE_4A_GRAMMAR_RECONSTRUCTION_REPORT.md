# PHASE 4A — GRAMMAR DATA RECONSTRUCTION & SAFE SRS MIGRATION REPORT

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch chính thức:** `main` (baseline HEAD: `81330288b1ec05213930cb6d6ffa8111ef7dd812`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái GitHub:** `COMMIT: NOT_COMMITTED` · `PUSH: NOT_PUSHED` · `DEPLOY: NOT_VERIFIED` (môi trường container không có `.git`, `gh` CLI hoặc GitHub token)

## 1. Bảng KPI Thực Tế (Trước / Sau)

| KPI | Trước Phase 4A | Sau Phase 4A | Trạng thái |
| :--- | :---: | :---: | :---: |
| `GRAMMAR_LESSONS_AUDITED` | 154 | **154** | PASS |
| `DUPLICATE_SLOTS_REMEDIATED` | 0 / 351 | **351 / 351** | PASS |
| `EDITORIAL_FLAGS_RESOLVED` | 0 / 9 | **9 / 9** | PASS |
| `UNIQUE_LESSON_ALIGNED_QUESTIONS` | 419 (70 bài clone + 1 trùng Nhóm 8) | **770 / 770** | PASS |
| `DUPLICATE_STEMS_REMAINING` | 36 cụm (352 vị trí) | **0** | PASS |
| `RAW_CLONED_LESSONS` | 70 | **0** | PASS |
| `SCHEMA_NORMALIZED_QUESTIONS` (`missing id` / `prompt`) | 0 / 245 | **245 / 245** | PASS |
| `EXERCISES_RECOVERED` (58 bài gốc bị ẩn) | 0 / 169 | **169 / 169** | PASS |
| `NEW_QUESTIONS_ADDED` (Phase 4B) | 0 | **0** (chưa mở rộng Phase 4B) | DEFERRED |
| `CHOICE_EXPLANATIONS_COMPLETED` | 453 fallback trong `questions[]` | **324 fallback** (351 câu thay thế có 4 giải thích Việt riêng biệt, 0 boilerplate cũ) | IMPROVED |
| `SRS_MIGRATION` | Chưa có versioning | **Versioned `:v2` + `archivedItems` không xóa lịch sử** | PASS |
| `DATA_MANIFEST_INTEGRITY` | 88/88 SHA-1 cũ | **88/88 SHA-1 khớp disk** | PASS |
| `BUILD` | — | `npm run build` | PASS |
| `LINT` | — | `0 warnings, 0 errors` | PASS |
| `QA` | — | 7/7 bộ test Node & Playwright | PASS |
| `PROTECTED_DATA` | Vocab/Part 5/Reading/Listening/Audio | **100% nguyên vẹn** (`assets/listening` SHA-256 không đổi) | PASS |

## 2. Chi tiết 9 câu `needs_editorial_review` đã xử lý

1. `sentence-svo-q4`: Thay nhiễu gượng `protocoling`/`protocolled` bằng `procedural`/`procedurally` (giữ đáp án `the protocol`).
2. `batch025-parallel-structure-toeic-q3`: Thay từ không tồn tại `workingly` bằng `working` (giữ đáp án `workplace`).
3. `batch025-parallel-structure-toeic-q5`: Chuẩn hóa viết hoa `Petty Cash` → `petty cash` (giữ đáp án `nor`).
4. `batch025-articles-institutional-nouns-toeic-q1`: Viết rõ `downtown hospital` và bổ sung ghi chú AmE/BrE để `the` duy nhất đúng.
5. `gerund-infinitive-business-verbs-toeic-q3`: Thay `be use` bằng `to use` để kiểm tra bẫy `look forward to + V-ing` chuẩn TOEIC.
6. `present-perfect-q2`: Chuyển câu khẳng định (`The payroll clerk has _____ uploaded...`), loại bỏ `ever` để không có 2 đáp án.
7. `conditionals-q3`: Chuyển chỗ trống về động từ mệnh đề `if` (`If the barcode scanner _____ to read...`, đáp án `fails`).
8. `batch026-conditionals-toeic-q1`: Sửa câu giải thích tiếng Việt phủ định kép thành `trừ khi người không có thẩm quyền mở vỏ máy`.
9. `toeic-prep-time-by-until-within-q2`: Chuẩn hóa `id`/`question` + thay bằng câu không trùng (`Museum admission remains discounted _____ the final day of the trade expo.`, đáp án `until`).

Đồng thời nâng cấp thêm 5 giải thích ngắn/chỉ có công thức (`toeic-part5-causative-verbs-q2`, `toeic-part5-subjunctive-mood-q3`, `toeic-part5-subjunctive-mood-q4`, `future-forms-q4`, `prepositions-time-q5`) sang tiếng Việt đầy đủ `>= 35` ký tự.

## 3. Minh bạch chất lượng `choiceExplanations` (351 câu thay thế)

- `0` câu dùng boilerplate cũ (`chưa đáp ứng đúng cấu trúc/ngữ cảnh mà câu hỏi yêu cầu`).
- `0` câu rò rỉ chữ cái cứng `A/B/C/D`.
- `601 / 1.053` phương án nhiễu có giải thích phân loại theo vai trò ngữ pháp cụ thể (V-ing, V-ed, to-inf, giới từ, liên từ, trạng từ, đại từ, mạo từ, lượng từ, khuyết thiếu, trợ động từ, danh/tính từ).
- `452 / 1.053` phương án nhiễu (chủ yếu khác dạng từ gốc/từ vựng) dùng giải thích bám ngữ cảnh quanh chỗ trống và chủ điểm bài học; có thể tiếp tục nâng cấp sâu hơn cùng với `324` câu fallback cũ + `141` `exercises[]` còn lại trong Phase 4B.

## 4. Checksums xác minh thực tế

- `data/grammar/lessons.json` SHA-1:
  - Trước: `850bb68f057c41b4c27f8450734b537e96dcff02`
  - Sau: `0e3b70c16cd2be54f54ea3d521b56b3c3c9aeeda`
- `data/**` (`89` tệp) SHA-256:
  - Trước: `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
  - Sau: `aa4bd67b3fc353dfeabdbf85edc8cfbb73ac6d954c93732747357dd371f1d311`
- `assets/listening/**` (`13` tệp) SHA-256:
  - Trước & Sau: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (**KHÔNG ĐỔI**)

## 5. Thay đổi đồng bộ ngoài allowlist mặc định (đã ghi rõ lý do)

- `assets/js/data/progress.js`: Bổ sung `grammarExercises: {}` vào `emptyProgress()` / `normalizeProgress()` để tiến độ `169` bài tập nền tảng khôi phục lưu bền qua reload và backup.
- `assets/js/modules/grammar-overrides.js`: Không cho patch bài tập cũ ghi đè câu hỏi Phase 4A (`contentVersion >= 2`), đồng thời chuyển patch giải thích sang `exercises[]` để `16` câu Pilot cũ giữ nguyên giải thích tiếng Việt đầy đủ.
- `.github/workflows/qa.yml` (dòng 53, 105): Đồng bộ `DATA_SHA` / `SITE_DATA_SHA` theo dữ liệu Grammar & manifest mới (giữ nguyên baseline audio).
- `qa/test_srs_classification.mjs`, `qa/test_flashcard_learning_flow.mjs`, `qa/test_hardening_phase.mjs`: Đồng bộ `BASELINE_DATA_SHA256`.
- `qa/test_quality_corrections.mjs`: Cập nhật `rawClonedCount` (`70 → 0`) và `prep01Distinct` (`question || prompt`).

## 6. Kết quả kiểm thử đã chạy

- `npm run build` — **PASS**
- `npm run lint` — **PASS** (`0 warnings, 0 errors`)
- `node qa/test_phase4a_grammar_srs.mjs` — **PASS** (`8.424` hoán vị, `9` lỗi biên tập, `88/88` SHA-1, SRS migration idempotent & bảo toàn `history`, Playwright UI persistence & reset)
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`5.390` + `480` pilot + `1.200` Batch 1, `0` lỗi)
- `node qa/test_p1b.mjs` — **PASS** (`8/8`)
- `node qa/test_quality_corrections.mjs` — **PASS** (`0` cloned, `0` trùng stem, `6` viewports × `9` màn hình)
- `node qa/test_srs_classification.mjs` — **PASS** (`21/21`)
- `node qa/test_flashcard_learning_flow.mjs` — **PASS** (`20/20`)
- `node qa/test_hardening_phase.mjs` — **PASS** (`22/22`)

## 7. Hướng dẫn commit/push cho chủ sở hữu (không commit artifact QA tạm)

```bash
git checkout main
git add \
  data/grammar/lessons.json \
  data/manifest.json \
  assets/js/modules/review-bank.js \
  assets/js/modules/content.js \
  assets/js/modules/screens.js \
  assets/js/data/progress.js \
  assets/js/modules/grammar-overrides.js \
  qa/test_phase4a_grammar_srs.mjs \
  qa/test_grammar_shuffle_explanations.mjs \
  qa/test_quality_corrections.mjs \
  qa/test_srs_classification.mjs \
  qa/test_flashcard_learning_flow.mjs \
  qa/test_hardening_phase.mjs \
  .github/workflows/qa.yml \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.md \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.json
git commit -m "feat(grammar): Phase 4A reconstruct 351 duplicate slots, recover 169 exercises, and add safe SRS migration"
git push origin main
```
