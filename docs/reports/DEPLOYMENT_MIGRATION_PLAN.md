# DEPLOYMENT MIGRATION PLAN (Zero-Downtime Branch → QA-Gated Actions)

- **Date:** `2026-12-21T07:00:57+00:00`
- **Status:** **PROPOSAL ONLY — AWAITING OWNER APPROVAL.** Do NOT execute any step until owner signs off.
- **Hard Guardrails:** Keep `candidate` as dev + live source, keep `main` frozen (`8c8ade38...`), zero edits to `data/**`, `assets/listening/**`, `grammar-overrides.js`, `sw.js`, or default branch.

---

## 1. Exact Files to Change (Implementation Phase — NOT Done Yet)

- **Only `1` repository file modified:** `.github/workflows/qa.yml` (replace with the QA-gated `qa` + `deploy` workflow from `docs/reports/QA_GATED_DEPLOYMENT_DESIGN.md`).
- **Zero edits to:** `data/**`, `assets/**`, `index.html`, `sw.js`, `manifest.webmanifest`, `server.mjs`, `package.json`, `bun.lock`, `main`.

---

## 2. Exact Actions Owner Must Perform in GitHub Settings (Cannot Be Done via Repo Files or Unauthenticated API)

1. **Settings → Environments → `github-pages` → Deployment branches and tags:**
   - Remove stale/unwanted policies: `candidate-uiux`, `candidate-uiux-unified-design`, and **`main`** (while `main` is frozen).
   - Keep **only `candidate`** allowed so no other branch (even by mistake) can deploy to `github-pages`.
2. **Settings → Pages → Build and deployment → Source:**
   - Change from **"Deploy from a branch"** (`candidate` / `/ (root)`) to **"GitHub Actions"**.
   - **Timing matters:** Perform this **immediately after** Step 2 below so the site keeps serving the existing `4025623` bundle without downtime!
3. **Settings → Branches (Optional Recommended Hardening):**
   - Enable branch protection on `candidate` (require status check `Syntax, Lint & Playwright QA`, block force-push/deletion) and on `main` (block accidental pushes while frozen).
4. **Actions tab (Optional Hygiene):**
   - Disable the orphaned workflow **`Validate UI and Unified Design`** (`.github/workflows/uiux-regression.yml`, id `446358282`).

---

## 3. Safest Zero-Downtime Migration Sequence

| Step | Actor | Action | Live Website Impact |
| :---: | :--- | :--- | :--- |
| **1** | Owner | **Record rollback point:** note current live SHA `40256237a7e9da1c1561332cd1c181c3d5bc156e` and confirm `https://vuphuc1996.github.io/Toeic/` returns HTTP `200` (`sw.js` `r19`). | None (live stays `4025623`) |
| **2** | Engineer (after approval) | Update **`.github/workflows/qa.yml`** on `candidate` with the `qa` + `deploy` workflow (note: **during this one commit**, the old dynamic Jekyll workflow may still run until Step 4 — harmless because `qa.yml` is not runtime code, OR set Step 3 first — see note below!). | **Zero downtime** — `4025623` remains served |
| **3** | Owner | Clean `github-pages` environment branch policies so **only `candidate`** is allowed (remove `main`, `candidate-uiux`, `candidate-uiux-unified-design`). | **Zero downtime** |
| **4** | Owner | Switch **Settings → Pages → Source** from `Deploy from a branch` → **`GitHub Actions`**. *(GitHub Pages continues serving the last successful published deployment until the first Actions `deploy-pages` replaces it atomically!)* | **Zero downtime** — atomic cutover |
| **5** | Owner / Engineer | Trigger **`workflow_dispatch`** on `candidate` (tab Actions → `TOEIC Dictionary QA & Pages Deploy` → Run workflow). Wait for `qa` (`~4.5m`) → `deploy` (`~30s`). | Atomic swap to exact QA-verified artifact |
| **6** | Verify | Confirm: (a) NO new `pages-build-deployment` dynamic run fired; (b) `qa` finished `success` strictly BEFORE `deploy` started; (c) `https://vuphuc1996.github.io/Toeic/` returns HTTP `200`, `index.html`/`sw.js`/`grammar-overrides.js` match SHA-256, and `build-sha.txt` equals HEAD SHA; (d) `data/**` & `assets/listening/**` baselines unchanged. | Verified live |
| **7** | Negative Proof | Run the PR negative test (and optional `force_fail_qa` dispatch test) described in `QA_GATED_DEPLOYMENT_DESIGN.md` §3 to prove **`qa` FAIL → `deploy` `skipped`**. | **Zero impact** on live site |

> **Alternative ultra-clean order for Steps 2–4:** If you want **zero** extra Jekyll build on Step 2, switch **Pages → Source → GitHub Actions** (Step 4) **FIRST** (GitHub keeps serving the last deployed site `4025623`!), then push the updated `qa.yml` (Step 2) so the very first push runs **only** the new QA-gated workflow! *(Verify in GitHub UI during Step 4 that switching Source does not unpublish the existing site — GitHub Pages retains the current live deployment until replaced by a successful `deploy-pages` run.)*

---

## 4. Rollback Plan

### Scenario A — Rollback Migration Back to Branch Publishing (< 2 minutes)
1. In **Settings → Pages → Source**, switch back from **"GitHub Actions"** → **"Deploy from a branch"** (`candidate` / `/ (root)`).
2. Restore `qa.yml` to its pre-migration SHA (`40256237`).
3. Website resumes serving the latest `candidate` commit immediately without data loss.

### Scenario B — Rollback a Bad Runtime Release After Migration (< 5 minutes)
1. Identify the last known-good `candidate` commit SHA from **Actions → Deployments** (e.g., `40256237a7e9da1c1561332cd1c181c3d5bc156e`).
2. Either:
   - **Fastest:** Run `git revert <bad_sha>` on `candidate` and push → `qa` verifies the revert and `deploy` publishes atomically; OR
   - **From artifact:** Re-run `actions/deploy-pages` on the previous green workflow run (while within the 30-day artifact retention window).
3. Remind returning PWA users: because `sw.js` uses stale-while-revalidate on `.js`/`.css`, a revert with bumped `CACHE_VERSION` forces immediate refresh if a broken JS asset was cached.

---

## 5. Risk of Website Downtime or Losing Current Version

- **Switching Pages Source to GitHub Actions:** **Low risk (no intentional downtime)** — GitHub Pages serves the previously published deployment atomically until a new `deploy-pages` succeeds. If `qa` fails or `deploy` fails, the **previous live deployment stays up untouched**.
- **Risk to watch:** If `github-pages` environment branch policy were accidentally emptied (removing `candidate` too), deploys would be blocked until `candidate` is re-added — still **does not delete** the existing live site, only blocks updates.
- **Data loss risk:** **Zero** — `data/**` (`89` files), `assets/listening/**` (`13` files), `main` (`8c8ade38...`), and learner IndexedDB/localStorage data are completely untouched.

---

## 6. Acceptance Criteria (Phase 2.2 Implementation Gate)

- [ ] `candidate` remains both dev & live branch; `main` untouched (`8c8ade38...`).
- [ ] `pages-build-deployment` (dynamic) no longer triggers on push to `candidate`.
- [ ] `github-pages` environment restricts deployment to **`candidate` only**.
- [ ] Every push to `candidate` runs `qa` → only deploys on `needs.qa.result == 'success'`.
- [ ] Controlled negative test proves **`qa` FAIL → `deploy` `skipped`** (no new deployment created).
- [ ] PR targeting `candidate` runs `qa` → `deploy` always **`skipped`**.
- [ ] Live `build-sha.txt` matches exact SHA verified by `qa`.
- [ ] Protected `data/**` (`3fcb0261...`) & `assets/listening/**` (`e332389d...`) SHA-256 unchanged.
