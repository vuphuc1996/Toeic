# DATA MASTER AUDIT REPORT — TOEIC Data Quality & Vocabulary Development

- **Target branch:** `candidate` (`main` untouched)
- **Git status:** `LOCAL_GIT_UNVERIFIED` (no `.git` directory in workspace `/app/applet`)
- **Scope:** DATA 100% — zero CSS, HTML, layout, responsive, animation, navigation, or UI/UX modifications; zero runtime JS modifications required
- **Pre-change `data/**` SHA-256:** `640de4fbca22c519274c1e67c2a50f64e4c62d3772c3884ed08b3542742e2690`
- **Post-change `data/**` SHA-256:** `b8cf1ba41fb570b239f165f2904893c43ae20bfc7ec38588c86aac9d4b922c52`
- **`assets/listening/**` SHA-256:** `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (**UNCHANGED**)

---

## 1. Full Dataset Inventory (`89` JSON files)

| Dataset | File(s) | Records | Unique IDs | Dup IDs | Parse | Status |
|---|---|---:|---:|---:|---|---|
| Manifest | `data/manifest.json` | 1 | — | — | PASS | Synced (`totalWords: 2423`, `ieltsBridge` counts, `88/88` SHA-1 integrity) |
| Core Vocabulary A–Z | `data/vocabulary/[A-Z].json` (26) | 2,423 | 2,423 | 0 | PASS | Expanded (+39), UK IPA verified (+73 added, 26 US→UK fixed) |
| Vocab Batch Ledgers | `data/vocabulary/batch-*.json` (39) | 842 | — | 0 | PASS | `batch-027.json` missing (historical gap); untouched |
| Academic Vocab C1–C2 | `data/ielts/academic-vocab-c1-c2.json` | 720 | **720** | **0** *(was 20)* | PASS | **CRITICAL FIXED**: 20 colliding IDs reassigned to `ielts-acad-721`..`740` |
| IELTS Speaking Bank | `data/ielts/speaking-bank.json` | 17 sets | 17 | 0 | PASS | Manifest count synced (`12` → `17`) |
| IELTS Writing Prompts | `data/ielts/writing-prompts.json` | 140 | 140 | 0 | PASS | Manifest count synced (`14` → `140`) |
| Grammar Lessons | `data/grammar/lessons.json` | 154 | 154 | 0 | PASS | `770` raw Qs; `667` runtime-overridden Qs (`0` dup prompts) |
| Part 5 Practice | `data/practice/part5-sentence-completion.json` | 4,003 | 4,003 | 0 | PASS | `approved: 3389`, `verified: 508`, `archived-duplicate: 106` |
| Reading Library | `data/readings/reading-library.json` | 162 | 162 | 0 | PASS | `127` active, `22` reserve, `13` archived-reading-part5 |
| Listening Library | `data/listening/listening-library.json` | 337 | 337 | 0 | PASS | `710` Qs; `12/12` Part 1 photos verified in `assets/listening/` |
| Related Terms | `data/related-terms.json` | 2,422 | — | 0 norm dups | PASS | `0` missing term/meaning |
| Irregular Verbs | `data/verbs/irregular-verbs.json` | 150 | 150 | 0 | PASS | `0` missing IPA/meaning |
| Categories / Topics | `data/categories.json` | 32 | 32 | 0 | PASS | All vocab `topics[]` validated against these 32 IDs |
| Placement Diagnostic | `data/learning-path/placement-diagnostic.json` | 20 | 20 | 0 | PASS | Uses `prompt` + `rationale` schema |
| Learning Path | `data/learning-path/pre-a1-a1.json` & `b1-c1.json` | 23 / 30 lessons | — | 0 | PASS | `230` / `300` QB items; `0` bad answers/missing rationale |

---

## 2. Changes Applied This Sprint

1. **`data/ielts/academic-vocab-c1-c2.json` — Fixed 20 Critical Duplicate IDs**
   - Reassigned the second colliding entry in each pair (`ielts-acad-163`..`198`) to unique sequential IDs `ielts-acad-721`..`ielts-acad-740`.
   - Verified no JS or data files referenced those IDs externally.
2. **`data/vocabulary/[A-Z].json` — Cambridge Dictionary UK IPA Verification**
   - Added verified `phonetic.uk` for **ALL 65 A1 words** (`A1` missing UK reduced `65 → 0`) and removed `phonetic_uk_missing` from their `auditIssues`.
   - Added verified `phonetic.uk` for **8 heteronyms** (`contract-v`, `record-v`, `permit-v`, `project-v`, `progress-v`, `produce-v`, `research-v`, `survey-v`) matching primary sense `s0.pos`, with stress distinction notes added to `tips`.
   - Corrected **26 entries** where `phonetic.uk` duplicated US rhotic/`oʊ`/`ɑː` markers (`usInUkChanged: 26`); verified **8 entries** already matched Cambridge UK (`usInUkVerifiedSame: 8`).
   - Skipped `carte-n` (French loanword fragment from *à la carte* / *carte blanche*).
3. **`data/vocabulary/[A-Z].json` — Curated TOEIC Vocabulary Expansion (`+39` words)**
   - Added 39 verified missing TOEIC words across 15 shards (`B, C, D, E, F, I, M, O, P, R, S, T, U, V, Z`).
   - Skipped `utility` (already exists as `utility-n`) and plural duplicate `utilities`; used singular `refreshment` with plural usage note in `tips`.
   - `totalWords`: **`2,384` → `2,423`** (`+39`).
4. **`data/manifest.json` — Metadata & Integrity Sync**
   - Updated `totalWords`, `letters` (all 26 shards), and `cefrLevels` (`A1: 65`, `A2: 266`, `B1: 493`, `B2: 900`, `C1: 699`).
   - Fixed pre-existing stale `ieltsBridge` counts (`academicVocabCount: 100 → 720`, `writingPromptCount: 14 → 140`, `speakingSetCount: 12 → 17`).
   - Recomputed SHA-1 `integrity` hashes for all `88` referenced files (`33` updated: `23` modified vocab shards + `academic-vocab-c1-c2.json` + **`9` pre-existing stale hashes**: `N.json`, `Q.json`, `writing-prompts.json`, `b1-c1.json`, `pre-a1-a1.json`, `listening-library.json`, `part5-sentence-completion.json`, `reading-library.json`, `related-terms.json`).
5. **QA Baseline Hash Constants**
   - Updated `BASELINE_DATA_SHA256` in `qa/test_flashcard_learning_flow.mjs`, `qa/test_srs_classification.mjs`, and `qa/test_hardening_phase.mjs` with pre-change baseline SHA-256 retained in comments.

Traceability JSON artifacts:
- `docs/reports/DATA_CHANGES_TRACE.json`
- `docs/reports/VOCAB_IPA_UK_AUDIT.json`
