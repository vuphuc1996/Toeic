# Change Manifest — TOEIC Dictionary v2.95.95

Date: 2026-12-02 · Branch: `candidate` · Base release: v2.95.94

## Changed source and data scope

| Path/group | Change |
|---|---|
| `data/vocabulary/A.json`, `B.json`, `D.json`, `E.json`, `H.json`, `L.json`, `N.json`, `P.json`, `R.json`, `S.json`, `T.json`, `W.json` | 14 US IPA values added to previously empty `phonetic.us` fields; other canonical record fields preserved |
| `data/manifest.json` | Version 2.95.95; 12 corresponding shard fingerprints updated; 44 integrity keys retained |
| `patches/v2.95.95/batch-001-us-ipa-application.json` | New applied-guarded ledger with 14 exact-ID/headword/POS/empty-value operations and source evidence |
| `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` | Release markers and local versioned asset keys updated to 2.95.95 |
| `sw.js` | Runtime version 2.95.95; UI cache revision `friendly-study-v9` |
| IPA regression tests | Current 1,394/1,203/191 balance; Batch 031 applied/unapplied boundaries; Batch 032/033 and canonical queue guards |
| `tools/tests/vocabulary-release-integrity.mjs` | 1,394 canonical IDs, Batch 033 delta and guarded application ledger validation |
| `tools/tests/test_friendly_study_ui.py` | Startup/load/restore ordering; backup safety/rollback; DOM collection misuse; navigation/PWA CI registration |
| `tools/tests/test_release_shell_coherence.py` | v2.95.95 and friendly-study-v9 coherence |
| `docs/reports/*v2.95.95*`, README, documentation index and current version ledger | IPA application, remaining backlog, progress and release acceptance documentation |

## Explicitly unchanged

- Canonical headword count remains 1,394; all IDs/headwords and existing relation links.
- POS, CEFR, definitions, Vietnamese meanings, examples, collocations and topics for the 14 applied words.
- Batch 032: 40/40 blank; Batch 033: 40/40 populated; Batch 031: 14 applied and 19 blank.
- IndexedDB v1 and learner-local records.
- Question IDs, choice IDs, answer keys, scoring, Mock eligibility and reserve exclusions.
- UI/UX redesign and CSS layout; no Cloudflare, backend or hosted AI.
- `main` remains comparison-only and was not changed.

## Acceptance boundary

This manifest inventories the candidate source changes. It does not claim exact-SHA CI, Pages deployment, installed-PWA/offline behavior, physical-device QA, FullSource packaging or production promotion has passed.
