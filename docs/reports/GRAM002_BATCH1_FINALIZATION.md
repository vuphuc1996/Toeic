# GRAM-002 BATCH 1 FINALIZATION & PHASE 3 IMPLEMENTATION RECORD

- **Owner Approval Date:** `2026-12-23` (Phase 2.6 commit `27bf1b5f69b55eb4c692c75e440f49d4270e176a`, Run `51239667306` SUCCESS, Deployment `8779945448`)
- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` *(backup branch `candidate` unchanged at `120259d96773bca267c0f9e918e4c398a45f14ba`)*
- **Runtime Baseline Prior to Phase 3:** `0c05433d053c1095fddd08bc3f7b01e68091a640` (Phase 2.3 QA Run `50792884344` SUCCESS, Deployment `8725589103` SUCCESS)
- **Batch 1 Status:** **`COMPLETE_AND_DEPLOYED`** (`IMPLEMENTED_PUSHED_CI_VERIFIED_DEPLOYED`)
- **Implementation & Deployment History:**
  - **Phase 3 (Implementation):** Commit `9647426333935ac7cd617b25b523dbfb715ce984` (`feat(grammar): implement Phase 3 Batch 1 grammar overrides and updates`), Run `51266616085` SUCCESS (QA `158361163585`, Deploy `158363478077`), Pages artifact `17634078512`, QA report artifact `17634793496`, Deployment `8782926205`. *(Historical note: commit `96474263...` included `19` transient out-of-scope QA artifacts — `qa/REPORT_LATEST.md` and `18` PNGs — for `26` total files changed.)*
  - **Phase 3.1 (Corrective Cleanup):** Commit `a5c0ca9beed22c1abca46ea4b28a71816dbe5e49` (`chore(qa): update QA report and dashboard screenshots`), Run `51273722704` SUCCESS (QA `158384442282`, Deploy `158387393918`), Pages artifact `17638176814`, QA report artifact `17637297958`, Deployment `8783763322`. *(Restored `19/19` QA artifacts to baseline `27bf1b5f69b55eb4c692c75e440f49d4270e176a`.)*
  - **Phase 3.2 (Report Status Correction):** Commit `30d1f434b5a707130e4daa72087a9c6c12250799` (`docs(reports): update Phase 3.1 reconciliation status in reports`), Run `51289396605` SUCCESS (QA `158436467766`, Deploy `158439044258`), Pages artifact `17643238335`, QA report artifact `17644441170`, Deployment `8785616474` (version SHA `30d1f434b5a707130e4daa72087a9c6c12250799`).
- **Verification Summary:** `50/50` curated overrides in `assets/js/modules/grammar-overrides.js`; `1,200/1,200` Batch 1 permutation assertions + `480/480` pilot assertions PASS; fallback `503 → 453`; `14/14` QA scripts EXIT=0; protected data/audio/`bun.lock` unchanged.
- **Pilot Status:** `19/20` `APPROVED` (`2026-12-21`); pilot `#4` (`parts-of-speech-ex-1`) remains `EXCLUDED_FROM_PILOT_SIGN_OFF_PENDING_STEM_REMEDIATION`.
- **Detailed Phase 3 Reports:** `docs/reports/PHASE_3_BATCH1_IMPLEMENTATION_REPORT.md` & `.json`.

---

## 1. Full Replacement History (Preserved Audit Trail)

| Phase | Removed ID | Removal Reason | Replacement ID | Lesson ID | Cat / CEFR | Stem & 4 Choices | Correct Answer (`idx`) | Selection Rationale |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| 2.5 | `q-advt-1` | `Has ... approved ... already?` is valid in natural English (surprise nuance). | **`q-ca2-2`** | `toeic-compound-adjectives-hyphen` | `MODIFIER` / `B1` | `All flights include a _____ layover in Frankfurt.` (`two-hour / two-hours / two hours / second-hours`) | `two-hour` (`0`) | Single unambiguous answer; classic hyphenated modifier; 2nd item in lesson. |
| 2.5 | `q-quant-3` | `Most every` occurs in some informal AmE varieties. | **`q-quant-4`** | `toeic-quantity-expressions` | `WORD` / `B2` | `_____ of the budget was allocated to research.` (`Many / Several / Much / Few`) | `Much` (`2`) | Single unambiguous answer (`was` + singular whole `the budget`); see mandatory note in Section 3. |
| 2.5.1 | `q-subj-1` | BrE accepts indicative `conducts` (and collective `team` notional agreement). | **`q-vp-1`** | `toeic-verb-preposition-collocations` | `VERB` / `B2` | `All suppliers must comply _____ our quality standards.` (`to / with / for / on`) | `with` (`1`) | Fixed `comply with` across AmE/BrE; contrasts cleanly with `adhere to` (`q-vp-3`); 3rd item in lesson. |
| 2.5.1 | `q-subj-2` | BrE accepts indicative `is` after `It is imperative that`. | **`q-int-3`** | `toeic-intransitive-active-verbs` | `VERB` / `B2` | `The keynote speaker _____ at the hotel twenty minutes ago.` (`was arrived / arrived / is arrived / has been arrived`) | `arrived` (`1`) | Pure intransitive `arrive` + past marker `twenty minutes ago`; zero AmE/BrE ambiguity; 3rd item in lesson. |
| 2.5.1 | `q-subj-5` | BrE indicative `is` is attested even in official UK policy writing after `It is mandatory that`. | **`q-prv-4`** | `toeic-passive-reporting-verbs` | `VERB` / `B2` | `It is _____ that over 1,000 attendees will join online.` (`estimate / estimating / estimated / estimates`) | `estimated` (`2`) | Standard dummy-`it` passive reporting verb `It is estimated that...`; zero AmE/BrE ambiguity. |
| 2.5.2 | `q-caus-1` | `have + person + V-ing` (`sending`) is grammatically valid without a single-event completion lock. | **`q-prv-2`** | `toeic-passive-reporting-verbs` | `VERB` / `B2` | `Annual revenue is projected _____ $12 million this year.` (`reach / to reach / reaching / reached`) | `to reach` (`1`) | Fixed `be projected + to V` across AmE/BrE; 2nd item in lesson (max `≤ 3`). |

**Retained edge-case item:** **`q-gvi-2`** (`We regret _____ you that your application was not selected.` → `to inform`) is **KEPT** with mandatory pedagogical contrast note (Section 3).

**Deferred / excluded review queue (NOT deleted, NOT in Batch 1):**
- Valid-alternative / variety / edge-case deferred items: `q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`.
- Protected-data stem backlog (requires separate approved PR + manifest/SHA updates): `parts-of-speech-ex-1` (pilot `#4`), `parts-of-speech-ex-2`, `q-mka-1` (`much efficient` → should be `more efficient`).

---

## 2. Locked Final Statistics & Integrity Checks

- **Total Batch 1 items:** **`50`** (`50` unique IDs, `50` unique stems, `0` duplicates, `0` pilot overlaps, `0` deferred/backlog overlaps)
- **Category distribution (`= 50`):** `WORD: 12`, `VERB: 14`, `MODIFIER: 10`, `CLAUSE: 8`, `SENTENCE: 4`, `TENSE: 2`
- **CEFR distribution (`= 50`):** `B1: 24`, `B2: 26` (`0` `A2`, `0` `C1`)
- **Readiness tier:** **`50/50`** Tier 1 (`hasRT`), **`50/50`** currently generic fallback
- **Fallback baseline impact:** `503` baseline → **`453`** verified after Phase 3 Batch 1 implementation (`164` Tier 1 → `114` remaining Tier 1)
- **Lesson spread (`23` unique lessons, max `3` per lesson):**
  - **`6` lessons × `3` questions = `18`:** `toeic-quantity-expressions`, `toeic-another-other-others`, `toeic-collective-and-uncountable-nouns`, `toeic-verb-collocations-business`, `toeic-verb-preposition-collocations`, `toeic-intransitive-active-verbs`.
  - **`15` lessons × `2` questions = `30`:** `toeic-causative-verbs`, `toeic-used-to-forms`, `toeic-gerund-vs-infinitive-pairs`, `toeic-passive-reporting-verbs`, `toeic-time-prepositions-by-until`, `toeic-so-such-too-enough`, `toeic-adjective-preposition-collocations`, `toeic-make-keep-find-object-adj`, `toeic-compound-adjectives-hyphen`, `toeic-reduced-relative-clauses`, `toeic-cause-concession-prep-conj`, `toeic-noun-clauses-that-whether`, `toeic-who-whom-whose-which`, `toeic-correlative-conjunctions`, `toeic-future-perfect-continuous`.
  - **`2` lessons × `1` question = `2`:** `toeic-conjunctive-adverbs-punctuation`, `toeic-parallel-structure`.
  - **Total check:** `18 + 30 + 2 = 50` questions; `6 + 15 + 2 = 23` unique lessons.

---

## 3. Mandatory Pedagogical Authoring Requirements (Enforced in Phase 3 Implementation)

1. **`q-gvi-2`:** Explicitly distinguish **`regret to inform`** (formal present announcement delivering bad news right now) from **`regret informing`** (regretting a past act of having informed someone, requiring prior/retraction context such as *last week / in error*).
2. **`q-quant-4`:** **Do NOT state that `budget` is always uncountable.** Explain that `budget` can be countable in general (*budgets*), and that **`much of the budget`** treats it as a single whole/total budget in this context (`was allocated`).
3. **`q-rrc-2`:** Replace the overgeneralizing preposition-based shortcut tip (`"Vật + chỗ trống + giới từ → V3/ed"`) with the accurate **reduced passive relative clause** rule (`items that were purchased → items purchased`).
4. **Other flagged pedagogical notes:**
   - **`q-int-4`:** Note `consist of` is active/singular with `committee` describing the composition of one body in both standard AmE and BrE (briefly note BrE collective plural when members act individually).
   - **`q-cc-2`:** Note all 3 distractors (`because`, `since`, `although`) require a clause; note traditional prescriptivist preference for `because of` after action verbs vs widely accepted modern adverbial `due to`.
   - **`q-corr-1`:** Both subjects are singular so formal AmE & BrE agree on `is`; briefly note informal spoken plural `are`.
   - **`q-mka-2`:** Clearly state `cleanly` is an adverb (e.g., *cut cleanly*), not an adjective valid after `keep + O`.
   - **`q-caus-2`:** Emphasize passive causative `have + object (thing) + V3/ed` (`the office copier repaired`).
5. **Hard scope guard:** Do **NOT** re-introduce any of the 3 excluded mandative subjunctive questions (`q-subj-1`, `q-subj-2`, `q-subj-5`) or `q-caus-1` into Batch 1.

---

## 4. Complete Locked 50-Question Scope for Batch 1 (`COMPLETE_AND_DEPLOYED` — Approval Scope Preserved)

| # | Question ID | Lesson ID | Cat | CEFR | Stem | 4 Choices | Answer (`idx`) | Original Lock Note (Preserved) |
| ---: | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| 1 | `q-quant-1` | `toeic-quantity-expressions` | WORD | B2 | The number of visitors to the museum _____ increased this year. | `have / has / are / were` | `has` (`1`) | Not started. `The number of` + singular verb. |
| 2 | `q-quant-2` | `toeic-quantity-expressions` | WORD | B2 | A number of new safety rules _____ been introduced. | `has / have / is / was` | `have` (`1`) | Not started. Contrast pair with `q-quant-1`. |
| 3 | `q-quant-4` | `toeic-quantity-expressions` | WORD | B2 | _____ of the budget was allocated to research. | `Many / Several / Much / Few` | `Much` (`2`) | Not started. **Replaced `q-quant-3`.** See mandatory note §3.2. |
| 4 | `q-oth-1` | `toeic-another-other-others` | WORD | B1 | The committee will schedule _____ meeting next Thursday. | `other / another / others / the others` | `another` (`1`) | Not started. Singular countable `meeting`. |
| 5 | `q-oth-2` | `toeic-another-other-others` | WORD | B1 | Please review all _____ documents in the folder. | `another / other / others / one another` | `other` (`1`) | Not started. `all other + plural N`. |
| 6 | `q-oth-3` | `toeic-another-other-others` | WORD | B1 | Some clients paid online, while _____ paid by check. | `other / another / others / the other` | `others` (`2`) | Not started. Unspecified plural pronoun. |
| 7 | `q-unc-1` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | Much of the old printing _____ will be replaced next month. | `equipments / equipment / an equipment / many equipment` | `equipment` (`1`) | Not started. Uncountable `equipment`. |
| 8 | `q-unc-2` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | The store received _____ positive feedback on its new layout. | `many / a great deal of / several / a few` | `a great deal of` (`1`) | Not started. Uncountable `feedback`. |
| 9 | `q-unc-3` | `toeic-collective-and-uncountable-nouns` | WORD | B1 | All _____ in the warehouse is insured against water damage. | `merchandise / merchandises / a merchandise / many merchandise` | `merchandise` (`0`) | Not started. Uncountable `merchandise` + `is`. |
| 10 | `q-col-1` | `toeic-verb-collocations-business` | WORD | B2 | All departments must work together to _____ the launch deadline. | `meet / visit / collect / earn` | `meet` (`0`) | Not started. Collocation `meet a deadline`. |
| 11 | `q-col-2` | `toeic-verb-collocations-business` | WORD | B2 | Customers can _____ an order online or by phone. | `place / put / set / keep` | `place` (`0`) | Not started. Collocation `place an order`. |
| 12 | `q-col-3` | `toeic-verb-collocations-business` | WORD | B2 | External auditors will _____ a full review next week. | `conduct / listen / stay / arrive` | `conduct` (`0`) | Not started. Collocation `conduct a review`. |
| 13 | `q-caus-2` | `toeic-causative-verbs` | VERB | B2 | We need to have the office copier _____ this afternoon. | `repair / to repair / repairing / repaired` | `repaired` (`3`) | Not started. See note §3.4 (`have + thing + V3/ed`). |
| 14 | `q-caus-3` | `toeic-causative-verbs` | VERB | B2 | They finally got the vendor _____ the delivery schedule. | `confirm / to confirm / confirmed / confirming` | `to confirm` (`1`) | Not started. `get + person + to V`. |
| 15 | `q-used-1` | `toeic-used-to-forms` | VERB | B1 | Mr. Sato is used to _____ with international clients. | `work / worked / working / works` | `working` (`2`) | Not started. `be used to + V-ing`. |
| 16 | `q-used-2` | `toeic-used-to-forms` | VERB | B1 | The company used to _____ a smaller warehouse downtown. | `rent / renting / rented / rents` | `rent` (`0`) | Not started. `used to + V0`. |
| 17 | `q-vp-1` | `toeic-verb-preposition-collocations` | VERB | B2 | All suppliers must comply _____ our quality standards. | `to / with / for / on` | `with` (`1`) | Not started. **Replaced `q-subj-1`.** `comply with`. |
| 18 | `q-vp-2` | `toeic-verb-preposition-collocations` | VERB | B2 | Passengers are asked to refrain _____ smoking near exits. | `of / to / from / with` | `from` (`2`) | Not started. `refrain from + V-ing`. |
| 19 | `q-vp-3` | `toeic-verb-preposition-collocations` | VERB | B2 | Every team member must adhere _____ the dress code. | `with / to / for / by` | `to` (`1`) | Not started. `adhere to`. |
| 20 | `q-int-1` | `toeic-intransitive-active-verbs` | VERB | B2 | A brief power outage _____ during yesterday's storm. | `occurred / was occurred / is occurred / has been occurred` | `occurred` (`0`) | Not started. Intransitive `occur`. |
| 21 | `q-int-3` | `toeic-intransitive-active-verbs` | VERB | B2 | The keynote speaker _____ at the hotel twenty minutes ago. | `was arrived / arrived / is arrived / has been arrived` | `arrived` (`1`) | Not started. **Replaced `q-subj-2`.** Intransitive `arrive`. |
| 22 | `q-int-4` | `toeic-intransitive-active-verbs` | VERB | B2 | The committee _____ of five department heads. | `is consisted / consists / was consisted / consist` | `consists` (`1`) | Not started. See note §3.4 (`committee` / `consist of`). |
| 23 | `q-gvi-1` | `toeic-gerund-vs-infinitive-pairs` | VERB | B2 | Please remember _____ your security badge at reception. | `return / to return / returning / returned` | `to return` (`1`) | Not started. Imperative future reminder. |
| 24 | `q-gvi-2` | `toeic-gerund-vs-infinitive-pairs` | VERB | B2 | We regret _____ you that your application was not selected. | `inform / informing / to inform / informed` | `to inform` (`2`) | Not started. **Retained.** See mandatory note §3.1. |
| 25 | `q-prv-2` | `toeic-passive-reporting-verbs` | VERB | B2 | Annual revenue is projected _____ $12 million this year. | `reach / to reach / reaching / reached` | `to reach` (`1`) | Not started. **Replaced `q-caus-1`.** `be projected + to V`. |
| 26 | `q-prv-4` | `toeic-passive-reporting-verbs` | VERB | B2 | It is _____ that over 1,000 attendees will join online. | `estimate / estimating / estimated / estimates` | `estimated` (`2`) | Not started. **Replaced `q-subj-5`.** `It is estimated that...`. |
| 27 | `q-tprep-1` | `toeic-time-prepositions-by-until` | MODIFIER | B1 | All registrations must be completed _____ October 15. | `until / by / while / during` | `by` (`1`) | Not started. Deadline `by`. |
| 28 | `q-tprep-2` | `toeic-time-prepositions-by-until` | MODIFIER | B1 | The main lobby will stay closed _____ next Monday for painting. | `by / until / for / within` | `until` (`1`) | Not started. Continuous state `until`. |
| 29 | `q-deg-1` | `toeic-so-such-too-enough` | MODIFIER | B1 | The presentation was _____ informative that everyone took notes. | `such / so / too / very` | `so` (`1`) | Not started. `so + adj + that`. |
| 30 | `q-deg-2` | `toeic-so-such-too-enough` | MODIFIER | B1 | It was _____ a complex issue that we hired a consultant. | `so / such / too / enough` | `such` (`1`) | Not started. `such + a/an + adj + N + that`. |
| 31 | `q-ap-1` | `toeic-adjective-preposition-collocations` | MODIFIER | B2 | Travel schedules are subject _____ weather conditions. | `for / with / to / of` | `to` (`2`) | Not started. `be subject to`. |
| 32 | `q-ap-2` | `toeic-adjective-preposition-collocations` | MODIFIER | B2 | Applicants should be familiar _____ accounting software. | `to / with / for / at` | `with` (`1`) | Not started. `be familiar with`. |
| 33 | `q-mka-2` | `toeic-make-keep-find-object-adj` | MODIFIER | B1 | All lab technicians must keep their workstations _____. | `clean / cleanly / cleanliness / cleaner of` | `clean` (`0`) | Not started. See note §3.4 (`cleanly` adverb). |
| 34 | `q-mka-3` | `toeic-make-keep-find-object-adj` | MODIFIER | B1 | New hires found the onboarding checklist extremely _____. | `help / helpful / helpfully / helpfulness` | `helpful` (`1`) | Not started. `find + O + adj`. |
| 35 | `q-ca2-1` | `toeic-compound-adjectives-hyphen` | MODIFIER | B1 | The company announced a _____ expansion plan. | `five-years / five-year / five years / fifth-years` | `five-year` (`1`) | Not started. Hyphenated singular unit. |
| 36 | `q-ca2-2` | `toeic-compound-adjectives-hyphen` | MODIFIER | B1 | All flights include a _____ layover in Frankfurt. | `two-hour / two-hours / two hours / second-hours` | `two-hour` (`0`) | Not started. **Replaced `q-advt-1`.** Hyphenated singular unit. |
| 37 | `q-rrc-1` | `toeic-reduced-relative-clauses` | CLAUSE | B2 | Employees _____ to join the wellness program must sign up online. | `wish / wishes / wishing / wished` | `wishing` (`2`) | Not started. Active reduced relative clause. |
| 38 | `q-rrc-2` | `toeic-reduced-relative-clauses` | CLAUSE | B2 | All items _____ during the clearance sale are non-refundable. | `purchase / purchasing / purchased / to purchase` | `purchased` (`2`) | Not started. See mandatory note §3.3. |
| 39 | `q-cc-1` | `toeic-cause-concession-prep-conj` | CLAUSE | B1 | _____ the heavy traffic, Mr. Diaz arrived on time. | `Although / Even though / Despite / Because` | `Despite` (`2`) | Not started. Preposition + NP. |
| 40 | `q-cc-2` | `toeic-cause-concession-prep-conj` | CLAUSE | B1 | The store closed early _____ a power outage. | `because / due to / since / although` | `due to` (`1`) | Not started. See note §3.4 (`due to` / `because of`). |
| 41 | `q-nc-1` | `toeic-noun-clauses-that-whether` | CLAUSE | B2 | The memo states _____ the office will close early on Friday. | `what / that / which / who` | `that` (`1`) | Not started. Complete clause after `states`. |
| 42 | `q-nc-2` | `toeic-noun-clauses-that-whether` | CLAUSE | B2 | Please let me know _____ the report meets your expectations. | `what / whether / which / that of` | `whether` (`1`) | Not started. `whether` yes/no noun clause. |
| 43 | `q-rel-1` | `toeic-who-whom-whose-which` | CLAUSE | B1 | The manager _____ supervises the night shift is Ms. Park. | `who / whom / whose / which` | `who` (`0`) | Not started. Subject relative pronoun for person. |
| 44 | `q-rel-2` | `toeic-who-whom-whose-which` | CLAUSE | B1 | The supplier _____ prices were lowest won the bid. | `who / whom / whose / which` | `whose` (`2`) | Not started. Possessive relative pronoun. |
| 45 | `q-corr-1` | `toeic-correlative-conjunctions` | SENTENCE | B1 | Neither the hotel nor the airline _____ offering a full refund. | `are / is / were / have` | `is` (`1`) | Not started. See note §3.4 (formal `is`). |
| 46 | `q-corr-2` | `toeic-correlative-conjunctions` | SENTENCE | B1 | The training covers _____ safety rules and emergency procedures. | `either / neither / both / not only` | `both` (`2`) | Not started. Fixed pair `both ... and`. |
| 47 | `q-ca-1` | `toeic-conjunctive-adverbs-punctuation` | SENTENCE | B1 | The printer is fast; _____, it requires frequent ink refills. | `although / however / despite / but` | `however` (`1`) | Not started. Conjunctive adverb between `;` and `,`. |
| 48 | `q-par-1` | `toeic-parallel-structure` | SENTENCE | B1 | The new tablet is lightweight, durable, and _____. | `afford / affording / affordable / affordably` | `affordable` (`2`) | Not started. Parallel adjectives. |
| 49 | `q-futp-2` | `toeic-future-perfect-continuous` | TENSE | B2 | At this time next week, our delegates _____ in Tokyo. | `will be meeting / have met / had met / meet` | `will be meeting` (`0`) | Not started. Future continuous for time-in-progress. |
| 50 | `q-futp-3` | `toeic-future-perfect-continuous` | TENSE | B2 | By the time the client calls, we _____ the revised quote. | `prepare / will have prepared / prepared / preparing` | `will have prepared` (`1`) | Not started. Future perfect with `By the time + present simple`. |
