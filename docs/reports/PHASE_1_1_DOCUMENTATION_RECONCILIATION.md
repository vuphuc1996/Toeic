# PHASE 1.1 — DOCUMENTATION RECONCILIATION REPORT

- **Date:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`main` protected ref: `8c8ade38fab21a0177edc585afb24e12e83adcb0`)
- **Environment Limitation:** Local `/app/applet` contains **no `.git` directory and no GitHub API credentials**. All GitHub commit SHAs and Actions run statuses below are reconciled against the verified external baseline reference supplied by the project owner; raw GitHub Actions Run #3 step logs could not be fetched directly inside `/app/applet`, and current local edits have **not** been committed, pushed, or executed on GitHub Actions Run #4.

---

## 1. Reconciled Commit Lineage & CI Runs

| # | Commit SHA | Parent SHA | Responsibility | GitHub Actions Run |
| ---: | :--- | :--- | :--- | :--- |
| 1 | `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` | `44e8b719...` | P0–P2 remediation, `qa/lint.mjs`, `.github/workflows/qa.yml`, SW `r19` | Run #1 failed at `bun install --frozen-lockfile` due to stale `bun.lock` |
| 2 | `b34dc49e8766876df202052e882e5b21ab44af2e` | `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` | `bun.lock` sync repair (`playwright@1.66.1`, Express removed, `--frozen-lockfile` preserved) | **Run #2 (`50722538042`) — SUCCESS** |
| 3 | `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` | `b34dc49e8766876df202052e882e5b21ab44af2e` | Phase 1 documentation reconciliation & read-only content audit (`GRAM-002`, `DATA-001..004`) | **Run #3 (`50725608804`) — SUCCESS** ([Run #3](https://github.com/vuphuc1996/Toeic/actions/runs/50725608804)) |
| Local | *Uncommitted* | `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` | Phase 1.1 documentation reconciliation + Phase 2 `GRAM-002` 20-item pilot + expanded shuffle QA test + roadmap | **Run #4 — `NOT_RUN`** (awaiting owner push to `candidate`) |

---

## 2. Discrepancies Corrected from Phase 1 (`manifestVersion 1.2 → 1.3`)

1. **Latest CI run reference updated:** `Run #2 (50722538042)` → **`Run #3 (50725608804)`** on `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` (keeping Run #2 recorded under `b34dc49e8766876df202052e882e5b21ab44af2e`).
2. **Created vs modified file classification fixed:** `docs/reports/FINAL_ACCEPTANCE_AUDIT.md` already existed before Phase 1 and was **modified**, NOT newly created. `CHANGE_MANIFEST.json` now separates `phase1Files.modified` (6 files) from `phase1Files.created` (3 files) and lists `phase1_1AndPhase2LocalFiles` explicitly.
3. **Three-axis issue status model:** `docs/reports/FINAL_ACCEPTANCE_ISSUES.json` (`schemaVersion: "1.1"`) now splits every issue into:
   - `issueOrDecisionStatus`
   - `verificationStatus`
   - `completionStatus`
4. **`MOB-001` explicit 5-check real-device matrix:** All 5 checks are explicitly recorded as `"NOT_TESTED"`:
   - `iosSafariRealDevice`: `NOT_TESTED`
   - `androidChromeRealDevice`: `NOT_TESTED`
   - `voiceOverAndTalkBack`: `NOT_TESTED`
   - `hardwareTtsVoices`: `NOT_TESTED`
   - `liveSpeakingMicrophone`: `NOT_TESTED`
   *(P0–P2 is explicitly marked `AUTOMATED_CI_PASSED_PARTIAL_PENDING_MOB001`, NOT 100% end-to-end complete.)*
5. **Phase 1 read-only evidence preserved untouched:** `docs/reports/GRAM002_EDITORIAL_REVIEW.json` (original 523-item inventory) and `docs/reports/DATA_BACKLOG_REVIEW.json` (`DATA-001..004`) were **not** overwritten or altered.
6. **Runtime change transparency:** Added `DEC-009` explaining why the 20 Phase 2 pilot explanations live in `assets/js/modules/grammar-overrides.js` rather than `data/grammar/lessons.json`.

---

## 3. Files Touched in Phase 1.1 & Phase 2 (Local Workspace)

- **Modified (9):** `assets/js/modules/grammar-overrides.js`, `qa/test_grammar_shuffle_explanations.mjs`, `docs/PROJECT_STATUS.md`, `docs/reports/AUDIT_REGISTER.md`, `docs/reports/DECISION_LOG.md`, `docs/reports/CHANGE_MANIFEST.json`, `docs/reports/FINAL_ACCEPTANCE_AUDIT.md`, `docs/reports/FINAL_ACCEPTANCE_ISSUES.json`, `qa/REPORT_LATEST.md`.
- **Created (4):** `docs/reports/PHASE_1_1_DOCUMENTATION_RECONCILIATION.md`, `docs/reports/GRAM002_PILOT_REMEDIATION_REPORT.md`, `docs/reports/GRAM002_PILOT_REMEDIATION.json`, `docs/reports/DATA_DEVELOPMENT_ROADMAP.md`.
- **Preserved Untouched:** `data/**` (`89` files), `assets/listening/**` (`13` files), `data/manifest.json`, `sw.js` (`r19`), `package.json`, `bun.lock`, `.github/workflows/qa.yml`, `GRAM002_EDITORIAL_REVIEW.json`, `DATA_BACKLOG_REVIEW.json`.

---

## Phase 2.1 Remote Reconciliation Update (`2026-12-21T06:38:39+00:00`)
- Phase 1.1 & Phase 2 changes above were **subsequently pushed** to `candidate` at commit **`91e324de9a4cb4a6122cffd483e224d402aad201`**, verified by **QA Run #4 (`50731864828`) — `success` (`14/14` steps)** and **Pages Run #1145 (`50731863684`) — `success`** (`https://vuphuc1996.github.io/Toeic/`).
- **Correction:** `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` was **`modified` (`+65/-16`)** in `91e324d` (it already existed at `21d9ef53`), NOT newly created.
- See `docs/reports/PHASE_2_1_REMOTE_ACCEPTANCE_RECONCILIATION.md` and `docs/reports/GITHUB_PAGES_DEPLOYMENT_AUDIT.md`.
