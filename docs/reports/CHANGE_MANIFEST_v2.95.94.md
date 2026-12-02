# Change Manifest — TOEIC Dictionary v2.95.94

Date: 2026-12-02 · Branch: `candidate` · Previous reviewed application release: v2.95.93

## Changed source and data scope

| Path/group | Change |
|---|---|
| `data/vocabulary/batch-033.json` | Added 40 canonical records: 17 verbs, 15 adjectives, 8 adverbs; 40 US IPA values and 40 source-evidence rows |
| `data/vocabulary/A–Z.json` | Append-only Batch 033 shards in the 16 letters recorded by the batch ledger |
| `data/manifest.json` | 1,394 words, 40 release-addition IDs, recalculated letter/CEFR counts, runtime version 2.95.94 |
| `tools/baseline-ids.json` | Canonical ID inventory snapshot at 1,394 IDs |
| `assets/js/app.js`, `assets/js/mock-engine.js` | Cache-busted release import marker 2.95.94; no learning/scoring/learner-data behavior change |
| `index.html`, `package.json` | Runtime/package marker 2.95.94 |
| `sw.js` | Runtime marker 2.95.94; UI cache revision friendly-study-v8 |
| `tools/tests/test_vocabulary_batch_032.py` | Retain historical Batch 032 checks while accounting for Batch 033 suffix and the 1,394-word inventory |
| `tools/tests/test_vocabulary_batch_033.py` | New evidence, ID, CEFR/POS, IPA, append-only and baseline regression tests |
| `tools/tests/test_release_shell_coherence.py`, `test_friendly_study_ui.py` | Expect friendly-study-v8 and current release marker |
| `.github/workflows/validate-data.yml` | Register Batch 033 regression suite |
| `docs/reports/*v2.95.94*`, `README.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md` | Evidence audit, progress dashboard, status, change and acceptance documentation |

## Explicitly unchanged

- UI/UX and CSS redesign remain frozen.
- IndexedDB v1 schema and learner-local records.
- Existing canonical vocabulary IDs/headwords and existing relations.
- Question IDs, choice IDs, answer keys, scoring, Mock eligibility and reserve exclusions.
- No Cloudflare, backend, hosted AI or remote learner-data service.
- `main` is comparison-only and was not changed.

## Commit history

The v2.95.94 candidate update was committed in isolated commits for the source-evidence audit, release markers, regression tests, CI registration, progress reports and release documentation. The final candidate HEAD is recorded in the completion report and GitHub branch itself.

## Acceptance boundary

This manifest inventories repository changes; it is not a claim that exact-SHA CI, Pages deployment, installed-PWA/offline behavior, device QA, independent editorial review or production promotion has passed.
