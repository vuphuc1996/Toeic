# TOEIC Dictionary v2.95.97 — US IPA Review Pass IPA-006

Date: 2026-12-02 · Branch: `candidate` · Base inventory: v2.95.97

## Review method

The canonical record was checked by exact ID, exact headword, POS, CEFR and an empty prior `phonetic.us` field. The Cambridge Dictionary pronunciation page for the exact headword explicitly displays the US pronunciation. No spelling-derived IPA or CMUdict conversion was used.

## Guarded application

| Canonical ID | Headword | POS | CEFR | Applied US IPA | Source |
|---|---|---:|---:|---|---|
| `warehouseman-n` | warehouseman | n | B1 | `/ˈwer.haʊs.mən/` | [Cambridge US pronunciation](https://dictionary.cambridge.org/pronunciation/english/warehouseman) |

## Exact scope

- Operations: **1**, unique canonical IDs: **1**.
- Allowed mutation path: `/phonetic/us` only.
- Precondition: existing `phonetic.us == ""`.
- Affected shard: `W.json`.
- Canonical ID/headword, POS, CEFR, definition, Vietnamese meaning, example, collocations, topics and relationships are unchanged.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.
- Backlog changes from **173 → 172**: populated US IPA from **1,261 → 1,262**; coverage from **87.94% → 88.01%**.

## Deliberately not applied

- `backorder-n`: Cambridge pronunciation evidence found for the hyphenated/open form `back order / back-order`, not sufficiently exact to the canonical closed spelling.
- `year-end-n`: Cambridge page reports the open form `year end`; keep the hyphenated canonical entry for separate exact-headword review.

The guarded application is recorded at `patches/v2.95.97/batch-003-us-ipa-application.json`.
