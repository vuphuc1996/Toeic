> **STATUS: SUPERSEDED (2026-12-18)** — Historical snapshot retained. Current read-only counts (`2,454` words, `1,830` missing UK IPA, `441` `uk === us` of which `46` match rhotic/US-vowel heuristic and `30` contain coda `/r/`, `3` normalized duplicate groups) are recorded in `docs/reports/AUDIT_REGISTER.md`.

# VOCABULARY IPA UK AUDIT REPORT

- **Primary source:** Cambridge Dictionary (UK/US)
- **Secondary source:** Oxford Learner's Dictionaries
- **Provenance log:** `docs/reports/VOCAB_IPA_PROVENANCE.json`
- **Automated snapshot:** `docs/reports/VOCAB_IPA_UK_AUDIT.json`
- **Verification date:** `2026-12-18`

---

## 1. Before vs After Progress

| Metric | Original (`640de4fb`) | After Batch 1 (`b8cf1ba4`) | After Master Task (`3fcb0261`) |
|---|---:|---:|---:|
| Total vocabulary words | 2,384 | 2,423 | **2,454** |
| Missing `phonetic.uk` | 1,903 | 1,830 | **1,830** *(unverified; NOT fabricated)* |
| `phonetic.uk === phonetic.us` | 481 | 504 | **441** |
| `phonetic.uk !== phonetic.us` | 0 | 89 | **183** |
| `uk === us` matching US-marker regex | 140 | 103 | **31** *(16 already verified Cambridge linking-r; 15 remaining)* |

### Remaining `missingUk` by CEFR
- **A1:** `0` (`65/65` verified in Batch 1)
- **A2:** `259` (NOT VERIFIED)
- **B1:** `472` (NOT VERIFIED)
- **B2:** `801` (NOT VERIFIED)
- **C1:** `298` (NOT VERIFIED)

---

## 2. Three Specifically Flagged Entries (`FIXED`)

| ID | Word | Old UK | New UK | US | Source / Decision |
|---|---|---|---|---|---|
| `teleconference-n` | teleconference | `/ˈtel.ɪˌkɒn.fər.əns/` | **`/ˌtel.ɪˈkɒn.fər.əns/`** | `/ˈtel.əˌkɑːn.fɚ.əns/` | Cambridge UK `/ˌtelɪˈkɒnfərəns/`; Oxford UK `/ˈtelɪkɒnfərəns/` noted in `tips` |
| `valet-n` | valet | `/ˈvæl.ɪt/` | **`/ˈvæl.eɪ/`** | `/væˈleɪ/` | Cambridge & Oxford primary UK `/ˈvæl.eɪ/` for hotel/parking valet; `/ˈvæl.ɪt/` noted as traditional variant in `tips` |
| `inauguration-n` | inauguration | `/ɪˌnɔː.ɡjʊˈreɪ.ʃən/` | **`/ɪˌnɔː.ɡjəˈreɪ.ʃən/`** | `/ɪˌnɑː.ɡjəˈreɪ.ʃən/` | Cambridge UK `/ɪˌnɔː.ɡjəˈreɪ.ʃən/` |

---

## 3. Suspect `uk === us` Verification (`90` checked against Cambridge this phase)
- **`74` FIXED**: Corrected genuine US-in-UK transcriptions (e.g., `bedrock`, `conduit`, `contravene`, `covert`, `curb`, `dearth`, `demarcate`, `discern`, `disperse`, `diverge`, `divert`, `dormant`, `earmark`, `earnest`, `encroach`, `erroneous`, `exacerbate`, `excerpt`, `exorbitant`, `extol`, `fiduciary`, `forgo`, `formidable`, `formulate`, `fortify`, `foster`, `garner`, `gloss`, `haphazard`, `harness`, `inadvertent`, `liaison`, `mediocre`, `onus`, `orchestrate`, `oversight`, `periodic`, `placard`, `purport`, `reinforce`, `repercussion`, `retroactive`, `roster`, `scarcity`, `sparse`, `spearhead`, `subordinate`, `superficial`, `supersede`, `thwart`, `turbulent`, `underscore`, `uphold`, `versatile`, etc.).
- **`16` VERIFIED_NO_CHANGE**: Existing IPA matched Cambridge Dictionary UK transcription (including valid linking-r endings).
- **Remaining `15` unverified regex hits**: `acquire-v`, `aspiring-a`, `augur-v`, `austere-a`, `belabor-v`, `candor-n`, `carte-n` (French loanword fragment skipped), `censure-v`, `conjecture-n`, `decorum-n`, `downpour-n` *(Batch 4, Cambridge UK `/ˈdaʊn.pɔːr/`)*, `expire-v`, `minibar-n` *(Batch 4, Cambridge UK `/ˈmɪn.i.bɑːr/`)*, `quorum-n`, `trigger-v`. Exact provenance for every checked item is saved in `docs/reports/VOCAB_IPA_PROVENANCE.json`.
