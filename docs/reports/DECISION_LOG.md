# DECISION LOG — Product & Architecture Decisions

- **Updated:** `2026-12-19T08:04:35+00:00`
- **Git Status:** `LOCAL_GIT_UNVERIFIED` | `NOT_COMMITTED` | `NOT_PUSHED` | `BASELINE_REFERENCE: 44e8b7197057dbd246f92b4a2659ebe33d001562`
- Decisions listed here record architecture choices implemented and open items awaiting product/owner sign-off before altering user-facing behavior or protected `data/**` assets.

---

## DEC-001 (`A11Y-001`): Mobile Viewport Zoom Policy (WCAG 1.4.4)
- **Status:** `NEEDS_PRODUCT_DECISION` (no code change made)
- **Context:** Restricting pinch-to-zoom (`maximum-scale=1` / `user-scalable=no`) conflicts with WCAG 1.4.4 (Resize Text up to 200%).
- **Options:**
  1. **Remove zoom lock (Recommended for accessibility):** Allow standard pinch-to-zoom on all viewports; verify fixed headers/modals don't trap zoomed views on iOS Safari & Android Chrome.
  2. **Keep current viewport meta + enlarge in-app font scale options:** Preserves fixed app-shell feel but remains non-compliant with WCAG 1.4.4.
- **Required verification before shipping:** Real-device iOS Safari & Android Chrome testing.

## DEC-002 (`OFF-001/004`): Data Caching & Offline Freshness Policy
- **Status:** **IMPLEMENTED** (`r19`)
- **Decision:** Store static JSON datasets durably in `CacheStorage` (`toeic-workspace-data-v1`) paired with `localStorage['tw.data.revs.v1']`; serve `data/*.json` with `Cache-Control: no-cache` (while keeping `no-store` for HTML/JS/CSS/SW). Validate full JSON text before atomically replacing memory or cache, and track quota failures honestly (`network_uncached`, `memory_only`, `#/data` warning alert).

## DEC-003 (`STOR-001`): Backup Import Semantics (`replace` vs `merge`)
- **Status:** `NEEDS_PRODUCT_DECISION` (atomic rollback implemented & verified; UX choice pending)
- **Context:** `importBackup()` now persists `tw.prefs.v1` strictly inside the `try` block and rolls back IDB (`{ replace: true }`), `prefs`, `ctx.progress`, and `localStorage` session mirrors (`tw.sessions.mirror.v1`, `tw.sessions.pending.v1`, `tw.sess.v1`) on post-IDB failure.
- **Open question:** Should importing a backup JSON default to **replace all** (exact restore of snapshot) or offer a **merge by latest `last` timestamp** mode for users syncing across two devices?

## DEC-004 (`ROAD-001` / `DATA-004`): Unlinked Foundation & Outcome Metadata
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Implemented:** Interactive practice datasets (`alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json`) are wired into the `Nền tảng PRE-A1` tab.
- **Deferred:** `foundation-reading-extended.json` (13 passages) and the 4 outcome-scoring metadata files (`objective-outcomes.json`, `objective-criterion-map.json`, `objective-resource-map.json`, `placement-objective-map.json`) remain unlinked until product defines pass thresholds and rubric UI.

## DEC-005 (`DATA-001`): Duplicate Headword ID Migration (`per-diem-n` vs `perdiem-n`, etc.)
- **Status:** `NEEDS_PRODUCT_DECISION` + `NEEDS_EDITORIAL_REVIEW`
- **Context:** `data/**` is protected and untouched. Three normalized duplicate groups exist (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`).
- **Recommendation:** When authorized to edit `data/**`, merge into canonical hyphenated IDs and add a one-time IndexedDB progress alias map so no learner history is orphaned.

## DEC-006 (`DATA-003`): Listening Audio Strategy
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Context:** `assets/listening/**` has `0` audio files (`12` Part 1 images + `ATTRIBUTION.csv`). All Listening playback uses browser Web Speech API TTS (voice availability varies by OS/browser, especially offline).
- **Options:** Continue TTS-only (honestly disclosed in UI) or commission/license real MP3/M4A clips for the `243` active listening items.

## DEC-007 (`OFF-004`): On-Demand SHA-1 Cache Integrity Verification (Direction 2)
- **Status:** **IMPLEMENTED** (`r19`)
- **Decision:** Keep SHA-1 cache integrity verification as an **on-demand diagnostic action** (`verifyAllCachedSha1()` triggered by `"Kiểm tra SHA-1 cache"` button on `#/data`), rather than hashing all 26 A–Z vocabulary shards synchronously on every cold/warm read.
- **Rationale:** Avoids repeated CPU/battery overhead on mobile devices while still giving learners and QA deterministic byte-level Web Crypto SHA-1 verification against `data/manifest.json`. Disclosed honestly in `#/data` (`sha1VerificationMode: 'on_demand_diagnostic'`).

## DEC-008 (`QA-001` / `CI-001`): Zero-Dependency Static Linter & `bun.lock` Preservation
- **Status:** **IMPLEMENTED** (`r19`)
- **Decision:** Implement `npm run lint` via a zero-dependency Node script (`qa/lint.mjs`) instead of installing ESLint/Biome/Prettier, keeping `npm run build` clearly defined as syntax checking (`node --check`, static SPA with no bundler).
- **Rationale:** Preserves `bun.lock` (`playwright@1.66.1` only), keeps CI installs fast (`bun install --frozen-lockfile`), and still verifies syntax, relative ES import resolution, unsafe/debug calls (ignoring method calls like `deferredPrompt.prompt()`), duplicate top-level action keys in `screens.js` (brace-depth aware), core JSON manifest validity, and single `CACHE_VERSION` declaration in `sw.js`.
