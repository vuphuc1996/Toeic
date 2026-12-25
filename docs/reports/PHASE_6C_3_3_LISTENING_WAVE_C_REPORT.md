# PHASE 6C.3.3 — WAVE C: PART 2 PRINTED STEM & TRANSLATION SPOILER REMEDIATION REPORT

- **Repository:** `vuphuc1996/Toeic` · **Branch:** `main` · **Date:** `2026-12-25`
- **Reconciled Execution Status:** **`PASS`** *(historical Wave C execution was **`PARTIAL`**; Phase 6C.3.3.1 reconciled the single stale assertion in `qa/test_phase6c2a_listening_p0.mjs:146` and all 6/6 required validation commands now **PASS**)*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(no Git diff, remote HEAD, commit, push, CI, deployment, or candidate branch claims)*
- **Scope:** Wave C only (`0` passages promoted, `0` `q.id` backfilled, `0` runtime/media edits)

## 1. Pre-Wave-C Baseline Verification

- **Excluding two Wave B closeout reports (`379` files, `39,041,498` bytes):**
  - Single-space SHA-256: `ea73c5e026ef154194dbc368f309c18b55a59307c30c94a9143189630c50296f` (**MATCH**)
  - Double-space SHA-256: `0ae3a3cd12a4d4935452fdb13af22cfe2d2c881a014c42847184ba912be4c854` (**MATCH**)
- **Complete workspace before first write (`381` files, `39,086,938` bytes):**
  - Single-space SHA-256: `e1bdbf307609e8369164d8395529314ac7664f3fc21904aa6975cf7838dd3c3d` · Double-space SHA-256: `e72bf8daa6be1e490e54de90e4bc3b45d2e55e4e09314dd53ec45e22a210376c`

## 2. Target Identification & Spoiler Analysis

- **Exact 30 DF-03 targets reconciled (`30 === 30`):** `mega-part2-01`–`04` and `lr-part2-05`–`30` (all `missing`, all use `questions[0].question`, zero overlap with the 40 Wave D EN-only records).
- **Root cause:** every target printed `segments[0].text` verbatim in `questions[0].question` and appended `" - <Vietnamese translation of answer choice>"` to `transcriptTranslation`.
- **Applied fix (only two fields changed per target):**
  - `questions[0].question` → `"Choose the most appropriate response."` (original `question` schema retained; no `prompt` field added).
  - `transcriptTranslation` → stripped only the `" - <spoiler>"` suffix; all 30 remaining Vietnamese question translations end cleanly with sentence punctuation.
- **Zero remaining exact `question === segments[0].text` stem leaks across all `145` Part 2 passages.**

## 3. Exact 30 Remediated Records

| Passage ID | Index | Field | Printed Stem (Before → After) | Removed `transcriptTranslation` Spoiler Suffix |
|---|---:|---|---|---|
| `mega-part2-01` | 148 | `question` | "Where is the quarterly budget review being held?" → `Choose the most appropriate response.` | "Ở Phòng họp B trên tầng bốn." |
| `mega-part2-02` | 149 | `question` | "When do you need the final sales figures?" → `Choose the most appropriate response.` | "Trước 4 giờ chiều mai." |
| `mega-part2-03` | 150 | `question` | "Has the IT team fixed the office Wi-Fi yet?" → `Choose the most appropriate response.` | "Họ vẫn đang xử lý bộ định tuyến chính." |
| `mega-part2-04` | 151 | `question` | "Who is leading tomorrow's software orientation?" → `Choose the most appropriate response.` | "Bà Chen bên phòng CNTT." |
| `lr-part2-05` | 160 | `question` | "Where do we keep the extra copy paper?" → `Choose the most appropriate response.` | "Trong tủ văn phòng phẩm cuối hành lang." |
| `lr-part2-06` | 161 | `question` | "How are you getting to the airport tomorrow morning?" → `Choose the most appropriate response.` | "Tôi đi tàu tốc hành." |
| `lr-part2-07` | 162 | `question` | "Should we schedule the client call for Monday or Tuesday?" → `Choose the most appropriate response.` | "Chiều thứ Ba là ổn nhất." |
| `lr-part2-08` | 163 | `question` | "You already submitted the travel receipts, didn't you?" → `Choose the most appropriate response.` | "Vâng, tôi nộp hôm qua rồi." |
| `lr-part2-09` | 164 | `question` | "Why was the warehouse inspection postponed?" → `Choose the most appropriate response.` | "Vì thanh tra an toàn đang nghỉ ốm." |
| `lr-part2-10` | 170 | `question` | "Where can I pick up my conference badge?" → `Choose the most appropriate response.` | "Tại quầy đăng ký ngay cổng chính." |
| `lr-part2-11` | 171 | `question` | "Who needs to sign off on this vendor contract?" → `Choose the most appropriate response.` | "Giám đốc Tài chính hoặc Giám đốc Pháp chế." |
| `lr-part2-12` | 172 | `question` | "Could you help me connect my laptop to the projector?" → `Choose the most appropriate response.` | "Chắc chắn rồi, để tôi lấy đầu chuyển HDMI." |
| `lr-part2-13` | 177 | `question` | "When is the office supply shipment expected to arrive?" → `Choose the most appropriate response.` | "Khoảng trước trưa nay." |
| `lr-part2-14` | 178 | `question` | "Who organized today's cybersecurity training?" → `Choose the most appropriate response.` | "David bên đội CNTT." |
| `lr-part2-15` | 179 | `question` | "Would you like me to call a taxi to the airport?" → `Choose the most appropriate response.` | "Cảm ơn, vậy thì tốt quá." |
| `lr-part2-16` | 180 | `question` | "How much does it cost to upgrade to the annual plan?" → `Choose the most appropriate response.` | "Khoảng $120 một năm." |
| `lr-part2-17` | 181 | `question` | "Do you know if Mr. Park is joining the 3:00 P.M. call?" → `Choose the most appropriate response.` | "Chuyến bay của ông ấy 4 giờ mới hạ cánh." |
| `lr-part2-18` | 182 | `question` | "Why don't we review the slides over lunch?" → `Choose the most appropriate response.` | "Được đấy, tôi sẽ mang laptop." |
| `lr-part2-19` | 183 | `question` | "Which budget spreadsheet should I attach to the client email?" → `Choose the most appropriate response.` | "Bản chỉnh sửa ghi nhãn V3." |
| `lr-part2-20` | 184 | `question` | "How long will the software maintenance take?" → `Choose the most appropriate response.` | "Khoảng bốn mươi lăm phút." |
| `lr-part2-21` | 185 | `question` | "Did you order more black toner cartridges?" → `Choose the most appropriate response.` | "Rồi, ngày mai hàng sẽ tới." |
| `lr-part2-22` | 186 | `question` | "Can reception validate my parking ticket?" → `Choose the most appropriate response.` | "Được chứ, chỉ cần xuất trình thẻ khách." |
| `lr-part2-23` | 199 | `question` | "Is Conference Room A free at 2:00 P.M.?" → `Choose the most appropriate response.` | "Không, đội tiếp thị đặt rồi." |
| `lr-part2-24` | 200 | `question` | "Where should visiting clients park their cars?" → `Choose the most appropriate response.` | "Ở khu vực dành cho khách gần Cổng 2." |
| `lr-part2-25` | 201 | `question` | "Who is picking up our guest speaker from the airport?" → `Choose the most appropriate response.` | "Mark xung phong lái xe đi đón." |
| `lr-part2-26` | 202 | `question` | "How long is the warranty on this laser printer?" → `Choose the most appropriate response.` | "Bảo hành linh kiện trong hai năm." |
| `lr-part2-27` | 203 | `question` | "Did you receive the updated floor plan I emailed?" → `Choose the most appropriate response.` | "Rồi, tôi đang xem đây." |
| `lr-part2-28` | 204 | `question` | "When is our morning coffee break?" → `Choose the most appropriate response.` | "Ngay sau bài phát biểu khai mạc." |
| `lr-part2-29` | 205 | `question` | "Should we send these samples by courier or regular mail?" → `Choose the most appropriate response.` | "Dùng chuyển phát nhanh để mai tới kịp." |
| `lr-part2-30` | 206 | `question` | "Why are there contractors working in the main lobby?" → `Choose the most appropriate response.` | "Họ đang lắp đặt cổng kiểm soát an ninh mới." |

## 4. Separate Out-of-Scope Findings (Unchanged — Flagged for Owner)

- **10 `part2-*` records with em-dash (`" — "`) answer suffixes** *(already use generic `question`, no printed stem leak; outside the 30-passage DF-03 list — **NOT modified**)*:

| Passage ID | Current Status |
|---|---|
| `part2-monitor-delivery-arrival` | `reserve-pending-independent-review` |
| `part2-revised-budget-approval` | `reserve-pending-independent-review` |
| `part2-visitor-parking` | `archived-duplicate` |
| `part2-training-session-reschedule` | `reserve-pending-independent-review` |
| `part2-customer-survey-sent` | `reserve-pending-independent-review` |
| `part2-vendor-credit-note` | `reserve-pending-independent-review` |
| `part2-warehouse-shipment-hold` | `reserve-pending-independent-review` |
| `part2-purchase-order-return` | `reserve-pending-independent-review` |
| `part2-orientation-leader` | `reserve-pending-independent-review` |
| `part2-inventory-report-frequency` | `reserve-pending-independent-review` |

- **`lr-part2-50`:** retains generic `prompt` and EN-only `transcriptTranslation` (Wave D); its `title` leak was left untouched (outside Wave C permitted fields).
- **40 EN-only `lr-part2` translations:** untouched (Wave D).

## 5. Inventory, Preservation, Checksums & Manifest

- **Inventory (unchanged):** `337` passages · `710` questions · `647` segments · `0` `approved` · `0` `verified` · `91` `reserve` · `240` `missing` · `6` `archived-duplicate` · `0` `other` · `46` existing / `664` missing `q.id`.
- **Preservation:** `307` untouched Listening records byte-identical; spoken audio segments, `choices`, `choiceIds`, `answerIndex`, `evidenceText`, `explanation`, `title`, Wave B fixes, 6 quarantined records, and Review Bank are all untouched.
- **Editorial distinction:** repairing a field does **not** approve, verify, or release any passage; all 30 remain `missing` pending subsequent remediation waves, independent human review, and explicit owner approval.

| Item | Before Wave C | After Wave C |
|---|---|---|
| `data/listening/listening-library.json` SHA-1 | `a67485561169cd69918a967f1536e1c158bdb71e` | **`f1050d289618e52b47d7732f0ce883eb93ef20d8`** |
| `data/listening/listening-library.json` SHA-256 | `d6d9bef2cf447baaa8e60d434be9555776053ceeab3b2786875ec839469cd57b` | **`4f060ad0713340cfea040191d723271c4e2de81aff67b035366daa1d49cd5aee`** |
| `data/manifest.json` version / integrity | `2.96.6` | `2.96.6` *(88/88 entries OK, only Listening SHA-1 changed)* |
| `data/` tree (89 files, double-space) | `db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90` | **`2a184e98efa0d6b6672b0ff379ba245476a5f7ecc26f6617e5415220cd4b737a`** |
| `assets/listening/**` (13 files) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` *(UNCHANGED)* |

## 6. Historical Wave C Verification Results (5/6 PASS; 1 Expected Stale Checksum)

- `node qa/test_phase6c3_waveC_part2_stem_spoiler.mjs`: **PASS** (exit `0`)
- `node qa/test_phase6c3_waveA_quarantine.mjs`: **PASS** (exit `0`)
- `node qa/test_phase6c3_waveB_part1_part3.mjs`: **PASS** (exit `0`)
- `npm run lint`: **PASS** (exit `0` — `25` runtime / `31` QA / `5` core JSON, `0` warnings / `0` errors)
- `npm run build`: **PASS** (exit `0`)
- `node qa/test_phase6c2a_listening_p0.mjs`: **FAIL (expected stale pre-Wave-C checksum)** (exit `1` — line `146`: expected `db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90`, actual `2a184e98efa0d6b6672b0ff379ba245476a5f7ecc26f6617e5415220cd4b737a`) — unmodified per allowlist.

## 7. Allowlisted File Changes & Pre-Wave-D Baseline

- **Modified (2):** `data/listening/listening-library.json`, `data/manifest.json`
- **Added (3):** `qa/test_phase6c3_waveC_part2_stem_spoiler.mjs`, `docs/reports/PHASE_6C_3_3_LISTENING_WAVE_C_REPORT.md`, `docs/reports/PHASE_6C_3_3_LISTENING_WAVE_C_REPORT.json`
- **Deleted / renamed / unexpected:** `0`
- **Pre-Wave-D baseline (excluding these two self-referential reports — `382` files, `39,094,811` bytes):**
  - Single-space SHA-256: `114193ab3389c7903f05cedb788f09936356a5b97cd64be92a5304c115b06834`
  - Double-space SHA-256: `4819bd099d8e321221e90fdb3eda474e23e680f9b4a5ded8aee88c8ee86a577e`

## 8. Stop Boundary

- `LOCAL_GIT_UNAVAILABLE` — no Git diff, commit, push, CI, or deployment claims.
- **Waves D–H remain `NOT STARTED`.**

## 9. Phase 6C.3.3.1 — Wave C Regression Reconciliation

- **Reconciliation Status:** **`PASS`** *(historical Phase 6C.3.3 Wave C execution remains preserved above as **`PARTIAL`**)*
- **Date:** `2026-12-25` · **Mode:** `CONTROLLED TEST MAINTENANCE` · **Git:** `LOCAL_GIT_UNAVAILABLE`
- **Runtime / Data / Media / Manifest Changes:** `0` *(strictly 3-file allowlist: `qa/test_phase6c2a_listening_p0.mjs` + these two Wave C reports)*

### 9.1 Pre-Change Baseline Verification (Exact Match)

- **Excluding two Wave C reports (`382` files, `39,094,811` bytes):**
  - Single-space SHA-256: `114193ab3389c7903f05cedb788f09936356a5b97cd64be92a5304c115b06834` (**MATCH**)
  - Double-space SHA-256: `4819bd099d8e321221e90fdb3eda474e23e680f9b4a5ded8aee88c8ee86a577e` (**MATCH**)
- **Complete pre-change workspace (`384` files, `39,141,559` bytes):**
  - Single-space SHA-256: `1b47387843b48ea58d637c57d11106574cf8ff4ee8d1247d11505269db51b5f5` · Double-space SHA-256: `c5c6133fad493098e33f44e123b2d11b60ddb65bdc85829846f4e4bbf10ffb5a`

### 9.2 QA Stale-Reference Scan & Exact Assertion Fix

- Searched `qa/` for `a67485561169cd69918a967f1536e1c158bdb71e`, `d6d9bef2cf447baaa8e60d434be9555776053ceeab3b2786875ec839469cd57b`, `db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90`, and `562`: **exact 2 hits**.
  1. `qa/test_phase6c2a_listening_p0.mjs:146` — **Active stale assertion (UPDATED):**
     - Before: `assert.equal(dataHash.sha256, 'db5d57ec6accb224a0159477f2bfa07ef11dc8b425f8767762f089fa84748c90');`
     - After: `assert.equal(dataHash.sha256, '2a184e98efa0d6b6672b0ff379ba245476a5f7ecc26f6617e5415220cd4b737a');`
     - Verified `dirTreeSha256('data')` hashes `89` `data/**` files using sorted repo-relative paths, SHA-256, double-space (`${h}  ${f}\n`), and trailing newline.
  2. `qa/test_phase6c3_waveB_part1_part3.mjs:78` — **Intentional explanatory formula (LEFT UNTOUCHED):** `'Expected 647 segments (562 - 31 + 116)'` (asserts `647`).

### 9.3 Final Post-Reconciliation Verification Results (6/6 PASS)

| Command | Exit | Result |
|---|---:|---|
| `node qa/test_phase6c2a_listening_p0.mjs` | `0` | **PASS** (`PHASE_6C_2A_LISTENING_P0_PASS`; statusCounts `0/0/91/240/6/0`; all 5 checks PASS) |
| `node qa/test_phase6c3_waveA_quarantine.mjs` | `0` | **PASS** (`quarantinedCount: 6`, `manifestSha1: f1050d289618e52b47d7732f0ce883eb93ef20d8`, `rbCheckOk: true`) |
| `node qa/test_phase6c3_waveB_part1_part3.mjs` | `0` | **PASS** (`337/710/647`, `ttsOk: 31/31`, `manifestEntriesOk: 88`, `eligibleCount: 0`) |
| `node qa/test_phase6c3_waveC_part2_stem_spoiler.mjs` | `0` | **PASS** (`targetsVerified: 30`, `remainingPart2StemLeaks: 0`, `manifestEntriesOk: 88`, `reviewBankOk: true`) |
| `npm run lint` | `0` | **PASS** (`25` runtime / `31` QA / `5` core JSON, `0` warnings / `0` errors) |
| `npm run build` | `0` | **PASS** (`server.mjs`, `assets/js/**`, `sw.js` syntax clean) |

### 9.4 Live Post-Wave-C Integrity Confirmation (Unchanged)

- **Inventory:** `337` passages · `710` questions · `647` segments · `0` `approved` · `0` `verified` · `91` `reserve-pending-independent-review` · `240` `missing` · `6` `archived-duplicate` · `0` `other` · `46` existing / `664` missing `q.id`.
- **Checksums & Manifest:** Listening SHA-1 `f1050d289618e52b47d7732f0ce883eb93ef20d8`, SHA-256 `4f060ad0713340cfea040191d723271c4e2de81aff67b035366daa1d49cd5aee`, `data/` double-space (`89` files) `2a184e98efa0d6b6672b0ff379ba245476a5f7ecc26f6617e5415220cd4b737a`, `assets/listening/**` (`13` files) `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`, `data/manifest.json` v`2.96.6` (`88/88` entries OK).
- **Deferred findings (unchanged, NOT auto-added to Wave D):** all `10` em-dash (`" — "`) Part 2 records (`9` `reserve-pending-independent-review` + `1` `archived-duplicate`: `part2-visitor-parking`) remain untouched and explicitly deferred pending owner scheduling; `lr-part2-50` remains untouched.

### 9.5 C.1 Allowlisted Changes & Post-Reconciliation Baseline

- **Modified (3):** `qa/test_phase6c2a_listening_p0.mjs`, `docs/reports/PHASE_6C_3_3_LISTENING_WAVE_C_REPORT.md`, `docs/reports/PHASE_6C_3_3_LISTENING_WAVE_C_REPORT.json`
- **Added / deleted / renamed / unexpected:** `0` (`381` non-allowlisted files byte-identical)
- **Post-reconciliation baseline excluding two Wave C reports (`382` files, `39,094,811` bytes):**
  - Single-space SHA-256: `7e26cbe6efe032c84bc220f15f86eef0f9653028a4446940651c4a29c92265a6`
  - Double-space SHA-256: `79405d959337c5e46a3a32c718061b7d25608d6492f6e349646030e20efcaa01`
