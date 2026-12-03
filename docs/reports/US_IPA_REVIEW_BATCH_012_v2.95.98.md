# US IPA Review — Batch IPA-012 (v2.95.98)

Date: 2026-12-03  
Branch: `candidate`  
Scope: six exact compound-headword Cambridge US pronunciation applications; six guarded `phonetic.us` updates only.

## Applied records

| Canonical ID | Headword | POS / CEFR | US IPA | Cambridge pronunciation source |
|---|---|---|---|---|
| `balance-sheet-n` | balance sheet | n / B2 | `/ˈbæl.ə ns ˌʃiːt/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/balance-sheet) |
| `employment-agency-n` | employment agency | n / B1 | `/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/employment-agency) |
| `job-description-n` | job description | n / B1 | `/ˈdʒɑːb dɪˌskrɪp.ʃ ə n/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/job-description) |
| `loading-bay-n` | loading bay | n / B1 | `/ˈloʊdɪŋ ˌbeɪ/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/loading-bay) |
| `service-charge-n` | service charge | n / B2 | `/ˈsɝː.vɪs ˌtʃɑːrdʒ/` | [Cambridge](https://dictionary.cambridge.org/us/pronunciation/english/service-charge) |
| `working-capital-n` | working capital | n / C1 | `/ˈwɝː.kɪŋ ˌkæp.ɪ.t̬ə l/` | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/working-capital) |

## Review and application method

- Reconciled each stable canonical ID and exact stored headword against its A–Z shard.
- Confirmed a single noun sense, matching record/sense CEFR estimate and an empty prior `phonetic.us` value for every target.
- Copied only the US transcription displayed on the exact-headword Cambridge pronunciation page. No constituent-word composition, spelling inference or CMUdict conversion was used.
- Wrote only `/phonetic/us` for the six guarded IDs. Definitions, Vietnamese meanings, POS, CEFR estimates, examples, collocations, topics and relationships were preserved.
- Source transcriptions are dictionary evidence, not independent phonetics certification. CEFR values remain project editorial estimates.
- Cambridge lists `loading bay` as a British term and indicates `loading dock` as the US equivalent. The existing canonical headword was retained; its exact-headword pronunciation evidence was added without renaming the record.

## Inventory impact

- Canonical headwords: **1,441** (unchanged).
- US IPA populated: **1,292 → 1,298**.
- US IPA blank: **149 → 143**.
- Coverage: **89.66% → 90.08%**.
- Exclusive backlog groups: **120** multi-word compounds + **5** multi-POS divergent + **4** competing US variants + **14** policy-locked/specialized = **143**.
- Updated integrity fingerprints for B/E/J/L/S/W in `data/manifest.json`.
- Service Worker cache revision advanced from `friendly-study-v20` to `friendly-study-v21`; app/data release remains v2.95.98 so cached clients refresh changed shards.

## Protected boundaries

No canonical IDs or headwords were renamed, added or deleted. No IndexedDB v1 schema or learner-local record was changed. No assessment question/choice IDs, answer keys, scoring, Mock eligibility or review/reserve pools were changed. No UI, backend, Cloudflare or external runtime dependency was introduced.

Candidate-only. Exact-HEAD Validate, Pages deployment, installed-PWA/offline and physical-device verification remain separate acceptance gates; this source review alone does not claim them. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.
