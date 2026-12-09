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

- [Friendly Study 3.0.0 design system](docs/DESIGN_SYSTEM.md)
- [Full UI/UX audit, exact design specification and file-retention review](docs/reports/UI_UX_FULL_AUDIT_2026-12-07_v2.96.5.md)
- [Unified responsive HTML preview (Tailwind CDN + Lucide)](docs/previews/friendly-study-unified-design.html)
- [Current version and cache record](docs/versions/CURRENT_VERSION.md)
- [Documentation index](docs/README.md)

## Release acceptance

Candidate source checks, GitHub Actions Validate, Pages deployment, installed-PWA/offline tests, physical-device behavior, screen-reader access, FullSource packaging and production promotion are separate acceptance gates. Pages success alone is not proof of offline or physical-device behavior. The main branch remains protected and is not a development target.
