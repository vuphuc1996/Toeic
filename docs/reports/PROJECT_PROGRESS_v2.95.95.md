# TOEIC Dictionary v2.95.95 — Batch 033 — Project Progress

Date: 2026-12-02 · Branch: `candidate`

## Vocabulary growth

- Current canonical headwords: **1,394**.
- Expansion target: **5,000**.
- Headword coverage: **27.88%** of the long-range target (and **46.47%** of the 3,000-headword minimum used by the weighted index).
- Batch 033 contribution: **40** new canonical records — **17 verbs**, **15 adjectives**, and **8 adverbs**.
- Previous release inventory: **1,354**; all existing canonical IDs are retained.
- Current manifest CEFR counts: A1 **61**, A2 **246**, B1 **389**, B2 **542**, C1 **156**. Batch 033 editorial delta: A2 +2, B1 +11, B2 +21, C1 +6. These are sense-level editorial estimates, not official CEFR classifications.

## Pronunciation and source evidence

- Current vocabulary payload contains **1,203** populated US IPA fields / **1,394** headwords (**86.30%**) and **191** blank US IPA fields (**13.70%**). Fourteen Batch 031 US IPA values were applied with identity/POS/empty-field guards; 19 Batch 031 entries remain blank. Batch 032's 40 entries remain deliberately blank; Batch 033's 40 entries carry US IPA.
- Batch 033 has **40/40** unique canonical IDs, **40/40** structured source-evidence rows, per-record Cambridge English Dictionary and US pronunciation URLs, and matching headword/POS/US IPA fields.
- The Batch 033 integration report validates internal ledger completeness and consistency. It explicitly does **not** claim that every external source page was independently reopened during this integration pass. Sense selection, examples, Vietnamese meanings, collocations and recorded IPA still require their separate editorial review gate.
- Batch 033 creates **zero** Word Family / reciprocal relation links. No existing vocabulary relationships were rewritten.
- Batch 032 remains a separately source-reviewed 40-record noun batch; its historical QA is preserved by its own regression test.

## Project progress index

- Provisional weighted measurable curriculum-build index: **85.42%**.
- The model retains the seven original workstreams, total weight **100%**, 3,000-headword minimum denominator, and all other existing denominators/weights.
- Only the measured vocabulary numerator increased from **1,354 to 1,394**. Vocabulary coverage for that workstream is now **46.47%** (weight 20%; contribution 9.29 points); the index is recalculated from unrounded ratios and then rounded to two decimals.
- This is a selected build/instrumentation indicator, not learner mastery, TOEIC readiness, external quality certification, or total-system completion. See `PROJECT_PROGRESS_INDEX_v2.95.95.md`.

## Other curriculum inventory and protected boundaries

- Guided pathway stage presence remains 6/6; objective-resource mapping remains 382/382; outcome instrumentation remains 32/33 (Foundation 6/6, TOEIC 26/27); glossary automated audit remains 565/567 records without flags, with 2 existing low-priority flags.
- Listening/Reading pools, Mock eligibility, question IDs, choice IDs, answer keys, scoring and reserve exclusions were not part of Batch 033.
- Learner IndexedDB v1 schema and browser-local learner records are unchanged.
- GitHub Pages / GitHub-only architecture remains; no Cloudflare, backend, hosted AI or remote learner-data service is introduced.
- UI remains frozen; no UI/UX or CSS redesign is part of this release.

## Acceptance

This progress snapshot documents candidate source/inventory evidence only. It does not claim full test-suite success, exact-SHA GitHub Actions validation, Pages deployment, installed-PWA/offline propagation, physical-device QA, FullSource package acceptance or production acceptance. `main` remains untouched.
