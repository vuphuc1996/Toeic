# PHASE 6C.3.8.17A — VOCABULARY VERB FORMS COMPLETENESS

**Status:** `COMPLETE_ALLOWLIST_WITH_OUT_OF_SCOPE_POPULATED_DEFECTS_REPORTED`  
**Mode:** Controlled Audit + Conditional Implementation  
**Date:** 2026-12-30  

---

## 1. Executive Summary

Phase 6C.3.8.17A reconciled the historical **124-record** missing `verb_forms` backlog against the live TOEIC Dictionary dataset, directly verified all **124** verb entries against Cambridge Dictionary (primary) and Oxford Learner's Dictionaries (secondary cross-check on special/irregular/doubling/variant/multi-POS entries), and completed all **124/124** records inside the existing 5-key schema (`{ v1, vs_es, v2, v3, ving }`).

- **Disposition Formula:** `124 CORRECTED + 0 VERIFIED_NO_CHANGE + 0 HOLD + 0 NOT_APPLICABLE = 124`
- **Applicable `verb_forms` Coverage:** `593/717` (82.7%) → **`717/717` (100.0%)** (`1,737` non-verb records remain `NOT_APPLICABLE`, `0` errors).
- **Out-of-Scope Finding (Not Modified):** Scanning the **already-populated 593** records uncovered **12** pre-existing morphological spelling/irregular errors (plus 1 variant note on `forecast-v`). Per Sections 2 and 3, they were **not** silently added to this allowlist and remain untouched for owner triage.
- **Shards Modified:** **18** shards; **8** shards unchanged (`F, J, K, N, W, X, Y, Z`).
- **Manifest SHA-1:** `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` → `65976919820873716bd776d549a9c0853b59281c`
- **`data/**` (92 files) SHA-256:** `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b` → `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7`
- **`data/vocabulary` (65 files) SHA-256:** `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` → `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6`
- **Verification:** `verify_data_integrity.mjs` **PASS**, `npm run build` **PASS**, `npm run lint` **PASS** (0 warnings, 0 errors), dedicated verb-forms/IPA/multi-sense validation **PASS**, **28/28** QA suites **PASS**.

---

## 2. Historical vs. Current Allowlist Reconciliation

- **Missing requested input note:** `docs/reports/PHASE_6C_3_8_11_VOCAB_EDITORIAL_BACKLOG_AUDIT.md` does **not** exist in `docs/reports/` (190 files checked). Reconciliation used `PHASE_6C_3_8_15_VOCAB_COMPLETENESS_LEARNING_QUALITY_AUDIT.{md,json}` (`B_verb_forms`).
- **Historical candidates:** `124` (`123` key absent + `1` explicit null `sublease-n`; `10` B1, `25` B2, `89` C1).
- **Current exact allowlist:** **`124`** (`0` additions, `0` removals vs Phase 15).
- **CEFR distribution:** `B1: 10`, `B2: 25`, `C1: 89`.
- **Morphology category breakdown:**
  - `regular_silent_e_drop`: **71**
  - `regular_standard`: **38**
  - `regular_sibilant_es`: **7**
  - `regular_consonant_doubling`: **3**
  - `regular_phrasal_redirect`: **1**
  - `regular_doubling_variant`: **1**
  - `regular_us_spelling_variant`: **1**
  - `irregular_with_regular_variant`: **1**
  - `multi_pos_regular_e_drop`: **1**

---

## 3. Existing `verb_forms` Schema & Runtime Usage

- **Keys (exact 5 strings):** `v1`, `vs_es`, `v2`, `v3`, `ving` (inserted using `{ v1, vs_es, v2, v3, ving }` order matching `504/593` previously populated records).
- **Runtime renderer:** `assets/js/modules/shared.js:311-312, 317` renders `V1`, `V2`, `V3`, `V-ing`, `V-s/es`.
- **Accepted variant format:** Slash-delimited with no spaces, matching `data/verbs/irregular-verbs.json` (`was/were`, `burned/burnt`, `proven/proved`):
  - `strive-v`: `v2: "strove/strived"`, `v3: "striven/strived"`
  - `combat-v`: `v2: "combated/combatted"`, `v3: "combated/combatted"`, `ving: "combating/combatting"`

---

## 4. Field-Level Completeness Results (8 Categories)

| Category | Before Phase 17A | After Phase 17A |
|---|---|---|
| 1. Field absent (applicable verb) | 123 | **0** |
| 2. Field explicitly `null` (`sublease-n`) | 1 | **0** |
| 3. Empty object `{}` | 0 | 0 |
| 4. Empty string / empty values in object | 0 | 0 |
| 5. Populated but incomplete | 0 | 0 |
| 6. Populated and valid (no known defect) | 581 | **705** |
| 7. Populated with out-of-scope defects discovered | 12 (untouched) | 12 (untouched) |
| 8. Not applicable (no verb POS) | 1,737 | 1,737 |
| **TOTAL** | **2,454** | **2,454** |

### Distribution by Affected Shard (18 Shards)

| Shard | Total | Verb Applicable | Pre Populated | Pre Missing | 17A Corrected | Post Complete | Post Missing |
|---|---|---|---|---|---|---|---|
| `A.json` | 263 | 94 | 80 | 14 | 14 | 94 | 0 |
| `B.json` | 128 | 25 | 23 | 2 | 2 | 25 | 0 |
| `C.json` | 341 | 94 | 85 | 9 | 9 | 94 | 0 |
| `D.json` | 201 | 77 | 58 | 19 | 19 | 77 | 0 |
| `E.json` | 168 | 72 | 51 | 21 | 21 | 72 | 0 |
| `G.json` | 46 | 14 | 13 | 1 | 1 | 14 | 0 |
| `H.json` | 44 | 13 | 12 | 1 | 1 | 13 | 0 |
| `I.json` | 125 | 39 | 30 | 9 | 9 | 39 | 0 |
| `L.json` | 66 | 12 | 11 | 1 | 1 | 12 | 0 |
| `M.json` | 67 | 16 | 14 | 2 | 2 | 16 | 0 |
| `O.json` | 72 | 23 | 20 | 3 | 3 | 23 | 0 |
| `P.json` | 165 | 35 | 26 | 9 | 9 | 35 | 0 |
| `Q.json` | 16 | 4 | 3 | 1 | 1 | 4 | 0 |
| `R.json` | 170 | 71 | 59 | 12 | 12 | 71 | 0 |
| `S.json` | 177 | 48 | 36 | 12 | 12 | 48 | 0 |
| `T.json` | 91 | 14 | 10 | 4 | 4 | 14 | 0 |
| `U.json` | 39 | 14 | 12 | 2 | 2 | 14 | 0 |
| `V.json` | 42 | 7 | 5 | 2 | 2 | 7 | 0 |

---

## 5. Out-of-Scope Pre-Existing Defects in Populated 593 Cohort (Not Modified)

Per Phase 17A Sections 2 and 3, the following pre-existing morphological defects in the already-populated 593 records were **not** added to the 124 allowlist and remain untouched:

| ID | Word | Current `verb_forms` | Issue Identified |
|---|---|---|---|
| `allot-v` | allot | `{"v1":"allot","vs_es":"allots","v2":"alloted","v3":"alloted","ving":"alloting"}` | missing consonant doubling: alloted/alloting -> allotted/allotting |
| `annul-v` | annul | `{"v1":"annul","vs_es":"annuls","v2":"annuled","v3":"annuled","ving":"annuling"}` | missing consonant doubling: annuled/annuling -> annulled/annulling |
| `aver-v` | aver | `{"v1":"aver","v2":"avered","v3":"avered","ving":"avering","vs_es":"avers"}` | missing consonant doubling: avered/avering -> averred/averring |
| `compel-v` | compel | `{"v1":"compel","vs_es":"compels","v2":"compeled","v3":"compeled","ving":"compeling"}` | missing consonant doubling: compeled/compeling -> compelled/compelling |
| `demur-v` | demur | `{"v1":"demur","v2":"demured","v3":"demured","ving":"demuring","vs_es":"demurs"}` | missing consonant doubling: demured/demuring -> demurred/demurring |
| `deter-v` | deter | `{"v1":"deter","vs_es":"deters","v2":"detered","v3":"detered","ving":"detering"}` | missing consonant doubling: detered/detering -> deterred/deterring |
| `emit-v` | emit | `{"v1":"emit","vs_es":"emits","v2":"emited","v3":"emited","ving":"emiting"}` | missing consonant doubling: emited/emiting -> emitted/emitting |
| `establish-v` | establish | `{"v1":"establish","vs_es":"establishs","v2":"established","v3":"established","ving":"establishing"}` | missing -es on sibilant: establishs -> establishes |
| `extol-v` | extol | `{"v1":"extol","v2":"extoled","v3":"extoled","ving":"extoling","vs_es":"extols"}` | missing consonant doubling: extoled/extoling -> extolled/extolling |
| `occur-v` | occur | `{"v1":"occur","vs_es":"occurs","v2":"occured","v3":"occured","ving":"occuring"}` | missing consonant doubling: occured/occuring -> occurred/occurring |
| `omit-v` | omit | `{"v1":"omit","vs_es":"omits","v2":"omited","v3":"omited","ving":"omiting"}` | missing consonant doubling: omited/omiting -> omitted/omitting |
| `uphold-v` | uphold | `{"v1":"uphold","v2":"upholded","v3":"upholded","ving":"upholding","vs_es":"upholds"}` | wrong irregular past/participle: upholded/upholded -> upheld/upheld |

- **Variant note (not an error):** `forecast-v` uses accepted regular variant `forecasted`; left unchanged.

---

## 6. Full 124-Record Enrichment Ledger

| # | ID | Shard | CEFR | Orig | `v1` / `vs_es` / `v2` / `v3` / `ving` | Category | Decision |
|---|---|---|---|---|---|---|---|
| 1 | `acquaint-v` | `A.json` | C1 | `KEY_ABSENT` | `acquaint` / `acquaints` / `acquainted` / `acquainted` / `acquainting` | `regular_phrasal_redirect` | **`CORRECTED`** |
| 2 | `acquire-v` | `A.json` | B2 | `KEY_ABSENT` | `acquire` / `acquires` / `acquired` / `acquired` / `acquiring` | `regular_silent_e_drop` | **`CORRECTED`** |
| 3 | `adjust-v` | `A.json` | B1 | `KEY_ABSENT` | `adjust` / `adjusts` / `adjusted` / `adjusted` / `adjusting` | `regular_standard` | **`CORRECTED`** |
| 4 | `adorn-v` | `A.json` | C1 | `KEY_ABSENT` | `adorn` / `adorns` / `adorned` / `adorned` / `adorning` | `regular_standard` | **`CORRECTED`** |
| 5 | `aggravate-v` | `A.json` | C1 | `KEY_ABSENT` | `aggravate` / `aggravates` / `aggravated` / `aggravated` / `aggravating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 6 | `allege-v` | `A.json` | C1 | `KEY_ABSENT` | `allege` / `alleges` / `alleged` / `alleged` / `alleging` | `regular_silent_e_drop` | **`CORRECTED`** |
| 7 | `ameliorate-v` | `A.json` | C1 | `KEY_ABSENT` | `ameliorate` / `ameliorates` / `ameliorated` / `ameliorated` / `ameliorating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 8 | `appreciate-v` | `A.json` | B1 | `KEY_ABSENT` | `appreciate` / `appreciates` / `appreciated` / `appreciated` / `appreciating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 9 | `archive-v` | `A.json` | B2 | `KEY_ABSENT` | `archive` / `archives` / `archived` / `archived` / `archiving` | `regular_silent_e_drop` | **`CORRECTED`** |
| 10 | `articulate-v` | `A.json` | C1 | `KEY_ABSENT` | `articulate` / `articulates` / `articulated` / `articulated` / `articulating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 11 | `assist-v` | `A.json` | B1 | `KEY_ABSENT` | `assist` / `assists` / `assisted` / `assisted` / `assisting` | `regular_standard` | **`CORRECTED`** |
| 12 | `attach-v` | `A.json` | B1 | `KEY_ABSENT` | `attach` / `attaches` / `attached` / `attached` / `attaching` | `regular_sibilant_es` | **`CORRECTED`** |
| 13 | `attend-v` | `A.json` | B1 | `KEY_ABSENT` | `attend` / `attends` / `attended` / `attended` / `attending` | `regular_standard` | **`CORRECTED`** |
| 14 | `avail-v` | `A.json` | C1 | `KEY_ABSENT` | `avail` / `avails` / `availed` / `availed` / `availing` | `regular_standard` | **`CORRECTED`** |
| 15 | `boast-v` | `B.json` | B2 | `KEY_ABSENT` | `boast` / `boasts` / `boasted` / `boasted` / `boasting` | `regular_standard` | **`CORRECTED`** |
| 16 | `browse-v` | `B.json` | B1 | `KEY_ABSENT` | `browse` / `browses` / `browsed` / `browsed` / `browsing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 17 | `combat-v` | `C.json` | B2 | `KEY_ABSENT` | `combat` / `combats` / `combated/combatted` / `combated/combatted` / `combating/combatting` | `regular_doubling_variant` | **`CORRECTED`** |
| 18 | `conduct-v` | `C.json` | B1 | `KEY_ABSENT` | `conduct` / `conducts` / `conducted` / `conducted` / `conducting` | `regular_standard` | **`CORRECTED`** |
| 19 | `constitute-v` | `C.json` | C1 | `KEY_ABSENT` | `constitute` / `constitutes` / `constituted` / `constituted` / `constituting` | `regular_silent_e_drop` | **`CORRECTED`** |
| 20 | `consult-v` | `C.json` | B2 | `KEY_ABSENT` | `consult` / `consults` / `consulted` / `consulted` / `consulting` | `regular_standard` | **`CORRECTED`** |
| 21 | `contend-v` | `C.json` | C1 | `KEY_ABSENT` | `contend` / `contends` / `contended` / `contended` / `contending` | `regular_standard` | **`CORRECTED`** |
| 22 | `contrive-v` | `C.json` | C1 | `KEY_ABSENT` | `contrive` / `contrives` / `contrived` / `contrived` / `contriving` | `regular_silent_e_drop` | **`CORRECTED`** |
| 23 | `converge-v` | `C.json` | C1 | `KEY_ABSENT` | `converge` / `converges` / `converged` / `converged` / `converging` | `regular_silent_e_drop` | **`CORRECTED`** |
| 24 | `counteract-v` | `C.json` | B2 | `KEY_ABSENT` | `counteract` / `counteracts` / `counteracted` / `counteracted` / `counteracting` | `regular_standard` | **`CORRECTED`** |
| 25 | `covet-v` | `C.json` | C1 | `KEY_ABSENT` | `covet` / `covets` / `coveted` / `coveted` / `coveting` | `regular_standard` | **`CORRECTED`** |
| 26 | `decelerate-v` | `D.json` | C1 | `KEY_ABSENT` | `decelerate` / `decelerates` / `decelerated` / `decelerated` / `decelerating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 27 | `decipher-v` | `D.json` | C1 | `KEY_ABSENT` | `decipher` / `deciphers` / `deciphered` / `deciphered` / `deciphering` | `regular_standard` | **`CORRECTED`** |
| 28 | `deem-v` | `D.json` | C1 | `KEY_ABSENT` | `deem` / `deems` / `deemed` / `deemed` / `deeming` | `regular_standard` | **`CORRECTED`** |
| 29 | `degenerate-v` | `D.json` | C1 | `KEY_ABSENT` | `degenerate` / `degenerates` / `degenerated` / `degenerated` / `degenerating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 30 | `deplore-v` | `D.json` | C1 | `KEY_ABSENT` | `deplore` / `deplores` / `deplored` / `deplored` / `deploring` | `regular_silent_e_drop` | **`CORRECTED`** |
| 31 | `derail-v` | `D.json` | C1 | `KEY_ABSENT` | `derail` / `derails` / `derailed` / `derailed` / `derailing` | `regular_standard` | **`CORRECTED`** |
| 32 | `deregulate-v` | `D.json` | C1 | `KEY_ABSENT` | `deregulate` / `deregulates` / `deregulated` / `deregulated` / `deregulating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 33 | `deride-v` | `D.json` | C1 | `KEY_ABSENT` | `deride` / `derides` / `derided` / `derided` / `deriding` | `regular_silent_e_drop` | **`CORRECTED`** |
| 34 | `devolve-v` | `D.json` | C1 | `KEY_ABSENT` | `devolve` / `devolves` / `devolved` / `devolved` / `devolving` | `regular_silent_e_drop` | **`CORRECTED`** |
| 35 | `diffuse-v` | `D.json` | C1 | `KEY_ABSENT` | `diffuse` / `diffuses` / `diffused` / `diffused` / `diffusing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 36 | `discern-v` | `D.json` | C1 | `KEY_ABSENT` | `discern` / `discerns` / `discerned` / `discerned` / `discerning` | `regular_standard` | **`CORRECTED`** |
| 37 | `discontinue-v` | `D.json` | B2 | `KEY_ABSENT` | `discontinue` / `discontinues` / `discontinued` / `discontinued` / `discontinuing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 38 | `dismantle-v` | `D.json` | B2 | `KEY_ABSENT` | `dismantle` / `dismantles` / `dismantled` / `dismantled` / `dismantling` | `regular_silent_e_drop` | **`CORRECTED`** |
| 39 | `dispense-v` | `D.json` | C1 | `KEY_ABSENT` | `dispense` / `dispenses` / `dispensed` / `dispensed` / `dispensing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 40 | `disperse-v` | `D.json` | B2 | `KEY_ABSENT` | `disperse` / `disperses` / `dispersed` / `dispersed` / `dispersing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 41 | `dissipate-v` | `D.json` | C1 | `KEY_ABSENT` | `dissipate` / `dissipates` / `dissipated` / `dissipated` / `dissipating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 42 | `dissuade-v` | `D.json` | C1 | `KEY_ABSENT` | `dissuade` / `dissuades` / `dissuaded` / `dissuaded` / `dissuading` | `regular_silent_e_drop` | **`CORRECTED`** |
| 43 | `distill-v` | `D.json` | C1 | `KEY_ABSENT` | `distill` / `distills` / `distilled` / `distilled` / `distilling` | `regular_us_spelling_variant` | **`CORRECTED`** |
| 44 | `diverge-v` | `D.json` | C1 | `KEY_ABSENT` | `diverge` / `diverges` / `diverged` / `diverged` / `diverging` | `regular_silent_e_drop` | **`CORRECTED`** |
| 45 | `eclipse-v` | `E.json` | C1 | `KEY_ABSENT` | `eclipse` / `eclipses` / `eclipsed` / `eclipsed` / `eclipsing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 46 | `elucidate-v` | `E.json` | C1 | `KEY_ABSENT` | `elucidate` / `elucidates` / `elucidated` / `elucidated` / `elucidating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 47 | `emanate-v` | `E.json` | C1 | `KEY_ABSENT` | `emanate` / `emanates` / `emanated` / `emanated` / `emanating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 48 | `embellish-v` | `E.json` | C1 | `KEY_ABSENT` | `embellish` / `embellishes` / `embellished` / `embellished` / `embellishing` | `regular_sibilant_es` | **`CORRECTED`** |
| 49 | `engender-v` | `E.json` | C1 | `KEY_ABSENT` | `engender` / `engenders` / `engendered` / `engendered` / `engendering` | `regular_standard` | **`CORRECTED`** |
| 50 | `entail-v` | `E.json` | C1 | `KEY_ABSENT` | `entail` / `entails` / `entailed` / `entailed` / `entailing` | `regular_standard` | **`CORRECTED`** |
| 51 | `entrench-v` | `E.json` | C1 | `KEY_ABSENT` | `entrench` / `entrenches` / `entrenched` / `entrenched` / `entrenching` | `regular_sibilant_es` | **`CORRECTED`** |
| 52 | `enumerate-v` | `E.json` | C1 | `KEY_ABSENT` | `enumerate` / `enumerates` / `enumerated` / `enumerated` / `enumerating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 53 | `envisage-v` | `E.json` | C1 | `KEY_ABSENT` | `envisage` / `envisages` / `envisaged` / `envisaged` / `envisaging` | `regular_silent_e_drop` | **`CORRECTED`** |
| 54 | `equip-v` | `E.json` | B1 | `KEY_ABSENT` | `equip` / `equips` / `equipped` / `equipped` / `equipping` | `regular_consonant_doubling` | **`CORRECTED`** |
| 55 | `eradicate-v` | `E.json` | C1 | `KEY_ABSENT` | `eradicate` / `eradicates` / `eradicated` / `eradicated` / `eradicating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 56 | `erode-v` | `E.json` | B2 | `KEY_ABSENT` | `erode` / `erodes` / `eroded` / `eroded` / `eroding` | `regular_silent_e_drop` | **`CORRECTED`** |
| 57 | `eschew-v` | `E.json` | C1 | `KEY_ABSENT` | `eschew` / `eschews` / `eschewed` / `eschewed` / `eschewing` | `regular_standard` | **`CORRECTED`** |
| 58 | `evoke-v` | `E.json` | C1 | `KEY_ABSENT` | `evoke` / `evokes` / `evoked` / `evoked` / `evoking` | `regular_silent_e_drop` | **`CORRECTED`** |
| 59 | `exacerbate-v` | `E.json` | C1 | `KEY_ABSENT` | `exacerbate` / `exacerbates` / `exacerbated` / `exacerbated` / `exacerbating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 60 | `exalt-v` | `E.json` | C1 | `KEY_ABSENT` | `exalt` / `exalts` / `exalted` / `exalted` / `exalting` | `regular_standard` | **`CORRECTED`** |
| 61 | `exasperate-v` | `E.json` | C1 | `KEY_ABSENT` | `exasperate` / `exasperates` / `exasperated` / `exasperated` / `exasperating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 62 | `excavate-v` | `E.json` | B2 | `KEY_ABSENT` | `excavate` / `excavates` / `excavated` / `excavated` / `excavating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 63 | `expand-v` | `E.json` | B1 | `KEY_ABSENT` | `expand` / `expands` / `expanded` / `expanded` / `expanding` | `regular_standard` | **`CORRECTED`** |
| 64 | `expire-v` | `E.json` | B1 | `KEY_ABSENT` | `expire` / `expires` / `expired` / `expired` / `expiring` | `regular_silent_e_drop` | **`CORRECTED`** |
| 65 | `extrapolate-v` | `E.json` | C1 | `KEY_ABSENT` | `extrapolate` / `extrapolates` / `extrapolated` / `extrapolated` / `extrapolating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 66 | `glean-v` | `G.json` | C1 | `KEY_ABSENT` | `glean` / `gleans` / `gleaned` / `gleaned` / `gleaning` | `regular_standard` | **`CORRECTED`** |
| 67 | `hasten-v` | `H.json` | C1 | `KEY_ABSENT` | `hasten` / `hastens` / `hastened` / `hastened` / `hastening` | `regular_standard` | **`CORRECTED`** |
| 68 | `implicate-v` | `I.json` | C1 | `KEY_ABSENT` | `implicate` / `implicates` / `implicated` / `implicated` / `implicating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 69 | `impoverish-v` | `I.json` | C1 | `KEY_ABSENT` | `impoverish` / `impoverishes` / `impoverished` / `impoverished` / `impoverishing` | `regular_sibilant_es` | **`CORRECTED`** |
| 70 | `inaugurate-v` | `I.json` | C1 | `KEY_ABSENT` | `inaugurate` / `inaugurates` / `inaugurated` / `inaugurated` / `inaugurating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 71 | `induce-v` | `I.json` | C1 | `KEY_ABSENT` | `induce` / `induces` / `induced` / `induced` / `inducing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 72 | `infringe-v` | `I.json` | C1 | `KEY_ABSENT` | `infringe` / `infringes` / `infringed` / `infringed` / `infringing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 73 | `inhibit-v` | `I.json` | C1 | `KEY_ABSENT` | `inhibit` / `inhibits` / `inhibited` / `inhibited` / `inhibiting` | `regular_standard` | **`CORRECTED`** |
| 74 | `instigate-v` | `I.json` | C1 | `KEY_ABSENT` | `instigate` / `instigates` / `instigated` / `instigated` / `instigating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 75 | `intercept-v` | `I.json` | C1 | `KEY_ABSENT` | `intercept` / `intercepts` / `intercepted` / `intercepted` / `intercepting` | `regular_standard` | **`CORRECTED`** |
| 76 | `inundate-v` | `I.json` | C1 | `KEY_ABSENT` | `inundate` / `inundates` / `inundated` / `inundated` / `inundating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 77 | `languish-v` | `L.json` | C1 | `KEY_ABSENT` | `languish` / `languishes` / `languished` / `languished` / `languishing` | `regular_sibilant_es` | **`CORRECTED`** |
| 78 | `mediate-v` | `M.json` | C1 | `KEY_ABSENT` | `mediate` / `mediates` / `mediated` / `mediated` / `mediating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 79 | `monopolize-v` | `M.json` | C1 | `KEY_ABSENT` | `monopolize` / `monopolizes` / `monopolized` / `monopolized` / `monopolizing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 80 | `obstruct-v` | `O.json` | B2 | `KEY_ABSENT` | `obstruct` / `obstructs` / `obstructed` / `obstructed` / `obstructing` | `regular_standard` | **`CORRECTED`** |
| 81 | `orchestrate-v` | `O.json` | C1 | `KEY_ABSENT` | `orchestrate` / `orchestrates` / `orchestrated` / `orchestrated` / `orchestrating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 82 | `outpace-v` | `O.json` | B2 | `KEY_ABSENT` | `outpace` / `outpaces` / `outpaced` / `outpaced` / `outpacing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 83 | `patronize-v` | `P.json` | C1 | `KEY_ABSENT` | `patronize` / `patronizes` / `patronized` / `patronized` / `patronizing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 84 | `persevere-v` | `P.json` | C1 | `KEY_ABSENT` | `persevere` / `perseveres` / `persevered` / `persevered` / `persevering` | `regular_silent_e_drop` | **`CORRECTED`** |
| 85 | `plummet-v` | `P.json` | C1 | `KEY_ABSENT` | `plummet` / `plummets` / `plummeted` / `plummeted` / `plummeting` | `regular_standard` | **`CORRECTED`** |
| 86 | `precipitate-v` | `P.json` | C1 | `KEY_ABSENT` | `precipitate` / `precipitates` / `precipitated` / `precipitated` / `precipitating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 87 | `prevail-v` | `P.json` | C1 | `KEY_ABSENT` | `prevail` / `prevails` / `prevailed` / `prevailed` / `prevailing` | `regular_standard` | **`CORRECTED`** |
| 88 | `proliferate-v` | `P.json` | C1 | `KEY_ABSENT` | `proliferate` / `proliferates` / `proliferated` / `proliferated` / `proliferating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 89 | `propel-v` | `P.json` | C1 | `KEY_ABSENT` | `propel` / `propels` / `propelled` / `propelled` / `propelling` | `regular_consonant_doubling` | **`CORRECTED`** |
| 90 | `prosper-v` | `P.json` | B2 | `KEY_ABSENT` | `prosper` / `prospers` / `prospered` / `prospered` / `prospering` | `regular_standard` | **`CORRECTED`** |
| 91 | `purport-v` | `P.json` | C1 | `KEY_ABSENT` | `purport` / `purports` / `purported` / `purported` / `purporting` | `regular_standard` | **`CORRECTED`** |
| 92 | `quell-v` | `Q.json` | C1 | `KEY_ABSENT` | `quell` / `quells` / `quelled` / `quelled` / `quelling` | `regular_standard` | **`CORRECTED`** |
| 93 | `rebut-v` | `R.json` | C1 | `KEY_ABSENT` | `rebut` / `rebuts` / `rebutted` / `rebutted` / `rebutting` | `regular_consonant_doubling` | **`CORRECTED`** |
| 94 | `recede-v` | `R.json` | C1 | `KEY_ABSENT` | `recede` / `recedes` / `receded` / `receded` / `receding` | `regular_silent_e_drop` | **`CORRECTED`** |
| 95 | `refute-v` | `R.json` | C1 | `KEY_ABSENT` | `refute` / `refutes` / `refuted` / `refuted` / `refuting` | `regular_silent_e_drop` | **`CORRECTED`** |
| 96 | `reinforce-v` | `R.json` | B2 | `KEY_ABSENT` | `reinforce` / `reinforces` / `reinforced` / `reinforced` / `reinforcing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 97 | `reiterate-v` | `R.json` | C1 | `KEY_ABSENT` | `reiterate` / `reiterates` / `reiterated` / `reiterated` / `reiterating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 98 | `relinquish-v` | `R.json` | C1 | `KEY_ABSENT` | `relinquish` / `relinquishes` / `relinquished` / `relinquished` / `relinquishing` | `regular_sibilant_es` | **`CORRECTED`** |
| 99 | `render-v` | `R.json` | C1 | `KEY_ABSENT` | `render` / `renders` / `rendered` / `rendered` / `rendering` | `regular_standard` | **`CORRECTED`** |
| 100 | `replicate-v` | `R.json` | C1 | `KEY_ABSENT` | `replicate` / `replicates` / `replicated` / `replicated` / `replicating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 101 | `reprimand-v` | `R.json` | C1 | `KEY_ABSENT` | `reprimand` / `reprimands` / `reprimanded` / `reprimanded` / `reprimanding` | `regular_standard` | **`CORRECTED`** |
| 102 | `repudiate-v` | `R.json` | C1 | `KEY_ABSENT` | `repudiate` / `repudiates` / `repudiated` / `repudiated` / `repudiating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 103 | `retaliate-v` | `R.json` | C1 | `KEY_ABSENT` | `retaliate` / `retaliates` / `retaliated` / `retaliated` / `retaliating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 104 | `revamp-v` | `R.json` | B2 | `KEY_ABSENT` | `revamp` / `revamps` / `revamped` / `revamped` / `revamping` | `regular_standard` | **`CORRECTED`** |
| 105 | `saturate-v` | `S.json` | C1 | `KEY_ABSENT` | `saturate` / `saturates` / `saturated` / `saturated` / `saturating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 106 | `seize-v` | `S.json` | B2 | `KEY_ABSENT` | `seize` / `seizes` / `seized` / `seized` / `seizing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 107 | `simulate-v` | `S.json` | B2 | `KEY_ABSENT` | `simulate` / `simulates` / `simulated` / `simulated` / `simulating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 108 | `spearhead-v` | `S.json` | C1 | `KEY_ABSENT` | `spearhead` / `spearheads` / `spearheaded` / `spearheaded` / `spearheading` | `regular_standard` | **`CORRECTED`** |
| 109 | `speculate-v` | `S.json` | B2 | `KEY_ABSENT` | `speculate` / `speculates` / `speculated` / `speculated` / `speculating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 110 | `stifle-v` | `S.json` | C1 | `KEY_ABSENT` | `stifle` / `stifles` / `stifled` / `stifled` / `stifling` | `regular_silent_e_drop` | **`CORRECTED`** |
| 111 | `stimulate-v` | `S.json` | B2 | `KEY_ABSENT` | `stimulate` / `stimulates` / `stimulated` / `stimulated` / `stimulating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 112 | `strive-v` | `S.json` | B2 | `KEY_ABSENT` | `strive` / `strives` / `strove/strived` / `striven/strived` / `striving` | `irregular_with_regular_variant` | **`CORRECTED`** |
| 113 | `sublease-n` | `S.json` | C1 | `EXPLICIT_NULL` | `sublease` / `subleases` / `subleased` / `subleased` / `subleasing` | `multi_pos_regular_e_drop` | **`CORRECTED`** |
| 114 | `substantiate-v` | `S.json` | C1 | `KEY_ABSENT` | `substantiate` / `substantiates` / `substantiated` / `substantiated` / `substantiating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 115 | `suffice-v` | `S.json` | C1 | `KEY_ABSENT` | `suffice` / `suffices` / `sufficed` / `sufficed` / `sufficing` | `regular_silent_e_drop` | **`CORRECTED`** |
| 116 | `suppress-v` | `S.json` | C1 | `KEY_ABSENT` | `suppress` / `suppresses` / `suppressed` / `suppressed` / `suppressing` | `regular_sibilant_es` | **`CORRECTED`** |
| 117 | `thwart-v` | `T.json` | C1 | `KEY_ABSENT` | `thwart` / `thwarts` / `thwarted` / `thwarted` / `thwarting` | `regular_standard` | **`CORRECTED`** |
| 118 | `tolerate-v` | `T.json` | B2 | `KEY_ABSENT` | `tolerate` / `tolerates` / `tolerated` / `tolerated` / `tolerating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 119 | `transcend-v` | `T.json` | C1 | `KEY_ABSENT` | `transcend` / `transcends` / `transcended` / `transcended` / `transcending` | `regular_standard` | **`CORRECTED`** |
| 120 | `trigger-v` | `T.json` | B2 | `KEY_ABSENT` | `trigger` / `triggers` / `triggered` / `triggered` / `triggering` | `regular_standard` | **`CORRECTED`** |
| 121 | `underscore-v` | `U.json` | C1 | `KEY_ABSENT` | `underscore` / `underscores` / `underscored` / `underscored` / `underscoring` | `regular_silent_e_drop` | **`CORRECTED`** |
| 122 | `unveil-v` | `U.json` | B2 | `KEY_ABSENT` | `unveil` / `unveils` / `unveiled` / `unveiled` / `unveiling` | `regular_standard` | **`CORRECTED`** |
| 123 | `validate-v` | `V.json` | B2 | `KEY_ABSENT` | `validate` / `validates` / `validated` / `validated` / `validating` | `regular_silent_e_drop` | **`CORRECTED`** |
| 124 | `vindicate-v` | `V.json` | C1 | `KEY_ABSENT` | `vindicate` / `vindicates` / `vindicated` / `vindicated` / `vindicating` | `regular_silent_e_drop` | **`CORRECTED`** |

---

## 7. Changed Shards, Checksums & Mutable QA Hash Updates

| Shard | Old SHA-1 | New SHA-1 | Old SHA-256 | New SHA-256 | Corrected |
|---|---|---|---|---|---|
| `A.json` | `202af985822b5bb141a20c9d584257366f546a8d` | `509ac052fb90525582c8b49c1cfe8599dc9915a6` | `cb9b2ee266d11db52d4c7f70699d493a31bccf346501be9b10f4c6781de0a4f1` | `b54c1f6d78d87e4cf1d9a6c44f6e431838a1a4a1c35beb946677d57cba5e747b` | 14 |
| `B.json` | `f52bd2ba45602753b854d55c6da046f379f12c06` | `7b17f10df14ed21c2c034b3c281b71631883ab3e` | `c8328b6a40ece3351719d37f636adbfaad7de3f4302b9d7dc20b328bd89d706a` | `8ef990b1eca8d08373033cd56379f33f0ad73d15ae395ae66803d9904b4edf9c` | 2 |
| `C.json` | `c295cc9352c63129cd5a54ef9e8cb20eade0e684` | `c02bfc6ec8a959b28f68a3932aa99b49088ba08a` | `a6308218e0a15755a1a34c9a8304dc64e051aa9e4805ebfb0954f31868900847` | `5e722ad5f11c437ab5883ca6bada84266935af3f439e20152168648641302699` | 9 |
| `D.json` | `aadf3a4b025e309c02e5318fa4cdfe40c84aa169` | `ba9a0c083a2f268bd48ebad1d2b1c4aecbab23cf` | `0ae9be7ae29ab77a078021bf23397a9ae2eb93345e4515fba5476d2e8883c68f` | `173dd181982a599480da52f9bbf81776f05919321cb79ec5b59eb5029f80dfdc` | 19 |
| `E.json` | `91dcc55c3c9c70f7067bc60206b3e7b91a3e1d42` | `512d7b7ea9623713c78a9c9f81955db854949068` | `59821986dea874ac965d872df9d2ae329ce67d3fb1ea1ecb4a29592f45ab4a39` | `964b9f0f0bd5ee2fa73ce1d651d7bcff09b3ec4a6d8345bbb2e082a783e18086` | 21 |
| `G.json` | `6b3a0465fee86e2ae39d31489aa5180e69f1bbcf` | `c9c514fe852a75bd5859ea13f6ab412019f07ed7` | `285f477ee1f8c34dd595bf1618d25cc495d653a7dbd13366cec6c73bacda3f70` | `4b41cd24a0d4d382840db7ce0690a2c8f4af71423e7d945282ff65e09717091d` | 1 |
| `H.json` | `886e33362a2693c6e595e472acd20659c9f04575` | `3bc9e51d35cebf4fe436360274ba37c022d38c1d` | `827cf73ce38d7037effbdac7f1eb511a6399ebe732dfe2e44b92368273374969` | `78843b83b8a8ba27e78dddda942625c0c3c653ab69efc21c4b07c6590f47524a` | 1 |
| `I.json` | `57dec36c5edfc83cc3532b940b91c61f71546538` | `c4190522dd448fe7a345336a1d8b0ba74a77979e` | `1acf33d9d0511707494aac033d73592968d320cccea3ff6b632ccb05cac30c7e` | `29f5a468b69edcf33f253238d7c7a187acf08cbbbae205898e60d98369b8384c` | 9 |
| `L.json` | `39cf2c3b4a073ee9bfb1b3156cefcc0508917b17` | `86a180a3060c9b90d405b7a96471ef8dae86d84f` | `83cb6b7fc81ad66262a5de6951888084f710c515a06a991ff0e80a29f81caddd` | `f3866ee2385caa95318433df17b47cd66f9294ba810fbb34b8224203d8d32d68` | 1 |
| `M.json` | `1c3fa97025b30e34c1b7c2ceb13e01e00197e45f` | `b8880128285aa603124e8798cb802b0b844808c1` | `89bc42964e887e037d75e61624162a8ce02a890979c3730941b311b9a090a93a` | `28e4ff620c6286bd36f98d9e0d16d483786ea83f488b1cb9dc27e90cc499d889` | 2 |
| `O.json` | `ef8b85f2980721a348dc56ff9fcd40913ce2ab3f` | `6f2f29672deb8d42f7bad14dedbd0efdcbfc8b85` | `2925a58254c9e3705035c5aee52876f7cb61ca715228d770e784fe5b5c83f63e` | `79e4681385aad58ba93d56257b45b579607574b9b512b20dd538c81c8c35ee55` | 3 |
| `P.json` | `c6c8aca6003455f75c75e3933e1846b4a205fe32` | `7cf668f1205970d3f17bdfebd80fe3142ca9e318` | `9ab85d14ef704396827799ce51d20b69115469b26f7618c68b191e5dd73ee000` | `ff224c37114c0ec9e0c7ccecf9ff9d9c17acff621fedb7bcc4b413b3a620acfd` | 9 |
| `Q.json` | `8e71b95eeae8af49bc9154bb57ed7e0a783cf637` | `df99b0f4b7db5b0560099d9978d1de85225c1ae8` | `19322372a854c2bc32ed9be61edce297e7ea035ff54623f204e794735a53df4e` | `8e5966654f6bd4a20314524535adecfa1acd3a24ac38f933faa97ef0e158ac60` | 1 |
| `R.json` | `6c80751a97a2f631d768917b121c41e9fc8b786c` | `3b53ec3ed7639aa4f8db9d5e63bb984b998582e5` | `9f7b8fa1838788af420ecbad00b350d60bbc0959e262e9db4b9d194a62f688a1` | `227c9873f97ff8dfecaa73f0a6918f8857c1785994c345d9c13bb8e10081480d` | 12 |
| `S.json` | `fbba083b4850aa485581d436bb0cfcd1f1e90ceb` | `5a4ba607ca2646ae590f0d6159ea2f7fbb37a667` | `05adb7ce38e1f45f931b982e402ec54cfd1d4dfb13135655157f3baab0608baf` | `f30a558267d2ec31ac983bb38ed2e2c5933cbc309325563c77fd6bd2f074c2f0` | 12 |
| `T.json` | `50019986758ac6914aa0f542b38a4d74dd5a1d6b` | `4d4594b0392663c90d5da035761be595955d8c47` | `c706e06c0011c070a9d201715b91b22afc2f61870a5759986b5fb55f490bb5f1` | `cf4b9bce7d643967dc09ff378befd1a1a3df389a3f428664878f4482226f135d` | 4 |
| `U.json` | `99abbd0fdfc5ff16cf2aa39de0ed17c5621f5233` | `a3513bf70b4b546d64985bd8bee006ed3f2b6588` | `267c64d121352bd267b0920d0a31924e4aeec9fcc4a210ca910d26e9a7992f67` | `98be5229c7927226c9b83a75c2b050ad01407f17486cabb6adc3796077a051c9` | 2 |
| `V.json` | `1f3fd977f32124d539e147762066cc2c0aa72060` | `ba35fde8b70c3d130a72cf415801f47850167740` | `3bd0804f473d3d743994f19efcef634523ca9e07a846261ad86002cd617f64e3` | `3567146b7ad3264e21a592949b1ff19647d894dc8ab55b412dab84c20c309b45` | 2 |

- **Unmodified shards (8):** `F.json, J.json, K.json, N.json, W.json, X.json, Y.json, Z.json`
- **Manifest (`91/91` entries, 18 updated):** SHA-1 `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` → `65976919820873716bd776d549a9c0853b59281c`
- **`data/**` (92 files):** SHA-256 `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b` → `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7`
- **`data/vocabulary` (65 files):** SHA-256 `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` → `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6`
- **`audio/**` (13 files):** SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (unchanged)

### Mutable QA Hash Assertions Updated (12 Assertions / 11 Files)

| File | Line | Old Hash | New Hash |
|---|---|---|---|
| `qa/verify_data_integrity.mjs` | 12 | `1ff96ebe2ed403f9fb144bd64d6b60864678a8781fc9ca44a57ea5b74dffc55b` | `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7` |
| `qa/test_phase6a_part5.mjs` | 35 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `576c1d4795a1ed2f00da502913d6d261c0952ea561a30c46225e332fa6e72588` | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` | `65976919820873716bd776d549a9c0853b59281c` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 282 | `c6c8aca6003455f75c75e3933e1846b4a205fe32` | `7cf668f1205970d3f17bdfebd80fe3142ca9e318` |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `0ebb8a167c4585481ab91d31c9f5dca4bda8cdcf` | `65976919820873716bd776d549a9c0853b59281c` |

Historical staging guards touched: **0**.

---

## 8. Verification & Protected Prior-Work Regression

- `node qa/verify_data_integrity.mjs`: **PASS** (`92` data files, `91/91` manifest entries, `13` audio files)
- `npm run build`: **PASS**
- `npm run lint`: **PASS** (`runtimeFilesChecked=25`, `qaFilesChecked=71`, `coreJsonChecked=5`, `warnings=0`, `errors=0`)
- Dedicated `verb_forms` + morphology + protected baseline validation: **PASS** (`717/717` complete, `0` missing, `0` non-verb errors, `0` morphology failures, `0` IPA changes, `0` non-`verb_forms` changes, `0` out-of-scope changes)
- Existing QA suites: **28/28 PASS**
- Protected baselines preserved: multi-sense **`158/158`**, `coerce-v`, `date-nv`, `per-diem-n`/`perdiem-n` distinct, Phase 13 **`33/33`**, Phase 13C **`3/3`**, Phase 16A **`16/16`**, Phase 16B **`13/13`**, Wave A **`137/137`**, Wave B **`51/51`**, Wave C **`84/84`**, Phase 16G **`2/2`**, full 933-record cohort **`933/933`** (`274 CORRECTED / 591 VERIFIED_NO_CHANGE / 68 HOLD`, `407` IPA edits), runtime JS/CSS/HTML modified **`0`**, `sw.js` **`toeic-workspace-shell-v2.96.18-r27`**, prior reports modified **`0`**, learner/SRS/governance modified **`0`**.

---

## 9. Git, CI, Pages & Release Status

- **Local Git:** `LOCAL_GIT_UNAVAILABLE`
- **GitHub Actions CI:** `NOT_EXECUTED`
- **GitHub Pages Deploy:** `NOT_EXECUTED`
- **Learner Release / Tag:** `NOT_EXECUTED`

Completing `verb_forms` does **not** make all 2,454 Vocabulary records complete or share-ready. Phase 6C.3.8.17A stops here.
