# DATA REMAINING ISSUES & HONEST LIMITATIONS

No unverified data was fabricated to artificially clear audit counts.

## 1. Environment / Process
- **`LOCAL_GIT_UNVERIFIED`**: `/app/applet` contains no `.git` directory; branch `candidate` and commit hashes cannot be confirmed locally.
- **Historical Batch Ledger Gap**: `batch-027.json` is absent from `data/vocabulary/batch-*.json` (`39` files present).

## 2. Vocabulary (`2,454` words)
- **Missing `phonetic.uk`**: **`1,830`** unverified entries (`A1: 0`, `A2: 259`, `B1: 472`, `B2: 801`, `C1: 298`). Priority next: A2 (`259`) then B1 (`472`).
- **Remaining unverified `uk === us` US-marker entries**: `carte-n` (French loanword fragment), `decorum-n`, `expire-v`, `quorum-n`, `trigger-v` (plus `acquire-v`, `aspiring-a`, `augur-v`, `austere-a`, `belabor-v`, `candor-n`, `censure-v`, `conjecture-n` fetched in prior sprint without URL persisted in `VOCAB_IPA_PROVENANCE.json`).
- **Multi-sense duplicated `meaning_vi`+`definition_en`**: `106` entries requiring sense-by-sense editorial review.
- **ID-suffix vs `s0.pos` mismatch**: `69` entries (`*-nv`/`*-v` where noun sense appears first; `biodegradable-n` is `adj` only). Existing IDs intentionally preserved to protect saved user SRS state.
- **Preserved spelling variant pairs**: `per-diem-n`/`perdiem-n`, `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`.
- **Secondary fields**: `collocations` (`981` empty), `word_family`, `tips`, `synonyms`/`antonyms` (only populate when exact and natural).
- **Topic depth**: `HEALTHCARE` (`20`), `WEATHER` (`27`), `FOOD` (`27`) improved this phase and remain top candidates for Batch 5 expansion.

## 3. Academic Vocab (`data/ielts/academic-vocab-c1-c2.json`)
- **UK IPA**: `720 / 720` currently have `uk === us` (`112` contain US rhotic/`oʊ` markers). (Critical 20 duplicate IDs already **FIXED**.)

## 4. Grammar, Part 5, Reading & Listening
- **Grammar (`lessons.json`)**: `78` lessons have `< 5` questions or explanations `< 40` characters after runtime overrides.
- **Part 5 (`part5-sentence-completion.json`)**: `2,441` active (`p5-new-*`) entries lack `tip` and `optionExplanations`; `287` near-duplicate pairs (Jaccard `>= 0.75`).
- **Reading (`reading-library.json`)**: `28` `unclassified`, `22` `reserve-pending-independent-review`; `195` questions use `prompt` instead of `question` (runtime-compatible); `2` approved Part 7 passages share title `"Job Posting: Junior Supply Chain Analyst"` (different content).
- **Listening (`listening-library.json`)**: `243` `unclassified`, `94` `reserve-pending-independent-review`; `2` reserve Part 2 dup prompts; `111/145` Part 2 raw `answerIndex === 0` (mitigated at runtime by `listeningChoicePerm`).
