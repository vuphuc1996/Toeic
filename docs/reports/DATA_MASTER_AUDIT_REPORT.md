> **STATUS: SUPERSEDED (2026-12-18)** — Kept for historical traceability only. For current verified source, test, cache (`r18`), and read-only data metrics, see `docs/PROJECT_STATUS.md`, `docs/reports/AUDIT_REGISTER.md`, and `docs/reports/CHANGE_MANIFEST.json`.

# DATA MASTER AUDIT REPORT — TOEIC Master Task

- **Target branch:** `candidate` (`main` untouched)
- **Git status:** `LOCAL_GIT_UNVERIFIED` (no `.git` directory in workspace `/app/applet`)
- **UI/UX protection:** Zero HTML, CSS, layout, responsive, animation, navigation, or UI changes. Runtime JS changes strictly limited to `assets/js/data/loader.js` (data cache/revalidation bug) and `sw.js` cache version bump (`r16` → `r17`).
- **`bun install` check:** `PASS` (`bun install --frozen-lockfile` exit `0`, `bun.lock` valid `lockfileVersion: 2`, `playwright@1.66.1`).
- **`data/**` SHA-256 history:**
  - Original: `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690` (`2,384` words)
  - Post-Batch 1: `b8cf1ba41fb570b239f165f2904893c43ae20bfc7ec38588c86aac9d4b922c52` (`2,423` words)
  - Current (Post-Master Task): **`3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`** (`2,454` words)
- **`assets/listening/**` SHA-256:** `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (**UNCHANGED**)

---

## 1. Full Dataset Inventory & Verification (`89` JSON files)

| Dataset | Records | Unique IDs | Dup IDs | Manifest Sync | Status |
|---|---:|---:|---:|---|---|
| `data/manifest.json` | 1 | — | — | `88/88` SHA-1 PASS | **FIXED** (`totalWords: 2454`, `ieltsBridge` synced) |
| `data/vocabulary/[A-Z].json` (26) | **2,454** | 2,454 | 0 | PASS | **FIXED / PARTIALLY COMPLETE** (`1,830` unverified UK IPA remaining) |
| `data/vocabulary/batch-*.json` (39) | 842 | — | 0 | PASS | Historical `batch-027.json` missing |
| `data/ielts/academic-vocab-c1-c2.json` | 720 | **720** | **0** *(was 20)* | PASS | **FIXED** (20 collisions reassigned `ielts-acad-721`..`740`) |
| `data/grammar/lessons.json` | 154 | 154 | 0 | PASS | `PASS` structure (`78` lessons `<5` Qs or short explanation — backlog) |
| `data/practice/part5-sentence-completion.json` | 4,003 | 4,003 | 0 | PASS | `PASS` structure (`2,441` missing tip/optionExplanations — backlog) |
| `data/readings/reading-library.json` | 162 | 162 | 0 | PASS | `PASS` structure (`127` active, `22` reserve, `13` archived) |
| `data/listening/listening-library.json` | 337 | 337 | 0 | PASS | `PASS` structure (`12/12` Part 1 photos verified; `assets/listening/**` untouched) |
| `data/related-terms.json` | 2,422 | — | 0 norm dups | PASS | `PASS` |
| `data/verbs/irregular-verbs.json` | 150 | 150 | 0 | PASS | `PASS` |
| `data/categories.json` | 32 | 32 | 0 | PASS | `PASS` (`0` unknown topic refs across all `2,454` vocab words) |
| `data/ielts/speaking-bank.json` | 17 | 17 | 0 | PASS | `PASS` |
| `data/ielts/writing-prompts.json` | 140 | 140 | 0 | PASS | `PASS` |
| `data/learning-path/` (`pre-a1-a1`, `b1-c1`, `placement`) | 23 / 30 / 20 | — | 0 | PASS | `PASS` |

---

## 2. Phase Completion Summary

| Phase | Status | Evidence |
|---|---|---|
| Phase 1 — Master Data Audit | **COMPLETE** | `89/89` JSON valid, `88/88` manifest SHA-1 verified from raw bytes |
| Phase 2 — Vocabulary Quality & IPA UK | **PARTIALLY COMPLETE** | 3/3 flagged IPAs fixed, 74/90 suspect UK IPAs fixed + 16 verified, 65/65 A1 verified, 8 heteronyms fixed; `1,830` unverified missing UK IPA remain |
| Phase 3 — Deduplication & ID Integrity | **COMPLETE** | `0` dup IDs across all datasets (`20` IELTS collisions fixed; 3 spelling variant pairs preserved safely) |
| Phase 4 — Vocabulary Development | **COMPLETE (2 batches)** | `+39` Batch 3 + `+31` Batch 4 = **`+70` verified TOEIC words** (`2,384 → 2,454`), lowest topics raised (`HEALTHCARE 15→20`, `FOOD 20→27`, `WEATHER 22→27`, `HOTEL/AIRPORT/ENVIRONMENT/REAL_ESTATE` boosted) |
| Phase 5 — SRS & Learning Data Validation | **COMPLETE** | `2,454/2,454` testable, live Dictionary + Flashcards + SRS tests passed |
| Phase 6 — Other Datasets | **PARTIALLY COMPLETE** | Schema/ID/reference checks passed; editorial enrichments (`Part 5` tips, `Grammar` `<5` Qs, `Listening` unclassified) logged in `DATA_REMAINING_ISSUES.md` |
| Phase 7 — Manifest, Hash & Cache Delivery | **COMPLETE** | `loader.js` fixed (`no-cache` + SHA-1 `stalePaths` `reload` eviction + offline fallback), `sw.js` `r17`, verified by `qa/test_data_cache_update.mjs` |
| Phase 8 — QA & Regression | **COMPLETE** | `build`/`lint` + all 11 existing QA suites + new `test_data_cache_update.mjs` |
