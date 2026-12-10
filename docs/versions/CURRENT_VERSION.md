## v2.96.6 — focused data-integrity, CEFR and regression release (2026-12-08)

- Application/data release: **2.96.6**; Service Worker UI cache: **friendly-study-v78**.
- Current candidate source snapshot (2026-12-10): application/data **2.96.6**; Service Worker UI cache **friendly-study-v87**. The v78 entry above records the original 2026-12-08 release baseline.
- Current source: **v2.96.6**
- Release package: `TOEIC_Dictionary_v2.96.6_FullSource.zip`.
- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.96.6.md`.
- Part 5 assignment rejects empty or invalid question banks before runtime assignment and follows the existing module ERROR/retry path.
- Canonical word and sense CEFR are preserved independently and validated against A1–C1. The Dictionary filter supports C1 and matches word-level or sense-level classifications.
- Legacy personal overrides inherit missing CEFR from their matching base record. Their stored comparison signature excludes sense-level CEFR metadata, preventing a false stale-override warning. Learner content and local progress are not migrated or reset.
- Flashcard preview explains topic words and whole-library top-ups while new sessions remain exactly 10 words.
- Selected Dictionary filters retain existing font size and weight. Responsive regression now measures actual header geometry and the full alphabet cell for the 10.000 stress case.
- CI adds focused CEFR/Part 5/Flashcard contracts and a separate Service Worker precache/offline smoke test. Playwright remains CI-only.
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

