# PHASE 5 — VOCABULARY CONTENT DEVELOPMENT & QUALITY IMPROVEMENT REPORT

- **Ngày thực hiện:** `2026-12-23`
- **Repository:** `vuphuc1996/Toeic`
- **Branch chính thức:** `main` (baseline SHA chủ sở hữu cung cấp: `6932c69d8a6855bc0854177b2fe40e475c8d227d`)
- **Backup branch `candidate`:** `120259d96773bca267c0f9e918e4c398a45f14ba` — **KHÔNG THAY ĐỔI**
- **Trạng thái GitHub:** `COMMIT: COMMITTED` · `PUSH: PUSHED` (`b5505fff9647f8340c1f5648040038c3bccdab0d` trên `main`, xác nhận làm baseline Phase 6A) · `DEPLOY: VERIFIED_BY_OWNER_BASELINE`

## 1. Phạm vi dữ liệu thực tế

- **Tập từ vựng hoạt động (runtime):** `data/vocabulary/A.json..Z.json` — **26 tệp / 2.454 từ vựng** (tải duy nhất qua `assets/js/data/loader.js` → `letterWords(L)`).
- **Tập tệp lịch sử (không tải lúc runtime):** `data/vocabulary/batch-001..040.json` (**39 tệp** log biên tập cũ, không nằm trong `manifest.json`) — **giữ nguyên 100%**.
- **Tương thích runtime:** **0 tệp JS runtime thay đổi.** `shared.js` và `dictionary.js` đã hỗ trợ hiển thị `phonetic.uk` (khi khác `phonetic.us`), `tips`, và tìm kiếm `collocations` có dấu / không dấu.

## 2. Bảng KPI Trước / Sau Phase 5

| KPI | Trước Phase 5 | Sau Phase 5 | Trạng thái |
| :--- | :---: | :---: | :---: |
| `TOTAL_ACTIVE_WORDS` | 2.454 | **2.454** (`0` đổi `id`/`word`, `0` trùng ID) | PASS |
| `MISSING_US_IPA` | 0 | **0 / 2.454** | PASS |
| `MISSING_UK_IPA` | 1.830 | **0 / 2.454** (`1.064` khác `US`; `0` rhotic/flap/`oʊ` sót) | PASS |
| `MISSING_TIPS` | 1.725 | **0 / 2.454** (`2.454 / 2.454` mẹo duy nhất, `0` mẫu rỗng/boilerplate) | PASS |
| `MISSING_OR_EMPTY_COLLOCATIONS` | 981 (`481` thiếu + `500` rỗng `[]`) | **0 / 2.454** (`5.611` cụm tổng; `981` mục mới thêm `1.962` cụm kèm nghĩa tiếng Việt) | PASS |
| `MULTI_SENSE_DUPLICATE_MEANINGS` | 106 (trùng `meaning_vi` & `definition_en` giữa các từ loại) | **0 / 158** từ đa từ loại | PASS |
| `SAME_POS_DUPLICATE_SENSES` | 0 | **0** | PASS |
| `REQUIRED_FIELDS_MISSING` | 0 | **0** | PASS |
| `DATA_MANIFEST_SHA1` | 88 / 88 | **88 / 88** khớp disk (`26` shard từ vựng đã cập nhật) | PASS |
| `RUNTIME_JS_CHANGED` | — | **Không** (`0` tệp JS runtime thay đổi) | PASS |
| `BUILD` | — | `npm run build` | PASS |
| `LINT` | — | `0 warnings, 0 errors` (`25` runtime, `19` qa, `5` core JSON) | PASS |
| `QA_SCRIPTS` | — | **16 / 16** script cục bộ PASS (`run_qa.mjs` bỏ qua để không tạo artifact QA tạm) | PASS (local) |
| `PROTECTED_DATA` | — | **9 / 9** thư mục bảo vệ khớp SHA-256 baseline Phase 4B | PASS |

## 3. Chi tiết 4 nhóm công việc

### A. Phiên âm UK (`phonetic.uk`)
- Bổ sung đầy đủ **1.830** mục còn thiếu bằng từ điển RP chuẩn + quy đổi có kiểm soát từ `phonetic.us` (`2.454 / 2.454` hoàn chỉnh).
- Kiểm toán hậu kiểm toàn bộ `2.454` mục: phát hiện và sửa **27** trường hợp edge-case (`23` từ rụng `/r/` giữa hai nguyên âm + `4` cụm `au/aw` sai nguyên âm `ɒ`), xác minh `0` ký tự US (`ɚ`, `ɝ`, `oʊ`, `t̬`), `0` lỗi định dạng (`//`, `..`, `ːː`).
- Ba mục regex cảnh báo cuối cùng (`repair estimate`, `bureaucracy`, `restaurant`) đã đối soát xác nhận đều là phát âm RP chuẩn xác.

### B. Mẹo ghi nhớ (`tips`)
- Bổ sung **1.725** mẹo ghi nhớ chuyên biệt theo từ (cặp từ dễ nhầm TOEIC, giới từ đi kèm, phân biệt từ loại/trọng âm, họ từ, động từ bất quy tắc, tiền tố/hậu tố, đồng nghĩa/trái nghĩa và cụm từ thực tế).
- Tinh chỉnh hai mục trùng duy nhất (`objective-n` trong `O.json` và `malfunction-nv` trong `M.json`), đạt **`2.454 / 2.454` mẹo duy nhất** (`0` trùng, `0` quá ngắn, `0` câu rập khuôn).

### C. Collocations (`collocations`)
- Bổ sung thủ công **981 / 981** mục thiếu/rỗng (**1.962** cụm từ TOEIC tự nhiên kèm nghĩa tiếng Việt dạng `"phrase (nghĩa tiếng Việt)"`).
- Tổng số collocations toàn từ điển: **5.611** cụm trên **2.454** từ (`0` mục rỗng).

### D. Nghĩa & Định nghĩa (`senses[]`)
- Tách và biên tập lại theo đúng từng từ loại (`n`/`v`/`adj`/`adv`...) cho toàn bộ **106** từ đa từ loại bị copy trùng `meaning_vi` và `definition_en` trên `23` tệp chữ cái (`0` mục trùng còn lại trên `158` từ đa nghĩa).

## 4. Checksums Xác Minh Thực Tế

- `data/**` (`89` tệp) SHA-256:
  - Trước Phase 5 (Phase 4B): `50c7f358564f96e7b1ddce236d1100ae988371a86b2e2dc96fb9df4ef244096c`
  - Sau Phase 5: **`45297185e4862076228131cfc14acfd2265d08ef8f367334cee8e8403b42a6c1`**
- `data/vocabulary/**` (`65` tệp) SHA-256:
  - Trước Phase 5: `953faa5174a61138c8082caf4372941a464a8ebd9dd18744f33db72fb8fb1820`
  - Sau Phase 5: **`e4d6e025274431cef7535af7196d8ae7fa7251d56dd3325fe8a2a668a59e3560`**

### 9 thư mục dữ liệu bảo vệ (KHỚP 100% baseline Phase 4B)

| Thư mục | Số tệp | SHA-256 | Trạng thái |
| :--- | :---: | :--- | :---: |
| `data/grammar` | 1 | `ced8f40a0bd95f7a695896348ba46eb90b1e64b245f6d2c687f723d4225acd57` | UNCHANGED |
| `data/practice` | 1 | `0bf56656dfdb3d24b8ff86369758624db0c78fc2c2d8e1d0fab51cb321c38ea9` | UNCHANGED |
| `data/readings` | 1 | `7189ef7fcc6dc7c90341c471c10a68f0e12f1b2f069f7540c77887b1da7ed7c0` | UNCHANGED |
| `data/listening` | 1 | `8f36695afa74b8082d2c2deb0c4dee2f3ec54c347da48daecb1b848757d4089c` | UNCHANGED |
| `data/ielts` | 4 | `f1dad3b1e1b6fea709ab81057e8e70cafa957389e8d36a517b78be99884fb41d` | UNCHANGED |
| `data/learning-path` | 11 | `a1a24f8c21a83615a5ebce03400189dba2028f8f24cc6d5345faf4c3fc52c751` | UNCHANGED |
| `data/robot` | 1 | `96ed76c6909d2a4a35721f7bb1d450cf0a50069920ed061eb587d4224b22ba89` | UNCHANGED |
| `data/verbs` | 1 | `577acf27b31f28f4a5c0eea6c06919d9078ccadb1741bd118b584aa87df18090` | UNCHANGED |
| `assets/listening` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | UNCHANGED |

## 5. Kết quả kiểm thử đã chạy

- `npm run build` — **PASS**
- `npm run lint` — **PASS** (`25` runtime, `19` qa, `5` core JSON, `0 warnings, 0 errors`)
- `node qa/test_phase5_vocabulary.mjs` — **PASS** (`PHASE5_VOCABULARY_PASS`: `2.454` từ, `1.064` UK IPA khác US, `2.454` tips duy nhất, `5.611` collocations, `981` mục kèm nghĩa tiếng Việt, `158` từ đa nghĩa `0` trùng, `88/88` manifest SHA-1, `9/9` thư mục bảo vệ khớp SHA-256, Playwright UI `#/dictionary` tìm kiếm có dấu/không dấu, lưu SRS IndexedDB `abolish-v` qua reload, smoke `#/flashcards` & `#/mock` `0` lỗi)
- `node qa/test_phase4b_grammar_expansion.mjs` — **PASS**
- `node qa/test_phase4a_grammar_srs.mjs` — **PASS**
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS**
- `node qa/test_data_cache_update.mjs` — **PASS**
- `node qa/test_storage_integrity.mjs` — **PASS**
- `node qa/test_p0.mjs` — **PASS**
- `node qa/test_p1a.mjs` — **PASS**
- `node qa/test_p1b.mjs` — **PASS**
- `node qa/test_finalization.mjs` — **PASS**
- `node qa/test_quality_corrections.mjs` — **PASS**
- `node qa/test_master_task.mjs` — **PASS**
- `node qa/test_flashcard_learning_flow.mjs` — **PASS**
- `node qa/test_srs_classification.mjs` — **PASS**
- `node qa/test_global_loading_and_interaction_lock.mjs` — **PASS**
- `node qa/test_hardening_phase.mjs` — **PASS**

## 6. Hướng dẫn commit/push cho chủ sở hữu

```bash
git checkout main
git add \
  data/vocabulary/[A-Z].json \
  data/manifest.json \
  package.json \
  qa/test_phase5_vocabulary.mjs \
  qa/test_srs_classification.mjs \
  qa/test_flashcard_learning_flow.mjs \
  qa/test_hardening_phase.mjs \
  .github/workflows/qa.yml \
  docs/reports/PHASE_4B_GRAMMAR_EXPANSION_REPORT.md \
  docs/reports/PHASE_4B_GRAMMAR_EXPANSION_REPORT.json \
  docs/reports/PHASE_5_VOCABULARY_DEVELOPMENT_REPORT.md \
  docs/reports/PHASE_5_VOCABULARY_DEVELOPMENT_REPORT.json
git commit -m "feat(vocabulary): improve UK IPA, learning tips and collocations"
git push origin main
```
