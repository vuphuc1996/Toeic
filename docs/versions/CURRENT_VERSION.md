# Current Version — TOEIC Dictionary v2.95.94

- Current candidate release: **v2.95.94 — Vocabulary Batch 033 and release/runtime synchronization** on `candidate`.
- Runtime version markers: `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` identify v2.95.94.
- Service Worker cache revision: `friendly-study-v8`; release-keyed app-shell, CSS and JS resources use `__release=2.95.94`.
- Candidate tooling baseline HEAD: `4f916981c2ed3f5dab3ad099768e51799acc9714` (v2.95.94 starting point before continued IPA backlog reconciliation; later commits in this workstream supersede it).
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (historical v2.95.87 evidence only; GitHub Validate run `46348913430` and Pages run `46348913087`; not evidence for current v2.95.94 HEAD).
- Vocabulary inventory: **1,394** canonical headwords, up from **1,354**. Batch 033 adds **40** records (17 verbs, 15 adjectives, 8 adverbs) with 40 unique IDs, 40 internal source-evidence rows and 40 populated US IPA fields.
- Vocabulary source boundary: `VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md` audits internal ledger completeness, ID/headword/POS/IPA alignment and per-record URLs. It explicitly does not claim that every external page was independently reopened during this integration pass; lexical/editorial approval remains a separate gate.
- US IPA inventory: **1,189 / 1,394 (85.29%)** populated; **205** canonical headwords remain blank (**14.71%**). Previous v2.95.93 inventory was 1,354 headwords with 1,149 populated and 205 blank. Batch 032 contributes 40 deliberately blank records; Batch 033 contributes 40 populated US IPA fields.
- Backlog distribution by initial: A 19, B 16, C 25, D 10, E 9, F 7, G 4, H 2, I 10, J 4, K 2, L 6, M 8, N 6, O 6, P 19, Q 0, R 13, S 18, T 5, U 2, V 3, W 9, X 0, Y 1, Z 1. See [v2.95.94 missing US IPA backlog summary](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md).
- Batch 031 has 14 Cambridge US IPA values in a guarded patch with status `source_verified_pending_guarded_application`; those values remain unapplied. No pronunciation is inferred from spelling or auto-applied from CMUdict.
- Batch 032 remains source-reviewed separately. Its 40 IPA fields remain deliberately blank. Batch 033 creates no new Word Family or reciprocal relation links.
- Runtime data integrity: **44/44** runtime JSON GitHub blob fingerprints were matched to the manifest at the reviewed Batch 033 data snapshot before the version-only manifest marker change. All fingerprint entries were preserved by the marker change.
- Progress: provisional weighted measurable curriculum-build index **85.42%**; only the vocabulary numerator changes (1,354 → 1,394), with the same seven workstreams, same 3,000-headword minimum denominator, and total weight 100%. Long-range 5,000-word inventory coverage is **27.88%**. This is not learner mastery or TOEIC readiness.
- Guided pathway stage presence remains **6/6**. Listening readiness reference: **102** approved, **196** reserve, **298** approved + reserve, **311** rows in the wider bank inventory. Reading readiness reference: **200** approved, **87** reserve, separate Part 5 review-only **80**. Reserve/review-only pools remain excluded from Mock.
- Candidate regression gates include Batch 032 historical append-only checks; Batch 033 evidence, count and append-only checks; current IPA queue reconciliation; Batch 031 review-only patch guards; release-shell v2.95.94 alignment; Friendly Study cache revision v8; and the single-node DOM query collection guard.
- Protected scope: IndexedDB v1 schema and learner-local records; existing canonical IDs/headwords/relations; question IDs, choice IDs, answer keys, scoring and Mock eligibility; Listening/Reading reserve exclusions. No UI redesign, Cloudflare, backend or hosted AI changes.
- Target branch: `candidate`. Production comparison baseline `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` at the last verified baseline; do not promote without explicit authorization.

## Acceptance gates

- Source Release Accepted: **PENDING** until exact-final-SHA candidate CI and required source checks pass.
- Candidate CI Verified: **PENDING** for the final HEAD; previous-successor runs are not evidence for this SHA.
- Pages Deployment Verified: **PENDING** for the final HEAD; deployment metadata is not proof of installed-PWA, offline or physical-device behavior.
- Installed-PWA / Offline Verified: **UNVERIFIED**.
- FullSource Package Accepted: **PENDING**; package **NOT GENERATED**.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**.

## Current release artifacts

- [Batch 033 evidence audit](../reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md)
- [Missing US IPA backlog summary](../reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md)
- [Change manifest](../reports/CHANGE_MANIFEST_v2.95.94.md)
- [Major release quality audit](../reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.94.md)
- [Project progress](../reports/PROJECT_PROGRESS_v2.95.94.md)
- [Weighted progress index](../reports/PROJECT_PROGRESS_INDEX_v2.95.94.md)
