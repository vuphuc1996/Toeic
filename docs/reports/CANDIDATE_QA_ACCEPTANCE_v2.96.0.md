# Candidate QA Acceptance — TOEIC Dictionary v2.96.0

Date: 2026-12-04 · Branch: `candidate` · Base parent before v2.96.0 commit: `52426d8856d5a525cdafcf9d6cecce17c1b0eef9`

## Scope reviewed

- **UI/UX Hardening (Phase A):** Enforced >=44px touch targets, focus-visible indicators on hidden toggles, color-independent state markers, Learning Focus & Mock header wrapping, `scroll-padding-bottom`, and `@media (forced-colors: active)` in `assets/css/friendly-study.css`; strengthened `uiux-browser-regression.mjs` and `uiux-accessibility-regression.mjs` with live font-scale card wrapping checks and stabilized resize wait timing.
- **US IPA Re-Audit IPA-015 (Phase B):** Live-audited all 130 blank `phonetic.us` entries against Cambridge Dictionary (`0` unambiguous exact-headword additions applied, `130` verified kept blank across 107 compounds, 5 multi-POS, 4 competing US variants, 14 policy-locked/specialized; see `US_IPA_REVIEW_BATCH_015_v2.96.0.md`).
- **Vocabulary Batches 037–040 Promotion (Phase C):** Promoted all **82** source-verified TOEIC/business/finance/taxation headwords (61 nouns, 15 adjectives, 4 verbs, 2 adverbs; 82/82 US IPA populated) append-only (`1,491 → 1,573`), resolving `insurer-n` `FD001` collocation defect (`commercial insurer`).
- **Vocabulary & Glossary Quality (Phase D):** Applied 4 guarded `P2` vocabulary fixes in `patches/v2.96.0/batch-001-editorial-quality-remediation.json`; resolved both short-definition flags (`annually`, `directive`) via `glossary-corrections-049.json`; added **30** Cambridge-verified relation targets in Related Glossary Batch 049 (`571 → 601` entries, `590/804` exact joins, `0` automated quality flags).
- **Runtime Sync:** Advanced Service Worker cache revision in `sw.js` to `friendly-study-v24`, updated all 44 runtime JSON fingerprints in `data/manifest.json`, and updated `tools/baseline-ids.json` to 1,573 sorted canonical IDs.

## Acceptance gates

| Gate | Status | Evidence |
|---|---|---|
| Candidate Local Validation | **PASS** | Local `validate-data.py`, `validate-learning-content.py`, `sync-version.py --check`, `audit_ipa_backlog_classification.py`, `audit-repository-integrity.py`, `audit-design-tokens.py`, `sync-design-profile.py --check`, full Python unit suite, all Node regression suites, and Playwright headless Chromium UI/UX browser regression |
| Candidate CI Verified (v2.96.0 exact-SHA) | **PENDING** | Pending remote push & GitHub Actions `Validate` run on the v2.96.0 commit SHA |
| Pages Deployment Verified (v2.96.0 exact-SHA) | **PENDING** | Pending remote push & GitHub Pages workflow completion on the v2.96.0 commit SHA |
| Source Release Accepted | **PENDING** | Independent source/editorial review has not yet been recorded |
| FullSource Package Accepted | **PENDING** | The registered package `TOEIC_Dictionary_v2.96.0_FullSource.zip` has not been generated or independently checked |
| Installed-PWA / Offline Verified | **UNVERIFIED** | No installed browser, offline/reconnect or physical-device evidence |
| Physical-device / screen-reader QA (iOS Safari, Android WebView, VoiceOver, TalkBack, NVDA) | **UNVERIFIED** | Headless Chromium CI checks do not replace real-device or assistive-technology manual testing |
| Production Deployment Accepted on `main` | **NOT ACCEPTED** | Protected `main` remains at `256ca21461e78a7685bed773ddd622a64050e33a`; no promotion is authorized |

Historical predecessor provenance (not v2.96.0 acceptance): v2.95.99 source SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` passed Validate [47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) (190/190 steps) and Pages [47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647) (build 7/7); v2.95.98 source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880` passed Validate [47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) and Pages [47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308); initial v2.95.87 Validate [46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages [46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087) on `9a469e8b35fe50aac8c23a41640fb7d2741cd095` remain historical only.

## Vocabulary, US IPA, and Related Glossary summary

- Canonical vocabulary: **1,573** headwords (`1,491 → 1,573`, +82 append-only across Batches 037–040; 61 nouns, 15 adjectives, 4 verbs, 2 adverbs).
- US IPA: **1,443 / 1,573 (91.74%)** populated; **130** remain blank (`107` multi-word compounds + `5` multi-POS divergent + `4` competing US variants + `14` policy-locked/specialized).
- Runtime glossary: **601** entries (`+30` Batch 049); exact join **590/804 (73.38%)**; backlog **214 unique / 215 references** (`0` canonical candidates); **601/601 (100.0%)** pass automated checks (**0** flagged after resolving `annually` and `directive`).
- Weighted measurable curriculum-build index: **87.07%** provisional (`PROJECT_PROGRESS_INDEX_v2.96.0.json`).

## Protected invariants

No existing canonical ID/headword is deleted, renamed or re-keyed. No IndexedDB v1 schema or learner-local record is migrated. No Listening/Reading/Grammar/Part 5 assessment content, question/choice ID, answer key, score rule, Mock eligibility flag, reserve status or review-only status is changed. Independent review queue remains **363** items (196 Listening Parts 1–4 + 87 Reading Part 7 + 80 separate Part 5). No Cloudflare or backend dependency is introduced.
