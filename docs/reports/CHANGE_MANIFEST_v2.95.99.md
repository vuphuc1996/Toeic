# Change Manifest — TOEIC Dictionary v2.95.99

Date: 2026-12-03 · Branch: `candidate` · Base release: v2.95.98

## Changed source and data scope

| Path / group | Change |
|---|---|
| `patches/v2.95.98/batch-004-us-ipa-application.json` | Reconciled IPA-013 ledger and shard invariants with canonical shards |
| `sw.js` | Service Worker UI cache revision advanced from `friendly-study-v21` to `friendly-study-v22`; runtime release synchronized to `2.95.99` |
| `data/vocabulary/batch-036.json` | Added 50 Cambridge-source-verified TOEIC/business records: 35 nouns, 14 verbs, 1 adjective; 50/50 US IPA, bilingual examples, and collocations |
| `data/vocabulary/{A,B,C,D,E,F,I,M,O,P,R,S,W}.json` | Appended the 50 Batch 036 canonical records; previous shard prefixes preserved |
| `data/manifest.json` | Canonical inventory advanced from 1,441 to 1,491; CEFR totals, all 44 SHA-1 Git blob integrity fingerprints, and 14 repair profiles synchronized |
| `tools/baseline-ids.json` | Canonical identity baseline updated to 1,491 IDs (`idSetSha256`) |
| `tools/tests/test_vocabulary_batch_036.py` | Dedicated regression suite for Batch 036 invariants, Cambridge URLs, append-only shard hashes, baseline IDs, and CI registration |
| `README.md`, `docs/README.md`, `docs/MASTER_STATUS.md`, `docs/versions/CURRENT_VERSION.md`, `docs/CHANGELOG.md` | Synchronized release version, inventory metrics (`1,361 / 1,491 (91.28%)`, `130` blank), and historical provenance |
| `.github/workflows/validate-data.yml` | Registers Batch 036 regression suite |

## Inventory summary

- Canonical headwords: **1,441 → 1,491** (+50).
- Current US IPA: **1,361 / 1,491 (91.28%)** populated; **130** blank.
- The 130 remaining blanks are mutually exclusive: **107** multi-word compounds + **5** multi-POS divergent headwords + **4** competing US variants + **14** policy-locked/specialized.
- Protected production baseline remains `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; all changes are candidate-only.

## Exact-SHA v2.95.99 verification

- Candidate Validate [run 47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135): **PASS** on application/data SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c`; 188/188 workflow steps succeeded, with 0 skipped and 0 failed.
- GitHub Pages build/deployment [run 47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872): **PASS** on the same exact SHA; build 7/7, report-build-status 3/3 and deploy 3/3 succeeded.
- These are source CI and Pages deployment gates only. Installed-PWA/offline, real-browser, screen-reader and physical-device QA remain unverified; Source Release Accepted remains pending independent review; production promotion to main remains not accepted.

## Predecessor CI provenance (not v2.95.99)

- Historical v2.95.98 source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`: Validate [run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (**PASS**, 1,108 tests) and Pages [run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) (**PASS**).
- Historical v2.95.87 source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`: Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087).
