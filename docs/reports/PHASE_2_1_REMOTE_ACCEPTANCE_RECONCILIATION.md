# PHASE 2.1 — REMOTE ACCEPTANCE RECONCILIATION REPORT

- **Audit Date:** `2026-12-21T06:38:39+00:00`
- **Repository:** `vuphuc1996/Toeic` (public, `default_branch: candidate`, `has_pages: true`)
- **Local Workspace Git:** `/app/applet` has **no `.git` directory** (`HAS_GIT=false`). Therefore no local Git commands were claimed; remote state was verified **directly read-only** via GitHub REST API (`api.github.com`), `raw.githubusercontent.com`, and live HTTP checks against `https://vuphuc1996.github.io/Toeic/`.

---

## 1. Verified Remote Heads & Branch Divergence

| Branch | Verified Remote SHA | Commit Date (UTC) | Latest Message | Relation |
| :--- | :--- | :--- | :--- | :--- |
| `candidate` *(default branch)* | `91e324de9a4cb4a6122cffd483e224d402aad201` | `2026-12-21T04:59:26Z` | `feat(grammar): add detailed rule and explanations for compound prepositions` | **Ahead `96`, behind `0`** vs `main` |
| `main` *(protected)* | `8c8ade38fab21a0177edc585afb24e12e83adcb0` | `2026-12-11T02:30:16Z` | `Fix missing app imports and Robot Buddy insights opt-out` | Untouched (`sw.js`: `const VERSION = '2.96.6';`) |

Other remote branches observed: `audit/confirmed-grammar-remap-2026-12-19` (`7e779338`), `backup/candidate-before-live-data-cutover-20261212` (`b9861960`), `backup/candidate-before-mega6-20261213` (`aef96a74`).

---

## 2. Commit Lineage & GitHub Actions Runs (Verified Directly via GitHub API)

| Phase | Commit SHA | Parent SHA | QA Workflow Run (`TOEIC Dictionary QA`) | Pages Run (`pages build and deployment`) |
| :--- | :--- | :--- | :--- | :--- |
| P0–P2 Remediation | `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` | `44e8b719...` | Run #1 (`50464428642`) — **failure** (`bun.lock`) | Run #1142 (`50464427297`) — **success** *(deployed despite QA fail!)* |
| `bun.lock` CI Repair | `b34dc49e8766876df202052e882e5b21ab44af2e` | `0d311b8f...` | Run #2 (`50722538042`) — **success** | Run #1143 (`50722536901`) — **success** |
| Phase 1 Docs & Read-Only Audit | `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` | `b34dc49e...` | Run #3 (`50725608804`) — **success** | Run #1144 (`50725607146`) — **success** |
| **Phase 1.1 & Phase 2 Pilot** | **`91e324de9a4cb4a6122cffd483e224d402aad201`** | `21d9ef53...` | **Run #4 (`50731864828`) — `success`** (`14/14` steps) | **Run #1145 (`50731863684`) — `success`** (`build`/`deploy`/`report-build-status`) |

### Verified Steps — QA Run #4 (`50731864828`, `2026-12-21T04:59:29Z → 05:03:58Z`)
`Set up job`, `Checkout repository`, `Setup Node.js`, `Setup Bun`, `Install dependencies from bun.lock`, `Install Playwright Chromium & system deps`, `Verify protected data & audio baselines`, `Syntax check (static app, no bundler artifact)`, `Static lint check`, `Run full QA suite`, and post/complete steps — **ALL `success`**.

---

## 3. Diff `21d9ef53 → 91e324d` & Local ↔ Remote Byte Comparison

GitHub `compare/21d9ef53...91e324d` reports `1` commit and `32` changed files: **`13` non-PNG files** + **`19` refreshed `qa/screenshots/*.png`**.

**All `13/13` non-PNG files in `/app/applet` matched remote `91e324d` byte-for-byte (`SHA-256` identical) BEFORE Phase 2.1 doc edits:**

| File | Remote Status in `91e324d` | Diff (`+/-`) | Bytes (Local = Remote) | Correction Needed |
| :--- | :--- | ---: | ---: | :--- |
| `assets/js/modules/grammar-overrides.js` | `modified` | `+293/-0` | `178,152` | **DO NOT EDIT** (live pilot; verified identical) |
| `qa/test_grammar_shuffle_explanations.mjs` | `modified` | `+132/-0` | `14,327` | **DO NOT EDIT** (note `prompt` gap in review) |
| `docs/PROJECT_STATUS.md` | `modified` | `+32/-23` | `5,407` | Remove `LOCAL_ONLY`/`Run #4 NOT_RUN` |
| `docs/reports/AUDIT_REGISTER.md` | `modified` | `+33/-29` | `6,578` | Update to `91e324d`, Run #4, Pages #1145 |
| `docs/reports/DECISION_LOG.md` | `modified` | `+15/-6` | `6,836` | Update `DEC-009` status + note Pages risk |
| `docs/reports/CHANGE_MANIFEST.json` | `modified` | `+117/-50` | `7,853` | Fix `DATA_DEVELOPMENT_ROADMAP.md` (`modified`, not `created`), add `91e324d`, Run #4, Pages #1145 |
| `docs/reports/FINAL_ACCEPTANCE_AUDIT.md` | `modified` | `+40/-52` | `5,896` | Update to `91e324d`, Run #4, Pages #1145 |
| `docs/reports/FINAL_ACCEPTANCE_ISSUES.json` | `modified` | `+120/-64` | `15,475` | Update pilot issues to `PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF` |
| `docs/reports/PHASE_1_1_DOCUMENTATION_RECONCILIATION.md` | **`added`** | `+44/-0` | `4,399` | Append reconciliation banner (preserve Phase 1.1 text) |
| `docs/reports/GRAM002_PILOT_REMEDIATION_REPORT.md` | **`added`** | `+77/-0` | `9,185` | Update status to `PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF` |
| `docs/reports/GRAM002_PILOT_REMEDIATION.json` | **`added`** | `+1088/-0` | `73,663` | Update header status (preserve 20 `items` snapshot) |
| `docs/reports/DATA_DEVELOPMENT_ROADMAP.md` | **`modified`** *(NOT added!)* | `+65/-16` | `6,703` | **Misclassification caught:** existed at `21d9ef53` (`# LỘ TRÌNH PHÁT TRIỂN DỮ LIỆU...`) and was overwritten in `91e324d` |
| `qa/REPORT_LATEST.md` | `modified` | `+24/-28` | `4,133` | Update metadata block to `91e324d`, Run #4, Pages #1145 |

> **Protected Baselines (Local & Remote Identical):** `data/**` (`89` files) = `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`, `assets/listening/**` (`13` files) = `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`, `data/grammar/lessons.json` = `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d`.

---

## 4. Separation of Verification Tracks

| Track | Status at `91e324d` | Evidence |
| :--- | :--- | :--- |
| Local automated suite | **PASS** (prior Phase 2 run) | `build`, `lint`, `qa` (`28/28` + `13/13` `.mjs`) |
| GitHub Actions CI (`Run #4`) | **PASS** (`50731864828`) | `14/14` steps `success` on `candidate` |
| GitHub Pages deploy (`Run #1145`) | **LIVE (`91e324d`)** (`50731863684`) | SHA-256 live match on `https://vuphuc1996.github.io/Toeic/` |
| Owner editorial sign-off (20 pilot Qs) | **PENDING** | `PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF` |
| `MOB-001` real-device testing (5 checks) | **`NOT_TESTED`** | iOS Safari, Android Chrome, VoiceOver/TalkBack, hardware TTS, live Speaking mic |
