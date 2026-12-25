# PHASE 6C.3.0 — LISTENING PRE-REMEDIATION SAFETY PREFLIGHT REPORT

- **Repository:** `vuphuc1996/Toeic`
- **Branch:** `main`
- **Expected Baseline HEAD:** `07a6208920b9219766366eb7d2e2902a4be94ec3`
- **Phase 6C.2A Implementation SHA:** `710f1a6af823d4c8db934493bd230d6fa12d3b49`
- **Candidate Backup SHA:** `120259d96773bca267c0f9e918e4c398a45f14ba` *(untouched)*
- **Date:** `2026-12-25`
- **Mode:** `STRICT READ-ONLY` (`sourceMutation: false`, `candidateModified: false`, `qaExecuted: false`, `waveAStarted: false`)
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(sandbox has no `.git`; remote state not inferred)*

---

## 1. Protected Asset Integrity (Verified Before & After)

| Asset | Files | Size / SHA-1 | SHA-256 | Status |
|---|---:|---|---|---|
| `data/**` | 89 | — | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | UNCHANGED |
| `assets/listening/**` | 13 | 12 JPGs (`2,907,697` B / `2.77 MB`) | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | UNCHANGED |
| `data/listening/listening-library.json` | 1 | `949,868` B · SHA-1 `5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0` *(matches `data/manifest.json`)* | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | UNCHANGED |

---

## 2. Owner-Confirmed Decisions Summary (`DEC-01`–`DEC-09`)

Recorded in `PHASE_6C_2C_OWNER_DECISION_AND_SCOPE_LOCK.{md,json}` on **`2026-12-25`** via explicit owner confirmation in this conversation. **Policy and scope authorization only — `0` passages promoted to `approved` or `verified`.**

| ID | State | Confirmed Policy |
|---|---|---|
| `DEC-01` | `OWNER_CONFIRMED` | Quarantine `batch025-part2-client-appointment` & `batch025-part2-equipment-status`; keep IDs/history (no deletion); keep both `-v2` in reserve. |
| `DEC-02` | `OWNER_CONFIRMED` | Keep `mega-part2-01` / quarantine `lr-part2-550-01`; keep `mega-part4-02` / quarantine `lr-part4-550-04`; keep `lr-part2-550-10` / quarantine `lr-part2-56`; keep `batch027-part2-parking-access` / quarantine `part2-visitor-parking`. |
| `DEC-03` | `OWNER_CONFIRMED` | Keep **both** `lr-part2-22` & `lr-part2-50`; reclassify `lr-part2-50` to `HOLD` (fix EN-only translation, title/stem leak, `answerIndex` bias, explanation). |
| `DEC-04` | `OWNER_CONFIRMED` | Keep all 8 valid `CONTENT_VARIANT` pairs (`DUP-VAR-02` v1 handled by `DEC-01`, keep `-v2`). Similarity alone never deletes/quarantines. |
| `DEC-05` | `OWNER_CONFIRMED` | Keep 4–5 Qs in Practice across 10 Part 4 passages; Mock Test strictly 3/passage (`mockEligible:false` preserved on 13 extras); keep all practiced items in Review Bank. |
| `DEC-06` | `OWNER_CONFIRMED` | No photo replacement for 4 Part 1 nuance photos; wording/title edits only. |
| `DEC-07` | `OWNER_CONFIRMED` | Accept easy Part 1 distractors for A2–B1 warm-up Practice in initial release (subject to independent answer verification); improve before official Mock Test use. |
| `DEC-08` | `OWNER_CONFIRMED` | Backfill `q.id = listening:<passageId>:<1-based-question-index>` for all 664 missing (`512` missing + `152` reserve) before first promotion, with collision check & safe Review Bank migration. |
| `DEC-09` | `OWNER_CONFIRMED` | Strict promotion gate: defects fixed + 2nd reviewer check + TTS spot-check + QA/regression/perf gates + explicit owner approval of specific release batch. |

---

## 3. Current Editorial Status & Runtime Filters

| Dataset | Total | Status Breakdown |
|---|---:|---|
| Listening | 337 (710 Qs, 562 segs) | `0` approved · `0` verified · `94` reserve-pending-independent-review · `243` missing · `0` other |
| Reading | 162 | `77` approved · `12` verified · `22` reserve-pending-independent-review · `13` archived-reading-part5 · `10` internal-editorial-reviewed · `28` missing |
| Part 5 | 4,003 | `3,389` approved · `508` verified · `106` archived-duplicate |

- **Release gate helper:** `isListeningReleaseEligible()` (`assets/js/modules/shared.js:443-444`) enforces `LISTENING_RELEASE_STATUSES = new Set(['approved', 'verified'])`.
- **Callsites:** Practice (`assets/js/screens/content.js:819`), Mock Test (`assets/js/screens/learn.js:2006-2015`, `2094-2104`), AI handoff (`assets/js/screens/content.js:1425-1433`, operates on `currentListening()`).
- **Inventory display:** `summarizeListeningInventory()` (`assets/js/modules/shared.js:449-461`), rendered by `assets/js/screens/screens.js:297,436`.

---

## 4. Six-Record Quarantine Design (`Wave A`)

- **Recommended `editorialStatus`:** **`'archived-duplicate'`** — reuses the existing repository convention already used by 106 Part 5 records and already verified excluded by `qa/test_phase6c2a_listening_p0.mjs:418`. No new status enum is required.
- **Automatic runtime exclusion:** `isListeningReleaseEligible()` excludes `'archived-duplicate'` from Practice, Mock Test, and AI handoff without relaxing `LISTENING_RELEASE_STATUSES`.
- **Gap found (`/data` inventory counter):** `summarizeListeningInventory()` (`shared.js:449-461`) currently buckets any status other than `''`, `'approved'`, `'verified'`, or `'reserve-pending-independent-review'` under `other` (`"trạng thái khác"`). In Wave A, include a small companion runtime update extending `summarizeListeningInventory()` and `/data` row labeling (`screens.js:297,436`) to report `'archived-duplicate'` separately as **`quarantined`**.
- **Owner-approved targets (zero physical deletions; IDs and history preserved):**

| Passage ID | Current Status | Has `q.id`? | Decision | Retained Partner |
|---|---|---|---|---|
| `batch025-part2-client-appointment` | `reserve-pending-independent-review` | yes | `DEC-01` | `batch025-part2-client-appointment-v2` |
| `batch025-part2-equipment-status` | `reserve-pending-independent-review` | yes | `DEC-01` | `batch025-part2-equipment-status-v2` |
| `lr-part2-550-01` | `missing` | no | `DEC-02` | `mega-part2-01` |
| `lr-part4-550-04` | `missing` | no | `DEC-02` | `mega-part4-02` |
| `lr-part2-56` | `missing` | no | `DEC-02` | `lr-part2-550-10` |
| `part2-visitor-parking` | `reserve-pending-independent-review` | no | `DEC-02` | `batch027-part2-parking-access` |

---

## 5. Review Bank Storage & Key Migration Design

- **Storage path:** `BANK_KEY = 'questionReviewBank'` stored in IndexedDB `sessions` via `setSession(BANK_KEY, bank)` (`assets/js/modules/sessions.js:43`), synchronously mirrored to `localStorage['tw.sessions.mirror.v1']` with dirty flag `localStorage['tw.sessions.pending.v1'] = '1'` and recovered by `initSessions()` on reload.
- **Key formats:** legacy `listening:${pid}:q${idx}` → canonical `listening:${pid}:${qid}` (`assets/js/modules/review-bank.js:40-41`). `bank.history` is capped at 500 entries (`h.id`); Mock Test uses `_key = L:${it.id}:${qi}` (`learn.js:2013,2101`).
- **Pattern to reuse:** Mirror `migrateGrammarReviewBank()` (`review-bank.js:602-696`) with migration ID **`phase6c3-listening-srs-id-v1`**:
  - Archive old record at `bank.archivedItems[oldKey]` (`superseded: false`, `migratedTo: newKey`, `archiveReason: 'listening-schema-id-normalized'`).
  - Write migrated record carrying `legacySrsKey`, `migratedFromKey`, `migratedAt`.
  - Append entry to `bank.migrations` and commit once atomically via `setSession(BANK_KEY, bank)`.
- **Conflict & edge-case rules:**
  - **Both `oldKey` and `newKey` present:** Merge without double-counting when `last` matches; otherwise sum counters, retain latest snapshot, and keep earliest `due` if unresolved wrong.
  - **Malformed/missing fields:** Skip safely and log anomaly.
  - **Quota (`~5 MB` `localStorage`):** Emit non-fatal warning and keep IndexedDB write intact.
  - **Offline / reload idempotency:** Re-running produces zero duplicate writes or counter inflation.
  - **Display shuffle note:** `content.js:423-429` applies random `p2Perms` for Part 2; `content.js:432` applies deterministic `displayPerm('L:' + it.id + ':' + qi, ch.length)` for Part 3/4.
- **Required test matrix (Wave H):** legacy-only migration + archive pointer; dual-key identical `last` merge; dual-key distinct-attempt sum + earliest `due`; malformed entry skip; double-run idempotency; reload recovery from `tw.sessions.pending.v1 = '1'`; byte-identity of Grammar/Reading/Part 5/Vocab Review Bank records.

---

## 6. `q.id` Inventory & Collision Audit (All 710 Questions)

- **Total:** `710` questions — **`46`** have `q.id` (all in reserve: `4` P2, `21` P3, `21` P4) · **`664`** missing (`512` missing-status + `152` reserve).
- **Missing breakdown by Part:**
  - Part 1: `8` missing + `4` reserve = **`12`**
  - Part 2: `107` missing + `34` reserve = **`141`** (`4` already present)
  - Part 3: `204` missing + `63` reserve = **`267`** (`21` already present)
  - Part 4: `193` missing + `51` reserve = **`244`** (`21` already present)
- **Format compliance:** **`46/46`** existing IDs already match `listening:<passageId>:<1-based-question-index>` (`0` non-canonical, `0` duplicate existing IDs).
- **Collision check:** **`0`** collisions with existing IDs and **`0`** collisions among proposed IDs (`batch025-part2-*:1` vs `-v2:1` remain distinct).
- **`choiceIds` inventory (710 Qs):** `280` missing · `117` `abcd` · `313` namespaced · `0` other.
- **Stability rule:** Freeze question order within each passage before Wave G backfill; editing choice text or transcript never changes `q.id`.

---

## 7. Part 3 Embedded `M:`/`W:` Segmentation Safety Plan

- **Scope:** `31` passages (`lr-part3-51`..`lr-part3-81`).
- **Split check:** Using `/(?=(?:^|\s)[MW]:\s*)/`, **`31/31`** split cleanly with **`31/31`** exact normalized word-for-word roundtrip match and **`0`** anomalies.
- **Vietnamese alignment:** **`31/31`** already align 1:1 line-for-line (`23` passages with `4 turns / 4 trLines`; `8` passages with `3 turns / 3 trLines`).
- **TTS compatibility:** `buildListeningAudioParts()` (`shared.js:475-560`, lines `513-526`) already runs `parseDialogueTurns()` + `resolveTurnVoiceSlot()`, so canonical `Man`/`Woman` segments with `voice: 'male'/'female'` cleanly integrate with multi-voice TTS and post-submit transcripts.
- **Sequencing:** Complete Wave B segmentation **before** Wave D/E edits to minimize conflict surface.

---

## 8. `answerIndex` Bias & Explanation Letter-Ref Plan

- **Missing biased batches:** `mega-part2` (`4/0/0/0`), `lr-part2` (`66/0/0/0`), `lr-part2-550` (`9/3/0/0`), `mega-part3` (`0/9/3/0`, 2/4 all-same), `mega-part4` (`0/11/1/0`, 3/4 all-same), `lr-part3` (`96/26/1/0`, 38/41 all-same), `lr-part4` (`82/27/5/0`, 33/38 all-same), `lr-part3-550` (`2/21/7/0`, 3/10 all-same), `lr-part4-550` (`0/15/8/1`, 3/8 all-same).
- **Reserve batches with skew (no D in several):** `part2 [reserve]` (`16/7/3/0`), `part3 [reserve]` (`18/20/13/0`), `part4 [reserve]` (`12/17/10/0`), `batch025-part3` (`2/3/4/0`), `batch025-part4` (`1/5/3/0`), `batch027-part2` (`3/5/0/0`), `batch027-part3` (`3/6/3/0`).
- **Explicit letter references:** **`20` questions** across the 710-question library reference `A/B/C/D` in `explanation` and **must** be remapped whenever choices are reordered.
- **Safety note:** `content.js:421-440` already shuffles choices at display time. Never rebalance solely for cosmetic symmetry — verify semantic correctness first, assert `choices[newIdx] === oldChoices[oldIdx]`, update `choiceIds`, remap letter refs, and record `choiceOrderRevision`.

---

## 9. Measured Performance Baseline (Read-Only)

**Environment:** Chromium `155.0.8059.12` (`/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell`), Node `v22.24.0`, Linux, ephemeral port-0 HTTP server with gzip (zero temp files, zero screenshots).

| Metric | Measured Value | Notes / Caveats |
|---|---|---|
| Listening payload | `949,868` B raw (`927.6 KB`) / `165,000` B gzip (`161.1 KB`) | `transferSize: 165,300` B |
| Node `JSON.parse` (n=5) | `[15.2, 17.17, 10.22, 10.13, 10.8]` ms | Baseline reference |
| Cold `#/listening` `routeMs` (n=5) | `[954, 816, 800, 814, 795]` ms (median **`814 ms`**) | Isolated browser contexts |
| Cold fetch / fetchText / parse | `fetch`: `[32.6, 36.2, 28.6, 27.3, 31.0]` ms · `text`: `[63.2, 62.7, 68.9, 66.8, 67.7]` ms · `parse`: `[4.3, 4.5, 5.0, 5.1, 4.9]` ms (median **`4.9 ms`**) | — |
| Cold `#/listening` `performance.memory` | `9.54 MB` bucket | Quantized headless bucket (non-precise-memory-info) |
| Warm `#/listening` reload | first `678 ms` · repeated (n=3) `[668, 688, 701]` ms (median **`688 ms`**) | — |
| CacheStorage (`toeic-workspace-data-v1`) | `3` entries = `1,066,048` B | `categories.json` (`5,000` B), `robot-library.json` (`111,180` B), `listening-library.json` (`949,868` B) |
| `verifyAllCachedSha1()` on `#/listening` | **`1.4 ms`** (`0` ok, `0` failed, `3` skipped: `missing_expected_sha1`) | `data/manifest.json` is not fetched on `#/listening` |
| SHA-1 check w/ loaded manifest | **`NOT_MEASURED_WITH_LOADED_MANIFEST`** | Must be measured in Wave H / promotion gate |
| Part 1 lazy images (intercepted eligible view) | **`1` JPG fetched** on initial load (`part1-meeting-documents.jpg`) | `loading="lazy" decoding="async"`; 12 JPGs on disk = `2.77 MB` |
| Mock Test pool build (intercepted, `l=499`, `r=4504`, n=5) | `lr40`: `[758.6, 3.5, 3.2, 4.4, 12.9]` ms · `lr100`: `[5.1, 5.4, 4.1, 3.0, 3.9]` ms · `lr200`: `[2.9, 2.4, 7.5, 1.9, 1.2]` ms | First `lr40` sample includes cold fetch of Part 5 & Reading |
| Unmocked `#/mocktest` heap | `usedMB: 20.69` / `totalMB: 26.32` | Live `lr40/lr100/lr200` UI start is **`NOT_MEASURED`** (blocked by LIS-02 with `0` eligible Listening items) |

---

## 10. Manifest, CacheStorage & Offline Safety

- **`data/manifest.json` version:** `2.96.6`; `integrity['data/listening/listening-library.json']` = **`5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0`** *(verified exact match with live file SHA-1)*.
- **Cache-busting gap:** `DATA_PATHS.listening` (`assets/js/data/loader.js:279`) has **no `?v=` query param** (unlike `reading` `?v=2.96.18-r7`).
- **Service Worker & syncIntegrity:** `sw.js:66` skips `data/**`; `loader.js:118-137` (`syncIntegrity`) evicts stale `mem`, `sessionStorage`, and `CacheStorage` only after `manifest()` is revalidated.
- **Required per-wave steps:**
  1. Recompute `manifest.integrity['data/listening/listening-library.json']` SHA-1 after every Listening data wave.
  2. Consider adding/bumping `?v=` on `DATA_PATHS.listening` in `loader.js` for cache-busting independent of manifest reload.
  3. Bump `sw.js` `CACHE_VERSION` only when runtime JS/CSS/HTML changes.
  4. Verify cold/warm offline behavior and confirm Reading, Grammar, Vocabulary, and Part 5 cache entries remain untouched.

---

## 11. Wave Dependency Graph (`Wave 0` & `Waves A–H`)

| Wave | Scope | Depends On | Status |
|---|---|---|---|
| **Wave 0** | Safety baseline, owner decision lock & read-only preflight *(this phase)* | — | **COMPLETE** |
| **Wave A** | Quarantine 6 records (`'archived-duplicate'`, preserve IDs/history) + companion `/data` `quarantined` count fix | Wave 0 | NOT_STARTED |
| **Wave B** | Part 1 wording/title edits (`DEC-06`) + split 31 `lr-part3-51..81` embedded `M:`/`W:` dialogues | Wave A | NOT_STARTED |
| **Wave C** | Part 2 stem/spoiler & title-leak cleanup (incl. `lr-part2-50` per `DEC-03`) | Wave A | NOT_STARTED |
| **Wave D** | Part 2 EN→VI translations (incl. `lr-part2-50`) | Wave B, Wave C | NOT_STARTED |
| **Wave E** | Part 3/4 translation expansion + `prompt`→`question` normalization + preserve `mockEligible:false` (`DEC-05`) | Wave B, Wave D | NOT_STARTED |
| **Wave F** | Substantive explanations + semantic answer verification | Wave E | NOT_STARTED |
| **Wave G** | Deterministic `answerIndex` rebalance + remap 20 letter refs + sync `choiceIds` + `choiceOrderRevision` | Wave F | NOT_STARTED |
| **Wave H** | Backfill 664 `q.id` (collision check) + Review Bank migration (`phase6c3-listening-srs-id-v1`) + manifest SHA-1 (+ optional `?v=`) + QA/perf/TTS/2nd-person review + owner release-batch gate (`DEC-09`) | Wave G | NOT_STARTED |

---

## 12. Risks & Unresolved Technical Questions

- 223 of 243 missing passages outside the 20-passage pilot have NOT yet received deep second-person human semantic review.
- `verifyAllCachedSha1()` skipped all 3 cached entries on `#/listening` because `data/manifest.json` is not fetched on that route; decide whether diagnostics should pre-fetch `manifest.json`.
- Decide whether Wave A should add `?v=` to `DATA_PATHS.listening` alongside manifest SHA-1 updates.
- Live unmocked `lr40/lr100/lr200` UI startup timing remains `NOT_MEASURED` until at least one Listening batch is promoted.
- Confirm batch size/priority for independent second-person review and TTS spot-check prior to any promotion after Wave H.
- Confirm whether Wave G should also rebalance mild skew in reserve batches (no D in several reserve batches).
- Local sandbox has no `.git` (`LOCAL_GIT_UNAVAILABLE`); per-wave git isolation/revert must happen outside this sandbox.

---

**STOP BOUNDARY:** Phase 6C.3.0 strict read-only preflight is **COMPLETE**. Wave A has **NOT** started. Zero data, asset, runtime, QA, workflow, manifest, or Service Worker files were modified.
