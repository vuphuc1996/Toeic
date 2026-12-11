# Project memory

## Product intent & audience

- Production app: **TOEIC Dictionary v2.96.6** — a static GitHub Pages web app for TOEIC vocabulary learning, hosted at `vuphuc1996/Toeic`.
- Features: dashboard, flashcards (fixed sessions of exactly 10 words), mock tests, learning progress tracking, backup/restore of user data.
- Includes a "Robot Buddy" assistant (emotional states, floating avatar, proactive speech bubbles, optional conversation panel, local preferences + opt-out) that must be preserved.

## Brand personality & voice

- Education product; owner-approved design profile is "Friendly Study" (v4.0.0) — inferred as warm, supportive, tool-like.

## Visual design & UX direction

- Active stack: native HTML + CSS + vanilla JavaScript ES modules (no framework). CSS: `assets/css/` (tokens, layout, components, modules, app); JS: `assets/js/core/` (release-loader, state, storage, tts, vocabulary), `assets/js/ui/` (dashboard, flashcards, mock, shell), plus `assets/js/robot-buddy.js` and `assets/js/app.js`.
- Inline SVG icons (no icon library).
- Approved **Desktop redesign** scope: sidebar navigation, header + global search, Dashboard, Dictionary, Flashcards, Spaced Review, Learning Roadmap/CEFR, Grammar, Listening/Reading/Speaking/Writing, Full Test, Settings, floating Robot Buddy.
- Mobile/Tablet redesign is **not** approved — preserve current smaller-screen behavior.
- PWA: `manifest.webmanifest` + `sw.js`; offline behavior is a hard requirement.

## Decisions, constraints & rationale

- Work **directly on the `candidate` branch**; never push to other branches, never switch to `main`, never create a new repo or Vite/React starter. (An earlier attempt mistakenly started from a Vite/React starter; current workspace now verified as the real app.)
- Current candidate head: `5a2dfe44163a68a8100c015f8437bdc5bc60fea4`; baseline commit `8c8ade38...`; untouched backup branch `backup/pre-v0-ui-2026-12-11`.
- Pre-code gate: verify repo `vuphuc1996/Toeic`, branch `candidate`, and presence of `index.html`, `assets/css/*` (tokens/layout/components/modules), `assets/js/app.js`, `assets/js/core/`, `assets/js/ui/`, `assets/js/robot-buddy.js`, `data/`, `sw.js`, `manifest.webmanifest`. Stop if any check fails; never create mock files to fill gaps.
- Preserve: `data/**` unmodified, IndexedDB (`toeic-vocabulary-phase1`, store `workspace`, version 1, all keys/record formats), module contracts, app state, GitHub Pages static/offline architecture, progress + backup/restore, 10-word flashcard sessions, Robot Buddy settings/preferences, existing navigation IDs and `data-action` attributes.
- Forbidden: React, Next.js, Supabase, any cloud/backend. No fabricated learning statistics; Robot Buddy stays local rule-based (no remote AI claims).
- Working rule per stage: list files to change → justify each → keep changes scoped to the Desktop redesign → validate module compatibility. Do not alter tests just to pass; report failures honestly.
- Last attempt (head `5a2dfe4...`) failed to implement: only `.bolt/memory.md`, `.gitignore`, three metadata lines in `index.html`, `package-lock.json` changed. Do not repeat metadata-only delivery; implement in real production files.

## Open questions & assumptions

- **No Figma frames exist in the workspace** — only `design/design-profile.json` (Friendly Study, owner-approved) and `docs/reports/UI_REDESIGN_TASKS.json` / `UI_REDESIGN_PROGRESS.md` (redesign mid-flight: "Design System & CSS Rebuild" in progress). Blocked on receiving frames/screenshots or a written spec for Desktop screens before implementing.
- Workspace is a plain filesystem, **not a connected git checkout** — commit SHA and push to `candidate` must be handled by the user.
- Assumption: no test suite observed yet — testing expectations (manual vs. automated) need clarification.
- Unresolved: whether user will supply Figma assets in chat or authorize implementing from the token profile alone.