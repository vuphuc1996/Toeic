# GITHUB PAGES DEPLOYMENT AUDIT (Phase 2.1 — Read-Only)

- **Audit Date:** `2026-12-21T06:38:39+00:00`
- **Repository:** `vuphuc1996/Toeic` (`private: false`, `has_pages: true`, `default_branch: candidate`)
- **Action Taken:** **STRICT READ-ONLY.** No Pages config, deployment workflow, branch source, rollback, or `main` merge was performed.

---

## 1. Deployment Configuration & Trigger Evidence

| Field | Verified Value | Evidence Source |
| :--- | :--- | :--- |
| GitHub Pages API (`GET /pages`) | `404` (requires auth/admin token) | Unauthenticated REST check (`NOT_ACCESSIBLE_UNAUTH`) |
| **Source Branch** | **`candidate`** *(inferred conclusively from deployments + live HTTP SHA-256)* | ALL 6 recent `github-pages` deployments have `ref: "candidate"` (`91e324d`, `21d9ef5`, `b34dc49`, `0d311b8`, `44e8b71`, `7e77933`) |
| **Publishing Folder** | **`/` (root)** | Live `index.html`, `sw.js`, `assets/js/modules/grammar-overrides.js`, and `data/grammar/lessons.json` are served directly from `/Toeic/` |
| Custom Deploy Workflow? | **None** | `.github/workflows/` contains only `qa.yml` |
| Automatic Workflow | **`pages build and deployment`** (`event: dynamic`, Jekyll `v1.0.13`) | GitHub Actions Run #1145 (`50731863684`) — `build`, `deploy`, `report-build-status` all `success` |
| Trigger Event | **Every `push` to `candidate`** *(runs in parallel with QA, NOT gated on QA pass!)* | Proven by `0d311b8f`: QA Run #1 **failed**, yet Pages Run #1142 (`50464427297`) **succeeded and deployed `0d311b8f`** |
| Deployment Environment | **`github-pages`** (Deployment ID `8717922447`) | `state: "success"` at `2026-12-21T05:03:15Z` |
| **Live Deployment URL** | **`https://vuphuc1996.github.io/Toeic/`** | Deployment status `environment_url` |
| **Deployed Commit SHA** | **`91e324de9a4cb4a6122cffd483e224d402aad201`** | Deployment record + live SHA-256 byte match |

> Note: Branch `main` (`8c8ade38fab21a0177edc585afb24e12e83adcb0`) is **not** being served publicly — `main`'s `sw.js` starts with `const VERSION = '2.96.6';`, whereas the live site serves `toeic-workspace-shell-v2.96.18-r19`.

---

## 2. Live Website Verification (`https://vuphuc1996.github.io/Toeic/`)

Direct HTTP GETs against the live public site confirmed **100% SHA-256 byte match** with commit `91e324d` (and local `/app/applet`):

| Live Asset | HTTP | Bytes (Live = Local) | SHA-256 Match | `last-modified` | `cache-control` |
| :--- | ---: | ---: | :---: | :--- | :--- |
| `/Toeic/index.html` | `200` | `1,544` | **true** | `Mon, 21 Dec 2026 05:03:08 GMT` | `max-age=600` |
| `/Toeic/sw.js` | `200` | `3,038` | **true** | `Mon, 21 Dec 2026 05:03:08 GMT` | `max-age=600` |
| `/Toeic/assets/js/modules/grammar-overrides.js` | `200` | `178,152` | **true** | `Mon, 21 Dec 2026 05:03:08 GMT` | `max-age=600` |
| `/Toeic/data/grammar/lessons.json` | `200` | `822,747` | **true** | `Mon, 21 Dec 2026 05:03:09 GMT` | `max-age=600` |

- **Service Worker Cache Version on Live Site:** `toeic-workspace-shell-v2.96.18-r19` (unchanged from `21d9ef5`).
- **Pilot Presence on Live Site:** All 20 `GRAM-002` Phase 2 pilot overrides **are live right now** on `https://vuphuc1996.github.io/Toeic/`.
- **Returning-User Caching Caveat:** `sw.js:75-95` uses **stale-while-revalidate** for `.js`/`.css` keyed by `CACHE_VERSION` (`r19`). Because `r19` was NOT bumped in `91e324d` and Pages sends `cache-control: max-age=600`, returning PWA users with a warm `r19` cache receive the **previous** `grammar-overrides.js` on their first load after deployment while `networkUpdate` refreshes the cache in the background; they see `91e324d` on the **subsequent** load (cold visitors see `91e324d` immediately).

---

## 3. Release Governance Risk Assessment

### CRITICAL RELEASE RISK: `candidate` IS THE LIVE PUBLIC DEPLOYMENT SOURCE (UNGATED)
1. **Unintended Public Release Exposure:** Pushing experimental/staging commits (including unapproved Phase 2.1 doc updates or future editorial batches) directly to `candidate` **immediately rebuilds and publishes** the live site `https://vuphuc1996.github.io/Toeic/`.
2. **Zero QA Gate Before Deploy:** `pages build and deployment` runs dynamically **in parallel** with `TOEIC Dictionary QA` (proven by `0d311b8f`: Run #1 **failed**, Run #1142 **deployed anyway**).
3. **Default Branch Drift:** `default_branch` is set to `candidate` (`96` commits ahead of `main`, `main` frozen at `2026-12-11` / `v2.96.6`).

### Recommended Options for Owner Decision (NOT Auto-Implemented)
- **Option A (Recommended for clean release separation):** Switch GitHub Pages to a dedicated **GitHub Actions deploy workflow** (or `production`/`main` branch after promoting `candidate` safely) gated by `needs: qa` so failed QA never publishes and `candidate` stays staging-only.
- **Option B (Short-term minimum change if keeping `candidate` live):** Keep `candidate` as-is intentionally, clearly document that `candidate === live Pages`, and only push reviewed commits (or move work-in-progress onto feature branches + PRs targeting `candidate` before merging).
- **Important Gate for Phase 2.1:** Per Section B3 & H6, **do NOT commit or push** the Phase 2.1 documentation updates to `candidate` until the owner confirms whether triggering another automatic public Pages build/deployment is acceptable.
