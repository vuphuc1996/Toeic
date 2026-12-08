# Repository Cleanup, Unused File Audit & Safe Retirement (`v2.96.5`)

- **Branch**: `candidate`
- **Base HEAD**: `18abfab19e2cc2f369d5bb0a9964a07dc9b7ced7`
- **Release**: `2.96.5` (`sw.js`: `friendly-study-v77`)
- **Governance Guarantees**: `data/` unmodified (`0` bytes changed), `IndexedDB v1` schema unchanged, `main` & `candidate-uiux` untouched.

## 1. Repository File Classification

### A. Runtime Required (`index.html`, `sw.js`, `manifest.webmanifest`, `assets/`, `data/`)
- **Entry & PWA Shell**: `index.html`, `manifest.webmanifest`, `sw.js` (`CACHE_VERSION = 'friendly-study-v77'`).
- **Stylesheets (`assets/css/`)**: `app.css`, `design-system.css`, `friendly-study.css`.
- **Active Runtime JavaScript (`assets/js/`, 18 active modules)**:
  - `app.js`, `alphabet-sound-progress.js`, `flashcard-senses.js`, `foundation-evidence.js`, `foundation-listening-evidence.js`, `foundation-reading-evidence.js`, `learner-data-backup.js`, `learning-outcome-progress.js`, `mock-engine.js`, `mock-flow.js`, `mock-score-readiness.js`, `notification-provider.js`, `practice-progress.js`, `related-glossary-quality.js`, `robot-buddy.js`, `robot-learning-insights.js`, `sentence-completion.js`, `vocabulary-release-integrity.js`.
- **Runtime Data (`data/`, 85 files — FROZEN)**:
  - `data/manifest.json` (`1,573` canonical vocabulary records, `26` alphabet shards, `32` topics), `data/vocabulary/*`, `data/grammar/*`, `data/listening/*`, `data/reading/*`, `data/mock/*`, `data/foundation/*`.
- **Media & Icons**: `assets/icons/*`, `assets/listening/*`.

### B. Development, QA & Tooling (`tools/`, `.github/`, root server/pkg)
- **Local Dev Server & Config**: `server.js`, `package.json`.
- **CI Workflows**: `.github/workflows/*`.
- **Scripts & Tests**: `tools/*.py`, `tools/*.mjs`, and `tools/tests/` (`209` Python/Node/Playwright test modules).

### C. Data Provenance, Release Governance & Active Documentation (`docs/`)
- **Core Governance Docs**: `docs/README.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md`, `docs/DESIGN_SYSTEM.md`, `docs/COMPATIBILITY.md`, `docs/CONTENT_OPERATIONS.md`, `docs/MASTER_CURRICULUM.md`, `docs/ASSESSMENT_FLOW.md`, `docs/ASSESSMENT_BANK_CONTRACT_AUDIT.md`, `docs/DEBUG_TRACEABILITY.md`, `docs/OBJECTIVE_PROGRESS_INTEGRITY.md`, `docs/VOCABULARY_QUALITY_PIPELINE.md`, `docs/VOCABULARY_RECORD_COMPLETENESS_AUDIT.md`, `docs/DESIGN_BRIEF_TEMPLATE.md`.
- **Provenance & Release Subtrees**: `docs/batches/`, `docs/versions/`, `docs/sources/`, `docs/licenses/`, `docs/diagnostics/`, `docs/previews/`, `docs/reference/`.
- **Active & Referenced Reports (`docs/reports/`)**: `228` active/referenced QA, editorial, IPA, and source verification artifacts retained by `tools/rotate-release-files.py`, plus this audit report (`docs/reports/REPOSITORY_CLEANUP_AUDIT.md`).
- **Consolidated Historical Archive**: `docs/archive/PROJECT_HISTORY.md` (`317,330` lines preserving rotated batch/release records).

### D. Retired, Removed & Inert Compatibility Tombstones
1. **Removed Unreferenced Upload Artifact**:
   - `public/assets/aistudio/Paste_December_08__2026_-_3_39PM_ce58b85f` — deleted (scratch paste artifact, unreferenced by `index.html`, `sw.js`, or `app.js`).
2. **Rotated Historical Documentation**:
   - Executed `python3 tools/rotate-release-files.py --apply` to consolidate `1,114` superseded batch/audit markdown files from `docs/` into `docs/archive/PROJECT_HISTORY.md`, eliminating file-tree sprawl while keeping historical provenance intact.
3. **Inert Compatibility Tombstones (Intentionally Preserved)**:
   - `assets/js/learning-assistant.js` (179 bytes)
   - `assets/js/quick-help.js` (244 bytes)
   - **Evidence for retention**: Both files are inert legacy compatibility stubs guarded by `tools/tests/robot-buddy.mjs` and listed in the `sw.js` precache manifest; removing them breaks cache/test contracts without saving meaningful bundle weight.
