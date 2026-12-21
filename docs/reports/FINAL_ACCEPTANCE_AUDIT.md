# FINAL ACCEPTANCE AUDIT — Phase 1 (Read-Only Reconciliation & Content Audit)

- **Audit Date:** `2026-12-21T04:01:10+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`main` untouched)
- **P0–P2 Implementation Commit:** `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1`
- **CI Repair Commit (`bun.lock`):** `b34dc49e8766876df202052e882e5b21ab44af2e`
- **GitHub Actions:** **Run #2 — `50722538042` — SUCCESS** (external GitHub verification reference; `/app/applet` has no `.git` / GitHub API access to fetch raw CI logs)
- **Mode:** **STRICT READ-ONLY** on all runtime code, `data/**`, and `assets/listening/**`. No data edits, pushes, merges, or deployments were performed.

---

## 1. Executive Verdict

- **Automated P0–P2 & CI:** **PASS** (reconciled with GitHub Actions Run #2 `50722538042` SUCCESS, `npm run build` syntax PASS, `npm run lint` `0/0`, `qa/run_qa.mjs` `28/28`, `13/13` `.mjs` regression suites PASS).
- **Overall Acceptance Verdict:** **PARTIAL — NOT YET 100% COMPLETE**, because **`MOB-001`** (real-device iOS Safari / Android Chrome cold-start PWA offline, quota eviction, native TTS voices, VoiceOver/TalkBack, and hardware mic recording) remains **`NOT_TESTED`**.
- **Protected Assets (Verified Locally Unchanged):**
  - `data/**` (`89` files): `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
  - `assets/listening/**` (`13` files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

---

## 2. Phase 1 Read-Only Audit Findings

### A. `GRAM-002` — 523 Generic Fallback Grammar Questions (`docs/reports/GRAM002_EDITORIAL_REVIEW.json`)
- **Totals (verified live via `applyGrammarRuntimeOverrides`):** `154` raw lessons, `667` runtime questions (`144` curated/explicit per-choice explanations, **`523` generic fallback `choiceExplanations` across `135` lessons**).
- **Sources of the 523 fallback questions:**
  - `378` from `data/grammar/lessons.json#questions[]`
  - `145` from `data/grammar/lessons.json#exercises[]`
  - `0` from `assets/js/modules/grammar-overrides.js`
- **Structural integrity of all 667 runtime questions:** `0` invalid `answerIndex`, `0` duplicate choices, `0` duplicate stems, `0` rationales shorter than 30 characters.
- **Editorial buckets inside the 523 questions (no templated fake explanations generated):**
  - `166` `GOOD_BASE_RATIONALE_NEEDS_DISTRACTOR_BREAKDOWN` (have rule/tip + solid answer rationale; need per-distractor explanations).
  - `354` `NEEDS_PER_CHOICE_EXPLANATION` (valid base rationale; need per-distractor breakdown).
  - **`3` `LANGUAGE_AND_PER_CHOICE_EXPLANATION` (English-only base rationales requiring Vietnamese translation + distractor breakdown):**
    1. `verb-patterns-toeic` / `verb-patterns-toeic-ex-3`
    2. `toeic-wish-would-rather-it-is-time` / `toeic-wish-would-rather-it-is-time:1`
    3. `toeic-perfect-participle-having-v3` / `toeic-perfect-participle-having-v3:3`

### B. `DATA-001` & `DATA-002` — Vocabulary & Part 5 (`docs/reports/DATA_BACKLOG_REVIEW.json`)
- **3 normalized duplicate headword groups (`DATA-001`, `data/vocabulary/{N,P}.json`):**
  1. `non-compliance-n` (`uk=""`, `us="/ˌnɑːn.kəmˈplaɪ.əns/"`) vs `noncompliance-n` (`uk=""`, `us="/ˌnɑn.kəm.ˈplaɪ.əns/"`)
  2. `non-compliant-adj` (`uk=""`, `us="/ˌnɑːn.kəmˈplaɪ.ənt/"`) vs `noncompliant-adj` (`uk=""`, `us="/ˌnɑːn.kəmˈplaɪ.ənt/"`)
  3. `per-diem-n` (`uk=""`, `us="/ˌpɜːr ˈdiː.əm/"`) vs `perdiem-n` (`uk="/pər ˈdiː.əm/"`, `us="/pər ˈdiː.əm/"`)
- **UK/US IPA verification (`DATA-001`):** `441` words have `phonetic.uk === phonetic.us`; `46` match the rhotic/US-vowel heuristic (`27` match strict coda-`r` regex; prior audit reported `30` under a broader regex). `7` were previously spot-checked; **`39` remain unverified** (requires Cambridge/Oxford/MW lookup — never copy US IPA into UK IPA).
- **Missing fields (`DATA-002`):** `1,830` / `2,454` vocab words missing `phonetic.uk` (`0` missing `phonetic.us`), `1,725` missing `tips`, and **`2,443` / `4,003` Part 5 questions missing `tip`/`tips`** (`2,441` `approved`, `2` `archived-duplicate`, `0` `verified`).
- **ID suffix mismatch refinement (`DATA-002`):** Of `202` non-exact suffixes:
  - **`7` are genuine single-POS mismatches** (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`).
  - **`195` are shorthand (`-a` for `adj`), compound (`-nv`/`-vn`/`-nadj`, incl. `emergency-nadj`, `zero-nadj`), or secondary-sense POS matches.**
  - **Safety rule:** Do **not** rename any IDs without a one-time IndexedDB progress alias map.

### C. `DATA-003` & `DATA-004` — Media, Statuses, Batches & Unlinked Metadata (`docs/reports/DATA_BACKLOG_REVIEW.json`)
- **Listening (`337` items):** `243` active (`unset` editorialStatus) + `94` `reserve-pending-independent-review` (filtered out by `content.js:704`, `learn.js:1996/2072`). `0` active Part 1 items missing photos. `assets/listening/**` has **`0` real audio files** (`12` `.jpg` + `ATTRIBUTION.csv`), so Listening relies exclusively on Web Speech API TTS (variable voices, accent fidelity, and offline behavior across OSes).
- **Reading (`162` items):** `127` usable (`28` `unset`, `77` `approved`, `12` `verified`, `10` `internal-editorial-reviewed`) after excluding `13` `archived-reading-part5` (`loader.js:292`) and `22` `reserve-pending-independent-review` (`content.js:944`, `learn.js:2008/2084`).
- **39 `data/vocabulary/batch-*.json` files (`DATA-004`):** `39/39` are listed in `data/manifest.json`, `0/39` are loaded by runtime JS, and **`0` words across all 39 batches are missing from `A–Z.json`** → confirmed **historical provenance archives only**. `batch-027.json` is simply an absent number in the `001..040` sequence (no orphaned vocab found in the other 39 files).
- **5 unlinked `data/learning-path/*.json` files (`DATA-004`):** `5/5` listed in `data/manifest.json`, `0/5` loaded by runtime JS:
  - `foundation-reading-extended.json` (`13` passages) — **usable content** awaiting product decision.
  - `objective-criterion-map.json` (`1,163` mappings), `objective-outcomes.json` (`11` objectives), `objective-resource-map.json` (`11` objectives), `placement-objective-map.json` (`20` mappings) — **structured metadata** awaiting rubric/scoring UI decision.

---

## 3. Deliverables Generated (Read-Only Reports)
- `docs/reports/FINAL_ACCEPTANCE_AUDIT.md` (this report)
- `docs/reports/FINAL_ACCEPTANCE_ISSUES.json` (structured issue register with required fields)
- `docs/reports/GRAM002_EDITORIAL_REVIEW.json` (all 523 runtime fallback records)
- `docs/reports/DATA_BACKLOG_REVIEW.json` (complete `DATA-001..004` inventory)

## 4. Explicit Limitations
- Phase 1 did **not** edit any runtime JS/CSS/HTML/SW, `data/**`, or `assets/listening/**`.
- Phase 1 did **not** re-run `npm run qa` (read-only rule).
- GitHub commit SHAs and Run #2 (`50722538042`) SUCCESS status were reconciled from external acceptance metadata; `/app/applet` has no `.git` / GitHub API access to download raw CI step logs.
- No recommendation below has been auto-implemented.
