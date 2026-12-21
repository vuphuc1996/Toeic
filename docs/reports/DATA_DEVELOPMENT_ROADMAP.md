# DATA DEVELOPMENT ROADMAP (`DATA-001` .. `DATA-004` — Planning Only)

- **Date:** `2026-12-21T04:55:00+00:00`
- **Scope:** **ROADMAP ONLY** — Zero edits were applied to `data/vocabulary/**`, `data/listening/**`, `data/readings/**`, `data/practice/**`, `data/learning-path/**`, or `assets/listening/**` in Phase 2.
- **Evidence Baseline:** `docs/reports/DATA_BACKLOG_REVIEW.json` (Phase 1 read-only audit, preserved untouched).

---

## Prioritization Matrix

| Priority | Backlog Item | Scope | Key Dependency | Effort | Risk |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **1 (P2)** | `DATA-001` | `3` normalized duplicate vocab headwords + `39` unverified rhotic/US-vowel `uk === us` words | `DEC-005` + IndexedDB alias map + authoritative dictionary check | Small–Medium | Medium (SRS ID continuity) |
| **2 (P2)** | `DATA-003` (Audio Decision) | `0` real audio files for `243` active Listening items (`12` Part 1 photos only) | `DEC-006` (TTS-only disclosure vs licensed audio) | Decision: Low / Production: High | Medium (offline size & licensing) |
| **3 (P3)** | `DATA-003` (Reserve Pool) | `94` Listening reserve + `22` Reading reserve (`13` archived Part 5 stay excluded) | Independent ESL editorial review | Medium | Low (currently filtered out) |
| **4 (P3)** | `DATA-002` (High-Value Subset) | `1,830` missing UK IPA, `1,725` missing vocab `tips`, `7` single-POS `idSuffixMismatch`, `2,443/4,003` Part 5 missing tips | British dictionary verification + `DEC-005` (only if renaming the 7 IDs) | Large (incremental) | Low (additive metadata) / Medium (ID rename) |
| **5 (P3)** | `DATA-004` | `39` historical `batch-*.json` snapshots (`0` missing words from `A–Z.json`) + `5` unlinked `learning-path/*.json` files | `DEC-004` (UI & rubric decision) | Small (`foundation-reading-extended`) / Medium (objective maps) | Low (unused at runtime today) |

---

## Detailed Plan by Backlog Group

### 1. `DATA-001` — Duplicate Headwords & UK/US IPA Accuracy (Priority 1)
- **Items:**
  - `3` duplicate pairs: `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`.
  - `39` unverified rhotic/US-vowel entries among `441` `uk === us` words (`46` heuristic, `27` strict coda-`r`, `7` prior spot-checked).
- **Benefits:** Eliminates duplicate Flashcard/Dictionary rows and removes American rhotic bleed from British IPA transcriptions.
- **Risks:** Deleting/merging vocab IDs without migration **orphans learner SRS history** in IndexedDB; blind regex conversion of IPA introduces transcription errors.
- **Dependencies:** `DEC-005` sign-off; one-time IndexedDB progress alias/merge migration; manual lookup in Cambridge/Oxford/Merriam-Webster; coordinated `manifest.json` + SHA-256 baseline update.
- **Acceptance Criteria:**
  - Canonical ID chosen per pair with automated test verifying old-ID SRS progress migrates cleanly (no lost reps/lapses/ease).
  - Each of the `39` UK IPA entries cites an authoritative British dictionary source (never US IPA copied).
  - Zero duplicate normalized headwords remain in `A–Z.json` and full QA passes.

### 2. `DATA-002` — Missing UK IPA, Tips, Single-POS Suffixes & Part 5 Tips (Priority 4)
- **Items:**
  - `1,830` / `2,454` missing `phonetic.uk` (`0` missing `phonetic.us`).
  - `1,725` / `2,454` missing vocab `tips`.
  - `7` genuine single-POS `idSuffixMismatch` (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`); keep the `195` shorthand/compound/multi-POS suffixes untouched.
  - `2,443` / `4,003` Part 5 missing tips (`2,441` `approved`, `2` `archived-duplicate`).
- **Benefits:** Completes BrE/AmE comparison across Dictionary/Flashcards and adds exam-shortcut tips where genuinely helpful.
- **Risks:** Mass auto-generated tips add pedagogical noise; renaming the `7` IDs breaks IndexedDB progress keys if done without an alias map.
- **Dependencies:** Verified BrE IPA sources; editorial guidelines forbidding filler tips; `DEC-005` alias map if IDs are ever normalized.
- **Acceptance Criteria:**
  - Incremental batches (e.g., top-500 TOEIC frequency words first) with human editorial sign-off.
  - Zero US IPA copied into `phonetic.uk`; zero generic template tips.
  - The `7` mismatched IDs remain unchanged unless paired with a tested migration map.

### 3. `DATA-003` — Listening Audio Strategy & Reserve Content Review (Priority 2–3)
- **Items:**
  - Listening `337` total (`243` active, `94` reserve, `0` real audio files; `12` `.jpg` + `ATTRIBUTION.csv`).
  - Reading `162` total (`127` usable after filtering `13` archived + `22` reserve).
- **Benefits:** Honest learner expectations around TTS vs native audio; potential `+94` Listening & `+22` Reading pool expansion after independent review.
- **Risks:** Real MP3/M4A assets significantly increase offline CacheStorage/repo size and carry licensing obligations; promoting reserve items prematurely degrades exam fidelity.
- **Dependencies:** `DEC-006` (audio budget, licensing, hosting/CDN vs local assets, offline cache budget); independent ESL reviewer for reserve items.
- **Acceptance Criteria:**
  - Written product decision recorded in `DEC-006` (either clear TTS-only UX disclosure or phased Part 1/2 real audio pilot with attribution & offline budget test).
  - Reserve items promoted only one batch at a time with recorded reviewer sign-off; all `13` archived Reading Part 5 items remain excluded.

### 4. `DATA-004` — Historical Batches & Unlinked Learning-Path Files (Priority 5)
- **Items:**
  - `39` `data/vocabulary/batch-*.json` files (`39/39` in `manifest.json`, `0/39` runtime JS, `0` missing words from `A–Z.json`; `batch-027.json` absent).
  - `5` unlinked `data/learning-path/*.json` files (`foundation-reading-extended.json` `13` passages + `objective-criterion-map.json` `1,163` mappings, `objective-outcomes.json` `11`, `objective-resource-map.json` `11`, `placement-objective-map.json` `20`).
- **Benefits:** Cleaner repository hygiene and optional PRE-A1 Reading expansion / objective-driven diagnostic study plans.
- **Risks:** Deleting `batch-*.json` loses historical provenance; wiring objective maps prematurely adds unvalidated UI complexity.
- **Dependencies:** `DEC-004` product decision on `foundation-reading-extended.json` exposure and diagnostic rubric UX; coordinated `manifest.json` update if any historical batch is moved.
- **Acceptance Criteria:**
  - Explicit keep-as-provenance vs archive-outside-manifest decision for the `39` batch files (`0` vocabulary loss verified).
  - If `foundation-reading-extended.json` is wired into PRE-A1, add automated load/render/session tests and offline cache test coverage.
