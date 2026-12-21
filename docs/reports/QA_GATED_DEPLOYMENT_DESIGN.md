# QA-GATED GITHUB PAGES DEPLOYMENT DESIGN (Proposal — Not Yet Implemented)

- **Date:** `2026-12-21T07:00:57+00:00`
- **Target Branch:** `candidate` (`main` untouched, default branch unchanged)
- **Live URL:** `https://vuphuc1996.github.io/Toeic/`
- **Core Requirement:** Switching GitHub Pages **Source** in Settings from **"Deploy from a branch (`candidate` / `/`)"** to **"GitHub Actions"** — adding `needs: qa` alone without changing Pages Source does **NOT** stop the dynamic Jekyll workflow!

---

## 1. Architecture Overview (Single Workflow, Two Strictly Ordered Jobs)

```
push / workflow_dispatch (candidate) OR pull_request (candidate)
   │
   ▼
[Job 1: qa]  (permissions: contents: read)
   ├─ concurrency: qa-${{ github.ref }} (cancel-in-progress: true for PRs/older pushes)
   ├─ Checkout exact SHA (${{ github.sha }})
   ├─ Setup Node.js 22 + Bun + bun install --frozen-lockfile
   ├─ Install Playwright Chromium
   ├─ Verify protected data/** (89 files) & assets/listening/** (13 files) SHA-256
   ├─ npm run build (syntax) + npm run lint + npm run qa
   ├─ Upload QA evidence artifact (qa/REPORT_LATEST.md, retention 30 days, if: always())
   └─ IF push to refs/heads/candidate OR workflow_dispatch on refs/heads/candidate:
        ├─ Stage ONLY runtime static files into _site/ (allowlist + empty .nojekyll)
        │    • index.html
        │    • sw.js
        │    • manifest.webmanifest
        │    • assets/   (css/, icons/, js/, listening/)
        │    • data/     (89 files)
        ├─ Record _site/.deployed-sha (optional traceability) — NEVER alter data/** or sw.js
        └─ actions/upload-pages-artifact@v3 (path: _site, retention: 30 days)
   │
   ▼  (needs: qa  AND  strict `if` gate!)
[Job 2: deploy]  (environment: github-pages)
   ├─ concurrency: group: pages-deploy, cancel-in-progress: false  <-- NEVER cancel mid-deploy!
   ├─ permissions: pages: write, id-token: write, contents: read
   ├─ if: >-
   │    success() &&
   │    github.ref == 'refs/heads/candidate' &&
   │    (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
   └─ actions/deploy-pages@v4  (deploys the EXACT artifact uploaded by Job 1 for ${{ github.sha }}!)
```

### Why This Design Guarantees Every Safety Requirement
1. **QA PASS is mandatory:** `needs: qa` + `success()` means `failure`, `cancelled`, or `skipped` in Job 1 **physically prevents Job 2 from starting**.
2. **Pull requests & other branches can NEVER deploy:** `github.event_name != 'pull_request'` AND `github.ref == 'refs/heads/candidate'` block PRs and feature branches at both workflow level AND GitHub Environment branch policy level.
3. **Exact tested SHA deployed:** Job 2 does **not** re-checkout `HEAD` of `candidate`; it deploys the **exact immutable `github-pages` artifact** produced and passed inside Job 1 for `${{ github.sha }}`.
4. **No overlapping deployments:** Separate job-level concurrency group `pages-deploy` with **`cancel-in-progress: false`** serializes deployments cleanly without aborting an active rollout.
5. **Clean minimal static bundle (zero leakage):** Verified `0` runtime references to `docs/`, `qa/`, `server.mjs`, `package.json`, or `bun.lock`. Adding `_site/.nojekyll` skips Jekyll entirely and avoids unexpected exclusions/rewrites.
6. **Full traceability & rollback readiness:**
   - Every successful run retains `qa-report-<sha>` (30 days) + immutable `github-pages` artifact (tied to the exact commit SHA).
   - **Recommended Rollback Workflow (optional separate manual-only `rollback-pages.yml` OR `workflow_dispatch` parameter `target_ref`):** Owner specifies a known-good previous `candidate` SHA (e.g., `4025623`), checks out that exact SHA, runs the exact same QA + protected-hash verification (or fast re-deploy from a saved verified artifact), and deploys to `github-pages`.

---

## 2. Draft Target YAML Structure (`.github/workflows/qa.yml` — DO NOT APPLY YET)

```yaml
name: TOEIC Dictionary QA & Pages Deploy

on:
  push:
    branches:
      - candidate
  pull_request:
    branches:
      - candidate
  workflow_dispatch:

permissions:
  contents: read

jobs:
  qa:
    name: Syntax, Lint & Playwright QA
    runs-on: ubuntu-latest
    timeout-minutes: 25
    concurrency:
      group: qa-${{ github.workflow }}-${{ github.ref }}
      cancel-in-progress: true
    steps:
      - name: Checkout exact commit
        uses: actions/checkout@v4
        with:
          ref: ${{ github.sha }}
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'
      - name: Setup Bun
        uses: oven-sh/setup-bun@v2
      - name: Install dependencies from bun.lock
        run: bun install --frozen-lockfile
      - name: Install Playwright Chromium & system deps
        run: bunx playwright install --with-deps chromium
      - name: Verify protected data & audio baselines
        run: |
          DATA_COUNT=$(find data -type f | wc -l)
          DATA_SHA=$(find data -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | awk '{print $1}')
          AUDIO_COUNT=$(find assets/listening -type f | wc -l)
          AUDIO_SHA=$(find assets/listening -type f | LC_ALL=C sort | xargs -r sha256sum | sha256sum | awk '{print $1}')
          test "$DATA_COUNT" -eq 89
          test "$DATA_SHA" = "3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2"
          test "$AUDIO_COUNT" -eq 13
          test "$AUDIO_SHA" = "e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1"
      - name: Syntax check (static app, no bundler artifact)
        run: npm run build
      - name: Static lint check
        run: npm run lint
      - name: Run full QA suite
        run: npm run qa
      - name: Upload QA report artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: qa-report-${{ github.sha }}
          path: qa/REPORT_LATEST.md
          retention-days: 30
      - name: Stage static Pages bundle (candidate push/dispatch only)
        if: >-
          github.ref == 'refs/heads/candidate' &&
          (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
        run: |
          rm -rf _site && mkdir -p _site
          cp index.html sw.js manifest.webmanifest _site/
          cp -r assets data _site/
          touch _site/.nojekyll
          echo "${{ github.sha }}" > _site/build-sha.txt
      - name: Upload GitHub Pages artifact
        if: >-
          github.ref == 'refs/heads/candidate' &&
          (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
        uses: actions/upload-pages-artifact@v3
        with:
          path: _site
          retention-days: 30

  deploy:
    name: Deploy Verified Build to GitHub Pages
    needs: qa
    if: >-
      needs.qa.result == 'success' &&
      github.ref == 'refs/heads/candidate' &&
      (github.event_name == 'push' || github.event_name == 'workflow_dispatch')
    runs-on: ubuntu-latest
    timeout-minutes: 10
    concurrency:
      group: pages-deploy
      cancel-in-progress: false
    permissions:
      contents: read
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy artifact to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### Key Subtle Design Guards
- **Watch out for `cancel-in-progress: true` on `qa`:** If commit A finishes `qa` and starts `deploy`, and commit B is pushed right then, commit B cancels commit A's **newer** queued `qa` only if still running — commit A's **`deploy`** is protected inside its own `pages-deploy` group with `cancel-in-progress: false`!
- **Note on `build-sha.txt`:** Optional 41-byte file placed strictly inside `_site/` (NOT inside `data/` or repo root), allowing instant `curl https://vuphuc1996.github.io/Toeic/build-sha.txt` verification of the exact deployed SHA! (Do NOT touch `sw.js` unless you also want it cached; keeping it uncached makes live SHA verification effortless.)
- **Keep `github-pages` artifact vs `build-sha.txt` safe with `qa.yml` hash check:** Protected `data/**` and `assets/listening/**` are hashed **before** staging and copied untouched — zero impact on `data/manifest.json` or `sw.js`.
- **Single file change required on repo:** Only **`.github/workflows/qa.yml`**! Zero changes to `data/**`, `assets/**`, `sw.js`, `index.html`, `package.json`, `bun.lock`, or `main`!
- **Optional follow-up (separate PR):** Disable orphaned workflow `Validate UI and Unified Design` (id `446358282`) in GitHub Actions UI.

---

## 3. How to Prove QA FAIL Cannot Deploy (Acceptance Proof Test Plan)

After migration, execute a controlled test on a **temporary test branch** OR a harmless **test PR targeting `candidate`** (NOT breaking live `candidate`!):
1. **PR Negative Test (Zero Production Risk):** Open a PR targeting `candidate` with a deliberate lint/test failure → verify `qa` fails AND `deploy` is **`skipped`**, live `build-sha.txt` unchanged.
2. **PR Positive Test:** Fix the PR branch → verify `qa` passes AND `deploy` is still **`skipped`** (because `github.event_name == 'pull_request'`).
3. **Optional `candidate` Dry-Run Proof (requires owner approval):** Use a `workflow_dispatch` boolean input `force_fail_qa` (removed after proof) on `candidate` → confirm `qa` fails and `deploy` is **`skipped`**, `deployments` API shows **NO new deployment** created!
4. **Happy-Path Push Proof:** Push a benign docs/workflow commit to `candidate` → confirm `qa` finishes `success` **strictly BEFORE** `deploy` starts, `pages-build-deployment` (dynamic) does **NOT** run at all, and `https://vuphuc1996.github.io/Toeic/build-sha.txt` equals the exact commit SHA.
