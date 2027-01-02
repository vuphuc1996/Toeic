# Phase 6C.3.8.21 — Grammar Batch 2B Remediation & Adjudication Report

- **Date:** 2027-01-02
- **Mode:** Controlled Evidence-Based Implementation
- **Target:** `main`
- **Status:** `BATCH_2B_IMPLEMENTED_REMAINING_BACKLOG_HELD`
- **Git / CI / Deploy Evidence:** `LOCAL_GIT_UNAVAILABLE` (`.git` absent; remote CI/deploy `NOT_RUN`)

## 1. Baseline Reconciliation (`DEC-009`, `DEC-011`, and Batch 2A)

- **`DEC-009` (`2026-12-21`):** `OWNER_APPROVED_19_OF_20_PILOT4_DEFERRED` — approves 19/20 pilot overrides in `assets/js/modules/grammar-overrides.js`; excludes Pilot `#4` (`parts-of-speech-ex-1`); does **not** authorize editing `data/grammar/lessons.json`.
- **`DEC-011` (`2026-12-23`):** `IMPLEMENTED_PUSHED_CI_VERIFIED_DEPLOYED` — approves 50 Batch 1 overrides in `assets/js/modules/grammar-overrides.js`; defers 6 substituted items (`q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`) and excludes 3 protected-data stem items (`parts-of-speech-ex-1`, `parts-of-speech-ex-2`, `q-mka-1`).
- **Why Batch 2A reduced generic fallbacks by 6 while remediating 12 records in `grammar-overrides.js` (zero double-counting):**
  - **6 generic-fallback items removed:** 2 quiz (`q-mka-1`, `toeic-active-vs-passive-participles-feelings-q3` → `324 → 322`) + 4 exercises (`parts-of-speech-ex-2`, `modal-verbs-ex-1`, `modal-verbs-ex-2`, `present-perfect-ex-1` → `141 → 137`).
  - **6 non-generic terse rationales polished (delta = 0 on fallback counts):** `toeic-causative-have-get-make-let-q5`, `toeic-correlative-conjunctions-agreement-q3`, `toeic-perfect-participle-having-v3-q3`, `toeic-perfect-participle-having-v3-q5`, `toeic-modal-verbs-advice-necessity-q3`, `toeic-noun-modifiers-vs-adjectives-q3`.
  - **Separate stem-only record:** `parts-of-speech-ex-1` was edited in `data/grammar/lessons.json` only (its existing rich override in `grammar-overrides.js` remained untouched).

## 2. Effective Grammar Counts (Before → After Batch 2B)

| Metric | Before Batch 2B | Delta | After Batch 2B |
|---|---:|---:|---:|
| Quiz specific 4-option rationales | 756 / 1,078 (70.1%) | +20 | **776 / 1,078 (72.0%)** |
| Quiz generic fallbacks | 322 | -20 | **302** |
| Exercise specific 4-option rationales | 32 / 169 (18.9%) | 0 | **32 / 169 (18.9%)** |
| Exercise generic fallbacks | 137 | 0 | **137** |
| Combined specific 4-option rationales | 788 / 1,247 (63.2%) | +20 | **808 / 1,247 (64.8%)** |
| Combined generic fallbacks | 459 | -20 | **439** |
| Unique SRS keys preserved | 1,247 | 0 | **1,247** |
| Owner-approved runtime overrides untouched | 69 | 0 | **69** |
| Raw lessons human-reviewed / owner-approved / release-eligible | 0 / 154 | 0 | **0 / 154** |

## 3. Priority A — Named-Item Adjudication

1. **`toeic-active-vs-passive-participles-feelings-q3`** — `REQUIRES_OWNER_DECISION` (no edit in Batch 2B). Unnatural distractor `'helpingly'`, objective drift (`find + O + adj`), and Jaccard `0.75` near-duplicate of Batch 1 `q-mka-3`. Feedback already warns learners about `'helpingly'` (Batch 2A); choice/stem replacement needs owner approval.
2. **`toeic-perfect-participle-having-v3-q1`** — `IMPLEMENTED_AND_VERIFIED` (explanation override) / `REQUIRES_OWNER_DECISION` (stem edit). Added 4-option explanation teaching `Having + V3/ed` and noting `'the plane cleared for takeoff'` omits passive `'was'`; stem left untouched.
3. **`toeic-prepositions-of-time-by-until-within-q1`** — `IMPLEMENTED_AND_VERIFIED` (explanation override) / `REQUIRES_OWNER_DECISION` (stem deduplication). Added 4-option contrast (`by` vs `until` vs `during` vs `for`, plus `within` duration); Pilot-approved `prepositions-time-deadlines-toeic-ex-1` untouched; cross-bucket Jaccard `0.778` stem rewrite held.
4. **`modal-verbs-ex-1`** — `REQUIRES_OWNER_DECISION` (no edit in Batch 2B). Vietnamese hint `(bắt buộc)` gives away `'must'`; feedback already upgraded in Batch 2A; stem left untouched pending explicit stem-edit approval.

## 4. Priority B — Six Deferred `DEC-011` Items

All 6 items remain **`HOLD`** (`q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`). None have received new owner approval or editorial sign-off satisfying the original `DEC-011` substitution gates.

## 5. Priority C — Remaining Generic Fallback Classification (459 → 439)

| Class | Quiz (Before 322 → After 302) | Exercises (137 unchanged) | Combined After (439) |
|---|---:|---:|---:|
| `GENERIC_BUT_ACCEPTABLE` | 219 → **213** | 105 | **318** |
| `GENERIC_AND_UNHELPFUL` | 93 → **83** | 32 | **115** |
| `HOLD_REQUIRES_EVIDENCE` | 6 → **6** | 0 | **6** |
| `INCORRECT_OR_MISLEADING` | 3 → **0** | 0 | **0** |
| `DUPLICATE_OR_REDUNDANT` | 1 → **0** | 0 | **0** |
| `MISSING` | 0 → **0** | 0 | **0** |
| `SPECIFIC_AND_USEFUL` | 0 → **0** | 0 | **0** |

### Newly Discovered Choice-Quality Defects (Held — Not Silently Edited)
- **`toeic-pronouns-reflexive-indefinite-q3`:** literal placeholder `'the other N'` inside choices array (`REQUIRES_OWNER_DECISION`).
- **`q-gvi-4`:** ungrammatical distractor typo `'to held'` inside choices array (`REQUIRES_OWNER_DECISION`).

## 6. Batch 2B Changed Records (20 Overrides in `assets/js/modules/grammar-overrides.js`)

- **3 `INCORRECT_OR_MISLEADING` fixes:** `q-cleft-1`, `q-dp-4`, `toeic-perfect-participle-having-v3-q1`
- **1 `DUPLICATE_OR_REDUNDANT` feedback fix:** `toeic-prepositions-of-time-by-until-within-q1`
- **16 high-impact confusable-rule overrides:** `q-int-5`, `q-wh-4`, `q-cc-5`, `q-cprep-2`, `q-cprep-3`, `q-cprep-5`, `q-gvi-5`, `toeic-subjunctive-demand-suggest-q1`, `toeic-make-used-to-vs-be-used-to-q2`, `toeic-purpose-result-clauses-q5`, `toeic-non-defining-relative-prep-whom-which-q5`, `toeic-sv-agreement-fractions-number-of-q1`, `toeic-sv-agreement-fractions-number-of-q2`, `toeic-compound-prepositions-owing-to-q5`, `toeic-emphatic-do-and-so-neither-agreement-q2`, `toeic-emphatic-do-and-so-neither-agreement-q3`

All 20 overrides preserve exact `id`, `question`, `choices`, `answerIndex`, and SRS key (`answerKeyDrift = 0`, `stemDrift = 0`, `choiceDrift = 0`).

## 7. Checksums (Before → After)

- **Modified file:** `assets/js/modules/grammar-overrides.js`
  - SHA-256: `a01e29a21587d36c9d8332ec47716209364a841d1d00f26bbce34462f381e4b6` → `b5471e6a4987dc8796a224c90bf3278489503cddfb7f6a2c6f366fbb78d71253` (`268,326` → `298,902` bytes)
- **Modified QA assertion:** `qa/test_grammar_shuffle_explanations.mjs` (`322` → `302`)
- **Verified unchanged (`100%` byte-for-byte):**
  - `data/grammar/lessons.json`: `37a7d8a3bb33ba7e8221b9ab2726b6d8ac9abd949b777c5eae93b6ecedfd6a8f`
  - `data/manifest.json`: `d17573dfb21d51baf9f3ab177b7d894815035f4d235f2c3a967b3ac3259c7a45`
  - `data/**` aggregate: `5ec8fbe290f88e5ee12d0e7a02b07d09ccfe9612ff09a921124e85eecfadaba5`
  - `data/vocabulary`: `b74feb5961a64008135ff1a1f30a382c135f5077a2c9b21ebf35b284036c627c`
  - `data/readings`: `8517c0bf6899275af445046969dcc43b13bc5bf1bb9a468fdff5c1df05dde551`
  - `data/listening`: `495c26741a8285678c7999d17aef13239cb08cc6de92d18fe813f4ce0a548fc1`
  - `data/practice`: `ce2b4930dd0b0fe7a3dd610c2cb6146c61dc4b75a28448e12866a43e4b06c361`
  - `assets/listening`: `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

## 8. QA, Build, Lint & Playwright Results

- `node qa/verify_data_integrity.mjs` — **PASS**
- `node qa/test_grammar_shuffle_explanations.mjs` — **PASS** (`302` remaining quiz fallback, `0` failures)
- `node qa/test_phase4a_grammar_srs.mjs` — **PASS**
- `node qa/test_phase4b_grammar_expansion.mjs` — **PASS** (`1,247` unique SRS keys)
- `node qa/test_p1b.mjs` — **PASS**
- `node qa/test_srs_classification.mjs` — **PASS** (`21/21`)
- `node qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` — **PASS**
- `node qa/test_quality_corrections.mjs` — **PASS** (Playwright UI + responsive `320/390/768/820/1180/1366`)
- Runtime identity drift check — **PASS** (`1,247` IDs, `0` key/stem/choice drift, `20/20` Batch 2B verified)
- Build — **PASS**
- Lint — **PASS** (`28` runtime, `75` QA, `5` core JSON, `0` warnings, `0` errors)
- Git / remote CI / deploy — **`LOCAL_GIT_UNAVAILABLE` / `NOT_RUN`**

## 9. Recommended Next Owner Decisions

1. Approve/reject choice & stem fixes for `toeic-active-vs-passive-participles-feelings-q3` (`'helpingly'`), `toeic-pronouns-reflexive-indefinite-q3` (`'the other N'`), and `q-gvi-4` (`'to held'`).
2. Approve/reject stem fixes for `toeic-perfect-participle-having-v3-q1` (`'was cleared for takeoff'`), `toeic-prepositions-of-time-by-until-within-q1` (deduplicate against Pilot `ex-1`), and `modal-verbs-ex-1` (remove `'(bắt buộc)'`).
3. Decide disposition of the 6 deferred `DEC-011` items (`q-advt-1`, `q-quant-3`, `q-subj-1`, `q-subj-2`, `q-subj-5`, `q-caus-1`).
4. Prioritize whether to run Batch 2C+ on the remaining `115` `GENERIC_AND_UNHELPFUL` items (`83` quiz + `32` exercises) and schedule independent human pedagogical review for release eligibility.
