# Current maintenance snapshot — 2026-12-10 (application v2.96.6)

- Active development/QA branch: `candidate` only. `main` and `candidate-uiux` were not modified.
- **Phiên bản mã nguồn đang kiểm kê:** v2.96.6
- Current application/data release: **v2.96.6**. Current Service Worker UI cache: **rebuild-v1**. Design profile: **4.0.0**.
- 100% UI/UX rebuild: semantic `index.html`, 5-layer token-first CSS (`tokens.css`, `layout.css`, `components.css`, `modules.css`, `app.css`) with zero `!important`, native viewport pinch-zoom unlocked, ES module architecture (`assets/js/core/*.js`, `assets/js/ui/*.js`, `assets/js/app.js`), and retired legacy CSS/JS/preview artifacts removed cleanly.
- Focused remediation preserved: Part 5 invalid/empty banks fail closed before state assignment; word-level and sense-level CEFR remain separate and canonical A–Z levels are validated; C1 is available in the Dictionary filter; legacy overrides inherit missing CEFR from base records without altering their content signatures; Flashcard preview reports fixed-10 top-up; Exam Workspace Matrix (`TOEIC L+R` `READY`, `Speaking`/`Writing`/`IELTS` `NOT_READY`) active.
- Canonical vocabulary shards, vocabulary IDs/headwords, 15 historical releaseRepairProfiles, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB schema and learner progress are preserved untouched.
- Physical-device, screen-reader and installed-PWA production acceptance remain separate `NEEDS_DEVICE_VERIFICATION` gates.

## Previous maintenance snapshot and release history


- Active development/QA branch: candidate only. Protected main remains 256ca21461e78a7685bed773ddd622a64050e33a.
- Runtime inventory: 1,573 canonical headwords, 32 topics, 26 A–Z shards and 44 JSON integrity fingerprints. US IPA: 1,443/1,573 populated (91.74%); 130 reviewed blanks remain under strict evidence policy.
- Latest UI refinement (v65): Flashcard / Micro-Learning is now fixed at exactly 10 unique words per session; no 5/10/15 selector or size override remains. Short topics are transparently topped up from the indexed whole-library pool; wrong-answer review includes the missed words and fills to 10; the next batch excludes the just-completed set. Priority ordering is overdue → weak/lapsed → never seen → remaining. Daily progress continues to count unique local-day flashProgress.lastSeen records after all ten cards have been viewed. The Flashcard surface, daily meter and topic discovery were refined with existing design tokens.
- The fixed-10 and responsive-browser regressions run before historical data suites. The legacy Batch 033 regression now reconciles the protected 1,491-ID baseline with the four manifest-registered append-only batches 037–040. No canonical vocabulary, IndexedDB learner data/schema, question/choice IDs, answers, scoring or Mock eligibility changed.
- App/data release remains v2.96.5; Service Worker UI cache is friendly-study-v65. Physical-device, installed-PWA propagation and screen-reader acceptance remain unverified until tested on target devices.

- Design authority: design/design-profile.json, Friendly Study 3.1.0, owner-approved. This JSON profile is the source of truth.
- Current Service Worker UI cache: friendly-study-v65; app/data release remains v2.96.5.
- Dictionary topic-card titles use the shared label role; every topic count is aligned beside the title in a compact, scaled metadata chip. The 1,573-word total no longer collides with the explanatory copy.
- Browser regression asserts full-width title/count rows, true 2D non-overlap at 320px, shared metadata/action roles, the light action surface, learner-scale reset through Settings, mobile grid geometry and tablet portrait/landscape navigation offsets.
- Dictionary responsive topic rules now have one owner: two columns through 1120px; compact fixed icon cards and hidden description/decoration on phones.
- Mobile Dictionary topic grid explicitly overrides legacy cascade: two columns down to 320px, fixed square icons, no decorative trailing indicator.
- Data Management source/read-only badges use the shared 11.5px metadata role; “Tạo bản cá nhân” resolves to the shared 12.5px compact-action role and light tint. A global `!important` button rule that had overridden compact row actions was removed from the shared selector; feature CSS retains geometry only.
- Mobile header: hides redundant device/OS greeting and preserves a flexible global search; tablet prioritizes device identity width; desktop remains balanced.
- Mobile header: hides redundant device/OS greeting, preserves a flexible global search and optional install action; tablet prioritizes device identity width; desktop remains balanced.
- Responsive navigation: tablet landscape 641–850px uses a 76px icon rail; tablet portrait uses full-width content and the five-item bottom bar. CSS owns geometry; JS reads the same `matchMedia` orientation state as the stylesheet.
- Browser regression covers all twelve routes, focus handling, dictionary breakpoints, font scale, mobile Mock and tablet orientation. See docs/reports/UI_UX_FULL_AUDIT_2026-12-07_v2.96.5.md.
- Exact-SHA workflow #47778832518: Chromium UI/UX browser regression **PASS** (navigation, focus, responsive and typography); data tests through `patch_related_terms` also passed. The overall job then **FAILED** at legacy `test_vocabulary_batch_033.py`: it still expects 1,491 canonical words and shard suffixes only through batch 036, while the current manifest records 1,573 words (82 later additions in batches 037–040); the old shard-prefix hashes also no longer match after subsequent data/IPA maintenance. No vocabulary/data files were changed by v63. Remaining later test steps were skipped. Physical-device, screen-reader and installed-PWA/offline acceptance remain separate manual gates.
- No canonical data, IndexedDB v1 learner records, question/choice IDs, answer keys, scoring, Mock eligibility, reserve flags or guarded patch ledgers were deleted or migrated by v64.
- v64 source mapping and UX guardrails are recorded at the top of docs/CHANGELOG.md. Flashcard session target is transient UI state; daily-goal progress reads existing `lastSeen` values only. Desktop/tablet/mobile browser regression and physical-device acceptance should be rerun against this exact SHA.
- CSS token-ratchet gap remains explicit: `tools/design-token-rules.json` scans `app.css` and `design-system.css`, not all historical declarations in `friendly-study.css`. Continue module-by-module migration with a reviewed baseline; do not treat this focused consolidation as full legacy CSS retirement.

## Historical candidate and release record

## Historical candidate release v2.96.0 — UI/UX Hardening, IPA-015, Batches 037–040 (+82), Editorial Remediation & Glossary Batch 049 (2026-12-04)
- **Local verification status:** `validate-data.py`, `validate-learning-content.py`, `sync-version.py --check`, `audit_ipa_backlog_classification.py`, `audit-repository-integrity.py`, `audit-design-tokens.py`, `sync-design-profile.py --check`, full Python unit suite, Node regressions, and headless Chromium Playwright UI/UX regression **PASS** locally on `candidate`. Remote exact-SHA GitHub Actions Validate & Pages deployment for v2.96.0 are **PENDING** remote push and workflow completion.
- **UI/UX Hardening:** Enforced >=44px touch targets, focus-visible indicators on hidden toggles, color-independent state markers, Learning Focus & Mock header wrapping, `scroll-padding-bottom`, and `@media (forced-colors: active)` in `assets/css/friendly-study.css`; updated `tools/tests/uiux-browser-regression.mjs` and `tools/tests/uiux-accessibility-regression.mjs` with live font-scale card wrapping checks and stabilized resize wait timing. Real physical-device & screen-reader QA (iOS Safari, Android WebView, VoiceOver, TalkBack, NVDA) remain **UNVERIFIED**.
- **US IPA Re-Audit (IPA-015):** Live-audited all 130 blank `phonetic.us` entries on Cambridge Dictionary (`docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md`); applied `0` changes, keeping all 130 blank across 107 compounds, 5 multi-POS, 4 competing variants, and 14 policy-locked/specialized.
- **Vocabulary Expansion (Batches 037–040):** Promoted all **82** staged source-verified TOEIC/finance/accounting/taxation words append-only into 20 canonical shards (`1,491 → 1,573`: 61 nouns, 15 adjectives, 4 verbs, 2 adverbs; 82/82 US IPA populated; CEFR B1 +13, B2 +43, C1 +26), fixed `insurer-n` `FD001` collocation (`commercial insurer`), and updated `data/manifest.json` (`totalWords: 1573`, CEFR `A1:61 / A2:246 / B1:408 / B2:646 / C1:212`) + `tools/baseline-ids.json`. Canonical US IPA coverage is **1,443 / 1,573 (91.74%)**.
- **Editorial Quality & Related Glossary Batch 049:** Applied 4 clean `P2` fixes (`patches/v2.96.0/batch-001-editorial-quality-remediation.json`: `DEF_POS_NONVERB_INFINITIVE: 3 → 0`, `WF_INVALID_POS: 1 → 0`); fixed both short-definition flags (`annually`, `directive`) via `patches-related-terms/v2.96.0/glossary-corrections-049.json`; added **30** Cambridge-verified relation targets in Related Glossary Batch 049 (`571 → 601` entries, `590/804 (73.38%)` exact joins, `0` automated quality flags).
- **Runtime Sync & Invariants:** Advanced Service Worker `UI_CACHE_REVISION` to `friendly-study-v24`, refreshed all 44 manifest JSON SHA-1 fingerprints. IndexedDB v1, learner data, question/choice IDs, answer keys, scoring, Mock eligibility, reserve exclusions, and protected `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remain untouched.

## Candidate release v2.95.99 — Batch 036 + Related Glossary Batch 048 + Vocabulary Batch 037 staging (2026-12-03)
- **Current exact-SHA verification:** Candidate Validate [run 47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) **PASS** on `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` (190/190 workflow steps; 0 skipped); GitHub Pages build/deployment [run 47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647) **PASS** on the same SHA (build 7/7, report-build-status 3/3, deploy 3/3).
- Initial v2.95.99 application/data release SHA `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` remains recorded by Validate [47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135) and Pages [47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872).
- Reconciled IPA-013/014; added four exact-sense related Glossary records in Batch 048; updated Service Worker `UI_CACHE_REVISION` to `friendly-study-v23`.
- Canonical vocabulary remains **1,491** with **1,361/1,491 (91.28%)** US IPA; Glossary has **571** entries, **560/804** exact joins, **244 unique terms / 245 references** still uncovered, and two short-definition review flags.
- Staged ten TOEIC candidates at `staging/vocabulary/batch-037-candidate.json`, outside canonical `data/`, A–Z shards and runtime cache. Batch037 is not an active vocabulary release.
- Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion is not accepted. Installed-PWA/offline and device QA remain unverified.

- Reconciled IPA-013 (`batch-004`) and IPA-014 (`batch-005`) ledgers and bumped Service Worker `UI_CACHE_REVISION` (`friendly-study-v21` → `friendly-study-v22`).
- **Exact-SHA v2.95.99 remote verification:** Candidate Validate [run 47079014135](https://github.com/vuphuc1996/Toeic/actions/runs/47079014135) **PASS** on `a5f933d2f6a70754e4bcbc23e65bd9435bb9426c` (188/188 workflow steps; zero skipped); GitHub Pages build/deployment [run 47079011872](https://github.com/vuphuc1996/Toeic/actions/runs/47079011872) **PASS** on the same SHA (build 7/7, report-build-status 3/3, deploy 3/3). This verifies CI and Pages deployment metadata, not installed-device/offline behavior.

- Reconciled IPA-013 (`batch-004`) and IPA-014 (`batch-005`) ledgers and bumped Service Worker `UI_CACHE_REVISION` (`friendly-study-v21` → `friendly-study-v22`).
- Appended **50** source-verified TOEIC/business headwords in **Batch 036** (35 nouns, 14 verbs, 1 adjective; 50/50 US IPA populated), increasing canonical inventory **1,441 → 1,491** and US IPA coverage **1,311 → 1,361 (91.28%)** while keeping the 130 blank records untouched.
- Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`; historical v2.95.87 (`9a469e8b35fe50aac8c23a41640fb7d2741cd095`, runs `46348913430` / `46348913087`) and v2.95.98 (`c8e4fba09881ae6a0be48ccd6979fe541ae21880`, runs `47057554605` / `47057552308`) remain predecessor history only.

## Candidate QA follow-up v2.95.98 — IPA-012 exact compound-headword US IPA (2026-12-03)

- Applied **6** exact-headword Cambridge US pronunciations to existing single-sense noun records: balance sheet, employment agency, job description, loading bay, service charge and working capital.
- Only six previously blank `phonetic.us` fields changed, guarded by canonical ID, exact headword, POS, CEFR estimate and blank prior value. Source transcriptions, source URLs, identity guards and invariant checks are recorded in `patches/v2.95.98/batch-003-us-ipa-application.json`; report: `docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md`.
- Canonical inventory remains **1,441**. Populated US IPA increases **1,292 → 1,298 (90.08%)**; blank backlog decreases **149 → 143**. Exclusive groups: **120** multi-word compounds + **5** multi-POS + **4** competing US variants + **14** policy-locked/specialized.
- B/E/J/L/S/W manifest integrity fingerprints were refreshed. Service Worker cache revision advances from `friendly-study-v20` to `friendly-study-v21`; app/data version remains v2.95.98.
- Application/data source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed Validate run [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605), with 1,108 tests and 185/185 workflow steps; Pages build/deployment [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) passed on the same SHA. Browser, installed-PWA/offline, screen-reader and physical-device QA remain **UNVERIFIED**; Source Release Accepted remains pending independent review. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.98 — IPA-011 exact compound-headword US IPA (2026-12-03)

- Applied **14** exact-headword Cambridge US pronunciations to previously blank canonical noun records: direct deposit, exit interview, expense account, fire drill, focus group, market share, maternity leave, pay raise, petty cash, power outage, sick leave, smoke detector, time zone and work permit.
- Only fourteen `phonetic.us` values changed, guarded by canonical ID, exact headword, single noun sense, CEFR estimate and blank old value. Source transcriptions, URL evidence, identity guards and invariant checks are stored in `patches/v2.95.98/batch-002-us-ipa-application.json`; report: `docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md`.
- Canonical inventory remains **1,441**. Populated US IPA increases **1,278 → 1,292 (89.66%)**; blank backlog decreases **163 → 149**. Exclusive groups: **126** multi-word compounds + **5** multi-POS + **4** competing US variants + **14** policy-locked/specialized.
- D/E/F/M/P/S/T/W shard integrity fingerprints were refreshed in `data/manifest.json`. Service Worker cache revision advanced from `friendly-study-v19` to `friendly-study-v20`; app/data release remains v2.95.98.
- Added IPA-011 exact-source/identity regression and updated current inventory, backlog classification, documentation synchronization and cache-revision assertions. Previous IPA-010 ledger/report remain as historical provenance.
- Candidate-only. No IndexedDB v1, learner data, assessment IDs/keys/scoring, Mock eligibility or reserve/review-only status changed. No browser, installed-PWA/offline or physical-device verification is implied by source changes.

## Candidate QA follow-up v2.95.98 — IPA-010 exact compound-headword US IPA (2026-12-03)

- Applied five exact-headword Cambridge US pronunciations to existing compound noun records: `annual-leave-n`, `air-freight-n`, `background-check-n`, `brand-awareness-n` and `cash-flow-n`.
- Only the five previously empty `phonetic.us` values changed. Source evidence and old-value/identity guards are recorded in `patches/v2.95.98/batch-001-us-ipa-application.json`; review report: `docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md`.
- Canonical inventory remains **1,441**. Populated US IPA increases **1,273 → 1,278 (88.69%)**; blank backlog decreases **168 → 163**. Exclusive groups: **140** multi-word compounds + **5** multi-POS + **4** competing US variants + **14** policy-locked/specialized.
- A/B/C shard integrity fingerprints were refreshed. Service Worker cache revision advanced from `friendly-study-v18` to `friendly-study-v19` so installed clients request the changed vocabulary shards; application/data release remains v2.95.98.
- Regression coverage adds the IPA-010 exact-source/identity test, updates current inventory and backlog classification assertions, and retains all historical IPA-004–IPA-009 ledgers.
- The separate `forklift-n` record remains blank while two Cambridge pages display different US transcriptions; see `docs/reports/US_IPA_SOURCE_REVIEW_FORKLIFT_v2.95.98.md`.
- Candidate-only. Exact-HEAD Validate and Pages runs for the final commit are pending; browser, installed-PWA/offline and physical-device checks remain unverified. Protected `main` stays `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate vocabulary data release v2.95.98 — Batch 035 (2026-12-03)

- Candidate-only data release from parent HEAD `b29f67736246771c048b6e7745c1374788a12fca`; protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.
- Added seven exact-headword Cambridge-source-reviewed TOEIC/business entries: accountability-n, debrief-v, follow-up-n, shortfall-n, turnaround-n, warehousing-n and workstation-n. Six nouns + one verb; 7/7 US IPA, bilingual examples and 3+ collocations.
- Canonical inventory: 1,434 → 1,441; populated US IPA: 1,266 → 1,273; blank backlog remains 168 (88.34% coverage). CEFR values for new senses are editorial estimates only.
- Updated manifest, six A–Z shards, ID baseline, batch evidence, data QA regressions and release markers; SW cache revision advances v17 → v18.
- Exact-HEAD Validate/Pages are PENDING until GitHub Actions completes for the new commit. Browser/screen-reader/offline/device QA remains UNVERIFIED; no Source Release or Production Deployment acceptance is claimed.
- No existing canonical IDs/headwords, relationships, IndexedDB v1/learner data, question/choice IDs, answer keys, scoring, Mock eligibility or reserve pools were changed.

## Candidate validation follow-up — friendly UI cache guard repair (2026-12-03)

- Validate run [47024366841](https://github.com/vuphuc1996/Toeic/actions/runs/47024366841) reached full discovery (1,086 tests) with one failure: `test_friendly_study_ui.py` still expected the old v16 cache marker.
- Updated the third stale cache-marker assertion to a `friendly-study-vN` format check; `test_regression_hardening_v29597.py` continues to enforce exact v17.
- Revalidation completed on application/runtime SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467`: Validate run 47024691726 PASS, 1,086 Python tests OK; Pages run 47024689437 PASS. `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate validation follow-up — second stale cache guard (2026-12-03)

- Validate run [47024112416](https://github.com/vuphuc1996/Toeic/actions/runs/47024112416) on `8322253241d32e6aa68dbe3d920149ad694df012` passed PWA readiness, then failed at release-shell coherence because its generic test still pinned cache v16.
- Updated the second stale assertion to accept `friendly-study-vN`; exact current revision v17 remains guarded by `test_regression_hardening_v29597.py`.
- This is test-only maintenance; no runtime code/cache revision changed. Validate on the next candidate HEAD is pending. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate validation follow-up — cache revision regression guard repair (2026-12-03)

- Validate run [47023820621](https://github.com/vuphuc1996/Toeic/actions/runs/47023820621) on `3d0090ce85489e3f69e65cc2fdac0a0894646d37` failed only at `test_pwa_readiness.py`: a stale literal expected SW cache revision v16 after the UI patch correctly advanced it to v17.
- Updated the generic PWA readiness assertion to accept the `friendly-study-vN` revision format; the release-hardening test retains the exact v17 expectation.
- No runtime behavior or cache key changed in this follow-up; Validate on the new candidate HEAD is pending. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate UI accessibility hardening v2.95.97 — modal focus management (2026-12-03)

- Candidate baseline before this batch: `12d2edb0a516def630b708d7f720f28b27fcaf87`; work is restricted to branch `candidate`.
- Fixed modal keyboard-focus behavior: initial focus, Tab / Shift+Tab containment, focus recovery, dialog fallback focus and safe opener restoration; added source-level Node regression coverage.
- Claude N-01 is historical and already fixed in the candidate navigation path; the existing navigation regression remains the guard.
- Service Worker UI cache revision: `friendly-study-v17`; application/data release: v2.95.97.
- Exact-SHA GitHub Validate [run 47024691726](https://github.com/vuphuc1996/Toeic/actions/runs/47024691726) **PASS** on application/runtime SHA `0665477cac1c5c9baaa1ab6c133317e3bd1c3467` (1,086 Python tests; 181/181 steps); Pages build/deployment [run 47024689437](https://github.com/vuphuc1996/Toeic/actions/runs/47024689437) **PASS** on the same SHA. Real-browser, screen-reader, installed-PWA/offline and physical-device checks remain **UNVERIFIED**.
- No canonical vocabulary, learner data, IndexedDB v1, assessment IDs/answer keys/scoring, Mock eligibility or production branch changes. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.
- Detailed change record: [UI accessibility fix report](reports/UI_ACCESSIBILITY_FIX_v2.95.97.md).

## Candidate QA follow-up v2.95.97 — exact-HEAD Validate acceptance and IPA source triage (2026-12-03)

- Reviewed candidate HEAD `07246ffd6d725279d8534567db3d1cee19f0a203`.
- Exact-HEAD GitHub Actions Validate [run 46873970242](https://github.com/vuphuc1996/Toeic/actions/runs/46873970242) completed **successfully**; all **176/176** job steps succeeded and full Python unittest discovery reported **1,081 tests, OK**.
- Candidate CI is verified for this exact SHA. Pages deployment for this exact SHA remains **PENDING**; predecessor Pages run 46872074195 belongs to `9199f4646c00d266f385cb910ed39ae4c946b03d` and is historical only.
- Added read-only source triage for `forklift-n` and `ventilation-n`. Cambridge exposes an exact-headword US transcription for forklift; ventilation's retrieved IPA text requires source-format normalization review. Neither canonical `phonetic.us` value was changed; historical Batch 032 / ventilation guards remain in force.
- Candidate-only documentation, evidence and regression work. No vocabulary data, manifest, Service Worker, IndexedDB v1, learner data, assessment IDs/answer keys/scoring, Mock eligibility or UI/CSS changed. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.97 — IPA-009 exact year-end US pronunciation (2026-12-02)

- Applied one Cambridge US pronunciation to exact canonical headword `year-end` (`year-end-n`, POS `n/adj`, CEFR `B1`): `/ˌjɪr ˈend/`. Cambridge US pronunciation page: `https://dictionary.cambridge.org/us/pronunciation/english/year-end`.
- Exact guard: canonical ID, hyphenated headword, combined POS, CEFR and prior `phonetic.us == ""`; only `/phonetic/us` changed. Ledger: `patches/v2.95.97/batch-006-us-ipa-application.json`; report: `docs/reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md`.
- Canonical inventory remains **1,434**. Populated US IPA increases **1,265 → 1,266 (88.28%)**; blank backlog decreases **169 → 168 (11.72%)**. Exclusive groups reconcile as 145 compounds + 5 multi-POS + 4 competing variants + 14 policy-locked/specialized = 168.
- Updated Y-shard Git blob fingerprint and advanced Service Worker cache revision from `friendly-study-v15` to `friendly-study-v16`.
- Added exact-source ledger, IPA-009 regression, current inventory/backlog tests, historical reversal and CI registration; refreshed documentation and cache lifecycle assertions.
- No canonical ID/headword, POS/CEFR, definition, Vietnamese meaning, example, collocation, relationship, IndexedDB v1, learner data, question/choice ID, answer key, scoring, Mock eligibility or UI/CSS changed beyond the specified `phonetic.us` field.
- Candidate-only; exact-SHA GitHub Validate and Pages checks are pending. Last accepted IPA-008 QA SHA `9199f4646c00d266f385cb910ed39ae4c946b03d` passed Validate run 46872075099 (1,074 tests) and Pages run 46872074195. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.97 — IPA-008 alternate-spelling US IPA (2026-12-02)

- Applied two source-verified Cambridge US pronunciations with explicit alternate-spelling evidence: `backorder-n` from “back order (US also backorder)” and `franchisor-n` from “franchiser (also franchisor)”.
- Only `/phonetic/us` changed; exact canonical ID, spelling, POS, CEFR and empty-value preconditions were checked. Ledger: `patches/v2.95.97/batch-005-us-ipa-application.json`; report: `docs/reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md`.
- Canonical inventory remains **1,434**. Populated US IPA increases **1,263 → 1,265 (88.21%)**; blank backlog decreases **171 → 169 (11.79%)**. Exclusive review groups now reconcile as 145 compounds + 5 multi-POS + 4 competing variants + 15 policy-locked/specialized = 169.
- Updated B/F vocabulary shard Git blob fingerprints in `data/manifest.json`; advanced Service Worker cache revision from `friendly-study-v14` to `friendly-study-v15` so clients fetch the corrected shards.
- Added IPA-008 source, inventory, backlog and historical-prefix regressions; updated Batch 032/033/034 snapshot reconstruction and release documentation sync tests.
- No canonical ID/headword, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, relationships, IndexedDB v1, learner data, question/choice IDs, answer keys, scoring, Mock eligibility or UI/CSS changed.
- Candidate-only. Exact-SHA GitHub Validate and Pages runs are pending for the new IPA-008 source/test/doc commit. Installed-PWA/offline testing remains unverified. Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.97 — IPA-007 US pronunciation and backlog update (2026-12-02)

- Applied Cambridge US pronunciation `/ˌnɑːn.kəmˈplaɪ.ənt/` to canonical `noncompliant-adj`. The Cambridge US dictionary entry labels `non-compliant` and explicitly lists `noncompliant` as an alternate spelling; identity guard POS adj, CEFR C1, old `phonetic.us == ""`.
- Only `/phonetic/us` changed. Source/application ledger: `patches/v2.95.97/batch-004-us-ipa-application.json`; review report: `docs/reports/US_IPA_REVIEW_BATCH_007_v2.95.97.md`.
- Canonical inventory remains **1,434**. Populated US IPA increases **1,262 → 1,263 (88.08%)**; blank backlog decreases **172 → 171 (11.92%)**. Exclusive groups: 145 compounds, 5 multi-POS, 4 competing variants, 17 policy-locked/specialized.
- Updated N-shard Git blob SHA-1, backlog and quality reports, classification/inventory regressions, historical IPA prefix reconstruction and release documentation.
- Service Worker cache revision advanced from `friendly-study-v13` to `friendly-study-v14`; application release remains v2.95.97.
- `franchisor-n`, `notarized-adj`, `underwriting-n` and other unverified/variant entries remain blank; this batch applies only the one alternate spelling with explicit Cambridge US transcription.
- Candidate-only. No IndexedDB v1, learner data, assessment IDs/answer keys/scoring, Mock eligibility or UI/CSS changes. `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`.
- Exact-SHA GitHub Validate [run 46868530501](https://github.com/vuphuc1996/Toeic/actions/runs/46868530501) **PASS** on `abc9253ac4f369e51786120a8e6eef253be7d872`; full Python unittest discovery **1,067 tests, OK**.
- Exact-SHA GitHub Pages build and deploy [run 46868528910](https://github.com/vuphuc1996/Toeic/actions/runs/46868528910) **PASS** on the same SHA.

## Candidate QA follow-up v2.95.97 — IPA-006 exact US pronunciation and current backlog reconciliation (2026-12-02)

- Applied one exact-headword Cambridge US pronunciation to canonical `warehouseman-n`: `/ˈwer.haʊs.mən/`; POS n, CEFR B1, prior US IPA blank. Only `/phonetic/us` was changed.
- Source/application ledger: `patches/v2.95.97/batch-003-us-ipa-application.json`; review report: `docs/reports/US_IPA_REVIEW_BATCH_006_v2.95.97.md`.
- Canonical inventory remains **1,434**. Populated US IPA increases **1,261 → 1,262 (88.01%)**; missing backlog decreases **173 → 172 (11.99%)**. Remaining groups: 145 compounds, 5 multi-POS, 4 competing variants, 18 policy-locked/specialized. `warehouseman-n` is no longer in the missing inventory.
- Updated W-shard Git blob SHA-1 fingerprint, backlog report, 26-shard classification audit, IPA inventory regression, release documentation regression, and Service Worker cache revision from `friendly-study-v12` to `friendly-study-v13`.
- Existing Batch 034 editorial QA remains in place: 40/40 records reviewed and 6 guarded example/collocation corrections.
- Candidate-only. Application version remains v2.95.97; IndexedDB v1, learner records, question IDs, choice IDs, answer keys, scoring, Mock eligibility and UI/CSS are unchanged.
- Exact-SHA Validate run [46865980297](https://github.com/vuphuc1996/Toeic/actions/runs/46865980297) **PASS** on `e3cb401c350a499b656e58cceaaab94595d350f3`; full Python discovery **1,065 tests, OK**. GitHub Pages build/deploy run [46865977508](https://github.com/vuphuc1996/Toeic/actions/runs/46865977508) **PASS** on the same SHA.
- Protected `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.97 — Batch 034 editorial review and PWA cache refresh (2026-12-02)

- Manually reviewed all 40 Batch 034 records for collocations, English examples and Vietnamese translations; applied six targeted editorial corrections across `cautiously-adv`, `imperative-adj`, `paramount-adj`, `customary-adj`, `disposable-adj` and `innovative-adj`.
- Guarded editorial ledger: `patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json`; editorial report: `docs/reports/VOCABULARY_BATCH_034_EDITORIAL_QA_v2.95.97.md`.
- No headword, canonical ID, POS, CEFR estimate, US IPA, source evidence, word-family relation, topic, learner record or assessment field changed. Canonical inventory remains 1,434; US IPA coverage remains 1,261/1,434 (87.94%).
- Service Worker cache revision advanced from `friendly-study-v11` to `friendly-study-v12`; application release remains v2.95.97. No UI/CSS changes.
- Candidate-only. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate QA follow-up v2.95.97 — exclusive IPA backlog audit and exact-SHA acceptance (2026-12-02)

- Added a read-only 26-shard audit and CI regression that reconcile the 173 blank-US-IPA canonical IDs into four mutually exclusive groups: 145 multi-word compounds, 5 multi-POS divergent entries, 4 competing US pronunciation variants and 19 policy-locked/specialized entries.
- Corrected the backlog explanation: Batch 032 contains 39 open/hyphenated compounds plus the single policy-locked `forklift-n`; `forklift-n` is counted only once in the policy-locked group.
- Final QA candidate HEAD: `ce895b189089553966e27d592b0eb4191d81f101`; the two commits after the v2.95.97 source release are report/tooling/test/documentation only. No canonical vocabulary, IPA values, examples, collocations, question banks, IndexedDB v1, learner records, UI, Service Worker runtime or Mock eligibility changed.
- Exact-SHA GitHub Validate run [46857447635](https://github.com/vuphuc1996/Toeic/actions/runs/46857447635): **success**. Full Python unittest discovery: **1,062 tests, OK**; all preceding validation steps and Node regression checks completed successfully.
- Exact-SHA GitHub Pages build/deployment run [46857445994](https://github.com/vuphuc1996/Toeic/actions/runs/46857445994): **success**, including build, artifact upload and deploy steps.
- Protected `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`. Installed-PWA/offline behavior, physical-device testing and FullSource packaging remain unverified/not accepted.
- Editorial follow-up remains open: Batch 034's `cautiously-adv` collocations need a complete manual naturalness review; this QA-only follow-up did not modify the vocabulary record.

## Candidate release v2.95.97 — 2026-12-02 (IPA-005 + Vocabulary Batch 034 + Regression Hardening; candidate only)

- Applied **9** exact-headword Cambridge US IPA values in pass **IPA-005** (`boardroom-n`, `concessionaire-n`, `decontamination-n`, `drainage-n`, `drywall-n`, `gutter-n`, `handrail-n`, `mold-n`, `retrofitting-n`) to previously blank `phonetic.us` fields (`patches/v2.95.97/batch-001-us-ipa-application.json`).
- Added **Batch 034** (`data/vocabulary/batch-034.json`): **40** source-verified non-noun TOEIC headwords (17 verbs, 15 adjectives, 8 adverbs; 40/40 US IPA populated; CEFR delta B1 +3, B2 +30, C1 +7) strictly appended to A–Z shards. Canonical headwords: **1,394 → 1,434**.
- US IPA inventory increases **1,212 → 1,261 / 1,434 (87.94%)**; missing US IPA backlog decreases **182 → 173 (12.06%)** with explicit human-review classification (`MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.97.md`).
- Synchronized `data/manifest.json` (`totalWords: 1434`, `previousReleaseTotalWords: 1394`, all 44 SHA-1 Git blob integrity fingerprints, and repair profiles), `tools/baseline-ids.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js`, and `sw.js` (`friendly-study-v11`) to **v2.95.97**.
- Added IPA-005, Batch 034, and regression-hardening tests (`test_ipa_review_batch_v29597.py`, `test_vocabulary_batch_034.py`, `test_regression_hardening_v29597.py`) and updated CI workflow `.github/workflows/validate-data.yml`.
- Protected scope: IndexedDB v1, learner data, question/choice IDs, answer keys, scoring, Mock eligibility, UI/CSS layout, and `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remain untouched.

## Candidate QA follow-up v2.95.96 — 2026-12-02 (release version marker repair; candidate only)

- Version sync pinpointed one missing exact marker: `docs/README.md` lacked `Current release quality audit` in the canonical format required by `tools/sync-version.py`.
- Added the exact version-keyed marker without removing the descriptive audit link. Corrected the IPA-004 ledger path from the old Batch 031 ledger to `../patches/v2.95.96/batch-001-us-ipa-application.json`.
- No source data or runtime marker changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 026 historical graph; candidate only)

- The exact-SHA Validate run after Batch 012 repair exposed three stale checks in `test_vocabulary_batch_026.py`: current total 1,354 (now 1,394), current latest release IDs pointing to Batch 032 (now Batch 033), and historical v2.95.72 graph reconstruction missing Batch 033 in the later-ID exclusion set.
- Added Batch 033 to test setup, releaseAdditionIds lineage, and historical graph reconstruction exclusions. Preserved the v2.95.72 expected graph metrics (1,181 headwords, 322 with family, 420 links, and historical mismatch counts).
- Direct previous-release marker remains 1,354. No canonical records or app runtime were changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 012 previous-release marker; candidate only)

- Exact-SHA Validate at `ef70d421238d6f5dd4470070cbaa24014856c8c6` isolated a final Batch 012 stale assertion: `previousReleaseTotalWords` was still expected to be 1,314. The field is 1,354 in the current manifest.
- Corrected only that test expectation. `totalWords=1,394`, latest `releaseAdditionIds`=Batch 033, and legacy 1,100 repair profile=294 additions remain protected.
- No data, manifest or runtime files changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (legacy Batch 012 migration inventory; candidate only)

- Validate progressed through Batch 033 after the historical prefix corrections and exposed a stale `test_vocabulary_batch_012.py` assertion: current total was still hard-coded at 1,354, and the manifest's latest `releaseAdditionIds` was still assumed to point to Batch 032.
- Updated the legacy test to current canonical total **1,394**, immediate previous release total **1,354**, and latest release IDs = Batch 033. The 1,100-word legacy repair profile now expects **294** later IDs and explicitly checks the final 40 are Batch 033. Its first 37 Batch 012 IDs and editorial/IPA guards remain intact.
- No production data, learner state or runtime code changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 033 historical shard hash; candidate only)

- The next Validate run passed Batch 032 and reached Batch 033. Eleven subtests failed where the pre-Batch-033 prefix still contained IPA values applied after the frozen source hash was recorded.
- Updated Batch 033's SHA-1 reconstruction to copy its prefix, verify every ledger-listed value against v2.95.95/v2.95.96 application evidence, revert only the `phonetic.us` values in the copy, and hash the reconstructed historical prefix against the original recorded SHA-1.
- The 40 Batch 033 rows, source evidence, canonical IDs, final suffix order and expected prefix hashes remain unchanged.
- No runtime or canonical data mutation was introduced; this is a regression-only correction.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 032 historical shard hash; candidate only)

- GitHub Validate passed earlier vocabulary batch gates and then isolated 11 subtest failures in Batch 032's historical prefix SHA-1 assertion across the shards affected by the controlled IPA applications.
- The test now loads both guarded application ledgers, verifies each current prefix IPA equals its recorded applied value, removes only those `/phonetic/us` values in a copy, and hashes the reconstructed historical v2.95.89 prefix against the stored original Git blob SHA-1.
- Original canonical shards, Batch 032 source data, batch suffix ordering, Batch 032's deliberately blank phonetics and Batch 033's later suffix remain unchanged.
- This is a test/docs-only correction. No weakening of append-only checks or replacement of the expected SHA-1 values.
## Candidate QA continuation v2.95.96 — 2026-12-02 (batch 029/031/032/033 regression synchronization; candidate only)

- Continued from exact-SHA Validate diagnostics. The stale vocabulary batch tests had historical metadata and snapshot assumptions that predated the current Batch 032/033 expansions and guarded IPA applications.
- Batch 029 now reconciles current total 1,394 / previous release 1,354, its complete 173-ID lineage after the 1,221 baseline (Batch 029 + 031 + 032 + 033), and compares current records to historical snapshots while normalizing only ledger-declared `phonetic.us` values from v2.95.95 and v2.95.96.
- Batch 031 now reconciles total 1,394 / previous release 1,354, the current 40-ID Batch 033 releaseAdditionIds list, and its full 113-ID lineage from the 1,281 baseline (Batch 031 + 032 + 033). Its canonical snapshot comparison only normalizes ledger-listed US IPA mutations.
- Batch 032 profile from 1,314 now requires Batch 032 + Batch 033 IDs (80 total); Batch 032's 40 source rows remain deliberately blank. Batch 032 and 033 test metadata now recognizes current manifest v2.95.96 while preserving historical source batch versions.
- No canonical vocabulary, meanings, examples, collocations, POS/CEFR, learner data, IndexedDB, app runtime or PWA files were changed in this QA follow-up.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 028 source lineage; candidate only)

- The Batch 028 regression's second run exposed two omitted test setup fields and a stale lineage slice assumption. The current 1,181-headword repair profile includes five exact expansion groups in order: Batch 028 (40), Batch 029 (60), Batch 031 (33), Batch 032 (40), Batch 033 (40), for 213 additional IDs and a current total of 1,394.
- Updated test setup to load the IPA-004 ledger and the four related archived batch files. Lineage is now asserted as the exact concatenation of all five batch ID arrays, rather than treating Batch 032 as the final 40 IDs.
- The separate `previousReleaseTotalWords` remains 1,354. Source snapshot comparison continues to normalize only ledger-listed `/phonetic/us` mutations and preserves equality for all other fields.
- This change is test/docs only; no vocabulary data or runtime source changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (Batch 028 historical snapshot; candidate only)

- Validate showed Batch 028's frozen source snapshot no longer byte-matches the canonical records because IPA-004 legitimately populated `boiler-n` (and any later ledger-listed Batch 028 targets must remain explicitly accounted for).
- Updated the regression to load the IPA-004 ledger and normalize only `/phonetic/us` for IDs explicitly listed there; all other record fields remain exact-equality protected. The archived Batch 028 row itself must still have blank IPA, and the canonical value must equal the ledger's applied value.
- Corrected current manifest assertions to totalWords **1,394** and previousReleaseTotalWords **1,354**, preserving the existing historical 1,181 repair-profile addition checks.
- No canonical data or runtime changed in this test-only follow-up.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (manifest lineage vs historical graph; candidate only)

- Validate confirmed the historical Word Family reconstruction now matches its 1,314-headword target after excluding both Batch 032 and Batch 033. The remaining failure was a separate manifest lineage field: `previousReleaseTotalWords` is 1,354, the count preceding those two 40-record additions.
- Updated only the test assertion to 1,354. Kept the historical graph snapshot assertion at 1,314 and retained the graph quality metrics.
- No data, manifest, app runtime, or pronunciation content changed.
## Candidate QA follow-up v2.95.96 — 2026-12-02 (historical Word Family snapshot; candidate only)\n\n- Validate's next run exposed two stale assertions in `test_vocabulary_batch_027.py`: the current canonical count was hard-coded to 1,354 and the 1,314-headword historical graph rebuilt after removing Batch 032 but not Batch 033.\n- Updated the current total guard to **1,394** and made the historical reconstruction exclude both disjoint 40-record batches, Batch 032 and Batch 033, then retained the historical graph quality assertions.\n- The 1,314 historical inventory is explicitly reconstructed; it is not used as the current manifest count. No canonical records, pronunciations, graph data, learner data, app code or release markers were modified.\n## Candidate QA follow-up v2.95.96 — 2026-12-02 (dynamic Batch 029 IPA regression; candidate only)

- GitHub Validate identified one stale historical assertion in `test_missing_ipa_current_inventory.py`: Batch 029 archived 60 source rows, but a subset may now have a guarded US IPA value and must therefore leave the live missing queue.
- Updated the regression to compare all 60 Batch 029 IDs against the current canonical records: still-missing IDs must be present in the queue, populated IDs must be disjoint from it, and the full 60-record set must reconcile.
- No canonical vocabulary, pronunciation, release marker, manifest integrity, app source, learner data or assessment behavior was changed by this test-only correction.
- The initial failure was isolated to this test; prior steps in the Validate workflow completed successfully. A new candidate commit will trigger exact-SHA validation again.
## Candidate release v2.95.96 — 2026-12-02 (IPA-004 source-verified US pronunciation application; candidate only)

- Applied **9** exact-headword Cambridge US IPA values to previously blank canonical `phonetic.us` fields: `asphyxiation-n`, `boiler-n`, `deficiency-n`, `insulation-n`, `installation-n`, `masonry-n`, `moisture-n`, `sprinkler-n`, and `workflow-n`.
- Each operation was checked against exact canonical ID, headword, POS and existing CEFR, and required an empty old `phonetic.us`. The application writes only `/phonetic/us`; no spelling-derived or CMUdict-converted IPA was used.
- Source/application ledger: `patches/v2.95.96/batch-001-us-ipa-application.json`; review report: `docs/reports/US_IPA_REVIEW_BATCH_004_v2.95.96.md`.
- Canonical inventory remains **1,394**; US IPA populated increases **1,203 → 1,212 (86.94%)** and blank decreases **191 → 182 (13.06%)**. Current backlog report includes exact A–Z and CEFR reconciliation.
- Seven letter shards (`A`, `B`, `D`, `I`, `M`, `S`, `W`) changed only in IPA; seven corresponding Git blob SHA-1 values were refreshed in the manifest's 44-key integrity map.
- Runtime release markers synchronized to **v2.95.96**; Service Worker UI cache revision advanced to **friendly-study-v10**. Regression assertions were aligned with the new release and inventory.
- Existing automated coverage now explicitly tests IPA-004 source/identity/empty-value guards, current queue balance, historical Batch 030/031 lineage, startup ordering, navigation scroll reset, service-worker lifecycle, app shell precache and Git-blob integrity.
- Batch 032 remains 40/40 deliberately blank; Batch 033 remains 40/40 populated; Batch 031 remains 14 applied and 19 blank. `inquiry`, `withdrawal` and `retiree` remain review-only due source/variant disagreement.
- No new vocabulary is added until the missing-US-IPA review is completed. No POS, CEFR, definition, Vietnamese translation, example, collocation, relation, question/choice ID, answer key, score rule, Mock eligibility, IndexedDB v1, learner record, UI/CSS, backend or Cloudflare change. `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.
- Exact-SHA GitHub Actions and Pages, installed-PWA/offline propagation, physical-device QA and FullSource packaging are separate pending/unverified gates; no production promotion is claimed.

## Candidate release v2.95.95 — 2026-12-02 (Batch 031 guarded US IPA application; candidate only)
- Applied **14** source-verified Cambridge US pronunciation values to previously empty `phonetic.us` fields after exact canonical ID/headword/POS checks and empty-value preconditions. Only the pronunciation field was changed in the 12 affected letter shards.
- New application ledger: `patches/v2.95.95/batch-001-us-ipa-application.json`; immutable source review patch remains `patches/v2.95.90/batch-003-us-ipa-verified.json`.
- Canonical headword inventory remains **1,394** and existing IDs/relations remain unchanged. US IPA populated increases **1,189 → 1,203 (86.30%)**; blanks decrease **205 → 191 (13.70%)**.
- Batch 031 now has 14 applied and 19 remaining blank. Batch 032 remains 40/40 intentionally blank; Batch 033 remains 40/40 populated. No new headword data was added in this release.
- Updated 12 SHA-1 Git blob entries in the manifest's 44-key integrity map. Runtime shell/manifest/package/JS modules and Service Worker are synchronized to **v2.95.95**, cache revision **friendly-study-v9**.
- Regression coverage includes current IPA inventory and exact application operations, historical vocabulary baselines, vocabulary release integrity, init/load/restore order, DOM collection misuse, navigation scroll reset and Service Worker update/cache lifecycle.
- Protected scope: IndexedDB v1, learner records, assessment IDs/answer keys/scoring/Mock eligibility, reserve exclusions and UI freeze. No Cloudflare/backend changes. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.
- Acceptance boundary: final exact-SHA candidate Actions and Pages metadata must be verified separately. Installed-PWA/offline and device QA remain unverified; no FullSource package or production acceptance is claimed.

## Candidate QA continuation v2.95.94 — 2026-12-02 (US IPA backlog reconciliation; candidate only)

- Reconciled current canonical A–Z IPA inventory: **1,394** headwords, **1,189** populated US IPA (**85.29%**) and **205** blank (**14.71%**). Per-letter totals sum to 205; CEFR tags for blank headwords sum to A2 7 / B1 47 / B2 114 / C1 37.
- Published `docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md`; it is an inventory summary only and does not apply or infer IPA.
- Protected batch boundaries: Batch 032 remains **40/40 blank** and stays in the missing queue; Batch 033 remains **40/40 populated** and is excluded. The 14 Batch 031 source-rechecked Cambridge candidates remain `source_verified_pending_guarded_application` and unapplied.
- Fixed stale historical test expectations: Batch 031 review/verified-patch tests now recognize the current manifest release v2.95.94 while retaining old patch lineage; Batch 030 backfill identity checks subtract Batches 031, 032 and 033; current balance is asserted as 1,394/1,189/205.
- Updated current version / docs indexes with current IPA counts and historical v2.95.87 CI/Pages provenance clearly labelled as historical, not proof for v2.95.94.
- Added no canonical IPA writes, no vocabulary identity/relationship changes, no assessment/Mock changes, no IndexedDB v1 migration, no UI redesign, no Cloudflare/backend work. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Candidate data release v2.95.94 — 2026-12-02 (Vocabulary Batch 033; GitHub-only; candidate only)

- Added 40 canonical headwords in `data/vocabulary/batch-033.json`: 17 verbs, 15 adjectives and 8 adverbs; canonical inventory increases **1,354 → 1,394**. The manifest now records 40 release-addition IDs, 44 runtime JSON integrity entries, and CEFR totals A1 61 / A2 246 / B1 389 / B2 542 / C1 156.
- Batch 033 includes 40 unique structured source-evidence rows and 40 populated US IPA fields. The new integration report `docs/reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md` verifies internal ledger consistency and per-record URL/IPA/ID matching; it does not represent independent re-opening or editorial acceptance of every external source page.
- Added a dedicated Batch 033 regression suite covering canonical shard matching, evidence-row correspondence, CEFR/POS counts, IPA policy, baseline ID inventory and append-only shard prefixes; registered it in `.github/workflows/validate-data.yml`. Updated Batch 032 regression coverage to preserve its historical 40-record checks while validating the combined 1,394-word release.
- Synchronized runtime marker to **v2.95.94** in manifest, package, HTML, application entry and Mock module; Service Worker cache revision is **friendly-study-v8**. Regression assertions now expect v8. No learner-facing UI redesign was made.
- Preserved Batch 032's deliberately blank US IPA, all pre-existing canonical IDs and relations, IndexedDB v1, learner-local data, question/choice IDs, answer keys, scoring, Mock eligibility and Listening/Reading reserve exclusions. No Cloudflare/backend change; `main` remains untouched.
- Recalculated the provisional weighted measurable curriculum-build index to **85.42%**: only the vocabulary numerator changes (1,354 → 1,394) against the unchanged 3,000 minimum denominator; all seven weights total 100% and other workstream denominators are unchanged. Long-range 5,000-word coverage is 27.88%.
- Acceptance boundary: exact-SHA GitHub Actions and Pages runs for the final candidate HEAD, installed-PWA/offline propagation, physical-device QA and separate editorial review remain pending/unverified. Source Release Accepted and Production Deployment Accepted are distinct gates; no FullSource package was generated and production promotion is not accepted.

## Candidate bug-fix release v2.95.93 — 2026-12-01 (Isolated navigation scroll reset; candidate only)

- Fixed `navigate(page)` in `assets/js/app.js` with `applyMainNavigationScrollReset()` and `resetMainNavigationScroll()` so switching pages instantaneously resets page-level scroll roots (`document.scrollingElement`, `document.documentElement`, `document.body`, `#main-content`, `window.scrollTo` with `behavior: 'instant'`) to `(0, 0)` immediately and confirms post-layout via `requestAnimationFrame`. Also fixed `$$('[data-page]').forEach(...)` in `navigate(page)` so desktop sidebar and mobile bottom-nav active/`aria-current="page"` state updates and page-reset logic never abort on a single-element query.
- Preserved current scroll position when clicking the already-active navigation item (`page === state.activePage`) and left all internal scroll containers (`.learning-focus-content`, `.robot-chat-log`, `.robot-quick-prompts`, `.word-table-wrap`, `.modal`, `#alphabetFilter`) untouched.
- Added Node behavioral regression suite `tools/tests/navigation-scroll-reset.mjs` (registered in `.github/workflows/validate-data.yml`) and source checks in `tools/tests/test_friendly_study_ui.py`; synchronized release markers (`v2.95.93`) and Service Worker `UI_CACHE_REVISION` (`friendly-study-v7`).
- Protected scope: zero changes to vocabulary/Batch 032 data, 44 JSON `integrity` hashes, CSS design tokens, HTML layout, question banks, IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, learner records, backend, or `main` (`256ca21461e78a7685bed773ddd622a64050e33a`).
- Verification boundary: live Chromium/Playwright browser verification was not run (Playwright/Chromium binaries unavailable in this sandbox); remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain separate acceptance gates pending execution on the committed `v2.95.93` candidate SHA.

## Candidate data quality release v2.95.92 — 2026-12-01 (Batch 032 source verification & remediation; candidate only)

- Verified all **40/40** Batch 032 canonical noun records against opened Cambridge Dictionary (`40/40` + variant/cross-ref URLs), Oxford Learner's Dictionaries (`16/40`), Merriam-Webster (`8/40`), Longman LDOCE (`cash-advance`), eCFR `19 CFR §111.1`, IRS Publications 463 & 15, WTO Rules of Origin / RTA, Encyclopædia Britannica, and ASCM/APICS standards (`docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`).
- Confirmed **14/40** records unchanged and applied **26** source-backed lexical fixes identically to `data/vocabulary/batch-032.json` and the tail entries of the 13 affected canonical letter shards (`A, C, D, E, I, K, M, N, O, P, S, T, W`), resolving all P1 (`accounts-payable-n`, `cash-advance-n`, `air-freight-n`), P2, and 12 policy/legal terms (**0 `HOLD`**, **0 `UNVERIFIED`**).
- Recorded verified provenance in `data/vocabulary/batch-032.json` (`qualityCompletionVersion: "2.95.92"`, `editorialStatus: "source-verified-v2.95.92"`, `sourcePolicy`, and structured `sources` metadata) while preserving all **1,314** predecessor records/Git Blob SHA-1 prefixes and the **1,354** total headword inventory.
- Recomputed Git Blob SHA-1 `integrity` hashes for all **44** runtime JSON assets in `data/manifest.json` (`version: "2.95.92"`), synchronized release markers, and bumped `UI_CACHE_REVISION` in `sw.js` to `friendly-study-v6`.
- Protected scope: all 40 Batch 032 US IPA fields remain deliberately blank (`phonetic: {}`; **1,149 / 1,354 = 84.86%** populated, **205** blank), `patches/v2.95.90/batch-003-us-ipa-verified.json` remains unapplied, `word_family: []` unchanged, and zero changes were made to UI/UX, CSS, HTML layout, question banks, answer keys, scoring, Mock eligibility, IndexedDB v1, learner records, backend, or `main` (`256ca21461e78a7685bed773ddd622a64050e33a`).
- Remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain separate acceptance gates pending execution on the committed `v2.95.92` candidate SHA.

## Candidate UI/UX release v2.95.91 — 2026-12-01 (P0–P2; candidate only)

- Applied the owner-approved UI/UX scope: high-contrast keyboard focus; Guided Exam status typography and live-region semantics; explicit accessible names for seven search inputs; learner-scaled captions with fixed mobile navigation labels; distinct skill/practice/font-scale tile hierarchy; skip link and active-page semantics; untruncated card-footer content; tokenized assessment/flash-review/current-question styles; odd final-card tablet balancing; screen-reader loading announcements; semantic sidebar icons; PWA/browser theme-color alignment; and definitions for the existing primary-button modifiers.
- The only JavaScript behavior-layer edit is the expressly permitted `navigate(page)` accessibility update to set/remove `aria-current="page"`; learning flow, timer logic, scoring, question selection, Mock eligibility and storage behavior were not changed.
- P0–P2 exact-SHA evidence before version/cache synchronization: Validate run [46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481), **1,015/1,015 Python tests PASS**, CSS token ratchet and canonical design profile PASS; GitHub Pages run [46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369) deployed successfully on SHA `6e0df07694832c41d1cd3f7506cfcc22375fcb6f`.
- Version/cache synchronization is tracked as release marker work to `v2.95.91` and `friendly-study-v5`; the final commit has its own CI and Pages gates. FullSource packaging, physical installed-PWA/offline checks and production promotion remain separate acceptance items. `main` stays unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Batch 032 source evidence matrix — 2026-12-01 (40 references located; editorial approval pending)

- Added a 40-headword source evidence matrix with dictionary/official-reference URLs, jurisdiction caveats and sense-alignment findings: `docs/reports/VOCABULARY_BATCH_032_SOURCE_EVIDENCE_v2.95.90.md`.
- Two high-priority sense checks: `accounts-payable-n` has a department-sense example but an amount-sense definition; `cash-advance-n` uses an employer travel-advance example while Cambridge records banking/credit-card senses. These are review issues, not silent canonical edits.
- Batch 032 source metadata remains `sources: []` until each record receives exact, reviewed provenance. The matrix does not approve all definitions, translations, examples, collocations or CEFR estimates.
- No canonical word record, IPA field, question bank, scoring, Mock eligibility or learner storage was changed by this documentation task.

## Batch 032 append-only shard integrity repair — 2026-12-01 (historical CI remediation; release acceptance pending)

- Root cause found for Validate run 46601097106: Batch 032 records were inserted into sorted positions in 16 letter shards, changing the order of pre-existing records. The old record fields remained identical, but the reorder broke the historical composite-hash regression in `test_related_glossary_batch_036.py`.
- Repair: each affected shard was reconstructed from its exact v2.95.89 blob at `431a469b834ea98e9cecc650221bdfce26921b95`, then only the new Batch 032 records for that letter were appended. No pre-existing record is edited or reordered.
- `data/vocabulary/batch-032.json` records the 16 prior counts and exact old Git blob SHA-1 values. A new test recomputes every old-prefix Git blob SHA-1 and checks that the ordered suffix IDs match the 40 batch records.
- `data/manifest.json` fingerprints are refreshed for all 16 corrected letter shards. Total remains 1,354; existing canonical fields, IDs, IPA, CEFR, examples and relations remain unchanged.
- This is a data-integrity correction, not release acceptance. Exact-SHA Validate and Pages must pass before further release work or handoff.

## Batch 031 US IPA recheck — 2026-12-01 (14 source values verified; patch not applied)

- Rechecked **14/14** Batch 031 candidates against their exact Cambridge US pronunciation pages; values and source URLs are consolidated in `patches/v2.95.90/batch-003-us-ipa-verified.json`.
- Added a guarded 14-operation patch with precondition `/phonetic/us == ""`, exact canonical identity checks and a dedicated CI test. Patch status is `source_verified_pending_guarded_application`, target is v2.95.91.
- Canonical vocabulary files and `data/manifest.json` remain unchanged; Batch 031 fields remain blank, and official US IPA counts remain 1,149/1,354 populated and 205 blank.
- Before applying: bump all release markers, update SHA-1 fingerprints for every affected letter shard, regenerate current release reports, and pass exact-SHA CI. Do not apply to v2.95.90.
- Detailed evidence: `docs/reports/US_IPA_SOURCE_REVIEW_BATCHES_v2.95.90.md`.

## Batch 032 editorial review — 2026-12-01 (read-only triage; candidate only)

- Reviewed all 40 records in `data/vocabulary/batch-032.json`. The batch remains an original editorial draft with `sources: []`; it is **not externally source-verified**.
- Read-only review flagged 12 specialist/policy records for jurisdiction-aware terminology review and several definition/usage refinements. Detailed per-record queue: `docs/reports/VOCABULARY_BATCH_032_EDITORIAL_REVIEW_v2.95.90.md`.
- All 40 Batch 032 US IPA fields remain deliberately blank. No IPA was inferred or applied.
- The 14 Batch 031 Cambridge-linked IPA candidates remain `prepared_not_applied`; this review does not approve their canonical application.
- No canonical data, manifest, question bank, scoring, Mock eligibility, IndexedDB v1 or learner data was modified by this editorial-review intake. No UI, backend or Cloudflare work. `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.
- This is documentation-only triage; it does not claim a new exact-SHA test run, Pages deployment, FullSource package, or release acceptance.

## Candidate release — v2.95.90 (2026-12-01; Batch 032 source update; exact-SHA CI/Pages pending; main unchanged)

- Batch 032 parent HEAD: `ef12384bfd08e416c496b6cd3f153e5c3d2b94c0` (`candidate`). One source tree prepared for the 40-word addition; the branch update is protected by an expected-SHA lease.
- Vocabulary inventory: **1,314 → 1,354** canonical headwords; 40 new original editorial noun records across 16 letter shards. Target progress: **27.08% of 5,000**.
- IPA: **1,149 / 1,354 (84.86%)** populated; **205** deliberately blank entries, comprising the previous 165-item queue plus 40 unreviewed Batch 032 records. No IPA is fabricated.
- CEFR editorial delta: A2 +2, B1 +16, B2 +13, C1 +9. These are editorial estimates, not official classifications. No new Word Family links.
- Weighted measurable curriculum-build index: **85.15%** provisional, based on the current 1,354 headword denominator; not learner mastery or production acceptance.
- Validation boundary: record structure, uniqueness, ID baseline, CEFR delta and Git blob hash calculations are checked while preparing the source tree; full project tests, remote CI and Pages deployment remain pending. FullSource package not generated.
- Protected scope: no listening/reading/grammar questions, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, learner data, UI redesign, backend or Cloudflare changes. `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Previous candidate release — v2.95.89 (2026-12-01; predecessor CI evidence; main unchanged)

- Candidate batch base: 1e935a582ab95a69864f131b35c41e314513485e (v2.95.88). Candidate Pages run [46566404414](https://github.com/vuphuc1996/Toeic/actions/runs/46566404414) passed on SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b`. Corrected exact-SHA Validate run [46574298347](https://github.com/vuphuc1996/Toeic/actions/runs/46574298347) passed **980/980 Python tests** on SHA `431a469b834ea98e9cecc650221bdfce26921b95`.
- Startup restore failure fix: `refreshPracticeModeAvailability()` now uses `$$()` for all practice-mode tile collections, preventing `tiles is not iterable` and the related `.some()` call failure when restoring progress/settings. No local values are deleted or rewritten.
- Branch policy: `candidate` is the active development, bug-fix and QA branch. The Pages workflow has deployed the current candidate source; production promotion to `main` remains a separate, explicit acceptance gate. `main` is unchanged.
- Synchronization fix: add a manifest Git Blob SHA-1 fingerprint for exactly 44 required runtime JSON assets (manifest excluded from self-hash), verify response bytes before JSON parsing, and bypass the Service Worker cache once on mismatch. Fail closed with a specific asset path if fresh bytes still do not match.
- Regression coverage: test exact SHA coverage of all required data JSON assets, calculate each fingerprint from local raw bytes, prove same-length payload mutation changes the fingerprint, and verify runtime loader enforcement.
- Release/cache coherence: bump app/manifest/Service Worker/package/docs version to v2.95.89 and Service Worker UI cache revision to friendly-study-v4.
- Protected boundaries: no vocabulary/question payload edits, canonical ID changes, answer-key/scoring changes, Mock eligibility changes, IndexedDB name/version/schema/migrations, UI redesign, or backend/Cloudflare work.

# TOEIC Dictionary — Master Status

**Phiên bản mã nguồn tại snapshot 2026-12-07:** v2.96.5

## Previous release detail — v2.95.89

- Runtime data integrity: 44/44 JSON payload files referenced in Service Worker REQUIRED are listed in the manifest and validated against their exact Git Blob SHA-1 before parsing. The manifest itself is checked by release version because it cannot safely self-hash.
- Mixed-release recovery: a fingerprint mismatch forces one cache-bypassing network fetch; a second mismatch stops initialization and identifies the exact file rather than silently using stale data.
- Data/learner safety: no vocabulary or learning-question payload changed. IndexedDB v1 storage, canonical IDs, choice IDs, answer keys, scoring, reserve/Mock eligibility and the 84.88% provisional curriculum-build index are unchanged.
- Acceptance gates: Source Release Accepted and Candidate CI Verified PASS on exact SHA `431a469b834ea98e9cecc650221bdfce26921b95`; FullSource package is not generated; Pages passed on the earlier runtime-identical SHA `ff80c02fbb08cfa27cdc2b674298353f52a4949b`; physical installed-PWA/offline verification remains unverified; `main` remains not accepted.

## Batch 031 US IPA source review — v2.95.90 preparation (2026-12-01)

- Source-checked **14/33** Batch 031 US IPA candidates against exact-headword Cambridge pronunciation pages; 10 are recorded in patch 001 and 4 in patch 002. All 14 remain `prepared_not_applied` pending independent phonetic review.
- Canonical vocabulary files and manifest fingerprints are unchanged by this review intake; official coverage remains **1,149/1,314 (87.44%)**, with **165** blank US IPA records in the current review inventory.
- Added a dedicated regression test and CI registration for ID/word/POS alignment, Cambridge source URLs, IPA field formatting, review-only state and unchanged canonical blank fields.
- Details: `docs/reports/US_IPA_SOURCE_REVIEW_BATCHES_v2.95.90.md`.

## Previous candidate baseline — v2.95.88 (2026-11-30)

- **Starting candidate HEAD:** `98a26cacf67be75f28b424dc4756f097b0928c7a` (`candidate`). Latest CI-validated predecessor SHA (`v2.95.87`): `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (GitHub Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430), Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087)).
- **Production branch:** `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.

# TOEIC Dictionary — Master Status

**Phiên bản mã nguồn tại snapshot cũ:** v2.95.88

## Previous release — v2.95.88

- **Phase 2 — Friendly Study Responsive & Visual QA (`assets/css/friendly-study.css`):** fixed horizontal overflow, toolbar clipping, and cramped mobile card grids across 15 viewports (`320px–1920px`), 3 zoom levels (`125%/150%/200%`), `large`/`xlarge` font scales, and `834x1194` portrait vs `1194x834` landscape navigation switching (`288/288` Playwright Chromium surface checks, `0` console/page/layout errors). Documented in `reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` with 27 screenshots in `reports/qa_screenshots_v2.95.88/`.
- **Phase 3 — Vocabulary Batch 031 Intake & P1 Remediation:** added **33** verified headwords in `data/vocabulary/batch-031.json` and letter JSONs (**1,281 → 1,314** headwords; US IPA blank = `1,149 / 1,314 = 87.44%`, `165` missing queued in `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.88.md`) and extended `tools/baseline-ids.json` + `1281` migration profile. Remediated confirmed P1 `prospect-n` in `data/vocabulary/P.json` (`P1: 9 → 8`, `flaggedWords: 85 → 84`); `8` automated false positives kept untouched.
- **Phase 4 — Guided Learning Pathway Stage B1–C1:** added `data/learning-path/b1-c1.json` (**30** lessons: `10 B1`, `10 B2`, `10 C1`, `90` recognition Qs, `30` application tasks) loaded alongside the untouched `23`-lesson `pre-a1-a1.json` foundation bank and precached in `sw.js`. Guided pathway stage presence rises **3/6 (50.0%) → 6/6 (100.0%)**, lifting the provisional weighted curriculum-build index from **77.16% → 84.88%**.
- **Protected boundaries & acceptance gates:** Listening (**102** approved / **196** reserve / **13** practice-only / **311** raw; **12** Part 1 photos), Reading (**200** approved / **87** Part 7 reserve / **80** Separate Part 5), `32/33` instrumented criteria, and IndexedDB v1 storage remain untouched. Local verification & FullSource packaging PASS; remote `v2.95.88` CI/Pages deployment and physical-device QA remain **PENDING / UNVERIFIED**; `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) stays **NOT ACCEPTED**.

## Previous release — v2.95.87

- **Exact-SHA hosted baseline:** `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (`candidate`), Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) PASS (152/152 steps, 934 Python tests PASS), Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) PASS.
- **Batch B1 — Vocabulary completeness audit:** fixed `tools/audit-vocabulary-record-completeness.py` so optional `headword.ipa_uk` (`ipaCoverage.uk`) does not trigger false `P3` reviewQueue entries (`P3 = 0`).
- **Batch B2 — Source-confirmed US IPA backfill (Batch 030):** applied **47** Cambridge `cald4-us` US IPAs via `patches/v2.95.87/batch-001-us-ipa.json` and recorded provenance in `data/vocabulary/batch-030.json`. US IPA coverage advances **1,102 → 1,149 / 1,281** (**86.03% → 89.70%**); `P2` missing US IPA decreases **179 → 132** (`40` Batch 028 + `60` Batch 029 + `32` excluded pre-028 stay blank; see `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.87.md`).
- **Batch B3 — Read-only vocabulary editorial quality audit:** added `tools/audit-vocabulary-editorial-quality.py`, flagging **85/1,281** records (`P1=9, P2=29, P3=47`, read-only) for human review. Structured P1 human review worksheet generated in `reports/VOCABULARY_P1_HUMAN_REVIEW_WORKSHEET.md`.
- **Batch C — Mock readiness & distractor hygiene:** reconciled `tools/audit-mock-readiness.py` Part 1 bottleneck prose to the current **12** Part 1 photos (`8` approved + `4` reserve); strengthened `tools/audit-distractors.py` (`check_question_integrity`) with non-empty explanation and choice-prefix hygiene checks without altering any answer key. Reconciled Listening reserve to **196** across all reports.
- **Batch D — Criterion mapping guards:** factored `audit_mapping_data` in `tools/audit-objective-criterion-map.py`, added fail-closed Reading reserve rejection outside `reading-part-7-information-location`, and added negative tests rejecting duplicate tuples, empty `questionKey`, reserve misuse, and uninstrumented `listening-part-1-paraphrase-recognition` mapping (`1,163` links / `651` unique keys / `26/27` TOEIC / `32/33` total).
- **Batches A, E, F — PWA/Doc/Package governance:** expanded `tools/tests/test_pwa_readiness.py`, added `tools/tests/test_release_doc_sync.py`, separated acceptance gates, synchronized version/cache markers to `v2.95.87`, generated `v2.95.87` audit reports, and verified FullSource ZIP + extracted replay.

## Previous release — v2.95.86

- **Baseline:** v2.95.85 exact source HEAD `7b8d80f1eef1523b5c2f31f0361a51c90011da7e`; the owner confirmed 865/865 tests, build and syntax/lint PASS for that predecessor only (`reports/RELEASE_ACCEPTANCE_v2.95.85.md`).
- **Part 1 Batch 018:** three photo-description practice resources added using existing repository JPGs: construction plans, laboratory microscope and supermarket shelf. Their Google Imagen provenance is recorded in `assets/listening/ATTRIBUTION.csv`.
- **Listening inventory:** resources **145 → 148**, questions **308 → 311**. Part 1 has **12** resources/questions: **8** currently eligible and **4** pending independent review.
- **Mock protection:** all three new resources remain `reserve-pending-independent-review` (resource-level Mock exclusion); their question records do not use the practice-only `mockEligible: false` flag; approved Listening stays **102** and reserve becomes **196**. Reading approved remains **200**, Part 7 reserve **87**, separate Part 5 review-only **80**, and Part 4 practice-only **13**.
- **Outcome protection:** Part 1 visual/audio and delayed-retention mappings remain **8** each. `listening-part-1-paraphrase-recognition` remains deliberately uninstrumented. New photo resources are not added to the criterion map.
- **Project progress:** provisional weighted measurable curriculum-build index remains **77.16%**; stable objective-resource mapping increases from **379/379** to **382/382**. This is an inventory/build indicator, not learner mastery.
- **Protected boundaries:** canonical vocabulary IDs, existing question/choice IDs and answer keys, IndexedDB v1 learner data, UI/layout/navigation and Robot Buddy remain unchanged. Candidate only; `main` remains the protected production backup.
- **Acceptance:** candidate Validate run [46137090655](https://github.com/vuphuc1996/Toeic/actions/runs/46137090655) **PASS, 152/152 steps** on source SHA `d5cefa69610bc381a802127d5f9f000d88e48df8`; full Python discovery **871 tests PASS**, JavaScript syntax and version sync PASS. Candidate Pages run [46137089787](https://github.com/vuphuc1996/Toeic/actions/runs/46137089787) **PASS**. Also documentation commit `cf00856` passed Validate [46158867176](https://github.com/vuphuc1996/Toeic/actions/runs/46158867176) and Pages [46158866095](https://github.com/vuphuc1996/Toeic/actions/runs/46158866095).

## Previous release — v2.95.85



- **Scope:** align Mock Exam UI pool/readiness counters (`mockPoolCount` and `eligibleByPart` in `assets/js/app.js`) with `mock-engine.js` (`countMockPool` / `isQuestionMockEligible`), and deepen Part 3/Part 4 purpose criterion coverage using existing non-reserve items with verbatim audio quotes.
- **Mock UI pool fix:** Mock landing and Part 4 readiness stats exclude the practice-only Part 4 questions (`mockEligible: false`), reporting **102** Listening available (**30** Part 4), **200** Reading available, and **295** projected Listening questions (102 approved + 193 reserve pending).
- **Mapping inventory (v2.95.84):** **1,148 links / 648 unique stable question IDs** (+4 `listening-part-3-conversation-purpose` 7 → 11; +5 `listening-part-4-talk-purpose` 2 → 7); TOEIC criteria **25/27**; Foundation **6/6**; total **31/33**.
- **Progress (v2.95.84):** provisional weighted measurable curriculum-build index **76.00%**; not learner mastery or total-system completion.

## Previous release — v2.95.83

- **Scope:** add ten new Part 4 next-step/action practice items, ten Part 6 discourse-purpose mappings, question-level Mock exclusion and human-review handoff. No UI redesign or learner-data migration.
- **Mapping inventory:** **1,139 links / 648 unique stable question IDs**; TOEIC criteria **25/27**; Foundation **6/6**; total **31/33**. Two criteria remain uninstrumented.
- **Part 4:** ten questions appended to ten existing non-reserve talks. All ten use `mockEligible: false`; the Mock engine filters question-level eligibility when selecting, counting and building groups. Part 4 Mock remains 30 questions and all talk blocks remain three questions.
- **Part 6:** ten mappings reference existing questions from four internally reviewed resources; no source question, option or answer key is changed.
- **Review handoff:** Part 1 photo visual verification and Part 7 independent second review are queued. Neither criterion is promoted; reserve/review boundaries remain active.
- **Progress:** provisional weighted measurable curriculum-build index **76.00%**; not learner mastery or total-system completion.
- **Acceptance:** exact-commit mapping audit, Mock engine regressions, full tests, version synchronization and Pages deployment pending.
- **Protected boundaries:** no `main` change, no IndexedDB migration, no UI/layout/navigation or Robot Buddy change; Listening reserve 193, Reading Part 7 reserve 87 and Separate Part 5 review-only 80 remain excluded.

## Previous release — v2.95.82
## Previous release — v2.95.81


- **Scope:** harden the Part 7 cross-document evidence validator and regression tests; no learner-facing feature, content-bank or UI change.
- **Guard improvements:** reject missing/non-string/duplicate document labels, repeated or non-string source labels, non-string/empty source quotes and evidence-basis substring false positives.
- **Inventory:** remains **1,103** canonical mapping links across **638** stable question IDs; TOEIC instrumentation **22/27**, Foundation **6/6**, total **28/33**.
- **Protected gates:** five unsupported TOEIC criteria remain uninstrumented; Listening reserve remains excluded; Part 7 second-review and Separate Part 5 independent-review gates remain active.
- **Protected data/UI:** no question text, choices, answers, vocabulary IDs, learner IndexedDB schema/records, Mock eligibility, layout, navigation or Robot Buddy behavior changed.
- **Release shell:** app, Service Worker and mock-engine version/cache markers advance to v2.95.81 for coherent PWA assets.
- **Acceptance:** Exact candidate source/test HEAD `047781760d0c34788e9153cc402efdec605c3d5f`: GitHub Validate [run 46118675768](https://github.com/vuphuc1996/Toeic/actions/runs/46118675768) **PASS** (151/151 steps, 0 failed, 0 skipped; 853 Python tests PASS). The Part 7 validator regression suite, canonical mapping audit and version synchronization all pass. GitHub Pages [run 46118675714](https://github.com/vuphuc1996/Toeic/actions/runs/46118675714) **PASS** (build, deploy and status-report jobs); environment URL: https://vuphuc1996.github.io/Toeic/. `main` remains unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`; this is a candidate-branch deployment, not a merge to `main`.
- **Offline/device boundary:** installed-PWA/offline propagation and physical-device QA remain **UNVERIFIED**.

## Previous release — v2.95.80


- **Scope:** criterion-to-question map and its audit/tests only; no new learning item, content text or UI feature.
- **Mapping delta:** +21 links; total **1,103** canonical links across the same **638** unique stable question keys.
- **Inventory improvements:** Grammar form recognition **1 → 10**; Listening Part 3 speaker/action **1 → 10**; Part 3 purpose **5 → 7**; Part 4 talk purpose **1 → 2**.
- **Honest remaining limits:** Listening Part 1 visual/audio and detail retention remain **8** each; Reading Part 7 cross-document remains **2** because only two eligible reviewed questions currently have explicit matching quotes from two documents. No reserve item or weakly aligned question is relabeled.
- **Part 7 source guard:** mappings must be in an internally reviewed unit, have two distinct source labels declared in the resource, and have a quote that matches each source document.
- **Outcome totals:** still **22/27** TOEIC criteria instrumented; Foundation **6/6**; total **28/33**. Five unsupported criteria remain uninstrumented.
- **Progress:** provisional weighted measurable curriculum-build index remains **73.73%**. Mapping depth does not increase the instrumented-criterion count.
- **Protected data:** no question content, choice/answer, stable IDs, vocabulary, Mock eligibility, reserve status, learner IndexedDB records/schema, UI, navigation or Robot Buddy logic is changed.
- **Exact candidate acceptance:** source/test HEAD `84a6b55b53c5d07a6f127c06234605efc0098edd` — GitHub Validate **PASS** ([run 46107947688](https://github.com/vuphuc1996/Toeic/actions/runs/46107947688)); 151/151 steps, 0 failed, 0 skipped; Full Python discovery **850 tests PASS**.
- **Mapping audit:** **PASS** — 1,103/1,103 canonical links match bank IDs; 638 unique stable question IDs; 22/27 TOEIC criteria mapped; 28/33 total instrumented; 5 deliberately uninstrumented; 0 Listening reserve mapped; 2 Part 7 cross-document mappings pass the internally reviewed two-source quote check.
- **Focused tests:** mapping guard 4/4, learning outcomes 5/5, project progress tests 4/4 and weighted progress index tests 3/3 all pass.
- **Version synchronization:** **PASS** — 19 release markers, 17 app cache keys, 42 Service Worker cache keys and 1 mock-engine cache key synchronized to v2.95.80.
- **GitHub Pages build/deployment:** **PASS** ([run 46107947573](https://github.com/vuphuc1996/Toeic/actions/runs/46107947573)); build 7/7, status-report 3/3, deploy 3/3.
- **Acceptance boundary:** Source Release Accepted; Candidate CI Verified; Pages Deployment Verified for the v2.95.80 candidate source snapshot. FullSource ZIP generation, installed-PWA/offline propagation and physical-device QA remain **UNVERIFIED**. Production Deployment Accepted on `main` is not granted; `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`.
- **Test expectation follow-ups:** two narrowly scoped test-only commits refreshed stale 1,082 mapping expectations to the canonical 1,103 links; no application logic or inventory thresholds were relaxed.

## Previous release — v2.95.79

- **Scope:** source release tooling and metadata only. The canonical version remains in `data/manifest.json`; the top-level `package.json` version is now included in the exact-one synchronization registry.
- **Fail-closed behavior:** a package version mismatch is reported; a missing or duplicate package version marker stops before `--apply` writes any file.
- **Regression coverage:** package mismatch, dry-run immutability, successful synchronization, and missing/duplicate marker rejection are added to `test_sync_version.py`.
- **Cache/version sync:** manifest, package, app runtime, Service Worker, mock-engine module cache and HTML release markers target v2.95.79.
- **Protected boundaries:** no vocabulary records, learning banks, question/choice IDs, answer keys, Mock/reserve eligibility, IndexedDB schema/data, UI layout, navigation or Robot Buddy behavior are changed.
- **Exact v2.95.79 source verification:** candidate source commit `76ca52457929493a2a587f7673367bc29eeace49` — GitHub Validate **PASS** ([run 46105814708](https://github.com/vuphuc1996/Toeic/actions/runs/46105814708)); 151/151 steps successful, 0 failed, 0 skipped; Full Python discovery **848 tests PASS**; `test_sync_version.py` **16/16 PASS**. Version sync reports 19 single-instance markers and cache-key checks (17 app, 42 Service Worker, 1 mock-engine) all at 2.95.79.
- **GitHub Pages acceptance:** **PASS** ([run 46105814298](https://github.com/vuphuc1996/Toeic/actions/runs/46105814298)) on the same exact candidate source SHA `76ca52457929493a2a587f7673367bc29eeace49`; build, deploy and status-report jobs completed successfully.
- **Acceptance boundary:** Source Release Accepted; Candidate CI Verified; Pages Deployment Verified for the v2.95.79 source snapshot. FullSource ZIP generation, installed-PWA/offline propagation and physical-device QA remain **UNVERIFIED**. Production Deployment Accepted on `main` is not granted; `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`.
- **Pages warning boundary:** the prior GitHub-managed Pages workflow emitted Node.js 20 deprecation/dependency warnings while succeeding. This batch does not alter hosting configuration or claim those warnings resolved.
- **Release boundary:** candidate-only source update. `main` remains `256ca21461e78a7685bed773ddd622a64050e33a`; production deployment is not approved.

## Previous release — v2.95.78

- **Outcome instrumentation:** 22/27 TOEIC sub-skill criteria now have an explicit stable question-to-criterion mapping. With the six existing Foundation criteria, 28/33 total criteria have a local evidence-collection path.
- **Question map:** 1,082 question-to-criterion links across 638 unique stable question IDs. Exact canonical resource and question identities are preserved; no bank question, choice ID or answer key is rewritten.
- **Uninstrumented criteria:** Five remain deliberately without separate scoring until a defensible question tag or response rubric exists: Listening Part 1 paraphrase recognition; Listening Part 2 distractor resistance; Listening Part 4 inference/action; Reading Part 6 discourse purpose; Reading Part 7 paraphrase/inference.
- **Runtime:** Criterion-specific correctness, latest-answer tracking, timed accuracy, optional self-report explanation rubrics, delayed recall and source-question reopen are added to the existing learner-local `objectiveProgress` ledger.
- **Progress display:** The dashboard now has an expandable skill-level matrix under the existing Learning Outcome section. It does not redesign the page layout or navigation.
- **Storage protection:** Existing IndexedDB v1 schema, learner workspace, vocabulary records, all 831 assessment/support items, question/choice IDs, answer keys and Mock eligibility remain unchanged. No reset or data migration is introduced.
- **Editorial gates:** All Listening reserve items remain unmapped. Reading Part 7 retains its second-review gate; Separate Part 5 retains its independent-review gate. Mapping availability does not confer Mock approval.
- **Timing / self-report:** Separate Part 5 uses a 30-second internal practice target only. Grammar and Reading Part 5 explanation rubrics are optional learner self-reports, not automatic or independent grading.
- **Project progress:** The provisional weighted measurable build index becomes **73.73%** because more criterion-level software evidence paths exist. It is not learner progress, TOEIC readiness or total system completion.
- **Hosted verification on exact candidate HEAD `0187b446123fca1a8708b496e971e18b19a46c57`:** GitHub Validate **PASS** ([run 46100106836](https://github.com/vuphuc1996/Toeic/actions/runs/46100106836)); 151 steps, 0 failures, 0 skipped, including Full Python test discovery **846 tests PASS**. GitHub Pages build and deployment **PASS** ([run 46100106757](https://github.com/vuphuc1996/Toeic/actions/runs/46100106757)). Both workflows report the same exact SHA.
- **Acceptance boundary:** Source Release Accepted; Candidate CI Verified; Pages Deployment Verified. Installed-PWA cache/offline propagation and physical-device QA remain **UNVERIFIED**. FullSource ZIP generation/package verification remains **NOT DONE**. Production Deployment Accepted on `main` is not granted; `main` remains unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Previous release — v2.95.77



- **Sole source baseline:** v2.95.76 candidate commit `035dd6e2001b3b049407f71acd21f9c33f33e776`; this is the only predecessor for this release.
- **Migration Profile Reconciliation:** Extended all 7 existing historical migration repair profiles (`979`, `992`, `1026`, `1063`, `1100`, `1137`, `1141`) in `manifest.json` with the exact 40 canonical IDs from Batch 028, and added a new exact profile for the 1,181-word v2.95.75 snapshot (`1181`) with those 40 Batch 028 IDs.
- **CI Recovery & Integrity Fix:** Resolved the vocabulary release integrity test failure (`1221 !== 1181` in `vocabulary-release-integrity.mjs`), ensuring full test compatibility with the 1,221-word inventory (`v2.95.76` / `v2.95.77`).
- **Version Synchronization:** Synchronized release version markers, application cache keys (`__release=2.95.77`), and Service Worker precache URLs across all 7 synchronized files via `tools/sync-version.py`.
- **Protection:** Maintained all 1,221 canonical words, all 831 question/support items, Mock eligibility rules, learner IndexedDB schema, and UI/UX layout unchanged. `main` branch remains untouched.
- **CI remediation commits (2026-11-28):** Updated historical Batch 027 and Batch 028 tests to distinguish immutable batch metadata from the current manifest version; restored the release acceptance runner's safe `--resume` flag; reconciled the 1,141-word migration profile expectation to the exact ordered 80-ID union (40 Batch 026 + 40 Batch 028). No vocabulary records or migration data were changed by these four test/runner-only commits.
- **Hosted verification on exact candidate HEAD `c9e1149352624a729e6c0881905a8d8384f0993e`:** GitHub Validate **PASS** ([run 46095139242](https://github.com/vuphuc1996/Toeic/actions/runs/46095139242)); GitHub Pages build and deployment **PASS** ([run 46095138907](https://github.com/vuphuc1996/Toeic/actions/runs/46095138907)). Both runs report the same exact HEAD SHA.
- **Acceptance boundary:** Source Release Accepted; Candidate CI Verified; Pages Deployment Verified. Installed-PWA cache/offline propagation and physical-device QA remain **UNVERIFIED**. Production Deployment Accepted on `main` remains **UNVERIFIED**; `main` is unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`.


## Previous release — v2.95.75

- **Baseline source:** Local completed `v2.95.74` baseline preserved untouched against older GitHub `candidate` (`cfae6ce`, `v2.95.73`). `main` branch never modified.
- **7-Part Authoritative Inventory & Audit (`TOEIC_SEVEN_PART_CONTENT_AUDIT_v2.95.75.md`):** `831` total questions (`102` Listening + `200` Reading = `302` `APPROVED_FOR_MOCK`; `193` Listening + `87` Part 7 + `80` Separate Part 5 = `360` `HUMAN_REVIEW_REQUIRED`; `58` lessons / `169` exercises `PRACTICE_SUPPORT` Grammar). Zero structural errors, zero duplicate stems, strict separation of `AI_TRIAGE / STRUCTURAL` signals from human approval.
- **Learning Outcome Reconciliation (`TOEIC_LEARNING_OUTCOME_EVIDENCE_v2.95.75.md`):** Reconciles all 11 objectives / 33 criteria (`objective-outcomes.json` + `audit-learning-outcomes.py`). Foundation remains `6/33` (`18.2%`) criterion-instrumented; all 9 TOEIC objectives document group-level tracking (`objectiveProgress`), Part 5-only `explanation_rubric`, Listening reserve exclusion, Part 1 `8/10` eligible cap, and `content_review_pending` gates.
- **Evidence & Privacy Hardening:** Fixed `completedMocks.length > 0` array-comparison bug in `robot-learning-insights.js`, hardened null/boolean/empty-string numeric parsing across `robot-learning-insights.js`, `mock-score-readiness.js`, and `learning-outcome-progress.js`, added `attemptId` deduplication in `mock-score-readiness.js`, and wrapped `app.js` practice/rubric persistence paths cleanly in `try/catch`.
- **Enhanced Review Queue & Mock Readiness (`TOEIC_INDEPENDENT_REVIEW_QUEUE_v2.95.75.md`, `TOEIC_MOCK_READINESS_v2.95.75.md`):** Added structured `editorialStatus`, `reviewScope`, `certaintyLevel`, `rationale`, `proposedCorrection`, and AI triage cross-refs to all `360` reserve items; consolidated Full (`200Q`), Half (`100Q`), Quick (`25Q`), and Part practice readiness confirming 2 disjoint Reading forms (`200Q`) vs 1 Full Listening form (`102Q`, `98%` 2nd-form overlap, Part 1 `9/12` post-review ceiling).
- **Acceptance boundary:** Source Release Accepted (local workspace only). Hosted GitHub Actions, remote `candidate` push, live Pages deployment, installed-PWA cache/offline propagation, and physical-device QA remain **UNVERIFIED**.

## Previous release — v2.95.74 / v2.95.71

- **Sole predecessor FullSource:** `TOEIC_Dictionary_v2.95.70_FullSource.zip`; SHA-256 `1a0df44d309d127df3d3fb5012e7a6654c93a450c591f1f67575f4d15822e672` (864 files; ZIP CRC verified). No older archive, alternate source or Patch was used as input.
- **Batch 045:** 23 existing Related Glossary rows receive POS, English definitions, Cambridge Dictionary provenance and exact URLs. All 567 glossary terms, Vietnamese meanings and relation arrays are preserved; no canonical headword/ID or graph edge is added.
- **Quality screening:** 119/567 glossary rows remain flagged, down from 142 (−23). Missing definitions 78, placeholders 37, missing POS 115, missing provenance 39; duplicate normalized groups 0. These are automated flags, not editorial approval.
- **Progress dashboard:** transparent weighted measurable curriculum-build index **54.47%**, based on seven published workstreams/weights. It is provisional and excludes all unmeasured or externally gated areas; it must not be represented as overall production completion or learner mastery. See `docs/reports/PROJECT_PROGRESS_v2.95.71.md` and `tools/project-progress-plan-v2.95.71.json`.
- **Pronunciation guard:** 79 missing US IPA entries were reviewed through the CMUdict preview; 0 met safe auto-apply conditions. No uncertain IPA was guessed or inserted.
- **Protection:** no vocabulary canonical IDs/headwords/senses/relations, question/choice IDs, answer keys, learning banks, Mock eligibility, learner IndexedDB schema/records or UI layout changed. No backend/Cloudflare architecture added.
- **Final local test evidence:** Python 107/107 modules, 799 cases (798 PASS, 1 accepted Git-metadata SKIP, 0 FAIL/timeout/error/unrun); Node 45/45 PASS; validator 1,141 IDs +0/−0, 0 errors/0 legacy warnings; learning content 0 errors/0 warnings; repository integrity 409 checked/0 errors; Part 1 assets 9/9; version sync 18 release markers +17 app imports +42 Service Worker URLs; design profile 54 tokens/406 typography groups; design-token audit 0 new violations with 2,773 legacy warnings.
- **Read-only graph debt:** Word Family audit retains 90 missing targets, 1 POS mismatch, 72 Vietnamese sense-anchor mismatches and 10 non-reciprocal links; no links were auto-repaired.
- **Reports:** `TEST_REPORT_TOEIC_Dictionary_v2.95.71.md`, `PYTHON_TEST_SHARDS_v2.95.71.md/.json`, `NODE_TEST_REPORT_v2.95.71.md`, `DATA_DIFF_v2.95.71.md`, `RELATED_GLOSSARY_BATCH_045_v2.95.71.md`, `PROJECT_PROGRESS_v2.95.71.md/.json`, `WORD_FAMILY_GRAPH_AUDIT_v2.95.71.md/.json`, `CHANGE_MANIFEST_v2.95.71.md`, `PACKAGE_VERIFICATION_v2.95.71.md` and `COMMAND_LOG_INDEX_v2.95.71.md`.
- **Acceptance boundary:** hosted GitHub Actions, live Pages deployment, installed-PWA cache/offline behavior and physical-device tests remain unverified. This is a locally verified source candidate, not production deployment acceptance.

## Previous release — v2.95.70

- **Sole predecessor FullSource:** `TOEIC_Dictionary_v2.95.69_FullSource.zip`; SHA-256 `4ec559a2117a1b1b38ef95d4a0d6955431b46e701cf208bd939bd38db232e853` (847 files; ZIP CRC verified). No older archive, alternate source or Patch was used as input.
- **One-way completion contract:** every shared assessment-result summary exposes exactly one explicit action, `Xác nhận & xem đáp án`. The post-completion return/recheck action, its event handler, practice/Foundation return helpers and obsolete saved-draft toast were removed. Draft data remains staged until the confirmation commit.
- **Foundation reliability:** Foundation progress is built as a separate next-state object and persisted before in-memory committed progress, pending state or answer review is advanced. A localStorage failure leaves the old progress, pending summary and draft choices intact so the existing confirmation handler can report the error and allow retry.
- **Regression coverage:** Node behavioral test covers one-action markup, absence of legacy return routes, Foundation write failure and successful persist-before-reveal. Focused suites also cover Learning Focus result reuse, deferred assessment commit, choice history and distractor quality.
- **Data protection:** no vocabulary IDs/headwords/relations, question IDs, choice IDs, answer keys, protected learning-bank JSON, Mock eligibility, IndexedDB schema or Foundation draft schema changed. No UI layout redesign or new backend/service was introduced.
- **Local verification:** Python 105/105 modules terminal (789 cases: 788 PASS, 0 FAIL, 1 accepted Git-metadata SKIP); Node 45/45 PASS. Data validator 1,141 IDs +0/-0, 0 errors/warnings; learning content 0 errors/warnings; repository integrity 409 inspected/0 errors/0 optional warnings; Part 1 assets 9/9; design tokens 0 new violations; release marker/app import/SW cache synchronization and design profile sync PASS.
- **Data comparison:** all 68 `data/` files retain the same paths; only `data/manifest.json` differs, with `version` `.69`→`.70`. All other data files are byte-identical. No learner IndexedDB migration, canonical vocabulary or question/choice/answer changes were made.
- **Reports:** `docs/reports/TEST_REPORT_TOEIC_Dictionary_v2.95.70.md`, `PYTHON_TEST_SHARDS_v2.95.70.md/.json`, `NODE_TEST_REPORT_v2.95.70.md`, `DATA_DIFF_v2.95.70.md`, `CHANGE_MANIFEST_v2.95.70.md`, `PACKAGE_VERIFICATION_v2.95.70.md` and `COMMAND_LOG_INDEX_v2.95.70.md`.
- **Acceptance boundary:** hosted GitHub Actions, live Pages deployment, installed-PWA cache/offline behavior and physical-device checks remain unverified. No Git push or production deployment is claimed.

## Previous release — v2.95.69

- **Sole predecessor FullSource:** `TOEIC_Dictionary_v2.95.68_FullSource.zip`; SHA-256 `2313f612e536c618b91fa1462611dffba7c9539f9e1a019a9b3ac4de79941c2a` (816 files; ZIP CRC verified). No older archive, alternate source or Patch was used as an input.
- **Batch 044:** 15 existing Related Glossary rows enriched only in `pos`, `definition_en`, `source`, `sourceUrls` and `sourceRelease`. All 567 term identities, Vietnamese meanings and relation arrays remain unchanged.
- **Glossary quality:** 567 rows; 142 flagged, down from 157. Missing definitions 92, placeholders 46, missing POS 138, missing provenance 48; duplicate normalized-term groups 0. Remaining rows stay in a review queue, not auto-applied.
- **Release cache coherence:** `tools/sync-version.py` now checks/updates cache-busting keys across `assets/js/app.js` and `sw.js`. The release has 17/17 app imports and 42/42 Service Worker URLs keyed to manifest `2.95.69`; corresponding regression tests cover discovery, apply and check.
- **Historical/test integrity:** earlier glossary snapshot tests reverse Batch 044 in chronology. The flashcard/Robot Buddy test expectations now require the active Learning Focus dialog to be reused, with a modal fallback only outside active focus; no UI/CSS redesign was made.
- **Python inventory:** 104/104 modules completed; 785 cases, 784 PASS, 0 FAIL, 1 accepted skip, 0 error/timeout/incomplete. One skip requires `.git` metadata unavailable in a FullSource ZIP; its other 19 cases passed. The aggregate joins disjoint completed module evidence; it is not represented as one uninterrupted invocation.
- **Node regression:** 44/44 scripts PASS. Data validator: 1,141 canonical records, IDs +0/-0, 0 new errors/warnings. Learning-content validation 0 errors/warnings; Part 1 assets 9/9; repository integrity 408 inspected/0 errors; version sync 18 standard markers plus 17 app imports + 42 SW cache keys; JavaScript syntax PASS.
- **Design tokens:** 0 new violations; 2,773 historical legacy warnings remain. **Word Family audit** remains read-only with review flags (90 missing targets, 1 POS mismatch, 72 Vietnamese sense-anchor mismatches, 10 non-reciprocal links); no graph repairs were auto-applied.
- **Data protection:** only `data/manifest.json` release marker and the 15 approved existing glossary metadata rows changed under `data/`. Canonical vocabulary IDs/headwords/relations, all protected learning-bank files, question/choice IDs, answer keys, eligibility and IndexedDB schema/records were not changed.
- **Reports:** see `docs/reports/TEST_REPORT_TOEIC_Dictionary_v2.95.69.md`, Python/Node reports, `DATA_DIFF_v2.95.69.md`, `WORD_FAMILY_GRAPH_AUDIT_v2.95.69.md`, `CHANGE_MANIFEST_v2.95.69.md`, package verification and command-log index.
- **Package evidence:** FullSource has 847 files. The Patch contains 31 added, 28 modified and 0 deleted paths; clean replay from the exact `.68` archive reproduces all 847 target files with 0 extra, 0 missing and 0 byte differences.
- **Acceptance boundary:** local source tests, validators and exact Patch replay are documented. Hosted GitHub Actions, live Pages deployment, installed-PWA cache/offline propagation and physical-device acceptance remain **UNVERIFIED**. This is a locally validated source candidate, not a production-deployment acceptance.

## Non-negotiable data boundaries

- The 193 Listening reserve questions and 87 Reading reserve questions remain excluded from Mock until independent approval.
- All canonical vocabulary IDs/headwords and TOEIC question/choice/answer-key identities remain protected. Batch 025's six Word Family links are the only recorded canonical relation additions in v2.95.67; v2.95.68 adds no data relation or question content.
- The v2.95.55 complete learner-data backup and guarded restore remains intact. Existing attempt-history records are read without migration.
- UI layout and navigation are frozen.

## Stage 2 progress

| Audit item | Status | Notes |
|---|---|---|
| 5. Full learner data export/import | Implemented in v2.95.55 | Full IndexedDB workspace + `toeic:` localStorage backup, integrity validation and guarded merge restore |
| 6. Listening reuse / trend integrity | Implemented in v2.95.56 | Listening trend requires two distinct question-ID forms; high overlap is disclosed; Reading remains independent |
| 7. Answer leakage / distractor overlap | Implemented in v2.95.57 | Read-only lexical/length triage; 6 review signals; no answer/content mutation |
| 8. Answer-position skew | Existing implementation verified | Historical controlled reorder certificates retain stable choice identity; 27 changes in v2.17.0 and 6 in v2.33.0 |
| 9. Evidence and difficulty | Structural triage implemented; independent review/calibration open | Source evidence + transparent complexity signals; no CEFR/ETS difficulty claims |
| 10. Learning outcome accuracy | Implemented in v2.95.58 | First-attempt and latest-attempt accuracy are reported separately from the same retained attempt history |

Stage 2: **6/6 workstreams implemented (100%)**; item 9 is structurally instrumented but independent review and psychometric calibration remain external acceptance gates, not marked complete.

## Non-negotiable data boundaries

- The 193 Listening reserve questions and 87 Reading reserve questions remain excluded from Mock until independent approval.
- Across v2.95.61–v2.95.66, no canonical vocabulary IDs/headwords/meanings/relations, question IDs/choices/answer keys, Mock eligibility, learner-history schema, or Robot Buddy access boundary changed. v2.95.66 modifies only runtime release-shell cache coherence, startup/DOM guards, CI test contracts, regression tests and release documentation; learner IndexedDB stores/schema and records are untouched.
- The v2.95.55 complete learner-data backup and guarded restore remains intact. Existing attempt-history records are read without migration.
- UI layout and navigation were not redesigned.

## Acceptance boundary — v2.95.66 historical

For v2.95.66, focused regression cases and all 43 Node scripts listed in the current test report pass. The 100-module Python shard excluding the heavy validator module is PASS: 727/727 collected test cases, with zero fail/skip/error. `test_validator.py` (44 methods) did not complete as a whole within the execution window: its first 21 tests completed PASS before the next test exceeded the window; the two new release-query validator cases pass separately (2/2), and the production data validator CLI passes. Therefore the overall 101-module Python inventory remains INCOMPLETE, not full-suite PASS. Hosted GitHub Actions and GitHub Pages deployment for v2.95.66, active-worker update acceptance, installed-PWA/offline propagation and physical iOS/iPadOS/Android behavior remain **UNVERIFIED**.

## Acceptance boundary — v2.95.68

- Source baseline: the uploaded `TOEIC_Dictionary_v2.95.67_FullSource(1).zip` (SHA-256 `1f262ac4d67d8d244facf397b9ea1d179c6a741f50e561b3d3e9805efef31754`) only.
- Assessment-result focus workflow: PASS; existing focus dialog reused and modal layer remains hidden; prior content and ARIA state restore; confirmation dispatch uses existing commit logic.
- JavaScript syntax and Service Worker syntax: PASS. Node regression scripts: 44/44 PASS. Python targeted regressions: Batch 025 5/5, Batch 036 6/6, Batch 037 7/7, Merge 038 8/8, single-overlay contract 3/3 PASS.
- Data validation: 1,141 canonical records, baseline ID +0/-0, 0 errors / 0 warnings; learning content 0 errors / 0 warnings; Part 1 assets 9/9; repository integrity 0 errors / 0 warnings; design-token audit 0 new violations.
- Full Python discovery was attempted but the process did not finish and yielded no final unittest summary. Overall Python inventory is INCOMPLETE, not full-suite PASS.
- No source data changes except the release marker in `data/manifest.json`; exact Patch replay and FullSource package verification are recorded in `PACKAGE_VERIFICATION_v2.95.68.md` after replay.
- Hosted GitHub Actions, live Pages deployment, installed-PWA/offline propagation and physical-device acceptance remain UNVERIFIED.

## Acceptance boundary — v2.95.67

- Source state: **candidate with focused local verification**. The full Python test inventory has not been completed for this release. Current discovery finds 102 Python test modules; 17 selected modules completed 161/161 cases PASS. Two additional targeted `test_validator.py` release-key cases pass separately. The full 44-method validator module did not complete in the available execution window, and the remaining full-suite inventory is not claimed as passed.
- Node regression: 43/43 scripts PASS. Data validator: 1,141 canonical records, 0 errors / 0 warnings, IDs +0/-0. Learning-content validator: 0 errors / 0 warnings. Part 1 assets 9/9. Version markers 18/18. JavaScript syntax and Python compileall PASS. Repository integrity: 407 references/data files, 0 errors / 0 optional warnings. Design-token audit: 0 new violations; 2,773 legacy warnings.
- Batch 025 adds six reciprocal word-family links and zero canonical headwords/IDs. No question/choice/answer-key data, Mock eligibility, learner IndexedDB schema/records, UI layout or Robot Buddy privacy boundary changed.
- GitHub-hosted Actions, Pages deployment, installed-PWA cache propagation and physical-device acceptance remain **UNVERIFIED**. The candidate has not been pushed to the live branch.

## Previous completed work

- v2.95.56: Listening Mock form-diversity gate. See `reports/MOCK_LISTENING_FORM_DIVERSITY_v2.95.56.md`.

- v2.95.55: full learner-data backup and guarded restore. See `docs/reports/LEARNER_DATA_BACKUP_v2.95.55.md` and `docs/reports/RELEASE_ACCEPTANCE_v2.95.55.md`.
- v2.95.54: Stage 1 independent audit remediation and release evidence.

## v2.95.59 — item complexity review queue (2026-11-24)

- Added read-only complexity triage for the full Listening/Reading question inventory. Observable signals include source length, prompt length, answer-option length spread, inference/purpose wording and multi-document indicators.
- Does not infer difficulty or CEFR, does not use learner response statistics, and does not modify question content or Mock eligibility.
- Reserve-pending items remain excluded from Mock. Independent review, pilot response data and psychometric calibration remain open.

## v2.95.66 — runtime shell coherence and CI regression hardening (2026-11-25)

- Exact baseline: `TOEIC_Dictionary_v2.95.65_FullSource.zip`; SHA-256 `a1b95e807e08052bfa599a08ff88bc3237ae086688557ce3ae77b78e814814fb`.
- Corrected the Batch 022 CI contract to validate the actual `unittest discover` command. The focused Batch 022 suite passes 9/9.
- Version-keyed the HTML manifest, stylesheets, app module, every local app import and data requests. Added a second `__shell` key so older active Service Workers do not normalize v2.95.66 resource URLs to old cache entries.
- Kept root navigation on the currently active worker's cached HTML while an updated worker is waiting for user approval, preventing a fresh HTML shell from being paired with old cache-first assets.
- Added the startup HTML/JavaScript release consistency guard, optional DOM binding for `#modalLayer`, a complete required listener-target contract test and service-worker mixed-release regression.
- Focused test results and the full Python-shard completion status are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.66.md` and `reports/PYTHON_TEST_SHARDS_v2.95.66.md`.
- No learning-bank/vocabulary content, IDs, answer keys, eligibility, learner storage or Robot Buddy privacy rules were changed.

## v2.95.65 — Batch 035 Cambridge history and single shared modal overlay (2026-11-25)

- Baseline: exact `TOEIC_Dictionary_v2.95.64_FullSource.zip`; SHA-256 `03ec4c80e88bc76e435cfc0782e933474be882a4f271318a23375a35e9242673`.
- Replaced the stale hosted-only `test_related_glossary_batch_035_cambridge.py` with a checked-in historical test that reverses later Batch 036–038 additions and reviewed correction operations before asserting the Batch 035 snapshot/hash. Both modules are selected by `test_related_glossary_batch_035*.py`; 10/10 tests pass locally.
- Removed `modalBackdrop`/`.modal-backdrop`; the modal panel layer is nested within the existing `learningFocusBackdrop`, which is the sole full-screen overlay. Modal-only and active-focus cases preserve their distinct close behavior without duplicating the dimming layer.
- Added overlay contract regression tests and an explicit GitHub Actions test step. Modal dismissal simulation and all Node regression scripts pass. Design-token audit reports zero new violations after documented selector identity reconciliation.
- No learning content or learner IndexedDB data/schema changed. Hosted Actions, Pages deployment and device testing remain unverified.

## v2.95.64 — GitHub commit-readiness and CI reliability (2026-11-25)

- Baseline: exact `TOEIC_Dictionary_v2.95.63_FullSource.zip`; SHA-256 `6d43a7f44e1cc84d6ad7f3ee9dae660cceb83c792668d0966ce1060f4aa9ea80`.
- Added read-only Git commit readiness checks for clean/staged status, path portability/case collisions, symlinks, file size, release artifacts, ignored output paths, LF/binary attributes and whitespace in only the current commit/staged diff (legacy historical trailing whitespace is not mass-edited).
- Pinned official GitHub Actions at verified full SHAs; added `fetch-depth: 2` for the commit-diff preflight and trigger paths for `.gitignore`/`.gitattributes`.
- Repository-integrity audit now recognizes default `unittest discover` `test*.py`; CI coverage detects duplicate module selectors and duplicate workflow step labels. Two duplicate test executions were removed; full tools syntax check now uses `compileall`.
- No learning data or UI/runtime changes. Focused commit-preflight tests are recorded; complete 97-module Python suite started but the container execution window expired after 19 modules had passed. The full suite is therefore **INCOMPLETE**, not PASS. GitHub-hosted Actions and real Windows/macOS clone/commit checks remain unverified.

## v2.95.63 — CI discovery and modal lifecycle remediation (2026-11-25)

- Exact source baseline: v2.95.62 FullSource SHA-256 `b9d56cd27d0d13c4c8781732ac72c17b526b2aa451fa1393c39fd30820260f96`; the older uploaded v2.95.60 archive was excluded.
- Fixed unittest discovery pattern for Batch 035 to `test_related_glossary_batch_035*.py`, covering `test_related_glossary_batch_035_cambridge.py` if present in the CI checkout. Added explicit regression coverage for wildcard semantics and complete Python/Node test inventory registration.
- Repaired safe modal dismissal for result, answer explanation and auto-advance wait states. The result modal keeps the three requested stats; X/Escape commits or saves pending state safely. Closing explanation leaves inline answer feedback; closing the wait cancels auto-next and preserves the current question. Transient overlay state is cleared and focus returns to a visible close control.
- Added `tools/tests/modal-dismissal-workflow.mjs` and registered it in GitHub Actions. No CSS redesign, data change, ID migration or IndexedDB schema change.
- Local Node regression suite: 43/43 PASS. Focused Python suites: 42 test cases PASS across 8 modules (CI coverage 4, repository integrity 1, PWA 3, responsive 8, learning surface 5, practice fallback 6, sync-version 12, source package 3). Syntax and repository/data validators PASS. Complete Python suite and remote/physical deployment checks remain unverified.

## v2.95.62 — Related Glossary Batch 043 (2026-11-25)

- Exact source baseline: v2.95.61 FullSource SHA-256 `63bb04e7f9bbb15fa76ff00ab833b392bf6d48e71ecafd8740b05c2ff1cb56b7`; the uploaded v2.95.60 archive was not used.
- Added paraphrased Cambridge Dictionary definitions/POS/provenance to 21 existing relation-target rows selected via existing vocabulary synonym/antonym anchors. Batch report and per-term ledger record source URLs, sense notes and the independent-review gate.
- Quality audit: 567 rows; 157 flagged (153 high, 2 medium, 2 low); 103 missing definitions, 50 placeholders, 153 missing POS, 52 missing provenance; zero duplicate groups. Relation coverage remains 556/804.
- Preserved all term identities, Vietnamese meanings and relation arrays. No canonical vocabulary or question/choice/answer-key data, learner data/IndexedDB, Mock eligibility, Robot Buddy boundary, UI or hosting architecture changed.
- Definitions use indexed dictionary entry excerpts reviewed 2026-11-25, paraphrased; direct page fetch status was not asserted. Independent editorial review remains pending.
- Local test/validator/package results are in v2.95.62 reports. Hosted CI, Pages, installed-PWA cache/offline and physical-device acceptance remain unverified.

## v2.95.61 — Related Glossary Batch 042 (2026-11-25)

- Development base: exact `TOEIC_Dictionary_v2.95.60_FullSource.zip`; SHA-256 `b4e5404b824991208d99babb3f471b45e9e27fded1d31327854ae3a15ce58838`.
- Added sourced English definitions/POS to 20 existing relation-target rows. Sixteen are Cambridge Dictionary paraphrases; four copy every existing sense definition verbatim from the exact canonical headword in v2.95.60.
- The guarded patch binds to `data/related-terms.json` SHA-256 `dbc233b11ab0b8f351092bb404fe2010f9e54091e2590c5765b68cc1b8d3f97e`. The provenance ledger records exact URLs, source method, POS, sense alignment and relation anchors.
- Quality audit: 567 rows; 178 flagged (174 high, 2 medium, 2 low); 111 missing definitions, 63 placeholders, 174 missing POS, 65 missing provenance; zero normalized duplicate groups.
- Preserved all existing term identities and Vietnamese meanings. No canonical vocabulary/relationship arrays, question/choice IDs, answer keys, Mock eligibility, learner records, IndexedDB schema, Robot Buddy privacy boundary, UI layout or hosting architecture changed.
- Cambridge direct retrieval returned HTTP 403 for some entries; indexed dictionary excerpts were reviewed. Independent editorial review remains pending.
- Local validation and exact package replay are recorded in the v2.95.61 reports; remote CI, Pages and physical devices remain unverified.

## v2.95.60 — consolidated IPA and Related Glossary quality queues (2026-11-24)

- Development base: exact `TOEIC_Dictionary_v2.95.59_FullSource.zip`; SHA-256 `b5dbb4e7c974814c8d59fc6bf653737f7208e7da2c2d49141078efff385d993c`.
- Added a deterministic missing-US-IPA review inventory from exact-headword CMUdict lookup. 79 records: 5 single-pronunciation candidates, 49 multi-variant cases requiring review, 25 with no exact dictionary key. CMUdict package version is recorded; ARPABET remains the evidence format. No IPA was converted or inserted.
- Added a Markdown renderer and regression tests for queue counts, variant display and the no-auto-apply boundary.
- Rebuilt Related Glossary quality and relation-frequency queues: 567 entries; 198 flagged (194 high, 2 medium, 2 low); 131 missing definitions; 63 placeholders; 190 missing POS; 65 missing provenance; 0 normalized duplicate groups.
- Candidate coverage audit: 567 glossary entries, 804 distinct referenced terms, 248 distinct terms / 249 reference occurrences not covered; no canonical candidate was auto-imported.
- The v2.95.59 non-calibrated complexity inventory remains part of the baseline: 582 questions; 280 reserve-pending (193 Listening, 87 Reading); all reserve remain excluded from Mock.
- No canonical vocabulary fields, IDs, headwords, relation arrays, question content/IDs/choices/answer keys, learner data, IndexedDB schema, Mock eligibility, UI layout or hosting architecture changed. This release adds reports/tooling/tests and synchronized release markers only.
- Full hosted Actions, Pages deployment, cache propagation and physical-device acceptance remain unverified.

## v2.95.67 — Word Family graph integrity and sourced reciprocal enrichment (2026-11-26)

- Baseline: exact `TOEIC_Dictionary_v2.95.66_FullSource.zip`; SHA-256 `30236500cfa2d8702a25cdca9c99f0eca58eaaa047928a6b12ce88b1b2a373c3`.
- Added six reciprocal, sense-matched `word_family` links across apologize/apology, subscribe/subscription and transport/transportation. Zero headwords or canonical IDs added; Vietnamese meanings are copied from target senses already present in the dictionary.
- Added a Cambridge-source ledger, dedicated family-link regression tests and a read-only graph audit for missing targets, POS mismatches, sense-anchor mismatches, duplicate/malformed links and non-reciprocity. Review flags are not automatically fixed.
- No learner progress, IndexedDB schema, question/choice/answer-key data, Mock eligibility, UI, Robot Buddy behavior or hosting architecture changed.
- Local evidence and known limits are in `docs/reports/*v2.95.67*`; remote Pages/Actions and physical-device checks remain unverified.
