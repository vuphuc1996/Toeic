# PHASE 6C.3.8.17B — POPULATED VERB FORMS CORRECTNESS REPAIR

**Status:** `COMPLETE`  
**Mode:** Controlled Source-Verified Morphology Correction  
**Date:** 2026-12-30  
**Prerequisite:** Phase 6C.3.8.17A (`COMPLETE_ALLOWLIST_WITH_OUT_OF_SCOPE_POPULATED_DEFECTS_REPORTED`)  

---

## 1. Executive Summary

Phase 6C.3.8.17B verified all **13** targets (**12** confirmed morphology defect candidates + **1** variant review: `forecast-v`) live against **Cambridge Dictionary** (primary) and **Oxford Learner's Dictionaries** (secondary cross-check).

- **Overall Formula:** `13 CORRECTED (12 defect repairs + 1 variant completion) + 0 VERIFIED_NO_CHANGE + 0 HOLD = 13`
- **12 Defect Candidates:** **12/12 `CORRECTED`** (**33** individual form edits).
- **Variant Review (`forecast-v`):** **`CORRECTED`** — added primary irregular form `forecast` alongside `forecasted` (`forecast/forecasted` for `v2`/`v3`, **2** individual form edits).
- **Total Individual Forms Corrected:** **35** across **13** records and **7** shards (`A, C, D, E, F, O, U`; **19** shards unmodified including `P.json`).
- **Manifest SHA-1:** `65976919820873716bd776d549a9c0853b59281c` → `0829039f4baf2a753f10cc4e476d538bac1a0382` (`91/91` entries).
- **`data/**` (92 files) SHA-256:** `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7` → `026be5c63ba6b5399980f9a702acf8476fc30318e0f452307787bbead0a48bfa`
- **`data/vocabulary` (65 files) SHA-256:** `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` → `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6`
- **Verification:** `verify_data_integrity.mjs` **PASS**, `npm run build` **PASS**, `npm run lint` **PASS** (0 warnings, 0 errors), dedicated validation **PASS**, **28/28** QA suites **PASS**.

---

## 2. 12 Confirmed Morphology Defect Repairs (33 Individual Forms)

| # | ID | Shard | Defective Form(s) → Corrected Form(s) | Cambridge Evidence | Oxford Cross-Check | Decision |
|---|---|---|---|---|---|---|
| 1 | `allot-v` | `A.json` | `v2: alloted → allotted`, `v3: alloted → allotted`, `ving: alloting → allotting` | cald4:-tt-; cacd:-tt-; cbed:-tt- | past simple allotted; past participle allotted; -ing form allotting | **`CORRECTED`** |
| 2 | `annul-v` | `A.json` | `v2: annuled → annulled`, `v3: annuled → annulled`, `ving: annuling → annulling` | cald4:-ll-; cacd:-ll-; cbed:regular | past simple annulled; past participle annulled; -ing form annulling | **`CORRECTED`** |
| 3 | `aver-v` | `A.json` | `v2: avered → averred`, `v3: avered → averred`, `ving: avering → averring` | cald4:-rr- | past simple averred; past participle averred; -ing form averring | **`CORRECTED`** |
| 4 | `compel-v` | `C.json` | `v2: compeled → compelled`, `v3: compeled → compelled`, `ving: compeling → compelling` | cald4:-ll-; cacd:-ll- | past simple compelled; past participle compelled; -ing form compelling | **`CORRECTED`** |
| 5 | `demur-v` | `D.json` | `v2: demured → demurred`, `v3: demured → demurred`, `ving: demuring → demurring` | cald4:-rr-; cacd:-rr- | past simple demurred; past participle demurred; -ing form demurring | **`CORRECTED`** |
| 6 | `deter-v` | `D.json` | `v2: detered → deterred`, `v3: detered → deterred`, `ving: detering → deterring` | cald4:-rr-; cacd:-rr-; cbed:-rr- | past simple deterred; past participle deterred; -ing form deterring | **`CORRECTED`** |
| 7 | `emit-v` | `E.json` | `v2: emited → emitted`, `v3: emited → emitted`, `ving: emiting → emitting` | cald4:-tt-; cacd:-tt- | past simple emitted; past participle emitted; -ing form emitting | **`CORRECTED`** |
| 8 | `establish-v` | `E.json` | `vs_es: establishs → establishes` | cald4:regular; cacd:regular; cbed:regular | past simple established; past participle established; -ing form establishing | **`CORRECTED`** |
| 9 | `extol-v` | `E.json` | `v2: extoled → extolled`, `v3: extoled → extolled`, `ving: extoling → extolling` | cald4:-ll-; cacd:-ll- | past simple extolled; past participle extolled; -ing form extolling | **`CORRECTED`** |
| 10 | `occur-v` | `O.json` | `v2: occured → occurred`, `v3: occured → occurred`, `ving: occuring → occurring` | cald4:-rr-; cacd:-rr- | past simple occurred; past participle occurred; -ing form occurring | **`CORRECTED`** |
| 11 | `omit-v` | `O.json` | `v2: omited → omitted`, `v3: omited → omitted`, `ving: omiting → omitting` | cald4:-tt-; cacd:-tt- | past simple omitted; past participle omitted; -ing form omitting | **`CORRECTED`** |
| 12 | `uphold-v` | `U.json` | `v2: upholded → upheld`, `v3: upholded → upheld` | cald4:upheld | upheld; cacd:past tense and past participle upheld us / ʌpˈheld /; cbed:upheld | upheld | past simple upheld; past participle upheld; -ing form upholding | **`CORRECTED`** |

---

## 3. `forecast-v` Variant Review (2 Individual Forms)

- **ID / Shard / POS:** `forecast-v` / `F.json` / `["v","n"]`
- **Original `verb_forms`:** `{"v1":"forecast","vs_es":"forecasts","v2":"forecasted","v3":"forecasted","ving":"forecasting"}`
- **Final `verb_forms`:** `{"v1":"forecast","vs_es":"forecasts","v2":"forecast/forecasted","v3":"forecast/forecasted","ving":"forecasting"}`
- **Cambridge Evidence:** UK `forecast or forecasted | forecast or forecasted`, US `past tense and past participle forecast or forecasted`, Business `forecast | forecasted | forecast | forecasted`.
- **Oxford Cross-Check (`forecast_2`):** lists both `forecast` (first) and `forecasted` (second) for past simple and past participle.
- **Disposition:** **`CORRECTED`** — original record listed only the secondary regular variant `forecasted` and omitted the primary irregular variant `forecast`. Updated `v2` and `v3` to `forecast/forecasted` matching the repository slash convention (`data/verbs/irregular-verbs.json`, `strive-v`, `combat-v`).

---

## 4. Changed Shards, Checksums & Mutable QA Hash Updates

| Shard | Old SHA-1 | New SHA-1 | Old SHA-256 | New SHA-256 | Records |
|---|---|---|---|---|---|
| `A.json` | `509ac052fb90525582c8b49c1cfe8599dc9915a6` | `3f30c953c03e5fac68cd5bc9f079b7e772f4d334` | `b54c1f6d78d87e4cf1d9a6c44f6e431838a1a4a1c35beb946677d57cba5e747b` | `cb5d1431ad12cca1ee2a2a4250c05e9f12eab44c3f7bef9909898661a57bc034` | 3 |
| `C.json` | `c02bfc6ec8a959b28f68a3932aa99b49088ba08a` | `a1ae20dc326f4174a9664d381b0af5ee67faf179` | `5e722ad5f11c437ab5883ca6bada84266935af3f439e20152168648641302699` | `5ce757cc74fe919eed23b94b7fac1f8d58448b7418f03bd6e0ed471499726404` | 1 |
| `D.json` | `ba9a0c083a2f268bd48ebad1d2b1c4aecbab23cf` | `acb7b11713624ffe8245371f4baf29e9973280eb` | `173dd181982a599480da52f9bbf81776f05919321cb79ec5b59eb5029f80dfdc` | `9e0272cf4998dc5b937112eff33dd6430e18df33d28d266faa3f9621a2de0d18` | 2 |
| `E.json` | `512d7b7ea9623713c78a9c9f81955db854949068` | `0ac264a90d5c297132fc8ce2211ea9be2365c125` | `964b9f0f0bd5ee2fa73ce1d651d7bcff09b3ec4a6d8345bbb2e082a783e18086` | `3961dc8f430cbeb1b56362838f59a50e6d972fc844cc282115f4e55a70eb05da` | 3 |
| `F.json` | `af2bb4b229bf7ff2c943127b837d91996a5db6fe` | `c2ebba69b84b2ead4fd51f38ef6ee8f998468a44` | `091f6e9bf2a8099e3bbfea209e10ad974c1f5da366aedf9fac984490743a1bd9` | `012069ff7bf3157ecf0daa4fdb75a423f63270b61554aafc0bfd5d6a89d072db` | 1 |
| `O.json` | `6f2f29672deb8d42f7bad14dedbd0efdcbfc8b85` | `7adeaa9d2bfaad9e01f9cd053632dc7b8a40f7f0` | `79e4681385aad58ba93d56257b45b579607574b9b512b20dd538c81c8c35ee55` | `a555bf86146b2b900f6eece2c8092d16357fdc5b1e2e63af1397b464e75045c7` | 2 |
| `U.json` | `a3513bf70b4b546d64985bd8bee006ed3f2b6588` | `0ea941eebc5667232f70ae006623ee435a69b834` | `98be5229c7927226c9b83a75c2b050ad01407f17486cabb6adc3796077a051c9` | `7eb49ef476a091d98813bd63ff3a4a04ec1261af0a250fe995ae4dac29e8d60c` | 1 |

- **Unmodified shards (19, incl. `P.json`):** `B.json, G.json, H.json, I.json, J.json, K.json, L.json, M.json, N.json, P.json, Q.json, R.json, S.json, T.json, V.json, W.json, X.json, Y.json, Z.json`
- **Manifest (`91/91` entries, 7 updated):** SHA-1 `65976919820873716bd776d549a9c0853b59281c` → `0829039f4baf2a753f10cc4e476d538bac1a0382`
- **`data/**` (92 files):** SHA-256 `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7` → `026be5c63ba6b5399980f9a702acf8476fc30318e0f452307787bbead0a48bfa`
- **`data/vocabulary` (65 files):** SHA-256 `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` → `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6`
- **`audio/**` (13 files):** SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (unchanged)

### Mutable QA Hash Assertions Updated (11 Assertions / 11 Files)

| File | Line | Old Hash | New Hash |
|---|---|---|---|
| `qa/verify_data_integrity.mjs` | 12 | `cd238a6ea0ac856baecacf46f02c89089e3f43794424fe0f826ab772c6be22c7` | `026be5c63ba6b5399980f9a702acf8476fc30318e0f452307787bbead0a48bfa` |
| `qa/test_phase6a_part5.mjs` | 35 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b1_reading_pilot.mjs` | 146 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b2_reading_batch1.mjs` | 148 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b3_reading_batch2.mjs` | 150 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b4_reading_batch3.mjs` | 152 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b5_reading_batch4.mjs` | 162 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b6_reading_batch5.mjs` | 164 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6b7_reading_final.mjs` | 150 | `956e94682899f3212e82081082431f80a22df5c954a5c7e50cf37b15c376bcc6` | `f8742e30f4acf58f987d567de5dbbf14f21528380219c759db27f893f21ef0d6` |
| `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` | 277 | `65976919820873716bd776d549a9c0853b59281c` | `0829039f4baf2a753f10cc4e476d538bac1a0382` |
| `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs` | 219 | `65976919820873716bd776d549a9c0853b59281c` | `0829039f4baf2a753f10cc4e476d538bac1a0382` |

`P.json` assertion at `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs:282`: **untouched**. Historical staging guards touched: **0**.

---

## 5. Protected Baselines & Verification Results

- **Dataset Totals:** `2,454` records / `2,454` unique IDs / `2,619` senses / `2,620` examples / `717/717` applicable verbs populated / `1,737` non-verbs `NOT_APPLICABLE`.
- **Exhaustive-verification caveat:** Populated `717/717` does **not** mean all 717 verb records have been individually source-re-verified beyond the audited 124 (17A) + 13 (17B) + rule/irregular checks.
- **Phase 17A Preservation:** **`124/124` untouched** (`strive-v`, `combat-v`, `distill-v`, `sublease-n`, `acquaint-v` explicitly verified intact).
- **IPA & Multi-Sense Preservation:** `0` IPA changes (`deter-v` & `occur-v` IPA explicitly unchanged), Phase 13 **`33/33`**, Phase 13C **`3/3`**, Phase 16A **`16/16`**, Phase 16B **`13/13`**, full 933-record cohort **`933/933`** (`274 CORRECTED / 591 VERIFIED_NO_CHANGE / 68 HOLD`, `407` field edits), `coerce-v`, `date-nv`, **`158/158`** multi-sense coverage, `per-diem-n`/`perdiem-n` distinct.
- **Checks:** `verify_data_integrity.mjs` **PASS**, `npm run build` **PASS**, `npm run lint` **PASS** (0 warnings, 0 errors), dedicated validation **PASS**, **28/28** QA suites **PASS**.
- **Runtime / SW / Learner / Governance:** Runtime modified **NONE**, `sw.js` **`toeic-workspace-shell-v2.96.18-r27`** preserved, learner data **NONE**, governance states **NONE**, prior reports modified **0**, out-of-scope changes **0**.

---

## 6. Git, CI, Pages & Release Status

- **Local Git:** `LOCAL_GIT_UNAVAILABLE`
- **GitHub Actions CI:** `NOT_EXECUTED`
- **GitHub Pages Deploy:** `NOT_EXECUTED`
- **Learner Release / Tag:** `NOT_EXECUTED`

Phase 6C.3.8.17B stops here.
