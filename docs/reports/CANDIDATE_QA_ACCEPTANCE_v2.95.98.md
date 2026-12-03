# Candidate QA Acceptance — TOEIC Dictionary v2.95.98

Date: 2026-12-03 · Branch: `candidate` · Application/data source SHA: `c8e4fba09881ae6a0be48ccd6979fe541ae21880`

## Scope reviewed

- Vocabulary Batch 035: seven new canonical TOEIC/business headwords (six nouns, one verb), append-only.
- IPA-010: five existing exact compound-headword US pronunciations.
- IPA-011: fourteen existing exact compound-headword US pronunciations.
- IPA-012: six existing exact compound-headword US pronunciations: balance sheet, employment agency, job description, loading bay, service charge and working capital.
- Each IPA application changed only a previously blank `/phonetic/us` field after exact canonical ID, headword, POS, CEFR and old-value guards. The separate application ledgers and source reports are retained for IPA-010, IPA-011 and IPA-012.
- Vocabulary inventory: **1,441** canonical headwords; **1,298 / 1,441 (90.08%)** US IPA populated; **143** remain blank. Exclusive blank groups: 120 multi-word compounds, 5 multi-POS divergent terms, 4 competing US variants and 14 policy-locked/specialized.
- IPA-012 modifies only shards B/E/J/L/S/W and refreshes their six manifest fingerprints. Service Worker cache revision advances to `friendly-study-v21`; application/data version remains v2.95.98.
- Historical snapshot regression coverage was reconciled for Batch 028–035 and the IPA backfill/review suites. The guarded ledger remains the sole allowed difference for historical `phonetic.us` reconstruction.
- Data/assessment/learner invariants: no canonical IDs/headwords, POS/CEFR, definitions, Vietnamese meanings, examples, collocations, topics, relationships, IndexedDB v1 schema or learner progress changed outside the six IPA values. No question/choice IDs, answer keys, scoring, Mock eligibility or reserve/review-only pool changed.

## Exact-SHA CI and Pages evidence

| Gate | Status | Evidence |
|---|---|---|
| Candidate CI Verified | **PASS** | Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), exact source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`; 185/185 steps succeeded; full Python test discovery: **1,108 tests, OK** |
| Pages Deployment Verified | **PASS** | Pages build/deployment run [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308), same exact source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` |
| Source Release Accepted | **PENDING** | Independent source/editorial review has not yet been recorded |
| FullSource Package Accepted | **PENDING** | The registered package has not been generated or independently checked |
| Installed-PWA / Offline Verified | **UNVERIFIED** | No installed browser, offline/reconnect or physical-device evidence |
| Real-browser / screen-reader / device QA | **UNVERIFIED** | Source-level and CI results are not a substitute for manual browser/accessibility testing |
| Production Deployment Accepted on main | **NOT ACCEPTED** | No promotion is authorized |

## Protected invariants

No existing canonical ID/headword is deleted, renamed or re-keyed. No IndexedDB v1 schema or learner-local record is migrated. No Listening/Reading/Grammar/Part 5 assessment content, question/choice ID, answer key, score rule, Mock eligibility flag, reserve status or review-only status is changed. No Cloudflare or backend dependency is introduced.

Protected production branch remains `main` at `256ca21461e78a7685bed773ddd622a64050e33a`. Development changes remain candidate-only.

## Reviewer decision

Candidate CI and Pages gates are verified for the exact application/data SHA listed above. Independent source acceptance, installed-PWA/offline verification and production promotion remain separate and are not granted by this report. Claude or another independent reviewer may inspect the exact SHA and source-linked ledgers before source release acceptance.
