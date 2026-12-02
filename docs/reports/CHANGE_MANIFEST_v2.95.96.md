# Change Manifest — TOEIC Dictionary v2.95.96

Date: 2026-12-02 · Branch: `candidate` · Base release: v2.95.95

## Changed source and data scope

| Path/group | Change |
|---|---|
| `data/vocabulary/A.json`, `B.json`, `D.json`, `I.json`, `M.json`, `S.json`, `W.json` | 9 exact-source US IPA values added to previously empty `phonetic.us` fields; canonical identity and all other record fields unchanged |
| `data/manifest.json` | Version 2.95.96; 7 corresponding letter-shard fingerprints refreshed; 44 integrity keys retained |
| `patches/v2.95.96/batch-001-us-ipa-application.json` | Source-linked guarded ledger with 9 exact ID/headword/POS/CEFR/empty-value operations and raw/normalized source IPA |
| `docs/reports/US_IPA_REVIEW_BATCH_004_v2.95.96.md` | Source review record and normalization notes for the nine Cambridge US entries |
| `docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md` | Current 1,212/1,394 populated and 182 blank A–Z/CEFR inventory |
| `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` | Runtime version and local versioned asset keys synchronized to 2.95.96 |
| `sw.js` | Runtime version 2.95.96; UI cache revision advanced to `friendly-study-v10` |
| IPA regression tests | Added IPA-004 source/identity/empty-field guard tests; refreshed current inventory, historical batch and release-doc expectations |
| PWA and release-shell regression tests | Added cache/integrity coverage for changed A–Z shards; advanced cache revision expectation; preserved startup/navigation/worker checks |
| `.github/workflows/validate-data.yml` | Explicit IPA-004 test step registered; full Python discovery remains enabled |
| `README.md`, `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md` | Current v2.95.96 release, metrics, evidence, regression scope and acceptance boundary recorded |

## Explicitly unchanged

- Canonical headword count remains 1,394; canonical IDs/headwords, sense definitions, POS, CEFR, Vietnamese meanings and relations.
- Examples, collocations, topics and word-family edges for all canonical records.
- Batch 031: 14 already applied, 19 blank; Batch 032: 40/40 deliberately blank; Batch 033: 40/40 populated.
- IndexedDB v1 and learner-local records.
- Question IDs, choice IDs, answer keys, scoring, Mock eligibility and reserve exclusions.
- UI/UX redesign and CSS layout; no Cloudflare, backend or hosted AI.
- `main` remains comparison-only and unchanged.

## Acceptance boundary

This manifest inventories committed candidate source changes. It does not claim exact-SHA CI, Pages deployment, installed-PWA/offline behavior, physical-device QA, FullSource packaging or production promotion has passed.
