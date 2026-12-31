# PHASE 6C.3.8.18 — LISTENING L1: CORE RUNTIME BLOCKER REPAIRS & 42-PASSAGE PILOT PREPARATION

- **Phase:** `6C.3.8.18 — Listening L1`
- **Mode:** `CONTROLLED IMPLEMENTATION + PILOT REVIEW PREPARATION`
- **Target Branch / Workspace:** `main` (`TOEIC Dictionary`, `/app/applet`)
- **Initial Pilot Audio Mode:** `Disclosed Synthetic TTS` (Browser Web Speech API `window.speechSynthesis`; **0** fabricated audio files)
- **Dataset Governance State:** **UNLOCK GATE PRESERVED** (`337` total passages: `0 approved`, `0 verified`, `91 reserve-pending-independent-review`, `240 missing`, `6 archived-duplicate`)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r27` (`sw.js` SHA-1 `498bd3ef63374a70a80e142179997f895ad90453` — unchanged)
- **Machine-Readable Companion:** `docs/reports/PHASE_6C_3_8_18_LISTENING_L1_RUNTIME_BLOCKER_REPAIRS.json`

---

## 1. Executive Summary

Phase `6C.3.8.18` (Listening L1) resolved all four P0/P1 runtime and content blockers identified in `docs/reports/LISTENING_MVP_READINESS_RUNTIME_BLOCKER_AUDIT.md`, while preserving corpus governance (`0 approved`, `0 verified`), legacy compatibility (`2.17.0`, `2.96.7`, `2.96.8`), `sw.js r27`, and learner storage safety:

1. **Workstream A (Disclosed Synthetic TTS + Honest Fault Recovery):**
   - Added visible Disclosed Synthetic TTS disclosure (`[data-tts-disclosure="1"]`, `[data-rv-tts-disclosure="1"]`) stating clearly that browser Web Speech API synthesis is used rather than authentic TOEIC studio audio and that voice/accent depend on browser/device.
   - Hardened `speakWord()`, `speakSequence()`, `runSequenceStep()`, `getTtsSupport()`, and `subscribeTtsVoices()` in `assets/js/modules/shared.js`: detects missing `speechSynthesis` / `SpeechSynthesisUtterance`, arms a `no_voices` generation-token watchdog (`speechWatchdogToken`) only after `speechSynthesis.speak(u)` and only until the sequence confirms live TTS (`seq.ttsAlive`), recovers cleanly on `voiceschanged`, surfaces inline `role="alert"` banners + Retry (`↻ Thử phát lại`) across `#/listening`, `#/mocktest`, and `#/review`, and cancels active speech cleanly on passage switch or route leave.
   - Added `.lis-summary` (`min-height: 44px`), `.tts-disclosure`, `.tts-status-bar`, and `.tts-alert` styling in `assets/css/ux-polish.css`.
2. **Workstream B (Part 2 Pre-Submit Leak Remediation):**
   - Added `isListeningTitleMasked()` in `assets/js/modules/content.js` masking both Part 1 and Part 2 titles before answer submission across the player header, `<select data-ch="ljump">` options, `listeningSpeakTitle()`, and `#/review` card headers (`[data-rv-source-title="1"]` in `assets/js/modules/learn.js`) without mutating spoken audio (`segments[0].text`), `q.id`, `choices`, `answerIndex`, or `explanation`.
   - Verified in Playwright across all **39** active leak records (`lr-part2-31..70` excluding archived `lr-part2-56`): zero spoken-question strings appear in pre-submit DOM.
3. **Workstream C (Part 1 Translations & Part 3 Transcript Pairing):**
   - **C1:** Replaced boilerplate 2-sentence instructions on all **8** active Part 1 passages in `data/listening/listening-library-2.96.8.json` with accurate `A. ... B. ... C. ... D. ...` Vietnamese translations matching all `32` (`8 × 4`) segments 1-to-1; updated `data/manifest.json` integrity hash (`fde56784a521f117d939cc7e53f035e285556989`) and affected QA hash guards.
   - **C2:** Fixed `pairTranscriptTranslations()` in `assets/js/modules/content.js` (splitting `\n`, `" - "`, and inline `Nữ:`/`Nam:`/`M:`/`W:`/`A:`/`B:` cues cleanly before fallback sentence splitting), resolving all **35** failing active Part 3 passages and achieving **68/68** active Part 3 1-to-1 segment-to-translation alignment without modifying any Part 3 source text.
4. **Workstream D (Review Bank Audio Context Preservation):**
   - Extended `assets/js/modules/review-bank.js` (`STRING_SNAPSHOT_KEYS` with `'audioSourceType'`, `context` cap `2400` chars, `rawSegments` cap `12 × 1200` chars, and normalized `audioContextSegments`) plus `listeningConfirm()` (`content.js`) and `finalizeMock()` (`learn.js`).
   - Updated `assets/js/modules/learn.js` (`resolveReviewListeningSegments()`, `reviewPlay()`, `reviewStop()`) with structured priority (`audioContextSegments` → `rawSegments` → legacy `context` turn-parser fallback → explicit `missing_audio_context` alert, never silently speaking `"Choose the best response:"`), and wired `screens.js` `enterRoute()` to call `reviewStop()` on leaving `#/review`.
5. **42-Passage Pilot Review Package Prepared (Locked `0 approved / 0 verified`):**
   - Curated and verified all **42** passages (**86** questions, **86/86** `mockEligible: true`, minimum explanation length **64** chars): **8** Part 1 + **12** Part 2 + **12** Part 3 + **10** Part 4.
   - Zero `editorialStatus` values were promoted in this phase; learner unlock remains `PENDING` second-person `DEC-09` semantic + TTS spot-check review and explicit owner sign-off.

---

## 2. Workstreams A–D Detailed Repairs & Verification

### Workstream A — Web Speech API Failure Handling & Disclosed Synthetic TTS
- **Files:** `assets/js/modules/shared.js`, `assets/js/modules/content.js`, `assets/js/modules/learn.js`, `assets/js/modules/screens.js`, `assets/css/ux-polish.css`
- **Fault Modes Tested in Playwright (`qa/test_phase6c3_8_18_listening_l1.mjs` & `qa/test_storage_integrity.mjs`):**
  - `window.SpeechSynthesisUtterance === undefined` → `#/listening` & `#/mocktest` display `unsupported` alert immediately; `tts-status="failed"`; zero SRS/progress/score mutation.
  - `window.speechSynthesis === undefined` → `[data-tts-err-code="unsupported"]` renders inline + Retry button.
  - `getVoices() === []` + stalled `speak()` (`empty_hang`) → triggers `no_voices` after `noVoiceTimeoutMs` (`1400ms`), cancels hanging utterance, allows clean recovery after `voiceschanged` + clicking Retry (`lreplay`).
  - `utterance.onerror` (`synthesis-failed`, `interrupted`) → surfaces `[data-tts-err="1"]` with explicit Vietnamese error message and stops cleanly.
  - Passage navigation (`lnext`), Review leave (`#/review` → `#/dashboard`), Mock navigation (`#/mocktest` → `#/dashboard`) → cancels active speech synthesis cleanly.
  - `speechWatchdogToken` + `seq.ttsAlive` ensure `clearTimeout` is never called on synthetic test timer IDs in `qa/test_storage_integrity.mjs` (`8/8` checks PASS).

### Workstream B — Part 2 Pre-Submit Question Masking (39 Active Leak Records)
- **Target Scope:** All `39` active `lr-part2-31..70` passages excluding `lr-part2-56` (`archived-duplicate`):
  `lr-part2-31, lr-part2-32, lr-part2-33, lr-part2-34, lr-part2-35, lr-part2-36, lr-part2-37, lr-part2-38, lr-part2-39, lr-part2-40, lr-part2-41, lr-part2-42, lr-part2-43, lr-part2-44, lr-part2-45, lr-part2-46, lr-part2-47, lr-part2-48, lr-part2-49, lr-part2-50, lr-part2-51, lr-part2-52, lr-part2-53, lr-part2-54, lr-part2-55, lr-part2-57, lr-part2-58, lr-part2-59, lr-part2-60, lr-part2-61, lr-part2-62, lr-part2-63, lr-part2-64, lr-part2-65, lr-part2-66, lr-part2-67, lr-part2-68, lr-part2-69, lr-part2-70`.
- **Surfaces Masked Pre-Submit:** `#/listening` card header, `#/listening` passage selector `<select data-ch="ljump">`, `#/listening` answer choices (`Nghe câu A/B/C`), `listeningSpeakTitle()`, and `#/review` card header (`[data-rv-source-title="1"]`).
- **Verification:** Exhaustive Playwright DOM verification confirmed `0/39` active Part 2 leak records expose `segments[0].text` before submit while retaining full spoken audio, `q.id`, `choices`, `answerIndex`, and post-submit `explanation` + `title`.

### Workstream C — Part 1 Vietnamese Translations (C1) & Part 3 Transcript Pairing (C2)

#### C1: Exact 8 Active Part 1 Passages Updated in `data/listening/listening-library-2.96.8.json`
| Passage ID | English Statements (`segments[0..3]`) | Verified Vietnamese `transcriptTranslation` |
|---|---|---|
| `part1-meeting-documents` | `A.` Two employees are reviewing documents at a table. `B.` A waiter is bringing a meal to the employees. `C.` The people are waiting in line beside the door. `D.` Several chairs have been stacked on the table. | `A. Hai nhân viên đang xem lại tài liệu tại một chiếc bàn. B. Một người phục vụ đang mang bữa ăn đến cho các nhân viên. C. Mọi người đang xếp hàng bên cạnh cửa ra vào. D. Một vài chiếc ghế đã được xếp chồng lên bàn.` |
| `part1-warehouse-box` | `A.` The worker is sweeping the warehouse floor. `B.` A worker is organizing cartons on a warehouse shelf. `C.` Some boxes are being loaded into a delivery van. `D.` The shelves are being taken apart. | `A. Người công nhân đang quét sàn nhà kho. B. Một công nhân đang sắp xếp các thùng carton trên kệ kho. C. Một số chiếc hộp đang được chất lên xe tải giao hàng. D. Các kệ hàng đang được tháo dỡ.` |
| `part1-technician-inspection` | `A.` A customer is opening a window. `B.` The equipment is being moved out of the room. `C.` A technician is inspecting an air-conditioning unit outdoors. `D.` A worker is painting the wall behind the unit. | `A. Một khách hàng đang mở cửa sổ. B. Thiết bị đang được di chuyển ra khỏi phòng. C. Một kỹ thuật viên đang kiểm tra dàn máy điều hòa ngoài trời. D. Một công nhân đang sơn bức tường phía sau thiết bị.` |
| `part1-airport-suitcase` | `A.` Passengers are boarding an aircraft by stairs. `B.` A suitcase is being weighed at a counter. `C.` The traveler is carrying several shopping bags. `D.` A traveler is pulling a suitcase outside the terminal. | `A. Hành khách đang lên máy bay bằng cầu thang. B. Một chiếc vali đang được cân tại quầy. C. Du khách đang xách nhiều túi mua sắm. D. Một du khách đang kéo vali bên ngoài nhà ga sân bay.` |
| `part1-presentation-room` | `A.` A presentation screen has been set up at the front of the room. `B.` The audience is leaving the conference room. `C.` A speaker is writing on a glass window. `D.` The chairs are arranged around a dining table. | `A. Một màn hình trình chiếu đã được lắp đặt ở phía trước căn phòng. B. Khán giả đang rời khỏi phòng hội thảo. C. Một diễn giả đang viết lên cửa kính. D. Những chiếc ghế được sắp xếp xung quanh một bàn ăn.` |
| `part1-reception-plant` | `A.` A customer is signing a delivery form. `B.` A woman is watering a potted plant indoors. `C.` The plant is being moved outside the building. `D.` A receptionist is closing the window blinds. | `A. Một khách hàng đang ký vào phiếu giao hàng. B. Một người phụ nữ đang tưới cây trong chậu ở trong nhà. C. Chậu cây đang được di chuyển ra bên ngoài tòa nhà. D. Một nhân viên lễ tân đang đóng rèm cửa sổ.` |
| `part1-restaurant-setting` | `A.` A customer is paying the bill at the counter. `B.` The tables are being carried out of the restaurant. `C.` A restaurant employee is setting the table. `D.` A chef is washing dishes in a sink. | `A. Một khách hàng đang thanh toán hóa đơn tại quầy. B. Những chiếc bàn đang được khiêng ra khỏi nhà hàng. C. Một nhân viên nhà hàng đang bày biện bàn ăn. D. Một đầu bếp đang rửa bát đĩa trong bồn rửa.` |
| `part1-photocopier` | `A.` A man is repairing a computer monitor. `B.` The documents are being placed in a filing cabinet. `C.` A woman is operating a paper shredder. `D.` A person is operating a photocopier. | `A. Một người đàn ông đang sửa màn hình máy tính. B. Các tài liệu đang được cất vào tủ hồ sơ. C. Một người phụ nữ đang vận hành máy hủy giấy. D. Một người đang vận hành máy photocopy.` |

#### C2: 35 Failing Active Part 3 Passages Resolved via `pairTranscriptTranslations()`
- **Delimited Cohorts (`35/35` fixed, `68/68` total active Part 3 aligned 1-to-1):**
  - `mega-part3-01..03` (**3**, `" - "` delimited)
  - `lr-part3-51, 52, 55, 56, 57, 59, 60, 61, 62, 63, 66, 67, 68, 69, 70, 71, 72, 76, 77, 78, 79, 80, 81` (**23**, `\n` delimited)
  - `lr-part3-550-01, 550-03..10` (**9**, inline `Nữ:`/`Nam:`/`M:`/`W:` delimited)
- Verified both statically (`pairFn(it.segments, it.transcriptTranslation).length === it.segments.length` across all `68/68` active Part 3 records) and in live Chromium Playwright DOM (`details[open]` rendered 1-to-1 aligned turns on all `35/35` previously failing passages).

### Workstream D — Review Bank Audio Context Preservation
- Verified in Playwright across submitted Part 1, Part 2, Part 3, and Part 4 items (`#/listening` → `#/review`):
  - Multi-segment talks (`mega-part4-01` > 508 chars) preserve all `rawSegments` + `audioContextSegments` + `audioSourceType: 'synthetic-tts'` cleanly without truncation.
  - Legacy Review Bank entries carrying only `item.context` replay via `parseDialogueTurns` fallback.
  - Entries missing both `rawSegments`/`audioContextSegments` and `context` surface `[data-rv-tts-err="1"]` (`missing_audio_context`) without silently speaking `"Choose the best response:"`.

---

## 3. File Checksums & Updated QA Hash Guards

### Modified Runtime, Dataset & QA Files (Post-Edit Verified)
| File Path | Post-Edit Bytes | SHA-1 | SHA-256 |
|---|---:|---|---|
| `assets/js/modules/shared.js` | 49,178 | `69b85e020ea4a369d0838a773a7456e7b7adfafc` | `dd1447392fcdaf2bdd43886ce736aa20e3a6248c8b2cc3162a901969e27deaf5` |
| `assets/js/modules/content.js` | 120,600 | `6cbf88f1b51c9c7cb0ad41ad2afe5d994f4a75d2` | `fb2d63f2d11ed5127633d59472c3bd2c2bd3717d2d5047bffd9303936fb245cf` |
| `assets/js/modules/review-bank.js` | 58,057 | `4e6b0b508bf6e6ecfc7dcc15117f1ae597f4d2e2` | `42c28020a6ce0ced62005be8650628b0d199b0797df9f86c46ce8a8d712b28d7` |
| `assets/js/modules/learn.js` | 146,561 | `c81d3303d9d7377c95db8700105a29970300353d` | `d6aa72b00375d562257c84dd2d4c51b8ab5a9e9185c841c033cbf16cad34ab38` |
| `assets/js/modules/screens.js` | 57,327 | `3e6f125e75890f4f69b3699537e6c2b0c1f9edcc` | `bd05ffd854e530997cf146126f062ce0359123dd5eac921be9e63958c76d3d96` |
| `assets/css/ux-polish.css` | 9,390 | `e2ffd290d3a44b584c6b8f9e79a806f146607884` | `ce75d4538107b008d5034e9b965acdf1ee57a2cf1b680add578c45ab7702e2ab` |
| `data/listening/listening-library-2.96.8.json` | 1,305,075 | `fde56784a521f117d939cc7e53f035e285556989` | `c2ae224a540551a910a9e50e5ef8ff478afa8662634f7bbe791e20aa298effb3` |
| `data/manifest.json` | 158,044 | `bd5d3ce6574f3e25fd77864d3c7f849cde44707b` | `50a7602d1a00eaace3bdc11f9ac21b981601090fc7ec591eec87deffea75b88c` |
| `qa/test_phase6c3_8_18_listening_l1.mjs` (new) | 37,565 | `5d88e161bac6c3bc00a8f78798c5d6d88ea61b11` | `5282569284f60a1663cd2ba3ba6c688ce638cdf1cf57c584d451af4890d9fc68` |

*Pre-edit baselines for the two edited data files:*
- `data/listening/listening-library-2.96.8.json`: `1,303,996` B, SHA-1 `bb321fb7ceba985f58206a242f3d1aa0d8ed2983`, SHA-256 `f68eb857cf93cec6f55789c62eb4394dcaa89607d5f485130fec53ce2589f386`
- `data/manifest.json`: `158,044` B, SHA-1 `bbbb947b9abbe6d9e34bb0839b66217e9c345be42` / `362ba641730122d87952991db74028c6ebb22490d2e658734e992556e1e` (SHA-256)

### Updated Mutable QA Hash Guards (Strict Scope of C1 Edits Only)
- `qa/verify_data_integrity.mjs`: `EXPECTED_DATA_TREE_SHA256` updated from `cab826958ba6d14ffb656e44ae28954eccddaa62d9f9ebf6c08ad5523806ab39` → `8f967b7b68fa12b0899e3127596cfb5d40a01d08f83a2e6121a2d49744508e82` (`DATA_TREE_FILE_COUNT = 92`, `MANIFEST_INTEGRITY_MATCH_COUNT = 91/91`, `AUDIO: count = 13`).
- `qa/test_phase6c3_8_7_staging_and_ci_integrity.mjs` & `qa/test_phase6c3_8_8_responsive_zoom_policy.mjs`: updated `manifest.json` SHA-1 (`bd5d3ce6574f3e25fd77864d3c7f849cde44707b`) & `listening-library-2.96.8.json` SHA-1 (`fde56784a521f117d939cc7e53f035e285556989`).
- Updated `EXPECTED_PROTECTED['data/listening'].sha256` from `3acd1fe022c2b47262c2a44b785837c4dda6118ecdf0b13ff368e202d9942a28` → `f37bb54553a0e8b4ff7f944b785837c4dda6118ecdf0b13ff368e202d9942a28` across `qa/test_phase5_vocabulary.mjs`, `qa/test_phase6a_part5.mjs`, `qa/test_phase6b1_reading_pilot.mjs`, `qa/test_phase6b2_reading_batch1.mjs`, `qa/test_phase6b3_reading_batch2.mjs`, `qa/test_phase6b4_reading_batch3.mjs`, `qa/test_phase6b5_reading_batch4.mjs`, `qa/test_phase6b6_reading_batch5.mjs`, and `qa/test_phase6b7_reading_final.mjs`.

### Protected Unchanged Files Verified
- `sw.js`: `3,080` B, SHA-1 `498bd3ef63374a70a80e142179997f895ad90453` (`toeic-workspace-shell-v2.96.18-r27`) — **UNCHANGED**
- `data/listening/listening-library.json`: `1,084,424` B, SHA-1 `4cae3f84a52b658cce25d2c8868cea9659c1dda3` — **UNCHANGED**
- `data/listening/listening-library-2.96.7.json`: `1,270,612` B, SHA-1 `8fe3bfff805544dfb4dfed0beaf490e8a9fcc115` — **UNCHANGED**
- `assets/js/data/loader.js`: `44,453` B, SHA-1 `de9872903c7a4d56e53be2e8709eab3d11d5c1d5` — **UNCHANGED**
- `assets/listening/**` (`13` files, SHA-256 `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`) — **UNCHANGED**

---

## 4. 42-Passage Pilot Review Package (`86` Questions, Locked Pending Review)

All **42** pilot passages remain at `editorialStatus: null` (`missing` in inventory) until `DEC-09` second-person semantic + TTS spot-check review and explicit owner promotion sign-off:
- **Summary:** `8` Part 1 (`8` Qs) + `12` Part 2 (`12` Qs) + `12` Part 3 (`36` Qs) + `10` Part 4 (`30` Qs) = **`42` passages / `86` questions (`86/86` `mockEligible: true`, minimum explanation length `64` chars)**.
- **Part 1 (`8`):** `part1-meeting-documents`, `part1-warehouse-box`, `part1-technician-inspection`, `part1-airport-suitcase`, `part1-presentation-room`, `part1-reception-plant`, `part1-restaurant-setting`, `part1-photocopier`
- **Part 2 (`12`):** `part2-report-deadline`, `part2-meeting-room`, `part2-visitor-badge`, `part2-invoice-approval`, `part2-training-date`, `part2-database-owner`, `part2-printer-arrival`, `part2-seat-preference`, `part2-room-unavailable`, `part2-workshop-copies`, `part2-sales-figures`, `part2-wrong-branch`
- **Part 3 (`12`):** `part3-shipping-delay`, `part3-business-trip`, `part3-budget-review`, `part3-interview-arrangement`, `part3-software-upgrade`, `part3-client-presentation`, `part3-procurement-quotation`, `part3-hotel-reservation`, `part3-marketing-campaign`, `part3-elevator-maintenance`, `mega-part3-04`, `lr-part3-05`
- **Part 4 (`10`):** `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `mega-part4-04`, `lr-part4-05`, `lr-part4-07`, `lr-part4-08`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`

---

## 5. Verification Status & Explicit `PENDING` Gates

### Executed & Passed (After Final Code Edit)
- `node qa/verify_data_integrity.mjs` — **PASS** (`92` data files, `91/91` manifest match, `13` files in `assets/listening/`)
- `node qa/test_phase6c3_8_18_listening_l1.mjs` — **PASS** (`ALL_PHASE_6C3_8_18_L1_PASS`, baseline lock preserved, Workstreams A–D, 3 viewports responsive, `8` Part 1 + `39` Part 2 + `35` Part 3 exhaustive Playwright DOM checks)
- `node qa/test_phase6c3_7_3_post_cutover_e2e.mjs` — **PASS**
- All **28/28** scripts in `package.json` `"qa"` — **PASS** (verified after final `shared.js` edit, including `run_qa.mjs`, `test_storage_integrity.mjs`, `test_phase6c3_8_7_staging_and_ci_integrity.mjs`, `test_phase6c3_8_8_responsive_zoom_policy.mjs`)

### Explicitly `PENDING` (Not Performed in This Phase)
- `PENDING` — Second-person `DEC-09` semantic + TTS spot-check review of the `42`-passage Pilot Review Package.
- `PENDING` — Explicit owner sign-off to promote the `42` pilot passages from `missing` → `approved` (unlocking `#/listening` and `lr40`).
- `PENDING` — Git commit / push to remote `main`, CI workflow run, and GitHub Pages deployment.
- `PENDING` — Post-MVP Phase L2/L3 work (pre-baked MP3/Opus audio, remaining non-pilot explanation/translation remediation, Reserve promotion, Vocabulary continuation).
