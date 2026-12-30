# PHASE 6C.3.8.14A — P0 MULTI-SENSE EXAMPLE REPAIR, BATCH 1

**Mode:** OWNER-APPROVED IMPLEMENTATION — AUTONOMOUS EDITORIAL EXECUTION  
**Date:** 2026-12-29  
**Authoritative Source Plan:** `docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md` (Section 7)  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Executed the owner-approved **24-entry P0 multi-sense example repair batch** (`transfer-nv` + 23 single-example wrong-sense A1/A2/B1 entries) across **13 runtime Vocabulary shards** (`A, B, D, E, F, G, I, L, M, N, P, T, W`).
- **24/24** approved targets were source-reconciled, repaired, self-reviewed across all 3 quality passes (Linguistic, Semantic/POS, Learner Experience), and verified with **0** entries held.
- Every repaired entry now places a newly authored, unambiguous **`sense_index: 0`** example at **`examples[0]`** so Flashcards (`assets/js/data/progress.js:221` → `assets/js/modules/learn.js:80`), Dictionary (`shared.js:303`), and Robot Buddy (`buddy.js:504`) remain fully aligned, while preserving every valid existing example re-indexed to `sense_index: 1`.
- Independent before/after diffing of all **2,454** Vocabulary records confirms **exactly 24** records changed, strictly inside `examples`, with **0** out-of-scope record changes, **0** forbidden field edits, **0** IPA changes (all **31/31** completed Batch 1 IPA fixes intact), and **0** governance/approval state promotions.
- Updated strictly the **13** changed Vocabulary shard SHA-1 entries in `data/manifest.json`, `EXPECTED_DATA_TREE_SHA256` in `qa/verify_data_integrity.mjs`, and the **11** affected `CURRENT_MUTABLE_BASELINE` QA hash literals (8 × `data/vocabulary`, 2 × `data/manifest.json`, 1 × `data/vocabulary/P.json`). Preserved all **8** historical Wave A staging guards, all non-Vocabulary invariants, and Service Worker `r27`.
- **Verification:** Dedicated QA `PASS`, `npm run build` `PASS`, `npm run lint` `PASS` (0 errors, 0 warnings), `verify_data_integrity.mjs` `PASS` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites `PASS` on the first run with **0** retries.

---

## 2. Exact 24-Entry Allowlist & Source Report Reference

Cross-checked programmatically by `qa/test_phase6c3_8_14a_multi_sense_example_batch1.mjs` against Section 7 of `docs/reports/PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md`:

`transfer-nv`, `award-v`, `balance-v`, `delay-v`, `deposit-v`, `design-v`, `executive-n`, `finance-v`, `forecast-v`, `guide-v`, `increase-v`, `interview-v`, `label-v`, `license-v`, `limit-v`, `measure-v`, `minimum-n`, `network-v`, `partner-v`, `permit-v`, `profit-v`, `progress-v`, `project-v`, `within-adv`

---

## 3. Before / After Examples for All 24 Modified Records

| # | ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|---|
| 1 | `transfer-nv` | `T.json` | A2 | S0(v), S1(n) | E0 (si=0): "The transfer of funds will appear on the next account statement." / "Việc chuyển tiền sẽ xuất hiện trên sao kê tài khoản tiếp theo."<br>E1 (si=1): "The employee requested a transfer to another branch." / "Nhân viên đề nghị điều chuyển sang chi nhánh khác." | E0 (si=0): "We need to transfer the payment to the vendor's bank account before Friday." / "Chúng tôi cần chuyển khoản thanh toán sang tài khoản ngân hàng của nhà cung cấp trước thứ Sáu."<br>E1 (si=1): "The transfer of funds will appear on the next account statement." / "Việc chuyển tiền sẽ xuất hiện trên sao kê tài khoản tiếp theo."<br>E2 (si=1): "The employee requested a transfer to another branch." / "Nhân viên đề nghị điều chuyển sang chi nhánh khác." |
| 2 | `award-v` | `A.json` | A2 | S0(v), S1(n) | E0 (si=0): "The team received an award for excellent service." / "Đội ngũ nhận giải thưởng vì dịch vụ xuất sắc." | E0 (si=0): "After reviewing all bids, the committee awarded the maintenance contract to a local supplier." / "Sau khi xem xét tất cả hồ sơ dự thầu, ủy ban đã trao hợp đồng bảo trì cho một nhà cung cấp địa phương."<br>E1 (si=1): "The team received an award for excellent service." / "Đội ngũ nhận giải thưởng vì dịch vụ xuất sắc." |
| 3 | `balance-v` | `B.json` | A2 | S0(v), S1(n) | E0 (si=0): "Please check the balance before making a transfer." / "Vui lòng kiểm tra số dư trước khi chuyển khoản." | E0 (si=0): "Every Friday, the accountant balances our office budget before sending the report." / "Vào mỗi thứ Sáu, kế toán viên cân đối ngân sách văn phòng trước khi gửi báo cáo."<br>E1 (si=1): "Please check the balance before making a transfer." / "Vui lòng kiểm tra số dư trước khi chuyển khoản." |
| 4 | `delay-v` | `D.json` | A2 | S0(v), S1(n) | E0 (si=0): "Bad weather caused a delay in delivery." / "Thời tiết xấu gây chậm trễ giao hàng." | E0 (si=0): "Heavy fog forced the airline to delay the morning flight for two hours." / "Sương mù dày đặc buộc hãng hàng không phải trì hoãn chuyến bay buổi sáng trong hai giờ."<br>E1 (si=1): "Bad weather caused a delay in delivery." / "Thời tiết xấu gây chậm trễ giao hàng." |
| 5 | `deposit-v` | `D.json` | B1 | S0(v), S1(n) | E0 (si=0): "A deposit is required to reserve the room." / "Cần đặt cọc để giữ phòng." | E0 (si=0): "Customers can deposit cash into their business accounts at any branch." / "Khách hàng có thể gửi tiền mặt vào tài khoản doanh nghiệp tại bất kỳ chi nhánh nào."<br>E1 (si=1): "A deposit is required to reserve the room." / "Cần đặt cọc để giữ phòng." |
| 6 | `design-v` | `D.json` | A2 | S0(v), S1(n) | E0 (si=0): "The designer presented the new website design." / "Nhà thiết kế đã trình bày thiết kế website mới." | E0 (si=0): "Our marketing team will design a new brochure for the upcoming trade show." / "Đội ngũ tiếp thị của chúng tôi sẽ thiết kế một tờ gấp giới thiệu mới cho hội chợ thương mại sắp tới."<br>E1 (si=1): "The designer presented the new website design." / "Nhà thiết kế đã trình bày thiết kế website mới." |
| 7 | `executive-n` | `E.json` | B1 | S0(n), S1(adj) | E0 (si=0): "The executive team approved the expansion plan." / "Ban điều hành đã phê duyệt kế hoạch mở rộng." | E0 (si=0): "Several senior executives met behind closed doors to discuss the merger." / "Một số giám đốc điều hành cấp cao đã họp kín để thảo luận về vụ sáp nhập."<br>E1 (si=1): "The executive team approved the expansion plan." / "Ban điều hành đã phê duyệt kế hoạch mở rộng." |
| 8 | `finance-v` | `F.json` | B1 | S0(v), S1(n) | E0 (si=0): "She works in the finance department." / "Cô ấy làm việc tại phòng tài chính." | E0 (si=0): "A regional bank agreed to finance the renovation of our downtown warehouse." / "Một ngân hàng khu vực đã đồng ý cấp vốn cho việc cải tạo nhà kho ở trung tâm thành phố của chúng tôi."<br>E1 (si=1): "She works in the finance department." / "Cô ấy làm việc tại phòng tài chính." |
| 9 | `forecast-v` | `F.json` | B1 | S0(v), S1(n) | E0 (si=0): "The sales forecast has been revised." / "Dự báo doanh số đã được điều chỉnh." | E0 (si=0): "Industry analysts forecast strong demand for electric delivery vans this year." / "Các nhà phân tích trong ngành dự báo nhu cầu cao đối với xe tải giao hàng chạy điện trong năm nay."<br>E1 (si=1): "The sales forecast has been revised." / "Dự báo doanh số đã được điều chỉnh." |
| 10 | `guide-v` | `G.json` | A1 | S0(v), S1(n) | E0 (si=0): "Please follow the installation guide." / "Vui lòng làm theo hướng dẫn cài đặt." | E0 (si=0): "A receptionist will guide new visitors to the meeting room on the second floor." / "Nhân viên lễ tân sẽ hướng dẫn khách mới đến phòng họp ở tầng hai."<br>E1 (si=1): "Please follow the installation guide." / "Vui lòng làm theo hướng dẫn cài đặt." |
| 11 | `increase-v` | `I.json` | A2 | S0(v), S1(n) | E0 (si=0): "The company reported an increase in sales." / "Công ty báo cáo doanh số tăng." | E0 (si=0): "Shipping costs are expected to increase next quarter." / "Chi phí vận chuyển dự kiến sẽ tăng vào quý tới."<br>E1 (si=1): "The company reported an increase in sales." / "Công ty báo cáo doanh số tăng." |
| 12 | `interview-v` | `I.json` | A2 | S0(v), S1(n) | E0 (si=0): "The candidate has an interview on Monday." / "Ứng viên có buổi phỏng vấn vào thứ Hai." | E0 (si=0): "The hiring manager plans to interview three qualified applicants tomorrow afternoon." / "Trưởng phòng tuyển dụng dự định phỏng vấn ba ứng viên đủ điều kiện vào chiều mai."<br>E1 (si=1): "The candidate has an interview on Monday." / "Ứng viên có buổi phỏng vấn vào thứ Hai." |
| 13 | `label-v` | `L.json` | A2 | S0(v), S1(n) | E0 (si=0): "Check the shipping label before dispatch." / "Kiểm tra nhãn vận chuyển trước khi gửi." | E0 (si=0): "Warehouse staff must label each fragile box clearly before loading the truck." / "Nhân viên kho phải dán nhãn rõ ràng cho từng thùng hàng dễ vỡ trước khi chất lên xe tải."<br>E1 (si=1): "Check the shipping label before dispatch." / "Kiểm tra nhãn vận chuyển trước khi gửi." |
| 14 | `license-v` | `L.json` | B1 | S0(v), S1(n) | E0 (si=0): "The software license expires in December." / "Giấy phép phần mềm hết hạn vào tháng Mười Hai." | E0 (si=0): "The city council licenses local contractors to perform commercial electrical work." / "Hội đồng thành phố cấp phép cho các nhà thầu địa phương thực hiện công việc điện thương mại."<br>E1 (si=1): "The software license expires in December." / "Giấy phép phần mềm hết hạn vào tháng Mười Hai." |
| 15 | `limit-v` | `L.json` | A2 | S0(v), S1(n) | E0 (si=0): "The company set a limit on travel expenses." / "Công ty đặt giới hạn chi phí đi lại." | E0 (si=0): "New airline rules limit each passenger to one carry-on bag." / "Quy định mới của hãng hàng không giới hạn mỗi hành khách chỉ được mang một túi xách tay."<br>E1 (si=1): "The company set a limit on travel expenses." / "Công ty đặt giới hạn chi phí đi lại." |
| 16 | `measure-v` | `M.json` | A2 | S0(v), S1(n) | E0 (si=0): "The company introduced measures to reduce waste." / "Công ty áp dụng các biện pháp giảm lãng phí." | E0 (si=0): "We use quarterly surveys to measure customer satisfaction across all stores." / "Chúng tôi sử dụng các khảo sát hằng quý để đo lường mức độ hài lòng của khách hàng tại tất cả cửa hàng."<br>E1 (si=1): "The company introduced measures to reduce waste." / "Công ty áp dụng các biện pháp giảm lãng phí." |
| 17 | `minimum-n` | `M.json` | A2 | S0(n), S1(adj) | E0 (si=0): "The supplier requires a minimum order of fifty units to qualify for wholesale pricing." / "Nhà cung cấp yêu cầu đơn hàng tối thiểu 50 sản phẩm để được áp dụng giá bán sỉ." | E0 (si=0): "To open this account, you must keep your balance above the required minimum." / "Để mở tài khoản này, bạn phải giữ số dư cao hơn mức tối thiểu theo quy định."<br>E1 (si=1): "The supplier requires a minimum order of fifty units to qualify for wholesale pricing." / "Nhà cung cấp yêu cầu đơn hàng tối thiểu 50 sản phẩm để được áp dụng giá bán sỉ." |
| 18 | `network-v` | `N.json` | A2 | S0(v), S1(n) | E0 (si=0): "The office network is temporarily unavailable." / "Mạng văn phòng tạm thời không khả dụng." | E0 (si=0): "Job seekers attend the conference to network with employers from leading firms." / "Người tìm việc tham dự hội nghị để mở rộng mối quan hệ nghề nghiệp với các nhà tuyển dụng từ những công ty hàng đầu."<br>E1 (si=1): "The office network is temporarily unavailable." / "Mạng văn phòng tạm thời không khả dụng." |
| 19 | `partner-v` | `P.json` | A2 | S0(v), S1(n) | E0 (si=0): "We are looking for a reliable business partner." / "Chúng tôi đang tìm đối tác kinh doanh đáng tin cậy." | E0 (si=0): "Our startup partnered with a national distributor to reach more customers." / "Công ty khởi nghiệp của chúng tôi đã hợp tác với một nhà phân phối toàn quốc để tiếp cận nhiều khách hàng hơn."<br>E1 (si=1): "We are looking for a reliable business partner." / "Chúng tôi đang tìm đối tác kinh doanh đáng tin cậy." |
| 20 | `permit-v` | `P.json` | B1 | S0(v), S1(n) | E0 (si=0): "Visitors must obtain a parking permit." / "Khách tham quan phải xin giấy phép đỗ xe." | E0 (si=0): "Building security does not permit photography inside the research lab." / "An ninh tòa nhà không cho phép chụp ảnh bên trong phòng thí nghiệm nghiên cứu."<br>E1 (si=1): "Visitors must obtain a parking permit." / "Khách tham quan phải xin giấy phép đỗ xe." |
| 21 | `profit-v` | `P.json` | B1 | S0(v), S1(n) | E0 (si=0): "The company reported a higher profit this year." / "Công ty báo cáo lợi nhuận cao hơn trong năm nay." | E0 (si=0): "Local hotels profit greatly from the annual technology convention." / "Các khách sạn địa phương thu lợi lớn từ hội nghị công nghệ thường niên."<br>E1 (si=1): "The company reported a higher profit this year." / "Công ty báo cáo lợi nhuận cao hơn trong năm nay." |
| 22 | `progress-v` | `P.json` | A2 | S0(v), S1(n) | E0 (si=0): "The project is making good progress." / "Dự án đang tiến triển tốt." | E0 (si=0): "The office renovation is progressing smoothly and should finish on time." / "Việc cải tạo văn phòng đang tiến triển thuận lợi và dự kiến hoàn thành đúng hạn."<br>E1 (si=1): "The project is making good progress." / "Dự án đang tiến triển tốt." |
| 23 | `project-v` | `P.json` | A2 | S0(v), S1(n) | E0 (si=0): "The project will be completed in September." / "Dự án sẽ hoàn thành vào tháng Chín." | E0 (si=0): "Our finance team projects a slight increase in operating costs next year." / "Bộ phận tài chính của chúng tôi dự báo chi phí vận hành sẽ tăng nhẹ vào năm tới."<br>E1 (si=1): "The project will be completed in September." / "Dự án sẽ hoàn thành vào tháng Chín." |
| 24 | `within-adv` | `W.json` | A2 | S0(adv), S1(prep) | E0 (si=0): "Please respond within three business days." / "Vui lòng phản hồi trong vòng ba ngày làm việc." | E0 (si=0): "The reception hall looks small from the street, yet there is plenty of space within." / "Nhìn từ ngoài đường, sảnh lễ tân trông nhỏ nhưng bên trong có rất nhiều không gian."<br>E1 (si=1): "Please respond within three business days." / "Vui lòng phản hồi trong vòng ba ngày làm việc." |

---

## 4. Sense Coverage Matrix

| # | ID | Word | S0 POS | S1 POS | Ex Before | Ex After | `examples[0].sense_index` | Senses Covered | Result |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `transfer-nv` | transfer | v | n | 2 | 3 | `0` | 0, 1 | PASS |
| 2 | `award-v` | award | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 3 | `balance-v` | balance | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 4 | `delay-v` | delay | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 5 | `deposit-v` | deposit | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 6 | `design-v` | design | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 7 | `executive-n` | executive | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 8 | `finance-v` | finance | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 9 | `forecast-v` | forecast | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 10 | `guide-v` | guide | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 11 | `increase-v` | increase | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 12 | `interview-v` | interview | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 13 | `label-v` | label | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 14 | `license-v` | license | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 15 | `limit-v` | limit | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 16 | `measure-v` | measure | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 17 | `minimum-n` | minimum | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 18 | `network-v` | network | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 19 | `partner-v` | partner | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 20 | `permit-v` | permit | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 21 | `profit-v` | profit | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 22 | `progress-v` | progress | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 23 | `project-v` | project | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 24 | `within-adv` | within | adv | prep | 1 | 2 | `0` | 0, 1 | PASS |

---

## 5. Detailed `transfer-nv` Correction

- **Actual sense order (verified directly from `data/vocabulary/T.json`):**
  - `senses[0]` (`pos: "v"`) — *"chuyển; điều chuyển; chuyển khoản"* ("to move someone or something from one place or person to another").
  - `senses[1]` (`pos: "n"`) — *"sự chuyển giao; lệnh chuyển"* ("the act of moving someone or something").
- **Defect before repair:** Both existing examples were noun usages (`E0`: *"The transfer of funds will appear on the next account statement."* mis-indexed as `sense_index: 0`; `E1`: *"The employee requested a transfer to another branch."* indexed as `sense_index: 1`), leaving **0** verb examples.
- **Repair applied:**
  - Inserted new unambiguous verb example at `examples[0]` (`sense_index: 0`): *"We need to transfer the payment to the vendor's bank account before Friday."* / *"Chúng tôi cần chuyển khoản thanh toán sang tài khoản ngân hàng của nhà cung cấp trước thứ Sáu."*
  - Preserved original `E0` verbatim at `examples[1]`, re-indexed `0 → 1`.
  - Preserved original `E1` verbatim at `examples[2]`, kept at `sense_index: 1`.
- **Display compatibility:** `examples.length === 3`, within `shared.js:303`'s 4-example cap; Flashcards (`progress.js:221` / `learn.js:80`) and Robot Buddy (`buddy.js:504`) display the new verb example first.

---

## 6. English Linguistic Review (Pass A)

- Checked grammar, tense, subject-verb agreement, articles, prepositions, collocations, and naturalness for all 24 new EN sentences.
- **Self-corrections made before writing:**
  - `limit-v`: Replaced initial *guest* (hotel register) with *passenger* to match *airline rules* and *carry-on bag*.
  - `minimum-n`: Replaced slightly awkward *keep your presentation to a minimum of five slides* with idiomatic *keep your balance above the required minimum*.
  - `balance-v`: Replaced lower-frequency *bookkeepers* with A2-appropriate *accountant*.
  - `deposit-v`: Used universally clear *deposit cash into their business accounts* rather than less familiar *checks*.
  - `project-v`: Switched subject from *analysts* (similar to `forecast-v`) to *our finance team projects* to eliminate template repetition and inflect `projects` unmistakably as a verb.
- Zero proper names, zero fabricated company names, zero keyword stuffing, zero repeated sentence frames across the 24 sentences.

---

## 7. Vietnamese Translation Review (Pass A)

- Verified every Vietnamese translation preserves tense, subject, scope, intent, and key modifiers with natural Vietnamese phrasing.
- **Self-corrections made before writing:**
  - `design-v`: Used *tờ gấp giới thiệu* for *brochure* (more accurate than *tờ rơi*, which corresponds to *flyer*).
  - `executive-n`: Used *Một số giám đốc điều hành cấp cao* for *Several senior executives*.
  - `forecast-v`: Used *nhu cầu cao đối với xe tải giao hàng chạy điện* (removed unfaithful extra verb *tăng*).
  - `within-adv`: Aligned *there is plenty of space within* closely to *bên trong có rất nhiều không gian*.

---

## 8. Semantic & POS Review (Pass B & Pass C)

- Every new `S0` sentence uses an unmistakable syntactic slot for its target POS:
  - **21 verbs** (`transfer-nv`, `award-v`, `balance-v`, `delay-v`, `deposit-v`, `design-v`, `finance-v`, `forecast-v`, `guide-v`, `increase-v`, `interview-v`, `label-v`, `license-v`, `limit-v`, `measure-v`, `network-v`, `partner-v`, `permit-v`, `profit-v`, `progress-v`, `project-v`): explicit finite/modal/infinitive verb phrase (e.g., *awarded*, *balances*, *licenses*, *partnered*, *is progressing*, *projects*, *will guide*, *must label*, *does not permit*, *to transfer*, *to delay*, *to increase*, *to interview*, *to measure*, *to network*).
  - **2 nouns** (`executive-n`: plural *senior executives*; `minimum-n`: *the required minimum* with no following noun).
  - **1 adverb** (`within-adv`: clause-final *within* with no object NP).
- Every preserved `E0` sentence (plus `transfer-nv` `E1`) was verified as genuinely demonstrating `S1`, never artificially re-labeled to `S0`.
- All 24 sentences match `learn.js:129` `maskTargetWord` regex (`word(?:s|es|ed|ing)?`).

---

## 9. Flashcards Ordering Compatibility (No Runtime Changes)

Verified live runtime code prior to editing (no JS files modified):
- `assets/js/data/progress.js:221`: sets `example: w.examples?.[0] || null`.
- `assets/js/modules/learn.js:80`: selects `w?.example || exList.find(e => e && (e.sense_index === 0 || e.sense_index === undefined)) || exList[0] || null`.
- `assets/js/modules/shared.js:303`: renders `(w.examples || []).slice(0, 4)` in array order.
- `assets/js/modules/dictionary.js:121`: renders `(w.examples || []).slice(0, 3)` in array order (academic entries).
- `assets/js/ui/buddy.js:504`: reads `w.examples?.[0]?.en || w.example || ''`.
- Placing `sense_index: 0` at `examples[0]` aligns all five paths without modifying any runtime code.

---

## 10. Exact Record-Level Diff Summary

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,510 | 2,534 | +24 |
| Modified Vocabulary shards | — | 13 (`A,B,D,E,F,G,I,L,M,N,P,T,W`) | 13 |
| Untouched Vocabulary shards modified | — | 0 | 0 |
| Changed records | — | 24 (exact allowlist) | 24 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| All 31 completed IPA corrections | Match | Identical (`true`) | 0 |
| Governance / approval fields | Match | Identical (`true`) | 0 |

---

## 11. Manifest & Current QA Baseline Changes

### 11.1 `data/manifest.json` Integrity SHA-1 Updates (13 Entries)

| Shard | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/A.json` | `34587e0b2c6e44847e9123ccf0f1de2bca5a2e05` | `821546cc3b14ad5725f3d7e4d005e295cb291b13` |
| `data/vocabulary/B.json` | `477d9f0371cc54e360b9e7fa6eefe6b251df1e59` | `436a303f1a9f10922fa6b9d03b56dfdcda1329e1` |
| `data/vocabulary/D.json` | `7a1d940f0316c6b4172e5ebdf9fb2969052b792a` | `41b3eeafd0d5d34e71ef1fdd36db3f93a8b5bcc1` |
| `data/vocabulary/E.json` | `db053c73d5c844316b2f3ff979b212b4fa265628` | `31b82bc4ebfbef2ee31c5d9b08fabb7f2b94d130` |
| `data/vocabulary/F.json` | `8396dde06f5b7258fe7470edac779b62c86b5fae` | `e8482bbb5f4e0099d2dbbbb31da74d2817770d86` |
| `data/vocabulary/G.json` | `d8888daa9c30bf34e9a4e1f0c5701f6285025f1e` | `d9b25f09bf33a1a1b5bf55d1da23658aa39be10f` |
| `data/vocabulary/I.json` | `40620620a5ad4594a8d77e70749f05912a882f02` | `fdaae79dddfbeb650deb8df548b7874aa7202c28` |
| `data/vocabulary/L.json` | `c3337cae81ee9faabed8648826191557897721f0` | `49d519f83b64827c5dd446f12c0b40490342e7bd` |
| `data/vocabulary/M.json` | `d73ce213f590fbfad5f46309b3fc8629fef7decf` | `e528fc163c2aa0e3b6c7398b2e347c11ceb153ea` |
| `data/vocabulary/N.json` | `a0224baa6b986291624a9fe13fa06702f035ea7c` | `0fb58879785e2c5faa61418a6ea747e20ee8cc51` |
| `data/vocabulary/P.json` | `b95b9cef7e58a4d81a7aca745a52befe424a997c` | `2cb46cf954c3b5b323db773c3c4c4a1081df89cf` |
| `data/vocabulary/T.json` | `ec774894f2257d2d6c58427f1846393f607981e1` | `7bfea81e918ebb3e818e320ab5f241071569c82f` |
| `data/vocabulary/W.json` | `b179e976703ff2014076a45083f3a52cd8b9d7d5` | `3465673e592eed893fb38218a045c28391e1d43a` |

### 11.2 Aggregate Hashes

| Artifact | Before | After |
|---|---|---|
| `data/manifest.json` SHA-256 | `09b7cdda7b03392b21dfca54ea69a30b4ff5396d0e80b191616bc353fbbced2c` | `c2c0bc91e2c41454d02ce0c946dab1e1ddd2f0825dc6f52d7888b271950e3723` |
| `data/manifest.json` SHA-1 | `a87a007b7296b174dda215a84223de3ba62f8a3f` | `934cbb093566440c314ae07fa95e6ac7539fd10b` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `53f598f91cf0e6e91696eb064500e4f45301e8d1334687e1ea8d826d62f4fa5e` | `baa66e83928717623de72732b38847b4b8fcc03dd16edf1dd25d8a88e66b36df` |
| `data/vocabulary` (65 files) SHA-256 | `65d8752186257b995cd6510ed14bc57169a9fe878b0d9bb4bbd7ebc75dfaf383` | `4e74b195aeb3abf1267c9f3da00355f723d214f0d97c42dafa3765b980b27ebf` |
| 26 runtime shards aggregate SHA-256 | `2e6da21f6ea16fd6295e6fb7ae17795517853d97f9106fbaf2cf602ec16440d5` | `c29a55f510465e5defb32ecd66695cca7b1b938481f1a2ae3d287260ea3de7a9` |
| `data/vocabulary/P.json` SHA-1 | `b95b9cef7e58a4d81a7aca745a52befe424a997c` | `2cb46cf954c3b5b323db773c3c4c4a1081df89cf` |

### 11.3 QA Files Updated (Strictly `CURRENT_MUTABLE_BASELINE`)

- `qa/verify_data_integrity.mjs:12` — `EXPECTED_DATA_TREE_SHA256` → `baa66e83928717623de72732b38847b4b8fcc03dd16edf1dd25d8a88e66b36df`.
- 8 files (`test_phase6a_part5.mjs:35`, `test_phase6b1_reading_pilot.mjs:146`, `test_phase6b2_reading_batch1.mjs:148`, `test_phase6b3_reading_batch2.mjs:150`, `test_phase6b4_reading_batch3.mjs:152`, `test_phase6b5_reading_batch4.mjs:162`, `test_phase6b6_reading_batch5.mjs:164`, `test_phase6b7_reading_final.mjs:150`) — `EXPECTED_PROTECTED['data/vocabulary'].sha256` → `4e74b195aeb3abf1267c9f3da00355f723d214f0d97c42dafa3765b980b27ebf`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277` — `data/manifest.json` SHA-1 → `934cbb093566440c314ae07fa95e6ac7539fd10b`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282` — `data/vocabulary/P.json` SHA-1 → `2cb46cf954c3b5b323db773c3c4c4a1081df89cf` *(updated because `P.json` contains 5 approved targets: `partner-v`, `permit-v`, `profit-v`, `progress-v`, `project-v`; `per-diem-n` and `perdiem-n` independently verified untouched)*.
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` — `protectedHashesBefore.manifest` SHA-1 → `934cbb093566440c314ae07fa95e6ac7539fd10b`.
- **Preserved untouched:** All **8** historical Wave A staging guards (`test_phase6c3_8_7:287-296`), all non-Vocabulary dataset SHA-1/SHA-256 invariants, `package.json` QA suite count/order, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).

---

## 12. Dedicated QA Result

- File created: `qa/test_phase6c3_8_14a_multi_sense_example_batch1.mjs` (run standalone; **not** inserted into `package.json`).
- Result: **`PHASE_6C_3_8_14A_PASS`**
  - Verified allowlist matches Phase 6C.3.8.14 report Section 7 verbatim (`24/24`).
  - Verified total records (`2,454`), unique IDs (`2,454`), senses (`2,619`), examples (`2,534`).
  - Verified `examples[0].sense_index === 0`, complete sense coverage, valid integer `sense_index`, non-empty EN/VI, no duplicate normalized EN, headword/inflection present for all 24 targets.
  - Verified `transfer-nv` verb coverage at `S0` and both original noun examples preserved verbatim at `S1`.
  - Verified full 2,454-record snapshot diff against `/tmp/pre_6c3814a_snapshot.json` (`0` out-of-scope changes, `0` non-`examples` edits).
  - Verified `sw.js` `v2.96.18-r27` excludes `./data/` and protected records (`dogmatic-a`, `impromptu-adj`, `commute-vn`, `per-diem-n`, `perdiem-n`) exist uniquely.
- *Recommendation:* Permanently integrating `test_phase6c3_8_14a_multi_sense_example_batch1.mjs` into `package.json` `"qa"` can be authorized in a future CI maintenance step.

---

## 13. Build, Lint, Integrity & All 28 Existing QA Suite Results

- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 64, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=baa66e83928717623de72732b38847b4b8fcc03dd16edf1dd25d8a88e66b36df | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 109221 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 19707 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 990 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4481 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4348 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 6126 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10495 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 6330 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 6118 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6670 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6891 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 6011 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 5751 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 6142 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 9135 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 4882 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 17304 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 7739 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 10849 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 41384 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 29313 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 18812 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 14094 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 5083 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 17340 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 12528 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 614 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 74766 ms |

---

## 14. Protected Data & Learner-State Verification

- Reading r8, Listening 2.96.8, Grammar, Part 5, IELTS, learning-path, robot, verbs, audio (13 files): **all verified unchanged** by existing QA invariants.
- All 8 original Wave A staging files: **verified unchanged** by `test_phase6c3_8_7:287-296`.
- Service Worker `sw.js` (`toeic-workspace-shell-v2.96.18-r27`): **unchanged** (SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`); still excludes `./data/` from shell precaching and fetch interception.
- Learner data, SRS, Review Bank, Mock Test, backup/recovery, and runtime JS: **untouched**.
- All 31 completed IPA corrections, `dogmatic-a`, `impromptu-adj`, `bank-n`, `dire-a`, `hour-n`, `commute-vn`, `per-diem-n`, `perdiem-n`, 17 legacy `VERIFIED_COMPLETE` IDs, and 7 legacy single-POS suffix-mismatch IDs: **untouched**.

---

## 15. Entries Held & Reasons

- **None (0/24 held).** All 24 approved records had unambiguous sense mappings and passed all three self-review passes.

---

## 16. Remaining Multi-Sense Example Backlog

- **Remaining P0 (16 entries):** `potential-adj`, `range-v`, `rate-v`, `refund-v`, `request-v`, `research-v`, `result-v`, `risk-v`, `sample-v`, `staff-v`, `stock-v`, `survey-v`, `target-v`, `trade-v`, `waste-v`, `wholesale-n`.
- **Remaining P1 (70 entries):** Valid `S0`, missing `S1` (including borderline `aggregate-nv`, `emergency-nadj`, `retrofit-nv`, and `per-diem-n`).
- **Remaining P2 (1 entry):** `date-nv` (minor wording polish).
- **Valid complete entries:** Now **72** (48 pre-batch + 24 repaired in Batch 1).
- *(Separate out-of-scope backlogs remain excluded: `commute-vn`, 124 missing `verb_forms`, 45 short tips, 1,830 `phonetic_uk_missing`, `dogmatic-a`/`impromptu-adj` HOLD.)*

---

## 17. Recommended Next Batch

- **Phase 6C.3.8.14B — P0 Multi-Sense Example Repair, Batch 2 (Remaining 16 P0 Entries):** Re-index `E0 → sense_index: 1` and add 16 unambiguous `S0` examples at `examples[0]` to close **100% (40/40)** of P0 wrong-sense defects on Flashcards, followed by P1 batches (70 entries) in subsequent phases.
