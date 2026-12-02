# TOEIC Dictionary v2.95.94 — Missing US IPA Backlog Summary

Date: 2026-12-02 · Branch: `candidate` · Read-only canonical inventory snapshot

## Current balance

| Measure | Count |
|---|---:|
| Canonical headwords | **1,394** |
| US IPA populated | **1,189** |
| US IPA blank / review backlog | **205** |
| US IPA coverage | **85.29%** |
| Missing share | **14.71%** |

The totals reconcile: `1,189 + 205 = 1,394`. These counts are read from the current canonical A–Z shards; this report does not generate or apply pronunciations.

## Backlog by initial letter

| Letter | Blank records | Letter | Blank records |
|---|---:|---|---:|
| A | 19 | N | 6 |
| B | 16 | O | 6 |
| C | 25 | P | 19 |
| D | 10 | Q | 0 |
| E | 9 | R | 13 |
| F | 7 | S | 18 |
| G | 4 | T | 5 |
| H | 2 | U | 2 |
| I | 10 | V | 3 |
| J | 4 | W | 9 |
| K | 2 | X | 0 |
| L | 6 | Y | 1 |
| M | 8 | Z | 1 |
| **A–M subtotal** | **122** | **N–Z subtotal** | **83** |

Total: **205** blank records.

## Backlog by current editorial CEFR tags

| CEFR tag(s) | Headwords |
|---|---:|
| A2 | 7 |
| B1 | 47 |
| B2 | 114 |
| C1 | 37 |
| **Total** | **205** |

These are existing editorial tags on headwords; they are not independently certified CEFR levels and are not pronunciation evidence.

## Batch boundaries and policy

- Batch 032 contributes **40** canonical headwords whose US IPA fields remain deliberately blank. They remain in the 205-record review backlog.
- Batch 033 contributes **40** canonical headwords and **40 populated US IPA fields**. None of its new records belongs in the missing-IPA queue.
- The 14 Batch 031 Cambridge US IPA values in `patches/v2.95.90/batch-003-us-ipa-verified.json` remain `source_verified_pending_guarded_application`. They are still blank in canonical shards and remain review candidates; this report does not apply the patch.
- The 14 review-only candidates in `batch-001-us-ipa-review.json` and `batch-002-us-ipa-review.json` remain non-applied until independent phonetic review and guarded application are accepted.
- CMUdict ARPABET is used only to triage exact-headword matches and pronunciation variants. It does not identify the canonical POS/sense and is not sufficient by itself to populate `phonetic.us`.
- Do not infer IPA from spelling, collapse multiple variants to one pronunciation without review, or overwrite an existing populated value.
- This report is an inventory summary. The CI-generated CMUdict queue is the record-level review source and must remain read-only.

## Regression coverage

The current candidate suite now checks:

1. The missing queue contains exactly every canonical blank US IPA ID.
2. The current release reconciles at **1,394 total / 1,189 populated / 205 blank**.
3. All 40 Batch 032 records remain in the missing queue.
4. All 40 Batch 033 records remain populated and are excluded from the missing queue.
5. Batch 031 source-checked candidates stay unapplied unless separately accepted.

## Acceptance boundary

No IPA field was changed by this inventory audit. The Batch 031 patch remains unapplied. No vocabulary ID, sense, relation, question bank, answer key, score rule, Mock eligibility flag, IndexedDB v1 schema, learner record, UI or Service Worker behavior is modified by this report. Exact-SHA CI and the remaining independent pronunciation/editorial reviews are separate acceptance gates.
