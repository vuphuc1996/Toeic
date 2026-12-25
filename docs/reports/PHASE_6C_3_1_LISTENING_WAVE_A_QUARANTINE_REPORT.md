# PHASE 6C.3.1 / 6C.3.1.1 — WAVE A: OWNER-APPROVED LISTENING QUARANTINE & CLOSEOUT RECONCILIATION

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Closeout Status:** `PASS` *(with historical pre-Wave-A snapshot comparison marked `NOT_VERIFIED`)*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no Git diff, remote HEAD, commit, push, CI, deployment, or candidate branch state claimed)*
- **Owner Authorization:** `DEC-01`–`DEC-09` (`policyAuthorizationOnly: true`, `blanketReleaseApproval: false`, `physicalDeletionAuthorized: false`, `0` passages promoted)
- **Retroactive Path Correction (2026-12-25):** Owner explicitly authorized **`assets/js/modules/screens.js`** *(line `436` only)* as the intended Wave A runtime screen file, correcting the non-existent typo `assets/js/screens/screens.js` in the original Wave A allowlist. No other runtime file is authorized. The separate documentation typo referencing `assets/js/screens/content.js` in Phase 6C.3.0 reports does **not** authorize any change to `content.js` or other runtime modules.

## 1. Before / After Listening Inventory

| Metric | Before Wave A | After Wave A |
|---|---:|---:|
| Total passages | `337` | `337` |
| Total questions | `710` | `710` |
| Total segments | `562` | `562` |
| `approved` | `0` | `0` |
| `verified` | `0` | `0` |
| `reserve-pending-independent-review` | `94` | `91` |
| `missing` | `243` | `240` |
| `archived-duplicate` (quarantined) | `0` | `6` |
| `other` | `0` | `0` |

## 2. Six Quarantined Records & Preservation Proof

Only `editorialStatus` was set to `archived-duplicate` on each target; all other fields on the 6 targets were verified deep-equal to before during Wave A, and all other 331 Listening records remained byte-for-byte identical. **Zero physical deletions; zero record movements.**

| Target ID | Array Index | Before Status | After Status | Retained Partner | Retained Partner Live Status |
|---|---:|---|---|---|---|
| `part2-visitor-parking` | 59 | `reserve-pending-independent-review` | `archived-duplicate` | `batch027-part2-parking-access` | `reserve-pending-independent-review` |
| `batch025-part2-client-appointment` | 113 | `reserve-pending-independent-review` | `archived-duplicate` | `batch025-part2-client-appointment-v2` | `reserve-pending-independent-review` |
| `batch025-part2-equipment-status` | 114 | `reserve-pending-independent-review` | `archived-duplicate` | `batch025-part2-equipment-status-v2` | `reserve-pending-independent-review` |
| `lr-part2-56` | 260 | `missing` | `archived-duplicate` | `lr-part2-550-10` | `missing` (`null`) |
| `lr-part2-550-01` | 305 | `missing` | `archived-duplicate` | `mega-part2-01` | `missing` (`null`) |
| `lr-part4-550-04` | 330 | `missing` | `archived-duplicate` | `mega-part4-02` | `missing` (`null`) |

- Both `-v2` partners remain in `reserve-pending-independent-review`.
- `lr-part2-50` and `lr-part2-22` remain untouched (`missing`).
- No missing `q.id` values were backfilled; no Review Bank migration was executed.
- Zero Wave A implementation files were modified during Phase 6C.3.1.1.

## 3. Runtime Counter & Allowlist

- `LISTENING_RELEASE_STATUSES` remains strictly `new Set(['approved', 'verified'])`; `isListeningReleaseEligible()` is unchanged (excludes `archived-duplicate` from Practice, Mock Test, and AI handoff).
- `assets/js/modules/shared.js`: `summarizeListeningInventory()` counts `'archived-duplicate'` separately as `quarantined` instead of `other`.
- `assets/js/modules/screens.js:436` *(retroactively authorized)*: `/data` `Bài nghe` row displays `${n(iv.quarantined)} đã cách ly (quarantined)` separately from `trạng thái khác`.
- Historical Review Bank readability verified (`review-bank.js` and `sessions.js` untouched).

## 4. Checksums & Manifest Integrity

| Item | Before Wave A | Live Post-Wave-A |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0` | `27666201b6fa61e8c71b813106c6a9ef01782314` *(matches `manifest.integrity`)* |
| `data/listening/listening-library.json` SHA-256 | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | `8eb21a0502409dbf3141992808c3ddc40f12a7f91849a6ba18c5ed295330d579` |
| `data/manifest.json` version / integrity check | `2.96.6` | `2.96.6` *(88/88 `manifest.integrity` SHA-1 entries OK, 0 bad)* |
| `data/` tree (89 files, double-space SHA-256) | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | `72c7b7c2258844c4c5a544969096a687d9fccd5afd85fc52a4270efeb48e0f9c` |
| `assets/listening/**` (13 files) SHA-256 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

## 5. Phase 6C.3.1.1 Test-Only Reconciliation

Only `qa/test_phase6c2a_listening_p0.mjs` was updated (plus these two closeout reports):
- Lines `105–113`, `140`: added `quarantined` bucket and updated expected counts to `{ approved: 0, verified: 0, reserve: 91, missing: 240, quarantined: 6, other: 0 }`.
- Line `145`: updated expected `data/` directory SHA-256 to `72c7b7c2258844c4c5a544969096a687d9fccd5afd85fc52a4270efeb48e0f9c` (audio checksum unchanged).
- Lines `205–208`: updated `#/data` text assertions to expect `91 chờ duyệt độc lập (reserve)`, `240 chưa phân loại (missing)`, `6 đã cách ly (quarantined)`, and reject `trạng thái khác`.
- Line `229`: updated `unitCheck.inv` expectation to include `quarantined: 6` (`reserve: 91`, `missing: 240`).
- Lines `451–459`: updated controlled fixture `#/data` breakdown (`ctrl-archived-dup` now counted under `1 đã cách ly (quarantined)` with `2 trạng thái khác`).
- All release eligibility, Mock Test preflight rejection, Review Bank preservation, legacy session/history restoration, `ctrl-archived-dup` exclusion, and LIS-01 prompt-only E2E checks were preserved verbatim.

## 6. Workspace Snapshot Control

- **Historical pre-Wave-A snapshot comparison:** **`NOT_VERIFIED`** *(original in-memory per-file SHA-256 map from the earlier Node process exited and was not persisted to disk).*
- **Previously recorded pre-change snapshot:** `375` files · `38989160` bytes · aggregate SHA-256 `cfd380d68952b62040d15b61a7fc790260fd59f744bd660c88574a46229c8a9f`
- **Fresh pre-Wave-B deterministic baseline (excluding these two self-referential report files):** `376` files · `39000281` bytes · aggregate SHA-256 `7c008b8c4c643280c6c91ee32c42ac1a30603f1b161a49ddfb4eb66dc56782ef`
- **Files modified in Phase 6C.3.1.1:** `qa/test_phase6c2a_listening_p0.mjs`, `docs/reports/PHASE_6C_3_1_LISTENING_WAVE_A_QUARANTINE_REPORT.md`, `docs/reports/PHASE_6C_3_1_LISTENING_WAVE_A_QUARANTINE_REPORT.json`

## 7. Verification Results

- `node qa/test_phase6c2a_listening_p0.mjs`: **PASS** (exit `0` — all 5 suites PASS)
- `node qa/test_phase6c3_waveA_quarantine.mjs`: **PASS** (exit `0` — `quarantinedCount: 6`, `0/0/91/240/6/0`, `manifestSha1: 27666201b6fa61e8c71b813106c6a9ef01782314`, `rbCheckOk: true`)
- `npm run lint`: **PASS** (exit `0` — `25` runtime / `29` QA / `5` core JSON, `0` warnings, `0` errors)
- `npm run build`: **PASS** (exit `0`)

## 8. Non-Claims & Stop Boundary

- No passage is `approved`, `verified`, or released to learners.
- No populated real Listening Mock Test pool exists.
- No Review Bank migration (`phase6c3-listening-srs-id-v1`) or `q.id` backfill was executed.
- Historical per-file diff against the original pre-Wave-A in-memory snapshot is `NOT_VERIFIED`.
- `LOCAL_GIT_UNAVAILABLE` — no Git diff, remote commit, push, CI, or deployment claims.
- **Waves B–H remain `NOT STARTED`.**
