# TOEIC Dictionary v2.96.6 — Current Documentation

- **Application release:** v2.96.6
- **Development/QA branch:** `candidate`
- **Design authority:** Friendly Study 3.1.0, owner-approved
- **Service Worker UI cache:** `friendly-study-v78`
- **Runtime inventory:** 1,573 headwords · 32 topics · 26 A–Z shards · 44 runtime JSON fingerprints
- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.6.md`.

This folder indexes the current GitHub Pages PWA documentation. The current focused remediation preserves record/sense CEFR, rejects invalid Part 5 banks before assignment, explains fixed-10 Flashcard supplementation and adds responsive/PWA regression coverage. Source validation, Pages deployment, installed-PWA/offline behavior and physical-device/accessibility acceptance are separate gates.

## Current documents

- Latest UI refinement: the 1,573-word topic total sits beside its title; Data Management and Dictionary metadata/action text now use shared roles and the light secondary action surface; the compact action now wins against the generic button typography cascade. Chromium UI regression passed; the full workflow is separately blocked by an outdated historical Batch 033 inventory test. See `CHANGELOG.md` and `MASTER_STATUS.md`.

- README.md — product and architecture overview
- MASTER_STATUS.md — current maintenance state and chronological candidate history
- DESIGN_SYSTEM.md — exact tokens, typography, responsive rules and component ownership
- previews/friendly-study-unified-design.html — visual proof of the canonical design tokens and responsive component patterns
- CHANGELOG.md — append-only release and maintenance history
- versions/CURRENT_VERSION.md — runtime version, cache and acceptance state
- reports/UI_UX_FULL_AUDIT_2026-12-07_v2.96.5.md — module audit, exact visual specification, file-retention decisions and verification limits

## Runtime and data references

- Canonical design parameters: design/design-profile.json
- Runtime vocabulary: data/vocabulary/A.json through Z.json
- Topic definitions: data/categories.json
- Release counts and runtime fingerprints: data/manifest.json
- Shared design tokens/components: assets/css/design-system.css
- Product refinement: assets/css/friendly-study.css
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

A successful Pages build/deployment does not prove installed-PWA/offline behavior. Browser automation does not substitute for iOS Safari, Android WebView, physical iPad rotation, safe-area, screen-reader or keyboard-only acceptance. FullSource packaging and production promotion to main remain separate approvals.
