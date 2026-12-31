# PHASE 6C.3.8.18A — LISTENING PILOT INDEPENDENT SECOND-PERSON REVIEW
## 42 Passages / 86 Questions — Parts 1–4

- **Mode:** `INDEPENDENT CONTENT REVIEW — STRICT READ-ONLY`
- **Target Branch / Workspace:** `main` (`TOEIC Dictionary`)
- **Review Date:** `2026-12-31`
- **INDEPENDENCE_STATUS:** **`NOT_INDEPENDENT`** *(conducted in the same agent/model session context that implemented Phase 6C.3.8.18; does **NOT** fulfill the independent second-person `DEC-09` review requirement or constitute human/owner approval)*
- **Pilot Decision:** **`PILOT_NOT_READY_REQUIRES_CORRECTIONS`**
- **Owner Approval:** **`PENDING`**
- **Listening Release Gate:** **`LOCKED`** (`0 approved`, `0 verified`, `91 reserve-pending-independent-review`, `240 missing`, `6 archived-duplicate`)
- **Machine-Readable Companion:** `docs/reports/PHASE_6C_3_8_18A_LISTENING_PILOT_SECOND_PERSON_REVIEW.json`

---

## 1. Executive Summary & Coverage Reconciliation

| Metric | Verified Result |
|---|---|
| **Independence Status** | `NOT_INDEPENDENT` (same context as Phase 18 implementer) |
| **Passage Coverage** | **42/42** (42 unique) |
| **Question Coverage** | **86/86** (86 unique) |
| **Part Distribution (Passages / Qs)** | Part 1: `8 / 8` · Part 2: `12 / 12` · Part 3: `12 / 36` · Part 4: `10 / 30` |
| **Part 1 Image Verification** | **8/8** actual JPEG assets visually inspected |
| **Part 2 Leakage Review** | **12/12** pilot Part 2 passages checked (`0/12` intersect `lr-part2-31..70` leak39; `0` leaks) |
| **Part 3 Transcript Pairing** | **12/12** pilot Part 3 passages aligned 1-to-1 |
| **Part 4 Content Review** | **10/10** pilot Part 4 passages reviewed |
| **Findings by Severity** | `P0_CRITICAL`: **0** · `P1_MAJOR`: **2** · `P2_MINOR`: **6** · `HOLD_EVIDENCE`: **0** |
| **Passage Decisions** | `PASS`: **35** · `PASS_WITH_MINOR_ISSUES`: **6** · `FAIL_REQUIRES_CORRECTION`: **1** · `HOLD_INSUFFICIENT_EVIDENCE`: **0** |
| **Answer-Key Distribution** | P1 `[2,2,2,2]` · P2 `[6,3,3]` · P3 `[10,8,10,8]` · P4 `[8,6,8,8]` |
| **Runtime / Data / Governance Edits** | **NONE** (strict read-only; only these 2 report files created) |

---

## 2. Findings & Exact Correction Recommendations

| ID | Severity | Passage ID | Question ID | Category | Finding & Evidence | Recommended Correction |
|---|---|---|---|---|---|---|
| `F-P1-01` | `P1_MAJOR` | `part3-hotel-reservation` | — | `DIALOGUE_CHRONOLOGY_CONTRADICTION` | Return flight is stated as "Thursday evening" (one additional night), but Turn 3 requests a "late checkout on Friday" with airport transfer at 2:00 P.M. Friday. *(Evidence: segments[0]: "His return flight has been moved to Thursday evening, so he will need the room for one additional night." vs segments[2]: "Could you also arrange a late checkout on Friday? His airport transfer is not scheduled until two in the afternoon.")* | Align the day references (either change Turn 1 flight day to "Friday evening" so the guest stays Thursday night and checks out Friday afternoon, or change Turn 3 late checkout to "Thursday"). |
| `F-P1-02` | `P1_MAJOR` | `part3-hotel-reservation` | `listening:part3-hotel-reservation:2` | `ANSWER_KEY_AMBIGUITY` | Question "What will remain unchanged?" keys "The corporate rate", but Turn 2 says "The same room is available", making distractor "The room number" arguably defensible. *(Evidence: segments[1]: "I can extend the booking. The same room is available, and the corporate rate will remain unchanged." choices[0]="The room number", choices[2]="The corporate rate" (answerIndex=2).)* | Replace distractor "The room number" with a clearly changed or unmentioned item (e.g., "The departure date" or "The breakfast package") to ensure a uniquely defensible key. |
| `F-P2-01` | `P2_MINOR` | `part1-photocopier` | — | `METADATA_TEXT_DRIFT` | ATTRIBUTION.csv line 9 editorial note reads "An employee is operating a photocopier.", while dataset segments[3].text reads "A person is operating a photocopier." *(Evidence: assets/listening/ATTRIBUTION.csv:9 vs data/listening/listening-library-2.96.8.json part1-photocopier.segments[3].text.)* | Sync ATTRIBUTION.csv editorial_note with the actual dataset wording ("A person is operating a photocopier.") during the next content-sync pass. |
| `F-P2-02` | `P2_MINOR` | `part1-reception-plant` | — | `TITLE_SCENE_MISMATCH` | Passage ID/title mentions "reception", while the visible photo background is a black studio wall with cardboard building cutouts. *(Evidence: assets/listening/part1-reception-plant.jpg inspected directly; spoken statement B says "indoors", so answer validity is unaffected.)* | Optionally clarify the passage title to "Watering a potted plant indoors" (keep stable ID unchanged). |
| `F-P2-03` | `P2_MINOR` | `part2-sales-figures` | `listening:part2-sales-figures:1` | `PUNCTUATION_DEFECT` | Declarative distractor C ends with a question mark instead of a period. *(Evidence: choices[2] = "The latest figures are higher than last year?")* | Change trailing "?" to "." on distractor C. |
| `F-P2-04` | `P2_MINOR` | `part2-wrong-branch` | `listening:part2-wrong-branch:1` | `VIETNAMESE_PHRASING` | Vietnamese transcript translation has slightly awkward word order for "sent to the wrong branch". *(Evidence: transcriptTranslation = "Tại sao lô hàng lại được gửi nhầm đến chi nhánh?")* | Refine to "Tại sao lô hàng lại bị gửi đến nhầm chi nhánh?". |
| `F-P2-05` | `P2_MINOR` | `part3-business-trip` | — | `ENGLISH_PRAGMATICS` | Turn 3 asks about transportation "to the airport" while explaining that the flight "arrives quite late". *(Evidence: segments[2]: "Does it provide transportation to the airport? Our flight arrives quite late.")* | Refine "to the airport" to "from the airport" (or "to and from the airport") in both EN segment and VI translation. |
| `F-P2-06` | `P2_MINOR` | `part3-client-presentation` | `listening:part3-client-presentation:3` | `STEM_CHOICE_PARALLELISM` | Question asks "What does the man plan to add to the slides?", while all four options are verb phrases and the keyed option repeats the verb "Add". *(Evidence: choices = ["Ask Logistics to send the updated figures", "Reserve a larger conference room", "Add a chart comparing the two quarters", "Print copies of the current presentation"].)* | Align the question stem to "What does the man agree to do?" (matching the verb-phrase choices) or convert all four choices into noun phrases. |

### Blocking Issue Spotlight (`part3-hotel-reservation`)
- **F-P1-01 (`P1_MAJOR`):** Segment 1 states Mr. Alvarez's return flight moved to **Thursday evening** (needing one extra night), while Segment 3 asks for **late checkout on Friday** because his airport transfer is at **2:00 P.M.** — a direct chronological contradiction.
- **F-P1-02 (`P1_MAJOR`):** `listening:part3-hotel-reservation:2` asks *"What will remain unchanged?"* and keys `"The corporate rate"`, yet Segment 2 states *"The same room is available, and the corporate rate will remain unchanged"*, making `"The room number"` arguably defensible as a second answer.

---

## 3. Part-Specific Independent Review

### 3.1 Part 1 — Photographs (8/8 Visually Inspected)
| Passage ID | Image File | Observed Visual Evidence | Keyed Statement & Distractors | Review Status |
|---|---|---|---|---|
| `part1-meeting-documents` | `./assets/listening/part1-meeting-documents.jpg` | Two coworkers (man in white shirt, woman in light jacket) seated at a dark table examining printed documents together, with blue/tan binders and two glasses of water. | Statement A matches observable action accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-warehouse-box` | `./assets/listening/part1-warehouse-box.jpg` | Worker in yellow beanie and green t-shirt with both hands adjusting/organizing brown cardboard cartons on red/orange warehouse shelving. | Statement B matches observable action accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-technician-inspection` | `./assets/listening/part1-technician-inspection.jpg` | Technician in blue t-shirt, glasses, and black mask kneeling outdoors beside a gray Carrier AC condenser unit holding red/blue manifold gauges. | Statement C matches observable action accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-airport-suitcase` | `./assets/listening/part1-airport-suitcase.jpg` | Traveler in plaid coat and heeled boots walking outdoors on brick paving, pulling a wheeled black suitcase and holding a passport/boarding pass near a terminal facade. | Statement D matches observable action accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-presentation-room` | `./assets/listening/part1-presentation-room.jpg` | Empty conference room with rows of gray mesh chairs facing a front projection screen displaying Analysis slide, lectern, flipchart, and table. | Statement A matches observable scene accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-reception-plant` | `./assets/listening/part1-reception-plant.jpg` | Woman in blue plaid shirt and red apron indoors watering a green potted plant with a red watering can against a dark studio backdrop with cardboard building cutouts. | Statement B ("indoors") is visually supported and unambiguously correct; ID/title references reception though background is a studio cutout wall (F-P2-02). | `PASS_WITH_MINOR_ISSUES` |
| `part1-restaurant-setting` | `./assets/listening/part1-restaurant-setting.jpg` | Restaurant employee in black blazer and name badge leaning over a dining table with red napkins, wine bottle, glasses, and plates, arranging tableware in front of a buffet. | Statement C matches observable action accurately; Vietnamese A-D translations match all 4 English statements 1-to-1. | `PASS` |
| `part1-photocopier` | `./assets/listening/part1-photocopier.jpg` | Close-up of a person in a striped shirt lifting the lid/scanner cover of a photocopier with one hand and pressing the touchscreen control panel with the other. | Statement D ("A person is operating a photocopier.") matches photo accurately without assuming gender; ATTRIBUTION.csv line 9 still reads "An employee is operating a photocopier." (F-P2-01). | `PASS_WITH_MINOR_ISSUES` |

- **Boilerplate translation defect check:** Fully resolved on all `8/8` active Part 1 passages; each Vietnamese `transcriptTranslation` now provides accurate `A. ... B. ... C. ... D. ...` descriptions matching all 4 English segments 1-to-1.

### 3.2 Part 2 — Question–Response (12/12 Reviewed)
- **Intersection with previously repaired 39 leak records (`lr-part2-31..70` excl. `lr-part2-56`):** **`0/12`** pilot Part 2 passages belong to the `lr-part2-*` leak cohort; all 12 pilot Part 2 items use neutral topical titles (`"A report deadline"`, `"Changing a meeting room"`, etc.) with zero spoken-question leakage in pre-submit titles or dropdowns. Runtime pre-submit masking (`isListeningTitleMasked()`) remains active for all Part 1 and Part 2 records.
- **Minor issues found:** `F-P2-03` (`part2-sales-figures` distractor C has trailing `?`) and `F-P2-04` (`part2-wrong-branch` slightly awkward Vietnamese phrasing).
- **Note on `answerIndex` balance:** Part 2 keys distribute `[6, 3, 3]` across A/B/C (acceptable for a 12-item pilot sample, and UI shuffles choices at runtime).

### 3.3 Part 3 — Conversations (12/12 Reviewed, 36 Questions)
- **Transcript pairing:** All **12/12** pilot Part 3 passages align 1-to-1 (`4` turns each for 11 passages, `3` turns for `lr-part3-05`) with zero newline-splitting defects, zero missing lines, and accurate speaker/voice attribution (`Man/male`, `Woman/female`).
- **Defects found:** `part3-hotel-reservation` (`FAIL_REQUIRES_CORRECTION`: `F-P1-01`, `F-P1-02`), `part3-business-trip` (`PASS_WITH_MINOR_ISSUES`: `F-P2-05`), `part3-client-presentation` (`PASS_WITH_MINOR_ISSUES`: `F-P2-06`).
- **Schema note:** `part3-client-presentation:3` and `part3-hotel-reservation:1` preserve `legacyChoices`, and several `part3-*` Q1/Q2 items retain `choiceOrderRevision: "2.17.0"`; `mega-part3-04` and `lr-part3-05` carry `choiceOrderRevision: "2.96.7"`. All `previousChoices[previousAnswerIndex] === choices[answerIndex]` invariants passed.

### 3.4 Part 4 — Talks (10/10 Reviewed, 30 Questions)
- All **10/10** Part 4 monologues (`mega-part4-01..04`, `lr-part4-05`, `lr-part4-07..11`) are natural business/public announcements or voicemails with coherent progression, accurate Vietnamese translations, uniquely defensible answer keys supported directly by spoken text, and detailed explanations (`256–331` chars minimum per passage). Status: **`10/10 PASS`**.

---

## 4. Disclosed Synthetic TTS Review

- **Disclosure verified:** `#/listening` and `#/review` visibly disclose that audio uses browser Web Speech API (`Synthetic TTS`), is not authentic TOEIC recorded audio, and varies in voice/accent by browser and device.
- **Speech-text observations:**
  - 12 passages contain A.M./P.M., currency ($420, $50, $300), or percent tokens ("30 percent") that depend on browser OS speech synthesizer pronunciation rules.
  - Phone numbers 555-0194 (mega-part4-03) and 555-0148 (lr-part4-10) and URL workspaceoutlet.com (lr-part4-11) may be read inconsistently across browser voices.
  - Em-dash in lr-part4-10 ("choice—would") and curly apostrophes in part2-room-unavailable / part3-hotel-reservation are handled by Web Speech API with browser-dependent pause cadence.
  - Headless Linux Chromium reports getVoices().length === 0; human-ear playback verification across desktop/mobile Chrome and Safari remains PENDING.
- **Limitation:** Headless Linux Chromium has `0` installed speech voices (`getVoices().length === 0`); actual audible quality across real Chrome/Safari desktop and mobile devices has **NOT** been verified by a human ear (`PENDING`).

---

## 5. Passage-by-Passage Review Decisions (42/42)

| # | Passage ID | Part | Qs | Segs | Pairing | Photo | Status | Findings |
|---:|---|---|---:|---:|---|---|---|---|
| 1 | `part1-meeting-documents` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 2 | `part1-warehouse-box` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 3 | `part1-technician-inspection` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 4 | `part1-airport-suitcase` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 5 | `part1-presentation-room` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 6 | `part1-reception-plant` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS_WITH_MINOR_ISSUES` | `F-P2-02` |
| 7 | `part1-restaurant-setting` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS` | — |
| 8 | `part1-photocopier` | Part 1 | 1 | 4 | 4/4 OK | Inspected | `PASS_WITH_MINOR_ISSUES` | `F-P2-01` |
| 9 | `part2-report-deadline` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 10 | `part2-meeting-room` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 11 | `part2-visitor-badge` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 12 | `part2-invoice-approval` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 13 | `part2-training-date` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 14 | `part2-database-owner` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 15 | `part2-printer-arrival` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 16 | `part2-seat-preference` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 17 | `part2-room-unavailable` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 18 | `part2-workshop-copies` | Part 2 | 1 | 1 | N/A | N/A | `PASS` | — |
| 19 | `part2-sales-figures` | Part 2 | 1 | 1 | N/A | N/A | `PASS_WITH_MINOR_ISSUES` | `F-P2-03` |
| 20 | `part2-wrong-branch` | Part 2 | 1 | 1 | N/A | N/A | `PASS_WITH_MINOR_ISSUES` | `F-P2-04` |
| 21 | `part3-shipping-delay` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 22 | `part3-business-trip` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS_WITH_MINOR_ISSUES` | `F-P2-05` |
| 23 | `part3-budget-review` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 24 | `part3-interview-arrangement` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 25 | `part3-software-upgrade` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 26 | `part3-client-presentation` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS_WITH_MINOR_ISSUES` | `F-P2-06` |
| 27 | `part3-procurement-quotation` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 28 | `part3-hotel-reservation` | Part 3 | 3 | 4 | 4/4 OK | N/A | `FAIL_REQUIRES_CORRECTION` | `F-P1-01`, `F-P1-02` |
| 29 | `part3-marketing-campaign` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 30 | `part3-elevator-maintenance` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 31 | `mega-part3-04` | Part 3 | 3 | 4 | 4/4 OK | N/A | `PASS` | — |
| 32 | `lr-part3-05` | Part 3 | 3 | 3 | 3/3 OK | N/A | `PASS` | — |
| 33 | `mega-part4-01` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 34 | `mega-part4-02` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 35 | `mega-part4-03` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 36 | `mega-part4-04` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 37 | `lr-part4-05` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 38 | `lr-part4-07` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 39 | `lr-part4-08` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 40 | `lr-part4-09` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 41 | `lr-part4-10` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |
| 42 | `lr-part4-11` | Part 4 | 3 | 1 | N/A | N/A | `PASS` | — |

---

## 6. Question-by-Question Review Decisions (86/86)

| # | Question ID | Passage ID | Part | Key | Content | Answer Key | Explanation | Translation | Overall | Findings |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | `listening:part1-meeting-documents:1` | `part1-meeting-documents` | Part 1 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 2 | `listening:part1-warehouse-box:1` | `part1-warehouse-box` | Part 1 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 3 | `listening:part1-technician-inspection:1` | `part1-technician-inspection` | Part 1 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 4 | `listening:part1-airport-suitcase:1` | `part1-airport-suitcase` | Part 1 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 5 | `listening:part1-presentation-room:1` | `part1-presentation-room` | Part 1 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 6 | `listening:part1-reception-plant:1` | `part1-reception-plant` | Part 1 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 7 | `listening:part1-restaurant-setting:1` | `part1-restaurant-setting` | Part 1 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 8 | `listening:part1-photocopier:1` | `part1-photocopier` | Part 1 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 9 | `listening:part2-report-deadline:1` | `part2-report-deadline` | Part 2 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 10 | `listening:part2-meeting-room:1` | `part2-meeting-room` | Part 2 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 11 | `listening:part2-visitor-badge:1` | `part2-visitor-badge` | Part 2 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 12 | `listening:part2-invoice-approval:1` | `part2-invoice-approval` | Part 2 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 13 | `listening:part2-training-date:1` | `part2-training-date` | Part 2 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 14 | `listening:part2-database-owner:1` | `part2-database-owner` | Part 2 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 15 | `listening:part2-printer-arrival:1` | `part2-printer-arrival` | Part 2 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 16 | `listening:part2-seat-preference:1` | `part2-seat-preference` | Part 2 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 17 | `listening:part2-room-unavailable:1` | `part2-room-unavailable` | Part 2 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 18 | `listening:part2-workshop-copies:1` | `part2-workshop-copies` | Part 2 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 19 | `listening:part2-sales-figures:1` | `part2-sales-figures` | Part 2 | `A` | `PASS_WITH_MINOR_ISSUES` | `PASS` | `PASS` | `PASS` | `PASS_WITH_MINOR_ISSUES` | `F-P2-03` |
| 20 | `listening:part2-wrong-branch:1` | `part2-wrong-branch` | Part 2 | `C` | `PASS` | `PASS` | `PASS` | `PASS_WITH_MINOR_ISSUES` | `PASS_WITH_MINOR_ISSUES` | `F-P2-04` |
| 21 | `listening:part3-shipping-delay:1` | `part3-shipping-delay` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 22 | `listening:part3-shipping-delay:2` | `part3-shipping-delay` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 23 | `listening:part3-shipping-delay:3` | `part3-shipping-delay` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 24 | `listening:part3-business-trip:1` | `part3-business-trip` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 25 | `listening:part3-business-trip:2` | `part3-business-trip` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 26 | `listening:part3-business-trip:3` | `part3-business-trip` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 27 | `listening:part3-budget-review:1` | `part3-budget-review` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 28 | `listening:part3-budget-review:2` | `part3-budget-review` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 29 | `listening:part3-budget-review:3` | `part3-budget-review` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 30 | `listening:part3-interview-arrangement:1` | `part3-interview-arrangement` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 31 | `listening:part3-interview-arrangement:2` | `part3-interview-arrangement` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 32 | `listening:part3-interview-arrangement:3` | `part3-interview-arrangement` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 33 | `listening:part3-software-upgrade:1` | `part3-software-upgrade` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 34 | `listening:part3-software-upgrade:2` | `part3-software-upgrade` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 35 | `listening:part3-software-upgrade:3` | `part3-software-upgrade` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 36 | `listening:part3-client-presentation:1` | `part3-client-presentation` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 37 | `listening:part3-client-presentation:2` | `part3-client-presentation` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 38 | `listening:part3-client-presentation:3` | `part3-client-presentation` | Part 3 | `C` | `PASS_WITH_MINOR_ISSUES` | `PASS` | `PASS` | `PASS` | `PASS_WITH_MINOR_ISSUES` | `F-P2-06` |
| 39 | `listening:part3-procurement-quotation:1` | `part3-procurement-quotation` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 40 | `listening:part3-procurement-quotation:2` | `part3-procurement-quotation` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 41 | `listening:part3-procurement-quotation:3` | `part3-procurement-quotation` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 42 | `listening:part3-hotel-reservation:1` | `part3-hotel-reservation` | Part 3 | `B` | `FAIL_REQUIRES_CORRECTION` | `PASS` | `PASS` | `PASS` | `FAIL_REQUIRES_CORRECTION` | — |
| 43 | `listening:part3-hotel-reservation:2` | `part3-hotel-reservation` | Part 3 | `C` | `PASS` | `FAIL_REQUIRES_CORRECTION` | `PASS` | `PASS` | `FAIL_REQUIRES_CORRECTION` | `F-P1-02` |
| 44 | `listening:part3-hotel-reservation:3` | `part3-hotel-reservation` | Part 3 | `A` | `FAIL_REQUIRES_CORRECTION` | `PASS` | `PASS` | `PASS` | `FAIL_REQUIRES_CORRECTION` | — |
| 45 | `listening:part3-marketing-campaign:1` | `part3-marketing-campaign` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 46 | `listening:part3-marketing-campaign:2` | `part3-marketing-campaign` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 47 | `listening:part3-marketing-campaign:3` | `part3-marketing-campaign` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 48 | `listening:part3-elevator-maintenance:1` | `part3-elevator-maintenance` | Part 3 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 49 | `listening:part3-elevator-maintenance:2` | `part3-elevator-maintenance` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 50 | `listening:part3-elevator-maintenance:3` | `part3-elevator-maintenance` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 51 | `listening:mega-part3-04:1` | `mega-part3-04` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 52 | `listening:mega-part3-04:2` | `mega-part3-04` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 53 | `listening:mega-part3-04:3` | `mega-part3-04` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 54 | `listening:lr-part3-05:1` | `lr-part3-05` | Part 3 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 55 | `listening:lr-part3-05:2` | `lr-part3-05` | Part 3 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 56 | `listening:lr-part3-05:3` | `lr-part3-05` | Part 3 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 57 | `listening:mega-part4-01:1` | `mega-part4-01` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 58 | `listening:mega-part4-01:2` | `mega-part4-01` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 59 | `listening:mega-part4-01:3` | `mega-part4-01` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 60 | `listening:mega-part4-02:1` | `mega-part4-02` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 61 | `listening:mega-part4-02:2` | `mega-part4-02` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 62 | `listening:mega-part4-02:3` | `mega-part4-02` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 63 | `listening:mega-part4-03:1` | `mega-part4-03` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 64 | `listening:mega-part4-03:2` | `mega-part4-03` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 65 | `listening:mega-part4-03:3` | `mega-part4-03` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 66 | `listening:mega-part4-04:1` | `mega-part4-04` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 67 | `listening:mega-part4-04:2` | `mega-part4-04` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 68 | `listening:mega-part4-04:3` | `mega-part4-04` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 69 | `listening:lr-part4-05:1` | `lr-part4-05` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 70 | `listening:lr-part4-05:2` | `lr-part4-05` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 71 | `listening:lr-part4-05:3` | `lr-part4-05` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 72 | `listening:lr-part4-07:1` | `lr-part4-07` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 73 | `listening:lr-part4-07:2` | `lr-part4-07` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 74 | `listening:lr-part4-07:3` | `lr-part4-07` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 75 | `listening:lr-part4-08:1` | `lr-part4-08` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 76 | `listening:lr-part4-08:2` | `lr-part4-08` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 77 | `listening:lr-part4-08:3` | `lr-part4-08` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 78 | `listening:lr-part4-09:1` | `lr-part4-09` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 79 | `listening:lr-part4-09:2` | `lr-part4-09` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 80 | `listening:lr-part4-09:3` | `lr-part4-09` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 81 | `listening:lr-part4-10:1` | `lr-part4-10` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 82 | `listening:lr-part4-10:2` | `lr-part4-10` | Part 4 | `C` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 83 | `listening:lr-part4-10:3` | `lr-part4-10` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 84 | `listening:lr-part4-11:1` | `lr-part4-11` | Part 4 | `D` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 85 | `listening:lr-part4-11:2` | `lr-part4-11` | Part 4 | `B` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |
| 86 | `listening:lr-part4-11:3` | `lr-part4-11` | Part 4 | `A` | `PASS` | `PASS` | `PASS` | `PASS` | `PASS` | — |

---

## 7. Strict Read-Only Confirmation, Limitations & Pending Gates

- **Unmodified repository baselines confirmed:**
  - `data/listening/listening-library-2.96.8.json`: `1305075` B · SHA-1 `fde56784a521f117d939cc7e53f035e285556989` · SHA-256 `c2ae224a540551a910a9e50e5ef8ff478afa8662634f7bbe791e20aa298effb3`
  - `data/manifest.json`: `158044` B · SHA-1 `bd5d3ce6574f3e25fd77864d3c7f849cde44707b` · SHA-256 `50a7602d1a00eaace3bdc11f9ac21b981601090fc7ec591eec87deffea75b88c`
  - `sw.js`: `3080` B · SHA-1 `498bd3ef63374a70a80e142179997f895ad90453` · SHA-256 `5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615`
  - `assets/listening/ATTRIBUTION.csv`: `7406` B · SHA-1 `a55713954c4fc55c8a4824bf1464576c24495640` · SHA-256 `994c7c2544ec570f3b87aff6c2f4eeab1a8f3fc6148d3235274ab8d3d9c2096a`
- **Limitations:**
  - `INDEPENDENCE_STATUS: NOT_INDEPENDENT` — executed within the same model/agent context as Phase `6C.3.8.18`.
  - No human-ear Web Speech API TTS listening check has been performed on physical devices.
  - No `.git` metadata exists in the container workspace, so commit/push/CI/Pages deployment cannot be executed here.
- **Mandatory Gates Remaining `PENDING`:**
  1. Fix `part3-hotel-reservation` (`F-P1-01`, `F-P1-02`) and optionally apply the 6 `P2_MINOR` edits (`F-P2-01..06`).
  2. Complete an **independent** second-person `DEC-09` review (separate human reviewer or independent review context) + real-device TTS listening spot-check.
  3. Explicit owner approval to promote the verified pilot from `missing` → `approved` (Listening remains **LOCKED** at `0 approved / 0 verified`).
  4. Git commit/push to remote `main`, CI verification, and GitHub Pages deployment.
