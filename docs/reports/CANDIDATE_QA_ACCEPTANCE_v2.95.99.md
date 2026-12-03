# Candidate QA Acceptance — TOEIC Dictionary v2.95.99

Date: 2026-12-03 · Branch: `candidate` · Application/data source SHA: `7907c65d5ebb7d9386bb991ffcc3cc47250b6fb8`

## Scope reviewed

- Reconciled IPA-013 (`batch-004`) and IPA-014 (`batch-005`) ledgers with canonical shards (`1,298 → 1,311` US IPA, `143 → 130` blank).
- Advanced Service Worker cache revision in `sw.js` to `friendly-study-v23` after the runtime Related Glossary Batch 048 update.
- Vocabulary Batch 036: **50** new canonical TOEIC/business headwords (35 nouns, 14 verbs, 1 adjective), append-only (`1,441 → 1,491`).
- Vocabulary inventory: **1,491** canonical headwords; **1,361 / 1,491 (91.28%)** US IPA populated; **130** remain blank. Exclusive blank groups: 107 multi-word compounds, 5 multi-POS divergent terms, 4 competing US variants and 14 policy-locked/specialized.
- All 44 runtime JSON fingerprints in `data/manifest.json` updated; `tools/baseline-ids.json` updated to 1,491 sorted canonical IDs.

## Acceptance gates

| Gate | Status | Evidence |
|---|---|---|
| Candidate Local Validation | **PASS** | Local `validate-data.py`, `sync-version.py --check`, `audit_ipa_backlog_classification.py`, `audit-repository-integrity.py`, full Python unit suite and Node regression suites |
| Candidate CI Verified (v2.95.99 current exact-SHA) | **PASS** | Exact source SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`; Validate run [47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162), 190/190 steps successful, 0 skipped |
| Pages Deployment Verified (v2.95.99 current exact-SHA) | **PASS** | Same exact source SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`; Pages run [47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647), build 7/7, report-build-status 3/3 and deploy 3/3 successful |
| Source Release Accepted | **PENDING** | Independent source/editorial review has not yet been recorded |

Historical initial v2.95.99 application/data SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` passed Validate [47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135) and Pages [47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872).

Historical predecessor provenance (not current-release acceptance): v2.95.98 source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; Validate [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) and Pages [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) passed on that historical SHA.
| FullSource Package Accepted | **PENDING** | The registered package `TOEIC_Dictionary_v2.95.99_FullSource.zip` has not been generated or independently checked |
| Installed-PWA / Offline Verified | **UNVERIFIED** | No installed browser, offline/reconnect or physical-device evidence |
| Real-browser / screen-reader / device QA | **UNVERIFIED** | Source-level and CI results are not a substitute for manual browser/accessibility testing |
| Production Deployment Accepted on `main` | **NOT ACCEPTED** | Protected `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`; no promotion is authorized |

## Related Glossary Batch 048 and Vocabulary Batch 037 staging

- Batch 048 adds four rows copied from exact canonical sense 0: `conversion`, `jeopardize`, `prohibit`, `purchasing`; relation context, provenance and pre-batch Git blob rollback evidence are recorded in `patches-related-terms/v2.95.99/` and [Batch 048 review](RELATED_GLOSSARY_BATCH_048_v2.95.99.md).
- Runtime glossary: **571** entries; exact join **560/804**; backlog **244 unique / 245 references**; **569/571** pass automated flags with two short-definition reviews remaining.
- Service Worker cache revision is `friendly-study-v23`; manifest integrity for `related-terms.json` matches the changed runtime blob.
- Batch 037 contains ten candidate-only vocabulary records and has dedicated regression coverage. The JSON is stored at `staging/vocabulary/batch-037-candidate.json`, outside `data/`, A–Z shards, manifest and runtime cache. It is not counted in the canonical 1,491.

## Protected invariants

No existing canonical ID/headword is deleted, renamed or re-keyed. No IndexedDB v1 schema or learner-local record is migrated. No Listening/Reading/Grammar/Part 5 assessment content, question/choice ID, answer key, score rule, Mock eligibility flag, reserve status or review-only status is changed. No Cloudflare or backend dependency is introduced.
