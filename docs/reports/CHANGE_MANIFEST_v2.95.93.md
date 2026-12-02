# Change Manifest — TOEIC Dictionary v2.95.93

- Target branch: `candidate` only.
- Baseline parent HEAD: `902b0f013049dbc52629be5cdc4b8efc03a76c85` (`v2.95.92`).
- Release: `v2.95.93`; Service Worker UI cache revision: `friendly-study-v7`.
- Production baseline `main`: remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Isolated bug fix — Page-level navigation scroll reset (`assets/js/app.js`)

- Added `navigationScrollResetToken`, `applyMainNavigationScrollReset()`, and `resetMainNavigationScroll(expectedPage)` right above `navigate(page)`.
- Fixed `navigate(page)`:
  - Computed `const pageChanged = page !== state.activePage;`.
  - Fixed `$('[data-page]').forEach(...)` → `$$('[data-page]').forEach(...)` so active class and `aria-current="page"` update cleanly across desktop sidebar and mobile bottom navigation without throwing on single-node queries and short-circuiting page setup/scroll reset.
  - Replaced `window.scrollTo({top:0,behavior:'smooth'})` with `if(pageChanged) resetMainNavigationScroll(page);`:
    - Resets page-level scroll roots (`document.scrollingElement`, `document.documentElement`, `document.body`, `#main-content`, and `window.scrollTo`) to `(0, 0)` with `behavior: 'instant'` (never `'smooth'`) synchronously after page activation and confirms post-layout via `requestAnimationFrame` guarded by `navigationScrollResetToken`.
    - Preserves scroll offset when clicking the currently active page (`pageChanged === false`).
    - Leaves internal scroll containers (`.learning-focus-content`, `.robot-chat-log`, `.robot-quick-prompts`, `.word-table-wrap`, `.modal`, `#alphabetFilter`) untouched.
    - Preserves `closeLearningFocus()`, `stopSpeech()`, `pauseAutoAdvance()`, `setQuickHelpOpen(false)`, and `aria-current="page"`.

## Regression coverage & release synchronization

- Added `tools/tests/navigation-scroll-reset.mjs` and registered it in `.github/workflows/validate-data.yml` under `JavaScript syntax check`.
- Updated `tools/tests/test_friendly_study_ui.py`, `tools/tests/test_release_shell_coherence.py`, `tools/tests/test_ipa_review_batch_v29590.py`, `tools/tests/test_ipa_verified_patch_v29590.py`, and `tools/tests/test_vocabulary_batch_032.py` for `v2.95.93`, `friendly-study-v7`, and navigation scroll-reset source guards.
- Updated `data/manifest.json` `"version"` to `2.95.93` (all 44 Git Blob SHA-1 `integrity` hashes remain identical), bumped `sw.js` `UI_CACHE_REVISION` to `friendly-study-v7`, and ran `tools/sync-version.py --apply` + `tools/audit-major-release.py`.
- Synchronized governance docs: `README.md`, `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md`, `docs/reports/CHANGE_MANIFEST_v2.95.93.md`, `docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.93.md`, `docs/reports/major-release-quality-audit-v2.95.93.json`, and `docs/reports/LEARNING_OUTCOME_EVIDENCE_MATRIX_v2.95.93.md`.

## Protected boundaries

- Zero edits to CSS design tokens/stylesheets, HTML layout, vocabulary or Batch 032 shards, 44 JSON `integrity` fingerprints, question banks, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1 schema, learner records, backend, or Cloudflare.
- Production branch `main` was not modified or merged.

## Verification boundary

- Local JS behavioral tests (`navigation-scroll-reset.mjs`), Python unit tests, version/manifest sync, and repository audits ran on the local `candidate` workspace tree for `v2.95.93`.
- Playwright/Chromium binaries are not installed in this container environment, so live Chromium viewport/pixel verification was not run here.
- Remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain **PENDING / NOT GENERATED / UNVERIFIED** for `v2.95.93` until pushed and executed on the exact candidate SHA.
