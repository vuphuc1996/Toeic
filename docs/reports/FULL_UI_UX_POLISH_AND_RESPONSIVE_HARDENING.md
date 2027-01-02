# FULL APPLICATION UI/UX POLISH, CONTENT CLEANUP, DATA-AWARE DESIGN & CROSS-PLATFORM RESPONSIVE HARDENING

- **Workstream:** Consolidated UI/UX Polish, Content Cleanup, Data-Aware Layout & Responsive Hardening
- **Date:** 2027-01-01
- **Target:** Current TOEIC Dictionary workspace (`LOCAL_GIT_UNAVAILABLE` — no commit/push/CI claimed)
- **Service Worker Version:** `toeic-workspace-shell-v2.96.18-r29` → **`toeic-workspace-shell-v2.96.18-r30`** (`SHELL_ASSETS`: 39)
- **Governance Preserved:** Listening **`LOCKED`**, `HUMAN_VERIFIED: NOT_COMPLETED`, `OWNER_APPROVAL_PENDING`

---

## 1. Status Matrix (Honest Verification Tiers)

| Dimension | Status |
|---|---|
| `IMPLEMENTED` | YES |
| `AUTOMATED_TESTED` | PASS (`build`, `lint`, `verify_data_integrity`, 28/28 `package.json` QA suites, 4 Listening/UX Playwright suites) |
| `BROWSER_RENDER_TESTED` | PASS (Playwright Chromium headless emulation: 13 viewports × 6 routes + 20×15 zoom-policy sweep + 12 after screenshots inspected) |
| `REAL_DEVICE_TESTED` | `NOT_COMPLETED` (no physical iPhone/iPad/Android/Safari/Firefox/Edge hardware) |
| `HUMAN_VISUAL_REVIEWED` | `NOT_COMPLETED` |
| `OWNER_APPROVAL_PENDING` | YES |
| `LOCAL_GIT_UNAVAILABLE` | YES (no `.git` directory in workspace; no commit/push/PR/CI run claimed) |

---

## 2. Protected Data & Governance Integrity

Unchanged byte-for-byte throughout this workstream:
- `data/**`: `count=92`, `sha256=ae78eead264d1fb9e70ca9f9ada81772399f0cd2b813ac445337d56b0659221d`
- `data/manifest.json`: `entries=91`, `matches=91`, `self_excluded=true`
- `assets/listening/**`: `count=13`, `sha256=e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- Passage IDs, question IDs, SRS keys, Review Bank identities, Mock Test history, `editorialStatus`, and `index.html` `<meta name="viewport">` zoom policy: **UNCHANGED**.

---

## 3. Copy Cleanup Ledger (`KEEP / SHORTEN / MERGE / REMOVE / REWRITE`)

Counts across edited UI surfaces: `SHORTEN: 11`, `MERGE: 2`, `REMOVE: 2`, `REWRITE: 4`, `KEEP: all core learning text, IDs, and quarantine headings`.

| Surface | Action | Before | After | Reason |
|---|---|---|---|---|
| Onboarding subtitle | `SHORTEN` | `Không gian học TOEIC gọn nhẹ, lưu tiến độ ngay trên thiết bị: Từ điển A–Z, Flashcards 10 thẻ, Ôn tập ngắt quãng, Nghe hiểu Parts 1–4, Đọc hiểu Parts 6–7, 154 bài Ngữ pháp & Thi thử.` | `Từ điển A–Z, Flashcards, Ôn tập ngắt quãng, Nghe Parts 1–4, Đọc Parts 6–7, 154 bài Ngữ pháp và Thi thử — lưu tiến độ ngay trên thiết bị.` | Faster scanning without losing scope |
| Onboarding name label | `SHORTEN` | `Tên hiển thị (tùy chọn · 1–24 ký tự)` | `Tên hiển thị (tùy chọn)` | Avoid duplicating placeholder length cue |
| Onboarding name hint | `SHORTEN` | `Tùy chọn — nếu để trống, hệ thống sẽ dùng tên mặc định “Người học”.` | `Để trống sẽ dùng tên “Người học”.` | Remove redundant word "Tùy chọn" |
| Onboarding footer note | `SHORTEN` | `Dữ liệu học tập luôn được lưu an toàn trên thiết bị của bạn.` | `Lưu cục bộ trên thiết bị, không cần tài khoản.` | Clearer, factual value prop |
| Dashboard subtitle | `SHORTEN` | `Tổng hợp từ dữ liệu học tập đã lưu trên thiết bị.` | `Tiến độ lưu trực tiếp trên thiết bị.` | Concise subtitle |
| Dashboard goal hint | `SHORTEN` | `Ước tính theo phiên học đã lưu.` | `Theo lịch ôn tập đã lưu.` | Matches SRS semantics |
| Dashboard eval title | `SHORTEN` | `Tiến độ & Đánh giá năng lực (L · R · W · S)` | `Đánh giá năng lực (L · R · W · S)` | Avoid repeating "Tiến độ" card title |
| Dashboard eval subtitle | `SHORTEN` | `Tách riêng bài tập có chấm điểm (L/R) với bài tự luyện (W/S). Điểm quy đổi chỉ là chỉ số tham khảo.` | `Tách bài có chấm điểm (L/R) và tự luyện (W/S). Điểm quy đổi chỉ mang tính tham khảo.` | Tighter single-line read |
| Dashboard eval groups | `SHORTEN` | `Nhóm 1 · Bài tập có chấm điểm (L · R)` / `Nhóm 2 · Bài tự luyện (W · S)` / `Chưa hỗ trợ chấm điểm tự động` | `Bài có chấm điểm (L · R)` / `Bài tự luyện (W · S)` / `Không chấm điểm tự động` | Clearer labels without arbitrary numbering |
| Dashboard Reading/Listening counts | `MERGE`/`REWRITE` | `Nghe · Đọc` → `0 · 0` | Separate rows: `Nghe` → `0 bài`, `Đọc` → `0 bài` | Consistent units with Ngữ pháp / Lộ trình |
| Buddy / Settings copy | `SHORTEN` | `Tùy chỉnh hồ sơ, cài đặt ứng dụng, giao diện và trải nghiệm trên thiết bị.` / `Lưu hồ sơ & Chào Buddy` | `Hồ sơ, ứng dụng và tùy chọn hiển thị trên thiết bị.` / `Lưu hồ sơ` | Remove filler wording |
| Listening empty-state body | `REMOVE` | Repeated `Thư viện Listening đang trong quá trình kiểm duyệt.` inside both heading and body | Kept once in heading; body shows `Hiện chưa có bài nghe được phê duyệt để phát hành.` | Eliminate duplication while keeping baseline gate |
| Listening subtitle | `REMOVE` | Repeated `giọng đọc tổng hợp trình duyệt (Web Speech TTS)` notice | Moved exclusively to the single disclosure component | Single source of truth |
| Synthetic TTS disclosure (Listening, Review Bank, Mock Test) | `REWRITE` + `MERGE` | Verbose repeated banners with `"không phải file thu âm đề thi TOEIC thật"` | Title: **`Giọng đọc tổng hợp`**; Desc: **`Âm thanh được tạo bởi trình duyệt, không phải bản thu âm TOEIC chính thức. Giọng đọc phụ thuộc vào thiết bị và trình duyệt.`**; Expandable `<details>`: **`Web Speech API · Synthetic TTS`** | Exact user-mandated concise wording, single component (`renderTtsDisclosureHtml()` in `shared.js`) |

---

## 4. Design System, Typography, Color & Icon Audit

- **Centralized `:root` tokens (`assets/css/tokens.css`):** Added `--surface-2`, `--line-strong`, `--radius-sm`, `--radius-md`, `--radius-card`, `--shadow-card`, `--shadow-float`, `--mono`; removed duplicate `:root` block from `assets/css/ux-polish.css`.
- **Contrast adjustment:** `--mut` tightened from `#64728a` to `#5f6e86` for improved legibility on `#fff` / `#f3f6fc` surfaces.
- **Badges vs Chips:** Static `.badge` uses `--radius-sm` (`8px`) instead of `999px` pill, reserving pill shape strictly for interactive filter `.chip` controls.
- **TTS Disclosure styling:** Removed heavy `4px` left border stripe on `.tts-disclosure` and `.tts-alert`; replaced with clean `1px` hairline border, soft audio icon box, and right-aligned expandable `▸ Chi tiết kỹ thuật` (`min-height: 44px` touch target).
- **Tabular numerals:** Added `.num` (`font-variant-numeric: tabular-nums`) across `#mk-timer`, `.big`, `.ring-val b`, `.rkpi b`, `.week span`, table cells, and Dashboard KPI rows. Added `.num-pair` spacing after `.big`.
- **Flattened card nesting:** Converted `.eval-group` from bordered box inside bordered `.card` to tonal `--surface-2` surface with hairline heading divider; equalized `.skill-row` heights (`height: 100%; min-height: 0;`).
- **Heading balance:** Added `text-wrap: balance` on `.page-h h1`.

---

## 5. Measured Corpus Data Distributions (Read-Only Scan)

| Corpus | Count | Key Length Distributions |
|---|---|---|
| Vocabulary (`data/vocabulary/`, 65 files) | 3,296 words | `wordLen` min 3 / p50 9 / p90 13 / p95 15 / max 25; `meaningLen` (n=3,466) min 3 / p50 24 / p90 46 / p95 59 / max 117; `exampleCharLen` (n=3,467) min 30 / p50 62 / p90 88 / p95 96 / max 122; `tipCharLen` (n=2,454) min 17 / p50 106 / p90 163 / p95 178 / max 217 |
| Grammar | 154 lessons | `titleLen` min 24 / p50 50 / p90 73 / p95 80 / max 96; `qPerLesson` uniform 7; `expLen` (n=1,078) min 18 / p50 68 / p90 136 / p95 149 / max 233 |
| Reading (`reading-library-2.96.18-r8.json`) | 162 passages | `passageCharLen` min 0 / p50 510 / p90 703 / p95 793 / max 1,062; `qPerPassage` uniform 5; `docsPerPassage` min 0 / p50 1 / p95 2 / max 3 |
| Listening (`listening-library-2.96.8.json`) | 337 passages | `titleLen` min 14 / p50 30 / max 52; `segsPerPassage` min 1 / p50 1 / p90 4 / p95 6 / max 6; `segCharLen` (n=647) min 22 / p50 84 / p90 306 / p95 356 / max 508; `qPerPassage` min 1 / p50 3 / max 5 |

---

## 6. Charts, Percentages & Defensive Calculation Audit

1. **Null vs 0% skill bar:** `bar(p, l, opts)` in `shared.js` now treats `null`/`undefined`/`NaN` as `.bar.is-empty` (`aria-valuetext="Chưa đủ dữ liệu"`, dashed muted empty track) instead of rendering a misleading `0%` filled bar.
2. **Defensive `NaN%` fix (`assets/js/data/evaluation.js`):** Discovered via populated-dashboard Playwright visual inspection that `lAcc` / `rAcc` did not coerce missing/non-numeric `x.correct` (producing `NaN%` if a score entry had `{ total: 5 }` without numeric `correct`). Hardened both reducers identically to `summarizeEntries()`.
3. **Daily goal ring over-100%:** Displays exact percentage (`135%` for 27/20 min) via `.ring-pct` and `aria-label`, while clamping SVG arc stroke cleanly at 100%.
4. **7-day activity chart:** Highlights today with `.today` + `aria-current="date"`, renders crisp dashed baseline + empty-state cue `"Chưa có phút học trong 7 ngày qua."` when `weekTotal === 0`, and enforces tabular numerals.
5. **Separated skill units:** `"Nghe"` and `"Đọc"` each display `"bài"` units on dedicated `.kv-row` rows with hairline dividers.

---

## 7. Cross-Platform Responsive Audit (Playwright Chromium Emulation)

- **Viewports swept (13 × 6 routes = 78 checks, 0 overflow failures):** `320×740`, `360×800`, `390×844`, `430×932`, `768×1024`, `820×1180`, `1024×768`, `1180×820`, `1280×720`, `1366×768`, `1440×900`, `1600×900`, `1920×1080`.
- **Zoom policy sweep (`test_phase6c3_8_8_responsive_zoom_policy.mjs`):** 20 viewports × 15 routes PASS, zoom policy & SW `r30` SHA-256 verified.
- **HIGH PRIORITY — iPad Portrait (`768×1024`) Dictionary split-pane fix:**
  - *Before:* Stacked vertically (`pane.top: 526` below `res.top: 374`) because `components.css` waited until `1024px`.
  - *After:* Side-by-side (`res: [96..374, top: 270]`, `pane: [390..744, top: 270]`, `sideBySide: true`).
- **iPad Landscape (`1024×768`) fixes:** Dictionary side-by-side (`res: [279..627]`, `pane: [645..993]`, `sideBySide: true`); `.dash-goal .btn` keeps `"Mở ôn tập"` on one single line.
- **Sticky pane scoping:** `.read-split .pane-sticky` scoped to `>= 900px` and `.dict-split .pane-sticky` to `>= 768px` to eliminate single-column tablet portrait stickiness.
- **Tablet `.g5` dead slot fix:** Updated to `repeat(auto-fit, minmax(136px, 1fr))` on `600–1023.98px`.
- **Desktop sidebar fit:**
  - `1440×900`: All 14 items fit with zero clipping (`clippedBottom: -12px`).
  - `1366×768` *(open minor constraint)*: Scrollable overflow of `42px` (`navScrollHeight: 822`, `navClientHeight: 768`) because all 14 navigation items preserve `min-height: 44px` touch targets.
- **Extreme `TEST_ONLY` token stress test (320px):** Long heading + uninterrupted URL token + long badge produced `overflow320: 0`.
- **Touch targets (390×844):** `0` warnings across `.btn`, `.chip`, `.tts-meta > summary` (`44px`), `.bn a`, `.bn button`.

---

## 8. Before / After Screenshots

- **Before (`qa/screenshots/ux-polish/before/`):** `dashboard_desktop_1440.png`, `dashboard_ipad_portrait_768.png`, `dashboard_ipad_landscape_1024.png`, `dashboard_mobile_390.png`, `dictionary_ipad_portrait_768.png`, `listening_desktop_1440.png`.
- **After (`qa/screenshots/ux-polish/after/`):** `dashboard_desktop_1440.png`, `dashboard_desktop_1920.png`, `dashboard_populated_1440.png`, `dashboard_populated_mobile_390.png`, `dashboard_ipad_portrait_768.png`, `dashboard_ipad_landscape_1024.png`, `dashboard_mobile_390.png`, `dictionary_ipad_portrait_768.png`, `listening_desktop_1440.png`, `reading_ipad_landscape_1024.png`, `grammar_desktop_1366.png`, `settings_mobile_390.png`, plus `audit_metrics.json`.

---

## 9. QA Suite Results & Test Reconciliations

| Suite | Result |
|---|---|
| `compile_applet` (`npm run build`) | PASS |
| `lint_applet` (`npm run lint`) | PASS (`warnings: 0`, `errors: 0`, 28 runtime / 75 QA / 5 JSON) |
| `qa/verify_data_integrity.mjs` | PASS (`92` data / `91` manifest / `13` audio unchanged) |
| `qa/test_ux_polish_audit.mjs` *(new)* | PASS (13×6 overflow 0, split-pane side-by-side, TTS exact match, empty/populated charts, `hasNaN: false`, 0 touch warnings) |
| `qa/test_listening_playback_engine.mjs` | PASS (SW `r30`, 39 shell assets, offline Part 1 Example image proof, full-group Mock Test) |
| `qa/test_listening_pilot_review_harness.mjs` | PASS (SW `r30`, 0 external requests) |
| `qa/test_phase6c3_8_18_listening_l1.mjs` | PASS |
| `package.json` `qa` (all 28 suites) | **28/28 PASS** |

**Explicit Test Reconciliations (transparent, no silent weakening):**
1. `sw.js`, `.github/workflows/qa.yml`, `qa/test_listening_pilot_review_harness.mjs`, `qa/test_listening_playback_engine.mjs`: updated expected `CACHE_VERSION` from `r29` to `r30`.
2. `qa/test_phase6c3_8_18_listening_l1.mjs:384`: updated old TTS string assertion to the user-mandated concise disclosure wording (`Giọng đọc tổng hợp` + `không phải bản thu âm TOEIC chính thức` + `Web Speech API` + `Synthetic TTS`).
3. `qa/test_phase6c2a_listening_p0.mjs:174`: updated assertion to verify both quarantine sentences separately after removing the duplicate sentence from the empty-state body.
4. `qa/run_qa.mjs:77,205,311`: hoisted `const B = {};` outside `try` so failure diagnostics never mask errors with `ReferenceError`, and updated line 311 to verify the shortened evaluation group headings (`Bài có chấm điểm (L · R)`, `Bài tự luyện (W · S)`, `Không chấm điểm tự động`, `tham khảo`).

---

## 10. Changed / Created File Manifest (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `sw.js` | 3281 | `64c3c934b77f02e211334ca7dff31cc1e91e572177d7b7eb596fc77d6e5db453` |
| `.github/workflows/qa.yml` | 8656 | `20cb9fe055fe43f51e5e2a4b1a5e8989cf762403d6b6f853d326e8ea660f0194` |
| `assets/css/tokens.css` | 1873 | `498aff018983ba82bf999fd526a33f840b4dacd4bfc3ab241123ec58ffd16385` |
| `assets/css/layout.css` | 5345 | `fe3315b91bf4d3c3e12034d77a83cfd7636230fa1556bf34a0182978d4c84453` |
| `assets/css/components.css` | 38970 | `400690e3f09a8f3a8f89cb3d1058d988811af2a470ebf3d492332b6a932781fa` |
| `assets/css/responsive.css` | 3805 | `36015ee63b6d8e931aa0666f1fb930bfb8eb54b29bb3f1cdfbbd11a00e9bc5af` |
| `assets/css/ux-polish.css` | 10295 | `8e58595c0420ae87d7c627382769d8db7a1798d200899ad2ff2eb8f0eca1c680` |
| `assets/js/data/evaluation.js` | 6876 | `f44e0de48e91f7d5e6c299343d556e24117ec70944545ff0a9e26d82864a9208` |
| `assets/js/modules/shared.js` | 46570 | `22986695db356b54cb1ceb4d47490b7e9f592ef948ef86a05179c7c14ddc1e20` |
| `assets/js/modules/screens.js` | 57757 | `87823e29842a9df236da70b6db7babe431e5c98f25497ab149afa5952c0f81b0` |
| `assets/js/modules/content.js` | 122068 | `bc1ddc2cd9a9e1be44d5be842d0a6bb7cbfaa12316521e507d534ca697ebd7bd` |
| `assets/js/modules/learn.js` | 152516 | `95865c69dfb24ace41dffcfbf55fe0c60dd76f6da0e7d799034c572d30aaf29c` |
| `assets/js/modules/listening/playback-engine.js` | 36273 | `8d2a119d414fed3a776aa23e456ca9fb85c68206525545c443549a807c9159f7` |
| `qa/run_qa.mjs` | 50733 | `4ca76f27b583911474a1c0fbd3ccf1fc7cc786178430de35a8b44a9b99f54c8c` |
| `qa/test_phase6c2a_listening_p0.mjs` | 36916 | `ced3a71901dffba6ec0d256def2398547e0bb009e4a3a89753ffbc05203a0fa6` |
| `qa/test_phase6c3_8_18_listening_l1.mjs` | 37685 | `bac161cc1b8f590aee124a7803a35ee733e6839c707666cc0594c91fe44ea9ca` |
| `qa/test_listening_pilot_review_harness.mjs` | 12439 | `05f9aae54325bf04c8457bb9f9cd6892a3588f84b9d261666a57a550a109a243` |
| `qa/test_listening_playback_engine.mjs` | 33304 | `65eb27155c38b7afb13e1ca729a8efab4a91b4553abcdb80c23c149be80cbdbc` |
| `qa/test_ux_polish_audit.mjs` | 20896 | `df6f51df56545f0e1f95fb9ec5f4343fa19470b8b953a2d6328ca89248f9eddc` |

---

## 11. Open Blockers & Limitations

1. **Real-device testing (`NOT_COMPLETED`):** Real iPhone Safari, iPadOS Safari (portrait/landscape split view), Android Chrome, Firefox, and Edge were not tested on physical devices; Playwright Chromium emulation is reported strictly as emulation.
2. **Human visual & Listening review (`NOT_COMPLETED`):** Listening library remains **`LOCKED`** and `OWNER_APPROVAL_PENDING`.
3. **1366×768 sidebar scroll (`42px`):** Preserves 44px minimum touch targets across all 14 navigation items; sidebar scrolls cleanly inside `height: 100dvh`.
4. **Git/CI (`LOCAL_GIT_UNAVAILABLE`):** Workspace has no `.git`; changes must be synced externally if committing to GitHub/CI.
