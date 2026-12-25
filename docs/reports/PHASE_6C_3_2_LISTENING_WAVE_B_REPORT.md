# PHASE 6C.3.2 — WAVE B: PART 1 VISUAL WORDING & PART 3 DIALOGUE SEGMENTATION REPORT

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Execution Status:** **`PASS`** *(Phase 6C.3.2 Wave B content remediation was historically `PARTIAL` due to two unmodified pre-Wave-B tests; Phase 6C.3.2.1 reconciled those stale assertions and all **5/5** post-reconciliation commands now **PASS**)*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no Git diff, remote HEAD, commit, push, CI, deployment, or candidate branch claims)*
- **Owner Authorization:** Wave B1 + Wave B2 only (`DEC-01`–`DEC-09`, `0` passages promoted, `blanketReleaseApproval: false`)

## 1. Pre-Wave-B Baseline Verification

- **Baseline excluding two Wave A closeout reports (`376` files, `39,000,281` bytes):**
  - Single-space SHA-256 (`${sha256} ${path}\n` — documented Wave A algorithm): `7c008b8c4c643280c6c91ee32c42ac1a30603f1b161a49ddfb4eb66dc56782ef` (**EXACT MATCH**)
  - Double-space SHA-256 (`${sha256}  ${path}\n`): `e2de170cee09fd23208bbbb21b5eb6315afcfb0629da4aab0e203de0d9516c96` *(recorded for transparency; prompt quoted the single-space hash while writing "double-space")*
- **Complete workspace before first write (`378` files, `39,021,479` bytes):**
  - Single-space SHA-256: `dfad3a6e3e00fade286151a03305d54ede3a1e83044067ae84cf9b6563d4076d` *(exact match with Phase 6C.3.1.1 closeout)*
  - Double-space SHA-256: `a675fa6fe81bb92bf236be599747ec4cc31210c210a467dc5fe748f43748bfa2`

## 2. Before / After Inventory

| Metric | Before Wave B | After Wave B |
|---|---:|---:|
| Total passages | `337` | `337` |
| Total questions | `710` | `710` |
| Total segments | `562` | **`647`** *(`562 - 31 + 116`)* |
| `approved` / `verified` | `0` / `0` | `0` / `0` |
| `reserve-pending-independent-review` | `91` | `91` |
| `missing` | `240` | `240` |
| `archived-duplicate` | `6` | `6` |
| `other` | `0` | `0` |
| Existing / Missing `q.id` | `46` / `664` | `46` / `664` |

## 3. Wave B1 — Four Part 1 Visual Wording Corrections

Images, image paths, choices, `answerIndex`, `choiceIds`, and `editorialStatus` were left untouched on all four records (all four photographs were visually inspected directly).

1. **`part1-technician-inspection`** (index `17`): `title`, `imageAlt`, keyed `segments[2].text`, and `questions[0].explanation` updated from *repairing/đang sửa* → *inspecting/kiểm tra*.
2. **`part1-airport-suitcase`** (index `18`): `title` → *"Walking outside an airport terminal"*, keyed `segments[3].text` → *"outside the terminal"*, `questions[0].explanation` → *"bên ngoài nhà ga"*. Existing `imageAlt` already said *"beside an airport terminal"* (unchanged).
3. **`part1-reception-plant`** (index `20`): **`title` only** → *"Watering a potted plant"*. All other fields untouched.
4. **`part1-photocopier`** (index `22`): `title` → *"Operating a photocopier"*, `imageAlt`, keyed `segments[3].text`, and `questions[0].explanation` updated from *employee/Nhân viên* → *person/Một người*.

## 4. Wave B2 — 31 Part 3 Dialogue Segmentations (`lr-part3-51`–`lr-part3-81`)

- **23** passages with **4** turns + **8** passages with **3** turns = **116** canonical segments (`M:` → `{ speaker: "Man", voice: "male" }`, `W:` → `{ speaker: "Woman", voice: "female" }`).
- **Exact normalized roundtrip:** **`31/31`** · **EN/VI 1-to-1 alignment (`M:/Nam:`, `W:/Nữ:`):** **`31/31`** · **Anomalies:** **`0`**.
- All `transcriptTranslation` strings and all non-segment fields on the 31 passages are byte-identical.

| Passage ID | Index | Segments | Turn Order | Roundtrip OK | VI Aligned |
|---|---:|---|---|---|---|
| `lr-part3-51` | 217 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-52` | 218 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-53` | 219 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-54` | 220 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-55` | 221 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-56` | 222 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-57` | 223 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-58` | 240 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-59` | 241 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-60` | 242 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-61` | 243 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-62` | 244 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-63` | 245 | 1 → 3 | `M,W,M` | YES | YES |
| `lr-part3-64` | 246 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-65` | 247 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-66` | 265 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-67` | 266 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-68` | 267 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-69` | 268 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-70` | 269 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-71` | 270 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-72` | 271 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-73` | 272 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-74` | 290 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-75` | 291 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-76` | 292 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-77` | 293 | 1 → 3 | `W,M,W` | YES | YES |
| `lr-part3-78` | 294 | 1 → 3 | `M,W,M` | YES | YES |
| `lr-part3-79` | 295 | 1 → 4 | `W,M,W,M` | YES | YES |
| `lr-part3-80` | 296 | 1 → 4 | `M,W,M,W` | YES | YES |
| `lr-part3-81` | 297 | 1 → 4 | `W,M,W,M` | YES | YES |

## 5. TTS Compatibility & Runtime Integrity

- Inspected `buildListeningAudioParts()`, `parseDialogueTurns()`, and `resolveTurnVoiceSlot()` in `assets/js/modules/shared.js` (unmodified).
- Verified inside Chromium via `qa/test_phase6c3_waveB_part1_part3.mjs`: **`31/31`** passages map every canonical turn to the exact `speaker`, `voice`, `text`, and final turn pause (`900 ms`). Zero audio files created.

## 6. Checksums, Manifest & Preservation

| Item | Before Wave B | After Wave B |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `27666201b6fa61e8c71b813106c6a9ef01782314` | **`a67485561169cd69918a967f1536e1c158bdb71e`** |
| `data/listening/listening-library.json` SHA-256 | `8eb21a0502409dbf3141992808c3ddc40f12a7f91849a6ba18c5ed295330d579` | **`d6d9bef2cf447baaa8e60d434be9555776053ceeab3b2786875ec839469cd57b`** |
| `data/manifest.json` version / integrity | `2.96.6` | `2.96.6` *(88/88 entries OK, only Listening SHA-1 changed)* |
| `data/` tree (89 files, double-space SHA-256) | `72c7b7c2258844c4c5a544969096a687d9fccd5afd85fc52a4270efeb48e0f9c` | **`db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90`** |
| `assets/listening/**` (13 files) SHA-256 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

- **`302`** untouched Listening records are byte-for-byte identical.
- Review Bank, sessions, Reading, Grammar, Vocabulary, Part 5, runtime JS, SW, loader, and image assets are untouched.

## 7. Historical Phase 6C.3.2 Verification Results (Prior to Test Reconciliation)

- `node qa/test_phase6c3_waveB_part1_part3.mjs`: **PASS** (exit `0`)
- `npm run lint`: **PASS** (exit `0` — `25` runtime / `30` QA / `5` core JSON, `0` warnings / `0` errors)
- `npm run build`: **PASS** (exit `0`)
- `node qa/test_phase6c2a_listening_p0.mjs`: **FAIL (expected stale pre-Wave-B test)** (exit `1` — line `137`: `647 !== 562`; line `145` also still expects old `data/` SHA-256 `72c7b7c2...`) — unmodified per allowlist.
- `node qa/test_phase6c3_waveA_quarantine.mjs`: **FAIL (expected stale pre-Wave-B test)** (exit `1` — line `84`: `647 !== 562`) — unmodified per allowlist.

## 8. Allowlisted File Changes & Pre-Wave-C Baseline

- **Modified (2):** `data/listening/listening-library.json`, `data/manifest.json`
- **Added (3):** `qa/test_phase6c3_waveB_part1_part3.mjs`, `docs/reports/PHASE_6C_3_2_LISTENING_WAVE_B_REPORT.md`, `docs/reports/PHASE_6C_3_2_LISTENING_WAVE_B_REPORT.json`
- **Deleted / renamed / unexpected:** `0`
- **Pre-Wave-C baseline (excluding these two self-referential reports — `379` files, `39,041,498` bytes):**
  - Single-space SHA-256: `32587f3cc57dd899d3684cb53b4140c3ef51d6b9fd8f3f74ec5471c3e921edb0`
  - Double-space SHA-256: `7c8392dc36152d3e258e8301311e8d3983a0b1995d9c48750ec6a8fa09ef67d8`

## 9. Historical Wave B Limitations & Stop Boundary

- Two unmodified legacy QA tests fail strictly on hardcoded pre-Wave-B `segmentsTotal === 562` (requires a separate test-only reconciliation authorization outside Wave B allowlist).
- No passage is `approved`, `verified`, or released to learners; no `q.id` backfill; no Review Bank migration; no new audio assets.
- `LOCAL_GIT_UNAVAILABLE` — no Git diff, commit, push, CI, or deployment claims.
- **Waves C–H remain `NOT STARTED`.**

## 10. Phase 6C.3.2.1 — Regression Test Reconciliation (2026-12-25)

- **Pre-Wave-C Baseline Verified (`379` files, `39,041,498` bytes, excluding these two self-referential reports):**
  - Single-space SHA-256: `32587f3cc57dd899d3684cb53b4140c3ef51d6b9fd8f3f74ec5471c3e921edb0` (**MATCH**)
  - Double-space SHA-256: `7c8392dc36152d3e258e8301311e8d3983a0b1995d9c48750ec6a8fa09ef67d8` (**MATCH**)
- **Why legacy tests failed & exact assertions updated (no other active stale assertions found in `qa/`; `qa/test_phase6c3_waveB_part1_part3.mjs:78` kept intentional formula message `(562 - 31 + 116)`):**
  - `qa/test_phase6c2a_listening_p0.mjs:137`: `segmentsTotal` `562` → `647`
  - `qa/test_phase6c2a_listening_p0.mjs:146`: `dataHash.sha256` `72c7b7c2...` → `db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90`
  - `qa/test_phase6c3_waveA_quarantine.mjs:84`: `totalSeg` `562` → `647`
- **Zero runtime, data, media, manifest, or other QA files modified in Phase 6C.3.2.1.**
  - Listening library unchanged: `337` passages / `710` questions / `647` segments; `0/0/91/240/6/0`; `46` existing / `664` missing `q.id`; SHA-1 `a67485561169cd69918a967f1536e1c158bdb71e`; SHA-256 `d6d9bef2cf447baaa8e60d434be9555776053ceeab3b2786875ec839469cd57b`.
  - Manifest v`2.96.6`: `88/88` integrity entries OK. `assets/listening/**` (`13` files): unchanged at `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`.
  - Six quarantined IDs, six retained partners, `lr-part2-50`, and `lr-part2-22` all verified unchanged.
- **Post-Reconciliation Verification Results (5/5 PASS):**
  - `node qa/test_phase6c2a_listening_p0.mjs`: **PASS** (exit `0`, all 5 suites PASS)
  - `node qa/test_phase6c3_waveA_quarantine.mjs`: **PASS** (exit `0`, `quarantinedCount: 6`, `rbCheckOk: true`)
  - `node qa/test_phase6c3_waveB_part1_part3.mjs`: **PASS** (exit `0`, `segments: 647`, `ttsOk: 31/31`)
  - `npm run lint`: **PASS** (exit `0` — `25` runtime / `30` QA / `5` core JSON, `0` warnings / `0` errors)
  - `npm run build`: **PASS** (exit `0`)
- **Post-Reconciliation Baseline (excluding these two self-referential reports — `379` files, `39,041,498` bytes):**
  - Single-space SHA-256: `ea73c5e026ef154194dbc368f309c18b55a59307c30c94a9143189630c50296f`
  - Double-space SHA-256: `0ae3a3cd12a4d4935452fdb13af22cfe2d2c881a014c42847184ba912be4c854`
- **Allowlisted files modified (4 existing, 0 added, 0 deleted):** `qa/test_phase6c2a_listening_p0.mjs`, `qa/test_phase6c3_waveA_quarantine.mjs`, `docs/reports/PHASE_6C_3_2_LISTENING_WAVE_B_REPORT.md`, `docs/reports/PHASE_6C_3_2_LISTENING_WAVE_B_REPORT.json`.
- **`LOCAL_GIT_UNAVAILABLE`** — no Git diff, commit, push, CI, or deployment claims. **Waves C–H remain `NOT STARTED`.**
