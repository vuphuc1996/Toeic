# Friendly Study — Design System & UI Governance

**Canonical profile:** design/design-profile.json
**Profile revision:** 3.5.0
**Profile state:** owner-approved
**Current app:** v2.96.6
**Current Service Worker UI cache:** friendly-study-v78

One visual language is shared by all twelve modules. A module may have a different information architecture, but it must not invent another font family, palette, card shape, button system, shadow or spacing scale.

## Visual governance — do not create design islands

All twelve modules share one visual language. New modules must use the canonical profile and shared components; a feature-specific stylesheet may own layout, but it may not introduce a second palette, typography scale, shadow, radius, or interaction-state system.

## 1. Source of truth

design/design-profile.json is the canonical editable parameter file. assets/css/design-system.css receives synchronized profile tokens. Do not hand-edit the generated profile token block.

Run:
- python tools/sync-design-profile.py --check
- python tools/sync-design-profile.py --apply

New UI must use semantic design tokens. CSS owns layout geometry. JavaScript may expose state such as viewport orientation, but it must not force grid tracks, widths, display modes or inline layout dimensions.


## 2. Typography and readability guardrails

13 px is the enforced lower limit for fixed legacy typography declarations. Intentional compact metadata is expressed with named profile roles such as `--ds-font-meta`; do not encode small type as new fixed pixel values in feature CSS. The synchronization check scans `app.css`, `design-system.css` and `friendly-study.css` and verifies the generated legacy floor.

## 2.1 Compatibility aliases and ownership

The canonical profile also generates the compatibility aliases used by older feature CSS. Names such as `--ds-touch`, `--ds-border`, `--ds-radius-sm/md/lg`, `--ds-focus`, and `--ds-text*` are aliases only; they must point to canonical `--ds-*` roles and must not carry a second hard-coded value in a separate `:root` block. The only permitted `:root` block in the three application stylesheets is the generated profile token block; compatibility aliases (including older `--border`, `--primary`, `--surface-soft` and `--text-secondary` names) are part of that generated block, not a second root.

The stylesheet order remains explicit while legacy CSS is being migrated: `app.css` supplies the compatibility baseline, `design-system.css` supplies shared primitives and profile tokens, and `friendly-study.css` supplies the current feature refinements. Do not wrap only one of these files in a cascade layer: normal and important declarations have different layer precedence. A layer migration must move all three sheets together and pass the browser matrix before it can replace this ordering.

Selected states must not change text size, font weight, dimensions, or border thickness. Use surface and semantic color changes for selection; keep correctness feedback separate from selection.

## 2. Exact color palette

| Role | Token | HEX |
|---|---|---|
| Canvas | --ds-color-canvas | #F4F6FA |
| Card / panel / modal | --ds-color-surface | #FFFFFF |
| Quiet surface | --ds-color-surface-subtle | #F8FAFD |
| Tinted surface | --ds-color-surface-tint | #EDF4FC |
| Main text / deep navy | --ds-color-ink / --ds-color-brand-deep | #14305A |
| Supporting text | --ds-color-muted | #4A5F7A |
| Strong supporting text | --ds-color-muted-strong | #3A4E68 |
| Border | --ds-color-border | #DCE4EF |
| Strong border | --ds-color-border-strong | #BFCCDD |
| Brand / primary action | --ds-color-brand | #1B4F85 |
| Selected state | --ds-color-brand-soft | #D6E9FB |
| Accent teal | --ds-color-accent | #16876C |
| Success | --ds-color-success | #16865C |
| Success ink / surface | --ds-color-success-ink / --ds-color-success-soft | #0F5C41 / #CFF1E2 |
| Warning | --ds-color-warning | #A96A19 |
| Warning ink / surface | --ds-color-warning-ink / --ds-color-warning-soft | #6B4E00 / #FFF0B8 |
| Danger | --ds-color-danger | #C64D4D |
| Danger ink / surface | --ds-color-danger-ink / --ds-color-danger-soft | #8F2F1B / #FFD9CF |
| Highlighter yellow | --ds-color-highlight | #FFD84D |
| Highlighter edge | --ds-color-highlight-edge | #C9A21B |
| Pressed brand edge | --ds-color-brand-edge | #0A1A33 |

Skill tints are semantic:
- Vocabulary: background #FFF0B8, text #6B4E00, progress #FFD84D.
- Grammar: background #D6E9FB, text #1B4F85, progress #7DB3E8.
- Reading: background #FFD9CF, text #8F2F1B, progress #F28B72.
- Listening: background #CFF1E2, text #0F5C41, progress #5CCB9B.

Green is reserved for positive outcomes/progress. Amber and red are semantic warning/error states. Yellow highlighter is a restrained vocabulary signature, not a general-purpose action color.

## 3. Typography — one local font family

Font stack:
system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif

No module-specific font and no downloaded font are allowed. Scalable values multiply by --ds-scale; supported learner choices are 1, 1.125 and 1.25.

| Hierarchy | Token | Exact profile value | Line-height |
|---|---|---|---:|
| Page title H1 | --ds-font-page-title | clamp(26px, 2.1vw, 34px) × scale | 1.30 |
| Section title H2 | --ds-font-section-title | clamp(20px, calc(19px + .24vw), 23px) × scale | 1.30 |
| Card title H3 | --ds-font-card-title | clamp(17px, calc(16.5px + .16vw), 19px) × scale | 1.30 |
| Main body / passage | --ds-font-body / --ds-font-passage | 16px × scale | 1.62 |
| Supporting copy | --ds-font-support | 14px × scale | 1.62 |
| Labels | --ds-font-label | 13px × scale | 1.45 |
| Captions / supporting metadata | --ds-font-caption | 13px × scale | 1.45 |
| Compact metadata badges / topic counts | --ds-font-meta | 11.5px × scale | 1.30 |
| Compact table row actions | --ds-font-action-compact | 12.5px × scale | 1.25 |
| Inputs | --ds-font-control | 16px × scale | 1.45 |
| Buttons | --ds-font-button | 15.5px × scale | 1.30 |
| Navigation caption | --ds-font-nav-caption | 13px | 1.20 |
| Statistics | --ds-font-stat | clamp(22px, 3vw, 30px) | 1.20 |

Keep ordinary supporting text within 62ch and reading copy within 68ch. Long essential copy wraps; it is not ellipsized to preserve card geometry.

## 3.1 Overlay and stacking order

Overlay depth is defined by semantic profile tokens, not scattered numeric `z-index` literals. Header/sidebar/navigation, Robot Buddy, focus surface, mobile sheet, toast, result, update and global-search layers have declared positions in `design/design-profile.json`. Local decorative stacking inside a component may still use small local values when it does not compete with a page-level surface.

## 4. Spacing, grid, radius and elevation

| Token | Exact value |
|---|---:|
| Space scale | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40px |
| Control radius | 14px |
| Button radius | 16px |
| Card radius | 20px |
| Panel radius | 22px |
| Hero radius | 28px |
| Pill radius | 999px |
| Border width | 1px |
| Content max | 1440px |
| Page gutter | clamp(16px, 2.4vw, 36px) |
| Touch target | 48px |
| Topbar — desktop / tablet / phone / compact phone / short landscape | 70 / 58 / 54 / 50 / 44px (profile tokens) |
| Important action | 56px |
| Minimum answer option | 52px |
| Icons | 24px / large 26px |

| Elevation | Exact value |
|---|---|
| Panel | 0 2px 10px rgba(22, 48, 78, .035) |
| Card | 0 4px 16px rgba(22, 48, 78, .055) |
| Floating | 0 16px 44px rgba(22, 48, 78, .16) |
| Pressed brand | 0 4px 0 var(--ds-color-brand-edge) |
| Pressed highlighter | 0 4px 0 var(--ds-color-highlight-edge) |

Use minmax(0,1fr) in grid tracks. Preserve card readability instead of squeezing text to maintain a fixed number of columns.

## 5. Responsive layout contract

| CSS viewport | Navigation | Content |
|---|---|---|
| >=1200px | Full desktop sidebar | Multi-column dashboard and desktop dictionary workspace |
| 851–1199px | Compact desktop sidebar | Reflow panels before copy becomes cramped |
| 641–850px landscape | 76px icon rail; all 12 routes reachable by vertical scroll | Main content offset 76px; no phone bottom bar |
| 641–850px portrait | Sidebar hidden; five-item bottom bar | Main content full width with safe-area padding |
| <=640px | Five-item bottom bar; other routes grouped | Single-column fallbacks and inner table scrolling |

Module breakpoints:
- Dictionary workspace: two columns above 1120px; stacked/filter-rail presentation at 1120px and below.
- Dictionary row presentation: table above 900px; word cards at 900px and below, including live resize without reload.
- Mobile Mock: question content first; question map follows and scrolls inside its own bounded region.
- Data tables keep all columns inside an internal horizontal scroll container.

Profile validation widths: 320, 360, 390, 430, 641, 744, 768, 820, 834, 1024, 1180, 1280, 1440, 1920px. Physical-device QA is separate.

## 6. Buttons, controls and motion

- Primary button: brand #1B4F85, white text, 16px radius, 15.5px token font, minimum 48px hit target.
- Secondary button: white/subtle surface, #DCE4EF border, #14305A text.
- Icon button: 44–48px hit target; shared border, radius and focus ring.
- Inputs/selects: 16px control token, 14px radius, visible focus ring.
- Hover: subtle background/border shift; interactive cards may lift 1–2px.
- Active/pressed: slight .985 scale or shared pressed shadow.
- Motion tokens: 140ms fast, 200ms base, 280ms slow.
- Respect prefers-reduced-motion; no continuous decorative animation.
- Correct/incorrect state uses icon + text + semantic color.

## 7. Icons

Production uses the local inline SVG sprite in index.html, not an external icon font/CDN. The sprite contains the 12-route navigation, shared actions (search, copy, upload, download, edit, delete, clock, play, close, chevrons, etc.), device glyphs and 33 topic symbols from topic-all through topic-real-estate.

The standalone HTML preview uses a version-pinned Lucide CDN only because the requested prototype format specifies Lucide. This does not change production’s offline-safe SVG icon source.

## 8. Shared component ownership
- Ordinary primary/secondary buttons use `--ds-font-button`; compact row/table actions use `--ds-font-action-compact`. Do not include `.row-action` in generic button typography groups, especially groups using `!important`. Reusable role precedence belongs in this file, not in page-level CSS.

- Use `--ds-font-label` for compact card titles, `--ds-font-meta` for counts/status/source badges, `--ds-font-action-compact` for compact table actions, and the body/support tokens for learner-facing instructions and explanations.
- Source/read-only status chips, compact row actions, Dictionary source/CEFR/POS/topic metadata and Dictionary title/count rows are owned by `design-system.css`. Feature CSS may change layout, color accent or spacing only when the role remains semantically justified; it must not re-declare component font-size, font weight, line height, radius, border or fill.
- “Tạo bản cá nhân” is a secondary action on a light surface, not a filled primary action. Desktop uses compact density; coarse pointers retain at least 44px target height.
- Topic card title and count occupy a full-width, non-overlapping heading row. Descriptive copy remains a separate subordinate line; compact phone cards may hide that secondary line to preserve legibility.
- Text scale remains learner-controlled (1x, 1.125x, 1.25x). Never shrink instructional copy, passage text or answer options to compensate for a layout problem.

## 9. CSS ownership and maintainability

Current CSS snapshot:
- app.css: ~221KB / 1,607 lines — legacy app rules and interaction layout.
- design-system.css: ~73.7KB / 2,042 lines — canonical tokens/shared components.
- friendly-study.css: ~100.9KB / 1,548 lines — product refinement and responsive presentation.

This represents CSS consolidation debt, not permission to delete old selectors based on age. The v62 refinement removes duplicate typography declarations for Data Management actions, source/read-only labels and Dictionary metadata chips; the remaining route-level CSS migration is still incremental. The current token-rules scanner covers app.css and design-system.css; friendly-study.css is a migration/audit gap. Inventory and baseline that file before expanding the CI ratchet. Remove an override only after checking HTML/JS use-sites, generated-token dependencies, Service Worker cache references and browser regressions.
