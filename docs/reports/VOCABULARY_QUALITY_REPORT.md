# VOCABULARY QUALITY REPORT

- **Dataset:** `data/vocabulary/[A-Z].json` (`26` shards, **`2,454`** words)
- **Core fields (`id`, `word`, `phonetic.us`, `pos`, `cefr`, `meaning_vi`, `definition_en`, `examples[0].en/vi`, valid `topics[]`):** **`2,454 / 2,454` PASS** (`0` parse errors, `0` dup IDs, `0` unknown topics, `0` missing core fields)

## Key Quality Improvements Completed
- **A1 UK IPA coverage:** **`65 / 65` (`100%`)** verified via Cambridge Dictionary.
- **Heteronyms missing UK IPA:** **`8 / 8` fixed** with noun/verb stress notes in `tips`.
- **Flagged entries (`teleconference`, `valet`, `inauguration`):** **`3 / 3` independently verified & FIXED** against Cambridge & Oxford.
- **Suspect `uk === us` US-marker audit:** **`74` FIXED**, **`16` VERIFIED_NO_CHANGE** (valid Cambridge linking-r UK IPAs). `diffUkUs` rose from `0` → **`183`**; `sameUkUs` matching US-marker regex fell from `140` → **`31`** (`15` remaining unverified; see `VOCABULARY_IPA_UK_AUDIT_REPORT.md`).
- **Curated additions (`+70` words):** Every new word includes verified US/UK IPA, TOEIC bilingual example, collocations, valid topics, synonyms/antonyms where exact, and `verb_forms` for verbs.

## Remaining Unmodified Gaps (Honest Baseline)
- Missing `phonetic.uk`: **`1,830`** (`A1: 0`, `A2: 259`, `B1: 472`, `B2: 801`, `C1: 298`).
- Multi-sense duplicate text: `106` entries.
- ID-suffix vs `s0.pos` nuance: `69` entries (existing IDs preserved for SRS safety).
- Secondary enrichment fields: `collocations` (`981` empty), `word_family` (`2,123` empty), `tips` (`1,725` empty), `senses[0].synonyms` (`1,995` empty), `senses[0].antonyms` (`2,238` empty; not required for every word).
