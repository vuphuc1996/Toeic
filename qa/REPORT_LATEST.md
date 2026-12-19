# QA Report (Node Playwright)

- Server port: 48698
- Viewports checked: 15
- Routes per viewport: 16

## Behaviours
- `root_zoom_blocked_all_platforms`: PASS
- `root_onboarding_once`: PASS
- `root_pwa_ui_and_guide`: PASS
- `root_dashboard_eval`: PASS
- `root_scroll_reset_on_nav`: PASS
- `root_grammar_formula_ui`: PASS
- `root_reading_part6_blanks`: PASS
- `root_listening_tts_and_pause_resume`: PASS
- `root_flashcard_10_resume`: PASS
- `root_mocktest_buddy_lock_and_flow`: PASS
- `root_buddy_report_and_identity`: PASS
- `subpath_Toeic_zoom_blocked_all_platforms`: PASS
- `subpath_Toeic_onboarding_once`: PASS
- `subpath_Toeic_pwa_ui_and_guide`: PASS
- `subpath_Toeic_dashboard_eval`: PASS
- `subpath_Toeic_scroll_reset_on_nav`: PASS
- `subpath_Toeic_grammar_formula_ui`: PASS
- `subpath_Toeic_reading_part6_blanks`: PASS
- `subpath_Toeic_listening_tts_and_pause_resume`: PASS
- `subpath_Toeic_flashcard_10_resume`: PASS
- `subpath_Toeic_mocktest_buddy_lock_and_flow`: PASS
- `subpath_Toeic_buddy_report_and_identity`: PASS
- `subpath_Toeic_offline_no_http_cache`: PASS
- `ios_safari_always_install_notice_and_flow`: PASS
- `ipad_safari_install_notice`: PASS
- `standalone_app_skips_install_straight_to_ob_and_dash`: PASS
- `android_chrome_install_notice_and_prompt`: PASS
- `legacy_user_protected`: PASS

---

## Run Metadata & Separated Regression Suites (`2026-12-19T08:04:35+00:00`)

- **Git Status:** `LOCAL_GIT_UNVERIFIED` | `NOT_COMMITTED` | `NOT_PUSHED` | `BASELINE_REFERENCE: 44e8b7197057dbd246f92b4a2659ebe33d001562`
- **SW Cache Version:** `toeic-workspace-shell-v2.96.18-r19`
- **Main Runner (`qa/run_qa.mjs`):** `28/28` PASS (exit 0) — listed under `## Behaviours` above.
- **Build (`npm run build`):** PASS (exit 0; syntax check only, no bundler).
- **Static Lint (`npm run lint` → `qa/lint.mjs`):** PASS (exit 0; `25` runtime JS, `16` QA `.mjs`, `5` core JSON, `0` warnings, `0` errors).

### 13 Standalone `.mjs` Regression Suites (all exit 0)
- `qa/test_data_cache_update.mjs`: **PASS** (`6/6`, incl. `QuotaExceededError` & Flashcards cold-start offline)
- `qa/test_storage_integrity.mjs`: **PASS** (`8/8`, incl. `STOR-001` real rollback, `MOCK-001`, `MOCK-002`)
- `qa/test_grammar_shuffle_explanations.mjs`: **PASS** (`154` lessons, `667` Qs, `4,669` checks, `0` failures)
- `qa/test_p0.mjs`: **PASS** (`10/10`)
- `qa/test_p1a.mjs`: **PASS** (`8/8`)
- `qa/test_p1b.mjs`: **PASS**
- `qa/test_finalization.mjs`: **PASS** (`3` functional + `10` viewports)
- `qa/test_quality_corrections.mjs`: **PASS** (re-run after `reviewNext`/`rnext` fix)
- `qa/test_master_task.mjs`: **PASS** (`3/3`, SW `r19`)
- `qa/test_flashcard_learning_flow.mjs`: **PASS** (`20/20`)
- `qa/test_srs_classification.mjs`: **PASS** (`21/21`)
- `qa/test_global_loading_and_interaction_lock.mjs`: **PASS** (`5/5`)
- `qa/test_hardening_phase.mjs`: **PASS** (`22/22`)

### Protected Assets SHA-256 (Unchanged)
- `data/**` (`89` files): `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
- `assets/listening/**` (`13` files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`

### Not Tested / Remote Only
- Real-device iOS Safari / Android Chrome offline, quota eviction, native TTS voices, VoiceOver/TalkBack, live mic recording: `NOT_TESTED`.
- `.github/workflows/qa.yml` on GitHub Actions: `NOT_EXECUTED`.

