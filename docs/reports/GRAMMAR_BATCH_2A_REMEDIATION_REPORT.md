# Grammar Batches 2+ — Batch 2A Targeted Stem Fixes, Backlog Audit & Defect Remediation

- **Date:** 2027-01-02
- **Mode:** Evidence-Based Batch Implementation
- **Target:** `main`
- **Status:** `BATCH_2A_IMPLEMENTED_REMAINING_BACKLOG_HELD`
- **Git Status:** `LOCAL_GIT_UNAVAILABLE` (`.git` absent in workspace)

## 1. Governance Compliance

- **No blanket rewriting:** Only confirmed defects were remediated. Remaining generic-fallback items stay `HOLD`.
- **69 passed owner-approved runtime overrides untouched:** All 19 `DEC-009` Pilot overrides and 50 `DEC-011` Batch 1 overrides remain intact and passed 1,680 exhaustive permutation checks.
- **Preservation:** All 154 lesson IDs, 1,078 quiz IDs, 169 exercise IDs, 1,247 unique SRS keys, answer keys, Review Bank links, and protected datasets (Vocabulary, Reading, Listening, Part 5, audio assets) are unchanged.
- **No self-promotion:** `editorialStatus`, `ownerApprovalStatus`, and release eligibility remain untouched (`0/154` raw lessons human-reviewed, owner-approved, or release-eligible).

## 2. Targeted Stem Corrections Applied (`data/grammar/lessons.json`)

1. **`q-mka-1`** (`toeic-make-keep-find-object-adj`, `questions[0]`)
   - Before: `Automated templates make report writing much _____.`
   - After: `Automated templates make report writing much more _____.`
   - Reason: Degree adverb `much` cannot modify positive-degree gradable adjective `efficient`. Answer `efficient` (`answerIndex: 1`) preserved.
   - Override updated with 4 specific Vietnamese rationales (`minCE = 110`).
2. **`parts-of-speech-ex-1`** (`parts-of-speech`, `exercises[0]`)
   - Before: `The report was completed _____. Chọn dạng đúng của ‘accurate’. `
   - After: `The report was completed _____.`
   - Reason: Removed Vietnamese instruction and trailing space from English TOEIC stem. Existing rich runtime override preserved untouched (`resolvedStem === rawStem`, `minCE = 123`).
3. **`parts-of-speech-ex-2`** (`parts-of-speech`, `exercises[1]`)
   - Before: `We need a _____ solution. Chọn dạng đúng của ‘rely’. `
   - After: `We need a _____ solution.`
   - Reason: Removed Vietnamese instruction and trailing space from English TOEIC stem.
   - Override added with 4 specific Vietnamese rationales (`minCE = 100`).

## 3. Batch 2A Confirmed Feedback & Rationale Remediation (`assets/js/modules/grammar-overrides.js`)

All 13 verified target records (`12` modified in `grammar-overrides.js` + `parts-of-speech-ex-1` stem-only) pass `isGen: false`, `expHC: false`, `ceHC: false`, `ansEq: true`, `minCE >= 70`:

- **Quiz fallbacks remediated (2):**
  - `q-mka-1` (aligned with `much more efficient`)
  - `toeic-active-vs-passive-participles-feelings-q3` (eliminates generic fallback and warns learners `'helpingly'` is unnatural/rare; ID, stem, choices, `answerIndex: 0` preserved; stem/choice replacement stays `HOLD`)
- **Exercise ultra-brief `<35`-char fallbacks remediated (4 total including `parts-of-speech-ex-2`):**
  - `parts-of-speech-ex-2`
  - `modal-verbs-ex-1` (Vietnamese hint `(bắt buộc)` in stem kept `HOLD` outside 3 approved stem IDs)
  - `modal-verbs-ex-2`
  - `present-perfect-ex-1`
- **Confirmed terse rationales polished (6):**
  - `toeic-causative-have-get-make-let-q5`
  - `toeic-correlative-conjunctions-agreement-q3`
  - `toeic-perfect-participle-having-v3-q3`
  - `toeic-perfect-participle-having-v3-q5`
  - `toeic-modal-verbs-advice-necessity-q3`
  - `toeic-noun-modifiers-vs-adjectives-q3`

## 4. Read-Only Backlog Audit & Classification

- **Quiz generic fallbacks:** `324` → **`322`** remaining (`hasTip: 113`, `noTipGe60: 38`, `noTipLt60: 171`).
  - Valid intentional error distractors confirmed (NOT defects): `q-unc-5` (`furnitures`), `toeic-uncountable-business-nouns-q1` (`equipments`), `toeic-too-and-enough-structures-q4` (`fastly enough` / `too fastly`).
  - Regex false positive cleared: `toeic-indirect-questions-embedded-q5` (`how much _____?`).
  - Newly flagged `HOLD` findings (outside approved 3 stem IDs):
    - `toeic-perfect-participle-having-v3-q1`: borderline passive omission (`the plane cleared for takeoff` vs `was cleared`).
    - `toeic-prepositions-of-time-by-until-within-q1`: cross-bucket Jaccard `0.778` near-duplicate of Pilot-approved `prepositions-time-deadlines-toeic-ex-1`.
- **Exercise generic fallbacks:** `141` → **`137`** remaining.
  - Valid intentional error distractors confirmed: `nouns-countability-ex-2` (`equipments`), `countability-quantifiers-toeic-ex-3` (`informations`).
  - Valid format notes cleared: `sentence-svo-ex-1/2`, `text-cohesion-part6-toeic-ex-1..4`.
  - Stem format `HOLD`: `modal-verbs-ex-1` (`(bắt buộc)` cue in stem).
- **Near-duplicate / weak distractor:** `toeic-active-vs-passive-participles-feelings-q3` (Jaccard `0.75` vs Batch 1 `q-mka-3`) — feedback remediated; stem/choice rewrite remains `HOLD`.
- **6 deferred `DEC-011` items:** `q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1` — all 6 preserved as `HOLD`.

## 5. Effective Metrics After Batch 2A

- **Quiz specific 4-option rationales:** `756 / 1,078` (`70.1%`, up from `754`)
- **Exercise specific 4-option rationales:** `32 / 169` (`18.9%`, up from `28`)
- **Combined specific 4-option rationales:** `788 / 1,247` (`63.2%`, up from `782`)

## 6. Checksums & Protected Data Verification

### Updated Files & QA Guards
- `data/grammar/lessons.json`: SHA-1 `c7beeb1a1a5b6f302cdfced36302159709430daf` → `d85b780a72f7763b023c95a3ecd4a29d16d5d3a2` (`1,770,742` → `1,770,663` bytes; SHA-256 `37a7d8a3bb33ba7e8221b9ab2726b6d8ac9abd949b777c5eae93b6ecedfd6a8f`)
- `data/manifest.json`: SHA-1 `b0557fef8e26c4d654833e6c2ae01dc6936481cb` → `870e15f1f74c87bc5269041237d597aa1ddd6170` (SHA-256 `d17573dfb21d51baf9f3ab177b7d894815035f4d235f2c3a967b3ac3259c7a45`)
- `assets/js/modules/grammar-overrides.js`: SHA-1 `963d9f5721e1de4c67b2240160ab6224be2a467c` → `386b6dbfa8edb5ee6641aead4006df9163544af8` (`256,015` → `268,326` bytes; SHA-256 `a01e29a21587d36c9d8332ec47716209364a841d1d00f26bbce34462f381e4b6`)
- `data/**` aggregate SHA-256: `8377ae43f5fa0243d78547422977bba31e7313a33eb0f0378b7bd6edce4755b5` → `5ec8fbe290f88e5ee12d0e7a02b07d09ccfe9612ff09a921124e85eecfadaba5`
- Synchronized QA hash guards: `qa/verify_data_integrity.mjs`, `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs`, `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`, `qa/test_grammar_shuffle_explanations.mjs` (`324` → `322`).

### Protected Trees (100% Unchanged)
- `data/vocabulary`: `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
- `data/readings`: `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
- `data/listening`: `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
- `data/practice`: `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
- `assets/listening`: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

## 7. Verification Results

- `node qa/verify_data_integrity.mjs` — **PASS** (`92` files, `91/91` manifest entries, `self_excluded=true`, `13` audio files)
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`154` lessons, `1,078` Qs, `7,546` checks, `480` pilot, `1,200` batch1, `322` remaining fallback, `0` failures)
- `node qa/test_phase4a_grammar_srs.mjs` — **PASS** (`8,424` perms, SRS idempotent, UI persistence)
- `node qa/test_phase4b_grammar_expansion.mjs` — **PASS** (`1,247` unique SRS keys, `7,392` perms, UI persistence)
- `node qa/test_p1b.mjs` — **PASS**
- `node qa/test_srs_classification.mjs` — **PASS** (`21/21`)
- `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` — **PASS**
- `node qa/test_quality_corrections.mjs` — **PASS** (Playwright UI + responsive `320/390/768/820/1180/1366`)
- Build — **PASS**
- Lint — **PASS** (`28` runtime, `75` QA, `5` core JSON, `0` warnings, `0` errors)
