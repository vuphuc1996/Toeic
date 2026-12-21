# PROJECT STATUS — TOEIC Dictionary & Workspace

- **Updated:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `candidate` (`main` untouched — protected reference `8c8ade38fab21a0177edc585afb24e12e83adcb0`)
- **External Baseline Commits (GitHub reference; no `.git` inside `/app/applet`):**
  1. `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` — P0–P2 remediation, `qa/lint.mjs`, `.github/workflows/qa.yml`, SW `r19`
  2. `b34dc49e8766876df202052e882e5b21ab44af2e` — `bun.lock` sync repair (`playwright@1.66.1`, Express removed, `--frozen-lockfile` preserved) → **Run #2 (`50722538042`) SUCCESS**
  3. `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` — Phase 1 documentation reconciliation & read-only content audit → **Run #3 (`50725608804`) SUCCESS** (`https://github.com/vuphuc1996/Toeic/actions/runs/50725608804`)
- **Local Phase 1.1 & Phase 2 Changes Status:** `LOCAL_ONLY_NOT_COMMITTED_OR_PUSHED` (no `.git`/GitHub API access inside `/app/applet`; awaiting owner sync to `candidate` & CI Run #4)
- **P0–P2 Completion Status:** **AUTOMATED_CHECKS_PASSED — PARTIAL OVERALL** (`MOB-001` real-device matrix remains `NOT_TESTED` on all 5 checks; P0–P2 is NOT 100% end-to-end complete)
- **Build & Lint:** `npm run build` = syntax check (`node --check`, static app with no bundler); `npm run lint` = zero-dependency static linter (`qa/lint.mjs`)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r19` (kept intentionally untouched per Phase 2 scope guard)
- **Data Cache Storage:** `toeic-workspace-data-v1` + `localStorage['tw.data.revs.v1']`

---

## 1. Protected Baseline Integrity (Verified Locally Unchanged)

| Path | File Count | SHA-256 (`find <dir> -type f \| LC_ALL=C sort \| xargs sha256sum \| sha256sum`) | Status |
| :--- | ---: | :--- | :--- |
| `data/**` | 89 | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **UNCHANGED** |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **UNCHANGED** |
| `data/grammar/lessons.json` | 1 | `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d` | **UNCHANGED** |

> Because editing `data/grammar/lessons.json` directly would break `data/manifest.json:6187` (SHA-1), `.github/workflows/qa.yml:52` (`data/**` SHA-256), and 3 QA baseline assertions (`test_flashcard_learning_flow.mjs:9`, `test_hardening_phase.mjs:9`, `test_srs_classification.mjs:9`), the 20 Phase 2 pilot grammar explanations are implemented in **`assets/js/modules/grammar-overrides.js`** (`QUESTION_OVERRIDES_BY_LESSON`).

---

## 2. Verified Checks Summary

### External CI (`candidate` — GitHub Actions)
- **Run #2 (`50722538042`)**: **SUCCESS** at commit `b34dc49e8766876df202052e882e5b21ab44af2e`
- **Run #3 (`50725608804`)**: **SUCCESS** at commit `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` (reconciled from project baseline metadata; raw GitHub step logs cannot be fetched inside `/app/applet`)
- **Run #4 (for Phase 1.1 & Phase 2 edits):** `NOT_RUN` (local edits not yet pushed to GitHub)

### Local Phase 2 Verification Suite (`assets/js/modules/grammar-overrides.js` + expanded `test_grammar_shuffle_explanations.mjs`)
- See `qa/REPORT_LATEST.md` and `docs/reports/GRAM002_PILOT_REMEDIATION_REPORT.md` for latest execution output (`build`, `lint`, `qa/run_qa.mjs`, and all 13 `.mjs` suites).

---

## 3. Open Items & Real-Device Testing Gaps

- **`MOB-001` (Real-Device Testing):** `NOT_TESTED` across all 5 required checks:
  1. iOS Safari real device (cold-start PWA offline)
  2. Android Chrome real device (install, offline, storage quota eviction)
  3. VoiceOver / TalkBack screen readers
  4. Hardware Web Speech API TTS voices
  5. Live microphone recording in Speaking
- **`GRAM-002` (Grammar Editorial Remediation):**
  - Phase 1 read-only baseline: `523` generic fallback questions across `135` lessons (`3` English-only).
  - Phase 2 Pilot (local): **`20` questions curated** in `assets/js/modules/grammar-overrides.js` (all `3` English-only + `17` representative items across all 7 categories & CEFR `A1–C1`), verified across all `4! = 24` shuffle permutations (`480` checks).
  - Remaining generic fallback questions: **`503`** (kept unchanged for Phase 3 batched remediation).
  - Editorial status: `IMPLEMENTED_LOCALLY_NEEDS_HUMAN_EDITORIAL_SIGN_OFF`.
- **Read-Only Data Backlog (Roadmap Only — No Edits Applied in Phase 2):**
  - `DATA-001`: `3` normalized duplicate vocab headword groups + `39` unverified rhotic/US-vowel `uk === us` words.
  - `DATA-002`: `1,830` missing UK IPA, `1,725` missing vocab tips, `7` genuine single-POS `idSuffixMismatch` (`195` shorthand/compound/multi-POS), `2,443/4,003` Part 5 missing tips (`2,441` approved + `2` archived-duplicate).
  - `DATA-003`: `337` Listening (`243` active, `94` reserve, `0` real audio files) and `162` Reading (`127` usable after filtering `13` archived + `22` reserve).
  - `DATA-004`: `39` `batch-*.json` historical provenance snapshots (`0` words missing from `A–Z.json`; `batch-027.json` absent); `5` unlinked `learning-path/*.json` metadata/content files.
  - See `docs/reports/DATA_DEVELOPMENT_ROADMAP.md`.
- **Pending Product Decisions:** `A11Y-001` (`DEC-001`), `DEC-003` (backup replace vs merge), `DEC-004` (`foundation-reading-extended.json` + objective maps), `DEC-005` (duplicate headword migration), `DEC-006` (real audio vs TTS-only).
