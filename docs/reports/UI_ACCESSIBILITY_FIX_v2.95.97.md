# Candidate UI Accessibility Fix — Modal Focus Management (v2.95.97)

Date: 2026-12-03 · Branch: `candidate` · Base HEAD: `12d2edb0a516def630b708d7f720f28b27fcaf87`

## Review reconciliation

- Claude finding N-01 was reported against historical SHA `6d74a91`. The single-query navigation helper issue is already corrected on the current baseline: navigation uses the multi-query helper `$$('[data-page]')`. The existing `navigation-scroll-reset.mjs` regression checks route switching and aria-current synchronization. No duplicate N-01 patch was made.
- N-02 remains a source-confirmed accessibility gap on the baseline: generic modal opening did not consistently move keyboard focus, did not contain Tab / Shift+Tab navigation, and did not restore focus to the invoking control after closing.

## Changes applied

1. Opening a previously hidden modal records the current active element and moves focus to the first visible, enabled modal control. If the modal has no focusable controls, focus falls back to its dialog container.
2. A document-level Tab handler keeps focus within the visible modal, wraps forward and backward at the boundaries, and returns focus to the first or last modal control if focus has escaped.
3. Hiding a visible modal restores focus to the original opener only when that element is still connected and is not hidden or inside a hidden / aria-hidden ancestor.
4. The modal dialog container now has a stable `id` and `tabindex="-1"` so it can receive fallback focus.
5. The Service Worker UI cache revision advances from `friendly-study-v16` to `friendly-study-v17`; application/data release remains `v2.95.97`.

## Regression coverage

The existing `tools/tests/modal-dismissal-workflow.mjs` was expanded to verify:
- initial focus on the first visible modal control;
- Shift+Tab wrapping from first to last;
- Tab wrapping from last to first;
- recovery when focus is outside the modal;
- dialog fallback focus when no control is focusable; and
- focus restoration to the original opener after close.

The test is already registered in `.github/workflows/validate-data.yml`; no extra workflow entry was necessary. Existing assessment-result, practice-review, wait-modal, learning-focus and dismissal workflows remain in the same test suite.

## Scope and acceptance

- Candidate-only. No vocabulary data, canonical IDs/headwords, US IPA, POS/CEFR, IndexedDB v1, learner data, question/choice IDs, answer keys, scoring, Mock eligibility or backend architecture changed.
- No typography, spacing, breakpoint or responsive layout rules were changed in this batch. Those visual findings still require computed-style / real-browser evidence before implementation.
- Source-level regression is covered by the Node workflow test. Real-browser keyboard interaction, screen-reader behavior, installed-PWA update propagation and physical-device verification remain **PENDING / UNVERIFIED** until independently exercised.
- Validate exposed three stale test assertions pinned to cache v16 (runs 47023820621, 47024112416 and 47024366841). The PWA readiness, release-shell coherence and friendly UI guards now check the `friendly-study-vN` format; the v2.95.97 release-hardening test still requires exact v17. Runtime cache remains v17. Full-discovery revalidation on the next candidate HEAD is pending. Exact-HEAD Pages, real-browser, screen-reader, installed-PWA and physical-device verification remain pending / unverified. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.
