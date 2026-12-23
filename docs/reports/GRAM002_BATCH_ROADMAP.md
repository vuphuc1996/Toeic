# GRAM-002 BATCH ROADMAP (Remaining `503` Questions — Phase 2.6 Batch 1 Scope Locked)

- **Updated:** `2026-12-23` (Phase 2.6 — Owner Approval Record & Batch 1 Scope Lock)
- **Branch:** `main` (`candidate` kept as backup-only; no active development)
- **Runtime Baseline SHA:** `0c05433d053c1095fddd08bc3f7b01e68091a640` (Phase 2.3 QA Run `50792884344` SUCCESS, Deployment `8725589103` SUCCESS)
- **Documentation HEAD Prior to Phase 2.6:** `edc20729b936468e40b5c4339def646eb60b03a3` (Phase 2.5 QA Run `50796131678` SUCCESS, Deployment `8726006373` SUCCESS)
- **Historical Baseline Reference:** Initial roadmap snapshot was computed at `91e324d` on `candidate`; counts below were re-verified directly at `main` `0c05433d053c1095fddd08bc3f7b01e68091a640` in Phase 2.4.
- **Scope:** **SCOPE LOCKED — `IMPLEMENTATION_NOT_STARTED`.** Zero questions among the remaining `503` have been edited yet.
- **Verified Live Baseline (`data/grammar/lessons.json` + `grammar-overrides.js` at `0c05433d...`):**
  - **Total lessons / questions:** **`154` lessons / `667` questions**
  - **Total remaining generic fallback questions:** **`503`** across **`135` lessons** (`0` English-only remaining after pilot; `0` empty stems; `0` duplicate stems)
  - **Projected remaining fallback after Batch 1:** **`453`** (`503 - 50`)
  - **By readiness tier (`164 + 87 + 252 = 503`):**
    - **Tier 1 (`hasRT`, tip or grammarRule already present):** **`164`** (`35` lessons; **`B1: 66`, `B2: 79`, `C1: 19`** — **`0` `A2` items**)
    - **Tier 2A (`noRT_ge60`, solid base `>= 60` chars, no tip/rule):** **`87`**
    - **Tier 2B (`noRT_lt60`, short base `< 60` chars, no tip/rule):** **`252`**
  - **By category (`= 503`):** `VERB` `122`, `WORD` `100`, `CLAUSE` `100`, `MODIFIER` `86`, `SENTENCE` `52`, `OTHER` `22`, `TENSE` `21`.
  - **By CEFR (`= 503`):** `A1–B1` `1`, `A2` `6`, `A2–B1` `10`, `A2–B2` `8`, `B1` `179`, `B1–B2` `67`, `B2` `180`, `C1` `52`.

---

## 1. Execution Plan (`40–60` Questions / Batch = `503`)

| Batch | Size | Priority | Status | Primary Tier & Mix | Categories / Focus | CEFR Mix | Key Dependency | Risk |
| :--- | ---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **Pre-Batch (Pilot Polish)** | `20` *(pilot)* | **P1** | **Phase 2.3 DEPLOYED · 19 APPROVED / 1 DEFERRED** | 4 wording fixes (`#1, #7, #15, #18`) + `prompt` stem fix in `test_grammar_shuffle_explanations.mjs` + JSON backfill (`#2, #3`) | Pilot `#1–#3, #5–#20` approved `2026-12-21`; `#4` deferred for stem cleanup | `A1–C1` | Completed (`0c05433d`, Run `50792884344`) | Low |
| **Batch 1** | **50** | **P1** | **`OWNER_APPROVED_FOR_IMPLEMENTATION`** *(`NOT_STARTED`)* | Tier 1 (`hasRT`, locked `2026-12-23`; 6 replacements applied vs Phase 2.4) | `WORD` (12), `VERB` (14), `MODIFIER` (10), `CLAUSE` (8), `SENTENCE` (4), `TENSE` (2) | **`B1–B2`** (`B1: 24`, `B2: 26`) | Locked `50`-ID scope (`GRAM002_BATCH1_FINALIZATION.md`); awaiting implementation turn | Low |
| **Batch 2** | **55** | **P1** | `PLANNED` | Tier 1 (`hasRT`, remaining high-value) | `VERB` (14), `CLAUSE` (14), `MODIFIER` (12), `SENTENCE` (8), `WORD` (5), `OTHER` (2) | `B1–B2` | Batch 1 sign-off | Low |
| **Batch 3** | **59** | **P1** | `PLANNED` | Tier 1 (`hasRT`, remainder) | `CLAUSE` (12), `VERB` (12), `SENTENCE` (11), `MODIFIER` (10), `WORD` (6), `OTHER` (6), `TENSE` (2) | `B1–C1` | Batch 2 sign-off | Low–Med (`C1` nuances) |
| **Batch 4** | **45** | **P2** | `PLANNED` | Tier 2A (`noRT_ge60`, solid base needing tip/rule + distractors) | `WORD` (12), `VERB` (10), `CLAUSE` (11), `MODIFIER` (5), `SENTENCE` (4), `TENSE` (3) | `A2–B2` | Editorial rule-consistency check vs lesson theory | Low–Med |
| **Batch 5** | **42** | **P2** | `PLANNED` | Tier 2A (`noRT_ge60`, remainder) | `CLAUSE` (11), `WORD` (10), `VERB` (7), `MODIFIER` (4), `SENTENCE` (4), `TENSE` (3), `OTHER` (3) | `B1–C1` | Batch 4 sign-off | Med |
| **Batch 6** | **52** | **P2** | `PLANNED` | Tier 2B (`noRT_lt60`, foundational A2–B1/B1 core `WORD`/`VERB`) | `WORD` (24), `VERB` (28) | `A1–B1–B2` | Check stems (excl. `parts-of-speech-ex-2` backlog!) | Med (short source rationale) |
| **Batch 7** | **50** | **P2** | `PLANNED` | Tier 2B (`noRT_lt60`, `MODIFIER`/`OTHER`/`TENSE`) | `MODIFIER` (28), `OTHER` (11), `TENSE` (11) | `A2–B2` | Collocation/preposition ambiguity review | Med |
| **Batch 8** | **50** | **P3** | `PLANNED` | Tier 2B (`noRT_lt60`, `VERB` remainder + `SENTENCE`) | `VERB` (37), `SENTENCE` (13) | `B1–B2` | Careful tense/voice/inversion check | Med–High |
| **Batch 9** | **50** | **P3** | `PLANNED` | Tier 2B (`noRT_lt60`, `WORD` + `CLAUSE`) | `WORD` (31), `CLAUSE` (19) | `B1–B2` | Check for valid-alternative answers | Med–High |
| **Batch 10** | **50** | **P3** | `PLANNED` | Tier 2B (`noRT_lt60`, `CLAUSE` + `MODIFIER` + `SENTENCE` C1 tail) | `CLAUSE` (25), `MODIFIER` (17), `SENTENCE` (8) | `B2–C1` | Full stem + answer cross-verification | High |

**Sum check:** `50 + 55 + 59 (= 164 Tier 1) + 45 + 42 (= 87 Tier 2A) + 52 + 50 + 50 + 50 + 50 (= 252 Tier 2B)` = **`503` exact!**

> **Batch 1 final scope:** See `docs/reports/GRAM002_BATCH1_FINALIZATION.md` for the full audited 50-question list, replacement rationale, and risk notes.

---

## 2. Separate Protected-Data Stem & Wording Backlog (Excluded from Batch 1)

Any question needing stem cleanup or source data edits goes into a **separate backlog PR** requiring owner approval + coordinated `data/manifest.json` / SHA-256 baseline update:
1. **`parts-of-speech-ex-1`** (pilot `#4` — `EXCLUDED_FROM_PILOT_SIGN_OFF_PENDING_STEM_REMEDIATION`): `"The report was completed _____. Chọn dạng đúng của ‘accurate’. "` — Vietnamese instruction + trailing space in English stem.
2. **`parts-of-speech-ex-2`** (Tier 2B): `"We need a _____ solution. Chọn dạng đúng của ‘rely’. "` — identical trailing Vietnamese instruction + trailing space pattern.
3. **`q-mka-1`** (`toeic-make-keep-find-object-adj`, Tier 1 `MODIFIER / B1`): `"Automated templates make report writing much _____."` (`efficient`) — `much` should not modify positive-degree gradable adjective `efficient` (needs `more efficient` in source data).

> **Valid-alternative / variety / edge-case exclusions from Batch 1 (deferred review queue, not edited, history preserved):**
> - `q-advt-1` (`Has the finance director approved the Q3 budget _____?` — `already` can be valid in surprise questions) → replaced by `q-ca2-2`.
> - `q-quant-3` (`_____ every seat in the auditorium was occupied.` — `Most every` occurs in some informal AmE) → replaced by `q-quant-4`.
> - `q-subj-1` (`The director recommended that the marketing team _____ a new survey.` — BrE indicative `conducts` / collective `team` nuance) → replaced by `q-vp-1`.
> - `q-subj-2` (`It is imperative that all safety equipment _____ inspected weekly.` — BrE indicative `is` acceptable) → replaced by `q-int-3`.
> - `q-subj-5` (`It is mandatory that the form _____ signed by a supervisor.` — BrE indicative `is` attested in official UK guidance) → replaced by `q-prv-4`.
> - `q-caus-1` (`The manager had the assistant _____ the meeting minutes.` — `have + person + V-ing` `sending` grammatically possible without single-event lock) → replaced by `q-prv-2`.

---

## 3. Acceptance Criteria & Verification Gate Per Batch

1. **Pedagogical:** Every item has `explanation === answerExplanation`, 4 distinct Vietnamese `choiceExplanations` (each wrong distractor explained individually, noting valid-elsewhere structures and AmE/BrE caveats where relevant without overgeneralizing), concise `tip` (with key exceptions noted), and `grammarRule` consistent with the parent lesson's theory section.
2. **Shuffle safety:** Zero hardcoded `A/B/C/D` letters; `4! = 24` permutations tested per batch item in `qa/test_grammar_shuffle_explanations.mjs` (using `getQuestionStem` covering `question || sentence || prompt`).
3. **Zero key/grading/SRS drift:** `answerIndex`, `choices`, stems, lesson IDs, question IDs, and `data/grammar/lessons.json` SHA-256 unchanged.
4. **No filler:** Generic fallback count strictly decrements by exact batch size (`503 → 453 → ... → 0`), verified by assertion.
5. **Release gate (`DEC-010` RESOLVED):** GitHub Pages deploy is gated strictly behind `needs.qa.result == 'success'` on branch `main` (verified by Stage D, Run `50792884344`, and Deployment `8725589103`).
6. **Human sign-off:** AI editorial review precedes, and **never replaces**, owner approval.
