# BÁO CÁO THẨM ĐỊNH 5 CẶP TRÙNG GẦN PART 5 (P2-A)

- **Nguồn dữ liệu kiểm tra:** `data/practice/part5-sentence-completion.json` (`4.003` câu; `SHA256: 11f37784b8bf19defb564b33e861a09d244ef36e33f0f8c6c348a9e2702a8400`).
- **Trạng thái thực thi:** **REVIEW_COMPLETED_NO_SOURCE_CHANGE / PROPOSED_ONLY** — giữ nguyên 100% file JSON gốc, không sửa `id`, `choices`, `answerIndex`, `explanation` hay `editorialStatus`.
- **Phạm vi:** Kiểm tra đầy đủ bản ghi JSON gốc của 5 cặp near-duplicate được nêu trong `docs/reports/DATA_DUPLICATE_REPORT.md` (cả 10 câu hiện đang mang `editorialStatus: "approved"` hoặc `"verified"` và cùng nằm trong nhóm `3.897` câu active của Mock Test).

---

## 1. Bảng tổng hợp phân loại 5 cặp

*Quy ước phân loại:* `exact_duplicate` chỉ dùng khi câu dẫn trùng nguyên văn ký tự; hai cặp khác từ ngữ bề mặt nhưng kiểm tra y hệt cùng một mục tiêu ngữ pháp/từ vựng và cùng bộ lựa chọn được phân loại là **`semantic_duplicate_same_objective`**.

| Cặp ID | Bản ghi A (ID / Status / Level / Topic) | Bản ghi B (ID / Status / Level / Topic) | Phân loại thẩm định | Khuyến nghị ưu tiên (`PROPOSED_ONLY`) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `p5-sc-533` (`approved`, `B1`, `Technology`) | `p5-sc-671` (`approved`, `B1`, `HR`) | `near_duplicate_same_objective` | Chuyển `p5-sc-671` sang `archived-duplicate` (giữ `p5-sc-533`), **hoặc** viết lại `p5-sc-671` thành câu HR mới về giới từ. |
| **2** | `p5-sc-185` (`verified`, `B2`, `Finance`) | `p5-new-571` (`approved`, `B1`, `ESG`) | `near_duplicate_same_objective` | Giữ `p5-sc-185` (bản `verified`, metadata đầy đủ; sửa `topic` từ `Finance` -> `ESG`), chuyển `p5-new-571` sang `archived-duplicate` **hoặc** viết lại `p5-new-571`. |
| **3** | `p5-sc-216` (`verified`, `B2`, `Events`) | `p5-sc-766` (`approved`, `B1`, `Training`) | `near_duplicate_same_objective` | Giữ `p5-sc-216` (`verified`, câu tự nhiên hơn), chuyển `p5-sc-766` sang `archived-duplicate` **hoặc** viết lại `p5-sc-766` kiểm tra `such ... that`. |
| **4** | `p5-sc-400` (`approved`, `B1`, `Customer Service`) | `p5-new-160` (`approved`, `A2`, `Customer Policy`) | `semantic_duplicate_same_objective` *(khác `30`/`thirty` và `purchase`/`purchase date`, cùng mục tiêu `within` & cùng 4 choices)* | Giữ `p5-sc-400` (đầy đủ `singleAnswerReason` & `optionExplanations`), chuyển `p5-new-160` sang `archived-duplicate` **hoặc** viết lại `p5-new-160` kiểm tra `until`. |
| **5** | `p5-sc-480` (`approved`, `B2`, `Logistics`) | `p5-sc-705` (`approved`, `B2`, `Logistics`) | `semantic_duplicate_same_objective` *(khác `workers` ↔ `staff`, cùng mục tiêu `backlog` & cùng 4 choices)* | Giữ `p5-sc-480`, chuyển `p5-sc-705` sang `archived-duplicate` **hoặc** viết lại `p5-sc-705` kiểm tra từ `benchmark`. |

---

## 2. Chi tiết bằng chứng JSON & đề xuất biên tập cho từng cặp

### Cặp 1: `p5-sc-533` vs `p5-sc-671` (`near_duplicate_same_objective`)
- **`p5-sc-533`** (`approved`, `toeic-mega-v2-expansion`, `batch-mega-02`, `level: B1`, `topic: Technology`):
  - `sentence`: `"Is Ms. Kim familiar _____ the new inventory software?"`
  - `choices`: `["to", "with", "for", "at"]` · `answerIndex`: `1` (`with`)
  - `grammarPoint`: `"familiar with"` · `singleAnswerReason` & `optionExplanations`: Đầy đủ 4 phương án.
- **`p5-sc-671`** (`approved`, `toeic-lr-ultimate`, `batch-lr-ult`, `level: B1`, `topic: HR`):
  - `sentence`: `"Ms. Kim is familiar _____ the new payroll software."`
  - `choices`: `["to", "with", "for", "at"]` · `answerIndex`: `1` (`with`)
  - `grammarPoint`: `"familiar with"` · `singleAnswerReason` & `optionExplanations`: Đầy đủ 4 phương án.
- **Nhận xét chuyên môn:** Cùng tên nhân vật `Ms. Kim`, cùng khung câu `familiar _____ the new [inventory/payroll] software`, cùng 4 phương án theo đúng một thứ tự và cùng kiểm tra đúng 1 cụm `familiar with`. Việc chỉ đổi câu hỏi đảo ngữ thành câu trần thuật và đổi `inventory` thành `payroll` khiến người học gặp lại gần như nguyên vẹn cùng một câu trong Mock Test.
- **Đề xuất (`PROPOSED_ONLY`):**
  - *Phương án A (Lưu trữ trùng lặp):* Giữ `p5-sc-533` (dạng nghi vấn ít lặp hơn trong ngân hàng Part 5), chuyển `p5-sc-671` sang `editorialStatus: "archived-duplicate"`.
  - *Phương án B (Viết lại `p5-sc-671` nếu muốn bảo toàn tổng số active 3.897):*
    - `sentence`: `"All payroll specialists are accountable _____ the regional controller for quarterly reconciliations."`
    - `choices`: `["to", "at", "into", "among"]` · `answerIndex`: `0` (`to`)
    - `grammarPoint`: `"accountable to"` · `explanation`: `"Cụm cố định: 'accountable to someone (for something)' (chịu trách nhiệm trước ai về việc gì)."`

### Cặp 2: `p5-sc-185` vs `p5-new-571` (`near_duplicate_same_objective`)
- **`p5-sc-185`** (`verified`, `original-editorial`, `batch-042`, `level: B2`, `topic: Finance`, `reviewNote: independent-audit-passed-phase4`):
  - `sentence`: `"Staff members are encouraged to _____ energy by turning off monitors at night."`
  - `choices`: `["conserve", "conservation", "conservative", "conserving"]` · `answerIndex`: `0` (`conserve`)
  - `grammarPoint`: `"Noun/Verb/Adjective distinction"` · `singleAnswerReason` & `optionExplanations`: Đầy đủ.
- **`p5-new-571`** (`approved`, `level: B1`, `topic: ESG`):
  - `sentence`: `"Staff members are encouraged to _____ energy by turning off idle monitors."`
  - `choices`: `["conserve", "conservation", "conservative", "conserving"]` · `answerIndex`: `0` (`conserve`)
  - `grammarPoint`: `"to + V-bare"` · Không có `singleAnswerReason` / `optionExplanations`.
- **Nhận xét chuyên môn:** Hai câu giống hệt phần thân chính `"Staff members are encouraged to _____ energy by turning off ... monitors..."`, cùng tập từ loại gốc `conserve`, cùng `answerIndex: 0`. `p5-sc-185` đã qua kiểm định `verified` (`batch-042`) và có schema giải thích từng phương án đầy đủ hơn, dù trường `topic` bị gắn nhầm `"Finance"` thay vì `"ESG"` / `"Facilities"`.
- **Đề xuất (`PROPOSED_ONLY`):**
  - *Phương án A:* Giữ `p5-sc-185` (đề xuất cập nhật metadata `topic: "ESG"` ở đợt biên tập dữ liệu sau), chuyển `p5-new-571` sang `archived-duplicate`.
  - *Phương án B (Viết lại `p5-new-571` giữ nhóm word-form ESG):*
    - `sentence`: `"Manufacturers must _____ excess packaging waste under the updated environmental charter."`
    - `choices`: `["minimize", "minimal", "minimum", "minimally"]` · `answerIndex`: `0` (`minimize`)
    - `grammarPoint`: `"modal + V-bare"` · `explanation`: `"Sau động từ khuyết thiếu 'must' cần động từ nguyên mẫu 'minimize' (giảm thiểu)."`

### Cặp 3: `p5-sc-216` vs `p5-sc-766` (`near_duplicate_same_objective`)
- **`p5-sc-216`** (`verified`, `original-editorial`, `batch-043`, `level: B2`, `topic: Events`, `grammarCategory: Sentence Structure`):
  - `sentence`: `"The seminar was _____ informative that attendees requested a follow-up session."`
  - `choices`: `["such", "so", "very", "too"]` · `answerIndex`: `1` (`so`)
  - `grammarPoint`: `"So + adjective + that"` · `singleAnswerReason` & `optionExplanations`: Đầy đủ.
- **`p5-sc-766`** (`approved`, `toeic-lr-mega2`, `batch-lr-mega2`, `level: B1`, `topic: Training`, `grammarCategory: Conjunctions`):
  - `sentence`: `"The seminar was _____ informative that staff requested a follow-up."`
  - `choices`: `["so", "such", "too", "very"]` · `answerIndex`: `0` (`so`)
  - `grammarPoint`: `"so + adj + that"` · `singleAnswerReason` & `optionExplanations`: Đầy đủ.
- **Nhận xét chuyên môn:** Cả hai đều kiểm tra cấu trúc `so + informative + that` trên cùng bối cảnh `The seminar was ... requested a follow-up`. `p5-sc-216` mang trạng thái `verified` và cụm `"attendees requested a follow-up session"` tự nhiên hơn `"a follow-up"` đứng lẻ.
- **Đề xuất (`PROPOSED_ONLY`):**
  - *Phương án A:* Giữ `p5-sc-216`, chuyển `p5-sc-766` sang `archived-duplicate`.
  - *Phương án B (Viết lại `p5-sc-766` thành điểm đối chiếu `such + N + that`):*
    - `sentence`: `"The training workshop offered _____ practical guidance that staff requested an extra session."`
    - `choices`: `["such", "so", "too", "very"]` · `answerIndex`: `0` (`such`)
    - `grammarPoint`: `"such + noun phrase + that"` · `explanation`: `"Trước cụm danh từ không đếm được 'practical guidance' trong cấu trúc '... đến nỗi mà' dùng 'such ... that'."`

### Cặp 4: `p5-sc-400` vs `p5-new-160` (`semantic_duplicate_same_objective`)
- **`p5-sc-400`** (`approved`, `toeic-mega-expansion`, `batch-mega-01`, `level: B1`, `topic: Customer Service`):
  - `sentence`: `"All warranty claims must be filed _____ 30 days of purchase."`
  - `choices`: `["within", "until", "during", "among"]` · `answerIndex`: `0` (`within`)
  - `singleAnswerReason` & `optionExplanations`: Đầy đủ.
- **`p5-new-160`** (`approved`, `level: A2`, `topic: Customer Policy`):
  - `sentence`: `"All warranty claims must be filed _____ thirty days of the purchase date."`
  - `choices`: `["during", "within", "until", "among"]` · `answerIndex`: `1` (`within`)
  - `singleAnswerReason` & `optionExplanations`: Thiếu.
- **Nhận xét chuyên môn:** Khác câu chữ bề mặt (`30 days of purchase` vs `thirty days of the purchase date`), nhưng trùng hoàn toàn cấu trúc, chủ ngữ (`All warranty claims`), động từ (`must be filed`), điểm ngữ pháp (`within + time period`) và bộ 4 choices `{within, until, during, among}`. Không gọi là exact textual duplicate vì văn bản không trùng nguyên văn, mà thuộc nhóm `semantic_duplicate_same_objective`.
- **Đề xuất (`PROPOSED_ONLY`):**
  - *Phương án A:* Giữ `p5-sc-400` (schema đầy đủ `optionExplanations`), chuyển `p5-new-160` sang `archived-duplicate`.
  - *Phương án B (Viết lại `p5-new-160` kiểm tra `until`):*
    - `sentence`: `"Support lines remain open _____ 7:00 p.m. on weekdays for urgent warranty claims."`
    - `choices`: `["during", "within", "until", "among"]` · `answerIndex`: `2` (`until`)
    - `grammarPoint`: `"until + point in time"` · `explanation`: `"Trạng thái kéo dài liên tục tới một mốc thời gian ('remain open ... 7:00 p.m.') dùng giới từ 'until'."`

### Cặp 5: `p5-sc-480` vs `p5-sc-705` (`semantic_duplicate_same_objective`)
- **`p5-sc-480`** (`approved`, `toeic-mega-expansion`, `batch-mega-01`, `level: B2`, `topic: Logistics`):
  - `sentence`: `"We hired temporary workers to clear the _____ of holiday orders."`
  - `choices`: `["backlog", "blueprint", "benchmark", "breakdown"]` · `answerIndex`: `0` (`backlog`)
- **`p5-sc-705`** (`approved`, `toeic-lr-ultimate`, `batch-lr-ult`, `level: B2`, `topic: Logistics`):
  - `sentence`: `"We hired temporary staff to clear the _____ of holiday orders."`
  - `choices`: `["backlog", "blueprint", "benchmark", "breakdown"]` · `answerIndex`: `0` (`backlog`)
- **Nhận xét chuyên môn:** Khác 1 từ đồng nghĩa (`workers` vs `staff`) nên không phải exact textual duplicate, nhưng trùng hệt mục tiêu từ vựng (`clear the backlog`), cùng 4 choices, cùng `answerIndex: 0`, cùng `level: B2`, cùng `topic: Logistics` -> `semantic_duplicate_same_objective`.
- **Đề xuất (`PROPOSED_ONLY`):**
  - *Phương án A:* Giữ `p5-sc-480`, chuyển `p5-sc-705` sang `archived-duplicate` (tăng số lưu trữ Part 5 từ `106` lên `107`, hoặc `111` nếu lưu trữ cả 5 bản trùng).
  - *Phương án B (Viết lại `p5-sc-705` dùng bộ lựa chọn sẵn có nhưng kiểm tra từ `benchmark`):*
    - `sentence`: `"Before expanding the automated depot, engineers established a performance _____ for sorting speed."`
    - `choices`: `["backlog", "blueprint", "benchmark", "breakdown"]` · `answerIndex`: `2` (`benchmark`)
    - `grammarPoint`: `"performance benchmark"` · `explanation`: `"'benchmark' nghĩa là chuẩn mực/mốc đối chiếu hiệu suất; phù hợp với ngữ cảnh đánh giá tốc độ phân loại."`
