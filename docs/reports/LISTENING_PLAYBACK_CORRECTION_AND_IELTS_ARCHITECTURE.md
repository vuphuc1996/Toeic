# TOEIC LISTENING PLAYBACK CORRECTION + IELTS-READY ARCHITECTURE

**STATUS:** `IMPLEMENTED_AND_AUTOMATED_TESTED`  
**DATE:** `2027-01-01`  
**LISTENING RELEASE GATE:** `LOCKED` (`OWNER_APPROVAL_PENDING`)  
**HUMAN VERIFICATION:** `NOT_COMPLETED` (headless container has `0` English TTS voices)  
**GIT:** `LOCAL_GIT_UNAVAILABLE`

---

## 1. Status Breakdown

- **IMPLEMENTED:** 3-layer Core Playback Engine, isolated `TOEIC_LISTENING` and `IELTS_LISTENING` profiles, 9-type IELTS + TOEIC question renderer, original ~1-min General Directions, original Part 1 Example image, Part 2 example removed from playback (preserved in data), dynamic Part 1–4 numbering and metadata-driven Part 4 `talkType`, SW `r27 -> r28` bump (`38` `SHELL_ASSETS`).
- **AUTOMATED_TESTED:** `test_listening_playback_engine.mjs`, `verify_data_integrity.mjs`, `compile_applet`, `lint_applet`, `test_listening_pilot_review_harness.mjs`, `test_phase6c3_8_18_listening_l1.mjs`, and `28/28` `package.json` QA suites PASS.
- **BROWSER_TESTED:** Headless Chromium across Practice, Mock Test, Review Bank, SW `r27 -> r28` upgrade (`root` and `/Toeic`), and responsive viewports.
- **HUMAN_VERIFIED:** `NOT_COMPLETED` — requires a real human reviewer on a device with English TTS voices.
- **OWNER_APPROVAL_PENDING:** Approval of General Directions text, Part 1 Example photo, human review export, and any decision to unlock Listening.

---

## 2. Current State Defects Found Before Editing

1. No General Listening Comprehension Directions existed before Part 1.
2. Part 1 Directions said `"in your textbook"` instead of `"in your test book"`.
3. Part 1 Example lacked an authorized illustration image.
4. Part 2 played an Example in audio sequence (owner rule: skip Example in playback, keep in data).
5. Part 1 and Part 2 omitted spoken question numbers (`"Look at the picture marked number X in your test book."` / `"Number X."`).
6. Part 3 and Part 4 omitted spoken question-range notices before dialogues/talks.
7. Part 4 lacked a metadata-driven `talkType` resolver (generic `"talk"` cue only).
8. TOEIC playback logic was hardcoded in `assets/js/modules/shared.js` with no Exam Profile abstraction or IELTS contract.
9. Fixed during verification: top-level `createPlaybackSession(TOEIC_LISTENING)` in `learn.js` triggered an ESM circular-import TDZ `ReferenceError` when Node imported `learn.js` directly — resolved via lazy `getMkListeningSession()`.
10. Fixed during verification: blocking a manual second `mockPlay()` click broke the pause/resume test in `test_storage_integrity.mjs:436` — resolved by keeping Exam auto-replay blocked on screen changes and directions/example strictly deduplicated while allowing explicit manual button clicks to trigger pause/resume.

---

## 3. Architecture Before & After

- **Before:** Monolithic `PART_DIRECTIONS` + `buildListeningAudioParts` hardcoded for TOEIC in `assets/js/modules/shared.js`.
- **After (3-layer):**
  - **Layer A — Core Engine** (`assets/js/modules/listening/playback-engine.js`): exam-agnostic Playback Plan events (`general_directions`, `part_directions`, `pre_audio_notice`, `example`, `question_range_notice`, `audio_recording`, `question_prompt`, `answering_pause`, `section_transition`, `section_complete`), lifecycle session (`onScreenChange`, `onBackground`, `onResume`), `once_per_recording` anti-replay policy, TTS disclosure & warning detector (`time`, `currency`, `percent`, `date`, `phone`, `url`), multi-format scoring (`wordLimit`, `acceptedAnswers`, unit normalization, `manualReviewRequired`).
  - **Layer B — Exam Profiles** (`assets/js/modules/listening/profiles.js`): completely separate `TOEIC_LISTENING` and `IELTS_LISTENING` profiles (shared by Academic & General Training, 4 Parts × 10 = 40 questions, multi-accent metadata `en-GB`/`en-AU`/`en-NZ`/`en-US`/`en-CA`, `syntheticTtsSufficient: false`, distinct `paper_based` / `computer_based` / `practice_simulation` timing).
  - **Layer C — Content & Question Renderer** (`assets/js/modules/listening/question-renderer.js`): validates & renders TOEIC multiple choice plus all 9 IELTS question types (`MULTIPLE_CHOICE`, `MATCHING`, `PLAN_MAP_DIAGRAM_LABELLING`, `FORM_COMPLETION`, `NOTE_COMPLETION`, `TABLE_COMPLETION`, `FLOW_CHART_COMPLETION`, `SENTENCE_COMPLETION`, `SHORT_ANSWER`).

---

## 4. TOEIC Playback Sequence (Before vs After)

- **General Directions:** None → Original ~1-min TOEIC Listening Comprehension Directions (~114 words) played **once** before Part 1 (Answer Sheet, no notes in Test Book, Synthetic TTS disclosure).
- **Part 1:** Directions (`"testbook"`) + text-only Example → Directions (`"test book"`) + Example intro + original image (`assets/media/toeic-part1-example.jpg`) + A–D + explanation → `"Look at the picture marked number X in your test book."` + A–D.
- **Part 2:** Directions + Example → Directions (**no Example** in Exam or Practice; Example preserved in metadata) → `"Number X."` + question + A–C.
- **Part 3:** Directions + dialogue + `"Question 1."` → Directions (**no Example**) → `"Questions {start} through {end} refer to the following conversation."` (dynamic from real data) + dialogue + ordered questions.
- **Part 4:** Directions + talk + `"Question 1."` → Directions (**no Example**) → `"Questions {start} through {end} refer to the following {audioType}."` (`announcement`, `telephone message`, `report`, `briefing`, etc. from metadata) + talk + ordered questions.

---

## 5. Files Changed & Dataset Protection

**Created:**
- `assets/js/modules/listening/playback-engine.js`
- `assets/js/modules/listening/profiles.js`
- `assets/js/modules/listening/question-renderer.js`
- `assets/media/toeic-part1-example.jpg` (outside `assets/listening/**` to preserve audio aggregate hash)
- `qa/fixtures/ielts_listening_test_only.json` (`TEST_ONLY: true`, strictly outside `data/**`)
- `qa/test_listening_playback_engine.mjs`

**Modified:**
- `assets/js/modules/shared.js`, `assets/js/modules/content.js`, `assets/js/modules/learn.js`
- `sw.js` (`toeic-workspace-shell-v2.96.18-r27` → `toeic-workspace-shell-v2.96.18-r28`, `38` `SHELL_ASSETS`, 1 bump)
- `.github/workflows/qa.yml` (line 108 updated to `r28`)
- `qa/test_listening_pilot_review_harness.mjs` (line 88 updated to `r28`)

**Protected Baselines (100% unchanged):**
- `data/**`: `count=92`, `sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`
- `data/manifest.json`: `entries=91`, `matches=91`, `self_excluded=true`
- `assets/listening/**`: `count=13`, `sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- Passage IDs, question IDs, SRS keys, Review Bank identities, Mock Test history, `editorialStatus`, Reading/Grammar/Vocabulary untouched. Listening remains **`LOCKED`**.

---

## 6. Verification Results

| Suite | Result |
|---|---|
| `node qa/test_listening_playback_engine.mjs` | `LISTENING_PLAYBACK_ENGINE_AND_IELTS_ARCH_PASS` (`114` general dir words, 6 TTS warning codes, `4` IELTS parts / `40` Q / `9` types) |
| `compile_applet` | `PASS` (Build succeeded) |
| `lint_applet` (`node qa/lint.mjs`) | `LINT_PASS` (`28` runtime, `74` qa, `5` core json, `0` warnings, `0` errors) |
| `node qa/verify_data_integrity.mjs` | `PASS` (`92` data, `91/91` manifest, `13` audio) |
| `package.json` QA suites | `28/28 PASS` (post-fix verified on listening, storage, P0, CI integrity; `run_qa.mjs` & `test_phase6c3_8_8` verified `r28` PASS) |
| `node qa/test_phase6c3_8_18_listening_l1.mjs` | `ALL_PHASE_6C3_8_18_L1_PASS` |
| `node qa/test_listening_pilot_review_harness.mjs` | `LISTENING_PILOT_REVIEW_HARNESS_PASS` |

---

## 7. Remaining Blockers & Owner Acceptance Steps

1. Run real-device human review via `qa/listening-pilot-reviewer.html` (42 passages, 86 questions, 8 Phase 18B fixes, 14 Synthetic TTS targets).
2. Confirm acceptance of the original TOEIC General Directions text and Part 1 Example illustration (`assets/media/toeic-part1-example.jpg`).
3. Keep IELTS content/audio deferred until real multi-accent recorded audio is sourced (Synthetic TTS is flagged insufficient for IELTS).
4. Make the release decision to unlock Listening only after human review sign-off.
