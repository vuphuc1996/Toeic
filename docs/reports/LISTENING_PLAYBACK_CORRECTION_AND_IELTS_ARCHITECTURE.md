# TOEIC Listening Playback Correction + IELTS-Ready Architecture — Hardening Closeout

**Date:** 2027-01-01  
**Mode:** `IMPLEMENT -> REGRESSION TEST -> CLOSEOUT`  
**Status:** `HARDENED_AND_AUTOMATED_TESTED`  
**Listening Release Gate:** **`LOCKED`**  
**Owner Approval:** **`OWNER_APPROVAL_PENDING`**  
**Human Verification:** **`NOT_COMPLETED`** (0 English Web Speech voices in headless container)  
**Git / CI Status:** **`LOCAL_GIT_UNAVAILABLE`** (commit, push, and CI deployment were NOT executed)

---

## 1. Hardening Summary (7 Focus Items)

1. **Offline PWA (`sw.js` `r28 -> r29`):**
   - Added `'./assets/media/toeic-part1-example.jpg'` to `SHELL_ASSETS` (**39 entries**).
   - Updated SW version checks in `.github/workflows/qa.yml` and `qa/test_listening_pilot_review_harness.mjs` to `r29`.
   - Verified in real Playwright offline mode: registered `sw.js`, confirmed asset cached in `toeic-workspace-shell-v2.96.18-r29`, enabled `context.setOffline(true)`, loaded `<img src="./assets/media/toeic-part1-example.jpg">` offline (`HTTP 200`, `1200×896`, `navigator.onLine=false`).
   - Screenshot saved at `qa/screenshots/part1_example_offline_verify.png`.

2. **TOEIC Part 3/4 Full-Group Playback & Replay Policy (`learn.js`):**
   - Replaced `computeMockListeningNumbers()` with `computeMockListeningGroup(allQuestions, curIdx, m)` returning all group questions, numbers, and permutations.
   - Verified in Playwright that starting a Part 3 group emits: `group_range_notice` → full recording → **all question prompts of the group in exact order** (`Q1 -> Q2 -> Q3`).
   - Enforced `once_per_recording` on `mockPlay()` and `mockReplayContext()` when `strictExam` is active (`m.mode === 'exam' || m.strictExam === true || opts.strictExam === true`), and fixed `mockStart()` to preserve `prev.strictExam`.
   - Retained `lr40` `practice_simulation` manual replay button compatibility (`test_storage_integrity.mjs:436,455`); screen-change auto-replay remains blocked.

3. **IELTS Question Model, Renderer & Scorer (`playback-engine.js`, `question-renderer.js`, `shared.js`, `content.js`, `learn.js`):**
   - Added `SUMMARY_COMPLETION` and `MULTIPLE_CHOICE_MULTI` (**11 IELTS question types** total).
   - Re-exported `resolveIeltsTiming`, `renderListeningQuestion`, `validateListeningQuestionModel`, and `ALL_LISTENING_QUESTION_TYPES` from `assets/js/modules/shared.js`.
   - Wired `scoreListeningAnswer()` into live runtime scoring in `content.js` (`listeningConfirm()`) and `learn.js` (`finalizeMock()`), plus `renderListeningQuestion()` fallback in `listeningQ()`.
   - Tested multi-select unordered set matching, `wrong_selection_count`, optional `partialCredit`, `blank`, word limits, `normalizeUnits` (`£`, `$`, `%`, `km`/`kilometres`, `m`/`metres`, `mins`, `hrs`), and `spellingRules.normalizeUkUs` (`centre`/`center`, `colour`/`color`, `organise`/`organize`, `anonymise`/`anonymize`, `metres`/`meters`).
   - Updated `qa/fixtures/ielts_listening_test_only.json` (`TEST_ONLY: true`, 4 parts × 10 = 40 Q, covering all 11 types, aligned `acceptedIndices`).

4. **IELTS Delivery Profile (`profiles.js`):**
   - `computer_based` is `ACTIVE` and default (`transferTimeMs: 0`, `answerReviewTimeMs: 120000` default for `VN`).
   - `paper_based` is marked `LEGACY` and deprecated for `VN` (`resolveIeltsTiming()` throws unless `allowLegacyPaper: true`).
   - Explicitly separated `transferTimeMs` vs `answerReviewTimeMs`; `answerReviewTimeMs` is configurable per market and test center.
   - `ACADEMIC` and `GENERAL_TRAINING` share the single `IELTS_LISTENING` contract.

5. **IELTS Scope Honesty:**
   - Marked `IELTS_LISTENING.integrationStatus = 'ARCHITECTURE_CONTRACT_ONLY'`.
   - Live IELTS UI route, real IELTS learner content, and authentic multi-accent recorded audio are **NOT implemented yet**; fixture remains strictly `TEST_ONLY` under `qa/fixtures/`.

6. **Pure TOEIC General Directions & UI Disclosure:**
   - Removed app-specific Synthetic TTS disclosure text from spoken `TOEIC_GENERAL_DIRECTIONS.segments` (**97 words**, ~60s target pacing).
   - Kept prominent Synthetic TTS disclosure strictly on the UI, including a new `[data-mk-tts-disclosure="1"]` banner inside the Mock Test Listening card (`learn.js`).

7. **Full Regression & Integrity Verification:**
   - `compile_applet`: **Build succeeded**
   - `lint_applet`: **PASS** (`28` runtime files, `74` QA files, `5` core JSON, `0` warnings, `0` errors)
   - `node qa/verify_data_integrity.mjs`: **PASS**
   - `node qa/test_listening_playback_engine.mjs`: **PASS**
   - `node qa/test_listening_pilot_review_harness.mjs`: **PASS**
   - `node qa/test_phase6c3_8_18_listening_l1.mjs`: **PASS**
   - **All 28/28 `package.json` QA suites:** **PASS**

---

## 2. Protected Dataset Checksums (Unchanged)

| Target | Result |
|---|---|
| `data/**` | `count=92 sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d` |
| `data/manifest.json` | `entries=91 matches=91 self_excluded=true` |
| `assets/listening/**` | `count=13 sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` |
| `data/listening/listening-library-2.96.8.json` | `1305063 B`, `sha256=615939202b43a7b1a8c89a171657fdae8f4c793f171810140ef28e57d379da24` |
| `assets/listening/ATTRIBUTION.csv` | `7406 B`, `sha256=994c7c2544ec570f3b87aff6c2f4eeab1a8f3fc6148d3235274ab8d3d9c2096a` |

No passage IDs, question IDs, SRS keys, Review Bank identities, or editorial governance statuses were modified.

---

## 3. Reconciled File Manifest

| File | Bytes | SHA-256 |
|---|---:|---|
| `sw.js` | 3,281 | `95488705022b7c679b68fd0442fcfb80b56a7bd463fa0c992abebad2ba0ede49` |
| `.github/workflows/qa.yml` | 8,656 | `3ce4018db76521cf4904f1d2a2e301c56c8214ad4f1be41ec6f3603e75edd98e` |
| `assets/media/toeic-part1-example.jpg` | 678,531 | `f9b36e29690b2fae5289339dd2079e62613752d163098a02f39e951fc15013d3` |
| `assets/js/modules/listening/profiles.js` | 21,979 | `91968789fd1d77e7528b667c6b87ad07de151cf285deb7946090f1d13b0bbe59` |
| `assets/js/modules/listening/playback-engine.js` | 36,129 | `2d66a56e05137c1c287011f0060c373af6d7f67d5bce1fd1f6913ee39b1be89f` |
| `assets/js/modules/listening/question-renderer.js` | 7,481 | `8f2d8a13ecae040dc5e7454a523335892148511db0effb107bd95a7a784d8ccc` |
| `assets/js/modules/shared.js` | 45,268 | `d192649912eabe15b9e1a470c70756be639c03edfe419879e460b27feb66d7aa` |
| `assets/js/modules/content.js` | 122,758 | `14995170daf52b18ad7e44eb06199cfd2946c7d3bffc9b634400b347c8576e76` |
| `assets/js/modules/learn.js` | 152,902 | `b75693b7b9fd20c40944dd01f30ca9a92774b11498e9f23ad608d4eca9892556` |
| `qa/fixtures/ielts_listening_test_only.json` | 10,967 | `94178341e4927b49563b74b30fe27b0a30a8f428d317bc2636499150902808d4` |
| `qa/test_listening_playback_engine.mjs` | 33,304 | `b8fdbce73c27ee686486682ae3fd5a412d2c9ab45f0a1422fd1cf2061100d961` |
| `qa/test_listening_pilot_review_harness.mjs` | 12,439 | `8d1543274caa954a1f9678d9d389b1251c1ecb35e6019afac40192bcd261718f` |
| `qa/screenshots/part1_example_offline_verify.png` | 486,933 | `12203848c8b6445d3c85d1accc2f331a3fe4e31e27b56124e44a55d05ef1212c` |

---

## 4. Open Gates / Blockers

- `HUMAN_VERIFIED: NOT_COMPLETED` — 14 Synthetic TTS targets and 42 pilot passages / 86 questions still require real-device human review.
- `OWNER_APPROVAL_PENDING` — Listening remains **`LOCKED`** until owner sign-off.
- `LOCAL_GIT_UNAVAILABLE` — No git commit/push/CI run performed inside this environment.
- IELTS learner UI, authentic multi-accent audio, and production content remain deferred (`ARCHITECTURE_CONTRACT_ONLY`).
