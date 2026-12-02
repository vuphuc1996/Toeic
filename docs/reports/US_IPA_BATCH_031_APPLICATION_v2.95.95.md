# TOEIC Dictionary v2.95.95 — Batch 031 Guarded US IPA Application

Date: 2026-12-02 · Branch: `candidate`

## Scope

Apply the 14 source-verified Batch 031 pronunciation operations that had previously been recorded as `source_verified_pending_guarded_application`.

- Base application release: v2.95.94
- Target application release: v2.95.95
- Canonical vocabulary inventory: 1,394 headwords before and after
- Permitted path: `/phonetic/us` only
- Preconditions: exact canonical ID, exact headword, matching sense POS and empty prior US IPA
- Applied operations: **14/14**
- Changed letter shards: A, B, D, E, H, L, N, P, R, S, T, W

## Applied records

| ID | Headword | POS | US IPA | Cambridge pronunciation page |
|---|---|---|---|---|
| `attrition-n` | attrition | n | `/əˈtrɪʃ.ən/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/attrition) |
| `bookkeeping-n` | bookkeeping | n | `/ˈbʊkˌkiː.pɪŋ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/bookkeeping) |
| `demurrage-n` | demurrage | n | `/dɪˈmɝː.ɪdʒ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/demurrage) |
| `ergonomic-adj` | ergonomic | adj | `/ˌɝː.ɡəˈnɑː.mɪk/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/ergonomic) |
| `eyewash-n` | eyewash | n | `/ˈaɪ.wɑːʃ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/eyewash) |
| `headhunter-n` | headhunter | n | `/ˈhedˌhʌn.t̬ɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/headhunter) |
| `liquidity-n` | liquidity | n | `/lɪˈkwɪd.ə.t̬i/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/liquidity) |
| `lockout-n` | lockout | n | `/ˈlɑːk.aʊt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/lockout) |
| `no-show-n` | no-show | n | `/ˌnoʊˈʃoʊ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/no-show) |
| `procure-v` | procure | v | `/prəˈkjʊr/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/procure) |
| `replenish-v` | replenish | v | `/rɪˈplen.ɪʃ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/replenish) |
| `stevedore-n` | stevedore | n | `/ˈstiː.və.dɔːr/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/stevedore) |
| `telecommuting-n` | telecommuting | n | `/ˈtel.ə.kə.mjuː.t̬ɪŋ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/telecommuting) |
| `waybill-n` | waybill | n | `/ˈweɪ.bɪl/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/waybill) |

## Identity and content guards

Each operation has:
- exact canonical record ID and headword guard;
- at least one canonical sense with the source patch's POS;
- `path: /phonetic/us`;
- `expect.old: ""`;
- a US IPA string matching the preserved source-verification patch.

No definitions, Vietnamese meanings, examples, collocations, topics, CEFR tags, verb forms, Word Family entries or reciprocal links were changed.

## Inventory effect

- Before: 1,189 populated / 205 blank / 1,394 total (85.29% populated).
- After: **1,203 populated / 191 blank / 1,394 total (86.30% populated)**.
- IDs and headwords: unchanged.
- Missing backlog: reduced by 14; Batch 032 remains 40/40 blank; Batch 033 remains 40/40 populated.

## Acceptance boundary

The application ledger is evidence of the scoped canonical data change, not a substitute for exact-SHA CI, Pages deployment metadata, offline/PWA or device acceptance. The original source patch remains immutable as its provenance record.
