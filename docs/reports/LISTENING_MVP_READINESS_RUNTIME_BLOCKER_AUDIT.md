# LISTENING MVP — READINESS, RUNTIME BLOCKER & IMPLEMENTATION ROADMAP AUDIT

- **Project:** TOEIC Dictionary (`main`)
- **Mode:** `STRICT READ-ONLY — RUNTIME AND DATA READINESS ASSESSMENT`
- **Active Dataset Under Audit:** `data/listening/listening-library-2.96.8.json` (Manifest `listeningDataset.revision = "2.96.8"`, SHA-1 `bb321fb7ceba985f58206a242f3d1aa0d8ed2983`)
- **Service Worker Cache Version:** `toeic-workspace-shell-v2.96.18-r27` (`sw.js`)
- **Machine-Readable Companion:** `docs/reports/LISTENING_MVP_READINESS_RUNTIME_BLOCKER_AUDIT.json`

---

## 1. Executive Summary & Overall Readiness Verdict

**Verdict: `NOT_READY_FOR_LEARNERS` (0/337 passages currently accessible; 2 P0 runtime/audio/governance blockers + 4 newly uncovered live functional bugs).**

A learner visiting `#/listening` or selecting `lr40` / `lr100` / `lr200` on `#/mocktest` today hits a complete lock:
1. **Zero approved/verified passages (`0/337`):** `LISTENING_RELEASE_STATUSES` (`assets/js/modules/shared.js:455`) restricts learner access to `approved` / `verified`, while `listening-library-2.96.8.json` holds `240` `missing`, `91` `reserve-pending-independent-review`, and `6` `archived-duplicate` passages.
2. **Zero authentic audio files (`0` `.mp3`/`.wav`/`.ogg`/`.m4a`):** `assets/listening/` holds `13` files total — `12` Part 1 JPEG photos and `ATTRIBUTION.csv` (despite `qa/verify_data_integrity.mjs` labeling the directory `AUDIO: count=13`). Runtime playback across `#/listening`, `#/mocktest`, `#/review`, and PRE-A1 `foundation-listening.json` (`36` clips) relies 100% on browser `window.speechSynthesis` (Web Speech API), which reports **`0` installed voices** in headless Linux Chromium.
3. **Newly uncovered live functional bugs (confirmed in Playwright simulation when the release gate is lifted in memory):**
   - **Silent TTS failures (`BLK-04`, P0):** Unlike Mock Test (`learn.js:2678`), `#/listening` (`content.js:1232`) displays zero toast or inline error when `speechSynthesis` is missing or `onerror` fires.
   - **Part 2 spoken-question leak in visible header & dropdown (`BLK-05`, P1):** `39` active `lr-part2-31..70` (excluding archived `lr-part2-56`) still store the verbatim spoken question in `item.title` (`"Part 2 Q&A: When is the quarterly budget review scheduled?"`), and `content.js:1187,1190` only hides titles for `Part 1`.
   - **Part 1 boilerplate translations + Part 3 newline pairing bug (`BLK-06`, P1):** All `8` active Part 1 passages carry 2-sentence instructions instead of A–D translations, and `pairTranscriptTranslations()` (`content.js:1060`) splits sentences before splitting `\n`, dumping the whole translation onto only the final segment across `43` active passages (`8` Part 1 + `35` Part 3, of which `23` already have matching `\n` lines).
   - **Review Bank Part 2–4 replay loses audio context (`BLK-07`, P1):** `listeningConfirm()` (`content.js:1297`) persists `rawSegments: undefined` for Part 2–4, so clicking `▶ Nghe` in `#/review` (`learn.js:1921-1925`) only speaks `"Choose the best response:"` or the bare question stem without dialogue, talk, or choices.

**Fastest Safe Unblock:** Authorize **Disclosed Synthetic TTS** as the Phase L1 MVP audio mode, fix the 4 runtime/content defects above (`Phase L1`), run `DEC-09` second-person review + TTS spot-check on a clean **40–50 passage pilot across Parts 1–4** (drawn from the `158` defect-free active passages + the `8` fixed Part 1 items), and promote that pilot cleanly so Practice, Mock Test `lr40`, Review Bank, and Dashboard `L` evaluation all work end-to-end before Phase L2/L3 audio production.

---

## 2. Formal Priority Notice — Vocabulary Workstream Paused

Per project priority directive, the Vocabulary workstream is formally **paused / deferred** after completing Phase `6C.3.8.17C`:
- Multi-sense coverage: **`158/158`** complete.
- Applicable verb forms: **`717/717`** populated (including `12` Phase 17B repairs).
- IPA identical-field cohort: **`933`** records reconciled (`274` corrected, `591` verified-no-change, `68` HOLD).
- Collocation Vietnamese glosses: **`3,648/3,649`** English-only items enriched.
- Verification baseline: `npm run build`, `npm run lint`, and `28/28` QA suites passed cleanly.

**Scope Freeze Notice:** Word Families enrichment and any optional further Vocabulary expansion are formally deferred until the Listening MVP reaches verified learner usability.

---

## 3. Current Runtime Truth vs Historical Report Reconciliation

| Area | Historical Baseline (`6C.2A/2C`, `6C.3.6.7`, `6C.3.6.8`) | Verified Current Workspace (`2.96.8` / `sw.js r27`) | Reconciliation |
|---|---|---|---|
| **Active Dataset** | `2.96.6` → `2.96.7` (Workstream G) → `2.96.8` (Workstream H) | `data/listening/listening-library-2.96.8.json` (`1,303,996` B raw / `219,621` B gzip), SHA-1 `bb321fb7ceba985f58206a242f3d1aa0d8ed2983` (`91/91` manifest match) | `CONFIRMED_CURRENT` |
| **Passages / Qs / Segments** | `337` passages / `710` questions / `562→647` segments | **`337`** passages (`12` P1, `145` P2, `96` P3, `84` P4) · **`710`** questions · **`647`** segments | `EXACT_MATCH` |
| **Editorial Statuses** | `0` approved, `0` verified, `91` reserve, `240` missing, `6` archived-duplicate | **`0` approved, `0` verified, `91` reserve, `240` missing, `6` archived-duplicate** | `UNCHANGED` |
| **Explicit `q.id` (WS-H)** | `664/710` missing in `6C.2C`; backfilled in `2.96.8` | **`710/710`** present, unique, matching `listening:<pid>:<1-based>` (`0` duplicates) | `COMPLETED` |
| **Choice Rebalancing (WS-G)** | `182` passages / `390` Qs rebalanced in `2.96.7` | **`390`** Qs `choiceOrderRevision="2.96.7"`, `13` `"2.17.0"`, `307` missing (`Reserve` untouched) | `PRESERVED` |
| **Question Schema (`question` vs `prompt`)** | `280` `prompt`-only Qs in `6C.2C` | **`705/710`** use canonical `question`; only **`5`** Qs in `archived-duplicate` remain `prompt`-only | `COMPLETED_ON_ACTIVE_AND_RESERVE` |
| **Part 3 `M:/W:` Segments (DF-04)** | `31` embedded single segments (`lr-part3-51..81`) | **`0`** embedded `M:/W:` segments remain (`all 31 split`) | `COMPLETED` |
| **Part 2 Spoken Question Leak (DF-03)** | `30` `q.question` leaks fixed in WS-C | `0` active `q.question` leaks, **BUT `39` active `lr-part2-31..70` (excl. `56`) still leak spoken Q in `item.title` + unmasked UI** | `NEW_LIVE_FINDING` |
| **Part 1 & Part 3 Transcript Pairing** | Assumed fixed in WS-J | **All `8` active Part 1 have 2-sentence boilerplate; `content.js:1060` fails `\n` pairing on `43` active passages (`8` P1 + `35` P3)** | `NEW_LIVE_FINDING` |
| **Short Explanations (`<60` chars)** | `40` active passages noted in `6C.3.5.10` | **`39`** active passages (`46` Qs) + **`32`** reserve remain `<60` chars; `0` boilerplate; `0` letter mismatches | `RECONCILED` |
| **Audio Assets (`assets/listening/`)** | `verify_data_integrity.mjs` labels `AUDIO: count=13` | **`0` audio files** (`12` `.jpg` + `1` `.csv`); 100% Web Speech API TTS (incl. `foundation-listening.json`: `36` clips / `98` Qs / `0` audio files) | `CONFIRMED_ZERO_AUDIO_FILES` |

---

## 4. MVP Scope Definition vs Post-MVP Backlog

### In-Scope for Listening MVP (`Phase L1`)
- Explicit **Disclosed Synthetic TTS** badge/disclosure on `#/listening` (matching PRE-A1 `foundation-listening` honesty) + full `speechSynthesis` error/missing-voice UI handling.
- End-to-end learner loop working across **all 4 TOEIC Listening Parts** (`Open #/listening → Filter Part 1–4 → Play/Pause/Resume/Rate → Answer → Submit → View Score/Explanation/Aligned Transcript → Save Progress to IDB & Review Bank → Review in #/review with full audio → Unlock Mock Test lr40 & Dashboard L score`).
- Fixes for `BLK-04` (silent errors), `BLK-05` (Part 2 title leak), `BLK-06` (`pairTranscriptTranslations()` `\n` + 8 Part 1 translations), `BLK-07` (`rawSegments` for Part 2–4 in Review Bank), and `BLK-11` (`<summary>` 44px tap target).
- Controlled promotion (after `DEC-09` review + TTS check + owner sign-off) of a **clean 42-passage pilot** (`8` Part 1 + `12` Part 2 + `12` Part 3 + `10` Part 4 = `86` questions, `>=80` `mockEligible:true`).

### Deferred Post-MVP (`Phase L2 / L3`)
- Pre-baked/recorded MP3/Opus audio generation/recording + HTML5 `<audio>` player (scrubbing, elapsed/duration bar, `sw.js` media caching).
- Remediation of remaining non-pilot active items (`39` `<60`-char explanations, `12` unaligned Part 3 translations, structured `choiceExplanations[]`).
- `lr100` (`>=50` L Qs) and `lr200` (`>=100` L Qs) full promotion, plus cleaning/rebalancing the `91` Reserve pool.

---

## 5. Categorized Blockers (12 Findings Across All Primary Categories)

> Every finding below cites directly verified files, line numbers, dataset counts, or live Chromium Playwright traces.

### `P0` Blockers (Prevent Any Learner From Completing Listening)

1. **`BLK-01` — `AUDIO_ASSET_BLOCKER` (P0)**
   - **Evidence:** `assets/listening/` contains `12` `.jpg` files + `ATTRIBUTION.csv` (`0` audio files). All `337` passages in `listening-library-2.96.8.json` and `36` clips in `foundation-listening.json` have `0` `audio`/`audioUrl` properties.
   - **Affected Surface:** `#/listening`, `#/mocktest` (`lr40/lr100/lr200`), `#/review`, `#/roadmap` PRE-A1, offline mode.
   - **User Impact:** Learners hear synthetic device TTS instead of recorded voices; browsers with `0` OS speech voices cannot produce spoken audio.
   - **Root Cause:** Built solely on `window.speechSynthesis` with no recorded media pipeline.
   - **Recommended Fix:** Lock owner policy (`DEC-10`) to ship `Phase L1` as **Disclosed Synthetic TTS** while scheduling recorded/generated audio for `Phase L3`.
   - **Depends On:** Owner audio policy decision (`DEC-10`).
   - **Verification Method:** UI disclosure badge check or `<audio>` file verification once Phase L3 begins.

2. **`BLK-02` — `GOVERNANCE_APPROVAL_BLOCKER` (P0)**
   - **Evidence:** `listening-library-2.96.8.json` has `0 approved`, `0 verified`, `240 missing`, `91 reserve-pending-independent-review`, `6 archived-duplicate`. `DEC-09` blocks promotion pending semantic review + TTS check + owner sign-off.
   - **Affected Surface:** `#/listening`, `#/mocktest` (`lr40/lr100/lr200`), `#/dashboard`.
   - **User Impact:** `0` passages or Mock questions are visible to learners.
   - **Root Cause:** Phase `6C.3.7` / `6C.3.6` schema waves intentionally preserved `editorialStatus` unchanged.
   - **Recommended Fix:** Curate a clean `42`-passage pilot (all `8` Part 1 after translation fix + `34` clean Part 2–4), execute `DEC-09` review + TTS spot-check, and request explicit owner promotion of only that batch.
   - **Depends On:** `BLK-01`, `BLK-04`, `BLK-05`, `BLK-06`.
   - **Verification Method:** `summarizeListeningInventory()` shows `approved+verified === 42` (`reserve === 91`, `quarantined === 6`).

3. **`BLK-03` — `RUNTIME_ACCESS_GATE` (P0)**
   - **Evidence:** `shared.js:455` (`LISTENING_RELEASE_STATUSES = new Set(['approved','verified'])`) gates `content.js:1093` and `learn.js:2229,2321`. Unmodified Playwright renders only the empty audit notice on `#/listening` and disables `lr40/lr100/lr200` Start.
   - **Affected Surface:** `#/listening`, `#/mocktest`.
   - **User Impact:** Complete UI block until at least one approved/verified batch exists.
   - **Root Cause:** Intentional fail-closed safety gate from Phase `6C.2A`.
   - **Recommended Fix:** Keep gate unchanged (never auto-promote Reserve); promote verified `Phase L1` pilot cleanly.
   - **Depends On:** `BLK-02`.
   - **Verification Method:** Unmocked Playwright confirms `#/listening` loads `42` pilot items cleanly while Reserve/Archived remain hidden.

4. **`BLK-04` — `PLAYER_IMPLEMENTATION_BLOCKER` (P0)**
   - **Evidence:**
     - `content.js:1232`: `onErr` resets `L.playing=false; L.paused=false; redraw()` with **zero error toast or banner**. Confirmed in Playwright under both `window.speechSynthesis = undefined` and `utterance.onerror`: `toastTxt === ""`, `hasAnyErrorInMain === false`.
     - Headless Chromium reports `window.speechSynthesis.getVoices().length === 0`.
     - `content.js:1184` reads `"nghe 1 lượt liền mạch chuẩn TOEIC"` (hiding synthetic TTS), whereas `content.js:1174` & PRE-A1 (`content.js:311`) disclose TTS.
     - `shared.js:268-284` `pauseSpeak()` calls `cancel()` and replays the entire interrupted clause on resume; `content.js:1258` stops audio on speed change; no active segment indicator exists.
   - **Affected Surface:** `#/listening`, `shared.js` TTS queue.
   - **User Impact:** Silent playback failures leave learners thinking the Play button is dead; rate adjustments abort playback; coarse pause restarts utterances.
   - **Root Cause:** Omitted `mkTtsError`-style inline error banner and voice-readiness check in `content.js`.
   - **Recommended Fix:** Surface clear inline + toast error alerts on missing API / empty voices / `onerror`, add `voiceschanged` listener, disclose synthetic TTS in `#/listening` subtitle, and add active part/segment status indicator.
   - **Depends On:** None (`Phase L1`).
   - **Verification Method:** Playwright fault-injection checks (`speechSynthesis=undefined`, `getVoices=[]`, `onerror`) display actionable Vietnamese alerts.

### `P1` Blockers (Break Core Comprehension, Mock Integration, or Review)

5. **`BLK-05` — `DATA_CONTENT_BLOCKER` (P1)**
   - **Evidence:** `39` active `lr-part2-31..70` (excl. archived `56`) still store the spoken question in `item.title` (`"Part 2 Q&A: When is the quarterly budget review scheduled?"`). Playwright confirmed `#/listening` renders this verbatim in `<select data-ch=ljump>` and `<h3>` BEFORE Play or Submit (`content.js:1187,1190` only mask `Part 1`).
   - **Affected Surface:** `#/listening` Part 2 dropdown & player header.
   - **User Impact:** Spoils Part 2 audio comprehension completely before listening.
   - **Root Cause:** Title-masking check excluded Part 2; `lr-part2-31..70` titles were not anonymized.
   - **Recommended Fix:** Mask pre-submit Part 2 titles in `content.js:1187,1190` AND replace the `39` `Part 2 Q&A:` titles with neutral topic titles.
   - **Depends On:** None (`Phase L1`).
   - **Verification Method:** Playwright DOM audit on `lr-part2-31` confirms zero spoken question text appears prior to submission.

6. **`BLK-06` — `TRANSCRIPT_TRANSLATION_BLOCKER` (P1)**
   - **Evidence:** All `8` active Part 1 passages carry 2-sentence instruction text (`"Bốn câu mô tả được phát lần lượt..."`) instead of A–D translations; `content.js:1060` (`pairTranscriptTranslations`) does not split `\n` before splitting `[.!?]\s+`, causing `43` active multi-segment passages (`8` Part 1 + `35` Part 3, of which `23` `lr-part3-51..81` already have matching `\n` lines) to dump the entire translation onto only the final segment/option `D` (confirmed in Playwright on `part1-meeting-documents`).
   - **Affected Surface:** `#/listening` post-submit Transcript & Part 1 option translations.
   - **User Impact:** Learners see blank translations on turns `1..(N-1)` / options `A–C` and dumped text on the last item.
   - **Root Cause:** Unparsed `\n` in `pairTranscriptTranslations()` + missing Part 1 active A–D translations.
   - **Recommended Fix:** Split `\n+` first in `pairTranscriptTranslations()` (instantly fixes `23` Part 3 passages), author A–D Vietnamese translations for the `8` active Part 1 items (`Phase L1`), and align the remaining `12` Part 3 single-paragraph/summary translations (`Phase L2`).
   - **Depends On:** None (`Phase L1 / L2`).
   - **Verification Method:** Assert `transList.length === segs.length` with zero empty lines across all active Part 1 & Part 3 passages.

7. **`BLK-07` — `PLAYER_IMPLEMENTATION_BLOCKER` (P1)**
   - **Evidence:** Playwright trace after completing Part 2 (`lr-part2-31`) & Part 3 (`part3-shipping-delay`) in `#/listening` and starting `#/review`: `content.js:1297` writes `rawSegments: isP1 ? ... : undefined`. `learn.js:1921-1925` (`reviewPlayAudio`) falls back to `[{text: item.prompt}]` whenever `rawSegments` is missing — speaking **only** `"Choose the best response:"` for Part 2 and **only** the question stem (no conversation/talk/choices) for Part 3/4!
   - **Affected Surface:** `#/review` Listening cards saved from Practice (`#/listening`).
   - **User Impact:** Spaced repetition review of Listening Part 2–4 questions is unusable as a listening exercise.
   - **Root Cause:** `listeningConfirm()` omitted `rawSegments` for Part 2–4 (unlike `finalizeMock()` at `learn.js:2520`), and `reviewPlayAudio()` ignores `item.context`.
   - **Recommended Fix:** Persist full `rawSegments` (and speaker/voice metadata within `review-bank.js` bounds) for Parts 1–4 in `content.js:1297`, plus parse `item.context` as fallback in `learn.js:1921` for legacy bank entries.
   - **Depends On:** None (`Phase L1`).
   - **Verification Method:** Playwright confirms `[data-act=rplay]` speaks full Part 2–4 audio + choices on items practiced in `#/listening`.

8. **`BLK-10` — `MOCK_TEST_AND_EVALUATION_INTEGRATION_BLOCKER` (P1)**
   - **Evidence:** `learn.js:2207-2265` requires `20` / `50` / `100` approved/verified `mockEligible` Listening questions for `lr40` / `lr100` / `lr200`. Currently `0/20` unlocks. `evaluation.js` requires `>=2` `listeningScore` passages for `L` skill score (`#dashboard` shows `"Chưa có dữ liệu"`).
   - **Affected Surface:** `#/mocktest`, `#/dashboard`.
   - **User Impact:** Mixed TOEIC L&R Mock Tests and Dashboard `L` competency tracking are dead until Listening passages are promoted.
   - **Root Cause:** Blocked by `BLK-02`.
   - **Recommended Fix:** Promote `>=20` `mockEligible` Listening questions (`42`-passage `Phase L1` pilot supplies `>=80`) so `lr40` and Dashboard `L` unlock simultaneously.
   - **Depends On:** `BLK-02`.
   - **Verification Method:** Playwright confirms `lr40` generates `20L + 20R` and Dashboard `L` updates after `2+` submitted passages.

9. **`BLK-12` — `LEARNER_PROGRESS_BLOCKER` (P1)**
   - **Evidence:** Unmodified learners accumulate `0` Listening records. Under controlled simulation, IDB `listeningDone`, `listeningScore`, session resume, Workstream H `q.id` migration (`test_phase6c3_7_3_post_cutover_e2e.mjs` PASS), and Dashboard scoring all succeed — **except** Review Bank context loss (`BLK-07`) and hardcoded 12-item `IMG` lookup (`content.js:1165`).
   - **Affected Surface:** Review Bank (`#/review`), `content.js` Part 1 image resolution.
   - **User Impact:** Practicing Part 2–4 saves broken audio snapshots to Review Bank.
   - **Root Cause:** Same as `BLK-07`, plus `IMG[it.id]` precedence over dynamic `it.photo`.
   - **Recommended Fix:** Fix `BLK-07` and prefer `it.photo || IMG[it.id]`.
   - **Depends On:** `BLK-07`.
   - **Verification Method:** `test_phase6c3_7_3_post_cutover_e2e.mjs` + Part 1–4 `#/review` replay test.

### `P2` Blockers & Polish Items (Deferrable to `Phase L2`)

10. **`BLK-08` — `DATA_CONTENT_BLOCKER` (P2)**
    - **Evidence:** `39` active passages (`46` Qs) carry short `<60`-char explanations; `337/337` lack structured `choiceExplanations[]`; `8` active Part 2 passages and `10` active Part 1/Part 2/3 items have `tr/en < 0.75`.
    - **Fix & Timing:** Exclude the `39` short-explanation passages from `Phase L1` pilot; enrich in `Phase L2`.

11. **`BLK-09` — `OFFLINE_PWA_BLOCKER` (P2)**
    - **Evidence:** `sw.js:98-103` returns `fetch(req)` for non-JS/CSS assets without `cache.put()`, so `assets/listening/*.jpg` are never cached for offline replay; `0` offline audio files exist.
    - **Fix & Timing:** Add runtime CacheStorage caching for `assets/listening/*.jpg` in `Phase L2` (requiring controlled `sw.js` `r28+` bump) and document online OS voice caveat for TTS.

12. **`BLK-11` — `UI_UX_LAYOUT_BLOCKER` (P2)**
    - **Evidence:** Responsive Playwright across `1366×768`, `768×1024`, `390×844`, `320×740` confirmed **0 horizontal overflow** and **44px+ buttons**, except `<summary>` (`Part Directions & Example`) measuring `19px` height on desktop/tablet and `38px` on mobile.
    - **Fix & Timing:** Set `min-height: 44px; display: flex; align-items: center` on Listening/Reading `<summary>` controls (`Phase L1`/`L2`).

*(No `HOLD` blockers requiring external third-party uncertainty outside owner audio strategy choice `DEC-10`, which is tracked cleanly under `BLK-01`.)*

---

## 6. Corpus Readiness Classification (All 337 Passages, Mutually Exclusive)

| Readiness Bucket | Under Authentic Audio Policy | Under Disclosed Synthetic TTS Policy | Part Breakdown & Notes |
|---|---:|---:|---|
| 1. Authentic Audio Eligible | **0** | **0** | `0` `.mp3`/`.wav`/`.ogg`/`.m4a` files exist |
| 2. Disclosed Synthetic TTS Eligible | **0** | **0** | `0` `approved` / `verified` records in `2.96.8` |
| 3. Active Audio-Incomplete | **240** | **0** | All `240` active passages have complete `segments[]` text for TTS, `0` recorded audio |
| 4. Active Content-Incomplete | *(subset of 240)* | **82** | `8` P1 (boilerplate trans) · `54` P2 (`39` title leak + short exp) · `15` P3 (`12` unaligned trans + short exp) · `5` P4 (short exp) |
| 5. Active Runtime-Incompatible | **0** | **0** | Schema valid (`710/710` `q.id`, `0` bad `answerIndex`); code bugs fixed in runtime (`BLK-04/05/06/07`) |
| 6. Active Awaiting Editorial Approval | **0** | **158** | `51` P2 · `53` P3 · `54` P4 (`430` Qs) — content-clean (incl. `23` P3 fixed once `\n` pairing lands); waiting on `DEC-09` review & approval |
| 7. Reserve (`reserve-pending-independent-review`) | **91** | **91** | `44` clean (`4` P1, `35` P2, `2` P3, `3` P4) + `47` with issues (`26` P3, `21` P4); `0/91` Workstream G rebalanced — stays quarantined for `Phase L3` |
| 8. Archived (`archived-duplicate`) | **6** | **6** | `part2-visitor-parking`, `batch025-part2-client-appointment`, `batch025-part2-equipment-status`, `lr-part2-56`, `lr-part2-550-01`, `lr-part4-550-04` |
| **Total Corpus** | **337** | **337** | `0 + 0 + 0 + 82 + 0 + 158 + 91 + 6 = 337` |

---

## 7. Consolidated Implementation Roadmap (Phases L1 → L2 → L3)

### Phase L1 — Player Hardening, Critical Bug Fixes & 42-Passage Pilot Unlock
- **Goal:** Restore a genuinely usable end-to-end Listening MVP across Parts 1–4, Mock Test `lr40`, Review Bank, and Dashboard `L` evaluation.
- **Concrete Changes:**
  1. Lock `DEC-10` (MVP launches with explicit Synthetic TTS disclosure; recorded audio scheduled for `Phase L3`).
  2. Harden `content.js` & `shared.js`: show clear inline + toast error alerts on missing `speechSynthesis`, empty `getVoices()`, or `onerror`; add `voiceschanged` hook; update subtitle on `#/listening` to disclose synthetic TTS; add `<summary>` `min-height: 44px`.
  3. Fix `BLK-05`: mask pre-submit Part 2 titles in `content.js:1187,1190` AND replace `39` `"Part 2 Q&A: ..."` titles in `listening-library-2.96.8.json` (or versioned bump `2.96.9`).
  4. Fix `BLK-06`: split `\n+` first in `pairTranscriptTranslations()` (`content.js:1060`) + author A–D Vietnamese translations for the `8` active Part 1 passages.
  5. Fix `BLK-07`: persist `rawSegments` for Parts 1–4 in `listeningConfirm()` (`content.js:1297`) + add `item.context` fallback in `reviewPlayAudio()` (`learn.js:1921`).
  6. Promote a curated **42-passage clean pilot** (`8` P1 + `12` P2 + `12` P3 + `10` P4 = `86` Qs, `>=80` `mockEligible:true`) after `DEC-09` second-person review, browser TTS spot-check, manifest SHA-1 update, and explicit owner approval.

### Phase L2 — Remaining Active Corpus Remediation, `lr100/lr200` Unlock & Offline Polish
- Expand `39` terse `<60`-char explanations, align remaining `12` Part 3 + `8` short Part 2 translations, and consider structured `choiceExplanations[]`.
- Add bounded runtime CacheStorage caching for `assets/listening/*.jpg` in `sw.js` (`r28+` bump).
- Run `DEC-09` review & promote remaining clean active passages to unlock `lr100` (`>=50` L Qs) and `lr200` (`>=100` L Qs).

### Phase L3 — Authentic Audio Pipeline, Seekable Player & Reserve Expansion
- Produce/record multi-speaker `.mp3`/`.opus` audio assets for Parts 1–4; introduce HTML5 `<audio>` player (scrubber, timer, single-play exam toggle, TTS offline fallback).
- Clean and rebalance the `91` Reserve passages (`0/91` rebalanced under WS-G; `33` summary translations `<0.65`; `32` short explanations) and promote verified batches.

---

## 8. Verification Summary (Strict Read-Only)

- `npm run build` → **PASS** (`node --check server.mjs`, all JS files & `sw.js`).
- `npm run lint` → **PASS** (`25` runtime files, `71` QA files, `5` core JSONs, `0` warnings, `0` errors).
- `node qa/verify_data_integrity.mjs` → **PASS** (`92` data files, `91/91` manifest SHA-1 match, `13` files in `assets/listening/`).
- `node qa/test_phase6c3_7_workstream_h_qid_migration.mjs` → Failed solely on stale check `sw.js not bumped to r22` (workspace is now at `r27`).
- `node qa/test_phase6c3_7_3_post_cutover_e2e.mjs` → **PASS** (Workstream H SRS/session migration, atomic rollback, `mockWrong` clearing, `finalizeMock`, conflict quarantine).
- **Playwright Live Chromium Audit (Unmodified + Controlled Route-Approved Simulation + Fault Injection + Responsive):** Verified `0` accessible passages in unmodified build, `0` voices in headless Chromium, silent failure under `speechSynthesis=undefined` and `onerror`, Part 2 title leak on `lr-part2-31`, Part 1 `transList` alignment bug, Review Bank Part 2/3 missing context replay (`BLK-07`), and `0` horizontal overflow across `1366×768`, `768×1024`, `390×844`, and `320×740`.

---

## 9. Scope Boundary & Workspace Integrity Confirmation

- Zero runtime source files, datasets, `assets/listening/*`, `data/manifest.json`, `sw.js`, QA scripts, or prior reports were modified.
- Zero passages were promoted or modified (`approved: 0`, `verified: 0`, `reserve: 91`, `missing: 240`, `archived-duplicate: 6`).
- Only the two authorized audit deliverables were created under `docs/reports/`.
