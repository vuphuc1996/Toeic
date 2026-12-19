# VOCABULARY QUALITY REPORT

- **Dataset:** `data/vocabulary/[A-Z].json` (`26` shards)
- **Before:** `2,384` entries
- **After:** `2,423` entries (`+39`)

---

## 1. Core Field Completeness (`2,423 / 2,423`)

| Check | Before | After | Status |
|---|---:|---:|---|
| JSON Parse Errors | 0 | 0 | PASS |
| Duplicate IDs | 0 | 0 | PASS |
| Shard `total` Mismatch | 0 | 0 | PASS |
| Manifest `letters` / `cefrLevels` / `totalWords` Mismatch | 0 | 0 | PASS |
| Unknown Topic IDs (vs `categories.json`) | 0 | 0 | PASS |
| Invalid CEFR / POS | 0 | 0 | PASS |
| Missing `meaning_vi` / `definition_en` | 0 | 0 | PASS |
| `definition_en === meaning_vi` | 0 | 0 | PASS |
| Missing `examples[0].en` or `examples[0].vi` | 0 | 0 | PASS |
| Missing `phonetic.us` | 0 | 0 | PASS |

---

## 2. UK IPA (`phonetic.uk`) Audit & Repairs

Source for all added/corrected UK IPAs: **Cambridge Dictionary (UK)**. Unverified entries were **not** guessed or fabricated.

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| Total words | 2,384 | 2,423 | +39 |
| Missing `phonetic.uk` | 1,903 | **1,830** | **-73** |
| `phonetic.uk === phonetic.us` | 481 | 504 | +23 |
| `phonetic.uk !== phonetic.us` | **0** | **89** | **+89** |
| `uk === us` matching US-specific markers | 140* | **103** | **-37** |

*\*Note: Pre-change count used earlier audit regex; post-change count uses `[ɚɝ]|oʊ|ɑː[nkrs]|ɔːr|ɜːr|ɪər|eər|ʊər|t̬|r(?=[bcdfghjklmnpqrstvwxz.ˈˌ/]|$)`.*

### Breakdown of `missingUk` by CEFR

| CEFR | Before | After | Remaining |
|---|---:|---:|---|
| **A1** | 65 | **0** | Complete (65/65 verified) |
| A2 | 264 | 259 | 259 pending verification |
| B1 | 475 | 472 | 472 pending verification |
| B2 | 801 | 801 | 801 pending verification |
| C1 | 298 | 298 | 298 pending verification |

### Breakdown of `89` entries with `uk !== us`
- `30` from verified A1 batch
- `8` from verified heteronyms (`contract-v`, `record-v`, `permit-v`, `project-v`, `progress-v`, `produce-v`, `research-v`, `survey-v`)
- `26` from verified US-in-UK corrections
- `25` from newly added 39-word TOEIC expansion batch

---

## 3. Secondary Content Enrichment Gaps (Unmodified — Logged Honestly)

| Field | Empty / Missing Count (of 2,423) | Notes |
|---|---:|---|
| `collocations` empty | 981 | All 39 newly added words include collocations |
| `word_family` empty | 2,092 | Future enrichment phase |
| `tips` empty | 1,700 | Added stress notes to 8 heteronyms + `recall-v`, `sublease-n`, `refreshment-n` |
| `senses[0].synonyms` empty | 1,988 | Newly added words include synonyms where exact |
| `senses[0].antonyms` empty | 2,214 | Newly added words include antonyms where exact |
| Multi-sense duplicated `meaning_vi`+`definition_en` | 106 | Existing entries untouched to avoid unverified rewrites |
