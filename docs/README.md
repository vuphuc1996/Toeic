# TOEIC Dictionary v2.96.6 — Current Documentation

- Current release: `2.96.6`.
- **Application release:** v2.96.6
- **Development/QA branch:** `candidate`
- **Design authority:** Friendly Study 4.0.0, owner-approved
- **Service Worker UI cache:** `figma-desktop-v1`
- **Runtime inventory:** 1,573 headwords · 32 topics · 26 A–Z shards · 44 runtime JSON fingerprints
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.6.md`.

This folder indexes the current GitHub Pages PWA documentation. The rebuilt UI uses a modular five-stylesheet CSS system (`tokens.css`, `layout.css`, `components.css`, `modules.css`, `app.css`) and ES module JS architecture (`core/*.js`, `ui/*.js`, `app.js`), while keeping all canonical data, IndexedDB v1 schemas, and assessment contracts untouched. Source validation, Pages deployment, installed-PWA/offline behavior and physical-device/accessibility acceptance are separate gates.

## Current documents

- `README.md` — product and architecture overview
- `MASTER_STATUS.md` — current maintenance state and chronological candidate history
- `DESIGN_SYSTEM.md` — exact tokens, typography, responsive rules and modular CSS ownership
- `CHANGELOG.md` — append-only release and maintenance history
- `versions/CURRENT_VERSION.md` — runtime version, cache and acceptance state
- `reports/UI_REDESIGN_FINAL_REPORT.md` — 100% UI/UX rebuild verification, Exam Workspace Matrix, and retired file inventory

## Runtime and data references

- Canonical design parameters: design/design-profile.json
- Runtime vocabulary: data/vocabulary/A.json through Z.json
- Topic definitions: data/categories.json
- Release counts and runtime fingerprints: data/manifest.json
- Modular CSS layers: assets/css/tokens.css, layout.css, components.css, modules.css, app.css
- Modular JS application: assets/js/app.js, assets/js/core/*.js, assets/js/ui/*.js
- UI/browser regression: tools/tests/uiux-browser-regression.mjs
- Accessibility/source regression: tools/tests/uiux-accessibility-regression.mjs

## Data quality baseline

- Canonical headwords: 1,573.
- Topic categories: 32.
- Populated US IPA: 1,443 / 1,573 (91.74%).
- Reviewed blank US IPA: 130; retained blank where evidence/policy does not support one unambiguous transcription.
- Related Glossary baseline: 601 records, 590/804 exact joins (73.38%), 0 automated quality flags in the v2.96.0 data baseline.
- CEFR figures are editorial estimates, not official certifications. See versioned evidence reports for provenance.

## Retention and acceptance

Reports, batch reviews, guarded patch ledgers, staging candidates and historical release notes are evidence/provenance. They are not app-shell runtime assets, but remain required for reproducibility and audit. Current topic raster artwork and tracked Python bytecode are absent from the current tree; topic visuals use local inline SVG.

## Historical provenance & release gates

- Historical predecessor `v2.95.87` validated source SHA `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (Validate `46348913430`, Pages `46348913087`).
- Historical `v2.95.98` baseline `c8e4fba09881ae6a0be48ccd6979fe541ae21880` (Validate `47057554605`, Pages `47057552308`) and `v2.95.99` baseline `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` (Validate `47090996162`, Pages `47090994647`; archived backlog summary `reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md`).
- Physical-device, screen-reader, installed-PWA offline and `v2.96.6` FullSource acceptance gates remain **PENDING**.

A successful Pages build/deployment does not prove installed-PWA/offline behavior. Browser automation does not substitute for iOS Safari, Android WebView, physical iPad rotation, safe-area, screen-reader or keyboard-only acceptance. FullSource packaging and production promotion to main remain separate approvals.
