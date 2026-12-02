# TOEIC Dictionary v2.95.97 — US IPA Review Pass IPA-005

Date: 2026-12-02 · Branch: `candidate` · Base manifest: v2.95.96

## Review method

Every selected record was checked against the canonical A–Z shard before application: exact ID, exact headword, exact POS, existing CEFR label and empty prior `phonetic.us`. The Cambridge Dictionary page for that exact headword was reviewed for the US pronunciation. No spelling-derived IPA or unreviewed CMUdict conversion was used.

## Guarded application

| Canonical ID | Headword | POS | Existing CEFR | Applied IPA | Cambridge US source |
|---|---|---:|---:|---|---|
| `boardroom-n` | boardroom | n | B1 | `/ˈbɔːrd.ruːm/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/boardroom) |
| `concessionaire-n` | concessionaire | n | C1 | `/kənˌseʃ.ənˈer/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/concessionaire) |
| `decontamination-n` | decontamination | n | B2 | `/ˌdiː.kən.tæm.əˈneɪ.ʃən/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/decontamination) |
| `drainage-n` | drainage | n | B2 | `/ˈdreɪ.nɪdʒ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/drainage) |
| `drywall-n` | drywall | n | B2 | `/ˈdraɪ.wɑːl/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/drywall) |
| `gutter-n` | gutter | n | B2 | `/ˈɡʌt̬.ɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/gutter) |
| `handrail-n` | handrail | n | B2 | `/ˈhænd.reɪl/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/handrail) |
| `mold-n` | mold | n | B2 | `/moʊld/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/mold) |
| `retrofitting-n` | retrofitting | n | B2 | `/ˈret.roʊˌfɪt.ɪŋ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/retrofitting) |

## Exact scope

- Operations: **9**, unique IDs: **9**, all guarded by `phonetic.us == ""`.
- Allowed mutation path: `/phonetic/us` only.
- Affected shards in IPA-005: `B.json`, `C.json`, `D.json`, `G.json`, `H.json`, `M.json`, `R.json`.
- Canonical IDs/headwords, senses, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, topics and relationships for these records are unchanged.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.

## Deliberately held for human review

- **Multi-POS phonetic divergence** (single `phonetic.us` slot vs contrasting noun/verb/adj stress): `advocate-vn`, `affiliate-n`, `approximate-adjv`, `delegate-v`, `duplicate-adj`.
- **Competing US pronunciation variants**: `asbestos-n`, `inquiry-n`, `retiree-n`, `withdrawal-n`.
- **Policy-locked or unverified single-entry forms**: `ventilation-n` (v2.71.0 policy lock), `backorder-n`, `consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `financing-n`, `forklift-n` (Batch 032), `franchisor-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `noncompliant-adj`, `notarized-adj`, `round-trip-adj`, `sole-source-adj`, `underwriting-n`, `year-end-n`.
- **Multi-word compounds (145 entries)**: standard dictionaries rarely publish single-entry open-compound US IPA; held for separate compound pronunciation review (including 39 remaining Batch 032 compounds + 1 `forklift-n`).

## Application ledger

`patches/v2.95.97/batch-001-us-ipa-application.json` contains the guarded operations, exact canonical identity guards, Cambridge source URLs, normalized IPA values and precondition checks.

## Subsequent review

The exact-headword Cambridge US pronunciation for `warehouseman` was subsequently verified and applied in **IPA-006** to canonical `warehouseman-n` only. See [IPA-006 report](US_IPA_REVIEW_BATCH_006_v2.95.97.md). It is therefore no longer part of the current 172-record blank backlog.
