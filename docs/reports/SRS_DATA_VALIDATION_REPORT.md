# SRS DATA VALIDATION REPORT

## 1. Compatibility & Schema Validation (`2,423` words)

| Validation Rule | Result | Details |
|---|---|---|
| Unique stable IDs | PASS | `2,423 / 2,423` unique IDs; zero pre-existing IDs altered or deleted |
| Testable via `isWordTestable()` logic | PASS | `2,423 / 2,423` testable (`untestable: 0`) |
| Short words (`< 4` letters) | PASS | `13` words; all have `meaning_vi` so ABCD mode works cleanly |
| `examples[0].en` + `vi` present | PASS | `2,423 / 2,423` |
| `meaning_vi` + `definition_en` present | PASS | `2,423 / 2,423` |
| `phonetic.us` present | PASS | `2,423 / 2,423` |
| `cefr_level` & `senses[].pos` valid | PASS | `0` invalid CEFR, `0` invalid POS |
| `topics[]` valid against `categories.json` | PASS | `0` unknown topic IDs |
| Academic Vocab ID collision fix | PASS | `academic-vocab-c1-c2.json`: `720 / 720` unique IDs (`0` shadowed entries) |

## 2. Backward Compatibility Guarantees
- **Zero existing vocabulary IDs deleted, renamed, or merged** (`per-diem-n`/`perdiem-n`, `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj` intentionally preserved to protect saved user SRS/IndexedDB/localStorage records).
- **Zero Grammar, Part 5, Part 6/7, or Listening `id`/`answerIndex`/choice order modified.**
- **`assets/listening/**` SHA-256 unchanged.**
- **Note on Node direct import test of `learn.js`:** Direct CLI import of `assets/js/modules/learn.js` fails in bare Node (`addEventListener is not defined`, browser module). Full browser/SRS verification runs through Playwright in `npm run qa` (`test_flashcard_learning_flow.mjs`, `test_srs_classification.mjs`, `test_hardening_phase.mjs`, etc.).

## 3. Cross-Dataset Structural Compatibility
- **Grammar (`data/grammar/lessons.json`):** `154` lessons, `0` duplicate IDs; runtime overrides yield `667` questions with `0` duplicate prompts.
- **Part 5 (`data/practice/part5-sentence-completion.json`):** `4,003` items (`sentence` field schema), `0` dup IDs, `0` active exact duplicates.
- **Reading (`data/readings/reading-library.json`):** `162` passages, `0` dup IDs, `0` Part 6 blank mismatches.
- **Listening (`data/listening/listening-library.json`):** `337` items (`710` Qs), `0` dup IDs, `12/12` Part 1 photo files verified on disk.
- **Learning Path & Placement:** `pre-a1-a1.json` (`23` lessons, `230` QB), `b1-c1.json` (`30` lessons, `300` QB), `placement-diagnostic.json` (`20` Qs using `prompt` + `rationale`).
