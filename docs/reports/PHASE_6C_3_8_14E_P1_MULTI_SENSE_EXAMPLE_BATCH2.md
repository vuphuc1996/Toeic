# PHASE 6C.3.8.14E — P1 MULTI-SENSE EXAMPLE ENRICHMENT, BATCH 2

**Mode:** AUTONOMOUS, CONTROLLED VOCABULARY CONTENT IMPLEMENTATION  
**Date:** 2026-12-30  
**Source References:** `PHASE_6C_3_8_14_VOCAB_MULTI_SENSE_EXAMPLE_COVERAGE_PLAN.md`, `PHASE_6C_3_8_14C_P1_MULTI_SENSE_EXAMPLE_BATCH1.md`, `PHASE_6C_3_8_14D_DEFERRED_MULTI_SENSE_EDGE_CASES.md`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Enriched **25 eligible P1 multi-sense Vocabulary entries** (**all 15 remaining B1** + **10 high-frequency TOEIC B2**) across **16 runtime shards** (`A, B, C, D, E, I, L, M, O, P, Q, R, T, U, W, Y`), preserving every existing `S0` example verbatim at `examples[0]` (`sense_index: 0`) and appending an unambiguous `S1` example at `examples[1]` (`sense_index: 1`).
- **Backlog reconciliation (pre-edit):** Confirmed **43** remaining P1 entries (`15 B1 + 23 B2 + 5 C1`) after excluding `40` completed P0 repairs (14A/14B), `25` Batch 1 P1 enrichments (14C), `2` repaired deferred edge cases (`repair-nv`, `emergency-nadj` in 14D), and `1` P2 case (`date-nv`).
- **Newly discovered defect held & deferred:** Inspection of all 23 B2 candidates revealed **`complement-nv`** (`C.json`, B2) has a mis-indexed verb example (*"The two services complement each other."*) assigned to `sense_index: 0` when `senses[0]` is `n` and `senses[1]` is `v`. Held from this pure-additive Batch 2 for a dedicated P0-style re-index + `S0(n)` repair.
- **Immutability:** Zero changes to any non-`examples` field, zero changes to `E0`, all **40/40** P0 repairs, **25/25** P1 Batch 1, **2/2** 14D edge cases, **31/31** IPA fixes, and governance/approval fields preserved byte-for-byte.
- **Verification:** Dedicated QA `PASS` (`PHASE_6C_3_8_14E_PASS`), `npm run build` `PASS`, `npm run lint` `PASS` (`0` errors, `0` warnings), `verify_data_integrity.mjs` `PASS` (`92` files, `91/91` manifest matches), and **28/28** existing QA suites `PASS` on the first run with **0** retries.

---

## 2. Exact 25-ID Allowlist (Batch 2)

- **15 B1 entries:** `challenge-nv`, `commercial-adj`, `contract-v`, `encounter-nv`, `lead-v`, `monitor-v`, `objective-n`, `professional-adj`, `quote-v`, `release-v`, `retail-n`, `terminal-n`, `upgrade-v`, `worldwide-adj`, `year-end-n`.
- **10 high-frequency TOEIC B2 entries:** `advisory-adj`, `affiliate-n`, `benchmark-n`, `channel-nv`, `delegate-v`, `dispute-nv`, `exempt-adj`, `in-house-adj`, `overhead-n`, `recall-v`.
- **Held / Excluded:** All 40 P0 IDs, 25 P1 Batch 1 IDs, 2 14D edge cases (`repair-nv`, `emergency-nadj`), `date-nv` (P2), newly flagged mis-indexed `complement-nv` (B2), and remaining 17 clean B2/C1 P1 entries.

---

## 3. Before / After Examples for All 25 Modified Records

| # | ID | Shard | CEFR | Senses | Before (`examples`) | After (`examples`) |
|---|---|---|---|---|---|---|
| 1 | `challenge-nv` | `C.json` | B1 | S0(n), S1(v) | E0 (si=0): "Meeting the new deadline will be a significant challenge." / "Việc đáp ứng thời hạn mới sẽ là một thách thức đáng kể." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Several board members plan to challenge the auditor's expense calculation during Friday's review." / "Một số thành viên hội đồng quản trị dự định đặt nghi vấn về phép tính chi phí của kiểm toán viên trong buổi rà soát vào thứ Sáu." |
| 2 | `commercial-adj` | `C.json` | B1 | S0(adj), S1(n) | E0 (si=0): "The company signed a commercial agreement." / "Công ty đã ký một thỏa thuận thương mại." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Our marketing agency filmed a thirty-second commercial for the evening television broadcast." / "Công ty tiếp thị của chúng tôi đã quay một đoạn quảng cáo dài ba mươi giây để phát sóng truyền hình buổi tối." |
| 3 | `contract-v` | `C.json` | B1 | S0(v), S1(n) | E0 (si=0): "The two companies plan to contract a local firm to maintain their office equipment." / "Hai công ty dự định ký hợp đồng với một doanh nghiệp địa phương để bảo trì thiết bị văn phòng." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Both parties signed a three-year service contract covering quarterly software security updates." / "Hai bên đã ký một hợp đồng dịch vụ ba năm bao gồm các bản cập nhật bảo mật phần mềm hằng quý." |
| 4 | `encounter-nv` | `E.json` | B1 | S0(v), S1(n) | E0 (si=0): "Applicants may encounter technical problems during registration." / "Ứng viên có thể gặp sự cố kỹ thuật trong quá trình đăng ký." | E0 (si=0): preserved verbatim<br>E1 (si=1): "A brief encounter with the logistics director in the lobby led to an immediate shipping solution." / "Một cuộc gặp gỡ tình cờ ngắn ngủi với giám đốc hậu cần ở sảnh đã mang lại giải pháp giao hàng ngay lập tức." |
| 5 | `lead-v` | `L.json` | B1 | S0(v), S1(n) | E0 (si=0): "She will lead the customer service team." / "Cô ấy sẽ dẫn dắt đội chăm sóc khách hàng." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Our company gained an early lead in renewable office equipment sales across Europe." / "Công ty chúng tôi đã giành được vị trí dẫn đầu từ sớm về doanh số thiết bị văn phòng tái tạo tại châu Âu." |
| 6 | `monitor-v` | `M.json` | B1 | S0(v), S1(n) | E0 (si=0): "We monitor delivery progress online." / "Chúng tôi theo dõi tiến độ giao hàng trực tuyến." | E0 (si=0): preserved verbatim<br>E1 (si=1): "IT staff replaced every flickering desktop monitor in the accounting office over the weekend." / "Nhân viên CNTT đã thay thế toàn bộ màn hình máy tính để bàn bị nhấp nháy tại phòng kế toán vào cuối tuần." |
| 7 | `objective-n` | `O.json` | B1 | S0(n), S1(adj) | E0 (si=0): "The objective is to reduce processing time." / "Mục tiêu là giảm thời gian xử lý." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Managers must provide an objective evaluation based strictly on measurable quarterly results." / "Các quản lý phải đưa ra đánh giá khách quan dựa hoàn toàn trên kết quả hằng quý có thể đo lường được." |
| 8 | `professional-adj` | `P.json` | B1 | S0(adj), S1(n) | E0 (si=0): "Please maintain a professional attitude with clients." / "Vui lòng giữ thái độ chuyên nghiệp với khách hàng." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The annual tax seminar attracts hundreds of finance professionals from across the region." / "Hội thảo thuế thường niên thu hút hàng trăm chuyên gia tài chính từ khắp khu vực." |
| 9 | `quote-v` | `Q.json` | B1 | S0(v), S1(n) | E0 (si=0): "Please quote the price for one hundred units." / "Vui lòng báo giá cho 100 đơn vị." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Purchasing must collect at least three written quotes before selecting a printing vendor." / "Bộ phận mua hàng phải thu thập ít nhất ba bảng báo giá bằng văn bản trước khi chọn nhà cung cấp dịch vụ in ấn." |
| 10 | `release-v` | `R.json` | B1 | S0(v), S1(n) | E0 (si=0): "The software update will be released next week." / "Bản cập nhật phần mềm sẽ được phát hành tuần tới." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The communications department issued an official press release announcing the new warehouse opening." / "Phòng truyền thông đã phát hành thông cáo báo chí chính thức công bố việc khai trương kho hàng mới." |
| 11 | `retail-n` | `R.json` | B1 | S0(n), S1(adj) | E0 (si=0): "The company operates in the retail sector." / "Công ty hoạt động trong lĩnh vực bán lẻ." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Shoppers can buy replacement printer cartridges at the suggested retail price in any branch." / "Khách mua hàng có thể mua hộp mực máy in thay thế với mức giá bán lẻ đề xuất tại bất kỳ chi nhánh nào." |
| 12 | `terminal-n` | `T.json` | B1 | S0(n), S1(adj) | E0 (si=0): "Passengers should proceed to Terminal 2." / "Hành khách nên di chuyển đến Nhà ga số 2." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Freight trains complete safety inspections at the terminal station before unloading cargo." / "Các đoàn tàu chở hàng hoàn tất kiểm tra an toàn tại ga đầu cuối trước khi dỡ hàng hóa." |
| 13 | `upgrade-v` | `U.json` | B1 | S0(v), S1(n) | E0 (si=0): "The company plans to upgrade its network." / "Công ty dự định nâng cấp mạng lưới." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Frequent flyers receive a complimentary seat upgrade when business-class cabins remain open." / "Khách hàng bay thường xuyên nhận được một lần nâng hạng ghế miễn phí khi khoang thương gia vẫn còn chỗ trống." |
| 14 | `worldwide-adj` | `W.json` | B1 | S0(adj), S1(adv) | E0 (si=0): "The company has a worldwide distribution network supported by regional partners." / "Công ty có mạng lưới phân phối trên toàn thế giới với sự hỗ trợ của các đối tác khu vực." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Our courier division delivers priority medical packages worldwide within seventy-two hours." / "Bộ phận chuyển phát nhanh của chúng tôi giao các kiện hàng y tế ưu tiên trên khắp thế giới trong vòng bảy mươi hai giờ." |
| 15 | `year-end-n` | `Y.json` | B1 | S0(n), S1(adj) | E0 (si=0): "All outstanding invoices must be settled before the year-end." / "Tất cả hóa đơn còn tồn phải được thanh toán trước cuối năm." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Human resources distributes year-end performance bonuses during the third week of December." / "Bộ phận nhân sự chi trả tiền thưởng hiệu suất dịp cuối năm vào tuần thứ ba của tháng Mười Hai." |
| 16 | `advisory-adj` | `A.json` | B2 | S0(adj), S1(n) | E0 (si=0): "The bank issued an advisory notice about the change in fees." / "Ngân hàng phát hành thông báo tư vấn về thay đổi phí." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The aviation authority posted a weather advisory warning travelers of heavy fog delays." / "Cục hàng không đã đăng thông báo khuyến nghị thời tiết cảnh báo hành khách về sự chậm trễ do sương mù dày đặc." |
| 17 | `affiliate-n` | `A.json` | B2 | S0(n), S1(v) | E0 (si=0): "The regional affiliate will handle customer inquiries." / "Đơn vị liên kết khu vực sẽ xử lý các yêu cầu của khách hàng." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Several independent clinics plan to affiliate with the national hospital network next spring." / "Một số phòng khám độc lập dự định liên kết với mạng lưới bệnh viện quốc gia vào mùa xuân tới." |
| 18 | `benchmark-n` | `B.json` | B2 | S0(n), S1(v) | E0 (si=0): "The team uses industry benchmarks to evaluate service quality." / "Nhóm sử dụng chuẩn ngành để đánh giá chất lượng dịch vụ." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Finance analysts benchmark our shipping expenses against top regional competitors every quarter." / "Các chuyên viên phân tích tài chính đối chuẩn chi phí vận chuyển của chúng tôi với các đối thủ hàng đầu trong khu vực mỗi quý." |
| 19 | `channel-nv` | `C.json` | B2 | S0(n), S1(v) | E0 (si=0): "Customers can contact support through several channels." / "Khách hàng có thể liên hệ bộ phận hỗ trợ qua nhiều kênh." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The board voted to channel surplus revenue into warehouse automation this year." / "Hội đồng quản trị đã biểu quyết phân bổ doanh thu thặng dư vào tự động hóa kho hàng trong năm nay." |
| 20 | `delegate-v` | `D.json` | B2 | S0(v), S1(n) | E0 (si=0): "The director decided to delegate routine approvals to the regional managers." / "Giám đốc quyết định ủy quyền phê duyệt công việc thường lệ cho các quản lý khu vực." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Each national branch sent two senior delegates to attend the annual trade convention." / "Mỗi chi nhánh quốc gia đã cử hai đại biểu cấp cao tham dự hội nghị thương mại thường niên." |
| 21 | `dispute-nv` | `D.json` | B2 | S0(n), S1(v) | E0 (si=0): "The two companies agreed to discuss the delivery dispute before taking further legal action." / "Hai công ty đồng ý thảo luận tranh chấp giao hàng trước khi tiến hành các biện pháp pháp lý tiếp theo." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Clients may dispute an incorrect billing charge within thirty days of the statement date." / "Khách hàng có thể phản đối một khoản phí tính sai trên hóa đơn trong vòng ba mươi ngày kể từ ngày sao kê." |
| 22 | `exempt-adj` | `E.json` | B2 | S0(adj), S1(v) | E0 (si=0): "Small businesses may be exempt from the annual registration fee." / "Các doanh nghiệp nhỏ có thể được miễn lệ phí đăng ký hằng năm." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The revised policy will exempt part-time interns from paying monthly parking permit fees." / "Chính sách sửa đổi sẽ miễn trừ cho thực tập sinh bán thời gian khỏi việc đóng phí giấy phép đỗ xe hằng tháng." |
| 23 | `in-house-adj` | `I.json` | B2 | S0(adj), S1(adv) | E0 (si=0): "The company provides in-house training for new supervisors." / "Công ty tổ chức đào tạo nội bộ cho các giám sát viên mới." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Our legal department drafts all standard supplier agreements in-house rather than hiring outside counsel." / "Phòng pháp chế của chúng tôi tự soạn thảo toàn bộ hợp đồng nhà cung cấp tiêu chuẩn tại nội bộ công ty thay vì thuê luật sư bên ngoài." |
| 24 | `overhead-n` | `O.json` | B2 | S0(n), S1(adj) | E0 (si=0): "The new system is expected to lower administrative overhead." / "Hệ thống mới dự kiến giảm chi phí quản lý chung." | E0 (si=0): preserved verbatim<br>E1 (si=1): "Passengers must store small carry-on bags inside the overhead compartment before departure." / "Hành khách phải cất túi xách tay nhỏ vào trong khoang hành lý phía trên đầu trước khi khởi hành." |
| 25 | `recall-v` | `R.json` | B2 | S0(v), S1(n) | E0 (si=0): "The manufacturer decided to recall 5,000 heaters after a wiring defect was found." / "Nhà sản xuất quyết định thu hồi 5.000 máy sưởi sau khi phát hiện lỗi dây điện." | E0 (si=0): preserved verbatim<br>E1 (si=1): "The automaker announced a voluntary safety recall affecting twelve thousand delivery vans." / "Hãng sản xuất ô tô đã công bố một đợt thu hồi an toàn tự nguyện ảnh hưởng đến mười hai nghìn xe tải giao hàng." |

---

## 4. Sense-by-Sense Coverage Matrix

| # | ID | Word | S0 POS | S1 POS | Ex Before | Ex After | `examples[0].sense_index` | Senses Covered | Result |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `challenge-nv` | challenge | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 2 | `commercial-adj` | commercial | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 3 | `contract-v` | contract | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 4 | `encounter-nv` | encounter | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 5 | `lead-v` | lead | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 6 | `monitor-v` | monitor | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 7 | `objective-n` | objective | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 8 | `professional-adj` | professional | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 9 | `quote-v` | quote | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 10 | `release-v` | release | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 11 | `retail-n` | retail | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 12 | `terminal-n` | terminal | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 13 | `upgrade-v` | upgrade | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 14 | `worldwide-adj` | worldwide | adj | adv | 1 | 2 | `0` | 0, 1 | PASS |
| 15 | `year-end-n` | year-end | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 16 | `advisory-adj` | advisory | adj | n | 1 | 2 | `0` | 0, 1 | PASS |
| 17 | `affiliate-n` | affiliate | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 18 | `benchmark-n` | benchmark | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 19 | `channel-nv` | channel | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 20 | `delegate-v` | delegate | v | n | 1 | 2 | `0` | 0, 1 | PASS |
| 21 | `dispute-nv` | dispute | n | v | 1 | 2 | `0` | 0, 1 | PASS |
| 22 | `exempt-adj` | exempt | adj | v | 1 | 2 | `0` | 0, 1 | PASS |
| 23 | `in-house-adj` | in-house | adj | adv | 1 | 2 | `0` | 0, 1 | PASS |
| 24 | `overhead-n` | overhead | n | adj | 1 | 2 | `0` | 0, 1 | PASS |
| 25 | `recall-v` | recall | v | n | 1 | 2 | `0` | 0, 1 | PASS |

---

## 5. Three-Pass Editorial Review (English, Vietnamese & Semantic/POS)

- **Pass A (Linguistic EN & VI):** Verified every new EN sentence avoids repeating its own `E0` object/noun phrase (`contract-v` uses software security updates instead of office equipment; `release-v` uses press release instead of software update; `upgrade-v` uses complimentary seat upgrade instead of network; `advisory-adj` uses weather advisory instead of fee notice). Checked VI phrasing against `senses[1].meaning_vi` (`đặt nghi vấn`, `đối chuẩn`, `phản đối`, `miễn trừ`, `tại nội bộ công ty`, `phía trên đầu`, `đợt thu hồi`).
- **Pass B (Semantic & POS):** Every `S1` addition unambiguously proves its exact secondary POS: `11` nouns (`commercial`, `contract`, `encounter`, `lead`, `monitor`, `professionals`, `quotes`, `release`, `upgrade`, `advisory`, `delegates`, `recall` — actually `12` nouns!), `4` adjectives (`objective evaluation`, `retail price`, `terminal station`, `year-end bonuses`, `overhead compartment` — `5` adjectives), `6` verbs (`to challenge`, `to affiliate with`, `benchmark ... against`, `to channel ... into`, `may dispute`, `will exempt`), and `2` adverbs (`delivers ... worldwide`, `drafts ... in-house`).
- **Pass C (Flashcards & Variety):** Zero repeated sentence templates, zero invented proper names, authentic TOEIC aviation/retail/finance/legal/HR scenarios.

---

## 6. Flashcards Compatibility Evidence

- Runtime code untouched (`assets/js/modules/learn.js:80,129`, `progress.js:221`, `shared.js:303`, `dictionary.js:121`, `buddy.js:504`).
- All **25/25** Batch 2 records keep `examples[0].sense_index === 0` verbatim and all **25/25** new `S1` examples match strict `maskTargetWord` (`\bword(?:s|es|ed|ing)?\b`) with zero silent-e mismatches.
- Pre-existing silent-e `E0` on `release-v` (*"released"*) and `cause-v` (*"caused"*) remain transparently preserved verbatim.

---

## 7. Exact Record-Level Diff (All 2,454 Entries)

| Metric | Before | After | Delta |
|---|---|---|---|
| Total Vocabulary records | 2,454 | 2,454 | 0 |
| Unique Vocabulary IDs | 2,454 | 2,454 | 0 |
| Total senses | 2,619 | 2,619 | 0 |
| Total examples | 2,577 | 2,602 | +25 |
| Modified shards | — | 16 (`A,B,C,D,E,I,L,M,O,P,Q,R,T,U,W,Y`) | 16 |
| Changed records | — | 25 (exact allowlist) | 25 |
| Out-of-scope record changes | — | 0 | 0 |
| Non-`examples` field changes | — | 0 | 0 |
| Completed P0 repairs preserved verbatim | 40 | 40 | 0 |
| Completed P1 Batch 1 entries preserved verbatim | 25 | 25 | 0 |
| Completed 14D edge cases preserved verbatim | 2 | 2 | 0 |
| All 31 IPA corrections preserved | Match | Identical (`true`) | 0 |
| Governance / approval fields | Match | Identical (`true`) | 0 |

---

## 8. Manifest & Mutable QA Baseline Changes

### 8.1 `data/manifest.json` Integrity SHA-1 Updates (16 Entries)

| Shard | Old SHA-1 | New SHA-1 |
|---|---|---|
| `data/vocabulary/A.json` | `f17effdc05b507f409406640e6d8e8eaa47aa9ca` | `ea9e4d671d6708601cf03342be966f2aea2f01ff` |
| `data/vocabulary/B.json` | `3d23da92aae6800d1bcadd637db800bf37305094` | `14c057368c3cae698c691e36e16d141dc17d8829` |
| `data/vocabulary/C.json` | `29f010f0a78ac5099d2f8e258ad79ca8ad1cf4db` | `77e714d057d1f46287660b04527ef877ba1961d8` |
| `data/vocabulary/D.json` | `41b3eeafd0d5d34e71ef1fdd36db3f93a8b5bcc1` | `08effbd603bf600670e8dd6fe4fbce86ad04c551` |
| `data/vocabulary/E.json` | `a668718db7637a51fb2d60b42cda0c26c5ee2246` | `7f72064c79b80ff0e2dc76e366d1327d807eabb5` |
| `data/vocabulary/I.json` | `fdaae79dddfbeb650deb8df548b7874aa7202c28` | `7a0df68e2dee991a9e9ecca07ca451c414f0c433` |
| `data/vocabulary/L.json` | `49d519f83b64827c5dd446f12c0b40490342e7bd` | `f0f001cf9d0e098eea5409fed1e3fec8617d5ca2` |
| `data/vocabulary/M.json` | `8c0b0656908312da0b1500b6322cf03b1369506a` | `f05d6d865e6e1ce716ef8c18cfed9a665bdacfa1` |
| `data/vocabulary/O.json` | `8ea2a300cb1d14c5b6879c3955db8549b8b97d94` | `9645337b0040a37cabf84c07cba03533a7e254f9` |
| `data/vocabulary/P.json` | `ff69bfe960c758e28caf70b94e445fff8f93075d` | `56b7b79e4bf699e4dada0b0c89fea10fadd076ad` |
| `data/vocabulary/Q.json` | `748d6a1d2a56a3aa02d86236804cb169f95d5f3f` | `8e71b95eeae8af49bc9154bb57ed7e0a783cf637` |
| `data/vocabulary/R.json` | `e241277080a7b3d6ec94dfec74ac383dcea55ec3` | `7e3133d289b6ef041704059bf3198332b99e6020` |
| `data/vocabulary/T.json` | `1c7a2ba87909f344c4426d542be89cb697081b99` | `58722ad2c8224b07ed7774261b4e1ab2559c6903` |
| `data/vocabulary/U.json` | `d379e80b2966029f1e8841414fb408cc2f2becce` | `d7f5ee56a7f8a5c8ac0184ec917984c47cd4a784` |
| `data/vocabulary/W.json` | `e6cf31692c1b1109eb9177df7590cb2511ceebd5` | `b392aaa542b2d7e1da7597a356d7423638d0df39` |
| `data/vocabulary/Y.json` | `7972cdcfb4408df8cb9fe8c80e256ecfbdd40855` | `5cc9de6c921e8b353e22f98d3d27e860eb9cf7cc` |

### 8.2 Aggregate Hashes

| Artifact | Before | After |
|---|---|---|
| `data/manifest.json` SHA-256 | `b2c0ff46bc48efb51c03b0d6c8c246c37f11f17136389828fba1e4d9bf8cc55d` | `f3ce2470a009ddd940fa9ab5a060e7bfc897d02493abd849c2e38078728241ad` |
| `data/manifest.json` SHA-1 | `b898d1754547aaf0223809c75063f589263d77a3` | `26b5d5d8b37293e9334f4f92719e1509d8a576b9` |
| `data/**` (92 files) `EXPECTED_DATA_TREE_SHA256` | `70d875b56528d1bf68a263df8e37925729964c9ec36d7f5ee8a607b1c34368fb` | `25c74d3a112d62e1c60bce9b1f07fd4bbfbe3fb9e7f9b02ce588b074991b7c60` |
| `data/vocabulary` (65 files) SHA-256 | `0d69f2b03d7e8634e0b8243153da38feeabf5f8d9f8adcb08d37a73386194180` | `026bb9bb1cca25fa1c4fabd76530191cec4eadc29e6a494b46bec530b9faf8fd` |
| 26 runtime shards aggregate SHA-256 | `66f5fa20eaeef3b3d12438ced9bebfb5b79c69fdcddb27ec73d67963298edb06` | `db4c6118f2f3d8685e1f864ba852e27193b86ab1fa4250c9dbbba6a6a5142bbd` |
| `data/vocabulary/P.json` SHA-1 | `ff69bfe960c758e28caf70b94e445fff8f93075d` | `56b7b79e4bf699e4dada0b0c89fea10fadd076ad` |

### 8.3 Updated QA Files (Strictly `CURRENT_MUTABLE_BASELINE`)

- `qa/verify_data_integrity.mjs:12` → `25c74d3a112d62e1c60bce9b1f07fd4bbfbe3fb9e7f9b02ce588b074991b7c60`.
- 8 files (`test_phase6a_part5.mjs:35`, `test_phase6b1..6b7`) → `026bb9bb1cca25fa1c4fabd76530191cec4eadc29e6a494b46bec530b9faf8fd`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:277` (`data/manifest.json`) → `26b5d5d8b37293e9334f4f92719e1509d8a576b9`.
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282` (`data/vocabulary/P.json`, contains `professional-adj`) → `56b7b79e4bf699e4dada0b0c89fea10fadd076ad`.
- `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs:219` (`data/manifest.json`) → `26b5d5d8b37293e9334f4f92719e1509d8a576b9`.
- **Preserved untouched:** All **8** historical Wave A staging guards, all non-Vocabulary dataset invariants, `package.json` QA order/count, and `sw.js` (`r27`, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453`).

---

## 9. Dedicated QA, Build, Lint, Integrity & 28-Suite Results

- **Dedicated QA (`qa/test_phase6c3_8_14e_multi_sense_example_p1_batch2.mjs`):** `PHASE_6C_3_8_14E_PASS` (`p1Batch2Verified: 25`, `p1Batch1Preserved: 25`, `deferredEdgeCasesPreserved: 2`, `p0Preserved: 40`, `totalExamples: 2602`, `snapshotOutOfScopeChecked: true`).
- **Build (`npm run build` / `compile_applet`):** PASS
- **Lint (`npm run lint` / `lint_applet`):** PASS (`runtimeFilesChecked: 25, qaFilesChecked: 68, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **Data integrity (`node qa/verify_data_integrity.mjs`):** PASS (`DATA: count=92 sha256=25c74d3a112d62e1c60bce9b1f07fd4bbfbe3fb9e7f9b02ce588b074991b7c60 | MANIFEST: entries=91 matches=91 self_excluded=true | AUDIO: count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`)
- **Existing QA suites:** **28/28 PASS** (0 failures, 0 retries):

| # | Suite Command | Result | Duration |
|---|---|---|---|
| 1 | `node qa/run_qa.mjs` | PASS | 109294 ms |
| 2 | `node qa/test_phase6c2a_listening_p0.mjs` | PASS | 20833 ms |
| 3 | `node qa/test_grammar_shuffle_explanations.mjs` | PASS | 1083 ms |
| 4 | `node qa/test_phase4a_grammar_srs.mjs` | PASS | 4697 ms |
| 5 | `node qa/test_phase4b_grammar_expansion.mjs` | PASS | 4369 ms |
| 6 | `node qa/test_phase5_vocabulary.mjs` | PASS | 6184 ms |
| 7 | `node qa/test_phase6a_part5.mjs` | PASS | 10348 ms |
| 8 | `node qa/test_phase6b1_reading_pilot.mjs` | PASS | 5991 ms |
| 9 | `node qa/test_phase6b2_reading_batch1.mjs` | PASS | 6004 ms |
| 10 | `node qa/test_phase6b3_reading_batch2.mjs` | PASS | 6653 ms |
| 11 | `node qa/test_phase6b4_reading_batch3.mjs` | PASS | 6446 ms |
| 12 | `node qa/test_phase6b5_reading_batch4.mjs` | PASS | 6510 ms |
| 13 | `node qa/test_phase6b6_reading_batch5.mjs` | PASS | 6403 ms |
| 14 | `node qa/test_phase6b7_reading_final.mjs` | PASS | 6450 ms |
| 15 | `node qa/test_data_cache_update.mjs` | PASS | 9523 ms |
| 16 | `node qa/test_storage_integrity.mjs` | PASS | 4404 ms |
| 17 | `node qa/test_p0.mjs` | PASS | 16768 ms |
| 18 | `node qa/test_p1a.mjs` | PASS | 7319 ms |
| 19 | `node qa/test_p1b.mjs` | PASS | 11355 ms |
| 20 | `node qa/test_finalization.mjs` | PASS | 42074 ms |
| 21 | `node qa/test_quality_corrections.mjs` | PASS | 28356 ms |
| 22 | `node qa/test_master_task.mjs` | PASS | 20676 ms |
| 23 | `node qa/test_flashcard_learning_flow.mjs` | PASS | 15138 ms |
| 24 | `node qa/test_srs_classification.mjs` | PASS | 5438 ms |
| 25 | `node qa/test_global_loading_and_interaction_lock.mjs` | PASS | 17145 ms |
| 26 | `node qa/test_hardening_phase.mjs` | PASS | 10575 ms |
| 27 | `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | PASS | 579 ms |
| 28 | `node qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | PASS | 72129 ms |

---

## 10. Held / Newly Discovered Defect & Remaining Backlog

- **Held newly discovered P0-like defect (excluded from Batch 2):**
  - `complement-nv` (`C.json`, B2) — `senses[0]` is `n` (*"phần bổ trợ"*), `senses[1]` is `v` (*"bổ sung"*), yet `examples[0]` (*"The two services complement each other."*) demonstrates `v` while labeled `sense_index: 0`. Recommend re-indexing existing example to `sense_index: 1` (`examples[1]`) and adding a clear `S0(n)` example in a targeted repair / Batch 3.
- **Remaining P1 backlog (`18` entries: `13` B2 + `5` C1):**
  - **13 B2:** `attribute-nv`, `bias-nv`, `complement-nv` *(re-index + add S0(n))*, `compost-n`, `consent-n`, `contemporary-nv`, `debate-nv`, `franchise-n`, `interim-adj`, `mandate-n`, `overhaul-n`, `subcontract-v`, `tender-n`.
  - **5 C1:** `aggregate-nv`, `breach-nv`, `per-diem-n`, `retrofit-nv`, `sublease-n`.
- **Remaining P2 backlog (`1` entry):** `date-nv`.
- **Total valid complete multi-sense entries:** Now **140 / 158** (`48` pre-existing + `40` P0 + `25` P1 Batch 1 + `2` 14D edge cases + `25` P1 Batch 2).

---

## 11. Final Status

- `PHASE_6C_3_8_14E_STATUS`: `PASS`
- `LOCAL_GIT_UNAVAILABLE`: `true`
- `GITHUB COMMIT/PUSH`: `NOT PERFORMED`
- `GITHUB ACTIONS`: `NOT RUN`
- `PAGES DEPLOYMENT`: `NOT PERFORMED`
- `LEARNER RELEASE`: `NOT AUTHORIZED`
