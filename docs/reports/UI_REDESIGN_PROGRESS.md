# TOEIC Dictionary — UI/UX Complete Redesign & Rebuild Progress

- **Release Target**: `v2.96.6` (Data frozen — 1,573 canonical words, 26 A–Z shards, 32 topics)
- **Branch**: `candidate`
- **Status**: In Progress (Design System & CSS Rebuild)

## Completed Milestones
1. Audited all domain data loaders, `gitBlobSha1` release verification, IndexedDB schema (`toeic-vocabulary-phase1` / `workspace`), LocalStorage keys, Web Speech API TTS recovery & pause/resume, fixed 10-word Flashcard session rules, TOEIC Mock engine (`quick` / `half` / `full`), Robot Buddy 500-variant library, and CI/PWA integrity contracts.
2. Identified legacy UI files to retire cleanly: `assets/css/friendly-study.css`, `assets/css/design-system.css`, `assets/js/quick-help.js`, `assets/js/learning-assistant.js`, and `docs/previews/friendly-study-unified-design.html`.

## Active Work
- Building the clean zero-`!important` design-token & stylesheet architecture (`tokens.css`, `layout.css`, `components.css`, `modules.css`, `app.css`).
- Designing clean 3-zone desktop/tablet/mobile navigation, zoom-friendly viewport (`width=device-width, initial-scale=1, viewport-fit=cover`), and accessible focus/overlay/toast layers.
