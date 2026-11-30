# Responsive & Visual QA Report — TOEIC Dictionary v2.95.88

- **Target Release:** `v2.95.88` (candidate branch only; `main` untouched at `256ca21461e78a7685bed773ddd622a64050e33a`)
- **Audit Scope:** Friendly Study UI (`assets/css/friendly-study.css`) across all primary navigation pages, interactive sessions, dialogs/modals, font scales, zoom levels, and tablet orientation switching
- **Execution Environment:** Local Node HTTP server + Headless Chromium (`playwright` / `/ms-playwright/chromium_headless_shell-1247`)
- **Screenshot Archive:** `docs/reports/qa_screenshots_v2.95.88/` (27 unobstructed PNG captures across phones, tablets, landscape tablets, and desktop)
- **Automated Regression Suite:** `tools/tests/test_friendly_study_ui.py`

## 1. Coverage Matrix

| Dimension | Coverage Tested |
|---|---|
| **15 Viewports** | `320x640`, `360x800`, `390x844`, `430x932`, `641x900`, `744x1133`, `768x1024`, `820x1180`, `834x1194`, `1194x834`, `1024x768`, `1280x800`, `1366x768`, `1440x900`, `1920x1080` |
| **Pages & Interactive Surfaces** | `dashboard`, `progress`, `foundation` (plus `B1`/`B2`/`C1` start-level filters on `390x844` & `1440x900`), `dictionary`, `grammar`, `reading`, `listening`, `flashcards` (active session), `mock` (active session), `settings`, `review`, word-detail modal, foundation lesson focus view, and Robot Buddy drawer |
| **Font Scale Modes** | Default (`100%`), `large` (`112.5%`), and `xlarge` (`125%`) on representative mobile (`360x800`), tablet (`834x1194`), and desktop (`1440x900`) viewports |
| **Zoom Levels** | `125%` (`1152x720`), `150%` (`960x600`), and `200%` (`720x450`) desktop zoom equivalents |
| **Orientation Navigation Switch** | `834x1194` portrait (`sidebarVisible: false, mobileNavVisible: true`) vs `1194x834` landscape (`sidebarVisible: true, mobileNavVisible: false`) |

## 2. Initial Defects Found & CSS Remediations Applied

All fixes were implemented cleanly in `assets/css/friendly-study.css` using canonical `--ds-*` tokens while preserving the approved Friendly Study design identity, SVG icons, highlighters, colors, and Robot Buddy chrome:

1. **`#dashboardAlphabet` horizontal overflow (`320x640`, `360x800`):** Tightened `.alphabet-grid` columns (`6` cols ≤ 640px, `5` cols ≤ 360px) and bounded container scrolling cleanly inside `.alphabet-row`.
2. **`.mock-hero-score > i` flex-item overflow (`1440x900` / desktop):** Allowed progress indicator children to shrink cleanly without pushing `.mock-hero-score` past its container bounds.
3. **`#page-mock .mock-question-line` and audio control compression:** Enabled flex-wrap with safe `min-width: 0` bounds so long question lines and TTS buttons wrap cleanly on narrow phones.
4. **`#page-grammar .grammar-library-toolbar` clipping at tablet widths (`641px–1199px`):** Added responsive 2-column grid with full-width `.search-field` span (`grid-column: 1 / -1`) on tablet viewports.
5. **`.mock-guided-flow-copy` horizontal push at `320x640`:** Added `min-width: 0; overflow-wrap: anywhere;` on `.mock-guided-flow-copy` children and stacked `.mock-guided-flow` to 1 column at `@media (max-width: 360px)`.
6. **Visual Inspection Fix — Cramped `#page-progress .toeic-part-grid` on mobile (`390x844`):** Visual review of `progress_390x844.png` showed the 4-column Part grid compressed Part labels on phones. Updated `#page-progress .toeic-part-grid` inside `@media (max-width: 640px)` to `grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--ds-space-2);`.

## 3. Final Post-Fix Verification Results (`v2.95.88`)

Executed after **Stage B1–C1 (`53` total guided lessons)** and **`v2.95.88`** release synchronization:

- **Total surface / viewport checks:** `288`
- **Console errors:** `0`
- **Page errors:** `0`
- **Layout issues (horizontal overflow, clipped headings/controls, overlapping interactive elements):** `0`
- **B1 / B2 / C1 Foundation filters:** Verified non-empty lesson lists and zero empty placeholders at `390x844` and `1440x900`
- **Navigation switch (`834x1194` → `1194x834`):** `834x1194` renders mobile bottom nav (`sidebarVisible: false, mobileNavVisible: true`); `1194x834` renders desktop sidebar (`sidebarVisible: true, mobileNavVisible: false`)
- **Inspected PNG Screenshots (`docs/reports/qa_screenshots_v2.95.88/`):** `dashboard_360x800.png`, `dashboard_390x844.png`, `dashboard_834x1194.png`, `dashboard_1194x834.png`, `dashboard_1440x900.png`, `progress_390x844.png`, `dictionary_360x800.png`, `foundation_390x844.png`, `modal_word_390x844.png`, `modal_foundation_390x844.png`, `mock_390x844.png`, `settings_390x844.png`.

## 4. Acceptance Boundary

- **Verified:** Headless Playwright Chromium responsive & visual audit (`288/288` surface checks, `0` console/page/layout errors) and CSS design-system/token guard checks (`tools/tests/test_friendly_study_ui.py`, `tools/audit-design-tokens.py`).
- **Unverified / Not Claimed:** Physical smartphone/tablet hardware touch testing, Safari iOS WebKit PWA install verification, and live GitHub Pages deployment checks remain **UNVERIFIED** until owner/CI execution.
