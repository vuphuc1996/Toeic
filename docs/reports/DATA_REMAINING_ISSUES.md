# DATA REMAINING ISSUES & HONEST LIMITATIONS

No unverified data was fabricated to artificially clear audit counts. All remaining gaps are explicitly cataloged below for subsequent verified sprints.

---

## 1. Environment / Process
- **`LOCAL_GIT_UNVERIFIED`**: `/app/applet` contains no `.git` directory; branch `candidate` and commit hashes could not be verified locally.
- **Historical Batch Ledger Gap**: `batch-027.json` is absent from `data/vocabulary/batch-*.json` (39 batch files present).
- **Pre-existing Stale Manifest Hashes**: `9` untouched files (`N.json`, `Q.json`, `writing-prompts.json`, `b1-c1.json`, `pre-a1-a1.json`, `listening-library.json`, `part5-sentence-completion.json`, `reading-library.json`, `related-terms.json`) had outdated SHA-1 hashes in `data/manifest.json` prior to this sprint; their hashes inside `manifest.json` were synced without altering those files.

## 2. Vocabulary (`data/vocabulary/[A-Z].json`)
- **Missing `phonetic.uk`**: **`1,830`** remaining unverified entries (`A1: 0`, `A2: 259`, `B1: 472`, `B2: 801`, `C1: 298`). Full list summary in `docs/reports/VOCAB_IPA_UK_AUDIT.json`.
- **US-in-UK Phonetic Suspects**: **`103`** remaining `uk === us` entries matching US-specific IPA markers (`[ɚɝ]`, `oʊ`, rhotic `r`, etc.).
- **`carte-n` Loanword Fragment**: Entry mixes *à la carte* and *carte blanche*; skipped IPA update pending editorial split/review.
- **Multi-sense Duplicate Text**: `106` multi-sense entries duplicate identical `meaning_vi` + `definition_en` across two POS entries.
- **ID-suffix vs `s0.pos` Mismatch**: `69` entries (mostly `*-nv`/`*-v` where noun sense appears first; `biodegradable-n` has `adj` sense only).
- **Secondary Enrichment Gaps**: `981` empty `collocations`, `2,092` empty `word_family`, `1,700` empty `tips`, `1,988` missing `synonyms`, `2,214` missing `antonyms`.
- **Preserved Spelling Variants**: `per-diem-n`/`perdiem-n`, `non-compliance-n`/`noncompliance-n`, `non-compliant-adj`/`noncompliant-adj`.
- **Stem False Positives**: `duty-n` example uses `duties`; `r-sum-n` example uses `résumé`.

## 3. Academic Vocab (`data/ielts/academic-vocab-c1-c2.json`)
- **UK IPA**: `720 / 720` currently have `uk === us` (`112` contain US rhotic/`oʊ` markers).

## 4. Grammar, Practice, Reading & Listening
- **Grammar (`lessons.json`)**: `78` lessons have `< 5` questions or explanations `< 40` characters after runtime overrides.
- **Part 5 (`part5-sentence-completion.json`)**: `2,441` active (`p5-new-*`) entries lack `tip` and `optionExplanations`; `287` near-duplicate pairs (Jaccard `>= 0.75`), including template frames like `"The {NOUN} must be _____ before the end of the day."`.
- **Reading (`reading-library.json`)**: `28` `unclassified`, `22` `reserve-pending-independent-review`; `195` questions use `prompt` instead of `question`; `2` approved Part 7 passages share title `"Job Posting: Junior Supply Chain Analyst"` (different content); `6` reserve Part 7 items share title `"Part 7"`.
- **Listening (`listening-library.json`)**: `243` `unclassified`, `94` `reserve-pending-independent-review`; `2` reserve Part 2 duplicate prompts; `111/145` Part 2 raw `answerIndex === 0` (mitigated at runtime by `listeningChoicePerm` in `content.js`).
