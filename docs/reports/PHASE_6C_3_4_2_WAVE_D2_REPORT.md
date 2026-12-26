# PHASE 6C.3.4.2 — WAVE D.2: ACTIVE LISTENING QUESTION SCHEMA NORMALIZATION (`prompt -> question`) REPORT

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Overall Status:** **`PASS`**
  - **Data normalization correctness:** `PASS`
  - **Regression test status:** `PASS` (`9/9` commands exit `0`)
  - **Workspace allowlist verification:** `PASS` (`5` modified, `3` added, `0` deleted, `0` outside allowlist, `385` unchanged)
  - **Git / remote status:** `LOCAL_GIT_UNAVAILABLE` *(no `.git` directory; no remote HEAD, commit, push, CI, deployment, or branch verification claimed)*

## 1. Pre-Wave-D.2 Baseline Verification (Exact Match)

- **Workspace before first write:** `390` files · `39,265,328` bytes
  - Single-space SHA-256: `b50256b9b2ee6461e94581e88b56df84910adb58fddb14cc17a02febec06109b` (**MATCH**)
  - Double-space SHA-256: `30713eb78cae2e474d55f024eb0b34f4faccd2c2c19d34765f4f9be9fb205cfd` (**MATCH**)
- **`data/listening/listening-library.json`:** SHA-1 `899f0c13291a6a0717af34e11e8ddcefce68d3fe` · SHA-256 `3d82eaec048daef5686a21ee864d902a2b41fcdb8fac0711ddabe9f40be0b973` (**MATCH**)
- **`data/**` (`89` files, double-space):** `db57e659221ab4d4523d1634a2ac21523fb96261213fbf83afa127849ac8bbab` (**MATCH**)
- **`assets/listening/**` (`13` files):** `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (**MATCH**)
- **`data/manifest.json`:** `2.96.6` · `88/88` entries OK (**MATCH**)

## 2. Schema Normalization Scope & Archived Exclusions

- **Normalized targets:** **`275` questions** across **`125` distinct active HOLD (`missing`) passages** (`Part 2: 50`, `Part 3: 123`, `Part 4: 102`).
- **Mutation applied:** Copied exact `prompt` string into `question` at the same property slot and removed `prompt`. Zero text edits, zero re-ordering, zero `q.id` backfills, zero `editorialStatus` or `mockEligible` changes.
- **Unrelated passages:** `212` non-D.2 passages verified byte-identical (`ed1ed73dc62b7dba4718561084ded6abb406105dc4bc0aba8ed212822ed8bef5`).

### Five Archived Prompt-Only Exclusions (Untouched)

| Passage ID | Q# | Part | Editorial Status | Preserved `prompt` |
|---|---:|---|---|---|
| `lr-part2-56` | 1 | Part 2 | `archived-duplicate` | "Choose the best response:" |
| `lr-part2-550-01` | 1 | Part 2 | `archived-duplicate` | "Listen to the question and choose the best response." |
| `lr-part4-550-04` | 1 | Part 4 | `archived-duplicate` | "In how many minutes will the store close?" |
| `lr-part4-550-04` | 2 | Part 4 | `archived-duplicate` | "Which items are discounted by 40%?" |
| `lr-part4-550-04` | 3 | Part 4 | `archived-duplicate` | "When does the store reopen tomorrow?" |

## 3. Post-Normalization Inventory

- **Passages / Questions / Segments:** `337` / `710` / `647`
- **Question-field inventory:** `705` `question`-only · `5` `prompt`-only (`0` active HOLD, `5` `archived-duplicate`) · `0` both · `0` neither · `0` conflicting values
- **Editorial statuses:** `0` `approved` · `0` `verified` · `91` `reserve-pending-independent-review` · `240` `missing` · `6` `archived-duplicate` · `0` `other` · `0` learner-released
- **Question IDs:** `46` existing `q.id` · `664` missing `q.id`

## 4. Checksums & Manifest (`2.96.6`, `88/88` Valid)

| Artifact | Before Wave D.2 | After Wave D.2 |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `899f0c13291a6a0717af34e11e8ddcefce68d3fe` | **`2d14ac8aec91acf1244f13a1f57f31a6b06ca75e`** |
| `data/listening/listening-library.json` SHA-256 | `3d82eaec048daef5686a21ee864d902a2b41fcdb8fac0711ddabe9f40be0b973` | **`d3b9f0bf9df29cc933b20f00eec0d457c35b55edcf91917d8423e89a215c9f0d`** |
| `data/**` (`89` files, double-space) | `db57e659221ab4d4523d1634a2ac21523fb96261213fbf83afa127849ac8bbab` | **`8484f685ee8dc3949f14e894759aa7b4cbcb01433b6f117af66c4ce90bcaa318`** |
| `assets/listening/**` (`13` files) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

## 5. Regression Verification Results (`9/9 PASS`)

| Command | Exit | Result |
|---|---:|---|
| `node qa/test_phase6c3_waveD2_prompt_normalization.mjs` | `0` | **PASS** (`275` qs / `125` passages, `5` archived prompt-only preserved, `705/5/0/0`, runtime fallback OK) |
| `node qa/test_phase6c3_waveD1A_part2_translation.mjs` | `0` | **PASS** (`20/20` D.1A targets verified with `question` schema, `212` unrelated immutable) |
| `node qa/test_phase6c3_waveD1B_part2_translation.mjs` | `0` | **PASS** (`19/19` D.1B targets verified with `question` schema, `20` D.1A verified, `212` unrelated immutable) |
| `node qa/test_phase6c2a_listening_p0.mjs` | `0` | **PASS** (`hasQuestion=705`, `promptOnly=5`, `missingStem=0`, `data/**` hash updated, synthetic prompt-only E2E `PASS`) |
| `node qa/test_phase6c3_waveA_quarantine.mjs` | `0` | **PASS** |
| `node qa/test_phase6c3_waveB_part1_part3.mjs` | `0` | **PASS** |
| `node qa/test_phase6c3_waveC_part2_stem_spoiler.mjs` | `0` | **PASS** |
| `npm run lint` | `0` | **PASS** (`25` runtime / `34` QA / `5` core JSON, `0` warnings / `0` errors) |
| `npm run build` | `0` | **PASS** |

## 6. Workspace Allowlist Snapshot Audit & Stop Boundary

- **Modified (`5`):** `data/listening/listening-library.json`, `data/manifest.json`, `qa/test_phase6c2a_listening_p0.mjs`, `qa/test_phase6c3_waveD1A_part2_translation.mjs`, `qa/test_phase6c3_waveD1B_part2_translation.mjs`
- **Added (`3`):** `qa/test_phase6c3_waveD2_prompt_normalization.mjs`, `docs/reports/PHASE_6C_3_4_2_WAVE_D2_REPORT.md`, `docs/reports/PHASE_6C_3_4_2_WAVE_D2_REPORT.json`
- **Deleted / Renamed / Outside Allowlist:** `0` (`385` non-allowlisted files byte-identical)
- **Workspace excluding these two self-referential reports (`391` files, `39,396,349` bytes):**
  - Single-space SHA-256: `837cf97a52416892021d4096b5ce2772a8f2b68229296cad449faaf1078053bf`
  - Double-space SHA-256: `09b0cc856efd202ab5aa7b885fa426c043d0d469f7bd2052ee3d499d315bbb3e`
- **Stop boundary:** Stopped cleanly after Wave D.2. Wave D.3, Wave E, Wave F, Wave G, and all unrelated data/runtime/editorial tasks remain `NOT STARTED`.
