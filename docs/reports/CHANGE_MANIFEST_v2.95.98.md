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
| docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md | Reconciled current IPA inventory at 1,273 populated / 168 blank / 1,441 total |
| docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.98.md | Refreshed vocabulary-field coverage metrics for the seven new records |
| tools/tests/test_vocabulary_batch_035.py, tools/tests/vocabulary-release-integrity.mjs | Added source, schema, identity, CEFR, US IPA, append-only shard-prefix and all-legacy-profile restoration regressions |
| tools/tests/test_vocabulary_batch_034.py | Retained Batch 034 insertion proof while allowing the later Batch 035 suffix |
| tools/tests/test_ipa_backlog_classification.py, test_missing_ipa_current_inventory.py, test_release_doc_sync.py | Updated current-release inventory expectations; historical IPA-004–IPA-009 ledgers remain pinned to v2.95.97 |
| tools/tests/test_regression_hardening_v29597.py | Updated current release and SW cache revision assertions |
| assets/js/app.js, assets/js/mock-engine.js, index.html, package.json, sw.js | Synchronize active runtime version markers and cache-busting URLs for 2.95.98; SW cache revision v18 |
| README.md, docs/README.md, docs/MASTER_STATUS.md, docs/versions/CURRENT_VERSION.md, docs/CHANGELOG.md | Synchronize active release overview, inventory, gates, changelog and protected-branch status |
| .github/workflows/validate-data.yml | Register dedicated Batch 035 regression test |

## Inventory delta

- Canonical headwords: **1,434 → 1,441** (+7).
- CEFR editorial estimates: A1 61 · A2 246 · B1 393 · B2 577 · C1 164.
- US IPA: **1,273 / 1,441 (88.34%)** populated; **168** blank. Backlog size is unchanged because all seven new records have US IPA evidence.
- Batch 035 POS: **6 nouns + 1 verb**; one verb-form record (debrief-v); seven records each have three collocations.
- No synonym/antonym edges or Word Family links were added.

## Protected scope

- No existing canonical headword or ID is renamed, deleted or re-keyed; new records append after the existing shard rows.
- No learner IndexedDB v1 schema, local learner data or progress is changed.
- No Listening/Reading/Grammar/Part 5 assessment content, question/choice ID, answer key, score rule, Mock eligibility flag or reserve/review-only status is changed.
- No UI redesign, Cloudflare, backend, hosted AI or external API dependency is introduced.
- Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; this change is candidate-only.

## Acceptance

The candidate release is not accepted until exact-HEAD Validate and Pages runs pass. Installed-PWA/offline, real-browser, screen-reader and device testing remain separate gates.
