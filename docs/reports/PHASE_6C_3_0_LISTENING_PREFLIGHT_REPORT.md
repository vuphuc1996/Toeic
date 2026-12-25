# PHASE 6C.3.0 — LISTENING PRE-REMEDIATION SAFETY PREFLIGHT REPORT

## A. Baseline and Inventory

- **Repository:** `vuphuc1996/Toeic` *(request header abbreviated `vuphuc1996/Toe`; canonical workspace/report name matches Phase 6C.2C)*
- **Branch:** `main`
- **Report Date:** `2026-12-25`
- **Expected Baseline Parent SHA:** `07a6208920b9219766366eb7d2e2902a4be94ec3`
- **Phase 6C.2A Implementation SHA:** `710f1a6af823d4c8db934493bd230d6fa12d3b49`
- **Candidate Backup SHA:** `120259d96773bca267c0f9e918e4c398a45f14ba` *(untouched)*
- **Manifest Version:** `2.96.6`
- **Mode:** `STRICT READ-ONLY` (`readOnly: true`, `sourceMutation: false`, `candidateModified: false`, `qaExecuted: false`, `waveAStarted: false`, `step6Executed: false`)
- **Local Git Status:** `LOCAL_GIT_UNAVAILABLE` *(sandbox has no `.git`; remote commit, branch, and deployment state are not inferred)*

*Evidence distinction:* the baseline parent SHA is the verified 40-character parent commit prior to Phase 6C.2B; workspace evidence reflects direct read-only checks performed on `2026-12-25`; protected checksums are SHA-256 digests proving zero mutation; manifest integrity values are SHA-1 tokens inside `data/manifest.json`.

### Listening Inventory & Status Breakdown

- **Listening:** **`337` passages** · **`710` questions** · **`562` segments**
  - `approved`: **`0`**
  - `verified`: **`0`**
  - `reserve-pending-independent-review`: **`94`**
  - `missing`: **`243`**
  - `other`: **`0`**
- **Reading (reference):** `162` total (`77` approved, `12` verified, `22` reserve-pending-independent-review, `13` archived-reading-part5, `10` internal-editorial-reviewed, `28` missing)
- **Part 5 (reference):** `4,003` total (`3,389` approved, `508` verified, `106` archived-duplicate)

### Protected Checksum Baselines

| Asset | Files | SHA-256 | Extra | Status |
|---|---:|---|---|---|
| `data/**` | `89` | `95e217c9f4f7fbe06e4db229c8ff8b14983e5fb5fe58633931e89a7b95de8332` | — | UNCHANGED |
| `assets/listening/**` | `13` | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | — | UNCHANGED |
| `data/listening/listening-library.json` | `1` | `4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656` | SHA-1 `5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0` (matches manifest v`2.96.6`) | UNCHANGED |

---

## B. Owner Decision Lock (`DEC-01`–`DEC-09`)

Source: finalized Step 4 reports (`docs/reports/PHASE_6C_2C_OWNER_DECISION_AND_SCOPE_LOCK.{md,json}`), dated **`2026-12-25`**, explicit owner confirmation in this conversation.

- **Authorization scope:** policy and remediation-scope authorization only (`policyAuthorizationOnly: true`)
- **`blanketReleaseApproval`:** `false`
- **`physicalDeletionAuthorized`:** `false`
- **Passages promoted:** **`0` approved**, **`0` verified**

| ID | State | Original Recommendation | Owner-Confirmed Decision |
|---|---|---|---|
| `DEC-01` | `OWNER_CONFIRMED` | Quarantine/retire both v1 records (keep IDs); retain both `-v2` records in reserve pending independent review. | Quarantine `batch025-part2-client-appointment` and `batch025-part2-equipment-status`; retain original records, IDs, and history (no deletion); keep both `-v2` records in reserve. |
| `DEC-02` | `OWNER_CONFIRMED` | Quarantine `lr-part2-550-01`, `lr-part4-550-04`, one of (`lr-part2-550-10` / `lr-part2-56`), and one of reserve parking pair. | Keep `mega-part2-01` / quarantine `lr-part2-550-01`; keep `mega-part4-02` / quarantine `lr-part4-550-04`; **keep `lr-part2-550-10` / quarantine `lr-part2-56`**; **keep `batch027-part2-parking-access` / quarantine `part2-visitor-parking`**. Preserve all IDs/history; no deletion. |
| `DEC-03` | `OWNER_CONFIRMED` | Reclassify `lr-part2-50` from `QUARANTINE` to `HOLD`, fix defects, and keep both. | **Keep both `lr-part2-22` and `lr-part2-50`; reclassify `lr-part2-50` to `HOLD` (not quarantine)** to fix EN-only translation, title/stem leak, `answerIndex` bias, and explanation quality. |
| `DEC-04` | `OWNER_CONFIRMED` | Keep all 8 valid variant pairs; similarity alone never deletes valid items. | Keep all 8 valid `CONTENT_VARIANT` pairs and preserve the complete audit record of all 9 findings (`DUP-VAR-02` malformed v1 handled by `DEC-01`, retain `-v2`). Similarity alone never deletes or quarantines items. |
| `DEC-05` | `OWNER_CONFIRMED` | Allow 4–5 Qs in Practice, keep Mock Test strictly 3/passage (`mockEligible:false` on extras), keep all practiced items in Review Bank. | Keep 4–5 Qs in Practice on all 10 Part 4 passages; Mock Test strictly 3/passage (`mockEligible:false` preserved on 13 extras); keep all practiced items in Review Bank. |
| `DEC-06` | `OWNER_CONFIRMED` | Apply wording/title edits only (no photo replacement needed). | No photo replacement on the 4 Part 1 nuance photos; wording/title edits only. |
| `DEC-07` | `OWNER_CONFIRMED` | Accept easy distractors for A2–B1 warm-up or authorize optional hardening batch. | Accept easy Part 1 distractors for A2–B1 warm-up Practice in initial release (subject to independent answer verification); improve before official Mock Test use; no silent Mock Test eligibility. |
| `DEC-08` | `OWNER_CONFIRMED` | Backfill deterministic `listening:<passageId>:<1-based-index>` before first promotion. | Backfill 664 missing `q.id` values (`512` + `152`) in a later approved wave with collision checks and Review Bank preservation via planned `phase6c3-listening-srs-id-v1` migration. |
| `DEC-09` | `OWNER_CONFIRMED` | Strict promotion gate before any `approved`/`verified` transition. | Zero passages promoted until defects remediated, 2nd-person semantic review complete, TTS spot-check passes, QA/regression/performance checks pass, and owner explicitly approves the specific release batch. |

---

## C. Six-Record Quarantine Preflight *(Plan Only — Not Executed)*

- **Proposed status:** **`archived-duplicate`** (reuses repository status already used by 106 Part 5 records and already excluded in `qa/test_phase6c2a_listening_p0.mjs:418`).
- **Physical deletion:** **NO** — retain original records, IDs, content, and history.
- **Release allowlist:** `LISTENING_RELEASE_STATUSES = ['approved', 'verified']` (`isListeningReleaseEligible()`, `assets/js/modules/shared.js:443-444`), enforced in Practice (`content.js:819`), Mock Test (`learn.js:2006,2094`), and AI handoff (`content.js:1425-1433`).
- **`/data` inventory counter gap:** `summarizeListeningInventory()` (`shared.js:449-461`; rendered by `screens.js:297,436`) currently groups any status other than `''`, `'approved'`, `'verified'`, or `'reserve-pending-independent-review'` under `other` (`"trạng thái khác"`). **Proposed Wave A companion change:** count `'archived-duplicate'` separately as **`quarantined`** on `/data` without modifying `LISTENING_RELEASE_STATUSES`.

| # | Quarantine Target | Current Status | Decision | Retained Partner |
|---:|---|---|---|---|
| 1 | `batch025-part2-client-appointment` | `reserve-pending-independent-review` | `DEC-01` | `batch025-part2-client-appointment-v2` |
| 2 | `batch025-part2-equipment-status` | `reserve-pending-independent-review` | `DEC-01` | `batch025-part2-equipment-status-v2` |
| 3 | `lr-part2-550-01` | `missing` | `DEC-02` | `mega-part2-01` |
| 4 | `lr-part4-550-04` | `missing` | `DEC-02` | `mega-part4-02` |
| 5 | `lr-part2-56` | `missing` | `DEC-02` | `lr-part2-550-10` |
| 6 | `part2-visitor-parking` | `reserve-pending-independent-review` | `DEC-02` | `batch027-part2-parking-access` |

---

## D. Review Bank Migration Preflight *(Plan Only — Not Implemented)*

- **Storage path:** IndexedDB `sessions` (`questionReviewBank` via `setSession(BANK_KEY, bank)` at `assets/js/modules/sessions.js:43`), synchronously mirrored to `localStorage['tw.sessions.mirror.v1']` with dirty flag `localStorage['tw.sessions.pending.v1'] = '1'` and recovered by `initSessions()` on reload.
- **Key formats:** legacy `listening:${pid}:q${idx}` → canonical `listening:${pid}:${qid}` (`assets/js/modules/review-bank.js:40-41`); Mock Test uses `_key = L:${it.id}:${qi}` (`learn.js:2013,2101`); `bank.history` capped at `500` entries (`h.id`).
- **Migration ID:** **`phase6c3-listening-srs-id-v1`** (reusing `migrateGrammarReviewBank()` pattern at `review-bank.js:602-696`).
- **Archive strategy:** archive `bank.archivedItems[oldKey]` (`superseded: false`, `migratedTo: newKey`, `archiveReason: 'listening-schema-id-normalized'`); stamp migrated record with `legacySrsKey`, `migratedFromKey`, `migratedAt`; commit atomically once via `setSession(BANK_KEY, bank)`.
- **Safeguards:** preserve review counts, repetitions, lapses, due dates, last-review timestamps, historical answers, event IDs/timestamps, archive records, and migration provenance; avoid double-counting on key collisions (dedupe matching `last`; otherwise sum counters, keep latest snapshot, keep earliest `due` if unresolved wrong); make repeated runs strictly idempotent; recover safely offline/on reload; skip malformed entries safely; handle `localStorage` ~5 MB quota gracefully while keeping IndexedDB writes; leave non-Listening Review Bank records byte-identical.
- **Display shuffle note:** `content.js:423-429` applies random `p2Perms` for Part 2; `content.js:432` applies deterministic `displayPerm('L:' + it.id + ':' + qi, ch.length)` for Part 3/4.

---

## E. Question ID Audit *(No IDs Backfilled)*

- **Total questions:** `710` — **`46`** existing `q.id` (all canonical; all in reserve: `4` P2, `21` P3, `21` P4) · **`664`** missing (`512` missing-status + `152` reserve).
- **Missing breakdown by Part:** Part 1: `8 + 4 = 12` · Part 2: `107 + 34 = 141` (`4` present) · Part 3: `204 + 63 = 267` (`21` present) · Part 4: `193 + 51 = 244` (`21` present).
- **Canonical format:** `listening:<passageId>:<1-based-question-index>`.
- **Collision audit:** `0` duplicates among existing IDs · `0` proposed-vs-existing collisions · `0` collisions among proposed IDs (`batch025-part2-*:1` vs `-v2:1` distinct).
- **`choiceIds` inventory:** `280` missing · `117` `abcd` · `313` namespaced · `0` other.
- **Stability rule:** question order inside every passage must be frozen before Wave G backfill.

---

## F. Part 3 Segmentation Audit *(No Segments Split)*

- **Scope:** `lr-part3-51` through `lr-part3-81` (`31` passages).
- **Results:** Clean splits **`31/31`** · Exact roundtrip matches **`31/31`** · Anomalies **`0`** · Vietnamese translation 1:1 alignment **`31/31`** (`23` × `4/4`, `8` × `3/3`).
- **TTS path:** `buildListeningAudioParts()` (`shared.js:475-560`, lines `513-526`) already invokes `parseDialogueTurns()` + `resolveTurnVoiceSlot()`, preserving speaker identity (`Man`/`Woman`, `voice: 'male'/'female'`) for multi-voice TTS and post-submit transcripts.

---

## G. `answerIndex` and Explanation Audit *(No Choices Modified)*

- **Missing biased batches (`A/B/C/D`):** `mega-part2` (`4/0/0/0`), `lr-part2` (`66/0/0/0`), `lr-part2-550` (`9/3/0/0`), `mega-part3` (`0/9/3/0`, 2/4 all-same), `mega-part4` (`0/11/1/0`, 3/4 all-same), `lr-part3` (`96/26/1/0`, 38/41 all-same), `lr-part4` (`82/27/5/0`, 33/38 all-same), `lr-part3-550` (`2/21/7/0`, 3/10 all-same), `lr-part4-550` (`0/15/8/1`, 3/8 all-same).
- **Reserve batches with skew (`A/B/C/D`):** `part2 [reserve]` (`16/7/3/0`), `part3 [reserve]` (`18/20/13/0`), `part4 [reserve]` (`12/17/10/0`), `batch025-part3` (`2/3/4/0`), `batch025-part4` (`1/5/3/0`), `batch027-part2` (`3/5/0/0`), `batch027-part3` (`3/6/3/0`).
- **Explicit `A/B/C/D` explanation references:** **`20` questions** across the 710-question library require letter remapping if choices are reordered.
- **Safety rule:** never rebalance `answerIndex` for cosmetic symmetry alone. Before any change: (1) verify correct answer semantically against audio/transcript (or photo), (2) verify all distractors, (3) preserve choice identity, (4) ensure `choices[newIdx]` maps to the original correct choice, (5) update `choiceIds`, (6) remap explanation `A/B/C/D` references, and (7) record `choiceOrderRevision`.

---

## H. Performance Baseline: Step 3A (`MEASURED` — Node.js JSON Parsing Benchmark)

- **Environment:** Node.js `v22.24.0` · Source: `data/listening/listening-library.json`
- **Raw size:** `949868` bytes (`927.60546875` KB) · **Gzip size:** `165000` bytes (`161.1328125` KB)
- **`JSON.parse()` samples (`n = 10`, 1 warm-up excluded, ms):** `[7.892581, 7.73411, 5.140139, 7.318507, 4.996457, 4.591122, 6.346312, 4.777799, 3.023372, 3.103706]`
- **Median:** **`5.068298 ms`** · **Min:** **`3.023372 ms`** · **Max:** **`7.892581 ms`**
- *Note: Node.js JSON parsing benchmark only; do not equate with full browser startup.*

---

## I. Performance Baseline: Step 3B (`PARTIAL` — Chromium / Playwright)

- **Environment:** Chromium `155.0.8059.12` · Playwright `1.66.1` · Node.js `v22.24.0` · Route: `#/listening`
- **Cold navigation (3 isolated ephemeral contexts):**
  - `DOMContentLoaded`: `[179.9, 139.3, 144.9]` ms · median **`144.9 ms`**
  - `window.load`: `[189.6, 148.3, 155.3]` ms · median **`155.3 ms`**
  - Total *(includes 700 ms post-render settle wait; NOT pure app startup latency)*: `[1094.4, 1030.26, 1040.33]` ms · median **`1040.33 ms`**
  - Listening JSON resource: HTTP `200`, `fromServiceWorker: false`, `Content-Encoding: gzip`, transfer `165300` B, encoded `165000` B, decoded `949868` B, duration `[28.7, 27.8, 28.3]` ms (median **`28.3 ms`**)
- **Isolated synthetic browser fetch + parse probe** *(NOT total app startup)*:
  - `fetch` + `res.text()`: `[62.2, 61.5, 66.4]` ms · median **`62.2 ms`**
  - `JSON.parse()`: `[5.6, 2.7, 3.3]` ms · median **`3.3 ms`**
- **Warm navigation (3 reloads):**
  - `DOMContentLoaded`: `[155.4, 39.6, 35.7]` ms · median **`39.6 ms`**
  - `window.load`: `[162.9, 44.4, 39.9]` ms · median **`44.4 ms`**
  - Total *(includes 900 ms post-render settle wait)*: `[1068.89, 956.5, 955.5]` ms · median **`956.5 ms`**
  - Initial priming visit: `1` server request; all 3 warm reloads: `0` server requests, `0` Playwright network response events, `0` ResourceTiming entries (reused from app `CacheStorage`).
- **CacheStorage:**
  - `toeic-workspace-data-v1`: `3` entries, `1066048` B, contains `listening-library.json` (`949868` B)
  - `toeic-workspace-shell-v2.96.18-r19`: `34` entries, `877101` B, does **not** contain `listening-library.json`
- **Browser heap (`PARTIAL`):** `performance.memory` returned `usedJSHeapSize = 10000000` B before, after init, and after warm reloads. Coarse `10 MB` Chromium security bucketing + uncontrolled GC; fine-grained delta is **`NOT_MEASURED`**. `performance.measureUserAgentSpecificMemory()` unavailable (`crossOriginIsolated: false`, API absent).
- **Image lazy loading (`NOT_MEASURED`):** `1` app shell icon rendered, `0` Listening images rendered, `0` `assets/listening` requests (blocked by LIS-02 / `0` approved or verified passages).
- **Listening Practice (`NOT_MEASURED` populated pool):** route loaded cleanly; `0` eligible passages, `0` eligible questions.

---

## J. Performance Baseline: Step 3C (`PARTIAL` — Mock Test Pool)

- **Production inspection:** `assets/js/modules/learn.js`, `assets/js/modules/shared.js`, `assets/js/data/loader.js` (`MK_MODES`, `dedupPool()`, `buildMockPool(mode)`, `mockMode()`, `restoreMockPool()`). `lr40` = `20+20`, `lr100` = `50+50`, `lr200` = `100+100`; built lazily on mode selection; strict `approved`/`verified` allowlist; excludes `mockEligible:false`; shuffled + deduplicated; throws `LISTENING_MOCK_UNAVAILABLE` when Listening pool `< half`.
- **Real UI results:** `#/mocktest` default Part 5 load: **`1596.53 ms`**. Click-to-blocker: `lr40` **`539.55 ms`**, `lr100` **`311.91 ms`**, `lr200` **`83.89 ms`** (decreasing due to loader cache warming). All 3 reported `0` eligible out of `20`/`50`/`100`. Populated real UI startup: **`NOT_MEASURED_RELEASE_GATE_BLOCKED`**.
- **Synthetic benchmarks (`PARTIAL` — isolated in-memory simulation; `buildMockPool()` is unexported and coupled to UI/session state):**
  - Fixture: Listening `337` passages (`697` eligible Qs + `13` `mockEligible:false`), Reading `127` passages (`508` Qs), Part 5 `3897` approved Qs (`lPoolCount = 697`, `rPoolCount = 4405`).
  - **`lr40`** (`40` Qs): `[4.34, 15.171, 3.246, 2.9, 2.818, 2.949, 6.698, 7.747, 6.407, 5.982]` ms · median **`5.161 ms`** (min `2.818`, max `15.171`) · heap `43197128` → `56317584` B (`+13120456` B, uncontrolled GC)
  - **`lr100`** (`100` Qs): `[5.359, 3.505, 2.59, 2.6, 2.638, 5.68, 5.836, 5.753, 5.706, 6.457]` ms · median **`5.52 ms`** (min `2.59`, max `6.457`) · heap `58116984` → `57922760` B (`-194224` B, uncontrolled GC)
  - **`lr200`** (`200` Qs): `[3.276, 3.494, 2.83, 2.635, 2.896, 2.98, 2.815, 2.881, 2.884, 4.382]` ms · median **`2.89 ms`** (min `2.635`, max `4.382`) · heap `41835712` → `41845648` B (`+9936` B, uncontrolled GC)

---

## K. SHA-1 Integrity Performance

- **Manifest v`2.96.6`:** expected SHA-1 **`5a378a0e0847aeb27d7c10a3bcb5a6b30f8896c0`** === calculated SHA-1 (**MATCH**); SHA-256 **`4223e73203435acd29fc82e65088a366bc74b464508c489c04efde30f8814656`** (**MATCH**).
- **Cache/SW note:** `DATA_PATHS.listening` (`loader.js:279`) has no `?v=` query param; `sw.js:66` skips `data/**`; `syncIntegrity` (`loader.js:118-137`) evicts stale entries only after `manifest()` revalidation.
- **Node.js `crypto` benchmark** (`n = 10`, 1 warm-up excluded, separate from browser Web Crypto):
  - *Cold manifest:* manifest read + parse `[1.674, 1.604, 1.582, 1.927, 1.706, 1.633, 1.483, 1.066, 1.48, 1.488]` (median **`1.593 ms`**, min `1.066`, max `1.927`) · file read `[0.5, 0.428, 0.405, 0.417, 0.406, 0.416, 0.551, 0.862, 2.084, 2.042]` (median **`0.464 ms`**, min `0.405`, max `2.084`) · SHA-1 only `[2.08, 2.06, 2.127, 2.176, 1.968, 2.232, 1.455, 1.346, 1.348, 1.851]` (median **`2.014 ms`**, min `1.346`, max `2.232`) · total cold `[4.254, 4.092, 4.115, 4.52, 4.08, 4.282, 3.488, 3.273, 4.912, 5.381]` (median **`4.184 ms`**, min `3.273`, max `5.381`)
  - *Loaded manifest:* file read `[2.197, 2.062, 2.26, 2.141, 1.442, 2.674, 2.118, 2.33, 1.281, 2.07]` (median **`2.129 ms`**) · SHA-1 only `[1.58, 1.239, 2.032, 1.368, 1.917, 1.318, 1.398, 1.958, 2.314, 1.238]` (median **`1.489 ms`**) · total w/ file read `[3.777, 3.301, 4.292, 3.509, 3.36, 3.992, 3.516, 4.288, 3.595, 3.308]` (median **`3.555 ms`**) · pure in-memory buffer SHA-1 `[1.257, 1.193, 1.588, 1.276, 1.212, 1.227, 1.463, 1.293, 1.234, 1.244]` (median **`1.25 ms`**)
- **Real production browser Web Crypto helpers (`assets/js/data/loader.js`):**
  - *Before manifest loaded (`verifyAllCachedSha1()`):* **`1.9 ms`** · `total: 5`, `ok: 0`, `failed: 0`, **`skipped: 5`** (`missing_expected_sha1`). **NOT a successful cold SHA-1 verification.**
  - *Manifest load (`loader.manifest()`):* **`19.4 ms`** (includes HTTP fetch, parse, and cache).
  - *Single Listening check (`verifyCachedEntrySha1('data/listening/listening-library.json')`, `n = 10`):* `[8.5, 14.4, 9.9, 10.3, 9.9, 11.2, 8.9, 14.3, 9.2, 8.0]` ms · median **`9.9 ms`** (min `8.0`, max `14.4`) · `ok: true`, `bytes: 949868`, expected === actual.
  - *All-cache check (`verifyAllCachedSha1()`, `n = 10`):* `[93.8, 103, 89.3, 96.1, 89.5, 104.8, 90.1, 93.8, 90.4, 88.5]` ms · median **`92.1 ms`** (min `88.5`, max `104.8`) · `total: 6`, **`5 OK`, `0` failed, `1` skipped** (`data/manifest.json` has no SHA-1 entry; all six were **not** verified).

---

## L. Performance Limitations

1. **Real populated Mock Test startup:** `NOT_MEASURED_RELEASE_GATE_BLOCKED` (zero eligible Listening records).
2. **Synthetic `lr40/lr100/lr200`:** `PARTIAL` (`buildMockPool()` is unexported and coupled to module/UI state).
3. **Fine-grained browser heap:** `NOT_MEASURED` (coarse 10 MB Chromium `performance.memory` buckets and uncontrolled GC).
4. **Listening image lazy loading:** `NOT_MEASURED` (no Listening images rendered under current release gate).
5. **Populated Listening Practice pool:** `NOT_MEASURED` (zero eligible passages).
6. **First production `verifyAllCachedSha1()` call:** 5 entries skipped (`missing_expected_sha1`); no valid cold verification timing established.
7. **Browser all-cache verification:** `5 OK`, `0` failed, `1` skipped (`data/manifest.json` has no SHA-1 entry).
8. **Deep semantic review gap:** 223 of 243 missing passages outside the 20-passage pilot have not yet received deep second-person human semantic review.
9. **Local git unavailable:** `LOCAL_GIT_UNAVAILABLE`.

---

## M. Wave A–H Dependencies

| Wave | Scope | Depends On | Status |
|---|---|---|---|
| **Wave 0** | Baseline and preflight (complete before any data changes) | — | **COMPLETE** |
| **Wave A** | Six approved quarantine records (`archived-duplicate`, no deletion, preserve IDs/history) + `/data` inventory counter | Wave 0 | NOT_STARTED |
| **Wave B** | Part 1 wording/title corrections (`DEC-06`) and Part 3 segmentation (`31` passages) | Wave A | NOT_STARTED |
| **Wave C** | Part 2 stem and translation spoiler remediation (incl. `lr-part2-50`) | Wave A | NOT_STARTED |
| **Wave D** | Translation completion and canonical `question`-field normalization (preserve `mockEligible:false` on 13 Part 4 extras) | Wave B, Wave C | NOT_STARTED |
| **Wave E** | Explanation enrichment | Wave D | NOT_STARTED |
| **Wave F** | Semantic answer verification and safe `answerIndex` correction (remap 20 letter refs + sync `choiceIds` + `choiceOrderRevision`) | Wave E | NOT_STARTED |
| **Wave G** | Question ID backfill (`664` missing, collision check) and `phase6c3-listening-srs-id-v1` Review Bank migration | Wave F | NOT_STARTED |
| **Wave H** | Independent review, TTS spot-check, QA, regression, performance, and explicit per-batch owner release approval (`DEC-09`) | Wave G | NOT_STARTED |

---

**STOP BOUNDARY:** Step 5 is complete (documentation-only update to `PHASE_6C_3_0_LISTENING_PREFLIGHT_REPORT.{md,json}`). Phase 6C.2C reports, data, media, runtime, manifest, Service Worker, QA, workflow, and package files were not modified. **Step 6** and **Wave A** remain **`NOT STARTED`**.
