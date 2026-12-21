# DECISION LOG — Product & Architecture Decisions

- **Updated:** `2026-12-21` (Phase 2.5 — Owner Sign-off & Batch 1 Finalization)
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `main`
- **Current Runtime Baseline SHA:** `0c05433d053c1095fddd08bc3f7b01e68091a640`
- **Latest Verified CI/CD:** QA Run **`50792884344`** (`push`, `main`) — **SUCCESS** | Deployment **`8725589103`** (`github-pages`, `main`) — **SUCCESS** | Live `build-sha.txt`: `0c05433d053c1095fddd08bc3f7b01e68091a640`
- **Historical Context (preserved):** Earlier Phase 2.1 baseline was tracked on `candidate` (`91e324de9a4cb4a6122cffd483e224d402aad201`, Run #4 `50731864828`, Pages #1145 `50731863684`). Branch `candidate` is now backup-only; no further edits are made on `candidate`.

---

## DEC-001 (`A11Y-001`): Mobile Viewport Zoom Policy (WCAG 1.4.4)
- **Status:** `NEEDS_PRODUCT_DECISION` (no code change made)
- **Context:** Restricting pinch-to-zoom (`maximum-scale=1` / `user-scalable=no`) conflicts with WCAG 1.4.4 (Resize Text up to 200%).
- **Options:** (1) Remove zoom lock (recommended for accessibility) and test modals/headers on real devices (`MOB-001`); (2) keep viewport meta + expand in-app font scale.

## DEC-002 (`OFF-001/004`): Data Caching & Offline Freshness Policy
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, Run #2/#3/#4 SUCCESS; `MOB-001` real-device remains `NOT_TESTED`)
- **Decision:** Store static JSON datasets durably in `CacheStorage` (`toeic-workspace-data-v1`) paired with `localStorage['tw.data.revs.v1']`; serve `data/*.json` with `Cache-Control: no-cache`, validate full JSON before replacing memory/cache, and expose quota warnings honestly.

## DEC-003 (`STOR-001`): Backup Import Semantics (`replace` vs `merge`)
- **Status:** `NEEDS_PRODUCT_DECISION` (atomic rollback implemented & CI-verified; UX choice pending)
- **Open question:** Should importing a backup JSON default to **replace all** or offer **merge by latest `last` timestamp**?

## DEC-004 (`ROAD-001` / `DATA-004`): Unlinked Foundation & Objective Metadata
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Deferred (`0` runtime JS refs, `5/5` in `manifest.json`):** `foundation-reading-extended.json` (`13` passages) + 4 objective/placement mapping files. All `39` `batch-*.json` files confirmed historical provenance (`0` words missing from `A–Z.json`).

## DEC-005 (`DATA-001` / `DATA-002`): Duplicate Headword & Single-POS ID Suffix Policy
- **Status:** `NEEDS_PRODUCT_DECISION` + `NEEDS_EDITORIAL_REVIEW`
- **Context:** `3` normalized duplicate groups (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`) + `7` genuine single-POS ID mismatches (`195` others shorthand/compound/multi-POS). Never rename IDs without a one-time IndexedDB alias map.

## DEC-006 (`DATA-003`): Listening Audio Strategy
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Context:** `assets/listening/**` has `0` real audio files (`12` Part 1 JPGs + `ATTRIBUTION.csv`). Options: TTS-only (honestly disclosed) vs commissioned/licensed audio for `243` active items.

## DEC-007 (`OFF-004`): On-Demand SHA-1 Cache Integrity Verification
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, Run #2/#3/#4 SUCCESS)
- **Decision:** Keep byte-level Web Crypto SHA-1 cache verification as an on-demand diagnostic button on `#/data`.

## DEC-008 (`QA-001` / `CI-001`): Zero-Dependency Static Linter & `bun.lock` Sync
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`b34dc49e`, Run #2/#3/#4 SUCCESS; preserved on `main` at `0c05433d...`)
- **Decision:** Keep `qa/lint.mjs`, `node --check` syntax build, `--frozen-lockfile` in `qa.yml`, and `bun.lock` synced strictly to `playwright@1.66.1` without Express.

## DEC-009 (`GRAM-002` Pilot): Curated Explanations in `grammar-overrides.js` vs `data/grammar/lessons.json`
- **Status:** **`OWNER_APPROVED_19_OF_20_PILOT4_DEFERRED`** (Owner sign-off date: `2026-12-21`; Phase 2.3 runtime baseline `0c05433d053c1095fddd08bc3f7b01e68091a640`, QA Run `50792884344` SUCCESS, Deployment `8725589103` SUCCESS)
- **Historical Context:** Originally verified on `candidate` (`91e324d`, Run #4 `50731864828`).
- **Decision:** Keep curated explanations in `assets/js/modules/grammar-overrides.js` to preserve protected data hashes (`data/manifest.json` SHA-1, `.github/workflows/qa.yml` SHA-256, and 3 QA baseline assertions).
- **Owner Sign-Off Scope (`2026-12-21`):**
  - **APPROVED (`19/20`):** Pilot `#1–#3`, `#5–#20` (including the 4 Phase 2.3 wording fixes on `#1, #7, #15, #18` and prompt stem remediation/backfill on `#2, #3`).
  - **EXCLUDED (`1/20`):** Pilot `#4` (`parts-of-speech-ex-1`) → `EXCLUDED_FROM_PILOT_SIGN_OFF_PENDING_STEM_REMEDIATION`.
  - This sign-off **does NOT** authorize modifying `data/grammar/lessons.json`.

## DEC-010 (`REL-001`): Isolate GitHub Pages Production Deploy Behind QA Gate on `main`
- **Status:** **`RESOLVED`** (Completed in Stage D; verified on `main` by Run `50792884344` & Deployment `8725589103`)
- **Historical Context:** At Phase 2.1 (`91e324d`), `candidate` deployed directly and ungated via automatic Jekyll `pages build and deployment` even when QA failed.
- **Resolution & Evidence:**
  - `.github/workflows/qa.yml` on `main` now gates `_site` staging, verification, artifact upload, and `actions/deploy-pages@v4` strictly on `needs.qa.result == 'success'`, `github.ref == 'refs/heads/main'`, and `(push || workflow_dispatch)`.
  - Stage C negative test (`Run 50774535142`, `simulate_qa_failure=true`) confirmed QA failure skips Pages artifact and deploy job.
  - Stage C positive test (`Run 50772294294`) and Stage D cutover (`Run 50776414045`, commit `e15df32d...`) confirmed QA-gated deploy on `main`.
  - Phase 2.3 push (`Run 50792884344`, commit `0c05433d053c1095fddd08bc3f7b01e68091a640`) deployed automatically to Deployment **`8725589103`** with live `build-sha.txt` matching `0c05433d053c1095fddd08bc3f7b01e68091a640` and no dynamic `pages build and deployment` run.
  - GitHub Environment `github-pages` branch policy permits **only** branch `main` (`custom_branch_policies: true`, `protected_branches: false`).
