# PHASE 6C.3.8.16B — IPA SOURCE-HOLD RESOLUTION

**Status:** `PARTIAL_WITH_REMAINING_SOURCE_HOLDS`  
**Mode:** `CONTROLLED SOURCE-VERIFIED IMPLEMENTATION`  
**Date:** `2026-12-30`  
**Prerequisite:** `Phase 6C.3.8.16A — PARTIAL_WITH_SOURCE_HOLDS`  
**Git Status:** `LOCAL_GIT_UNAVAILABLE` (no `.git` directory in workspace)

---

## 1. Executive Summary & Final Reconciliation

Using the original **30** IPA targets from Phase 6C.3.8.15 (`CORRECTED + VERIFIED_NO_CHANGE + HOLD = 30`):

- **`CORRECTED`: `16`** (`16` corrected in Phase 16A; **`0`** additional runtime edits justified in Phase 16B).
- **`VERIFIED_NO_CHANGE`: `3`** (`occur-v` reconciled from Phase 16A, plus **`deter-v`** and **`detour-n`** promoted from the 13-target Phase 16B allowlist after direct character-for-character verification against live Cambridge CALD + the repository's established flat linking-`/r/` convention).
- **`HOLD`: `11`** (unresolved targets lacking whole-headword written IPA in Cambridge Dictionary).
- **Formula check:** **`16 + 3 + 11 = 30`** (`0 + 2 + 11 = 13` within the 13-target Phase 16B allowlist).

No Vocabulary JSON files, `data/manifest.json`, `qa/*.mjs`, runtime JS/CSS/HTML files, `sw.js`, learner data, or governance fields were altered during Phase 16B.

---

## 2. Original 13-Target Allowlist & `occur-v` Reconciliation

### 2.1 `occur-v` Disposition (`VERIFIED_NO_CHANGE`)

- **Record:** `occur-v` (`data/vocabulary/O.json`, `word: "occur"`, `pos: "v"`) — current `phonetic.uk: "/əˈkɜːr/"`, `phonetic.us: "/əˈkɜːr/"`.
- **Live Evidence (`2026-12-30`):** Cambridge CALD (`https://dictionary.cambridge.org/dictionary/english/occur`, HTTP 200) renders UK `/əˈkɜː<span class="sp dsp">r</span>/`; Oxford (`https://www.oxfordlearnersdictionaries.com/definition/english/occur`, HTTP 200) renders BrE `/əˈkɜː(r)/`.
- **Decision:** **`VERIFIED_NO_CHANGE`** (record untouched; excluded from unresolved `HOLD`s). Under the repository's established flat linking-`/r/` convention (`prosper-v`, `caretaker-n`, `foreclosure-n`, `shareholder-n`, `deplore-v`), Cambridge's superscript `<span class="sp dsp">r</span>` flattens to plain `r`, making `/əˈkɜːr/` an exact character-for-character match.

### 2.2 Per-Target Source-Verification Ledger (All 13 Allowlist Targets)

Accessed live via direct HTTP GET on **`2026-12-30`** against **Cambridge Dictionary (primary)** and **Oxford Learner's Dictionaries (secondary)**.

| # | ID | Shard | Current `uk` / `us` | Flagged Field & Defect | Cambridge Primary Check | Oxford Secondary Cross-Check | Decision | Justification / Evidence Limitation |
|---|---|---|---|---|---|---|---|---|
| 1 | `deter-v` | `D` | `uk: /dɪˈtɜːr/`<br>`us: /dɪˈtɜːr/` | `phonetic.uk` final `/ɜːr/` regex flag | `.../deter` (200): CALD & CBED UK `/dɪˈtɜː<dsp>r</dsp>/` → flat **`/dɪˈtɜːr/`** | `.../deter` (200): BrE `/dɪˈtɜː(r)/`, NAmE `/dɪˈtɜːr/` | **`VERIFIED_NO_CHANGE`** | Exact character-for-character match to Cambridge flat linking-`/r/`. Excluded `uk===us` `phonetic.us` & stale `auditIssues` untouched per Section 7. |
| 2 | `detour-n` | `D` | `uk: /ˈdiː.tɔːr/`<br>`us: /ˈdiː.tʊr/` | `phonetic.uk` final `/ɔːr/` regex flag | `.../detour` (200): CALD UK `/ˈdiː.tɔː<dsp>r</dsp>/` → flat **`/ˈdiː.tɔːr/`**; US **`/ˈdiː.tʊr/`** | `.../detour_1` (200): BrE `/ˈdiːtʊə(r)/`, NAmE `/ˈdiːtʊr/` | **`VERIFIED_NO_CHANGE`** | Already `VERIFIED_IPA_CAMBRIDGE`; both `uk` (flat linking-`/r/`) and `us` match live Cambridge CALD character-for-character. |
| 3 | `carte-n` | `C` | `uk: /kɑːrt/`<br>`us: /kɑːrt/` | `phonetic.uk` final non-schwa `/ɑːrt/` | `.../carte` → redirects to `a-la-carte?q=carte` (`/ˌælə ˈkɑːt/`) | `.../carte` → 404 (search → `a-la-carte?q=carte`) | **`HOLD`** | No standalone `'carte'` entry in Cambridge or Oxford; inferring from `'à la carte'` excluded by Section 3. |
| 4 | `per-diem-n` | `P` | `uk: /ˌpɜːr ˈdiː.əm/`<br>`us: /ˌpɜːr ˈdiː.əm/` | `phonetic.uk` pre-consonantal `/ɜːr/` | `.../per-diem` (200): canonical entry exists (`0` IPA spans; UK `epd22042.mp3` audio only) | `.../per-diem_1` & `_2` (200): BrE `/ˌpɜː ˈdiːem/`, NAmE `/ˌpɜːr ˈdiːem/` | **`HOLD`** | Cambridge omits written IPA; Oxford alone cannot authorize changes under Section 2, and Oxford `/ˌpɜː ˈdiːem/` diverges in `/em/` vs `/əm/`. |
| 5 | `perdiem-n` | `P` | `uk: /pər ˈdiː.əm/`<br>`us: /pər ˈdiː.əm/` | `phonetic.uk` pre-consonantal `/ər/` | `.../perdiem` → `/` (`spellcheck/?q=perdiem`; no entry) | `.../perdiem` → 404 (`spellcheck/?q=perdiem`) | **`HOLD`** | Separate protected record (`word: "per diem"`): no `'perdiem'` entry, `'per-diem'` in Cambridge lacks written IPA, and Oxford `/ˌpɜː ˈdiːem/` diverges on stress & vowel. |
| 6 | `certificate-of-origin-n` | `C` | `uk: /sərˈtɪf.ə.kət əv ˈɔːr.ə.dʒɪn/`<br>`us: same` | `phonetic.uk` compound `/ər/`, `/ɔːr/` | `.../certificate-of-origin` (200): canonical entry (`0` IPA spans; audio only) | `.../certificate-of-origin` → 404 | **`HOLD`** | Compound lacks whole-headword written IPA; synthetic component concatenation excluded by Section 3. |
| 7 | `ductwork-n` | `D` | `uk: /ˈdʌkt.wɜːrk/`<br>`us: /ˈdʌkt.wɜːrk/` | `phonetic.uk` pre-consonantal `/ɜːrk/` | `.../ductwork` → `/` (`spellcheck/?q=ductwork`; no entry) | `.../ductwork` → 404 | **`HOLD`** | Compound lacks whole-headword entry in Cambridge or Oxford; synthetic assembly excluded by Section 3. |
| 8 | `employee-turnover-n` | `E` | `uk: /ɪmˈplɔɪ.iː ˈtɜːrnˌəʊ.və/`<br>`us: /ɪmˈplɔɪ.iː ˈtɜːrnˌoʊ.vər/` | `phonetic.uk` pre-consonantal `/ɜːrn/` | `.../employee-turnover` (200): canonical entry (`0` IPA spans; audio only) | `.../employee-turnover` → 404 | **`HOLD`** | Compound lacks whole-headword written IPA; concatenating `'employee' + 'turnover'` excluded by Section 3. |
| 9 | `performance-appraisal-n` | `P` | `uk: /pərˈfɔː.məns əˈpreɪ.zəl/`<br>`us: /pərˈfɔːr.məns əˈpreɪ.zəl/` | `phonetic.uk` pre-consonantal `/ər/` | `.../performance-appraisal` (200): canonical entry (`0` IPA spans; audio only) | `.../performance-appraisal` → 404 | **`HOLD`** | Compound lacks whole-headword written IPA; component assembly excluded by Section 3. |
| 10 | `reimbursement-form-n` | `R` | `uk: /ˌriː.ɪmˈbɜːrs.mənt fɔːm/`<br>`us: /ˌriː.ɪmˈbɜːrs.mənt fɔːrm/` | `phonetic.uk` pre-consonantal `/ɜːrs/` | `.../reimbursement-form` → `/` (`spellcheck`; no entry) | `.../reimbursement-form` → 404 | **`HOLD`** | Compound lacks whole-headword entry in Cambridge or Oxford; component assembly excluded by Section 3. |
| 11 | `tuition-reimbursement-n` | `T` | `uk: /tuːˈɪʃ.ən ˌriː.ɪmˈbɜːrs.mənt/`<br>`us: same` | `phonetic.uk` pre-consonantal `/ɜːrs/` | `.../tuition-reimbursement` → `/` (`spellcheck`; no entry) | `.../tuition-reimbursement` → 404 | **`HOLD`** | Compound lacks whole-headword entry (`tuition` also diverges UK `/tʃuː/` vs US `/tuː/`); component assembly excluded by Section 3. |
| 12 | `workforce-planning-n` | `W` | `uk: /ˈwɜːrk.fɔːs ˈplæn.ɪŋ/`<br>`us: /ˈwɜːrk.fɔːrs ˈplæn.ɪŋ/` | `phonetic.uk` pre-consonantal `/ɜːrk/` | `.../workforce-planning` → `/` (`spellcheck`; no entry) | `.../workforce-planning` → 404 | **`HOLD`** | Compound lacks whole-headword entry in Cambridge or Oxford; component assembly excluded by Section 3. |
| 13 | `workplace-safety-n` | `W` | `uk: /ˈwɜːrk.pleɪs ˈseɪf.ti/`<br>`us: same` | `phonetic.uk` pre-consonantal `/ɜːrk/` | `.../workplace-safety` → redirects `safety?q=workplace-safety` | `.../workplace-safety` → 404 | **`HOLD`** | Compound lacks whole-headword entry in Cambridge (`safety` only) or Oxford; component assembly excluded by Section 3. |

*(Pre-existing mandatory HOLDs `dogmatic-a` [`/dɒɡˈmætɪk/`] and `impromptu-adj` [`/ɪmˈprɑːmp.tuː/`] remain untouched outside the 13/30 scope.)*

---

## 3. Corrected Targets & Protected Prior Baselines

### 3.1 Phase 16B Newly Corrected Targets (`0`)

None — **0** of the 13 Phase 16B targets had unambiguous primary-source evidence justifying a runtime IPA edit (`2` verified compliant with no change; `11` retained on `HOLD`).

### 3.2 Phase 16A Corrections Verified Preserved (`16/16` IPA + `coerce-v` P0)

All **16** Phase 16A IPA edits (`adverse-adj`, `affirm-v`, `amortizable-adj`, `assert-v`, `avert-v`, `caretaker-n`, `commerce-n`, `covert-a` `us`, `firm-n`, `foreclose-v`, `foreclosure-n`, `observe-v`, `paperwork-n`, `shareholder-n`, `underline-v`, `undermine-v`) and **`coerce-v`** (`"Managers must not coerce staff into signing revised contracts without proper legal review."`) match their Phase 16A values byte-for-byte.

### 3.3 Earlier Baselines Verified Preserved

- **31/31** Phase 6C.3.8.13 (`28`) + Phase 6C.3.8.13C (`3`) IPA corrections preserved byte-for-byte.
- **2,454** Vocabulary records, **2,454** unique IDs, **2,619** senses, **2,620** examples.
- **158/158** multi-sense example coverage (**40/40** original P0, **70/70** original P1, **3/3** edge cases, **1/1** `date-nv` P2).
- Separate `per-diem-n` and `perdiem-n` records intact.

---

## 4. Files Changed, Checksums & Manifest/Integrity Verification

- **Changed files in Phase 16B:** Only the two new reports:
  - `docs/reports/PHASE_6C_3_8_16B_IPA_SOURCE_HOLD_RESOLUTION.md`
  - `docs/reports/PHASE_6C_3_8_16B_IPA_SOURCE_HOLD_RESOLUTION.json`
- **Unmodified shards / manifest / runtime / QA:** **0** Vocabulary shards modified, **0** `data/manifest.json` changes, **0** `qa/*.mjs` changes, **0** runtime/CSS/HTML changes, `sw.js` **`toeic-workspace-shell-v2.96.18-r27`** unchanged.
- **Verified Checksums:**
  - `data/manifest.json`: SHA-1 `382c66cf50a3c929ad25ad64e6513294d67497c8`, SHA-256 `cbdb418fd4fceb274a2c09934c20f52bd6a5b99887769de05ca85d387c70af15` (`91/91` entries matching, `self_excluded=true`).
  - `data/**` (`92` files): SHA-256 `777b51390b8b79322c0272a23772045555b3753962f65b5657d0c3720a28e858`.
  - `assets/listening` (`13` files): SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`.
  - All 12 candidate shards (`A, C, D, E, F, O, P, R, S, T, U, W`) verified byte-for-byte unchanged relative to Phase 16A completion.

---

## 5. Build, Lint & QA Results + Limitations

- **Build (`compile_applet` / `npm run build`):** **PASS**
- **Lint (`lint_applet` / `npm run lint`):** **PASS** (`25` runtime, `71` QA, `5` core JSON, `0` warnings, `0` errors)
- **Data Integrity (`node qa/verify_data_integrity.mjs`):** **PASS** (`92` data files, `91/91` manifest SHA-1 matches, `13/13` audio)
- **Dedicated 16B & Regression Script:** **PASS** (`13/13` allowlist checked, `occur-v` `VERIFIED_NO_CHANGE`, `16/16` 16A intact, `31/31` prior IPA intact, `coerce-v` intact, `158/158` multi-sense intact)
- **Existing 28 QA Suites:** **28/28 PASS** (`0` failures, `0` skipped; note: single-command `npm run qa` exceeded the harness 360s timeout during `test_flashcard_learning_flow`, so the remaining 6 suites were run directly in sequence and all passed).
- **Remaining Limitations:** 11 HOLDs cannot be resolved automatically without fabricating component transcriptions or bypassing Cambridge Dictionary as primary source where Cambridge provides audio-only entries without written IPA or omits multi-word/compound headwords.

---

## 6. Out-of-Scope & Git/Release Status

- **Runtime / `sw.js` / Learner Data / Governance / Excluded Backlogs (`933` `uk===us`, `124` `verb_forms`, `1,473` collocations, etc.):** **NONE modified** (`toeic-workspace-shell-v2.96.18-r27` intact).
- **Git commit/push, GitHub Actions, Pages deployment, learner release:** **`NOT_EXECUTED`** (`LOCAL_GIT_UNAVAILABLE`).
