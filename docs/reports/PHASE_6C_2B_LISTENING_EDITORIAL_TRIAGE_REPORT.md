# PHASE 6C.2B — LISTENING EDITORIAL TRIAGE & PILOT REVIEW (STRICT READ-ONLY)

- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `main`
- **Expected Remote Baseline HEAD:** `07a6208920b9219766366eb7d2e2902a4be94ec3`
- **Phase 6C.2A Implementation SHA:** `710f1a6af823d4c8db934493bd230d6fa12d3b49`
- **Candidate Backup SHA:** `120259d96773bca267c0f9e918e4c398a45f14ba` *(unchanged)*
- **Mode:** `STRICT READ-ONLY` (`sourceMutation: false`, `no auto-promotion`, `no npm run qa`)
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(sandbox has no `.git` directory; remote state not inferred or mutated)*

---

## 1. Executive Summary

Independent read-only editorial triage was completed across **all 243 missing-status Listening passages** (512 questions), duplicate analysis was executed across **all 337 Listening passages** (710 questions / 562 segments), **all 8 missing Part 1 photographs** were visually inspected pixel-by-pixel, and a deterministic **20-passage pilot** (Part 1: 4, Part 2: 6, Part 3: 5, Part 4: 5) was deeply reviewed question by question.

**Key Triage Recommendation Summary (Report-Only — NOT Runtime `editorialStatus`):**

| Recommendation Label | Part 1 | Part 2 | Part 3 | Part 4 | Total |
|---|---:|---:|---:|---:|---:|
| `CANDIDATE_FOR_INDEPENDENT_REVIEW` | 4 | 25 | 10 | 8 | **47** |
| `HOLD_NEEDS_EDITORIAL_FIX` | 4 | 79 | 58 | 51 | **192** |
| `QUARANTINE_DUPLICATE_OR_MALFORMED` | 0 | 3 | 0 | 1 | **4** |
| `INSUFFICIENT_EVIDENCE` | 0 | 0 | 0 | 0 | **0** |
| **Total** | **8** | **107** | **68** | **60** | **243** |

**Headline Findings:**
- **0 passages auto-promoted**; runtime remains `0 approved / 0 verified / 94 reserve / 243 missing / 0 other`.
- **58 passages (174/512 questions, 34.0%)** contain lazy generic placeholder explanations (`"Theo nội dung hội thoại."` = 93, `"Theo nội dung bài nói."` = 81).
- **40 `lr-part2-*` passages** have untranslated raw English `transcriptTranslation`.
- **5 core Part 3/4 passages** have placeholder `transcriptTranslation` (`"Hội thoại/thông báo tiếng Anh trong bối cảnh công việc."`).
- **30 Part 2 passages** print the spoken question in `stem` AND leak the answer in `transcriptTranslation` (`"? - ..."`).
- **31 Part 3 passages** store multi-turn dialogue in 1 segment with embedded `M:`/`W:` markers (31/31 verified cleanly splittable).
- **512/512 questions** in the 243 missing passages (and **664/710** across the entire library) lack an explicit `question.id`.
- **4/8 missing Part 1 passages** show concrete visual/title wording nuances after real pixel inspection (most notably `part1-airport-suitcase` saying `"through the terminal"` while depicting outdoor pavement, and `part1-photocopier` titled `"Collecting printed documents"`).
- **Duplicate check (337 passages):** `0` duplicate IDs; `2` confirmed `EXACT_DUPLICATE` pairs in `reserve` (`batch025-part2-*` v1 malformed vs v2 proper); `5` `NEAR_DUPLICATE` pairs (`Jaccard >= 0.65`, 4 missing-vs-missing + 1 reserve-vs-reserve); `9` `CONTENT_VARIANT` pairs (`0.50–0.65`).
- **Severe `answerIndex` skew:** `82/128` missing Part 3/4 passages (64.1%) repeat the exact same answer index on all 3 questions (`A/A/A` or `B/B/B`); `70/107` missing Part 2 passages (`mega-part2-*` + `lr-part2-*`) are 100% Answer A.

---

## 2. Baseline & Protected Asset Integrity

| Asset | File Count | Expected / Verified SHA-256 | Status |
|---|---:|---|---|
| `data/**` | 89 | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | MATCH / UNCHANGED |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | MATCH / UNCHANGED |
| `data/listening/listening-library.json` | 1 | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | MATCH / UNCHANGED |

---

## 3. Inventory of 243 Missing Passages by Part & Generational Batch

| Part | Missing Passages | Questions | `question` | `prompt`-only | Missing `q.id` | `mockEligible:false` | Answer Index Distribution (0/1/2/3) |
|---|---:|---:|---:|---:|---:|---:|---|
| Part 1 | 8 | 8 | 8 | 0 | 8 | 0 | 2 / 2 / 2 / 2 |
| Part 2 | 107 | 107 | 55 | 52 | 107 | 0 | 90 / 10 / 7 / 0 |
| Part 3 | 68 | 204 | 81 | 123 | 204 | 0 | 108 / 66 / 21 / 9 |
| Part 4 | 60 | 193 | 88 | 105 | 193 | 13 | 94 / 64 / 24 / 11 |
| **Total** | **243** | **512** | **232** | **280** | **512** | **13** | — |

### Part-Specific Checks
- **Part 1 (8 missing):** All 8 `.jpg` assets exist, match Pexels `licensed-stock` entries in `ATTRIBUTION.csv`, and were visually inspected. 4 clean matches (`part1-meeting-documents`, `part1-warehouse-box`, `part1-presentation-room`, `part1-restaurant-setting`) and 4 visual/title nuances (`part1-technician-inspection`, `part1-airport-suitcase`, `part1-reception-plant`, `part1-photocopier`).
- **Part 2 (107 missing):** 25 core `part2-*` (balanced A/B/C `11/7/7`, generic prompt, Vietnamese translations); 4 `mega-part2-*` + 26 `lr-part2-*` with `question` (`stem === transcript`, answer spoiler in translation, 100% Answer A); 40 `lr-part2-*` prompt-only (generic prompt, **untranslated English** `transcriptTranslation`, 100% Answer A); 12 `lr-part2-550-*` (generic prompt, `9/3/0` skew). All 52 prompt-only Part 2 items use a generic response instruction (none print the question).
- **Part 3 (68 missing):** 13 core `part3-*` (3 have placeholder `transcriptTranslation`); 4 `mega-part3-*` (`0/9/3/0` skew); 10 multi-seg `lr-part3-*` (`8/10` B/B/B); 31 single-seg `lr-part3-*` with embedded `M:`/`W:` (31/31 cleanly splittable, all 93 qs have placeholder `"Theo nội dung hội thoại."`); 10 `lr-part3-550-*` (prompt-only, `2/21/7/0` skew).
- **Part 4 (60 missing):** 10 core `part4-*` (all have 4–5 qs with 13 marked `mockEligible:false` leaving 3 mock-eligible each; 2 have placeholder `transcriptTranslation`); 4 `mega-part4-*` (`0/11/1/0` skew); 11 `lr-part4-05..15` (`7/11` B/B/B); 27 `lr-part4-*` prompt-only (all 81 qs have placeholder `"Theo nội dung bài nói."`, 100% A/A/A); 8 `lr-part4-550-*` (prompt-only, `0/15/8/1` skew).

---

## 4. Full Classification Table — All 243 Missing Passages

| # | ID | Part | Segs/Spk | Qs (q/po) | AI | Tr Status | Gen Expl | Dup | Recommendation | Primary Note |
|---:|---|---|---:|---:|---|---|---|---|---|---|
| 1 | `part2-report-deadline` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 2 | `part2-meeting-room` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 3 | `part3-shipping-delay` | Part 3 | 4/2 | 3 (3/0) | 0,3,1 | VI | no | NONE | **CANDIDATE** | clean |
| 4 | `part3-business-trip` | Part 3 | 4/2 | 3 (3/0) | 0,3,2 | VI | no | NONE | **CANDIDATE** | clean |
| 5 | `part3-interview-schedule` | Part 3 | 5/2 | 3 (3/0) | 3,2,1 | VI | no | NONE | **CANDIDATE** | clean |
| 6 | `part3-invoice-error` | Part 3 | 4/2 | 3 (3/0) | 3,0,2 | VI | no | NONE | **CANDIDATE** | clean |
| 7 | `part3-facility-repair` | Part 3 | 4/2 | 3 (3/0) | 3,1,0 | VI | no | NONE | **CANDIDATE** | clean |
| 8 | `part4-office-announcement` | Part 4 | 1/1 | 4 (4/0) | 3,0,2,0 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 9 | `part4-conference-update` | Part 4 | 1/1 | 4 (4/0) | 0,2,3,1 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 10 | `part3-budget-review` | Part 3 | 4/2 | 3 (3/0) | 3,1,2 | PLACEHOLDER | no | NONE | **HOLD** | PLACEHOLDER_TRANSCRIPT_TRANSLATION |
| 11 | `part3-interview-arrangement` | Part 3 | 4/2 | 3 (3/0) | 1,0,2 | PLACEHOLDER | no | NONE | **HOLD** | PLACEHOLDER_TRANSCRIPT_TRANSLATION |
| 12 | `part3-software-upgrade` | Part 3 | 4/2 | 3 (3/0) | 3,3,1 | PLACEHOLDER | no | NONE | **HOLD** | PLACEHOLDER_TRANSCRIPT_TRANSLATION |
| 13 | `part4-safety-announcement` | Part 4 | 2/1 | 5 (5/0) | 3,1,0,2,2 | PLACEHOLDER | no | NONE | **HOLD** | PLACEHOLDER_TRANSCRIPT_TRANSLATION, PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 14 | `part4-product-launch` | Part 4 | 2/1 | 5 (5/0) | 3,0,1,3,3 | PLACEHOLDER | no | NONE | **HOLD** | PLACEHOLDER_TRANSCRIPT_TRANSLATION, PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 15 | `part1-meeting-documents` | Part 1 | 4/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | PART1_EASY_UNRELATED_DISTRACTORS |
| 16 | `part1-warehouse-box` | Part 1 | 4/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | PART1_EASY_UNRELATED_DISTRACTORS |
| 17 | `part1-technician-inspection` | Part 1 | 4/1 | 1 (1/0) | 2 | VI | no | NONE | **HOLD** | PART1_VISUAL_OR_TITLE_NUANCE, PART1_EASY_UNRELATED_DISTRACTORS |
| 18 | `part1-airport-suitcase` | Part 1 | 4/1 | 1 (1/0) | 3 | VI | no | NONE | **HOLD** | PART1_VISUAL_OR_TITLE_NUANCE, PART1_EASY_UNRELATED_DISTRACTORS |
| 19 | `part1-presentation-room` | Part 1 | 4/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | PART1_EASY_UNRELATED_DISTRACTORS |
| 20 | `part1-reception-plant` | Part 1 | 4/1 | 1 (1/0) | 1 | VI | no | NONE | **HOLD** | PART1_VISUAL_OR_TITLE_NUANCE, PART1_EASY_UNRELATED_DISTRACTORS |
| 21 | `part1-restaurant-setting` | Part 1 | 4/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | PART1_EASY_UNRELATED_DISTRACTORS |
| 22 | `part1-photocopier` | Part 1 | 4/1 | 1 (1/0) | 3 | VI | no | NONE | **HOLD** | PART1_VISUAL_OR_TITLE_NUANCE, PART1_EASY_UNRELATED_DISTRACTORS |
| 23 | `part2-visitor-badge` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | CONTENT_VARIANT | **CANDIDATE** | clean |
| 24 | `part2-invoice-approval` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 25 | `part2-training-date` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 26 | `part2-database-owner` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 27 | `part2-printer-arrival` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 28 | `part2-seat-preference` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 29 | `part2-room-unavailable` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 30 | `part2-workshop-copies` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 31 | `part2-sales-figures` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 32 | `part2-wrong-branch` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 33 | `part2-business-trip` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 34 | `part2-proposal-selection` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 35 | `part2-airport-taxi` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 36 | `part2-product-demo` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 37 | `part2-access-code` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 38 | `part2-inspection-duration` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 39 | `part2-missing-payment` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 40 | `part2-cafeteria-notice` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 41 | `part2-contract-review` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 42 | `part2-registration-extension` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 43 | `part2-first-shuttle` | Part 2 | 1/1 | 1 (1/0) | 1 | VI | no | NONE | **CANDIDATE** | clean |
| 44 | `part2-website-update` | Part 2 | 1/1 | 1 (1/0) | 2 | VI | no | NONE | **CANDIDATE** | clean |
| 45 | `part2-supplier-samples` | Part 2 | 1/1 | 1 (1/0) | 0 | VI | no | NONE | **CANDIDATE** | clean |
| 46 | `part3-client-presentation` | Part 3 | 4/2 | 3 (3/0) | 0,1,2 | VI | no | NONE | **CANDIDATE** | clean |
| 47 | `part3-procurement-quotation` | Part 3 | 4/2 | 3 (3/0) | 3,0,2 | VI | no | NONE | **CANDIDATE** | clean |
| 48 | `part3-hotel-reservation` | Part 3 | 4/2 | 3 (3/0) | 1,2,0 | VI | no | NONE | **CANDIDATE** | clean |
| 49 | `part3-marketing-campaign` | Part 3 | 4/2 | 3 (3/0) | 1,0,2 | VI | no | NONE | **CANDIDATE** | clean |
| 50 | `part3-elevator-maintenance` | Part 3 | 4/2 | 3 (3/0) | 1,2,0 | VI | no | NONE | **CANDIDATE** | clean |
| 51 | `part4-quarterly-town-hall` | Part 4 | 1/1 | 4 (4/0) | 1,2,3,0 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 52 | `part4-customer-voicemail` | Part 4 | 1/1 | 4 (4/0) | 1,3,0,1 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 53 | `part4-warehouse-safety-briefing` | Part 4 | 1/1 | 4 (4/0) | 1,2,0,2 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 54 | `part4-training-registration` | Part 4 | 1/1 | 4 (4/0) | 0,1,2,3 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 55 | `part4-travel-service-update` | Part 4 | 1/1 | 4 (4/0) | 1,0,2,0 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 56 | `part4-quarterly-inventory-report` | Part 4 | 1/1 | 5 (5/0) | 1,2,3,1,0 | VI | no | NONE | **CANDIDATE** | PART4_OVER_3_QUESTIONS_WITH_MOCK_ELIGIBLE_FALSE |
| 57 | `mega-part2-01` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NEAR_DUPLICATE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 58 | `mega-part2-02` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 59 | `mega-part2-03` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 60 | `mega-part2-04` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 61 | `mega-part3-01` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, MEGA_BATCH_ANSWER_B_SKEW |
| 62 | `mega-part3-02` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, MEGA_BATCH_ANSWER_B_SKEW |
| 63 | `mega-part3-03` | Part 3 | 4/2 | 3 (3/0) | 1,2,2 | VI | no | NONE | **HOLD** | MEGA_BATCH_ANSWER_B_SKEW |
| 64 | `mega-part3-04` | Part 3 | 4/2 | 3 (3/0) | 1,1,2 | VI | no | NONE | **HOLD** | MEGA_BATCH_ANSWER_B_SKEW |
| 65 | `mega-part4-01` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | CONTENT_VARIANT | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, MEGA_BATCH_ANSWER_B_SKEW |
| 66 | `mega-part4-02` | Part 4 | 1/1 | 3 (3/0) | 2,1,1 | VI | no | NEAR_DUPLICATE | **HOLD** | MEGA_BATCH_ANSWER_B_SKEW, NEAR_DUPLICATE_TEMPLATE |
| 67 | `mega-part4-03` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, MEGA_BATCH_ANSWER_B_SKEW |
| 68 | `mega-part4-04` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, MEGA_BATCH_ANSWER_B_SKEW |
| 69 | `lr-part2-05` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 70 | `lr-part2-06` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 71 | `lr-part2-07` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 72 | `lr-part2-08` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 73 | `lr-part2-09` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | CONTENT_VARIANT | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 74 | `lr-part3-05` | Part 3 | 3/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 75 | `lr-part3-06` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 76 | `lr-part3-07` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 77 | `lr-part4-05` | Part 4 | 1/1 | 3 (3/0) | 1,1,2 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 78 | `lr-part4-06` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 79 | `lr-part2-10` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | CONTENT_VARIANT | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 80 | `lr-part2-11` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 81 | `lr-part2-12` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 82 | `lr-part3-08` | Part 3 | 3/2 | 3 (3/0) | 0,1,1 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 83 | `lr-part3-09` | Part 3 | 4/2 | 3 (3/0) | 1,0,0 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 84 | `lr-part4-07` | Part 4 | 1/1 | 3 (3/0) | 1,2,1 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 85 | `lr-part4-08` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 86 | `lr-part2-13` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 87 | `lr-part2-14` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 88 | `lr-part2-15` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 89 | `lr-part2-16` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 90 | `lr-part2-17` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 91 | `lr-part2-18` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | CONTENT_VARIANT | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 92 | `lr-part2-19` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 93 | `lr-part2-20` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 94 | `lr-part2-21` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 95 | `lr-part2-22` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NEAR_DUPLICATE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 96 | `lr-part3-10` | Part 3 | 3/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 97 | `lr-part3-11` | Part 3 | 4/2 | 3 (3/0) | 1,1,2 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 98 | `lr-part3-12` | Part 3 | 3/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 99 | `lr-part3-13` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 100 | `lr-part3-14` | Part 3 | 4/2 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 101 | `lr-part4-09` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 102 | `lr-part4-10` | Part 4 | 1/1 | 3 (3/0) | 2,1,0 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 103 | `lr-part4-11` | Part 4 | 1/1 | 3 (3/0) | 2,1,1 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 104 | `lr-part4-12` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 105 | `lr-part4-13` | Part 4 | 1/1 | 3 (3/0) | 1,2,1 | VI | no | NONE | **HOLD** | LR_MULTI_SEG_ANSWER_B_SKEW |
| 106 | `lr-part4-14` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 107 | `lr-part4-15` | Part 4 | 1/1 | 3 (3/0) | 1,1,1 | VI | no | NONE | **HOLD** | ALL_IDENTICAL_ANSWER_INDEX_1, LR_MULTI_SEG_ANSWER_B_SKEW |
| 108 | `lr-part2-23` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 109 | `lr-part2-24` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 110 | `lr-part2-25` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 111 | `lr-part2-26` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 112 | `lr-part2-27` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 113 | `lr-part2-28` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 114 | `lr-part2-29` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 115 | `lr-part2-30` | Part 2 | 1/1 | 1 (1/0) | 0 | VI+SPOILER | no | NONE | **HOLD** | PART2_TRANSLATION_ANSWER_SPOILER, PART2_STEM_PRINTS_SPOKEN_QUESTION, PART2_BATCH_ANSWER_A_SKEW |
| 116 | `lr-part2-31` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 117 | `lr-part2-32` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 118 | `lr-part2-33` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 119 | `lr-part2-34` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 120 | `lr-part2-35` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 121 | `lr-part2-36` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 122 | `lr-part2-37` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 123 | `lr-part2-38` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 124 | `lr-part2-39` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 125 | `lr-part2-40` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 126 | `lr-part3-51` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 127 | `lr-part3-52` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 128 | `lr-part3-53` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 129 | `lr-part3-54` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 130 | `lr-part3-55` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 131 | `lr-part3-56` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 132 | `lr-part3-57` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 133 | `lr-part4-41` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 134 | `lr-part4-42` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 135 | `lr-part4-43` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 136 | `lr-part4-44` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 137 | `lr-part4-45` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 138 | `lr-part4-46` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 139 | `lr-part2-41` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 140 | `lr-part2-42` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 141 | `lr-part2-43` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 142 | `lr-part2-44` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 143 | `lr-part2-45` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 144 | `lr-part2-46` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 145 | `lr-part2-47` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 146 | `lr-part2-48` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 147 | `lr-part2-49` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 148 | `lr-part2-50` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NEAR_DUPLICATE | **QUARANTINE** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 149 | `lr-part3-58` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 150 | `lr-part3-59` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 151 | `lr-part3-60` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 152 | `lr-part3-61` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 153 | `lr-part3-62` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 154 | `lr-part3-63` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 155 | `lr-part3-64` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 156 | `lr-part3-65` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 157 | `lr-part4-47` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 158 | `lr-part4-48` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 159 | `lr-part4-49` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 160 | `lr-part4-50` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 161 | `lr-part4-51` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 162 | `lr-part4-52` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 163 | `lr-part4-53` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 164 | `lr-part2-51` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 165 | `lr-part2-52` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 166 | `lr-part2-53` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 167 | `lr-part2-54` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 168 | `lr-part2-55` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 169 | `lr-part2-56` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NEAR_DUPLICATE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 170 | `lr-part2-57` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 171 | `lr-part2-58` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 172 | `lr-part2-59` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 173 | `lr-part2-60` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 174 | `lr-part3-66` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 175 | `lr-part3-67` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 176 | `lr-part3-68` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 177 | `lr-part3-69` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 178 | `lr-part3-70` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 179 | `lr-part3-71` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 180 | `lr-part3-72` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 181 | `lr-part3-73` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 182 | `lr-part4-54` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 183 | `lr-part4-55` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 184 | `lr-part4-56` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 185 | `lr-part4-57` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 186 | `lr-part4-58` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 187 | `lr-part4-59` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 188 | `lr-part4-60` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 189 | `lr-part2-61` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 190 | `lr-part2-62` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 191 | `lr-part2-63` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 192 | `lr-part2-64` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 193 | `lr-part2-65` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 194 | `lr-part2-66` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 195 | `lr-part2-67` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 196 | `lr-part2-68` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 197 | `lr-part2-69` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 198 | `lr-part2-70` | Part 2 | 1/1 | 1 (0/1) | 0 | EN_ONLY | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, UNTRANSLATED_ENGLISH_TRANSLATION, PART2_BATCH_ANSWER_A_SKEW |
| 199 | `lr-part3-74` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 200 | `lr-part3-75` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 201 | `lr-part3-76` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 202 | `lr-part3-77` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 203 | `lr-part3-78` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 204 | `lr-part3-79` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 205 | `lr-part3-80` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 206 | `lr-part3-81` | Part 3 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, PART3_EMBEDDED_MW_SINGLE_SEGMENT |
| 207 | `lr-part4-61` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 208 | `lr-part4-62` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 209 | `lr-part4-63` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 210 | `lr-part4-64` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 211 | `lr-part4-65` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 212 | `lr-part4-66` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 213 | `lr-part4-67` | Part 4 | 1/1 | 3 (0/3) | 0,0,0 | VI | YES | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, GENERIC_PLACEHOLDER_EXPLANATION, ALL_IDENTICAL_ANSWER_INDEX_0 |
| 214 | `lr-part2-550-01` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NEAR_DUPLICATE | **QUARANTINE** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 215 | `lr-part2-550-02` | Part 2 | 1/1 | 1 (0/1) | 1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 216 | `lr-part2-550-03` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 217 | `lr-part2-550-04` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 218 | `lr-part2-550-05` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 219 | `lr-part2-550-06` | Part 2 | 1/1 | 1 (0/1) | 1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 220 | `lr-part2-550-07` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 221 | `lr-part2-550-08` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 222 | `lr-part2-550-09` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 223 | `lr-part2-550-10` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NEAR_DUPLICATE | **QUARANTINE** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 224 | `lr-part2-550-11` | Part 2 | 1/1 | 1 (0/1) | 0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, PART2_BATCH_ANSWER_A_SKEW, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 225 | `lr-part2-550-12` | Part 2 | 1/1 | 1 (0/1) | 1 | VI | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 226 | `lr-part3-550-01` | Part 3 | 3/2 | 3 (0/3) | 1,1,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 227 | `lr-part3-550-02` | Part 3 | 3/2 | 3 (0/3) | 1,2,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 228 | `lr-part3-550-03` | Part 3 | 3/2 | 3 (0/3) | 1,1,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 229 | `lr-part3-550-04` | Part 3 | 3/2 | 3 (0/3) | 1,0,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 230 | `lr-part3-550-05` | Part 3 | 3/2 | 3 (0/3) | 1,1,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 231 | `lr-part3-550-06` | Part 3 | 3/2 | 3 (0/3) | 2,1,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 232 | `lr-part3-550-07` | Part 3 | 2/2 | 3 (0/3) | 1,1,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 233 | `lr-part3-550-08` | Part 3 | 2/2 | 3 (0/3) | 2,1,0 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 234 | `lr-part3-550-09` | Part 3 | 3/2 | 3 (0/3) | 1,2,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 235 | `lr-part3-550-10` | Part 3 | 3/2 | 3 (0/3) | 1,1,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 236 | `lr-part4-550-01` | Part 4 | 1/1 | 3 (0/3) | 1,1,1 | VI | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 237 | `lr-part4-550-02` | Part 4 | 1/1 | 3 (0/3) | 2,1,2 | VI | no | CONTENT_VARIANT | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 238 | `lr-part4-550-03` | Part 4 | 1/1 | 3 (0/3) | 1,1,1 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 239 | `lr-part4-550-04` | Part 4 | 1/1 | 3 (0/3) | 1,1,1 | VI | no | NEAR_DUPLICATE | **QUARANTINE** | PROMPT_ONLY_SCHEMA, ALL_IDENTICAL_ANSWER_INDEX_1, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 240 | `lr-part4-550-05` | Part 4 | 1/1 | 3 (0/3) | 1,2,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 241 | `lr-part4-550-06` | Part 4 | 1/1 | 3 (0/3) | 1,1,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 242 | `lr-part4-550-07` | Part 4 | 1/1 | 3 (0/3) | 2,1,3 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |
| 243 | `lr-part4-550-08` | Part 4 | 1/1 | 3 (0/3) | 2,1,2 | VI | no | NONE | **HOLD** | PROMPT_ONLY_SCHEMA, BATCH_550_ANSWER_SKEW_AND_GENERIC_TITLE |

*Legend: `CANDIDATE` = `CANDIDATE_FOR_INDEPENDENT_REVIEW`; `HOLD` = `HOLD_NEEDS_EDITORIAL_FIX`; `QUARANTINE` = `QUARANTINE_DUPLICATE_OR_MALFORMED`.*

---

## 5. Pilot Review — 20 Passages (All Questions Reviewed)

Deterministic sample strictly from the 243 missing passages (Part 1: 4, Part 2: 6, Part 3: 5, Part 4: 5). Rubric codes: `PASS`, `CONCERN`, `FAIL`, `NOT_ASSESSABLE` across criteria 1–12.

### `part1-meeting-documents` (Part 1 — Reviewing documents at a meeting) — **CANDIDATE_FOR_INDEPENDENT_REVIEW**
- **Topic / Level:** Office & Administration / A2–B1
- **Selection Reason:** Clean people/office Part 1 reference; answer A; verify real photo & distractors.
- **Summary:** Strong visual match and clear explanation; minor distractor difficulty & missing q.id concern.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:CONCERN | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Listen to the four statements and select the one that best describes the photograph. | Option A (`0`) | yes | Photo clearly shows two coworkers reviewing open documents at a desk with binders and glasses of water. | Easy/unrelated (waiter, standing in line, stacked chairs). | P2: Distractors lack visual plausibility; P2: missing q.id. | Accept visual match; consider stronger visual distractors and add q.id. |

### `part1-presentation-room` (Part 1 — Preparing a conference room) — **CANDIDATE_FOR_INDEPENDENT_REVIEW**
- **Topic / Level:** Meetings & Presentations / A2–B1
- **Selection Reason:** Non-people empty-room Part 1 scene; answer A; verify object/state description.
- **Summary:** Accurate non-people scene match; minor distractor difficulty & missing q.id concern.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:CONCERN | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Listen to the four statements and select the one that best describes the photograph. | Option A (`0`) | yes | Photo shows an empty conference room with rows of chairs facing a large wall-mounted projection screen showing a slide. | Easy/unrelated (audience leaving, writing on glass window, dining table). | P2: Distractors easy/unrelated; P2: missing q.id. | Accept visual match; optional harder non-people distractors and add q.id. |

### `part1-airport-suitcase` (Part 1 — Traveling through an airport) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Travel & Airport / A2–B1
- **Selection Reason:** Visual-nuance check: "through the terminal" vs outdoor brick pavement; answer D.
- **Summary:** Concrete visual precision issue: exterior walkway depicted vs "through the terminal" claim.
- **Rubric (1–12):** 1:PASS | 2:CONCERN | 3:PASS | 4:PASS | 5:PASS | 6:CONCERN | 7:CONCERN | 8:CONCERN | 9:PASS | 10:CONCERN | 11:PASS | 12:CONCERN

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Listen to the four statements and select the one that best describes the photograph. | Option D (`3`) | yes | Photo shows a woman walking outdoors on brick pavement outside/beside a terminal building facade holding a boarding pass and pulling a black wheeled suitcase. | Clearly absent (boarding stairs, weighing counter, shopping bags). | P1: Spoken statement says "through the terminal", over-claiming interior location vs visible outdoor pavement (ATTRIBUTION.csv itself wrote "beside an airport terminal"). Also missing q.id. | Revise wording to "outside/beside an airport terminal" or "along a walkway" during editorial fix; add q.id. |

### `part1-photocopier` (Part 1 — Collecting printed documents) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Office & Administration / A2–B1
- **Selection Reason:** Tight-crop photo & title mismatch ("Collecting printed documents"); answer D.
- **Summary:** Metadata/title mismatch with depicted photo action plus tight crop nuance.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:CONCERN | 7:CONCERN | 8:CONCERN | 9:PASS | 10:FAIL | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Listen to the four statements and select the one that best describes the photograph. | Option D (`3`) | yes | Tight close-up shows two hands lifting a copier/scanner lid and pressing a touchscreen button; no printed output collected, no face/badge/full office visible. | Clearly absent (computer monitor, filing cabinet, paper shredder). | P1: Title "Collecting printed documents" mismatches the depicted action (scanning/operating copier). Tight crop makes "employee" mildly inferred rather than directly proved. Missing q.id. | Rename title to "Operating a photocopier" and consider "A person is operating a photocopier"; add q.id. |

### `part2-contract-review` (Part 2 — Contract review status) — **CANDIDATE_FOR_INDEPENDENT_REVIEW**
- **Topic / Level:** Legal & Contracts / A2–B1
- **Selection Reason:** Core part2-* representative, Yes/No indirect elaboration, generic prompt, answer C.
- **Summary:** Exemplary TOEIC Part 2 item with natural lexical distractors and accurate Vietnamese explanation.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Choose the most appropriate response. | Yes. I sent my final comments to the legal team this morning. (`2`) | yes | Direct Yes/No confirmation answering "Have you finished reviewing the contract?". | Plausible lexical traps ("contract", "legal team") that fail to answer completion status. | P2: Missing q.id. | Strong candidate for independent review after q.id backfill. |

### `part2-wrong-branch` (Part 2 — Shipment to the wrong branch) — **CANDIDATE_FOR_INDEPENDENT_REVIEW**
- **Topic / Level:** Shipping & Logistics / A2–B1
- **Selection Reason:** Core part2-* Why-question without literal "because", generic prompt, answer C.
- **Summary:** High-quality TOEIC Part 2 indirect Why-response item.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Choose the most appropriate response. | The address on the order was outdated. (`2`) | yes | Indirect reason ("The address on the order was outdated.") naturally answers "Why was the shipment sent to the wrong branch?". | Both reuse topic vocabulary ("branch", "arrived") without giving a cause. | P2: Missing q.id. | Strong candidate for independent review after q.id backfill. |

### `mega-part2-01` (Part 2 — Asking about meeting room location) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Meetings / A2
- **Selection Reason:** mega-part2-* representative; stem===transcript, spoiler translation, answer A, near-dup partner of lr-part2-550-01.
- **Summary:** Good underlying question, but compromised by printed stem, translation spoiler, Answer-A skew, and near-duplicate.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:CONCERN | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:CONCERN | 10:CONCERN | 11:FAIL | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Where is the quarterly budget review being held? | In Conference Room B on the fourth floor. (`0`) | yes | Direct Where-response "In Conference Room B on the fourth floor." fits "Where is the quarterly budget review being held?". | Time and Yes/No traps are classic Part 2 distractors. | P1: stem duplicates spoken question; P2: transcriptTranslation appends answer spoiler ("- Ở Phòng họp B..."); P1: near-duplicate of lr-part2-550-01 (sim=0.778); P2: mega-part2-* batch 100% Answer A; missing q.id. | Standardize stem to generic prompt, strip spoiler from translation, rebalance answerIndex, resolve near-dup with lr-part2-550-01. |

### `lr-part2-18` (Part 2 — Suggestion for lunch) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Office / A2
- **Selection Reason:** lr-part2-* question-field representative; "Why don't we" suggestion trap, stem===transcript, spoiler translation, answer A.
- **Summary:** Pedagogically strong "Why don't we" suggestion trap; needs standard Part 2 formatting & rebalancing.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:CONCERN | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:CONCERN | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Why don't we review the slides over lunch? | Sure, I'll bring my laptop. (`0`) | yes | "Sure, I'll bring my laptop." properly accepts the suggestion "Why don't we review the slides over lunch?". | Classic "Because..." trap for "Why don't we" plus number/lexical trap "Twenty slides". | P1: stem duplicates spoken question; P2: transcriptTranslation appends answer spoiler; P2: lr-part2-* batch 100% Answer A; moderate similarity (0.545) to lr-part2-550-12; missing q.id. | Use generic prompt, strip answer spoiler from translation, rebalance answerIndex, keep as suggestion-function item. |

### `lr-part2-50` (Part 2 — Part 2 Q&A: Where can I validate my parking ticket?) — **QUARANTINE_DUPLICATE_OR_MALFORMED**
- **Topic / Level:** OFFICE / B1
- **Selection Reason:** lr-part2-* prompt-only representative; untranslated English transcriptTranslation, near-dup of lr-part2-22, answer A.
- **Summary:** Quarantine recommendation: near-duplicate of lr-part2-22 AND untranslated English transcriptTranslation.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:CONCERN | 9:FAIL | 10:CONCERN | 11:FAIL | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | Choose the best response: | At the reception desk in the lobby. (`0`) | yes | "At the reception desk in the lobby." directly answers "Where can I validate my parking ticket?". | Duration and Yes/No traps are appropriate. | P1: transcriptTranslation is untranslated raw English; P1: near-duplicate of lr-part2-22 (sim=0.714); P2: prompt-only schema, title leaks full question, brief explanation, Answer-A batch skew, missing q.id. | Quarantine as near-duplicate of lr-part2-22 or fix translation/title/answerIndex/explanation if owner retains both. |

### `lr-part2-550-04` (Part 2 — Part 2: Meeting Question) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** MEETING / B1
- **Selection Reason:** lr-part2-550-* prompt-only representative; indirect Why-response, generic title, moderate sim with lr-part2-09.
- **Summary:** Good indirect Part 2 item; hold for richer explanation, title refinement, and schema normalization.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:CONCERN | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | Listen to the question and choose the best response. | The director had to catch an early flight. (`0`) | yes | "The director had to catch an early flight." indirectly explains "Why was the client presentation postponed?". | Yes/No and location traps are standard. | P2: Explanation is too terse ("Nêu đúng lý do gián tiếp.") without referencing content; prompt-only schema; generic title "Part 2: Meeting Question"; missing q.id. | Expand Vietnamese explanation to cite flight delay and why other options fail; normalize schema & title. |

### `part3-budget-review` (Part 3 — Reviewing the quarterly budget) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Business & Workplace / B1
- **Selection Reason:** Core part3-* with placeholder transcriptTranslation + choiceOrderRevision metadata; 4 segs / 2 speakers.
- **Summary:** High-quality dialogue & questions, held solely for placeholder transcriptTranslation and missing q.id.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:FAIL | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Why are travel expenses higher than expected? | Flights were booked at short notice (`3`) | yes | Man says "had to book flights at short notice. The fares were considerably more expensive". | Plausible workplace alternatives; includes choiceOrderRevision 2.17.0 metadata. | P1: Passage transcriptTranslation is generic placeholder; P2: missing q.id. | Replace placeholder transcriptTranslation with accurate Vietnamese translation; add q.id. |
| 2 | `question` | What will the man do this afternoon? | Update a spreadsheet and send a revised copy (`1`) | yes | Man says "I will update the spreadsheet this afternoon and send you a revised copy". | Plausible wrong actions. | P1: Shared passage placeholder transcriptTranslation; P2: missing q.id. | Backfill q.id after fixing passage translation. |
| 3 | `question` | What is the woman preparing for? | A finance meeting on Thursday (`2`) | yes | Woman mentions "before the finance meeting on Thursday" and "include it in the presentation". | Plausible event alternatives. | P1: Shared passage placeholder transcriptTranslation; P2: missing q.id. | Backfill q.id after fixing passage translation. |

### `mega-part3-01` (Part 3 — Rescheduling a client presentation) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Business Meetings / B1
- **Selection Reason:** mega-part3-* representative; 4 segs / 2 speakers, B/B/B answer skew.
- **Summary:** Clean natural dialogue & explanations; hold mainly for B/B/B answerIndex pattern and missing q.id.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | Why does the meeting need to be moved? | The client requested a new time (`1`) | yes | Man says "they just called to ask if we can push it to Friday morning at 10:00.". | Plausible meeting-change causes. | P2: All 3 answers are B (index 1); missing q.id. | Shuffle/rebalance answerIndex; add q.id. |
| 2 | `question` | Why can't they use Conference Room A? | It is already reserved (`1`) | yes | Woman says "Conference Room A is booked then.". | Plausible room issues. | P2: All 3 answers are B; missing q.id. | Rebalance answerIndex; add q.id. |
| 3 | `question` | What will David do next? | Send an updated calendar invite (`1`) | yes | Man says "I'll email them the updated calendar invite right away.". | Plausible next steps. | P2: All 3 answers are B; missing q.id. | Rebalance answerIndex; add q.id. |

### `lr-part3-05` (Part 3 — Ordering office furniture) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Purchasing / B1
- **Selection Reason:** lr-part3-* multi-seg representative; 3 segs / 2 speakers, B/B/B answer skew, short quoted explanations.
- **Summary:** Strong multi-segment Part 3 item; hold for B/B/B skew, non-namespaced choiceIds, and missing q.id.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | How many desks does the team want to buy? | Six (`1`) | yes | Woman asks about "the six new standing desks". | Plausible numbers (4, 6, 8, 10). | P2: All 3 answers B (index 1); generic choiceIds [A,B,C,D]; missing q.id. | Rebalance answerIndex and normalize choiceIds/q.id. |
| 2 | `question` | What bonus does UrbanOffice offer for ordering by Friday? | Free assembly (`1`) | yes | Man states "they offer free assembly if we order by Friday". | Plausible vendor perks. | P2: All 3 answers B; missing q.id. | Rebalance answerIndex and normalize choiceIds/q.id. |
| 3 | `question` | What will the woman do this afternoon? | Get budget approval from Ms. Lee (`1`) | yes | Woman says "Let me get budget sign-off from Ms. Lee this afternoon". | Plausible procurement actions. | P2: All 3 answers B; missing q.id. | Rebalance answerIndex and normalize choiceIds/q.id. |

### `lr-part3-51` (Part 3 — IT Helpdesk: Laptop Replacement) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** TECHNOLOGY / B1
- **Selection Reason:** lr-part3-* single-seg embedded M:/W: representative; prompt-only, placeholder explanations, A/A/A skew.
- **Summary:** Good IT helpdesk dialogue, but represents systemic lr-part3-* defect cluster (single-seg M:/W:, placeholder explanations, A/A/A, prompt-only).
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:FAIL | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:FAIL | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | What problem does the man have? | His laptop battery drains quickly (`0`) | yes | M says "my laptop battery dies after twenty minutes even when fully charged.". | Plausible IT hardware issues. | P1: Single segment speaker="Dialogue" embeds M:/W: turns; P1: explanation is placeholder "Theo nội dung hội thoại."; P2: A/A/A skew, prompt-only, missing q.id. | Split into 4 Man/Woman segments, write real explanation, rebalance answerIndex, normalize question field & q.id. |
| 2 | `prompt` | Why does the man need a quick solution? | He has a client demo at 2:00 p.m. (`0`) | yes | M says "I have a client demo at 2:00 p.m., so I can't wait days for a repair.". | Plausible urgency reasons. | Same passage/batch issues: embedded M:/W:, placeholder explanation, A/A/A, prompt-only, missing q.id. | Same as q0. |
| 3 | `prompt` | What will the woman do right now? | Give him a loaner laptop (`0`) | yes | W says "I'll issue you a loaner laptop right now". | Plausible IT responses. | Same passage/batch issues: embedded M:/W:, placeholder explanation, A/A/A, prompt-only, missing q.id. | Same as q0. |

### `lr-part3-550-01` (Part 3 — Part 3: Rescheduling a Client Lunch) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** MEETING / B1
- **Selection Reason:** lr-part3-550-* prompt-only representative; 3 segs / 2 speakers, B/B/B skew, generic title.
- **Summary:** Natural short dialogue with solid speaker-swap trap on Q3; needs B/B/B rebalance & prompt-only normalization.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:CONCERN | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | Why is the lunch being moved? | A client's flight is delayed (`1`) | yes | Woman says "his flight is delayed by two hours.". | Plausible lunch-change reasons. | P2: All 3 answers B (index 1); prompt-only; generic "Part 3:" title; missing q.id. | Rebalance answerIndex, normalize question field, refine title, add q.id. |
| 2 | `prompt` | What time was the original reservation? | 12:30 P.M. (`1`) | yes | Man says "meet him for lunch at 12:30 at Harbor Grill.". | Plausible nearby times. | Same B/B/B, prompt-only, missing q.id. | Same as q0. |
| 3 | `prompt` | What will the man do next? | Call the restaurant (`1`) | yes | Woman asks "Could you call the restaurant and move our reservation to 2:00 P.M.?". | Note "Update the calendar" is what the WOMAN will do (nice Part 3 trap!). | Same B/B/B, prompt-only, missing q.id; expand explanation to mention trap. | Keep speaker-confusion trap, expand explanation, rebalance answerIndex. |

### `part4-office-announcement` (Part 4 — An office relocation announcement) — **CANDIDATE_FOR_INDEPENDENT_REVIEW**
- **Topic / Level:** Office & Administration / B1
- **Selection Reason:** Core part4-* outlier with 4 questions (1 mockEligible:false); summary translation.
- **Summary:** Clean announcement; extra 4th Q properly gated with mockEligible:false. Complete summary translation & check Q4 length cue.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:CONCERN | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | What department is moving? | Customer service (`3`) | yes | "The customer service department will move to the fourth floor". | Plausible departments. | P2: Missing q.id; transcriptTranslation omits final 2 sentences (summary instead of full translation). | Complete translation; confirm qCount=4 policy; add q.id. |
| 2 | `question` | When should employees pack their belongings? | By Friday afternoon (`0`) | yes | "pack their personal belongings by Friday afternoon.". | Plausible times from text (next Monday, weekend). | P2: Missing q.id. | Keep; add q.id. |
| 3 | `question` | Who will transfer the computer equipment? | The technology team (`2`) | yes | "Computer equipment will be transferred by the technology team". | Includes "facilities office" mentioned later (good trap!). | P2: Missing q.id. | Keep; add q.id. |
| 4 | `question` | What will most likely happen after employees finish packing their belongings? | The technology team will transfer the computer equipment over the weekend. (`0`) | no | Marked mockEligible:false so Mock Test uses 3 questions. Packing finishes Friday -> IT transfers equipment over weekend. | Clearly wrong alternatives, though correct choice is noticeably longer/detailed. | P2: Extra 4th question (mockEligible:false); option length cue on correct choice; missing q.id. | Owner decide whether to keep 4th Q in Practice; tighten choice length balance; add q.id. |

### `part4-safety-announcement` (Part 4 — Safety announcement at a facility) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Business & Workplace / B1
- **Selection Reason:** Core part4-* outlier with 5 questions (2 mockEligible:false) + 2 segs + placeholder transcriptTranslation.
- **Summary:** Strong 2-segment talk with 5 well-written questions (2 gated via mockEligible:false), held for placeholder transcriptTranslation.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:PASS | 9:FAIL | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | What should visitors do? | Use the marked pedestrian walkway (`3`) | yes | "please use the marked pedestrian walkway". | Plausible safety distractors. | P1: Passage transcriptTranslation is generic placeholder; P2: missing q.id. | Replace placeholder translation; add q.id. |
| 2 | `question` | When is the inspection expected to finish? | By 11:30 a.m. (`1`) | yes | "expected to finish by 11:30 a.m.". | Plausible times. | Shared placeholder translation; missing q.id. | Backfill q.id. |
| 3 | `question` | Who should people contact to collect equipment from the restricted area? | The reception desk (`0`) | yes | "contact the reception desk". | Plausible contacts. | Shared placeholder translation; missing q.id. | Backfill q.id. |
| 4 | `question` | What will a visitor most likely need before entering the inspection zone? | A facility supervisor to accompany them. (`2`) | no | mockEligible:false. "unless accompanied by a facility supervisor.". | Plausible access requirements. | Shared placeholder translation; missing q.id; extra Q4. | Confirm Practice retention vs mock-only; add q.id. |
| 5 | `question` | What is the main purpose of the announcement? | To inform visitors about safety rules during a storage inspection (`2`) | no | mockEligible:false. Main purpose supported by full announcement. | Well-balanced purpose statements. | Shared placeholder translation; missing q.id; extra Q5. | Confirm Practice retention; add q.id. |

### `mega-part4-02` (Part 4 — Store closing announcement) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** Retail / A2
- **Selection Reason:** mega-part4-* representative; store closing announcement near-dup partner of lr-part4-550-04.
- **Summary:** Clear retail closing announcement; stronger partner vs lr-part4-550-04, needs dedup decision & richer explanations.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:CONCERN | 9:PASS | 10:CONCERN | 11:FAIL | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `question` | When does Central Market close? | At 9:00 P.M. (`2`) | yes | "closing in 15 minutes at 9:00 P.M.". | Good time-trap "8:45 P.M." and "9:15 P.M.". | P1: Near-duplicate of lr-part4-550-04 (sim=0.667, GreenMart vs Central Market); P2: terse explanation; missing q.id. | Resolve near-dup with lr-part4-550-04; keep this stronger version (has 8:45/9:15 traps & cleaner schema). |
| 2 | `question` | Which items are discounted by 30 percent? | Bakery items (`1`) | yes | "all bakery items are 30 percent off". | Plausible grocery categories. | Near-dup partner; missing q.id. | Same as q0. |
| 3 | `question` | When will the store reopen tomorrow? | At 7:00 A.M. (`1`) | yes | "seeing you tomorrow at 7:00 A.M.". | Plausible morning hours. | Near-dup partner; missing q.id. | Same as q0. |

### `lr-part4-42` (Part 4 — Recorded Message: Dental Clinic Hours) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** HEALTHCARE / A2
- **Selection Reason:** lr-part4-* prompt-only representative; placeholder explanations, A/A/A skew, moderate sim with lr-part4-550-02.
- **Summary:** Representative lr-part4-* prompt-only defect cluster: placeholder explanations, A/A/A skew, and easy Q3 distractors.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:FAIL | 9:CONCERN | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | When does the clinic close on Saturdays? | 1:00 p.m. (`0`) | yes | "Saturdays until 1:00 p.m.". | Includes "6:00 p.m." and "8:00 a.m." from transcript (good traps). | P1: Placeholder explanation "Theo nội dung bài nói."; P2: A/A/A skew, prompt-only, abbreviated translation, missing q.id. | Write real Vietnamese explanation, expand translation, rebalance answerIndex, normalize question field. |
| 2 | `prompt` | What should callers press to reschedule a cleaning? | 1 (`0`) | yes | "To schedule or reschedule a cleaning, press 1.". | Plausible keypad digits. | Same placeholder explanation, A/A/A, prompt-only, missing q.id. | Same as q0. |
| 3 | `prompt` | Who should call 555-0192? | Patients with an after-hours dental emergency (`0`) | yes | "urgent dental emergency after hours, please call our on-call line at 555-0192.". | Easy/unrelated distractors (insurance agents, couriers, job applicants). | Same placeholder explanation, A/A/A, prompt-only; easy distractors on Q3; moderate sim (0.528) to lr-part4-550-02. | Strengthen Q3 distractors, fix explanation & rebalance answerIndex. |

### `lr-part4-550-01` (Part 4 — Part 4: Airport Boarding Announcement) — **HOLD_NEEDS_EDITORIAL_FIX**
- **Topic / Level:** AIRPORT / B1
- **Selection Reason:** lr-part4-550-* prompt-only representative; B/B/B skew, quoted-fragment explanations, moderate sim with mega-part4-01.
- **Summary:** Clean airport boarding announcement; hold for B/B/B rebalance, fuller explanations, and prompt-only normalization.
- **Rubric (1–12):** 1:PASS | 2:PASS | 3:PASS | 4:PASS | 5:PASS | 6:PASS | 7:PASS | 8:CONCERN | 9:PASS | 10:CONCERN | 11:PASS | 12:PASS

| Q | Field | Stem | Answer (Idx) | Mock? | Evidence | Distractors | Issue / Severity | Recommendation |
|---:|---|---|---|---:|---|---|---|---|
| 1 | `prompt` | Where is Flight 214 going? | Singapore (`1`) | yes | "Flight 214 to Singapore.". | Plausible Asian hubs. | P2: B/B/B answer skew; quoted-fragment explanation not full Vietnamese; prompt-only; generic "Part 4:" title; moderate sim (0.54) to mega-part4-01. | Rebalance answerIndex, write full Vietnamese explanation, normalize question field & title. |
| 2 | `prompt` | At which gate will boarding take place? | Gate 12 (`1`) | yes | "at Gate 12.". | Good number traps (2, 12, 15, 21). | Same B/B/B, quoted-fragment explanation, prompt-only, missing q.id. | Same as q0. |
| 3 | `prompt` | What should passengers have ready? | Passport and boarding pass (`1`) | yes | "passport and boarding pass". | Plausible travel items. | Same B/B/B, quoted-fragment explanation, prompt-only, missing q.id. | Same as q0. |

---

## 6. Duplicate & Near-Duplicate Analysis (All 337 Passages)

- **Duplicate passage IDs:** `0`
- **`EXACT_DUPLICATE` transcript pairs (`2`, both in `reserve-pending-independent-review`):**
  - `batch025-part2-client-appointment` (reserve-pending-independent-review) ↔ `batch025-part2-client-appointment-v2` (reserve-pending-independent-review) — Identical normalized transcript and title/topic; v1 contains legacy malformed comprehension-style choices while v2 contains proper Part 2 conversational response choices. **Recommendation:** Recommend owner quarantine/retire v1 and keep v2 for independent review (both currently in reserve-pending-independent-review; no edits made).
  - `batch025-part2-equipment-status` (reserve-pending-independent-review) ↔ `batch025-part2-equipment-status-v2` (reserve-pending-independent-review) — Identical normalized transcript and title/topic; v1 contains legacy malformed comprehension-style choices while v2 contains proper Part 2 conversational response choices. **Recommendation:** Recommend owner quarantine/retire v1 and keep v2 for independent review (both currently in reserve-pending-independent-review; no edits made).
- **`NEAR_DUPLICATE` pairs (`5`, Jaccard `>= 0.65`, same Part):**
  - `part2-visitor-parking` (reserve-pending-independent-review) ↔ `batch027-part2-parking-access` (reserve-pending-independent-review) — sim `0.75`. **Recommendation:** Both are in reserve; owner should decide whether to merge/retire one or differentiate clearly.
  - `mega-part2-01` (missing) ↔ `lr-part2-550-01` (missing) — sim `0.778`. **Recommendation:** Keep earlier/stronger item on HOLD_NEEDS_EDITORIAL_FIX and quarantine later near-duplicate item pending owner decision.
  - `mega-part4-02` (missing) ↔ `lr-part4-550-04` (missing) — sim `0.667`. **Recommendation:** Keep earlier/stronger item on HOLD_NEEDS_EDITORIAL_FIX and quarantine later near-duplicate item pending owner decision.
  - `lr-part2-22` (missing) ↔ `lr-part2-50` (missing) — sim `0.714`. **Recommendation:** Keep earlier/stronger item on HOLD_NEEDS_EDITORIAL_FIX and quarantine later near-duplicate item pending owner decision.
  - `lr-part2-56` (missing) ↔ `lr-part2-550-10` (missing) — sim `0.778`. **Recommendation:** Keep earlier/stronger item on HOLD_NEEDS_EDITORIAL_FIX and quarantine later near-duplicate item pending owner decision.
- **`CONTENT_VARIANT` pairs (`9`, Jaccard `0.50–0.65`, same Part):**
  - `part2-visitor-badge` (missing) ↔ `lr-part2-10` (missing) — sim `0.556`.
  - `part2-monitor-delivery-arrival` (reserve-pending-independent-review) ↔ `batch025-part2-equipment-status` (reserve-pending-independent-review) — sim `0.556`.
  - `part2-monitor-delivery-arrival` (reserve-pending-independent-review) ↔ `batch025-part2-equipment-status-v2` (reserve-pending-independent-review) — sim `0.556`.
  - `mega-part2-01` (missing) ↔ `lr-part2-31` (missing) — sim `0.5`.
  - `mega-part4-01` (missing) ↔ `lr-part4-550-01` (missing) — sim `0.54`.
  - `lr-part2-09` (missing) ↔ `lr-part2-550-04` (missing) — sim `0.5`.
  - `lr-part2-18` (missing) ↔ `lr-part2-550-12` (missing) — sim `0.545`.
  - `lr-part2-36` (missing) ↔ `lr-part2-550-07` (missing) — sim `0.5`.
  - `lr-part4-42` (missing) ↔ `lr-part4-550-02` (missing) — sim `0.528`.

---

## 7. Issue Register (P0 / P1 / P2 / P3)

| ID | Severity | Category | Title | Count | Evidence |
|---|---|---|---|---|---|
| `TRIAGE-P1-01` | **P1** | DATA_QUALITY | 58 passages (174/512 questions, 34.0%) use lazy placeholder explanations | 58 passages / 174 questions | 31 lr-part3-* single-seg passages use "Theo nội dung hội thoại." (93 qs); 27 lr-part4-* prompt-only passages use "Theo nội dung bài nói." (81 qs). |
| `TRIAGE-P1-02` | **P1** | DATA_QUALITY | 40 lr-part2-* prompt-only passages have untranslated raw English transcriptTranslation | 40 passages | No Vietnamese diacritics found in transcriptTranslation; e.g., lr-part2-31..70 repeat the exact English spoken question. |
| `TRIAGE-P1-03` | **P1** | DATA_QUALITY | 5 core Part 3/4 passages have generic placeholder transcriptTranslation | 5 passages | part3-budget-review, part3-interview-arrangement, part3-software-upgrade, part4-safety-announcement, part4-product-launch all contain "Hội thoại/thông báo tiếng Anh trong bối cảnh công việc.". |
| `TRIAGE-P1-04` | **P1** | STRUCTURE | 31 Part 3 passages pack multi-turn dialogue into 1 segment with embedded M:/W: tags | 31 passages | All 31 single-segment lr-part3-* items (e.g., lr-part3-51) have speaker="Dialogue" and embedded M:/W: lines; 31/31 verified cleanly splittable. |
| `TRIAGE-P1-05` | **P1** | DUPLICATES | 2 EXACT_DUPLICATE pairs in reserve (v1 malformed) + 4 missing-vs-missing NEAR_DUPLICATE pairs | 2 reserve pairs + 4 missing pairs (+1 reserve near-dup pair) | batch025-part2-client-appointment & equipment-status (v1 vs v2 in reserve); near-dups mega-part2-01/lr-part2-550-01 (0.778), lr-part2-56/lr-part2-550-10 (0.778), lr-part2-22/lr-part2-50 (0.714), mega-part4-02/lr-part4-550-04 (0.667). |
| `TRIAGE-P1-06` | **P1** | VISUAL_AND_METADATA | Part 1 visual precision and title mismatches on 4/8 missing photos | 4 passages | part1-airport-suitcase ("through the terminal" vs outdoor pavement); part1-photocopier (title "Collecting printed documents" vs lid/touchscreen + tight crop); part1-reception-plant (title "at reception" unverified); part1-technician-inspection ("repairing" vs gauge reading). |
| `TRIAGE-P1-07` | **P1** | FORMAT | 30 Part 2 passages print spoken question in stem AND include answer spoiler in transcriptTranslation | 30 passages | 4 mega-part2-* + 26 lr-part2-* with question field have stem===transcript and "? - [answer]" in transcriptTranslation. |
| `TRIAGE-P2-01` | **P2** | ANSWER_BIAS | Severe answerIndex skew across mega-*, lr-*, and lr-*-550 batches | 82/128 Part 3/4 all-same-index; 70/107 Part 2 index 0 | lr-part2-* (66/66 A) & mega-part2-* (4/4 A); 31 Part 3 A/A/A, 12 Part 3 B/B/B, 27 Part 4 A/A/A, 12 Part 4 B/B/B. |
| `TRIAGE-P2-02` | **P2** | SCHEMA | 512/512 missing-passage questions lack question.id (664/710 across full library) | 512 questions (missing) / 664 (total) | Only 46/710 questions (all inside reserve) have explicit q.id; missing passages also mix question vs prompt fields (280 prompt-only) and non-namespaced choiceIds ([A,B,C,D]). |
| `TRIAGE-P2-03` | **P2** | DISTRACTORS | Part 1 distractors are generally easy/unrelated across all 8 missing photos | 8 passages | All 8 Part 1 missing items test clearly absent objects/actions rather than subtle visual traps (e.g., waiter in office meeting photo). |
| `TRIAGE-P2-04` | **P2** | PART4_STRUCTURE | 10 core Part 4 passages contain 4–5 questions (13 marked mockEligible:false) | 10 passages / 13 false-eligible questions | 7×4 qs + 3×5 qs; extra questions are flagged mockEligible:false so Mock Test picks 3 per passage. Several also have summary-only translations (e.g. part4-office-announcement omits last 2 sentences). |
| `TRIAGE-P3-01` | **P3** | METADATA | Generic batch titles and terse quoted-fragment explanations in lr-*-550-* and mega-* | 30+ passages | Titles like "Part 2: Office Question", "Part 3: ...", "Part 4: ..." and explanations like "'Flight 214 to Singapore'.". |

---

## 8. Insufficient Evidence & Audit Limitations

Zero missing passages were tagged `INSUFFICIENT_EVIDENCE` for structural triage because every record contains inspectable text/photo/metadata. However, the following explicit limits apply:
- Deep semantic/content review (every question, distractor, explanation, translation) was executed on the 20 pilot passages plus visual pixel inspection of ALL 8 missing Part 1 images. The remaining 223 missing passages received deterministic structural, schema, translation-presence, explanation-placeholder, answerIndex-bias, and duplicate triage — NOT full second-person human reading.
- All recommendation labels (CANDIDATE_FOR_INDEPENDENT_REVIEW, HOLD_NEEDS_EDITORIAL_FIX, QUARANTINE_DUPLICATE_OR_MALFORMED, INSUFFICIENT_EVIDENCE) are report-only triage recommendations, NOT runtime editorialStatus approvals.
- No TTS audio playback synthesis was executed in this read-only audit; speaker/accent/voice naturalness requires separate runtime audio review (LIS-07).
- Local sandbox has no .git directory (LOCAL_GIT_UNAVAILABLE); remote HEAD 07a6208920b9219766366eb7d2e2902a4be94ec3 is recorded as the provided baseline and not re-queried from GitHub.

---

## 9. Proposed Independent Review Criteria

- Format & audio suitability matches authentic TOEIC Part 1–4 structure.
- Part 1: verified real photo pixels directly prove the keyed statement without over-claiming unseen context; accurate title/alt.
- Part 2: generic stem (no printed question), no answer spoiler in translation, natural single-best conversational response.
- Part 3: separate Man/Woman segments (no embedded M:/W:), clear speaker turn continuity, every answer proved by transcript.
- Part 4: accurate full Vietnamese translation (not generic placeholder or truncated summary), explicit mockEligible policy for >3 Qs.
- Every question has unique q.id, normalized question field, valid choices/answerIndex, substantive Vietnamese explanation (no placeholder), and balanced batch answerIndex.
- No unresolved EXACT_DUPLICATE or NEAR_DUPLICATE overlap.

---

## 10. Proposed Next Batches (Bounded Scope)

- Step 1 (Owner Decision): Approve or reject promotion workflow, reserve v1 quarantine (batch025-part2-*), near-duplicate handling (4 missing pairs), and Part 4 4–5 Q Practice policy.
- Step 2 (Batch 1 Core Candidates - 47 passages): Independent second-person human review of the 47 CANDIDATE_FOR_INDEPENDENT_REVIEW passages (4 Part 1, 25 Part 2, 10 Part 3, 8 Part 4) + backfill deterministic q.id.
- Step 3 (Batch 2 Core Quick Fixes - 9 passages): Fix the 4 Part 1 visual/title nuances and the 5 placeholder transcriptTranslation passages (part3-budget-review, part3-interview-arrangement, part3-software-upgrade, part4-safety-announcement, part4-product-launch).
- Step 4 (Batch 3+ Legacy/LR/Mega Remediation - 183 passages held + 4 quarantined): Split 31 single-seg M:/W: Part 3 transcripts, translate 40 English-only lr-part2-* translations, replace 174 placeholder explanations, strip 30 Part 2 translation spoilers & printed stems, rebalance answerIndex distributions, normalize 280 prompt-only questions.

---

## 11. Decisions Requiring Owner / Editor Approval

1. Authorize quarantine/retirement of malformed v1 reserve duplicates (`batch025-part2-client-appointment`, `batch025-part2-equipment-status`).
2. Authorize dedup/quarantine action on the 4 missing-vs-missing `NEAR_DUPLICATE` pairs (`lr-part2-550-01`, `lr-part2-550-10`, `lr-part2-50`, `lr-part4-550-04`) and 1 reserve-vs-reserve pair (`part2-visitor-parking` / `batch027-part2-parking-access`).
3. Decide Practice retention policy for the 10 core Part 4 passages with 4–5 questions (13 currently flagged `mockEligible:false`).
4. Approve wording revisions on the 4 Part 1 visual/title nuances (especially `part1-airport-suitcase` and `part1-photocopier`).
5. Approve batch remediation scope (Phase 6C.2C) and second-person independent review workflow before ANY passage receives `approved` or `verified` status.

Phase 6C.2B is **complete** and stopped cleanly at this strict read-only boundary.
