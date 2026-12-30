# PHASE 6C.3.8.14 — VOCABULARY MULTI-SENSE EXAMPLE COVERAGE: BATCH PLANNING & EDITORIAL READINESS

**Status:** `PASS`  
**Mode:** STRICT READ-ONLY — NO CONTENT OR RUNTIME MODIFICATION  
**Date:** 2026-12-29  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary

- Audited **all 158 multi-sense entries** (**323 senses** total: `151 × 2-sense` + `7 × 3-sense`) in the current runtime Vocabulary dataset (`data/vocabulary/A.json`–`Z.json`).
- Reconciled the historically reported **109** structural gaps and discovered **1 additional hidden semantic gap** inside the "covered" 49 entries: **`transfer-nv`** has 2 examples, **both** of which are nouns (*"The transfer of funds"* and *"requested a transfer"*), leaving **0 verb examples**!
- **Reconciled gap total:** **`110`** multi-sense entries (`109` with 1 example + `transfer-nv`).
- **Critical P0 discovery:** **`40 / 110`** gap entries (**39** from the 109 + **`transfer-nv`**) have **`WRONG SENSE ASSIGNMENT`** — their `examples[0]` carries `sense_index: 0` pointing to `S0`, while the sentence actually demonstrates `S1`! Because `assets/js/modules/learn.js:80` actively prefers `sense_index === 0` on Flashcards, learners currently see mismatched POS/meaning examples on those 40 high-frequency words (e.g., `increase-v`, `finance-v`, `forecast-v`, `interview-v`, `transfer-nv`, `within-adv`).
- **`70 / 110`** entries are **P1** (valid `S0` example; `S1` uncovered; 3 borderline noun-adjunct cases noted: `aggregate-nv`, `emergency-nadj`, `retrofit-nv`).
- **`1`** covered entry flagged **P2** minor phrasing polish: `date-nv` (`S1` *"lunch date"* in a conference room).
- **`48 / 158`** entries have valid complete sense coverage across all senses (including `date-nv`; **47** strictly clean without P2 note).
- Recommended **First Implementation Batch: `24` confirmed P0 entries** (all A1/A2/B1 high-frequency TOEIC words, including `transfer-nv`).
- **Zero files modified** (except creating this report); all before/after SHA-256 hashes match identically.

---

## 2. Schema Discovery Findings (Code-Verified)

Inspected `data/vocabulary/A.json`–`Z.json`, `assets/js/modules/dictionary.js`, `assets/js/modules/shared.js`, `assets/js/modules/learn.js`, `assets/js/data/progress.js`, `assets/js/ui/buddy.js`, and `qa/test_flashcard_learning_flow.mjs`:

- **Example object schema:** Strictly 3 keys across all **2,510** examples in the entire 2,454-word dataset: `en`, `vi`, `sense_index`. `0` missing/empty `en`; `0` missing/empty `vi`.
- **`sense_index` coverage across dataset:**
  - Single-sense entries: `1,815` examples have `sense_index`, `481` do not.
  - Multi-sense entries (`158`): **100%** of examples carry a numeric `sense_index` (`0` null/missing, `0` out-of-bounds, `0` duplicate `sense_index` within an entry).
- **Runtime rendering behavior (critical for Phase 6C.3.8.15 implementation!):**
  - `assets/js/modules/learn.js:80`: `exList.find(e=>e&&(e.sense_index===0||e.sense_index===undefined))||exList[0]||null` — **actively uses `sense_index === 0`** (covered by `qa/test_flashcard_learning_flow.mjs:147-150`).
  - `assets/js/data/progress.js:221` & `assets/js/ui/buddy.js:504`: always take `examples[0]` in **original array order** (ignoring `sense_index`).
  - `assets/js/modules/shared.js:303`: `(w.examples||[]).slice(0,4)` — displays up to 4 examples in array order (ignores `sense_index`).
  - `assets/js/modules/dictionary.js:121`: `(w.examples||[]).slice(0,3)` — displays up to 3 examples in array order (ignores `sense_index`).
- **Implementation implication:** When fixing a P0 wrong-sense entry in a future batch, place the new **`S0` (`sense_index: 0`) example at `examples[0]`** and move the re-indexed **`S1` (`sense_index: 1`) example to `examples[1]`** so that `progress.js`, `buddy.js`, `learn.js`, and `test_flashcard_learning_flow.mjs` all consistently display the `S0` example first!

---

## 3. Reconciled Multi-Sense Statistics

| Metric | Count | Notes |
|---|---|---|
| Total Vocabulary records | `2,454` | Unchanged |
| Total senses | `2,619` | Unchanged |
| Multi-sense entries | `158` | `151` × 2-sense + `7` × 3-sense = `323` senses |
| Previously reported structural gaps | `109` | All `109` are 2-sense entries with `1` example (`si=0`); `0` 3-sense gaps |
| Hidden semantic gap inside "49 covered" | `1` | `transfer-nv` (2 examples, both noun, `0` verb examples) |
| **Reconciled gap total** | **`110`** | `40` P0 + `70` P1 |
| **Valid complete existing coverage** | **`48`** | `47` clean + `1` P2 phrasing note (`date-nv`) |
| **P0 — Wrong `sense_index` / wrong POS** | **`40`** | `39` from the 109 + `transfer-nv` |
| **P1 — Valid `S0`, missing `S1` example** | **`70`** | Includes `3` suspected POS-ambiguous E0 (`aggregate-nv`, `emergency-nadj`, `retrofit-nv`) |
| **P2 — Valid coverage, minor wording polish** | **`1`** | `date-nv` (`S1`: *"lunch date"* in a conference room) |
| CEFR breakdown of the 110 gaps | `A1:8, A2:42, B1:32, B2:23, C1:5` | Includes `transfer-nv` (A2) |
| `per-diem-n` in 158 multi-sense set | YES (`P1`) | Preserved separate from `perdiem-n`; NO modification in this phase |
| `dogmatic-a`, `impromptu-adj`, `commute-vn`, 17 legacy IDs in 158 | NONE | Completely disjoint |

*(Note: Notice `per-diem-n` is in P1 — if ever edited in a future enrichment batch, preserve `id`, `phonetic`, and keep `perdiem-n` completely separate.)*

---

## 4. P0 — Confirmed Wrong `sense_index` Assignment & Missing `S0` Coverage (40 Entries)

Every entry below has `E0` labeled `sense_index: 0`, yet `E0` grammatically and semantically demonstrates `S1`, leaving `S0` without any valid example.

| # | ID | Word | CEFR | S0 / S1 POS | Existing Example (`si`) | Finding (Confirmed / Suspected) | Editorial Direction (No Final Text) |
|---|---|---|---|---|---|---|---|
| 1 | `award-v` | award | A2 | `v` / `n` | `E0(si=0)`: "The team received an award for excellent service." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"trao thưởng, phê duyệt cấp (hợp đồng/giải thưởng)"* clearly without ambiguity. |
| 2 | `balance-v` | balance | A2 | `v` / `n` | `E0(si=0)`: "Please check the balance before making a transfer." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"cân bằng, đối chiếu cân đối (tài khoản/ngân sách)"* clearly without ambiguity. |
| 3 | `delay-v` | delay | A2 | `v` / `n` | `E0(si=0)`: "Bad weather caused a delay in delivery." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"trì hoãn, làm chậm trễ"* clearly without ambiguity. |
| 4 | `deposit-v` | deposit | B1 | `v` / `n` | `E0(si=0)`: "A deposit is required to reserve the room." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"gửi tiền (vào ngân hàng); đặt cọc"* clearly without ambiguity. |
| 5 | `design-v` | design | A2 | `v` / `n` | `E0(si=0)`: "The designer presented the new website design." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"thiết kế, lập kế hoạch cấu trúc"* clearly without ambiguity. |
| 6 | `executive-n` | executive | B1 | `n` / `adj` | `E0(si=0)`: "The executive team approved the expansion plan." | **Confirmed P0** — demonstrates `S1(adj)`, not `S0(n)` | Re-index existing E0 ("executive team") to `sense_index: 1` (`adj`). Add a **noun** (`S0`) example referring to a senior manager/company leader as a person. |
| 7 | `finance-v` | finance | B1 | `v` / `n` | `E0(si=0)`: "She works in the finance department." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"tài trợ, cấp vốn cho (dự án/hoạt động)"* clearly without ambiguity. |
| 8 | `forecast-v` | forecast | B1 | `v` / `n` | `E0(si=0)`: "The sales forecast has been revised." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"dự báo, ước tính trước (doanh số/xu hướng)"* clearly without ambiguity. |
| 9 | `guide-v` | guide | A1 | `v` / `n` | `E0(si=0)`: "Please follow the installation guide." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"hướng dẫn, chỉ dẫn, dẫn dắt"* clearly without ambiguity. |
| 10 | `increase-v` | increase | A2 | `v` / `n` | `E0(si=0)`: "The company reported an increase in sales." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"tăng lên, gia tăng"* clearly without ambiguity. |
| 11 | `interview-v` | interview | A2 | `v` / `n` | `E0(si=0)`: "The candidate has an interview on Monday." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"phỏng vấn (ứng viên/khách mời)"* clearly without ambiguity. |
| 12 | `label-v` | label | A2 | `v` / `n` | `E0(si=0)`: "Check the shipping label before dispatch." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"dán nhãn, gắn mác, phân loại"* clearly without ambiguity. |
| 13 | `license-v` | license | B1 | `v` / `n` | `E0(si=0)`: "The software license expires in December." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"cấp phép, cho phép hoạt động chính thức"* clearly without ambiguity. |
| 14 | `limit-v` | limit | A2 | `v` / `n` | `E0(si=0)`: "The company set a limit on travel expenses." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"giới hạn, hạn chế mức độ"* clearly without ambiguity. |
| 15 | `measure-v` | measure | A2 | `v` / `n` | `E0(si=0)`: "The company introduced measures to reduce waste." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"đo lường, đánh giá định lượng"* clearly without ambiguity. |
| 16 | `minimum-n` | minimum | A2 | `n` / `adj` | `E0(si=0)`: "The supplier requires a minimum order of fifty units to qualify for wholesale pricing." | **Confirmed P0** — demonstrates `S1(adj)`, not `S0(n)` | Re-index existing E0 ("minimum order") to `sense_index: 1` (`adj`). Add a **noun** (`S0`) example using *the minimum* / *a minimum* for a required threshold or quota. |
| 17 | `network-v` | network | A2 | `v` / `n` | `E0(si=0)`: "The office network is temporarily unavailable." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"mở rộng mối quan hệ nghề nghiệp; kết nối mạng"* clearly without ambiguity. |
| 18 | `partner-v` | partner | A2 | `v` / `n` | `E0(si=0)`: "We are looking for a reliable business partner." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"hợp tác, liên doanh với"* clearly without ambiguity. |
| 19 | `permit-v` | permit | B1 | `v` / `n` | `E0(si=0)`: "Visitors must obtain a parking permit." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"cho phép, chấp thuận cho làm gì"* clearly without ambiguity. |
| 20 | `potential-adj` | potential | B1 | `adj` / `n` | `E0(si=0)`: "The proposal has potential to reduce costs." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(adj)` | Re-index existing E0 ("has potential") to `sense_index: 1` (`n`). Add an **adjective** (`S0`) example modifying a noun (e.g., prospective client, supplier, or risk). |
| 21 | `profit-v` | profit | B1 | `v` / `n` | `E0(si=0)`: "The company reported a higher profit this year." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"thu lợi, hưởng lợi từ việc gì"* clearly without ambiguity. |
| 22 | `progress-v` | progress | A2 | `v` / `n` | `E0(si=0)`: "The project is making good progress." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"tiến triển, phát triển đi lên"* clearly without ambiguity. |
| 23 | `project-v` | project | A2 | `v` / `n` | `E0(si=0)`: "The project will be completed in September." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"dự báo, ước tính (số liệu tương lai); chiếu (hình ảnh)"* clearly without ambiguity. |
| 24 | `range-v` | range | B1 | `v` / `n` | `E0(si=0)`: "The store offers a wide range of products." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"dao động trong khoảng; sắp xếp trải rộng"* clearly without ambiguity. |
| 25 | `rate-v` | rate | A2 | `v` / `n` | `E0(si=0)`: "The hotel offers a reduced rate for groups." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"đánh giá, xếp hạng"* clearly without ambiguity. |
| 26 | `refund-v` | refund | B1 | `v` / `n` | `E0(si=0)`: "Customers may request a refund within seven days." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"hoàn tiền lại cho khách"* clearly without ambiguity. |
| 27 | `request-v` | request | A2 | `v` / `n` | `E0(si=0)`: "We received a request for additional information." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"yêu cầu, đề nghị một cách lịch sự/chính thức"* clearly without ambiguity. |
| 28 | `research-v` | research | B1 | `v` / `n` | `E0(si=0)`: "The team conducted market research." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"nghiên cứu, tìm hiểu kỹ lưỡng"* clearly without ambiguity. |
| 29 | `result-v` | result | A1 | `v` / `n` | `E0(si=0)`: "The survey results will be published tomorrow." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"dẫn đến, xảy ra do (result in / result from)"* clearly without ambiguity. |
| 30 | `risk-v` | risk | B1 | `v` / `n` | `E0(si=0)`: "The company must assess the financial risk." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"mạo hiểm, đánh liều làm mất mát"* clearly without ambiguity. |
| 31 | `sample-v` | sample | A2 | `v` / `n` | `E0(si=0)`: "The supplier sent a sample for inspection." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"lấy mẫu thử; dùng thử sản phẩm"* clearly without ambiguity. |
| 32 | `staff-v` | staff | A1 | `v` / `n` | `E0(si=0)`: "The staff will receive safety training." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"bố trí nhân sự cho (bộ phận/sự kiện)"* clearly without ambiguity. |
| 33 | `stock-v` | stock | A2 | `v` / `n` | `E0(si=0)`: "The store has enough stock for the weekend." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"trữ hàng, nhập hàng bày bán"* clearly without ambiguity. |
| 34 | `survey-v` | survey | A2 | `v` / `n` | `E0(si=0)`: "Employees completed an online survey." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"khảo sát, thu thập ý kiến; đo đạc"* clearly without ambiguity. |
| 35 | `target-v` | target | A2 | `v` / `n` | `E0(si=0)`: "The sales team exceeded its monthly target." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"nhắm tới, hướng đến (khách hàng/mục tiêu)"* clearly without ambiguity. |
| 36 | `trade-v` | trade | B1 | `v` / `n` | `E0(si=0)`: "International trade increased last year." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"mua bán, giao dịch, trao đổi thương mại"* clearly without ambiguity. |
| 37 | `transfer-nv` | transfer | A2 | `v` / `n` | `E0(si=0)`: "The transfer of funds will appear on the next account statement." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)`; `E1` is also `n`, leaving 0 verb examples | Re-index existing E0 ("transfer of funds") from `sense_index: 0` to `sense_index: 1` (or swap order/add verb example). Add a clear **verb** (`S0`) example in banking, IT, or HR transfer context (e.g., transferring funds between accounts or transferring an employee to another branch). |
| 38 | `waste-v` | waste | A2 | `v` / `n` | `E0(si=0)`: "The new process reduces material waste." | **Confirmed P0** — demonstrates `S1(n)`, not `S0(v)` | Re-index existing E0 to `sense_index: 1` (`n`). Add a natural workplace **v** (`S0`) example demonstrating *"lãng phí (thời gian/tiền bạc/tài nguyên)"* clearly without ambiguity. |
| 39 | `wholesale-n` | wholesale | B1 | `n` / `adj` | `E0(si=0)`: "The company sells office supplies at wholesale prices." | **Confirmed P0** — demonstrates `S1(adj)`, not `S0(n)` | Re-index existing E0 ("at wholesale prices") to `sense_index: 1` (`adj`). Add a **noun** (`S0`) example describing the wholesale trade/business activity. |
| 40 | `within-adv` | within | A2 | `adv` / `prep` | `E0(si=0)`: "Please respond within three business days." | **Confirmed P0** — demonstrates `S1(prep)`, not `S0(adv)` | Re-index existing E0 ("within three business days") to `sense_index: 1` (`prep`). Add a concise **adverb** (`S0`, no object following) example showing "inside" (e.g., instructions/enclosure found within a package or building). |

---

## 5. P1 — Valid `S0` Coverage, Missing `S1` Example (70 Entries)

| # | ID | Word | CEFR | S0 / S1 POS | Existing Example (`si`) | Finding (Confirmed / Suspected) | Editorial Direction (No Final Text) |
|---|---|---|---|---|---|---|---|
| 1 | `advisory-adj` | advisory | B2 | `adj` / `n` | `E0(si=0)`: "The bank issued an advisory notice about the change in fees." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"thông báo khuyến nghị, bản tin cảnh báo"*. |
| 2 | `affiliate-n` | affiliate | B2 | `n` / `v` | `E0(si=0)`: "The regional affiliate will handle customer inquiries." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"liên kết, gia nhập (với tổ chức lớn hơn)"*. |
| 3 | `aggregate-nv` | aggregate | C1 | `n` / `v` | `E0(si=0)`: "The aggregate cost of the project exceeded the initial estimate." | Suspected POS-ambiguity + Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"tổng hợp, gộp lại thành tổng thể"* *(also verify/tighten E0 for clearer primary-POS distinction)*. |
| 4 | `assistant-n` | assistant | A1 | `n` / `adj` | `E0(si=0)`: "The assistant prepared the documents." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"phụ tá, trợ giúp (đứng trước chức danh)"*. |
| 5 | `attribute-nv` | attribute | B2 | `v` / `n` | `E0(si=0)`: "Researchers attribute the improvement to better staff training." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"đặc tính, thuộc tính, phẩm chất"*. |
| 6 | `backup-n` | backup | B1 | `n` / `adj` | `E0(si=0)`: "The IT team creates a backup of the customer database every night." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"dự phòng, thay thế khi cần thiết"*. |
| 7 | `bargain-n` | bargain | B1 | `n` / `v` | `E0(si=0)`: "The purchasing manager negotiated a bargain with the equipment supplier." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"mặc cả, thương lượng giá cả hoặc điều khoản"*. |
| 8 | `benchmark-n` | benchmark | B2 | `n` / `v` | `E0(si=0)`: "The team uses industry benchmarks to evaluate service quality." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"đối chuẩn, so sánh với mức tiêu chuẩn"*. |
| 9 | `bias-nv` | bias | B2 | `n` / `v` | `E0(si=0)`: "The survey was redesigned to reduce selection bias." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"làm thiên lệch, gây ảnh hưởng không công bằng"*. |
| 10 | `breach-nv` | breach | C1 | `n` / `v` | `E0(si=0)`: "The legal team notified the supplier that the late delivery could constitute a breach of contract." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"vi phạm, phá vỡ (cam kết/quy định)"*. |
| 11 | `cause-v` | cause | B1 | `v` / `n` | `E0(si=0)`: "The network outage caused a delay in processing several online orders." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"nguyên nhân, lý do; mục đích chính đáng"*. |
| 12 | `challenge-nv` | challenge | B1 | `n` / `v` | `E0(si=0)`: "Meeting the new deadline will be a significant challenge." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"đặt nghi vấn, phản đối tính đúng đắn; thách thức"*. |
| 13 | `channel-nv` | channel | B2 | `n` / `v` | `E0(si=0)`: "Customers can contact support through several channels." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"chuyển hướng, phân bổ (nguồn lực/thông tin)"*. |
| 14 | `commercial-adj` | commercial | B1 | `adj` / `n` | `E0(si=0)`: "The company signed a commercial agreement." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"quảng cáo trên truyền hình hoặc đài phát thanh"*. |
| 15 | `complement-nv` | complement | B2 | `n` / `v` | `E0(si=0)`: "The two services complement each other." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"bổ sung, làm hài hòa/hoàn thiện thêm"*. |
| 16 | `complete-v` | complete | A2 | `v` / `adj` | `E0(si=0)`: "Please complete the application form." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"đầy đủ, trọn vẹn, hoàn chỉnh"*. |
| 17 | `compost-n` | compost | B2 | `n` / `v` | `E0(si=0)`: "The cafeteria collects food scraps for compost." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"ủ phân hữu cơ"*. |
| 18 | `consent-n` | consent | B2 | `n` / `v` | `E0(si=0)`: "The survey will be conducted only after participants give their consent." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"đồng ý, chấp thuận"*. |
| 19 | `contact-v` | contact | A2 | `v` / `n` | `E0(si=0)`: "Please contact the support team if you need help." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"người liên hệ; sự liên lạc"*. |
| 20 | `contemporary-nv` | contemporary | B2 | `adj` / `n` | `E0(si=0)`: "The course examines contemporary approaches to management." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"người cùng thời, bạn đồng trang lứa"*. |
| 21 | `contract-v` | contract | B1 | `v` / `n` | `E0(si=0)`: "The two companies plan to contract a local firm to maintain their office equipment." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"hợp đồng, thỏa thuận pháp lý"*. |
| 22 | `cost-v` | cost | A1 | `v` / `n` | `E0(si=0)`: "The repair will cost about fifty dollars." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"chi phí, giá thành"*. |
| 23 | `debate-nv` | debate | B2 | `n` / `v` | `E0(si=0)`: "The proposal sparked a debate about public spending." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"tranh luận, cân nhắc nhiều ý kiến"*. |
| 24 | `delegate-v` | delegate | B2 | `v` / `n` | `E0(si=0)`: "The director decided to delegate routine approvals to the regional managers." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"đại biểu, người được ủy quyền"*. |
| 25 | `dispute-nv` | dispute | B2 | `n` / `v` | `E0(si=0)`: "The two companies agreed to discuss the delivery dispute before taking further legal action." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"phản đối, nghi ngờ tính đúng đắn; tranh cãi"*. |
| 26 | `emergency-nadj` | emergency | A2 | `n` / `adj` | `E0(si=0)`: "Call the emergency number if assistance is required." | Suspected POS-ambiguity + Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"khẩn cấp, dùng khi có sự cố"* *(also verify/tighten E0 for clearer primary-POS distinction)*. |
| 27 | `encounter-nv` | encounter | B1 | `v` / `n` | `E0(si=0)`: "Applicants may encounter technical problems during registration." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"cuộc chạm trán, lần gặp gỡ bất ngờ"*. |
| 28 | `exchange-v` | exchange | A2 | `v` / `n` | `E0(si=0)`: "Customers can exchange items within seven days." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"sự trao đổi, giao dịch; việc đổi hàng"*. |
| 29 | `exempt-adj` | exempt | B2 | `adj` / `v` | `E0(si=0)`: "Small businesses may be exempt from the annual registration fee." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"miễn trừ (cho ai khỏi nghĩa vụ)"*. |
| 30 | `franchise-n` | franchise | B2 | `n` / `v` | `E0(si=0)`: "The restaurant plans to open three franchise locations." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"nhượng quyền thương hiệu"*. |
| 31 | `handle-v` | handle | A2 | `v` / `n` | `E0(si=0)`: "The support team handles customer requests." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"tay cầm, quai cầm"*. |
| 32 | `in-house-adj` | in-house | B2 | `adj` / `adv` | `E0(si=0)`: "The company provides in-house training for new supervisors." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adv** (`S1`, `sense_index: 1`) workplace example demonstrating *"tại nội bộ công ty"*. |
| 33 | `interim-adj` | interim | B2 | `adj` / `n` | `E0(si=0)`: "An interim manager will oversee the department during the search." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"thời gian chuyển tiếp, giai đoạn tạm thời"*. |
| 34 | `junior-adj` | junior | A2 | `adj` / `n` | `E0(si=0)`: "The company is recruiting a junior analyst to support its regional finance team." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"nhân viên cấp dưới; sinh viên năm ba (Mỹ)"*. |
| 35 | `key-adj` | key | A1 | `adj` / `n` | `E0(si=0)`: "Customer satisfaction is a key priority." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"chìa khóa; phím bấm; đáp án/chú giải"*. |
| 36 | `lead-v` | lead | B1 | `v` / `n` | `E0(si=0)`: "She will lead the customer service team." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"vị trí dẫn đầu; khách hàng tiềm năng (lead)"*. |
| 37 | `mandate-n` | mandate | B2 | `n` / `v` | `E0(si=0)`: "The committee has a mandate to review company policy." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"bắt buộc, yêu cầu chính thức theo quy định"*. |
| 38 | `material-n` | material | A2 | `n` / `adj` | `E0(si=0)`: "The materials will arrive tomorrow." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"đáng kể, trọng yếu (về mặt pháp lý/tài chính)"*. |
| 39 | `monitor-v` | monitor | B1 | `v` / `n` | `E0(si=0)`: "We monitor delivery progress online." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"màn hình máy tính; thiết bị giám sát"*. |
| 40 | `objective-n` | objective | B1 | `n` / `adj` | `E0(si=0)`: "The objective is to reduce processing time." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"khách quan, dựa trên dữ liệu thực tế"*. |
| 41 | `overhaul-n` | overhaul | B2 | `n` / `v` | `E0(si=0)`: "The airline scheduled a complete overhaul of its booking platform." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"đại tu, sửa chữa hoặc cải tổ toàn diện"*. |
| 42 | `overhead-n` | overhead | B2 | `n` / `adj` | `E0(si=0)`: "The new system is expected to lower administrative overhead." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"chi phí gián tiếp; ở phía trên đầu"*. |
| 43 | `per-diem-n` | per diem | C1 | `n` / `adj` | `E0(si=0)`: "Employees receive a per diem for meals during business trips." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"tính theo ngày (phụ cấp/thù lao)"*. |
| 44 | `process-v` | process | A2 | `v` / `n` | `E0(si=0)`: "The team processes orders within one day." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"quy trình, chuỗi các bước thực hiện"*. |
| 45 | `produce-v` | produce | A2 | `v` / `n` | `E0(si=0)`: "The factory produces about five thousand units a month." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"nông sản tươi sống (rau, củ, quả)"*. |
| 46 | `professional-adj` | professional | B1 | `adj` / `n` | `E0(si=0)`: "Please maintain a professional attitude with clients." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"chuyên gia, người hành nghề chuyên môn"*. |
| 47 | `quote-v` | quote | B1 | `v` / `n` | `E0(si=0)`: "Please quote the price for one hundred units." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"bảng báo giá; câu trích dẫn"*. |
| 48 | `recall-v` | recall | B2 | `v` / `n` | `E0(si=0)`: "The manufacturer decided to recall 5,000 heaters after a wiring defect was found." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"đợt thu hồi sản phẩm"*. |
| 49 | `register-v` | register | A2 | `v` / `n` | `E0(si=0)`: "Please register for the workshop online." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"sổ đăng ký; máy tính tiền (cash register)"*. |
| 50 | `release-v` | release | B1 | `v` / `n` | `E0(si=0)`: "The software update will be released next week." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"thông cáo phát hành; phiên bản mới ra mắt"*. |
| 51 | `rent-nv` | rent | A1 | `n` / `v` | `E0(si=0)`: "The monthly rent includes building maintenance." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"thuê; cho thuê (mặt bằng/tài sản)"*. |
| 52 | `repair-nv` | repair | A2 | `n` / `v` | `E0(si=0)`: "The maintenance team will repair the elevator controls after the replacement parts arrive." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"sửa chữa, khôi phục lại tình trạng tốt"*. |
| 53 | `reserve-v` | reserve | A2 | `v` / `n` | `E0(si=0)`: "Please reserve a table for six people." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"khoản/lượng dự trữ; sự dè dặt"*. |
| 54 | `retail-n` | retail | B1 | `n` / `adj` | `E0(si=0)`: "The company operates in the retail sector." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"thuộc bán lẻ, tính theo giá bán lẻ"*. |
| 55 | `retrofit-nv` | retrofit | C1 | `n` / `v` | `E0(si=0)`: "The landlord approved a retrofit project to improve lighting efficiency throughout the building." | Suspected POS-ambiguity + Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"lắp đặt nâng cấp bổ sung cho hệ thống cũ"* *(also verify/tighten E0 for clearer primary-POS distinction)*. |
| 56 | `review-v` | review | A2 | `v` / `n` | `E0(si=0)`: "The manager will review the report." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"bài đánh giá, buổi rà soát định kỳ"*. |
| 57 | `senior-adj` | senior | A2 | `adj` / `n` | `E0(si=0)`: "A senior engineer will lead the project." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"người cao niên; nhân sự cấp cao"*. |
| 58 | `shelter-nv` | shelter | A2 | `n` / `v` | `E0(si=0)`: "Employees should move to the nearest shelter." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"che chở, bảo vệ; tránh trú"*. |
| 59 | `standard-n` | standard | A2 | `n` / `adj` | `E0(si=0)`: "All products must meet safety standards." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"tiêu chuẩn, thông thường (mẫu/gói cơ bản)"*. |
| 60 | `subcontract-v` | subcontract | B2 | `v` / `n` | `E0(si=0)`: "The builder may subcontract the electrical work." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"hợp đồng thầu phụ"*. |
| 61 | `sublease-n` | sublease | C1 | `n` / `v` | `E0(si=0)`: "Written approval from the landlord is required before signing a sublease for the office suite." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"cho thuê lại hoặc thuê lại bất động sản"*. |
| 62 | `support-v` | support | A1 | `v` / `n` | `E0(si=0)`: "Our team supports customers by phone." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"sự hỗ trợ, bộ phận chăm sóc kỹ thuật/khách hàng"*. |
| 63 | `tender-n` | tender | B2 | `n` / `v` | `E0(si=0)`: "The firm submitted a tender for the construction project." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **v** (`S1`, `sense_index: 1`) workplace example demonstrating *"nộp hồ sơ dự thầu; đề xuất thanh toán"*. |
| 64 | `terminal-n` | terminal | B1 | `n` / `adj` | `E0(si=0)`: "Passengers should proceed to Terminal 2." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"cuối cùng, không thể chữa khỏi; ở đầu cuối"*. |
| 65 | `transport-v` | transport | A2 | `v` / `n` | `E0(si=0)`: "The company transports goods across the country." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"phương tiện giao thông, ngành vận tải"*. |
| 66 | `uniform-n` | uniform | A2 | `n` / `adj` | `E0(si=0)`: "Employees must wear a clean uniform." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"đồng nhất, không thay đổi giữa các phần"*. |
| 67 | `upgrade-v` | upgrade | B1 | `v` / `n` | `E0(si=0)`: "The company plans to upgrade its network." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"bản nâng cấp, sự nâng hạng"*. |
| 68 | `vegetarian-adj` | vegetarian | A2 | `adj` / `n` | `E0(si=0)`: "Please indicate on the registration form if you require a vegetarian meal." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **n** (`S1`, `sense_index: 1`) workplace example demonstrating *"người ăn chay"*. |
| 69 | `worldwide-adj` | worldwide | B1 | `adj` / `adv` | `E0(si=0)`: "The company has a worldwide distribution network supported by regional partners." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adv** (`S1`, `sense_index: 1`) workplace example demonstrating *"trên khắp thế giới (trạng từ bổ nghĩa động từ)"*. |
| 70 | `year-end-n` | year-end | B1 | `n` / `adj` | `E0(si=0)`: "All outstanding invoices must be settled before the year-end." | Confirmed missing `S1` | Keep E0 (`sense_index: 0`). Add a clear **adj** (`S1`, `sense_index: 1`) workplace example demonstrating *"dịp cuối năm, chốt cuối kỳ tài chính"*. |

---

## 6. Valid Existing Coverage Summary (48 Entries; 1 P2 Note)

All 48 remaining multi-sense entries (the 49 with 2–3 examples minus `transfer-nv`) were manually verified and accurately cover every sense index:
`access-nv`, `address-v`, `advocate-vn`, `application-n`, `approximate-adjv`, `benefit-nv`, `bill-v`, `budget-nv`, `charge-v`, `claim-v`, `date-nv` *(P2 note: consider refining `S1` "conference room is reserved for their lunch date" to a clearer social/personal scheduling context)*, `decline-vn`, `discount-nv`, `document-v`, `draft-nv`, `estimate-nv`, `experience-v`, `function-v`, `guarantee-nv`, `host-v`, `invoice-nv`, `issue-v`, `launch-nv`, `lease-nv`, `malfunction-nv`, `merchandise-nv`, `minute-n`, `monthly-adjadv`, `notice-nv`, `offer-v`, `order-v`, `overstock-nv`, `package-nv`, `position-n`, `purchase-nv`, `quarterly-adjadv`, `record-v`, `rework-nv`, `schedule-nv`, `scrap-nv`, `supply-v`, `term-n`, `update-nv`, `value-v`, `weekly-adjadv`, `yearly-adjadv`, `yield-nv`, `zero-nadj`.

---

## 7. Recommended First Implementation Batch (24 Confirmed P0 Entries)

All **24** entries are high-frequency A1/A2/B1 TOEIC words currently teaching the **wrong POS/meaning** on Flashcards (`learn.js` & `progress.js`):

| # | ID | Word | CEFR | Shard | Uncovered / Mis-indexed Sense | Planned Action |
|---|---|---|---|---|---|---|
| 1 | `transfer-nv` | transfer | A2 | `T.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` (keep `E1` as `1`) and add 1 new `S0(v)` example with EN+VI |
| 2 | `award-v` | award | A2 | `A.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 3 | `balance-v` | balance | A2 | `B.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 4 | `delay-v` | delay | A2 | `D.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 5 | `deposit-v` | deposit | B1 | `D.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 6 | `design-v` | design | A2 | `D.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 7 | `executive-n` | executive | B1 | `E.json` | Missing `S0(n)`; `E0` mis-indexed as `0` (actually `S1(adj)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(n)` example with EN+VI |
| 8 | `finance-v` | finance | B1 | `F.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 9 | `forecast-v` | forecast | B1 | `F.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 10 | `guide-v` | guide | A1 | `G.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 11 | `increase-v` | increase | A2 | `I.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 12 | `interview-v` | interview | A2 | `I.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 13 | `label-v` | label | A2 | `L.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 14 | `license-v` | license | B1 | `L.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 15 | `limit-v` | limit | A2 | `L.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 16 | `measure-v` | measure | A2 | `M.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 17 | `minimum-n` | minimum | A2 | `M.json` | Missing `S0(n)`; `E0` mis-indexed as `0` (actually `S1(adj)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(n)` example with EN+VI |
| 18 | `network-v` | network | A2 | `N.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 19 | `partner-v` | partner | A2 | `P.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 20 | `permit-v` | permit | B1 | `P.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 21 | `profit-v` | profit | B1 | `P.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 22 | `progress-v` | progress | A2 | `P.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 23 | `project-v` | project | A2 | `P.json` | Missing `S0(v)`; `E0` mis-indexed as `0` (actually `S1(n)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(v)` example with EN+VI |
| 24 | `within-adv` | within | A2 | `W.json` | Missing `S0(adv)`; `E0` mis-indexed as `0` (actually `S1(prep)`) | Re-index `E0 → sense_index: 1` and add 1 new `S0(adv)` example with EN+VI |

---

## 8. Editorial Quality Standards for Implementation Phase

Every newly authored example in the implementation phase must satisfy:
1. Natural, idiomatic, grammatically correct English.
2. Unmistakably demonstrates the exact target **POS and sense** (e.g., unambiguous verb conjugation/object for `v`, clear determiner/modifier for `n`, attributive/predicative slot for `adj`, no object following for `adv`).
3. Realistic TOEIC / workplace context where natural.
4. Concise, accurate Vietnamese translation matching the exact sense.
5. Correct `sense_index`, with **`sense_index: 0` placed at `examples[0]`** so `progress.js`, `buddy.js`, and `learn.js` stay aligned.
6. Zero duplication of existing examples, zero keyword stuffing, zero dictionary-definition repetition.
7. Zero changes to `id`, `word`, `phonetic`, `senses`, `pos`, `meaning_vi`, `definition_en`, or any governance/approval field.

---

## 9. Separate Out-of-Scope Backlogs (Explicitly Excluded)

- `commute-vn` P1 noun-sense addition (kept separate; do not combine with multi-sense example batch).
- `124` verb entries missing `verb_forms`.
- `45` generic/incomplete short tips (`<40`-char tips backlog).
- `1,830` unverified UK IPA records (`phonetic_uk_missing`).
- `dogmatic-a` and `impromptu-adj` (mandatory HOLD), `bank-n` / `dire-a` / `hour-n` (stress notation).
- Any headword expansion proposals.

---

## 10. Integrity & Preservation Verification (Before == After)

| Artifact | Pre-Audit SHA-256 | Post-Audit Match |
|---|---|---|
| `data/manifest.json` | `09b7cdda7b03392b21dfca54ea69a30b4ff5396d0e80b191616bc353fbbced2c` | **IDENTICAL** (`true`) |
| 26 Vocabulary shards aggregate (`${L}:${sha256}\n`) | `2e6da21f6ea16fd6295e6fb7ae17795517853d97f9106fbaf2cf602ec16440d5` | **IDENTICAL** (`true`) |
| 8 original Wave A staging files | (all 8 captured) | **IDENTICAL** (`true`) |
| Total records / unique IDs / senses | `2,454` / `2,454` / `2,619` | **UNCHANGED** |
| 31 completed IPA corrections | Preserved | **UNCHANGED** |
| All governance/approval/learner fields | Preserved | **UNCHANGED** |

---

## 11. Recommended Next Implementation Phase

**Phase 6C.3.8.15 — Multi-Sense Example Batch 1 (24 Confirmed P0 Entries):**
1. Fix the **24** P0 entries listed in Section 7 (re-index existing `E0` to `sense_index: 1`, author 24 unambiguous `S0` examples + Vietnamese translations placed at `examples[0]`).
2. Leave all other fields, IDs, IPA, senses, and governance statuses untouched.
3. Update only affected shard SHA-1 entries in `data/manifest.json`, `EXPECTED_DATA_TREE_SHA256`, and affected `CURRENT_MUTABLE_BASELINE` QA hash literals (never touching historical Wave A or non-Vocabulary guards).
4. Run `npm run build`, `npm run lint`, `node qa/verify_data_integrity.mjs`, and all 28 QA suites.
5. Follow up in Batch 2 with the remaining **16** P0 entries (`potential-adj`, `range-v`, `rate-v`, `refund-v`, `request-v`, `research-v`, `result-v`, `risk-v`, `sample-v`, `staff-v`, `stock-v`, `survey-v`, `target-v`, `trade-v`, `waste-v`, `wholesale-n`), then P1 batches (70 entries).
