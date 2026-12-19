# DECISION LOG — Product & Architecture Decisions

- **Updated:** 2026-12-18
- Decisions listed here require explicit product/owner sign-off before altering user-facing behavior or protected `data/**` assets.

---

## DEC-001 (`A11Y-001`): Mobile Viewport Zoom Policy (WCAG 1.4.4)
- **Status:** `NEEDS_PRODUCT_DECISION` (no code change made)
- **Context:** Restricting pinch-to-zoom (`maximum-scale=1` / `user-scalable=no`) conflicts with WCAG 1.4.4 (Resize Text up to 200%).
- **Options:**
  1. **Remove zoom lock (Recommended for accessibility):** Allow standard pinch-to-zoom on all viewports; verify fixed headers/modals don't trap zoomed views on iOS Safari & Android Chrome.
  2. **Keep current viewport meta + enlarge in-app font scale options:** Preserves fixed app-shell feel but remains non-compliant with WCAG 1.4.4.
- **Required verification before shipping:** Real-device iOS Safari & Android Chrome testing.

## DEC-002 (`OFF-001/004`): Data Caching & Offline Freshness Policy
- **Status:** **IMPLEMENTED** (`r18`)
- **Decision:** Store static JSON datasets durably in `CacheStorage` (`toeic-workspace-data-v1`) paired with `localStorage['tw.data.revs.v1']`; serve `data/*.json` with `Cache-Control: no-cache` (while keeping `no-store` for HTML/JS/CSS/SW). Validate full JSON text before atomically replacing memory or cache.
- **Trade-off:** Reloads read warm shards from `CacheStorage` (~1 ms) instead of hitting the network, enabling cold-start offline across restarts for previously loaded datasets (subject to browser storage quota/clearing).

## DEC-003 (`STOR-001`): Backup Import Semantics (`replace` vs `merge`)
- **Status:** `NEEDS_PRODUCT_DECISION` (atomic rollback implemented; UX choice pending)
- **Context:** `restoreAllStore(snapshot, { replace: true })` now guarantees atomic rollback if `importBackup()` throws mid-write, preventing partial corruption.
- **Open question:** Should importing a backup JSON default to **replace all** (exact restore of snapshot) or offer a **merge by latest `last` timestamp** mode for users syncing across two devices?

## DEC-004 (`ROAD-001` / `DATA-004`): Unlinked Foundation & Outcome Metadata
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Implemented:** Interactive practice datasets (`alphabet-sounds.json`, `foundation-listening.json`, `foundation-reading.json`) are wired into the `Nền tảng PRE-A1` tab.
- **Deferred:** `foundation-reading-extended.json` (13 passages) and the 4 outcome-scoring metadata files (`objective-outcomes.json`, `objective-criterion-map.json`, `objective-resource-map.json`, `placement-objective-map.json`) remain unlinked until product defines pass thresholds and rubric UI (no fabricated CEFR/ETS score claims).

## DEC-005 (`DATA-001`): Duplicate Headword ID Migration (`per-diem-n` vs `perdiem-n`, etc.)
- **Status:** `NEEDS_PRODUCT_DECISION` + `NEEDS_EDITORIAL_REVIEW`
- **Context:** `data/**` is protected and untouched. Three normalized duplicate groups exist (`non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`).
- **Recommendation:** When authorized to edit `data/**`, merge into canonical hyphenated IDs and add a one-time IndexedDB progress alias map so no learner history is orphaned.

## DEC-006 (`DATA-003`): Listening Audio Strategy
- **Status:** `NEEDS_PRODUCT_DECISION`
- **Context:** `assets/listening/**` has `0` audio files (`12` Part 1 images + `ATTRIBUTION.csv`). All Listening playback uses browser Web Speech API TTS (voice availability varies by OS/browser, especially offline).
- **Options:** Continue TTS-only (honestly disclosed in UI) or commission/license real MP3/M4A clips for the `243` active listening items.
