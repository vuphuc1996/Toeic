# GRAM-002 BATCH ROADMAP (Remaining `503` Questions — Planning Only)

- **Date:** `2026-12-21T06:38:39+00:00`
- **Scope:** **PLANNING ONLY.** Zero questions among the remaining `503` were edited in Phase 2.1.
- **Verified Live Baseline (`data/grammar/lessons.json` + `grammar-overrides.js` at `91e324d`):**
  - **Total remaining generic fallback questions:** **`503`** across `135` lessons (`0` English-only remaining after Phase 2 pilot).
  - **By readiness tier (`164 + 87 + 252 = 503`):**
    - **Tier 1 (`hasRT`, tip or grammarRule already present):** **`164`**
    - **Tier 2A (`noRT_ge60`, solid base `>= 60` chars, no tip/rule):** **`87`**
    - **Tier 2B (`noRT_lt60`, short base `< 60` chars, no tip/rule):** **`252`**
  - **By category (`= 503`):** `VERB` `122`, `WORD` `100`, `CLAUSE` `100`, `MODIFIER` `86`, `SENTENCE` `52`, `OTHER` `22`, `TENSE` `21`.
  - **By CEFR (`= 503`):** `A1–B1` `1`, `A2` `6`, `A2–B1` `10`, `A2–B2` `8`, `B1` `179`, `B1–B2` `67`, `B2` `180`, `C1` `52`.

---

## 1. Proposed 10-Batch Execution Plan (`40–60` Questions / Batch = `503`)

| Batch | Est. Size | Priority | Primary Tier & Mix | Categories / Focus | CEFR Mix | Key Dependency | Risk |
| :--- | ---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **Pre-Batch (Pilot Polish)** | `5` *(from pilot)* | **P1** | Apply `4` wording fixes (`#1, #7, #15, #18`) + fix `prompt` check in `test_grammar_shuffle_explanations.mjs:152` | Pilot cleanup | `B1–B2` | Owner approval of Phase 2.1 review + Pages gate decision | Low |
| **Batch 1** | **50** | **P1** | Tier 1 (`hasRT`, core Part 5 high-frequency) | `WORD` (12), `VERB` (14), `MODIFIER` (10), `CLAUSE` (8), `SENTENCE` (4), `TENSE` (2) | `A2–B2` | Pre-batch & `DEC-009` confirmation | Low |
| **Batch 2** | **55** | **P1** | Tier 1 (`hasRT`, remaining high-value) | `VERB` (14), `CLAUSE` (14), `MODIFIER` (12), `SENTENCE` (8), `WORD` (5), `OTHER` (2) | `B1–B2` | Batch 1 editorial template sign-off | Low |
| **Batch 3** | **59** | **P1** | Tier 1 (`hasRT`, remainder) | `CLAUSE` (12), `VERB` (12), `SENTENCE` (11), `MODIFIER` (10), `WORD` (6), `OTHER` (6), `TENSE` (2) | `B1–C1` | Batch 2 sign-off | Low–Med (`C1` nuances) |
| **Batch 4** | **45** | **P2** | Tier 2A (`noRT_ge60`, solid base needing tip/rule + distractors) | `WORD` (12), `VERB` (10), `CLAUSE` (11), `MODIFIER` (5), `SENTENCE` (4), `TENSE` (3) | `A2–B2` | Editorial rule-consistency check vs lesson theory | Low–Med |
| **Batch 5** | **42** | **P2** | Tier 2A (`noRT_ge60`, remainder) | `CLAUSE` (11), `WORD` (10), `VERB` (7), `MODIFIER` (4), `SENTENCE` (4), `TENSE` (3), `OTHER` (3) | `B1–C1` | Batch 4 sign-off | Med |
| **Batch 6** | **52** | **P2** | Tier 2B (`noRT_lt60`, foundational A2–B1/B1 core `WORD`/`VERB`) | `WORD` (24), `VERB` (28) | `A1–B1–B2` | Check stems (esp. `parts-of-speech-ex-2`!) | Med (short source rationale) |
| **Batch 7** | **50** | **P2** | Tier 2B (`noRT_lt60`, `MODIFIER`/`OTHER`/`TENSE`) | `MODIFIER` (28), `OTHER` (11), `TENSE` (11) | `A2–B2` | Collocation/preposition ambiguity review | Med |
| **Batch 8** | **50** | **P3** | Tier 2B (`noRT_lt60`, `VERB` remainder + `SENTENCE`) | `VERB` (37), `SENTENCE` (13) | `B1–B2` | Careful tense/voice/inversion check | Med–High |
| **Batch 9** | **50** | **P3** | Tier 2B (`noRT_lt60`, `WORD` + `CLAUSE`) | `WORD` (31), `CLAUSE` (19) | `B1–B2` | Check for valid-alternative answers | Med–High |
| **Batch 10** | **50** | **P3** | Tier 2B (`noRT_lt60`, `CLAUSE` + `MODIFIER` + `SENTENCE` C1 tail) | `CLAUSE` (25), `MODIFIER` (17), `SENTENCE` (8) | `B2–C1` | Full stem + answer cross-verification | High |

**Sum check:** `50 + 55 + 59 (= 164 Tier 1) + 45 + 42 (= 87 Tier 2A) + 52 + 50 + 50 + 50 + 50 (= 252 Tier 2B)` = **`503` exact!**

> **High-density lessons (`5` fallback Qs each — spread max `2–3` Qs/lesson per batch to prevent clustering):** `toeic-subjunctive-mood`, `toeic-negative-inversion`, `toeic-causative-verbs`, `toeic-reduced-relative-clauses`, `toeic-quantity-expressions`, `toeic-time-prepositions-by-until`, `toeic-cause-concession-prep-conj`, `toeic-another-other-others`, `toeic-used-to-forms`, `toeic-so-such-too-enough`, `toeic-participial-clauses`, `toeic-cleft-emphasis`, `toeic-adjective-preposition-collocations`, `toeic-verb-preposition-collocations`, `toeic-intransitive-active-verbs`, `toeic-conjunctive-adverbs-punctuation`, `toeic-make-keep-find-object-adj`, `toeic-collective-and-uncountable-nouns`, `toeic-preposition-vs-conjunction-time`, `toeic-gerund-vs-infinitive-pairs`.

---

## 2. Separate Stem & Answer Backlog (Do NOT Mix Into Override Batches)

Any question needing stem cleanup or answer verification goes into a **separate backlog PR** requiring owner approval + coordinated `data/manifest.json` / SHA-256 update:
1. `parts-of-speech-ex-1` (pilot `#4`): `"The report was completed _____. Chọn dạng đúng của ‘accurate’. "` — Vietnamese instruction + trailing space in English stem.
2. `parts-of-speech-ex-2` (found during Phase 2.1 scan): `"We need a _____ solution. Chọn dạng đúng của ‘rely’. "` — identical trailing Vietnamese instruction + space pattern.
3. Any item flagged `NEEDS_STEM_REVIEW` or `NEEDS_ANSWER_VERIFICATION` during Batches 1–10.

---

## 3. Acceptance Criteria & Verification Gate Per Batch

1. **Pedagogical:** Every item has `explanation === answerExplanation`, 4 distinct Vietnamese `choiceExplanations` (each wrong distractor explained individually, noting valid-elsewhere structures without overgeneralizing), concise `tip` (with key exceptions noted), and `grammarRule` consistent with the parent lesson's theory section.
2. **Shuffle safety:** Zero hardcoded `A/B/C/D` letters; `4! = 24` permutations tested per batch item in `qa/test_grammar_shuffle_explanations.mjs` (upgraded first to check `q.question || q.sentence || q.prompt || ''`).
3. **Zero key/grading/SRS drift:** `answerIndex`, `choices`, stems, lesson IDs, question IDs, and `data/grammar/lessons.json` SHA-256 unchanged.
4. **No filler:** Generic fallback count strictly decrements by exact batch size (`503 → 453 → ... → 0`), verified by assertion.
5. **Release gate:** Resolve GitHub Pages gating (`candidate` vs dedicated deploy branch/workflow) **before** merging multi-batch work if you do not want each batch deployed immediately to `https://vuphuc1996.github.io/Toeic/`.
6. **Human sign-off:** AI editorial review precedes, and **never replaces**, owner approval.
