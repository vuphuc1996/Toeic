# Candidate UI Reset Handoff

**Date:** 2026-12-12  
**Branch:** `candidate`  
**Purpose:** Remove the previous rendered interface before implementing the newly approved Stitch design.

## Runtime state

- `index.html` is a minimal maintenance shell only.
- The old navigation, dashboard, module markup, modal layers, toast regions, inline SVG sprite and Robot Buddy shell have been removed from the active document.
- The maintenance shell does not import the previous `assets/js/app.js` entry point.
- The previous five CSS stylesheets have been removed from `assets/css/`.
- No legacy frontend CSS or app entry point is loaded by the candidate page.

## Preserved application assets and contracts

- All `data/**` vocabulary, grammar, reading, listening, practice, learning-path and Robot Buddy JSON assets are preserved.
- IndexedDB remains `toeic-vocabulary-phase1`, object store `workspace`, schema version 1. This reset does not open, clear, rename or migrate IndexedDB.
- All JavaScript modules remain in the repository, including core storage/state, vocabulary, TTS, SRS, Flashcards, Practice, Mock Engine, Learning Progress, Robot Buddy, backup/export/import and module handlers.
- The existing module handler files are retained as implementation/reference sources. They are not imported by the temporary maintenance shell. Before reusing them, the new frontend must separate business behavior from old DOM rendering and map every required mount point/event contract.
- `manifest.webmanifest` and PWA icon files are retained.

## Cache reset

The replacement `sw.js` immediately activates and removes old cached root/index documents, old `assets/css/**`, the old app entry point and cached `assets/js/ui/**` from previous TOEIC shell caches. Cached `data/**` records are preserved and can still be read offline. It does not clear browser IndexedDB or unrelated origin caches.

## Retired design reference

`docs/DESIGN_SYSTEM.md` and `design/design-profile.json` are retained for traceability only. The old Friendly Study system is no longer the active design authority. Do not run the old design-profile sync as part of the new UI implementation.

## Expected temporary limitations

- Learning screens are intentionally unavailable until the new frontend shell is integrated.
- Existing DOM-coupled UI regression tests describe the retired screen and are expected to require replacement. Data-integrity, vocabulary, content-quality, storage-contract and learning-algorithm tests remain relevant.
- This is a frontend reset, not a production-ready release. Do not merge it to `main` or claim full app functionality until the new UI is integrated and tested.

## Required next implementation sequence

1. Review the approved Stitch HTML/CSS and responsive design handoff.
2. Build a new shell without importing legacy layout CSS.
3. Reconnect existing state/data/storage/learning services through explicit adapters.
4. Preserve Flashcards fixed-10 behavior and the deferred answer-review workflow.
5. Verify IndexedDB v1 compatibility, offline data behavior and backup/import/export.
6. Replace old UI-specific tests with browser tests against the new modules and all required viewport/orientation combinations.
