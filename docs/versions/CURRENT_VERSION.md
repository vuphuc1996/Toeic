# Current Version — TOEIC Dictionary v2.95.96

- Current candidate release: **v2.95.96 — IPA-004 source-verified US pronunciation application** on `candidate`.
- Current source: **v2.95.96**.
- Release package: `TOEIC_Dictionary_v2.95.96_FullSource.zip`. **NOT GENERATED**; this is the registered package name only.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.96.md`.
- Runtime version markers: `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` identify v2.95.96.
- Service Worker cache revision: `friendly-study-v10`; release-keyed app-shell, CSS and JS resources use `__release=2.95.96`.
- Candidate tooling baseline HEAD: `cc2b083cbc6eb380911004cf75ed4ff41d47e68a` (starting parent checkpoint for this release; not the final v2.95.96 candidate tip).
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 only; GitHub Validate run `46348913430` and Pages run `46348913087`; not evidence for v2.95.96).
- Vocabulary inventory remains **1,394** canonical headwords (the preceding Batch 033 expansion increased the total from **1,354** to **1,394**). No new headword or ID is added in v2.95.96; new TOEIC vocabulary intake remains sequenced after the IPA backlog review.
- IPA-004 guarded application: **9** exact-headword Cambridge US pronunciation values were applied to `phonetic.us` only. Application ledger: `patches/v2.95.96/batch-001-us-ipa-application.json`.
- US IPA inventory: **1,212 / 1,394 (86.94%)** populated; **182** headwords remain blank (**13.06%**). Previous v2.95.95 balance was 1,203 populated / 191 blank.
- Remaining missing-US-IPA distribution: A 17, B 14, C 25, D 8, E 7, F 7, G 4, H 1, I 8, J 4, K 2, L 4, M 6, N 5, O 6, P 18, Q 0, R 12, S 16, T 4, U 2, V 3, W 7, X 0, Y 1, Z 1. CEFR editorial tags: A2 7 / B1 43 / B2 100 / C1 32. See [v2.95.96 missing IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md).
- Batch boundaries: Batch 031 has 14 applied and 19 blank; Batch 032 remains 40/40 deliberately blank; Batch 033 remains 40/40 populated.
- Manifest retains **44** runtime JSON integrity fingerprints; **7** A–Z shard fingerprints were refreshed for IPA-only updates. Canonical IDs/headwords and total word count remain unchanged.
- Regression coverage includes IPA-004 identity/POS/CEFR/source/empty-value guards, current backlog reconciliation, historical IPA lineage, startup release checks, navigation scroll reset, Service Worker update/cache lifecycle, app-shell precache and Git-blob integrity.
- Weighted measurable curriculum-build index remains **85.42%** because canonical headword count is unchanged; long-range 5,000-headword coverage remains **27.88%**. These are build indicators, not learner attainment or TOEIC readiness.
- Guided pathway stage presence remains **6/6**. Listening reference: **102** approved, **196** reserve, **298** approved + reserve, **311** rows in wider bank inventory. Reading reference: **200** approved, **87** reserve, separate Part 5 review-only **80**. Reserve/review-only content remains excluded from Mock.
- Protected scope: IndexedDB v1 schema and learner-local records; all 1,394 canonical IDs/headwords and existing relationships; question IDs, choice IDs, answer keys, scoring and Mock eligibility. No UI/CSS redesign, Cloudflare, backend or hosted AI change. `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Acceptance gates

- Source Release Accepted: **PENDING** until exact-final-SHA candidate CI and all required source checks pass.
- Candidate CI Verified: **PENDING** for the final HEAD; no prior commit's status substitutes for this SHA.
- Pages Deployment Verified: **PENDING** for the final HEAD; build/deployment metadata does not verify installed PWA, offline or physical-device behavior.
- Installed-PWA / Offline Verified: **UNVERIFIED**.
- FullSource Package Accepted: **PENDING**; package **NOT GENERATED**.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**.

## Current release artifacts

- [IPA-004 source review and guarded application](../reports/US_IPA_REVIEW_BATCH_004_v2.95.96.md)
- [Remaining 182-headword missing US IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.96.md)
- `patches/v2.95.96/batch-001-us-ipa-application.json`
- [Change manifest](../reports/CHANGE_MANIFEST_v2.95.96.md)
- [Major release quality audit](../reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.96.md)
- [Master status](../MASTER_STATUS.md)
