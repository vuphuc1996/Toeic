# GRAM-002 BATCH 1 FINALIZATION REPORT (Phase 2.5)

- **Date:** `2026-12-21`
- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main`
- **Runtime Baseline SHA:** `0c05433d053c1095fddd08bc3f7b01e68091a640` (QA Run `50792884344` SUCCESS, Deployment `8725589103` SUCCESS)
- **Batch 1 Status:** **`READY_FOR_OWNER_FINAL_APPROVAL`** *(Zero runtime/data/QA files modified; awaiting owner approval of the final 50-item list before implementation.)*

---

## 1. Two Replacements Applied (vs Phase 2.4 Proposal)

| Removed ID | Removal Reason | Replacement ID | Lesson ID | Cat / CEFR | Stem & 4 Choices | Correct Answer (`idx`) | Selection Rationale |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| `q-advt-1` | `Has ... approved ... already?` is valid in natural English (surprise nuance). | **`q-ca2-2`** | `toeic-compound-adjectives-hyphen` | `MODIFIER` / `B1` | `All flights include a _____ layover in Frankfurt.` (`two-hour / two-hours / two hours / second-hours`) | `two-hour` (`0`) | Single unambiguous answer; classic TOEIC hyphenated compound modifier; 2nd item in lesson (max ≤ 3). |
| `q-quant-3` | `Most every` is accepted in some informal AmE varieties. | **`q-quant-4`** | `toeic-quantity-expressions` | `WORD` / `B2` | `_____ of the budget was allocated to research.` (`Many / Several / Much / Few`) | `Much` (`2`) | Single unambiguous answer (`was` + singular mass `the budget`; `Many/Several/Few` require plural countable nouns). *Authoring note:* clarify `budget` is countable in general ("two budgets"), treated as a singular whole/mass here. |

---

## 2. Final Statistics & Integrity Checks

- **Total Batch 1 items:** **`50`** (`0` duplicates, `0` pilot overlaps, `0` excluded backlog IDs)
- **Category distribution (`= 50`):** `WORD: 12`, `VERB: 14`, `MODIFIER: 10`, `CLAUSE: 8`, `SENTENCE: 4`, `TENSE: 2`
- **CEFR distribution (`= 50`):** `B1: 24`, `B2: 26` (`0` `A2`, `0` `C1`)
- **Lesson spread:** `23` unique lessons, max **`3`** questions per lesson
- **Fallback baseline impact:** `503` → projected **`453`** after Batch 1 (`164` Tier 1 → `114` remaining Tier 1)
- **Excluded items:**
  - Protected-data stem backlog: `parts-of-speech-ex-1` (pilot `#4`), `parts-of-speech-ex-2`, `q-mka-1` (`much efficient` → should be `more efficient`).
  - Valid-alternative exclusions (deferred for separate review): `q-advt-1`, `q-quant-3`.

---

## 3. Complete Audited 50-Question List for Batch 1

| # | Question ID | Lesson ID | Cat | CEFR | Stem | 4 Choices | Answer (`idx`) | Audit / Authoring Note |
| ---: | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| 1 | `q-quant-1` | `toeic-quantity-expressions` | WORD | B2 | The number of visitors to the museum _____ increased this year. | `have / has / are / were` | `has` (`1`) | Clean. `The number of` takes singular verb in standard TOEIC. |
| 2 | `q-quant-2` | `toeic-quantity-expressions` | WORD | B2 | A number of new safety rules _____ been introduced. | `has / have / is / was` | `have` (`1`) | Clean. Contrast pair with `q-quant-1`. |
| 3 | `q-quant-4` | `toeic-quantity-expressions` | WORD | B2 | _____ of the budget was allocated to research. | `Many / Several / Much / Few` | `Much` (`2`) | **Replaced `q-quant-3`.** Note: `budget` can be countable in general, treated as singular mass here (`was`). |
| 4 | `q-oth-1` | `toeic-another-other-others` | WORD | B1 | The committee will schedule _____ meeting next Thursday. | `other / another / others / the others` | `another` (`1`) | Clean. Singular countable `meeting`. |
| 5 | `q-oth-2` | `toeic-another-other-others` | WORD | B1 | Please review all _____ documents in the folder. | `another / other / others / one another` | `other` (`1`) | Clean. `all other + plural N`. |
| 6 | `q-oth-3` | `toeic-another-other-others` | WORD | B1 | Some clients paid online, while _____ paid by check. | `other / another / others / the other` | `others` (`2`) | Clean. Unspecified plural pronoun. |
| 7 | `q-unc-1` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | Much of the old printing _____ will be replaced next month. | `equipments / equipment / an equipment / many equipment` | `equipment` (`1`) | Clean. Uncountable `equipment`. |
| 8 | `q-unc-2` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | The store received _____ positive feedback on its new layout. | `many / a great deal of / several / a few` | `a great deal of` (`1`) | Clean. Uncountable `feedback`. |
| 9 | `q-unc-3` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | All _____ in the warehouse is insured against water damage. | `merchandise / merchandises / a merchandise / many merchandise` | `merchandise` (`0`) | Clean. Uncountable `merchandise` + `is`. |
| 10 | `q-col-1` | `toeic-verb-collocations-business` | WORD | B2 | All departments must work together to _____ the launch deadline. | `meet / visit / collect / earn` | `meet` (`0`) | Clean. Collocation `meet a deadline`. |
| 11 | `q-col-2` | `toeic-verb-collocations-business` | WORD | B2 | Customers can _____ an order online or by phone. | `place / put / set / keep` | `place` (`0`) | Clean. Collocation `place an order`. |
| 12 | `q-col-3` | `toeic-verb-collocations-business` | WORD | B2 | External auditors will _____ a full review next week. | `conduct / listen / stay / arrive` | `conduct` (`0`) | Clean. Collocation `conduct a review`. |
| 13 | `q-subj-1` | `toeic-subjunctive-mood` | VERB | B2 | The director recommended that the marketing team _____ a new survey. | `conduct / conducts / conducted / conducting` | `conduct` (`0`) | Clean (AmE/TOEIC mandative subjunctive; briefly note BrE `should conduct` in prose). |
| 14 | `q-subj-2` | `toeic-subjunctive-mood` | VERB | B2 | It is imperative that all safety equipment _____ inspected weekly. | `is / be / was / being` | `be` (`1`) | Clean (AmE/TOEIC mandative subjunctive; note informal/BrE `is` caveat). |
| 15 | `q-subj-5` | `toeic-subjunctive-mood` | VERB | B2 | It is mandatory that the form _____ signed by a supervisor. | `is / be / will be / has been` | `be` (`1`) | Clean (same AmE/TOEIC mandative subjunctive note as `q-subj-2`). |
| 16 | `q-caus-1` | `toeic-causative-verbs` | VERB | B2 | The manager had the assistant _____ the meeting minutes. | `send / to send / sending / sent` | `send` (`0`) | Clean. `have + person + V0`. |
| 17 | `q-caus-2` | `toeic-causative-verbs` | VERB | B2 | We need to have the office copier _____ this afternoon. | `repair / to repair / repairing / repaired` | `repaired` (`3`) | Clean. `have + thing + V3`. |
| 18 | `q-caus-3` | `toeic-causative-verbs` | VERB | B2 | They finally got the vendor _____ the delivery schedule. | `confirm / to confirm / confirmed / confirming` | `to confirm` (`1`) | Clean. `get + person + to V`. |
| 19 | `q-used-1` | `toeic-used-to-forms` | VERB | B1 | Mr. Sato is used to _____ with international clients. | `work / worked / working / works` | `working` (`2`) | Clean. `be used to + V-ing`. |
| 20 | `q-used-2` | `toeic-used-to-forms` | VERB | B1 | The company used to _____ a smaller warehouse downtown. | `rent / renting / rented / rents` | `rent` (`0`) | Clean. `used to + V0`. |
| 21 | `q-vp-2` | `toeic-verb-preposition-collocations` | VERB | B2 | Passengers are asked to refrain _____ smoking near exits. | `of / to / from / with` | `from` (`2`) | Clean. `refrain from + V-ing`. |
| 22 | `q-vp-3` | `toeic-verb-preposition-collocations` | VERB | B2 | Every team member must adhere _____ the dress code. | `with / to / for / by` | `to` (`1`) | Clean. `adhere to`. |
| 23 | `q-int-1` | `toeic-intransitive-active-verbs` | VERB | B2 | A brief power outage _____ during yesterday's storm. | `occurred / was occurred / is occurred / has been occurred` | `occurred` (`0`) | Clean. Intransitive `occur`. |
| 24 | `q-int-4` | `toeic-intransitive-active-verbs` | VERB | B2 | The committee _____ of five department heads. | `is consisted / consists / was consisted / consist` | `consists` (`1`) | Clean (AmE/TOEIC treats `committee` as singular body; briefly note BrE collective plural in prose). |
| 25 | `q-gvi-1` | `toeic-gerund-vs-infinitive-pairs` | VERB | B2 | Please remember _____ your security badge at reception. | `return / to return / returning / returned` | `to return` (`1`) | Clean. Imperative future reminder. |
| 26 | `q-gvi-2` | `toeic-gerund-vs-infinitive-pairs` | VERB | B2 | We regret _____ you that your application was not selected. | `inform / informing / to inform / informed` | `to inform` (`2`) | Clean. Formal `regret to inform`. |
| 27 | `q-tprep-1` | `toeic-time-prepositions-by-until` | MODIFIER | B1 | All registrations must be completed _____ October 15. | `until / by / while / during` | `by` (`1`) | Clean. Deadline `by`. |
| 28 | `q-tprep-2` | `toeic-time-prepositions-by-until` | MODIFIER | B1 | The main lobby will stay closed _____ next Monday for painting. | `by / until / for / within` | `until` (`1`) | Clean. Continuous state `until`. |
| 29 | `q-deg-1` | `toeic-so-such-too-enough` | MODIFIER | B1 | The presentation was _____ informative that everyone took notes. | `such / so / too / very` | `so` (`1`) | Clean. `so + adj + that`. |
| 30 | `q-deg-2` | `toeic-so-such-too-enough` | MODIFIER | B1 | It was _____ a complex issue that we hired a consultant. | `so / such / too / enough` | `such` (`1`) | Clean. `such + a/an + adj + N + that`. |
| 31 | `q-ap-1` | `toeic-adjective-preposition-collocations` | MODIFIER | B2 | Travel schedules are subject _____ weather conditions. | `for / with / to / of` | `to` (`2`) | Clean. `be subject to`. |
| 32 | `q-ap-2` | `toeic-adjective-preposition-collocations` | MODIFIER | B2 | Applicants should be familiar _____ accounting software. | `to / with / for / at` | `with` (`1`) | Clean. `be familiar with`. |
| 33 | `q-mka-2` | `toeic-make-keep-find-object-adj` | MODIFIER | B1 | All lab technicians must keep their workstations _____. | `clean / cleanly / cleanliness / cleaner of` | `clean` (`0`) | Clean. Note `cleanly` is an adverb (e.g., *cut cleanly*), not valid after `keep + O`. |
| 34 | `q-mka-3` | `toeic-make-keep-find-object-adj` | MODIFIER | B1 | New hires found the onboarding checklist extremely _____. | `help / helpful / helpfully / helpfulness` | `helpful` (`1`) | Clean. `find + O + adj`. |
| 35 | `q-ca2-1` | `toeic-compound-adjectives-hyphen` | MODIFIER | B1 | The company announced a _____ expansion plan. | `five-years / five-year / five years / fifth-years` | `five-year` (`1`) | Clean. Hyphenated singular unit. |
| 36 | `q-ca2-2` | `toeic-compound-adjectives-hyphen` | MODIFIER | B1 | All flights include a _____ layover in Frankfurt. | `two-hour / two-hours / two hours / second-hours` | `two-hour` (`0`) | **Replaced `q-advt-1`.** Clean hyphenated singular unit. |
| 37 | `q-rrc-1` | `toeic-reduced-relative-clauses` | CLAUSE | B2 | Employees _____ to join the wellness program must sign up online. | `wish / wishes / wishing / wished` | `wishing` (`2`) | Clean. Active reduced relative clause. |
| 38 | `q-rrc-2` | `toeic-reduced-relative-clauses` | CLAUSE | B2 | All items _____ during the clearance sale are non-refundable. | `purchase / purchasing / purchased / to purchase` | `purchased` (`2`) | Clean. *Authoring note:* replace existing overgeneralizing shortcut tip with accurate passive reduced relative rule. |
| 39 | `q-cc-1` | `toeic-cause-concession-prep-conj` | CLAUSE | B1 | _____ the heavy traffic, Mr. Diaz arrived on time. | `Although / Even though / Despite / Because` | `Despite` (`2`) | Clean. Preposition + NP. |
| 40 | `q-cc-2` | `toeic-cause-concession-prep-conj` | CLAUSE | B1 | The store closed early _____ a power outage. | `because / due to / since / although` | `due to` (`1`) | Clean (modern AmE/TOEIC accepts adverbial `due to`; note `because of` as synonym). |
| 41 | `q-nc-1` | `toeic-noun-clauses-that-whether` | CLAUSE | B2 | The memo states _____ the office will close early on Friday. | `what / that / which / who` | `that` (`1`) | Clean. Complete clause after `states`. |
| 42 | `q-nc-2` | `toeic-noun-clauses-that-whether` | CLAUSE | B2 | Please let me know _____ the report meets your expectations. | `what / whether / which / that of` | `whether` (`1`) | Clean. `whether` yes/no noun clause. |
| 43 | `q-rel-1` | `toeic-who-whom-whose-which` | CLAUSE | B1 | The manager _____ supervises the night shift is Ms. Park. | `who / whom / whose / which` | `who` (`0`) | Clean. Subject relative pronoun for person. |
| 44 | `q-rel-2` | `toeic-who-whom-whose-which` | CLAUSE | B1 | The supplier _____ prices were lowest won the bid. | `who / whom / whose / which` | `whose` (`2`) | Clean. Possessive relative pronoun. |
| 45 | `q-corr-1` | `toeic-correlative-conjunctions` | SENTENCE | B1 | Neither the hotel nor the airline _____ offering a full refund. | `are / is / were / have` | `is` (`1`) | Clean (formal proximity agreement with singular `the airline`; briefly note informal plural usage). |
| 46 | `q-corr-2` | `toeic-correlative-conjunctions` | SENTENCE | B1 | The training covers _____ safety rules and emergency procedures. | `either / neither / both / not only` | `both` (`2`) | Clean. Fixed pair `both ... and`. |
| 47 | `q-ca-1` | `toeic-conjunctive-adverbs-punctuation` | SENTENCE | B1 | The printer is fast; _____, it requires frequent ink refills. | `although / however / despite / but` | `however` (`1`) | Clean. Conjunctive adverb between `;` and `,`. |
| 48 | `q-par-1` | `toeic-parallel-structure` | SENTENCE | B1 | The new tablet is lightweight, durable, and _____. | `afford / affording / affordable / affordably` | `affordable` (`2`) | Clean. Parallel adjectives. |
| 49 | `q-futp-2` | `toeic-future-perfect-continuous` | TENSE | B2 | At this time next week, our delegates _____ in Tokyo. | `will be meeting / have met / had met / meet` | `will be meeting` (`0`) | Clean. Future continuous for time-in-progress. |
| 50 | `q-futp-3` | `toeic-future-perfect-continuous` | TENSE | B2 | By the time the client calls, we _____ the revised quote. | `prepare / will have prepared / prepared / preparing` | `will have prepared` (`1`) | Clean. Future perfect with `By the time + present simple`. |
