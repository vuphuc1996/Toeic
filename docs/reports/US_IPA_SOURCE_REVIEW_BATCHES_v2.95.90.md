# Batch 031 — US IPA Source Review (v2.95.90 preparation)

**Status:** source recheck completed for 14 candidates; canonical IPA remains unapplied.

## Inventory

- Batch 031 canonical headwords: **33**
- Cambridge US pronunciation candidates recorded: **14 / 33**
- Rechecked against the exact Cambridge US pronunciation display on 2026-12-01: **14 / 14**
- Remaining Batch 031 entries without a source-checked candidate: **19**
- Canonical vocabulary values changed by this review: **0**
- Official project US IPA coverage remains **1,149 / 1,354 (84.86%)** with **205** blank entries. The 14 source rechecks do not change official coverage until a guarded application is accepted.

## Rechecked candidates

| ID | Headword | Cambridge US IPA | Exact source page |
|---|---|---|---|
| procure-v | procure | /prəˈkjʊr/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/procure) |
| bookkeeping-n | bookkeeping | /ˈbʊkˌkiː.pɪŋ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/bookkeeping) |
| replenish-v | replenish | /rɪˈplen.ɪʃ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/replenish) |
| liquidity-n | liquidity | /lɪˈkwɪd.ə.t̬i/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/liquidity) |
| ergonomic-adj | ergonomic | /ˌɝː.ɡəˈnɑː.mɪk/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/ergonomic) |
| waybill-n | waybill | /ˈweɪ.bɪl/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/waybill) |
| no-show-n | no-show | /ˌnoʊˈʃoʊ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/no-show) |
| telecommuting-n | telecommuting | /ˈtel.ə.kə.mjuː.t̬ɪŋ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/telecommuting) |
| demurrage-n | demurrage | /dɪˈmɝː.ɪdʒ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/demurrage) |
| headhunter-n | headhunter | /ˈhedˌhʌn.t̬ɚ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/headhunter) |
| attrition-n | attrition | /əˈtrɪʃ.ən/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/attrition) |
| lockout-n | lockout | /ˈlɑːk.aʊt/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/lockout) |
| stevedore-n | stevedore | /ˈstiː.və.dɔːr/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/stevedore) |
| eyewash-n | eyewash | /ˈaɪ.wɑːʃ/ | [Cambridge](https://dictionary.cambridge.org/pronunciation/english/eyewash) |

The Cambridge US display for attrition renders the final schwa-plus-n as a line-separated sequence; the patch stores the normalized syllable form `/əˈtrɪʃ.ən/`. No phoneme was changed in that normalization.

## Guarded application handoff

The consolidated patch is `patches/v2.95.90/batch-003-us-ipa-verified.json`.

- Patch application status: `source_verified_pending_guarded_application`.
- Base/target data version: `2.95.90 → 2.95.91`.
- Exactly 14 operations, each restricted to `/phonetic/us` and guarded by `expect: {old: ""}`.
- Canonical ID, headword and POS are checked against the current manifest.
- The patch does **not** alter the canonical files, manifest fingerprints, version markers or the official missing-IPA denominator.
- A dedicated test checks the exact 14-ID/value set, source URLs, canonical identity, blank preconditions and workflow registration.

Do not apply this patch onto v2.95.90 without preparing the complete v2.95.91 version bump, updating all affected manifest Git Blob SHA-1 fingerprints, refreshing the missing-IPA report and running exact-SHA validation. Stop on any non-empty existing `phonetic.us` value or any ID/headword/POS mismatch.

## Source evidence

The page URLs above are the corresponding Cambridge English pronunciation pages, which display separate UK and US transcriptions. The values in this review are taken from the US line. These sources verify the presented transcription, not audio quality or a universal pronunciation across all English accents.

## Remaining Batch 031 queue

19 other Batch 031 headwords still have no exact-headword source-checked US IPA in these patches. They remain blank; no IPA is generated from spelling or related-word pronunciation.
