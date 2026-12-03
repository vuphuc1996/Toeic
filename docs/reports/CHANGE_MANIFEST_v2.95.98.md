# Change Manifest — TOEIC Dictionary v2.95.98

Date: 2026-12-03 · Branch: `candidate` · Base release: v2.95.97

## Changed source and data scope

| Path / group | Change |
|---|---|
| `data/vocabulary/batch-035.json` | Added 7 source-evidenced TOEIC/business records: six nouns and one verb; all 7 have US IPA, bilingual examples and collocations |
| `data/vocabulary/{A,D,F,S,T,W}.json` | Appended the seven Batch 035 canonical records; previous shard prefixes preserved |
| `data/manifest.json` | Canonical inventory advanced from 1,434 to 1,441; CEFR totals, integrity hashes and 13 legacy migration repair profiles synchronized |
| `tools/baseline-ids.json` | Canonical identity baseline updated to 1,441 IDs; Batch 035 is an append-only seven-ID delta |
| `data/vocabulary/{A,B,C}.json` | IPA-010 populated five previously blank exact compound-headword US IPA fields |
| `patches/v2.95.98/batch-001-us-ipa-application.json`, `docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md` | IPA-010 evidence, exact-ID/headword/POS/CEFR/blank-value guards and review report |
| `data/vocabulary/{D,E,F,M,P,S,T,W}.json` | IPA-011 populated fourteen previously blank exact compound-headword US IPA fields |
| `patches/v2.95.98/batch-002-us-ipa-application.json`, `docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md` | IPA-011 evidence ledger and source review report |
| `data/vocabulary/{B,E,J,L,S,W}.json` | IPA-012 populated six previously blank exact compound-headword US IPA fields; no other canonical fields changed |
| `patches/v2.95.98/batch-003-us-ipa-application.json`, `docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md` | IPA-012 exact Cambridge headword sources, identity/precondition guards and review report |
| `data/manifest.json` | Updated integrity fingerprints for every shard changed by IPA-010, IPA-011 and IPA-012 |
| `tools/tests/test_ipa_review_batch_v29598_ipa010.py`, `test_ipa_review_batch_v29598_ipa011.py`, `test_ipa_review_batch_v29598_ipa012.py` | Dedicated source, identity, CEFR, shard-integrity, backlog and protected-invariant regressions |
| `tools/tests/test_vocabulary_batch_028.py` through `test_vocabulary_batch_035.py` | Historical append-only reconstructions allow only IPA-ledger-authorized `phonetic.us` differences; all other snapshot fields remain guarded |
| `tools/tests/test_ipa_backlog_classification.py`, `test_missing_ipa_current_inventory.py`, `test_release_doc_sync.py` and historical IPA suites | Updated current inventory checks and release documentation reconciliation for IPA-012 |
| `sw.js`, `tools/tests/test_regression_hardening_v29597.py` | Service Worker cache advanced to `friendly-study-v22` so clients refresh `app.js` and the modified vocabulary shards; application/data version remains 2.95.98 |
| `README.md`, `docs/README.md`, `docs/MASTER_STATUS.md`, `docs/versions/CURRENT_VERSION.md`, `docs/CHANGELOG.md` | Release overview, source evidence, inventory, gate status, changelog and protected-main status |
| `.github/workflows/validate-data.yml` | Registers the Batch 035 and IPA-010/011/012 regression suites |

## Inventory delta

- Canonical headwords: **1,434 → 1,441** (+7).
- Current US IPA: **1,311 / 1,441 (90.98%)** populated; **130** blank after IPA-010 (5), IPA-011 (14), IPA-012 (6), IPA-013 (6) and IPA-014 (7) applied thirty-eight exact-headword pronunciations.
- The 130 remaining blanks are mutually exclusive: **107** multi-word compounds + **5** multi-POS divergent headwords + **4** competing US variants + **14** policy-locked/specialized.
- Batch 035: **6 nouns + 1 verb**; seven records have Cambridge US pronunciation evidence, bilingual examples and collocations.
- CEFR values for the seven Batch 035 additions remain editorial estimates, not official CEFR certifications.
- Service Worker cache revision: `friendly-study-v22`; app/data version: **v2.95.98**.

## Protected scope

- No existing canonical headword or ID is renamed, deleted or re-keyed; Batch 035 is append-only.
- IPA-010/011/012 changed only previously blank `phonetic.us` fields under exact identity and empty-old-value guards.
- No IndexedDB v1 schema, learner-local record or progress state is changed.
- No Listening/Reading/Grammar assessment content, question/choice ID, answer key, scoring rule, Mock eligibility, reserve or review-only status is changed.
- No UI redesign, Cloudflare, backend, hosted AI or external API dependency is introduced.
- Protected production baseline remains `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; all changes are candidate-only.

## Exact-SHA acceptance evidence

The application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed:

- Candidate Validate [run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605): **PASS**, 185/185 workflow steps; full Python test discovery: **1,108 tests, OK**.
- Pages build/deployment [run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308): **PASS** on the same source SHA.

Independent Source Release acceptance remains **PENDING**. Installed-PWA/offline, real-browser, screen-reader and physical-device checks remain **UNVERIFIED**. FullSource package remains **NOT GENERATED**. Production promotion remains **NOT ACCEPTED**.
