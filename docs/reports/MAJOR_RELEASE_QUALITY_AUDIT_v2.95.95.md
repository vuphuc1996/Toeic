# Major Release Quality Audit — TOEIC Dictionary v2.95.95

Date: 2026-12-02 · Primary branch: `candidate`

## Release scope

- Guarded application of 14 source-verified Batch 031 US IPA values.
- 12 canonical A–Z shards changed only at `phonetic.us`; 12 corresponding manifest integrity fingerprints updated.
- Runtime release markers synchronized to **v2.95.95**; Service Worker UI cache revision changed to `friendly-study-v9`.
- Regression coverage updated for IPA application/queue reconciliation, historical vocabulary baselines, startup/restore, DOM collection use, navigation and PWA lifecycle.

## Evidence and result

| Area | Evidence | Result |
|---|---|---|
| Canonical inventory | Manifest and 26 A–Z shards | 1,394 words; 1,394 unique canonical IDs |
| US IPA coverage | Canonical `phonetic.us` fields | 1,203 populated (86.30%); 191 blank (13.70%) |
| Applied IPA operations | v2.95.95 application ledger | 14/14 applied; only `/phonetic/us` |
| Identity guards | Exact canonical ID, headword and POS | 14/14 matched |
| Preconditions | Old `phonetic.us` must be empty | 14/14 passed; no overwrites |
| Source provenance | Cambridge exact-headword US pronunciation entries | 14 source-linked records |
| Batch 031 remaining | 33 historical records | 14 populated; 19 blank |
| Batch 032 | 40 noun records | 40/40 remain deliberately blank |
| Batch 033 | 40 new canonical records | 40/40 US IPA populated |
| Manifest integrity | 44 runtime JSON fingerprint keys; 12 updated | Complete key set retained |
| PWA shell | manifest/package/HTML/app/Mock/SW | v2.95.95; `friendly-study-v9` |
| Learner storage | IndexedDB contract | v1 unchanged; no migration |
| Assessment safety | question/choice IDs, answer keys, scoring and Mock eligibility | No change |
| UI | CSS/layout | No redesign; UI freeze respected |

## Remaining backlog

The 191 blank headwords are listed in `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.95.md` with A–Z and CEFR breakdowns. Nineteen remaining Batch 031 items and all 40 Batch 032 items remain blank. CMUdict remains a review/triage aid only; ambiguous or unsupported candidates are not auto-applied. No new vocabulary records are added in this release.

## Regression gates

Candidate CI includes Python inventory/application/release-document guards and Node runtime-render, vocabulary-release-integrity, navigation-scroll-reset and Service Worker lifecycle tests. Additional startup and learner-backup restore ordering guards are added to the UI source test. Workflow presence is not evidence of execution; actual CI must be checked against the final candidate SHA.

## Acceptance

| Gate | Status |
|---|---|
| Data and source guards | Verified by repository-level preconditions |
| Exact-SHA GitHub Actions Validate | Pending final candidate HEAD |
| Pages build/deployment metadata | Pending final candidate HEAD |
| Installed-PWA/offline propagation | Unverified |
| Physical device acceptance | Unverified |
| FullSource package | Not generated |
| Production deployment on main | Not accepted |

**Conclusion:** v2.95.95 records a guarded 14-value IPA remediation release with canonical identities, headword total and learner/assessment data preserved. It is **not yet Source Release Accepted** until exact-SHA CI and required checks pass. Production deployment acceptance remains separate.
