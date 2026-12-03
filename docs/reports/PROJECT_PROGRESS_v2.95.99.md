# TOEIC Dictionary v2.95.99 — Batch 036 — Project Progress

Date: 2026-12-03 · Branch: candidate

## Vocabulary growth

- Current canonical headwords: **1,491**.
- Expansion target: **5,000**.
- Headword coverage: **29.82%** of the long-range target and **49.70%** of the 3,000-headword minimum used by the weighted index.
- Batch 036 contribution: **50** new source-verified TOEIC/business records — **35 nouns**, **14 verbs**, and **1 adjective**.
- Previous release inventory: **1,441**; all pre-existing canonical IDs and rows are preserved as append-only shard prefixes.
- Current manifest CEFR counts: A1 **61**, A2 **246**, B1 **395**, B2 **603**, C1 **186** (total **1,491**). Batch 036 editorial delta: B1 +2, B2 +26, C1 +22. These are sense-level editorial estimates, not official CEFR classifications.
- Each Batch 036 record has an exact Cambridge dictionary headword reference, US pronunciation reference, POS, US IPA, English definition, Vietnamese meaning, one bilingual example and three collocations.
- No synonyms, antonyms or Word Family relations were inferred for the new records.

## Pronunciation and source evidence

- Current vocabulary payload contains **1,361** populated US IPA fields / **1,491** headwords (**91.28%**) and **130** blank US IPA fields (**8.72%**).
- Batch 036 added 50 source-backed records with 50/50 US IPA populated; preceded by IPA-013 (+6) and IPA-014 (+7) reconciliation on the 1,441 baseline. The blank backlog remains **130**.
- The 130 remaining blanks retain the exclusive classification: **107** multi-word compounds + **5** multi-POS pronunciation cases + **4** competing US variants + **14** policy-locked/specialized records.

## Vocabulary-field quality inventory

| Field | Populated records | Coverage |
|---|---|---:|
| US IPA | 1,361 / 1,491 | **91.28%** |
| Word Family | 331 / 1,491 | **22.20%** |
| Verb forms | 379 / 1,491 | **25.42%** |
| Collocations | 1,321 / 1,491 | **88.60%** |
| Synonyms | 405 / 1,491 | **27.16%** |
| Antonyms | 210 / 1,491 | **14.08%** |

## Project progress index

- Provisional weighted measurable curriculum-build index: **86.06%** (Batch 036 baseline; see `PROJECT_PROGRESS_INDEX_v2.95.99.md` and `PROJECT_PROGRESS_INDEX_v2.95.99.json`).

## Other curriculum inventory and protected boundaries

- Guided pathway stage presence remains **6/6**; objective-resource mapping remains **382/382**; outcome instrumentation remains **32/33** (Foundation 6/6, TOEIC 26/27); automated glossary audit stands at **565/567** without flags pending Batch 037 quality remediation.
- Listening/Reading pools, Mock eligibility, question IDs, choice IDs, answer keys, scoring and reserve exclusions remain unchanged.
- Learner IndexedDB v1 schema and browser-local learner records are unchanged.
- UI remains unchanged; no UI/UX or CSS redesign is part of this data batch. `main` remains untouched.
