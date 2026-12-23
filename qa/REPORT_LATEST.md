# QA Report (Node Playwright)

- Server port: 24799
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

## Reconciled Phase 2.1 Metadata (`2026-12-21T06:38:39+00:00`)

> Note: `## Behaviours` above is untouched from the Phase 2 local `npm run qa` run; remote status below was verified directly via GitHub REST API & live HTTP SHA-256 checks.

- **Repository:** `vuphuc1996/Toeic` | **Branch:** `candidate` (`96` ahead, `0` behind `main` `8c8ade38...`)
- **Verified Remote Commit Lineage:**
  1. `0d311b8f1d47b1878e92e9b6e847fa96ac0c28c1` — P0–P2 remediation (QA Run #1 `50464428642` failure; Pages #1142 `50464427297` success)
  2. `b34dc49e8766876df202052e882e5b21ab44af2e` — `bun.lock` sync repair → **QA Run #2 (`50722538042`) SUCCESS** | Pages #1143 SUCCESS
  3. `21d9ef53b8e446b7abf5f883599b2ae21eddb43b` — Phase 1 docs & read-only audit → **QA Run #3 (`50725608804`) SUCCESS** | Pages #1144 SUCCESS
  4. **`91e324de9a4cb4a6122cffd483e224d402aad201`** — Phase 1.1 & Phase 2 pilot → **QA Run #4 (`50731864828`) SUCCESS (`14/14` steps)** | **Pages Run #1145 (`50731863684`) SUCCESS** (`https://vuphuc1996.github.io/Toeic/`)
- **Phase 2.1 Local Docs Status:** Held locally (`NOT` pushed until owner decides `DEC-010` Pages release gate)
- **SW Cache Version:** `toeic-workspace-shell-v2.96.18-r19` (kept untouched per Phase 2 guard)
- **Build (`npm run build`):** **PASS** (exit `0`; syntax check only via `node --check`, no bundler)
- **Static Lint (`npm run lint` → `qa/lint.mjs`):** **PASS** (exit `0`; `25` runtime JS, `16` QA `.mjs`, `5` core JSON, `0` warnings, `0` errors)
- **Full QA (`npm run qa`):** **PASS** (exit `0` — `qa/run_qa.mjs` `28/28` above + all `13/13` standalone `.mjs` suites):
  - `qa/test_grammar_shuffle_explanations.mjs`: **PASS** (`154` lessons, `667` Qs, `4,669` baseline checks, **`20` pilot Qs × `24` permutations = `480` checks**, **`503` remaining generic fallback Qs**, `preAnswerHidingGuard: PASS`, `0` failures)
  - `qa/test_data_cache_update.mjs`, `qa/test_storage_integrity.mjs`, `qa/test_p0.mjs`, `qa/test_p1a.mjs`, `qa/test_p1b.mjs`, `qa/test_finalization.mjs`, `qa/test_quality_corrections.mjs`, `qa/test_master_task.mjs`, `qa/test_flashcard_learning_flow.mjs` (`20/20`), `qa/test_srs_classification.mjs` (`21/21`), `qa/test_global_loading_and_interaction_lock.mjs` (`5/5`), `qa/test_hardening_phase.mjs` (`22/22`): **ALL PASS (exit `0`)**

### Protected Assets SHA-256 (Verified Unchanged After Phase 2)
- `data/**` (`89` files): `3fcb02613a636c173f235a30a7518e16efa8f6a9b98b889ceb7f45def573a7f2`
- `assets/listening/**` (`13` files): `e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1`
- `data/grammar/lessons.json`: `3be3bb7367c750d608109c04a384fd05b199f445f391ffce4d7016b72e9fd25d`

### Not Tested (Open Acceptance Gate — `MOB-001`)
1. iOS Safari real device (cold-start PWA offline): `NOT_TESTED`
2. Android Chrome real device (install, offline, storage quota eviction): `NOT_TESTED`
3. VoiceOver / TalkBack screen readers: `NOT_TESTED`
4. Hardware Web Speech API TTS voices: `NOT_TESTED`
5. Live Speaking microphone recording: `NOT_TESTED`

