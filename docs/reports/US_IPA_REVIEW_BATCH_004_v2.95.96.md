# TOEIC Dictionary v2.95.96 — US IPA Review Pass IPA-004

Date: 2026-12-02 · Branch: `candidate` · Base manifest: v2.95.95

## Review method

Every selected record was checked against the canonical A–Z shard before application: exact ID, exact headword, exact POS, existing CEFR label and empty prior `phonetic.us`. The Cambridge Dictionary page for that exact headword was reviewed for the US pronunciation. No spelling-derived IPA or unreviewed CMUdict conversion was used.

Where the rendered Cambridge text extraction inserted a visual space inside a sound sequence, the ledger stores both `sourceIpaRaw` and the normalized IPA. Normalization removes only extraction whitespace; it does not change phoneme symbols, stress marks or syllable boundaries.

## Guarded application

| Canonical ID | Headword | POS | Existing CEFR | Applied IPA | Cambridge US source |
|---|---|---:|---:|---|---|
| `asphyxiation-n` | asphyxiation | n | C1 | `/əsˌfɪk.siˈeɪ.ʃən/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/asphyxiation) |
| `boiler-n` | boiler | n | B2 | `/ˈbɔɪ.lɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/boiler) |
| `deficiency-n` | deficiency | n | B2 | `/dɪˈfɪʃ.ən.si/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/deficiency) |
| `insulation-n` | insulation | n | B2 | `/ˌɪn.səˈleɪ.ʃən/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/insulation) |
| `installation-n` | installation | n | B1 | `/ˌɪn.stəˈleɪ.ʃən/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/installation) |
| `masonry-n` | masonry | n | C1 | `/ˈmeɪ.sən.ri/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/masonry) |
| `moisture-n` | moisture | n | B2 | `/ˈmɔɪs.tʃɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/moisture) |
| `sprinkler-n` | sprinkler | n | B2 | `/ˈsprɪŋ.kəl.ɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/sprinkler) |
| `workflow-n` | workflow | n | B2 | `/ˈwɝːk.floʊ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/workflow) |

## Exact scope

- Operations: **9**, unique IDs: **9**, all guarded by `phonetic.us == ""`.
- Allowed mutation path: `/phonetic/us` only.
- Affected shards: `A.json`, `B.json`, `D.json`, `I.json`, `M.json`, `S.json`, `W.json`.
- Canonical inventory stays **1,394**; canonical IDs/headwords, senses, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, topics and relationships are unchanged.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.

## Deliberately not applied

`inquiry` and `withdrawal` show pronunciation variants; `retiree` has non-identical Cambridge/Oxford US renderings. Those words remain blank. `franchisee`, `overdue` and `overhead` were already populated and were not considered new candidates.

## Application ledger

`patches/v2.95.96/batch-001-us-ipa-application.json` contains the guarded operations, exact canonical identity guards, Cambridge source URLs, raw source transcription strings, normalized IPA values, changed shard list and invariant declarations.
