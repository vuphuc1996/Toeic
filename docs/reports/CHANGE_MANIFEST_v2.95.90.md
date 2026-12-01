# TOEIC Dictionary v2.95.90 — Batch 032 — Change Manifest

## Changed source scope

- Added `data/vocabulary/batch-032.json` with 40 original editorial entries.
- Appended those entries to the 16 canonical letter shards A, C, D, E, F, I, J, K, L, M, N, O, P, S, T and W.
- Updated `data/manifest.json` to version 2.95.90, totalWords 1,354, previousReleaseTotalWords 1,314, CEFR totals and exact Git blob SHA-1 fingerprints for the 16 changed shards.
- Updated `tools/baseline-ids.json` from 1,314 to 1,354 IDs and recalculated its ID-set SHA-256.
- Added Batch 032 regression coverage and updated historical/current inventory expectations.
- Synchronized package, app module, HTML and Service Worker release markers to 2.95.90.
- Updated release status, progress and editorial review documentation.

## Append-only ordering correction

- Reconstructed the 16 affected shards from exact v2.95.89 source blobs and appended the Batch 032 records after all prior entries.
- Added `previousLetterCounts` and `previousLetterGitBlobSha1` to the Batch 032 ledger; regression tests verify exact old prefix blob hashes and the ordered suffix IDs.
- Refreshed the 16 corresponding manifest Git blob SHA-1 fingerprints. Counts and canonical identity totals are unchanged.

## Protected scope

No existing canonical vocabulary record was intentionally edited; existing IDs and headwords remain. No Listening, Reading, Grammar, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1 schema/data, UI layout, backend or Cloudflare configuration changed. `main` is not a target of this change.

## Validation status

Source-structure and integrity calculations are performed during preparation. Full project tests, exact-SHA GitHub Actions, Pages deployment and package acceptance remain pending. No hosted or physical-device result is claimed.
