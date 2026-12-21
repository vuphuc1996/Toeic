# PHASE 2.2 — GITHUB PAGES DEPLOYMENT SAFETY AUDIT (READ-ONLY)

- **Audit Date:** `2026-12-21T07:00:57+00:00`
- **Repository:** `vuphuc1996/Toeic` (`private: false`, `default_branch: candidate`, `has_pages: true`)
- **Mode:** **STRICT READ-ONLY.** No repository source, workflow, `data/**`, `assets/**`, `sw.js`, GitHub Settings, or deployment was modified.
- **Note:** `/app/applet` contains no `.git` directory (`HAS_GIT=false`); remote state was inspected directly via public GitHub REST API (`api.github.com`), `raw.githubusercontent.com`, and live HTTP SHA-256 checks against `https://vuphuc1996.github.io/Toeic/`.

---

## 1. Verified Baseline State (`api.github.com` & Live HTTP)

| Item | Verified Value | Status |
| :--- | :--- | :--- |
| `candidate` HEAD | `40256237a7e9da1c1561332cd1c181c3d5bc156e` (`2026-12-21T06:51:33Z`, `"docs: update project status and audit reports for Phase 2.1"`) | **VERIFIED** |
| `main` HEAD | `8c8ade38fab21a0177edc585afb24e12e83adcb0` (`2026-12-11T02:30:16Z`) — untouched | **VERIFIED** |
| `main...candidate` | `ahead_by: 97`, `behind_by: 0`, `status: "ahead"` | **VERIFIED** |
| Branch protection | `candidate`: **`false`** \| `main`: **`false`** | **VERIFIED** |
| `.github/workflows/` on `candidate` | Only **`qa.yml`** (`1,823` bytes, SHA-256 identical local = remote `4025623`) | **VERIFIED** |
| Active workflows in GitHub registry | 1) `TOEIC Dictionary QA` (`.github/workflows/qa.yml`, id `460174480`, active)<br>2) `Validate UI and Unified Design` (`.github/workflows/uiux-regression.yml`, id `446358282`, active — **orphaned record; file absent on `candidate`**)<br>3) `pages-build-deployment` (`dynamic/pages/pages-build-deployment`, id `408839896`, active) | **VERIFIED** |
| `GET /repos/.../pages` | HTTP `404` unauthenticated (requires auth/admin token) | **NOT_VERIFIED_VIA_PAGES_API** |
| Publishing source (empirical) | Branch **`candidate`**, root folder **`/`**, dynamic Jekyll (`ghcr.io/actions/jekyll-build-pages:v1.0.13`) — all `10/10` recent deployments have `ref: "candidate"` | **VERIFIED_EMPIRICALLY** |
| Environment `github-pages` | `protection_rules: [{ type: "branch_policy" }]` (NO `required_reviewers`, NO `wait_timer`); `deployment_branch_policy: { protected_branches: false, custom_branch_policies: true }` | **VERIFIED** |
| Allowed branches in `github-pages` policy | **`4` branches:** `candidate`, `candidate-uiux` *(stale)*, `candidate-uiux-unified-design` *(stale)*, **`main`** | **VERIFIED** |
| Live website URL | `https://vuphuc1996.github.io/Toeic/` (Deployment `8719652642`, `state: success` at `2026-12-21T06:55:30Z`) | **VERIFIED** |
| Live assets byte match | `index.html`, `sw.js` (`toeic-workspace-shell-v2.96.18-r19`), `grammar-overrides.js` — all HTTP `200`, `last-modified: Mon, 21 Dec 2026 06:55:24 GMT`, `cache-control: max-age=600`, **SHA-256 = local** | **VERIFIED** |

---

## 2. Protected Data Baselines (Verified Unchanged)

| Path | Count | SHA-256 | Match Expected |
| :--- | ---: | :--- | :---: |
| `data/**` | `89` | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **YES** |
| `assets/listening/**` | `13` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **YES** |
| `data/grammar/lessons.json` | `1` | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` | **YES** |

---

## 3. Forensic Proof: QA and Pages Run Completely Independently

### Case A — Failed QA Still Deployed Publicly (`0d311b8f`, `2026-12-19`)
| Run | Event | Started (UTC) | Finished (UTC) | Result | Key Detail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| QA **Run #1** (`50464428642`) | `push` | `08:18:08Z` | `08:18:28Z` | **`failure`** | Step 5: `Install dependencies from bun.lock = failure` |
| Pages **Run #1142** (`50464427297`) | `dynamic` | `08:18:07Z` | `08:23:22Z` | **`success`** | Deployment `8684068303` hit **`state: success` at `08:23:21Z`** (~4m53s **AFTER** QA failed!) and stayed active until `2026-12-21T03:43:15Z` (**~43h20m**). |

### Case B — Live Site Updated BEFORE QA Even Finished (`40256237`, `2026-12-21`)
| Run | Event | Started (UTC) | Finished (UTC) | Result | Key Detail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Pages **Run #1146** (`50746339416`) | `dynamic` | `06:51:35Z` | `06:55:30Z` | **`success`** | Deployment `8719652642` (`success` at `06:55:30Z`; live assets stamped `06:55:24 GMT`) |
| QA **Run #5** (`50746341094`) | `push` | `06:51:36Z` | **`06:56:01Z`** | **`success`** (`14/14` steps) | **Finished 31 seconds AFTER the commit was already live publicly!** |

---

## 4. Audit of `.github/workflows/qa.yml` & Release Risks

### Current `qa.yml` Capabilities & Gaps
- **Triggers:** `push` (`candidate`), `pull_request` (`candidate`), `workflow_dispatch`.
- **Permissions:** `contents: read` only (missing `pages: write`, `id-token: write` for Actions-based Pages deploy).
- **Concurrency:** `group: qa-${{ github.workflow }}-${{ github.ref }}` with **`cancel-in-progress: true`** — safe for QA alone, **unsafe if shared with a deploy job** (could interrupt deployment mid-flight).
- **Artifacts:** **None** (`actions/upload-artifact` and `actions/upload-pages-artifact` are absent; no traceable build/QA artifact stored).
- **Deployment coupling:** **None** — no `deploy` job, and GitHub's dynamic Jekyll workflow ignores `qa.yml` completely.

### Concrete Risks Identified
1. **P0 — Ungated Public Deployment (`REL-001`):** Every push to `candidate` triggers dynamic Pages publishing immediately in parallel with QA. Broken commits (`0d311b8f`) go live even when QA fails.
2. **P1 — Unintended Files Published via Jekyll `/` Root:** Dynamic Jekyll deploys root directory content (subject to default excludes), rather than an explicit allowlisted static app bundle (`index.html`, `sw.js`, `manifest.webmanifest`, `assets/`, `data/`).
3. **P1 — Zero Branch Protection on `candidate` & `main`:** Both branches have `protected: false`.
4. **P1 — Overly Broad `github-pages` Environment Policy:** Allows `candidate`, `main`, `candidate-uiux`, and `candidate-uiux-unified-design` instead of restricting deployment solely to `candidate` during this phase.
5. **P2 — Orphaned Workflow Entry:** `Validate UI and Unified Design` (`.github/workflows/uiux-regression.yml`) remains `active` in GitHub's workflow list although deleted from `.github/workflows/` on `candidate`.
6. **P2 — No Built-in Artifact Rollback:** There is no pinned immutable Pages artifact / release tag or one-click re-deploy workflow (`workflow_dispatch` with `ref`/`sha`) to roll back rapidly without pushing a revert commit.
7. **P2 — Returning-User SW Caching Lag (`sw.js` `r19`):** `sw.js` uses stale-while-revalidate for `.js`/`.css` keyed by `CACHE_VERSION = 'toeic-workspace-shell-v2.96.18-r19'` (`cache-control: max-age=600`). Bumping `sw.js` cache version is NOT required for deployment safety, only when forcing immediate client refresh on breaking runtime releases.

---

## 5. What Is Verified vs Not Verified

- **Verified Directly:** `candidate`/`main` SHAs, `97/0` divergence, `protected: false`, workflow registry + `qa.yml` byte identity, Run #1/#2/#3/#4/#5 & Pages #1142–#1146 timelines, Deployment `8684068303` & `8719652642` states, `github-pages` environment branch policies (`4` branches, no reviewers/wait timer), live HTTP SHA-256 match, protected `data/**` & `assets/listening/**` SHA-256s, zero runtime references to `docs/`, `qa/`, `server.mjs`, `package.json`, `bun.lock`.
- **Not Verified (Requires Owner Admin Auth):** Exact JSON returned by `GET /repos/vuphuc1996/Toeic/pages` (`404` unauthenticated), repository Settings → Pages UI screenshot, and whether any Actions secrets/billing quotas/custom domain settings exist.
- **Not Changed:** Zero edits to code, workflows, data, `sw.js`, docs from earlier phases, or GitHub Settings.
