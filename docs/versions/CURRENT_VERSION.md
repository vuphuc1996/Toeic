## v2.96.6 — 100% UI/UX modular rebuild & focused data-integrity release (2026-12-10)

- Application/data release: **2.96.6**; Service Worker UI cache: **figma-desktop-v1** (design profile **4.0.0**).
- Current source: **v2.96.6**
- Release package: `TOEIC_Dictionary_v2.96.6_FullSource.zip`.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.6.md`.
- Validated application source SHA: `9a469e8b35fe50aac8c23a41640fb7d2741cd095` (`v2.95.87` predecessor; Validate `46348913430`, Pages `46348913087`).
- Candidate branch baseline HEAD: `d8091b884f338edba51cb38cee22c0dbb6da2b37` (`candidate` only; protected `main`: `256ca21461e78a7685bed773ddd622a64050e33a`).
- Complete modular frontend rebuild: semantic `index.html`, 5-layer token-first CSS (`tokens.css`, `layout.css`, `components.css`, `modules.css`, `app.css`) with zero `!important` and zero external CDNs, native pinch-zoom unlocked, modular ES modules (`assets/js/core/*.js`, `assets/js/ui/*.js`, `assets/js/app.js`), and retired legacy UI files removed cleanly.
- Part 5 assignment rejects empty or invalid question banks before runtime assignment and follows the existing module ERROR/retry path.
- Canonical word and sense CEFR are preserved independently and validated against A1–C1. The Dictionary filter supports C1 and matches word-level or sense-level classifications.
- Legacy personal overrides inherit missing CEFR from their matching base record. Their stored comparison signature excludes sense-level CEFR metadata, preventing a false stale-override warning. Learner content and local progress are not migrated or reset.
- Flashcard preview explains topic words and whole-library top-ups while new sessions remain fixed at 10 words.
- Vocabulary shards, releaseRepairProfiles, vocabulary/question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB schema and learner progress are unchanged.

## v2.96.5 UI/UX follow-up — shared compact-action cascade correction, cache v63 (2026-12-07)

- Corrected the shared CSS selector that had forced `.row-action` into the ordinary 15.5px button role via `!important`. Compact Data Management row actions now resolve to `--ds-font-action-compact` (12.5px at 1x; learner scaling remains enabled).
- “GỐC · CHỈ ĐỌC” and source badges stay at `--ds-font-meta` (11.5px at 1x); “Tạo bản cá nhân” retains the soft #EDF4FC surface.
- Browser regression now asserts 12.5px ±0.2px at the real 1x Settings scale; mobile parity is still checked.
- UI cache: friendly-study-v63. Application/data release remains v2.96.5. Exact-SHA GitHub Actions is pending; physical-device, screen-reader and installed-PWA/offline QA are separate manual gates.

## v2.96.5 UI/UX follow-up — unified Dictionary and Data Management typography, cache v62 (2026-12-07)

- The “Tất cả từ vựng” heading displays its total count beside the title; the explanatory “Hiển thị toàn bộ thư viện từ vựng” copy starts on the next line. Every topic card shares the same full-width title/count row.
- Data Management source/read-only badges use the shared 11.5px metadata token. “Tạo bản cá nhân” uses the shared 12.5px compact-action token at 1x, stays on a subtle #EDF4FC surface, and respects the user's larger text preferences.
- Removed legacy local font declarations for source/read-only labels and dense Dictionary source, CEFR, POS and topic tags. design-system.css now owns their reusable text treatment; app.css/friendly-study.css retain page composition and geometry.
- Browser test resets the scale using the actual Settings “Vừa 100%” control before base-size assertions; responsive and 320px overlap checks remain active.
- Service Worker UI cache: friendly-study-v62; application/data release remains v2.96.5. No vocabulary, learner data, IndexedDB schema, assessment identifiers, answers, scoring or study logic changed.

## Release gates & historical provenance baseline

| Gate | Status | Evidence / Notes |
|---|---|---|
| Source Release Accepted | **PENDING** | Awaiting final v2.96.6 candidate audit sign-off |
| FullSource Package Accepted | **PENDING** | `TOEIC_Dictionary_v2.96.6_FullSource.zip` |
| Candidate CI Verified | **PENDING** | Historical baselines: `v2.95.87` (`46348913430`), `v2.95.98` `c8e4fba09881ae6a0be48ccd6979fe541ae21880` (`47057554605`), `v2.95.99` `7907c65d5ebb7d90138c65f420aade6a5c7bb70a` (`47090996162`) |
| Pages Deployment Verified | **PENDING** | Historical baselines: `v2.95.87` (`46348913087`), `v2.95.98` (`47057552308`), `v2.95.99` (`47090994647`) |
| Installed-PWA / Offline Verified | **UNVERIFIED** | Manual target-device installation & offline smoke check required |
| Production Deployment Accepted on `main` | **NOT ACCEPTED** | Protected `main` remains `256ca21461e78a7685bed773ddd622a64050e33a` |

- Historical progression & immutable question/review queue counts: `1,441` (v2.95.98) → `1,491` (v2.95.99) → `1,573` (v2.96.0+); Listening queue `102` pre-inventory + `196` independent-review = `298` / `311` total items; Reading & grammar queue `200` + `87` Part 7 + `80` Part 5 = `363` independent-review items preserved untouched.
