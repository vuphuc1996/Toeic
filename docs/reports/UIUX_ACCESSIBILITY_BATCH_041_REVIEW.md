# UI/UX Batch 041 — Accessibility and Responsive Review Package

## Release and branch boundary

- Repository: `vuphuc1996/Toeic`
- Development branch: `candidate` only
- Baseline before this package: `b9dac61817235642d5149cf41a953ade89bc85e4` (application release `2.95.99`)
- Intended scope: UI presentation, keyboard accessibility, focus management, and browser regression coverage
- `main` and `candidate-uiux` are not changed by this package
- No vocabulary shard, manifest, IndexedDB schema/key, learner progress, question/choice ID, answer key, scoring, Mock eligibility, or Service Worker cache revision is intentionally changed

## Changes included

### Keyboard and dialog behavior

1. The modal now has a browser-level focus return fallback when its opener is removed, disabled, hidden, or becomes inert.
2. A modal content replacement re-evaluates focus and moves it back into the dialog if the previously focused node was removed.
3. Modal focusable discovery includes visible links, enabled form controls, summary, editable content, media controls, and non-negative tabindex elements; positive tabindex and hidden/inert ancestors are excluded.
4. Modal focus is kept inside on both Tab and programmatic focus escape.
5. The page behind the shared overlay is made inert and marked aria-hidden while an overlay is active; the original inert/aria-hidden values are restored afterward.
6. Learning Focus now has its own Tab loop and focusin guard, and returns focus to its launch control, a stable replacement control after re-render (Flashcard topic), or the active page heading fallback.
7. Navigation refuses to change page while Learning Focus is still in a protected/pending state; after a successful page switch it focuses the new page heading.
8. Closing Robot Buddy while its text input owns focus returns focus to the launcher, allowing a subsequent programmatic page navigation to move focus into the destination.
9. The page title becomes a polite live announcement, and the skip link targets the page-content region after the topbar.

### Typography and responsive UI

- Panel headings use the shared section-title token rather than fixed 13–14px overrides.
- Mock question/review text now scales with the global font-size setting and remains at least as large as answer options.
- Reading passage text uses a page-scoped 16/18/20px token at 1x, 1.125x, and 1.25x in Mock and Reading Library, with sufficient cascade priority over legacy rules.
- Practice card title is restored above supporting copy in the cascade.
- Focus outline selectors use the shared `--ds-color-focus` token.
- Small Mock labels and assessment-result labels follow the minimum scaled reading size.
- At viewport widths of 380px and below, the progress Part grid uses one column; the page gutter is kept at 12px.
- Mock sticky offsets derive from the active topbar breakpoint rather than fixed desktop values.

## Test coverage added

### Node source regression

`tools/tests/uiux-accessibility-regression.mjs` asserts:
- modal and Learning Focus keydown/focusin handlers exist and are registered
- inert background management and navigation guard are present
- a single-element `$()` result is not used as an array collection
- focus CSS uses the shared token
- question, reading, practice, Part-grid, and skip-link rules are registered

### Real Chromium browser regression

`tools/tests/uiux-browser-regression.mjs` runs using Playwright `1.65.2` in GitHub Actions and checks:
- all 12 application routes, title updates, `aria-current`, and page-heading focus after clearing fresh-profile Robot Buddy onboarding state; a dedicated route case separately verifies programmatic navigation while Robot Buddy's input is focused
- real modal focus trapping, content replacement, Escape/close, background inertness, and opener restoration
- fallback behavior when the modal opener is removed
- Learning Focus focus trapping and stable opener restoration after a topic-list re-render
- Part-grid columns, horizontal overflow, and sticky Mock/topbar offset alignment at 320, 360, 375, 390, 430, 768, 820, 1024, 1366, and 1920px
- section/question/answer/reading/practice typography at 1x, 1.125x, and 1.25x
- focus-token contrast against white checked at a minimum of 3:1

## Lightweight vocabulary-data review (read-only)

The canonical missing-US-IPA backlog was reviewed for a small, source-safe correction alongside this UI/UX pass. Exact-headword Cambridge pronunciation pages for the following candidates did not display an explicit US transcription, so they remain blank rather than receiving guessed IPA:

- [notice period — Cambridge pronunciation](https://dictionary.cambridge.org/pronunciation/english/notice-period)
- [employee turnover — Cambridge pronunciation](https://dictionary.cambridge.org/pronunciation/english/employee-turnover)
- [sales forecast — Cambridge pronunciation](https://dictionary.cambridge.org/pronunciation/english/sales-forecast)
- [consignor — Cambridge pronunciation](https://dictionary.cambridge.org/pronunciation/english/consignor)

The policy-locked competing-variant entries, including `retiree` and `withdrawal`, were not changed. This was an intentional light data QA pass, not a canonical pronunciation patch. No headword, ID, POS, CEFR tag, relation, question bank, answer key, or learner-data structure was changed.

## Deliberately out of scope

- No canonical or staging vocabulary data edits
- No IndexedDB version/schema or key changes
- No learner-data migration or reset
- No question/choice ID, answer-key, scoring, timer, Mock pool, or eligibility changes
- No visual redesign of content or navigation information architecture
- No update to production release version/cache keys

## Acceptance notes and remaining manual checks

A passing CI browser run is evidence for Chromium on the GitHub Actions Linux runner. It does not by itself certify iOS Safari, Android WebView, VoiceOver, TalkBack, NVDA, a real installed PWA, or offline update behavior. Claude should still inspect the raw source and browser test, then manually review those device-specific items. The browser suite is intentionally isolated in a fresh browser context with Service Workers blocked so it cannot reuse or mutate a learner's installed-device data.

## Files in this package

- `assets/js/app.js`
- `assets/css/app.css`
- `assets/css/friendly-study.css`
- `index.html`
- `.github/workflows/validate-data.yml`
- `tools/tests/uiux-accessibility-regression.mjs`
- `tools/tests/uiux-browser-regression.mjs`
- `docs/reports/UIUX_ACCESSIBILITY_BATCH_041_REVIEW.md`
