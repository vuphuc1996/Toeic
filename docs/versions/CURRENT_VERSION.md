# Current Version — TOEIC Dictionary v2.95.95

- Current candidate release: **v2.95.95 — Batch 031 guarded US IPA application** on `candidate`.
- Runtime version markers: `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` identify v2.95.95.
- Service Worker cache revision: `friendly-study-v9`; release-keyed app-shell, CSS and JS resources use `__release=2.95.95`.
- Candidate tooling baseline HEAD before this release batch: `a0fc84ef7ecfc83ab87d9dc23bd4e7003949372d`. This is the parent checkpoint, not the final v2.95.95 candidate tip.
- Previous validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 only; GitHub Validate run `46348913430` and Pages run `46348913087`; not evidence for v2.95.95).
- Vocabulary inventory remains **1,394** canonical headwords. No new headword or ID is added in v2.95.95; the preceding expansion brought the dictionary from **1,354 to 1,394** in Batch 033.
- Batch 031 guarded IPA application: **14** exact-headword Cambridge US pronunciation values were applied to `phonetic.us` only. Application ledger: `patches/v2.95.95/batch-001-us-ipa-application.json`; full report: `US_IPA_BATCH_031_APPLICATION_v2.95.95.md`.
- US IPA inventory: **1,203 / 1,394 (86.30%)** populated; **191** headwords remain blank (**13.70%**). Before this application the balance was 1,189 populated / 205 blank. Batch 031 now has 14 populated and 19 blank; Batch 032 remains 40/40 deliberately blank; Batch 033 remains 40/40 populated.
- Remaining missing-US-IPA queue distribution: A 18, B 15, C 25, D 9, E 7, F 7, G 4, H 1, I 10, J 4, K 2, L 4, M 8, N 5, O 6, P 18, Q 0, R 12, S 17, T 4, U 2, V 3, W 8, X 0, Y 1, Z 1. CEFR editorial tags: A2 7 / B1 44 / B2 106 / C1 34. See [v2.95.95 missing IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.95.md).
- Manifest retains **44** runtime JSON integrity fingerprints; **12** A–Z shards have updated Git blob SHA-1 entries. Canonical ID/headword inventory and total word count remain unchanged.
- Regression coverage includes current IPA inventory and queue reconciliation; Batch 031 application operation/precondition checks; historical Batch 032/033 data guards; startup/load/restore ordering; single-node DOM collection misuse; navigation scroll reset; Service Worker update/cache lifecycle; and runtime vocabulary integrity.
- Weighted measurable curriculum-build index remains **85.42%** because vocabulary headword count is unchanged; long-range 5,000-headword coverage remains **27.88%**. This index is not learner attainment or TOEIC readiness.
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

- [Batch 031 guarded US IPA application](../reports/US_IPA_BATCH_031_APPLICATION_v2.95.95.md)
- [Remaining 191-headword missing US IPA backlog](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.95.md)
- [Batch 033 evidence audit](../reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md)
- [Change manifest](../reports/CHANGE_MANIFEST_v2.95.95.md)
- [Major release quality audit](../reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.95.md)
- [Project progress](../reports/PROJECT_PROGRESS_v2.95.95.md)
- [Weighted progress index](../reports/PROJECT_PROGRESS_INDEX_v2.95.95.md)
