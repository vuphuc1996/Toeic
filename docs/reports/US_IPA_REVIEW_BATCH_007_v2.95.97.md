# TOEIC Dictionary v2.95.97 — US IPA Review Pass IPA-007

Date: 2026-12-02 · Branch: `candidate` · Base inventory: v2.95.97

## Review method

The canonical record was checked by exact ID, spelling, POS, CEFR and an empty prior `phonetic.us` field. Cambridge US English explicitly lists the canonical spelling `noncompliant` as an alternate spelling of `non-compliant` and provides one US IPA value. No spelling-derived IPA or CMUdict conversion was used.

## Guarded application

| Canonical ID | Canonical headword | Source headword spelling | POS | CEFR | Applied US IPA | Source |
|---|---|---|---:|---:|---|---|
| `noncompliant-adj` | noncompliant | non-compliant (also noncompliant) | adj | C1 | `/ˌnɑːn.kəmˈplaɪ.ənt/` | [Cambridge US English](https://dictionary.cambridge.org/us/dictionary/english/non-compliant) |

## Exact scope

- Operations: **1**, unique canonical IDs: **1**.
- Allowed mutation path: `/phonetic/us` only.
- Precondition: existing `phonetic.us == ""`.
- Affected shard: `N.json`.
- Canonical spelling, ID, POS, CEFR, definitions, Vietnamese meaning, examples, collocations, topics and relationships are unchanged.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.
- Backlog changes **172 → 171**; populated US IPA changes **1,262 → 1,263 / 1,434 (88.08%)**.

## Deliberately not applied

- `franchisor-n`: Cambridge result is indexed under `franchiser` with `franchisor` as an alternate spelling; held for review rather than automatically reusing pronunciation across the spelling variant.
- `notarized-adj`: Cambridge exposes the pronunciation on the base verb `notarize`; no separate exact US transcription for the inflected/adjectival headword was applied.
- `underwriting-n`: the available Cambridge extraction shows the UK form and does not expose a clear distinct US transcription.
- Other compound, multi-POS and competing-variant records remain blank pending independent evidence.

Guarded application ledger: `patches/v2.95.97/batch-004-us-ipa-application.json`.
