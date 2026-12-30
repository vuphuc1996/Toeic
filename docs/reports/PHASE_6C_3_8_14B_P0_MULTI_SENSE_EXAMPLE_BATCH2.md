# PHASE 6C.3.8.14B — P0 MULTI-SENSE EXAMPLE REPAIR, BATCH 2

**Mode:** OWNER-APPROVED AUTONOMOUS IMPLEMENTATION  
**Date:** 2026-12-29  
**Source Reports:** `PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md` (Section 4) & `PHASE_6C_3_8_14A_P0_MULTI_SENSE_EXAMPLE_BATCH1.md` (Section 3)  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Reconciled the exact **16 remaining P0 Vocabulary targets** programmatically as `Original 40 P0 IDs − 24 Completed Batch 1 IDs` across **5 runtime shards** (`P, R, S, T, W`). All 16 are 2-sense entries (0 three-sense entries).
- **16/16** targets were repaired, self-reviewed across all 3 passes (Linguistic, Semantic/POS, Flashcards/Learner Experience), and verified with **0** entries held — closing **40/40 (100%)** of P0 multi-sense wrong-sense defects.
- During dedicated QA validation, our script caught a real `learn.js:129` `maskTargetWord` edge case on `rate-v` (*"rated"* dropped the final `e` before `ed`, failing `rate(?:s|es|ed|ing)?`). We refined `rate-v` to present simple *"Most guests rate the hotel staff highly..."* without touching runtime JS, re-synced `R.json` + manifest + 10 affected QA hashes, and re-ran all checks.
- **All 24 Batch 1 entries** (including `transfer-nv`), **all 31 completed IPA corrections**, and **all governance/approval fields** remain byte-for-byte unchanged.
- **Verification:** Dedicated Batch 2 QA `PASS`, `npm run build` `PASS`, `npm run lint` `PASS` (0 errors, 0 warnings), `verify_data_integrity.mjs` `PASS` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites `PASS` on the first run with **0** retries.

---

## 2. Original 40 P0 IDs (from Phase 6C.3.8.14 Section 4)

`award-v`, `balance-v`, `delay-v`, `deposit-v`, `design-v`, `executive-n`, `finance-v`, `forecast-v`, `guide-v`, `increase-v`, `interview-v`, `label-v`, `license-v`, `limit-v`, `measure-v`, `minimum-n`, `network-v`, `partner-v`, `permit-v`, `potential-adj`, `profit-v`, `progress-v`, `project-v`, `range-v`, `rate-v`, `refund-v`, `request-v`, `research-v`, `result-v`, `risk-v`, `sample-v`, `staff-v`, `stock-v`, `survey-v`, `target-v`, `trade-v`, `transfer-nv`, `waste-v`, `wholesale-n`, `within-adv`

---

## 3. Completed Batch 1 IDs (24, from Phase 6C.3.8.14A Section 3)

`transfer-nv`, `award-v`, `balance-v`, `delay-v`, `deposit-v`, `design-v`, `executive-n`, `finance-v`, `forecast-v`, `guide-v`, `increase-v`, `interview-v`, `label-v`, `license-v`, `limit-v`, `measure-v`, `minimum-n`, `network-v`, `partner-v`, `permit-v`, `profit-v`, `progress-v`, `project-v`, `within-adv`

---

## 4. Exact Remaining 16-Entry Allowlist (Batch 2)

Verified programmatically: **0** overlap with Batch 1, **16/16** present uniquely in current runtime shards, **0** P1/P2 substitutions:

`potential-adj`, `range-v`, `rate-v`, `refund-v`, `request-v`, `research-v`, `result-v`, `risk-v`, `sample-v`, `staff-v`, `stock-v`, `survey-v`, `target-v`, `trade-v`, `waste-v`, `wholesale-n`

---

## 5. Before / After Examples for All 16 Corrected Records

| # | ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|---|
| 1 | `potential-adj` | `P.json` | B1 | S0(adj), S1(n) | E0 (si=0): "The proposal has potential to reduce costs." / "Đề xuất có tiềm năng giảm chi phí." | E0 (si=0): "Sales representatives called several potential customers before launching the new service." / "Đại diện kinh doanh đã gọi điện cho một số khách hàng tiềm năng trước khi ra mắt dịch vụ mới."<br>E1 (si=1): "The proposal has potential to reduce costs." / "Đề xuất có tiềm năng giảm chi phí." |
| 2 | `range-v` | `R.json` | B1 | S0(v), S1(n) | E0 (si=0): "The store offers a wide range of products." / "Cửa hàng cung cấp nhiều loại sản phẩm." | E0 (si=0): "Salaries for this position range widely based on each candidate's experience." / "Mức lương cho vị trí này dao động rất lớn tùy vào kinh nghiệm của từng ứng viên."<br>E1 (si=1): "The store offers a wide range of products." / "Cửa hàng cung cấp nhiều loại sản phẩm." |
| 3 | `rate-v` | `R.json` | A2 | S0(v), S1(n) | E0 (si=0): "The hotel offers a reduced rate for groups." / "Khách sạn có mức giá giảm cho các đoàn." | E0 (si=0): "Most guests rate the hotel staff highly for their prompt and helpful service." / "Đa số khách lưu trú đánh giá cao nhân viên khách sạn vì dịch vụ nhanh chóng và nhiệt tình."<br>E1 (si=1): "The hotel offers a reduced rate for groups." / "Khách sạn có mức giá giảm cho các đoàn." |
| 4 | `refund-v` | `R.json` | B1 | S0(v), S1(n) | E0 (si=0): "Customers may request a refund within seven days." / "Khách hàng có thể yêu cầu hoàn tiền trong vòng bảy ngày." | E0 (si=0): "The airline promised to refund the full ticket price after canceling the flight." / "Hãng hàng không đã hứa hoàn lại toàn bộ giá vé sau khi hủy chuyến bay."<br>E1 (si=1): "Customers may request a refund within seven days." / "Khách hàng có thể yêu cầu hoàn tiền trong vòng bảy ngày." |
| 5 | `request-v` | `R.json` | A2 | S0(v), S1(n) | E0 (si=0): "We received a request for additional information." / "Chúng tôi nhận được yêu cầu cung cấp thêm thông tin." | E0 (si=0): "Please request a printed receipt when paying for business meals." / "Vui lòng yêu cầu hóa đơn in sẵn khi thanh toán các bữa ăn công tác."<br>E1 (si=1): "We received a request for additional information." / "Chúng tôi nhận được yêu cầu cung cấp thêm thông tin." |
| 6 | `research-v` | `R.json` | B1 | S0(v), S1(n) | E0 (si=0): "The team conducted market research." / "Nhóm đã tiến hành nghiên cứu thị trường." | E0 (si=0): "Our engineers are researching cheaper materials for the next packaging line." / "Các kỹ sư của chúng tôi đang nghiên cứu những vật liệu rẻ hơn cho dây chuyền đóng gói tiếp theo."<br>E1 (si=1): "The team conducted market research." / "Nhóm đã tiến hành nghiên cứu thị trường." |
| 7 | `result-v` | `R.json` | A1 | S0(v), S1(n) | E0 (si=0): "The survey results will be published tomorrow." / "Kết quả khảo sát sẽ được công bố vào ngày mai." | E0 (si=0): "Skipping regular checks can result in costly equipment repairs." / "Bỏ qua việc kiểm tra định kỳ có thể dẫn đến chi phí sửa chữa thiết bị tốn kém."<br>E1 (si=1): "The survey results will be published tomorrow." / "Kết quả khảo sát sẽ được công bố vào ngày mai." |
| 8 | `risk-v` | `R.json` | B1 | S0(v), S1(n) | E0 (si=0): "The company must assess the financial risk." / "Công ty phải đánh giá rủi ro tài chính." | E0 (si=0): "We should not risk missing the contract deadline by waiting for late quotes." / "Chúng ta không nên mạo hiểm để lỡ hạn chót hợp đồng vì chờ các báo giá muộn."<br>E1 (si=1): "The company must assess the financial risk." / "Công ty phải đánh giá rủi ro tài chính." |
| 9 | `sample-v` | `S.json` | A2 | S0(v), S1(n) | E0 (si=0): "The supplier sent a sample for inspection." / "Nhà cung cấp gửi mẫu để kiểm tra." | E0 (si=0): "Visitors stopped by the booth to sample our new herbal tea." / "Khách tham quan đã ghé gian hàng để dùng thử loại trà thảo mộc mới của chúng tôi."<br>E1 (si=1): "The supplier sent a sample for inspection." / "Nhà cung cấp gửi mẫu để kiểm tra." |
| 10 | `staff-v` | `S.json` | A1 | S0(v), S1(n) | E0 (si=0): "The staff will receive safety training." / "Nhân viên sẽ được đào tạo an toàn." | E0 (si=0): "The clinic needs extra nurses to staff the front desk on weekends." / "Phòng khám cần thêm y tá để bố trí nhân sự trực quầy lễ tân vào cuối tuần."<br>E1 (si=1): "The staff will receive safety training." / "Nhân viên sẽ được đào tạo an toàn." |
| 11 | `stock-v` | `S.json` | A2 | S0(v), S1(n) | E0 (si=0): "The store has enough stock for the weekend." / "Cửa hàng có đủ hàng tồn kho cho cuối tuần." | E0 (si=0): "Most office supply stores stock printer ink and paper in bulk sizes." / "Phần lớn cửa hàng văn phòng phẩm đều trữ sẵn mực in và giấy ở dạng đóng gói số lượng lớn."<br>E1 (si=1): "The store has enough stock for the weekend." / "Cửa hàng có đủ hàng tồn kho cho cuối tuần." |
| 12 | `survey-v` | `S.json` | A2 | S0(v), S1(n) | E0 (si=0): "Employees completed an online survey." / "Nhân viên hoàn thành khảo sát trực tuyến." | E0 (si=0): "Human resources surveyed remote employees about their preferred meeting hours." / "Phòng nhân sự đã khảo sát các nhân viên làm việc từ xa về khung giờ họp mong muốn của họ."<br>E1 (si=1): "Employees completed an online survey." / "Nhân viên hoàn thành khảo sát trực tuyến." |
| 13 | `target-v` | `T.json` | A2 | S0(v), S1(n) | E0 (si=0): "The sales team exceeded its monthly target." / "Đội bán hàng vượt mục tiêu tháng." | E0 (si=0): "The new advertising campaign targets young professionals living in major cities." / "Chiến dịch quảng cáo mới nhắm tới những người đi làm trẻ đang sống tại các thành phố lớn."<br>E1 (si=1): "The sales team exceeded its monthly target." / "Đội bán hàng vượt mục tiêu tháng." |
| 14 | `trade-v` | `T.json` | B1 | S0(v), S1(n) | E0 (si=0): "International trade increased last year." / "Thương mại quốc tế tăng trong năm ngoái." | E0 (si=0): "The two neighboring countries trade agricultural goods without heavy import taxes." / "Hai quốc gia láng giềng mua bán nông sản mà không chịu thuế nhập khẩu cao."<br>E1 (si=1): "International trade increased last year." / "Thương mại quốc tế tăng trong năm ngoái." |
| 15 | `waste-v` | `W.json` | A2 | S0(v), S1(n) | E0 (si=0): "The new process reduces material waste." / "Quy trình mới giảm lãng phí vật liệu." | E0 (si=0): "Leaving lights on in empty rooms wastes electricity and raises our monthly bill." / "Để đèn sáng trong phòng trống làm lãng phí điện năng và tăng hóa đơn hằng tháng của chúng tôi."<br>E1 (si=1): "The new process reduces material waste." / "Quy trình mới giảm lãng phí vật liệu." |
| 16 | `wholesale-n` | `W.json` | B1 | S0(n), S1(adj) | E0 (si=0): "The company sells office supplies at wholesale prices." / "Công ty bán vật tư văn phòng với giá bán buôn." | E0 (si=0): "The distributor focuses on wholesale rather than running retail shops." / "Nhà phân phối tập trung vào hoạt động bán buôn thay vì vận hành cửa hàng bán lẻ."<br>E1 (si=1): "The company sells office supplies at wholesale prices." / "Công ty bán vật tư văn phòng với giá bán buôn." |

---

## 6. Sense Coverage Matrix

| # | ID | Word | S0 POS | S1 POS | Ex Before | Ex After | `examples[0].sense_index` | Senses Covered | Result |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `potential-adj` | potential | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 2 | `range-v` | range | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 3 | `rate-v` | rate | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 4 | `refund-v` | refund | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 5 | `request-v` | request | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 6 | `research-v` | research | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 7 | `result-v` | result | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 8 | `risk-v` | risk | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 9 | `sample-v` | sample | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 10 | `staff-v` | staff | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 11 | `stock-v` | stock | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 12 | `survey-v` | survey | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 13 | `target-v` | target | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 14 | `trade-v` | trade | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 15 | `waste-v` | waste | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 16 | `wholesale-n` | wholesale | n | adj | 1 | 2 | `0` | 0, 1 | PASS |

---

## 7. Correct `sense_index` Assignments

- On all **16/16** entries, the pre-existing `E0` was verified to genuinely demonstrate `senses[1]` (14 nouns, 2 adjectives: `potential-adj` `E0` is noun, `wholesale-n` `E0` is adjective). Every existing `E0` was preserved verbatim and re-indexed `0 → 1`.
- Each newly authored `S0` example was placed at `examples[0]` with `sense_index: 0`.

---

## 8. Example Ordering & Flashcards Compatibility

- Live runtime paths (unchanged): `progress.js:221` (`examples?.[0]`), `learn.js:80` (`w?.example || find(si===0)`), `shared.js:303` (`slice(0,4)`), `dictionary.js:121` (`slice(0,3)`), `buddy.js:504` (`examples?.[0]?.en`).
- Every repaired entry places `sense_index: 0` at `examples[0]` and matches `learn.js:129` `maskTargetWord` regex (`word(?:s|es|ed|ing)?`), including the refined `rate-v` (*"rate"* instead of *"rated"*).

---

## 9. Three-Pass Editorial Self-Review (Passes A, B, C)

- **Pass A (Linguistic EN & VI):** Self-corrections made prior to finalizing: `range-v` avoided arbitrary dollar figures (*range widely based on each candidate's experience*); `request-v` avoided noun-heavy Vietnamese (*yêu cầu hóa đơn in sẵn*); `risk-v` used exact verb phrasing (*mạo hiểm để lỡ hạn chót*); `sample-v` replaced countable *roasted coffees* with natural *new herbal tea*; `stock-v` used idiomatic TOEIC *office supply stores stock printer ink and paper*; `trade-v` tightened VI (*mua bán nông sản*); `wholesale-n` used crisp noun collocation (*focuses on wholesale rather than running retail shops*); `rate-v` switched *rated* → *rate* to match Flashcards blank-masking regex.
- **Pass B (Semantic & POS):** 14 verbs (`range-v`, `rate-v`, `refund-v`, `request-v`, `research-v`, `result-v`, `risk-v`, `sample-v`, `staff-v`, `stock-v`, `survey-v`, `target-v`, `trade-v`, `waste-v`) use unmistakable finite/infinitive/modal/progressive verb slots; `potential-adj` uses attributive *potential customers*; `wholesale-n` uses prepositional noun object *focuses on wholesale*.
- **Pass C (Flashcards & Learner Experience):** Zero repeated sentence templates across Batch 1 or Batch 2, zero fabricated proper names, concise CEFR-appropriate sentences with realistic TOEIC workplace/travel/retail contexts.

---

## 10. Record-Level Diff Across All 2,454 Entries

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,534 | 2,550 | +16 |
| Modified shards | — | 5 (`P, R, S, T, W`) | 5 |
| Changed records | — | 16 (exact allowlist) | 16 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| Batch 1 records preserved verbatim | 24 | 24 | 0 |
| All 31 IPA corrections preserved | Match | Identical (`true`) | 0 |
| Governance / approval fields | Match | Identical (`true`) | 0 |

---

## 11. Manifest & Mutable QA Hash Changes

### 11.1 `data/manifest.json` Integrity SHA-1 Updates (5 Entries)

| Shard | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/P.json` | `2cb46cf954c3b5b323db773c3c4c4a1081df89cf` | `0cd36cb9511fdbaf74bb54a1557f72a94ad030ca` |
| `data/vocabulary/R.json` | `606167f745399904c50b6d86b9ffd385c6ef2892` | `ce94abe81a5f7502eaca2f733eb8bcb14afab3eb` |
| `data/vocabulary/S.json` | `971db9740487b43bebb45fa4a0f4787c529f3cad` | `414396a23b8d7cb86eb9ec61e449f6d890913371` |
| `data/vocabulary/T.json` | `7bfea81e918ebb3e818e320ab5f241071569c82f` | `02a77f90956a4d0b7e926230cb2afa38fa541483` |
| `data/vocabulary/W.json` | `3465673e592eed893fb38218a045c28391e1d43a` | `e6cf31692c1b1109eb9177df7590cb2511ceebd5` |

### 11.2 Aggregate Hashes

| Artifact | Before | After |
|---|---|---|
| `data/manifest.json` SHA-256 | `c2c0bc91e2c41454d02ce0c946dab1e1ddd2f0825dc6f52d7888b271950e3723` | `333557712a37c9fb4605d209989198efae50aa2402f8e76f90fe824ade233dc2` |
| `data/manifest.json` SHA-1 | `934cbb093566440c314ae07fa95e6ac7539fd10b` | `ff0fdbe5d734ecbaceadfbd7a613601cb2780e66` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `baa66e83928717623de72732b38847b4b8fcc03dd16edf1dd25d8a88e66b36df` | `0b0ff0d6712a3e8d156ed1e049238d81d8996db728a528d62678bc6499704942` |
| `data/vocabulary` (65 files) SHA-256 | `4e74b195aeb3abf1267c9f3da00355f723d214f0d97c42dafa3765b980b27ebf` | `febf73390aecb874200e66dd25d8b9c9724bc1fbadca8b44520ff6626b947482` |
| 26 runtime shards aggregate SHA-256 | `c29a55f510465e5defb32ecd66695cca7b1b938481f1a2ae3d287260ea3de7a9` | `f8489a9ba644908a334c09423b7f3bff9a45fc13b9fdcea24d81892418fc4ce3` |
| `data/vocabulary/P.json` SHA-1 | `2cb46cf954c3b5b323db773c3c4c4a1081df89cf` | `0cd36cb9511fdbaf74bb54a1557f72a94ad030ca` |

### 11.3 QA Baseline Updates (Strictly `CURRENT_MUTABLE_BASELINE`)

- `qa/verify_data_integrity.mjs:12` — `EXPECTED_DATA_TREE_SHA256` → `0b0ff0d6712a3e8d156ed1e049238d81d8996db728a528d62678bc6499704942`.
- 8 files (`test_phase6a_part5.mjs:35`, `test_phase6b1..6b7`) — `EXPECTED_PROTECTED['data/vocabulary'].sha256` → `febf73390aecb874200e66dd25d8b9c9724bc1fbadca8b44520ff6626b947482`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277` — `data/manifest.json` SHA-1 → `ff0fdbe5d734ecbaceadfbd7a613601cb2780e66`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282` — `data/vocabulary/P.json` SHA-1 → `0cd36cb9511fdbaf74bb54a1557f72a94ad030ca` *(contains approved target `potential-adj`)*.
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` — `protectedHashesBefore.manifest` SHA-1 → `ff0fdbe5d734ecbaceadfbd7a613601cb2780e66`.
- **Preserved untouched:** All **8** historical Wave A staging guards (`test_phase6c3_8_7:287-296`), all non-Vocabulary dataset invariants, `package.json` QA script order/count, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).
- *Historical test note:* Standalone `qa/test_phase6c3_8_14a_multi_sense_example_batch1.mjs` retains its original Batch 1 snapshot constant `EXPECTED_EXAMPLE_TOTAL = 2534` and was left unmodified; the new Batch 2 test validates all 24 Batch 1 records + all 16 Batch 2 records at the current total of `2,550`.

---

## 12. Dedicated QA Result

- File created: `qa/test_phase6c3_8_14b_multi_sense_example_batch2.mjs` (standalone; **not** added to `package.json`).
- First run caught the `rate-v` `maskTargetWord` regex mismatch (*"rated"* → *"rate"*). After refining `rate-v` and re-syncing `R.json` + manifest + 10 mutable QA baseline literals, re-run result: **`PHASE_6C_3_8_14B_PASS`** (`originalP0Reconciled: 40`, `batch1Preserved: 24`, `batch2Verified: 16`, `threeSenseInBatch2: 0`, `totalExamples: 2550`, `snapshotOutOfScopeChecked: true`).

---

## 13. Build, Lint, Data-Integrity & 28-Suite Results

- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 65, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=0b0ff0d6712a3e8d156ed1e049238d81d8996db728a528d62678bc6499704942 | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 111128 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 19679 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 1090 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4466 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4497 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 6189 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10484 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 6916 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 6084 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6756 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6269 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 6156 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 6288 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 5953 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 9171 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 5422 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 17251 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 7224 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 10208 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 41334 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 29109 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 19270 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 17013 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 5064 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 17311 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 10512 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 571 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 72162 ms |

---

## 14. Preservation of Batch 1, 31 IPA Fixes & Protected Data

- **24/24 Batch 1 entries** (including `transfer-nv` with 1 verb + 2 preserved noun examples): byte-for-byte identical to pre-Batch-2 snapshot.
- **31/31 completed IPA corrections**: identical across all 2,454 records (`true`).
- **Historical reports** (`PHASE_6C_3_8_14`, `PHASE_6C_3_8_14A`), **non-Vocabulary datasets**, **Wave A staging**, **Service Worker r27**, **runtime JS**, and **learner progress/SRS state**: untouched.
- Protected IDs (`dogmatic-a`, `impromptu-adj`, `bank-n`, `dire-a`, `hour-n`, `commute-vn`, `per-diem-n`, `perdiem-n`, 17 legacy `VERIFIED_COMPLETE`, 7 legacy suffix-mismatch IDs): untouched.

---

## 15. Held Records

- **None (0/16 held).** All 16 remaining P0 entries were repaired and verified.

---

## 16. Remaining Multi-Sense Example Backlog

- **P0 remaining:** **0 / 40** (100% complete across Batches 1 + 2).
- **P1 remaining:** **70 entries** (valid `S0`, missing `S1`; includes borderline `aggregate-nv`, `emergency-nadj`, `retrofit-nv`, and `per-diem-n`).
- **P2 remaining:** **1 entry** (`date-nv`, minor wording polish).
- **Valid complete multi-sense entries:** Now **88 / 158** (48 pre-existing + 24 Batch 1 + 16 Batch 2; `date-nv` included in the 48 pre-existing valid-coverage count per Phase 6C.3.8.14).

---

## 17. Recommended Next Batch

- **Phase 6C.3.8.15 — P1 Multi-Sense Example Enrichment, Batch 1** (e.g., first 25 A1/A2/B1 P1 entries, adding an unambiguous `S1` example while preserving existing valid `S0` at `examples[0]`). Separate backlogs (`commute-vn`, 124 missing `verb_forms`, 45 short tips, 1,830 `phonetic_uk_missing`, `dogmatic-a`/`impromptu-adj` HOLD) remain excluded.
