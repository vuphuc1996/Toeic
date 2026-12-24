# PHASE 4B — GRAMMAR CONTENT EXPANSION REPORT (308 NEW QUESTIONS)

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch chính thức:** `main` (baseline HEAD: `a0e74f6ec08d8a9089157e9f5d74af0aa8e33f83`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái GitHub (đối soát sau khi chủ sở hữu push):** Baseline Phase 4B đã được chủ sở hữu push lên `main` tại `6932c69d8a6855bc0854177b2fe40e475c8d227d` (lưu ý: môi trường container không có `.git`, `gh` CLI hoặc GitHub token nên không thể tự xác minh trực tiếp qua API GitHub).

## 1. Bảng KPI Thực Tế

| KPI | Trước Phase 4B | Sau Phase 4B | Trạng thái |
| :--- | :---: | :---: | :---: |
| `LESSONS_COVERED` | 154 | **154 / 154** | PASS |
| `EXISTING_QUESTIONS_PRESERVED` | 770 | **770 / 770** (giữ nguyên 100%) | PASS |
| `NEW_QUESTIONS_ADDED` | 0 | **308** (`+2` câu/bài, ID `-p4b-1` & `-p4b-2`, không gắn `contentVersion`) | PASS |
| `TOTAL_QUESTIONS_AFTER` | 770 | **1.078** (`7` câu/bài trên toàn bộ `154` bài) | PASS |
| `NEW_CHOICE_EXPLANATIONS` | 0 | **1.232 / 1.232** (`4` giải thích tiếng Việt duy nhất/câu) | PASS |
| `PRESERVED_EXERCISES` | 169 (58 bài) | **169 / 169** (58 bài, độc lập) | PASS |
| `UNIQUE_IDS_TOTAL` | 939 | **1.247** (`1.078` questions + `169` exercises) | PASS |
| `NEW_ANSWER_INDEX_DISTRIBUTION` | — | **`[77, 77, 77, 77]`** (cân bằng tuyệt đối 25% mỗi vị trí) | PASS |
| `SHUFFLE_PERMUTATION_CHECKS_NEW` | — | **7.392 / 7.392** (`308 × 24` hoán vị) | PASS |
| `RESIDUAL_V_ED_AS_PASSIVE_LABELS` | — | **0** trên toàn bộ `1.078` câu | PASS |
| `DATA_MANIFEST_SHA1` | 88/88 | **88 / 88** khớp disk | PASS |
| `RUNTIME_JS_CHANGED` | — | **Không** (`0` tệp runtime JS thay đổi) | PASS |
| `BUILD` | — | `npm run build` | PASS |
| `LINT` | — | `0 warnings, 0 errors` | PASS |
| `QA` | — | `15/15` script chạy cục bộ PASS (`run_qa.mjs` bỏ qua để không ghi đè artifact tạm) | PASS (local) |
| `SRS_INTEGRATION` | — | **1.247** khóa duy nhất; ghi/đọc/reload `sentence-svo-p4b-1` & `grammarPartial 1/7` PASS | PASS |
| `PROTECTED_DATA` | — | **100% nguyên vẹn** (`data/vocabulary`, `practice`, `readings`, `listening`, `ielts`, `learning-path`, `robot`, `verbs`, `assets/listening`) | PASS |

## 2. Checksums Xác Minh Thực Tế

- `data/grammar/lessons.json` SHA-1:
  - Trước Phase 4B: `61c2df213fc01f1a812976f700cecef954f290d7`
  - Sau Phase 4B: `c7beeb1a1a5b6f302cdfced36302159709430daf`
- `data/grammar/lessons.json` SHA-256 (sau): `16561e45ccb18006109f24039bb93ba15fb192365ab06568b2049fca1e6ca084`
- `data/**` (`89` tệp) SHA-256:
  - Trước Phase 4B: `24f03d2f571b78bf5f99cb2cd796cf251cedb5a56afc426bea592c29ecbda811`
  - Sau Phase 4B: `50c7f358564f96e7b1ddce236d1100ae988371a86b2e2dc96fb9df4ef244096c`
- `assets/listening/**` (`13` tệp) SHA-256:
  - Không đổi: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

### Thư mục dữ liệu bảo vệ (số tệp & SHA-256)

| Thư mục | Số tệp | SHA-256 |
| :--- | :---: | :--- |
| `data_all` | 89 | `50c7f358564f96e7b1ddce236d1100ae988371a86b2e2dc96fb9df4ef244096c` |
| `data/grammar` | 1 | `ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57` |
| `data/vocabulary` | 65 | `953faa5174a61138c8082caf4372941a464a8ebd9dd18744f33db72fb8fb1820` |
| `data/practice` | 1 | `0bf56656dfdb3d24b8ff86369758624db0c78fc2c2d8e1d0fab51cb321c38ea9` |
| `data/readings` | 1 | `7189ef7fcc6dc7c90341c471c10a68f0e12f1b2f069f7540c77887b1da7ed7c0` |
| `data/listening` | 1 | `8f36695afa74b8082d2c2deb0c4dee2f3ec54c347da48daecb1b848757d4089c` |
| `data/ielts` | 4 | `f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d` |
| `data/learning-path` | 11 | `a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751` |
| `data/robot` | 1 | `96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89` |
| `data/verbs` | 1 | `577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090` |
| `assets/listening` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` |

*(Lưu ý: repo lưu dữ liệu Part 5/6/7 tại `data/practice/` & `data/readings/`, không có thư mục `data/part5/` hoặc `data/reading/`.)*

## 3. Đối soát Phase 4A.1 (`v_ed_as_passive` & baseline SHA)

- **Giải thích con số `54` vs `52`:** Tổng cộng **`54`** lỗi gán nhãn `v_ed_as_passive` trong Phase 4A gồm **`2`** mục được nêu tên riêng (`reduced-relative-participial-clauses-toeic-q5` `'worked'` và `toeic-part5-causative-verbs-q1` `'practiced'`) cộng với **`52`** mục còn lại; `conditionals-q1` và `present-simple-q1` thuộc nhóm đếm riêng trước đó. Quét lại toàn bộ `1.078` câu trong Phase 4B xác nhận **`0`** lỗi `v_ed_as_passive` còn sót.
- **Cập nhật trạng thái Phase 4A.1:** Đã cập nhật `docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.{md,json}` phản ánh baseline owner đã push `a0e74f6ec08d8a9089157e9f5d74af0aa8e33f83`.

## 4. 11 câu được tinh chỉnh ngữ nghĩa trước khi áp dụng

| Question ID | Thay đổi | Lý do |
| :--- | :--- | :--- |
| `relative-clauses-p4b-1` | 'The vendor' → 'The consultant' | Đảm bảo 'who' (chỉ người) là đáp án duy nhất đúng. |
| `batch025-articles-institutional-nouns-toeic-p4b-2` | Làm rõ stem 'hired _____ experienced advisor...' với lựa chọn ['a','an','many','few'] | Tránh mơ hồ ngữ cảnh và đảm bảo 'an' duy nhất đúng. |
| `batch026-quantifiers-toeic-p4b-2` | Thay nhiễu 'many'/'several' → 'much'/'every' | Tránh đa đáp án để 'enough' duy nhất đúng. |
| `toeic-part5-participle-adjectives-p4b-2` | 'updated updates' → 'updated reports' | Loại bỏ lặp từ thiếu tự nhiên trong stem. |
| `toeic-part5-relative-pronouns-p4b-2` | 'The courier partner' → 'The regional manager' | Khớp hoàn toàn với cụm đại từ quan hệ chỉ người 'with whom'. |
| `toeic-noun-clauses-that-whether-p4b-2` | Thay nhiễu 'that' → 'whose' | Tránh 'that' cũng có thể đúng trong ngữ cảnh rộng, để 'when' duy nhất đúng. |
| `toeic-make-keep-find-object-adj-p4b-2` | Thay cụm 'far more clear' → 'far more accessible' (['access','accessibly','accessible','accessibility']) | Câu tiếng Anh tự nhiên và chuẩn TOEIC hơn. |
| `toeic-such-as-including-like-p4b-1` | Thay nhiễu 'for example' → 'instead of' | Tránh 'for example' có thể gây tranh luận, để 'such as' duy nhất đúng. |
| `toeic-comparatives-and-modifiers-p4b-1` | 'dropped even shorter' → 'became even shorter' | Collocation tiếng Anh tự nhiên. |
| `toeic-conditionals-type1-and-unless-p4b-2` | 'your team need' → 'the client need' | Loại bỏ mơ hồ danh từ tập hợp AmE/BrE ('team'). |
| `toeic-quantifiers-another-other-p4b-1` | Thay nhiễu 'the other' → 'each' | Đảm bảo 'other' duy nhất đúng. |

## 5. Kết quả kiểm thử đã chạy

- `npm run build` — **PASS**
- `npm run lint` — **PASS** (`25` runtime, `18` qa, `5` core JSON, `0 warnings, 0 errors`)
- `node qa/test_phase4b_grammar_expansion.mjs` — **PASS** (`PHASE4B_GRAMMAR_EXPANSION_PASS`; `154` bài, `1.078` tổng, `308` mới, `1.232` giải thích, `[77,77,77,77]`, `7.392` hoán vị, `0` `v_ed_as_passive`, `88/88` manifest SHA-1, `1.247` khóa SRS, Playwright UI persistence + reload)
- `node qa/test_phase4a_grammar_srs.mjs` — **PASS** (`PHASE4A_GRAMMAR_SRS_PASS`; `8.424` hoán vị, `88/88` manifest SHA-1, SRS idempotent, UI `7` câu + `2` exercises độc lập)
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`1.078` câu, `7.546` kiểm tra, `480` pilot, `1.200` batch 1, `0` lỗi)
- `node qa/test_p1b.mjs` — **PASS** (`7` câu desktop, lưu `6/7`, responsive `390×844` / `320×740` / `768×1024`)
- `node qa/test_quality_corrections.mjs` — **PASS** (`1.078` câu, `0` cloned, `0` trùng stem, partial `1/7`, `6` viewports × `9` màn hình)
- `node qa/test_srs_classification.mjs` — **PASS** (`21/21`)
- `node qa/test_flashcard_learning_flow.mjs` — **PASS** (`20/20`)
- `node qa/test_hardening_phase.mjs` — **PASS** (`22/22`)
- `node qa/test_data_cache_update.mjs` — **PASS** (`6/6`)
- `node qa/test_storage_integrity.mjs` — **PASS** (`8/8`)
- `node qa/test_p0.mjs` — **PASS**
- `node qa/test_p1a.mjs` — **PASS**
- `node qa/test_finalization.mjs` — **PASS**
- `node qa/test_master_task.mjs` — **PASS**
- `node qa/test_global_loading_and_interaction_lock.mjs` — **PASS** (`5/5`)

## 6. Bảng tổng hợp 154 bài học (số câu trước/sau & ID mới)

| # | Lesson ID | Cũ | Mới | Tổng | Exercises | ID mới (`-p4b-1`, `-p4b-2`) |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | `sentence-svo` | 5 | +2 | **7** | 2 | `sentence-svo-p4b-1`, `sentence-svo-p4b-2` |
| 2 | `parts-of-speech` | 5 | +2 | **7** | 2 | `parts-of-speech-p4b-1`, `parts-of-speech-p4b-2` |
| 3 | `nouns-countability` | 5 | +2 | **7** | 2 | `nouns-countability-p4b-1`, `nouns-countability-p4b-2` |
| 4 | `subject-verb-agreement` | 5 | +2 | **7** | 2 | `subject-verb-agreement-p4b-1`, `subject-verb-agreement-p4b-2` |
| 5 | `present-simple` | 5 | +2 | **7** | 2 | `present-simple-p4b-1`, `present-simple-p4b-2` |
| 6 | `past-simple` | 5 | +2 | **7** | 2 | `past-simple-p4b-1`, `past-simple-p4b-2` |
| 7 | `future-forms` | 5 | +2 | **7** | 2 | `future-forms-p4b-1`, `future-forms-p4b-2` |
| 8 | `present-perfect` | 5 | +2 | **7** | 2 | `present-perfect-p4b-1`, `present-perfect-p4b-2` |
| 9 | `auxiliaries` | 5 | +2 | **7** | 2 | `auxiliaries-p4b-1`, `auxiliaries-p4b-2` |
| 10 | `modal-verbs` | 5 | +2 | **7** | 2 | `modal-verbs-p4b-1`, `modal-verbs-p4b-2` |
| 11 | `articles` | 5 | +2 | **7** | 2 | `articles-p4b-1`, `articles-p4b-2` |
| 12 | `prepositions-time` | 5 | +2 | **7** | 2 | `prepositions-time-p4b-1`, `prepositions-time-p4b-2` |
| 13 | `prepositions-place` | 5 | +2 | **7** | 2 | `prepositions-place-p4b-1`, `prepositions-place-p4b-2` |
| 14 | `passive-voice` | 5 | +2 | **7** | 2 | `passive-voice-p4b-1`, `passive-voice-p4b-2` |
| 15 | `gerund-infinitive` | 5 | +2 | **7** | 2 | `gerund-infinitive-p4b-1`, `gerund-infinitive-p4b-2` |
| 16 | `conditionals` | 5 | +2 | **7** | 2 | `conditionals-p4b-1`, `conditionals-p4b-2` |
| 17 | `relative-clauses` | 5 | +2 | **7** | 2 | `relative-clauses-p4b-1`, `relative-clauses-p4b-2` |
| 18 | `adjective-adverb` | 5 | +2 | **7** | 2 | `adjective-adverb-p4b-1`, `adjective-adverb-p4b-2` |
| 19 | `conjunctions` | 5 | +2 | **7** | 2 | `conjunctions-p4b-1`, `conjunctions-p4b-2` |
| 20 | `comparatives` | 5 | +2 | **7** | 2 | `comparatives-p4b-1`, `comparatives-p4b-2` |
| 21 | `question-forms` | 5 | +2 | **7** | 2 | `question-forms-p4b-1`, `question-forms-p4b-2` |
| 22 | `parallel-structure-toeic` | 5 | +2 | **7** | 3 | `parallel-structure-toeic-p4b-1`, `parallel-structure-toeic-p4b-2` |
| 23 | `participial-adjectives-toeic` | 5 | +2 | **7** | 3 | `participial-adjectives-toeic-p4b-1`, `participial-adjectives-toeic-p4b-2` |
| 24 | `verb-patterns-toeic` | 5 | +2 | **7** | 3 | `verb-patterns-toeic-p4b-1`, `verb-patterns-toeic-p4b-2` |
| 25 | `relative-clause-reference-toeic` | 5 | +2 | **7** | 3 | `relative-clause-reference-toeic-p4b-1`, `relative-clause-reference-toeic-p4b-2` |
| 26 | `determiners-quantifiers-toeic` | 5 | +2 | **7** | 4 | `determiners-quantifiers-toeic-p4b-1`, `determiners-quantifiers-toeic-p4b-2` |
| 27 | `advanced-subject-verb-agreement-toeic` | 5 | +2 | **7** | 4 | `advanced-subject-verb-agreement-toeic-p4b-1`, `advanced-subject-verb-agreement-toeic-p4b-2` |
| 28 | `dependent-prepositions-business-toeic` | 5 | +2 | **7** | 4 | `dependent-prepositions-business-toeic-p4b-1`, `dependent-prepositions-business-toeic-p4b-2` |
| 29 | `pronouns-reference-agreement-toeic` | 5 | +2 | **7** | 4 | `pronouns-reference-agreement-toeic-p4b-1`, `pronouns-reference-agreement-toeic-p4b-2` |
| 30 | `perfect-tense-sequence-toeic` | 5 | +2 | **7** | 4 | `perfect-tense-sequence-toeic-p4b-1`, `perfect-tense-sequence-toeic-p4b-2` |
| 31 | `reduced-relative-participial-clauses-toeic` | 5 | +2 | **7** | 4 | `reduced-relative-participial-clauses-toeic-p4b-1`, `reduced-relative-participial-clauses-toeic-p4b-2` |
| 32 | `transition-connectors-part6-toeic` | 5 | +2 | **7** | 4 | `transition-connectors-part6-toeic-p4b-1`, `transition-connectors-part6-toeic-p4b-2` |
| 33 | `text-cohesion-part6-toeic` | 5 | +2 | **7** | 4 | `text-cohesion-part6-toeic-p4b-1`, `text-cohesion-part6-toeic-p4b-2` |
| 34 | `conditional-forms-business-toeic` | 5 | +2 | **7** | 3 | `conditional-forms-business-toeic-p4b-1`, `conditional-forms-business-toeic-p4b-2` |
| 35 | `reported-speech-workplace-toeic` | 5 | +2 | **7** | 3 | `reported-speech-workplace-toeic-p4b-1`, `reported-speech-workplace-toeic-p4b-2` |
| 36 | `comparatives-business-reporting-toeic` | 5 | +2 | **7** | 3 | `comparatives-business-reporting-toeic-p4b-1`, `comparatives-business-reporting-toeic-p4b-2` |
| 37 | `countability-quantifiers-toeic` | 5 | +2 | **7** | 3 | `countability-quantifiers-toeic-p4b-1`, `countability-quantifiers-toeic-p4b-2` |
| 38 | `gerund-infinitive-business-verbs-toeic` | 5 | +2 | **7** | 3 | `gerund-infinitive-business-verbs-toeic-p4b-1`, `gerund-infinitive-business-verbs-toeic-p4b-2` |
| 39 | `passive-reporting-process-toeic` | 5 | +2 | **7** | 3 | `passive-reporting-process-toeic-p4b-1`, `passive-reporting-process-toeic-p4b-2` |
| 40 | `relative-clauses-reference-toeic` | 5 | +2 | **7** | 3 | `relative-clauses-reference-toeic-p4b-1`, `relative-clauses-reference-toeic-p4b-2` |
| 41 | `prepositions-time-deadlines-toeic` | 5 | +2 | **7** | 3 | `prepositions-time-deadlines-toeic-p4b-1`, `prepositions-time-deadlines-toeic-p4b-2` |
| 42 | `batch025-parallel-structure-toeic` | 5 | +2 | **7** | 3 | `batch025-parallel-structure-toeic-p4b-1`, `batch025-parallel-structure-toeic-p4b-2` |
| 43 | `batch025-inversion-negative-adverbials-toeic` | 5 | +2 | **7** | 3 | `batch025-inversion-negative-adverbials-toeic-p4b-1`, `batch025-inversion-negative-adverbials-toeic-p4b-2` |
| 44 | `batch025-subjunctive-recommendation-toeic` | 5 | +2 | **7** | 3 | `batch025-subjunctive-recommendation-toeic-p4b-1`, `batch025-subjunctive-recommendation-toeic-p4b-2` |
| 45 | `batch025-causative-have-get-toeic` | 5 | +2 | **7** | 3 | `batch025-causative-have-get-toeic-p4b-1`, `batch025-causative-have-get-toeic-p4b-2` |
| 46 | `batch025-noun-clause-connectors-toeic` | 5 | +2 | **7** | 3 | `batch025-noun-clause-connectors-toeic-p4b-1`, `batch025-noun-clause-connectors-toeic-p4b-2` |
| 47 | `batch025-reduced-adverbial-clauses-toeic` | 5 | +2 | **7** | 3 | `batch025-reduced-adverbial-clauses-toeic-p4b-1`, `batch025-reduced-adverbial-clauses-toeic-p4b-2` |
| 48 | `batch025-articles-institutional-nouns-toeic` | 5 | +2 | **7** | 3 | `batch025-articles-institutional-nouns-toeic-p4b-1`, `batch025-articles-institutional-nouns-toeic-p4b-2` |
| 49 | `batch025-concessive-contrast-connectors-toeic` | 5 | +2 | **7** | 3 | `batch025-concessive-contrast-connectors-toeic-p4b-1`, `batch025-concessive-contrast-connectors-toeic-p4b-2` |
| 50 | `batch025-verb-complement-meaning-toeic` | 5 | +2 | **7** | 3 | `batch025-verb-complement-meaning-toeic-p4b-1`, `batch025-verb-complement-meaning-toeic-p4b-2` |
| 51 | `batch026-conditionals-toeic` | 5 | +2 | **7** | 4 | `batch026-conditionals-toeic-p4b-1`, `batch026-conditionals-toeic-p4b-2` |
| 52 | `batch026-passive-operations-toeic` | 5 | +2 | **7** | 4 | `batch026-passive-operations-toeic-p4b-1`, `batch026-passive-operations-toeic-p4b-2` |
| 53 | `batch026-relative-clauses-toeic` | 5 | +2 | **7** | 4 | `batch026-relative-clauses-toeic-p4b-1`, `batch026-relative-clauses-toeic-p4b-2` |
| 54 | `batch026-modals-policy-toeic` | 5 | +2 | **7** | 4 | `batch026-modals-policy-toeic-p4b-1`, `batch026-modals-policy-toeic-p4b-2` |
| 55 | `batch026-comparatives-toeic` | 5 | +2 | **7** | 4 | `batch026-comparatives-toeic-p4b-1`, `batch026-comparatives-toeic-p4b-2` |
| 56 | `batch026-contrast-connectors-toeic` | 5 | +2 | **7** | 4 | `batch026-contrast-connectors-toeic-p4b-1`, `batch026-contrast-connectors-toeic-p4b-2` |
| 57 | `batch026-quantifiers-toeic` | 5 | +2 | **7** | 4 | `batch026-quantifiers-toeic-p4b-1`, `batch026-quantifiers-toeic-p4b-2` |
| 58 | `batch026-reported-speech-toeic` | 5 | +2 | **7** | 4 | `batch026-reported-speech-toeic-p4b-1`, `batch026-reported-speech-toeic-p4b-2` |
| 59 | `toeic-part5-noun-suffixes` | 5 | +2 | **7** | 0 | `toeic-part5-noun-suffixes-p4b-1`, `toeic-part5-noun-suffixes-p4b-2` |
| 60 | `toeic-part5-adjective-suffixes` | 5 | +2 | **7** | 0 | `toeic-part5-adjective-suffixes-p4b-1`, `toeic-part5-adjective-suffixes-p4b-2` |
| 61 | `toeic-part5-adverb-placement` | 5 | +2 | **7** | 0 | `toeic-part5-adverb-placement-p4b-1`, `toeic-part5-adverb-placement-p4b-2` |
| 62 | `toeic-part5-correlative-conjunctions` | 5 | +2 | **7** | 0 | `toeic-part5-correlative-conjunctions-p4b-1`, `toeic-part5-correlative-conjunctions-p4b-2` |
| 63 | `toeic-part5-preposition-vs-conjunction` | 5 | +2 | **7** | 0 | `toeic-part5-preposition-vs-conjunction-p4b-1`, `toeic-part5-preposition-vs-conjunction-p4b-2` |
| 64 | `toeic-part5-participle-adjectives` | 5 | +2 | **7** | 0 | `toeic-part5-participle-adjectives-p4b-1`, `toeic-part5-participle-adjectives-p4b-2` |
| 65 | `toeic-part5-causative-verbs` | 5 | +2 | **7** | 0 | `toeic-part5-causative-verbs-p4b-1`, `toeic-part5-causative-verbs-p4b-2` |
| 66 | `toeic-part5-subjunctive-mood` | 5 | +2 | **7** | 0 | `toeic-part5-subjunctive-mood-p4b-1`, `toeic-part5-subjunctive-mood-p4b-2` |
| 67 | `toeic-part5-inversion-conditionals` | 5 | +2 | **7** | 0 | `toeic-part5-inversion-conditionals-p4b-1`, `toeic-part5-inversion-conditionals-p4b-2` |
| 68 | `toeic-part5-relative-pronouns` | 5 | +2 | **7** | 0 | `toeic-part5-relative-pronouns-p4b-1`, `toeic-part5-relative-pronouns-p4b-2` |
| 69 | `toeic-part5-subject-verb-agreement-complex` | 5 | +2 | **7** | 0 | `toeic-part5-subject-verb-agreement-complex-p4b-1`, `toeic-part5-subject-verb-agreement-complex-p4b-2` |
| 70 | `toeic-part5-time-tense-markers` | 5 | +2 | **7** | 0 | `toeic-part5-time-tense-markers-p4b-1`, `toeic-part5-time-tense-markers-p4b-2` |
| 71 | `toeic-subjunctive-mood` | 5 | +2 | **7** | 0 | `toeic-subjunctive-mood-p4b-1`, `toeic-subjunctive-mood-p4b-2` |
| 72 | `toeic-negative-inversion` | 5 | +2 | **7** | 0 | `toeic-negative-inversion-p4b-1`, `toeic-negative-inversion-p4b-2` |
| 73 | `toeic-causative-verbs` | 5 | +2 | **7** | 0 | `toeic-causative-verbs-p4b-1`, `toeic-causative-verbs-p4b-2` |
| 74 | `toeic-reduced-relative-clauses` | 5 | +2 | **7** | 0 | `toeic-reduced-relative-clauses-p4b-1`, `toeic-reduced-relative-clauses-p4b-2` |
| 75 | `toeic-correlative-conjunctions` | 5 | +2 | **7** | 0 | `toeic-correlative-conjunctions-p4b-1`, `toeic-correlative-conjunctions-p4b-2` |
| 76 | `toeic-quantity-expressions` | 5 | +2 | **7** | 0 | `toeic-quantity-expressions-p4b-1`, `toeic-quantity-expressions-p4b-2` |
| 77 | `toeic-time-prepositions-by-until` | 5 | +2 | **7** | 0 | `toeic-time-prepositions-by-until-p4b-1`, `toeic-time-prepositions-by-until-p4b-2` |
| 78 | `toeic-cause-concession-prep-conj` | 5 | +2 | **7** | 0 | `toeic-cause-concession-prep-conj-p4b-1`, `toeic-cause-concession-prep-conj-p4b-2` |
| 79 | `toeic-another-other-others` | 5 | +2 | **7** | 0 | `toeic-another-other-others-p4b-1`, `toeic-another-other-others-p4b-2` |
| 80 | `toeic-used-to-forms` | 5 | +2 | **7** | 0 | `toeic-used-to-forms-p4b-1`, `toeic-used-to-forms-p4b-2` |
| 81 | `toeic-so-such-too-enough` | 5 | +2 | **7** | 0 | `toeic-so-such-too-enough-p4b-1`, `toeic-so-such-too-enough-p4b-2` |
| 82 | `toeic-future-perfect-continuous` | 5 | +2 | **7** | 0 | `toeic-future-perfect-continuous-p4b-1`, `toeic-future-perfect-continuous-p4b-2` |
| 83 | `toeic-participial-clauses` | 5 | +2 | **7** | 0 | `toeic-participial-clauses-p4b-1`, `toeic-participial-clauses-p4b-2` |
| 84 | `toeic-cleft-emphasis` | 5 | +2 | **7** | 0 | `toeic-cleft-emphasis-p4b-1`, `toeic-cleft-emphasis-p4b-2` |
| 85 | `toeic-adjective-preposition-collocations` | 5 | +2 | **7** | 0 | `toeic-adjective-preposition-collocations-p4b-1`, `toeic-adjective-preposition-collocations-p4b-2` |
| 86 | `toeic-verb-preposition-collocations` | 5 | +2 | **7** | 0 | `toeic-verb-preposition-collocations-p4b-1`, `toeic-verb-preposition-collocations-p4b-2` |
| 87 | `toeic-noun-clauses-that-whether` | 5 | +2 | **7** | 0 | `toeic-noun-clauses-that-whether-p4b-1`, `toeic-noun-clauses-that-whether-p4b-2` |
| 88 | `toeic-compound-prepositions-phrases` | 5 | +2 | **7** | 0 | `toeic-compound-prepositions-phrases-p4b-1`, `toeic-compound-prepositions-phrases-p4b-2` |
| 89 | `toeic-comparison-modifiers` | 5 | +2 | **7** | 0 | `toeic-comparison-modifiers-p4b-1`, `toeic-comparison-modifiers-p4b-2` |
| 90 | `toeic-demonstrative-pronouns-comparison` | 5 | +2 | **7** | 0 | `toeic-demonstrative-pronouns-comparison-p4b-1`, `toeic-demonstrative-pronouns-comparison-p4b-2` |
| 91 | `toeic-intransitive-active-verbs` | 5 | +2 | **7** | 0 | `toeic-intransitive-active-verbs-p4b-1`, `toeic-intransitive-active-verbs-p4b-2` |
| 92 | `toeic-conjunctive-adverbs-punctuation` | 5 | +2 | **7** | 0 | `toeic-conjunctive-adverbs-punctuation-p4b-1`, `toeic-conjunctive-adverbs-punctuation-p4b-2` |
| 93 | `toeic-make-keep-find-object-adj` | 5 | +2 | **7** | 0 | `toeic-make-keep-find-object-adj-p4b-1`, `toeic-make-keep-find-object-adj-p4b-2` |
| 94 | `toeic-collective-and-uncountable-nouns` | 5 | +2 | **7** | 0 | `toeic-collective-and-uncountable-nouns-p4b-1`, `toeic-collective-and-uncountable-nouns-p4b-2` |
| 95 | `toeic-preposition-vs-conjunction-time` | 5 | +2 | **7** | 0 | `toeic-preposition-vs-conjunction-time-p4b-1`, `toeic-preposition-vs-conjunction-time-p4b-2` |
| 96 | `toeic-gerund-vs-infinitive-pairs` | 5 | +2 | **7** | 0 | `toeic-gerund-vs-infinitive-pairs-p4b-1`, `toeic-gerund-vs-infinitive-pairs-p4b-2` |
| 97 | `toeic-parallel-structure` | 5 | +2 | **7** | 0 | `toeic-parallel-structure-p4b-1`, `toeic-parallel-structure-p4b-2` |
| 98 | `toeic-passive-modal-perfect` | 5 | +2 | **7** | 0 | `toeic-passive-modal-perfect-p4b-1`, `toeic-passive-modal-perfect-p4b-2` |
| 99 | `toeic-compound-adjectives-hyphen` | 5 | +2 | **7** | 0 | `toeic-compound-adjectives-hyphen-p4b-1`, `toeic-compound-adjectives-hyphen-p4b-2` |
| 100 | `toeic-such-as-including-like` | 5 | +2 | **7** | 0 | `toeic-such-as-including-like-p4b-1`, `toeic-such-as-including-like-p4b-2` |
| 101 | `toeic-even-still-yet-already` | 5 | +2 | **7** | 0 | `toeic-even-still-yet-already-p4b-1`, `toeic-even-still-yet-already-p4b-2` |
| 102 | `toeic-verb-collocations-business` | 5 | +2 | **7** | 0 | `toeic-verb-collocations-business-p4b-1`, `toeic-verb-collocations-business-p4b-2` |
| 103 | `toeic-who-whom-whose-which` | 5 | +2 | **7** | 0 | `toeic-who-whom-whose-which-p4b-1`, `toeic-who-whom-whose-which-p4b-2` |
| 104 | `toeic-passive-reporting-verbs` | 5 | +2 | **7** | 0 | `toeic-passive-reporting-verbs-p4b-1`, `toeic-passive-reporting-verbs-p4b-2` |
| 105 | `toeic-despite-although-whereas` | 5 | +2 | **7** | 0 | `toeic-despite-although-whereas-p4b-1`, `toeic-despite-although-whereas-p4b-2` |
| 106 | `toeic-inversion-negative-adverbs` | 5 | +2 | **7** | 0 | `toeic-inversion-negative-adverbs-p4b-1`, `toeic-inversion-negative-adverbs-p4b-2` |
| 107 | `toeic-subjunctive-demand-suggest` | 5 | +2 | **7** | 0 | `toeic-subjunctive-demand-suggest-p4b-1`, `toeic-subjunctive-demand-suggest-p4b-2` |
| 108 | `toeic-participle-clauses-dangling` | 5 | +2 | **7** | 0 | `toeic-participle-clauses-dangling-p4b-1`, `toeic-participle-clauses-dangling-p4b-2` |
| 109 | `toeic-comparative-parallel-the-more` | 5 | +2 | **7** | 0 | `toeic-comparative-parallel-the-more-p4b-1`, `toeic-comparative-parallel-the-more-p4b-2` |
| 110 | `toeic-compound-prepositions-owing-to` | 5 | +2 | **7** | 0 | `toeic-compound-prepositions-owing-to-p4b-1`, `toeic-compound-prepositions-owing-to-p4b-2` |
| 111 | `toeic-causative-have-get-make-let` | 5 | +2 | **7** | 0 | `toeic-causative-have-get-make-let-p4b-1`, `toeic-causative-have-get-make-let-p4b-2` |
| 112 | `toeic-pronouns-reflexive-indefinite` | 5 | +2 | **7** | 0 | `toeic-pronouns-reflexive-indefinite-p4b-1`, `toeic-pronouns-reflexive-indefinite-p4b-2` |
| 113 | `toeic-cleft-sentences-emphasis` | 5 | +2 | **7** | 0 | `toeic-cleft-sentences-emphasis-p4b-1`, `toeic-cleft-sentences-emphasis-p4b-2` |
| 114 | `toeic-correlative-conjunctions-agreement` | 5 | +2 | **7** | 0 | `toeic-correlative-conjunctions-agreement-p4b-1`, `toeic-correlative-conjunctions-agreement-p4b-2` |
| 115 | `toeic-make-used-to-vs-be-used-to` | 5 | +2 | **7** | 0 | `toeic-make-used-to-vs-be-used-to-p4b-1`, `toeic-make-used-to-vs-be-used-to-p4b-2` |
| 116 | `toeic-conditional-inversions-types-123` | 5 | +2 | **7** | 0 | `toeic-conditional-inversions-types-123-p4b-1`, `toeic-conditional-inversions-types-123-p4b-2` |
| 117 | `toeic-parallel-structure-precision` | 5 | +2 | **7** | 0 | `toeic-parallel-structure-precision-p4b-1`, `toeic-parallel-structure-precision-p4b-2` |
| 118 | `toeic-purpose-result-clauses` | 5 | +2 | **7** | 0 | `toeic-purpose-result-clauses-p4b-1`, `toeic-purpose-result-clauses-p4b-2` |
| 119 | `toeic-advanced-prepositions-space-time` | 5 | +2 | **7** | 0 | `toeic-advanced-prepositions-space-time-p4b-1`, `toeic-advanced-prepositions-space-time-p4b-2` |
| 120 | `toeic-compound-nouns-adjectives` | 5 | +2 | **7** | 0 | `toeic-compound-nouns-adjectives-p4b-1`, `toeic-compound-nouns-adjectives-p4b-2` |
| 121 | `toeic-linking-verbs-and-preparatory-it` | 5 | +2 | **7** | 0 | `toeic-linking-verbs-and-preparatory-it-p4b-1`, `toeic-linking-verbs-and-preparatory-it-p4b-2` |
| 122 | `toeic-non-defining-relative-prep-whom-which` | 5 | +2 | **7** | 0 | `toeic-non-defining-relative-prep-whom-which-p4b-1`, `toeic-non-defining-relative-prep-whom-which-p4b-2` |
| 123 | `toeic-sv-agreement-fractions-number-of` | 5 | +2 | **7** | 0 | `toeic-sv-agreement-fractions-number-of-p4b-1`, `toeic-sv-agreement-fractions-number-of-p4b-2` |
| 124 | `toeic-emphatic-do-and-so-neither-agreement` | 5 | +2 | **7** | 0 | `toeic-emphatic-do-and-so-neither-agreement-p4b-1`, `toeic-emphatic-do-and-so-neither-agreement-p4b-2` |
| 125 | `toeic-confusing-word-pairs-mastery` | 5 | +2 | **7** | 0 | `toeic-confusing-word-pairs-mastery-p4b-1`, `toeic-confusing-word-pairs-mastery-p4b-2` |
| 126 | `toeic-past-modals-deduction-regret` | 5 | +2 | **7** | 0 | `toeic-past-modals-deduction-regret-p4b-1`, `toeic-past-modals-deduction-regret-p4b-2` |
| 127 | `toeic-concession-no-matter-however` | 5 | +2 | **7** | 0 | `toeic-concession-no-matter-however-p4b-1`, `toeic-concession-no-matter-however-p4b-2` |
| 128 | `toeic-gerund-vs-infinitive-meaning` | 5 | +2 | **7** | 0 | `toeic-gerund-vs-infinitive-meaning-p4b-1`, `toeic-gerund-vs-infinitive-meaning-p4b-2` |
| 129 | `toeic-wish-would-rather-it-is-time` | 5 | +2 | **7** | 0 | `toeic-wish-would-rather-it-is-time-p4b-1`, `toeic-wish-would-rather-it-is-time-p4b-2` |
| 130 | `toeic-essential-phrasal-verbs-business` | 5 | +2 | **7** | 0 | `toeic-essential-phrasal-verbs-business-p4b-1`, `toeic-essential-phrasal-verbs-business-p4b-2` |
| 131 | `toeic-adverbs-position-and-degree` | 5 | +2 | **7** | 0 | `toeic-adverbs-position-and-degree-p4b-1`, `toeic-adverbs-position-and-degree-p4b-2` |
| 132 | `toeic-too-and-enough-structures` | 5 | +2 | **7** | 0 | `toeic-too-and-enough-structures-p4b-1`, `toeic-too-and-enough-structures-p4b-2` |
| 133 | `toeic-equal-comparison-and-multiples` | 5 | +2 | **7** | 0 | `toeic-equal-comparison-and-multiples-p4b-1`, `toeic-equal-comparison-and-multiples-p4b-2` |
| 134 | `toeic-with-absolute-phrase` | 5 | +2 | **7** | 0 | `toeic-with-absolute-phrase-p4b-1`, `toeic-with-absolute-phrase-p4b-2` |
| 135 | `toeic-mixed-conditionals-real-unreal` | 5 | +2 | **7** | 0 | `toeic-mixed-conditionals-real-unreal-p4b-1`, `toeic-mixed-conditionals-real-unreal-p4b-2` |
| 136 | `toeic-uncountable-business-nouns` | 5 | +2 | **7** | 0 | `toeic-uncountable-business-nouns-p4b-1`, `toeic-uncountable-business-nouns-p4b-2` |
| 137 | `toeic-quantifiers-few-little-most-almost` | 5 | +2 | **7** | 0 | `toeic-quantifiers-few-little-most-almost-p4b-1`, `toeic-quantifiers-few-little-most-almost-p4b-2` |
| 138 | `toeic-active-vs-passive-participles-feelings` | 5 | +2 | **7** | 0 | `toeic-active-vs-passive-participles-feelings-p4b-1`, `toeic-active-vs-passive-participles-feelings-p4b-2` |
| 139 | `toeic-perfect-participle-having-v3` | 5 | +2 | **7** | 0 | `toeic-perfect-participle-having-v3-p4b-1`, `toeic-perfect-participle-having-v3-p4b-2` |
| 140 | `toeic-modal-verbs-advice-necessity` | 5 | +2 | **7** | 0 | `toeic-modal-verbs-advice-necessity-p4b-1`, `toeic-modal-verbs-advice-necessity-p4b-2` |
| 141 | `toeic-indirect-questions-embedded` | 5 | +2 | **7** | 0 | `toeic-indirect-questions-embedded-p4b-1`, `toeic-indirect-questions-embedded-p4b-2` |
| 142 | `toeic-prepositions-of-time-by-until-within` | 5 | +2 | **7** | 0 | `toeic-prepositions-of-time-by-until-within-p4b-1`, `toeic-prepositions-of-time-by-until-within-p4b-2` |
| 143 | `toeic-noun-modifiers-vs-adjectives` | 5 | +2 | **7** | 0 | `toeic-noun-modifiers-vs-adjectives-p4b-1`, `toeic-noun-modifiers-vs-adjectives-p4b-2` |
| 144 | `toeic-collective-and-paired-nouns` | 5 | +2 | **7** | 0 | `toeic-collective-and-paired-nouns-p4b-1`, `toeic-collective-and-paired-nouns-p4b-2` |
| 145 | `toeic-word-form-suffixes-550` | 5 | +2 | **7** | 0 | `toeic-word-form-suffixes-550-p4b-1`, `toeic-word-form-suffixes-550-p4b-2` |
| 146 | `toeic-prep-time-by-until-within` | 5 | +2 | **7** | 0 | `toeic-prep-time-by-until-within-p4b-1`, `toeic-prep-time-by-until-within-p4b-2` |
| 147 | `toeic-conjunction-vs-preposition-550` | 5 | +2 | **7** | 0 | `toeic-conjunction-vs-preposition-550-p4b-1`, `toeic-conjunction-vs-preposition-550-p4b-2` |
| 148 | `toeic-sv-agreement-traps` | 5 | +2 | **7** | 0 | `toeic-sv-agreement-traps-p4b-1`, `toeic-sv-agreement-traps-p4b-2` |
| 149 | `toeic-pronouns-reflexive-possessive` | 5 | +2 | **7** | 0 | `toeic-pronouns-reflexive-possessive-p4b-1`, `toeic-pronouns-reflexive-possessive-p4b-2` |
| 150 | `toeic-tenses-present-perfect-vs-past` | 5 | +2 | **7** | 0 | `toeic-tenses-present-perfect-vs-past-p4b-1`, `toeic-tenses-present-perfect-vs-past-p4b-2` |
| 151 | `toeic-passive-voice-in-business` | 5 | +2 | **7** | 0 | `toeic-passive-voice-in-business-p4b-1`, `toeic-passive-voice-in-business-p4b-2` |
| 152 | `toeic-comparatives-and-modifiers` | 5 | +2 | **7** | 0 | `toeic-comparatives-and-modifiers-p4b-1`, `toeic-comparatives-and-modifiers-p4b-2` |
| 153 | `toeic-conditionals-type1-and-unless` | 5 | +2 | **7** | 0 | `toeic-conditionals-type1-and-unless-p4b-1`, `toeic-conditionals-type1-and-unless-p4b-2` |
| 154 | `toeic-quantifiers-another-other` | 5 | +2 | **7** | 0 | `toeic-quantifiers-another-other-p4b-1`, `toeic-quantifiers-another-other-p4b-2` |

## 7. Hướng dẫn commit/push cho chủ sở hữu (không commit artifact QA tạm)

```bash
git checkout main
git add \
  data/grammar/lessons.json \
  data/manifest.json \
  package.json \
  qa/test_phase4b_grammar_expansion.mjs \
  qa/test_phase4a_grammar_srs.mjs \
  qa/test_p1b.mjs \
  qa/test_quality_corrections.mjs \
  qa/test_srs_classification.mjs \
  qa/test_flashcard_learning_flow.mjs \
  qa/test_hardening_phase.mjs \
  .github/workflows/qa.yml \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.md \
  docs/reports/PHASE_4A_GRAMMAR_RECONSTRUCTION_REPORT.json \
  docs/reports/PHASE_4B_GRAMMAR_EXPANSION_REPORT.md \
  docs/reports/PHASE_4B_GRAMMAR_EXPANSION_REPORT.json
git commit -m "feat(grammar): add 308 lesson-aligned questions across 154 lessons"
git push origin main
```
