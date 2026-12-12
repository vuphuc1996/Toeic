# Data Expansion Audit Report (Read-Only)

**Target:** `/data/**` and `/assets/listening/**` (Strictly **read-only** — zero files in `/data/**` or `/assets/listening/**` were modified).  
**Apparent Version in `data/manifest.json`:** `2.96.6` (`schemaVersion: 1`).

---

## 1. Corpus Totals & Cross-File Integrity

| Dataset / File | Count / Structure | Integrity Status |
| :--- | :--- | :--- |
| **`data/manifest.json` & `data/vocabulary/[A-Z].json`** | **2,384** canonical words across **26** letter shards; CEFR counts match (`A1: 65`, `A2: 264`, `B1: 488`, `B2: 877`, `C1: 690`). | Sum of `letters` (`{A:259..Z:6}`) equals `totalWords` (`2,384`) and shard counts; `0` duplicate IDs/words; `0` missing US IPA, CEFR, or examples. |
| **Manifest Batch Continuity (`batch-001`..`batch-040`)** | `previousReleaseTotalWords: 1,802` + `582` `releaseAdditionIds` = `2,384`; **39** batch files exist (`batch-001`..`batch-040`). | **Gap Warning:** Prior v2.96.0–v2.96.5 corpus baseline was `1,573` across `batch-001`..`batch-040`; `1802 - 1573 = +229` intermediate additions lack corresponding `batch-041+` audit ledger files. |
| **`data/vocabulary/[A-Z].json` Field Quality** | **2,384** entries (`2,547` total senses). | **Defects:** **`197`** entries (all within the `582` `releaseAdditionIds`) copy Vietnamese `meaning_vi` verbatim into `definition_en` (e.g. `abate-v`, `abbreviate-v`); **`981`** entries have empty `collocations`; **`senses[].pos` tags are unnormalized** (`n`: 1,198 vs `noun`: 82; `v`: 507 vs `verb`: 207; `adj`: 317 vs `adjective`: 191; `adv`: 41; `conj`: 1; `prep`: 1; `preposition`: 1). |
| **`data/ielts/*.json`** | `academic-vocab-c1-c2.json` (**100** words), `ielts-bridge.json`, `speaking-bank.json` (12 sets), `writing-prompts.json` (14 prompts). | **Defect:** **`100 / 100`** records in `academic-vocab-c1-c2.json` duplicate `meaning_vi` directly into `definition_en` (e.g. `ielts-acad-001` `"alleviate"`). Zero UI wiring exists for IELTS datasets. |
| **`data/practice/part5-sentence-completion.json`** | **1,510** questions (`approved: 1,050`, `verified: 160`, `reserve-pending-independent-review: 300`). | **Critical Defects:** (1) **`103` redundant duplicate stems** (`1,407` unique normalized stems): `3` exact stem duplicates (`p5-sc-314`/`688`, `p5-sc-489`/`1403`, `p5-sc-497`/`706`) plus **`100` synthetic prefix-cloned items** (`p5-sc-1251`..`1350`, marked `approved`, repeating `p5-sc-1231`..`1250` 5× with `[Q2]`, `[Q3]`, `[Q4]`, `[2026]`, `[2027]` prefixes). (2) **Wrong Answer Key (`p5-sc-1372`):** `"Please _____ receipt..."` marks `answerIndex: 1` (`"acknowledgment"`) instead of `0` (`"acknowledge"`), directly contradicting both English grammar and its own explanation (`"Sau 'Please' là động từ nguyên mẫu -> 'acknowledge'"`). |
| **`data/listening/listening-library.json`** | **335** items (**708** questions: Part 1–4). | **`92`** items marked `reserve-pending-independent-review`, **`243`** missing `editorialStatus` (`0` marked `approved`/`verified`); `13` questions marked `mockEligible: false`, remainder lack `mockEligible`. All 12 Part 1 images exist in `/assets/listening/`; `0` audio files exist (TTS only). |
| **`data/readings/reading-library.json`** | **162** items (**810** questions: Part 5, 6, 7). | `editorialStatus`: `approved: 77`, `verified: 12`, `internal-editorial-reviewed: 16`, `reserve-pending-independent-review: 22`, `(missing): 35`. The `13` Part 5 records intentionally omit `passage`/`documents` (prompts live in `questions[].question`). |
| **`data/grammar/lessons.json`** | **154** lessons. | All **`154`** lessons have `questions` (**770** items total); **`58`** lessons retain legacy `exercises` (**169** items) while **`96`** lessons omit `exercises` due to schema migration toward `questions`. All **`154`** lack `editorialStatus`. |
| **Auxiliary Data Files** | `categories.json` (32 topics), `related-terms.json` (815 terms), `verbs/irregular-verbs.json` (150 verbs), `robot/robot-library.json`, `learning-path/*.json` (11 files: Pre-A1–A1, B1–C1, diagnostic, objective maps, foundation listening/reading). | Structurally valid JSON; `manifest.letters` is an **Object** (`{"A": 259, ...}`), whereas legacy code expected an Array (`letters.map(...)`). |

---

## 2. Priority Data Cleanups Needed Before Full Production Data Integration

1. **Quarantine / Remove Part 5 Duplicates & Fix Answer Keys:** Remove synthetic clone range `p5-sc-1251..1350` and exact duplicates (`p5-sc-688`, `p5-sc-1403`, `p5-sc-706`); fix `p5-sc-1372` (`answerIndex: 0`); audit `p5-sc-438`, `580`, `874`, `881`, `1389` explanation wording so explanations unambiguously explain the correct key vs distractors.
2. **Backfill English Definitions (`definition_en`):** Replace Vietnamese strings in `definition_en` for **`197`** TOEIC vocabulary additions and **`100`** IELTS C1–C2 entries with genuine English definitions.
3. **Normalize `senses[].pos` & Manifest Lineage:** Canonicalize mixed `noun`/`n`, `verb`/`v`, `adjective`/`adj`, `preposition`/`prep` tags into one taxonomy, and document the `+229` word delta (`1,573` → `1,802`) prior to `v2.96.6`.
4. **Filter Unreviewed Reserve Items at Runtime:** Gate Mock Test and Listening/Reading pools on `editorialStatus === 'approved' || editorialStatus === 'verified'` (or exclude `reserve-pending-independent-review` / `mockEligible === false`).
