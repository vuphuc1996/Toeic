# Project memory

## Product intent & audience

- Production app: **TOEIC Dictionary v2.96.6** — a static GitHub Pages web app for TOEIC vocabulary learning, hosted at `vuphuc1996/Toeic`.
- Learning features include: dashboard, flashcards (fixed sessions of exactly 10 words), mock tests, learning progress tracking, and backup/restore of user data.
- Includes a "Robot Buddy" assistant with settings and opt-out behavior that must be preserved.

## Brand personality & voice

- Learning/education product; tone inferred as supportive and tool-like rather than flashy (no explicit brand voice defined yet).

## Visual design & UX direction

- Active stack: native HTML + CSS + vanilla JavaScript ES modules (no framework). CSS organized as `assets/css/` (tokens, layout, components, modules, app); JS split into `assets/js/core/` (release-loader, state, storage, tts, vocabulary) and `assets/js/ui/` (dashboard, flashcards, mock, shell, etc.).
- Uses inline SVG icons (no icon library).
- Approved **Desktop UI redesign** exists in Figma designs (not yet supplied to the workspace). Mobile/Tablet redesign is **not** approved — current smaller-screen behavior must be preserved as-is.
- PWA: `manifest.webmanifest` + `sw.js`; offline behavior is a hard requirement.

## Decisions, constraints & rationale

- Work **directly on the `candidate` branch** (explicitly authorized); never push to other branches; never switch to `main`; never create a new repo or a fresh Vite/React starter.
- Baseline commit: `8c8ade38fab21a0177edc585afb24e12e83adcb0`; untouched backup branch: `backup/pre-v0-ui-2026-12-11`.
- Pre-code gate: verify repo is `vuphuc1996/Toeic`, branch is `candidate`, and that `index.html`, `assets/css/`, `assets/js/core/`, `assets/js/ui/`, `data/`, `sw.js`, `manifest.webmanifest` all exist. Stop if any check fails; never create mock files to fill gaps.
- Preserve: all files under `data/**`, IndexedDB schema (stores, version, keys, record formats), module contracts, app state, GitHub Pages static architecture, offline/PWA behavior, progress + backup/restore, 10-word flashcard sessions, Robot Buddy settings.
- Forbidden: React, Next.js, Supabase, any cloud backend.
- Working rule per stage: list files to change → justify each → keep changes scoped to the Desktop redesign → validate module compatibility. After: report changed files, confirm `data/**` unchanged, report tests/failures honestly, confirm sync to `candidate`.

## Open questions & assumptions

- Workspace verification (this turn): local files all check out; **not** a connected git checkout — repo/branch identity and pushing to GitHub must be confirmed/handled by the user.
- The Figma Desktop designs (link, screenshots, or spec) have not been provided; blocked on receiving them before implementing the redesign.
- Assumption: no test suite observed yet — testing expectations need clarification (manual checks vs. automated).