# TOEIC Dictionary v2.95.96 — Missing US IPA Review Backlog

Date: 2026-12-02 · Primary branch: `candidate` · Canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,394** |
| US IPA populated | **1,212** |
| US IPA blank / review backlog | **182** |
| US IPA coverage | **86.94%** |
| Missing share | **13.06%** |

Reconciliation: **1,212 populated + 182 blank = 1,394 canonical headwords**. Counts are computed from all 26 canonical A–Z shards; historical batch totals are not used as a substitute.

## Backlog by initial letter

| Letter | Blank records | Letter | Blank records |
|---|---:|---|---:|
| A | 17 | N | 5 |
| B | 14 | O | 6 |
| C | 25 | P | 18 |
| D | 8 | Q | 0 |
| E | 7 | R | 12 |
| F | 7 | S | 16 |
| G | 4 | T | 4 |
| H | 1 | U | 2 |
| I | 8 | V | 3 |
| J | 4 | W | 7 |
| K | 2 | X | 0 |
| L | 4 | Y | 1 |
| M | 6 | Z | 1 |
| **A–M subtotal** | **107** | **N–Z subtotal** | **75** |

Total remaining: **182**.

## Remaining backlog by existing editorial CEFR tags

| CEFR tag | Headwords |
|---|---:|
| A2 | 7 |
| B1 | 43 |
| B2 | 100 |
| C1 | 32 |
| **Total** | **182** |

These are current editorial CEFR tags attached to the blank headwords. They are not external CEFR certification and are not used to infer pronunciation.

## IPA review pass IPA-004 — 9 exact-headword US values applied

Nine remaining headwords were matched to their exact Cambridge Dictionary pronunciation pages. Each canonical record was checked by ID, exact headword, POS, existing CEFR label and an empty prior `phonetic.us` field. Only `/phonetic/us` was updated. See [`patches/v2.95.96/batch-001-us-ipa-application.json`](../../patches/v2.95.96/batch-001-us-ipa-application.json).

| Canonical ID | Headword | POS | CEFR | Applied US IPA | Source |
|---|---|---:|---:|---|---|
| `asphyxiation-n` | asphyxiation | n | C1 | `/əsˌfɪk.siˈeɪ.ʃən/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/asphyxiation) |
| `boiler-n` | boiler | n | B2 | `/ˈbɔɪ.lɚ/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/boiler) |
| `deficiency-n` | deficiency | n | B2 | `/dɪˈfɪʃ.ən.si/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/deficiency) |
| `insulation-n` | insulation | n | B2 | `/ˌɪn.səˈleɪ.ʃən/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/insulation) |
| `installation-n` | installation | n | B1 | `/ˌɪn.stəˈleɪ.ʃən/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/installation) |
| `masonry-n` | masonry | n | C1 | `/ˈmeɪ.sən.ri/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/masonry) |
| `moisture-n` | moisture | n | B2 | `/ˈmɔɪs.tʃɚ/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/moisture) |
| `sprinkler-n` | sprinkler | n | B2 | `/ˈsprɪŋ.kəl.ɚ/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/sprinkler) |
| `workflow-n` | workflow | n | B2 | `/ˈwɝːk.floʊ/` | [Cambridge US](https://dictionary.cambridge.org/pronunciation/english/workflow) |

Cambridge's rendered pronunciation output introduces visual spaces in a few intra-phoneme sequences (for example, `ʃ ə n`). The applied values remove those extraction-only spaces while retaining the source phoneme sequence, stress marks and syllable-boundary dots. Raw source strings and normalized values are both retained in the application ledger. No sound was inferred from spelling or from CMUdict.

## Protected batch boundaries and unresolved records

- Batch 031 remains 14/33 applied and 19/33 blank.
- Batch 032 remains **40/40 blank by deliberate policy** and is still part of the canonical missing count.
- Batch 033 remains **40/40 populated** and remains outside the missing queue.
- `inquiry`, `withdrawal` and `retiree` were not applied in this pass because the checked dictionaries expose competing or non-identical US variants; they remain blank for human resolution.
- CMUdict remains a triage source only. Its headword-level variants are not enough to assign IPA to a specific POS/sense and must not trigger automatic writes.
- No pronunciation is inferred from spelling, and no existing IPA value is overwritten.

## Scope and acceptance boundary

No headword, canonical ID, POS, CEFR label, Vietnamese meaning, English definition, example, collocation, topic, word family, relation, question/choice ID, answer key, score rule, Mock eligibility or IndexedDB v1 structure was changed. This pass adds no new TOEIC vocabulary; the next vocabulary batch remains sequenced after the current IPA backlog review.

This is a candidate source/data release report, not proof of GitHub Actions success, Pages deployment, installed-PWA/offline propagation or physical-device acceptance. Those gates must be checked against the exact final candidate SHA.
