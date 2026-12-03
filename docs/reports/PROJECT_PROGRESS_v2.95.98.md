# TOEIC Dictionary v2.95.98 — Batch 035 — Project Progress

Date: 2026-12-03 · Branch: candidate

## Vocabulary growth

- Current canonical headwords: **1,441**.
- Expansion target: **5,000**.
- Headword coverage: **28.82%** of the long-range target and **48.03%** of the 3,000-headword minimum used by the weighted index.
- Batch 035 contribution: **7** new source-verified TOEIC/business records — **6 nouns** and **1 verb**.
- Previous release inventory: **1,434**; all pre-existing canonical IDs and rows are preserved as append-only shard prefixes.
- Current manifest CEFR counts: A1 **61**, A2 **246**, B1 **393**, B2 **577**, C1 **164** (total **1,441**). Batch 035 editorial delta: B1 +1, B2 +5, C1 +1. These are sense-level editorial estimates, not official CEFR classifications.
- Each Batch 035 record has an exact Cambridge dictionary headword reference, US pronunciation reference, POS, US IPA, English definition, Vietnamese meaning, one bilingual example and at least three collocations.
- No synonyms, antonyms or Word Family relations were inferred for the new records.

## Pronunciation and source evidence

- Current vocabulary payload contains **1,298** populated US IPA fields / **1,441** headwords (**90.08%**) and **143** blank US IPA fields (**9.92%**).
- Batch 035 added seven source-backed records with US IPA; IPA-010 applied five, IPA-011 fourteen and IPA-012 six guarded exact-headword Cambridge US pronunciations to existing records. The blank backlog is now 143.
- The 143 remaining blanks retain the exclusive classification: **120** multi-word compounds + **5** multi-POS pronunciation cases + **4** competing US variants + **14** policy-locked/specialized records.
- Batch 035 CEFR tags are editorial estimates by selected sense. Cambridge source pages support the word meaning/pronunciation, not an official CEFR label.
- The seven additions use exact Cambridge US pronunciation entries; no IPA was inferred from spelling, copied from a component word, or converted from CMUdict.

- IPA-012 added six exact-headword Cambridge US pronunciations (balance sheet, employment agency, job description, loading bay, service charge and working capital), guarded to change only `phonetic.us`; backlog **149 → 143** and coverage **89.66% → 90.08%**. Service Worker cache revision advances to `friendly-study-v21`.

## Vocabulary-field quality inventory

| Field | Populated records | Coverage |
|---|---:|---:|
| US IPA | 1,298 / 1,441 | **90.08%** |
| Word Family | 331 / 1,441 | **22.97%** |
| Verb forms | 365 / 1,441 | **25.33%** |
| Collocations | 1,271 / 1,441 | **88.20%** |
| Synonyms | 405 / 1,441 | **28.11%** |
| Antonyms | 210 / 1,441 | **14.57%** |

Presence metrics do not prove correctness or completeness of meaning, pronunciation, usage, CEFR level or editorial approval. Batch 035 contributes three collocations per new record and one verb-form record for debrief-v. IPA-010, IPA-011 and IPA-012 together changed twenty-five previously blank US IPA fields (five + fourteen + six).

## Project progress index

- Provisional weighted measurable curriculum-build index: **85.73%**.
- The model retains the seven original workstreams, total weight **100%**, 3,000-headword minimum denominator, and all other existing denominators/weights.
- Only the measured vocabulary numerator increased from **1,434 to 1,441**. Vocabulary coverage for that workstream is now **48.03%** (weight 20%; contribution **9.61 points**); the index is recalculated from unrounded ratios and then rounded to two decimals.
- The total index increased from **85.68% to 85.73%** (+0.05 percentage points). It is a selected build/instrumentation indicator, not learner mastery, TOEIC readiness, external quality certification or total-system completion.
- See `PROJECT_PROGRESS_INDEX_v2.95.98.md` and its machine-readable companion `PROJECT_PROGRESS_INDEX_v2.95.98.json`.

## Other curriculum inventory and protected boundaries

- Guided pathway stage presence remains **6/6**; objective-resource mapping remains **382/382**; outcome instrumentation remains **32/33** (Foundation 6/6, TOEIC 26/27); glossary automated audit remains **565/567** records without flags, with **2** existing low-priority flags.
- Listening/Reading pools, Mock eligibility, question IDs, choice IDs, answer keys, scoring and reserve exclusions were not part of Batch 035.
- Learner IndexedDB v1 schema and browser-local learner records are unchanged.
- GitHub Pages / GitHub-only architecture remains; no Cloudflare, backend, hosted AI or remote learner-data service is introduced.
- UI remains unchanged; no UI/UX or CSS redesign is part of this data batch.

## Acceptance

This progress snapshot documents candidate source/inventory evidence only. It does not claim exact-SHA GitHub Actions validation, Pages deployment, installed-PWA/offline propagation, physical-device QA, FullSource package acceptance, independent Source Release Acceptance or production acceptance. `main` remains untouched.
