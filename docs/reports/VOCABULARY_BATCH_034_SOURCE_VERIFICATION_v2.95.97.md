# TOEIC Dictionary — Vocabulary Batch 034 Source Evidence Verification

- **Evidence batch:** `034`
- **Ledger version:** `2.95.97`
- **Branch reviewed:** `candidate`
- **Scope:** 40 verb, adjective and adverb records in `data/vocabulary/batch-034.json`
- **Purpose:** document the source-evidence ledger, POS/CEFR distribution, and append-only canonical integration for Batch 034 following IPA-005 backlog triage.

## 1. Evidence-ledger audit

| Check | Result |
|---|---:|
| Batch record count | 40/40 |
| Unique canonical IDs in batch ledger | 40/40 |
| Unique source-evidence rows | 40/40 |
| ID, headword, POS and US IPA aligned with evidence row | 40/40 |
| Cambridge dictionary URLs present | 40/40 |
| Cambridge US pronunciation URLs present | 40/40 |
| US IPA populated, UK IPA absent | 40/40 |
| CEFR ledger delta matches record-level tags | PASS |
| Word Family left empty (no inferred links) | 40/40 |
| All IDs unique (1,434 total canonical) | PASS |

**POS distribution:** 17 verbs (`v`), 15 adjectives (`adj`), 8 adverbs (`adv`).
**CEFR editorial delta:** A1 +0 · A2 +0 · B1 +3 · B2 +30 · C1 +7.

## 2. Batch 034 headwords

- **Verbs (17):** `accelerate-v`, `alleviate-v`, `ascertain-v`, `correspond-v`, `depreciate-v`, `deteriorate-v`, `diversify-v`, `empower-v`, `integrate-v`, `maximize-v`, `minimize-v`, `optimize-v`, `prioritize-v`, `reallocate-v`, `restructure-v`, `stipulate-v`, `surpass-v`.
- **Adjectives (15):** `advantageous-adj`, `binding-adj`, `cumbersome-adj`, `customary-adj`, `decisive-adj`, `dependable-adj`, `diligent-adj`, `disposable-adj`, `economical-adj`, `equitable-adj`, `imperative-adj`, `innovative-adj`, `paramount-adj`, `profitable-adj`, `reasonable-adj`.
- **Adverbs (8):** `adequately-adv`, `cautiously-adv`, `diligently-adv`, `readily-adv`, `routinely-adv`, `substantially-adv`, `thoroughly-adv`, `unanimously-adv`.

## 3. Editorial and governance boundaries

- Every record carries Cambridge Dictionary English and US pronunciation URLs in `data/vocabulary/batch-034.json` (`verificationStatus: source_verified_us_ipa_v2.95.97`).
- CEFR labels remain editorial estimates by sense; they are not represented as official Cambridge, ETS or CEFR certifications.
- All 40 records retain empty `word_family` arrays; no relationship edges were added.
- All records are strictly appended to their respective A–Z shards (`A`, `B`, `C`, `D`, `E`, `I`, `M`, `O`, `P`, `R`, `S`, `T`, `U`), preserving all prior prefix records.
- No Listening/Reading question bank, question ID, choice ID, answer key, score rule, Mock eligibility flag, IndexedDB v1 schema or learner record is modified.
