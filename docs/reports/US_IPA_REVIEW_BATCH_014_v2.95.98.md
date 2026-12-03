# US IPA Review — Batch IPA-014 (v2.95.98)

Date: 2026-12-03
Branch: `candidate`
Scope: **7** exact compound-headword Cambridge US pronunciation applications discovered during full scan of the remaining multi-word compound backlog; guarded `phonetic.us` updates only.

## Applied records (7)

| Canonical ID | Headword | POS / CEFR | US IPA | Cambridge dictionary source |
|---|---|---|---|---|
| `administrative-leave-n` | administrative leave | n / C1 | `/ədˌmɪn.ə.streɪ.t̬ɪv ˈliːv/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/administrative-leave) |
| `air-duct-n` | air duct | n / B2 | `/ˈer ˌdʌkt/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/air-duct) |
| `boiler-room-n` | boiler room | n / B2 | `/ˈbɔɪ.lɚ ˌruːm/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/boiler-room) |
| `career-break-n` | career break | n / B2 | `/kəˈrɪr ˌbreɪk/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/career-break) |
| `fulfillment-center-n` | fulfillment center | n / B2 | `/fʊlˈfɪl.mənt ˌsen.t̬ɚ/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/fulfillment-center) |
| `key-performance-indicator-n` | key performance indicator | n / C1 | `/ˌkiː pɚˈfɔːr.məns ˌɪn.də.keɪ.t̬ɚ/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/key-performance-indicator) |
| `non-disclosure-agreement-n` | non-disclosure agreement | n / C1 | `/ˌnɑːn.dɪˈskloʊ.ʒɚ əˌɡriː.mənt/` | [Cambridge](https://dictionary.cambridge.org/dictionary/english/non-disclosure-agreement) |

## Review and application method

- Checked every candidate against both `/dictionary/english/<slug>` and `/pronunciation/english/<slug>` on `dictionary.cambridge.org`.
- Confirmed single noun sense (`n`), matching record/sense CEFR estimate, and empty prior `phonetic.us` for every target.
- Guarded ledger: `patches/v2.95.98/batch-005-us-ipa-application.json`.
- Updated `A.json`, `B.json`, `C.json`, `F.json`, `K.json`, `N.json` and refreshed all shard integrity fingerprints in `data/manifest.json`.
- Combined inventory impact after IPA-013 (+6) and IPA-014 (+7): **1,298 → 1,311** populated US IPA (`90.98%`); **143 → 130** blanks (`107` multi-word compounds + `5` multi-POS + `4` competing US variants + `14` policy-locked/specialized).

## Protected boundaries

No canonical IDs or headwords were renamed, added or deleted. No IndexedDB v1 schema or learner-local record was changed. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.
