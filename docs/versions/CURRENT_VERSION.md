# Current Version — TOEIC Dictionary v2.95.93

- Current source: **v2.95.93** — Isolated Navigation Scroll Reset Fix on `candidate`: updated `navigate(page)` in `assets/js/app.js` with `applyMainNavigationScrollReset()`, `resetMainNavigationScroll()`, and `$$('[data-page]')` so switching to a different page resets page-level scroll roots (`document.scrollingElement`, `document.documentElement`, `document.body`, `#main-content`, `window`) instantaneously to `(0, 0)` (with `requestAnimationFrame` post-layout confirmation), while preserving scroll on same-page clicks and leaving all internal scroll containers untouched, plus Service Worker `UI_CACHE_REVISION` bumped to `friendly-study-v7`. All vocabulary/Batch 032 data, 44 JSON `integrity` hashes, question banks, IDs, answer keys, scoring, Mock eligibility, IndexedDB v1, CSS/HTML layout, and learner records remain unchanged.
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 baseline; Validate run 46348913430 and Pages run 46348913087)
- Candidate tooling baseline HEAD: `902b0f013049dbc52629be5cdc4b8efc03a76c85` (`candidate` v2.95.92 starting HEAD for the navigation scroll-reset fix; exact v2.95.93 commit SHA is recorded after ref update)
- Predecessor v2.95.89 exact-SHA Validate: `431a469b834ea98e9cecc650221bdfce26921b95` (`candidate`, run 46574298347, **980/980 tests PASS**); predecessor v2.95.91 UI/UX SHA `6e0df07694832c41d1cd3f7506cfcc22375fcb6f` passed Validate [run 46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481) (**1,015/1,015 Python tests PASS**) and Pages [run 46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369). These predecessor runs are not evidence for `v2.95.93`.
- Target development branch: `candidate`
- Protected production branch: `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`
- Release package: `TOEIC_Dictionary_v2.95.93_FullSource.zip`. **NOT GENERATED**.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.93.md`.
- Change manifest: `reports/CHANGE_MANIFEST_v2.95.93.md`.
- Vocabulary Batch 032 source verification: `reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md` (**40/40** verified; **14** unchanged, **26** corrected in `v2.95.92`; **0** `HOLD`/`UNVERIFIED`).
- Missing US IPA inventory: `reports/MISSING_US_IPA_REVIEW_QUEUE_v2.95.90.md`.
- Project progress: `reports/PROJECT_PROGRESS_v2.95.90.md` and `reports/PROJECT_PROGRESS_INDEX_v2.95.90.md`; provisional weighted curriculum-build index **85.15%** (not learner mastery).
- Batch 031 IPA review addendum: 14/33 candidates remain in the prepared-only patch (`patches/v2.95.90/batch-003-us-ipa-verified.json`) and are **not applied** in `v2.95.93`. Official US IPA coverage remains **1,149 / 1,354 (84.86%)** populated and **205** blank.

## Acceptance gates (strictly separated)

1. **Source Release Accepted (`v2.95.93`):** **PENDING** — Local workspace validation and marker synchronization pass on workspace tree (Playwright/Chromium binaries unavailable in sandbox); remote exact-SHA CI acceptance for `v2.95.93` is separate and pending.
2. **FullSource Package Accepted (`v2.95.93`):** **NOT GENERATED**.
3. **Candidate CI Verified (`v2.95.93`):** **PENDING** — Remote GitHub Actions Validate has not yet executed on the new `v2.95.93` commit SHA.
4. **Pages Deployment Verified (`v2.95.93`):** **PENDING** — Remote GitHub Pages deployment has not yet executed on the new `v2.95.93` commit SHA.
5. **Installed-PWA / Offline Verified:** **UNVERIFIED** (physical iPhone/iPad/Android hardware, iOS Safari/WebKit, screen-reader hardware and live offline cache propagation are not claimed).
6. **Production Deployment Accepted on `main`:** **NOT ACCEPTED** (`main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`; production promotion requires explicit owner authorization).

## Inventory & protected boundaries

- **Vocabulary:** **1,354** canonical headwords; **1,149** US IPA populated (**84.86%**) and **205** blank (**15.14%**). All 40 Batch 032 entries keep `"phonetic": {}`; zero fabricated IPA is introduced.
- **Batch 032 CEFR editorial delta:** A2 +2, B1 +16, B2 +13, C1 +9. CEFR levels remain editorial estimates (`editorial-estimate; verify by sense`), not official classifications.
- **Vocabulary relationship policy:** All 40 Batch 032 records keep `word_family: []` and `verb_forms: null`; no inferred reciprocal links were added.
- **Guided Learning Pathway:** 6/6 stages across 53 lessons; unchanged by this batch.
- **Listening inventory:** 311 raw questions (102 Mock-approved + 196 reserve = 298 non-practice-only, plus 13 Part 4 practice-only); unchanged.
- **Reading inventory:** 200 Mock-approved; 87 Part 7 reserve; 80 separate Part 5 review-only; unchanged.
- **Weighted measurable curriculum-build index:** **85.15%** (provisional; selected build indicators only, not learner mastery or total-system completion).
- **Data protection:** no Listening/Reading/Grammar question content, question IDs, choice IDs, answer keys, scoring rules, Mock eligibility flags, IndexedDB v1 schema or learner records changed. No UI redesign, backend or Cloudflare work.

Governance: `candidate` is the active development/QA branch. `main` is the production comparison baseline and remains untouched.
