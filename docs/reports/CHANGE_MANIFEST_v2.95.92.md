# Change Manifest — TOEIC Dictionary v2.95.92

- Target branch: `candidate` only.
- Baseline parent HEAD: `6d74a917f2d23da698ac6928221c9e66c7edbfb6` (`v2.95.91`).
- Release: `v2.95.92`; Service Worker UI cache revision: `friendly-study-v6`.
- Production baseline `main`: remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Data quality scope — Batch 032 source verification & remediation (40/40 headwords)

- Verified all **40/40** Batch 032 canonical noun records against opened Cambridge Dictionary (40/40 + cross-referenced variants), Oxford Learner's Dictionaries (16/40), Merriam-Webster (8/40), Longman LDOCE (`cash-advance`), eCFR `19 CFR §111.1`, IRS Pubs 463 & 15, WTO Rules of Origin / RTA, Encyclopædia Britannica, and ASCM/APICS references (`docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`).
- **14/40** records verified without lexical changes (`cycle-count-n`, `employee-turnover-n`, `employment-agency-n`, `forklift-n`, `fulfillment-center-n`, `import-quota-n`, `job-description-n`, `loading-bay-n`, `packing-list-n`, `pay-raise-n`, `power-outage-n`, `purchase-requisition-n`, `safety-stock-n`, `sick-leave-n`).
- **26/40** records updated identically in `data/vocabulary/batch-032.json` and the corresponding tail positions of the 13 affected canonical letter shards (`A, C, D, E, I, K, M, N, O, P, S, T, W`):
  - **P1 fixes:**
    - `accounts-payable-n`: removed `"usually on credit"` over-narrowing, aligned `examples[0]` to settling overdue accounts payable amounts, and replaced `"accounts payable department"` with `"accounts payable balance"`. (`accounts-receivable-n` collocation `"accounts receivable department"` also aligned to `"collect accounts receivable"`.)
    - `cash-advance-n`: resolved banking-vs-employer-travel-advance collision by aligning `definition_en`, `meaning_vi`, `examples[0]`, and `collocations` strictly to verified Cambridge/Longman banking & credit-card cash advance senses.
    - `air-freight-n`: preserved canonical ID/headword `air freight` (matching Merriam-Webster), expanded `definition_en` and `meaning_vi`, and documented `air-freight` / `airfreight` variants.
  - **P2 & 12 policy/legal refinements:** `annual-leave-n`, `administrative-leave-n`, `cargo-handling-n`, `career-break-n`, `code-of-conduct-n`, `customs-broker-n`, `certificate-of-origin-n`, `delivery-note-n`, `expense-account-n`, `export-license-n`, `import-license-n`, `key-performance-indicator-n`, `maternity-leave-n`, `minimum-order-quantity-n`, `notice-period-n`, `order-processing-n`, `parental-leave-n`, `pay-stub-n`, `security-deposit-n`, `succession-planning-n`, `trade-agreement-n`, `work-permit-n`.
- Recorded verified Batch 032 provenance metadata in `data/vocabulary/batch-032.json` (`qualityCompletionVersion: "2.95.92"`, `editorialStatus: "source-verified-v2.95.92"`, `sourcePolicy`, and non-empty `sources` metadata).

## Integrity, version & cache synchronization

- Preserved exact append-only order across all 16 Batch 032 letter shards and all **1,314** predecessor records/Git Blob SHA-1 prefixes (**1,354** total headwords unchanged).
- `data/manifest.json`: updated `version` to `2.95.92` and recomputed exact Git Blob SHA-1 `integrity` fingerprints for all **44** runtime JSON assets.
- `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js`, and `sw.js`: synchronized version markers and `__release=2.95.92` cache keys; incremented `UI_CACHE_REVISION` in `sw.js` from `friendly-study-v5` to `friendly-study-v6`.
- Updated test guards in `tools/tests/test_vocabulary_batch_032.py`, `tools/tests/test_friendly_study_ui.py`, `tools/tests/test_release_shell_coherence.py`, `tools/tests/test_ipa_review_batch_v29590.py`, and `tools/tests/test_ipa_verified_patch_v29590.py`.
- Synchronized governance docs: `README.md`, `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md`, `docs/reports/CHANGE_MANIFEST_v2.95.92.md`, `docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.92.md`, and `docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md`.

## Protected boundaries

- No US IPA fabricated: all 40 Batch 032 entries retain `"phonetic": {}`; official US IPA remains **1,149 / 1,354 (84.86%)** populated, **205** blank; `patches/v2.95.90/batch-003-us-ipa-verified.json` remains unapplied.
- All 40 Batch 032 `word_family` arrays remain `[]`, `verb_forms` remain `null`, and CEFR estimates remain editorial (`A2 +2, B1 +16, B2 +13, C1 +9`).
- Zero edits to UI/UX, CSS, HTML layout, Listening/Reading/Grammar question banks, question/choice IDs, answer keys, scoring rules, Mock eligibility, IndexedDB v1 schema, learner records, backend, or Cloudflare.
- Production branch `main` was not modified or merged.

## Verification boundary

- Local validation, Python test suite, Node tests, and version/hash synchronization ran on the local `candidate` workspace tree for `v2.95.92`.
- Remote GitHub Actions Validate, GitHub Pages deployment, FullSource ZIP packaging, installed-PWA offline propagation, and physical-device QA remain **PENDING / NOT GENERATED / UNVERIFIED** for `v2.95.92` until pushed and executed on exact candidate SHA.
