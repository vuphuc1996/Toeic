# US IPA Review — Batch IPA-010 (v2.95.98)

Date: 2026-12-03
Branch: `candidate`
Scope: exact compound headwords with Cambridge US pronunciation evidence.

## Applied records

| Canonical ID | Headword | POS / CEFR | US IPA | Source |
|---|---|---|---|---|
| `annual-leave-n` | `annual leave` | n / A2 | `/ˌæn.ju.əl ˈliːv/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/annual-leave) |
| `air-freight-n` | `air freight` | n / B1 | `/ˈer ˌfreɪt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/air-freight) |
| `background-check-n` | `background check` | n / B2 | `/ˈbæk.ɡraʊnd ˌtʃek/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/background-check) |
| `brand-awareness-n` | `brand awareness` | n / B2 | `/ˌbrænd əˈwer.nəs/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/brand-awareness) |
| `cash-flow-n` | `cash flow` | n / B2 | `/ˈkæʃ ˌfloʊ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/cash-flow) |

Two records in this pass, `annual-leave-n` and `air-freight-n`, were part of Batch 032's historical 40-item blank-IPA intake. The original batch file and `ipaSummary.leftBlank = 40` remain unchanged as historical provenance; the live canonical records now contain the IPA-010 source-verified values, so 38 of those 40 records remain blank.

## Review method

- Reconciled the exact canonical ID and spelling against the A–Z vocabulary shard before application.
- Confirmed one noun sense and matching CEFR tag in the current record.
- Confirmed the prior `phonetic.us` field was empty.
- Copied the US transcription as displayed on the exact compound-headword Cambridge pronunciation page; no component-word composition, CMUdict conversion or spelling-based IPA inference was used.
- Preserved existing definitions, Vietnamese meanings, examples, collocations, topics and relationships.

## Inventory impact

- Canonical headwords: **1,441** (unchanged).
- US IPA populated: **1,273 → 1,278**.
- US IPA blank: **168 → 163**.
- Coverage: **88.34% → 88.69%**.
- The four mutually exclusive backlog groups now reconcile as **140 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized = 163**.
- Batch 032's `ipaSummary.leftBlank = 40` is historical batch provenance and remains unchanged; its `forklift-n` record remains blank pending the separate source-conflict review.

## Protected boundaries

Only the five `phonetic.us` paths listed in `patches/v2.95.98/batch-001-us-ipa-application.json` were changed. No canonical identity, learner data, IndexedDB v1 schema, question/choice IDs, answer keys, scoring or Mock eligibility was modified.

## Acceptance boundary

Candidate-only. Exact-HEAD Validate, Pages deployment, independent source acceptance and browser/installed-PWA/offline verification are separate gates and must be recorded against their exact commit SHAs. `main` remains protected and is not promoted.
