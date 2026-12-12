> **TEMPORARY FRONTEND RESET — 2026-12-12:** The `candidate` branch currently serves a minimal maintenance shell while the TOEIC UI is rebuilt. The previous HTML shell and presentation styles are no longer active. Learning data, canonical JSON, IndexedDB v1 contracts, storage utilities, learning algorithms, and module logic source files are retained. The learning UI is temporarily unavailable on this branch. Do not restore the old shell or styles as part of the new design handoff. 

# TOEIC Dictionary — Friendly Study

Offline-first TOEIC vocabulary and learning PWA hosted on GitHub Pages.

- **Candidate app:** https://vuphuc1996.github.io/Toeic/
- **Development/QA branch:** `candidate`
- **Application release:** v2.96.6

## Modules

- Trang chủ and personal TOEIC progress
- Guided learning paths
- Vocabulary dictionary, 32 topics, A–Z browsing and word details
- Practice and review
- TOEIC Mock Exam
- Flashcards
- Grammar, Reading and Listening libraries
- Local settings and personal data management

## Current data baseline

| Item | Current value |
|---|---:|
| Canonical headwords | 1,573 |
| Topic categories | 32 |
| A–Z runtime shards | 26 |
| Runtime JSON integrity fingerprints | 44 |
| Populated US IPA | 1,443 / 1,573 (91.74%) |
| Reviewed blank US IPA | 130 |

CEFR classifications are editorial estimates, not official certifications. Vocabulary identities, sense relationships and source evidence are maintained in canonical data and append-only audit ledgers.

## Architecture and learner data

- Static GitHub Pages delivery with Service Worker/PWA caching.
- Learner records remain in browser IndexedDB v1.
- No cloud application backend, Cloudflare Worker or D1 database is required.
- Canonical vocabulary IDs/headwords/relationships, question and choice IDs, answer keys, scoring, Mock eligibility and reserve exclusions are protected.
- Runtime learning content lives in data/. The owner-approved design source is design/design-profile.json.

## Design and QA

- [Friendly Study 4.0.0 design system](docs/DESIGN_SYSTEM.md)
- [100% UI/UX Rebuild Final Report](docs/reports/UI_REDESIGN_FINAL_REPORT.md)
- [Current version and cache record](docs/versions/CURRENT_VERSION.md)
- [Documentation index](docs/README.md)

## Release acceptance

| Gate | Status | Reference |
|---|---|---|
| Candidate CI Verified (`v2.95.87` predecessor) | **PASS** | `9a469e8b35fe50aac8c23a41640fb7d2741cd095` · Validate `46348913430` |
| Pages Deployment Verified (`v2.95.87` predecessor) | **PASS** | `9a469e8b35fe50aac8c23a41640fb7d2741cd095` · Pages `46348913087` |
| Candidate CI & Pages (`v2.95.98` historical) | **PASS** | `c8e4fba09881ae6a0be48ccd6979fe541ae21880` · `47057554605` / `47057552308` |
| Candidate CI & Pages (`v2.95.99` historical) | **PASS** | `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` · `47090996162` / `47090994647` |
| Installed-PWA / Offline / Device QA (`v2.96.6`) | **PENDING** | Physical device, safe-area & screen-reader verification separate |
| Production Deployment Accepted on `main` | **NOT ACCEPTED** | Protected `main`: `256ca21461e78a7685bed773ddd622a64050e33a` |

Candidate source checks, GitHub Actions Validate, Pages deployment, installed-PWA/offline tests, physical-device behavior, screen-reader access, FullSource packaging and production promotion are separate acceptance gates. Pages success alone is not proof of offline or physical-device behavior. The main branch remains protected (`256ca21461e78a7685bed773ddd622a64050e33a`) and is not a development target.
