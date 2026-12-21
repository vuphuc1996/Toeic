# PROJECT STATUS — TOEIC Dictionary & Workspace

- **Updated:** `2026-12-21T04:01:10+00:00`
- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `candidate` (`main` untouched — protected reference `8c8ade38fab21a0177edc585afb24e12e83adcb0`)
- **Latest Verified Commit (GitHub Actions):** `b34dc49e8766876df202052e882e5b21ab44af2e` (`bun.lock` sync repair)
- **Previous Implementation Commit:** `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` (P0–P2 remediation)
- **GitHub Actions CI:** **Run #2 — `50722538042` — SUCCESS** (external GitHub verification reference; `/app/applet` itself contains no `.git` / GitHub API access to fetch raw step logs)
- **P0–P2 Completion Status:** **AUTOMATED_CHECKS_PASSED — PARTIAL OVERALL** (`MOB-001` real-device testing on iOS Safari / Android Chrome remains `NOT_TESTED`, so P0–P2 cannot be declared 100% end-to-end complete yet)
- **Build & Lint:** `npm run build` = syntax check (`node --check`, static app with no bundler); `npm run lint` = zero-dependency static linter (`qa/lint.mjs`)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r19`
- **Data Cache Storage:** `toeic-workspace-data-v1` + `localStorage['tw.data.revs.v1']`

---

## 1. Protected Baseline Integrity (Verified Locally Unchanged)

| Path | File Count | SHA-256 (`find <dir> -type f \| LC_ALL=C sort \| xargs sha256sum \| sha256sum`) | Status |
| :--- | ---: | :--- | :--- |
| `data/**` | 89 | `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2` | **UNCHANGED** |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **UNCHANGED** |

---

## 2. Verified Checks Summary

### External CI (`candidate` — GitHub Actions)
- **Run #2 (`50722538042`)**: **SUCCESS** at commit `b34dc49e8766876df202052e882e5b21ab44af2e` (reconciled from project acceptance metadata; raw GitHub step logs are not directly accessible inside `/app/applet`).

### Automated Static & Playwright Suite (Prior Local Execution + Run #2 Pipeline)
| Check | Result | Key Coverage |
| :--- | :--- | :--- |
| `bun install --frozen-lockfile` | **PASS** (exit 0) | Synced `bun.lock` (`playwright@1.66.1`, no Express); verified clean install |
| `npm run build` | **PASS** (exit 0) | Syntax check across `server.mjs`, `sw.js`, `assets/js/**/*.js` (no bundler) |
| `npm run lint` (`qa/lint.mjs`) | **PASS** (exit 0) | `25` runtime JS, `16` QA `.mjs`, `5` core JSON, `0` warnings, `0` errors |
| `qa/run_qa.mjs` | **PASS** (exit 0) | `28/28` checks (`15` viewports × `16` routes, root + `/Toeic/`, PWA notices, legacy user) |
| `13` standalone `.mjs` QA suites | **13/13 PASS** (all exit 0) | `test_data_cache_update.mjs` (`6/6`), `test_storage_integrity.mjs` (`8/8`), `test_grammar_shuffle_explanations.mjs` (`4,669` checks), `test_p0.mjs`, `test_p1a.mjs`, `test_p1b.mjs`, `test_finalization.mjs`, `test_quality_corrections.mjs`, `test_master_task.mjs` (`r19`), `test_flashcard_learning_flow.mjs` (`20/20`), `test_srs_classification.mjs` (`21/21`), `test_global_loading_and_interaction_lock.mjs` (`5/5`), `test_hardening_phase.mjs` (`22/22`) |

> Note: Phase 1 audit (`2026-12-21`) is strictly read-only and did **not** re-run `npm run qa` so that runtime and report artifacts outside Section A remain untouched.

---

## 3. Open Items & Real-Device Testing Gaps

- **`MOB-001` (Real-Device Testing):** `NOT_TESTED` — physical iOS Safari & Android Chrome cold-start PWA offline, storage quota eviction, native VoiceOver/TalkBack, hardware Web Speech API TTS voices, and live microphone recording in Speaking.
- **Read-Only Content/Data Backlog (Phase 1 Completed — No Edits Applied):**
  - `GRAM-002`: `523` runtime questions across `135` lessons use generic fallback `choiceExplanations` (`3` have English-only base rationales). See `docs/reports/GRAM002_EDITORIAL_REVIEW.json`.
  - `DATA-001`: `3` normalized duplicate vocab headword groups + `39` unverified rhotic/US-vowel `uk === us` words. See `docs/reports/DATA_BACKLOG_REVIEW.json`.
  - `DATA-002`: `1,830` missing UK IPA, `1,725` missing vocab tips, `7` genuine single-POS `idSuffixMismatch` (`195` shorthand/compound/multi-POS), `2,443/4,003` Part 5 missing tips (`2,441` approved + `2` archived-duplicate).
  - `DATA-003`: `337` Listening (`243` active, `94` reserve, `0` real audio files) and `162` Reading (`127` usable after filtering `13` archived + `22` reserve).
  - `DATA-004`: `39` `batch-*.json` files are all historical provenance snapshots (`0` words missing from `A–Z.json`; `batch-027.json` absent); `5` unlinked `learning-path/*.json` metadata/content files remain awaiting product decisions.
- **Pending Product Decision:** `A11Y-001` (WCAG 1.4.4 viewport zoom policy), `DEC-003` (backup replace vs merge), `DEC-004` (`foundation-reading-extended.json` + objective maps), `DEC-005` (duplicate headword migration), `DEC-006` (real audio vs TTS-only).
