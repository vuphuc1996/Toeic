# FINAL MANUAL ACCEPTANCE & RELEASE GATE PACK

- **Project:** TOEIC Dictionary
- **Mode:** **STRICT READ-ONLY** (zero modifications to source, CSS, JS, HTML, tests, `data/**`, `assets/listening/**`, `sw.js`, or Listening governance)
- **Date:** 2027-01-01 (`2027-01-01T23:44:03-08:00`)
- **Service Worker:** `toeic-workspace-shell-v2.96.18-r30` (`39` shell assets, not bumped)
- **Overall Status:** **`CONDITIONAL_PASS`** (`RELEASE_READY: false`)
- **Listening State:** **`LOCKED`** (`0` approved / `0` verified / `0` owner-approved out of `337` active records)

---

## 1. Current Acceptance Status & Completed Work Reconciliation

Reconciled directly across all three original reports (`FULL_UI_UX_POLISH_AND_RESPONSIVE_HARDENING.{md,json}`, `FINAL_CROSS_PLATFORM_ACCEPTANCE_AUDIT.{md,json}`, `FINAL_ACCEPTANCE_REMEDIATION.{md,json}`) and live read-only disk verification:

| Dimension | Reconciled Value | Consistency Note |
| --- | --- | --- |
| P0 / P1 defects | `0 / 0` | Consistent across all 3 reports |
| P2 defects | `3` found in audit → **`0` open** (`3/3` fixed in remediation) | Remediation report correctly corrected prior line citations (`ux-polish.css:93 → 79`, `38 → 24`) and `42px` `clippedBottom` vs `54px` `scrollH - clientH` |
| P3 items (original) | `4` (`3 ACCEPTED_RISK`: `DEF-PWA-001`, `DEF-SW-001`, `DEF-META-001`; `1 DEFERRED`: `DEF-A11Y-003`) | Consistent MD ↔ JSON |
| P3 newly observed | `2` (`OBS-A11Y-004`, `OBS-A11Y-005`) | Consistent MD ↔ JSON; re-measured live below (`4.26:1` and `4.19:1`) |
| Changed file (remediation) | Only `assets/css/ux-polish.css` (`10535` B, SHA-256 `cac7173c1bb87e84205e353750f876286807241940a723015046009a4fb579d1`) | Verified on disk |
| Build / Lint / QA | Build PASS; Lint PASS (`0` warn / `0` err); **`28/28`** `package.json` QA suites PASS; `test_ux_polish_audit.mjs` PASS (`13` viewports, `0` overflow); `14` routes clean | Minor wording reconciliation: `FINAL_ACCEPTANCE_REMEDIATION.md:115` wrote "29 internal checks" for `run_qa.mjs`; actual JSON output has **30** boolean keys |
| Service Worker | `toeic-workspace-shell-v2.96.18-r30` (`39` shell assets); `r29 → r30`, offline reload, deep-links, IDB preservation, SWR CSS update all PASS | Consistent across reports |
| Protected Data SHA-256 | `data/**`: `count=92`, `sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`; `manifest.json`: `91/91` (`self_excluded=true`); `assets/listening/**`: `count=13`, `sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` | **Verified IDENTICAL** right now via `qa/verify_data_integrity.mjs` |
| Git / CI / Deployment | `.git` absent → **`LOCAL_GIT_UNAVAILABLE`** (`git` CLI `2.34.1` present, no repository) | Consistent |

---

## 2. Unresolved Defects, Observations & Accessibility Decision Register

No source modifications were made in this read-only turn. All live measurements below were extracted in headless Chromium using WCAG 2.1 relative luminance (`normal text ≥ 4.5:1`, `large text ≥ 24px or ≥ 18.66px bold ≥ 700 → ≥ 3.0:1`). No dark-theme CSS exists (`hasDarkModeCss: false`).

| ID | Location & Live Element | Font / Opacity / Large Text? | Foreground / Composited BG | Ratio (vs Threshold) | Status | Recommended Decision & Rationale |
| --- | --- | --- | --- | --- | --- | --- |
| `OBS-A11Y-004` | `assets/css/ux-polish.css:20` — `.brand small` (`"& Workspace"`) | `11.68px`, weight `500`, `opacity: 1` → **Normal** (`≥ 4.5:1`) | `rgb(108,123,147)` (`#6c7b93`) / `rgb(254,254,255)` | **`4.26:1`** (`4.29:1` on pure `#fff`) — **FAIL AA** | `DEFERRED` | **`DEFERRED_WITH_REASON`** *(promote to `FIX_BEFORE_RELEASE` only if strict zero-exception AA sign-off is required)*. Decorative subtitle directly under bold `"TOEIC Dictionary"` logo; `var(--mut)` (`#5f6e86`) would lift it to `5.13:1`. Owner must explicitly accept or schedule fix. |
| `OBS-A11Y-005` | `assets/css/ux-polish.css:115` — `.mut` outside `.card` across all 14 routes (only **1** visible match: `#/dashboard` `<span class="sm mut">Học hằng ngày & Kỹ năng</span>`) | `13.12px`, weight `500`, `opacity: 1` → **Normal** (`≥ 4.5:1`) | `rgb(104,119,144)` (`#687790`) / `rgb(243,246,252)` | **`4.19:1`** *(note: prior turn rounded to `4.20:1`; `.mut` inside white `.card` passes at `4.54:1`)* — **FAIL AA** | `DEFERRED` | **`DEFERRED_WITH_REASON`** *(promote to `FIX_BEFORE_RELEASE` if strict zero-exception AA sign-off is required)*. Affects 1 visible section eyebrow outside cards on `#/dashboard`. Switching `.mut` to `var(--mut)` (`#5f6e86`) lifts it to `4.78:1` on `#f3f6fc`. Owner must confirm. |
| `DEF-A11Y-003` | `index.html:5` — `<meta name="viewport" content="...maximum-scale=1,user-scalable=no...">` | Viewport policy | — | — | `DEFERRED` | **`DEFERRED_WITH_REASON`** — Intentional repository `fixed-scale-responsive` policy (enforced by `run_qa.mjs` & `test_phase6c3_8_8_responsive_zoom_policy.mjs`). iOS Safari ignores `user-scalable=no` since iOS 10; Android Chrome respects unless OS magnification overrides. Owner policy decision. |
| `DEF-PWA-001` | `assets/icons/icon-maskable.svg` | PWA asset | — | — | `ACCEPTED_RISK` | Vector master for `icon-maskable-512.png` (already declared in `manifest.webmanifest:33` & precached in `sw.js:9`); read by `qa/test_phase6c3_8_1_wave1_hardening.mjs:39`. No runtime risk. |
| `DEF-SW-001` | `sw.js:48,60,80-100` (`skipWaiting` / `clients.claim` / SWR) | SW lifecycle | — | — | `ACCEPTED_RISK` | `app.js:115` prompts reload on `controllerchange` while guarding unsaved inputs; SWR CSS update verified live. |
| `DEF-META-001` | `qa/screenshots/ux-polish/{before,after}` mtime `2027-01-02T06:35:23Z` | Metadata | — | — | `ACCEPTED_RISK` | Container sync timestamp only; zero user/runtime impact. |

---

## 3. Sidebar `1280×720` Scrolling Decision

Live read-only verification in headless Chromium at `1280×720`:

- **Type:** **Controlled internal sidebar scrolling** (NOT page-level overflow; `pageOverflowX: 0`, `pageDocScrollW: 1280`).
- **Sidebar CSS:** `position: sticky`, `height: 100dvh`, `overflow-y: auto`, `overflow-x: hidden`.
- **Exact Geometry:** `clientH: 720`, `scrollH: 744`, `overflowY: 24px`, `maxScrollTopReached: 24px`.
- **Item Reachability (`14` items, all `44px` tall):**
  - Before scroll: item #14 (`"Quản lý dữ liệu"`) spans `y: 690 → 734` (`14px` below `720px` + `10px` bottom padding = `24px`).
  - After programmatic scroll (`scrollTop: 24`): `y: 666 → 710` — **100% visible** inside `0..720` (`lastItemFullyVisibleAfterScroll: true`).
  - After keyboard focus (`last.focus()`): browser auto-scrolls `.sb` to `scrollTop: 14` — **100% visible** (`lastVisibleAfterFocus: true`).
- **Classification:** **`ACCEPTED_RISK` / `controlled_internal_scrolling`** — not a clipped or inaccessible defect. It intentionally preserves the `44px` touch-target minimum across all 14 menu items without reducing font sizes. *(Do NOT describe `1280×720` as zero-scroll; real-device laptop touchpad/touch scrolling should still be spot-checked in `DT-04` below.)*

---

## 4. Browser Engine Acceptance Matrix

Checked container `/ms-playwright`: `[".links", "chrome-headless-shell-linux64", "chromium_headless_shell-1247", "ffmpeg-1011", "skill"]`. No packages were installed in this read-only turn.

| Engine | Container Availability | Status | Environment Gap / Action Required |
| --- | --- | --- | --- |
| Chromium | **AVAILABLE** (`chromium_headless_shell-1247`) | `PASS` *(automated headless only)* | Physical desktop Chrome / Android Chrome still `NOT_TESTED` |
| WebKit (Safari / iOS / iPadOS) | **NOT AVAILABLE** | `BLOCKED` | Missing Playwright WebKit binary. Run locally: `npx playwright install webkit` + test real macOS/iOS/iPadOS Safari |
| Firefox (Gecko) | **NOT AVAILABLE** | `BLOCKED` | Missing Playwright Firefox binary. Run locally: `npx playwright install firefox` + test real desktop Firefox |
| Microsoft Edge (Chromium) | **NOT AVAILABLE** | `NOT_TESTED` | Manual test required on Windows/macOS Edge |

*(Chromium results are **never** substituted as proof for Safari/WebKit or Firefox.)*

---

## 5. Real-Device Acceptance Checklist (All `NOT_TESTED`)

Common preconditions: Deployed/local HTTPS URL serving `toeic-workspace-shell-v2.96.18-r30`, cleared or recorded prior cache state. Record tester name, exact OS/browser version, screenshot/screen recording, and actual result before changing status from `NOT_TESTED`.

### iPhone (Safari iOS)
| ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Evidence Required | Tester | Browser / Device | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `IPH-01` | Portrait & landscape layout + safe area | Safari iOS, iPhone with notch/Dynamic Island | Open `#/dashboard`, `#/dictionary`, `#/reading`; rotate portrait ↔ landscape | No horizontal overflow; bottom nav & header respect safe-area insets; no clipped labels | — | Screenshots (both orientations) | — | — | `NOT_TESTED` |
| `IPH-02` | Virtual keyboard handling | Safari iOS | Tap search input in `#/dictionary` and `#/buddy`; type `"agreement"`; dismiss keyboard | Input visible above keyboard; bottom nav/FAB do not trap input; layout recovers cleanly | — | Screen recording | — | — | `NOT_TESTED` |
| `IPH-03` | Modal dialog & focus | Safari iOS | Tap profile `#who` button; edit name or dismiss; tap bottom-nav sheet (`Học tập`, `Cấu hình`) | Modal fits viewport, scrolls internally if needed, closes cleanly without background scroll lock | — | Screenshots / video | — | — | `NOT_TESTED` |
| `IPH-04` | Navigation & PWA offline | Safari iOS | Add to Home Screen → open standalone → turn on Airplane Mode → cold-launch & visit `#/settings`, `#/listening` | App launches offline from `r30`, saved profile/progress intact, Part 1 example image loads | — | Screen recording in Airplane Mode | — | — | `NOT_TESTED` |
| `IPH-05` | Listening Synthetic TTS playback | Safari iOS, unmuted | Open allowed Listening test/workbench (`qa/listening-pilot-reviewer.html` locally) and test Play/Stop/Retry & voice picker | English voices listed (or honest `no-voices` state); Synthetic TTS disclosure clear; audio audible & controllable | — | Audio clip/video + selected voice name | — | — | `NOT_TESTED` |

### iPad (Safari iPadOS)
| ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Evidence Required | Tester | Browser / Device | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `IPD-01` | Portrait & landscape layout + Dictionary 2-column split | Safari iPadOS | Open `#/dictionary` in portrait (`768×1024`-class) and landscape (`1024×768`-class); select `"charge"` | Results list and detail pane display side-by-side in both orientations with no clipping | — | Screenshots (both) | — | — | `NOT_TESTED` |
| `IPD-02` | Split View / Stage Manager resize | Safari iPadOS | Resize Safari between full screen, 2/3, 1/2, and 1/3 Split View on `#/dashboard`, `#/dictionary`, `#/reading` | Clean transition between desktop/tablet/mobile layouts; search state preserved; 0 horizontal overflow | — | Screen recording | — | — | `NOT_TESTED` |
| `IPD-03` | Desktop-class browsing, sidebar & nested scroll | Safari iPadOS | Navigate all 14 items via sidebar; test `#/reading` multi-doc sticky pane | All 14 items reachable; scrolling feels natural with no stuck nested scroll traps | — | Video / notes | — | — | `NOT_TESTED` |
| `IPD-04` | Charts, tables & modals | Safari iPadOS | Open `#/dashboard` (goal ring, 7-day chart, eval table), `#/data`, and `#who` modal | Crisp typography, tabular numbers aligned, no overlapping chart labels or clipped modal buttons | — | Screenshots | — | — | `NOT_TESTED` |

### Android Phone (Chrome)
| ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Evidence Required | Tester | Browser / Device | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `AND-01` | Chrome portrait/landscape & safe area | Chrome on Android phone | Visit `#/dashboard`, `#/dictionary`, `#/grammar`, `#/listening`; rotate | 0 horizontal overflow; bottom nav clear; display scaling behaves cleanly | — | Screenshots | — | — | `NOT_TESTED` |
| `AND-02` | Virtual keyboard & touch targets | Chrome on Android phone | Open search, flashcards, buddy input; tap all bottom-nav & header buttons + `Chi tiết kỹ thuật` | All interactive targets comfortably tappable (≥ 44px); keyboard does not break layout | — | Screen recording | — | — | `NOT_TESTED` |
| `AND-03` | Android TTS & offline PWA | Chrome on Android phone | Install PWA, test TTS voice list & audio playback (if testing workbench), then Airplane Mode cold open | Voices audible or honest empty-voice feedback; offline launch & IndexedDB intact | — | Video + voice list note | — | — | `NOT_TESTED` |

### Android Tablet (Chrome)
| ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Evidence Required | Tester | Browser / Device | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `TAB-01` | Portrait/landscape tablet layout | Chrome on Android tablet | Test `#/dashboard`, `#/dictionary` split, `#/reading` 3-doc passage in both orientations | Tablet grid & rail align cleanly; no dead slots or horizontal scroll | — | Screenshots | — | — | `NOT_TESTED` |
| `TAB-02` | Navigation & scrolling | Chrome on Android tablet | Tap compact rail / drawer items across all 14 routes; scroll long grammar/reading lessons | Smooth navigation and scrolling; active indicator clear | — | Video / notes | — | — | `NOT_TESTED` |

### Laptop / Desktop (Chrome, Edge, Firefox, Safari)
| ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Evidence Required | Tester | Browser / Device | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `DT-01` | Chrome & Edge viewport matrix | Desktop Chrome & Edge | Test `1280×720`, `1366×768`, `1440×900`, `1920×1080` across key routes | Clean layout; `0` horizontal overflow; `1366×768`+ sidebar shows all 14 items without scrollbar | — | Screenshots | — | — | `NOT_TESTED` |
| `DT-02` | Firefox & macOS Safari parity | Desktop Firefox & Safari | Repeat `DT-01` + test `<dialog>`, backdrop blur, SVG charts, fonts, offline SW | Visual and functional parity; no Gecko/WebKit rendering bugs | — | Screenshots | — | — | `NOT_TESTED` |
| `DT-03` | Extreme long content & charts | Desktop browser | View `"key performance indicator"`, `"charge"`, 3-doc Part 7 Reading, populated Dashboard (`>100%` goal) | No wrapping breakages, no `NaN%`, crisp tabular numbers | — | Screenshots | — | — | `NOT_TESTED` |
| `DT-04` | Keyboard navigation & `1280×720` sidebar scroll | Desktop at `1280×720` | `Tab` through sidebar down to `"Quản lý dữ liệu"`; open `#who` with `Enter`, close with `Escape` | Focus ring clearly visible; sidebar scrolls smoothly to reveal item #14 (`24px` internal scroll); `Escape` closes modal | — | Video / notes | — | — | `NOT_TESTED` |

---

## 6. Listening Human Review Gate (`LOCKED`)

**Existing Reviewer Tooling Found (DO NOT recreate):**
- **Workbench:** `qa/listening-pilot-reviewer.html` — serve locally and open `http://localhost:3000/qa/listening-pilot-reviewer.html` (in-memory only, zero writes to app storage/caches, excluded from GitHub Pages).
- **Automated harness:** `qa/test_listening_pilot_review_harness.mjs`
- **Human worksheet & workbench specs:** `docs/reports/PHASE_6C_3_8_18D_HUMAN_INDEPENDENT_LISTENING_REVIEW.md`, `docs/reports/PHASE_6C_3_8_18E_LISTENING_PILOT_REVIEW_WORKBENCH.md`
- **Pilot scope:** `42` passages (`8` Part 1, `12` Part 2, `12` Part 3, `10` Part 4), `86` questions, `8` Phase 18B findings, `14` Synthetic TTS targets (`lr-part3-05`, `lr-part4-05`, `lr-part4-07`, `lr-part4-08`, `lr-part4-09`, `lr-part4-10`, `lr-part4-11`, `mega-part3-04`, `mega-part4-01`, `mega-part4-02`, `mega-part4-03`, `part3-budget-review`, `part3-client-presentation`, `part3-interview-arrangement`), `11` learner-journey steps.
- **Current governance (`data/listening/listening-library.json`, `337` records):** `91` `reserve-pending-independent-review`, `240` `MISSING`, `6` `archived-duplicate`; `ownerApprovalStatus`: `337` `MISSING`. **`0` approved, `0` verified, `0` owner-approved.**

### Distinct Review Tiers (NEVER Treat as Equivalent)
| Tier | Performed By | What It Proves | Current Status |
| --- | --- | --- | --- |
| 1. AI automated review | Scripts / automated harnesses | Structural integrity, IDs, playback sequencing, quarantine gates | `PASS` (automated scope only) |
| 2. AI self-review | AI model reading text/code | Prior editorial drafting (Phase 18A/18B/18C) — **cannot** replace human sign-off | Completed historically (non-authoritative) |
| 3. Independent human review | Real qualified person who did not implement Phase 18 | English accuracy, Vietnamese translation, audio-transcript-key consistency, pedagogy | **`NOT_TESTED`** (required) |
| 4. Physical-device listening test | Real person on physical iPhone/iPad/Android/desktop | Real TTS voice pronunciation (times, currency, %, phone numbers, URLs), `no-voices` handling, audio clarity | **`NOT_TESTED`** (required) |
| 5. Owner review & approval | Project owner | Formal decision to flip `editorialStatus` / `ownerApprovalStatus` and unlock Listening | **`PENDING_APPROVAL`** |

### Human Reviewer Execution Checklist
- [ ] Run local server and open `http://localhost:3000/qa/listening-pilot-reviewer.html` on a real device/browser with English TTS voices.
- [ ] Record reviewer name/ID, role/experience, date, device/OS, browser version, available English voices, and selected voice.
- [ ] Review all **42 passages** & **86 questions**: check EN text, VI translation, Part 1 images (`8/8`), blind answer-key reveal, explanations, and verify no ambiguity between audio/transcript/key.
- [ ] Confirm **8 Phase 18B findings** (`before`/`after` diffs) are reasonable.
- [ ] Listen to all **14 Synthetic TTS targets** — specifically verify times, currency, percentages, phone numbers, and URLs.
- [ ] Verify **Synthetic TTS disclosure** wording (`"Giọng đọc tổng hợp"` / `"Âm thanh được tạo bởi trình duyệt..."` / expandable `"Web Speech API · Synthetic TTS"`).
- [ ] Test **no-voices / playback error / retry / Stop / Play** behaviors honestly (do not mark PASS if voice is missing or robotic/unclear).
- [ ] Complete the **11-step learner flow** (play, answer, score, Review Bank) in permitted review mode.
- [ ] Export `listening-pilot-human-review-YYYY-MM-DD.json` and submit to owner for formal decision. *(Do NOT flip any passage to `VERIFIED` or `APPROVED` automatically.)*

---

## 7. Git, CI & Deployment Gate Checklist (`LOCAL_GIT_UNAVAILABLE`)

Current environment check: `git version 2.34.1` binary is present, **but `.git` directory does not exist** (`hasGitDir: false`) → **`LOCAL_GIT_UNAVAILABLE`**. No commit, push, CI run, or live deployment can be claimed here.

After the owner commits and pushes audited workspace files to `main` externally, record evidence for each step:

- [ ] **Commit SHA on `main`:** `______________________________` (verify `assets/css/ux-polish.css` SHA-256 `cac7173c1bb87e84205e353750f876286807241940a723015046009a4fb579d1`)
- [ ] **Push confirmation:** Confirm `origin/main` points to the exact commit SHA above.
- [ ] **GitHub Actions run:** Run ID / URL `______________________________` (ensure no cancelled concurrency run).
- [ ] **QA workflow result:** Confirm build, lint, data integrity, and QA suites PASS on CI; confirm `qa/` excluded from `_site/` Pages artifact.
- [ ] **Pages deployment:** Confirm deployment job succeeded for the exact SHA.
- [ ] **Live URL response:** Verify HTTP 200 and clean load on production URL (no console/404 errors).
- [ ] **Live Service Worker version:** Verify DevTools → Application → Cache Storage shows `toeic-workspace-shell-v2.96.18-r30` (`39` assets) and `toeic-workspace-data-v1` untouched.
- [ ] **Post-deploy data integrity:** Re-verify `data/**` SHA-256 (`ae78eead...`), `manifest.json` (`91/91`), `assets/listening/**` SHA-256 (`e332389d...`), and Listening remains `LOCKED`.

---

## 8. Acceptance Evidence Matrix (11 Separated Gates)

Allowed statuses: `PASS`, `FAIL`, `NOT_TESTED`, `BLOCKED`, `PENDING_APPROVAL`, `ACCEPTED_RISK`.

| Gate | Status | Evidence | Date | Tester / Owner | Scope | Limitations |
| --- | --- | --- | --- | --- | --- | --- |
| `IMPLEMENTATION_COMPLETE` | **`PASS`** | 3/3 P2 fixed in `assets/css/ux-polish.css`; `r30` intact; read-only verified | 2027-01-01 | Engineering audit | UI/UX polish + P2 remediation | Does not cover Listening content approval |
| `AUTOMATED_QA_VERIFIED` | **`PASS`** | Build, lint (`0/0`), `28/28` QA suites, `test_ux_polish_audit.mjs` (13 viewports), 14-route sweep, data integrity, SW offline/IDB/SWR CSS | 2027-01-01 | Automated (Chromium headless) | Chromium + Node static/runtime checks | Emulation only; WebKit/Firefox excluded |
| `BROWSER_COMPATIBILITY_VERIFIED` | **`BLOCKED`** | Only Chromium installed in `/ms-playwright`; WebKit and Firefox absent; Edge not tested | 2027-01-01 | Unassigned | Chromium only | Safari/WebKit, Firefox, Edge untested |
| `REAL_DEVICE_VERIFIED` | **`NOT_TESTED`** | `0` physical-device test cases executed (`IPH-*`, `IPD-*`, `AND-*`, `TAB-*`, `DT-*`) | — | Unassigned | Real hardware | All 18 manual test cases pending |
| `ACCESSIBILITY_VERIFIED` | **`ACCEPTED_RISK`** *(partial)* | P2 `.page-h p` (`4.78:1`) & `.gt` (`5.13:1`) **PASS**; `OBS-A11Y-004` (`4.26:1`), `OBS-A11Y-005` (`4.19:1`), `DEF-A11Y-003` (zoom policy) open for owner sign-off | 2027-01-01 | Owner decision pending | Automated contrast + keyboard check | Screen reader (VoiceOver/TalkBack/NVDA) & owner decision on 2 `DEFERRED` contrast notes pending |
| `HUMAN_REVIEW_VERIFIED` | **`NOT_TESTED`** | `qa/listening-pilot-reviewer.html` ready; `0` human-verified passages | — | Independent human reviewer | 42 passages / 86 questions / 14 TTS targets | AI reviews do not satisfy this gate |
| `OWNER_APPROVAL_VERIFIED` | **`PENDING_APPROVAL`** | `ownerApprovalStatus: MISSING` on all `337` active Listening records; `OBS-A11Y-004/005` & `DEF-A11Y-003` pending sign-off | — | Project owner (`vuphuc1996@gmail.com`) | Release & Listening lock | Formal owner sign-off required |
| `GIT_COMMIT_VERIFIED` | **`BLOCKED`** | `.git` absent (`LOCAL_GIT_UNAVAILABLE`) | 2027-01-01 | Owner / external Git | Workspace commit state | Cannot verify commit SHA or push |
| `CI_VERIFIED` | **`NOT_TESTED`** | Cannot access GitHub Actions from container | — | Owner / GitHub Actions | `main` CI workflow | Pending external push & run check |
| `DEPLOYMENT_VERIFIED` | **`NOT_TESTED`** | No live deployment check executed | — | Owner | GitHub Pages / live URL | Pending post-CI deployment smoke check |
| `RELEASE_READY` | **`PENDING_APPROVAL`** | Overall status remains **`CONDITIONAL_PASS`** (`RELEASE_READY: false`) | 2027-01-01 | Owner | Entire app release | Blocked by browser, device, human review, owner approval, and Git/CI/deploy gates |

---

## 9. Final Owner Action List (Ordered)

1. **Decide on deferred accessibility notes** (`OBS-A11Y-004` `.brand small` `4.26:1`, `OBS-A11Y-005` `.mut` outside card `4.19:1`, and `DEF-A11Y-003` viewport zoom policy): sign off as `ACCEPTED_RISK`/`DEFERRED_WITH_REASON`, or schedule a tiny 2-line CSS edit before release.
2. **Confirm `1280×720` sidebar policy** as `controlled_internal_scrolling` (`24px`, all 14 items reachable by mouse/touch/keyboard at `44px`).
3. **Run missing browser engines locally** (`npx playwright install webkit firefox`) and execute `DT-01`–`DT-04` across Chrome, Edge, Firefox, and Safari.
4. **Execute real-device checklist** (`IPH-01`–`05`, `IPD-01`–`04`, `AND-01`–`03`, `TAB-01`–`02`) and attach screenshots/recordings with exact OS/browser versions.
5. **Run independent human Listening review** via `http://localhost:3000/qa/listening-pilot-reviewer.html`, export `listening-pilot-human-review-YYYY-MM-DD.json`, and decide whether to keep Listening `LOCKED` for initial release or approve reviewed pilot passages.
6. **Commit/push to `main` externally**, verify GitHub Actions QA CI + Pages deployment + live SW `r30` + post-deploy SHA-256 integrity.
7. **Flip `RELEASE_READY` only after** all required gates above contain signed evidence.
