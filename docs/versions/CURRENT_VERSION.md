# Current Version — TOEIC Dictionary v2.96.0

- Current candidate release: **v2.96.0 — UI/UX Hardening + IPA-015 + Batches 037–040 (+82 words) + Editorial Remediation + Glossary Batch 049** on branch `candidate`.
- Current source: **v2.96.0**.
- Release package: `TOEIC_Dictionary_v2.96.0_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.0.md`.
- Runtime version markers: data/manifest.json, package.json, index.html, assets/js/app.js, assets/js/mock-engine.js and sw.js are synchronized to v2.96.0.
- Service Worker cache revision: `friendly-study-v24`; cache-busted app-shell, CSS and JS resources use `__release=2.96.0`.
- Candidate branch baseline HEAD: `52426d8856d5a525cdafcf9d6cecce17c1b0eef9` (pre-commit v2.95.99 UI/UX base; predecessor v2.95.99 validated SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`, Validate run 47090996162 / Pages run 47090994647; historical v2.95.98 SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`, Validate run 47057554605 / Pages run 47057552308).
- Validated application/data source SHA: `PENDING` (pending v2.96.0 exact-SHA remote push & workflow execution; historical v2.95.87 validated SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` ran Validate 46348913430 / Pages 46348913087).
- Source Release Accepted: **PENDING** independent source review and exact-SHA release acceptance.
- Candidate CI Verified: **PENDING** remote push and GitHub Actions Validate run for v2.96.0; local validation suite & Playwright headless Chromium UI/UX regression **PASS**.
- Pages Deployment Verified: **PENDING** remote push and GitHub Pages workflow run for v2.96.0.
- Installed-PWA / Offline Verified: **UNVERIFIED**; not inferred from local checks, CI, or Pages deployment.
- FullSource Package Accepted: **PENDING**; the registered zip has not been generated or independently checked.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**. Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; no promotion is authorized.

## Vocabulary inventory

- Canonical headwords: **1,573**, increased from **1,491** in v2.95.99, **1,441** in v2.95.98, and 1,434 in v2.95.97.
- Batches 037–040 promote **82** source-verified TOEIC/finance/accounting/taxation entries (61 nouns, 15 adjectives, 4 verbs, 2 adverbs), append-only, with 82/82 exact Cambridge US IPA populated (`insurer-n` `FD001` collocation corrected to `commercial insurer`).
- Related Glossary Batch 049 fixes the two flagged short definitions (`annually`, `directive`) and adds **30** Cambridge-verified relation targets; glossary total **601**, exact related-target join **590/804 (73.38%)**, 214 unique targets / 215 references uncovered (`0` canonical candidates), and **0** automated quality flags (**601/601 clean**).
- Editorial Quality Remediation: `patches/v2.96.0/batch-001-editorial-quality-remediation.json` resolved 4 clean `P2` defects (`DEF_POS_NONVERB_INFINITIVE: 3 → 0`, `WF_INVALID_POS: 1 → 0`).
- CEFR editorial estimates for Batches 037–040: B1 +13, B2 +43, C1 +26. These are not official CEFR certifications.
- Current CEFR inventory: A1 61; A2 246; B1 408; B2 646; C1 212 (total 1,573).
- Current US IPA populated: **1,443 / 1,573 (91.74%)**; blank review backlog: **130 (8.26%)**.
- Exclusive blank-IPA classification re-verified in IPA-015: 107 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized = 130 (historical milestone before IPA-008/009 was 182).

## Learning and assessment inventory

- Foundation and guided pathway stage presence: **6/6**.
- Listening inventory: 311 raw questions; 102 mock-approved; 196 reserve-pending independent review; 298 potentially available after all reserve approvals; 13 practice-only Part 4 items remain excluded from Mock.
- Reading: 200 mock-approved questions; 87 Part 7 reserve questions; separate Part 5 review-only pool: 80 questions.
- These counts retain existing eligibility rules. No Listening/Reading/Grammar question, choice ID, answer key, scoring formula, Mock eligibility flag or reserve status was changed in v2.96.0.

## Candidate change and verification record

- IPA-015 re-audit report: docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md.
- Missing US IPA report: docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md.
- Glossary Batch 049 review: docs/reports/RELATED_GLOSSARY_BATCH_049_v2.96.0.md.
- Change manifest: docs/reports/CHANGE_MANIFEST_v2.96.0.md.
- Candidate QA acceptance: docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.96.0.md.
- Predecessor v2.95.99 Validate 47090996162 / Pages 47090994647 (`7907c65d5ebb7d90138c65f420aade6a5c7bb70a`) and historical v2.95.87 Validate 46348913430 / Pages 46348913087 (`9a469e8b35fe50aac8c23a41640fb7d2741cd095`) are historical only.
- Installed browser, screen-reader (VoiceOver, TalkBack, NVDA), physical device (iOS Safari, Android WebView) and offline/reconnect testing remains UNVERIFIED.
- The application remains GitHub Pages-only, with local IndexedDB v1 learner storage. No Cloudflare, backend, server-side learner records or hosted AI was introduced.

## Branch governance

- Development branch: candidate. All v2.96.0 changes are candidate-only.
- Protected production comparison: main at 256ca21461e78a7685bed773ddd622a64050e33a.
- Candidate is not promoted. Production Deployment Accepted on main remains NOT ACCEPTED.
