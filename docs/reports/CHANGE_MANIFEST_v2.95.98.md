# Change Manifest — TOEIC Dictionary v2.95.98

Date: 2026-12-03 · Branch: candidate · Base release: v2.95.97

## Changed source and data scope

| Path/group | Change |
|---|---|
| data/vocabulary/batch-035.json | Added 7 source-evidenced TOEIC/business records: six nouns and one verb; 7/7 US IPA populated |
| data/vocabulary/{A,D,F,S,T,W}.json | Appended 7 canonical records; previous per-letter record prefixes preserved |
| data/manifest.json | Advanced data version to 2.95.98; 1,434 → 1,441 records; updated CEFR totals, integrity hashes and all 13 legacy migration repair profiles with the exact seven Batch 035 IDs |
| tools/baseline-ids.json | Updated the exact canonical ID baseline to 1,441 IDs; append-only seven-ID delta |
| docs/reports/VOCABULARY_BATCH_035_SOURCE_VERIFICATION_v2.95.98.md | Cambridge dictionary/US pronunciation evidence, POS, meanings, bilingual examples, collocations and CEFR-estimate caveats |
| docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md | Reconciled current IPA inventory after IPA-011 at 1,292 populated / 149 blank / 1,441 total; documented IPA-010 and IPA-011 |
| docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.98.md | Refreshed vocabulary-field coverage metrics for the seven new records |
| tools/tests/test_vocabulary_batch_035.py, tools/tests/vocabulary-release-integrity.mjs | Added source, schema, identity, CEFR, US IPA, append-only shard-prefix and all-legacy-profile restoration regressions |
| tools/tests/test_vocabulary_batch_034.py | Retained Batch 034 insertion proof while allowing the later Batch 035 suffix |
| tools/tests/test_ipa_backlog_classification.py, test_missing_ipa_current_inventory.py, test_release_doc_sync.py | Updated current-release inventory expectations; historical IPA-004–IPA-009 ledgers remain pinned to v2.95.97 |
| tools/tests/test_regression_hardening_v29597.py | Updated current release and SW cache revision assertions |
| sw.js | Advanced Service Worker cache revision to friendly-study-v20 so clients reload the changed D/E/F/M/P/S/T/W vocabulary shards; app/data version remains 2.95.98 |
| README.md, docs/README.md, docs/MASTER_STATUS.md, docs/versions/CURRENT_VERSION.md, docs/CHANGELOG.md | Synchronize active release overview, inventory, gates, changelog and protected-branch status |
| .github/workflows/validate-data.yml | Register dedicated Batch 035 and IPA-010/IPA-011/IPA-012 regression tests |

## Inventory delta

- Canonical headwords: **1,434 → 1,441** (+7).
- CEFR editorial estimates: A1 61 · A2 246 · B1 393 · B2 577 · C1 164.
- US IPA: **1,292 / 1,441 (89.66%)** populated; **149** blank after IPA-010 and IPA-011 applied nineteen exact-headword pronunciations.
- Batch 035 POS: **6 nouns + 1 verb**; one verb-form record (debrief-v); seven records each have three collocations.
- No synonym/antonym edges or Word Family links were added.

| data/vocabulary/A.json, B.json, C.json | Only five previously empty `phonetic.us` values populated; integrity fingerprints refreshed in `data/manifest.json` |
| patches/v2.95.98/batch-001-us-ipa-application.json, docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md | Added exact-source IPA-010 application ledger and review report (historical pass: five records) |
| data/vocabulary/D.json, E.json, F.json, M.json, P.json, S.json, T.json, W.json | Populated fourteen previously blank exact-headword US IPA values; no other canonical fields changed |
| patches/v2.95.98/batch-002-us-ipa-application.json, docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md | Added guarded IPA-011 application ledger and exact source review report |
| data/manifest.json | Refreshed integrity fingerprints for eight vocabulary shards changed by IPA-011 |
| tools/tests/test_ipa_review_batch_v29598_ipa010.py, tools/tests/test_ipa_review_batch_v29598_ipa011.py, tools/audit_ipa_backlog_classification.py | Added dedicated IPA-011 source/identity/integrity regression and updated exclusive backlog metrics from 163 to 149 |
| sw.js, tools/tests/test_regression_hardening_v29597.py | Advanced and guarded Service Worker cache revision v20 |
## Protected scope

- No existing canonical headword or ID is renamed, deleted or re-keyed; new records append after the existing shard rows.
- No learner IndexedDB v1 schema, local learner data or progress is changed.
- No Listening/Reading/Grammar/Part 5 assessment content, question/choice ID, answer key, score rule, Mock eligibility flag or reserve/review-only status is changed.
- No UI redesign, Cloudflare, backend, hosted AI or external API dependency is introduced.
- Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; this change is candidate-only.

## Acceptance

Exact application/data SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (1,108 tests; 185/185 steps) and Pages run [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308). Installed-PWA/offline, real-browser, screen-reader and physical-device testing remain separate **UNVERIFIED** gates; Source Release Accepted remains pending independent review.
