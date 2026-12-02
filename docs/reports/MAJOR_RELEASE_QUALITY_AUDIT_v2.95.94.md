# Major Release Quality Audit — TOEIC Dictionary v2.95.94

Date: 2026-12-02 · Primary branch: `candidate`

## Release scope

- Vocabulary Batch 033: 40 appended canonical records (17 verbs, 15 adjectives, 8 adverbs); inventory 1,354 → 1,394.
- Runtime release marker: v2.95.94; Service Worker cache revision: `friendly-study-v8`.
- Regression scope: Batch 032 historical integrity, Batch 033 evidence/append-only checks, release-shell synchronization, DOM collection guard and existing assessment/data-protection suites.

## Evidence reviewed

| Area | Evidence | Result |
|---|---|---|
| Canonical inventory | Manifest total, 26 letter shard counts and CEFR totals | 1,394 declared; letter and CEFR sums equal 1,394 |
| Batch 033 ledger | 40 unique IDs and 40 unique source-evidence rows | Structurally aligned |
| Batch 033 POS | Record-level POS counts | 17 v / 15 adj / 8 adv |
| Batch 033 CEFR | Record-level CEFR tags vs batch delta | A2 +2 / B1 +11 / B2 +21 / C1 +6 |
| Batch 033 pronunciation | US IPA fields in all 40 records | 40 populated; UK fields absent |
| Relations | Batch 033 Word Family/reciprocal relation summary | 0 additions |
| Runtime JSON fingerprints | 44 GitHub blob SHAs vs manifest integrity | 44/44 matched before version-only marker update |
| Release markers | manifest, package, HTML, app JS, Mock module, Service Worker | v2.95.94 |
| PWA cache marker | Service Worker + regression assertions | friendly-study-v8 |
| UI scope | Candidate diff in this release | No UI redesign or CSS layout change |
| Learner data | IndexedDB contract | v1 unchanged; no migration |
| Assessment safety | question/choice IDs, answer keys, scoring and Mock eligibility | No Batch 033 changes |

## US IPA inventory reconciliation

| Measure | Result |
|---|---:|
| Canonical headwords | 1,394 |
| US IPA populated | 1,189 (85.29%) |
| US IPA blank | 205 (14.71%) |
| Batch 032 additions still blank | 40/40 |
| Batch 033 additions populated | 40/40 |
| Batch 031 source-rechecked candidates still unapplied | 14 |

The 205-item backlog is now summarized in `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md`. The audit is read-only; CMUdict candidates remain review-only and no pronunciation is inferred or automatically applied.

## Data quality caveat

The Batch 033 evidence audit validates the embedded evidence ledger's internal completeness and the consistency of its headword/POS/US IPA fields and per-record Cambridge URLs. It does **not** mean all 40 external dictionary pages were independently reopened during this integration pass. Sense selection, examples, translations and collocations need a separate editorial review gate. CEFR labels remain editorial estimates, not official classifications.

The 40 Batch 032 IPA fields remain intentionally blank. Batch 033 adds no Word Family or reciprocal edges. No reserve assessment content is promoted to Mock eligibility.

## Acceptance gates

| Gate | Status |
|---|---|
| Candidate source structure and marker alignment | Verified by repository inspection |
| Batch 032 / Batch 033 regression suites | Added/updated and registered; execution pending exact-SHA CI |
| Full Validate workflow on final candidate HEAD | Pending verification |
| Pages build/deployment on final candidate HEAD | Pending verification |
| Installed-PWA/offline propagation | Unverified |
| Physical iOS/iPadOS/Android and desktop QA | Unverified |
| FullSource package | Not generated |
| Production deployment on main | Not accepted |

**Conclusion:** Candidate v2.95.94 has a coherent source/data release structure, but it is **not yet Source Release Accepted** until the final exact-SHA workflow gates are verified. Production deployment acceptance remains a separate decision and is not granted by this audit.
