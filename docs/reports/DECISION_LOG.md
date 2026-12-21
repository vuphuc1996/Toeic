# DECISION LOG — Product & Architecture Decisions

- **Updated:** `2026-12-21T06:38:39+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`96` ahead, `0` behind `main` `8c8ade38...`)
- **Latest Verified Remote Commit:** `91e324de9a4cb4a6122cffd483e224d402aad201` (prev: `21d9ef53`, `b34dc49e`, `0d311b8f`) | **CI:** Run #2 (`50722538042`), Run #3 (`50725608804`), **Run #4 (`50731864828`) — SUCCESS** | **Pages Run #1145 (`50731863684`) — SUCCESS**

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
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`b34dc49e`, Run #2/#3/#4 SUCCESS)
- **Decision:** Keep `qa/lint.mjs`, `node --check` syntax build, `--frozen-lockfile` in `qa.yml`, and `bun.lock` synced strictly to `playwright@1.66.1` without Express.

## DEC-009 (`GRAM-002` Pilot): Curated Explanations in `grammar-overrides.js` vs `data/grammar/lessons.json`
- **Status:** **`PUSHED_CI_VERIFIED_PENDING_OWNER_EDITORIAL_SIGN_OFF`** (`91e324d`, Run #4 `50731864828` SUCCESS, Pages #1145 `50731863684` live)
- **Phase 2.1 Recommendation:** **Keep `grammar-overrides.js`** — `53` unique lesson keys, `0` duplicates, negligible size (`~78 KB` override block), preserves SHA-1 (`manifest.json:6187`), SHA-256 (`qa.yml:52`), and 3 QA baseline assertions. Consolidate into `lessons.json` only after owner sign-off and release-pipeline separation (`DEC-010`).

## DEC-010 (`REL-001` — NEW in Phase 2.1): Isolate GitHub Pages Production Deploy from `candidate`
- **Status:** **`NEEDS_PRODUCT_DECISION`** (no config changed in Phase 2.1)
- **Context:** Direct GitHub API + live HTTP SHA-256 verification proved **`candidate` (`91e324d`) is currently deploying directly and ungated to `https://vuphuc1996.github.io/Toeic/`** via automatic Jekyll `pages build and deployment` (even when QA Run #1 failed on `0d311b8f`, Pages Run #1142 still deployed it).
- **Options:**
  1. **Recommended:** Move GitHub Pages to a dedicated Actions workflow (or `main`/`production` branch) gated on `needs: qa` so `candidate` stays staging-only and failed QA can never deploy.
  2. **Minimum change:** Keep `candidate` live intentionally, document it explicitly, and do all work-in-progress on feature branches merged via PR only after review.
