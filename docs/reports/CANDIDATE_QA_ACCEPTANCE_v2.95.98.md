# Candidate QA Acceptance — TOEIC Dictionary v2.95.98

Date: 2026-12-03 · Branch: candidate · Base: b29f67736246771c048b6e7745c1374788a12fca

## Scope reviewed

- Vocabulary Batch 035: seven new canonical headwords, six nouns and one verb.
- Source evidence: seven Cambridge dictionary pages and corresponding US pronunciation pages; source transcription is stored per exact ID in data/vocabulary/batch-035.json.
- Data structure: POS, English definition, Vietnamese meaning, CEFR editorial estimate, US IPA, bilingual example and at least three collocations for every addition.
- Inventory: 1,434 → 1,441 headwords; 1,273 / 1,441 US IPA populated (88.34%); blank backlog remains 168.
- Append-only shard verification: prior A, D, F, S, T and W shard blob fingerprints are recorded in Batch 035 metadata; no old headword rows are intentionally rewritten.
- Legacy migration repair: all 13 registered `releaseRepairProfiles` now append the exact seven Batch 035 IDs; each profile length equals `1,441 - previousTotalWords` and the JS release integrity test verifies all profiles.
- Regression tests: Batch 035 source/identity/append-only tests, Batch 034 historical insertion proof, current IPA backlog reconciliation, baseline-ID checks and release-document synchronization.
- Release shell: version markers advance to 2.95.98 and Service Worker cache revision advances to friendly-study-v18.

## Candidate gates

| Gate | Status |
|---|---|
| Source Release Accepted | **PENDING** — independent source/editorial review not completed |
| Candidate CI Verified | **PENDING** — exact-HEAD Validate run not yet available |
| Pages Deployment Verified | **PENDING** — exact-HEAD Pages run not yet available |
| FullSource Package Accepted | **PENDING** — package not generated or checked |
| Installed-PWA / Offline Verified | **UNVERIFIED** — no installed browser/offline evidence |
| Real-browser / screen-reader / device QA | **UNVERIFIED** |
| Production Deployment Accepted on main | **NOT ACCEPTED** |

## Protected invariants

No existing canonical ID/headword is deleted or renamed; new entries append to six shards. No IndexedDB v1 schema, learner-local record, assessment question/choice ID, answer key, scoring rule, Mock eligibility flag, Listening/Reading reserve status, or UI redesign is changed. Protected main remains 256ca21461e78a7685bed773ddd622a64050e33a.

## Reviewer decision

Independent acceptance is not recorded in this report. Review the exact candidate SHA and raw GitHub source files before approving release acceptance or promotion.
