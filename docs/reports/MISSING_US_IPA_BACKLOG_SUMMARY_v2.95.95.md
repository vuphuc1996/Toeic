# TOEIC Dictionary v2.95.95 — Missing US IPA Review Backlog

Date: 2026-12-02 · Primary branch: `candidate` · Canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,394** |
| US IPA populated | **1,203** |
| US IPA blank / review backlog | **191** |
| US IPA coverage | **86.30%** |
| Missing share | **13.70%** |

Reconciliation: **1,203 populated + 191 blank = 1,394 canonical headwords**. Coverage is based on the canonical A–Z shards, not on batch ledger counts.

## Backlog by initial letter

| Letter | Blank records | Letter | Blank records |
|---|---:|---|---:|
| A | 18 | N | 5 |
| B | 15 | O | 6 |
| C | 25 | P | 18 |
| D | 9 | Q | 0 |
| E | 7 | R | 12 |
| F | 7 | S | 17 |
| G | 4 | T | 4 |
| H | 1 | U | 2 |
| I | 10 | V | 3 |
| J | 4 | W | 8 |
| K | 2 | X | 0 |
| L | 4 | Y | 1 |
| M | 8 | Z | 1 |
| **A–M subtotal** | **114** | **N–Z subtotal** | **77** |

Total remaining: **191**.

## Remaining backlog by existing editorial CEFR tags

| CEFR tag | Headwords |
|---|---:|
| A2 | 7 |
| B1 | 44 |
| B2 | 106 |
| C1 | 34 |
| **Total** | **191** |

These CEFR tags are the project's existing sense-level editorial estimates; they are not external CEFR certification or pronunciation evidence.

## Batch 031 — 14 source-verified US IPA values applied

Fourteen exact-headword Cambridge Dictionary US pronunciation values were checked against canonical ID, headword and POS. Each guarded operation required the old `phonetic.us` value to be empty and wrote only `/phonetic/us`.

| Canonical ID | Headword | POS | CEFR | Applied US IPA | Cambridge US pronunciation |
|---|---|---:|---:|---|---|
| `attrition-n` | attrition | n | C1 | `/əˈtrɪʃ.ən/` | [Source](https://dictionary.cambridge.org/pronunciation/english/attrition) |
| `bookkeeping-n` | bookkeeping | n | B1 | `/ˈbʊkˌkiː.pɪŋ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/bookkeeping) |
| `demurrage-n` | demurrage | n | C1 | `/dɪˈmɝː.ɪdʒ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/demurrage) |
| `ergonomic-adj` | ergonomic | adj | B2 | `/ˌɝː.ɡəˈnɑː.mɪk/` | [Source](https://dictionary.cambridge.org/pronunciation/english/ergonomic) |
| `eyewash-n` | eyewash | n | B2 | `/ˈaɪ.wɑːʃ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/eyewash) |
| `headhunter-n` | headhunter | n | B2 | `/ˈhedˌhʌn.t̬ɚ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/headhunter) |
| `liquidity-n` | liquidity | n | B2 | `/lɪˈkwɪd.ə.t̬i/` | [Source](https://dictionary.cambridge.org/pronunciation/english/liquidity) |
| `lockout-n` | lockout | n | B2 | `/ˈlɑːk.aʊt/` | [Source](https://dictionary.cambridge.org/pronunciation/english/lockout) |
| `no-show-n` | no-show | n | B1 | `/ˌnoʊˈʃoʊ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/no-show) |
| `procure-v` | procure | v | B2 | `/prəˈkjʊr/` | [Source](https://dictionary.cambridge.org/pronunciation/english/procure) |
| `replenish-v` | replenish | v | B2 | `/rɪˈplen.ɪʃ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/replenish) |
| `stevedore-n` | stevedore | n | C1 | `/ˈstiː.və.dɔːr/` | [Source](https://dictionary.cambridge.org/pronunciation/english/stevedore) |
| `telecommuting-n` | telecommuting | n | B1 | `/ˈtel.ə.kə.mjuː.t̬ɪŋ/` | [Source](https://dictionary.cambridge.org/pronunciation/english/telecommuting) |
| `waybill-n` | waybill | n | B2 | `/ˈweɪ.bɪl/` | [Source](https://dictionary.cambridge.org/pronunciation/english/waybill) |

Source links point to the exact Cambridge headword pronunciation entries used for this pass. The application did not alter POS, CEFR, Vietnamese meanings, English definitions, examples, collocations, topics, word families or canonical identities.

## Batch boundaries retained

- Batch 031 contains 33 historical headword records: **14 now populated by the guarded application; 19 remain blank** pending exact-source review.
- Batch 032 remains **40/40 blank** by deliberate policy; it remains in the missing queue.
- Batch 033 remains **40/40 populated**; it stays outside the missing queue.
- The 14 applied entries are removed from the live missing queue. The 191 remaining IDs are still review-only until exact US pronunciation evidence and canonical POS identity are verified.
- CMUdict ARPABET remains a triage aid only. It does not map variants to canonical POS/senses and cannot auto-populate `phonetic.us`.
- No pronunciation is inferred from spelling, and an existing IPA value is never overwritten.

## Guarded application record and regression coverage

- Source verification remains preserved in `patches/v2.95.90/batch-003-us-ipa-verified.json`.
- The v2.95.95 application ledger is `patches/v2.95.95/batch-001-us-ipa-application.json`; it records 14 exact-ID/headword/POS checks and empty-value preconditions.
- Candidate regression checks reconcile 1,394 / 1,203 / 191, preserve the 19 other Batch 031 blanks and all 40 Batch 032 blanks, and ensure all 14 applied IDs are absent from the missing queue.
- No new headword has been added in this IPA release. Work on new TOEIC vocabulary is intentionally sequenced after the remaining 191 IPA reviews.

## Acceptance boundary

This is a candidate source/data report, not proof that every remaining word has been reviewed. No other IPA values were applied. IndexedDB v1, learner records, question/choice IDs, answer keys, scoring, Mock eligibility, Listening/Reading reserve exclusions, UI and CSS are unchanged. Exact-SHA CI, Pages metadata, offline behavior and physical-device acceptance remain separate gates.
