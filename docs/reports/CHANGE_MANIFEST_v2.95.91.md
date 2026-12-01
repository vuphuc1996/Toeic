# Change Manifest — TOEIC Dictionary v2.95.91

- Target branch: `candidate` only.
- Version-sync parent: `6e0df07694832c41d1cd3f7506cfcc22375fcb6f` (P0–P2 source; Validate PASS, Pages Deploy PASS).
- Release: `v2.95.91`; Service Worker UI cache revision: `friendly-study-v5`.
- `main` remains untouched at `256ca21461e78a7685bed773ddd622a64050e33a`.

## UI/UX scope

### P0 — accessibility and exam readability
- Added profile token `--ds-color-focus: #1B4F85`; the shared focus rule now uses a visible 3px outline and no extra shadow. Friendly Study hero focus uses the highlight token.
- Guided exam status copy uses semantic colors and readable caption/support roles; the active-question badge is sentence case and at caption size.
- Removed the parent guided-flow live region (which repeatedly announced the full subtree during the countdown); `#mockFlowLeadIn` alone is polite-live and the countdown is exposed as a timer.
- Mock answer controls retain their semantic button typography role and shared minimum-height token without a new `!important` override.
- Added explicit accessible names to seven search inputs and hid decorative search glyphs/keyboard shortcut from assistive technology.

### P1 — type scale, navigation and content clarity
- Caption role now scales with the learner's font setting; mobile bottom-navigation captions use a dedicated fixed 13px token to prevent narrow-screen overflow.
- Extended `tools/sync-design-profile.py` so its legacy caption-floor parser accepts the scaled caption token while preserving the 13px base floor.
- Reduced specificity of the generic button-child font reset so skill, practice and font-scale tiles retain their semantic title/description hierarchy.
- Added a skip link to `#main-content`; the expressly permitted minimal `navigate(page)` update maintains `aria-current="page"` with the existing active navigation state.
- Removed two-line clipping from learning/foundation card footer copy.
- Corrected static HTML labels to sentence case and changed the practice CTA to “Bắt đầu ôn tập”: the current action starts a practice question and does not enforce a five-minute timer.
- Replaced missing/legacy design variables in foundation transcript, assessment result, flash review and selected mock-group styles; the selected-group shadow is now a profile token.

### P2 — responsive polish and assistive technology
- Odd final metric cards span the tablet row at 641–850px; odd final Mock-mode cards span the row at 641–1199px, using approved design-system breakpoint bands.
- Changed the duplicated progress eyebrow to “Mục tiêu kỹ năng”.
- Marked five empty-state glyphs and nine practice-mode emoji as decorative.
- Removed misleading `aria-label` attributes from generic skeleton containers and added adjacent `.sr-only` loading announcements; no `aria-busy` is used.
- Added dedicated Grammar, Reading and Listening symbols and applied them to the desktop sidebar.
- Aligned browser and PWA theme color to `#14305A`; defined the existing `.primary-button--highlight` and `.primary-button--lg` modifiers.

## Release/cache synchronization

- `data/manifest.json`: only the release `version` field changes from `2.95.90` to `2.95.91`; vocabulary shard fingerprints and content inventory are unchanged.
- `package.json`, `assets/js/app.js`, `assets/js/mock-engine.js`, `sw.js` and `index.html`: registered version markers and release query keys synchronized to `2.95.91`.
- `sw.js`: `UI_CACHE_REVISION` advances from `friendly-study-v4` to `friendly-study-v5`.
- `manifest.webmanifest`: `theme_color` is `#14305A`; no data payload is changed.
- `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, `docs/MASTER_STATUS.md` and `docs/CHANGELOG.md` updated for the candidate UI/UX release and acceptance boundaries.
- Design profile generation remains authoritative; the generated token block is synchronized from `design/design-profile.json`.

## Changed source and governance files

- `design/design-profile.json`
- `assets/css/design-system.css`, `assets/css/friendly-study.css`
- `index.html`, `assets/js/app.js`, `assets/js/mock-engine.js`, `sw.js`, `manifest.webmanifest`
- `data/manifest.json`, `package.json`
- `tools/sync-design-profile.py`
- `tools/tests/test_design_system.py`, `tools/tests/test_design_profile.py`, `tools/tests/test_friendly_study_ui.py`
- `docs/README.md`, `docs/versions/CURRENT_VERSION.md`, `docs/MASTER_STATUS.md`, `docs/CHANGELOG.md`
- `docs/reports/CHANGE_MANIFEST_v2.95.91.md`, `docs/reports/MAJOR_RELEASE_QUALITY_AUDIT_v2.95.91.md`

## Protected boundaries

- No vocabulary record or vocabulary shard was edited.
- No Listening, Reading, Grammar or Foundation question bank content, question/choice IDs, answer keys, scoring, Mock eligibility, IndexedDB v1 schema or learner records were edited.
- No backend, Cloudflare, dependency, CDN or external font changes.
- The only JavaScript logic edit is the specifically permitted `aria-current` synchronization in `navigate(page)`; no learning or assessment behavior changed.
- Production `main` was not modified or merged.

## Verification boundary

P0–P2 source SHA `6e0df07694832c41d1cd3f7506cfcc22375fcb6f`:
- Validate run [46635349481](https://github.com/vuphuc1996/Toeic/actions/runs/46635349481): **PASS**, 1,015/1,015 Python tests; CSS ratchet and canonical design-profile checks passed.
- Pages run [46635348369](https://github.com/vuphuc1996/Toeic/actions/runs/46635348369): **PASS**, Build, Upload and Deploy completed successfully.

The final `v2.95.91` version/cache synchronization commit requires its own exact-SHA Validate and Pages run; these results are not pre-claimed here. FullSource package is **NOT GENERATED**. Physical-device, iOS Safari/WebKit, installed-PWA offline propagation and hardware screen-reader checks remain **UNVERIFIED**.

## Explicitly deferred UI checks

- The ≤380px TOEIC Part grid was not changed because Phase 0 recorded zero page overflow but did not include sufficient visual evidence for a safe one-column/two-column decision.
- The mobile-group sheet options are generated in JavaScript; their icons were not changed because that additional JS change was outside the expressly permitted minimal `navigate(page)` accessibility edit.
- P1-8 Reading mock passage typography remains unverified because the Phase 0 browser run did not enter a Reading mock state.
