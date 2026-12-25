# PHASE 6C.2C — LISTENING OWNER REVIEW, EDITORIAL DECISIONS & REMEDIATION SCOPE LOCK

- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `main`
- **Verified Baseline HEAD (from 6C.2B reports):** `07a6208920b9219766366eb7d2e2902a4be94ec3`
- **Phase 6C.2A Implementation SHA:** `710f1a6af823d4c8db934493bd230d6fa12d3b49`
- **Candidate Backup SHA:** `120259d96773bca267c0f9e918e4c398a45f14ba` *(unchanged)*
- **Mode:** `STRICT READ-ONLY` (`sourceMutation: false`, `candidateModified: false`, no `npm run qa`, no auto-promotion)
- **Owner Decision Lock (Phase 6C.2C.1):** `DEC-01`–`DEC-09` are **`OWNER_CONFIRMED`** as of `2026-12-25` (source: explicit owner confirmation in this conversation). *Policy and remediation-scope authorization only — NOT blanket passage release approval; `0` passages promoted to `approved` or `verified`.*
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(sandbox has no `.git`; remote state not inferred)*

---

## 1. Baseline & Protected Asset Integrity

| Asset | Files | SHA-256 | Status |
|---|---:|---|---|
| `data/**` | 89 | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | UNCHANGED |
| `assets/listening/**` | 13 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | UNCHANGED |
| `data/listening/listening-library.json` | 1 | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | UNCHANGED |

**Runtime Listening Editorial Status (preserved unchanged):** `0 approved` / `0 verified` / `94 reserve-pending-independent-review` / `243 missing` / `0 other` (`337 passages / 710 questions / 562 segments`).

**Phase 6C.2B Report-Only Triage Baseline:** `47 CANDIDATE_FOR_INDEPENDENT_REVIEW` | `192 HOLD_NEEDS_EDITORIAL_FIX` | `4 QUARANTINE_DUPLICATE_OR_MALFORMED` | `0 INSUFFICIENT_EVIDENCE` (total `243`).

---

## 2. Decision Group A — 47 Candidate for Independent Review

> **Notice:** `READY_FOR_INDEPENDENT_REVIEW` is **NOT** `approved` or `verified`. Out of 243 missing passages, **223 passages outside the 20-passage pilot** have not undergone deep semantic review. Every core Part 3 (10) and Part 4 (8) candidate also carries a third-person **summary** `transcriptTranslation` (length ratio `0.44–0.63`), not a full line-by-line translation.

| Classification | Count | Summary |
|---|---:|---|
| `READY_FOR_INDEPENDENT_REVIEW` | **1** | `part2-wrong-branch` (passed deep pilot; backfill `q.id` prior to live promotion) |
| `REQUIRES_MINOR_PRE_REVIEW_FIX` | **22** | 10 core P3 + 8 core P4 (summary translations; P4 policy), 2 pilot P1 (easy distractors), `part2-contract-review` (len cue), `part2-proposal-selection` (ratio 0.68) |
| `REQUIRES_ADDITIONAL_EVIDENCE` | **24** | 21 non-pilot core P2 + `part2-visitor-badge` (CONTENT_VARIANT) + 2 non-pilot P1 (need deep semantic question/distractor reading) |
| **Total** | **47** | **92 questions** |

| # | Passage ID | Part | Qs | Pilot? | Classification | Remaining Issues | Evidence / Next Step |
|---:|---|---|---:|---|---|---|---|
| 1 | `part2-report-deadline` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 2 | `part2-meeting-room` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 3 | `part3-shipping-delay` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.61); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 4 | `part3-business-trip` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.63); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 5 | `part3-interview-schedule` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.48); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 6 | `part3-invoice-error` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.56); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 7 | `part3-facility-repair` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.54); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 8 | `part4-office-announcement` | Part 4 | 4 | yes | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.52); PART4_OVER_3_QS(mockEligibleFalse=1); HAS_CHOICE_ORDER_REVISION_METADATA | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 9 | `part4-conference-update` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.51); PART4_OVER_3_QS(mockEligibleFalse=1); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 10 | `part1-meeting-documents` | Part 1 | 1 | yes | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; PART1_EASY_UNRELATED_DISTRACTORS | Photo pixel match verified in pilot; backfill q.id and confirm whether easy/unrelated distractors are acceptable or should be hardened before independent review. |
| 11 | `part1-warehouse-box` | Part 1 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; PART1_EASY_UNRELATED_DISTRACTORS; NOT_IN_20_PASSAGE_DEEP_PILOT | Photo pixel match verified in 6C.2B, but full question/distractor semantic audit was outside the 20-passage pilot; complete semantic check, q.id backfill, and distractor policy check before independent review. |
| 12 | `part1-presentation-room` | Part 1 | 1 | yes | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; PART1_EASY_UNRELATED_DISTRACTORS | Photo pixel match verified in pilot; backfill q.id and confirm whether easy/unrelated distractors are acceptable or should be hardened before independent review. |
| 13 | `part1-restaurant-setting` | Part 1 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; PART1_EASY_UNRELATED_DISTRACTORS; NOT_IN_20_PASSAGE_DEEP_PILOT | Photo pixel match verified in 6C.2B, but full question/distractor semantic audit was outside the 20-passage pilot; complete semantic check, q.id backfill, and distractor policy check before independent review. |
| 14 | `part2-visitor-badge` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; DUP_FLAG:CONTENT_VARIANT; NOT_IN_20_PASSAGE_DEEP_PILOT | Outside 20-passage pilot and flagged CONTENT_VARIANT vs lr-part2-10 (sim=0.556); confirm distinct learning value, complete semantic audit, and backfill q.id. |
| 15 | `part2-invoice-approval` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 16 | `part2-training-date` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 17 | `part2-database-owner` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 18 | `part2-printer-arrival` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 19 | `part2-seat-preference` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 20 | `part2-room-unavailable` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 21 | `part2-workshop-copies` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 22 | `part2-sales-figures` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 23 | `part2-wrong-branch` | Part 2 | 1 | yes | `READY_FOR_INDEPENDENT_REVIEW` | MISSING_QUESTION_ID | Submit directly to second-person independent review; backfill deterministic q.id before promoting to approved/verified. |
| 24 | `part2-business-trip` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 25 | `part2-proposal-selection` | Part 2 | 1 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SHORT_TRANSLATION_CHECK(ratio=0.68); NOT_IN_20_PASSAGE_DEEP_PILOT | Confirm concise translation completeness, complete semantic reading (outside pilot), and backfill q.id prior to independent review. |
| 26 | `part2-airport-taxi` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 27 | `part2-product-demo` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 28 | `part2-access-code` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 29 | `part2-inspection-duration` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 30 | `part2-missing-payment` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 31 | `part2-cafeteria-notice` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 32 | `part2-contract-review` | Part 2 | 1 | yes | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; CHOICE_LENGTH_CUE | Deep pilot passed pedagogy; optionally tighten choice-length balance on correct answer and backfill q.id before independent review. |
| 33 | `part2-registration-extension` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 34 | `part2-first-shuttle` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 35 | `part2-website-update` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 36 | `part2-supplier-samples` | Part 2 | 1 | no | `REQUIRES_ADDITIONAL_EVIDENCE` | MISSING_QUESTION_ID; NOT_IN_20_PASSAGE_DEEP_PILOT | Structurally clean (generic stem, VI translation, balanced batch A/B/C), but outside the 20-passage deep pilot; complete semantic/answer verification and q.id backfill before independent review. |
| 37 | `part3-client-presentation` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.46); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 38 | `part3-procurement-quotation` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.47); HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 39 | `part3-hotel-reservation` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.44); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 40 | `part3-marketing-campaign` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.5); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 41 | `part3-elevator-maintenance` | Part 3 | 3 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.49); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full turn-by-turn Vietnamese translation, backfill q.id, then send to independent review. |
| 42 | `part4-quarterly-town-hall` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.55); PART4_OVER_3_QS(mockEligibleFalse=1); CHOICE_LENGTH_CUE; HAS_CHOICE_ORDER_REVISION_METADATA; NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 43 | `part4-customer-voicemail` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.47); PART4_OVER_3_QS(mockEligibleFalse=1); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 44 | `part4-warehouse-safety-briefing` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.5); PART4_OVER_3_QS(mockEligibleFalse=1); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 45 | `part4-training-registration` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.47); PART4_OVER_3_QS(mockEligibleFalse=1); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 46 | `part4-travel-service-update` | Part 4 | 4 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.48); PART4_OVER_3_QS(mockEligibleFalse=1); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |
| 47 | `part4-quarterly-inventory-report` | Part 4 | 5 | no | `REQUIRES_MINOR_PRE_REVIEW_FIX` | MISSING_QUESTION_ID; SUMMARY_TRANSCRIPT_TRANSLATION(ratio=0.51); PART4_OVER_3_QS(mockEligibleFalse=2); NOT_IN_20_PASSAGE_DEEP_PILOT | Expand summary translation to full Vietnamese translation, lock Part 4 4–5 Q Practice policy, backfill q.id, tighten choice length cue if present, then send to independent review. |

---

## 3. Decision Group B — 192 HOLD (10 Defect Families)

Overlapping defect families across all **192** `HOLD_NEEDS_EDITORIAL_FIX` passages:

| Family | Name | Severity | Passages | Extra Count | Runtime / Schema Dependency |
|---|---|---|---:|---|---|
| `DF-01` | Generic placeholder explanations (plus separate terse/quoted tracking) | **P1** | **58** | 174 qs | None on schema shape; improves post-submit explanation box in content.js:915 and Review Bank explanation field. |
| `DF-02` | English-only or placeholder transcriptTranslation | **P1** | **44** | englishOnlyLrPart2: 39, placeholderCorePart3And4: 5 | None; feeds post-submit transcript toggle (content.js:890) via pairTranscriptTranslations(). |
| `DF-03` | Part 2 stem prints spoken question AND translation appends answer spoiler | **P1** | **30** | — | CRITICAL: Preserves authentic TOEIC Part 2 listening test validity (learners must listen, not read the stem). No code change needed; update review fingerprint awareness before live promotion. |
| `DF-04` | Part 3 embedded M:/W: turns inside a single segment | **P1** | **31** | — | Directly improves TTS multi-voice playback (buildListeningAudioParts) and transcript turn rendering. Re-check pairTranscriptTranslations() line-count alignment when editing. |
| `DF-05` | AnswerIndex bias & answer-correctness verification risk | **P2** | **183** | P3/4 same-idx: 81, P2 idx0: 76 | Re-ordering choices shifts raw answerIndex; any in-flight Listening/Mock session uses stored permutations (p2Perms) and raw answerIndex — MUST be done while releaseEligible === 0 (before promotion). |
| `DF-06` | Missing explicit question.id | **P2** | **192** | 414 qs | HIGH (verified in assets/js/modules/review-bank.js:40-41): questionReviewKey("listening", pid, qi, q) switches from listening:${pid}:q${idx} to listening:${pid}:${qid} once q.id is present! Safe to backfill while releaseEligible === 0; if any legacy pre-6C.2A records exist, review-bank migration note is required (migrateGrammarReviewBank only handles Grammar). |
| `DF-07` | Prompt-only legacy question schema | **P2** | **124** | 274 qs | Runtime already supports both via getListeningQuestionText(q) = q?.question ?? q?.prompt ?? "" (LIS-01). Normalization cleans data schema and simplifies future editorial tooling. |
| `DF-08` | Weak, easy, or unrelated distractors | **P2** | **5** | — | Rewriting choice text changes questionFingerprint() in review-bank.js:18-23; safe before promotion. |
| `DF-09` | Generic or inaccurate titles/metadata | **P3** | **31** | genericPartXPrefixTitles: 27, part1TitleOrAltMismatches: 4 | Note content.js:882/885 already hides Part 1 titles until confirmed/done; Part 2/3/4 titles appear in dropdown & cards. |
| `DF-10` | Missing or incomplete (summary/truncated) Vietnamese transcriptTranslation | **P2** | **96** | — | Improves post-submit transcript display in content.js:890. |

### DF-01: Generic placeholder explanations (plus separate terse/quoted tracking) (`58` passages, **P1**)
- **Root Cause:** Batch-imported lr-part3-51..81 (31 passages, 93 qs) wrote "Theo nội dung hội thoại." and lr-part4-41..67 (27 passages, 81 qs) wrote "Theo nội dung bài nói."; mega-*/lr-part2-550-*/lr-part4-550-* used terse fragments.
- **Proposed Fix:** Author evidence-grounded Vietnamese explanations citing the exact transcript cue and why key distractors fail. Do NOT overwrite with auto-templated boilerplate.
- **Answer Verification:** Verify keyed answer against actual transcript text BEFORE writing each explanation; re-verify choice letter matches updated answerIndex after Workstream G.
- **Exit Criteria:** 0 placeholder explanations; every explanation cites transcript evidence and remains letter-consistent after any choice reordering.
- **Supplementary Terse/Quoted Non-Placeholder (69):** `mega-part3-02`, `mega-part3-03`, `mega-part3-04`, `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `mega-part4-04`, `lr-part3-05`, `lr-part3-06`, `lr-part3-07`, `lr-part4-05`, `lr-part3-08`, `lr-part3-09`, `lr-part4-07`, `lr-part4-08`, `lr-part2-18`, `lr-part2-20`, `lr-part3-10`, `lr-part3-11`, `lr-part3-12`, `lr-part3-13`, `lr-part3-14`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `lr-part4-12`, `lr-part4-13`, `lr-part4-14`, `lr-part4-15`, `lr-part2-26`, `lr-part2-28`, `lr-part2-31`, `lr-part2-32`, `lr-part2-35`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-45`, `lr-part2-46`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-55`, `lr-part2-56`, `lr-part2-59`, `lr-part2-62`, `lr-part2-63`, `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-09`, `lr-part2-550-12`, `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`, `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`
- **IDs (58):** `lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part4-41`, `lr-part4-42`, `lr-part4-43`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-58`, `lr-part4-59`, `lr-part4-60`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`

### DF-02: English-only or placeholder transcriptTranslation (`44` passages, **P1**)
- **Root Cause:** 39 held lr-part2-* prompt-only records (plus 1 quarantined: lr-part2-50 = 40 total) copied the English question verbatim into transcriptTranslation; 5 core Part 3/4 records used generic boilerplate "Hội thoại/thông báo tiếng Anh trong bối cảnh công việc.".
- **Proposed Fix:** Replace all 39 English-only translations with natural Vietnamese (without appending the answer) and all 5 placeholder translations with complete turn-by-turn/sentence-by-sentence Vietnamese translations.
- **Answer Verification:** Confirm translated question/dialogue preserves exact negation, numbers, times, and speakers from English segments.
- **Exit Criteria:** 100% Vietnamese translation present, no English-only copy, no boilerplate placeholder, no answer spoiler.
- **IDs (44):** `part3-budget-review`, `part3-interview-arrangement`, `part3-software-upgrade`, `part4-safety-announcement`, `part4-product-launch`, `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`, `lr-part2-56`, `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`

### DF-03: Part 2 stem prints spoken question AND translation appends answer spoiler (`30` passages, **P1**)
- **Root Cause:** 4 mega-part2-* and 26 lr-part2-* records populated q.question with the exact spoken question AND appended "? - [correct answer]" in transcriptTranslation.
- **Proposed Fix:** Replace q.question with standard generic Part 2 instruction ("Choose the most appropriate response.") and strip the " - [answer]" suffix from transcriptTranslation.
- **Answer Verification:** Verify stripped Vietnamese question matches the spoken English segment and the remaining choices have exactly one valid conversational response.
- **Exit Criteria:** 0 Part 2 passages expose the spoken question in question/prompt; 0 Part 2 translations leak the answer.
- **IDs (30):** `mega-part2-01`, `mega-part2-02`, `mega-part2-03`, `mega-part2-04`, `lr-part2-05`, `lr-part2-06`, `lr-part2-07`, `lr-part2-08`, `lr-part2-09`, `lr-part2-10`, `lr-part2-11`, `lr-part2-12`, `lr-part2-13`, `lr-part2-14`, `lr-part2-15`, `lr-part2-16`, `lr-part2-17`, `lr-part2-18`, `lr-part2-19`, `lr-part2-20`, `lr-part2-21`, `lr-part2-22`, `lr-part2-23`, `lr-part2-24`, `lr-part2-25`, `lr-part2-26`, `lr-part2-27`, `lr-part2-28`, `lr-part2-29`, `lr-part2-30`

### DF-04: Part 3 embedded M:/W: turns inside a single segment (`31` passages, **P1**)
- **Root Cause:** lr-part3-51..81 packed full multi-turn conversations into 1 segment with speaker="Dialogue" and inline "M:" / "W:" prefixes (all 31 previously verified cleanly splittable).
- **Proposed Fix:** Split each single segment into separate Man/Woman segments preserving exact spoken words and assigning distinct voices for TTS alternation.
- **Answer Verification:** Concatenate normalized split segment texts and assert 100% exact word match with pre-split text; verify speaker labels match question pronouns ("the man"/"the woman").
- **Exit Criteria:** All 31 passages have >= 2 alternating Man/Woman segments, 0 embedded M:/W: prefixes, and aligned Vietnamese translation lines.
- **IDs (31):** `lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`

### DF-05: AnswerIndex bias & answer-correctness verification risk (`183` passages, **P2**)
- **Root Cause:** Systematic positional generation bias across mega-*, lr-*, and lr-*-550-* batches (e.g., 100% A in lr-part2-*/mega-part2-*, 81/128 held P3/P4 passages with identical answerIndex across all 3 Qs — 82 including quarantined lr-part4-550-04).
- **Proposed Fix:** After content & explanation verification (Workstreams E & F), deterministically rebalance choice order (recording choiceOrderRevision), updating answerIndex and any letter references in explanation. Note Part 2 already shuffles at runtime via p2Perms (content.js:844), so raw data rebalancing primarily benefits Part 3/4 and data hygiene.
- **Answer Verification:** Assert choices[newAnswerIndex] === oldChoices[oldAnswerIndex] byte-for-byte for every single reordered question, and verify explanation text references the new option letter if letters appear.
- **Exit Criteria:** Batch-level A/B/C(/D) distribution balanced (no batch 100% single-index, minimal all-identical P3/P4 passages) and 100% answer-text preservation verified.
- **IDs (183):** `mega-part2-01`, `mega-part2-02`, `mega-part2-03`, `mega-part2-04`, `mega-part3-01`, `mega-part3-02`, `mega-part3-03`, `mega-part3-04`, `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `mega-part4-04`, `lr-part2-05`, `lr-part2-06`, `lr-part2-07`, `lr-part2-08`, `lr-part2-09`, `lr-part3-05`, `lr-part3-06`, `lr-part3-07`, `lr-part4-05`, `lr-part4-06`, `lr-part2-10`, `lr-part2-11`, `lr-part2-12`, `lr-part3-08`, `lr-part3-09`, `lr-part4-07`, `lr-part4-08`, `lr-part2-13`, `lr-part2-14`, `lr-part2-15`, `lr-part2-16`, `lr-part2-17`, `lr-part2-18`, `lr-part2-19`, `lr-part2-20`, `lr-part2-21`, `lr-part2-22`, `lr-part3-10`, `lr-part3-11`, `lr-part3-12`, `lr-part3-13`, `lr-part3-14`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `lr-part4-12`, `lr-part4-13`, `lr-part4-14`, `lr-part4-15`, `lr-part2-23`, `lr-part2-24`, `lr-part2-25`, `lr-part2-26`, `lr-part2-27`, `lr-part2-28`, `lr-part2-29`, `lr-part2-30`, `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part4-41`, `lr-part4-42`, `lr-part4-43`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`, `lr-part2-56`, `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-58`, `lr-part4-59`, `lr-part4-60`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`, `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-05`, `lr-part2-550-06`, `lr-part2-550-07`, `lr-part2-550-08`, `lr-part2-550-09`, `lr-part2-550-11`, `lr-part2-550-12`, `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`, `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`

### DF-06: Missing explicit question.id (`192` passages, **P2**)
- **Root Cause:** 512/512 missing-passage questions (664/710 across the full 337-passage library; only 46 reserve questions have q.id) were authored without explicit question IDs.
- **Proposed Fix:** Assign deterministic stable IDs following existing convention listening:<passageId>:<1-based-index> (matching batch025-part2-*:1).
- **Answer Verification:** Assert 100% uniqueness across all 710 questions, deterministic 1:1 mapping from (passageId, qi) -> q.id, and zero changes to question content.
- **Exit Criteria:** 0 missing q.id across promoted passages; uniqueness test passes; Mock Test key compatibility (`L:${it.id}:${qi}` in learn.js:2013) verified.
- **IDs (192):** `part3-budget-review`, `part3-interview-arrangement`, `part3-software-upgrade`, `part4-safety-announcement`, `part4-product-launch`, `part1-technician-inspection`, `part1-airport-suitcase`, `part1-reception-plant`, `part1-photocopier`, `mega-part2-01`, `mega-part2-02`, `mega-part2-03`, `mega-part2-04`, `mega-part3-01`, `mega-part3-02`, `mega-part3-03`, `mega-part3-04`, `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `mega-part4-04`, `lr-part2-05`, `lr-part2-06`, `lr-part2-07`, `lr-part2-08`, `lr-part2-09`, `lr-part3-05`, `lr-part3-06`, `lr-part3-07`, `lr-part4-05`, `lr-part4-06`, `lr-part2-10`, `lr-part2-11`, `lr-part2-12`, `lr-part3-08`, `lr-part3-09`, `lr-part4-07`, `lr-part4-08`, `lr-part2-13`, `lr-part2-14`, `lr-part2-15`, `lr-part2-16`, `lr-part2-17`, `lr-part2-18`, `lr-part2-19`, `lr-part2-20`, `lr-part2-21`, `lr-part2-22`, `lr-part3-10`, `lr-part3-11`, `lr-part3-12`, `lr-part3-13`, `lr-part3-14`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `lr-part4-12`, `lr-part4-13`, `lr-part4-14`, `lr-part4-15`, `lr-part2-23`, `lr-part2-24`, `lr-part2-25`, `lr-part2-26`, `lr-part2-27`, `lr-part2-28`, `lr-part2-29`, `lr-part2-30`, `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part4-41`, `lr-part4-42`, `lr-part4-43`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`, `lr-part2-56`, `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-58`, `lr-part4-59`, `lr-part4-60`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`, `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-05`, `lr-part2-550-06`, `lr-part2-550-07`, `lr-part2-550-08`, `lr-part2-550-09`, `lr-part2-550-11`, `lr-part2-550-12`, `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`, `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`

### DF-07: Prompt-only legacy question schema (`124` passages, **P2**)
- **Root Cause:** Legacy batches (lr-part2-31..70, lr-part3-51..81, lr-part4-41..67, lr-*-550-*) stored stem in q.prompt instead of q.question (280 prompt-only questions total across 243 missing: 274 in HOLD + 6 in 4 QUARANTINE passages).
- **Proposed Fix:** Normalize q.prompt -> q.question consistently (and keep runtime getListeningQuestionText() fallback in shared.js:445 untouched for backwards compatibility).
- **Answer Verification:** Assert getListeningQuestionText(after) === getListeningQuestionText(before) for every non-Part-2-stem-leak question.
- **Exit Criteria:** All remediated passages use canonical q.question field; getListeningQuestionText() fallback remains intact.
- **IDs (124):** `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part3-51`, `lr-part3-52`, `lr-part3-53`, `lr-part3-54`, `lr-part3-55`, `lr-part3-56`, `lr-part3-57`, `lr-part4-41`, `lr-part4-42`, `lr-part4-43`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`, `lr-part3-58`, `lr-part3-59`, `lr-part3-60`, `lr-part3-61`, `lr-part3-62`, `lr-part3-63`, `lr-part3-64`, `lr-part3-65`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`, `lr-part2-56`, `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part3-66`, `lr-part3-67`, `lr-part3-68`, `lr-part3-69`, `lr-part3-70`, `lr-part3-71`, `lr-part3-72`, `lr-part3-73`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-58`, `lr-part4-59`, `lr-part4-60`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`, `lr-part3-74`, `lr-part3-75`, `lr-part3-76`, `lr-part3-77`, `lr-part3-78`, `lr-part3-79`, `lr-part3-80`, `lr-part3-81`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`, `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-05`, `lr-part2-550-06`, `lr-part2-550-07`, `lr-part2-550-08`, `lr-part2-550-09`, `lr-part2-550-11`, `lr-part2-550-12`, `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`, `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`

### DF-08: Weak, easy, or unrelated distractors (`5` passages, **P2**)
- **Root Cause:** Early Part 1 authoring prioritized clearly-absent scenes (e.g., waiter/stacked chairs) over subtle visual traps; some Part 4 Qs (e.g., lr-part4-42 Q3) used obviously unrelated roles.
- **Proposed Fix:** Establish owner distractor-difficulty bar first (keep easy items for A2–B1 warm-up vs upgrade to subtle TOEIC traps); rewrite distractors only after policy approval.
- **Answer Verification:** Verify new distractors are unambiguously FALSE against the photo/transcript (zero accidental double-correct answers!).
- **Exit Criteria:** Independent human reviewer confirms exactly one best answer and plausible same-type distractors.
- **Scope Note:** Only confirmed via pixel/pilot review on 4 HOLD Part 1 passages + lr-part4-42 Q3; remaining ~187 non-pilot HOLD passages have NOT yet undergone deep distractor-plausibility human reading.
- **IDs (5):** `part1-technician-inspection`, `part1-airport-suitcase`, `part1-reception-plant`, `part1-photocopier`, `lr-part4-42`

### DF-09: Generic or inaccurate titles/metadata (`31` passages, **P3**)
- **Root Cause:** Batch 550 used template titles ("Part 2: Office Question", "Part 3: ...", "Part 4: ...") and 4 Part 1 items carry inaccurate/over-claimed titles (e.g., "Collecting printed documents" on photocopier photo).
- **Proposed Fix:** Replace generic titles with descriptive topic titles (without leaking Part 1/2 answers when shown) and fix the 4 Part 1 titles/alts per Group F.
- **Answer Verification:** Confirm new titles do not spoil the answer for Part 1/2 items.
- **Exit Criteria:** No misleading Part 1 title; no bare "Part X: ... Question" boilerplate titles.
- **IDs (31):** `part1-technician-inspection`, `part1-airport-suitcase`, `part1-reception-plant`, `part1-photocopier`, `lr-part2-550-02`, `lr-part2-550-03`, `lr-part2-550-04`, `lr-part2-550-05`, `lr-part2-550-06`, `lr-part2-550-07`, `lr-part2-550-08`, `lr-part2-550-09`, `lr-part2-550-11`, `lr-part2-550-12`, `lr-part3-550-01`, `lr-part3-550-02`, `lr-part3-550-03`, `lr-part3-550-04`, `lr-part3-550-05`, `lr-part3-550-06`, `lr-part3-550-07`, `lr-part3-550-08`, `lr-part3-550-09`, `lr-part3-550-10`, `lr-part4-550-01`, `lr-part4-550-02`, `lr-part4-550-03`, `lr-part4-550-05`, `lr-part4-550-06`, `lr-part4-550-07`, `lr-part4-550-08`

### DF-10: Missing or incomplete (summary/truncated) Vietnamese transcriptTranslation (`96` passages, **P2**)
- **Root Cause:** Zero records are completely blank, but 44 HOLD items are EN-only/placeholder and 52 HOLD Part 2/3/4 items have Vietnamese text shorter than 0.75x English length (many omit final sentences or summarize in third person).
- **Proposed Fix:** Complete sentence-by-sentence/turn-by-turn Vietnamese translations aligned with segments (especially for Part 3/4 where pairTranscriptTranslations() maps segments to lines).
- **Answer Verification:** Check every number, date, time, location, and speaker action from the English transcript appears accurately in Vietnamese.
- **Exit Criteria:** No blank, English-only, placeholder, or detail-omitting summary translations remain.
- **IDs (96):** `part3-budget-review`, `part3-interview-arrangement`, `part3-software-upgrade`, `part4-safety-announcement`, `part4-product-launch`, `mega-part3-04`, `lr-part3-05`, `lr-part3-06`, `lr-part3-07`, `lr-part4-05`, `lr-part4-06`, `lr-part3-08`, `lr-part3-09`, `lr-part4-07`, `lr-part4-08`, `lr-part3-10`, `lr-part3-11`, `lr-part3-13`, `lr-part3-14`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `lr-part4-12`, `lr-part4-13`, `lr-part4-14`, `lr-part4-15`, `lr-part2-31`, `lr-part2-32`, `lr-part2-33`, `lr-part2-34`, `lr-part2-35`, `lr-part2-36`, `lr-part2-37`, `lr-part2-38`, `lr-part2-39`, `lr-part2-40`, `lr-part3-53`, `lr-part3-54`, `lr-part4-42`, `lr-part4-44`, `lr-part4-45`, `lr-part4-46`, `lr-part2-41`, `lr-part2-42`, `lr-part2-43`, `lr-part2-44`, `lr-part2-45`, `lr-part2-46`, `lr-part2-47`, `lr-part2-48`, `lr-part2-49`, `lr-part3-58`, `lr-part4-47`, `lr-part4-48`, `lr-part4-49`, `lr-part4-50`, `lr-part4-51`, `lr-part4-52`, `lr-part4-53`, `lr-part2-51`, `lr-part2-52`, `lr-part2-53`, `lr-part2-54`, `lr-part2-55`, `lr-part2-56`, `lr-part2-57`, `lr-part2-58`, `lr-part2-59`, `lr-part2-60`, `lr-part4-54`, `lr-part4-55`, `lr-part4-56`, `lr-part4-57`, `lr-part4-59`, `lr-part2-61`, `lr-part2-62`, `lr-part2-63`, `lr-part2-64`, `lr-part2-65`, `lr-part2-66`, `lr-part2-67`, `lr-part2-68`, `lr-part2-69`, `lr-part2-70`, `lr-part3-74`, `lr-part3-75`, `lr-part4-61`, `lr-part4-62`, `lr-part4-63`, `lr-part4-64`, `lr-part4-65`, `lr-part4-66`, `lr-part4-67`, `lr-part2-550-02`, `lr-part2-550-07`, `lr-part4-550-03`

---

## 4. Decision Group C — 4 Quarantine Passages

### `lr-part2-50` (Part 2 · Partner: `lr-part2-22` · Jaccard `0.714`)
- **Current Status:** `missing` *(unchanged)* | **Initial Triage:** `QUARANTINE_DUPLICATE_OR_MALFORMED`
- **Risk if Used As-Is:** HIGH if unmodified: raw English transcriptTranslation, title prints the full spoken question, Answer-A batch skew, brief explanation, missing q.id.
- **Phase 6C.2C Reassessment:** IMPORTANT CORRECTION/NUANCE: Side-by-side comparison shows lr-part2-22 asks a Yes/No capability question ("Can reception validate my parking ticket?" -> "Yes, just show your visitor badge.") while lr-part2-50 asks a Wh-location question ("Where can I validate my parking ticket?" -> "At the reception desk in the lobby."). These test DIFFERENT Part 2 listening skills — it is NOT a pure redundant clone.
- **Recommendation (`REQUIRES_OWNER_CHOICE_HOLD_TO_FIX_OR_QUARANTINE`):** Option 1 (Preferred for pedagogy): Reclassify to HOLD, fix EN-only translation, title leak, explanation, prompt->question, answerIndex skew, and keep alongside lr-part2-22. Option 2 (Strict hygiene): Quarantine as topic-overlap near-duplicate.
- **History Preservation:** Do NOT delete record or ID. If quarantined, mark editorialStatus="quarantined-near-duplicate" (only in Phase 6C.3 after owner approval) and record supersededBy/relatedId in metadata report.
- **Owner Decision (`DEC-03` · `OWNER_CONFIRMED` · `2026-12-25`):** **KEEP BOTH** `lr-part2-22` and `lr-part2-50`; reclassify `lr-part2-50` from `QUARANTINE` to `HOLD` (fix EN-only translation, title/stem leak, `answerIndex` bias, and explanation).

### `lr-part2-550-01` (Part 2 · Partner: `mega-part2-01` · Jaccard `0.778`)
- **Current Status:** `missing` *(unchanged)* | **Initial Triage:** `QUARANTINE_DUPLICATE_OR_MALFORMED`
- **Risk if Used As-Is:** True semantic near-duplicate of mega-part2-01 (both ask "Where is the quarterly budget review/meeting being held?", both answer "In Conference Room B...", both share the exact distractor "Yes, the budget was approved."). Weak generic title, terse explanation, Answer-A skew.
- **Phase 6C.2C Reassessment:** Confirmed TRUE SEMANTIC NEAR-DUPLICATE. Note: mega-part2-01 is cleaner overall (better title/distractor/explanation) but needs its printed stem & spoiler stripped.
- **Recommendation (`RECOMMEND_QUARANTINE_KEEP_PARTNER`):** Quarantine lr-part2-550-01 and keep/remediate mega-part2-01 (strip stem leak, spoiler translation, rebalance answerIndex).
- **History Preservation:** Retain record in archive/non-eligible status without deleting ID; log duplicateOf="mega-part2-01" in remediation changelog.
- **Owner Decision (`DEC-02` · `OWNER_CONFIRMED` · `2026-12-25`):** **QUARANTINE** `lr-part2-550-01` (retain ID/history); **KEEP** `mega-part2-01`.

### `lr-part2-550-10` (Part 2 · Partner: `lr-part2-56` · Jaccard `0.778`)
- **Current Status:** `missing` *(unchanged)* | **Initial Triage:** `QUARANTINE_DUPLICATE_OR_MALFORMED`
- **Risk if Used As-Is:** True semantic near-duplicate of lr-part2-56 ("How many copies of the brochure/handout should I print?"), both test identical quantity-response skill at Answer A with terse explanation and generic title.
- **Phase 6C.2C Reassessment:** Confirmed TRUE SEMANTIC NEAR-DUPLICATE. Trade-off note: lr-part2-550-10 already has Vietnamese translation and clean non-leaking title ("Part 2: Marketing Question"), whereas lr-part2-56 has untranslated English translation and a truncated question-leaking title! Owner may prefer keeping EITHER one after remediation (keeping lr-part2-56 requires fixing its EN-only translation; keeping lr-part2-550-10 requires expanding its explanation).
- **Recommendation (`RECOMMEND_QUARANTINE_ONE_OF_PAIR`):** Quarantine lr-part2-550-10 (consistent with 6C.2B) AND remediate lr-part2-56, OR swap if owner prefers keeping the already-translated lr-part2-550-10 record.
- **History Preservation:** Retain both IDs; never delete; record duplicateOf pointer in remediation changelog.
- **Owner Decision (`DEC-02` · `OWNER_CONFIRMED` · `2026-12-25`):** **KEEP** `lr-part2-550-10` (owner selected the already-translated record) and **QUARANTINE** `lr-part2-56` (retain ID/history).

### `lr-part4-550-04` (Part 4 · Partner: `mega-part4-02` · Jaccard `0.667`)
- **Current Status:** `missing` *(unchanged)* | **Initial Triage:** `QUARANTINE_DUPLICATE_OR_MALFORMED`
- **Risk if Used As-Is:** True semantic near-duplicate of mega-part4-02 (store closing in 15 min, bakery % off, reopen 7:00 A.M.). Worse quality: truncates final sentence in Vietnamese translation, uses quoted-fragment explanations, B/B/B skew, generic title, prompt-only schema.
- **Phase 6C.2C Reassessment:** Confirmed TRUE SEMANTIC NEAR-DUPLICATE; mega-part4-02 is strictly stronger (includes 8:45/9:15 time traps, full Vietnamese translation, canonical question field).
- **Recommendation (`RECOMMEND_QUARANTINE_KEEP_PARTNER`):** Quarantine lr-part4-550-04; keep & remediate mega-part4-02 (expand explanations, rebalance answerIndex, add q.id).
- **History Preservation:** Retain record & ID with non-eligible status; log duplicateOf="mega-part4-02" in changelog.
- **Owner Decision (`DEC-02` · `OWNER_CONFIRMED` · `2026-12-25`):** **QUARANTINE** `lr-part4-550-04` (retain ID/history); **KEEP** `mega-part4-02`.

---

## 5. Decision Group D — Duplicate & Near-Duplicate Policy (All 337 Passages)

- **Duplicate Passage IDs:** `0`

### D1. Two `EXACT_DUPLICATE` Pairs (both in `reserve-pending-independent-review`)

- **DUP-EXACT-01:** `batch025-part2-client-appointment` (v1) ↔ `batch025-part2-client-appointment-v2` (v2) — **Evidence sufficient to quarantine v1:** `true`
  - *v1 defect:* Malformed comprehension-style choices ["On Wednesday morning","On Thursday afternoon","After the monthly review"] for a Yes/No request "Could we move the client appointment to Thursday afternoon?". Not valid TOEIC Part 2 conversational responses.
  - *v2 value:* Proper conversational responses ["The client called this morning.","Let me check the consultant’s calendar first.","It was held in Conference Room B."], explicit q.id, full multi-option explanation.
  - *Recommendation:* Quarantine/retire v1 (non-eligible editorialStatus, keep ID); keep v2 in reserve-pending-independent-review pending independent review.
  - *History:* Keep v1 object & ID (listening:batch025-part2-client-appointment:1) in JSON so history/traceability remains reversible.
  - *Owner Decision (`DEC-01` · `OWNER_CONFIRMED` · `2026-12-25`):* Quarantine `batch025-part2-client-appointment`; keep `batch025-part2-client-appointment-v2` in reserve; no physical deletion (`physicalDeletionAuthorized: false`).
- **DUP-EXACT-02:** `batch025-part2-equipment-status` (v1) ↔ `batch025-part2-equipment-status-v2` (v2) — **Evidence sufficient to quarantine v1:** `true`
  - *v1 defect:* Malformed noun-clause meta-choices ["Whether the replacement printer has arrived","Who approved the purchase","Why the meeting was canceled"] for "Has the replacement printer arrived at the branch yet?".
  - *v2 value:* Proper conversational responses ["Yes, it was delivered earlier this morning.","We ordered extra ink cartridges too.","The branch manager is reviewing the purchase request."], explicit q.id, detailed distractor analysis.
  - *Recommendation:* Quarantine/retire v1; keep v2 in reserve-pending-independent-review pending independent review.
  - *History:* Keep v1 object & ID (listening:batch025-part2-equipment-status:1) in JSON with pointer to v2.
  - *Owner Decision (`DEC-01` · `OWNER_CONFIRMED` · `2026-12-25`):* Quarantine `batch025-part2-equipment-status`; keep `batch025-part2-equipment-status-v2` in reserve; no physical deletion (`physicalDeletionAuthorized: false`).

### D2. Five `NEAR_DUPLICATE` Pairs (`Jaccard >= 0.65`)

| Pair ID | A ↔ B | Status | Sim | Learning Value | Recommendation | Detail |
|---|---|---|---:|---|---|---|
| DUP-NEAR-01 | `part2-visitor-parking` ↔ `batch027-part2-parking-access` | reserve-pending-independent-review / reserve-pending-independent-review | 0.75 | LOW (same Wh-word, same noun/context, same expected response type). | `OWNER_CONFIRMED (DEC-02)` | **Keep `batch027-part2-parking-access`; quarantine `part2-visitor-parking`** (preserve ID/history). |
| DUP-NEAR-02 | `mega-part2-01` ↔ `lr-part2-550-01` | missing / missing | 0.778 | NONE (true clone). | `OWNER_CONFIRMED (DEC-02)` | **Keep `mega-part2-01`; quarantine `lr-part2-550-01`** (preserve ID/history). |
| DUP-NEAR-03 | `mega-part4-02` ↔ `lr-part4-550-04` | missing / missing | 0.667 | LOW (identical scenario & question structure). | `OWNER_CONFIRMED (DEC-02)` | **Keep `mega-part4-02`; quarantine `lr-part4-550-04`** (preserve ID/history). |
| DUP-NEAR-04 | `lr-part2-22` ↔ `lr-part2-50` | missing / missing | 0.714 | MODERATE-HIGH (tests two different Part 2 question/response structures despite lexical overlap). | `OWNER_CONFIRMED (DEC-03)` | **Keep both**; reclassify `lr-part2-50` to `HOLD` (fix EN-only translation, title/stem leak, `answerIndex` bias, explanation). |
| DUP-NEAR-05 | `lr-part2-56` ↔ `lr-part2-550-10` | missing / missing | 0.778 | LOW (same skill & phrasing). | `OWNER_CONFIRMED (DEC-02)` | **Keep `lr-part2-550-10`; quarantine `lr-part2-56`** (preserve ID/history). |

### D3. Nine `CONTENT_VARIANT` Pairs (`Jaccard 0.50–0.65`)

| Pair ID | A ↔ B | Sim | Category | Action | Rationale |
|---|---|---:|---|---|---|
| DUP-VAR-01 | `part2-visitor-badge` ↔ `lr-part2-10` | 0.556 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | Visitor badge at reception vs conference badge at registration booth; distinct settings and distractors. |
| DUP-VAR-02 | `part2-monitor-delivery-arrival` ↔ `batch025-part2-equipment-status` | 0.556 | `PARTNER_OF_MALFORMED_V1` | `RESOLVED_BY_V1_QUARANTINE` | B is malformed v1 reserve duplicate (covered by DUP-EXACT-02). |
| DUP-VAR-03 | `part2-monitor-delivery-arrival` ↔ `batch025-part2-equipment-status-v2` | 0.556 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | Monitor (No/Not yet) vs printer (Yes, delivered earlier); opposite polarity and different vocabulary. |
| DUP-VAR-04 | `mega-part2-01` ↔ `lr-part2-31` | 0.5 | `SAME_TOPIC_DIFFERENT_OBJECTIVE` | `KEEP_BOTH` | Where (location) vs When (time) for quarterly budget review — complementary Part 2 skills. |
| DUP-VAR-05 | `mega-part4-01` ↔ `lr-part4-550-01` | 0.54 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH_WITH_EDIT_REVIEW` | Airport boarding template: BlueSky 412 Vancouver (delay reason + boarding order) vs Flight 214 Singapore (destination + gate + docs). |
| DUP-VAR-06 | `lr-part2-09` ↔ `lr-part2-550-04` | 0.5 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | Warehouse inspection (direct Because) vs client presentation (indirect reason without Because) — useful contrast. |
| DUP-VAR-07 | `lr-part2-18` ↔ `lr-part2-550-12` | 0.545 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | Both teach "Why don't we" suggestion trap, different scenarios (slides over lunch vs sales figures after lunch). |
| DUP-VAR-08 | `lr-part2-36` ↔ `lr-part2-550-07` | 0.5 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | Express train travel time (How long vs How often trap) vs airport taxi travel time (duration vs location/Yes-No traps). |
| DUP-VAR-09 | `lr-part4-42` ↔ `lr-part4-550-02` | 0.528 | `SAME_TEMPLATE_DIFFERENT_CONTENT` | `KEEP_BOTH` | BrightSmile (Sat hours + emergency phone) vs Metro (Mon–Sat hours + billing/nurse) — distinct questions & distractors. |

### Unified Listening Deduplication Rules
- Rule 1 (Exact ID): 0 duplicate passage IDs allowed; never delete retired IDs.
- Rule 2 (Exact Transcript): Normalized exact matches must retain only the highest-quality valid version; archive/quarantine malformed versions.
- Rule 3 (Near-Duplicate Jaccard >= 0.65): Mandatory side-by-side semantic review — do NOT auto-quarantine by Jaccard score alone (proven by lr-part2-22 vs lr-part2-50). Quarantine only when question type, target skill, AND answer structure substantially overlap.
- Rule 4 (Content Variant 0.50–0.65): Keep both by default if they test distinct skills, opposite polarity, different WH-types, or distinct workplace facts; avoid placing both in the same Mock Test run if future pairing rules are added.

---

## 6. Decision Group E — Part 4 Practice Policy (10 Passages, 13 `mockEligible:false` Qs)

- **Recommendation:** Allow 4–5 Qs in **Practice**, strictly cap **Mock Test** at 3 Qs per passage (`mockEligible:false` preserved; already enforced in `assets/js/modules/learn.js:2012,2100`), and retain **all** practiced Practice-only items in **Review Bank** (`content.js:980`).

| Passage ID | Total Qs | Mock True | Mock False | TR Ratio | Extra Practice-Only Questions |
|---|---:|---:|---:|---:|---|
| `part4-office-announcement` | 4 | 3 | 1 | 0.52 | Q4: What will most likely happen after employees finish packing their belongings? |
| `part4-conference-update` | 4 | 3 | 1 | 0.51 | Q4: What should participants most likely do before attending the afternoon workshop? |
| `part4-safety-announcement` | 5 | 3 | 2 | 0.12 | Q4: What will a visitor most likely need before entering the inspection zone? / Q5: What is the main purpose of the announcement? |
| `part4-product-launch` | 5 | 3 | 2 | 0.09 | Q4: Which task will team leaders most likely need to complete before the platform is released? / Q5: What is the speaker mainly discussing? |
| `part4-quarterly-town-hall` | 4 | 3 | 1 | 0.55 | Q4: What can an employee who cannot attend the town hall most likely do afterward? |
| `part4-customer-voicemail` | 4 | 3 | 1 | 0.47 | Q4: What does Natalie most likely expect the company to do first? |
| `part4-warehouse-safety-briefing` | 4 | 3 | 1 | 0.5 | Q4: What should an employee do next after noticing a blocked walkway? |
| `part4-training-registration` | 4 | 3 | 1 | 0.47 | Q4: What will applicants most likely receive after the registration deadline? |
| `part4-travel-service-update` | 4 | 3 | 1 | 0.48 | Q4: What should a passenger do next to avoid missing tomorrow's airport shuttle? |
| `part4-quarterly-inventory-report` | 5 | 3 | 2 | 0.51 | Q4: What should a branch employee do next if a product code is missing from the system? / Q5: What is the main purpose of the manager’s instructions? |

---

## 7. Decision Group F — Part 1 Visual Precision (All 8 Missing Photos)

All 8 missing Part 1 `.jpg` files verified against `assets/listening/ATTRIBUTION.csv` (Pexels `licensed-stock`); the 4 nuance photos were re-inspected directly pixel-by-pixel in this phase.

| Passage ID | Priority | Keyed Accuracy | Fix Type | Action |
|---|---|---|---|---|
| `part1-meeting-documents` | **P2** | ACCURATE | `NONE` | No change needed; only easy-distractor policy decision and q.id backfill. |
| `part1-warehouse-box` | **P2** | ACCURATE | `NONE` | No change needed; only easy-distractor policy decision and q.id backfill. |
| `part1-technician-inspection` | **P1** | OVER-CLAIMS slightly ("repairing" vs reading/inspecting gauges). | `WORDING_ONLY` | Update title ("Repairing..." -> "Inspecting an outdoor air conditioner"), alt, keyed statement ("A technician is inspecting an air-conditioning unit outdoors."), and explanation. |
| `part1-airport-suitcase` | **P1** | INACCURATE location preposition ("through the terminal"). | `WORDING_ONLY` | Revise spoken keyed statement to "A traveler is pulling a suitcase outside an airport terminal." (or "beside"), update title ("Traveling outside an airport terminal") and explanation ("bên ngoài nhà ga"). |
| `part1-presentation-room` | **P2** | ACCURATE | `NONE` | No change needed; only easy-distractor policy decision and q.id backfill. |
| `part1-reception-plant` | **P2** | ACCURATE ("A woman is watering a potted plant indoors."). | `TITLE_ONLY` | Change title ONLY from "Watering a plant at reception" to "Watering a potted plant indoors". Keep keyed statement & alt. |
| `part1-restaurant-setting` | **P2** | ACCURATE | `NONE` | No change needed; only easy-distractor policy decision and q.id backfill. |
| `part1-photocopier` | **P1** | ACCEPTABLE ("An employee is operating a photocopier.") or tighten to "A person is operating a photocopier.". | `TITLE_AND_OPTIONAL_WORDING` | MUST rename title from "Collecting printed documents" to "Operating a photocopier"; optionally tighten "employee" -> "person" in spoken statement/alt. |

- **`part1-technician-inspection`:** *Visible:* Man in dark teal T-shirt (Spanish HVAC text, mask, glasses, rag in pocket) crouching next to an outdoor Carrier AC unit beside a concrete wall and red satellite dish; hands hold a blue/red manifold pressure gauge connected via hoses to the unit. *Avoid inferring:* Cannot prove active repair/disassembly (no wrench/tool opening unit); checking/inspecting pressure gauges is directly visible.
- **`part1-airport-suitcase`:** *Visible:* Woman (cropped below chin) in olive plaid coat and black boots walking left-to-right outdoors on brick pavement/plaza, pulling a black wheeled suitcase, holding a black tote and boarding pass booklet; glass terminal facade blurred behind. *Avoid inferring:* NOT inside the terminal ("through the terminal" over-claims interior). Even ATTRIBUTION.csv and alt already say "beside an airport terminal".
- **`part1-reception-plant`:** *Visible:* Young woman in floral headband, plaid shirt, and red apron pouring water from a red watering can into a brown potted plant on a table; stylized black-and-white building-silhouette cutout backdrop. *Avoid inferring:* NO reception desk/counter is visible anywhere in the photo.
- **`part1-photocopier`:** *Visible:* Tight close-up (torso/arms only, no face, no badge, no room context) of a person in striped shirt lifting a white copier/scanner lid with one hand and touching the touchscreen panel with the other index finger. No printed sheets being collected. *Avoid inferring:* "Collecting printed documents" is NOT shown; "employee" is mildly inferred from context.

---

## 8. Remediation Dependency & Execution Plan (Phase 6C.3 Scope Lock)

| Order | WS | Scope | Depends On | Indep.? | Owner Approval? | Batch Sizing Rationale |
|---:|---|---|---|---|---|---|
| 1 | **A** | Quarantine owner-approved malformed/duplicate passages | — | yes | **YES** | Tiny, high-impact set (~5–7 passages). Execute first so later remediation never wastes effort on retired records. |
| 2 | **B** | Part 1 visual wording & title corrections | — | yes | **YES** | Single atomic batch of 4 passages; easy to diff and verify visually. |
| 3 | **E** | Split Part 3 embedded M:/W: single-segment transcripts | — | yes | no | Mechanically verifiable batch (assert concatenated word equality before/after). Split in 1–2 sub-batches of ~15–16. |
| 4 | **C** | Fix Part 2 printed stems & translation answer spoilers | A | no | no | Group by generation batch (4 mega + 26 lr-part2) — verify stripped translation has no answer text left. |
| 5 | **D** | Translate English-only Part 2 transcriptTranslation | A, C | no | no | 2 sub-batches (~20 passages each) for careful human translation review. |
| 6 | **J** | Complete placeholder & summary Vietnamese translations + lock Part 4 policy | A, E, C | no | **YES** | Start with 5 core placeholders (high value), then 18 core candidate summaries, then remaining 52 HOLD summaries in batches scaled by passage length. |
| 7 | **I** | Normalize legacy prompt-only fields to canonical question field | A, C | no | no | Deterministic migration; assert getListeningQuestionText() invariance for every question. |
| 8 | **F** | Author substantive evidence-grounded explanations | A, E, D, J | no | no | High editorial effort — batch by difficulty/part (~10–15 Part 3/4 passages per reviewable PR, not arbitrary quota). |
| 9 | **G** | Rebalance answerIndex bias after answer verification | A, F | no | no | Run deterministically per batch after explanations are reviewed; keep diff strictly auditable. |
| 10 | **H** | Backfill deterministic unique question.id | A, I, G | no | no | Final pre-review structural pass; deterministic, 100% idempotent, zero semantic risk. |

### Execution Waves
- Wave 1 (Parallel, independent): A (Quarantine), B (Part 1 Wording/Title), E (Split Part 3 M:/W:)
- Wave 2 (Part 2 cleanup): C (Part 2 Stem/Spoiler) -> D (Part 2 EN->VI translations)
- Wave 3 (Alignment & schema prep): J (Complete P3/P4 translations + Part 4 policy), I (prompt -> question)
- Wave 4 (Pedagogy & integrity): F (Substantive explanations) -> G (Rebalance answerIndex + sync letters)
- Wave 5 (Identity & release prep): H (Backfill unique q.id) -> Update manifest SHA-1 & cache version -> Independent Review (2nd person) -> Owner Promotion Gate

### Combined-Mutation Risks & Rollback
- **Risk:** Combining E + F + G in one huge commit makes human diff verification impossible and risks silent answer-key mismatch.
- **Risk:** Editing choices/order (G) or q.id (H) AFTER promoting passages to live breaks Review Bank keys (review-bank.js:40-41) and invalidates in-progress Mock sessions (learn.js:2101).
- **Risk:** Modifying data/listening/listening-library.json without updating data/manifest.json integrity SHA-1 (5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0) and DATA_PATHS.listening cache busting causes stale offline data / SHA-1 diagnostic failures.
- **Control:** Snapshot SHA-256 of data/listening/listening-library.json, data/**, and assets/listening/** before and after each wave.
- **Control:** Keep Phase 6C.3 edits strictly in separate scoped commits per wave so git revert cleanly rolls back one workstream without losing others.
- **Control:** Assert non-mutation of Reading, Grammar, Vocabulary, Part 5, and assets/listening/** on every data-only wave.
- **Control:** Verify choices[newIdx] === oldChoices[oldIdx] for every reordered question and concatenated text equality for every split Part 3 segment.
- **Control:** Never promote editorialStatus to approved/verified until independent review & full QA pass on the remediated wave.

---

## 9. Owner Decision Ledger

*All nine decisions (`DEC-01`–`DEC-09`) are **`OWNER_CONFIRMED`** as of `2026-12-25` via explicit owner confirmation in this conversation. Authorization scope: policy and remediation-scope authorization only (`policyAuthorizationOnly: true`, `blanketReleaseApproval: false`, `physicalDeletionAuthorized: false`). Zero passages are automatically promoted to `approved` or `verified`.*

| ID | Topic | State | Date / Source | Original Recommendation | Owner-Confirmed Decision | Impact |
|---|---|---|---|---|---|---|
| `DEC-01` | Reserve malformed v1 exact-duplicate quarantine | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Quarantine/retire both v1 records (non-eligible status, keep IDs); retain both -v2 records in reserve pending independent review. | Quarantine `batch025-part2-client-appointment` and `batch025-part2-equipment-status`; retain both original records, IDs, content, and history without physical deletion; retain both `-v2` records in `reserve-pending-independent-review`. | Workstream A (2 reserve passages); no deletion. |
| `DEC-02` | True semantic near-duplicate quarantine (missing & reserve) | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Quarantine `lr-part2-550-01`, `lr-part4-550-04`, one of (`lr-part2-550-10` / `lr-part2-56`), and one of reserve parking pair. | Keep `mega-part2-01` / quarantine `lr-part2-550-01`; keep `mega-part4-02` / quarantine `lr-part4-550-04`; keep `lr-part2-550-10` / quarantine `lr-part2-56`; keep `batch027-part2-parking-access` / quarantine `part2-visitor-parking`. Preserve all quarantined records and IDs for history and reversibility; no physical deletion. | Workstream A (4 passages). |
| `DEC-03` | Disposition of `lr-part2-50` vs `lr-part2-22` (Can vs Where) | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Reclassify `lr-part2-50` from `QUARANTINE` to `HOLD`, fix EN-only translation/title leak/skew/explanation, and keep both. | Keep **both** `lr-part2-22` and `lr-part2-50`; reclassify `lr-part2-50` from `QUARANTINE` to `HOLD` to fix EN-only translation, title/stem leak, `answerIndex` bias, and explanation quality. Do not quarantine `lr-part2-50`. | `lr-part2-50` enters HOLD remediation waves (not quarantine). |
| `DEC-04` | Keep all valid `CONTENT_VARIANT` pairs | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Keep all 8 valid variant pairs; apply unified dedup rules so similarity alone never deletes valid items. | Keep all 8 valid `CONTENT_VARIANT` pairs and preserve the complete audit record of all 9 findings (`DUP-VAR-02` involves malformed v1 covered by `DEC-01`, retain `-v2`). Similarity alone never deletes or quarantines an item. | Policy lock; no deletion. |
| `DEC-05` | Part 4 4–5 question Practice & Mock Test policy | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Allow 4–5 Qs in Practice, keep Mock Test strictly at 3/passage (`mockEligible:false` on extras), keep all practiced items in Review Bank. | Keep 4–5 Qs in Listening Practice on all 10 Part 4 passages; Mock Test strictly 3/passage (`mockEligible:false` preserved on 13 extras); keep all practiced items available to Review Bank. | Policy lock; zero data deletion. |
| `DEC-06` | Part 1 visual wording/title fixes (4 nuance photos) | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Apply wording/title edits only (no photo replacement needed). | No photo replacement. `part1-technician-inspection` → inspecting/checking (not repairing); `part1-airport-suitcase` → outside/beside terminal (not through); `part1-reception-plant` → title only; `part1-photocopier` → title `"Operating a photocopier"` + consider tightening `"employee"` → `"person"`. | Workstream B (4 passages; no binary asset changes). |
| `DEC-07` | Part 1 distractor difficulty bar | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Accept current easy distractors for A2–B1 warm-up in initial release, or authorize optional follow-up hardening batch. | Accept easy Part 1 distractors for A2–B1 warm-up Practice in initial release (subject to independent answer verification); improve before official Mock Test use; do not silently grant Mock Test eligibility. | Unblocks Part 1 Practice; defers hardening before Mock Test eligibility. |
| `DEC-08` | Backfill deterministic `q.id` before promoting any Listening passage | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Backfill deterministic `listening:<passageId>:<1-based-index>` while `releaseEligible === 0`. | Backfill `q.id = listening:<passageId>:<1-based-question-index>` for all 664 missing (`512` missing + `152` reserve) in a later approved wave BEFORE first promotion, with uniqueness/collision checks and Review Bank history preserved via the planned `phase6c3-listening-srs-id-v1` migration. No backfill or migration executed in Step 4. | Workstream H; paired with `phase6c3-listening-srs-id-v1`, manifest SHA-1 & cache busting. |
| `DEC-09` | Second-person independent review workflow & promotion gate | **`OWNER_CONFIRMED`** | `2026-12-25` · explicit owner confirmation | Zero passages move to `approved`/`verified` without remediation, independent human review, TTS spot-check, QA + perf gates, and explicit owner approval. | Zero passages move to `approved`/`verified` until (1) editorial remediation is complete, (2) independent 2nd-person semantic review is complete, (3) TTS audio spot-check is complete, (4) QA/regression and performance checks pass, and (5) owner explicitly approves the specific release batch. No blanket promotion authorized. | Governs Phase 6C.3 → promotion transition. |

---

## 10. Performance Gate & Release Gate

### Measured Baseline (Read-Only Reference — No Hardcoded Thresholds Yet)
- `data/listening/listening-library.json`: **949,868 bytes** (927.6 KB raw) / **165,000 bytes** (161.1 KB gzip) / Node `JSON.parse`: `13.42 ms` (single-run ref).
- `assets/listening/*.jpg`: **12 images**, **2,907,697 bytes** (2.77 MB total), lazy-loaded (`loading="lazy" decoding="async"` in `content.js:872`).
- Audio: Browser SpeechSynthesis TTS (0 bundled MP3 bytes).
- Caching: `sw.js` skips `data/**`; `data/manifest.json` v`2.96.6` tracks Listening SHA-1 `5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0`; `DATA_PATHS.listening` in `assets/js/data/loader.js:279` currently has no `?v=` query param.

### Metrics to Record Before Phase 6C.3 & Mandatory Release Gates
- [ ] Cold & warm Listening route load time (ms) in Chromium via Playwright
- [ ] JSON payload delta (raw + gzip bytes) after expanding explanations & Vietnamese translations
- [ ] JS heap memory delta on Listening Practice & Mock Test (lr40/lr100/lr200) screens
- [ ] CacheStorage size & SHA-1 integrity verification latency (dataSha1 diagnostic)
- [ ] Part 1 image lazy-load behavior (confirm only active image fetched on route open)
- **Non-regression:** Reading, Grammar, Vocabulary, Part 5 data & checksums untouched
- **Non-regression:** Listening Practice (Part 1–4), Review Bank recording/queue, Mock Test (lr40/lr100/lr200) remain functional
- **Non-regression:** User SRS, mock history, and IndexedDB progress preserved across schema/data updates
- **Non-regression:** No bulk eager loading of audio or all Part 1 images
- **Non-regression:** PWA offline shell (sw.js) and DATA_CACHE_NAME invalidation (manifest SHA-1 + optional ?v= bump on loader.js) verified
- **Promotion Gate:** Targeted Wave QA + full npm run lint, npm run build, and npm run qa (executed in Phase 6C.3, NOT in 6C.2C)
- **Promotion Gate:** Independent human second-person semantic review of promoted batch
- **Promotion Gate:** TTS audio playback/voice check (LIS-07) on Part 1–4 sample including split Part 3 turns
- **Promotion Gate:** Explicit owner sign-off for each specific release batch *(policy decisions `DEC-01`–`DEC-09` locked `2026-12-25`; batch release approval remains pending)*

---

## 11. Limitations & Stop Boundary

- 223 of 243 missing passages (outside the 20-passage pilot) have NOT received deep second-person human semantic reading.
- `DEC-01` through `DEC-09` are `OWNER_CONFIRMED` (`2026-12-25`, explicit owner confirmation in conversation) as policy and remediation-scope authorization ONLY; zero passages are approved, verified, or released.
- No TTS audio synthesis/playback check (LIS-07) was executed in this read-only phase.
- No npm run qa / qa/run_qa.mjs was executed in this strict read-only phase.
- Local sandbox has no .git directory (LOCAL_GIT_UNAVAILABLE); remote commit/deployment status is not inferred.
- Node JSON.parse timing is a single-run reference only, not a browser performance threshold.

**Phase 6C.2C / 6C.2C.1 is COMPLETE and STOPPED cleanly. Owner decisions `DEC-01`–`DEC-09` are locked as policy/scope only. No data, audio, runtime, QA test, workflow, manifest, or Service Worker files were modified.**
