# Candidate QA Acceptance — TOEIC Dictionary v2.95.98

Date: 2026-12-03 · Branch: candidate · Batch 035 base: b29f67736246771c048b6e7745c1374788a12fca · IPA-010 base: 6cc76e660680e1dc15a42862c475c0dbe115d7a3

## Scope reviewed

- Vocabulary Batch 035: seven new canonical headwords, six nouns and one verb. IPA-010: five existing exact compound headwords with Cambridge US pronunciations.
- Source evidence: Batch 035 has seven Cambridge dictionary/pronunciation pairs; IPA-010 adds five exact-headword Cambridge US pronunciation references with a guarded application ledger.
- Data structure: POS, English definition, Vietnamese meaning, CEFR editorial estimate, US IPA, bilingual example and at least three collocations for every addition.
- Inventory: 1,441 canonical headwords; 1,278 / 1,441 US IPA populated (88.69%); blank backlog 163.
- Batch 035 append-only verification remains historical; IPA-010 changes only five existing `/phonetic/us` fields in A/B/C, guarded by exact ID, headword, POS, CEFR and empty prior value. A/B/C integrity fingerprints are refreshed.
- Legacy migration repair: all 13 registered `releaseRepairProfiles` now append the exact seven Batch 035 IDs; each profile length equals `1,441 - previousTotalWords` and the JS release integrity test verifies all profiles.
- Regression tests: Batch 035 source/identity/append-only tests, IPA-010 exact-source/identity tests, Batch 032 historical snapshot reconciliation, current IPA backlog classification and release-document synchronization.
- Release shell: application/data version remains 2.95.98; Service Worker cache revision advances to friendly-study-v19 after IPA-010.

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
