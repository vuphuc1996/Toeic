# PROJECT STATUS — TOEIC Dictionary & Workspace

- **Updated:** `2026-12-21T06:38:39+00:00` *(Phase 2.1 remote reconciliation)*
- **Repository:** `vuphuc1996/Toeic` (public, `default_branch: candidate`, `has_pages: true`)
- **Branch:** `candidate` — **`96` commits ahead, `0` behind** `main` (`8c8ade38fab21a0177edc585afb24e12e83adcb0`, untouched at `v2.96.6`)
- **Verified Remote Commit Lineage (`api.github.com`):**
  1. `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` — P0–P2 remediation, `qa/lint.mjs`, `.github/workflows/qa.yml`, SW `r19` (QA Run #1 `50464428642` **failure**; Pages Run #1142 `50464427297` **success**)
  2. `b34dc49e8766876df202052e882e5b21ab44af2e` — `bun.lock` sync repair → **QA Run #2 (`50722538042`) SUCCESS** | Pages Run #1143 (`50722536901`) SUCCESS
  3. `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` — Phase 1 docs & read-only content audit → **QA Run #3 (`50725608804`) SUCCESS** | Pages Run #1144 (`50725607146`) SUCCESS
  4. **`91e324de9a4cb4a6122cffd483e224d402aad201`** — Phase 1.1 docs & Phase 2 `GRAM-002` 20-item pilot (`feat(grammar): add detailed rule and explanations for compound prepositions`) → **QA Run #4 (`50731864828`) SUCCESS (`14/14` steps)** | **Pages Run #1145 (`50731863684`) SUCCESS** (live at `https://vuphuc1996.github.io/Toeic/`)
- **Phase 2.1 Local Docs Status:** `LOCAL_ONLY_HOLD_PENDING_PAGES_GATE_DECISION` (do **not** push to `candidate` until owner approves triggering another automatic public GitHub Pages deployment — see `docs/reports/GITHUB_PAGES_DEPLOYMENT_AUDIT.md`)
- **Local Workspace Git:** `/app/applet` has **no `.git` directory**; remote state was verified directly via GitHub REST API, `raw.githubusercontent.com`, and live HTTP SHA-256 checks.
- **P0–P2 Completion Status:** **AUTOMATED_CI_PASSED — PARTIAL OVERALL** (`MOB-001` real-device matrix remains `NOT_TESTED` across all 5 checks)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r19` (live & local identical)
- **Data Cache Storage:** `toeic-workspace-data-v1` + `localStorage['tw.data.revs.v1']`

---

## 1. Protected Baseline Integrity (Verified Local = Remote = Live Pages)

| Path | File Count | SHA-256 | Status |
| :--- | ---: | :--- | :--- |
| `data/**` | 89 | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **UNCHANGED** |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **UNCHANGED** |
| `data/grammar/lessons.json` | 1 | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` | **UNCHANGED** |

---

## 2. Verification Track Matrix

| Track | Result | Evidence |
| :--- | :--- | :--- |
| Local automated suite (`91e324d` code) | **PASS** (Phase 2 run) | `npm run build` (syntax), `npm run lint` (`0/0`), `npm run qa` (`28/28` + `13/13` `.mjs`) |
| GitHub Actions QA **Run #4** (`50731864828`) | **PASS** (`14/14` steps) | Verified directly on `91e324d` (`candidate`) |
| GitHub Pages deploy **Run #1145** (`50731863684`) | **LIVE (`91e324d`)** | `https://vuphuc1996.github.io/Toeic/` byte-matches `91e324d` (risk: `candidate` deploys ungated!) |
| Pilot `GRAM-002` (20 Qs) editorial review | **AI Review Done — Pending Owner** | `PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF` (`15` approved by AI, `4` minor wording, `1` stem review) |
| Manual real-device testing (`MOB-001`) | **`NOT_TESTED` (0/5)** | iOS Safari, Android Chrome, VoiceOver/TalkBack, hardware TTS, live Speaking mic |

---

## 3. Open Items & Backlog Summary

- **`MOB-001` (P1 Real-Device Gate):** `NOT_TESTED` on all 5 required checks.
- **Release Governance Risk (NEW in Phase 2.1):** `candidate` is the **live public GitHub Pages source** (`/` root, dynamic Jekyll workflow, NOT gated on QA pass — proven by `0d311b8f` deploying despite Run #1 failure). See `docs/reports/GITHUB_PAGES_DEPLOYMENT_AUDIT.md`.
- **`GRAM-002`:** Pilot 20 Qs live at `91e324d` (`PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF`); **`503` generic fallback questions remain** (planned in 10 batches — see `docs/reports/GRAM002_BATCH_ROADMAP.md`). Note technical test/artifact gap on `prompt`-keyed items `#2` & `#3` and sibling stem `parts-of-speech-ex-2`.
- **`DATA-001..004`:** Read-only roadmap only — zero data edits applied (`docs/reports/DATA_DEVELOPMENT_ROADMAP.md`).
- **Pending Product Decisions:** `DEC-001` (`A11Y-001`), `DEC-003` (backup replace/merge), `DEC-004` (unlinked `learning-path/*.json`), `DEC-005` (duplicate headwords / 7 ID mismatches), `DEC-006` (TTS vs real audio), `DEC-009` (`grammar-overrides.js` vs `lessons.json`), `DEC-010` (separate Pages deployment from `candidate`).
