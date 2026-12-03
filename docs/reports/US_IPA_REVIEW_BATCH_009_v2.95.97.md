# TOEIC Dictionary v2.95.97 — US IPA Review Pass IPA-009

Date: 2026-12-02 · Branch: `candidate` · Base inventory: v2.95.97

## Review method

The canonical `year-end-n` record was checked by exact ID, exact hyphenated headword, existing combined POS label `n/adj`, existing CEFR label `B1` and an empty prior `phonetic.us` value. Cambridge's US pronunciation page is served at the exact hyphenated URL slug `year-end` and explicitly displays US `/ˌjɪr ˈend/`. The IPA string is stored as shown; no spelling-derived transcription or CMUdict conversion was used.

## Guarded application

| Canonical ID | Headword | POS | CEFR | Applied US IPA | Cambridge US source |
|---|---|---:|---:|---|---|
| `year-end-n` | year-end | n/adj | B1 | `/ˌjɪr ˈend/` | [Cambridge US pronunciation](https://dictionary.cambridge.org/us/pronunciation/english/year-end) |

## Exact scope

- Operations: **1**, unique canonical IDs: **1**.
- Allowed mutation path: `/phonetic/us` only.
- Precondition: canonical `phonetic.us == ""`.
- Affected shard: `Y.json`; its Git blob SHA-1 fingerprint was refreshed in `data/manifest.json`.
- Canonical headword count remains **1,434**; no IDs, headwords, senses, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, topics or relationships were changed.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.
- Coverage changes **1,265 → 1,266 / 1,434 (88.28%)**; remaining blank backlog changes **169 → 168 (11.72%)**.
- After IPA-009, the policy-locked/specialized group contains **14** IDs, down from 15 before this pass; `year-end-n` is source-resolved and removed from the missing inventory.

## Deliberately not applied

`notarized-adj`, `consignor-n`, `financing-n`, `underwriting-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `round-trip-adj`, `sole-source-adj`, `ventilation-n` and `forklift-n` remain blank under their existing review/policy boundaries. Ambiguous or unverified values are not inferred.

Guarded application ledger: `patches/v2.95.97/batch-006-us-ipa-application.json`.
