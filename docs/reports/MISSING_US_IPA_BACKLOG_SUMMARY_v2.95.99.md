# TOEIC Dictionary v2.95.99 — Missing US IPA Review Backlog

Date: 2026-12-03 · Primary branch: `candidate` · Canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,491** |
| US IPA populated | **1,361** |
| US IPA blank / review backlog | **130** |
| US IPA coverage | **91.28%** |
| Missing share | **8.72%** |

Reconciliation: **1,361 populated + 130 blank = 1,491 canonical headwords**. Counts are computed from all 26 canonical A–Z shards; historical batch totals are not used as a substitute.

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

## Batch 036 impact (+50 headwords, 50/50 US IPA populated)

- **Batch 036** ([source verification report](VOCABULARY_BATCH_036_SOURCE_VERIFICATION_v2.95.99.md)) appended **50** source-verified TOEIC/business headwords (`1,441 → 1,491`).
- Every new Batch 036 headword carries an exact-headword Cambridge US IPA transcription (**50/50 populated, 0 blank**), advancing overall US IPA coverage from **90.98% (1,311/1,441)** to **91.28% (1,361/1,491)** while holding the unpopulated review backlog unchanged at **130** records.
