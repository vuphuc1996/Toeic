# Change Manifest — TOEIC Dictionary v2.96.0

Date: 2026-12-04 · Branch: `candidate` · Base release: v2.95.99 (`52426d8856d5a525cdafcf9d6cecce17c1b0eef9` / `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`)

## Changed source and data scope

| Path / group | Change |
|---|---|
| `assets/css/friendly-study.css`, `tools/tests/uiux-browser-regression.mjs`, `tools/tests/uiux-accessibility-regression.mjs` | UI/UX hardening: >=44px touch targets, focus-visible indicators on hidden toggles, color-independent markers, Learning Focus & Mock header wrapping, `scroll-padding-bottom`, `@media (forced-colors: active)`, live font-scale card wrapping checks, and Playwright resize wait stabilization |
| `docs/reports/US_IPA_REVIEW_BATCH_015_v2.96.0.md`, `tools/audit_ipa_backlog_classification.py`, `tools/tests/test_ipa_review_batch_v2960_ipa015.py` | IPA-015 live Cambridge re-audit of all 130 remaining blank `phonetic.us` entries (`0` applied, `130` verified blank across the 4 mutually exclusive groups) |
| `data/vocabulary/batch-037.json`..`batch-040.json`, `data/vocabulary/[A-Z].json`, `staging/vocabulary/batch-037-candidate.json`..`040-candidate.json`, `tools/tests/test_vocabulary_batch_037_to_040.py` | Promoted **82** pre-audited TOEIC/finance/accounting/taxation headwords append-only into 20 canonical A–Z shards (`1,491 → 1,573`), fixed `insurer-n` `FD001` collocation defect (`insurance company` → `commercial insurer`), updated staging statuses, and added canonical Batch 037–040 regression suite |
| `patches/v2.96.0/batch-001-editorial-quality-remediation.json`, `tools/tests/test_editorial_quality_remediation_v2960.py` | Applied 4 guarded `P2` vocabulary editorial fixes (`temporary-adj` `word_family[1].pos`: `'n phrase' → 'n'`; `considerably-adv`, `substantially-adv`, `sufficiently-adv` `senses[0].definition_en` without leading `'to '`), eliminating `DEF_POS_NONVERB_INFINITIVE` (`3 → 0`) and `WF_INVALID_POS` (`1 → 0`) |
| `data/related-terms.json`, `patches-related-terms/v2.96.0/*`, `docs/reports/RELATED_GLOSSARY_BATCH_049_v2.96.0.md`, `tools/tests/test_related_glossary_batch_049.py` | Resolved 2 short-definition review flags (`annually`, `directive`) via `glossary-corrections-049.json` and added **30** Cambridge-verified relation targets in Related Glossary Batch 049; glossary increases `571 → 601`, exact joins rise `560/804 → 590/804 (73.38%)`, automated flags drop `2 → 0` (`601/601` clean) |
| `data/manifest.json`, `tools/baseline-ids.json` | Updated canonical vocabulary to `1,573` (`previousReleaseTotalWords: 1491`, 82 `releaseAdditionIds`, CEFR `A1:61 / A2:246 / B1:408 / B2:646 / C1:212`), updated 15 migration repair profiles, refreshed all 44 runtime JSON Git blob SHA-1 fingerprints, and updated sorted canonical ID baseline (`1,573` IDs) |
| `sw.js`, `index.html`, `package.json`, `assets/js/app.js`, `assets/js/mock-engine.js`, `.github/workflows/validate-data.yml`, `README.md`, `docs/*`, `tools/tests/*` | Synchronized release version `2.96.0`, advanced Service Worker `UI_CACHE_REVISION` to `friendly-study-v24`, refreshed all release reports & documentation, and updated CI regression tests |

## Inventory summary

- Canonical headwords: **1,491 → 1,573** (+82: 61 nouns, 15 adjectives, 4 verbs, 2 adverbs; CEFR delta B1 +13, B2 +43, C1 +26).
- Current US IPA: **1,443 / 1,573 (91.74%)** populated; **130** blank.
- The 130 remaining blanks are mutually exclusive: **107** multi-word compounds + **5** multi-POS divergent headwords + **4** competing US variants + **14** policy-locked/specialized.
- Related Glossary: **601** entries; **590/804 (73.38%)** exact relation-target joins; **0** automated quality flags.
- Weighted measurable curriculum-build index: **87.07%** provisional.
- Protected production baseline remains `main` at `256ca21461e78a7685bed773ddd622a64050e33a`; all changes are candidate-only.

## Candidate v2.96.0 verification status

- Local candidate validation (`validate-data.py`, `validate-learning-content.py`, `sync-version.py --check`, `audit_ipa_backlog_classification.py`, `audit-repository-integrity.py`, full Python unit suite, Node regression suites, and Playwright headless Chromium UI/UX browser regression): **PASS** locally on `candidate`.
- Remote exact-SHA GitHub Actions Validate & Pages deployment for `v2.96.0`: **PENDING** remote push and workflow completion.
- Installed-PWA/offline propagation, real physical device (iOS Safari, Android WebView) and live screen-reader (VoiceOver, TalkBack, NVDA) QA remain **UNVERIFIED**; Source Release Accepted remains **PENDING** independent review; production promotion to `main` remains **NOT ACCEPTED**.

## Predecessor CI provenance (not v2.96.0)

- Predecessor v2.95.99 source SHA `7907c65d5ebb7d90138c65f420aade6a5c7bb70a`: Validate [run 47090996162](https://github.com/vuphuc1996/Toeic/actions/runs/47090996162) (**PASS**, 190/190 steps) and Pages [run 47090994647](https://github.com/vuphuc1996/Toeic/actions/runs/47090994647) (**PASS**).
- Historical v2.95.98 source SHA `c8e4fba09881ae6a0be48ccd6979fe541ae21880`: Validate [run 47057554605](https://github.com/vuphuc1996/Toeic/actions/runs/47057554605) (**PASS**, 1,108 tests) and Pages [run 47057552308](https://github.com/vuphuc1996/Toeic/actions/runs/47057552308) (**PASS**).
- Historical v2.95.87 source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095`: Validate [run 46348913430](https://github.com/vuphuc1996/Toeic/actions/runs/46348913430) and Pages [run 46348913087](https://github.com/vuphuc1996/Toeic/actions/runs/46348913087).
