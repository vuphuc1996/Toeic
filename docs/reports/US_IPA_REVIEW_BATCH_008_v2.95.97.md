# TOEIC Dictionary v2.95.97 — US IPA Review Pass IPA-008

Date: 2026-12-02 · Branch: `candidate` · Base inventory: v2.95.97

## Review method

The two canonical records were checked by exact ID, canonical headword spelling, POS, existing CEFR label and an empty prior `phonetic.us` field. Cambridge US English explicitly lists each canonical spelling as an accepted alternate spelling on a source entry that supplies a US pronunciation. The source transcription strings are retained as shown; no pronunciation was inferred from spelling or converted from CMUdict.

## Guarded application

| Canonical ID | Canonical headword | Cambridge entry spelling | POS | CEFR | Applied US IPA | Source |
|---|---|---|---:|---:|---|---|
| `backorder-n` | backorder | back order (US also backorder) | n | B2 | `/ˈbæk ˌɔːr.dɚ/` | [Cambridge US English](https://dictionary.cambridge.org/us/dictionary/english/back-order) |
| `franchisor-n` | franchisor | franchiser (also franchisor) | n | C1 | `/ˈfræn.tʃaɪ.zɚ/` | [Cambridge US English](https://dictionary.cambridge.org/us/dictionary/english/franchiser) |

## Exact scope

- Operations: **2**, unique canonical IDs: **2**.
- Allowed mutation path: `/phonetic/us` only.
- Precondition: each existing `phonetic.us == ""`.
- Affected shards: `B.json`, `F.json`.
- Git blob SHA-1 fingerprints for the B and F vocabulary shards were refreshed in `data/manifest.json`.
- Canonical spelling, IDs, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, topics and relationships are unchanged.
- IndexedDB v1, learner data, assessment question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.
- US IPA coverage changes **1,263 → 1,265 / 1,434 (88.21%)**; remaining blank backlog changes **171 → 169 (11.79%)**.

## Deliberately not applied

- `notarized-adj`: Cambridge pronunciation is presented on the base verb `notarize`, not as a separate exact US surface-form transcription for this adjectival/past form.
- `underwriting-n`: the available entry did not expose a clear US transcription for this source review.
- `consignor-n`, `counteroffer-n`, `cross-docking-n`, `ductwork-n`, `financing-n`, `groundskeeping-n`, `incurrence-n`, `invoiceable-adj`, `round-trip-adj`, `sole-source-adj`, `ventilation-n`, `year-end-n`, and all open compounds remain blank pending direct, unambiguous source evidence.
- Multi-POS divergent forms and competing US variants remain in the separate human-review groups.

Guarded application ledger: `patches/v2.95.97/batch-005-us-ipa-application.json`.
