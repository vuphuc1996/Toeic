# Current Version — TOEIC Dictionary v2.95.94

- Current candidate source: **v2.95.94 — Vocabulary Batch 033 and release synchronization** on `candidate`.
- Runtime version markers: `data/manifest.json`, `package.json`, `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js` and `sw.js` identify v2.95.94.
- Service Worker cache revision: `friendly-study-v8`; release-keyed app-shell, CSS and JS resources use `__release=2.95.94`.
- Vocabulary inventory: **1,394** canonical headwords, up from **1,354**. Batch 033 adds **40** records (17 verbs, 15 adjectives, 8 adverbs) with 40 unique IDs, 40 internal source-evidence rows and 40 populated US IPA fields.
- Vocabulary source boundary: `VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md` audits internal ledger completeness, ID/headword/POS/IPA alignment and per-record URLs. It explicitly does not claim that every external page was independently reopened during this integration pass; lexical/editorial approval remains a separate gate.
- Batch 032 remains source-reviewed separately. Its 40 IPA fields remain deliberately blank. Batch 033 creates no new Word Family or reciprocal relation links.
- Runtime data integrity: **44/44** runtime JSON GitHub blob fingerprints were matched to the manifest at the reviewed Batch 033 data snapshot before the version-only manifest marker change. All fingerprint entries were preserved by the marker change.
- Progress: provisional weighted measurable curriculum-build index **85.42%**; only the vocabulary numerator changes (1,354 → 1,394), with the same seven workstreams, same 3,000-headword minimum denominator, and total weight 100%. Long-range 5,000-word inventory coverage is **27.88%**. This is not learner mastery or TOEIC readiness.
- Candidate regression gates added/updated: Batch 032 historical append-only checks, Batch 033 source-ledger/append-only checks, release-shell v2.95.94 alignment, Friendly Study cache revision v8 and workflow registration.
- Protected scope: IndexedDB v1 schema and learner-local records; existing canonical IDs/headwords/relations; question IDs, choice IDs, answer keys, scoring and Mock eligibility; Listening/Reading reserve exclusions. No UI redesign, Cloudflare, backend or hosted AI changes.
- Target branch: `candidate`. Production comparison baseline `main` remains protected at `256ca21461e78a7685bed773ddd622a64050e33a` at the last verified baseline; do not promote without explicit authorization.
- Source Release Accepted: **PENDING** until exact-final-SHA candidate CI and required source checks pass.
- Candidate CI Verified: **PENDING** for the final HEAD; previous-successor runs are not evidence for this SHA.
- Pages build/deployment: **PENDING** for the final HEAD; deployment metadata is not proof of installed-PWA, offline or physical-device behavior.
- Installed-PWA/offline and physical-device acceptance: **UNVERIFIED**.
- FullSource package: **NOT GENERATED**.
- Production Deployment Accepted on `main`: **NOT ACCEPTED**.

## Current release artifacts

- [Batch 033 evidence audit](../reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md)
- [Change manifest](../reports/CHANGE_MANIFEST_v2.95.94.md)
- [Major release quality audit](../reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.94.md)
- [Project progress](../reports/PROJECT_PROGRESS_v2.95.94.md)
- [Weighted progress index](../reports/PROJECT_PROGRESS_INDEX_v2.95.94.md)
