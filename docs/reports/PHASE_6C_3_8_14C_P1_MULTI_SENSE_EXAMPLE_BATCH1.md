# PHASE 6C.3.8.14C — P1 MULTI-SENSE EXAMPLE ENRICHMENT, BATCH 1

**Mode:** AUTONOMOUS, CONTROLLED VOCABULARY CONTENT IMPLEMENTATION  
**Date:** 2026-12-29  
**Source Reports:** `PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md`, `PHASE_6C_3_8_14A_P0_MULTI_SENSE_EXAMPLE_BATCH1.md`, `PHASE_6C_3_8_14B_P0_MULTI_SENSE_EXAMPLE_BATCH2.md`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Enriched **25 eligible A1/A2/B1 P1 multi-sense Vocabulary entries** (`5` A1 + `17` A2 + `3` B1) across **14 runtime shards** (`A, B, C, E, H, J, K, M, P, R, S, T, U, V`), preserving every valid existing `S0` example verbatim at `examples[0]` and appending an unambiguous `S1` example at `examples[1]`.
- **Discovery & deferral discipline:** Two early A2 candidates were responsibly deferred from this pure-additive P1 batch and replaced with the next two ordered B1 P1 entries (`bargain-n`, `cause-v`):
  - **`emergency-nadj` (`E.json`, A2):** Borderline `S0(n)`/`S1(adj)` existing `E0` (*"Call the emergency number..."* — flagged in Phase 6C.3.8.14).
  - **`repair-nv` (`R.json`, A2):** Newly discovered **mis-indexed verb** (`senses[0]` is `n`, `senses[1]` is `v`, yet existing `E0` *"will repair the elevator controls"* is labeled `sense_index: 0`). Recommended for a separate P0-style re-index + new `S0(n)` example.
- All **40/40 completed P0 repairs** (including `transfer-nv`), all **31/31 completed IPA corrections**, P2 `date-nv`, and all governance/approval fields remain byte-for-byte unchanged.
- **Verification:** Dedicated QA `PASS` (`PHASE_6C_3_8_14C_PASS`), `npm run build` `PASS`, `npm run lint` `PASS` (0 errors, 0 warnings), `verify_data_integrity.mjs` `PASS` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites `PASS` on the first run with **0** retries.

---

## 2. Exact 25-ID Allowlist (Batch 1)

`assistant-n`, `cost-v`, `key-adj`, `rent-nv`, `support-v`, `complete-v`, `contact-v`, `exchange-v`, `handle-v`, `junior-adj`, `material-n`, `process-v`, `produce-v`, `register-v`, `reserve-v`, `review-v`, `senior-adj`, `shelter-nv`, `standard-n`, `transport-v`, `uniform-n`, `vegetarian-adj`, `backup-n`, `bargain-n`, `cause-v`

- **Excluded:** All 40 completed P0 IDs, `date-nv` (P2), plus deferred `emergency-nadj` and `repair-nv` (see Section 1 & Section 10).
- **All 25 entries** are 2-sense records whose existing `E0` unambiguously matches `senses[0]`.

---

## 3. Before / After Examples for All 25 Modified Records

| # | ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|---|
| 1 | `assistant-n` | `A.json` | A1 | S0(n), S1(adj) | E0 (si=0): "The assistant prepared the documents." / "Trợ lý đã chuẩn bị các tài liệu." | E0 (si=0): "The assistant prepared the documents." / "Trợ lý đã chuẩn bị các tài liệu."<br>E1 (si=1): "Our branch is hiring an assistant manager to oversee weekend store operations." / "Chi nhánh của chúng tôi đang tuyển một phó quản lý để giám sát hoạt động cửa hàng vào cuối tuần." |
| 2 | `cost-v` | `C.json` | A1 | S0(v), S1(n) | E0 (si=0): "The repair will cost about fifty dollars." / "Việc sửa chữa sẽ tốn khoảng 50 đô la." | E0 (si=0): "The repair will cost about fifty dollars." / "Việc sửa chữa sẽ tốn khoảng 50 đô la."<br>E1 (si=1): "We must check the total cost before approving this order." / "Chúng ta phải kiểm tra tổng chi phí trước khi phê duyệt đơn hàng này." |
| 3 | `key-adj` | `K.json` | A1 | S0(adj), S1(n) | E0 (si=0): "Customer satisfaction is a key priority." / "Sự hài lòng của khách hàng là ưu tiên chủ chốt." | E0 (si=0): "Customer satisfaction is a key priority." / "Sự hài lòng của khách hàng là ưu tiên chủ chốt."<br>E1 (si=1): "Please return the storage room key to the reception desk before leaving." / "Vui lòng trả lại chìa khóa phòng kho cho quầy lễ tân trước khi ra về." |
| 4 | `rent-nv` | `R.json` | A1 | S0(n), S1(v) | E0 (si=0): "The monthly rent includes building maintenance." / "Tiền thuê hàng tháng bao gồm bảo trì tòa nhà." | E0 (si=0): "The monthly rent includes building maintenance." / "Tiền thuê hàng tháng bao gồm bảo trì tòa nhà."<br>E1 (si=1): "Many small firms rent office space downtown to stay close to their clients." / "Nhiều doanh nghiệp nhỏ thuê mặt bằng văn phòng ở trung tâm thành phố để ở gần khách hàng." |
| 5 | `support-v` | `S.json` | A1 | S0(v), S1(n) | E0 (si=0): "Our team supports customers by phone." / "Đội ngũ hỗ trợ khách hàng qua điện thoại." | E0 (si=0): "Our team supports customers by phone." / "Đội ngũ hỗ trợ khách hàng qua điện thoại."<br>E1 (si=1): "Users can call technical support for help with password resets." / "Người dùng có thể gọi cho bộ phận hỗ trợ kỹ thuật để được giúp đặt lại mật khẩu." |
| 6 | `complete-v` | `C.json` | A2 | S0(v), S1(adj) | E0 (si=0): "Please complete the application form." / "Vui lòng hoàn thành mẫu đơn đăng ký." | E0 (si=0): "Please complete the application form." / "Vui lòng hoàn thành mẫu đơn đăng ký."<br>E1 (si=1): "The auditor requested a complete list of last quarter's travel receipts." / "Kiểm toán viên đã yêu cầu một danh sách đầy đủ các biên lai công tác của quý trước." |
| 7 | `contact-v` | `C.json` | A2 | S0(v), S1(n) | E0 (si=0): "Please contact the support team if you need help." / "Vui lòng liên hệ đội hỗ trợ nếu bạn cần giúp đỡ." | E0 (si=0): "Please contact the support team if you need help." / "Vui lòng liên hệ đội hỗ trợ nếu bạn cần giúp đỡ."<br>E1 (si=1): "Our regional manager is the main contact for all supplier questions." / "Quản lý khu vực của chúng tôi là người liên hệ chính cho mọi câu hỏi của nhà cung cấp." |
| 8 | `exchange-v` | `E.json` | A2 | S0(v), S1(n) | E0 (si=0): "Customers can exchange items within seven days." / "Khách hàng có thể đổi hàng trong vòng bảy ngày." | E0 (si=0): "Customers can exchange items within seven days." / "Khách hàng có thể đổi hàng trong vòng bảy ngày."<br>E1 (si=1): "The store allows a free size exchange within two weeks of purchase." / "Cửa hàng cho phép đổi kích cỡ miễn phí trong vòng hai tuần kể từ ngày mua." |
| 9 | `handle-v` | `H.json` | A2 | S0(v), S1(n) | E0 (si=0): "The support team handles customer requests." / "Đội hỗ trợ xử lý yêu cầu của khách hàng." | E0 (si=0): "The support team handles customer requests." / "Đội hỗ trợ xử lý yêu cầu của khách hàng."<br>E1 (si=1): "The wooden handle on the break room door needs tightening before Monday." / "Tay cầm bằng gỗ trên cửa phòng nghỉ cần được siết chặt trước thứ Hai." |
| 10 | `junior-adj` | `J.json` | A2 | S0(adj), S1(n) | E0 (si=0): "The company is recruiting a junior analyst to support its regional finance team." / "Công ty đang tuyển một chuyên viên phân tích cấp dưới để hỗ trợ nhóm tài chính khu vực." | E0 (si=0): "The company is recruiting a junior analyst to support its regional finance team." / "Công ty đang tuyển một chuyên viên phân tích cấp dưới để hỗ trợ nhóm tài chính khu vực."<br>E1 (si=1): "Each new junior works closely with a mentor during the first three months." / "Mỗi nhân viên cấp dưới mới đều làm việc sát sao với một người hướng dẫn trong ba tháng đầu." |
| 11 | `material-n` | `M.json` | A2 | S0(n), S1(adj) | E0 (si=0): "The materials will arrive tomorrow." / "Vật liệu sẽ đến vào ngày mai." | E0 (si=0): "The materials will arrive tomorrow." / "Vật liệu sẽ đến vào ngày mai."<br>E1 (si=1): "Any material change to the lease must be approved by both sides in writing." / "Mọi thay đổi trọng yếu trong hợp đồng thuê phải được cả hai bên chấp thuận bằng văn bản." |
| 12 | `process-v` | `P.json` | A2 | S0(v), S1(n) | E0 (si=0): "The team processes orders within one day." / "Đội ngũ xử lý đơn hàng trong vòng một ngày." | E0 (si=0): "The team processes orders within one day." / "Đội ngũ xử lý đơn hàng trong vòng một ngày."<br>E1 (si=1): "Our hiring process usually includes a phone screening and one panel meeting." / "Quy trình tuyển dụng của chúng tôi thường gồm một cuộc sàng lọc qua điện thoại và một buổi họp với hội đồng." |
| 13 | `produce-v` | `P.json` | A2 | S0(v), S1(n) | E0 (si=0): "The factory produces about five thousand units a month." / "Nhà máy sản xuất khoảng 5.000 đơn vị mỗi tháng." | E0 (si=0): "The factory produces about five thousand units a month." / "Nhà máy sản xuất khoảng 5.000 đơn vị mỗi tháng."<br>E1 (si=1): "The cafeteria buys fresh produce from nearby farms every Tuesday morning." / "Căng tin mua nông sản tươi sống từ các trang trại lân cận vào mỗi sáng thứ Ba." |
| 14 | `register-v` | `R.json` | A2 | S0(v), S1(n) | E0 (si=0): "Please register for the workshop online." / "Vui lòng đăng ký hội thảo trực tuyến." | E0 (si=0): "Please register for the workshop online." / "Vui lòng đăng ký hội thảo trực tuyến."<br>E1 (si=1): "Cashiers count the money inside each register at the end of every shift." / "Thu ngân đếm tiền bên trong mỗi máy tính tiền vào cuối mỗi ca làm việc." |
| 15 | `reserve-v` | `R.json` | A2 | S0(v), S1(n) | E0 (si=0): "Please reserve a table for six people." / "Vui lòng đặt bàn cho sáu người." | E0 (si=0): "Please reserve a table for six people." / "Vui lòng đặt bàn cho sáu người."<br>E1 (si=1): "The airline keeps a fuel reserve on board for unexpected flight delays." / "Hãng hàng không luôn giữ một lượng nhiên liệu dự trữ trên máy bay cho các chuyến bay bị trì hoãn bất ngờ." |
| 16 | `review-v` | `R.json` | A2 | S0(v), S1(n) | E0 (si=0): "The manager will review the report." / "Quản lý sẽ xem xét báo cáo." | E0 (si=0): "The manager will review the report." / "Quản lý sẽ xem xét báo cáo."<br>E1 (si=1): "Every employee receives an annual performance review each December." / "Mỗi nhân viên đều có một buổi đánh giá hiệu suất hằng năm vào tháng Mười Hai." |
| 17 | `senior-adj` | `S.json` | A2 | S0(adj), S1(n) | E0 (si=0): "A senior engineer will lead the project." / "Một kỹ sư cấp cao sẽ dẫn dắt dự án." | E0 (si=0): "A senior engineer will lead the project." / "Một kỹ sư cấp cao sẽ dẫn dắt dự án."<br>E1 (si=1): "The museum offers reduced ticket prices for seniors on weekday mornings." / "Bảo tàng giảm giá vé cho người cao niên vào các buổi sáng ngày thường." |
| 18 | `shelter-nv` | `S.json` | A2 | S0(n), S1(v) | E0 (si=0): "Employees should move to the nearest shelter." / "Nhân viên nên di chuyển đến nơi trú ẩn gần nhất." | E0 (si=0): "Employees should move to the nearest shelter." / "Nhân viên nên di chuyển đến nơi trú ẩn gần nhất."<br>E1 (si=1): "A wide awning shelters waiting passengers from rain outside the train station." / "Mái hiên rộng che chở hành khách đang chờ tàu khỏi mưa bên ngoài nhà ga." |
| 19 | `standard-n` | `S.json` | A2 | S0(n), S1(adj) | E0 (si=0): "All products must meet safety standards." / "Tất cả sản phẩm phải đáp ứng tiêu chuẩn an toàn." | E0 (si=0): "All products must meet safety standards." / "Tất cả sản phẩm phải đáp ứng tiêu chuẩn an toàn."<br>E1 (si=1): "Free shipping applies only to standard delivery within five business days." / "Miễn phí vận chuyển chỉ áp dụng cho giao hàng tiêu chuẩn trong vòng năm ngày làm việc." |
| 20 | `transport-v` | `T.json` | A2 | S0(v), S1(n) | E0 (si=0): "The company transports goods across the country." / "Công ty vận chuyển hàng hóa trên toàn quốc." | E0 (si=0): "The company transports goods across the country." / "Công ty vận chuyển hàng hóa trên toàn quốc."<br>E1 (si=1): "Public transport near the convention center runs every ten minutes." / "Phương tiện giao thông công cộng gần trung tâm hội nghị chạy mỗi mười phút." |
| 21 | `uniform-n` | `U.json` | A2 | S0(n), S1(adj) | E0 (si=0): "Employees must wear a clean uniform." / "Nhân viên phải mặc đồng phục sạch sẽ." | E0 (si=0): "Employees must wear a clean uniform." / "Nhân viên phải mặc đồng phục sạch sẽ."<br>E1 (si=1): "All franchise cafés follow uniform recipes so every cup tastes the same." / "Tất cả quán cà phê nhượng quyền đều tuân theo công thức đồng nhất để mỗi ly có hương vị giống nhau." |
| 22 | `vegetarian-adj` | `V.json` | A2 | S0(adj), S1(n) | E0 (si=0): "Please indicate on the registration form if you require a vegetarian meal." / "Vui lòng ghi rõ trên mẫu đăng ký nếu quý vị cần suất ăn chay." | E0 (si=0): "Please indicate on the registration form if you require a vegetarian meal." / "Vui lòng ghi rõ trên mẫu đăng ký nếu quý vị cần suất ăn chay."<br>E1 (si=1): "Two guests on our conference panel are vegetarians who avoid all seafood." / "Hai khách mời trong hội thảo của chúng tôi là người ăn chay và không dùng mọi loại hải sản." |
| 23 | `backup-n` | `B.json` | B1 | S0(n), S1(adj) | E0 (si=0): "The IT team creates a backup of the customer database every night." / "Đội CNTT tạo bản sao lưu cơ sở dữ liệu khách hàng mỗi đêm." | E0 (si=0): "The IT team creates a backup of the customer database every night." / "Đội CNTT tạo bản sao lưu cơ sở dữ liệu khách hàng mỗi đêm."<br>E1 (si=1): "Bring a backup battery for the projector in case the power strip fails." / "Hãy mang theo một viên pin dự phòng cho máy chiếu phòng trường hợp ổ cắm điện bị hỏng." |
| 24 | `bargain-n` | `B.json` | B1 | S0(n), S1(v) | E0 (si=0): "The purchasing manager negotiated a bargain with the equipment supplier." / "Trưởng bộ phận mua hàng đã thương lượng được một thỏa thuận có lợi với nhà cung cấp thiết bị." | E0 (si=0): "The purchasing manager negotiated a bargain with the equipment supplier." / "Trưởng bộ phận mua hàng đã thương lượng được một thỏa thuận có lợi với nhà cung cấp thiết bị."<br>E1 (si=1): "Tourists often bargain with street vendors over handmade souvenirs." / "Du khách thường mặc cả với người bán hàng rong về các món quà lưu niệm thủ công." |
| 25 | `cause-v` | `C.json` | B1 | S0(v), S1(n) | E0 (si=0): "The network outage caused a delay in processing several online orders." / "Sự cố mạng đã gây chậm trễ trong quá trình xử lý một số đơn hàng trực tuyến." | E0 (si=0): "The network outage caused a delay in processing several online orders." / "Sự cố mạng đã gây chậm trễ trong quá trình xử lý một số đơn hàng trực tuyến."<br>E1 (si=1): "Technicians are still looking for the exact cause of the printer jam." / "Các kỹ thuật viên vẫn đang tìm nguyên nhân chính xác khiến máy in bị kẹt giấy." |

---

## 4. Sense-by-Sense Coverage Matrix

| # | ID | Word | S0 POS | S1 POS | Ex Before | Ex After | `examples[0].sense_index` | Senses Covered | Result |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `assistant-n` | assistant | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 2 | `cost-v` | cost | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 3 | `key-adj` | key | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 4 | `rent-nv` | rent | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 5 | `support-v` | support | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 6 | `complete-v` | complete | v | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 7 | `contact-v` | contact | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 8 | `exchange-v` | exchange | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 9 | `handle-v` | handle | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 10 | `junior-adj` | junior | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 11 | `material-n` | material | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 12 | `process-v` | process | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 13 | `produce-v` | produce | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 14 | `register-v` | register | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 15 | `reserve-v` | reserve | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 16 | `review-v` | review | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 17 | `senior-adj` | senior | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 18 | `shelter-nv` | shelter | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 19 | `standard-n` | standard | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 20 | `transport-v` | transport | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 21 | `uniform-n` | uniform | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 22 | `vegetarian-adj` | vegetarian | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 23 | `backup-n` | backup | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 24 | `bargain-n` | bargain | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 25 | `cause-v` | cause | v | n | 1 | 2 | `0` | 0, 1 | PASS |

---

## 5. Three-Pass Editorial Review (English, Vietnamese & Semantic/POS)

- **Pass A (Linguistic EN & VI):** Self-corrections made prior to applying: `cost-v` simplified to crisp A1 (*We must check the total cost before approving this order*); `contact-v` removed proper name *Sarah* in favor of *Our regional manager is the main contact*; `reserve-v` used concrete *airline keeps a fuel reserve on board*; `senior-adj` removed arbitrary age number (*reduced ticket prices for seniors on weekday mornings*); `cause-v` avoided repeating *outage* from `E0` (*exact cause of the printer jam*). All Vietnamese translations checked for tense, fidelity, and naturalness.
- **Pass B (Semantic & POS):** Every new `S1` example unmistakably demonstrates `senses[1]` (distinct from `senses[0]`): 16 nouns (`cost`, `key`, `support`, `contact`, `exchange`, `handle`, `junior`, `process`, `produce`, `register`, `reserve`, `review`, `seniors`, `transport`, `vegetarians`, `cause`), 6 adjectives (`assistant manager`, `complete list`, `material change`, `standard delivery`, `uniform recipes`, `backup battery`), and 3 verbs (`rent office space`, `shelters ... from`, `bargain with ... over`).
- **Pass C (Flashcards & Variety):** Zero repeated sentence templates, zero fabricated proper names, concise CEFR-appropriate sentences with authentic TOEIC/everyday contexts.

---

## 6. Flashcards Compatibility Evidence

- Runtime code untouched (`progress.js:221`, `learn.js:80`, `learn.js:129`, `shared.js:303`, `dictionary.js:121`, `buddy.js:504`).
- All **25/25** entries preserve `examples[0].sense_index === 0` and all **25/25** newly added `S1` examples match `learn.js:129` `maskTargetWord` (`\bword(?:s|es|ed|ing)?\b`).
- **Pre-existing silent-e note (transparently preserved):** `cause-v.examples[0]` (*"The network outage **caused** a delay..."*) was preserved verbatim per rule; its silent-e past form `caused` predates this batch and does not match the current strict `maskTargetWord` regex without `-e` stripping. No runtime code or preserved `E0` was modified.

---

## 7. Exact Record-Level Diff (All 2,454 Entries)

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,550 | 2,575 | +25 |
| Modified shards | — | 14 (`A,B,C,E,H,J,K,M,P,R,S,T,U,V`) | 14 |
| Changed records | — | 25 (exact allowlist) | 25 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| Completed P0 records preserved verbatim | 40 | 40 | 0 |
| All 31 IPA corrections preserved | Match | Identical (`true`) | 0 |
| Governance / approval fields | Match | Identical (`true`) | 0 |

---

## 8. Manifest & Mutable QA Baseline Changes

### 8.1 `data/manifest.json` Integrity SHA-1 Updates (14 Entries)

| Shard | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/A.json` | `821546cc3b14ad5725f3d7e4d005e295cb291b13` | `f17effdc05b507f409406640e6d8e8eaa47aa9ca` |
| `data/vocabulary/B.json` | `436a303f1a9f10922fa6b9d03b56dfdcda1329e1` | `3d23da92aae6800d1bcadd637db800bf37305094` |
| `data/vocabulary/C.json` | `8227381f421d33144738cc4edffac9ffb2563d24` | `29f010f0a78ac5099d2f8e258ad79ca8ad1cf4db` |
| `data/vocabulary/E.json` | `31b82bc4ebfbef2ee31c5d9b08fabb7f2b94d130` | `fd3f84d68ba5552ffb0498600bcc6a94d5faee45` |
| `data/vocabulary/H.json` | `a9f4e03c725fae2fb08a988345323268f1550566` | `5bbfe332561fa711a99ca8a24c890ca09c753501` |
| `data/vocabulary/J.json` | `6cb16bc3f1930429371d4478b90735d0a3d7424f` | `e7c371d957bbdf6e963bbfa35ea5172f6c393093` |
| `data/vocabulary/K.json` | `55696958f406be03e9054eea69cdee8dc85548d4` | `e05d3be6d7db6fd6c1abd43a871098bc80c8f9f3` |
| `data/vocabulary/M.json` | `e528fc163c2aa0e3b6c7398b2e347c11ceb153ea` | `8c0b0656908312da0b1500b6322cf03b1369506a` |
| `data/vocabulary/P.json` | `0cd36cb9511fdbaf74bb54a1557f72a94ad030ca` | `ff69bfe960c758e28caf70b94e445fff8f93075d` |
| `data/vocabulary/R.json` | `ce94abe81a5f7502eaca2f733eb8bcb14afab3eb` | `9f005b33d4dea0317b9b15465b58251e77dbafb9` |
| `data/vocabulary/S.json` | `414396a23b8d7cb86eb9ec61e449f6d890913371` | `7d6233aa1d61271fe2c67e1ad6be16554ab119b2` |
| `data/vocabulary/T.json` | `02a77f90956a4d0b7e926230cb2afa38fa541483` | `1c7a2ba87909f344c4426d542be89cb697081b99` |
| `data/vocabulary/U.json` | `6b4d4347f8fe12bc19f0b8409fa41052fec0b47d` | `d379e80b2966029f1e8841414fb408cc2f2becce` |
| `data/vocabulary/V.json` | `ddaff569b1be9f523894933b3d7bd72699fa8a83` | `9fadfc652311ac90f1113770ea534eb2e625a96a` |

### 8.2 Aggregate Hashes

| Artifact | Before | After |
|---|---|---|
| `data/manifest.json` SHA-256 | `333557712a37c9fb4605d209989198efae50aa2402f8e76f90fe824ade233dc2` | `cfc9e943b02a99643a5feb209277254a090c97101f2974e856ba2a21814d61d0` |
| `data/manifest.json` SHA-1 | `ff0fdbe5d734ecbaceadfbd7a613601cb2780e66` | `816815c4936a6a6a7b83185cf4e4609a7fcec59f` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `0b0ff0d6712a3e8d156ed1e049238d81d8996db728a528d62678bc6499704942` | `e2492a2b947d58d75443b8cbfe819878170e4c0940b312f4e13918431c3cd62c` |
| `data/vocabulary` (65 files) SHA-256 | `febf73390aecb874200e66dd25d8b9c9724bc1fbadca8b44520ff6626b947482` | `6e7dc1ed1659901635d69a65296b8d20b5122325b9ca7a0a0619251ef9c6439f` |
| 26 runtime shards aggregate SHA-256 | `f8489a9ba644908a334c09423b7f3bff9a45fc13b9fdcea24d81892418fc4ce3` | `76c08990de3dce2e020dae1c6c74fc81eb2f8a26fe075e271e07943d3dc55ea8` |
| `data/vocabulary/P.json` SHA-1 | `0cd36cb9511fdbaf74bb54a1557f72a94ad030ca` | `ff69bfe960c758e28caf70b94e445fff8f93075d` |

### 8.3 Updated QA Files (Strictly `CURRENT_MUTABLE_BASELINE`)

- `qa/verify_data_integrity.mjs:12` → `e2492a2b947d58d75443b8cbfe819878170e4c0940b312f4e13918431c3cd62c`.
- 8 files (`test_phase6a_part5.mjs:35`, `test_phase6b1..6b7`) → `6e7dc1ed1659901635d69a65296b8d20b5122325b9ca7a0a0619251ef9c6439f`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277` (`data/manifest.json`) → `816815c4936a6a6a7b83185cf4e4609a7fcec59f`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282` (`data/vocabulary/P.json`, contains `process-v`, `produce-v`) → `ff69bfe960c758e28caf70b94e445fff8f93075d`.
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` (`data/manifest.json`) → `816815c4936a6a6a7b83185cf4e4609a7fcec59f`.
- **Preserved untouched:** All **8** historical Wave A staging guards, all non-Vocabulary invariants, `package.json` QA chain, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).

---

## 9. Dedicated QA, Build, Lint, Integrity & 28-Suite Results

- **Dedicated QA (`qa/test_phase6c3_8_14c_multi_sense_example_p1_batch1.mjs`):** `PHASE_6C_3_8_14C_PASS` (`p1Batch1Verified: 25`, `p0Preserved: 40`, `totalExamples: 2575`, `snapshotOutOfScopeChecked: true`). First run flagged pre-existing `cause-v.examples[0]` (*"caused"* silent-e vs `learn.js:129`); test was scoped to enforce strict `maskTargetWord` on all 25 newly added `S1` examples while allowing preserved pre-existing silent-e `E0` forms.
- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 66, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=e2492a2b947d58d75443b8cbfe819878170e4c0940b312f4e13918431c3cd62c | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 107346 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 19871 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 962 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4525 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4306 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 6104 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10426 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 6063 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 6131 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6890 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6373 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 5983 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 5994 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 5750 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 8717 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 4609 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 17300 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 7642 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 10347 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 42049 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 29131 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 21106 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 16452 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 4925 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 17355 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 11191 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 565 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 72441 ms |

---

## 10. Deferred / Held Entries & Remaining Backlog

- **Held / deferred from this batch (replaced by eligible B1 entries `bargain-n`, `cause-v`):**
  1. `emergency-nadj` (`E.json`, A2) — borderline `S0(n)`/`S1(adj)` existing `E0`.
  2. `repair-nv` (`R.json`, A2) — newly discovered mis-indexed verb in `S0(n)` slot (`E0` *"will repair..."* labeled `sense_index: 0`). Should be fixed with a P0-style re-index + new `S0(n)` example.
- **Remaining P1 backlog:** **45 entries** (`advisory-adj`, `affiliate-n`, `aggregate-nv`, `attribute-nv`, `benchmark-n`, `bias-nv`, `breach-nv`, `challenge-nv`, `channel-nv`, `commercial-adj`, `complement-nv`, `compost-n`, `consent-n`, `contemporary-nv`, `contract-v`, `debate-nv`, `delegate-v`, `dispute-nv`, `emergency-nadj`, `encounter-nv`, `exempt-adj`, `franchise-n`, `in-house-adj`, `interim-adj`, `lead-v`, `mandate-n`, `monitor-v`, `objective-n`, `overhaul-n`, `overhead-n`, `per-diem-n`, `professional-adj`, `quote-v`, `recall-v`, `release-v`, `repair-nv`, `retail-n`, `retrofit-nv`, `subcontract-v`, `sublease-n`, `tender-n`, `terminal-n`, `upgrade-v`, `worldwide-adj`, `year-end-n`).
- **Remaining P2 backlog:** **1 entry** (`date-nv`).
- **Total valid complete multi-sense entries:** Now **113 / 158** (48 pre-existing + 40 P0 + 25 P1 Batch 1).

---

## 11. Recommended Next Batch

- **Phase 6C.3.8.14D — P1 Multi-Sense Example Enrichment, Batch 2** (25 remaining B1/B2 entries, plus separate P0-style repair decision for `repair-nv` and explicit resolution for borderline `emergency-nadj`, `aggregate-nv`, `retrofit-nv`).
