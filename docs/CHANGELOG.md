## v2.96.6 iOS Safari touch and Robot Buddy settings follow-up (2026-12-10)

- iOS Safari app-shell height now uses the layout viewport rather than visualViewport height, preventing browser-chrome animation from changing the app's fixed-shell geometry and touch coordinates.
- Header remains a non-shrinking flex item; the page stack owns vertical scrolling; bottom navigation is fixed to the visual screen edge with safe-area padding on iOS.
- Robot Buddy setting clicks run in capture phase and stop bubbling into panel wake handlers. Both toggles derive their next value from persisted settings, then update localStorage and aria state; muting also clears pending reminder timers.
- Robot settings popover has an explicit positioned hit area and 48px touch targets.
- Service Worker UI cache: friendly-study-v89. Application/data release remains v2.96.6; learner data and fixed 10-word Flashcard contract are unchanged.

## v2.96.6 UI/UX follow-up — session cancellation, responsive cards and input focus (2026-12-10)

- Practice-session writes and cancellation deletes are serialized; cancelling removes the resumable session without saving a dismissal marker or allowing an earlier write to recreate it.
- Flashcard journey cards use a responsive two-column/one-column layout with wrapped, clamped copy; dictionary topic cards have safe scroll insets and a smaller, consistent type scale.
- Form controls no longer receive the heavy 3px focus ring; shared design tokens remain the source for text sizes, while buttons and links retain keyboard focus indicators.
- Browser zoom is locked through viewport metadata, touch gestures, Ctrl/Cmd shortcuts and Ctrl/Cmd-wheel. Mobile top chrome is forced to a solid white surface without backdrop blur or gradients.
- Service Worker UI cache: friendly-study-v87. Application/data release remains v2.96.6; vocabulary, learner progress, IndexedDB schema and the fixed 10-word Flashcard rule are unchanged.

## v2.96.6 UI/UX follow-up — responsive shell, Toast lifecycle and cache v85 (2026-12-09)

- Responsive header grid no longer reserves an empty install-action track; phone/tablet navigation ownership remains in the dedicated responsive stylesheets.
- Toast actions are deduplicated by key, and background resumable/ephemeral notices are cleared safely when an overlay or Robot Buddy is opened.
- Browser regression now evaluates responsive header failures after the viewport sweep; browser and mobile suites passed on the 2026-12-09 candidate run.
- Service Worker UI cache advances to friendly-study-v85 so the updated UI assets and orientation-neutral manifest are not served from the prior cache. The offline smoke test derives its expected cache name from sw.js to prevent stale hardcoded revisions.
- The installed PWA manifest now declares `orientation: any`, allowing portrait and landscape layouts on supporting platforms; a PWA readiness test protects this requirement.
- Application/data release remains v2.96.6. No vocabulary/question IDs, answer keys, scoring, Mock eligibility, IndexedDB schema or learner progress were changed.

## v2.96.6 focused data-integrity, CEFR and responsive regression — cache v78 (2026-12-08)

- Part 5 learning-module assignment now fails closed: an empty or invalid question bank throws before it can be assigned or marked READY; the existing per-module ERROR/retry path remains in place.
- Vocabulary normalization preserves sense-level CEFR independently from word-level classification. Canonical A–Z records require valid A1–C1 values at both levels; optional personal records can omit CEFR. Legacy personal override signatures exclude sense-level CEFR so adding the metadata does not make existing learner edits stale.
- The Dictionary CEFR filter exposes C1 and matches either word-level or sense-level classification. Aggregate inventory totals remain record-level and are not inflated by sense counts.
- Flashcard preview explains topic words and whole-library top-ups. New sessions remain fixed at ten; the action is disabled only if the full distinct inventory cannot provide ten words. Preview planning is read-only.
- Selected topic/filter/alphabet states change surface and border without forcing heavier font weights. Mobile regression compares selected typography with idle state; header regression collects actual geometry failures.
- The 10.000 alphabet regression measures the text range and its containing button. CI adds focused full-data/CEFR/Part 5/Flashcard contracts and a separate Service Worker precache/offline smoke test. Playwright remains CI-only.
- Application/data release: v2.96.6. Service Worker UI cache: friendly-study-v78. Vocabulary shards, releaseRepairProfiles, question/answer IDs, scoring, Mock eligibility, IndexedDB schema and learner progress remain unchanged.

## Fixed 10-word Micro-Learning contract and Flashcard refinement — cache generation v65 (2026-12-07)

- Flashcard sessions are now fixed at exactly 10 unique words. The learner-facing 5/10/15 selector, its state variable, event handler, optional session-size parameter and stale result labels have been removed; the topic view shows one clear “10 từ / phiên” contract.
- Every entry path uses one session initializer. Review-wrong sessions retain the wrong words and fill the remainder to 10; a topic with fewer than 10 terms is transparently supplemented from the indexed whole-library pool. The next batch excludes the just-completed words so the same items are not immediately repeated.
- Selection now preserves meaningful priority: overdue words first, then weak/lapsed words, then never-seen words, then the remaining inventory. Randomization is limited to tie-breaking within equal priority rather than shuffling away the ranking.
- The daily goal remains based on unique flashProgress.lastSeen records for the local day. Those timestamps are committed only after the full 10-card review has been viewed; the quiz remains a reinforcement step. Progress is persisted before the quiz is shown and the accessible progressbar value text is refreshed.
- Refined the Flashcard welcome panel, daily goal meter, topic-card hierarchy, fixed-session indicator, session header and responsive wrapping using the existing Friendly Study tokens. The topic discovery section is rendered once; no new imagery or external font/CDN dependency is introduced.
- Added fixed-10 contract and browser regression checks for absent size controls, exact session header/progress, responsive topic layout, short-topic fallback, review completion, next-batch exclusions and priority ordering. The fixed-10 test now runs immediately after Chromium UI regression, before the historical data suites.
- Reconciled the historical Batch 033 regression with the four approved append-only batches 037–040 while preserving its original 1,491-ID baseline and shard-prefix checks. The test now verifies that current records are precisely the protected baseline plus manifest-registered release additions.
- App/data release remains v2.96.5; Service Worker UI cache advances to friendly-study-v65. No vocabulary content, canonical IDs, IndexedDB schema/records, question/choice IDs, answer keys, scoring or Mock eligibility are changed. Physical iOS/iPadOS/Android and screen-reader acceptance remain separate checks.

## Product UX reform — adaptive home, removable filters and mobile reachability — cache generation v64 (2026-12-07)

- Dashboard now leads with one state-aware action derived from existing local learning state: pending Mock result, active Mock session, unfinished practice feedback, due vocabulary review, then new vocabulary discovery. The action is refreshed after restoring IndexedDB/Mock state and after local practice statistics update.
- Flashcard micro-learning pilot adds 5/10/15-word session lengths and a 10-word daily-goal bar derived from the existing per-word `lastSeen` timestamps. The continue action preserves the selected session size; the existing priority ranking and flashcard recall update algorithm remain unchanged; no false consecutive-day streak is inferred.
- Library inventory and CEFR distribution moved into a native disclosure so learning actions have visual priority while all existing metric IDs and source calculations remain intact.
- Dictionary active filters now render as removable chips (topic, letter, POS, CEFR and source) with a live condition count and one-tap clear-all. Search, filtering predicates, topic index and vocabulary records are unchanged.
- Mobile navigation preserves the existing five-item Bottom Navigation and menu sheets; the UI pass strengthens thumb-sized hit areas and safe-area spacing. Existing Desktop two-column dictionary and Mobile card list remain in place.
- Reminder settings now state clearly that the local scheduler is checked while the app is active and does not promise exact-time delivery after the browser/app is closed. No Push service, backend, IndexedDB schema or new permission flow was introduced.
- Source mapping: `index.html` owns dashboard/disclosure and filter-chip hosts; `assets/js/app.js` derives recommendations from existing `state` and renders removable filters; `assets/css/friendly-study.css` owns responsive composition and touch affordances; `sw.js` advances only `UI_CACHE_REVISION`.
- Guardrails: app/data release stays v2.96.5; no vocabulary JSON, canonical IDs, IndexedDB stores/schema, spaced-repetition intervals, answer keys, scoring, Mock eligibility or learner records changed. Physical iOS/Android device validation remains a manual acceptance gate.

## Dictionary + Data Management typography cascade correction — cache generation v63 (2026-12-07)

- The 1,573-word total remains aligned beside “Tất cả từ vựng”; its explanatory copy stays on the following line. All 33 topic cards keep the same dedicated title/count row and subordinate description.
- Fixed a cascade defect in the shared button rules: `.row-action` had been grouped with ordinary buttons under the 15.5px `--ds-font-button !important` rule. It now resolves to the dedicated 12.5px `--ds-font-action-compact` role at 1x and continues to respect the learner's text scale.
- “GỐC · CHỈ ĐỌC” and source badges remain on the 11.5px shared metadata role. “Tạo bản cá nhân” retains the light #EDF4FC secondary surface, compact label and pointer-aware hit target.
- Tightened the Chromium regression to require 12.5px (±0.2px) after resetting the real Settings scale to 1x; its existing phone/tablet checks verify that the same token is retained on mobile.
- CSS ownership: design-profile.json defines values; design-system.css owns shared typography and reusable component treatment; friendly-study.css owns feature composition/responsive geometry; legacy app.css migration remains phased and audited, not blanket-replaced.
- Exact-SHA workflow #47778832518 passed Chromium UI/UX regression and data tests through `patch_related_terms`; it later stopped at the stale historical `test_vocabulary_batch_033.py` baseline (1,491 expected versus 1,573 current manifest). No vocabulary records or data files were changed by this UI batch.
- Service Worker UI cache advanced to friendly-study-v63; app/data release stays v2.96.5. No vocabulary records, IDs, learner data, IndexedDB schema, question/choice identifiers, answer keys, scoring, Mock eligibility or study flow changed.

## Dictionary and data badges on shared typography — cache generation v62 (2026-12-07)

- “Tất cả từ vựng” and its total word count sit on one full-width heading row, with the description on the next line. The same title/count alignment is applied consistently across all 33 topic cards, and the title can wrap without overlapping the numeric chip.
- “GỐC · CHỈ ĐỌC”, source badges and “Tạo bản cá nhân” inherit shared design-system roles rather than module-specific microtype. The create action uses the shared 12.5px compact-action token at 1x and retains learner-controlled 1.125x/1.25x text scaling, with a quiet #EDF4FC secondary surface.
- Removed legacy typography from app.css source/read-only labels and fixed-size font declarations from dense Dictionary source/CEFR/POS/topic chips. design-system.css owns their semantic text scale; feature CSS retains only layout, wrapping, padding and other card-specific geometry.
- Regression now resets font scale through the actual learner Settings control before testing baseline Data Management typography. Existing responsive/header tests wait for a completed browser paint before measuring, and 320px topic-count overlap remains covered.
- Service Worker UI cache advanced to friendly-study-v62; app/data release remains v2.96.5. No vocabulary records/IDs, IndexedDB schema/data, question/choice IDs, answer keys, scoring, Mock eligibility or study flow were modified.

## Dictionary/data-management component consolidation — cache generation v61 (2026-12-07)

- Vocabulary topic cards now use a full-width title/count heading row with a separate description line. At narrow widths, titles can wrap naturally while counts remain in their own column; regression checks use actual 2D rectangle overlap and verify the heading row stretches across the card text area.
- Data Management no longer overrides shared metadata/action typography with local 9–10px declarations. “GỐC · CHỈ ĐỌC” and source badges use the 11.5px scaled metadata role; “Tạo bản cá nhân” uses the 12.5px scaled compact-action role, a subtle #EDF4FC surface and pointer-aware target sizing.
- Shared badge, quiet-status, compact row-action and topic-heading styles are now owned by design-system.css. friendly-study.css keeps page-specific spacing/geometry and responsive behavior instead of re-defining component typography, borders and fills.
- Reinforced iPad/tablet portrait content offset at the final responsive cascade so the main area is flush with the viewport when the bottom navigation is active; tablet landscape retains its 76px icon rail.
- Added browser and Python regression coverage for heading width/overlap, metadata/action tokens, the quiet action surface and the final tablet portrait rule.
- Service Worker UI cache advanced to friendly-study-v61; app/data release remains v2.96.5. Vocabulary, learner IndexedDB, assessment IDs/answers/scoring, Mock eligibility and study flows were not modified.

## Responsive header grid consolidation — cache generation v60 (2026-12-07)

- Tablet header columns now have one owner keyed to the live `data-responsive-header-layout="tablet"` state. Older duplicated tablet grid-track declarations were removed; search remains usable and the device context receives the wider track.
- Browser diagnostics now include the resolved tablet grid template and action-container width so future failures identify the actual CSS layout instead of reporting only equal child widths.
- Service Worker UI cache advanced to `friendly-study-v60`; app/data release remains `v2.96.5`. Learning data and runtime contracts remain unchanged.

## Dictionary card count alignment and unified data-action typography — cache generation v59 (2026-12-07)

- Every Dictionary topic card now aligns its word count on the same heading row as its title; the explanatory description stays below on larger screens and is intentionally hidden in compact phone cards to protect readable density.
- Added canonical `--ds-font-meta` (11.5px) and `--ds-font-action-compact` (12.5px) roles to Friendly Study 3.1.0. Topic counts, source/read-only badges and compact row actions consume these shared roles and continue to scale with the learner's text preference.
- `Tạo bản cá nhân` now uses a quiet light-tint secondary surface; touch devices retain a 44px minimum action height.
- Consolidated the repeated Dictionary mobile topic-card override blocks into one responsive owner. Tablet/mobile keep two columns down to 320px; feature-specific differences are limited to geometry and icon treatment.
- Responsive orientation state now comes from the same `matchMedia('(orientation:portrait)')` source as CSS. Browser tests cover title/count layout, compact data typography and viewport orientation.
- Service Worker UI cache advanced to `friendly-study-v59`; app/data release remains `v2.96.5`. Vocabulary records/IDs, learner IndexedDB schema/data, question/choice IDs, answer keys, scoring, Mock eligibility and learning flows were not changed.

## Dictionary topic typography correction — cache generation v58 (2026-12-07)

- Reduced per-topic card titles from the general 17–19px `card-title` token to the 13px `label` token at the default scale, retaining learner-controlled font scaling. The section heading and typography in other modules are unchanged.
- Browser regression asserts the measured topic title size and reads the explicit column count from CSS `repeat()` (with visible first-row geometry as a fallback), avoiding whitespace-based parsing of the CSS expression.
- Service Worker UI cache advanced to `friendly-study-v58`; app/data release remains `v2.96.5`. Vocabulary, learner IndexedDB and assessment data contracts are unchanged.

## Single responsive topic-grid owner — cache generation v57 (2026-12-07)

- Consolidated Dictionary topic-grid column ownership into one final `≤1120px` rule: tablet/mobile use two columns, while desktop keeps its existing layout.
- Phone-only card rules fix square SVG icon wells, hide the decorative arrow and secondary description, and preserve the topic name and word count.
- Browser regression records the computed template and checks the mobile two-column grid, icon geometry and indicator visibility.
- Service Worker UI cache advanced to `friendly-study-v57`; application/data release remains `v2.96.5` and learner/data/assessment contracts remain unchanged.

## Final mobile topic-grid cascade correction — cache generation v56 (2026-12-07)

- A legacy narrow-screen Dictionary rule was overriding the earlier compact topic-card grid. The final mobile override now explicitly enforces two columns after the legacy cascade, with fixed square SVG icon wells and no decorative trailing indicator.
- Browser regression captures the computed mobile grid template for diagnosis and asserts two columns, square icons and hidden indicators at 390px, 360px and 320px.
- Service Worker UI cache advanced to `friendly-study-v56`; application/data release remains `v2.96.5`. Vocabulary and learner/assessment data contracts remain unchanged.

## Mobile topic-card compaction — cache generation v55 (2026-12-07)

- Dictionary topic cards now remain a compact two-column grid down to 320px; icon containers are fixed square, redundant trailing arrows are hidden, and secondary descriptions are removed from small-screen cards while topic names and counts remain.
- Responsive browser regression checks the two-column topic grid, icon sizing and hidden decorative arrows at 390px, 360px and 320px.
- Service Worker UI cache advanced to `friendly-study-v55`; application/data release remains `v2.96.5`. Vocabulary records, IDs, learner IndexedDB, questions, answer keys, scoring and Mock eligibility are unchanged.

## Mobile header simplification — cache generation v54 (2026-12-07)

- Mobile (≤640px) now removes the redundant device/OS greeting card, gives the global search a usable flexible width, and keeps only the optional install action beside it.
- Tablet (641–1120px) gives the device identity panel more room than search; desktop keeps balanced search and device panels.
- Browser regression now checks mobile header track count, greeting visibility, and a minimum usable search/input width.
- Service Worker UI cache advanced to `friendly-study-v54`; application/data release remains `v2.96.5`. Vocabulary, IndexedDB learner data/schema, question/choice IDs, answer keys, scoring and Mock eligibility are unchanged.

- Long Reading page summary now wraps naturally instead of being clipped to one line.
- Service Worker UI cache advanced from `friendly-study-v52` to `friendly-study-v53` to deliver the updated CSS.
- Application/data release remains `v2.96.5`; no vocabulary, questions, learner data, answer keys or Mock rules changed.

## UI responsive maintenance — cache generation v52 (2026-12-07)

- Increased the Service Worker UI cache revision from `friendly-study-v51` to `friendly-study-v52` so installed clients request the latest tablet portrait CSS and UI preview generation.
- Application/data release remains `v2.96.5`; canonical vocabulary, questions, learner IndexedDB, answer keys, Mock eligibility and source evidence remain unchanged.

## v2.96.5 — UI/UX consolidation and documentation accuracy follow-up (2026-12-07)

- Corrected tablet orientation navigation: 641–850px landscape retains the 76px icon rail; portrait uses full-width content and the five-item bottom bar.
- CSS owns responsive layout geometry. JavaScript exposes live viewport orientation and clears stale inline header layout properties.
- Added exact browser regression checks for 700×320 landscape and 700×900 portrait, including navigation visibility and main-content offset.
- Advanced Service Worker UI cache generation to friendly-study-v51; application/data version remains v2.96.5.
- Updated project/design documentation to Friendly Study 3.0.0 and recorded a full module/viewport audit and file-retention assessment.
- No canonical vocabulary, IndexedDB v1, question/choice IDs, answer keys, scoring, Mock eligibility or reserve flags were changed. Historical reports, patches and active test sources remain retained.


## v2.96.5 — Comprehensive UI/UX Refinement, Responsive Workspace, Topic SVG Artwork & PWA Sync (2026-12-06)

- **UI/UX & Responsive Workspace:** Refined dictionary workspace layout across viewports (9-col desktop A–Z grid, swipeable mobile/tablet filter rails), synchronized topic artwork with inline SVG sprite, balanced device greeting header, condensed progress/learning descriptions, and preserved >=44px touch targets under font scaling.
- **PWA & Cache Synchronization:** Synchronized release markers to v2.96.5 with Service Worker cache revision `friendly-study-v48`, pruned unreferenced legacy topic images from precache, and preserved offline resilience.
- **Regression Hardening:** Updated test suites, verified Batch 032 prefix SHA reconstruction with editorial remediation reversal, and preserved canonical learning invariants.

## v2.96.0 — UI/UX Hardening, Batches 037–040 (+82 words), Editorial Remediation & Glossary Batch 049 (2026-12-04)

- **UI/UX Hardening:** Enforced >=44px touch targets, clear focus-visible rings on visually hidden toggles, color-independent markers, Learning Focus & Mock header wrapping, `scroll-padding-bottom`, and `@media (forced-colors: active)` in `assets/css/friendly-study.css`; strengthened `uiux-browser-regression.mjs` and `uiux-accessibility-regression.mjs` with live font-scale card wrapping checks and resize wait stabilization.
- **US IPA Re-Audit (IPA-015):** Live-audited all 130 remaining blank `phonetic.us` entries against Cambridge Dictionary (`docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md`); applied `0` changes, confirming all 130 blanks remain unambiguously excluded across 107 multi-word compounds + 5 multi-POS divergent + 4 competing US variants + 14 policy-locked/specialized.
- **Vocabulary Expansion (Batches 037–040):** Promoted all **82** pre-audited TOEIC/finance/accounting/taxation headwords (61 nouns, 15 adjectives, 4 verbs, 2 adverbs; 82/82 US IPA populated) append-only into canonical A–Z shards (`1,491 → 1,573`), fixed `insurer-n` collocation (`insurance company → commercial insurer`), updated `data/manifest.json` (CEFR `A1:61 / A2:246 / B1:408 / B2:646 / C1:212`) and `tools/baseline-ids.json` (1,573 IDs). Canonical US IPA coverage rises from **91.28% (1,361/1,491)** to **91.74% (1,443/1,573)**.
- **Vocabulary Editorial Remediation:** Applied 4 guarded `P2` quality fixes via `patches/v2.96.0/batch-001-editorial-quality-remediation.json` (`temporary-adj` `word_family[1].pos` fixed to `'n'`; `considerably-adv`, `substantially-adv`, `sufficiently-adv` definitions rephrased without leading `'to '`), reducing `DEF_POS_NONVERB_INFINITIVE` (`3 → 0`) and `WF_INVALID_POS` (`1 → 0`).
- **Related Glossary Batch 049 & Short-Definition Fixes:** Resolved both flagged short definitions (`annually`, `directive`) via `patches-related-terms/v2.96.0/glossary-corrections-049.json` and added **30** Cambridge-verified relation targets (`571 → 601` entries, `590/804` exact joins = `73.38%`, **0** automated flags).
- **Runtime & PWA Sync:** Synchronized `v2.96.0` across app shell, manifest, docs, and Service Worker (`UI_CACHE_REVISION = 'friendly-study-v24'`), and refreshed all 44 runtime JSON Git blob SHA-1 fingerprints. Protected `main` remains untouched.

## v2.95.99 — Batch 036 canonical vocabulary, Glossary Batch 048 & QA hardening (2026-12-03)

- Added **50** source-verified canonical TOEIC/business headwords in Batch 036 (`addendum` through `wholesaler`: 35 nouns, 14 verbs, 1 adjective), increasing the canonical vocabulary from 1,441 to **1,491** (+50).
- Every Batch 036 addition carries exact Cambridge Dictionary headword/POS verification, explicit US IPA (`50/50`), bilingual Vietnamese/English examples, and three collocations (`docs/reports/VOCABULARY_BATCH_036_SOURCE_VERIFICATION_v2.95.99.md`).
- Canonical US IPA coverage rises from 1,311 / 1,441 (90.98%) to **1,361 / 1,491 (91.28%)**; the curated missing-US-IPA backlog remains cleanly unchanged at **130**.
- Preserved append-only prefixes across all 16 touched vocabulary shards, refreshed all 44 manifest SHA-1 integrity fingerprints, updated `tools/baseline-ids.json` (1,491 IDs), and updated all 14 migration repair profiles in `data/manifest.json`.
- Added Related Glossary Batch 048: four exact canonical-sense rows (`conversion`, `jeopardize`, `prohibit`, `purchasing`); glossary now has **571** entries, **560/804** exact joins and **244** uncovered unique targets. All four records carry canonical-sense provenance and relation-context review.
- Advanced the Service Worker cache revision to `friendly-study-v23` and refreshed the manifest Git blob fingerprint for `data/related-terms.json` so installed clients request the modified runtime glossary.
- Staged ten additional TOEIC vocabulary candidates in `staging/vocabulary/batch-037-candidate.json`; all ten have Cambridge US IPA evidence, POS/CEFR provenance, bilingual examples and three collocation candidates. They remain outside canonical A–Z runtime data pending separate v2.96.0 acceptance.
- Synchronized active release version markers to **v2.95.99**. Protected `main` remains untouched.

## Candidate QA follow-up v2.95.98 — IPA-012 exact compound-headword US pronunciations (2026-12-03)

- Applied six Cambridge-source-backed US IPA values to exact existing noun headwords: balance sheet, employment agency, job description, loading bay, service charge and working capital.
- Only six previously blank `phonetic.us` paths changed, guarded by canonical ID, exact headword, POS, CEFR estimate and blank old value. Source report: `docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md`; guarded ledger: `patches/v2.95.98/batch-003-us-ipa-application.json`.
- US IPA coverage increases from 1,292/1,441 (89.66%) to **1,298/1,441 (90.08%)**; blank backlog decreases from 149 to **143**. Current exclusive classification: 120 multi-word compounds + 5 multi-POS divergent + 4 competing US variants + 14 policy-locked/specialized.
- Updated B/E/J/L/S/W shard integrity fingerprints in `data/manifest.json`; advanced the Service Worker cache revision from `friendly-study-v20` to `friendly-study-v21` so installed clients refresh the changed vocabulary shards. App/data release remains v2.95.98.
- No canonical identities, definitions, Vietnamese meanings, examples, collocations, topics, relations, IndexedDB v1, learner data, assessment IDs/keys/scoring or Mock eligibility changed. Exact-HEAD CI, Pages, browser and installed-PWA/offline verification remain separate gates.

## Candidate QA follow-up v2.95.98 — IPA-011 exact compound-headword US pronunciations (2026-12-03)

- Applied fourteen Cambridge-source-backed US IPA values to exact existing noun headwords: direct deposit, exit interview, expense account, fire drill, focus group, market share, maternity leave, pay raise, petty cash, power outage, sick leave, smoke detector, time zone and work permit.
- Guarded scope: only fourteen previously blank `phonetic.us` fields were written. Canonical IDs/headwords, POS, CEFR, definitions, Vietnamese meanings, examples, collocations, topics, relationships, IndexedDB v1, learner records and assessment data remain unchanged.
- US IPA coverage increases from 1,278/1,441 (88.69%) to **1,292/1,441 (89.66%)**; blank backlog decreases from 163 to **149**. Current classification: 126 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized.
- Updated D/E/F/M/P/S/T/W integrity fingerprints in `data/manifest.json`; advanced Service Worker cache revision from `friendly-study-v19` to `friendly-study-v20` so installed clients refresh updated vocabulary shards. App/data version remains v2.95.98.
- Added IPA-011 source report, guarded application ledger and regression test; refreshed canonical backlog, release synchronization and current inventory checks.

## Candidate QA follow-up v2.95.98 — IPA-010 exact compound-headword US pronunciations (2026-12-03)

- Applied five exact-headword Cambridge US pronunciations to annual leave, air freight, background check, brand awareness and cash flow.
- Only previously blank `phonetic.us` fields changed, guarded by canonical ID, exact headword, noun POS, current CEFR tag and empty prior value. Ledger: `patches/v2.95.98/batch-001-us-ipa-application.json`; source report: `docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md`.
- US IPA coverage increased from 1,273/1,441 (88.34%) to 1,278/1,441 (88.69%); blank backlog decreased from 168 to 163. Remaining classification: 140 multi-word compounds + 5 multi-POS + 4 competing US variants + 14 policy-locked/specialized.
- Updated A/B/C shard integrity fingerprints and advanced Service Worker cache revision from `friendly-study-v18` to `friendly-study-v19`. Application/data version stays v2.95.98.
- Candidate-only; exact-HEAD CI and Pages validation pending. Protected `main` remains unchanged.

## v2.95.98 — Source-verified TOEIC vocabulary Batch 035 (2026-12-03)

- Added seven new canonical TOEIC/business headwords: accountability, debrief, follow-up, shortfall, turnaround, warehousing and workstation (six nouns, one verb).
- Recorded exact-headword Cambridge Dictionary and US pronunciation evidence for all seven additions; CEFR labels are editorial estimates by sense, not official certification.
- Each new entry includes a POS-tagged sense, bilingual example, US IPA and at least three collocations. No synonym/antonym or Word Family links were inferred.
- Canonical vocabulary grows from 1,434 to 1,441 (+7). US IPA coverage becomes 1,273 / 1,441 (88.34%); the missing-US-IPA backlog remains 168.
- Appended records to A, D, F, S, T and W shards; refreshed manifest integrity, exact canonical ID baseline, source evidence report and data regression tests.
- Updated active release markers to v2.95.98 and Service Worker cache revision friendly-study-v18.
- Candidate-only. Exact-HEAD Validate and Pages results are pending; installed-PWA/offline and physical-device verification remain separate unverified gates. Protected main remains unchanged.

## Candidate validation follow-up — friendly UI cache guard repair (2026-12-03)

- Validate run [47024366841](https://github.com/vuphuc1996/Toeic/actions/runs/47024366841) completed 1,086-test discovery and reported one remaining stale literal: `test_friendly_study_ui.py` expected the old `friendly-study-v16` token.
- Replaced the literal with a revision-format assertion. The exact active revision remains guarded as `friendly-study-v17` by `test_regression_hardening_v29597.py`.
- The modal test workflow step and other individually registered tests had passed; full-discovery revalidation is pending on this follow-up candidate commit.

## Candidate validation follow-up — second stale cache guard (2026-12-03)

- Validate run [47024112416](https://github.com/vuphuc1996/Toeic/actions/runs/47024112416) on `8322253241d32e6aa68dbe3d920149ad694df012` passed PWA readiness after the prior assertion repair, then found a second v16 literal in `test_release_shell_coherence.py`.
- Changed that generic shell-coherence assertion to the `friendly-study-vN` format, matching the PWA readiness test. `test_regression_hardening_v29597.py` retains the exact v17 requirement.
- No runtime code or cache revision changed in this follow-up. Revalidation is pending.

## Candidate validation follow-up — cache revision regression guard repair (2026-12-03)

- First Validate run [47023820621](https://github.com/vuphuc1996/Toeic/actions/runs/47023820621) on `3d0090ce85489e3f69e65cc2fdac0a0894646d37` detected a stale assertion in `test_pwa_readiness.py`: it pinned `friendly-study-v16` after this UI-only batch advanced the cache to v17.
- Replaced the stale literal with a format check for `friendly-study-vN`; the v2.95.97 regression-hardening suite still asserts the exact current revision v17.
- Test maintenance only; runtime Service Worker revision remains `friendly-study-v17`, app/data release remains v2.95.97. Revalidation is pending on this follow-up commit.

## Candidate UI accessibility hardening v2.95.97 — modal focus management (2026-12-03)

- Reconciled Claude's N-01 finding against the current candidate: the historical single-query navigation defect is already fixed and covered by the navigation scroll-reset regression.
- Fixed the remaining N-02 source-level gap for ordinary modals: initial focus, Tab / Shift+Tab containment, focus recovery, fallback focus, and restoration to the original opener.
- Added a focusable dialog fallback in `index.html`; expanded `modal-dismissal-workflow.mjs` with keyboard-focus regression assertions.
- Advanced the Service Worker UI cache revision from `friendly-study-v16` to `friendly-study-v17`; application/data release marker remains v2.95.97.
- No vocabulary data, learner storage, IndexedDB v1, assessment content/scoring/Mock eligibility, backend, CSS typography or responsive layout changed.
- Exact-HEAD GitHub Validate / Pages and real-browser / installed-PWA verification are pending for the resulting commit.

## Candidate QA follow-up v2.95.97 — exact-HEAD Validate evidence and IPA source triage (2026-12-03)

- Verified candidate HEAD `07246ffd6d725279d8534567db3d1cee19f0a203` against GitHub Actions Validate run [46873970242](https://github.com/vuphuc1996/Toeic/actions/runs/46873970242): **176/176** job steps successful; full Python discovery **1,081 tests, OK**.
- Updated README, documentation index, current-version ledger and master status to distinguish exact-HEAD Validate PASS from exact-HEAD Pages PENDING. The prior Pages run is retained only as predecessor evidence.
- Added read-only source triage for `forklift-n` and `ventilation-n`; neither IPA field was changed. Exact-source and historical policy gates remain explicit.
- Corrected IPA-009 review-report wording and synchronized the change manifest to `friendly-study-v16`.
- No canonical vocabulary data, manifest fingerprints, learner records, IndexedDB v1, assessment bank, Mock eligibility, Service Worker runtime or UI/CSS changed.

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

- Restored the exact `docs/README.md` current release quality-audit marker required by `tools/sync-version.py --check`, while keeping its reader-friendly audit link. Corrected the IPA-004 ledger path to `../patches/v2.95.96/batch-001-us-ipa-application.json`.
- Batch 026 historical Word Family reconstruction now excludes the 40-record Batch 033 after the original v2.95.72 baseline, alongside Batches 028/029/031/032; its reconstruction target remains 1,181 and current manifest total is 1,394.
- Batch 012 migration assertion synchronized: current `totalWords=1,394`, direct previous release `previousReleaseTotalWords=1,354`; legacy 1,100 repair profile remains 294 additions through Batch 033.
- Batch 033's pre-expansion prefix SHA-1 check now reconstructs its exact historical base by reverting the same ledger-declared US IPA values, while retaining the original stored blob hashes and exact 40-record suffix checks.
- Updated the v2.71 Batch 012 migration test for the 1,394-headword live inventory: immediate previous total is 1,354; the latest releaseAdditionIds now point to Batch 033; the 1,100-word repair profile contains 294 later additions through Batch 033 (including 40 after the 1,354 baseline).
- Historical batch-regression sweep: Batch 029/031 metadata and canonical comparisons now account for the current 1,394 inventory, 1,354 immediate prior-release marker, and IPA-only mutations explicitly named by the v2.95.95/v2.95.96 application ledgers.
- Batch 029/031/032/033 lineage tests now reconcile the exact current releaseAdditionIds sequence across Batch 028 (40), Batch 029 (60), Batch 031 (33), Batch 032 (40) and Batch 033 (40), with the appropriate historical profile windows (173/113/80).
- Batch 032/033 tests now expect the current manifest version v2.95.96 while preserving their own historical batch versions and Batch 032's intentionally blank IPA policy.
- Batch 032 append-only SHA-1 prefix checks now reconstruct the v2.95.89 source state by reverting only ledger-declared US IPA values from v2.95.95/v2.95.96 before hashing; all remaining prefix bytes and suffix order are still guarded.
- Batch 033's pre-expansion prefix SHA-1 check now reconstructs its exact historical base by reverting the same ledger-declared US IPA values, while retaining the original stored blob hashes and exact 40-record suffix checks.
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

## v2.95.97 — IPA-005 Guarded US IPA Review + Vocabulary Batch 034 + Regression Hardening (2026-12-02)

- Applied **9** exact-headword Cambridge US pronunciation values in pass **IPA-005** (`boardroom-n`, `concessionaire-n`, `decontamination-n`, `drainage-n`, `drywall-n`, `gutter-n`, `handrail-n`, `mold-n`, `retrofitting-n`), each guarded by canonical ID, headword, POS, existing CEFR label and empty prior `phonetic.us`. Only `/phonetic/us` changed in those 9 records; ledger at `patches/v2.95.97/batch-001-us-ipa-application.json`.
- Added **Batch 034** (`data/vocabulary/batch-034.json`): **40** source-verified non-noun TOEIC headwords (17 verbs, 15 adjectives, 8 adverbs) with Cambridge-verified US IPA (`40/40`), natural English–Vietnamese examples, TOEIC collocations, and CEFR delta (B1 +3, B2 +30, C1 +7). Canonical inventory increases **1,394 → 1,434**.
- US IPA coverage increases from **1,212 / 1,394 (86.94%)** to **1,261 / 1,434 (87.94%)**; missing US IPA backlog decreases **182 → 173 (12.06%)** with explicit human-review classification for multi-POS divergent and competing-variant terms.
- Synchronized `data/manifest.json` (`1,434` headwords, `previousReleaseTotalWords: 1,394`, all 44 SHA-1 Git blob integrity fingerprints, and legacy repair profiles), `tools/baseline-ids.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js`, and `sw.js` (`friendly-study-v11`) to **v2.95.97**.
- Added regression suites for IPA-005, Batch 034, startup/initialization/scroll/PWA integrity hardening, updated existing release-coherence/doc-sync/vocabulary-integrity tests, and registered all new test suites in `.github/workflows/validate-data.yml`.
- Preserved IndexedDB v1, learner records, question/choice IDs, answer keys, scoring, Mock eligibility, UI/CSS design, and protected `main` (`256ca21461e78a7685bed773ddd622a64050e33a`).

## v2.95.96 — Source-Verified US IPA Review Pass IPA-004 (2026-12-02)

- Applied **9** exact-headword Cambridge US pronunciation values to previously blank `phonetic.us` fields: asphyxiation, boiler, deficiency, insulation, installation, masonry, moisture, sprinkler and workflow.
- Each operation is guarded by canonical ID, exact headword, POS, existing CEFR label and empty prior IPA. Only `/phonetic/us` is changed in the seven affected letter shards.
- Updated the 7 corresponding SHA-1 Git blob entries in the 44-key `data/manifest.json` integrity map. Canonical inventory remains **1,394** headwords; all canonical IDs, senses, definitions, translations, examples, collocations and relationships remain unchanged.
- US IPA inventory increases **1,203 → 1,212 (86.94%)**; missing backlog decreases **191 → 182 (13.06%)**. Updated A–Z / CEFR inventory report is `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md`.
- Synchronized manifest, package, HTML, app, Mock module and Service Worker release markers to **v2.95.96** and advanced the UI cache revision to `friendly-study-v10`.
- Added the IPA-004 source/application ledger and regression tests for exact ID/POS/CEFR/source matching, empty-value guards, inventory reconciliation, release documentation, startup, navigation and PWA shell integrity. Updated historical IPA regressions for the current inventory.
- `inquiry`, `withdrawal` and `retiree` remain blank because the reviewed sources expose variants or non-identical US pronunciations. Batch 032 remains 40/40 deliberately blank; Batch 033 remains 40/40 populated. No new TOEIC vocabulary is added before the IPA backlog review is complete.
- No change to IndexedDB v1, learner-local records, assessment IDs/answer keys/scoring/Mock eligibility, reserve exclusions, UI/CSS layout, Cloudflare/backend or `main`.
- Exact-SHA GitHub Actions and Pages evidence remains pending for the final candidate tip; installed-PWA/offline, physical-device and FullSource-package acceptance are not claimed.
- Post-commit Validate follow-up: the historical Batch 029 IPA test now derives blank/already-populated subsets from the current canonical records instead of requiring all 60 archived source rows to remain blank.
- Follow-up QA also corrected the historical Word Family snapshot reconstruction: both post-baseline 40-record additions (Batch 032 and Batch 033) are excluded when rebuilding the 1,314-headword pre-Batch-032 graph; current canonical inventory assertion is 1,394.
- Preserved the manifest lineage assertion: `previousReleaseTotalWords` is **1,354** for the immediately prior data baseline, while the separate historical Word Family graph reconstruction remains **1,314** after excluding both later 40-record batches.
- Batch 028's historical source records are now compared against current canonical entries with only the exact IPA-004 `/phonetic/us` differences normalized via the guarded ledger; current total and previous-release metadata are 1,394 and 1,354 respectively.
- Corrected Batch 028 lineage assertions to reconcile all five source expansion batches (028: 40, 029: 60, 031: 33, 032: 40, 033: 40 = **213** additions above the 1,181 profile baseline). The 1,354 previous-release count remains its separate immediate-prior marker.
## v2.95.95 — Batch 031 guarded US IPA application (2026-12-02)

- Applied 14 Cambridge US pronunciation values from the previously source-verified Batch 031 patch, each guarded by canonical ID/headword/POS and an empty existing `phonetic.us` value. Only `phonetic.us` is written.
- Updated the 12 affected vocabulary letter shards and matching 12 entries in the 44-key manifest integrity map. Canonical headword total and IDs remain 1,394 / unchanged.
- US IPA inventory: **1,203/1,394 (86.30%)** populated; **191** blank. Batch 031: 14 applied, 19 blank; Batch 032: 40 blank; Batch 033: 40 populated.
- Synchronized manifest, package, index, app, Mock module and Service Worker to v2.95.95; bumped UI cache revision to `friendly-study-v9`.
- Updated regression guards for historical IPA batches, the 14-operation application ledger, current missing queue, A–Z/CEFR backlog, startup/restore, DOM collection misuse, vocabulary release integrity, navigation and Service Worker lifecycle.
- No new vocabulary was added; POS, CEFR, meanings, definitions, examples, collocations, relations, IndexedDB v1, learner data or assessment content were not changed. `main` remains untouched.
- Exact-SHA CI and Pages state remain separate acceptance gates; no production deployment or FullSource package is claimed.

## v2.95.94 — Vocabulary Batch 033 and release synchronization (2026-12-02)

- Continued v2.95.94 IPA QA: reconciled current inventory to **1,189/1,394 (85.29%)** populated US IPA and **205** blanks; published `MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md` with A–Z distribution. Batch 032 remains 40/40 blank; Batch 033 remains 40/40 populated.
- Corrected historical Batch 031 IPA patch tests to read the current v2.95.94 manifest while preserving their v2.95.90/v2.95.91 patch lineage. Updated the historical v2.95.87 backfill regression to exclude all subsequent batches from the original identity hash and reconcile the current inventory.
- Added current-IPA regression assertions: exact 1,394/1,189/205 reconciliation, Batch 032 inclusion in the missing queue, and Batch 033 exclusion. Added documentation synchronization checks for current IPA metrics and explicit historical-vs-current CI/Pages evidence.

- Added 40 canonical vocabulary records: 17 verbs, 15 adjectives and 8 adverbs; inventory increases from 1,354 to 1,394. Batch 033 carries 40 unique IDs, 40 structured source-evidence rows, 40 populated US IPA values and CEFR delta A2 +2 / B1 +11 / B2 +21 / C1 +6.
- Added `VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md`, a structural/internal-consistency audit of the embedded evidence ledger. It explicitly does not claim that every external page was independently reopened or that all lexical/editorial fields have passed independent review.
- Synchronized `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` to v2.95.94; bumped the Service Worker UI cache revision from `friendly-study-v7` to `friendly-study-v8`.
- Added Batch 033 regression tests and registered them in `.github/workflows/validate-data.yml`; updated Batch 032 tests to retain its historical append-only checks in the combined 1,394-headword inventory. Updated release-shell and Friendly Study cache revision assertions.
- Preserved all prior canonical vocabulary IDs/relations; Batch 033 adds no Word Family/reciprocal edges. Batch 032's 40 blank US IPA fields remain blank. Question banks, question/choice IDs, answer keys, scoring, Mock eligibility, reserve exclusions, IndexedDB v1 and learner-local records are unchanged. No UI redesign, backend or Cloudflare work.
- Updated the provisional measurable curriculum-build index to 85.42% using the unchanged 100% weight model and 3,000-headword minimum denominator; vocabulary numerator is now 1,394. The separate 5,000-word expansion target is 27.88% complete by inventory count.
- Acceptance boundary: exact-SHA Actions/Pages status must be verified after final commits; installed PWA/offline/device tests and editorial source review remain separate. No FullSource package or production promotion is claimed.

## v2.95.93 — Isolated Page Navigation Scroll Reset Fix (2026-12-01)

- Fixed `navigate(page)` in `assets/js/app.js` so switching from any scrolled page (such as `Lộ trình học` / `foundation`) to another page (such as `Từ vựng` / `dictionary`) resets page-level scroll position cleanly to `(0, 0)` immediately and confirms post-layout via `requestAnimationFrame`.
- Added `applyMainNavigationScrollReset()` and `resetMainNavigationScroll()` with instant reset (`behavior: 'instant'`, overriding CSS `html { scroll-behavior: smooth; }`) across `document.scrollingElement`, `document.documentElement`, `document.body`, `#main-content`, and `window.scrollTo`, and fixed `navigate(page)`'s active-button selector (`$$('[data-page]').forEach`) so desktop sidebar and mobile bottom-nav active/`aria-current="page"` updates and page initialization/scroll reset never abort prematurely.
- Preserved scroll position when clicking the already-active page (`page === state.activePage`) and preserved internal scroll containers (`.learning-focus-content`, `.robot-chat-log`, `.robot-quick-prompts`, `.word-table-wrap`, `.modal`, `#alphabetFilter`).
- Added behavioral Node regression suite `tools/tests/navigation-scroll-reset.mjs` (registered in `.github/workflows/validate-data.yml`) and source assertions in `tools/tests/test_friendly_study_ui.py`.
- Synchronized release markers (`v2.95.93`), cache-busted module/asset keys (`__release=2.95.93`), and Service Worker `UI_CACHE_REVISION` (`friendly-study-v7`). Only `data/manifest.json` `"version"` changed; all 44 Git Blob SHA-1 `integrity` hashes, vocabulary/Batch 032 data, question banks, IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, CSS tokens, HTML layout, backend, and `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remain untouched.
- Acceptance boundary: live Chromium/Playwright browser visual verification was not executed in this environment (Playwright/Chromium binaries unavailable); remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain separate and unverified until executed on the committed `v2.95.93` candidate SHA.

## v2.95.92 — Batch 032 Source-Verified Vocabulary Quality Completion (2026-12-01)

- Verified all **40/40** Batch 032 canonical noun records against opened Cambridge Dictionary (`40/40` + cross-referenced variants), Oxford Learner's Dictionaries (`16/40`), Merriam-Webster (`8/40`), Longman LDOCE (`cash-advance`), eCFR `19 CFR §111.1`, IRS Publications 463 & 15, WTO Rules of Origin / RTA, Encyclopædia Britannica, and ASCM/APICS standards (`docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`).
- Confirmed **14/40** entries unchanged and applied **26** source-backed quality fixes identically to `data/vocabulary/batch-032.json` and the tail entries of the 13 affected letter shards (`A, C, D, E, I, K, M, N, O, P, S, T, W`), resolving P1 (`accounts-payable-n` sense/example mismatch, `cash-advance-n` banking-vs-travel-advance collision, `air-freight-n` variant/definition coverage), P2, and 12 legal/policy boundary issues while recording verified `sources` metadata and `qualityCompletionVersion: "2.95.92"`.
- Preserved exact append-only shard order and all **1,314** predecessor records/Git Blob SHA-1 prefixes (**1,354** total canonical headwords); recomputed Git Blob SHA-1 `integrity` hashes for all **44** runtime JSON assets in `data/manifest.json` (`version: "2.95.92"`).
- Synchronized release markers (`v2.95.92`), cache-busted module/asset keys (`__release=2.95.92`), and Service Worker `UI_CACHE_REVISION` (`friendly-study-v6`) across `package.json`, `index.html`, `sw.js`, `assets/js/app.js`, `assets/js/mock-engine.js`, governance docs, and guarded tests.
- Protected scope: all 40 Batch 032 US IPA fields remain deliberately blank (`phonetic: {}`; overall **1,149 / 1,354 = 84.86%** populated, **205** blank), `patches/v2.95.90/batch-003-us-ipa-verified.json` remains unapplied, `word_family: []` unchanged, and zero changes were made to UI/UX, CSS, HTML layout, question banks, IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, learner records, backend, or `main` (`256ca21461e78a7685bed773ddd622a64050e33a`).
- Acceptance boundary: remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain separate and unverified until executed on the committed `v2.95.92` candidate SHA.

## v2.95.91 — UI/UX accessibility, responsive polish and PWA theme alignment (2026-12-01)

- Applied UI/UX P0–P2 on `candidate`: stronger focus indication; readable Guided Exam status and answer typography; accessible names for seven search fields; scalable captions with fixed mobile-nav labels; semantic tile hierarchy; skip navigation and active-page semantics; uncropped card-footer copy; design-token alignment for assessment/flash-review/current-group surfaces; tablet odd-card balancing; screen-reader loading announcements; distinct sidebar icons; aligned browser/PWA theme colors; and definitions for the existing highlighted/large primary-button modifiers.
- Changed “Ôn nhanh 5 phút” to “Bắt đầu ôn tập” because the current action starts a practice question but does not implement a five-minute session timer.
- Synchronized release markers to `v2.95.91` and Service Worker cache revision to `friendly-study-v5`. The `data/manifest.json` change is limited to its release `version` value; the canonical vocabulary shards and question banks are unchanged. `manifest.webmanifest` changes only `theme_color`.
- Protected scope: no vocabulary or question content, canonical IDs, choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1 schema or learner records changed. The only application JS edit is the minimal, explicitly permitted `navigate(page)` ARIA current-state update.
- Exact-SHA validation before the version/cache marker commit: run [46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481), **1,015/1,015 Python tests PASS**, CSS ratchet and design-profile checks PASS; Pages run [46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369) deployed successfully on `6e0df07694832c41d1cd3f7506cfcc22375fcb6f`. The final marker-sync commit has its own required CI and Pages validation.
- Physical phone/tablet hardware, iOS Safari/WebKit, installed-PWA offline propagation and VoiceOver/NVDA hardware checks are not claimed. The ≤380px TOEIC Part grid remains unchanged pending visual evidence; mobile-group icons remain untouched because that list is generated by JavaScript outside the approved JS boundary; Reading mock passage typography P1-8 remains unverified.
- Production remains separate: `main` is unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`.

## v2.95.90 — Batch 032 vocabulary data intake and quality remediation (2026-12-01)

- Added 40 TOEIC workplace vocabulary records across 16 canonical letter shards, raising the canonical inventory from 1,314 to 1,354.
- Restored the exact v2.95.89 record order in all 16 affected shards and appended the 40 new records; append-only regression tests verify every old prefix Git blob SHA-1 and the ordered new suffix.
- Corrected two validator findings in Batch 032: the `notice-period-n` bilingual example now contains the complete headword, and `import-quota-n` now uses the complete-headword collocation `import quota allocation`.
- Added a 40-headword source evidence matrix and a human editorial review queue. Batch 032 remains an original editorial draft with `sources: []`; specialist/legal terms, sense boundaries and CEFR estimates still require independent review.
- US IPA remains 1,149 / 1,354 populated (84.86%) and 205 blank. No IPA is inferred for the 40 Batch 032 records. Fourteen Batch 031 Cambridge US IPA candidates are held in a guarded v2.95.91 patch and remain unapplied.
- Protected scope: no question banks, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, learner records, UI redesign, backend or Cloudflare changes. Production `main` remains unchanged.
- Release acceptance remains separate: FullSource package, exact-SHA Validate, Pages, physical installed-PWA/offline and production promotion are not implied by this changelog entry.

## Candidate documentation — Batch 032 source evidence matrix (2026-12-01; read-only)

- Added a 40-headword source matrix distinguishing dictionary evidence, official jurisdiction-specific references and unresolved editorial/sense issues.
- Highlighted the accounts-payable example/sense mismatch, cash-advance banking-vs-travel-advance collision, air-freight spelling variant and policy-sensitive terms.
- No canonical vocabulary or runtime code changed.

## Candidate data integrity repair — v2.95.90 Batch 032 append-only shard order (2026-12-01; no runtime version bump)

- Found that Batch 032 insertion had reordered existing entries in 16 letter shards; prior record fields were unchanged, but the historical composite-hash guard correctly rejected the order change.
- Reconstructed each affected shard from exact v2.95.89 Git blob content and appended the 40 Batch 032 records after the prior entries.
- Recorded prior counts and Git blob SHA-1 fingerprints in the Batch 032 ledger. Added an append-only regression test verifying exact historical prefix blob hashes and ordered new suffix IDs.
- Refreshed manifest fingerprints for the 16 corrected shards. Canonical word count and identity totals remain unchanged.

## Candidate data review — v2.95.90 follow-up: 14 Batch 031 US IPA values rechecked (2026-12-01; patch-only, not a runtime release)

- Rechecked all 14 Cambridge US candidate transcriptions on their exact pronunciation pages.
- Added consolidated, guarded `batch-003-us-ipa-verified.json` for the future v2.95.91 application. Every operation targets only `/phonetic/us`, requires the current value to be blank, and carries exact ID/headword/POS evidence.
- Added CI regression coverage for exact IPA values, source URLs, canonical identity, scope and unapplied state.
- No canonical vocabulary, manifest, runtime version, learner data, question bank, scoring or Mock eligibility changed. Official US IPA remains 1,149/1,354 populated and 205 blank.
- This is not release acceptance; the patch must be applied only with full version/hash synchronization and exact-SHA validation.

## Candidate data review — v2.95.90 preparation: Batch 031 US IPA evidence (2026-12-01; review-only, not a runtime release)

- Recorded 14/33 Batch 031 US IPA candidates with exact-headword Cambridge US pronunciation URLs across the two v2.95.90 review patches.
- Kept every candidate in prepared_not_applied state pending independent phonetic review. No canonical vocabulary shard, manifest fingerprint, application version, learner record, question bank, answer key, score or Mock eligibility changed.
- Added a dedicated regression test and CI registration to guard ID/word/POS alignment, source URL shape, IPA format, uniqueness and unchanged blank canonical fields.
- Current missing US IPA remains 165 and coverage remains 1,149/1,314 (87.44%) until approved canonical application.

## v2.95.89 — Exact Runtime Data Integrity & Mixed-Release Startup Recovery (2026-12-01)

- Startup restore failure (assets/js/app.js): fixed `tiles is not iterable` by using the `$()` collection selector for both practice-mode tile iteration and the additional-mode `.some()` query. The stored progress/settings values and IndexedDB remain untouched.
- Runtime asset fingerprints (data/manifest.json): added exact Git Blob SHA-1 fingerprints for all 44 JSON files referenced by Service Worker REQUIRED, excluding the manifest's self-reference. Fingerprints use the Git object header plus raw bytes, not a hash of parsed/reformatted JSON.
- Fail-closed data loader (assets/js/app.js): verifies fetched response bytes before JSON parsing for categories, learning pathways, grammar, reading/listening libraries, outcome maps, Part 5 practice data, related terms and A–Z vocabulary shards. On mismatch it bypasses the Service Worker cache once and retries; if bytes still do not match the manifest, startup fails with the specific file path instead of accepting a same-version/same-count stale payload.
- PWA release isolation (sw.js, index.html): synchronized the application release marker to v2.95.89 and incremented the UI cache revision to friendly-study-v4, preserving the existing __sync cache-bypass behavior.
- Regression tests (tools/tests/test_release_shell_coherence.py): assert exact 44-file integrity coverage, recompute each Git Blob SHA-1 from raw bytes, detect same-length content mutation, verify manifest-backed parsing, and guard the new Service Worker cache revision.
- Protected data boundary: no vocabulary/question payload, canonical ID, answer key, choice ID, score calculation, Mock eligibility, IndexedDB v1 schema or migration was changed. The 84.88% provisional curriculum-build index remains unchanged.
- Acceptance: this batch remains pending exact-SHA candidate CI; FullSource packaging and installed-device/offline verification are not claimed. Candidate ref update is gated on confirmation that Pages publishes exclusively from main; production main is untouched.

## v2.95.88 — Friendly Study Responsive Visual QA, Vocabulary Batch 031 Intake, P1 Prospect Remediation & Guided B1–C1 Pathway (2026-11-30)

- **Friendly Study Responsive & Visual QA (`assets/css/friendly-study.css`):** fixed horizontal overflow / toolbar wrapping / cramped metric cards across mobile (`320px–430px`), tablet (`768px–1024px`), laptop/desktop (`1280px–1920px`), `125%/150%/200%` zoom, `large`/`xlarge` font scales, and `834x1194` portrait vs `1194x834` landscape navigation switching (`#dashboardAlphabet` scroll containment, `.mock-hero-score > i` shrink control, `#page-mock .mock-question-line` wrapping, `#page-grammar .grammar-library-toolbar` wrap, `.mock-guided-flow-copy` `min-width:0`, and `#page-progress .toeic-part-grid` 2-column mobile grid). Inspected representative screenshots in `docs/reports/qa_screenshots_v2.95.88/` and recorded findings in `docs/reports/RESPONSIVE_VISUAL_QA_v2.95.88.md` with updated `tools/tests/test_friendly_study_ui.py` guards. Physical-device QA remains unverified.
- **Vocabulary Batch 031 Intake (`data/vocabulary/batch-031.json`, `data/vocabulary/*.json`, `data/manifest.json`):** added **33** verified TOEIC workplace headwords across 6 under-covered domains (**1,281 → 1,314** canonical headwords; **43.8%** of 3,000 minimum), extended `tools/baseline-ids.json` and `1281` migration repair profile in `assets/js/vocabulary-release-integrity.js`, preserved all historical `v2.95.87` ID/fingerprint checks, and left Batch 031 US IPA deliberately blank (no fabricated IPA; `1,149 / 1,314 = 87.44%` populated, `165` queued in `MISSING_US_IPA_REVIEW_QUEUE_v2.95.88.md`).
- **Editorial P1 Remediation (`data/vocabulary/P.json`):** remediated confirmed P1 headword `prospect-n` (POS/definition/example alignment across workplace outlook and potential client senses); read-only editorial triage `P1` drops **9 → 8** (`flaggedWords: 85 → 84`), preserving the 8 automated false positives untouched.
- **Guided Learning Pathway B1–C1 (`data/learning-path/b1-c1.json`):** added **30** curated lessons (**10 B1**, **10 B2**, **10 C1**) with 90 balanced recognition questions (`3/lesson`), 30 contextual application tasks, and Vietnamese explanations loaded alongside `pre-a1-a1.json` (`23` foundation lessons untouched) and precached in `sw.js`; expanded `renderFoundationOutcomeDashboard` `stageOrder` and `applyPlacementLevel` to support `B1`/`B2`/`C1`. Guided pathway stage presence advances from **3/6 (50.0%) → 6/6 (100.0%)**, raising the provisional weighted curriculum-build index from **77.16% → 84.88%**.
- **Protected Mock & Release Governance:** zero changes to Listening (**102** approved / **196** reserve / **13** practice-only / **311** raw; **12** Part 1 photos: **8** eligible + **4** reserve), Reading (**200** approved / **87** Part 7 reserve / **80** Separate Part 5), `listening-part-1-paraphrase-recognition` (**32/33** instrumented), or IndexedDB v1 learner storage. Candidate branch only; `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remains untouched.

## v2.95.87 — Source-Confirmed US IPA Completion, Read-Only Editorial Quality Audit, Mock/Criterion Hardening & Governance Reconciliation (2026-11-30)

- **Vocabulary Completeness Audit Fix (Batch B1):** updated `tools/audit-vocabulary-record-completeness.py` so optional `headword.ipa_uk` (`ipaCoverage.uk`) is tracked strictly under `optionalMissingByField` without creating false `P3` reviewQueue debt on otherwise complete records; expanded `tools/tests/test_vocabulary_record_completeness.py` (9/9 PASS) and `docs/VOCABULARY_RECORD_COMPLETENESS_AUDIT.md`.
- **Source-Confirmed US IPA Completion (Batch B2):** applied **47** source-confirmed Cambridge `cald4-us` US IPA pronunciations across 16 letter files via `patches/v2.95.87/batch-001-us-ipa.json` and recorded provenance in `data/vocabulary/batch-030.json`. US IPA coverage rises from **1,102/1,281 (86.03%)** to **1,149/1,281 (89.70%)**, reducing missing-US-IPA `P2` items from **179 → 132** while preserving Batch 028 (40), Batch 029 (60), `ventilation-n`, and 31 unverified/multi-pronunciation pre-028 candidates completely blank. Reversed cleanly for historical v2.95.54 SHA preservation in `tools/tests/glossary_test_helpers.py`, with regression suite `tools/tests/test_ipa_backfill_v29587.py`.
- **Read-Only Vocabulary Editorial Quality Audit (Batch B3):** added `tools/audit-vocabulary-editorial-quality.py` and `tools/tests/test_vocabulary_editorial_quality.py` to scan all 1,281 records (read-only) for definition/POS alignment, Vietnamese diacritic parity, example/collocation lexical grounding, verb-form consistency, and word-family structural/meaning drift.
- **Mock Readiness & Distractor Hygiene (Batch C):** updated `tools/audit-mock-readiness.py` to replace stale pre-Batch-018 Part 1 `9Q`/`3 short of 12` prose with accurate 12-photo (8 approved + 4 reserve) reporting; strengthened `tools/audit-distractors.py` (`check_question_integrity`) and `tools/tests/test_distractor_quality.py` to enforce non-empty explanations and zero option-letter prefix leaks across Part 3/4/7 without changing any answer key or choice.
- **Objective-Criterion Mapping Guards (Batch D):** factored `audit_mapping_data` in `tools/audit-objective-criterion-map.py`, added fail-closed rejection of Reading reserve mappings outside `reading-part-7-information-location`, and added negative regression tests in `tools/tests/test_objective_criterion_map.py` confirming duplicate tuples, empty `questionKey`, reserve misuse, and any mapping on uninstrumented `listening-part-1-paraphrase-recognition` are rejected (`1,163` links / `651` unique keys / `26/27` TOEIC / `32/33` total unchanged).
- **PWA & Release Governance Reconciliation (Batches A, E, F):** expanded `tools/tests/test_pwa_readiness.py` (OPTIONAL file existence, cache-prefix isolation, active `data/` JSON precaching, shell version sync); eliminated duplicate HEAD entries in `docs/versions/CURRENT_VERSION.md`, separated Application Version vs Tooling SHA vs Acceptance Gates across `README.md`, `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, and `docs/MASTER_STATUS.md`, added `tools/tests/test_release_doc_sync.py`, synchronized all release/cache markers to **v2.95.87**, and verified FullSource ZIP replay. Candidate only; `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) remains unchanged.

## Candidate IPA review pipeline enhancement (2026-11-30; no application version bump)

- Expanded the release-keyed missing-US-IPA queue with canonical per-sense review rows: sense index, POS, CEFR and Vietnamese meaning.
- Explicitly marked all CMUdict headword-level pronunciation candidates as unassigned_to_sense; CMUdict is not treated as a POS/sense mapping source.
- Added reconciled counts for candidate headwords, sense rows, single-/multi-sense words, unassigned candidates and required human reviews.
- Extended current-inventory and Markdown rendering tests. Canonical vocabulary/IPA, learner data, UI and Mock eligibility remain unchanged.

## Candidate quality-tooling follow-up (2026-11-29; no application version bump)

- Exposed the unique unresolved synonym/antonym target count in the consolidated Vocabulary & Glossary Quality Dashboard.
- Added exact reconciliation checks: relation references = synonym + antonym references; dangling references = glossary-covered + unresolved references; unique unresolved terms = missing glossary candidate groups.
- Kept the audit read-only; no vocabulary, glossary, question-bank, learner-storage, UI or production branch changes.

## v2.95.86 — Part 1 Photo Reserve Expansion & Candidate Release Reconciliation (2026-11-28)

- Added three Part 1 photo-description practice resources (construction plans, laboratory microscope and supermarket shelf) using existing local JPG assets and Google Imagen provenance.
- Added exact question/choice IDs, four audio statements, answer evidence, Vietnamese explanations and resource registration for all three units.
- All three resources remain `reserve-pending-independent-review`, which gates them out of Mock at resource level; their question records do not use the separate practice-only `mockEligible: false` flag. Part 1 totals **12** resources/questions (**8** currently eligible, **4** pending); Listening reserve totals **196**; approved Mock Listening stays **102**.
- Added Batch 018 manifest, photo provenance rows, reserve/Mock regression coverage and historical content fingerprint reconciliation.
- Synced release/cache markers to v2.95.86 and added current Full-Mock readiness, Part 1 review handoff, quality audit, progress, change manifest and test-status reports.
- Preserved existing question/choice/answer IDs, criterion mappings, IndexedDB v1 learner data, UI/layout, Robot Buddy and GitHub Pages-only hosting. `main` was not changed.
- Exact-SHA candidate acceptance: GitHub Validate [run 46137090655](https://github.com/vuphuc1996/Toeic/actions/runs/46137090655) **PASS** on `d5cefa69610bc381a802127d5f9f000d88e48df8` (152/152 workflow steps; **871 Python tests PASS**, JavaScript syntax and version sync PASS). GitHub Pages [run 46137089787](https://github.com/vuphuc1996/Toeic/actions/runs/46137089787) **PASS** (Jekyll build, artifact upload and deployment).
- FullSource ZIP/replay verification, installed-PWA offline propagation and physical-device QA remain pending; `main` was not changed.

## v2.95.85 — Documentation Reconciliation (2026-11-28)

- Corrected the documentation README's stale current-release marker and removed references to non-existent v2.95.85 test-report, change-manifest, project-progress and command-log files.
- Added `reports/RELEASE_ACCEPTANCE_v2.95.85.md` as the single traceable record for owner-confirmed source-level acceptance, inventory metrics and unverified hosted/device gates.
- Updated `versions/CURRENT_VERSION.md` and `MASTER_STATUS.md` to identify exact source SHA `7b8d80f1eef1523b5c2f31f0361a51c90011da7e` and distinguish owner-supplied test evidence from GitHub Actions/Pages evidence.
- Documentation-only reconciliation; no application source, learner data, IDs, answers, Mock eligibility, review gate, UI or hosting behavior changed. Candidate only; `main` was not targeted.

## v2.95.85 — Vocabulary Batch 029, Part 4/Part 7 Criterion Instrumentation & Revision Priority Summary (2026-11-28)

- **Vocabulary Batch 029 (`data/vocabulary/batch-029.json`):** added 60 curated TOEIC workplace headwords across `data/vocabulary/[A-Z].json` and `data/manifest.json`, expanding canonical headword inventory from **1,221 → 1,281** (**42.7%** of 3,000 minimum). Added the `1221` migration repair profile and appended the 60 Batch 029 IDs across all historical repair profiles (`979`, `992`, `1026`, `1063`, `1100`, `1137`, `1141`, `1181`, `1221`). Blank `phonetic: {}` (no fabricated IPA), empty `word_family: []`, and all 1,221 existing canonical vocabulary IDs/records preserved untouched.
- **Listening Part 4 talk purpose (`listening-part-4-talk-purpose` 7 → 10):** added 3 practice-only Q5 items (`mockEligible: false`, choice IDs `listening:<id>:5:choice:1..4`) to `part4-safety-announcement`, `part4-product-launch`, and `part4-quarterly-inventory-report`, clearing the 10-item criterion minimum while keeping Mock Listening strictly at **102** approved (**30** Part 4) and **193** reserve (`listeningQuestions` **305 → 308**, `listeningPracticeSupport` **10 → 13**, total item banks **841 → 844**).
- **Reading Part 7 paraphrase & inference (`reading-part-7-paraphrase-inference` 0 → 12):** instrumented 12 verified non-reserve approved Part 7 questions with explicit passage/question/answer paraphrase evidence and fail-closed `validate_part7_paraphrase_evidence` checks in `tools/audit-objective-criterion-map.py`. Criterion instrumentation advances from **25/27 → 26/27** TOEIC and **31/33 → 32/33** overall (Foundation **6/6**; `listening-part-1-paraphrase-recognition` remains deliberately uninstrumented); mapping inventory grows from **1,148 → 1,163 links** across **651 unique stable question IDs**.
- **Runtime criterion revision priority summary:** added pure deterministic `summarizeCriterionWeaknesses(criterionRows, progress, now)` in `assets/js/learning-outcome-progress.js`, surfaced a concise read-only `data-criterion-revision-summary="true"` note inside `renderLearningOutcomeCriteria()` in `assets/js/app.js`, and added regression coverage in `tools/tests/learning-outcome-criterion-progress.mjs`.
- **Curriculum-build index & tests:** provisional weighted measurable curriculum-build index advances from **76.00% → 77.16%**; added `tools/tests/test_vocabulary_batch_029.py` (registered in `.github/workflows/validate-data.yml`) and reconciled historical inventory/progress/map tests without relaxing safeguards.
- **Protected boundaries:** all existing canonical vocabulary IDs, question/choice/answer keys, IndexedDB v1 schema/learner data, reserve/review gates (193 Listening, 87 Part 7, 80 Separate Part 5, 13 Part 4 practice-only), UI layout/navigation, Robot Buddy boundaries, and unchanged `main` (`256ca21461e78a7685bed773ddd622a64050e33a`) are preserved.

## v2.95.84 — Mock Pool Count Reconciliation & Listening Purpose Evidence Depth (2026-11-28)

- Fixed Mock Exam UI pool counting in `assets/js/app.js` (`mockPoolCount` and `eligibleByPart`) by exporting shared `isQuestionMockEligible` and `countMockPool` helpers from `assets/js/mock-engine.js`, ensuring the 10 practice-only Part 4 questions (`mockEligible: false`) are excluded from landing totals (**102** Listening / **30** Part 4 / **200** Reading / **295** projected Listening total).
- Added 9 verbatim audio-backed purpose mappings on existing non-reserve Listening items (`listening-part-3-conversation-purpose` **7 → 11**, clearing the 10-item minimum; `listening-part-4-talk-purpose` **2 → 7**, explicitly kept below the 10-item minimum).
- Added verbatim `evidenceQuote` / `answerQuote` checks in `tools/audit-objective-criterion-map.py` (`validate_listening_purpose_evidence`), plus Node and Python regression coverage in `mock-exam-engine.mjs`, `mock-ui-integrity.mjs`, and `test_objective_criterion_map.py`.
- Mapping inventory advances from 1,139 to **1,148 links** across the same **648 unique stable question IDs**; TOEIC outcome instrumentation remains **25/27** (overall **31/33**, Foundation **6/6**).
- Preserved all canonical questions, choices, answer keys, choice IDs, vocabulary records, IndexedDB v1 schema/learner data, reserve exclusions (193 Listening, 87 Part 7, 80 separate Part 5), Part 1/Part 7 human-review gates, Robot Buddy boundaries, and unchanged `main`.

## v2.95.83 — Part 4 Inference / Part 6 Discourse Evidence Batch (2026-11-28)

- Added 10 Part 4 next-step/action questions across ten existing non-reserve original-editorial talks; each includes exact transcript evidence, inference type, rationale and new stable choice IDs.
- All ten Part 4 additions are practice-only (`mockEligible: false`). Mock engine and readiness audits now filter question-level eligibility. Part 4 remains 30 Mock-eligible questions and all audio blocks remain three questions.
- Added 10 Part 6 discourse-purpose mappings to existing questions in four internally reviewed resources. No question, option or answer key is edited.
- Added fail-closed Part 4 transcript and Part 6 reviewed-passage validators with positive/negative regression tests.
- Mapping inventory advances to **1,139 links / 648 stable question IDs**; TOEIC outcome wiring advances to **25/27** and overall to **31/33** (Foundation 6/6).
- Part 1 visual/provenance review and Part 7 independent second-review handoff are recorded. Neither remaining criterion is promoted. Listening reserve 193, Reading Part 7 reserve 87 and separate Part 5 review-only 80 remain excluded.
- No learner IndexedDB schema/data, vocabulary IDs, UI/layout/navigation, Robot Buddy or hosting architecture changes. `main` remains unchanged.

## v2.95.82 — Part 2 Lexical Distractor Evidence Instrumentation (2026-11-28)

- Added 16 stable question-to-criterion links for the existing Listening Part 2 bank under listening-part-2-distractor-resistance.
- Each row stores the exact canonical audio prompt, incorrect choice index and text, a repeated lexical cue present in both, and an explanation of why the response does not answer the prompt's communicative function.
- All 16 candidates are non-reserve items. No Listening reserve is mapped or promoted; no audio segment, question, choice, answer key or stable ID is changed.
- The criterion is now instrumented with 16 mapped question IDs; its practice threshold remains at least 10 unique items and 80% latest accuracy. This is local practice evidence, not psychometric calibration or proof of learner mastery.
- Outcome inventory advances from 22/27 to **23/27** TOEIC criteria and from 28/33 to **29/33** total criteria (Foundation 6/6); four TOEIC criteria remain uninstrumented.
- Mapping inventory advances from 1,103 to **1,119** links while remaining at **638** unique stable question IDs. Existing multi-criterion questionKey support and learner-local objectiveProgress storage are reused; no IndexedDB schema migration.
- Added fail-closed audit rules and negative regression tests for prompt mismatch, wrong-choice mismatch, wrong lexical cue and answer-key selection. Progress reports now derive the outstanding criterion count from the registry instead of hardcoding five.
- UI/layout, vocabulary, learner data, Mock eligibility, reserve/review gates, Robot Buddy and GitHub Pages-only architecture remain unchanged. Exact candidate source/test HEAD `ad6401282fdb6cf86e2321339ee4181d2fc2fb21` passed GitHub Validate [run 46120842790](https://github.com/vuphuc1996/Toeic/actions/runs/46120842790) (151/151 steps; 855 Python tests) and GitHub Pages build/deploy [run 46120842377](https://github.com/vuphuc1996/Toeic/actions/runs/46120842377). The environment URL is https://vuphuc1996.github.io/Toeic/; `main` remains unchanged.

## v2.95.81 — Part 7 Evidence Guard Hardening (2026-11-28)

- Hardened Part 7 cross-document evidence validation: declared document labels must be non-empty strings and unique after whitespace/case normalization.
- Evidence source labels must be non-empty strings, distinct after normalization and resolve unambiguously to declared documents. Each source must have one non-empty string quote that matches that document's content.
- Replaced loose substring validation of `evidenceBasis` with whole-phrase matching to prevent partial-word false positives.
- Added regression tests for duplicate document labels, repeated source labels, non-string labels/quotes and partial-label matches.
- Preserved 1,103 mapping links / 638 stable question IDs; 22/27 TOEIC criteria and 28/33 total instrumented criteria. No reserve item is promoted.
- No canonical vocabulary or question identities, answer keys, Mock eligibility, learner IndexedDB schema/data, UI, navigation, Robot Buddy behavior or hosting architecture changed. Version/cache markers are synchronized for this release.
- Exact source/test HEAD `047781760d0c34788e9153cc402efdec605c3d5f` passed GitHub Validate [run 46118675768](https://github.com/vuphuc1996/Toeic/actions/runs/46118675768) (151/151 steps; 853 Python tests) and GitHub Pages build/deploy [run 46118675714](https://github.com/vuphuc1996/Toeic/actions/runs/46118675714). Candidate-only; `main` remains unchanged.

## v2.95.80 — Criterion Mapping Coverage & Source Evidence Hardening (2026-11-28)

- **21 additional canonical mappings:** Grammar form recognition `1 → 10`; Listening Part 3 speaker/action `1 → 10`; Part 3 conversation purpose `5 → 7`; Part 4 talk purpose `1 → 2`.
- **Stable identity:** no new bank questions, resources, question keys, choice IDs or answer keys. The map increases from 1,082 to 1,103 links while remaining at 638 unique stable question keys.
- **Part 7 cross-document guard:** only internally reviewed resources qualify; each mapped question must cite at least two distinct declared source documents and one matching quote per source.
- **No threshold inflation:** Part 1 criteria remain 8 each, Part 3 purpose 7, Part 4 purpose 2, and Part 7 cross-document 2. Five unsupported TOEIC criteria stay uninstrumented; reserve gates remain unchanged.
- **Outcome totals:** still 22/27 TOEIC criteria and 28/33 total Foundation + TOEIC criteria instrumented. The provisional weighted build index remains 73.73%.
- **Protected boundaries:** no UI, learner progress, IndexedDB v1, vocabulary, item bank text, answer keys, Mock eligibility, reserve state or Robot Buddy behavior changed.
- **Acceptance (2026-11-28):** exact candidate source/test HEAD `84a6b55b53c5d07a6f127c06234605efc0098edd` passed GitHub Validate [run 46107947688](https://github.com/vuphuc1996/Toeic/actions/runs/46107947688) and Pages build/deploy [run 46107947573](https://github.com/vuphuc1996/Toeic/actions/runs/46107947573). Validate completed 151/151 steps; full Python discovery 850 tests PASS; mapping audit 1,103/1,103 and version synchronization PASS. FullSource ZIP, installed-PWA/offline propagation and physical-device QA remain unverified; `main` is unchanged.

## v2.95.79 — Package Metadata Synchronization & Version Guard Hardening (2026-11-28)

- **Canonical version registry:** register the top-level `package.json` version alongside `data/manifest.json` and the existing app, HTML, Service Worker and documentation markers.
- **Fail-closed marker validation:** the package marker must occur exactly once. A missing or duplicated marker is a structure error and stops `--apply` before any file is written.
- **Regression coverage:** add mismatch detection, dry-run immutability, successful package synchronization, and missing/duplicate marker safety tests.
- **Release shell:** bump synchronized source and cache keys to v2.95.79; update the current version ledger and release reports.
- **Protected boundaries:** no learner-facing UI, vocabulary/content records, question/choice/answer keys, eligibility flags, IndexedDB schema/data, Robot Buddy behavior or hosting configuration are changed. `main` remains untouched.
- **Acceptance (2026-11-28):** v2.95.79 source commit `76ca52457929493a2a587f7673367bc29eeace49` passed GitHub Validate [run 46105814708](https://github.com/vuphuc1996/Toeic/actions/runs/46105814708) and Pages build/deploy [run 46105814298](https://github.com/vuphuc1996/Toeic/actions/runs/46105814298) on the same exact SHA. Validate completed 151/151 steps; full Python suite 848 tests PASS; version synchronizer 19 markers PASS. FullSource ZIP, installed-PWA/offline propagation and physical-device QA remain unverified; `main` is unchanged.

## v2.95.78 — Criterion-level TOEIC Learning Outcome Evidence (2026-11-28)

- **Question-to-criterion map:** Adds 1,082 stable question-to-outcome links across 638 unique question IDs. 22/27 TOEIC criteria now have explicit criterion-level evidence paths; five remain visible but intentionally uninstrumented.
- **Runtime evidence:** Extends the existing local `objectiveProgress` ledger to record criterion-specific correctness, attempt timing, delayed recall and optional explanation self-reports. No IndexedDB v1 schema migration or learner data reset is introduced.
- **Rubric support:** Grammar and Reading Part 5 expose optional three-point explanation self-reports after completed questions. These are learner self-reports, not automated or independent grading.
- **Progress dashboard:** Adds an expandable 27-criterion TOEIC matrix and criterion-specific recall cards under the existing Learning Outcome dashboard. Existing layout and navigation are preserved.
- **Review protections:** Listening reserve remains excluded from mapping; Reading Part 7 second-review and Separate Part 5 independent-review gates remain in force. Five criteria without a defensible tag/rubric are not scored.
- **Progress reporting:** The provisional weighted measurable curriculum-build index recalculates to 73.73% because criterion-level evidence collection is now instrumented; this is not learner mastery, official TOEIC readiness or total system completion.
- **Preserved data:** Canonical vocabulary, all 831 assessment/support records, question/choice IDs, answer keys, Mock eligibility, learner IndexedDB schema and GitHub Pages-only architecture remain unchanged.
- **Hosted acceptance (2026-11-28):** GitHub Validate PASS ([run 46100106836](https://github.com/vuphuc1996/Toeic/actions/runs/46100106836); 846 Python tests PASS) and GitHub Pages build/deployment PASS ([run 46100106757]) on exact candidate HEAD `0187b446123fca1a8708b496e971e18b19a46c57`. Installed-PWA/offline, physical-device QA and FullSource ZIP package verification remain unverified; `main` was not changed.

## v2.95.77 — Migration Compatibility & CI Recovery (2026-11-27)

- **Migration Profile Compatibility:** Extended all 7 existing legacy migration repair profiles (`979`, `992`, `1026`, `1063`, `1100`, `1137`, `1141`) in `manifest.json` with the exact 40 canonical IDs from Batch 028, and added a new exact profile for the 1,181-word v2.95.75 snapshot (`1181`) with those 40 Batch 028 IDs.
- **CI Recovery & Integrity Fix:** Resolved the vocabulary release integrity test failure (`1221 !== 1181` in `vocabulary-release-integrity.mjs`), updating all assertions, snapshot restoration checks, and test feedback for the 1,221-word inventory (`v2.95.76` / `v2.95.77`).
- **Version Synchronization:** Synchronized release version markers, application cache keys (`__release=2.95.77`), and Service Worker precache URLs across all 7 synchronized files via `tools/sync-version.py`.
- **Preserved Boundaries:** Maintained all 1,221 canonical words, all 831 question/support items, Mock eligibility rules, learner IndexedDB schema, and UI/UX layout unchanged. `main` branch remains untouched.
- **Hosted CI recovery (2026-11-28):** Four candidate-only hotfix commits completed the v2.95.77 CI recovery: historical Batch 027 and Batch 028 tests now read the current manifest version without rewriting their historical batch metadata; the release acceptance runner invokes the sharded test suite with safe `--resume`; and Batch 026's 1,141-word migration-profile test now asserts the exact cumulative 80 IDs from Batch 026 plus Batch 028. GitHub Validate and GitHub Pages build/deployment both passed on candidate HEAD `c9e1149352624a729e6c0881905a8d8384f0993e`. Installed-PWA/offline and physical-device QA remain unverified; `main` was not changed.

## v2.95.76 — TOEIC Vocabulary Batch 028 & Listening Translation Completion (2026-11-27)

- **Vocabulary expansion:** Added 40 original project-authored canonical headwords for Contracts / Legal Administration and Facilities / Property Maintenance. The dictionary grows from 1,181 to 1,221 records. Existing canonical IDs/headwords/senses are preserved; Batch 028 IPA is left blank pending exact source verification, no Word Family links are inferred, and CEFR remains an editorial estimate.
- **Listening translation completion:** Added Vietnamese transcript translations to 8 existing Part 3/Part 4 resources whose unit-level translations were missing. All 295 Listening units now expose a Vietnamese transcript translation. No segment transcript, question/choice ID, answer key or editorial status changed.
- **Progress measurement:** Recomputed the existing provisional weighted measurable build index to 57.07% using the unchanged weights/denominators. This is not overall system completion, learner mastery or TOEIC readiness.
- **Assessment protection:** The 831 existing seven-part/support records remain unchanged; 302 Mock-eligible questions and 360 reserve items retain their current boundaries. No reserve is promoted by automated validation or translation work.
- **Historical tests and CI:** Added Batch 028-specific tests; updated Batch 026/027 historical snapshot reconstruction to remove later Batch 028 additions before asserting historical graph states; registered explicit test steps in GitHub Actions.
- **Release shell:** Updated manifest/package/app/HTML/Service Worker/mock-engine release cache keys and documentation to v2.95.76. UI, IndexedDB v1, Robot Buddy privacy boundary and GitHub Pages-only hosting architecture remain unchanged.
- **Acceptance boundary:** Candidate CI, Pages deployment, installed-PWA propagation and physical-device acceptance require evidence on the exact v2.95.76 commit; no deployment acceptance is implied by this changelog.

## v2.95.75 — TOEIC 7-Part Assessment Quality, Learning Outcome Evidence & Readiness Consolidation (2026-11-27)

- **7-Part Authoritative Inventory & Quality Audit (Workstreams A & B):** Added `tools/audit-seven-part-content.py` and updated `tools/editorial_inventory.py` + `tools/audit-toeic-coverage.py` to separate `APPROVED_FOR_MOCK` (`102` Listening + `200` Reading = `302Q`), `HUMAN_REVIEW_REQUIRED` (`193` Listening + `87` Reading Part 7 + `80` Separate Part 5 = `360Q`), and `PRACTICE_SUPPORT` (`169` Grammar exercises across `58` lessons) totaling `831` questions across all TOEIC & Support banks (`0` structural errors, `0` duplicate stems, explicit `AI_TRIAGE / STRUCTURAL` signals without promoting reserve items).
- **33-Criterion Learning Outcome Reconciliation (Workstream C):** Reconciled `data/learning-path/objective-outcomes.json`, `tools/audit-learning-outcomes.py`, and new `tools/audit-learning-outcome-evidence.py` across all 11 objectives / 33 criteria. Foundation remains `6/6` criterion-instrumented (`6/33` / `18.2%`), while all 9 TOEIC objectives document group-level runtime instrumentation in `objectiveProgress` (`accuracy`, `durationMs`, `recallDueAt`), Part 5-only `explanation_rubric` wiring, Listening reserve exclusion, Part 1 `8/10` eligible cap, and zero CEFR/ETS certification claims.
- **Learner Evidence & Storage Resilience Hardening (Workstream D):** Fixed `completedMocks.length > 0` in `assets/js/robot-learning-insights.js` (so mock-only learners properly set `hasEvidence = true`), hardened null/non-array/boolean/empty-string numeric parsing in `robot-learning-insights.js`, `mock-score-readiness.js`, and `learning-outcome-progress.js`, added `attemptId` deduplication in `mock-score-readiness.js`, and wrapped `confirmSinglePracticeResult()`, `confirmPracticeBatchResult()`, and `saveRubric` persistence calls in `assets/js/app.js` with `try/catch` error-toast handling. Extended Node regression suites (`robot-learning-insights.mjs`, `mock-score-readiness.mjs`, `learning-outcome-progress.mjs`, `learner-data-backup.mjs`).
- **Enhanced Independent Editorial Review Packet (Workstream E):** Updated `tools/build-editorial-review-queue.py` to embed structured `editorialStatus`, `reviewScope`, `certaintyLevel`, `rationale`, `proposedCorrection`, and AI triage cross-reference fields across all `360` reserve items (`193` Listening + `87` Part 7 + `80` Separate Part 5).
- **Full-Mock Readiness Consolidation (Workstream F):** Added `tools/audit-mock-readiness.py` verifying approved-only pool readiness across Full (`200Q`), Half (`100Q`), Quick (`25Q`), and Part practice modes: Reading `200Q` packs into 2 completely disjoint 100Q forms, while Listening `102Q` supports 1 Full form (`98%` minimum reuse on a 2nd Full form) with Part 1 (`8` approved + `1` reserve = `9/12`) as a hard bottleneck even post-review. Zero ETS scaled score claims.
- **Release Shell, Test & CI Coherence (Workstream G):** Updated `tools/sync-version.py` and coherence tests to synchronize `assets/js/mock-engine.js` `__release` keys alongside `app.js` and `sw.js`, reconciled `test_project_progress_index.py` with post-Batch-047 glossary audit (`2` flagged, `56.80%` provisional index), registered new Python tests and audit steps in `.github/workflows/validate-data.yml`, and updated all release reports for `v2.95.75`.
- **Release Boundary:** Preserved all canonical vocabulary IDs/headwords/senses, question/passage/choice IDs, answer keys, IndexedDB v1 schema, UI/UX layout, and reserve exclusions. Source-verified candidate only; GitHub Actions, remote `candidate` push, GitHub Pages deployment, installed-PWA cache propagation, and physical device QA remain unverified.

## v2.95.74 — Full Data Quality, Word Family Graph Reconciliation, and Related Glossary Remediation (2026-11-27)

- **Word Family Graph Reconciliation (Part 3 A):** Resolved baseline reciprocal links in canonical vocabulary (`accessible <-> access`, `authenticate <-> authentic`, `conference <-> confer`, `consumer <-> consume`, `consumption <-> consume`, `flexibility <-> flexible`, `guide <-> guidance`, `guideline <-> guidance`, `month <-> monthly`, `utilize <-> utilization`); eliminated self-referential links (`hire -> hire`, `utilization -> utilization`). Canonical graph now features 1,181 headwords, 331 headwords with family, 428 directed links, 0 target POS mismatches, 0 non-reciprocal links, and 0 duplicate links. Categorized and audited all 50 missing canonical targets into 4 taxonomy groups in `patches/v2.95.74/word-family-audit-ledger.json` without inserting synthetic headwords.
- **Related Glossary Remediation — Batch 047 (Part 3 C):** Remediated all 52 unglossed / missing-metadata entries in `data/related-terms.json` with verified, concise definitions, proper parts of speech, and source URLs from Wiktionary/Cambridge Dictionary; replaced placeholder definition on `once-a-year`. Preserved all 567 terms identities, Vietnamese meanings (`meaning_vi`), and relation anchors. Quality audit flagged entries reduced from 54 to 2 (only low-priority `short-definition-review` on `annually` and `directive`). Reversible historical reconstruction verified down to pre-047 base SHA-256.
- **US IPA Review Queue & Triage Policy (Part 3 B):** Published `docs/reports/MISSING_IPA_REVIEW_QUEUE_v2.95.74.json` and Markdown report triaging all 79 missing US IPA entries across 4 clear phonetic categories (heteronyms/variants, multi-word compounds, specialized derivatives, multi-stress candidates) under a strict zero-guesswork policy with 0 speculative insertions.
- **Test Engineering & CI Hardening:** Fixed `tools/tests/test_project_progress.py` to calculate progress metrics dynamically; created `tools/tests/test_related_glossary_batch_047.py` and `tools/tests/test_word_family_batch_027.py`, registering both in `.github/workflows/validate-data.yml`.
- **System Boundaries & Governance:** 1,181 canonical headwords, stable IDs, question/choice IDs, answer keys, reserve questions, IndexedDB schema, and Mock eligibility remain protected and unchanged.


## v2.95.72 — Vocabulary Batch 026, Related Glossary Batch 046, and measurable progress update (2026-11-26)

- Reconciled workspace baseline cleanly from GitHub `vuphuc1996/Toeic` `main` commit `256ca21461e78a7685bed773ddd622a64050e33a` (`v2.95.71`: 1,141 canonical headwords, 567 Related Glossary entries), resolving the initial `.70`/`.71` shell mismatch.
- **Vocabulary Expansion — Batch 026:** Added 40 verified high-frequency TOEIC canonical headwords selected from the 90 missing Word Family targets (`1,141 → 1,181`), complete with stable canonical IDs, verified Wiktionary/FreeDictionary definitions paraphrased into concise TOEIC senses, verified single-pronunciation CMUdict US IPA (`tools/cmudict_ipa.py`), >=3 TOEIC collocations, original >=7-word TOEIC examples, and reciprocal `word_family` links back to source canonical headwords. Existing 1,141 canonical records, IDs, headwords, senses, and existing relationships were preserved untouched; all 72 pre-existing Vietnamese sense-anchor mismatches and 10 non-reciprocal links remain untouched for independent editorial review.
- **Related Glossary Remediation — Batch 046:** Remediated 65 pre-existing glossary rows using verified Wiktionary/FreeDictionary/Cambridge Dictionary evidence (36/37 placeholder definitions, 2/2 missing-provenance rows `challenger`/`rival`, and 27 high-priority missing-definition relation targets). Preserved all 567 term identities, all `meaning_vi`, and all relation arrays; updated only `pos`, `definition_en`, `source`, `sourceUrls`, and `sourceRelease`. Kept 54 unsupported/compound/short-definition entries flagged (`once-a-year` stays flagged as placeholder-definition; 51 missing-definition, 52 missing-pos, 1 missing-source-provenance, 2 short-definition-review, 0 duplicates).
- **Measurable progress & quality engineering:** Added Batch 026 and Batch 046 regression suites (`test_vocabulary_batch_026.py`, `test_related_glossary_batch_046.py`), extended `glossary_test_helpers.py` with `restore_batch_046`, registered both tests in `.github/workflows/validate-data.yml`, and updated live audit/count expectations cleanly. Weighted measurable build index rose from `54.47%` to `55.88%` (provisional model).
- **Boundaries:** UI layout, IndexedDB learner schema/records, TOEIC question/choice IDs, answer keys, reserve-pending items, Mock eligibility, Robot Buddy behavior, and static GitHub Pages PWA architecture remain unchanged. Hosted GitHub Actions, live Pages deployment, installed-PWA offline propagation, and physical-device acceptance remain unverified.


## v2.95.71 — Related Glossary Batch 045 and measurable progress dashboard (2026-11-26)

- Enriched 23 existing Related Glossary relation targets with POS, concise English definitions paraphrased from Cambridge Dictionary indexed entry excerpts, exact source URLs and release provenance. Selection required an existing canonical synonym/antonym anchor; no new glossary rows or canonical headwords were added.
- Preserved all 567 term identities, Vietnamese meanings and relation arrays. Only `pos`, `definition_en`, `source`, `sourceUrls` and `sourceRelease` were updated on the 23 pre-existing rows. Independent editorial review remains pending because direct source-page fetch was not consistently available; the ledger records the indexed-excerpt evidence basis.
- Quality screening changed from 142 to 119 flagged glossary rows (−23): missing definitions 92→78, placeholders 46→37, missing POS 138→115, missing provenance 48→39. Duplicate normalized-term groups remain zero. The audit is a screening tool, not editorial approval.
- Added a reproducible, explicitly provisional weighted progress index with published denominators and weights. Current value is 54.47%; it is not an official total-system completion or production-readiness score. Unmeasured Grammar/Listening/Reading targets, S&W, Mock acceptance, external review/calibration, deployment/device verification and learner mastery are excluded.
- Added regression coverage for Batch 045 and the progress formula; updated historical snapshot reconstruction so earlier glossary tests reverse Batch 045 before older batches. Updated the Node placeholder assertion and CI discovery steps. The Word Family CI report path is now derived from `data/manifest.json` instead of remaining hard-coded to `.68`.
- The CMUdict missing-IPA review still produced no safe automatic candidates (79 reviewed; 49 ambiguous multi-pronunciation records, 25 no exact key, 5 conversion failures). No IPA was invented or automatically inserted.
- No canonical vocabulary IDs/headwords/senses/relations, question/choice IDs, answer keys, learning-bank records, Mock eligibility, learner IndexedDB schema/records, UI layout or hosting architecture were changed.
- Local verification, exact predecessor comparison, Python/Node results, package replay and checksums are recorded in `docs/reports/*v2.95.71*`. Hosted GitHub Actions, live Pages deployment, installed-PWA offline/update behavior and physical-device acceptance remain unverified.


## v2.95.70 — one-way assessment confirmation and safe Foundation persistence (2026-11-26)

- Removed the post-completion “Quay lại kiểm tra” action from every shared assessment-result surface. The result prompt now exposes exactly one explicit action: “Xác nhận & xem đáp án”. The Learning Focus X/Escape affordance remains wired to the same confirmation handler; it is not a separate return path.
- Removed the legacy practice/Foundation return handlers and the “Các lựa chọn tạm đã được lưu…” toast. Drafts remain persisted while questions are being answered; the change does not clear or migrate draft data when the summary opens.
- Hardened Foundation result persistence: updated progress is computed into a separate next-state object, persisted to the appropriate localStorage key first, and only then assigned to in-memory committed progress and allowed to reveal review. A storage failure throws through the existing result error handler and preserves the pending result and staged selections for retry.
- Added behavioral and source-contract regression tests for the single-action result surface, absence of return routes, and both successful/failed Foundation persistence. Updated old practice-history test boundaries and registered the new Node regression in GitHub Actions.
- No UI layout redesign, vocabulary/question/choice IDs, answer keys, learning-bank content, Mock eligibility, learner IndexedDB schema or stored draft format changed. GitHub Pages/GitHub-only architecture remains unchanged. Hosted Actions, live Pages deployment, installed-PWA/offline propagation and physical-device acceptance require separate verification.

## v2.95.69 — Related Glossary Batch 044 and historical regression alignment (2026-11-26)

- Closed a release-shell defect found by full regression: `sw.js` had a `.69` cache namespace while 42 `REQUIRED`/`APP_SHELL` URLs and 17 `app.js` local module imports still used `.68`. `tools/sync-version.py` now scans and synchronizes both complete URL sets; tests verify stale-key detection, apply and clean check. Current `.69` counts are 17/17 and 42/42.
- Final local verification: Python 104/104 modules and 785 cases (784 PASS, one accepted Git-metadata-dependent SKIP, zero failures); Node 44/44 PASS. The Word Family test and Robot Buddy layout test now derive release/result-surface behavior from the current source rather than stale hard-coded `.68`/stacked-modal expectations.
- Word Family audit remains read-only. Its 90 missing canonical targets, 1 POS mismatch, 72 Vietnamese sense-anchor mismatches and 10 non-reciprocal links are retained as review flags; no canonical links were auto-repaired.

- Enriched 15 existing Related Glossary rows with POS, concise English definitions paraphrased from Cambridge Dictionary entry excerpts, source URLs and a release/source provenance marker. Each row was selected only when an existing canonical vocabulary synonym/antonym edge provided a defensible relation anchor. No glossary row, canonical headword or vocabulary ID was added or removed.
- Preserved all 567 glossary terms, every Vietnamese meaning and the relation graph. The change is limited to approved glossary metadata fields (`pos`, `definition_en`, `source`, `sourceUrls`, `sourceRelease`) for 15 existing rows. No IPA or example sentence was added.
- Quality audit improved from 157 to 142 flagged entries (−15): missing definitions 103→92, placeholders 50→46, missing POS 153→138, missing provenance 52→48; duplicate normalized-term groups remain zero. The audit remains read-only and 142 outstanding rows remain in the review queue.
- Added a guarded Batch 044 patch and ledger, five direct regression tests, a GitHub Actions step, and historical reconstruction updates. Earlier tests now reverse Batch 044 before reconstructing their pre-batch snapshots; the flashcard completion test now asserts reuse of the active Learning Focus surface instead of the obsolete stacked-overlay behavior.
- Cambridge Dictionary excerpts were reviewed on 2026-11-26 and definitions are paraphrases rather than copied text. Some direct page requests returned HTTP 403, so the ledger explicitly describes the evidence as indexed excerpts and marks independent editorial review as pending. No uncertain senses or pronunciations were auto-applied.
- Canonical vocabulary IDs/headwords/senses/relations, question and choice IDs, answer keys, Mock eligibility, protected learning-bank content, learner IndexedDB schema/records, Robot Buddy behavior and UI layout were not changed. GitHub Pages/GitHub-only architecture remains; no backend/Cloudflare service was added.
- Full release verification, Python inventory outcomes, exact Patch replay and package hashes are recorded in `docs/reports/*v2.95.69*`. Hosted GitHub Actions, live Pages deployment, installed-PWA cache/offline propagation and physical-device acceptance remain unverified until deployed and tested.

## v2.95.68 — single-surface assessment results, longer completion confetti and historical checksum repair (2026-11-26)

- Assessment results raised while a Learning Focus session is active now render inside the existing `learningFocusDialog` content area. Any previously open shared modal is closed first, and the result flow no longer opens a second `modalLayer` over the existing session; the shared modal layer remains available for modal-only workflows and nested review dialogs.
- The previous focused-learning content is temporarily hidden and made inert, not destroyed; its visibility, ARIA state, header and close-button attributes are restored after the result is confirmed. The existing result commit, safe X/Escape close and return-to-check logic are reused. No answer is revealed before confirmation.
- Extended completion confetti from 1.65 seconds to 2.4 seconds, with the existing stagger (up to 0.48 seconds), giving a maximum visual window of about 2.88 seconds. The reduced-motion rule remains in effect.
- Repaired the historical Batch 036 checksum reconstruction helper. It now restores the six Batch 025 Word Family fields to their explicit `before: []` snapshots before reversing the v2.95.54 vocabulary patch. The expected historical checksum is reproduced; the historical ledger and canonical data are not rewritten.
- Added an active-Learning-Focus assessment-result workflow test and registered it in GitHub Actions. Also corrected the current Word Family audit output paths to the new release key.
- No canonical vocabulary IDs/headwords/relations, TOEIC question/choice IDs, answer keys, Mock eligibility, learning-bank JSON, learner IndexedDB schema/records, Robot Buddy behavior or UI layout were changed. GitHub Pages/GitHub-only hosting remains; no backend or Cloudflare service was added.
- Local verification and limitations are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.68.md`. Full Python discovery did not finish in the available execution window; hosted Actions, deployment and physical-device acceptance remain unverified.

## v2.95.67 — Word Family graph integrity and sourced reciprocal enrichment (2026-11-26)

- Added six reciprocal, sense-matched Word Family links across three existing headword pairs: apologize/apology, subscribe/subscription and transport/transportation. All target spellings, POS labels and Vietnamese sense anchors come from existing canonical records; Cambridge Dictionary entries were checked for the relationships.
- Added a source ledger (`data/vocabulary/batch-025.json`) and regression coverage. No new headwords or IDs were introduced, and no existing sense, definition, IPA, example, verb form, synonym, antonym, question, choice, answer key or Mock eligibility changed.
- Added a read-only Word Family Graph Audit covering missing canonical targets, target POS mismatches, Vietnamese sense-anchor mismatches, non-reciprocal relationships, duplicates and malformed data. Review flags are not auto-repaired.
- Re-keyed every remaining v2.95.66 `__release` URL in `sw.js`, `assets/js/app.js` and `assets/js/mock-engine.js` to v2.95.67. The Service Worker update regression now derives the expected key from the worker's release marker; this catches stale precache URLs on future bumps.
- Kept the PWA UI and Robot Buddy behavior unchanged. Learner IndexedDB schema/records and privacy boundary are unchanged.
- Safe CMUdict preview still finds no auto-apply candidates among the 79 missing US IPA entries; no pronunciation was invented or automatically applied. Related Glossary definition placeholders are not rewritten without source/sense evidence.
- Local structural/content validation, focused tests and package replay are recorded in the v2.95.67 release reports. Hosted GitHub Actions, Pages deployment and physical-device acceptance remain unverified.

## v2.95.66 — Runtime shell coherence and CI regression hardening (2026-11-25)

- Fixed the Batch 022 CI contract: its regression now verifies the actual `unittest discover` invocation rather than looking for a source-file path that GitHub Actions does not contain.
- Prevented mixed-release PWA startup. Entry HTML now uses release-keyed manifest, CSS and module URLs; app.js and its local ES-module dependencies carry the same release key; data URLs retain a second release key that older Service Workers do not normalize away.
- Changed root navigation to serve the active Service Worker's cached index until a waiting update is explicitly accepted. This keeps the HTML shell and cache-first assets on one release while the new worker waits.
- Added startup HTML/JavaScript release alignment validation, a required bindEvents DOM-target contract, release-shell/offline-precache tests and a Service Worker regression for fresh HTML arriving while an old worker is active.
- No vocabulary content, Related Glossary terms, canonical IDs/relations, question/choice/answer-key data, Mock eligibility, learner IndexedDB schema/data or Robot Buddy privacy boundary changed. No UI redesign or backend was introduced.

## v2.95.65 — Batch 035 Cambridge historical tests and single modal overlay (2026-11-25)

- Replaced the stale split Cambridge Batch 035 test module that was present in the GitHub runner but absent from v2.95.64 FullSource. The compatibility suite now reconstructs the historical Batch 035 state from the current 567-row Related Glossary by reversing later additions/corrections and validates the original eight records, their exact source ledger, relation anchors and pre-batch file hash. It does not freeze the current glossary at 553 rows or compare the corrected `article` row with an obsolete pre-correction value.
- Preserved both Batch 035 test modules under the existing `test_related_glossary_batch_035*.py` selector. The exact GitHub Actions discovery command now selects 10 tests and passes locally.
- Removed the duplicate `modalBackdrop` full-screen element and `.modal-backdrop` styling. The existing `learningFocusBackdrop` is now the only dimming/blur surface; `modalLayer` is a transparent panel layer nested inside it. Modal-only mode hides the focus dialog, while a modal opened during focused learning leaves the active workspace intact.
- Unified modal show/hide/ARIA/body-scroll handling. Closing an ordinary modal hides the shared root; closing a nested modal preserves the active learning session. Modal layer `[hidden]` states use selector specificity instead of unnecessary `!important` declarations.
- Added a dedicated shared-overlay contract test and a fast GitHub Actions step. The modal-dismissal simulation verifies modal-only and active-focus modes, safe close behavior and no duplicate backdrop element. The design-token baseline identity was reconciled with the selector migration; the intentionally removed duplicate backdrop-background finding was retired.
- No glossary content, vocabulary IDs/headwords/relations, question/choice IDs, answer keys, learner IndexedDB records/schema, mock eligibility or Robot Buddy data boundaries changed. UI layout was not redesigned; no Cloudflare/backend or external data service was introduced.
- Local verification and known limitations are documented in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.65.md`. Hosted GitHub Actions, Pages deployment, installed-PWA cache/offline and physical-device behavior remain unverified until a real repository push and device acceptance.

## v2.95.64 — GitHub commit-readiness and CI reliability hardening (2026-11-25)

- Added a dependency-free Git commit-readiness audit and a dedicated integration test suite. The check validates staged/clean Git state, case-insensitive path collisions, Windows-reserved names and characters, symlinks, large files, accidental release ZIP/checksum artifacts, expected `.gitignore` coverage, LF attributes and whitespace in the current commit/staged diff. It does not stage, commit or mutate Git state.
- Added `.gitattributes` rules to normalize text files to LF and preserve media as binary. Expanded `.gitignore` for Python/test caches, local virtual environments, logs, editor/OS files and generated release archives/checksums. Added workflow path filters for both Git hygiene files.
- Pinned `actions/checkout`, `actions/setup-python` and `actions/setup-node` to verified full commit SHAs (`v7.0.1`, `v7.1.0`, `v7.1.0`) and set checkout depth to 2 so CI can verify the current commit diff without scanning legacy history.
- Repaired repository-integrity discovery logic to include the documented default `unittest discover` pattern `test*.py`; new test modules are no longer falsely reported as uncovered when the workflow's full discovery step selects them. CI coverage now detects duplicate Python test selectors and duplicate step labels.
- Removed two duplicate Python test executions (Batch 021 and safe missing-IPA backfill) without reducing module coverage. Replaced the hand-maintained `py_compile` file list with `compileall -q tools` so future helper/test modules are syntax-checked automatically.
- No vocabulary, Related Glossary, question/choice IDs, answer keys, learner data/IndexedDB schema, UI layout, PWA runtime behavior, service worker cache or GitHub Pages architecture changed.
- Local focused tests and commit-preflight results are documented in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.64.md`. Hosted GitHub Actions and actual Windows/macOS client commit behavior remain unverified.

## v2.95.63 — CI test discovery and safe answer-result modal lifecycle (2026-11-25)

- Fixed the GitHub Actions Batch 035 unittest discovery contract by changing its selector to `test_related_glossary_batch_035*.py`. The wildcard selects both the existing Batch 035 module and a split Cambridge module such as `test_related_glossary_batch_035_cambridge.py`; the repository preflight and CI coverage regression both verify this.
- Fixed the answer-result modal close lifecycle. Result, explanation-review and auto-advance-wait states now expose a visible close control and share one state-aware close dispatcher for the X button and Escape key. A result-modal close commits the pending result through the existing confirmation path; closing explanation review preserves the saved answer and leaves inline feedback available; closing the wait modal cancels auto-advance while keeping the current question.
- Added keyboard focus to the result and auto-advance close controls, clears stale modal classes/type/content on close, and serializes pending confirmation actions to prevent duplicate commits. Backdrop clicks remain conservative while a result is pending; explicit X/Escape remain available.
- Retained the existing completion modal and its three statistics (Đúng / Chưa đúng / Tổng câu), with the existing confirmation gate before answers and explanations are revealed. No new modal design or navigation was introduced.
- Added the modal-dismissal regression suite and CI registration; expanded CI coverage tests to match `unittest discover` glob semantics and prove the Batch 035 Cambridge split module is selected.
- No vocabulary/Related Glossary content, canonical IDs/headwords/relations, question IDs, choice IDs/order, answer keys, Mock eligibility, learner IndexedDB schema/data or Robot Buddy boundary changed. No service-worker storage schema or backend was added.
- UI layout remains frozen. Product remains GitHub Pages/GitHub-only; Cloudflare and backend services remain out of scope. Local checks are in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.63.md`; hosted Actions, deployed Pages, real PWA cache/offline behavior and physical devices remain unverified.

## v2.95.62 — Related Glossary Batch 043: twenty-one sourced existing relation targets (2026-11-25)

- Enriched 21 existing Related Glossary rows with paraphrased English definitions, POS and Cambridge Dictionary provenance, selected only where a current vocabulary synonym/antonym relation provided a defensible sense anchor. No glossary rows or canonical vocabulary headwords were added or removed.
- Added guarded patch `patches-related-terms/v2.95.62/related-terms-043.json`, a source/provenance ledger, six dedicated regression tests and historical reconstruction updates so Batch 038–042 tests reverse Batch 043 before restoring earlier snapshots.
- Quality audit improved from 178 to 157 flagged rows (−21); missing definitions 111→103, placeholders 63→50, missing POS 174→153, and missing provenance 65→52. Duplicate normalized-term groups remain zero. Relation coverage remains 556/804.
- Preserved all 567 glossary term identities and Vietnamese meanings. Existing canonical vocabulary IDs/headwords/senses/relations, question and choice IDs, answer keys, Mock eligibility, learner IndexedDB data/schema and Robot Buddy boundary were not changed.
- Cambridge definitions are paraphrased from indexed entry excerpts reviewed 2026-11-25. Direct page fetch status was not asserted, and independent editorial review remains pending; no IPA or example sentences were invented or added.
- GitHub Pages/GitHub-only architecture and frozen UI remain. Local validators and tests are documented in `docs/reports/TEST_REPORT_TOEIC_Dictionary_v2.95.62.md`; hosted Actions, actual Pages deployment, offline/cache propagation and physical-device tests remain unverified.

## v2.95.61 — Related Glossary Batch 042: twenty sourced existing targets (2026-11-25)

- Enriched 20 existing Related Glossary targets with English definitions and POS: 16 Cambridge Dictionary paraphrases aligned to their existing relation anchors, plus 4 exact multi-sense definition sets copied from current canonical vocabulary entries (`guarantee`, `monthly`, `schedule`, `weekly`).
- Added exact-old-value and file-SHA-guarded patch `related-terms-042.json`, provenance/sense-alignment ledger, and five regression tests. Historical glossary reconstruction tests now reverse Batch 042 before replaying older batches; assertions are preserved.
- Quality audit improved from 198 to 178 flagged rows, 131 to 111 missing definitions, and 190 to 174 missing POS. Placeholder count remains 63; no unsupported placeholder was converted. Relation coverage remains 556/804, with 248 distinct missing relation terms.
- Preserved all 567 term identities and Vietnamese meanings; no canonical headword/ID/relation array, question/choice ID, answer key, Mock eligibility, learner data/IndexedDB, Robot Buddy privacy boundary, UI layout or hosting architecture changed.
- Cambridge entry excerpts were reviewed on 2026-11-25; direct fetch was unavailable for some pages (HTTP 403), and independent editorial review remains pending. No example sentences or IPA were copied or invented.
- Local validators, focused Python/Node tests, source/package integrity and exact Patch replay are recorded in the v2.95.61 reports. Hosted GitHub Actions/Pages and physical-device acceptance remain unverified.

## v2.95.60 — consolidated IPA and Related Glossary review queues (2026-11-24)

- Consolidated a deterministic, read-only missing-US-IPA queue from exact-headword CMUdict matching. The queue records 79 missing-IPA entries: 5 single-pronunciation candidates, 49 multiple-variant review cases and 25 with no exact dictionary key. No IPA was converted, approved or applied automatically.
- Added a Markdown renderer for the IPA queue, preserving ARPABET variants and clearly distinguishing candidate evidence from editorial approval.
- Regenerated the Related Glossary quality audit and enrichment queue: 567 entries scanned, 198 flagged, 0 duplicate normalized-term groups; the queue prioritizes definition blockers using existing relation frequency and source-headword references.
- Reconciled the candidate audit, missing-IPA report and glossary reports as versioned artifacts. All tools are read-only with respect to canonical learning content.
- Added regression coverage for IPA queue rendering, variant retention, count reconciliation and no-auto-apply policy.
- No vocabulary definitions, IPA, POS, translations, provenance, IDs, relations, questions, answer keys, learner data, IndexedDB schema, Mock eligibility, UI or deployment architecture changed.

## v2.95.59 — transparent item-complexity review queue (2026-11-24)

- Added a deterministic, read-only inventory of observable Listening/Reading item features: source length, prompt length, answer-option length spread, inference/purpose wording and multi-document indicators.
- The report is explicitly non-calibrated: it does not assign CEFR/ETS difficulty, estimate psychometric parameters, certify answer keys or approve Mock eligibility. Existing `level` labels are displayed as supplied and are not reinterpreted.
- Every current Listening/Reading question is indexed once; reserve-pending items are explicitly labelled not Mock eligible. No content, question IDs, choice IDs/order, answer keys, reserve state, learner records or IndexedDB schema changed.
- Added regression coverage and GitHub Actions syntax/test/report-generation steps. This work completes the structural triage component of Stage 2 item 9; independent review and psychometric calibration remain open.

## v2.95.58 — first-attempt learning outcome evidence (2026-11-24)

- Added separate first-attempt accuracy metrics to the read-only learning-outcome summary, alongside the existing latest-attempt metric. The first-attempt denominator includes only unique items with a valid recorded first attempt; retry attempts never overwrite that initial result.
- Added `firstAttemptItems`, `firstAttemptCorrect`, `firstAttemptAccuracy` and `firstAttemptAccuracyPercent` to the summary API. No new storage fields or IndexedDB schema changes are required because the existing attempt history is the source.
- Legacy or malformed item records without a usable attempt history are excluded from first-attempt calculations rather than having the latest result misrepresented as an initial result.
- Added runtime regressions proving first-attempt and latest-attempt accuracy can diverge after a retry and that repeated attempts do not inflate the unique-item denominator.
- Reconfirmed that answer-position shuffle certificates and stable choice identity already exist in the v2.95.57 baseline; no duplicate reorder or answer-key mutation was performed.
- No UI redesign, learner data migration, vocabulary/question content, IDs, answer keys, Mock eligibility, reserve status or Robot Buddy access changes.

## v2.95.57 — answer leakage and distractor-overlap diagnostics (2026-11-24)

- Added a deterministic, read-only diagnostic for question-stem lexical cueing, correct-answer/distractor token overlap, and keyed-answer length imbalance across 177 Mock-eligible Listening Part 3/4 and Reading Part 7 questions; both Listening and Reading reserve queues are excluded.
- Current triage flags 6/177 questions: 2 Part 3, 1 Part 4 and 3 Part 7. These are review signals only; long answers and lexical overlap can be legitimate.
- Added six focused Python tests and dedicated GitHub Actions steps for syntax, tests and report generation.
- No question text, answer keys, choice order/IDs, source evidence, Mock eligibility, reserve status, learner data/schema, UI or Robot Buddy scope changed. Listening reserve questions remain excluded.
- The audit is lexical/length triage only; it cannot prove semantic uniqueness, identify paraphrase errors or provide psychometric/ETS calibration.

## v2.95.56 — Listening Mock form-diversity gate (2026-11-24)

- Listening trend readiness now verifies distinct Listening question-ID sets across the three most recent completed Full Mock attempts; repeated attempts using the same Listening form no longer unlock a Listening trend.
- Reading trend calculation remains independent and unchanged. Listening history without question IDs fails closed rather than being assumed to represent an independent form.
- Distinct forms disclose their question overlap; overlap of 90% or more triggers an explicit caution so a nominally different form is not presented as strong independent evidence.
- Existing attempt question IDs are reused as evidence. No new learner-history schema, vocabulary/question content, answer key, choice order, Mock eligibility or IndexedDB change.
- Added regression cases for repeated forms, two distinct forms with 98% overlap, legacy records, Reading independence and Full Mock filtering.

## v2.95.55 — complete learner data backup and restore (2026-11-24)

- Added a separate full learner-data backup alongside the existing vocabulary-only JSON/CSV export. It enumerates every record in the existing IndexedDB `workspace` store and every `toeic:` localStorage key, including future/legacy app keys.
- Added SHA-256 integrity verification and strict backup type/schema/storage validation before restore. Unsupported versions, malformed records, duplicate keys, out-of-namespace localStorage keys and modified payloads are rejected before any write.
- Restore merges matching keys without clearing keys absent from the backup, downloads a pre-restore snapshot first, writes IndexedDB in one transaction, rolls back localStorage and attempts an IndexedDB rollback if cross-store restore fails, then reloads the app to hydrate runtime state.
- Requests `navigator.storage.persist()` when supported and records whether the browser granted persistent storage; this remains a browser-managed best-effort request.
- Added focused runtime and integration tests and registered both in GitHub Actions. Existing IndexedDB database/store/version and vocabulary-only import/export remain unchanged.
- No vocabulary/question content, IDs, answer keys, Mock eligibility or Robot Buddy data access changed. Physical Safari/iOS, browser quota behavior and hosted GitHub Actions remain unverified.



## v2.95.54 — independent audit Stage 1 remediation (2026-11-24)

- Applied guarded patch corrections: `appliance-n.verb_forms` is now `null`; eight inconsistent headword-level CEFR values now equal the highest CEFR level among their senses. The ninth reviewed item (`package-nv`) already followed this rule and was preserved.
- Added structural validator rule VF003 to reject empty/whitespace-only verb-form strings and CE004 to enforce the aggregate CEFR policy (A1 < A2 < B1 < B2 < C1). Added regression tests; existing rules and baselines were not relaxed.
- Confirmed the Listening reserve queue check is already data-driven in the v2.95.53 baseline and passes against 193 reserve questions; no duplicate change was made.
- Moved the two root-level v2.95.45/v2.95.46 update-note files into `docs/versions/legacy/`; added a full Python `unittest discover` step to CI.
- No IDs, headwords, topics, Vietnamese meanings, relations, question IDs, answer keys, Mock eligibility, UI features or Robot Buddy features changed.
- Independent audit remediation logs and test results are recorded in `docs/reports/INDEPENDENT_AUDIT_STAGE_1_v2.95.54.md`.

## v2.95.53 — iPad portrait responsive navigation + cross-module audit (2026-11-24)

- Fixed iPad/tablet portrait navigation: portrait tablet viewports from 641–850 CSS px now use the existing phone-style bottom navigation and mobile content flow; the sidebar is hidden.
- Preserved desktop navigation for landscape iPad Pro 11-inch M1 (approximately 1194 CSS px wide) and larger desktop/tablet landscape viewports.
- Added safe-area-aware bottom navigation, Robot Buddy positioning, modal sizing, and regression coverage for portrait/landscape breakpoint behavior.
- Corrected source/test fingerprint scope for generated Python shard, cross-module/iPad, glossary audit/queue and rendered visual evidence; generated evidence remains packaged and archive-hashed, while governance documents remain fingerprinted.
- No learner data, IndexedDB schema, vocabulary IDs, relation arrays, question IDs, answer keys, or Mock eligibility changed.
- Full cross-module audit and package evidence are recorded in the v2.95.53 release reports.

## v2.95.52 — Related Glossary Batch 041 and research-priority refresh (2026-11-24)

- Enriched eleven existing relation-target rows (`present`, `associate`, `contender`, `daily`, `deal`, `deny`, `direction`, `endpoint`, `fee`, `legitimate`, `occupation`) with Cambridge Dictionary-sourced paraphrases, POS and sense-alignment notes. Exact old-value guards and source-file SHA-256 protect every update.
- Preserved Vietnamese meanings, term identities and relation arrays. No canonical headwords, vocabulary IDs, question/answer content, learner records, IndexedDB, Mock eligibility, UI layout or hosting architecture changed.
- Updated the read-only quality audit and frequency-ranked research queue. Independent editorial review remains pending; no automatic definition invention or missing-term import was performed.
- Local full-suite, workflow replay, data validation and package acceptance results are recorded in the v2.95.52 reports. Hosted Actions, Pages, PWA cache/offline and physical-device acceptance remain unverified.

## v2.95.51 — Related Glossary Batch 040 and frequency-ranked enrichment queue (2026-11-24)

- Enriched six existing relation-target glossary entries (`charge`, `move`, `leave`, `opening`, `suggestion`, `location`) with Cambridge Dictionary-sourced paraphrases, POS and explicit sense-alignment/provenance notes. All changes use exact old-value guards and are independently review-pending.
- Added a deterministic, read-only enrichment queue ranking incomplete glossary entries by relation-reference frequency, distinct source headwords and quality priority. The report does not infer definitions or authorize automatic imports.
- Added queue contract tests and registered the queue audit in GitHub Actions syntax/test/replay workflow.
- No new glossary identities, vocabulary IDs/headwords/relations, question IDs/choices/answer keys, IndexedDB schema, learner records, Mock eligibility, UI layout or hosting architecture changed.
- Local focused tests and data/package checks are recorded in the v2.95.51 test and release-acceptance reports; hosted Actions, Pages and physical-device acceptance remain unverified.

## v2.95.49 — related glossary display safety (2026-11-24)

- Added a shared display-safety filter for related-glossary English definitions. Known editorial placeholders (including “Reference gloss for practice distractors.”) are no longer rendered as real English meanings in learner answer explanations.
- Valid definitions remain visible; Vietnamese gloss and part-of-speech metadata are preserved. This is a presentation guard only: it does not rewrite or delete glossary records.
- Added Node runtime coverage for placeholder families, valid definitions, empty/malformed values and application integration; registered the check in GitHub Actions.
- Re-audited Related Glossary: 567 entries; 227 flagged for review (223 high, 2 medium, 2 low); 150 missing definitions and 73 placeholder definitions. Coverage remains 556/804 references, with 248 unique missing terms. Missing terms are not auto-created because they lack canonical headwords and require sourced editorial review.
- No vocabulary IDs/headwords/relations, question IDs/choices/answer keys, IndexedDB schema, learner progress, Mock eligibility, UI layout or deployment architecture changed.
- Local validation and full-suite status are recorded in the v2.95.49 test report; hosted GitHub Actions, Pages and physical-device acceptance remain unverified.

## v2.95.48 — defensive learner evidence ledger (2026-11-24)

- Hardened objective resource indexing and read-only summaries against malformed resource maps, null records, invalid nested containers and malformed attempt/rubric history. Invalid nested branches are ignored by summaries and remain visible to the explicit integrity audit.
- Write paths now reject negative/non-finite timestamps and deduplicate objective IDs before storing attempts or explanation rubrics.
- The integrity audit reports latest-attempt/current-summary disagreement as a warning; it never repairs learner history. Recall-check and rubric timestamps are checked for non-negative finite values.
- Added runtime regression coverage for malformed ledgers, safe summaries, invalid timestamp rejection, duplicate objective IDs and latest-attempt mismatch reporting.
- No vocabulary/question content, learner history, IndexedDB schema, answer keys, Mock eligibility, UI layout or hosting architecture changed.
- Focused verification: Node runtime PASS; 83 Python cases PASS across 8 focused modules; real-source data validator PASS (1,141 records; 0 errors / 0 warnings). Full 89-module strict suite and hosted GitHub Actions remain unverified.

## v2.95.47 — read-only learner evidence queries (2026-11-24)

- Removed unintended write-side initialization from objective summaries and due-recall listing. These read paths now consume a safe empty view for absent/malformed containers and never add `schemaVersion` or `objectives` to learner data.
- Added frozen-ledger and empty-ledger regression coverage for objective summaries, aggregate summaries and due-recall queries.
- Explicit write operations retain their existing initializer; no IndexedDB schema, learner history migration, vocabulary/question content, answer keys, UI, or deployment changes.

## v2.95.46 — optimized-source CI and release hardening (2026-11-24)

- Continued from the user-supplied optimized v2.95.46 candidate; the prior assistant-generated ZIP was comparison-only and did not replace the user's source.
- Fixed checkpoint resume fingerprint drift by removing the operational `--resume` toggle from execution identity; added regression coverage.
- Added explicit generated-audit report patterns to the fingerprint policy so pre-test audits do not invalidate a compatible test checkpoint. Generated reports remain packaged and covered by FullSource SHA-256; governance docs remain fingerprinted.
- Replaced four Toast close-control CSS literals with existing design-system tokens; CSS token ratchet now reports 0 new violations. No UI redesign.
- Added regression coverage for fingerprint scope and Toast token compliance.
- Strict Python suite: 89 modules / 692 cases / 691 PASS / 1 accepted environment SKIP / 0 FAIL / 0 ERROR / 0 TIMEOUT / 0 NOT RUN.
- Exact local replay of `.github/workflows/validate-data.yml`: 110/110 shell run steps PASS. Local runtime (Python 3.13.5 / Node 22.16.0) differs from the workflow target (Python 3.12 / Node 24); hosted GitHub Actions and Pages remain unverified.
- All 12 local Release Acceptance gates PASS. Production deployment, browser/PWA/offline/cache and physical-device acceptance remain unverified.

## v2.95.46 — Governance consolidation and source-derived editorial inventory (candidate)

- Established `docs/MASTER_DEVELOPMENT_PROMPT.md` as the single Sections 1–15 development contract, including source-of-truth/version governance, data preservation, large-batch priorities, provenance, dynamic test inventory, deterministic fingerprints, separate Source/Production acceptance and non-destructive production testing.
- Corrected stale compatibility/version documentation and expanded the manual acceptance checklist to 28 checks; all deployment/device checks remain unverified until performed.
- Added read-only `tools/editorial_inventory.py` and a reviewed v2.95.45 baseline snapshot. Editorial Review Queue counts are now computed from source data: Listening 102 eligible / 193 reserve / 295 total, Part 7 reserve 87, and separate Part 5 practice-only 80. Eligibility classifications are not altered.
- Updated Editorial Review Queue builder and regression tests to validate source-derived metrics, report agreement, disjoint Listening inventory and separate Part 7/Part 5 pools.
- Hardened release-document rotation to preserve active unversioned backlog and manual acceptance checklist. Retired 233 superseded versioned Markdown documents and 5 old root release notes after reference analysis; complete source text, original path, original byte size and SHA-256 marker were consolidated into `docs/archive/PROJECT_HISTORY.md`. A pre-cleanup scan found zero byte-identical Markdown duplicate groups; no report was deleted merely as a presumed duplicate. Canonical batch ledgers, provenance, tests, fixtures, content and user assets are retained.
- Implemented deterministic `SOURCE_RELEASE_FINGERPRINT` / `TEST_INPUT_FINGERPRINT` support, version-controlled scope policy, environment/dependency/command fingerprints, safe symlink/path handling, dynamic inventory comparison and explicit discovery-error evidence. Strict resume rejects missing or changed fingerprints; Release Acceptance runs complete modules without the former per-test case-splitting mode.
- Candidate inventory: 89 dynamically discovered modules against the 88-module v2.95.45 baseline (one added test module; zero removals; five existing test modules modified). The complete strict suite outcome must be read from `TEST_REPORT_TOEIC_Dictionary_v2.95.46.md`; module inventory and focused test results are not substitutes for its aggregate terminal-state summary. Remote GitHub Actions, Pages deployment/cache and physical browser/device acceptance remain unverified.
- No UI redesign, CSS/menu change, Cloudflare/backend, canonical headword/ID/relationship change, learning question/choice/answer-key change or learner IndexedDB migration is intended.

## v2.95.45 — alternate QA runner merge + relation-aligned glossary corrections

- Compared the alternate user-supplied v2.95.44 source with the released v2.95.44 source; preserved the newer Batch 037 glossary data and runtime as the baseline.
- Imported isolated Python test sharding with resumable, versioned checkpoints and process-group timeout cleanup, plus a reproducible Release Acceptance runner. It derives its version from `data/manifest.json`, stores the same value in JSON and Markdown, and terminates timed-out child process groups via the shared sharder helper.
- Added five Cambridge-verified Related Glossary relation targets (`ask for`, `change`, `comments`, `communicate with`, `connection`) and exact-guarded sense corrections for `caller`, `article` and `assume`, aligned to existing relationship anchors.
- Related Glossary: 562 → 567 records; exact coverage 551/804 → 556/804 (69.2%); remaining 248 unique targets / 249 occurrences. No canonical headwords, IDs, relation arrays or learner question/answer content changed.
- Focused Python regression: 283 PASS / 1 environment-dependent SKIP across 35 distinct modules; the sharder/acceptance-runner tests are 12/12 and 10/10 respectively; JavaScript 39/39; syntax 19/19; data, learning-content, repository and version validators PASS. Full 88-module Python discovery and aggregate Release Acceptance remain INCOMPLETE due the execution limit. Independent editorial review remains pending. Remote CI, Pages deployment/cache and device QA remain unverified.

## v2.95.44 — Related Glossary coverage batch 037

- Added 16 Cambridge Dictionary-sourced lookup glosses for existing relation targets: `begin`, `book`, `bring`, `characteristic`, `clothing`, `comparable`, `compute`, `consequence`, `currency`, `down payment`, `disturbance`, `development`, `declaration`, `eager`, `entire` and `eventuality`.
- Each record contains a selected POS, concise English paraphrase, Vietnamese lookup meaning, and exact Cambridge headword URL. Search-result entry content was retrieved on 2026-11-23; independent editorial review remains pending. No Cambridge example sentences, IPA or uncertain pronunciation variants were added.
- Related Glossary grows 546 → 562 entries. Exact unique relation-target coverage grows 535/804 (66.5%) → 551/804 (68.5%); 253 unique terms / 254 relation occurrences remain uncovered. Normalized duplicate count remains zero.
- Added seven Batch 037 regression checks; hardened Batch 036 historical hash reconstruction for subsequent additive batches; registered Batch 037 in Python CI compile and test steps. Regenerated backlog, candidate, quality, relationship graph, major release and progress audits.
- No canonical headwords/IDs, synonym/antonym arrays, questions, choices, answer keys, learner IndexedDB schema/data, Mock eligibility, UI layout, Robot Buddy data boundary or backend architecture changed. No Cloudflare/backend introduced.
- Independent editorial review, remote GitHub Actions, GitHub Pages deployment/cache and physical browser/device acceptance remain unverified.

## v2.95.43 — Related Glossary coverage batch 036

- Added 11 Cambridge-indexed Related Glossary entries for uncovered relation targets: able, accuracy, actual, assume, business, caller, capable, car, carry, choice and company. Each record has POS, concise English paraphrase, Vietnamese gloss and exact Cambridge Dictionary URL.
- Added a batch-specific regression contract with canonical A–Z vocabulary and protected Grammar/Listening/Reading/Part 5 bank SHA-256 fingerprints; registered test and compile checks in GitHub Actions. Batch 035 historical base-hash test now excludes later additive glossary batches dynamically.
- Related Glossary: 535 → 546 rows; 524/804 → 535/804 unique relation-target coverage (65.2% → 66.5%); 269 unique / 270 occurrences remain uncovered; placeholder definitions remain 73.
- Cambridge search excerpts reviewed 2026-11-23; direct entry fetches returned HTTP 403. Independent editorial review, remote GitHub Actions, Pages deployment and device acceptance remain unverified.
- No UI redesign, canonical vocabulary IDs/headwords, relation arrays, learning questions/answers, learner IndexedDB, Mock eligibility, Robot Buddy permission boundary or backend/deployment changes.

## v2.95.42 — Related Glossary coverage expansion (Batch 035)

- Added 8 source-linked English glosses for previously uncovered relationship targets: administer, alert, alike, appeal, article, assist, backer and bargaining.
- Definitions are concise Cambridge Dictionary sense paraphrases; Vietnamese meanings and part-of-speech labels were curated to match the relation target meaning. Independent editorial review remains pending.
- Updated candidate-coverage tests, batch-specific provenance/data tests, and the current glossary audit/backlog/progress reports.
- No canonical headwords, vocabulary IDs, relation arrays, learner data/IndexedDB, learning questions/answers, Mock eligibility, or UI were changed.
- Source patch: `patches-related-terms/v2.95.42/related-terms-035.json`; batch ledger: `batch-035-glossary-ledger.json`.
- Local regression and validation results are recorded in the v2.95.42 test report. Remote GitHub Actions, Pages deployment, and device QA remain unverified.
- Full Source 620 files; Patch 40 overlay files (17 modified + 23 added, 0 deletions); CRC/root/exclusion checks and actual patch replay 620/620 exact; SHA-256 sidecars verified.


## v2.95.41 — Listening reserve inventory regression correction

- Fixed the stale `test_answer_position_balance.py` inventory assertions: the prior 161-reserve / 263-total expectation predated v2.95.37 Listening Batch 027. Current canonical data has 102 Mock-eligible + 193 reserve-pending questions = 295 Listening questions.
- The regression now asserts per-Part eligible counts (8/25/39/30), pending counts (1/36/84/72), and the Batch 027 boundary (16 resources / 32 questions: Part 2=8, Part 3=12, Part 4=12). All Batch 027 items must remain reserve-pending and Mock-excluded until independent approval.
- Choice array lengths, unique `choiceIds`, valid answer indexes and the historic 27-key movement identity checks remain enforced. No Listening/Reading question, answer key, question order, choice ID or editorial status was changed.
- GitHub Actions already runs `test_answer_position_balance.py`; the existing CI step is retained. Updated listening readiness, question evidence and distractor audit reports are regenerated from canonical data.
- Local verification: answer-position suite 4/4 PASS; related listening expansion, question-evidence, distractor and mock-engine checks recorded in the v2.95.41 test report. Remote GitHub Actions, Pages deployment and physical-device QA remain unverified.

## v2.95.40 — Audit 025 glossary metric reconciliation

- Fixed the stale `test_major_release_quality_audit_025.py` expectation: 519 was the glossary count before Batch 033; the current canonical source correctly contains 527 entries after eight sourced additions.
- `relatedGlossary.entries` remains the raw canonical row count and now reports `uniqueEntries` and `duplicateEntries` separately. Normalized counting uses NFKC, collapsed whitespace and case-folding.
- Current source verification: **527 raw rows / 527 normalized unique terms / 0 duplicate groups**. No glossary data was removed or rewritten to force the metric.
- Added Batch 034: corrected the stale English definition for `revision` to match its current exact single-sense canonical vocabulary entry. Vietnamese meaning, POS, term identity and original source provenance remain unchanged. The guarded patch checks the original `related-terms.json` SHA-256 and all old field values before applying atomically.
- Fixed the Batch 030 regression harness to load only manifest-listed A–Z vocabulary files, not editorial batch snapshots. Current glossary definition/POS must match the current canonical single-sense entry.
- Added 6 guarded-update tests; regenerated the current major-release audit, Learning Outcome Evidence Matrix, glossary candidate audit, backlog and glossary quality reports.
- No application UI, vocabulary headword IDs/relations, questions/answers, learner progress, IndexedDB schema, Robot Buddy behavior or Mock eligibility changed.
- Focused verification: 137/137 Python tests across 23 modules; JavaScript 39/39; validators and integrity audits PASS. Full Python discovery is not claimed due to the test-validator execution limit.
- Packaging: Full Source **587 files**; CRC/root/exclusions PASS; exact comparison **587/587**; SHA-256 sidecar verified.
- Evidence: `docs/reports/TEST_REPORT_TOEIC_Dictionary_v2.95.40.md` and `docs/reports/COMMAND_LOG_INDEX_v2.95.40.md`. Remote CI, GitHub Pages deployment and physical-device acceptance remain unverified.

## v2.95.39 — Related Glossary research batch 033 (8 terms)

- Added 8 previously uncovered synonym/antonym terms: **ability, acceptable, action, accusation, advertise, advise, allow, announce**.
- Each entry now includes Vietnamese meaning, part of speech, a concise paraphrased English definition and a direct Cambridge Dictionary source URL.
- Source terms and relation arrays were not rewritten; canonical vocabulary, learner data, question keys, IndexedDB schema and UI layout remain unchanged.
- Added a dedicated 3-test regression suite and CI registration. Editorial review remains pending; dictionary-source research is not equivalent to independent pedagogical approval.
- Validation in this release is recorded in `docs/reports/TEST_REPORT_TOEIC_Dictionary_v2.95.39.md`.

## v2.95.38 — Context-aware synonym/antonym explanations

- Packaging: FullSource **559 files**; Update Patch **12 files (9 changed + 3 added)**, no deletions; replay on v2.95.37 exact **559/559**; CRC/root/SHA PASS.

- Corrected choice-review context lookup to filter relation sources by the active question type: synonym explanations only use synonym references; antonym explanations only use antonym references. Prevents misleading cross-relation evidence.
- Related Glossary alias explanations now include available POS and English definition alongside Vietnamese meaning. Missing metadata is omitted; no definitions or relations were invented.
- Added 3 focused regression tests and registered the suite in CI Python syntax and test steps.
- Validation: focused tests **3/3 PASS**; version sync check PASS. No vocabulary relations, canonical word records, question answers, learner data, IndexedDB schema, or UI layout changed.
- This release is a focused functional correctness patch, not a content-completion milestone.

## v2.95.37 — Listening expansion batch 027 (32 questions)

- Added 16 original-editorial Listening resources: 8 Part 2 response items, 4 Part 3 conversations and 4 Part 4 talks, totaling 32 questions.
- Added transcript evidence pointers for every question, Vietnamese explanations, stable choice IDs, review notes, and batch/source metadata. All 16 units are reserve-pending independent review and fail-closed excluded from Mock.
- Mapped all 16 new resources into the corresponding Listening objective resource groups; canonical objective-resource links are now **379/379**.
- Updated listening readiness and question-evidence audits, made the distractor structural audit version-aware/dynamic instead of retaining stale 240/171 totals, and refreshed mock-reserve count tests.
- Validation: learning content 0 errors/0 warnings; 104 focused Python tests PASS; 39/39 JavaScript suites PASS; objective resource mapping 379/379; distractor structural audit PASS; version sync PASS. Full Python discovery, remote CI, Pages deployment and physical-device QA not run.
- Listening inventory: **145 units / 295 questions**; 102 eligible and 193 pending review. Part 1 still has only 8 eligible questions; one pending item is retained. No Mock eligibility changed.
- No UI redesign, vocabulary IDs, glossary entries, learner progress, IndexedDB schema or answer-history records changed.

## v2.95.35 — canonical glossary provenance recovery batch 031

- Added canonical sense-index (`sourceSenseIndex: 0`) for **155** exact-match single-sense glossary entries.
- Recovered missing source-headword/source-release fields for **37** entries and POS for **6** entries; total **165** glossary rows changed (some updates overlap).
- New policy: source sense index is assigned only for a single-sense canonical match. Multi-sense rows remain unindexed and missing definitions are not auto-joined. Existing English definitions and Vietnamese glosses are preserved.
- Added reusable idempotent enrichment tool and 5 regression tests; batch provenance tests were hardened to allow additional provenance fields while checking original batch values.
- Quality snapshot: 519 glossary rows; 156 missing definitions; 73 placeholders; 223 missing POS; 75 audit-flagged missing source labels; 0 duplicate normalized terms. (Flag counts overlap; priorities are exclusive.)
- Validation: 79/79 focused glossary tests, 3/3 CI coverage tests and 39/39 JavaScript suites PASS; data/content/integrity/version validators PASS. Full Python discovery remains incomplete due runtime timeout. FullSource 535 files; Patch 26 entries (18 changed + 8 added), 0 deletions; exact replay 535/535; CRC/SHA PASS.

## v2.95.34 — Related Glossary canonical definition backfill (73 terms)

- Backfilled English definitions and POS for 73 glossary terms with an exact canonical vocabulary headword and a single canonical sense; copied values verbatim, no external paraphrase or inference.
- Preserved every existing Vietnamese meaning and all 519 term identities. Ambiguous multi-sense exact matches and non-matching terms remain untouched.
- Added batch 030 ledger and 3 focused regression tests; registered the suite in CI and repository-integrity coverage.
- Verification: Python 592 PASS / 1 SKIP (Git metadata-dependent), JavaScript 39/39 PASS; vocabulary and learning validators PASS with 0 errors/warnings; repository integrity 406 files, 0 errors/warnings; version sync PASS. FullSource 527 files; patch 24 entries (15 changed + 9 added), 0 deletions; replay exact 527/527; CRC and SHA PASS. No UI, learner progress, IndexedDB, or question-answer content changed.

## v2.95.33 — Related Glossary QC triage

- Added deterministic High/Medium/Low review-priority classification to the read-only related-glossary audit. High priority includes missing/placeholder definitions, malformed rows, duplicate normalized terms and term-echo definitions; Medium flags missing POS, Vietnamese gloss or provenance; Low captures short-definition review.
- Report now sorts by actionable risk and emits reconciled priority counts. No glossary data was edited or definitions inferred.
- Added 2 regression tests for priority classification and count/order reconciliation.

## v2.95.32 — Major TOEIC content expansion and QC closure

- Closed baseline QC on v2.95.31: 580 Python tests and 39 JavaScript regression suites PASS after repairing stale test expectations for glossary/IPA metrics.
- Major content batch 026 adds 8 Grammar lessons / 32 exercises, 8 Listening units / 24 questions (four Part 3 conversations, four Part 4 talks), and 8 Reading Part 7 single passages / 24 questions. Total addition: 24 resources / 80 exercises and questions.
- All new content has Vietnamese explanations, exact transcript/passage evidence, stable IDs, source/batch metadata, balanced answer positions and source SHA-256 inventory.
- Listening/Reading are original-editorial practice content with reserve-pending-independent-review status, fail-closed Mock exclusion and reviewer notes. The new 24+24 questions remain excluded from Mock eligibility.
- All 24 batch resources are linked to learning objectives. Objective-resource map is now **363/363**.
- Independent review queue: **328** items (161 Listening + 87 Reading Part 7 + 80 Part 5). Question evidence audit indexes **550** current Listening/Reading questions.
- Post-batch learning-content validation: 0 errors / 0 warnings; vocabulary validation: 0 errors / 0 warnings; repository integrity: 405 references, 0 errors / 0 optional warnings. Final Python suite 587/587 PASS; JavaScript suites 39/39 PASS; batch 026 focused tests 6/6 PASS; mock-engine regression PASS.
- No UI redesign, canonical vocabulary, synonym/antonym relations, learner progress/history or IndexedDB schema changes.
- Packaging: FullSource 512 files; patch 39 entries / 0 deletions; exact replay 512/512; CRC and SHA-256 PASS.
- Remote GitHub Actions, Pages deployment and browser/device acceptance not run.

## v2.95.31 — safe CMUdict IPA backfill and syllable-onset correction

- Added a preview-first safe backfill tool that applies only exact-headword, unique-pronunciation CMUdict entries that pass the project IPA converter; ambiguous/missing/conversion-failing records remain review-only.
- Added 1 verified source-linked US IPA entry (`dispute`) to the cumulative ledger and canonical data (IPA `/dɪ.ˈspjut/`).
- Corrected the syllable-onset allowlist for the `spj` cluster, keeping the glide with the stressed syllable.
- Added 8 pipeline tests and 1 converter regression; registered both in CI and repository-integrity coverage.
- No UI, question/answer, learner progress, or relation data changed.

## v2.95.30 — missing US IPA research queue (non-mutating)


- Added CMUdict candidate review queue for the 80 canonical words without US IPA: 6 single-pronunciation candidates, 49 ambiguous pronunciation sets, 25 no exact dictionary match.
- Queue builder preserves alternate ARPABET pronunciations, deduplicates identical lines, sorts consistently, and never auto-applies IPA.
- Added 8 focused tests and CI registration. No canonical vocabulary, UI, learner progress, relations, or answer data changed.

## v2.95.29 — canonical related-glossary expansion (89 terms)

- Added 89 missing related-term entries only when each term had an exact canonical vocabulary headword match and every canonical sense contained both Vietnamese and English definitions. Multi-sense glosses preserve all canonical sense definitions joined for reference.
- Added provenance (`canonical-vocabulary-senses`, exact source headword, source release `2.95.28`) to every addition. No existing glossary row, vocabulary headword, synonym/antonym relationship, learning question/answer, learner record, or UI was overwritten.
- Added deterministic enrichment utility, 8 tests and CI registration. Exact eligible missing canonical candidates remaining: 0.
- Review note: this reduces glossary lookup gaps, but joined multi-sense terms may still need human sense-specific review; it does not claim to resolve relation meaning in every context.

## v2.95.28 — vocabulary relationship graph audit

- Added read-only cross-file audit of canonical synonym/antonym graph: dangling targets, related-glossary coverage, unresolved terms, duplicate headwords/references, self-links, non-reciprocal relations, and malformed records. Non-reciprocal flags are review-only; no relations or learner-facing data changed.
- Added focused tests and CI audit step.

## v2.95.27 — glossary quality audit robustness

- Duplicate detection now applies Unicode NFKC normalization and collapses internal whitespace before case-folding, improving detection of visually equivalent term variants.
- Audit input now reports a non-list `terms` container explicitly instead of crashing; empty lists remain valid.
- Added three robustness tests. The audit remains read-only; no runtime glossary, vocabulary, relationships, questions, learner data, or UI changed.

## v2.95.26 — glossary quality audit hardening

- Hardened the related-glossary quality audit with missing Vietnamese gloss checks, malformed row handling, normalized duplicate detection and JSON report output.
- Added tests and CI registration; no runtime data or UI changes.

# v2.95.25 — related glossary quality flag audit

- Added `tools/audit-related-glossary-quality.py`, a read-only screening tool for missing English definitions, placeholder definitions, short definitions, term-echo definitions, missing POS and missing source provenance.
- Generated `reports/RELATED_GLOSSARY_QUALITY_FLAGS_v2.95.25.md`: 430 entries scanned, 305 entries flagged for editorial review. Flags overlap; they are not unique issue totals and do not indicate all entries are wrong.
- Added 4 deterministic tests and CI registration. No glossary data, vocabulary, relation arrays, learner data or UI changed.

# v2.95.25 — read-only related glossary candidate audit

- Added `tools/audit-related-glossary-candidates.py`, a read-only candidate audit that ranks unglossed synonym/antonym references and flags placeholder definitions.
- Added deterministic reconciliation tests (3) and CI registration.
- No vocabulary, glossary runtime data, relation arrays, questions, learner data or UI changed.
- Focused verification: 3/3 candidate-audit tests PASS.

## v2.95.25 — related glossary canonical-sense batch 028

- Added seven previously unglossed related terms (`adherence`, `agreement`, `appraise`, `assign`, `assumption`, `authorization`, `breakdown`) using exact canonical headword senses, retaining English definitions, Vietnamese meanings and POS, with sourceHeadword provenance.
- Exact related-term coverage improved 412 → 419/804 (51.2% → 52.1%); unglossed terms 392 → 385; unglossed references 393 → 386.
- No vocabulary headwords or synonym/antonym relationship arrays changed. Batch ledger, absent-only patch, focused tests and CI registration added.
- Verification after this follow-up: 34 focused Python tests across seven modules PASS; all 39 JavaScript suites PASS; vocabulary, content, repository integrity and version-sync checks PASS. Full Python discovery, remote CI and device acceptance remain unverified.

## v2.95.25 — learning-outcome evidence matrix and audit detail

- Expanded the major-release audit with per-outcome criterion detail, evidence status distribution, metric, threshold and minimum item count.
- Added generated `LEARNING_OUTCOME_EVIDENCE_MATRIX_v2.95.25.md` so the 33 criteria can be reviewed individually; no learner progress or mastery is inferred.
- Added regression tests for status-count reconciliation and required criterion fields.
- Verification for this follow-up: 78 focused Python tests across 11 modules PASS, 39 JavaScript suites PASS, data/content validators PASS and version sync PASS. Full Python discovery and a slow validator unittest module remain incomplete/time-limited.
- No UI, vocabulary headwords, question bank, answer keys, learner storage or runtime learning behavior changed.

## v2.95.25 — canonical-sense glossary backfill and major quality audit
- Verification refresh: 66 focused Python tests across nine modules PASS; 39 JavaScript regression suites PASS; vocabulary/content validation and version synchronization PASS. Repository integrity 1/1 PASS. Full Python discovery was not completed within execution limits.
- Release packaging fix: preserve nested `docs/archive/` history while excluding only the repository-root archive and temporary `.tmp` files. Added regression checks for both boundaries.
- Robot Buddy privacy refinement: when the user turns progress analysis OFF, any rendered progress dashboard is immediately removed from the chat panel; other conversation messages remain. Analysis remains local, opt-in, and read-only.

- Robot Buddy progress analysis is explicitly opt-in: missing preference is treated as disabled. The welcome prompt explains that local analysis is optional; it only runs after enabling or asking for it while enabled. Existing contextual help, scripted conversation, navigation, placement-test flow and idle nudges based on current surface remain available without progress analysis. Aggregation uses already-loaded in-memory snapshots, does not directly open learner stores, does not mutate records and does not send data remotely.
- Added a CI regression for the Robot Buddy data boundary and explicit opt-in gate.

- Backfilled 43 existing related-glossary entries whose English definitions were placeholders, using exact canonical vocabulary headword senses. Existing Vietnamese meanings and relation graph remain unchanged; source provenance is recorded.
- Placeholder English definitions reduced from 116 to 73. No new glossary terms were added; no uncertain or unmatched entries were rewritten.
- Added an auditable baseline candidate report, cross-domain major-release audit, five-plus backfill safety tests and CI registration.
- Local targeted Python: 53 tests PASS plus version-sync 12/12; JavaScript: 38/38 PASS. Data/content validators and audits report PASS. Full Python discovery, remote CI, browser/device QA and deployment remain unverified.

## v2.95.24 — case-insensitive glossary backlog aggregation

- Fixed backlog aggregation so case variants of the same missing related-term merge into one row. Synonym/antonym counts combine, source-headword anchors deduplicate, and display spelling is deterministic.
- Added regression coverage for mixed-case duplicates. Existing canonical data has no such duplicates, so coverage totals remain unchanged.
- No vocabulary, relation, learning content, UI or runtime changes.

## v2.95.23 — glossary backlog traceability

- Upgraded the unglossed related-term backlog to schema v2: each missing term now lists its source headwords, distinct-headword count, synonym/antonym reference split, and deterministic review priority.
- This helps editorial review select terms with broader vocabulary impact without inventing definitions or automatically adding unsourced glosses. Existing missing-term and occurrence counts remain unchanged.
- Added regression coverage for provenance anchors, reference-type totals, schema and sort order. No vocabulary glosses, canonical headwords, relation arrays, questions, answer keys, learner data or UI/runtime behavior changed.
- Local candidate only; full repository suite, remote CI, deployment and device acceptance are not claimed.

## v2.95.22 — related-term backlog automation

- Added a deterministic, frequency-ranked report for unglossed synonym/antonym terms, including JSON data and a Markdown reviewer queue.
- Added two regression tests for report counts, ordering and glossary exclusion; registered the script/test in CI syntax and unit-test steps.
- No vocabulary definitions, headwords, stable IDs, relations, learning content, UI, progress storage or runtime behavior changed.
- Candidate is locally validated; full repository Python discovery and remote CI/deployment are not claimed.

## v2.95.21 — continue high-frequency glossary coverage and repair progress regression

- Added 23 Cambridge-referenced Vietnamese lookup glosses for the highest-frequency source-verified unglossed terms in canonical synonym/antonym relations. Each added term occurs exactly twice; the glossary grows from 400 to 423 entries.
- Exact case-insensitive relation join improves from 389/804 (48.4%) to 412/804 (51.2%). Occurrence coverage improves from 598/1,037 (57.7%) to 644/1,037 (62.1%); 392 distinct terms / 393 occurrences remain unglossed.
- Added a dedicated Batch 027 provenance ledger, absent-only SHA-256-guarded patch and five focused regression tests. Registered the new suite in GitHub Actions and the release-integrity Node test. Four additional two-reference terms were included after a second backlog scan. `disorganize` remains deferred because no direct Cambridge dictionary definition page met the source policy.
- Corrected the stale project-progress test that still expected the v2.95.17 coverage figure (385/804). Project-progress output remains generated from canonical data, and the v2.95.21 snapshot now reports the measured 412/804 value.
- No headword, stable vocabulary ID, synonym/antonym relation, question, answer key, learner record, storage key, UI layout, CSS, navigation or runtime behavior changed. Only release-version markers were synchronized.
- All new glosses remain provisional pending independent lexical review. The 280-item Listening/Reading/Part 5 review queue is unchanged and remains pending. Local candidate only; remote CI, deployment, browser/device QA and owner manual acceptance are not claimed.

## v2.95.20 — related-term glossary Batch 026

- Added four Cambridge Dictionary lookup glosses: `method`, `consume`, `function`, and `launch`.
- The related-term glossary increases from 396 to **400 entries**. Existing synonym/antonym relations, canonical headwords, stable IDs, learning content, answer keys and learner data remain unchanged.
- Added an absent-only SHA-256 guarded patch, provenance ledger, five regression checks, and a dedicated CI test step.
- The release source is reconstructed from the locally available v2.95.19 FullSource ZIP; earlier v2.95.20/21 claims from chat were not present as artifacts in this workspace. This candidate is based on the recovered v2.95.19 source and only the changes verified here.
- UI/layout is unchanged. Local checks only; remote CI, Pages deployment and device acceptance are not verified.

## v2.95.19 — clear Listening evidence gaps and consolidate independent review queue

- Added exact transcript evidence pointers to 29 legacy Listening reserve questions that previously lacked `evidenceText`; all 137 pending Listening questions now have a matching transcript pointer. Part 1's pending photo item also records a separate internal visual-action note.
- Added explicit `internal-author-check; transcript-evidence-linked-v2.95.19; independent-second-review-pending` notes to 16 legacy Listening units that had no review-state note. The `reserve-pending-independent-review` status is retained for all 137 questions; none is promoted to Mock.
- Added a generated, item-level independent review packet covering 137 Listening questions, 63 Reading Part 7 reserve questions and 80 separate Part 5 sentence-completion questions (280 total). The queue supplies transcript/passage context, answer keys and source pointers with per-question decisions and correction fields.
- Strengthened Listening regression tests to require a source-matching evidence pointer for every reserve question and a separate visual note for Part 1. The evidence report now distinguishes traceability from correctness/approval. CI runs the review-queue generator test. The generated progress snapshot now reports the 280-item independent-review queue from the canonical reserve statuses. The Part 1 reviewer packet includes the spoken A–D statement translation alongside generic answer labels, so the photo-action review can compare the image against all four statements.
- No UI/CSS/layout, vocabulary headword, stable ID, learner record, question key, or Mock eligibility changed. This release removes evidence-packet gaps and reduces reviewer handoff friction; independent reviewer sign-off, device QA and remote CI remain open.

## v2.95.18 — source-checked US IPA backfill batch 024

- Added US IPA transcriptions for 13 existing TOEIC headwords: `accountable`, `admission`, `backlog`, `carrier`, `confidentiality`, `creditor`, `credential`, `designation`, `documentation`, `duration`, `eligible`, `emerge` and `exemption`.
- US IPA coverage rises from 1,048/1,141 (91.8%) to **1,061/1,141 (93.0%)**; 80 canonical headwords still have no US IPA. Entries with POS-dependent pronunciation variants or no clearly verified Cambridge US form were intentionally left blank.
- Changes are limited to the existing `/phonetic/us` field. Stable IDs, headwords, meanings, examples, topics, word-family/relationship arrays, questions, answer keys, learner data and UI structure are unchanged.
- Added source ledger `data/vocabulary/batch-024.json`, an optimistic-lock patch `patches/v2.95.18/batch-001-ipa.json`, six focused Python regression tests, CI registration and JavaScript release-integrity assertions. New transcriptions remain pending independent phonetic review.
- Local candidate only. Remote GitHub Actions/Pages, deployment, browser/device QA and owner manual acceptance are not claimed.

## v2.95.17 — related-term glossary completion batch 023

- Added nine Cambridge-sourced Vietnamese lookup glosses: `choose`, `distribution`, `effect`, `estimate`, `former`, `inform`, `origin`, `possibility` and `responsibility`. The related-term glossary rises from 387 to 396 entries.
- Each new term already appears exactly twice in existing canonical synonym/antonym references. Exact case-insensitive coverage rises from 376/804 to 385/804 referenced terms; remaining gaps fall from 428 terms / 465 occurrences to 419 terms / 447 occurrences.
- The change adds explanatory lookup records only. No canonical headword, ID, topic, synonym/antonym relationship, question, answer, learner record or runtime data contract was changed. All nine additions remain provisional pending independent lexical review.
- Added batch provenance, an absent-only SHA-256-guarded patch, nine focused regression tests and a dedicated CI step. Historical glossary tests now use non-regressive minimum-size assertions rather than failing when future batches add entries. JavaScript release-integrity assertions cover Batch 023.
- Local checks: focused Python suites 46/46 passed; JavaScript release-integrity check passed; vocabulary, learning-content, repository-integrity and version-sync validators passed. Remote GitHub Actions/Pages and browser/device acceptance remain unverified. Remote GitHub Actions/Pages and browser/device acceptance are not claimed.

## v2.95.16 — lightweight Git-tracked commit package

- Added `tools/package_source.py` to create the GitHub commit ZIP from `git archive`, using exactly one root folder `Toeic_Dictionary_vX.Y.Z/`.
- Package output contains committed files only; untracked local logs and release artifacts are excluded. Tracked edits must be committed first. Nested ZIPs, bundles, logs, `.git`, cache and release/archive paths are rejected.
- Added package contract tests for one root folder, exclusion of untracked logs, dirty tracked-tree refusal and version format.
- Packaging-tool release only. No vocabulary records, learner data, application runtime behavior or exam content changed.
- Local verification: package tests 3/3 PASS; version synchronization is being checked. Remote GitHub CI, Pages and browser/device acceptance remain unverified.

## v2.95.15 — close the highest-frequency related-term glossary gaps

- Added four Cambridge-sourced Vietnamese glosses for the remaining synonym/antonym terms with at least three references: `aim`, `avoid`, `cause` and `conceal`. The related-term glossary rises from 383 to 387 entries.
- POS/sense scope: `aim` is noun-only in the current relationship graph; `avoid` and `conceal` are verbs; `cause` covers noun and verb usage. Glosses explain referenced terms without changing the underlying synonym/antonym arrays.
- Added provenance ledger `data/vocabulary/batch-022.json`, an absent-only patch with base-file SHA-256 guard, dedicated Python tests, workflow registration and JavaScript release-integrity assertions.
- Canonical dictionary remains 1,141 headwords. No vocabulary ID, headword, topic, question, answer key, learner record, IndexedDB schema, localStorage key or runtime data contract was changed.
- Exact-term audit moves from 372/804 to 376/804 referenced terms with glossary entries; 428 distinct terms and 465 of 1,037 link occurrences remain without a glossary entry. These figures use the exact case-insensitive term join, not the validator's separate informational counter.
- Local candidate only. All four new glosses remain provisional pending independent lexical review; remote GitHub Actions/Pages, browser/PWA/device acceptance and deployment are not claimed.

## v2.95.14 — sourced related-term glossary backfill

- Added ten Cambridge-sourced Vietnamese glosses for frequently referenced synonym/antonym terms: `requirement`, `pay`, `ignore`, `withhold`, `retain`, `earnings`, `duty`, `distribute`, `discourage` and `decline`. The related-term glossary rises from 373 to 383 entries.
- The ten terms already occurred in canonical synonym/antonym fields; this release adds explanations only. It does not add headwords, alter synonym/antonym relationships, or change vocabulary identities, topics, questions, answers or learner records.
- Glossary coverage audit after the patch: 804 distinct referenced terms; 372 have a matching glossary entry and 432 remain unglossed. At occurrence level, 477 of 1,037 synonym/antonym links still point to terms without a glossary entry. These are separate measures and are not a count of missing dictionary headwords.
- Added a provenance ledger, absent-only patch, a dedicated six-case Python regression module and aggregate JavaScript release-integrity assertions. CI now triggers on `patches-related-terms/**` for both pushes and pull requests. All new editorial glosses remain provisional pending independent lexical review.
- Local source checks only; remote GitHub Actions/Pages, browser/device acceptance and Claude's independent review of v2.95.13 are not being represented as complete.

## v2.95.13 — additional TOEIC sense coverage and family-link precision

- Expanded ten existing workplace/business headwords with clearer part-of-speech and usage distinctions: `bill`, `charge`, `document`, `experience`, `function`, `host`, `minute`, `offer`, `supply` and `value`. Added 24 original bilingual examples with explicit `sense_index` coverage. The project-wide multi-sense count rises 39 → 49; examples attached to multi-sense records rise 81 → 105.
- Added four Cambridge-sourced Vietnamese related-term glosses: `demand`, `guest`, `inexperience` and `refund`; the related-term glossary rises 369 → 373 entries.
- Aligned two reverse word-family links after splitting `value`: `valuable → value (n)` now maps to the monetary-worth noun sense; `valuation → value (v)` now maps to the assess-worth verb sense. These checks exposed and prevented ambiguous `n/v` cross-links from surviving a sense split.
- All canonical changes use separate patch files with `expect.old`, `allowedPaths`, stable-ID-set SHA-256 and identity guards. Data provenance is recorded in `batch-017.json` through `batch-020.json`. Editorial changes remain provisional and pending independent lexical review.
- Canonical inventory remains 1,141 headwords. No `id`, `word`, `topics`, question, answer key, learner data, IndexedDB schema or localStorage learner key was changed. Existing Flashcard sense rendering is exercised against the newly expanded records; no new runtime API or backend was added.
- Candidate is local only. Remote GitHub Actions, GitHub Pages, browser/device acceptance and independent human lexical review are not claimed.
- Focused verification: 17 Python modules / 175 cases and 38/38 JavaScript suites passed; data and learning-content validators report 0 errors / 0 warnings; clean-baseline patch replay matched all 10 changed A–Z files and `related-terms.json` byte-for-byte. Full Python aggregate, `test_validator.py`, remote CI/Pages and device acceptance are not claimed. See `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.13.md` and `reports/COMMAND_LOG_INDEX_v2.95.13.md`.

## v2.95.12 — sense-linked vocabulary expansion and sourced related-term glosses

- Split nine existing workplace/TOEIC headwords into distinct meanings by part of speech or usage: `address`, `application`, `claim`, `draft`, `issue`, `order`, `record`, `position` and `term`. Added 20 original example sentences/translations with explicit `sense_index` links; multi-sense headwords increase from 30 to 39 and their linked examples from 61 to 81.
- Added 22 Cambridge-sourced Vietnamese glosses for related terms used by the new senses, so the newly introduced synonym/antonym terms are not left as English-only entries. The missing related-term glossary occurrence count across the complete vocabulary decreases from 546 to 528 despite the added links (custom exact-term comparison against v2.95.11).
- Corrected `order`'s goods-order noun synonym from `purchase request` to the procurement term `purchase order`, using the Cambridge purchase-order definition. Corrected the reverse word-family relation `claimant → claim` to the specific compensation/request noun sense (`n`) instead of the former mixed `n/v` link.
- All data updates used version-locked patches with `expect.old`/absent preconditions, narrow allowlists, dry-run, apply and operation audit logs. A dedicated related-term patcher supports dry-run/apply/rollback, exact-base-file SHA-256 checking, exact Cambridge hostname/path validation, required-field and duplicate validation, file-mode preservation and byte-exact restoration if audit logging fails.
- Added provenance snapshots `batch-014.json`, `batch-015.json` and `batch-016.json`; new definitions, examples and glossary entries are marked provisional and pending independent lexical review. No new canonical headwords were added. All 1,141 stable IDs, headwords and topic arrays remain unchanged.
- Added regression coverage for sense/example alignment, source evidence, identity guards, glossary links, specific word-family POS and safe related-term patch operations. Flashcard backs now show all additional meanings and the example linked to each `sense_index`; a dedicated helper escapes HTML, returns no empty panel for single-sense words and is included in both Service Worker required/app-shell caches. Robot Buddy streaming, fixed maximum 10-card Flashcard, Listening/Reading content, Mock eligibility, IndexedDB v1 and learner records remain unchanged.
- Local verification: 38/38 JavaScript suites PASS; 13 focused Python modules 147/147 PASS (including related-term patcher 11/11, vocabulary details 15/15, family links 6/6, baseline IDs 13/13, patch-data 20/20, CI coverage 3/3, design-token audit 8/8, design system 19/19, design profile 6/6 and learning-content 34/34). Vocabulary validator: 1,141 records, ID additions 0/missing 0, 0 errors/0 warnings; learning-content validator 0 errors/0 warnings; repository integrity 372 references, 0 errors/0 optional warnings. All four vocabulary data patches and the related-term patch were replayed from the v2.95.11 Git baseline into a clean temporary tree; the resulting eight A–Z letter files and `related-terms.json` matched the candidate byte-for-byte.
- The complete `test_validator.py` unit module did not finish within this execution environment and is not claimed as PASS; the actual `validate-data.py --verbose` CLI did pass. GitHub Actions/Pages, browser UI, offline, two-tab update, iOS/Android TTS and human independent lexical review remain unverified.

## v2.95.11 — patch audit-log classification, CSS token ratchet and manual acceptance

- `tools/patch-data.py` records an explicit `mode` (`dry-run`, `apply`, `rollback`) on every operation log row; `.gitignore` excludes `logs/` so local audit output is not accidentally committed.
- Added `tools/audit-design-tokens.py`, a canonical rule file and an identity-based ratchet baseline. Existing v2.95.10 CSS findings remain warnings; new identities/values, increased occurrences and policy-hash drift fail CI. The baseline was tightened only by removing three update-banner violations fixed in this change.
- Added the formal design specification: one system font, nine semantic text roles with line-height, five permitted font weights, tokenized radius/shadow/spacing/color roles, four responsive bands and shared recipes for button/input/card/modal/chip/tab/banner. `calm-study-blue` remains a conditional default awaiting owner approval.
- Migrated the PWA update banner to existing spacing, typography, surface, border, radius and shadow tokens. No bulk CSS migration was performed.
- Added `docs/reports/MANUAL_ACCEPTANCE_CHECKLIST.md` with 14 real-world GitHub/PWA/offline/update/two-tab/TTS/Flashcard/photo/path checks. All 14 begin as `Chưa kiểm`; no remote or device QA is claimed.
- Retained the user-requested Robot Buddy progressive local replies and the fixed maximum 10-card Flashcard behavior. No vocabulary IDs, words, topics, question content, learner records or IndexedDB schema changed.

## v2.95.10 — Flashcard fixed batch, vocabulary identity baseline, safe data patching and consent-based PWA updates

- Removed the inactive 5-word Flashcard option from the UI and runtime. Every Flashcard entry route (all topics, Học tổng hợp, continue/next batch and wrong-answer review) now uses one consistent maximum of 10 words; the wrong-answer flow prioritizes missed words and fills remaining slots with new words. This does not modify vocabulary records or learner progress.
- Expanded `tools/baseline-ids.json` from 928 to 1,141 canonical vocabulary IDs after confirming 213 additive IDs and zero missing IDs. The resulting baseline has 1,141 unique IDs; validation now reports `ID: thêm 0, mất 0`.
- Hardened `tools/patch-data.py`: `/id`, `/word` and `/topics` roots (including descendants) are immutable; every patch must declare exact `allowedPaths`; an out-of-allowlist operation rejects the entire batch; and each operation writes an audit record with timestamp, batch ID, ID, pointer, old/new values and result. If the final audit record cannot be written after data replacement, the tool restores every original file byte-for-byte before returning an error. Existing patch operation payloads were not changed; their path allowlists were added from the paths they already use.
- Changed the Service Worker lifecycle: first install can activate immediately, later updates wait for explicit user consent through the “Có bản mới – Tải lại” banner and `SKIP_WAITING` message. Failed installs preserve the old cache; optional asset failures do not block installation; cache cleanup remains TOEIC-prefix-scoped.
- The update banner now uses shared typography tokens; the design-profile typography-floor regression remains green without changing the proposed visual profile.
- Re-audited content: 1,141 vocabulary headwords; Listening 121 units / 239 questions (102 Mock-eligible, 137 pending independent review); Reading 65 resources / 263 questions; Grammar 50 lessons / 137 exercises; separate Part 5 practice 80 questions (practice-only, review pending). No pending item was promoted to Mock eligibility.
- Local verification: 37/37 JavaScript `.mjs` suites PASS. Focused Python modules: baseline IDs 13/13, patch data 17/17, practice fallback 6/6, PWA readiness 3/3, CI coverage 3/3, design profile 6/6, version sync 12/12 and release rotation 6/6 and repository integrity 1/1. These focused Python modules total 67 passing cases; the whole Python inventory is not claimed as complete. Vocabulary validator: 1,141 records, 0 errors/0 warnings, 0 missing IDs; learning-content validator: 0 errors/0 warnings; repository integrity: 366 references/data files, 0 errors/0 optional warnings.
- `test_validator.py` did not complete within the available execution window and is not claimed as PASS. A broad Python discovery run was also interrupted; only the individually completed modules above are counted. GitHub Actions, GitHub Pages, real-browser two-tab update behavior, PWA offline behavior and physical-device acceptance remain external gates.
- No vocabulary A–Z record, stable ID, headword, topic, question, answer key, learner record, IndexedDB schema, localStorage learner key, TTS cadence or Mock eligibility was modified. No backend, AI API or remote learner-data transfer was added.

## v2.95.9 — Robot Buddy progressive response streaming and context-aware local composition

- Replaced the 320 ms whole-message reveal in ordinary Robot Buddy chat with a progressive character/grapheme stream, a blinking response cursor, an initial thinking indicator and delayed action buttons that appear after the reply is complete.
- Added a safe stream-completion path: a new user turn finishes the previous partial response before appending the next turn; streamed text is rendered with `textContent`; reduced-motion preferences skip the character animation.
- Improved the local response engine: feature help, FAQ, contextual help, identity, encouragement and clarification replies are composed from varied openings, transitions, current-page/current-item details and next-step language. FAQ selection now scores phrase matches rather than accepting a weak first substring match.
- Unsupported questions now receive an honest, context-aware clarification prompt instead of repeating a rigid generic statement. The Buddy does not claim it can answer unrestricted questions.
- Updated the visible product disclosure: replies are composed locally from bundled support content, lightweight rules and in-memory app context; no generative model, external AI/API, backend or learner-data transmission is introduced.
- Added `robot-buddy-streaming.mjs` and registered it in CI. Existing Robot Buddy routing, Placement, Learning Insights, dashboard, privacy and idle safeguards remain in place.
- No learner data, vocabulary/question content, stable IDs, IndexedDB schema, localStorage keys, TTS timing or Mock eligibility changed. Remote Actions, deployed Pages, browser animation and physical-device acceptance remain external verification gates.

## v2.95.8 — Five-defect consolidation, Robot Buddy Learning Insights preservation and source cleanup

- Consolidated the five regression groups previously delivered across v2.95.1–v2.95.5: Buddy page-only routing; Part 7 editorial validation/CI guard; Guided Mock Listening lead-in handoff; exact A/B/C/D pause assertions; and single visual progress dashboard without duplicate prose.
- Reaffirmed the approved Robot Buddy behavior: retain opt-in, local read-only Learning Insights and dashboard. The app passes an in-memory snapshot to the pure aggregator; no direct storage access, writes, migrations or external transmission are added. The v2.95.7 privacy-only removal of this feature is intentionally not carried forward.
- Added context-aware Buddy guidance for the active page and current in-session word, Flashcard, practice question, Grammar lesson, Reading item, Listening item or Foundation lesson. Idle nudges use that current item first and only compute progress-derived reminders when no current item is open.
- Adopted v2.95.7's documentation consolidation policy and safe dry-run-first release rotation utility, while retaining the five-defect tests and learning-insight regressions.
- Removed generated Python bytecode/cache artifacts from the distributable source. Intentional compatibility tombstones remain documented and tested; they are not duplicate active modules.
- No vocabulary/question bank, answer key, stable ID, IndexedDB schema, localStorage learner key or learner record was reset or migrated.
- Local test and validation outcomes are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.8.md`; remote CI, Pages deployment and physical-device acceptance remain separate gates.

## v2.95.5 — Robot Buddy duplicate progress output regression guard
- Added an executable DOM-level regression for both explicit progress analysis and natural-language insight requests.
- The test invokes the real dashboard renderer and both entry points, confirming each request creates exactly one visual dashboard, one set of three totals, and no second prose summary repeating the same progress.
- Registered the new JavaScript regression in GitHub Actions. No learner progress, Robot dialogue library, insight thresholds or dashboard calculations were changed.

## v2.95.4 — TTS A–D one-second cadence regression guard
- Hardened the Listening/Reading TTS regression to assert the exact 1,000 ms pauses before answer-option sets, after each spoken A/B/C/D label, and between an option and the next label across Listening Parts 2–4, Reading Parts 5–7 and Guided Mock playback.
- Kept the intentional Part 1 timing contract separate: 1,500 ms after each spoken label and 1,300 ms between descriptions.
- No TTS timing constants or runtime behavior needed changing; the existing one-second contract is now explicitly executable and protected against regression.

## v2.95.3 — Listening / Reading narration sequence correction
- Fixed the shared Listening player to honor `skipLeadIn` when Guided Mock has already spoken its Part transition and lead-in; Mock no longer repeats the Part heading/instruction before the conversation or talk.
- Expanded TTS sequence regression coverage for Reading Part 6 and the Guided Mock Listening handoff, while retaining Parts 1–4 and Reading Parts 5/7 checks.
- No question content, answer keys, voice settings, learner progress, IndexedDB schema or standalone practice sequence changed.

## v2.95.2 — Editorial review regression and CI guard
- Expanded Part 7 editorial unit coverage to reject blank/duplicate answer choices and invalid `answerIndex` types (including booleans and strings), in addition to existing structure and reviewed-scenario checks.
- Added a focused CI guard requiring exactly one dedicated `test_editorial_review.py` execution step and retained workflow path triggers for test/workflow changes.
- Scope is limited to editorial review tests and CI coverage; no learner content, answer keys, progress, IndexedDB, voice, Robot Buddy runtime or dashboard behavior changed.

## v2.95.1 — Robot Buddy page-only shortcut regression coverage

- Kept the existing page-only action implementation unchanged: the delegated Buddy click listener accepts `data-robot-page`, closes the Buddy panel, then navigates to the selected page.
- Strengthened `tools/tests/robot-buddy.mjs` to execute the actual delegated click-listener body and actual `handleRobotCommand()` handler with a page-only `data-robot-page` action. The regression now asserts the panel closes and the exact destination is opened; it no longer relies only on testing action generation or source text.
- Scope is limited to Robot Buddy page-only shortcut dispatch and its regression test. No changes to `editorial_review`, Listening/Reading narration, TTS pause timing, progress-dashboard wording, learning content, or learner storage.
- Release gate: Robot Buddy navigation regression, all registered JavaScript regression suites and repository-integrity preflight must pass locally. Remote GitHub Actions, Pages deployment and physical-device acceptance remain unverified until actually run.

## v2.95.0 — Review-mode recovery, flashcard confirmation layering and interaction regressions

- Fixed the Robot Buddy action delegation so buttons returned with a destination page are handled as well as command buttons. Page actions close the Buddy panel and navigate to the intended module; the progress-insight response continues to render one visual dashboard with its navigation actions inside the dashboard, without repeating a prose summary.
- Fixed Review question selection so built-in Part 5 items remain usable even when a learner has hidden a linked headword from their personal dictionary. The effective personal vocabulary is preferred, missing built-in Part 5 targets are resolved from the immutable release vocabulary, and unavailable selected modes retry through a smart/common practice mode instead of stopping with an empty-question error.
- Corrected the Part 5 recall route to pass an exact question ID only when it still exists in the current bank; stale recall IDs safely fall back to a valid question. The review header reflects the question mode actually opened.
- Fixed the Flashcard completion confirmation stacking context: the assessment-result modal now renders above the focused learning workspace, so the user can confirm a completed 5/10-word quiz without the prompt being obscured by the flashcard panel. Existing confirmation-before-progress-write behavior remains unchanged.
- Updated the Part 5 recall-queue regression to match the safe exact-ID/fallback contract, aligned Robot Buddy and TTS tests with the current UI/runtime behaviour, and added dedicated tests for Part 5 vocabulary resolution, all review-mode fallback routes and modal stacking. CI coverage verifies every Python test module and JavaScript regression suite is invoked by the workflow.
- Preserved vocabulary content, Mock eligibility boundaries, review/Flashcard evidence, existing learner data keys and IndexedDB v1. No learner progress is reset, migrated or uploaded. TOEIC L/R remains the active scope; B1 remains blueprint-only and Speaking/Writing and IELTS stay deferred.
- Local verification is recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.95.0.md`. Remote GitHub Actions, deployed GitHub Pages and device QA are only considered verified after the user pushes/deploys and reports the actual results.

## v2.94.0 — Voice reliability, Robot Buddy progress dashboard and repository-wide release preflight

- Fixed the `question_evidence` CI regression: stale 401-question assertions were replaced by source-derived inventory and reserve counts. The current audit indexes all 502 TOEIC questions (239 Listening / 263 Reading), and its six unit tests pass.
- Consolidated Text-to-Speech through one `speakText()` and one guarded `speakUtterance()` implementation. Removed duplicate legacy declarations that overrode the guarded path. Playback queues the first utterance synchronously in the tap/click call stack, checks the voice catalogue without a fixed startup delay, retries once with the system voice when a selected named voice fails, and reports start/end watchdog, permission, network and synthesis failures clearly. The retry path ignores stale callbacks from the failed utterance, does not cancel the new fallback queue, and safely handles a throwing voice catalogue or utterance constructor.
- Listening, Reading, Foundation and vocabulary playback use the same local browser SpeechSynthesis engine. Part 1 pacing and inter-speaker pauses are preserved. Regression coverage includes an empty or throwing voice catalogue, selected-voice failure/fallback, stale cancellation/end/error callbacks, a throwing utterance constructor, missing start/end events, cancellation and Reading playback. Actual speaker output still requires device-level acceptance.
- Prevented Robot Buddy input focus from triggering automatic mobile/tablet zoom by keeping the chat input at a minimum 16px font size and adding mobile-friendly tap targets. User pinch zoom remains available.
- Added a one-tap Robot Buddy progress-analysis action to the welcome message and intent flow. The local-only dashboard presents Cần học / Cần luyện / Cần ôn totals plus color-coded, accessible per-module study-coverage bars and evidence notes. Coverage is not course completion or ETS score readiness; no unsupported global percentage is shown.
- Completed bilingual example and sentence-analysis enrichment for 42 examples across the 17 newest Grammar lessons (batches 024 and 025). Earlier Grammar lessons remain on the progressive editorial backlog.
- Added a repository-integrity preflight to GitHub Actions. It checks Service Worker REQUIRED/APP_SHELL/OPTIONAL paths, HTML local references, CSS url() files, static JS imports and data URLs, workflow script/test references, Python test selection, Node suite registration and JSON validity. Current run: 361 local references/data items inspected, zero errors and zero optional warnings.
- Preserved original Batch 024/025 fingerprints as historical release hashes and added separate v2.94 current-source grammar-enrichment fingerprints. Updated the vocabulary identity regression to compare the baseline plus append-only batches 006–013 (1,141 unique canonical headwords), avoiding a stale hard-coded total.
- Corrected the obsolete TTS note claiming every play waits two seconds before audio. Automated test suites and audit tools remain developer/CI controls and are not learner-facing test content; no learner-facing test/debug module was added.
- Preserved IndexedDB v1, existing learner-progress keys and Mock review boundaries. No progress reset/overwrite, external data transfer, new server/API or change to TOEIC L/R-only roadmap scope. B1 remains blueprint-only; Speaking/Writing and IELTS remain deferred.
- Local verification: 33/33 JavaScript regression suites; impacted Python modules pass (question evidence 6/6, TTS readiness 14/14, Grammar example quality 4/4, responsive layout 7/7, Batch 024/025 + vocabulary identity 18/18, project progress 4/4, CI coverage 2/2, repository integrity 1/1); vocabulary and learning-content validators, objective links 339/339, distractor audit, Foundation A2 audit, Part 1 photos 9/9, design profile and repository preflight pass. Complete Python discovery, remote GitHub Actions, Pages deployment and physical-device QA are not claimed.

## v2.93.0 — TOEIC L&R coverage expansion and score-readiness evidence tracker

- Added 9 Grammar lessons / 27 exercises, 8 Listening units / 20 questions (2 Part 2, 3 Part 3, 3 Part 4), and 8 Reading Part 7 resources / 36 questions (4 single passages and 4 double passages).
- Added 4 source-linked vocabulary headwords; US IPA is populated only where a single CMUdict pronunciation is available.
- Added a local-only Full Mock trend tracker. It requires three completed 200-question Full Mocks before showing L/R averages and trend; it never converts raw accuracy into an ETS scaled score.
- Updated objective-resource mapping and added batch integrity/evidence tests. All new Listening and Reading items remain practice-only pending independent review and excluded from Mock eligibility.
- Preserved existing local progress keys and IndexedDB v1. B1 remains design-only; Speaking/Writing and IELTS are deferred.

## v2.92.0 — TOEIC content batch 024: Grammar, Listening and Reading expansion

- Added eight original Grammar lessons with 24 exercises covering business conditionals, reported speech, comparison structures, countability/quantifiers, gerund/infinitive patterns, passive voice, relative clauses and time/deadline prepositions. Lessons are tagged for TOEIC Parts 5/6 and use stable unique choice IDs.
- Added six TOEIC Listening units / 18 questions: three multi-speaker Part 3 conversations and three Part 4 announcements/talks. Each item includes transcript translation, Vietnamese answer rationale and exact transcript evidence. All remain reserve-pending-independent-review and are excluded from Mock eligibility.
- Added six TOEIC Reading Part 7 resources / 27 questions: three single passages (four questions each) and three double passages (five questions each) across HR, shipping, office administration, finance and quality assurance. Each includes Vietnamese translation, four-option questions and source-label/quote evidence. All remain reserve-pending-independent-review and are excluded from Mock eligibility.
- Added `tools/content-batch-024-v2.92.0.json` with SHA-256 fingerprints for all 20 new resources, batch regression tests, and CI registration. Existing baseline resources and question IDs remain unchanged.
- Added a 12-unit Foundation B1 curriculum blueprint defining four-skill outcomes and acceptance gates. B1 is not exposed as a completed or selectable pathway in this release.
- Updated inventory reporting: Grammar 41 lessons / 110 exercises; Listening 113 units / 219 questions; Reading 57 resources / 227 questions. No invented completion percentages are used where total targets are undefined.
- No learner progress reset, localStorage key change, IndexedDB v1 schema migration, vocabulary changes, Mock promotion, API/backend, or external learner-data transfer.
- Independent second-person review of new reserve content, learner validation, remote GitHub Actions, Pages deployment and physical-device QA remain pending.

## v2.91.0 — A2 extended Listening multi-turn and inference upgrade

- Reworked all 13 supplementary A2 Listening clips in place, preserving stable clip/question IDs and the existing `{lessonId}::listening2` progress scope. Each now has six alternating speaker turns and 75–100 spoken words, up from the earlier four-turn, shorter dialogue format.
- Rebuilt the 39 questions into a consistent progression: listening for detail, understanding purpose/context, and inferring the next action. Each question now carries an exact source-turn `evidenceText`; four choices remain unique and answer positions are balanced across the full Foundation Listening bank at A/B/C/D = 25/25/24/24.
- Updated the lesson panel to disclose the six-turn dialogue format. Expanded regression coverage and the A2 assessment audit to check turn count, script length, question-skill sequence, exact evidence snippets, hash registry and isolated progress scope.
- Added a project roadmap status report with defensible coverage figures and explicit review/deployment gates. It does not invent a single overall completion percentage because no approved total denominator or workstream weighting exists.
- Preserved the 23 core Foundation Listening clips / 59 questions, all existing learner progress scopes and localStorage keys, IndexedDB schema v1, 99 TOEIC Listening reserve questions and Mock eligibility. No new backend, API or data transfer.
- New supplementary material remains `pending-independent-review`, practice-only, device SpeechSynthesis (not authentic ETS audio), and excluded from official A2 outcome or Mock eligibility. Learner validation, independent editorial review, remote GitHub Actions, Pages and physical-device QA remain pending.

## v2.90.0 — Foundation A2 supplementary Listening expansion

- Added 13 supplementary A2 listening clips, one for each of the 13 A2 lessons, with 39 new questions. Formats include phone call, announcement, discussion, voicemail, workplace update, safety briefing, directions, invitation, process instructions, planning call, status call, notice and help-desk call. Each clip contains four alternating female/male TTS turns and 50–63 spoken words.
- Added a collapsed “Nghe hiểu mở rộng” panel to each A2 lesson. Playback uses the learner's configured on-device English voices and inter-speaker pause; transcript remains hidden until requested. The UI clearly identifies this as browser SpeechSynthesis, not authentic ETS audio.
- Supplementary attempts use the existing `toeic:foundation-listening-progress:v1` ledger under `{lessonId}::listening2`. Core Listening remains keyed by the original lesson ID. The two evidence streams, draft sets and completion results are separate; no new storage key or IndexedDB migration was introduced.
- Preserved all 23 core Foundation Listening clips, their 59 questions, the v2.75.0 A2 q1/q2 content baseline, and the 99 TOEIC Listening reserve items / Mock eligibility boundary. The Foundation Listening inventory is now 23 core clips / 59 questions plus 13 supplementary A2 clips / 39 questions.
- Added a SHA-256 registry for all 13 supplementary clips and regression coverage for content structure, question IDs, answer keys, format diversity, runtime rendering, scoped evidence, CI registration and project-progress reporting. Listening answer positions are balanced across the full Foundation bank at A/B/C/D = 25/25/24/24.
- All supplementary content remains `pending-independent-review`. It is optional TTS practice only, not an official A2 outcome, CEFR certification, authentic recorded listening or TOEIC Mock content. Independent linguistic review and learner validation remain open.
- No existing lesson/question IDs, localStorage key names, IndexedDB v1 schema, learner progress, vocabulary data, TOEIC Mock pool, APIs or server contracts were changed.

## v2.89.0 — canonical design-profile CI repair & Foundation A2 extended Reading

- Fixed the CI failure in **Validate canonical design profile**. The source `assets/css/app.css` had acquired five fixed small-text selectors whose generated legacy typography-floor list in `assets/css/design-system.css` had not been regenerated. Ran `tools/sync-design-profile.py --apply`; the generated selector block now matches the canonical profile (54 tokens / 400 legacy font-floor selector groups). The exact `--check` command and all six `test_design_profile.py` tests pass locally. No validator was skipped or weakened.
- Added 13 longer A2 extended Reading passages, one per A2 Foundation lesson, with 39 new comprehension questions. Formats include workplace email, memo, comparison note, incident report, team update, notice, directions, invitation, procedure and staff information. Each passage is 90–110 words, has three questions, four unique options, a keyed answer, rationale and an exact `evidenceText` pointer.
- Extended Reading uses distinct IDs `::reading2` and the existing `toeic:foundation-reading-progress:v1` ledger under a scoped lesson ID (`{lessonId}::reading2`). Original 23 Foundation reading passages and their 59 questions remain unchanged; original A2 Reading q1/q2 baselines are still verified. New evidence is shown separately and is not folded into the official/core A2 outcome summary.
- Added a collapsed “Đọc hiểu mở rộng” area in each A2 lesson. Its open/closed state is preserved when a learner selects an answer and the lesson re-renders. The progress label and in-panel note clearly state that this is supplementary practice pending independent editorial review, not A2 certification.
- Corrected the 67% practice-threshold edge case in `foundation-reading-evidence.js`: status comparison now uses the same rounded percentage shown to learners. Thus 2/3 is represented consistently as 67% and meets a configured 67% threshold; unique-question minimums still apply.
- Registered `foundation-reading-extended.json` in Service Worker `REQUIRED` and `APP_SHELL`; added Python content/hash/ID/evidence/integration tests and JavaScript evidence-isolation/UI-state tests to CI. SHA-256 registry protects the complete passage objects.
- Preserved all old Reading IDs, original answer baselines, learner progress, local storage keys, IndexedDB v1 and Mock eligibility. No new API/server, no upload, no migration or reset. All 13 extended passages and 39 questions remain `pending-independent-editorial-review`; their presence does not certify A2 or authorize addition to the TOEIC Mock pool.
- Remote GitHub Actions/Pages and physical-device QA are not claimed as passing until the user pushes this source and verifies the remote run.

## v2.88.0 — Foundation A2 extended writing tasks and portfolio expansion

- Added 13 additional contextual A2 writing tasks, one for each of the 13 A2 lessons. The writing pathway now contains 26 distinct learner-authored production tasks: 13 original `::produce1` tasks and 13 extended `::produce2` tasks.
- Each extended task uses a separate stable ID and includes a workplace/daily-life scenario, 3–4 sentence-form instruction, three task requirements, a writing frame, minimum 20-word response, three task-specific self-review criteria, a model answer, three guided-revision checks and a topic-specific revision hint.
- Extended tasks are shown in a collapsed “Thử thách viết mở rộng” section so the existing lesson remains compact. Each task has independent response, self-rating and revision history in the existing `toeic:foundation-progress:v1` ledger.
- Updated the Foundation A2 writing portfolio, outcome evidence aggregation and Markdown export to recognize both original and extended task IDs. Export remains learner-triggered, local-only and read-only; each task and its revisions are listed independently.
- Added `tools/foundation-a2-extended-production-v2.88.0.json` with the 13 stable IDs, per-task SHA-256 fingerprints and editorial state. The original v2.78.0 and v2.87.0 scenario baselines remain unchanged.
- Updated the legacy revision regression to expect a 26-task A2 portfolio and test coexistence of original and extended tasks. The new content, registry hashes, minimum-word gate, export, aggregation, syntax, CI coverage and preservation rules are covered by tests.
- New extended prompts are explicitly marked `pending-independent-editorial-review`. The A2 pathway is not complete or CEFR-certified: varied Reading/Listening tasks, independent linguistic review and real-learner validation remain open.
- No IndexedDB schema/store/version migration, localStorage key change, existing task ID replacement, progress reset/overwrite, automated grammar grading, external transfer, vocabulary corpus change, TOEIC question-bank change or Listening reserve approval change.

## v2.87.0 — Foundation A2 writing portfolio export & task-direction quality repair

- Added a learner-initiated Markdown export to the local A2 writing portfolio. The export contains only saved A2 task context, learner-authored initial responses and revisions, task-specific self-ratings/revision checks, and the authored model answer for reference. It is generated entirely on-device and is not sent to any server or third party.
- The export preserves revision order, timestamps, word counts, self-assessment labels and the response used as the revision source. Embedded Markdown code fences in learner text are handled without breaking the exported document. The export builder is a pure function and does not mutate the progress ledger.
- Corrected the scenario direction in `a2-polite-requests`: the learner now needs the colleague to send the meeting notes, matching the task instruction, requirements, sentence frame and model answer. The task ID, legacy application task, question bank, learner progress and answer logic are unchanged. The v2.78.0 baseline remains intact; a v2.87.0 fingerprint refresh records the exact one-field change.
- Added a dedicated export regression suite and registered it in GitHub Actions. Strengthened A2 production-task checks for task requirements, rubric/checklist completeness, required model-answer features, minimum response length and the scenario/instruction alignment.
- No IndexedDB/localStorage schema or key changes, no progress migration/reset, no automatic grammar scoring, no TOEIC or CEFR mastery claim, no vocabulary/question-bank change, and no change to the Listening reserve-to-Mock approval boundary.
- Local verification: 31/31 JavaScript regression suites; 54/54 focused Python tests; CSS parse 0 errors; vocabulary validation 1,137 records / 0 errors / 0 warnings; learning-content validation 0 errors / 0 warnings; PWA readiness, CI coverage and version sync pass. Browser visual/device QA, remote GitHub Actions and Pages deployment are not claimed.

## v2.86.0 — Robot Buddy conversation layout isolation & persistent quick prompts

- Fixed the flex-layout regression where a growing conversation could compress the quick-prompt selection area. The message log now owns its own scroll region and may shrink within a bounded range; the quick-prompt menu, composer, typing indicator and privacy footer are non-shrinking siblings.
- Kept the quick-prompt menu visible and reusable throughout the current conversation instead of hiding it after the first sent message. The prompt area has its own maximum height and internal scroll so it cannot push the input or footer out of the panel.
- Reduced the privacy-note type from 7.5px to 6.5px and tightened its line-height/padding while preserving the offline, pre-authored-dialogue, local-only and no-external-transfer explanation.
- Added a dedicated Robot Buddy layout regression test and registered it in GitHub Actions coverage. Corrected an inherited malformed reduced-motion CSS rule for Listening cards so the preference is applied validly.
- Preserved the dialogue library, Learning Insights evidence thresholds, all learner content, stable IDs, IndexedDB v1, local progress keys and all existing onboarding/reminder settings. No new API, server or external transfer is introduced.
- Local source checks are documented in `reports/TEST_REPORT_TOEIC_Dictionary_v2.86.0.md`. Automated browser screenshots and physical-device validation could not be completed in this workspace; GitHub Actions and Pages deployment remain unverified.

## v2.85.0 — Robot Buddy polished layout & one-tap learning actions

- Rebuilt the Robot Buddy header as two clear rows: Robot name, TOEIC companion/offline status and close control remain together; the progress-analysis and reminder on/off controls sit below without pushing the title out of alignment.
- Enlarged the quick-prompt selection area and tap targets. Tightened the privacy footer while preserving the essential offline, local-only and non-generative-chatbot explanation.
- Robot replies now emphasize **Robot Buddy**, **TOEIC Dictionary** and **Vũ Nguyễn Hoàng Phúc** using safe DOM text nodes and `<strong>` elements; user messages and untrusted text remain plain text.
- Added up to four contextual navigation shortcuts after a progress analysis. Shortcuts are based only on categories and example areas actually returned by the local insight aggregator; they open existing app pages and do not alter learner records.
- Reminder and progress-analysis controls now present explicit Bật/Tắt states with accessible pressed state. Existing reminder preference semantics and `toeic:robot-buddy-settings:v1` are preserved.
- Preserved the offline dialogue library, all learning content, stable IDs, local storage keys, IndexedDB schema v1 and Service Worker shell. No learner progress is written, migrated, uploaded or reset.
- Local checks: Robot Buddy unit/regression suite, runtime render/migration smoke, JavaScript syntax and focused responsive/design/version checks are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.85.0.md`. Browser visual QA, physical-device QA, GitHub Actions and Pages deployment remain pending.

## v2.84.1 — Robot Buddy Learning Insights & Knowledge Expansion

- Restored Robot Buddy learning-progress analysis using snapshots already loaded by the app from IndexedDB v1 and existing local progress stores. The Robot itself does not open IndexedDB or localStorage and receives only in-memory read-only snapshots.
- Added the three action buckets: **Cần học** (no completed evidence yet), **Cần luyện** (sufficient attempts with low/unstable accuracy), and **Cần ôn** (items whose existing review schedule is due). Sparse evidence is reported as insufficient rather than a weak-skill conclusion.
- Added a user-controlled progress-analysis toggle. Turning it off preserves normal dialogue, feature help and navigation.
- Updated “Bạn là ai?” with the developer introduction and a clear statement that Robot Buddy is scripted/offline, not a generative online chatbot. Learner progress is not sent to an API, server, Google AI or third party.
- Updated Robot's local privacy metadata, quick prompts and the in-app privacy explanation. Kept the 500 unique authored dialogue variants and the head-only SVG mascot.
- Registered `robot-learning-insights.js` in Service Worker `REQUIRED` and `APP_SHELL`; cache and release version moved to 2.84.1.
- Preserved IndexedDB schema version 1 and every existing learner-progress key. No progress migration, rewrite or deletion is performed by this release.
- Local test status is recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.84.1.md`. GitHub Actions, Pages deployment and physical-device checks remain pending until the user publishes and verifies the release.

## v2.84.0 — Head-only Robot Buddy & Offline Dialogue Library

- Replaced the former progress-aware Robot with a single head-only SVG mascot. Multiple expression states drive eye, pupil, eyebrow, mouth and antenna animations; reduced-motion preferences are respected.
- Added a bundled local content library with **500 unique messages** across greeting (60), encouragement (100), caring (60), learning (80), help (100), reaction (60) and rest (40), plus 55 feature-help messages for 11 app destinations, six FAQs and 12 quick prompts.
- Added offline keyword-intent recognition and feature navigation. Free-text replies are intentionally limited to authored topic groups; unknown questions receive a clear fallback rather than a false claim of open-ended AI understanding.
- Added quiet idle bubbles after 90 seconds, then 5- and 10-minute spacing, at most three notices per rolling hour, automatic dismissal, snooze and mute control. Idle prompts are suppressed during timed Mock Exams, active focus/modal dialogs, text entry, speech playback and hidden/unfocused tabs.
- First-run onboarding offers the existing Placement Diagnostic or skip. Robot stores only this choice and idle-mute preference in `toeic:robot-buddy-settings:v1`; a one-time migration reads only the v2.83 onboarding-choice key to avoid asking existing users again. It does not read the Placement result or any learner-progress store.
- Strict separation: no IndexedDB, vocabulary-progress, Flashcard, Grammar, Reading, Listening, Foundation, Mock score or personal vocabulary reads; no external API, Google AI or server; no persisted conversation transcript.
- Preserved the original v2.79 feature-level Google AI entry points outside Robot Buddy. Retired the v2.83 learner-progress assistant as a no-op compatibility tombstone.
- Added the runtime and dialogue JSON to Service Worker `REQUIRED` and `APP_SHELL`; cache version synchronized to v2.84.0.
- No vocabulary, question-bank, learning curriculum, TTS, Placement assessment logic, Mock engine, learner progress keys or IndexedDB v1 changes.
- Local validation and release status: see `reports/TEST_REPORT_TOEIC_Dictionary_v2.84.0.md`. Remote GitHub Actions, Pages deployment and physical-device QA remain unverified until tested after push.

## v2.83.0 — Robot Buddy, progress-aware support and Service Worker validation repair

- Replaced the helper launcher with an animated robot icon and a responsive Robot Buddy panel. The usage guide and Quick Help vocabulary prefix/masked-letter search are removed.
- A first-time visitor is asked whether to complete the existing Placement Diagnostic or skip. The local onboarding choice is remembered; returning learners are identified from existing local learning evidence.
- Robot Buddy uses the device's existing study records to congratulate, summarize vocabulary/review activity, identify Reading/Listening areas for additional practice only after at least three unique answered questions, surface Foundation recall due, summarize A2 writing history and open existing practice destinations.
- Milestone notifications are tied to completed learner actions (practice streak, Flashcard quiz, Placement, Mock Exam, A2 writing revision). No generic AI-generated claims or invented mastery percentages are used.
- `assets/js/learning-assistant.js` is a deterministic local read-only summary module; it does not call Google, an API, a model or a backend. Legacy v2.79 feature-level Google AI actions and their preview/explicit external handoff remain unchanged and separate.
- `assets/js/quick-help.js` is a no-op compatibility tombstone. Both it and `learning-assistant.js` are listed in Service Worker `REQUIRED` and `APP_SHELL`, resolving SW002 for the two asset paths while safely overwriting stale files in older GitHub checkouts.
- Added only `toeic:robot-companion-onboarding:v1`; no IndexedDB migration, vocabulary/question changes, old progress reset or A2 portfolio schema changes.
- Preserved the accepted v2.80 Mock Exam icons (clipboard/check, bolt, stopwatch, trophy). Updated Master and archive documentation to keep one authoritative AI product contract and remove inaccurate feature claims.

## v2.82.1 — Quick Help cleanup

- Removed Quick Help prefix search, suggestions and masked-letter completion.
- Preserved the original v2.79 feature-level Google AI controls, A2 writing portfolio and Mock Exam SVG icons.

## v2.82.0 — restore existing feature-level actions

- Restored the original v2.79 feature-level Google AI controls after a temporary implementation regression in v2.81.0.
- No new shared assistant, contextual AI prompt or copy/transfer integration was introduced.
- Preserved the A2 writing portfolio, response revision history and Mock Exam SVG icons.

## v2.81.0 — A2 writing portfolio

- Added the local A2 writing portfolio and first-to-latest self-rating view using the existing Foundation progress store.
- A temporary regression hid some existing Google AI controls; the original v2.79 behavior was restored in v2.82.0.

## v2.80.0 — Mock Exam icon refresh

- Replaced the old clock glyph with the accepted Mock Exam SVG icon family: clipboard/check, bolt, stopwatch and trophy.
- The only Google AI functionality in the product remains the original feature-level controls from v2.79; no shared assistant/contextual AI handoff is part of the accepted product scope.

## v2.79.0 — A2 guided writing revision and response history

- Added a task-specific guided revision workspace to all 13 A2 contextual production tasks. Each lesson has three review checks and a tailored revision hint; learners compare the prior response, confirm each requirement was reviewed, write a distinct revision and self-rate the existing three criteria.
- New production attempts retain their response text. Each guided revision stores `basedOnResponse`, revised `response`, three review confirmations, three learner self-ratings, word count and timestamp. A revision must meet the eight-word minimum, differ from the prior text and include all required review and self-rating fields.
- First responses and successive versions remain in the existing `productionEvidence` map and `toeic:foundation-progress:v1` localStorage key. Existing `::produce1` and legacy `::apply1` IDs remain unchanged and isolated.
- Historical v2.78.0 attempt rows did not store response text. They are preserved as-is; no missing historical response is fabricated. The last currently stored response is used as the starting point for the next revision.
- Added an immutable SHA-256 baseline for all 13 revision guides and regression tests for task-specific guidance, first-response capture, multiple revisions, response-chain linkage, validation gates and legacy-data isolation.
- No automatic AI/grammar grading, server upload, new dependency, IndexedDB migration, learner-progress reset, vocabulary change or Reading/Listening bank change. Revision ratings are learner self-reports, not a proficiency or mastery certificate.
- Local test and validator results are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.79.0.md`. Remote GitHub Actions, GitHub Pages deployment and physical-device QA remain unverified.

## v2.78.0 — A2 contextual writing tasks and separate production evidence

- Added 13 original, lesson-specific learner-authored writing tasks across the 13 guided A2 lessons. Every task includes a workplace scenario, instruction, three content requirements, a sentence frame, three tailored self-check criteria and one collapsed model-answer example.
- Set an eight-word minimum for A2 contextual production responses and added a live word counter. Pre-A1/A1 production retains its existing three-word minimum and generic self-report rubric.
- Added the `productionTask` resource contract and new stable task IDs (`<lesson-id>::produce1`). These use the existing `productionEvidence` map inside `toeic:foundation-progress:v1`; no new localStorage key or server endpoint is introduced.
- Preserved the earlier A2 production records under their old `applicationTask` IDs (`::apply1`). They are not deleted or overwritten, but are no longer counted as completion of the new contextual writing task; the UI explains this distinction. The current A2 production outcome now reads only the dedicated `::produce1` records.
- Added an immutable SHA-256 content baseline for all 13 A2 production tasks and regression coverage for task structure, min-word validation, customized rubrics, collapsed model answers, evidence isolation and preservation of legacy records.
- No IndexedDB database/store/version migration, no Foundation localStorage key change, no vocabulary or Reading/Listening question change, no learner profile reset, and no TOEIC Mock-pool change.
- Local regression and validator counts are recorded in `reports/TEST_REPORT_TOEIC_Dictionary_v2.78.0.md`. Remote GitHub Actions, Pages deployment, real-device QA and independent second-person linguistic review remain unverified.
- Production evidence remains learner self-report. The application does not automatically grade grammar or writing quality and does not certify CEFR level or mastery.

## v2.77.0 — A2 assessment quality and source-evidence pass

- Reviewed the 13 A2 Reading passages and 13 A2 Listening dialogues for repeated q2/q3 information. Reworked five question prompts/answer tasks across quantities, comparisons, visitor obligations and process sequencing so each resource tests distinct information.
- Added exact `evidenceText` source pointers to five reviewed questions. The new audit checks these strings against the actual passage or spoken segment, and verifies four unique choices, valid answer indices, non-empty prompts/rationales, distinct q2/q3 answer keys, stable IDs and full-bank answer-position balance.
- Kept all existing A2 q1/q2 question objects unchanged against the canonical v2.75.0 hash baseline; preserved existing lesson/resource/question IDs, progress stores, answer positions (A/B/C/D = 15/15/15/14), TTS behavior and 67% A2 practice threshold.
- Added `tools/audit-foundation-a2-assessment.py`, its focused review registry and eight Python regression tests; CI now runs both the tests and standalone audit.
- This is a focused internal single-author quality pass, not full semantic approval of all distractors, second-person language review, psychometric validation, CEFR certification or ETS equivalence. Remote CI, Pages deployment and physical-device QA remain unverified.

## v2.76.0 — A2 Reading & Listening depth expansion

- Expanded all 13 A2 Reading passages to 69–80 words and added one distinct third comprehension question per passage. The previous q1/q2 IDs, choices, answer keys and rationales are preserved byte-for-byte at the canonical question-object level; all 10 Pre-A1/A1 passages remain unchanged.
- Expanded all 13 A2 Listening scripts into four-turn dialogues (two female and two male speaker turns) and added a third comprehension question per dialogue. Playback uses the learner's saved/configured male and female device voices, retains the configured inter-speaker pause, exposes a Stop action and reports playback status. Legacy Pre-A1/A1 scripts without explicit speaker segments continue to play through sentence-splitting fallback.
- Foundation Reading and Listening now each contain 23 resources / 59 questions: 20 questions for the 10 Pre-A1/A1 resources and 39 questions for the 13 A2 resources. A2 requires 3 unique questions and uses a 67% local practice threshold; Pre-A1/A1 remains at 2 questions and 80%. These thresholds are not CEFR certification or mastery.
- Added an exact v2.75.0 question-pair baseline and regression checks proving all pre-existing A2 q1/q2 content and all Pre-A1/A1 records remain intact. Answer positions across each Foundation Reading/Listening bank are balanced A/B/C/D = 15/15/15/14.
- No vocabulary records, Foundation lesson/application IDs, learner progress key, IndexedDB v1 schema/store, personal vocabulary, settings or TOEIC L&R Mock pools were reset or migrated. No new dependency or audio asset was added; Listening audio remains device SpeechSynthesis, not ETS or recorded native-speaker audio.
- Local validation and exact test counts are recorded in `archive/PROJECT_HISTORY.md` (tài liệu release cũ đã được gom vào lịch sử). Remote GitHub Actions, Pages deployment, independent language review and physical-device audio/visual QA remain unverified.

## v2.75.0 — A2 core grammar expansion

- Added Present Perfect, basic Passive Voice and defining Relative Clauses as three A2 guided lessons; each includes teaching notes, bilingual examples, three recognition checks and a contextual-application task.
- Added three matching short Reading passages (6 questions) and three matching device-TTS Listening scripts (6 questions). Foundation totals: 23 lessons, 23 Reading passages/46 questions and 23 Listening scripts/46 questions.
- Expanded `foundation-a2` mapping to 13/13; objective-resource map now 294/294 across 11 objectives.
- Preserved all previous content IDs, answer keys, vocabulary, Foundation progress keys, IndexedDB v1 and existing learner data. Only new A2 records were added; comparison against v2.74.0 passed 52/52 prior-data preservation checks.
- Local validation: **131 selected Python tests across 19 modules and 22/22 JavaScript regression suites PASS**; vocabulary data 1,137 records / 0 errors / 0 warnings; learning-content 0 errors / 0 warnings; Part 1 photos 9/9; objective-resource links 294/294; outcome audit 11/11 objectives / 33 criteria; design-profile and version sync PASS.
- Local candidate only; independent A2 language review, remote CI, Pages deployment and physical-device QA remain pending. See `archive/PROJECT_HISTORY.md` (tài liệu release cũ đã được gom vào lịch sử).

## v2.74.0 — Foundation Outcome Instrumentation

- Instrumented Foundation recognition on stable per-question evidence without changing the unique-question denominator.
- Added 24-hour first recall scheduling and 1-day / 3-day retry intervals. Due recall is separate from recognition and cannot be recorded early.
- Added learner-authored sentence production with three explicit self-report checks; responses are stored locally and are not automatically graded.
- Added separate Pre-A1/A1 and A2 outcome dashboards. Foundation instrumentation coverage is 6/6; the complete outcome registry has 6/33 criteria with evidence paths (18.2%). No mastery or CEFR/ETS claim is made.
- Preserved the existing Foundation localStorage key and IndexedDB v1. No learner progress reset, schema migration, stable question ID change or vocabulary content change.
- Re-synchronized the canonical design profile and release markers.
- Validation: 22/22 JavaScript suites; 129 selected Python tests across 19 executed modules; all current structural, learning-content, strict Part 1 media, resource-map, outcome, design-profile and version checks pass. Remote CI/Pages/device QA remain unverified.

## v2.73.0 — A2 guided pathway starter expansion

- Extended the guided Foundation pathway from Pre-A1/A1 to a first A2 starter stage: 10 new A2 lessons with stable IDs, concise explanations, bilingual examples, three recognition checks and one separate contextual-application task per lesson.
- Added 10 A2 short-reading passages with two questions each and 10 A2 short-listening scripts with two questions each. Listening uses device SpeechSynthesis; it is not ETS audio or recorded native-speaker material. Reading/listening banks remain separate from TOEIC L&R Mock pools.
- Expanded the canonical objective-resource map to **11 objectives and 291/291 linked resource records**; the outcome registry now defines 33 criteria across 11 objectives. Foundation recognition/application progress remains separate from TOEIC objective evidence; production/retention outcomes are not yet instrumented.
- Added profile-safe, additive A2 IDs and preserved the prior Pre-A1/A1 lesson IDs, Reading/Listening IDs, answer keys, personal vocabulary, IndexedDB database/store/version and existing learner progress keys. No IndexedDB schema migration or data reset was introduced.
- Corrected an A2 suggestion example to the natural form “Why don't we meet after lunch?” and added a regression assertion for the accepted sentence and rationale. Balanced the A2 answer-key positions: recognition 8/8/7/7, contextual application 3/3/2/2, and Reading/Listening 5/5/5/5.
- Updated project progress reporting: 3/6 guided stages represented (**50.0%**), 291/291 objective-resource links and 33/33 outcome criteria defined. These are structural coverage measures, not full A2 completion, independent editorial approval or learner mastery.
- The 1,137-word vocabulary inventory and optimized 9/9 Part 1 4:3 JPEG assets remain unchanged. Part 1 strict validation continues to pass.
- Local verification: **306 Python tests passed across 42 fully executed modules**, **21/21 JavaScript regression suites**; vocabulary, learning-content, objective-resource and learning-outcome audits passed. The slow generic `test_validator.py` module was not counted because its full run did not finish within the execution window. Remote GitHub Actions, Pages deployment and physical-device QA remain unverified.
- The A2 content still requires independent linguistic/editorial review. The current A2 block is a starter stage, not the full A2 curriculum: present-perfect introduction, passive/relative clauses and wider four-skill assessment remain future work.

## v2.72.0 — embedded and optimized complete Listening Part 1 photo set

- Added all nine Part 1 JPG files directly to `assets/listening/` from the user-provided `Picture.zip`; no AI-generated or substitute images were created.
- Standardized every photo to **1448×1086 px (4:3 landscape)**, matching the shared design-system frame. `part1-photocopier.jpg` is now a landscape crop that keeps the employee's operating hand and the photocopier control panel in frame; no distortion is applied.
- Kept every image under **400,000 bytes**. The existing `part1-office-cleaning.jpg` remains byte-for-byte unchanged at 398,363 bytes. The other eight photos are optimized progressive JPEGs. Combined image payload is 2,063,272 bytes, down from 25,265,159 bytes (**91.8% smaller**).
- Extended strict Part 1 validation to enforce minimum 1280×960, 4:3 landscape ratio and the 400,000-byte ceiling. Strict validation now passes **9/9 photos**; Learning Content validation reports **0 errors / 0 warnings**.
- Removed the old `restore-part1-photos.bat` downloader shortcut and its helper/test from the current release. That utility previously downloaded full-resolution Pexels originals; it did not compress or attach photos. It is no longer needed because optimized images are embedded in this full-source archive.
- Question IDs, transcripts, answer choices, answer keys, explanations, image filenames and attribution/license records remain unchanged. Removed the per-image photocopier CSS focal override because the source asset is now prepared to the shared 4:3 frame.
- Local verification is recorded in `archive/PROJECT_HISTORY.md`. Remote GitHub Actions, Pages deployment and physical-device QA are not claimed unless separately confirmed.

## v2.71.0 — Contracts and Facilities vocabulary expansion; one-command original photo recovery

- Added Vocabulary Batch 012 with 37 original TOEIC headwords covering Contracts, Legal Procedures and Facilities Management. The canonical A–Z inventory increases from 1,100 to 1,137 stable headwords. Every new entry has an English definition, Vietnamese gloss, one bilingual context example, at least three collocations and a sense-level editorial CEFR estimate. Independent lexical/CEFR review remains pending; none is official ETS material.
- Added 35 conservative US IPA entries from exact single-pronunciation CMUdict matches. `ventilation` remains blank because CMUdict has multiple pronunciations. `dispute` is also withheld pending syllabification review instead of using a mechanically generated transcription with uncertain syllable division. Cumulative IPA ledger: 333 source-linked records; 93 vocabulary records remain without populated IPA (91 inherited unresolved records plus these two Batch 012 exceptions).
- Added five reciprocal word-family pairs: enforce/enforcement, janitor/janitorial, accessible/accessibility, occupy/occupant, and alter/alteration. Cumulative word-family records: 276; directed links: 374. No speculative synonyms or antonyms were added.
- Extended release-repair profiles so workspaces at 979, 992, 1,026, 1,063 and 1,100 base headwords can restore only the known cumulative release additions through Batch 012. Learner progress, personal vocabulary, study settings, question IDs, answer keys and IndexedDB stores remain untouched.
- Added `tools/restore_part1_photos.py` and `restore-part1-photos.bat`. They fetch all eight original licensed Pexels photos in one operation using the filenames and direct URLs already recorded in `assets/listening/ATTRIBUTION.csv`, validate JPEG signature/dimensions, and never generate substitute images or overwrite existing files. The current build environment still cannot access the Pexels CDN and the saved Library does not contain the eight original image bytes; therefore the eight JPGs are **not yet embedded** in this release archive. Strict photo validation remains blocked until the originals are available and restored.
- Vocabulary target coverage: 1,137/3,000 minimum = 37.9%; 1,137/5,000 planning ceiling = 22.7%. US IPA field coverage: 1,044/1,137 = 91.8%; word-family coverage: 276/1,137 = 24.3%. These are target/field coverage ratios, not a single overall product-completion percentage.
- Local verification is reported in `archive/PROJECT_HISTORY.md`. Remote GitHub Actions, Pages deployment and physical-device QA are not claimed unless separately confirmed.

## v2.70.0 — Customer Service and Travel vocabulary expansion; IPA coverage counter correction

- Added Vocabulary Batch 011 with 37 original TOEIC headwords across Customer Service and Travel, increasing the canonical dictionary from 1,063 to 1,100 entries. Each new record includes an English definition, Vietnamese gloss, a contextual bilingual example, at least three collocations, a sense-level editorial CEFR estimate, and one US IPA candidate sourced from a single exact-match CMUdict pronunciation.
- Added four reciprocal, POS/sense-checked word-family pairs: cancel/cancellation, resolve/resolution, responsive/responsiveness, and troubleshoot/troubleshooting. No speculative synonyms or antonyms were added.
- Cumulative CMUdict ledger now contains 298 source-linked entries. The original 91 unresolved IPA records from the v2.69 base remain blank; no IPA is guessed. Current US IPA population is 1,009/1,100 (91.7%).
- Vocabulary quantity coverage increases to 1,100/3,000 (36.7%) and 1,100/5,000 (22.0%). These are quantity ratios only, not quality, CEFR mastery, or an overall product-completion percentage.
- Fixed the validator's IPA missing counter so absent `phonetic` objects and missing/non-string `us` values count as missing. Added regression coverage for both forms.
- Extended migration-repair profiles to recognize the 1,063-word v2.69.0 snapshot and cumulatively restore the exact known release additions without changing unrelated local deletions or learner progress.
- No IndexedDB schema/store migration, learning-question IDs, answer keys, user progress, personal vocabulary, or study settings were reset. Independent lexical review remains pending; CMUdict-derived IPA is not independently pronunciation-certified.
- Strict Part 1 photo validation remains blocked by eight missing repository-owned original JPG binaries. Remote GitHub Actions, Pages deployment and physical-device QA are not claimed.

## v2.69.0 — US IPA coverage backfill and word-family quality pass

- Added **261 US IPA entries** for exact headword matches with a single CMUdict General American ARPABET pronunciation and a single primary stress. CMUdict provides ARPABET, not IPA; the project uses a documented, deterministic broad-GA conversion. The source warns that its entries may contain errors or inconsistencies, so these remain source-linked editorial candidates rather than independent pronunciation certification. Provenance, raw ARPABET, conversion rules and exclusions are recorded in `reports/CMUDICT_IPA_BACKFILL_v2.69.0.json`; the CMUdict data license is retained in `docs/licenses/CMUdict-DATA-LICENSE.txt`.
- Increased US IPA field coverage from 711/1,063 (66.9%) to **972/1,063 (91.4%)**, a gain of 261 records / 24.5 percentage points. The remaining 91 entries stay blank by design: 60 have multiple CMUdict pronunciations, 25 have no exact entry, and 6 have multiple primary-stress patterns. No IPA was guessed for excluded items.
- Expanded word-family metadata from 240 to **259 headwords** and from 338 to **357 directed links** (+19). Added reciprocal, POS/sense-aligned relationships; corrected the Vietnamese gloss for the `transaction → transact` link without changing IDs.
- Added deterministic `tools/cmudict_ipa.py`, an embedded source/provenance ledger, a license notice and five focused tests. CI now runs the IPA ledger check and test module. Progress reporting now includes word-family directed-link counts.
- Vocabulary remains **1,063/3,000 = 35.4%** of the minimum planning target and **1,063/5,000 = 21.3%** of the planning ceiling. This release improves metadata quality and does not add new headwords. Next planned content batch remains Customer Service, Travel, Contracts and Facilities after review of the 91 IPA exceptions.
- No vocabulary stable IDs, question IDs, answer keys, IndexedDB schema/stores, personal vocabulary, hidden-word state or learning progress were reset.
- **Local verification:** vocabulary validator 1,063 records / 0 errors / 0 warnings; CMUdict IPA ledger check PASS (261 source-linked records); focused CMUdict IPA tests 5/5; word-family-link tests 5/5; project-progress tests 4/4. Full test and asset status are recorded in `archive/PROJECT_HISTORY.md`.
- CMUdict is a source dictionary and may contain errors, omissions or inconsistencies; the conversion and single-pronunciation filter reduce ambiguity but do not constitute human independent lexical review. CEFR labels remain editorial estimates. Remote GitHub Actions, GitHub Pages and physical-device QA are not claimed. Strict Part 1 photo validation remains blocked by eight original JPG binaries absent from this source workspace.

## v2.68.0 — verified Part 1 fingerprint refresh and TOEIC Vocabulary Batch 010

- Fixed the remaining-content fingerprint CI failure by recording the approved removal of the legacy Part 1 SVG `image` metadata field. All eight historic unit hashes are reproducible by restoring the exact old SVG path; all question hashes remain unchanged. Added a second fingerprint refresh audit entry and fail-closed verification.
- Added 37 stable vocabulary headwords in Batch 010 for manufacturing, production operations, quality assurance/control, maintenance, warehouse operations and supply chain. Total rises 1,026 → **1,063** (+37; 35.4% of the 3,000 minimum target, 21.3% of the 5,000 planning ceiling).
- All 37 entries include definitions, Vietnamese glosses, original bilingual examples, at least three collocations and editorial US IPA. Added five reciprocal word-family pairs. CEFR is editorial-estimate; independent lexical review remains pending.
- Updated legacy hidden-word repair profiles: 979→84 known additions, 992→71, 1,026→37. Only exact matching historical snapshots can trigger a restore; no IndexedDB schema change or reset.
- Strict Part 1 photo validation remains blocked because this source snapshot contains only 1/9 original JPG binaries. Keep the eight repository-owned JPG originals when merging; deployment remains on hold until strict validation reaches 9/9.

## v2.67.0 — JPG-only Listening media and TOEIC Vocabulary Batch 009

- Removed the redundant public UI label “Nội dung bổ sung · đang chờ kiểm duyệt độc lập · chưa dùng trong Mock Exam”. The underlying `editorialStatus=reserve-pending-independent-review` metadata and fail-closed Mock exclusion remain intact; this is a presentation cleanup, not an approval or content-promotion change.
- Converted all nine Listening Part 1 records to a strict JPG-only contract: each unit uses `photo`, no unit declares the legacy `image` SVG fallback, runtime and Mock rendering no longer contain SVG fallback behavior, and the eight obsolete `assets/listening/part1-*.svg` files were removed from the source. Service Worker Part 1 entries are JPG-only; unrelated application/topic SVG icons remain untouched.
- Added Vocabulary Batch 009 with 34 stable headword IDs focused on finance, legal/compliance, procurement, HR and logistics. Canonical A–Z vocabulary grows from 992 to **1,026 headwords** (+34; 34.2% of the 3,000 lower-bound planning target). Each new entry includes an English definition, Vietnamese gloss, original TOEIC-context example and three collocations; all CEFR labels remain editorial estimates.
- Added 32 editorial US IPA transcriptions derived from CMUdict General American ARPABET where a stable single reading was selected; two entries remain blank pending dictionary-level confirmation. Added 11 reciprocal, POS/sense-matched word-family relationships to existing canonical headwords. No unsupported synonyms/antonyms or verb forms were invented.
- Added cumulative legacy migration repair profiles for devices whose old hidden-word snapshot was based on either 979 or 992 canonical headwords. The repair restores only the exact known additions for a matching historical fingerprint; unrelated user-hidden IDs and personal data remain untouched. No IndexedDB schema/store migration was added.
- Local validation: 117/117 selected Python tests and 21/21 JavaScript regression suites; vocabulary validator 1,026 records / 0 errors / 0 warnings; learning-content validator 0 errors / 8 warnings for missing original JPG bytes in this inherited workspace; focused JPG-only, PWA, learning-content, vocabulary family, example, progress and legacy-collocation suites passed. Strict photo validation remains blocked at 1/9 local JPG binaries; restore the eight repository-owned JPGs before deployment.
- Independent lexical review of Batch 009 remains pending. Automated checks and internal author review do not qualify as independent approval. Remote GitHub Actions, Pages deployment and real-device visual/audio QA are not claimed.

## v2.66.1 — fixed Listening Part 1 pacing and GitHub test correction

- Standardized every Speech Synthesis route on a fixed **2,000 ms** engine-preparation buffer after voice-catalog readiness and cleanup. The delay is no longer configurable, preventing different settings from making practice and exam audio behave differently.
- Listening Part 1 now speaks the topic header (`Part 1: [Topic]`, e.g. `Part 1: Warehouse & Shipping`), waits **1,000 ms**, speaks `Now, listen to the four statements.`, waits **1,000 ms**, then speaks each option label (`A.`, `B.`, `C.`, `D.`) as its own utterance. Each label is followed by a fixed **1,500 ms** pause before its description; descriptions are separated by **1,300 ms**.
- Practice and Mock Exam use the same Part 1 pipeline. The Mock Exam no longer speaks an extra generic transition before Part 1; the shared player owns the full topic → lead-in → A–D sequence. Parts 2–4 retain their existing segment/turn handling, with the new fixed 2-second startup readiness.
- The Practice transcript now includes the spoken topic header, lead-in and option labels. Mock audio guidance describes the same fixed timing. The timing controls were removed from Settings so users cannot accidentally create divergent schedules.
- Fixed the GitHub Actions failure in `test_distractor_quality.py`: an old assertion expected `recordPracticeAnswer()` to run immediately on selection. Since the v2.66.0 assessment contract intentionally stages choices and commits them only after the complete-set confirmation, the test now asserts `stagePracticeChoice()` on selection and `commitPracticeDraftSet()` after confirmation. No application scoring behavior was weakened or reverted.
- The long escaped `app.js` fragment in the Python traceback was the unittest representation of the source string in `AssertionError`, not escaped/corrupt JavaScript. The Google URL builder remains `new URL('https://www.google.com/search')`; Node syntax checks pass.
- Preserved Listening question text, answer keys, explanations, stable IDs, answer history, personal vocabulary, existing IndexedDB stores, voice selections, rate, pitch and volume. Legacy saved timing keys are ignored; no data reset or schema migration was added.
- Local verification: 21/21 JavaScript regression scripts PASS; 85/85 selected Python tests PASS across 10 modules; `test_tts_readiness.py` 13/13; `test_distractor_quality.py` 6/6; `test_ci_coverage.py` 2/2; version/design sync and syntax checks PASS; vocabulary validation 992 records / 0 errors / 0 warnings; learning-content validation 0 errors / 8 original JPG warnings. The strict Part 1 photo validator still fails because 8/9 original JPG binaries are present in the inherited source archive; keep the release hold.
- Real audible timing on Windows, iOS/iPadOS and Android, remote GitHub Actions, and GitHub Pages deployment remain unverified from this workspace.

## v2.66.0 — assessment summary-before-review and guided mock flow

- Balanced dashboard progress into full-width exam/skill rows; TOEIC Listening and Reading no longer compete in one uneven 4-Part/3-Part grid. The structure is extensible to Writing, Speaking and IELTS.
- Deferred correctness and explanations until a complete set is answered and the learner confirms the summary. Applied to Grammar, Reading, Listening, Foundation, Placement, Flash Quiz and single-question Smart Review/Part 5.
- Added a shared completion modal with correct/incorrect/total counts and a restrained bottom-up confetti animation. Existing answers, explanations and history are committed/opened only after confirmation.
- Mock Exam shows no correct/wrong feedback while in progress. Manual submission or timeout moves to a persisted pending summary; confirming opens the detailed answers, transcripts and explanations. Pending summaries survive reload and do not enter completed history until confirmed.
- Timed Mock Exam now reserves lead-in time within the overall 15/60/120-minute schedule and automatically advances focus across all Listening/Reading questions. A spoken transition identifies the current Part/question; Listening audio is replayed only when entering a new group, not on every sub-question in the same dialogue.
- Added `assessment-deferred-workflow.mjs`; updated mock guided-flow tests for section-local question numbering. Added `mock-flow.js` to the Service Worker required/app-shell cache.
- Preserved prior progress and IndexedDB schema. Validation is local only; physical device playback/visual rendering and remote GitHub Actions/Pages are not verified. Eight inherited Part 1 JPG binaries remain absent from this workspace, so strict media validation continues to block deployment.

## v2.65.2 — TOEIC Part 1 lead-in and spoken A–D option sequence

- Added a shared Part 1 lead-in: “Now, listen to the four statements.” The lead-in is spoken after voice preparation and before option A.
- Listening Part 1 options are now spoken as separate, explicitly labeled utterances: “A. [description]”, “B. [description]”, “C. [description]”, and “D. [description]”. Existing source descriptions stay clean and are labeled at playback time; already-prefixed source text is normalized to avoid duplicated labels.
- Added a configurable pause after the lead-in and before A (default 1,000 ms; 800–1,800 ms). The existing 1,300 ms default pause between A/B/C/D remains independently configurable.
- Practice Listening and Mock Exam use the same `playListeningAudio()` pipeline, so lead-in, spoken labels, voice selection, startup readiness and A–D pacing are identical in both modes. The Mock Exam audio hint and practice transcript now expose the same order and labels.
- Part 1 clips with anything other than four descriptions are blocked with a clear message rather than silently reading an incomplete A–D sequence.
- Added regression tests for the lead-in, spoken A–D labels, transition gaps, stop-during-lead-in, transcript labels, configuration persistence, the nine current Part 1 units, and shared Practice/Mock playback.
- Existing question text, answer keys, explanation text, stable IDs, personal vocabulary, IndexedDB stores, learner progress and existing TTS voice/rate/pitch/volume settings remain unchanged. `part1LeadInPauseMs` is additive to `appSettings.tts`.
- Local source verification only. Device-specific audio pronunciation and timing still require real browser/device listening. The inherited strict Part 1 photo validator remains blocked by eight missing original JPG binaries in this archive; do not remove existing GitHub image assets when applying this update.

# TOEIC Dictionary — Changelog

## v2.65.1 — TTS voice-selector startup hotfix

- Fixed the v2.65.0 initialization crash `ReferenceError: refreshSpeechVoiceSelectors is not defined`. The helper was still invoked by `bindTtsSettings()` and `syncSettingsUI()` but its function declaration had been dropped during the TTS readiness refactor.
- Restored the shared voice-selector refresh helper. It repopulates English voice choices when the device exposes its voice catalog, keeps the learner's manually saved male/female voice URI, preserves a saved URI that is unavailable on the current device with a clear option label, and disables selectors while no English voice is available.
- The `voiceschanged` listener and manual refresh button continue to use the same helper. TTS playback readiness, startup delay, Part 1 A–D pause, saved settings and learner progress are otherwise unchanged.
- Added a source-level regression assertion and expanded the JavaScript TTS regression to execute the helper with an empty catalog, a populated catalog, a saved voice, and an unavailable saved voice.
- Local hotfix verification: 10/10 TTS Python checks and the Listening/TTS JavaScript regression pass after the fix. Full syntax/runtime and data checks are recorded in `archive/PROJECT_HISTORY.md`.
- No vocabulary content, stable IDs, IndexedDB schema/stores, local progress keys, or TTS preferences were reset or migrated. Existing saved voice URIs remain preserved.
- Deployment remains on hold until the eight inherited original Part 1 JPG binaries are restored and the strict photo validator passes. Real-device audio QA and remote GitHub Actions/Pages remain unverified.

## v2.65.0 — speech engine readiness, protected audio starts and Reading read-aloud

- Centralized every browser Speech Synthesis path behind one readiness sequence: wait briefly for the device voice catalog, clear residual pending/speaking work after cancellation, then apply a configurable pre-play buffer before the first real utterance. This is intended to reduce clipped initial phonemes/words when a voice engine is cold or an utterance has just been canceled; browser/OS behavior still needs physical-device verification.
- Listening playback now prepares the voice catalog before the first segment. TOEIC Listening Part 1 has a dedicated configurable 1.3-second default gap between answer descriptions A–D; other conversation/short-talk content retains the configurable turn pause. Per-lesson playback rate and manual voice selection are preserved.
- Vocabulary slow playback, flashcards, alphabet sound lab, Foundation Listening and word-pronunciation buttons now inherit the same startup preparation and safe cancellation logic through `speakText` / the shared utterance queue.
- Added Reading read-aloud for passage/document content and Part 5 question-choice sets. It uses the same prepared voice path, status announcements and Stop action; no reading or learner-progress records are changed.
- Added settings for startup preparation delay (default 750 ms) and Part 1 A–D option gap (default 1,300 ms). Legacy `appSettings.tts` objects receive these defaults additively; existing voice, rate, pitch, volume and pause settings remain intact.
- Added regression coverage for initially empty voice catalogs, delay-before-first-speech, Part 1 A–D spacing, reading passage playback, status updates, and the single guarded `speechSynthesis.speak()` call. The new Python design/integration checks are included in CI.
- No vocabulary, listening/reading content, stable question IDs, IndexedDB stores/schema, learner history or personal progress are reset. Only two additive TTS preference fields are introduced.
- Local source verification only. Device TTS output and iOS/Android PWA behavior are not guaranteed by mocked tests. The inherited strict Part 1 asset validator remains blocked by eight missing original JPG binaries; deployment remains on hold until those original assets are restored and strict validation passes.

## v2.64.0 — responsive composition, Part 1 media normalization and A–Z sound lab

- Standardized all Listening Part 1 images to a common 4:3 frame with `object-fit: cover`, consistent radius, frame width and caption. `part1-photocopier` now has a stable focal-point adjustment so the portrait source fills the same visual area as the other illustrations. The licensed JPG binary itself is not rewritten; the existing SVG fallback remains in the same shared frame.
- Balanced learning, Foundation, practice-mode, mock-exam and objective cards: equal grid-row height, title/copy baseline, common footer alignment, safe wrapping, minimum-width reset and non-clipping content. Long copy can expand a card/row; button labels wrap without overlap.
- Refined device-width behavior: alphabet sound lab uses 4 desktop / 3 tablet-landscape / 2 tablet-portrait-and-phone / 1 very narrow phone columns. Other learning cards keep two columns where space allows and one column at phone width. All breakpoints are CSS viewport based.
- Extended the existing Pre-A1 alphabet lesson into a 26-letter A–Z sound lab with letter names, example words, IPA, Vietnamese meanings, common focus sounds and two TTS actions per letter. Playback requests are recorded under the additive localStorage key `toeic:alphabet-sound-progress:v1`; this is exposure/interaction evidence only, not pronunciation accuracy, mastery, or free-speaking ability.
- Added the new alphabet data/helper to Service Worker REQUIRED and APP_SHELL; added Python and JavaScript tests. Added both Python test modules to CI execution after the coverage test exposed that they were only being syntax-checked, not run.
- Preserved every existing vocabulary/question/lesson stable ID, existing localStorage/IndexedDB schemas and learner progress. No destructive migration or data reset.
- Local verification only. The inherited archive still lacks eight licensed Part 1 JPG binaries; the strict photo validator remains enabled and blocks deployment until original files are restored. Browser/physical-device QA, remote GitHub Actions and GitHub Pages deployment are not claimed.

## v2.63.0 — Unified Design System & Design Profile

- Added canonical `design/design-profile.json` with 51 tokens and `tools/sync-design-profile.py` to synchronize both the token block and the generated legacy typography floor; CI checks drift in both.
- Consolidated cross-module typography roles, colors, component surfaces, buttons, controls, spacing, radii and shadows into a single visual contract. A 362-selector audit now raises every legacy fixed `px`/`rem` text rule below 12.5px across feature CSS and the old design-system prefix to the shared caption token; semantic content and control sizes are reasserted after the floor.
- Aligned Dashboard, Objective Tracker, Spaced Recall, Foundation, practice modes and the full TOEIC mock-test flow with the shared type and component hierarchy.
- Replaced the stale design guide with explicit rules, a new-module checklist and `docs/DESIGN_BRIEF_TEMPLATE.md` for owner preference selection.
- No vocabulary, IndexedDB or learner-progress data migration. Deployment remains held by eight inherited missing Part 1 JPG assets; remote CI/Pages/device QA pending.

## v2.62.0 — application-wide typography and Foundation Listening

- Audited the existing CSS cascade and added a shared application-wide typography floor. Main reading copy, card descriptions, objective-tracker evidence, practice-mode options, mock-test setup/results/review, form controls, captions and mobile navigation now use a consistent readable scale; large scores/timers retain their data hierarchy.
- Fixed the Foundation introduction layout by explicitly keeping the intro panel in one column; its content controls reflow separately on narrow viewports. Practice-mode and mock-test cards use content-first grids (auto-fit / tablet two-column / phone one-column) instead of squeezed fixed columns.
- Added a consistent type scale for Objective Learning Tracker cards, practice selection and TOEIC mock-test cards. Supporting metadata no longer uses the inherited 6–11px microtype styles for the audited reading surfaces.
- Added Foundation Listening for all 10 existing Pre-A1/A1 lessons: 10 original short workplace/everyday scripts, 20 stable multiple-choice comprehension questions, and balanced answer positions (5 each across A–D).
- Listening playback uses the learner's current browser/device Speech Synthesis voice settings. Transcript is hidden until requested. The UI and content metadata explicitly state that this is synthesized practice, not authentic ETS audio or a recorded TOEIC test.
- Added a separate `toeic:foundation-listening-progress:v1` ledger with stable question IDs, latest result and attempt history. Listening evidence is not merged with recognition, contextual application or reading evidence; retries do not add new unique-question IDs. Existing lesson progress and local data are preserved.
- Added the listening data and evidence helper to Service Worker REQUIRED and APP_SHELL; added Python/JavaScript tests and CI coverage.
- No vocabulary records, existing learning IDs, answer keys, IndexedDB schema/stores or existing localStorage progress keys were reset or migrated. Existing user data remains additive and separate.
- Local source verification only. Browser visual QA, remote GitHub Actions, GitHub Pages deployment and physical iOS/Android PWA behavior are not verified in this workspace. The inherited strict Part 1 photo-asset blocker remains: 8 original licensed JPG binaries are absent; restore them before deployment. SVG fallbacks remain available and the strict validator must remain enabled.

## v2.61.0 — Learning UI consistency and test integrity

- Fixed the false-positive scope test by isolating one top-level function at a time; the check continues to catch an actual `item.` reference inside `openGrammarLesson()` while allowing local callback variables in separate helpers.
- Re-verified the eight reviewed Listening Part 1 units. The old unit hash for each matched exactly after removing only `photoSourceType: "licensed-stock"`; all eight question hashes still match. Refreshed the eight `unitContentSha256` values and added `fingerprintRefreshLog` with old/new digests, scope and precondition results.
- Rebuilt the dashboard Spaced Recall queue using shared `panel`, `panel-header`, `learning-card`, shared count label and button styles. The human-facing card no longer prints internal stable question IDs; the ID remains bound to the correct review action.
- Rebuilt the Foundation learning-path overview with the same shared panels/cards, standard heading hierarchy and controls; increased body/status type sizes and made progress meter accessible.
- Added viewport-first responsive rules for the intro, cards and recall queue; no device-inch breakpoints or fixed-width-only layouts were introduced.
- Added CI coverage for the new learning-surface consistency test and the fingerprint refresh guard; expanded version synchronization checks to include `APP_RELEASE_VERSION`.
- No canonical learning content, question answer, ordering, stable IDs, personal data, IndexedDB schema or learner progress was changed/reset.
- Local verification only. The source ZIP inherited from v2.60.0 is missing 8 of the 9 licensed Part 1 JPG binaries; the strict asset validator run by CI therefore fails until those original Pexels files are restored. Exact recovery links are in `archive/PROJECT_HISTORY.md`. Do not deploy this candidate before the strict validator reports 9/9. GitHub Pages deployment and physical iOS/Android PWA presentation are not verified in this workspace.

## v2.60.0 — Vocabulary release integrity and PWA cache synchronization

- Fixed release/data mismatch risk: versioned `__release` query keys are used for the manifest and all JSON data requests, so an older Service Worker cache cannot silently return previous vocabulary files.
- Added runtime integrity gates: manifest version, per-letter counts, total word count, unique IDs and unique headwords must agree before the dictionary is rendered.
- Added a visible dashboard integrity line showing the validated GitHub base-dictionary count versus the manifest total, release version and personal additions separately.
- Service Worker update checks bypass HTTP cache; when an already-controlled PWA receives a new controller, it reloads once so HTML/JS/data are from one release.
- Kept canonical cache keys in the current versioned cache so precached data remains available offline; query strings are normalized only inside the current release cache.
- Preserved all 992 vocabulary records and existing stable IDs, personal vocabulary, IndexedDB schema and learner progress. No content count was fabricated or manually adjusted.
- Local source verification only; GitHub Actions, Pages and physical-device behavior remain unverified until deployed.

## v2.58.0 — Foundation contextual application evidence

- Added one stable contextual-application task to each of the 10 Pre-A1/A1 lessons (10 tasks).
- Application results and retry history are stored separately from recognition-question evidence; retries do not inflate unique recognition-question counts.
- Lesson detail explains that these are contextual multiple-choice checks, not free production or spontaneous communication.
- Preserved existing lesson/question IDs, `toeic:foundation-progress:v1`, legacy fields and IndexedDB schema.
- Local verification only; remote CI, GitHub Pages and physical-device QA are not claimed.

## v2.57.0 — Foundation learning evidence (Pre-A1/A1)

- Added 30 stable recognition/understanding checks across 10 lessons.
- Added unique-question evidence with latest-result accuracy and retry history.

## v2.59.0 — Foundation short reading comprehension

- Added 10 short reading passages (one per existing Pre-A1/A1 lesson) and 20 stable comprehension questions.
- Question skills cover locating explicit details and understanding simple purpose/context; passages are short, beginner-level workplace/everyday texts.
- Added separate reading evidence ledger `toeic:foundation-reading-progress:v1`, keyed by stable question IDs with latest result and attempt history. Retries do not inflate unique-question coverage.
- Local practice threshold: 2 unique questions and 80% latest-result accuracy. This is not CEFR certification or a broad reading-mastery claim.
- Added reading progress line to Foundation lesson cards and responsive passage styling.
- Added module/data to Service Worker REQUIRED and APP_SHELL for offline availability.
- Preserved existing lesson, recognition-question and contextual-application IDs; no IndexedDB schema migration or learner-data reset.

### v2.95.25 — audit refinement continuation
- Enhanced the read-only related-glossary candidate audit with canonical-sense previews, single-/multi-sense review tiers, and reconciled glossary-definition categories.
- Candidate audit now separates 229 missing English definitions, 73 placeholder definitions, and 128 non-placeholder definitions (430 total entries); previews are review-only and do not copy definitions.
- Expanded focused tests from 3 to 4, including tier structure and definition-category reconciliation. No app UI/runtime or learning data changed.

## v2.95.26 — glossary quality audit hardening
- Quality audit now flags missing Vietnamese glosses, malformed rows and normalized duplicate terms without merging or editing records.
- Supports a structured JSON report alongside Markdown; deterministic index references help review entries without changing source data.
- Added regression tests for duplicate normalization and malformed input handling.

## Package verification — v2.95.37

- FullSource: **556 files**.
- Update Patch: **35 entries** (22 changed + 13 added), **0 deletions**.
- Patch replay on v2.95.36: **556/556 files byte-for-byte identical** to v2.95.37 FullSource.
- ZIP CRC, one-root structure, excluded-path policy and SHA-256 verification: PASS.

## v2.95.36 — Related Glossary Definition Recovery (Batch 032)
- Added Cambridge-sourced, paraphrased definitions and POS for six existing related-glossary terms: account, acknowledgment, acquire, adaptable, advance, advantage.
- Preserved all six Vietnamese meanings, term identities, glossary ordering, and vocabulary/question/progress data.
- Added Batch 032 ledger and regression tests. Independent review of these definitions remains pending; source excerpts/pages were inspected during preparation.

### v2.95.46 — Toast / CI diagnostic candidate (2026-11-24)
- Success/error toast notifications can now be dismissed manually; accessible roles, focus styling and text wrapping added.
- Toast regression test added. Local targeted checks pass; full test suite timed out, so this remains a candidate and is not production-accepted.

## v2.95.50 — Related Glossary sourced enrichment batch 039

- Enriched 12 existing relation-target glossary rows (`plan`, `neglect`, `amount`, `bill`, `customer`, `division`, `essential`, `file`, `gain`, `loss`, `meeting`, `refuse`) with Cambridge Dictionary-backed paraphrased definitions and reviewed POS labels.
- Each row now carries a Cambridge Dictionary source URL and source release provenance; sense-alignment notes are preserved in `patches-related-terms/v2.95.50/batch-039-glossary-ledger.json`.
- Updates use exact old-value guards and a base-file SHA-256. The regression reconstructs the original glossary byte representation and verifies the patch base hash.
- No vocabulary headwords, sense identities, synonym/antonym edges, questions, answer keys, Mock eligibility, learner records, IndexedDB schema, UI layout or hosting architecture changed.
- Independent editorial review remains pending; source lookup is not a substitute for final human approval.


## iOS viewport and Robot Buddy settings follow-up (2026-12-10)

- Re-measure viewport/header geometry several times after orientation changes and pageshow to avoid transient iOS Safari dimensions.
- Keep the top header as a non-sticky flex item and the phone bottom navigation fixed to the viewport; reserve safe-area space in the internal page scroller.
- Robot Buddy mute and progress-analysis actions derive the next state from their visible pressed state, persist the OFF state, stop event bubbling, and cancel pending idle/nudge timers when muted.
- Service Worker UI cache: friendly-study-v88. Vocabulary data, learner progress and the fixed 10-word Flashcard rule are unchanged.
