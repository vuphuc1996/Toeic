# TOEIC Dictionary — Vocabulary Batch 034 Editorial QA Follow-up

Date: 2026-12-02 · Branch: `candidate` · Source batch: v2.95.97

## Review scope

All **40** Batch 034 records were reviewed for learner-facing collocations, English example quality and Vietnamese translation naturalness. Every canonical record remains aligned with the source batch.

## Corrections applied

| Canonical ID | Field | QA finding | Result |
|---|---|---|---|
| `cautiously-adv` | Collocations | `optimistic cautiously` has incorrect word order | Replaced with `cautiously assess risks` and `cautiously expand operations`; retained `proceed cautiously` |
| `imperative-adj` | Collocations | `an imperative requirement` is redundant/less natural | Replaced with `it is imperative that` and `imperative to comply` |
| `paramount-adj` | Collocations | `paramount priority` is redundant | Replaced with `a paramount consideration` |
| `customary-adj` | Example | Original English/Vietnamese phrasing was awkward | Rewrote as a natural hotel-arrival example |
| `disposable-adj` | Example | `urban metropolitan centers` was redundant | Replaced with `major cities` and aligned Vietnamese translation |
| `innovative-adj` | Example | `solar packaging material` was ambiguous | Clarified as packaging material for solar panels |

## Regression protection

- Batch 034 canonical shard rows must exactly equal the Batch 034 batch-file rows.
- The six corrected fields are checked by explicit regression assertions.
- Existing checks for source evidence, POS/CEFR alignment, US IPA, bilingual examples, minimum collocation count and append-only shard-prefix hashes remain active.
- No source pronunciation claim or CEFR classification was changed.

## Exact scope

- Records reviewed: **40/40**.
- Records corrected: **6**.
- Canonical headwords: **1,434** (unchanged).
- US IPA populated: **1,261/1,434 (87.94%)** (unchanged).
- US IPA blank: **173** (unchanged).
- IndexedDB v1, learner records, question/choice IDs, answer keys, scoring, Mock eligibility and UI/CSS: unchanged.

Guarded correction ledger: `patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json`.
