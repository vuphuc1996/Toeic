# Major Release Quality Audit — TOEIC Dictionary v2.95.91

## Scope and disposition

This candidate release applies the owner-approved UI/UX P0–P2 work to the existing Friendly Study interface. It is an accessibility, typography, responsive-polish and release/cache-coherence change, not a redesign.

**Candidate-only.** Production branch `main` remains unchanged at `256ca21461e78a7685bed773ddd622a64050e33a`.

## Evidence

The P0–P2 source was validated on exact SHA `6e0df07694832c41d1cd3f7506cfcc22375fcb6f`:

- GitHub Actions Validate [46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481): **PASS**.
- Full Python test discovery: **1,015/1,015 PASS**.
- CSS design-token ratchet: **PASS**.
- Canonical design-profile synchronization and validation: **PASS**.
- JavaScript syntax and remaining workflow validation steps: **PASS**.
- GitHub Pages [46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369): Build **PASS**, artifact Upload **PASS**, Deploy **PASS**.

The final `v2.95.91` version/cache synchronization commit is a distinct SHA and must complete its own Validate and Pages workflows before the release is considered fully accepted.

## P0 — critical readability and accessibility

- Focus indicator uses canonical `--ds-color-focus` with a 3px outline and 2px offset.
- Guided exam small labels meet the shared caption role; the active-question badge is readable and sentence case.
- The countdown is exposed as a timer without repeatedly announcing the entire parent region; only the lead-in receives polite live announcements.
- Mock answers use shared button typography/minimum-size semantics and no new `!important` rule.
- Seven search inputs expose explicit accessible names; decorative search icons and the Ctrl+K hint are hidden from assistive technology.

## P1 — learner type scale and navigation

- Main captions scale with learner font settings; the five mobile-nav labels remain fixed at 13px to protect narrow-width fit.
- The design-profile synchronizer accepts the scaled 13px caption token and retains the 13px minimum base floor.
- Generic button-child styling no longer flattens the title/description hierarchy of skill, practice and font-scale tiles.
- Skip link and `aria-current="page"` behavior are present; the latter is the only permitted application-JS edit.
- Learning-card footer copy is no longer line-clamped.
- “Ôn nhanh 5 phút” is renamed to “Bắt đầu ôn tập” because no five-minute timer exists in the current action.
- Assessment, flash-review, foundation transcript and selected mock-group surfaces use canonical tokens.

## P2 — responsive and screen-reader polish

- Tablet odd-last-card rules use existing breakpoint bands (641–850px and 641–1199px).
- Duplicate progress eyebrow copy is resolved.
- Empty-state glyphs and practice tile emoji are decorative to assistive technology.
- Five loading placeholders have meaningful screen-reader announcements without leaving `aria-busy` latched on.
- Grammar/Reading/Listening desktop sidebar icons are distinct.
- Browser and PWA theme colors are aligned; existing button modifier classes now have explicit CSS rules.

## Data, assessment and storage protection

- Canonical vocabulary inventory remains **1,354**; no vocabulary shards or records were edited by this UI/UX work.
- Listening, Reading, Grammar and Foundation question content and IDs remain untouched.
- Choice IDs, answer keys, scoring logic and Mock eligibility remain untouched.
- IndexedDB v1 schema and learner records remain untouched.
- `data/manifest.json` changes only the release `version` field during marker synchronization; vocabulary asset fingerprints remain unchanged.
- `manifest.webmanifest` changes only `theme_color`.
- No dependencies, CDN, remote fonts, backend or Cloudflare configuration were added.

## Known unverified / deferred items

- Physical phone/tablet hardware and touch testing.
- iOS Safari/WebKit PWA install and offline cache propagation.
- VoiceOver/NVDA behavior on physical devices.
- P1-8 Reading mock passage font-size verification: the Phase 0 run did not enter Reading mock state; no guess-based change was made.
- ≤380px TOEIC Part grid layout: no new one-column/two-column decision was made without sufficient screenshot evidence.
- Dynamically generated mobile-group menu icons: left unchanged because edits beyond the permitted minimal JS change were not authorized.

## Release acceptance boundary

- FullSource package: **NOT GENERATED**.
- Installed-PWA/offline and physical-device QA: **UNVERIFIED**.
- Production promotion: **NOT ACCEPTED**; `main` remains untouched.
- Final `v2.95.91` marker/cache synchronization commit: exact-SHA Validate and Pages verification required before final release acceptance.
