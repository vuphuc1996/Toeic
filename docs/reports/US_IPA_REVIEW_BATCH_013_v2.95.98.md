# US IPA Review — Batch IPA-013 (v2.95.98)

Date: 2026-12-03
Branch: `candidate`
Scope: Reconciliation of the 10-item IPA-013 review set against live Cambridge Dictionary US entries; **6** verified exact-headword applications applied to canonical shards and **4** reviewed-but-unresolved items kept blank.

## Verified and applied records (6)

| Canonical ID | Headword | POS / CEFR | US IPA | Cambridge dictionary source |
|---|---|---|---|---|
| `capital-expenditure-n` | capital expenditure | n / B2 | `/ˌkæp.ə.t̬əl ɪkˈspen.də.tʃɚ/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/capital-expenditure) |
| `code-of-conduct-n` | code of conduct | n / B2 | `/ˌkoʊd əv ˈkɑːn.dʌkt/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/code-of-conduct) |
| `excess-baggage-n` | excess baggage | n / B1 | `/ɪkˌses ˈbæɡ.ɪdʒ/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/excess-baggage) |
| `lost-and-found-n` | lost and found | n / A2 | `/ˌlɑːst.ənˈfaʊnd/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/lost-and-found) |
| `parental-leave-n` | parental leave | n / B1 | `/pəˌren.təl ˈliːv/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/parental-leave) |
| `point-of-sale-n` | point of sale | n / B2 | `/ˌpɔɪnt əv ˈseɪl/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/point-of-sale) |

## Reviewed-but-unresolved items kept blank (4)

| Canonical ID | Headword | POS / CEFR | Status | Reason |
|---|---|---|---|---|
| `cold-call-n` | cold call | n / B2 | `reviewed_unresolved` | Cambridge prints `/ˌkoʊldˈkɑːl/` only on the verb entry (`cold-call verb`), while its noun entry has no displayed IPA; Oxford marks noun/verb stress shift (`/ˈkəʊld kɔːl/` vs `/ˌkəʊld ˈkɔːl/`). Kept blank. |
| `job-fair-n` | job fair | n / A2 | `reviewed_unresolved` | Cambridge dictionary and pronunciation pages display no US or UK IPA transcription. Kept blank. |
| `packing-list-n` | packing list | n / B1 | `reviewed_unresolved` | Cambridge dictionary and pronunciation pages display no US or UK IPA transcription. Kept blank. |
| `security-deposit-n` | security deposit | n / B1 | `reviewed_unresolved` | Cambridge dictionary and pronunciation pages display no US or UK IPA transcription. Kept blank. |

## Reconciliation and corrections

- The prior draft of `patches/v2.95.98/batch-004-us-ipa-application.json` had not been applied to C/E/J/L/P/S shards and contained three items lacking Cambridge US IPA (`job-fair-n`, `packing-list-n`, `security-deposit-n`), one verb-only entry (`cold-call-n`), and three transcriptions that differed from the live Cambridge entries (`excess-baggage-n`, `lost-and-found-n`, `parental-leave-n`).
- All ten items were independently checked against live Cambridge Dictionary HTML. Only the 6 exact-headword noun records with unambiguous Cambridge US IPA were applied to `C.json`, `E.json`, `L.json`, and `P.json`.
- Only `/phonetic/us` was written; canonical IDs, headwords, POS, CEFR estimates, definitions, meanings, examples, collocations, topics, and relationships are unchanged.
- Inventory impact (IPA-013 alone): **1,298 → 1,304** populated US IPA; **143 → 137** blanks.

## Protected boundaries

No canonical IDs or headwords were renamed, added or deleted. No IndexedDB v1 schema or learner-local record was changed. No assessment question/choice IDs, answer keys, scoring, Mock eligibility or review/reserve pools were changed. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.
