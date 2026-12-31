# PHASE 6C.3.8.18D — HUMAN INDEPENDENT LISTENING PILOT REVIEW

> **STATUS:** `INDEPENDENT_HUMAN_REVIEW: NOT_COMPLETED`  
> **FINAL REVIEW RECOMMENDATION:** `REVIEW_INCOMPLETE`  
> **REASON:** No real independent human reviewer has completed this review yet, and this container environment cannot impersonate a human reviewer or listen to real-device English Web Speech API voices. This document preserves an honest status record and provides the exact, pre-populated human review worksheet grounded in the current corrected pilot dataset.

---

## 1. Reviewer Independence Declaration & Environment

- **`INDEPENDENT_HUMAN_REVIEW`:** `NOT_COMPLETED` *(no human reviewer assigned or recorded yet)*
- **Reviewer Name / Identifier:** _PENDING (must be a real person who did not implement Phases 18 L1 / 18B or conduct the same-agent reviews)_
- **Reviewer Role & Experience:** _PENDING (English proficiency / TOEIC background)_
- **Review Date:** _PENDING_
- **Browser & OS / Device:** _PENDING_
- **Available English TTS Voices & Selected Voice:** _PENDING_
- **Complete Learner-Facing Flow Tested:** `NO` (_PENDING_)
- **Prior Automated / Same-Agent Context Note:** Phases `6C.3.8.18A` and `6C.3.8.18C` were explicitly flagged `NOT_INDEPENDENT` and do **not** satisfy human independent review or owner approval.

## 2. Executive Summary & Coverage

| Metric | Status |
| :--- | :--- |
| Human reviewer independence | `NOT_COMPLETED` (not confirmed) |
| Passage coverage | `0/42` human-reviewed (`42` `NOT_TESTED`) |
| Question coverage | `0/86` human-reviewed (`86` `NOT_TESTED`) |
| Real-device Synthetic TTS coverage | `0/14` listened (`14` `NOT_TESTED_ON_DEVICE`) |
| Phase 18B corrections confirmed by human | `0/8` confirmed (`8` `NOT_TESTED`) |
| Complete learner journey | `NOT_TESTED` |
| Findings (`P0 / P1 / P2 / HOLD / NOT_TESTED`) | `0 / 0 / 0 / 0 / 142` *(42 passages + 86 questions + 14 TTS targets; human review not started)* |
| Final review recommendation | `REVIEW_INCOMPLETE` |
| Owner approval | `PENDING` |
| Listening release gate | `LOCKED` (`0 approved`, `0 verified`, `91 reserve`, `240 missing`, `6 archived-duplicate`) |
| Data / runtime / governance modifications | `NONE` |

## 3. Phase 18B Corrections — Human Confirmation Checklist (0/8)

| Finding | Target | Phase 18B Disposition | Human Confirmation | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-P1-01` | `part3-hotel-reservation` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P1-02` | `part3-hotel-reservation` / `listening:part3-hotel-reservation:2` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-01` | `part1-photocopier` | `NOT_APPLICABLE_TO_ATTRIBUTION_FIELD` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-02` | `part1-reception-plant` | `VERIFIED_NO_CHANGE` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-03` | `part2-sales-figures` / `listening:part2-sales-figures:1` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-04` | `part2-wrong-branch` / `listening:part2-wrong-branch:1` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-05` | `part3-business-trip` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |
| `F-P2-06` | `part3-client-presentation` / `listening:part3-client-presentation:3` | `RESOLVED` | [ ] Confirmed / [ ] Rejected | `NOT_TESTED` | |

## 4. Real-Device Synthetic TTS Validation Worksheet (0/14)

Use a real desktop or mobile browser with English Web Speech voices installed. Do **not** evaluate against official authentic studio recordings — this pilot uses disclosed Synthetic TTS.

| Passage ID | Part | Tokens to Check | Browser / OS | Voice & Locale | Result | Pronunciation Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `lr-part3-05` | Part 3 | $420 | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-05` | Part 4 | 8:00 A.M., 6:00 P.M., 9:00 A.M., 1:00 P.M., A.M, P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-07` | Part 4 | 5:15 P.M., P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-08` | Part 4 | $50 | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-09` | Part 4 | 3:00 P.M., P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-10` | Part 4 | 4:00 P.M., 555-0148, P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `lr-part4-11` | Part 4 | $300, 30 percent, workspaceoutlet.com | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `mega-part3-04` | Part 3 | 2:00 P.M., P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `mega-part4-01` | Part 4 | 3:45 P.M., P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `mega-part4-02` | Part 4 | 9:00 P.M., 7:00 A.M., 30 percent, P.M, A.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `mega-part4-03` | Part 4 | 11:30 A.M., 5:00 P.M., 555-0194, A.M, P.M | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `part3-budget-review` | Part 3 | twelve percent | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `part3-client-presentation` | Part 3 | — | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |
| `part3-interview-arrangement` | Part 3 | 2:30 p.m. | _pending_ | _pending_ | `NOT_TESTED_ON_DEVICE` | |

Checklist per passage:
1. Synthetic-audio disclosure visible.
2. Complete content plays cleanly with natural pauses.
3. Time, currency, percentage, phone-number, and URL tokens pronounced understandably.
4. Spoken text matches source transcript.
5. Replay, interruption, and retry recovery work without overlapping utterances.

## 5. Complete Learner Journey Worksheet (0/11)

- [ ] 1. Open Listening in an authorized isolated review fixture (do not bypass production gates or write to real learner history).
- [ ] 2. Select a pilot passage.
- [ ] 3. Confirm synthetic TTS disclosure is clearly visible.
- [ ] 4. Play and replay audio.
- [ ] 5. Answer questions (confirm no Part 2 pre-submit question leakage).
- [ ] 6. Submit exercise.
- [ ] 7. Verify calculated score.
- [ ] 8. Review correct answers and Vietnamese explanations.
- [ ] 9. Inspect bilingual transcripts (confirm 1-to-1 EN/VI pairing for Part 3).
- [ ] 10. Open a Practice-originated Review Bank item.
- [ ] 11. Restore original audio context inside Review Bank.

**Journey Result:** `NOT_TESTED`

## 6. 42-Passage Independent Human Review Outcomes (0/42)

| Passage ID | Part | Qs | Segs | Human Status | Reviewer Notes |
| :--- | :--- | ---: | ---: | :--- | :--- |
| `part1-meeting-documents` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-warehouse-box` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-technician-inspection` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-airport-suitcase` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-presentation-room` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-reception-plant` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-restaurant-setting` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part1-photocopier` | Part 1 | 1 | 4 | `NOT_TESTED` | |
| `part2-report-deadline` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-meeting-room` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-visitor-badge` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-invoice-approval` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-training-date` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-database-owner` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-printer-arrival` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-seat-preference` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-room-unavailable` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-workshop-copies` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-sales-figures` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part2-wrong-branch` | Part 2 | 1 | 1 | `NOT_TESTED` | |
| `part3-shipping-delay` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-business-trip` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-budget-review` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-interview-arrangement` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-software-upgrade` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-client-presentation` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-procurement-quotation` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-hotel-reservation` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-marketing-campaign` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `part3-elevator-maintenance` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `mega-part3-04` | Part 3 | 3 | 4 | `NOT_TESTED` | |
| `lr-part3-05` | Part 3 | 3 | 3 | `NOT_TESTED` | |
| `mega-part4-01` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `mega-part4-02` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `mega-part4-03` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `mega-part4-04` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-05` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-07` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-08` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-09` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-10` | Part 4 | 3 | 1 | `NOT_TESTED` | |
| `lr-part4-11` | Part 4 | 3 | 1 | `NOT_TESTED` | |

## 7. 86-Question Independent Human Review Outcomes (0/86)

| Question ID | Passage ID | Part | Key | Human Status | Reviewer Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `listening:part1-meeting-documents:1` | `part1-meeting-documents` | Part 1 | A (`0`) | `NOT_TESTED` | |
| `listening:part1-warehouse-box:1` | `part1-warehouse-box` | Part 1 | B (`1`) | `NOT_TESTED` | |
| `listening:part1-technician-inspection:1` | `part1-technician-inspection` | Part 1 | C (`2`) | `NOT_TESTED` | |
| `listening:part1-airport-suitcase:1` | `part1-airport-suitcase` | Part 1 | D (`3`) | `NOT_TESTED` | |
| `listening:part1-presentation-room:1` | `part1-presentation-room` | Part 1 | A (`0`) | `NOT_TESTED` | |
| `listening:part1-reception-plant:1` | `part1-reception-plant` | Part 1 | B (`1`) | `NOT_TESTED` | |
| `listening:part1-restaurant-setting:1` | `part1-restaurant-setting` | Part 1 | C (`2`) | `NOT_TESTED` | |
| `listening:part1-photocopier:1` | `part1-photocopier` | Part 1 | D (`3`) | `NOT_TESTED` | |
| `listening:part2-report-deadline:1` | `part2-report-deadline` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-meeting-room:1` | `part2-meeting-room` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-visitor-badge:1` | `part2-visitor-badge` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-invoice-approval:1` | `part2-invoice-approval` | Part 2 | B (`1`) | `NOT_TESTED` | |
| `listening:part2-training-date:1` | `part2-training-date` | Part 2 | C (`2`) | `NOT_TESTED` | |
| `listening:part2-database-owner:1` | `part2-database-owner` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-printer-arrival:1` | `part2-printer-arrival` | Part 2 | B (`1`) | `NOT_TESTED` | |
| `listening:part2-seat-preference:1` | `part2-seat-preference` | Part 2 | C (`2`) | `NOT_TESTED` | |
| `listening:part2-room-unavailable:1` | `part2-room-unavailable` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-workshop-copies:1` | `part2-workshop-copies` | Part 2 | B (`1`) | `NOT_TESTED` | |
| `listening:part2-sales-figures:1` | `part2-sales-figures` | Part 2 | A (`0`) | `NOT_TESTED` | |
| `listening:part2-wrong-branch:1` | `part2-wrong-branch` | Part 2 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-shipping-delay:1` | `part3-shipping-delay` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-shipping-delay:2` | `part3-shipping-delay` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-shipping-delay:3` | `part3-shipping-delay` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-business-trip:1` | `part3-business-trip` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-business-trip:2` | `part3-business-trip` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-business-trip:3` | `part3-business-trip` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-budget-review:1` | `part3-budget-review` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-budget-review:2` | `part3-budget-review` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-budget-review:3` | `part3-budget-review` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-interview-arrangement:1` | `part3-interview-arrangement` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-interview-arrangement:2` | `part3-interview-arrangement` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-interview-arrangement:3` | `part3-interview-arrangement` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-software-upgrade:1` | `part3-software-upgrade` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-software-upgrade:2` | `part3-software-upgrade` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-software-upgrade:3` | `part3-software-upgrade` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-client-presentation:1` | `part3-client-presentation` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-client-presentation:2` | `part3-client-presentation` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-client-presentation:3` | `part3-client-presentation` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-procurement-quotation:1` | `part3-procurement-quotation` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:part3-procurement-quotation:2` | `part3-procurement-quotation` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-procurement-quotation:3` | `part3-procurement-quotation` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-hotel-reservation:1` | `part3-hotel-reservation` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-hotel-reservation:2` | `part3-hotel-reservation` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-hotel-reservation:3` | `part3-hotel-reservation` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-marketing-campaign:1` | `part3-marketing-campaign` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-marketing-campaign:2` | `part3-marketing-campaign` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:part3-marketing-campaign:3` | `part3-marketing-campaign` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-elevator-maintenance:1` | `part3-elevator-maintenance` | Part 3 | B (`1`) | `NOT_TESTED` | |
| `listening:part3-elevator-maintenance:2` | `part3-elevator-maintenance` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:part3-elevator-maintenance:3` | `part3-elevator-maintenance` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:mega-part3-04:1` | `mega-part3-04` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:mega-part3-04:2` | `mega-part3-04` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:mega-part3-04:3` | `mega-part3-04` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part3-05:1` | `lr-part3-05` | Part 3 | C (`2`) | `NOT_TESTED` | |
| `listening:lr-part3-05:2` | `lr-part3-05` | Part 3 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part3-05:3` | `lr-part3-05` | Part 3 | D (`3`) | `NOT_TESTED` | |
| `listening:mega-part4-01:1` | `mega-part4-01` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:mega-part4-01:2` | `mega-part4-01` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:mega-part4-01:3` | `mega-part4-01` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:mega-part4-02:1` | `mega-part4-02` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:mega-part4-02:2` | `mega-part4-02` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:mega-part4-02:3` | `mega-part4-02` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:mega-part4-03:1` | `mega-part4-03` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:mega-part4-03:2` | `mega-part4-03` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:mega-part4-03:3` | `mega-part4-03` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:mega-part4-04:1` | `mega-part4-04` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:mega-part4-04:2` | `mega-part4-04` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:mega-part4-04:3` | `mega-part4-04` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part4-05:1` | `lr-part4-05` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:lr-part4-05:2` | `lr-part4-05` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:lr-part4-05:3` | `lr-part4-05` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:lr-part4-07:1` | `lr-part4-07` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:lr-part4-07:2` | `lr-part4-07` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:lr-part4-07:3` | `lr-part4-07` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part4-08:1` | `lr-part4-08` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:lr-part4-08:2` | `lr-part4-08` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part4-08:3` | `lr-part4-08` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:lr-part4-09:1` | `lr-part4-09` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:lr-part4-09:2` | `lr-part4-09` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:lr-part4-09:3` | `lr-part4-09` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part4-10:1` | `lr-part4-10` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:lr-part4-10:2` | `lr-part4-10` | Part 4 | C (`2`) | `NOT_TESTED` | |
| `listening:lr-part4-10:3` | `lr-part4-10` | Part 4 | A (`0`) | `NOT_TESTED` | |
| `listening:lr-part4-11:1` | `lr-part4-11` | Part 4 | D (`3`) | `NOT_TESTED` | |
| `listening:lr-part4-11:2` | `lr-part4-11` | Part 4 | B (`1`) | `NOT_TESTED` | |
| `listening:lr-part4-11:3` | `lr-part4-11` | Part 4 | A (`0`) | `NOT_TESTED` | |

## 8. Limitations

- This container session is an AI model (`models/gemini-helium`), not a real independent human reviewer.
- Headless container Chromium exposes `0` English Web Speech voices, so no audible playback testing occurred.
- No fake reviewer identity, device result, or human sign-off has been recorded.

## 9. Final Recommendation & Governance Protection

- **Final Review Recommendation:** `REVIEW_INCOMPLETE`
- **Owner Approval:** `PENDING`
- **Production Listening Release Gate:** `LOCKED` (`0 approved`, `0 verified`, `91 reserve`, `240 missing`, `6 archived-duplicate`)
- **Modifications to dataset, runtime, assets, manifest, `sw.js` `r27`, governance, learner data, SRS, Review Bank, Mock Test history, or prior reports:** `NONE`
- **Verified Unchanged Checksums (matching Phase 18B/18C):**
  - `data/listening/listening-library-2.96.8.json`: `1305063` B · SHA-1 `b1ee2b2e31b9c74c756b34da8363395c9a154648` · SHA-256 `615939202b43a7b1a8c89a171657fdae8f4c793f171810140ef28e57d379da24`
  - `data/manifest.json`: `158044` B · SHA-1 `90e793c2b9428a795f9ce92541e006f6622e764e` · SHA-256 `a0f422243d8f8f9db045c83b97d31ffa0787154f5d2425e576a8d093cb59cd8c`
  - `assets/listening/ATTRIBUTION.csv`: `7406` B · SHA-1 `a55713954c4fc55c8a4824bf1464576c24495640` · SHA-256 `994c7c2544ec570f3b87aff6c2f4eeab1a8f3fc6148d3235274ab8d3d9c2096a`
  - `sw.js`: `3080` B · SHA-1 `498bd3ef63374a70a80e142179997f895ad90453` · SHA-256 `5371d47bd4d0a2a0bc9d928dfa1b3946bd22e657e644165b8565ebadcc3ae615`
- **Git / CI / Pages / Release Status:** `PENDING` (no `.git` repository present in container)
