# US IPA Review — Batch IPA-011 (v2.95.98)

Date: 2026-12-03  
Branch: `candidate`  
Scope: exact compound-headword Cambridge US pronunciation evidence; fourteen guarded field updates only.

## Applied records

| Canonical ID | Headword | POS / CEFR | US IPA | Cambridge source |
|---|---|---|---|---|
| `direct-deposit-n` | `direct deposit` | n / B2 | `/ˌdɪ.rekt dɪˈpɑː.zɪt/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/direct-deposit) |
| `exit-interview-n` | `exit interview` | n / B2 | `/ˈeɡ.zɪt ˌɪn.t̬ɚ.vjuː/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/exit-interview) |
| `expense-account-n` | `expense account` | n / B1 | `/ɪkˈspens əˌkaʊnt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/expense-account) |
| `fire-drill-n` | `fire drill` | n / B1 | `/ˈfaɪr ˌdrɪl/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/fire-drill) |
| `focus-group-n` | `focus group` | n / B2 | `/ˈfoʊ.kəs ˌɡruːp/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/focus-group) |
| `market-share-n` | `market share` | n / B2 | `/ˈmɑːr.kɪt ˌʃer/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/market-share) |
| `maternity-leave-n` | `maternity leave` | n / B1 | `/məˈtɝː.nə.t̬i ˌliːv/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/maternity-leave) |
| `pay-raise-n` | `pay raise` | n / B1 | `/ˈpeɪ ˌreɪz/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/pay-raise) |
| `petty-cash-n` | `petty cash` | n / B2 | `/ˌpet̬.i ˈkæʃ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/petty-cash) |
| `power-outage-n` | `power outage` | n / B2 | `/ˈpaʊ.ɚ ˌaʊ.t̬ɪdʒ/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/power-outage) |
| `sick-leave-n` | `sick leave` | n / B1 | `/ˈsɪk ˌliːv/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/sick-leave) |
| `smoke-detector-n` | `smoke detector` | n / B1 | `/ˈsmoʊk dɪˌtek.tɚ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/smoke-detector) |
| `time-zone-n` | `time zone` | n / A2 | `/ˈtaɪm ˌzoʊn/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/time-zone) |
| `work-permit-n` | `work permit` | n / B1 | `/ˈwɝːk pɚˌmɪt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/work-permit) |

## Review and application method

- Loaded the 26 canonical A–Z shards listed by `data/manifest.json`; matched every target by its stable canonical ID and exact stored headword.
- Confirmed each target has exactly one sense, noun POS, the listed CEFR estimate at both record and sense level, and an empty prior `phonetic.us` value.
- Used the US transcription shown on the linked exact-headword Cambridge pronunciation page. The transcription was copied as displayed; no pronunciation was generated from constituent words, inferred from spelling or converted from CMUdict.
- Wrote only `/phonetic/us` for the fourteen guarded IDs. Existing English definitions, Vietnamese meanings, CEFR labels, examples, collocations, topics and relationships were preserved.
- The source values are source-backed editorial data, not a claim of independent phonetics certification. The CEFR levels remain the project's editorial estimates.

## Inventory impact

- Canonical headwords: **1,441** (unchanged).
- US IPA populated: **1,278 → 1,292**.
- US IPA blank: **163 → 149**.
- US IPA coverage: **88.69% → 89.66%**.
- All fourteen applied records leave the multi-word/hyphenated group; exclusive backlog groups now reconcile as **126 compounds + 5 multi-POS divergent + 4 competing US variants + 14 policy-locked/specialized = 149**.
- The per-letter and CEFR breakdown is refreshed in `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md`.

## Guarded application ledger

Full identity guards, source URLs, raw/applied IPA, allowed paths, old-value preconditions, changed-shard list and invariant declarations are recorded in `patches/v2.95.98/batch-002-us-ipa-application.json`.

## Protected boundaries

No canonical IDs or headwords were renamed, added or deleted. No IndexedDB v1 schema or learner-local record was changed. No assessment question/choice IDs, answer keys, scoring, Mock eligibility or review/reserve pools were changed. No UI, backend, Cloudflare or external runtime dependency was introduced. The Service Worker cache revision advances to `friendly-study-v20` so installed clients refresh the eight changed A–Z vocabulary shards; app/data release remains v2.95.98.

Candidate-only. `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`; exact-HEAD CI and Pages runs are separate acceptance gates. Installed browser/PWA/offline/device verification is not claimed by this source review.
