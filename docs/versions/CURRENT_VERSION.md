# Current Version — TOEIC Dictionary v2.95.98

- Current candidate release: **v2.95.98 — Vocabulary Batch 035 + IPA-012 US pronunciation review (6 exact compound-headword applications)** on branch candidate.
- Current source: **v2.95.98**.
- Release package: `TOEIC_Dictionary_v2.95.98_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.98.md`.
- Runtime version markers: data/manifest.json, package.json, index.html, assets/js/app.js, assets/js/mock-engine.js and sw.js are synchronized to v2.95.98.
- Service Worker cache revision: friendly-study-v21; cache-busted app-shell, CSS and JS resources use __release=2.95.98.
- Candidate branch baseline HEAD: `c8e4fba09881ae6a0be48ccd6979fe541ae21880` (validated application/data snapshot before documentation-only status synchronization).
- IPA-012 guarded application parent: `bf8e0f2765b510b0649cf991ffff2e90cdd225ad`; resulting application/data SHA is recorded above.
- Validated application source SHA: `c8e4fba09881ae6a0be48ccd6979fe541ae21880` (Validate run 47057554605; Pages run 47057552308).
- Source Release Accepted: **PENDING** independent source review and exact-SHA release acceptance.
- Candidate CI Verified: **PASS** — [Validate run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), 1,108 Python tests; 185/185 workflow steps.
- Pages Deployment Verified: **PASS** — [Pages run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308), same application/data source SHA.
- Installed-PWA / Offline Verified: **UNVERIFIED**; not inferred from CI or Pages deployment.
- FullSource Package Accepted: **PENDING**; the registered zip has not been generated or independently checked.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**. Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; no promotion is authorized.

## Vocabulary inventory

- Canonical headwords: **1,441**, increased from **1,434** in v2.95.97 and 1,394 before the v2.95.97 expansion.
- Batch 035 adds seven entries: accountability-n, debrief-v, follow-up-n, shortfall-n, turnaround-n, warehousing-n and workstation-n.
- IPA-010 added US pronunciation to five existing compound nouns: annual leave, air freight, background check, brand awareness and cash flow; IPA-011 added fourteen more exact compound headwords. Both passes changed only previously blank `phonetic.us` fields.
- Batch 035 POS: 6 nouns + 1 verb; one verb-form record; 7/7 with Cambridge US pronunciation evidence, bilingual examples and at least three collocations.
- CEFR editorial estimates for the seven additions: B1 +1, B2 +5, C1 +1. These are not official CEFR certifications.
- Current CEFR inventory: A1 61; A2 246; B1 393; B2 577; C1 164 (total 1,441).
- US IPA intermediate checkpoint after IPA-010 and before IPA-011: **1,278 / 1,441 (88.69%)** populated; **163** blank. IPA-011 then added fourteen exact-headword US pronunciations.
- Current US IPA populated: **1,298 / 1,441 (90.08%)**; blank review backlog: **143 (9.92%)** after five IPA-010, fourteen IPA-011 and six IPA-012 exact-headword Cambridge US pronunciation applications.
- Backlog was 182 before later IPA-008/IPA-009 follow-up; IPA-010 through IPA-012 reduce the current exclusive classification to 120 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized = 143.
- Quality inventory metrics: US IPA 1,298/1,441; Word Family 331/1,441; verb forms 365/1,441; collocations 1,271/1,441; synonyms 405/1,441; antonyms 210/1,441.

## Learning and assessment inventory

- Foundation and guided pathway stage presence: **6/6**.
- Listening inventory: 311 raw questions; 102 mock-approved; 196 reserve-pending independent review; 298 potentially available after all reserve approvals; 13 practice-only Part 4 items remain excluded from Mock.
- Reading: 200 mock-approved questions; 87 Part 7 reserve questions; separate Part 5 review-only pool: 80 questions.
- These counts retain existing eligibility rules. No Listening/Reading/Grammar question, choice ID, answer key, scoring formula, Mock eligibility flag or reserve status was changed in Batch 035 or IPA-010.
- Batch 032 historical intake metadata remains `leftBlank=40`; two records were filled by IPA-010, six by IPA-011 and three by IPA-012, leaving 29/40 currently blank.

## Candidate change and verification record

- Source report: docs/reports/VOCABULARY_BATCH_035_SOURCE_VERIFICATION_v2.95.98.md.
- Change manifest: docs/reports/CHANGE_MANIFEST_v2.95.98.md.
- Candidate QA acceptance: docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.98.md.
- Missing US IPA report: docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md.
- IPA-010 source review and guarded application: docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md; patches/v2.95.98/batch-001-us-ipa-application.json.
- IPA-011 source review and guarded application: docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md; patches/v2.95.98/batch-002-us-ipa-application.json.
- IPA-012 source review and guarded application: docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md; patches/v2.95.98/batch-003-us-ipa-application.json.
- Exact v2.95.98 application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed Validate run 47057554605 (1,108 tests; 185/185 workflow steps) and Pages run 47057552308. Earlier v2.95.97 results remain predecessor history only.
- Historical v2.95.87 application source SHA 9a469e8b35fe50aac8c23a41640fb7d2741cd095; Validate run 46348913430 and Pages run 46348913087 are historical only.
- Installed browser, screen-reader, physical device and offline/reconnect testing remains UNVERIFIED.
- The application remains GitHub Pages-only, with local IndexedDB v1 learner storage. No Cloudflare, backend, server-side learner records or hosted AI was introduced.

## Branch governance

- Development branch: candidate. All Batch 035 edits are candidate-only.
- Protected production comparison: main at 256ca21461e78a7685bed773ddd622a64050e33a.
- Candidate is not promoted. Production Deployment Accepted on main remains NOT ACCEPTED.
