# TOEIC Dictionary — Full UI/UX Audit & Unified Design Specification

**Audit source:** `candidate` at `a61dc7447eaff9790610bed46736495a3d7ef643`
**Application release:** v2.96.5
**Design authority:** Friendly Study 3.0.0 (`design/design-profile.json`, owner-approved)
**Service Worker cache:** friendly-study-v53
**Audit date:** 2026-12-07

## Executive conclusion

The product already has a coherent visual direction and an owner-approved design source. The remaining issue is not a missing design system: it is **implementation drift between three CSS layers, legacy rules and the latest responsive overrides**. The correct next step is to enforce the existing Friendly Study specification across every route, not introduce a new font, a new palette or module-by-module styling.

This audit is a source and test-coverage review. It does not claim physical iPad/iPhone/Android testing. The latest exact-SHA GitHub Actions run at the audit snapshot failed before the browser suite because Markdown files contained trailing whitespace; the Pages build and deployment completed successfully. The whitespace is corrected in the follow-up documentation commit. Browser regression must be rerun on that new commit before source acceptance.


## Follow-up refinement — Friendly Study 3.1.0 / cache v63 (2026-12-07)

### Verification finding and correction

The v62 browser run exposed a real CSS cascade defect. A generic `body :where(...)` rule grouped `.row-action` with ordinary controls and applied `--ds-font-button !important` (15.5px), overriding the intended `body .row-action:not(.icon-action)` compact-action token. The visible background and metadata chips were already correct, but the actual action label remained too large. The selector was corrected by removing `.row-action` from that generic group; the dedicated reusable component rule remains the single font owner. Browser regression now expects 12.5px ±0.2px at 1x and continues to check mobile parity. Exact-SHA workflow #47778832518 passed the complete Chromium UI/UX browser regression. The overall workflow later stopped at the unrelated historical `test_vocabulary_batch_033.py`, which expects 1,491 total words and only batch 033–036 suffixes, while the current manifest contains 1,573 words and 82 later additions in batches 037–040; older shard-prefix hashes also differ after subsequent data/IPA maintenance. No data files were changed by the UI batch.

The count/title presentation itself is already correct in source: the all-library total shares a full-width row with “Tất cả từ vựng”, the descriptive sentence is on its own line, and every topic card uses the same two-column heading row. The 320px regression checks two-dimensional overlap rather than relying on DOM order alone.

### Whole-system design judgment

The current Friendly Study visual direction is suitable for both foundational English learners and TOEIC candidates when the hierarchy is applied consistently: one system font stack; readable body/supporting/instructional text; compact metadata only for counts and statuses; a consistent primary/secondary/quiet action hierarchy; restrained navy/blue brand colors with semantic skill and feedback tints; shared surfaces, radii, shadows, focus states and motion rules. Learners retain the 1x, 1.125x and 1.25x text choices. Essential explanations, examples, answer options and Reading/Listening passages must never be reduced to fit a card.

The CSS consolidation is **not complete** and must not be described as a finished blanket rewrite. The current ownership contract is:
- `design/design-profile.json`: canonical editable tokens and design parameters.
- `assets/css/design-system.css`: shared tokens, typography roles and reusable primitives/components.
- `assets/css/friendly-study.css`: feature composition, responsive geometry and justified per-module color/spacing adaptations; avoid duplicating shared typography or base component styling.
- `assets/css/app.css`: legacy/base rules being migrated module by module; preserve functional selectors and visual states until replacements are covered by regression.

### Prioritized migration plan

1. **P0 — Shared primitives:** finish a single owner for primary/secondary/quiet buttons, compact row actions, inputs, badges, status chips, cards, panels, focus rings and disabled/selected/feedback states. Prevent generic `!important` groups from swallowing semantic sub-roles.
2. **P1 — Home, Progress and Foundation:** align metric typography, card title hierarchy, supporting copy, progress bars and skill tint usage without shrinking learner-facing text.
3. **P1 — Practice and Mock:** align question stems, answer choices, timers, question map, review states and responsive controls; preserve assessment contrast and target sizes.
4. **P1 — Flashcard, Grammar, Reading and Listening:** unify learning-card, example, passage, audio-toolbar and topic metadata roles; passages and examples remain on readable learner tokens.
5. **P2 — Settings and Data Management:** align disclosures, source/readonly labels, import/export, backup and destructive confirmations.
6. **P2 — Enforcement:** inventory existing selector use-sites, establish a reviewed legacy baseline, then expand `tools/design-token-rules.json` to scan `friendly-study.css`; do not enable a broad ratchet before legitimate semantic exceptions are documented.

For each batch, verify widths 320/360/390/430, tablet portrait and landscape (including 768–834), 1024, 1366 and 1920px; run 200% zoom, keyboard focus and screen-reader checks. CI Chromium is not a substitute for physical iOS Safari, Android WebView, installed-PWA/offline propagation or human usability review. Those gates remain manual and unverified until performed.

**Release safety:** cache v63; application/data release v2.96.5. This CSS/test/doc batch does not change vocabulary, learner records, IndexedDB schema, question/choice IDs, answers, scoring, Mock eligibility, business rules or study flow.

## Follow-up refinement — Friendly Study 3.1.0 / cache v62 (2026-12-07)

- The all-vocabulary card now has a dedicated full-width heading row so “Tất cả từ vựng” and the live total appear together. The supporting sentence moves below the heading. This same card anatomy is used by every topic, allowing longer labels to wrap while keeping the count in its own column.
- Centralized the remaining small text paths touched by this review: source/read-only status, create-copy action, Dictionary source/CEFR badges and dense POS/topic tags now use shared design-system typography roles. Feature CSS retains layout, spacing, wrapping and semantic color differences; it no longer owns fixed 8–10px typography for these components.
- The create-copy action is a secondary surface (#EDF4FC), not a filled primary call-to-action. Its shared 12.5px base token scales with the learner's 1x/1.125x/1.25x preference. Regression resets the scale through the actual Settings control before measuring the base role.
- This improves scan order and legibility for both foundational learners and TOEIC practice: title and action are distinct, metadata remains subordinate, and no essential explanatory copy is overlaid by a count.
- The broader three-layer CSS migration is still not complete. app.css remains the legacy component layer, design-system.css owns reusable visual roles, and friendly-study.css owns feature composition/responsive geometry. Extend token-ratchet coverage only after a reviewed baseline; keep semantic skill/feedback color exceptions and preserve learner text scaling.
- Service Worker cache is v62; application/data release remains v2.96.5. No vocabulary/data model, learner IndexedDB, assessment, scoring, Mock or study-flow logic changed. Exact-SHA CI remains the acceptance gate; physical-device and assistive-technology checks remain manual gates.

## Follow-up refinement — Friendly Study 3.1.0 / cache v61 (2026-12-07)

### Concrete user-facing corrections

- The 33 Dictionary topic cards share one full-width heading row: title takes the flexible column, word count takes its own intrinsic-width column, and the description remains underneath. Titles can wrap; the test uses two-dimensional rectangle intersection rather than assuming title and count must always stay on one baseline at extreme widths.
- The Data Management status “GỐC · CHỈ ĐỌC” and source badges use the shared 11.5px scaled metadata role. “Tạo bản cá nhân” uses the 12.5px compact-action role and a quieter #EDF4FC secondary surface; coarse pointers retain touch target sizing. Removed the later page-specific rules that were reintroducing 9px/10px type and a stronger blue fill.
- Reasserted the tablet portrait content shell at the final responsive cascade: portrait content starts at the viewport edge with the five-item bottom navigation, while landscape retains the 76px icon rail.
- The source review confirms that design-system.css is the owner for reusable typography and component treatments; friendly-study.css should own feature-level composition and responsive geometry. The legacy app.css migration remains incremental and needs its own selector inventory and baseline.

### System-wide design judgment

Friendly Study already has the right design foundation for a broad learner audience: a local system font, three readable learner text scales, a 16px body / 14px supporting / 13px label hierarchy, restrained navy/blue navigation, semantic skill tints, consistent surfaces/radii, visible focus and reduced-motion support. Preserve that system rather than creating a second visual theme.

Beginner-friendly and exam-ready UI should follow these priorities:
1. Learning copy, instructions, examples, answer options and Reading/Listening passages stay readable at the selected learner scale; compact metadata tokens are only for counts, source/status labels and dense table actions.
2. Each card has one clear hierarchy: title first, count/status second, explanation third, action last. Avoid placing numeric badges on top of copy or making every control compete as a primary button.
3. Interaction states are consistent across modules: hover, keyboard focus, selected/pressed, disabled, correct/incorrect and destructive confirmation. Color is paired with wording or an icon where meaning matters.
4. Mobile/tablet layouts reflow at viewport breakpoints and respect safe areas; they do not scale down desktop typography until controls become unreadable.

### Remaining migration — not claimed complete

The active issue is cascade/legacy-style drift across three CSS layers. The v61 changes centralize the specific controls above; they do not claim all legacy font-size/color literals have been migrated. Continue the wider sweep in safe test-backed batches: Home/Progress/Foundation cards and metrics; Practice/Mock question/options and timer states; Flashcard/Grammar/Reading/Listening learning cards and toolbars; then Settings/Data panels, backup and destructive actions. Expand token-ratchet coverage to friendly-study.css only after an audited baseline, and retain semantic color exceptions for skill tints and right/wrong states.

Exact-SHA Chromium and unit-test acceptance remains pending for this cache generation. Physical iPad/iPhone/Android behavior, screen readers, 200% zoom and installed-PWA/offline behavior remain manual gates.

**Release safety:** app/data release remains v2.96.5; cache generation is v61. No vocabulary records/IDs, learner IndexedDB schema/data, question/choice IDs, answer keys, scoring, Mock eligibility, reserve flags or study-flow logic were changed.

## Follow-up refinement — Friendly Study 3.1.0 / cache v60 (2026-12-07)

This follow-up addresses the concrete visual issues found after the full-route review:

- Dictionary topic cards now place each word count beside its title in one compact heading row; the description remains a subordinate line on larger screens and is hidden on phones, where it would compete with the title/count.
- Data Management uses dedicated shared roles for compact metadata (`--ds-font-meta`, 11.5px) and compact row actions (`--ds-font-action-compact`, 12.5px). “GỐC · CHỈ ĐỌC” is a secondary status, not a section title; “Tạo bản cá nhân” is a quiet light-tint action, not a primary button. Coarse-pointer hit areas remain at least 44px high.
- The duplicate appended Dictionary mobile overrides have been consolidated into one responsive owner. Tablet and phone continue to use two topic columns down to 320px; desktop retains its roomier topic grid.
- JS viewport state now reads the same portrait media query that CSS uses, avoiding divergent orientation definitions. Tablet header grid tracks have one owner keyed to the live responsive state, avoiding multiple media-query declarations competing for the same columns.
- Browser regression now checks the topic title/count DOM relationship, font tokens, source badges, personal-copy action styles on desktop and phone, and orientation state.

### Whole-system assessment and remaining migration

The application should continue to use the existing Friendly Study visual language rather than adding a second independent theme: one local font family, the navy/blue base, semantic skill tints, shared card/panel radii, shared controls, and consistent focus/reduced-motion behavior. Learner-facing content should keep the readable 16px body / 14px supporting / 13px label hierarchy; smaller 11.5–12.5px roles are reserved for metadata and compact table actions, not explanations, instructions, answer options or reading passages.

The current CSS still has legacy styling debt. `app.css` is a large legacy module stylesheet, `design-system.css` owns the generated tokens and shared components, and `friendly-study.css` owns product/responsive refinements. This follow-up centralizes the styles touched here, but it does not claim every historical fixed font-size or color literal has been migrated. The token-ratchet scanner still excludes `friendly-study.css`; inventory and a reviewed baseline are needed before extending CI enforcement. Continue the remaining audit in safe module batches: first Home/Progress/Foundation shared cards and metrics, then Practice/Mock question-option states, then Flashcard/Grammar/Reading/Listening toolbars and learning cards, then Settings/Data disclosures and destructive actions. Validate each group at 320px, 390px, 768–834px portrait/landscape, 1024px, 1366px and 1920px, including 200% zoom and keyboard/screen-reader checks.

**Release safety:** app/data release remains v2.96.5 and cache generation is v60. No vocabulary/learning data, learner IndexedDB schema/records, question or choice identifiers, answer keys, scoring, Mock eligibility, reserve flags or study flow were changed.

## 1. Product navigation and user journeys

The current interface has twelve reachable routes:

| Route | Main user task | Review focus |
|---|---|---|
| Trang chủ | Get an overview and start the next activity | Clear first action, learning summaries, no duplicate status cards or redundant assistant banners |
| Tiến độ học | Understand progress and decide what to improve | Personal index first, seven-part progress, objectives and recall queue |
| Lộ trình học | Choose the appropriate starting level and follow a pathway | Start-level selection, pathway continuity, outcome evidence and readable lesson content |
| Từ vựng | Search, filter, browse topics/A–Z and open a word detail | Two-panel desktop workspace, compact table/card switch, 32 topic cards, 27 A–Z cells, modal focus and keyboard activation |
| Ôn tập | Start a question session and review answers | Mode selection, question controls, explanation, retry flow, reminder and weak-word panel |
| Thi thử TOEIC | Select a test, take Listening/Reading and review results | Timing, answer state, question map, guided flow and score explanation |
| Flashcard | Choose a topic, study a batch and check recall | 45 topic/group cards, fixed content area, card flip and correct/incorrect feedback |
| Ngữ pháp | Find and study a grammar lesson | Search, Part/category/level filters, lesson density and examples |
| Đọc hiểu | Find and complete a Reading task | Passage line length, scale control, question layout and explanation |
| Nghe | Find an audio task and configure speech | Player controls, transcript, voice/accent/rate and Listening Focus |
| Cấu hình | Personalize reading, reminders and speech | Font scale, accessible labels, disclosure controls and default settings |
| Quản lý dữ liệu | Maintain personal vocabulary and protect learner records | Import/export, backup, table filters, destructive actions and IndexedDB safety |

### User journey that should remain coherent

1. Open Trang chủ and see a single primary learning action.
2. Open Từ vựng; use search and filters without scrolling past unrelated content.
3. Select a topic or letter; open a word by activating the row/card, then use the existing detail modal.
4. Start Flashcard or Ôn tập from that word/topic without losing study context.
5. Open Thi thử TOEIC; answer questions, move via the question map, submit and review.
6. Open Tiến độ học to understand which skill or Part needs attention.
7. Use Cấu hình to adjust text scale and speech; use Quản lý dữ liệu to export a backup.

The browser regression source already defines a twelve-route navigation/focus sweep and responsive checks. Its presence is not the same as a passing run; the latest workflow was stopped at Git readiness before Chromium ran.

## 2. Responsive contract

| Viewport / orientation | Navigation model | Layout contract |
|---|---|---|
| ≥1200px | Full sidebar | Full desktop workspace; page content is centered and capped |
| 851–1199px | Compact desktop sidebar | Reflow columns before text is compressed |
| 641–850px, landscape | 76px icon rail | All twelve destinations remain reachable by vertical scrolling the rail |
| 641–850px, portrait | Five-item bottom navigation | Content becomes full width; respect safe-area insets |
| ≤640px | Five-item bottom navigation | Single-column fallback; inner scroll for wide tables |
| Dictionary >1120px | Two-column workspace | Results/search left, topic and A–Z panels right |
| Dictionary ≤1120px | Stacked workspace and swipeable filters | Do not leave filters hidden after device rotation |
| Dictionary >900px | Table rows | Compact desktop results |
| Dictionary ≤900px | Word cards | Card renderer must switch live after resizing; no blank inactive renderer |
| Mock ≤640px | Question content first | Question map follows the question area and scrolls internally |

Viewport sizes listed by the current browser suite include 320×700, 375×812, 390×844, 700×320, 700×900, 821×600, 834×900, 834×1194, 844×390, 899×900, 901×900, 1024×900, 1194×834 and 1366×900. These cover common desktop, phone, tablet portrait/landscape and breakpoint-edge cases in Chromium. They do not replace physical Safari, Android WebView, safe-area, keyboard-only or screen-reader acceptance.

## 3. Exact visual specification

The preview file in `docs/previews/friendly-study-unified-design.html` is authored from the following values. Production uses local tokens and inline SVG; the requested Tailwind/Lucide CDN is isolated to the preview and is not added to the offline app shell.

### 3.1 Color palette

| Role | HEX | Use |
|---|---|---|
| Canvas | `#F4F6FA` | Main app background |
| Surface | `#FFFFFF` | Cards, panels, modals |
| Surface subtle | `#F8FAFD` | Secondary cards and quiet controls |
| Surface tint | `#EDF4FC` | Soft info areas |
| Primary text / deep navy | `#14305A` | H1–H3, main text |
| Supporting text | `#4A5F7A` | Supporting copy |
| Strong supporting text | `#3A4E68` | Labels and emphasized metadata |
| Border | `#DCE4EF` | Default border |
| Strong border | `#BFCCDD` | Hover/selected outline |
| Brand / primary button | `#1B4F85` | Primary actions, active navigation |
| Brand soft | `#D6E9FB` | Selected filters and focus-adjacent surfaces |
| Accent teal | `#16876C` | Secondary positive accent |
| Success | `#16865C` | Correct state/progress |
| Success ink / soft | `#0F5C41` / `#CFF1E2` | Correct text/background |
| Warning | `#A96A19` | Warning indicator |
| Warning ink / soft | `#6B4E00` / `#FFF0B8` | Vocabulary highlight and warning |
| Danger | `#C64D4D` | Incorrect/destructive state |
| Danger ink / soft | `#8F2F1B` / `#FFD9CF` | Incorrect text/background |
| Highlight | `#FFD84D` | Restrained vocabulary marker |
| Highlight edge | `#C9A21B` | Pressed highlighter edge |
| Brand edge | `#0A1A33` | Pressed primary action |

Skill tints are semantic rather than decorative:
- Vocabulary: `#FFF0B8` background, `#6B4E00` ink, `#FFD84D` bar.
- Grammar: `#D6E9FB` background, `#1B4F85` ink, `#7DB3E8` bar.
- Reading: `#FFD9CF` background, `#8F2F1B` ink, `#F28B72` bar.
- Listening: `#CFF1E2` background, `#0F5C41` ink, `#5CCB9B` bar.

### 3.2 Typography

Font family (local system stack; no downloaded font):

`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif`

| Level | Token / exact value | Weight | Line height |
|---|---|---:|---:|
| Page title H1 | `clamp(26px, 2.1vw, 34px) × --ds-scale` | 800 | 1.30 |
| Section title H2 | `clamp(20px, calc(19px + .24vw), 23px) × --ds-scale` | 750 | 1.30 |
| Card title H3 | `clamp(17px, calc(16.5px + .16vw), 19px) × --ds-scale` | 750 | 1.30 |
| Body / passage | `16px × --ds-scale` | 400 | 1.62 |
| Supporting | `14px × --ds-scale` | 400 | 1.62 |
| Labels | `13px × --ds-scale` | 650 | 1.45 |
| Captions | `13px × --ds-scale` | 500 | 1.45 |
| Inputs/selects | `16px × --ds-scale` | 400 | 1.45 |
| Buttons | `15.5px × --ds-scale` | 700 | 1.30 |
| Navigation caption | `13px` | 650 | 1.20 |
| Large metrics | `clamp(22px, 3vw, 30px)` | 800 | 1.20 |

Learner text scale choices: 1, 1.125 and 1.25. Body copy should generally stay within 62ch; Reading copy within 68ch. Essential content wraps rather than being truncated.

### 3.3 Spacing, grid and corners

| Element | Specification |
|---|---|
| Base spacing scale | 4, 8, 12, 16, 20, 24, 32, 40px |
| Main content max width | 1440px |
| Page gutter | `clamp(16px, 2.4vw, 36px)` |
| Control radius | 14px |
| Button radius | 16px |
| Card radius | 20px |
| Panel radius | 22px |
| Hero radius | 28px |
| Pill radius | 999px |
| Border | 1px |
| Icon sizes | 24px normal; 26px large |
| Standard touch target | 48px |
| Important action target | 56px |
| Answer option minimum | 52px |

Primary workspace grids use `minmax(0, 1fr)` tracks and content-led reflow. The page must not compress body copy merely to retain a decorative number of columns.

### 3.4 Elevation, buttons and motion

| State | Rule |
|---|---|
| Panel shadow | `0 2px 10px rgba(22,48,78,.035)` |
| Card shadow | `0 4px 16px rgba(22,48,78,.055)` |
| Floating/modal shadow | `0 16px 44px rgba(22,48,78,.16)` |
| Primary button | `#1B4F85` fill, white text, 16px radius |
| Secondary button | White/subtle fill, `#DCE4EF` border, `#14305A` text |
| Hover | Subtle tint/border shift; interactive card lift ≤2px |
| Active | `.985` scale or shared pressed shadow |
| Motion | 140ms fast, 200ms base, 280ms slow |
| Focus | 3px shared visible outline, offset 2–3px |
| Reduced motion | Disable nonessential transitions/transform effects |

Correct/incorrect outcomes must combine semantic colour with an icon and readable text. Colour alone is not sufficient.

### 3.5 Icon contract

Production uses the local inline SVG sprite in `index.html` for offline reliability. Its shared vocabulary includes home, trending/progress, target, book-open, brain, clipboard-check, text, file-text, headphones, settings, database, search, add, edit, delete, upload, download, copy, play, close, chevrons, clock, trophy, bookmark, sparkles, device icons and topic-specific SVGs.

The preview uses the requested Lucide icons over a version-pinned CDN. No icon CDN is added to `index.html`, `sw.js` or the production app shell.

## 4. Per-module assessment

| Module | Current direction to preserve | Details to standardize / verify |
|---|---|---|
| Trang chủ | CEFR summary, a clear progress/learning entry point, compact device greeting | One visual priority; avoid duplicate metrics and oversized greeting; same card header/metric hierarchy as Progress |
| Tiến độ học | Personal learning index before seven-part/skill detail, objective progress and recall queue | Standardize metric labels and explanatory text; use success/warning semantics consistently |
| Lộ trình học | Starting-level selection and guided foundation path | Keep lesson panels, objective tags and question feedback on shared typography, card and answer-choice tokens |
| Từ vựng | Two-panel desktop design, search/filter first, topic selector and A–Z grid | The 32 topic cards must use distinct title/count/description rows; no overlap with icon; no sub-13px learner copy; preserve modal and vocabulary IDs |
| Ôn tập | Mode selection, question/answer surface, reminder and weak-word panel | Do not stretch empty panels; keep question controls and result states consistent with Mock |
| Mock | Exam setup, timer, Listening/Reading navigation, question map and result | Keep question-first mobile order; map remains bounded/scrollable; map targets remain touch-usable |
| Flashcard | Indexed topic counts and local SVG artwork | Same topic-card and result-state language as Dictionary/Mock; no legacy image downloads |
| Ngữ pháp | Search plus Part/category/level filters | Same toolbar, filter, card, badge and detail-dialog patterns as Reading |
| Đọc hiểu | Part 5–7 library and reading passage | Passage is 16/18/20px at the three learner scales; keep line length readable and avoid clipping heading/record count |
| Nghe | Listening library, player, transcript and TTS | Consolidate all voice controls under the same input/select/disclosure components; no duplicate disclaimer |
| Cấu hình | Font scale, reminders, auto-next and speech settings | Standard control heights and disclosure chevrons; keep learner-facing settings separate from developer metadata |
| Quản lý dữ liệu | Backup/import/export and personal vocabulary table | Destructive actions need clear label/state; table remains internally scrollable; source badges are compact but readable |

## 5. Source architecture and CSS drift

Current file metrics (static scan, not computed browser styles):

| File | Size / lines | Direct colour literals | Direct font-size declarations | Fixed font sizes below 12px | Media queries |
|---|---:|---:|---:|---:|---:|
| `assets/css/app.css` | 221,223 bytes / 1,607 | 1,447 | 797 | 378 | 122 |
| `assets/css/design-system.css` | 73,676 bytes / 2,042 | 68 | 134 | 5 | 28 |
| `assets/css/friendly-study.css` | 101,577 bytes / 1,565 | 32 | 202 | 50 | 71 |

These values are declaration counts from a static regex inventory. They are not unique computed styles: selectors, duplicate declarations, icon sizes, decorative micro-labels and overridden rules can cause multiple hits. The exact effective value must be checked in Chromium after cascade.

### High-priority maintainability findings

1. `design/design-profile.json` is the correct single source for canonical tokens; generated token declarations live in `design-system.css`. Keep this ownership.
2. Runtime CSS currently has three layers: legacy module styling (`app.css`), shared tokens/components (`design-system.css`) and product/responsive refinements (`friendly-study.css`). Preserve this separation while removing duplicated overrides module by module.
3. `tools/design-token-rules.json` scans only `app.css` and `design-system.css`; `friendly-study.css` is not covered by the current token ratchet. This is a real governance gap. Inventory it and add it to the ratchet with a reviewed baseline rather than silently accepting every old violation.
4. The large number of fixed font declarations below 12px means a broad, blind font replacement could break compact layouts. Migrate learner-visible labels, badges, counts and helper text to shared tokens; allow only explicitly documented decorative microtext.
5. The UI regression source covers the 12-route navigation/focus sweep, dictionary 1121px/900px transitions, topic/A–Z states, short laptop heights, mobile Mock and tablet orientation. The suite must pass on the exact latest SHA before release acceptance.

## 6. Cleanup and file-retention decision

Current repository structure contains 2,010 tracked paths: 1,409 under `docs/`, 1,337 in `docs/reports/`, 144 in versioned data-patch ledgers, 293 under `tools/` and 43 under `assets/`.

| Area | Decision | Reason |
|---|---|---|
| `data/` | KEEP | Runtime vocabulary/content, release manifests, identities and integrity hashes |
| `design/design-profile.json` | KEEP | Owner-approved source of design truth |
| `assets/icons/`, CSS and JS runtime | KEEP | Production interface and offline app shell |
| `patches/`, `patches-related-terms/` | KEEP / historical evidence | Reproducible provenance for canonical data changes |
| `staging/vocabulary/` | KEEP until promotion/rejection is documented | Staged candidate records and their validation evidence |
| `tools/tests/`, baselines and policies | KEEP | CI protection for IDs, answer keys, PWA, source and UI |
| `docs/reports/`, `docs/batches/` | ARCHIVE / INDEX, do not blindly delete | Historical review, evidence and release traceability |
| `docs/MASTER_STATUS.md` | KEEP as current status/history index | Version and maintenance references are consumed by governance checks |
| `docs/MASTER_DEVELOPMENT_PROMPT.md` | ARCHIVE candidate after reference check | Prompt/history document, not runtime content |
| `assets/topics/` legacy raster art | ALREADY REMOVED from current tree | Topic art is now local inline SVG; no need to precache raster topic files |
| Tracked `__pycache__/*.pyc` | ALREADY REMOVED from current tree | Generated local test cache; `.gitignore` now excludes it |
| `docs/reports/UI_UX_FULL_AUDIT_2026-12-07_v2.96.5.md` | CREATE in this audit | Was referenced by README/docs index but absent from the tree |

Do not delete old patch ledgers or test files simply because the associated release number is old. They may be the only source proving why a canonical record, IPA correction, question identity or answer key changed. The safer cleanup is to move obsolete narrative documents under `docs/archive/`, keep current indexes short, and preserve audit evidence.

## 7. Difference between the earlier snapshot and current HEAD

Compared with the previous audited UI snapshot `965ea9df50e2c8cc255a5bfa0d9a95781e2c18ec`, the latest candidate accumulated 18 commits through `a61dc744`. The main themes are:

- Unified typography and removed obsolete visual artifacts.
- Removed legacy topic SVG/WEBP raster files; inline SVG is the current topic visual source.
- Removed tracked Python bytecode and relies on `.gitignore` for generated caches.
- Reworked search/device-greeting proportions across desktop, tablet portrait and landscape.
- Changed tablet navigation to use the viewport/orientation-specific rail or bottom navigation.
- Refined the mobile Mock map, touch targets and regression diagnostics.
- Updated the design profile, design-system documentation, current README/index, changelog, status and cache record.
- Preserved release v2.96.5 and advanced the Service Worker UI cache to friendly-study-v53; the UI cleanup did not require a content release bump.

Files that remain central:
`index.html`, `assets/js/app.js`, `assets/css/app.css`, `assets/css/design-system.css`, `assets/css/friendly-study.css`, `design/design-profile.json`, `data/`, `sw.js`, `tools/tests/`, `tools/sync-design-profile.py`, `tools/sync-version.py`, `docs/DESIGN_SYSTEM.md` and the current documentation indexes.

## 8. Safe implementation sequence

1. Fix repository hygiene and keep the canonical design profile unchanged.
2. Publish the standalone Tailwind/Lucide preview as a separate design reference.
3. Run the full UI/UX browser workflow at the latest candidate SHA; fix only reproducible failures.
4. Extend the design-token audit to `friendly-study.css` with an explicitly reviewed baseline.
5. Inventory duplicate/unused selectors across all three CSS layers; remove them in small, test-backed groups.
6. Replace hardcoded fonts/colours/radii in learner-visible elements with profile tokens, preserving justified semantic skill/result colors.
7. Verify the 14 viewport dimensions in Chromium; then perform manual iOS Safari, Android WebView, keyboard-only, screen-reader and installed-PWA/offline checks.

No source, data, learner state, assessment or production acceptance is granted by this report alone.


### Latest viewport regression follow-up
The browser suite at the audit snapshot reached tablet orientation and exposed a race: at 700×900, the sidebar had been hidden but the main area could still retain the 76px landscape offset until JavaScript's resize/orientation listener ran. The correction adds a CSS-only portrait contract at 641–850px with explicit sidebar hiding, zero main offset and bottom navigation visibility. It is independent of the resize handler, so the first layout and live rotation use the same result. Exact-SHA Chromium regression is pending.

### Tablet portrait cascade reinforcement — 2026-12-07
The cache-generation bump to `friendly-study-v53` did not change the 700×900 Chromium result: sidebar and bottom navigation were in portrait mode, while the content margin still measured 76px. The portrait and landscape body-orientation selectors now set the main offset explicitly with `!important` so their live orientation state wins over legacy 76px rules. The browser assertion also reports the body orientation attribute, CSS media query state and any inline margin should the issue recur. Exact-SHA verification is pending.


### Browser cascade diagnostic — pending exact-SHA verification
The tablet portrait assertion now captures the matching CSS rules that declare `margin-left`, along with media conditions, priority, computed logical margin and whether the explicit portrait selector matches. This diagnostic is intended to identify the actual cascade winner before changing layout ownership.


### Reading heading text-wrap correction — 2026-12-07
The Chromium run for candidate `4a6cbded` passed the tablet portrait navigation assertion, then failed the Reading heading assertion because `#page-reading .compact-heading .muted` inherited `white-space:nowrap`, `overflow:hidden` and ellipsis. The correction lets this long instructional description wrap inside its min-width-safe heading column. The Service Worker UI cache is now `friendly-study-v53`. Exact-SHA browser regression is pending.
