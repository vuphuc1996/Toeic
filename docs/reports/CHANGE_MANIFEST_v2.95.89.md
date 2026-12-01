# Change Manifest — TOEIC Dictionary v2.95.89

- Candidate base: 1e935a582ab95a69864f131b35c41e314513485e (candidate, v2.95.88).
- Startup restore defect: both practice-mode tile collection operations use `$$()` (`querySelectorAll`) rather than `$()` (`querySelector`).
- Prepared release: v2.95.89; one cohesive runtime synchronization and release-coherence batch.
- Changed source files: data/manifest.json, assets/js/app.js, sw.js, index.html, assets/js/mock-engine.js, package.json, tools/tests/test_release_shell_coherence.py, tools/tests/test_friendly_study_ui.py.
- Changed governance files: docs/versions/CURRENT_VERSION.md, docs/MASTER_STATUS.md, docs/CHANGELOG.md, docs/README.md, docs/reports/CHANGE_MANIFEST_v2.95.89.md, docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.89.md.
- Data integrity inventory: exactly 44 JSON files from Service Worker REQUIRED, by exact repository Git Blob SHA-1. data/manifest.json is intentionally excluded from its own hash.
- Safety: no vocabulary or question data JSON changed; IndexedDB v1 and learner records are untouched; no ID, answer, scoring or Mock-eligibility changes; no UI redesign; no backend/Cloudflare.
- Verification state: predecessor exact-SHA CI passes on 1e935a582ab95a69864f131b35c41e314513485e (run 46413646387, 975 Python tests). New tests are included but await execution on the new candidate SHA. FullSource and device/offline verification are not claimed.
- Publishing gate: the latest candidate Pages run 46413644630 was a non-preview deployment. Confirm Pages source is exclusively main before updating the candidate branch ref. main remains unchanged.

