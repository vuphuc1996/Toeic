# TOEIC Dictionary v2.95.98 — Missing US IPA Review Backlog

Date: 2026-12-03 · Primary branch: `candidate` · Canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,441** |
| US IPA populated | **1,311** |
| US IPA blank / review backlog | **130** |
| US IPA coverage | **90.98%** |
| Missing share | **9.02%** |

Reconciliation: **1,311 populated + 130 blank = 1,441 canonical headwords**. Counts are computed from all 26 canonical A–Z shards; historical batch totals are not used as a substitute.

## Backlog by initial letter

| Letter | Blank records | Letter | Blank records |
|---|---:|---|---:|
| A | 13 | N | 3 |
| B | 8 | O | 6 |
| C | 20 | P | 13 |
| D | 4 | Q | 0 |
| E | 3 | R | 11 |
| F | 3 | S | 13 |
| G | 3 | T | 3 |
| H | 0 | U | 2 |
| I | 8 | V | 3 |
| J | 3 | W | 4 |
| K | 1 | X | 0 |
| L | 2 | Y | 0 |
| M | 3 | Z | 1 |
| **A–M subtotal** | **71** | **N–Z subtotal** | **59** |

Total remaining: **130**.

## Remaining backlog by existing editorial CEFR tags

| CEFR tag | Headwords |
|---|---:|
| A2 | 4 |
| B1 | 27 |
| B2 | 74 |
| C1 | 25 |
| **Total** | **130** |

These are current editorial CEFR tags attached to the blank headwords. They are not external CEFR certification and are not used to infer pronunciation.

## Human-review classification of the 130 remaining blank records

- **Multi-word open/hyphenated business compounds (107 entries):** e.g., `accounts payable`, `access badge`, `notice period`, `safety stock` (including 22 currently blank open/hyphenated records from Batch 032; two exact-headword compounds were populated through IPA-010, six through IPA-011, three through IPA-012, two through IPA-013, and four through IPA-014). `forklift-n` is not counted in this group; it is classified only in the policy-locked group below. Also kept blank in this group as `reviewed_unresolved` after IPA-013 check: `cold-call-n` (POS stress divergence), `job-fair-n`, `packing-list-n`, `security-deposit-n` (no Cambridge US IPA).
- **Multi-POS divergent stress/vowel headwords (5 entries):** `advocate-vn`, `affiliate-n`, `approximate-adjv`, `delegate-v`, `duplicate-adj` (held per rule 1.2 because canonical schema holds a single `phonetic.us` slot).
- **Competing US pronunciation variants (4 entries):** `asbestos-n`, `inquiry-n`, `retiree-n`, `withdrawal-n`.
- **Policy-locked / specialized derivative single entries (14 entries):** `ventilation-n` (locked blank in v2.71.0 tests), `consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `financing-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `notarized-adj`, `round-trip-adj`, `sole-source-adj`, `underwriting-n`, plus `forklift-n` (held after exact-headword Cambridge source review: the dedicated pronunciation page and Cambridge Academic Content Dictionary display different US transcriptions; see [forklift source review](US_IPA_SOURCE_REVIEW_FORKLIFT_v2.95.98.md)). `backorder-n` and `franchisor-n` were removed from this group after IPA-008 source verification.

## Classification reconciliation

The four review groups are mutually exclusive and reconcile to the live canonical blank-US-IPA inventory: **107** multi-word open/hyphenated compounds + **5** multi-POS divergent headwords + **4** competing US pronunciation variants + **14** policy-locked/specialized entries = **130** unique IDs. `forklift-n` is included only in the 14-entry policy-locked group; the historical Batch 032 intake comprised 39 multi-word compounds and one `forklift-n`; after IPA-010 through IPA-014, 22 compounds remain blank, while `forklift-n` remains policy-locked.

## Current IPA review passes IPA-013 (+6) and IPA-014 (+7)

- **IPA-013** ([report](US_IPA_REVIEW_BATCH_013_v2.95.98.md), [ledger](../../patches/v2.95.98/batch-004-us-ipa-application.json)): Reconciled the 10-item review set against live Cambridge Dictionary HTML. Applied **6** verified exact-headword noun US IPAs (`capital-expenditure-n`, `code-of-conduct-n`, `excess-baggage-n`, `lost-and-found-n`, `parental-leave-n`, `point-of-sale-n`) and kept **4** `reviewed_unresolved` entries blank (`cold-call-n`, `job-fair-n`, `packing-list-n`, `security-deposit-n`).
- **IPA-014** ([report](US_IPA_REVIEW_BATCH_014_v2.95.98.md), [ledger](../../patches/v2.95.98/batch-005-us-ipa-application.json)): Applied **7** additional verified exact-headword compound noun US IPAs (`administrative-leave-n`, `air-duct-n`, `boiler-room-n`, `career-break-n`, `fulfillment-center-n`, `key-performance-indicator-n`, `non-disclosure-agreement-n`).
- Combined inventory impact: **1,298 → 1,311** populated US IPA; **143 → 130** blanks; coverage **90.08% → 90.98%**.

## Current IPA review pass IPA-012 — six exact compound-headword US pronunciations applied

Six existing single-sense noun headwords were checked by canonical ID, exact spelling, POS, matching CEFR estimate and empty prior `phonetic.us`. Cambridge pronunciation pages explicitly displayed US forms for all six exact headwords. Only `/phonetic/us` was populated; no IPA was derived from component words or CMUdict.

| Canonical ID | Headword | POS / CEFR | Applied US IPA | Source |
|---|---|---|---|---|
| `balance-sheet-n` | balance sheet | n / B2 | `/ˈbæl.ə ns ˌʃiːt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/balance-sheet) |
| `employment-agency-n` | employment agency | n / B1 | `/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/employment-agency) |
| `job-description-n` | job description | n / B1 | `/ˈdʒɑːb dɪˌskrɪp.ʃ ə n/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/job-description) |
| `loading-bay-n` | loading bay | n / B1 | `/ˈloʊdɪŋ ˌbeɪ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/loading-bay) |
| `service-charge-n` | service charge | n / B2 | `/ˈsɝː.vɪs ˌtʃɑːrdʒ/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/service-charge) |
| `working-capital-n` | working capital | n / C1 | `/ˈwɝː.kɪŋ ˌkæp.ɪ.t̬ə l/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/working-capital) |

The six source transcriptions are retained as displayed by Cambridge. In particular, `loading bay` is a British term for which Cambridge lists `loading dock` as the US equivalent; the record's headword and transcription are still kept source-faithful rather than renamed.

- Inventory impact: **1,292 → 1,298** populated US IPA; **149 → 143** blanks; coverage **89.66% → 90.08%**.
- All six records leave the multi-word/hyphenated compound group; groups now reconcile as **120 + 5 + 4 + 14 = 143**.
- Only six previously blank `phonetic.us` values changed. Exact source URLs, identity guards and zero-change invariants are in [IPA-012 review report](US_IPA_REVIEW_BATCH_012_v2.95.98.md) and [guarded application ledger](../../patches/v2.95.98/batch-003-us-ipa-application.json).
- B/E/J/L/S/W shard integrity fingerprints were refreshed; Service Worker cache revision advances from `friendly-study-v20` to `friendly-study-v21` to refresh those changed runtime shards. App/data release remains v2.95.98.

## IPA review pass IPA-010 — five exact compound-headword US pronunciations applied

Five existing compound headwords were checked by canonical ID, exact spelling, noun POS, current CEFR tag and empty prior `phonetic.us`. Cambridge's exact-headword pronunciation pages explicitly display the US values for `annual leave`, `air freight`, `background check`, `brand awareness` and `cash flow`. Only `/phonetic/us` was updated. The source strings were retained as displayed; no constituent-word composition, CMUdict conversion or spelling-based inference was used. See [IPA-010 source review](US_IPA_REVIEW_BATCH_010_v2.95.98.md) and [guarded application ledger](../../patches/v2.95.98/batch-001-us-ipa-application.json).

## IPA review pass IPA-011 — 14 exact compound-headword US pronunciations applied

Fourteen existing single-sense noun headwords were checked by canonical ID, exact spelling, POS, current CEFR estimate and empty prior `phonetic.us`. Cambridge Dictionary's pronunciation pages displayed explicit US forms for all 14 exact headwords. Only `/phonetic/us` was populated; no pronunciation was composed from constituent words or inferred from CMUdict.

| Canonical ID | Headword | POS / CEFR | Applied US IPA | Source |
|---|---|---|---|---|
| `direct-deposit-n` | direct deposit | n / B2 | `/ˌdɪ.rekt dɪˈpɑː.zɪt/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/direct-deposit) |
| `exit-interview-n` | exit interview | n / B2 | `/ˈeɡ.zɪt ˌɪn.t̬ɚ.vjuː/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/exit-interview) |
| `expense-account-n` | expense account | n / B1 | `/ɪkˈspens əˌkaʊnt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/expense-account) |
| `fire-drill-n` | fire drill | n / B1 | `/ˈfaɪr ˌdrɪl/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/fire-drill) |
| `focus-group-n` | focus group | n / B2 | `/ˈfoʊ.kəs ˌɡruːp/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/focus-group) |
| `market-share-n` | market share | n / B2 | `/ˈmɑːr.kɪt ˌʃer/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/market-share) |
| `maternity-leave-n` | maternity leave | n / B1 | `/məˈtɝː.nə.t̬i ˌliːv/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/maternity-leave) |
| `pay-raise-n` | pay raise | n / B1 | `/ˈpeɪ ˌreɪz/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/pay-raise) |
| `petty-cash-n` | petty cash | n / B2 | `/ˌpet̬.i ˈkæʃ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/petty-cash) |
| `power-outage-n` | power outage | n / B2 | `/ˈpaʊ.ɚ ˌaʊ.t̬ɪdʒ/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/power-outage) |
| `sick-leave-n` | sick leave | n / B1 | `/ˈsɪk ˌliːv/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/sick-leave) |
| `smoke-detector-n` | smoke detector | n / B1 | `/ˈsmoʊk dɪˌtek.tɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/smoke-detector) |
| `time-zone-n` | time zone | n / A2 | `/ˈtaɪm ˌzoʊn/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/time-zone) |
| `work-permit-n` | work permit | n / B1 | `/ˈwɝːk pɚˌmɪt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/work-permit) |

Identity guards and exact source transcriptions are recorded in [IPA-011 review report](US_IPA_REVIEW_BATCH_011_v2.95.98.md) and [guarded application ledger](../../patches/v2.95.98/batch-002-us-ipa-application.json). Canonical identity, definitions, Vietnamese meanings, CEFR values, examples, collocations, topics, relationships, IndexedDB v1 and learner data remain unchanged.

- Inventory impact: **1,278 → 1,292** populated US IPA; **163 → 149** blanks; coverage **88.69% → 89.66%**.
- All 14 records are in the multi-word/hyphenated compound group; groups now reconcile as **126 + 5 + 4 + 14 = 149**.
- Batch 032's original `leftBlank=40` remains historical source metadata; two records were populated in IPA-010 and 14 additional existing records were populated by IPA-011 only where exact source evidence matched; six belong to Batch 032 and eight to other canonical batches.

## IPA review pass IPA-005 — 9 exact-headword US values applied

Nine remaining headwords were matched to their exact Cambridge Dictionary pronunciation pages. Each canonical record was checked by ID, exact headword, POS, existing CEFR label and an empty prior `phonetic.us` field. Only `/phonetic/us` was updated. See [`patches/v2.95.97/batch-001-us-ipa-application.json`](../../patches/v2.95.97/batch-001-us-ipa-application.json) and [`US_IPA_REVIEW_BATCH_005_v2.95.97.md`](US_IPA_REVIEW_BATCH_005_v2.95.97.md).

## IPA review pass IPA-006 — one exact-headword US value applied

The Cambridge Dictionary pronunciation page for the exact headword **warehouseman** explicitly reports US `/ˈwer.haʊs.mən/`. Canonical identity guard: `warehouseman-n`, POS `n`, CEFR `B1`, and prior `phonetic.us` empty. Only `/phonetic/us` was updated. See [IPA-006 review report](US_IPA_REVIEW_BATCH_006_v2.95.97.md) and [guarded application ledger](../../patches/v2.95.97/batch-003-us-ipa-application.json).


## IPA review pass IPA-007 — one alternate-spelling US value applied

Cambridge lists **non-compliant (also noncompliant)** and gives the US pronunciation `/ˌnɑːn.kəmˈplaɪ.ənt/`. The canonical spelling `noncompliant` is explicitly listed as an alternate spelling on the source page. Identity guard: `noncompliant-adj`, POS `adj`, CEFR `C1`, and prior `phonetic.us` empty. Only `/phonetic/us` was updated. See [IPA-007 report](US_IPA_REVIEW_BATCH_007_v2.95.97.md) and [guarded application ledger](../../patches/v2.95.97/batch-004-us-ipa-application.json).


## IPA review pass IPA-008 — two explicit alternate-spelling US values applied

Cambridge US English lists **backorder** as a US spelling of **back order** and **franchisor** as an alternate spelling of **franchiser**. Both entries provide explicit US pronunciations. Canonical identity guards: `backorder-n` (POS `n`, CEFR `B2`) and `franchisor-n` (POS `n`, CEFR `C1`), each with prior `phonetic.us == ""`. Only `/phonetic/us` was updated. See [IPA-008 source review](US_IPA_REVIEW_BATCH_008_v2.95.97.md) and [guarded application ledger](../../patches/v2.95.97/batch-005-us-ipa-application.json).


## IPA review pass IPA-009 — one exact hyphenated US pronunciation applied

The canonical headword `year-end` was checked by ID, exact hyphenated spelling, combined POS `n/adj`, CEFR `B1` and empty prior `phonetic.us`. Cambridge's US pronunciation page uses the exact `year-end` slug and explicitly displays `/ˌjɪr ˈend/`. Only `/phonetic/us` was updated; no spelling-derived transcription or CMUdict conversion was used. The entry is removed from the policy-locked group. See [IPA-009 source review](US_IPA_REVIEW_BATCH_009_v2.95.97.md) and [guarded application ledger](../../patches/v2.95.97/batch-006-us-ipa-application.json).
