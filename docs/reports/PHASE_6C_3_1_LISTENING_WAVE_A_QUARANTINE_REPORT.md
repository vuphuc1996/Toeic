# PHASE 6C.3.1 — WAVE A: OWNER-APPROVED LISTENING QUARANTINE & INVENTORY COUNTER

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no remote HEAD, commit, push, CI, deployment, or candidate branch state claimed)*
- **Owner Authorization:** `DEC-01`–`DEC-09` (`policyAuthorizationOnly: true`, `blanketReleaseApproval: false`, `physicalDeletionAuthorized: false`, `0` passages promoted)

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

Only `editorialStatus` was set to `archived-duplicate` on each target; all other fields on the 6 targets are deep-equal to before, and all other 331 Listening records are byte-for-byte identical. **Zero physical deletions; zero record movements.**

| Target ID | Array Index | Before Status | After Status | Retained Partner | Other Fields Equal? |
|---|---:|---|---|---|---|
| `part2-visitor-parking` | 59 | `reserve-pending-independent-review` | `archived-duplicate` | `batch027-part2-parking-access` | YES |
| `batch025-part2-client-appointment` | 113 | `reserve-pending-independent-review` | `archived-duplicate` | `batch025-part2-client-appointment-v2` | YES |
| `batch025-part2-equipment-status` | 114 | `reserve-pending-independent-review` | `archived-duplicate` | `batch025-part2-equipment-status-v2` | YES |
| `lr-part2-56` | 260 | `missing` | `archived-duplicate` | `lr-part2-550-10` | YES |
| `lr-part2-550-01` | 305 | `missing` | `archived-duplicate` | `mega-part2-01` | YES |
| `lr-part4-550-04` | 330 | `missing` | `archived-duplicate` | `mega-part4-02` | YES |

- Both `-v2` partners remain in `reserve-pending-independent-review`.
- `lr-part2-50` and `lr-part2-22` remain untouched (`missing`).
- No missing `q.id` values were backfilled; no Review Bank migration was executed.

## 3. Runtime Counter & Allowlist

- `LISTENING_RELEASE_STATUSES` remains strictly `['approved', 'verified']`; `isListeningReleaseEligible()` is unchanged (excludes `archived-duplicate` from Practice, Mock Test, and AI handoff).
- `assets/js/modules/shared.js`: `summarizeListeningInventory()` now counts `'archived-duplicate'` separately as `quarantined` instead of `other`.
- `assets/js/modules/screens.js:436`: `/data` `Bài nghe` row now displays `${n(iv.quarantined)} đã cách ly (quarantined)` separately from `trạng thái khác`.
- Historical Review Bank readability verified in `qa/test_phase6c3_waveA_quarantine.mjs` (`review-bank.js` and `sessions.js` untouched).

## 4. Checksums & Manifest Integrity

| Item | Before | After |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0` | `27666201b6fa61e8c71b813106c6a9ef01782314` *(matches `data/manifest.json`)* |
| `data/listening/listening-library.json` SHA-256 | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | `8eb21a0502409dbf3141992808c3ddc40f12a7f91849a6ba18c5ed295330d579` |
| `data/manifest.json` version | `2.96.6` | `2.96.6` *(only Listening SHA-1 changed)* |
| `assets/listening/**` (13 files) SHA-256 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |
| Other `data/**` files (87 files) | pre-snapshot | **100% byte-identical** |

## 5. Pre-Change Workspace Snapshot & Scope Control

- **Pre-change snapshot:** `375` files · `38989160` bytes · aggregate SHA-256 `cfd380d68952b62040d15b61a7fc790260fd59f744bd660c88574a46229c8a9f`
- **Modified existing files (4):** `data/listening/listening-library.json`, `data/manifest.json`, `assets/js/modules/shared.js`, `assets/js/modules/screens.js`
- **Added new files (3):** `qa/test_phase6c3_waveA_quarantine.mjs`, `docs/reports/PHASE_6C_3_1_LISTENING_WAVE_A_QUARANTINE_REPORT.md`, `docs/reports/PHASE_6C_3_1_LISTENING_WAVE_A_QUARANTINE_REPORT.json`
- **Deleted / renamed / unexpected files:** `0`

## 6. Verification Results

- `node qa/test_phase6c3_waveA_quarantine.mjs`: **PASS** (exit `0` — `quarantinedCount: 6`, `0/0/91/240/6/0`, `manifestSha1: 27666201b6fa61e8c71b813106c6a9ef01782314`, `rbCheckOk: true`)
- `npm run lint`: **PASS** (exit `0`)
- `npm run build`: **PASS** (exit `0`)
- `node qa/test_phase6c2a_listening_p0.mjs` *(unmodified legacy baseline test)*: **FAIL (expected legacy count mismatch)** (exit `1`) — failed at line `140` asserting pre-Wave-A hardcoded counts (`reserve: 94`, `missing: 243`, no `quarantined` field).

## 7. Non-Claims & Stop Boundary

- No passage is `approved`, `verified`, or released to learners.
- No populated real Listening Mock Test pool exists.
- No Review Bank migration (`phase6c3-listening-srs-id-v1`) or `q.id` backfill was executed.
- `LOCAL_GIT_UNAVAILABLE` — no remote commit/push/CI/deploy claims.
- **Waves B–H remain `NOT STARTED`.**
