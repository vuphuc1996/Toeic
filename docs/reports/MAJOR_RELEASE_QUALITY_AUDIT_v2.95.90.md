# TOEIC Dictionary v2.95.90 — Batch 032 — Source Quality Audit

Date: 2026-12-01
Branch: `candidate`
Parent: `ef12384bfd08e416c496b6cd3f153e5c3d2b94c0`

## Scope

Batch 032 adds 40 original editorial noun records to 16 existing vocabulary letter shards. The canonical vocabulary total changes from 1,314 to 1,354. The production `main` branch is not modified.

## Inventory checks performed during preparation

- 40 unique new headword IDs were generated; the candidate baseline contained 1,314 IDs and none of the 40 IDs collided with it.
- Headwords were checked against the 16 affected letter inventories; no duplicate normalized headword was found.
- Every record has one noun sense, a Vietnamese meaning, an English definition, a bilingual example and at least three collocations.
- All 40 US IPA fields are intentionally empty pending exact-headword pronunciation review.
- All 40 `word_family` arrays are empty; no relationship was inferred from topic similarity.
- Topic IDs use the existing category inventory.
- CEFR editorial delta: A2 +2, B1 +16, B2 +13, C1 +9.

## Coverage

- Canonical vocabulary: **1,354 / 5,000 (27.08%)**.
- US IPA populated: **1,149 / 1,354 (84.86%)**.
- US IPA blank: **205** (165 pre-existing plus 40 Batch 032).
- The lower IPA percentage is an expected denominator effect, not a regression in existing pronunciations.

## Historical ordering integrity remediation

The initial preparation reordered existing records while inserting Batch 032. All 16 affected shards have now been reconstructed from exact v2.95.89 blobs, with Batch 032 records appended after the original records. The updated regression test checks the exact historical prefix Git blob SHA-1 per shard and the ordered new suffix IDs. No existing record field is changed. Exact-SHA CI after this repair remains pending.

## Editorial and acceptance boundaries

The 40 entries are original editorial drafts. Specialist/legal meanings and CEFR estimates require independent lexical review. No external-source review or pronunciation verification is claimed by this report. Exact-SHA project test suite and hosted workflows are pending for the new commit. FullSource package, installed-PWA/offline and physical-device acceptance are not claimed.

No question-bank, scoring, Mock eligibility, learner storage, UI, backend or hosting changes are included. `main` remains protected and untouched.
