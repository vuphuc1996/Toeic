# DATA DUPLICATE AUDIT REPORT

## 1. Summary Table Across All Datasets

| Dataset | Total | Unique IDs | Dup IDs | Exact Content Dups | Action Taken |
|---|---:|---:|---:|---:|---|
| `data/vocabulary/[A-Z].json` | 2,423 | 2,423 | 0 | 1 headword (`per diem`) | Preserved both (`per-diem-n`, `perdiem-n`) to avoid orphaning user SRS |
| `data/ielts/academic-vocab-c1-c2.json` | 720 | **720** | **0** *(fixed from 20)* | 0 headwords | Second entry in each colliding pair reassigned to `ielts-acad-721`..`740` |
| `data/grammar/lessons.json` | 154 | 154 | 0 | 36 raw Q prompts (`0` after runtime overrides) | Unmodified (runtime override handles dedupe) |
| `data/practice/part5-sentence-completion.json` | 4,003 | 4,003 | 0 | `0` active (`106` archived-duplicate) | Unmodified (`287` near-dup template pairs logged) |
| `data/readings/reading-library.json` | 162 | 162 | 0 | 2 approved Part 7 same title (different passages) | Unmodified (logged in Remaining Issues) |
| `data/listening/listening-library.json` | 337 | 337 | 0 | 2 Part 2 dup prompts (both in `reserve`) | Unmodified (logged in Remaining Issues) |
| `data/related-terms.json` | 2,422 | — | — | 0 normalized dups | Clean |
| `data/verbs/irregular-verbs.json` | 150 | 150 | 0 | 0 | Clean |
| `data/categories.json` | 32 | 32 | 0 | 0 | Clean |
| `data/ielts/speaking-bank.json` | 17 | 17 | 0 | 0 | Clean |
| `data/ielts/writing-prompts.json` | 140 | 140 | 0 | 0 | Clean |
| `data/learning-path/placement-diagnostic.json` | 20 | 20 | 0 | 0 | Clean |

## 2. Resolved Critical Duplicate IDs (`academic-vocab-c1-c2.json`)

The 20 second-entry collisions (`ielts-acad-163`..`198`) that were shadowed by `D.acad.find(x => x.id === s)` have been reassigned sequentially to `ielts-acad-721`..`740`:
`abstain`, `accessible`, `adhere`, `affiliated`, `annualize`, `apportion`, `augmentative`, `authoritative`, `bottleneck`, `calibrate`, `commensurate`, `conjecture`, `consensus`, `conspicuous`, `defer`, `disseminator`, `diverge`, `efficacious`, `ensue`, `equivalency`.

Exact index-to-ID mapping is recorded in `docs/reports/DATA_CHANGES_TRACE.json` (`academicVocabIdFixes`).

## 3. Intentionally Preserved Variant Pairs (`data/vocabulary/`)
- `per-diem-n` vs `perdiem-n` (exact normalized headword match)
- `non-compliance-n` vs `noncompliance-n` (punctuation/space variant)
- `non-compliant-adj` vs `noncompliant-adj` (punctuation/space variant)

Not deleted because removing existing IDs risks orphaning learner progress stored in IndexedDB/localStorage.
