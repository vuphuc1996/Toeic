# FINAL ACCEPTANCE REMEDIATION — TARGETED P2 FIXES & P3 RISK TRIAGE

- **Project:** TOEIC Dictionary
- **Mode:** Targeted P2 remediation + P3 risk triage (no broad redesign; `data/**` and `assets/listening/**` untouched)
- **Date:** 2027-01-01 (`2027-01-01T23:29:45-08:00`)
- **Service Worker Version:** `toeic-workspace-shell-v2.96.18-r30` (39 shell assets — **not bumped**, SWR verified)
- **Overall Determination:** **`CONDITIONAL_PASS`** (`RELEASE_READY: false`)
- **Listening Release State:** **`LOCKED`** (`0` approved / `0` verified / `0` owner-approved of `337` active library records)

---

## 1. Before / After Summary

| Metric | Before | After |
| --- | --- | --- |
| P0 / P1 defects | `0 / 0` | `0 / 0` |
| P2 defects open | **`3`** | **`0`** (`3` fixed) |
| P3 items (original) | `4` | `4` triaged (`3 ACCEPTED_RISK`, `1 DEFERRED`) |
| P3 newly observed (out-of-scope) | `0` | `2` (`DEFERRED`, unmodified) |
| Source files changed | — | **`1`** (`assets/css/ux-polish.css`) |
| `data/**` SHA-256 | `ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d` (`count=92`) | **IDENTICAL** |
| `assets/listening/**` SHA-256 | `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1` (`count=13`) | **IDENTICAL** |
| Automated QA suites (`package.json`) | `28/28 PASS` | **`28/28 PASS`** |
| `overallStatus` | `CONDITIONAL_PASS` | **`CONDITIONAL_PASS`** (`RELEASE_READY: false`) |

---

## 2. Release Gate Status Flags

| Flag | Value | Basis |
| --- | --- | --- |
| `IMPLEMENTATION_COMPLETE` | `true` | All 3 registered P2 defects fixed in `assets/css/ux-polish.css`; 4 P3s triaged |
| `AUTOMATED_QA_VERIFIED` | `true` | Build, lint (`0 warnings / 0 errors`), `28/28` QA suites, `test_ux_polish_audit.mjs`, data integrity, 14 routes, contrast, sidebar, SW offline/IDB, and SWR CSS checks PASS |
| `BROWSER_COMPATIBILITY_VERIFIED` | `false` | Headless Chromium only; WebKit (Safari) and Firefox unavailable in container |
| `REAL_DEVICE_VERIFIED` | `false` | Zero physical iPhone, iPad, Android phone/tablet, or desktop hardware tests |
| `HUMAN_REVIEW_VERIFIED` | `false` | Listening human review and owner sign-off pending (`LOCKED`) |
| `GIT_COMMIT_VERIFIED` | `false` | `LOCAL_GIT_UNAVAILABLE` (no `.git` directory) |
| `CI_VERIFIED` | `false` | Cannot trigger or inspect GitHub Actions without Git/CI access |
| `DEPLOYMENT_VERIFIED` | `false` | Cannot verify live deployment from this environment |
| `RELEASE_READY` | `false` | Remains **`CONDITIONAL_PASS`** |

---

## 3. Source Files Changed

| File | Before (bytes / SHA-256) | After (bytes / SHA-256) | Scope of Change |
| --- | --- | --- | --- |
| `assets/css/ux-polish.css` | `10295` / `8e58595c0420ae87d7c627382769d8db7a1798d200899ad2ff2eb8f0eca1c680` | `10535` / `cac7173c1bb87e84205e353750f876286807241940a723015046009a4fb579d1` | `.gt` `color: var(--mut)` (line 24); `.page-h p` `color: var(--mut)` (line 79); added `@media(min-width:1024px) and (max-height:840px)` (lines 187–191) |

No JavaScript, HTML, manifest, Service Worker, test, `data/**`, or `assets/listening/**` files were modified.

---

## 4. P2 Defect Register & Verification (Before → After)

### 4.1 Contrast Verification Method
Computed styles (`color`, `backgroundColor`, `backgroundImage`, `opacity`, `fontSize`, `fontWeight`) were extracted in headless Chromium (`1366×768`) with ancestor alpha compositing. Ratios use the WCAG 2.1 relative luminance formula `(L1 + 0.05) / (L2 + 0.05)` with sRGB linearization (`c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4`). Normal text requires **≥ 4.5:1**; large text (`≥ 24px`, or `≥ 18.66px` bold `≥ 700`) requires **≥ 3.0:1**. No dark theme CSS rules exist (`hasDarkModeCss: false`).

| Defect ID | Selector & Actual Location | Typography / Large Text? | Opacity | Before (FG / BG → Ratio) | After (FG / BG → Ratio) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `DEF-A11Y-001` | `.page-h p` (`ux-polish.css:79`; *prior report cited line 93*) | `14.56px`, weight `500` → **No** (`≥ 4.5:1`) | `1` | `#6b7890` on `#f3f6fc` → **`4.11:1`** *(gradient peak `3.89:1`)* — **FAIL** | `var(--mut)` (`#5f6e86`) on `#f3f6fc` → **`4.78:1`** *(gradient peak `4.52:1`)* — **PASS** | **FIXED** |
| `DEF-A11Y-002` | `.gt` (`ux-polish.css:24`; *prior report cited line 38*) | `10.24px`, weight `700` → **No** (`≥ 4.5:1`) | `1` | `#758399` on `.sb` `rgb(254,254,255)` → **`3.81:1`** *(pure `#fff`: `3.84:1`)* — **FAIL** | `var(--mut)` (`#5f6e86`) on `.sb` `rgb(254,254,255)` → **`5.13:1`** *(pure `#fff`: `5.17:1`)* — **PASS** | **FIXED** |

Other sampled controls remained compliant: `.card:not(.dark) .mut` (`4.54:1`), `.nv` inactive (`5.94:1`), `.nv[aria-current=page]` (`6.67:1`), `.app-footer` (`4.78:1`). Verified `.page-h p` computes to `rgb(95, 110, 134)` across all 14 routes.

### 4.2 Sidebar Overflow Root Cause & Geometry (`DEF-UI-001` — **FIXED**)
**Root cause:** At `1366×768` (and `1024×768`), the 14 sidebar items (`14 × 44px = 616px`) plus `.brand` (`46px` + `10px` margin), 3 `.gt` headers (`3 × 29px = 87px`), `18 × 2px` flex gaps (`36px`), and `.sb` padding (`14px + 12px = 26px`) totaled `821px` (`scrollHeight = 822px`), overflowing `768px` by **`54px`** *(prior report's `42px` was `clippedBottom`, excluding `12px` bottom padding)*.

**Fix:** Added desktop-only `@media(min-width:1024px) and (max-height:840px)` tightening `.sb` top/bottom padding to `10px`, `gap: 0`, `.brand` `min-height: 42px; margin-bottom: 4px`, and `.gt` `padding: 6px 12px 2px; line-height: 1.25`. Zero menu items removed, zero font sizes reduced, all 14 nav items retain `min-height: 44px`, and mobile/tablet/1440×900+ remain untouched.

| Viewport | Display | Before (`scrollH / clientH / overflowY`) | After (`scrollH / clientH / overflowY`) | Min `.nv` Height | Doc Overflow-X |
| --- | --- | --- | --- | --- | --- |
| `1366×768` | `flex` | `822 / 768 / 54px` (`clippedBottom: 42`) | **`768 / 768 / 0px`** (`clippedBottom: -10`) | `44px` (14 items) | `0` |
| `1024×768` | `flex` | `822 / 768 / 54px` | **`768 / 768 / 0px`** | `44px` (14 items) | `0` |
| `1280×720` | `flex` | `822 / 720 / 102px` | **`744 / 720 / 24px`** *(44px floor respected)* | `44px` (14 items) | `0` |
| `1440×900` | `flex` | `900 / 900 / 0px` (`clippedBottom: -12`) | **`900 / 900 / 0px`** (`clippedBottom: -12`) | `44px` (14 items) | `0` |
| `1600×900` | `flex` | `900 / 900 / 0px` | **`900 / 900 / 0px`** | `44px` (14 items) | `0` |
| `768×1024` (tablet) | `flex` | `1024 / 1024 / 0px` | **`1024 / 1024 / 0px`** | `48px` (14 items) | `0` |
| `844×390` (landscape phone) | `flex` | `784 / 390 / 394px` | **`784 / 390 / 394px`** *(scrollable rail)* | `48px` (14 items) | `0` |
| `390×844` (portrait phone) | `none` | bottom nav | bottom nav | — | `0` |

*(At `1280×720`, `14 × 44px = 616px` leaves only `104px` for brand + 3 group headings + padding; keeping a clean `24px` scroll avoids shrinking touch targets below `44px` or reducing font size.)*

---

## 5. P3 Risk Triage (All 4 Original P3 + 2 Newly Observed)

| ID | Root Cause | Practical Impact | Pre-Release Fix Needed? | Decision | Evidence |
| --- | --- | --- | --- | --- | --- |
| `DEF-PWA-001` | `assets/icons/icon-maskable.svg` is not listed in `manifest.webmanifest`, `index.html`, or `sw.js` | **None.** `manifest.webmanifest:33` already declares `icon-maskable-512.png` (`512×512`, `image/png`, `purpose: "maskable"`, precached in `sw.js:9`), which has broader Android/PWA support than SVG maskable | No | **`ACCEPTED_RISK`** | `icon-maskable.svg` uses `scale(0.72)` inside the central safe zone and is read as vector master by `qa/test_phase6c3_8_1_wave1_hardening.mjs:39`; deleting it would drop the master asset and break that test |
| `DEF-SW-001` | `sw.js` (`lines 48, 60, 80–100`) uses `skipWaiting()` + `clients.claim()` with SWR for JS/CSS | Low. Open tabs during a deploy rely on `showSwUpdateNotice('controllerchange')` (`app.js:115`) to prompt reload; CSS-only updates self-heal on next load | No | **`ACCEPTED_RISK`** | Verified live SWR CSS update: load 1 old (`rgb(107,120,144)`), load 2 served cache while revalidating, load 3 new (`rgb(95,110,134)`), zero crash or data loss; `hasUnsavedSessionInput()` guards active work |
| `DEF-META-001` | Screenshot files under `qa/screenshots/ux-polish/{before,after}` share mtime `2027-01-02T06:35:23Z` | None — container sync/copy timestamp metadata only | No | **`ACCEPTED_RISK`** | Informational only; no runtime or learner impact |
| `DEF-A11Y-003` | `index.html:5` retains `maximum-scale=1,user-scalable=no` | Low–moderate on Android Chrome (pinch-zoom blocked unless OS magnification overrides); iOS Safari ignores `user-scalable=no` since iOS 10 | Owner policy call | **`DEFERRED`** | Intentional repository `fixed-scale-responsive` policy enforced by `run_qa.mjs` and `test_phase6c3_8_8_responsive_zoom_policy.mjs`; preserved verbatim |
| `OBS-A11Y-004` *(new)* | `.brand small` (`ux-polish.css:20`, `11.68px`, `#6c7b93`) on `.sb` `rgb(254,254,255)` | Minor — `4.26:1` (< `4.5:1`) subtitle text under app logo | No (small cosmetic follow-up) | **`DEFERRED`** | Observed during live style audit; intentionally untouched to keep this turn strictly scoped to registered P2 defects |
| `OBS-A11Y-005` *(new)* | `.mut` (`ux-polish.css:115`, `#687790`) outside cards on `#f3f6fc` | Minor — passes on white `.card` (`4.54:1`) but measures `4.20:1` directly on `#f3f6fc` | No (future token cleanup) | **`DEFERRED`** | Observed in `routeSamples` across 5 routes; untouched to avoid broad unrequested color sweep |

---

## 6. Service Worker Versioning Decision

- **Current version kept:** `toeic-workspace-shell-v2.96.18-r30` (**not bumped**).
- **Rationale:** Only `assets/css/ux-polish.css` changed (no JS, HTML, manifest, or precache list changes). Because `sw.js:80-100` applies stale-while-revalidate to `.css` files, existing `r30` clients automatically fetch the updated CSS in the background and apply it on the next reload with zero mixed-JS risk and zero impact on `toeic-workspace-data-v1` or IndexedDB.
- **Verified proof:**
  - `caches`: `["toeic-workspace-data-v1", "toeic-workspace-shell-v2.96.18-r30"]` (`r30Count: 39`, `hasFixedCssInCache: true`)
  - Live SWR CSS transition: load 1 `rgb(107, 120, 144)` → load 2 `rgb(107, 120, 144)` (background fetch) → load 3 `rgb(95, 110, 134)`
  - Offline cold reload (`navigator.onLine: false`): `h1: "Tổng quan học tập"`, IndexedDB preserved (`{ reviews: 25, savedAt: 1700000000000 }`)
  - Offline deep-links: `#/listening` → `"Nghe hiểu"`, `#/settings` → `"Cài đặt"`

---

## 7. Regression Test Results

- **Build (`compile_applet`):** **PASS**
- **Lint (`lint_applet`):** **PASS** (`runtimeFilesChecked: 28, qaFilesChecked: 75, coreJsonChecked: 5, warnings: 0, errors: 0`)
- **`package.json` QA suites:** **`28/28 PASS`** (0 failed; `run_qa.mjs` initially hit a 90s batch timeout under parallel CPU contention and passed cleanly standalone with all 29 internal checks `true`)
- **`qa/test_ux_polish_audit.mjs`:** **PASS** (`13` viewports, `0` overflow failures, `touchTargetWarnings: 0`, `768×1024` & `1024×768` dictionary split `sideBySide: true`, TTS disclosure exact match, empty & populated charts `hasNaN: false`)
- **14-route regression (`dashboard`, `dictionary`, `flashcards`, `review`, `roadmap`, `grammar`, `listening`, `reading`, `speaking`, `writing`, `mocktest`, `buddy`, `settings`, `data`):** `h1: 1`, `overflow: 0`, `pageHpColor: rgb(95, 110, 134)`, `dupIds: 0`, `imgsNoAlt: 0`, `pageErrors: []`
- **Real content & state checks:** Longest vocab `"key performance indicator"` (`390×844`, `ov390: 0, hasText: true`), empty dictionary search (`ov: 0, hasEmptyState: true`), `#/reading` (`ov: 0`), orientation switch sequence (`390×844 → 844×390 → 768×1024 → 1024×768`, `orientOk: true`)

---

## 8. Data Integrity & Governance Protection

- **`qa/verify_data_integrity.mjs` (Before & After — identical):**
  - `DATA`: `count=92`, `sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`
  - `MANIFEST`: `entries=91`, `matches=91`, `self_excluded=true`
  - `AUDIO`: `count=13`, `sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- **Listening Governance (`data/listening/listening-library.json`, `total: 337`):**
  - `editorialStatus`: `reserve-pending-independent-review: 91`, `MISSING: 240`, `archived-duplicate: 6` (`0` approved, `0` verified)
  - `ownerApprovalStatus`: `MISSING: 337` (`0` owner-approved)
  - **State:** Strictly **`LOCKED`**. No IDs, SRS keys, Review Bank history, Mock Test history, or editorial flags were modified.

---

## 9. Remaining Untested Items & Open Release Gates

1. **Missing browser engines:** WebKit (Safari iOS/iPadOS/macOS) and Firefox are not installed in this container — run `npx playwright install webkit firefox` locally and verify manually on Safari, Firefox, and Edge.
2. **Physical devices (`PASS_REAL_DEVICE: 0`):** iPhone (Safari iOS), iPad (Safari iPadOS incl. Split View / Stage Manager), Android phone, and Android tablet PWA install, airplane-mode cold launch, OS scaling, and TTS voices remain untested.
3. **Listening human review & owner sign-off:** Independent human review of the 42-passage / 86-question pilot and 14 Synthetic TTS targets plus owner approval remain pending (`LOCKED`).
4. **Git / CI / Deployment:** `.git` is unavailable (`LOCAL_GIT_UNAVAILABLE`); commit SHA, GitHub Actions CI, and live deployment verification remain open.
5. **Optional deferred P3 polish:** `DEF-A11Y-003` (owner zoom policy), `OBS-A11Y-004` (`.brand small` `4.26:1`), `OBS-A11Y-005` (`.mut` outside cards `4.20:1`).

**Conclusion:** All `3` registered P2 defects are fixed and verified with full automated regression coverage (`28/28` QA suites + build + lint + data integrity + SW offline/SWR). However, the application remains **`CONDITIONAL_PASS` (`RELEASE_READY: false`)** until cross-browser (WebKit/Firefox), real-device testing, Listening human/owner approval, and Git/CI/deployment checks are completed.
