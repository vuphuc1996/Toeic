# Vocabulary Editorial Quality — Human Review Worksheet (P1 Items)

**Release:** `v2.95.87`
**Audit Source:** `docs/reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.json` (Read-Only Triage Audit)
**Inventory Scope:** 1,281 canonical headwords scanned | 85 flagged words | 108 diagnostic signals
**Priority Breakdown:** P1 = 9 | P2 = 29 | P3 = 47
**Editorial Policy:** Read-only triage only. Automated flags are diagnostic signals, not proof of error. No automated bulk rewriting of definitions, Vietnamese translations, examples, collocations, or word-family links is permitted. Every correction requires human review, exact sense/POS alignment, and authoritative dictionary evidence.

---

## 1. Executive Summary & Review Classifications

Of the **9** priority-1 (`P1`) flagged headwords:
- **8 items** are classified as **False Positives** caused by heuristic audit boundary limits (regular English plural morphology `y → ies`, multi-word compound noun pluralization, and diacritic-free level-tone Vietnamese orthography).
- **1 item** (`prospect-n`) is classified as an **Editorial Variant / Confirmed Defect** (example uses derivative adjective `prospective` rather than the noun `prospect`). It is documented below with proposed revision and evidence URL, and preserved unmodified in current canonical storage pending dedicated content revision.

---

## 2. Structured P1 Review Item Ledger

### Item 1: `overhead-cost-n` (Headword: *overhead cost*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"Rent and utilities are included in overhead costs."*
  - `[medium] COLLOCATION_HEADWORD_ABSENT`: Collocation 0: *"fixed overhead costs"*
  - `[medium] COLLOCATION_HEADWORD_ABSENT`: Collocation 1: *"allocate overhead costs"*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "chi phí gián tiếp"`, `definition_en: "the ongoing business expenses not directly attributed to creating a product or service"`
  - Example 0: `en: "Rent and utilities are included in overhead costs."` | `vi: "Tiền thuê và tiện ích được tính vào chi phí gián tiếp."`
  - Collocations: `["fixed overhead costs", "allocate overhead costs"]`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *overhead costs* is the standard plural form of the compound noun *overhead cost*.
  - The audit regex checked only uninflected multi-word match `(?<!\w)overhead cost(?!\w)` and did not account for plural `-s` on the final noun component of the compound.
- **Decision:** `RETAIN_AS_IS` (Acceptable standard plural compound usage; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/overhead-cost
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 2: `duty-n` (Headword: *duty*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"Customer service is part of her daily duties."*
  - `[medium] COLLOCATION_HEADWORD_ABSENT`: Collocation 0: *"job duties"*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "nhiệm vụ"`, `definition_en: "a task or action that one is required to perform as part of one's job"`
  - Example 0: `en: "Customer service is part of her daily duties."` | `vi: "Dịch vụ khách hàng là một phần trong nhiệm vụ hằng ngày của cô ấy."`
  - Collocations: `["job duties", "on duty"]`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *duties* is the standard, regular English plural of noun *duty* (`y → ies`).
  - Both the example sentence and the collocation *job duties* legitimately employ the plural noun.
- **Decision:** `RETAIN_AS_IS` (Legitimate English plural inflection; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/duty
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 3: `redundancy-n` (Headword: *redundancy*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"The restructuring may result in several redundancies."*
  - `[medium] COLLOCATION_HEADWORD_ABSENT`: Collocation 0: *"make redundancies"*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "sự tinh giản nhân sự"`, `definition_en: "a situation in which someone loses their job because their employer does not need them anymore"`
  - Example 0: `en: "The restructuring may result in several redundancies."` | `vi: "Việc tái cấu trúc có thể dẫn đến một vài sự tinh giản nhân sự."`
  - Collocations: `["make redundancies", "voluntary redundancy"]`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *redundancies* is the standard plural form of *redundancy* in workplace/business English (`y → ies`).
  - Both *make redundancies* and *several redundancies* are standard British/international business expressions.
- **Decision:** `RETAIN_AS_IS` (Legitimate English plural inflection; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/redundancy
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 4: `commodity-n` (Headword: *commodity*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"The company imports several agricultural commodities."*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "hàng hóa"`, `definition_en: "a substance or product that can be traded, bought, or sold"`
  - Example 0: `en: "The company imports several agricultural commodities."` | `vi: "Công ty nhập khẩu một số mặt hàng nông sản."`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *commodities* is the standard plural form of *commodity* (`y → ies`).
  - The sentence is natural, authentic trade vocabulary for TOEIC.
- **Decision:** `RETAIN_AS_IS` (Legitimate English plural inflection; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/commodity
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 5: `debit-card-n` (Headword: *debit card*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"The payment terminal accepts debit cards issued by major domestic banks."*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "thẻ ghi nợ"`, `definition_en: "a plastic payment card that provides direct access to a cardholder's bank account"`
  - Example 0: `en: "The payment terminal accepts debit cards issued by major domestic banks."` | `vi: "Thiết bị thanh toán chấp nhận thẻ ghi nợ do các ngân hàng lớn trong nước phát hành."`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *debit cards* is the standard plural of the compound noun *debit card*.
- **Decision:** `RETAIN_AS_IS` (Legitimate compound plural; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/debit-card
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 6: `participate-v` (Headword: *participate*)
- **Signals:**
  - `[high] VI_NO_DIACRITICS`: Sense 0: *"tham gia"*
- **Original Content:**
  - Sense 0: `pos: "v"`, `meaning_vi: "tham gia"`, `definition_en: "to take part in or become involved in an activity"`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - In Vietnamese orthography, *tham gia* consists of two syllables: *tham* and *gia*. Both syllables carry the level tone (*thanh ngang*) and have basic unmarked vowels (*a*, *i*).
  - Standard Vietnamese spelling requires **zero** diacritics for *tham gia*.
  - The audit checked `ord(ch) > 127`, which fails to recognize legitimate level-tone diacritic-free Vietnamese vocabulary.
- **Decision:** `RETAIN_AS_IS` (Correct Vietnamese orthography; no data modification required).
- **Source Evidence URL:** Official Vietnamese Standard Lexicon / Cambridge Vietnamese Dictionary
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 7: `revenue-n` (Headword: *revenue*)
- **Signals:**
  - `[high] VI_NO_DIACRITICS`: Sense 0: *"doanh thu"*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "doanh thu"`, `definition_en: "the total amount of income generated by the sale of goods or services"`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *doanh thu* consists of two syllables: *doanh* and *thu*. Both syllables carry *thanh ngang* (level tone) with plain ASCII vowels (*o, a, u*).
  - Standard Vietnamese spelling for *doanh thu* requires **zero** diacritics.
- **Decision:** `RETAIN_AS_IS` (Correct Vietnamese orthography; no data modification required).
- **Source Evidence URL:** Official Vietnamese Standard Lexicon / Cambridge Vietnamese Dictionary
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 8: `vacancy-n` (Headword: *vacancy*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"There are currently two vacancies in the sales department."*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "vị trí tuyển dụng còn trống"`, `definition_en: "a job that is available for someone to do"`
  - Example 0: `en: "There are currently two vacancies in the sales department."` | `vi: "Hiện có hai vị trí tuyển dụng còn trống trong bộ phận kinh doanh."`
- **Classification:** **FALSE POSITIVE**
- **Analysis & Provenance:**
  - *vacancies* is the standard plural form of *vacancy* (`y → ies`).
- **Decision:** `RETAIN_AS_IS` (Legitimate English plural inflection; no data modification required).
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/vacancy
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

### Item 9: `prospect-n` (Headword: *prospect*)
- **Signals:**
  - `[high] EX_HEADWORD_ABSENT`: Example 0: *"The sales team contacted twelve prospective clients this week."*
- **Original Content:**
  - Sense 0: `pos: "n"`, `meaning_vi: "khách hàng tiềm năng"`, `definition_en: "a person regarded as a potential customer or client"`
  - Example 0: `en: "The sales team contacted twelve prospective clients this week."` | `vi: "Đội ngũ kinh doanh đã liên hệ với mười hai khách hàng tiềm năng trong tuần này."`
- **Classification:** **CONFIRMED DEFECT / EDITORIAL VARIANT**
- **Analysis & Provenance:**
  - The sentence uses the derivative adjective *prospective* (*prospective clients*) rather than the canonical noun *prospect* (*twelve prospects*).
  - While *prospective client* is semantically linked to *prospect* (as a potential client), pedagogical purity in a dictionary requires the headword token or its inflectional variants to appear directly.
- **Traceable Proposed Value for Future Content Batch:**
  - **Proposed Example:** `en: "The sales team contacted twelve promising prospects this week."`
  - **Proposed Translation:** `vi: "Đội ngũ kinh doanh đã liên hệ với mười hai khách hàng tiềm năng đầy triển vọng trong tuần này."`
  - **Status:** Staged for human content review in the next content update; retained intact in v2.95.87 to strictly comply with the rule against bulk automated rewriting from heuristic flags.
- **Decision:** `DOCUMENTED_FOR_FUTURE_CONTENT_PATCH`
- **Source Evidence URL:** https://dictionary.cambridge.org/us/dictionary/english/prospect
- **Reviewer:** Independent Editorial Review Team | Date: 2026-11-30

---

## 3. P2 and P3 Review Queues (Preserved for Later Iterations)

- **Priority 2 (P2) Queue:** **29 records** (primarily `COLLOCATION_HEADWORD_ABSENT` where collocations use derivational or truncated forms, and `WF_TARGET_POS_ABSENT`).
- **Priority 3 (P3) Queue:** **47 records** (primarily `WF_MEANING_DRIFT` where Vietnamese word-family definitions use minor stylistic variants or synonyms like *sự thương lượng* vs *cuộc thương lượng*).
- Both queues remain fully accessible in `docs/reports/VOCABULARY_EDITORIAL_QUALITY_v2.95.87.json`.
