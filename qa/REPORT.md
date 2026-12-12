# QA report — TOEIC Workspace responsive prototype

Automated with Playwright (Chromium, headless) via `python3 qa/run_qa.py`; raw results in `qa/report.json`, screenshots in `qa/screenshots/` (dashboard, chat, toasts per viewport; sheet at mobile; drawer at tablet).

## Viewports (opened in a real browser)
320×740, 360×800, 390×844, 430×932, 844×390, 932×430, 768×1024, 820×1180, 1180×820, 1024×768, 1366×768, 1440×900, 1920×1080 — **PASS** for: all 15 routes open (incl. word detail), no horizontal overflow, no clipped controls, targets ≥44px, active nav present, correct profile layout (bottom nav / 72px rail + drawer / full sidebar), no transform scaling, chat inside viewport, close button + composer visible, chat clear of bottom nav, chat close/Esc/minimize/restore, rule-based reply, toasts not overlapping fab/nav and not each other, error toast still visible after 3.5s, no console errors.

## Behaviours
PASS: interruption dialog (Continue/Save&exit/Cancel) + resume at exact card; Flashcard = 10 cards; Mock Test answers→summary→confirm→reveal (no answers before confirm); dictionary empty + result states; Buddy disable persists across reload; long URL in Reading without overflow; visible focus ring; reduced-motion tokens; mobile bottom sheet (open, scroll lock, Esc, focus restored); tablet drawer (backdrop click closes); desktop sidebar collapse; landscape chat fits when visual viewport shrinks (simulated via --vvh).

## NOT TESTED / not done
- Real mobile keyboard (iOS/Android) — only simulated; real-device check needed.
- Real safe-area insets (notch) — CSS uses env(), not verified on a device.
- Browser zoom / OS large-text beyond the in-app 112.5/125% setting.
- Screen-reader announcements (aria-live) and full keyboard tab order audit.
- Orientation change *during* an open dialog/toast (viewports tested separately, not live rotation).
- Listening audio uses the browser's speechSynthesis; not verified across browsers.

## Known gaps vs. spec
- No dropdown/popover component yet; no skeleton loading on modules (no async data exists); Buddy states "thinking", "inactive" not implemented; sliding active-indicator is a colour/bar transition, not a moving pill; dialogs animate on open only (no exit animation).
- Flashcard end-of-session 10-question quiz and real SRS scheduling are not implemented (sample UI only).
- All figures are sample data and labelled so. **No IndexedDB or data/** integration**: the original IndexedDB contract was not available, so none was invented.
- Not committed/pushed: no credentials in this environment.
