## v2.96.5 UI/UX follow-up — shared topic/data components and tablet portrait, cache v61 (2026-12-07)

- Dictionary topic heading rows stretch across the card text column; word counts stay in a separate column and cannot overlap wrapped titles. The description remains below on desktop and is suppressed on narrow phones.
- Data Management source/read-only labels use the shared 11.5px metadata token; “Tạo bản cá nhân” uses the shared 12.5px compact-action token and a light #EDF4FC surface. Typography, radius and semantic fills now come from design-system.css.
- Tablet portrait has a final zero-offset CSS rule for the content shell; tablet landscape retains the 76px icon rail.
- Browser regression checks the true title/count intersection, full-width heading row, shared label/button styles, and the 320px and 700×900 responsive contracts.
- Service Worker UI cache: friendly-study-v61; app/data release remains v2.96.5. No vocabulary, learner data, IndexedDB schema, assessment identifiers, answer keys, scoring or study logic changed.

## v2.96.5 UI/UX follow-up — tablet header grid owner, cache v60 (2026-12-07)

- Tablet header tracks are centralized on the live responsive state; duplicate grid-track declarations were removed.
- Browser diagnostics include the actual tablet grid template and header action-container width.
- Service Worker UI cache: `friendly-study-v60`; app/data release remains `v2.96.5`.
- No vocabulary data, learner IndexedDB records/schema, question identifiers, answers, scoring, Mock eligibility or study flow changed.

## v2.96.5 UI/UX follow-up — topic count alignment, compact data controls and design roles, cache v59 (2026-12-07)

- Dictionary topic cards place the word count in the same heading row as the title; descriptive copy remains below on larger screens and is hidden on narrow phones to avoid crowding.
- Friendly Study design profile revision 3.1.0 adds `--ds-font-meta` (11.5px) and `--ds-font-action-compact` (12.5px), both honoring learner font scale.
- Data Management source/read-only badges use compact metadata typography. “Tạo bản cá nhân” uses a lighter secondary surface while retaining a 44px touch target on coarse pointers.
- Duplicate topic-card responsive overrides in `friendly-study.css` are consolidated into one breakpoint owner. Orientation state uses the same portrait media query as CSS.
- Browser regression covers the aligned count/title relationship, desktop/mobile data-action typography and portrait orientation.
- Service Worker UI cache: `friendly-study-v59`; app/data release remains `v2.96.5`.
- Vocabulary records/IDs, learner IndexedDB schema/data, question/choice IDs, answer keys, scoring, Mock eligibility and study flows were not changed.

## v2.96.5 UI/UX follow-up — Dictionary topic title typography, cache v58 (2026-12-07)

- Dictionary topic-card titles use `--ds-font-label` (13px at the default scale) rather than the shared 17–19px `--ds-font-card-title` token. The showcase section heading and other modules are unchanged; learner text scaling is preserved.
- Browser regression checks the measured topic-card title size and reads mobile grid columns from the CSS `repeat()` count, with a visible first-row geometry fallback.
- Service Worker UI cache: `friendly-study-v58`; app/data release remains `v2.96.5`.
- Vocabulary records/IDs, learner IndexedDB schema/data, question/choice IDs, answer keys, scoring, Mock eligibility and reserve flags were not changed.

## v2.96.5 UI/UX follow-up — single responsive topic-grid owner, cache v57 (2026-12-07)

- Consolidated Dictionary topic-grid column ownership into a final `≤1120px` rule: tablet/mobile use two columns and desktop keeps its established layout.
- On phones, topic cards use fixed square SVG icon wells; the trailing decorative arrow and secondary description are hidden while the title and word count remain.
- Responsive regression records the computed grid template and checks two columns, square icons and hidden indicators at 390px, 360px and 320px.
- Service Worker UI cache: `friendly-study-v57`; app/data release remains `v2.96.5`.
- Vocabulary/learner IndexedDB data, IDs, answer keys, scoring, Mock eligibility and reserve flags were not changed.

## v2.96.5 UI/UX follow-up — final mobile topic-grid cascade, cache v56 (2026-12-07)

- Explicitly enforce the compact two-column Dictionary topic grid after legacy narrow-screen rules, down to 320px; SVG icon wells remain fixed squares and trailing decorative indicators stay hidden.
- Responsive regression records the computed grid template and checks columns, icon dimensions and indicator visibility at 390px, 360px and 320px.
- Service Worker UI cache: `friendly-study-v56`; app/data release remains `v2.96.5`.
- No vocabulary IDs/data, learner IndexedDB schema/records, question/choice IDs, answer keys, scoring, Mock eligibility or reserve flags changed.

## v2.96.5 UI/UX follow-up — compact mobile topic cards, cache v55 (2026-12-07)

- Dictionary topic cards remain in a two-column mobile grid down to 320px; SVG icon wells are fixed squares (24–28px), trailing decorative arrows are hidden, and long secondary descriptions are hidden on phones.
- Browser regression checks topic grid columns, icon dimensions and indicator visibility at 390px, 360px and 320px.
- Service Worker UI cache: `friendly-study-v55`; app/data release remains `v2.96.5`.
- No vocabulary data/IDs, learner IndexedDB schema/records, question/choice IDs, answer keys, scoring, Mock eligibility or reserve flags changed.

## v2.96.5 UI/UX follow-up — mobile header simplification, cache v54 (2026-12-07)

- Mobile (≤640px) hides the redundant device/OS greeting card and gives the global search a flexible, usable width; the install action remains visible only when available.
- Tablet (641–1120px) gives the device panel a wider share than search; desktop retains balanced panels.
- Responsive browser regression covers mobile visibility, header grid tracks and minimum search/input width.
- Service Worker UI cache: `friendly-study-v54`; application/data release remains `v2.96.5`.
- No vocabulary data, learner IndexedDB schema/records, question/choice IDs, answer keys, scoring, Mock eligibility or reserve flags changed.

## v2.96.5 UI/UX consolidation follow-up — 2026-12-07

- Tablet navigation follows live viewport orientation. CSS owns sidebar/bottom-bar visibility and content offset: landscape 641–850px uses the 76px icon rail; portrait uses full-width content and the five-item bottom bar.
- Responsive topbar remains CSS-grid-owned; JavaScript exposes breakpoint/orientation state and clears stale inline geometry only.
- Current docs/design specification are synchronized to Friendly Study 3.0.0. Current UI cache generation is friendly-study-v53; application/data release remains v2.96.5.
- Full route/module audit, exact design tokens, file-retention decisions and verification limits are in docs/reports/UI_UX_FULL_AUDIT_2026-12-07_v2.96.5.md.
- Canonical data, learner IndexedDB v1, assessment IDs/keys/scoring, reserve/Mock eligibility and guarded patch ledgers were not changed.


# Current Version — TOEIC Dictionary v2.96.5

- Current candidate release: **v2.96.5 — Professional Vocabulary & Flashcard Topic Cards + Inline SVG Artwork + PWA Precache Reduction** on branch `candidate`.
- Current source: **v2.96.5**.
- Dictionary workspace refinement (candidate UI pass): desktop keeps a full-width 9-column × 3-row A–Z grid beneath the restored topic-card showcase, allowing the result list and topic area to use more vertical space. Tablet/mobile keep topic and letter selection in horizontally swipeable filter rails, with five-digit counts held on one line. Topic count badges are constrained to their text column, all detail modal corners are symmetrical, and data-management disclosure chevrons share one alignment. No canonical vocabulary, learner records, IndexedDB schema, practice content or Mock rules were changed. The vocabulary and learning-data baseline is carried forward unchanged from v2.96.0.
- Candidate UI follow-up: removed the redundant Home Buddy banner and Practice settings shortcut, moved Chỉ số học tập cá nhân to the top of Tiến độ học, aligned Flashcard navigation with the Vocabulary icon, and condensed Flashcard/Grammar/Reading/Listening descriptions. Mock approval/inventory diagnostics remain available to their existing calculations but are no longer displayed in the learner interface. The desktop Dictionary results and topic/A–Z panels now scale their minimum height with the viewport, avoiding a 680px minimum on short laptop screens; browser regression covers 1366×768 and 1366×700.
- Release package: `TOEIC_Dictionary_v2.96.5_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.5.md`.
- Runtime version markers: data/manifest.json, package.json, index.html, assets/js/app.js, assets/js/mock-engine.js and sw.js are synchronized to v2.96.5.
- Service Worker cache revision: `friendly-study-v53`; cache-busted app-shell, CSS and JS resources use `__release=2.96.5`.
- Topic artwork: Vocabulary (33 cards) and Flashcards (45 cards) use the local inline SVG sprite. The former topic raster-artwork directory is absent from the current tree and is not requested or precached; Listening Part 1 images and attribution remain unchanged.
- Topic-filter performance follow-up: the merged, alphabetically sorted vocabulary now builds one topic-to-word index shared by Dictionary and Flashcards. Dictionary topic clicks, all 45 Flashcard card counts, and Flashcard session selection now use indexed topic/group subsets instead of repeating full-library scans. Vocabulary IDs, topic assignments, result ordering, and the responsive grid are unchanged.
- Mobile Listening regression: the Learning Focus playback-speed selector has a 46px minimum height so Chromium's measured touch target remains above 44px at 125% text scale; its width and surrounding layout are unchanged.
- Candidate UI closure follow-up: Dictionary topic cards now render title, count and description as separate rows; responsive filter disclosure follows live 1121px changes; desktop/tablet word renderers are regression-checked across 900px; alphabet/chip typography uses shared caption tokens; desktop word-name targets are compact while coarse-pointer targets retain 48px; learner-facing source diagnostics are removed and counts use Vietnamese grouping. Mobile Mock places the question map after the questions and keeps it internally scrollable.
- Cross-module design-system pass: headings and body now use the same local system font stack; readable typography is restored to the canonical profile sizes (16px body, 14px supporting, 13px captions/labels, 15.5px buttons). The tablet/mobile topbar reserves explicit search, optional install, and device columns so the device panel does not collapse when Install is hidden. Unused topic-image assets and tracked Python bytecode are removed; canonical data, patch ledgers, tests, and IndexedDB remain unchanged.
- Candidate branch baseline for this UI pass: `1c8a61ced30c5f08994588941f7fdcd57d20e4df`. The current candidate includes this release's topic UI, accessibility/browser regression coverage, PWA precache adjustment and release-governance test maintenance.
- UI source/test snapshot reviewed and browser-tested: **4cfe15a0393feb0b12e99e3c3d59aac76c129930** (CSS viewport-height correction + regression coverage; release marker remains v2.96.5).
- Internal UI/UX source review: **COMPLETE** for the current UI scope; one short-height desktop sizing defect was corrected. Formal release acceptance remains **PENDING**.
- Candidate Validate run #657 ([47504363803](https://github.com/vuphuc1996/Toeic/actions/runs/47504363803)): **FAILED overall / UI regression PASS**. The browser regression passed, including 1366×768 and 1366×700. The sole failed step was **Vocabulary Batch 032** historical prefix-SHA reconstruction (C/S/T); no vocabulary data was modified in this UI pass.
- GitHub Pages run #640 ([47504363173](https://github.com/vuphuc1996/Toeic/actions/runs/47504363173)): **SUCCESS** — Jekyll build, artifact upload and deployment completed for source snapshot 4cfe15a.
- Installed-PWA / Offline Verified: **UNVERIFIED**; not inferred from local checks, CI, or Pages deployment.
- FullSource Package Accepted: **PENDING**; the registered zip has not been generated or independently checked.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**. Protected main baseline remains 256ca21461e78a7685bed773ddd622a64050e33a; no promotion is authorized.

## Vocabulary inventory — carried forward unchanged from v2.96.0

The following counts describe the v2.96.0 data snapshot carried by this UI-only release. This pass did not add, remove, or rewrite canonical vocabulary records.

- Canonical headwords: **1,573**, increased from **1,491** in v2.95.99, **1,441** in v2.95.98, and 1,434 in v2.95.97.
- Batches 037–040 promote **82** source-verified TOEIC/finance/accounting/taxation entries (61 nouns, 15 adjectives, 4 verbs, 2 adverbs), append-only, with 82/82 exact Cambridge US IPA populated (`insurer-n` `FD001` collocation corrected to `commercial insurer`).
- Related Glossary Batch 049 fixes the two flagged short definitions (`annually`, `directive`) and adds **30** Cambridge-verified relation targets; glossary total **601**, exact related-target join **590/804 (73.38%)**, 214 unique targets / 215 references uncovered (`0` canonical candidates), and **0** automated quality flags (**601/601 clean**).
- Editorial Quality Remediation: `patches/v2.96.0/batch-001-editorial-quality-remediation.json` resolved 4 clean `P2` defects (`DEF_POS_NONVERB_INFINITIVE: 3 → 0`, `WF_INVALID_POS: 1 → 0`).
- CEFR editorial estimates for Batches 037–040: B1 +13, B2 +43, C1 +26. These are not official CEFR certifications.
- Current CEFR inventory: A1 61; A2 246; B1 408; B2 646; C1 212 (total 1,573).
- Current US IPA populated: **1,443 / 1,573 (91.74%)**; blank review backlog: **130 (8.26%)**.
- Exclusive blank-IPA classification re-verified in IPA-015: 107 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized = 130 (historical milestone before IPA-008/009 was 182).

## Learning and assessment inventory — carried forward unchanged from v2.96.0

- Foundation and guided pathway stage presence: **6/6**.
- Listening inventory: 311 raw questions; 102 mock-approved; 196 reserve-pending independent review; 298 potentially available after all reserve approvals; 13 practice-only Part 4 items remain excluded from Mock.
- Reading: 200 mock-approved questions; 87 Part 7 reserve questions; separate Part 5 review-only pool: 80 questions.
- These counts retain existing eligibility rules. No Listening/Reading/Grammar question, choice ID, answer key, scoring formula, Mock eligibility flag or reserve status was changed in v2.96.5.

## Candidate change and verification record

- v2.96.5 topic UI update: replaces the Vocabulary horizontal image rail with a responsive 4/3/2/1-column grid and adds live per-topic counts; unifies the Flashcard topic thumbnails with the same 45-card SVG system.
- v2.96.5 PWA update: removes 24 legacy topic-image URLs from both Service Worker `OPTIONAL` and `APP_SHELL` precache lists. Original topic image files are retained; listening assets are unchanged.
- v2.96.5 regression coverage: responsive breakpoints/no-overflow, topic card counts, SVG-symbol resolution, selection state, no topic-image requests, PWA precache policy, and release marker coherence.
- v2.96.5 does not change IndexedDB v1 schema, learner records, vocabulary canonical IDs/headwords, practice content IDs/answer keys, Mock eligibility/reserve logic, or backend architecture.

- IPA-015 re-audit report: docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md.
- Missing US IPA report: docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md.
- Glossary Batch 049 review: docs/reports/RELATED_GLOSSARY_BATCH_049_v2.96.0.md.
- Change manifest: docs/reports/CHANGE_MANIFEST_v2.96.0.md.
- Candidate QA acceptance: docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.96.0.md.
- Predecessor v2.95.99 Validate 47090996162 / Pages 47090994647 (`7907c65d5ebb7d90138c65f420aade6a5c7bb70a`) and historical v2.95.87 Validate 46348913430 / Pages 46348913087 (`9a469e8b35fe50aac8c23a41640fb7d2741cd095`) are historical only.
- Installed browser, screen-reader (VoiceOver, TalkBack, NVDA), physical device (iOS Safari, Android WebView) and offline/reconnect testing remains UNVERIFIED.
- The application remains GitHub Pages-only, with local IndexedDB v1 learner storage. No Cloudflare, backend, server-side learner records or hosted AI was introduced.

## Branch governance

- Development branch: candidate. The v2.96.0 data snapshot and v2.96.5 UI/PWA changes remain candidate-only.
- Protected production comparison: main at 256ca21461e78a7685bed773ddd622a64050e33a.
- Candidate is not promoted. Production Deployment Accepted on main remains NOT ACCEPTED.

- Candidate UI polish: desktop retains CEFR, part-of-speech and source filters while hiding the tablet/mobile filter summary and topic/letter rails; tablet/iPad/mobile retain swipeable filters. Topic counts follow their titles, SVG disclosure icons replace text arrows, Flashcards and Vocabulary share the book icon, and the personal learning index leads the Progress page. Practice and learning-library pages use balanced panels and concise descriptions; Mock inventory/readiness diagnostics are hidden from learners. Flashcard and Mock Part result cards use green (all correct), amber (mixed) and red (all incorrect) states. Vocabulary and Data Management typography share the design-system scale. No vocabulary content, learner data, IndexedDB schema or Mock eligibility rules were changed.
- Dashboard/learning surface refresh: replaces GitHub baseline/hidden/version diagnostics with the effective vocabulary total, topic total and per-level A1–C1 word/topic counts; removes the duplicate Home personal-index note; places the Part priority strip above Listening; condenses Progress/Foundation helper text; compacts recall cards and localizes criterion labels; gives the Foundation summary and Practice extra-modes controls a visible but restrained click affordance; synchronizes the Flashcard All icon with Vocabulary; removes the repeated Settings application-information card; and balances the device greeting/search header across desktop, tablet and mobile. Data records, learner history, question IDs, IndexedDB schema and Mock rules are unchanged. Learning Focus action controls retain a 44px minimum height at enlarged text scales. A short-height desktop regression now checks that Dictionary panel min/max heights remain compatible at 1366×768 and 1366×700. Learning Focus uses a 48px CSS minimum for its action controls so browser scaling still leaves at least 44px of measured touch area. Startup failure recovery retains its legacy conditional status hook for test compatibility; the learner-facing status element is intentionally absent from Home.
