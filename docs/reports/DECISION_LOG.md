# DECISION LOG — Product & Architecture Decisions

- **Updated:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate`
- **External Verified Baseline:** `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` (prev: `b34dc49e8766876df202052e882e5b21ab44af2e`, `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1`) | **CI:** Run #2 (`50722538042`) & **Run #3 (`50725608804`) — SUCCESS**
- Decisions listed here record implemented architecture choices and open items awaiting product/owner sign-off before modifying user-facing behavior or protected `data/**` assets.

---

## DEC-001 (`A11Y-001`): Mobile Viewport Zoom Policy (WCAG 1.4.4)
- **Status:** `NEEDS_PRODUCT_DECISION` (no code change made)
- **Context:** Restricting pinch-to-zoom (`maximum-scale=1` / `user-scalable=no`) conflicts with WCAG 1.4.4 (Resize Text up to 200%).
- **Options:**
  1. **Remove zoom lock (Recommended for accessibility):** Allow standard pinch-to-zoom on all viewports; verify fixed headers/modals don't trap zoomed views on iOS Safari & Android Chrome.
  2. **Keep current viewport meta + enlarge in-app font scale options:** Preserves fixed app-shell feel but remains non-compliant with WCAG 1.4.4.
- **Required verification before shipping:** Real-device iOS Safari & Android Chrome testing (`MOB-001`).

## DEC-002 (`OFF-001/004`): Data Caching & Offline Freshness Policy
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, commit `0d311b8f`, Run #2 `50722538042` & Run #3 `50725608804` SUCCESS; real-device `MOB-001` remains `NOT_TESTED`)
- **Decision:** Store static JSON datasets durably in `CacheStorage` (`toeic-workspace-data-v1`) paired with `localStorage['tw.data.revs.v1']`; serve `data/*.json` with `Cache-Control: no-cache` (keeping `no-store` for HTML/JS/CSS/SW). Validate full JSON text before atomically replacing memory or cache, and surface quota failures honestly (`network_uncached`, `memory_only`, `#/data` warning alert).

## DEC-003 (`STOR-001`): Backup Import Semantics (`replace` vs `merge`)
- **Status:** `NEEDS_PRODUCT_DECISION` (atomic rollback implemented & CI-verified; UX choice pending)
- **Context:** `importBackup()` persists `tw.prefs.v1` strictly inside `try` and rolls back IDB (`{ replace: true }`), `prefs`, `ctx.progress`, and `localStorage` session mirrors on post-IDB failure.
- **Open question:** Should importing a backup JSON default to **replace all** or offer a **merge by latest `last` timestamp** mode?

## DEC-004 (`ROAD-001` / `DATA-004`): Unlinked Foundation & Objective Metadata
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Implemented:** Interactive practice datasets (`alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json`) are wired into the `Nền tảng PRE-A1` tab.
- **Deferred (confirmed `0` runtime JS refs, `5/5` listed in `manifest.json`):** `foundation-reading-extended.json` (`13` passages — usable content) and the 4 objective/placement mapping files (`objective-criterion-map.json` `1,163` mappings, `objective-outcomes.json` `11` objectives, `objective-resource-map.json` `11` objectives, `placement-objective-map.json` `20` mappings).
- **Historical batches confirmed:** All `39` `batch-*.json` files have `0` words missing from `A–Z.json` (provenance archives only; `batch-027.json` absent).

## DEC-005 (`DATA-001` / `DATA-002`): Duplicate Headword & Single-POS ID Suffix Policy
- **Status:** `NEEDS_PRODUCT_DECISION` + `NEEDS_EDITORIAL_REVIEW`
- **Context:** `data/**` is protected and untouched. Three normalized duplicate groups exist (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`), plus `7` genuine single-POS ID suffix mismatches (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`). Note: `195` other non-exact suffixes (`-a`, `-nv`, `-vn`, `-nadj`, secondary POS) are legitimate shorthand/compound IDs.
- **Recommendation:** Never rename IDs directly without a one-time IndexedDB progress alias map, so no learner SRS history is orphaned.

## DEC-006 (`DATA-003`): Listening Audio Strategy
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Context:** `assets/listening/**` has `0` real audio files (`12` Part 1 images + `ATTRIBUTION.csv`). All Listening playback uses Web Speech API TTS (voice availability, accent fidelity, and offline support vary by OS/browser).
- **Options:** Continue TTS-only (honestly disclosed) or commission/license real MP3/M4A clips for the `243` active listening items.

## DEC-007 (`OFF-004`): On-Demand SHA-1 Cache Integrity Verification
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`r19`, commit `0d311b8f`, Run #2 & Run #3 SUCCESS)
- **Decision:** Keep byte-level Web Crypto SHA-1 cache integrity checks as an on-demand diagnostic button (`"Kiểm tra SHA-1 cache"`) on `#/data` rather than hashing 26 A–Z shards on every read.

## DEC-008 (`QA-001` / `CI-001`): Zero-Dependency Static Linter & `bun.lock` Sync
- **Status:** **IMPLEMENTED & CI-VERIFIED** (`b34dc49e8766876df202052e882e5b21ab44af2e`, Run #2 `50722538042` & Run #3 `50725608804` **SUCCESS**)
- **Decision:** Keep `npm run lint` as zero-dependency `qa/lint.mjs`, keep `npm run build` as syntax checking (`node --check`), keep `--frozen-lockfile` in `.github/workflows/qa.yml`, and sync `bun.lock` strictly to `playwright@1.66.1` without re-adding unused `express` (`server.mjs` uses Node.js native modules only).

## DEC-009 (`GRAM-002` Phase 2 Pilot): Place Curated Explanations in `grammar-overrides.js` vs `data/grammar/lessons.json`
- **Status:** **IMPLEMENTED LOCALLY (`NOT_COMMITTED_OR_PUSHED`)** — `NEEDS_OWNER_DECISION_FOR_PHASE_3_CONSOLIDATION`
- **Conflict Identified:** Directly editing `data/grammar/lessons.json` breaks:
  1. `data/manifest.json:6187` SHA-1 (`"data/grammar/lessons.json": "850bb68f057c41b4c27f8450734b537e96dcff02"`)
  2. `.github/workflows/qa.yml:52` (`data/**` SHA-256 `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`)
  3. 3 QA baseline assertions (`qa/test_flashcard_learning_flow.mjs:9`, `qa/test_hardening_phase.mjs:9`, `qa/test_srs_classification.mjs:9`)
- **Decision:** Use the existing runtime override mechanism **`assets/js/modules/grammar-overrides.js`** (`QUESTION_OVERRIDES_BY_LESSON`) for the 20 pilot curated explanations, setting both `explanation` and `answerExplanation` (+ `choiceExplanations`, `tip`, `grammarRule`) without changing `id`, `question`/`stem`, `choices`, or `answerIndex`, and keeping `data/**`, `manifest.json`, `qa.yml`, `sw.js`, and all baseline hash assertions 100% untouched.
- **Phase 3 Option:** Owner decides whether to continue batching overrides in `grammar-overrides.js` or fold them back into `data/grammar/lessons.json` in a single coordinated PR bumping `manifest.json`, `qa.yml:52`, and the 3 baseline hash assertions.
