# TOEIC Dictionary v2.95.98 — Missing US IPA Review Backlog

Date: 2026-12-03 · Primary branch: `candidate` · Canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,441** |
| US IPA populated | **1,278** |
| US IPA blank / review backlog | **163** |
| US IPA coverage | **88.69%** |
| Missing share | **11.31%** |

Reconciliation: **1,278 populated + 163 blank = 1,441 canonical headwords**. Counts are computed from all 26 canonical A–Z shards; historical batch totals are not used as a substitute.

## Backlog by initial letter

| Letter | Blank records | Letter | Blank records |
|---|---:|---|---:|
| A | 15 | N | 4 |
| B | 10 | O | 6 |
| C | 23 | P | 18 |
| D | 5 | Q | 0 |
| E | 7 | R | 11 |
| F | 6 | S | 16 |
| G | 3 | T | 4 |
| H | 0 | U | 2 |
| I | 8 | V | 3 |
| J | 4 | W | 6 |
| K | 2 | X | 0 |
| L | 4 | Y | 0 |
| M | 5 | Z | 1 |
| **A–M subtotal** | **92** | **N–Z subtotal** | **71** |

Total remaining: **163**.

## Remaining backlog by existing editorial CEFR tags

| CEFR tag | Headwords |
|---|---:|
| A2 | 6 |
| B1 | 39 |
| B2 | 89 |
| C1 | 29 |
| **Total** | **163** |

These are current editorial CEFR tags attached to the blank headwords. They are not external CEFR certification and are not used to infer pronunciation.

## Human-review classification of the 163 remaining blank records

- **Multi-word open/hyphenated business compounds (140 entries):** e.g., `accounts payable`, `access badge`, `notice period`, `safety stock` (including the 37 currently blank open/hyphenated records from Batch 032; the exact-headword compounds annual leave and air freight were subsequently populated through IPA-010). `forklift-n` is not counted in this group; it is classified only in the policy-locked group below. Open compounds lack standalone single-headword Cambridge US pronunciation entries.
- **Multi-POS divergent stress/vowel headwords (5 entries):** `advocate-vn`, `affiliate-n`, `approximate-adjv`, `delegate-v`, `duplicate-adj` (held per rule 1.2 because canonical schema holds a single `phonetic.us` slot).
- **Competing US pronunciation variants (4 entries):** `asbestos-n`, `inquiry-n`, `retiree-n`, `withdrawal-n`.
- **Policy-locked / specialized derivative single entries (14 entries):** `ventilation-n` (locked blank in v2.71.0 tests), `consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `financing-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `notarized-adj`, `round-trip-adj`, `sole-source-adj`, `underwriting-n`, plus `forklift-n` (held after exact-headword Cambridge source review: the dedicated pronunciation page and Cambridge Academic Content Dictionary display different US transcriptions; see [forklift source review](US_IPA_SOURCE_REVIEW_FORKLIFT_v2.95.98.md)). `backorder-n` and `franchisor-n` were removed from this group after IPA-008 source verification.

## Classification reconciliation

The four review groups are mutually exclusive and reconcile to the live canonical blank-US-IPA inventory: **140** multi-word open/hyphenated compounds + **5** multi-POS divergent headwords + **4** competing US pronunciation variants + **14** policy-locked/specialized entries = **163** unique IDs. `forklift-n` is included only in the 14-entry policy-locked group; the historical Batch 032 intake comprised 39 multi-word compounds and one `forklift-n`; after IPA-010, 37 compounds remain blank, two are now populated, and `forklift-n` remains policy-locked.

## IPA review pass IPA-010 — five exact compound-headword US pronunciations applied

Five existing compound headwords were checked by canonical ID, exact spelling, noun POS, current CEFR tag and empty prior `phonetic.us`. Cambridge's exact-headword pronunciation pages explicitly display the US values for `annual leave`, `air freight`, `background check`, `brand awareness` and `cash flow`. Only `/phonetic/us` was updated. The source strings were retained as displayed; no constituent-word composition, CMUdict conversion or spelling-based inference was used. See [IPA-010 source review](US_IPA_REVIEW_BATCH_010_v2.95.98.md) and [guarded application ledger](../../patches/v2.95.98/batch-001-us-ipa-application.json).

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
