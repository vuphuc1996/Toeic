# FINAL ACCEPTANCE AUDIT — Phase 1.1 Reconciliation & Phase 2 Pilot Status

- **Audit Updated:** `2026-12-21T04:55:00+00:00`
- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`main` untouched)
- **External Commit Lineage (no `.git` inside `/app/applet`):**
  1. `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` — P0–P2 remediation, `qa/lint.mjs`, `.github/workflows/qa.yml`, SW `r19`
  2. `b34dc49e8766876df202052e882e5b21ab44af2e` — `bun.lock` sync repair → **GitHub Actions Run #2 (`50722538042`) SUCCESS**
  3. `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` — Phase 1 docs & read-only content audit → **GitHub Actions Run #3 (`50725608804`) SUCCESS** (`https://github.com/vuphuc1996/Toeic/actions/runs/50725608804`)
- **Local Phase 1.1 & Phase 2 Changes:** `LOCAL_ONLY_NOT_COMMITTED_OR_PUSHED` (`Run #4` = `NOT_RUN`)
- **Protected Baseline:** `data/**` (`89` files), `assets/listening/**` (`13` files), `data/grammar/lessons.json`, `data/manifest.json`, `sw.js`, `package.json`, `bun.lock`, `.github/workflows/qa.yml` — **ALL UNCHANGED**.

> **Traceability Note:** This file (`docs/reports/FINAL_ACCEPTANCE_AUDIT.md`) already existed prior to Phase 1 and was **modified** (not newly created) in Phase 1 and updated again in Phase 1.1. All original Phase 1 read-only evidence files (`GRAM002_EDITORIAL_REVIEW.json`, `DATA_BACKLOG_REVIEW.json`) remain untouched.

---

## 1. Executive Verdict

- **Automated P0–P2 & CI (at `21d9ef53`):** **PASS** (GitHub Actions **Run #3 `50725608804` SUCCESS**; Run #2 `50722538042` SUCCESS on `b34dc49e`).
- **Overall Acceptance Verdict:** **PARTIAL — NOT YET 100% COMPLETE**, because **`MOB-001`** remains **`NOT_TESTED`** across all 5 real-device verification checks:
  1. iOS Safari real device (cold-start PWA offline): `NOT_TESTED`
  2. Android Chrome real device (install, offline, storage quota eviction): `NOT_TESTED`
  3. VoiceOver / TalkBack screen readers: `NOT_TESTED`
  4. Hardware Web Speech API TTS voices: `NOT_TESTED`
  5. Live Speaking microphone recording: `NOT_TESTED`
- **Protected Assets (Verified Locally Unchanged):**
  - `data/**` (`89` files): `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
  - `assets/listening/**` (`13` files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
  - `data/grammar/lessons.json`: `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d`

---

## 2. Phase 1 Read-Only Findings + Phase 2 Pilot Delta

### A. `GRAM-002` — Grammar Explanations (`GRAM002_EDITORIAL_REVIEW.json` + `GRAM002_PILOT_REMEDIATION_REPORT.md`)
- **Phase 1 Read-Only Baseline (preserved untouched):** `154` raw lessons, `667` runtime questions (`144` curated/explicit, **`523` generic fallback `choiceExplanations` across `135` lessons**; `378` `questions[]`, `145` `exercises[]`; `0` invalid `answerIndex`, `0` dup choices, `0` dup stems, `0` `<30`-char rationales; `166` good base + rule/tip, `354` base only, **`3` English-only**).
- **Phase 2 Pilot (local in `assets/js/modules/grammar-overrides.js` per `DEC-009`):**
  - **`20` questions curated** with natural Vietnamese pedagogical explanations + per-distractor rationales (no hardcoded `A/B/C/D` letters), including **all `3` English-only items** + `17` representative items spanning all 7 categories (`WORD`, `VERB`, `MODIFIER`, `CLAUSE`, `SENTENCE`, `TENSE`, `OTHER`) and CEFR `A1–C1`.
  - Remaining runtime generic fallback count: **`503`** (`523 - 20`).
  - Verified across all **`4! = 24` permutations (`480` checks)** in `qa/test_grammar_shuffle_explanations.mjs`, with `data/grammar/lessons.json`, `manifest.json`, `qa.yml`, and baseline SHA-256 tests preserved untouched.
  - Note: `parts-of-speech-ex-1` stem contains trailing Vietnamese instruction (`"Chọn dạng đúng của ‘accurate’. "`) — flagged only, stem NOT altered.

### B. `DATA-001` & `DATA-002` — Vocabulary & Part 5 (`DATA_BACKLOG_REVIEW.json`, Roadmap Only)
- **3 normalized duplicate headword groups (`data/vocabulary/{N,P}.json`):** `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`, `per-diem-n`/`perdiem-n`.
- **UK/US IPA verification:** `441` `phonetic.uk === phonetic.us`; `46` rhotic/US-vowel heuristic (`27` strict coda-`r`; `7` prior spot-checked, **`39` unverified**).
- **Missing fields:** `1,830/2,454` missing `phonetic.uk` (`0` missing `phonetic.us`), `1,725` missing vocab `tips`, `2,443/4,003` Part 5 missing `tip`/`tips` (`2,441` approved, `2` archived-duplicate).
- **ID suffix mismatch:** `7` genuine single-POS mismatches (`biodegradable-n`, `enroll-n`, `nevertheless-adj`, `protective-n`, `recycle-n`, `renewable-n`, `sanitize-n`) vs `195` shorthand/compound/secondary-POS suffixes.

### C. `DATA-003` & `DATA-004` — Media, Statuses, Batches & Unlinked Metadata (`DATA_BACKLOG_REVIEW.json`, Roadmap Only)
- **Listening (`337`):** `243` active, `94` reserve (`content.js:704`, `learn.js:1996/2072`), `0` active Part 1 missing photos, `0` real audio files (`12` `.jpg` + `ATTRIBUTION.csv`).
- **Reading (`162`):** `127` usable after excluding `13` archived (`loader.js:292`) and `22` reserve (`content.js:944`, `learn.js:2008/2084`).
- **39 `batch-*.json`:** `39/39` in `manifest.json`, `0/39` in runtime JS, `0` missing words from `A–Z.json` (`batch-027.json` absent).
- **5 unlinked `learning-path/*.json`:** `5/5` in `manifest.json`, `0/5` in runtime JS (`foundation-reading-extended.json` `13` passages + 4 objective/placement metadata files).

---

## 3. Explicit Limitations
- Local `/app/applet` contains no `.git` / GitHub API access: raw Run #3 step logs were not downloaded, and Phase 1.1/Phase 2 edits are NOT yet committed, pushed, or executed in GitHub Actions Run #4.
- `DATA-001..004` were **not** edited (roadmap documented in `docs/reports/DATA_DEVELOPMENT_ROADMAP.md`).
- Remaining `503` grammar fallback items were **not** edited in Phase 2.
