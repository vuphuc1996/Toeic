# Current Version — TOEIC Dictionary v2.95.99

- Current candidate release: **v2.95.99 — Batch 036 canonical vocabulary + Related Glossary Batch 048** on branch `candidate`; Vocabulary Batch 037 remains staging-only for proposed v2.96.0.
- Current source: **v2.95.99**.
- Release package: `TOEIC_Dictionary_v2.95.99_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.99.md`.
- Runtime version markers: data/manifest.json, package.json, index.html, assets/js/app.js, assets/js/mock-engine.js and sw.js are synchronized to v2.95.99.
- Service Worker cache revision: `friendly-study-v23`; cache-busted app-shell, CSS and JS resources use `__release=2.95.99`.
- Candidate release application/data baseline SHA: `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` (v2.95.99 source release; exact-SHA evidence recorded below).
- Predecessor v2.95.98 source SHA: `c8e4fba09881ae6a0be48ccd6979fe541ae21880` (Validate run 47057554605; Pages run 47057552308).
- Validated application/data source SHA: `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` (exact-SHA Validate run 47090996162; Pages build/deployment run 47090994647).
- Initial v2.95.99 application/data source SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` passed initial release Validate run 47079014135 and Pages run 47079011872.
- Source Release Accepted: **PENDING** independent source review and exact-SHA release acceptance.
- Candidate CI Verified: **PASS** — exact application/data SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`; [Validate run 47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162), 190/190 workflow steps successful, 0 skipped.
- Pages Deployment Verified: **PASS** — same exact SHA; [Pages run 47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647), build 7/7, report-build-status 3/3 and deploy 3/3 successful.
- Installed-PWA / Offline Verified: **UNVERIFIED**; not inferred from CI or Pages deployment.
- FullSource Package Accepted: **PENDING**; the registered zip has not been generated or independently checked.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**. Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; no promotion is authorized.

## Vocabulary inventory

- Canonical headwords: **1,491**, increased from **1,441** in v2.95.98 and 1,434 in v2.95.97.
- Batch 036 adds 50 source-verified TOEIC/business entries (35 nouns, 14 verbs, 1 adjective), append-only, with 50/50 exact Cambridge US IPA populated.
- Related Glossary Batch 048 adds four exact canonical-sense records; glossary total **571**, exact related-target join **560/804**, and 244 unique targets / 245 references remain uncovered.
- Vocabulary Batch 037 is staged at `staging/vocabulary/batch-037-candidate.json` (10 candidate headwords, 10 US IPA, 10 bilingual examples and 30 collocation candidates); it is excluded from runtime/canonical counts and requires separate acceptance before v2.96.0.
- CEFR editorial estimates for Batch 036: B1 +2, B2 +26, C1 +22. These are not official CEFR certifications.
- Current CEFR inventory: A1 61; A2 246; B1 395; B2 603; C1 186 (total 1,491).
- Current US IPA populated: **1,361 / 1,491 (91.28%)**; blank review backlog: **130 (8.72%)**.
- Backlog was 182 before later IPA-008/IPA-009 follow-up; IPA-010 through IPA-014 reduce the current exclusive classification to 107 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized = 130.

## Learning and assessment inventory

- Foundation and guided pathway stage presence: **6/6**.
- Listening inventory: 311 raw questions; 102 mock-approved; 196 reserve-pending independent review; 298 potentially available after all reserve approvals; 13 practice-only Part 4 items remain excluded from Mock.
- Reading: 200 mock-approved questions; 87 Part 7 reserve questions; separate Part 5 review-only pool: 80 questions.
- These counts retain existing eligibility rules. No Listening/Reading/Grammar question, choice ID, answer key, scoring formula, Mock eligibility flag or reserve status was changed in Batch 036.

## Candidate change and verification record

- Source report: docs/reports/VOCABULARY_BATCH_036_SOURCE_VERIFICATION_v2.95.99.md.
- Change manifest: docs/reports/CHANGE_MANIFEST_v2.95.99.md.
- Candidate QA acceptance: docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.99.md.
- Missing US IPA report: docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md.
- Historical v2.95.87 application source SHA 9a469e8b35fe50aac8c23a41640fb7d2741cd095; Validate run 46348913430 and Pages run 46348913087 are historical only.
- Installed browser, screen-reader, physical device and offline/reconnect testing remains UNVERIFIED.
- The application remains GitHub Pages-only, with local IndexedDB v1 learner storage. No Cloudflare, backend, server-side learner records or hosted AI was introduced.

## Branch governance

- Development branch: candidate. Batch 036 and Glossary Batch 048 are candidate-only. Batch 037 is staging-only and not part of v2.95.99 runtime.
- Protected production comparison: main at 256ca21461e78a7685bed773ddd622a64050e33a.
- Candidate is not promoted. Production Deployment Accepted on main remains NOT ACCEPTED.
