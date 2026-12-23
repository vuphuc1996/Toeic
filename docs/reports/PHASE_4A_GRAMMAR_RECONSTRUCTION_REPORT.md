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

---

## 8. Phase 4A.1 — Semantic Quality Correction & CI Integration (`2026-12-23`)

- **Baseline HEAD trước Phase 4A.1:** `34a709368e66b7eb27c5124e7632075590e15105`
- **Owner-pushed baseline sau Phase 4A.1 (baseline của Phase 4B):** `a0e74f6ec08d8a9089157e9f5d74af0aa8e33f83`
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái GitHub:** Đã được chủ sở hữu xác nhận push lên `main` ở commit baseline `a0e74f6ec08d8a9089157e9f5d74af0aa8e33f83` (trong container không có `.git` nên không tự kiểm tra GitHub API trực tiếp)

### 8.1. Bảng KPI Phase 4A.1 (Xác minh thực tế)

| KPI | Giá trị | Trạng thái |
| :--- | :---: | :---: |
| `DISTRACTOR_EXPLANATIONS_AUDITED` | **1.053 / 1.053** (`351` câu `v2` × `3` phương án sai) | PASS |
| `SEMANTICALLY_CORRECT` (sau chỉnh sửa) | **1.053 / 1.053** (biên soạn lại thủ công toàn bộ `1.028` distractor template/regex; `1.369` `choiceExplanations` được cập nhật + `11` tinh chỉnh chính xác) | PASS |
| `NEEDS_REWRITE` (trước → sau) | **1.028 → 0** (`452` filler ngữ cảnh + `576` template/regex; gồm **`54`** lỗi gán nhãn `v_ed_as_passive` = `2` mục nêu tên riêng [`reduced-relative-participial-clauses-toeic-q5` `'worked'`, `toeic-part5-causative-verbs-q1` `'practiced'`] + `52` mục còn lại; `10` `adj_like`; `38` `noun_like`; **đã xác minh `0` lỗi `v_ed_as_passive` còn sót lại trong Phase 4B**) | PASS |
| `KNOWN_FALSE_GRAMMAR_LABELS_FIXED` | **PASS** (`conditionals-q1`: `will arrive`, `arrived`, `had arrived`; `present-simple-q1`: `has opened`, `opened`, `will opening`; `reduced-relative-participial-clauses-toeic-q5`: `worked`; `toeic-part5-causative-verbs-q1`: `practiced`; `0` còn sót trên toàn bộ `1.078` câu sau Phase 4B) | PASS |
| `CHOICE_EXPLANATION_REGRESSION` | **0** (`0` boilerplate cũ, `0` rò rỉ chữ cái `A/B/C/D`, `4` giải thích Việt duy nhất/câu, `explanation === answerExplanation`) | PASS |
| `QUESTION_SOURCE_DEFECT` | **37+ mục ghi nhận** (không sửa `stem`/`choices`/`answerIndex` trong Phase 4A.1 — liệt kê ở Mục 8.2 để chủ sở hữu xét duyệt ở Phase 4B) | RECORDED |
| `BATCH1_PERMUTATION` | **1.200 / 1.200** (`50` câu × `24` hoán vị) | PASS |
| `PILOT_PERMUTATION` | **480 / 480** (`20` câu × `24` hoán vị) | PASS |
| `V2_PERMUTATION_CHECKS` | **8.424 / 8.424** (`351` câu × `24` hoán vị) | PASS |
| `PHASE4A_SRS_TEST_IN_CI` | **PASS** (`node qa/test_phase4a_grammar_srs.mjs` đã tích hợp vào `package.json` `scripts.qa`, in marker `PHASE4A_GRAMMAR_SRS_PASS`) | PASS |
| `SRS_MIGRATION_IDEMPOTENT` | **PASS** (chưa học, đúng, sai, phục hồi từ sai, `history` nhiều dòng `5/5`, câu chuẩn hóa ID giữ mastery, Flashcards/Mock Test nguyên vẹn, lần chạy thứ 2 không tạo bản ghi `archivedItems`/`migrations` trùng) | PASS |
| `EXERCISE_PERSISTENCE` | **PASS** (lưu bền qua reload, reset `#gram-exercises` không xóa tiến độ `#gram-quiz`) | PASS |
| `DATA_MANIFEST` | **88 / 88** SHA-1 khớp | PASS |
| `BUILD` | `npm run build` | PASS |
| `LINT` | `0 warnings, 0 errors` | PASS |
| `QA` | `14/14` bộ script chạy cục bộ PASS (`run_qa.mjs` không chạy lại để tránh ghi đè artifact `qa/REPORT_LATEST.md` & `qa/screenshots/`) | PASS (local) |
| `PROTECTED_DATA_INTEGRITY` | Vocab/Part 5/Reading/Listening/Audio nguyên vẹn (`89` tệp `data/`, `13` tệp `assets/listening/`) | PASS |

### 8.2. Danh sách `QUESTION_SOURCE_DEFECT` (chỉ ghi nhận, không sửa đề nguồn)

- **Mandative subjunctive AmE vs BrE (10 câu):** `batch025-subjunctive-recommendation-toeic-q1..q5`, `toeic-part5-subjunctive-mood-q1..q5`.
- **Causative `have + person + V0` vs `V-ing` (2 câu):** `batch025-causative-have-get-toeic-q1` (`translate` / `translating`), `batch025-causative-have-get-toeic-q5` (`arrange` / `arranging`).
- **Có thể có cách hiểu/đáp án khác trong ngữ cảnh rộng (4 câu):** `batch025-articles-institutional-nouns-toeic-q5` (`every plant` / `the plant`), `toeic-part5-subject-verb-agreement-complex-q2` (`neither of` + plural `include` trong BrE thông dụng), `toeic-part5-time-tense-markers-q2` (`before now` / `ago`), `text-cohesion-part6-toeic-q4` (`them` cho `clauses` / `it` cho `contract`).
- **Phương án nhiễu không tồn tại hoặc sai cú pháp nhân tạo (chờ chuẩn hóa ở Phase 4B):** `promiseful` (`toeic-part5-adjective-suffixes-q5`), `Fortunateness` (`toeic-part5-adverb-placement-q3`), `under of` (`prepositions-place-q4`), `by during` (`prepositions-time-q1`), `until to` (`prepositions-time-q5`), `To writing`/`Written to` (`gerund-infinitive-q3`), `lock of` (`gerund-infinitive-q4`), `will opening` (`present-simple-q1`), `will be to` (`passive-voice-q5`, `reported-speech-workplace-toeic-q1`), `is been` (`reported-speech-workplace-toeic-q1/q4`), `was been` (`batch026-reported-speech-toeic-q3`), `were been`/`are been` (`batch025-inversion-negative-adverbials-toeic-q3/q4`, `batch026-passive-operations-toeic-q3`), `*to` sau modal / `aren't can` / `don't ought` (`batch026-modals-policy-toeic-q1..q5`, `modal-verbs-q1..q5`), `needs to be to`/`will needed`/`has needing` (`batch026-reported-speech-toeic-q2`), `quantity of single` (`countability-quantifiers-toeic-q1`), `efforts of many`/`a effort`/`few effort` (`countability-quantifiers-toeic-q2`), `to reconnect of` (`batch025-verb-complement-meaning-toeic-q3`), `negotiation of` (`batch025-parallel-structure-toeic-q2`), `about of` (`dependent-prepositions-business-toeic-q4`), `accessing of` (`verb-patterns-toeic-q2`), `what of`/`that of` (`batch025-noun-clause-connectors-toeic-q1/q5`), `so that not` (`batch026-conditionals-toeic-q3`), `If were` (`toeic-part5-inversion-conditionals-q2`), `most quietest` (`comparatives-q2`).

### 8.3. Checksums Phase 4A.1

- `data/grammar/lessons.json` SHA-1:
  - Sau Phase 4A: `0e3b70c16cd2be54f54ea3d521b56b3c3c9aeeda`
  - Sau Phase 4A.1: `61c2df213fc01f1a812976f700cecef954f290d7`
- `data/**` (`89` tệp) SHA-256:
  - Sau Phase 4A: `aa4bd67b3fc353dfeabdbf85edc8cfbb73ac6d954c93732747357dd371f1d311`
  - Sau Phase 4A.1: `24f03d2f571b78bf5f99cb2cd796cf251cedb5a56afc426bea592c29ecbda811`
- `assets/listening/**` (`13` tệp) SHA-256:
  - Không đổi: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

### 8.4. Lệnh commit/push Phase 4A.1 cho chủ sở hữu

```bash
git checkout main
git add \
  data/grammar/lessons.json \
  data/manifest.json \
  package.json \
  qa/test_phase4a_grammar_srs.mjs \
  qa/test_srs_classification.mjs \
  qa/test_flashcard_learning_flow.mjs \
  qa/test_hardening_phase.mjs \
  .github/workflows/qa.yml \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.md \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.json
git commit -m "fix(grammar): correct distractor explanations and enforce Phase 4A SRS CI"
git push origin main
```

