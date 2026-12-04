"""Regression tests for the owner-approved Friendly Study mobile-first presentation."""
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
CSS = (ROOT / "assets/css/friendly-study.css").read_text(encoding="utf-8")
PROFILE = json.loads((ROOT / "design/design-profile.json").read_text(encoding="utf-8"))
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class FriendlyStudyUiTests(unittest.TestCase):
    def test_profile_uses_friendly_study_and_system_font_fallbacks(self):
        self.assertEqual(PROFILE["profileId"], "friendly-study")
        self.assertEqual(PROFILE["status"], "owner-approved")
        self.assertIn("system-ui", PROFILE["cssVariables"]["--ds-font-heading"])

    def test_home_keeps_summary_and_progress_page_retains_all_analytics(self):
        for marker in ('id="homeReviewed"', 'id="homeAccuracy"', 'id="homeDue"'):
            self.assertIn(marker, HTML)
        progress = HTML.split('<section class="page" id="page-progress">', 1)[1].split(
            '<section class="page" id="page-foundation">', 1
        )[0]
        for marker in ('id="toeicListeningParts"', 'id="toeicReadingParts"',
                       'id="learningObjectiveProgress"', 'id="learningOutcomeCriteria"',
                       'id="learningRecallQueue"', 'id="learningLevelProgress"'):
            self.assertIn(marker, progress)
            self.assertEqual(HTML.count(marker), 1)

    def test_progress_is_reachable_from_desktop_and_mobile_menus(self):
        self.assertIn('data-page="progress"', HTML)
        self.assertIn("progress:'Tiến độ học'", APP)
        self.assertIn("['progress','Tiến độ học'", APP)

    def test_skill_cards_reuse_existing_icons_and_routes(self):
        for route in ("dictionary","grammar","reading","listening"):
            self.assertIn(f'data-go="{route}"', HTML)
        for icon in ("icon-book-open","icon-bookmark","icon-grid","icon-bell","icon-robot","icon-trending"):
            self.assertIn(f'id="{icon}"', HTML)

    def test_font_scale_uses_existing_app_settings_and_indexeddb_v1(self):
        self.assertIn("fontScale: 1", APP)
        self.assertIn("dbSet('appSettings', state.settings)", APP)
        self.assertIn("indexedDB.open(DB_NAME, 1)", APP)
        self.assertIn("data-font-scale", APP)

    def test_new_stylesheet_is_precached_and_cache_revision_is_bumped(self):
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        self.assertIn(f"friendly-study.css?__release={version}", HTML)
        self.assertIn("./assets/css/friendly-study.css", SW)
        self.assertRegex(SW, r"friendly-study-v\d+")

    def test_practice_mode_collection_selectors_are_iterable(self):
        start = APP.index("function refreshPracticeModeAvailability()")
        end = APP.index("\n}", start)
        function = APP[start:end]
        self.assertIn("const tiles=" + "$" * 2 + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertIn("hasAvailableMore=" + "$" * 2 + "('#practiceMoreModes [data-practice-mode]').some", function)
        self.assertNotIn("const tiles=" + "$" + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertNotIn("hasAvailableMore=" + "$" + "('#practiceMoreModes [data-practice-mode]').some", function)

    def test_startup_initialization_orders_release_sync_before_learning_restore(self):
        start = APP.index("async function init(){")
        end = APP.index("\n}", start)
        startup = APP[start:end]
        steps = [
            "if(shellRelease!==APP_RELEASE_VERSION)",
            "bindEvents();",
            "await loadData();",
            "await initializePractice();",
            "loadMockState();",
            "await initializeRobotCompanion();",
        ]
        positions = [startup.index(step) for step in steps]
        self.assertEqual(positions, sorted(positions))
        self.assertIn("await registerSW();", startup)
        self.assertIn("initializeInstallInvite();", startup)
        self.assertIn("KHỞI TẠO CHƯA HOÀN TẤT", startup)
        self.assertIn("const startupError=", startup)

    def test_learner_backup_restore_validates_and_exports_safety_copy_before_writes(self):
        start = APP.index("async function restoreLearnerBackupFile(file){")
        end = APP.index("\n}", start)
        restore = APP[start:end]
        steps = [
            "await validateLearnerBackup(parsed)",
            "if(!confirm(summary))return;",
            "await buildFullLearnerBackup()",
            "await openDB()",
            "store.put(entry.value,entry.key)",
            "for(const entry of validated.localStorageEntries)localStorage.setItem",
        ]
        positions = [restore.index(step) for step in steps]
        self.assertEqual(positions, sorted(positions))
        self.assertIn("store.clear();", restore)
        self.assertIn("rollbackError", restore)
        self.assertIn("finally{db.close();}", restore)
        self.assertIn("indexedDB.open(DB_NAME, 1)", APP)

    def test_candidate_ci_keeps_startup_navigation_and_pwa_behavioural_suites(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        for command in (
            "node tools/tests/runtime-render-smoke.mjs",
            "node tools/tests/navigation-scroll-reset.mjs",
            "node tools/tests/service-worker-update.mjs",
            "node tools/tests/vocabulary-release-integrity.mjs",
        ):
            self.assertIn(command, workflow)

    def test_single_node_query_helper_is_never_used_as_a_collection(self):
        # $() is a single-node querySelector helper; collection traversal must use $$().
        self.assertNotRegex(
            APP,
            r"(?<!\$)\$\(\s*['\"][^'\"]+['\"]\s*\)\s*\.\s*(?:forEach|map|filter|some|reduce|flatMap|sort|length)\b",
        )
        self.assertNotRegex(
            APP,
            r"\bfor\s*\(\s*(?:const|let|var)\s+\w+\s+of\s+\$\(\s*['\"][^'\"]+['\"]\s*\)",
        )
        start = APP.index("function refreshPracticeModeAvailability()")
        end = APP.index("\n}", start)
        function = APP[start:end]
        self.assertIn("const tiles=" + "$" * 2 + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertIn("for(const tile of tiles)", function)
        self.assertIn("$$('#practiceMoreModes [data-practice-mode]').some", function)

    def test_practice_modes_are_grouped_and_hidden_when_data_is_unavailable(self):
        practice = HTML.split('<section class="page" id="page-practice">', 1)[1].split(
            '<section class="page" id="page-grammar">', 1
        )[0]
        for mode in ("random", "word-to-meaning", "meaning-to-word", "missing"):
            self.assertIn(f'data-practice-mode="{mode}"', practice.split('<details class="practice-more-modes">', 1)[0])
        more = practice.split('<details class="practice-more-modes" id="practiceMoreModes">', 1)[1].split('</details>', 1)[0]
        for mode in ("pos", "synonym", "antonym", "verb", "sentence-completion"):
            self.assertIn(f'data-practice-mode="{mode}"', more)
        self.assertIn("function refreshPracticeModeAvailability()", APP)
        self.assertIn("isPracticeModeAvailable(tile.dataset.practiceMode", APP)
        self.assertIn("refreshPracticeModeAvailability();", APP)
        self.assertIn("Bắt đầu ôn tập", practice)

    def test_grammar_and_reading_filters_use_canonical_cefr_levels_without_data_rewrites(self):
        self.assertIn("const cefrLevels=['A1','A2','B1','B2'];", APP)
        self.assertIn("function itemMatchesCefrLevel(itemLevel,selectedLevel)", APP)
        self.assertIn("itemMatchesCefrLevel(item.level,level)", APP)
        self.assertIn("match(/[ABC][12]/g)", APP)
        for level in ("A1", "A2", "B1", "B2"):
            self.assertIn(f"'{level}'", APP)
        self.assertNotIn("grammarLevels.map", APP)
        self.assertNotIn("readingLevels.map", APP)

    def test_mock_result_eyebrow_keeps_sentence_case(self):
        self.assertNotIn('<p class="eyebrow">${escapeHtml(exam.modeLabel.toUpperCase())}', APP)
        self.assertIn('<p class="eyebrow">${escapeHtml(exam.modeLabel)} · Kết quả luyện tập</p>', APP)

    def test_primary_navigation_and_table_labels_use_sentence_case_vietnamese(self):
        self.assertIn('<div class="nav-group-label">Học tập</div>', HTML)
        self.assertIn('<div class="nav-group-label">Cài đặt</div>', HTML)
        self.assertIn('<th>Từ vựng</th>', HTML)
        self.assertIn('<th>Loại từ</th>', HTML)
        self.assertNotIn('>HỌC TẬP</div>', HTML)
        self.assertNotIn('>CẤU HÌNH</div>', HTML)
        self.assertNotIn('>LEARNING OUTCOME TRACKER</', HTML)
        self.assertNotIn('>VOCABULARY LIBRARY</', HTML)

    def test_generated_vocabulary_editor_labels_use_sentence_case(self):
        for label in ('Từ tiếng Anh *', 'Phiên âm IPA', 'Loại từ chính *',
                      'Chủ đề (có thể chọn nhiều)', 'Nghĩa tiếng Việt *',
                      'Giải thích tiếng Anh', 'Từ đồng nghĩa', 'Từ trái nghĩa',
                      'Ví dụ tiếng Anh', 'Dịch ví dụ', 'Cụm từ thường đi cùng'):
            self.assertIn(label, APP)

    def test_tts_settings_keep_simple_controls_visible_and_advanced_controls_collapsed(self):
        panel = HTML.split('<section class="panel settings-panel tts-settings-panel">', 1)[1].split('</section>', 1)[0]
        advanced = panel.split('<details class="tts-advanced">', 1)[1].split('</details>', 1)[0]
        for control in ('ttsDefaultGender', 'ttsAccent', 'ttsRate'):
            self.assertIn(f'id="{control}"', panel)
            self.assertNotIn(f'id="{control}"', advanced)
        for control in ('ttsMaleVoice', 'ttsFemaleVoice', 'ttsPitch', 'ttsVolume',
                        'ttsWordPause', 'ttsSentencePause', 'refreshSpeechVoices',
                        'previewDefaultVoice'):
            self.assertIn(f'id="{control}"', advanced)
        self.assertIn('<summary><strong>Nâng cao</strong>', panel)

    def test_loading_placeholders_use_shared_skeletons_and_reduced_motion(self):
        for marker in ('id="learningObjectiveProgress"', 'id="learningOutcomeCriterionCount"',
                       'id="learningOutcomeCriteria"', 'id="learningRecallQueue"',
                       'id="foundationPathNote"', 'id="resultCount"', 'id="ttsVoiceStatus"'):
            fragment = HTML[HTML.index(marker) - 120:HTML.index(marker) + 240]
            self.assertIn("ds-skeleton", fragment, marker)
        self.assertIn(".ds-skeleton {", CSS)
        self.assertIn("@media (prefers-reduced-motion: reduce)", CSS)

    def test_app_info_contains_release_identity_and_google_note_avoids_internal_parameter(self):
        info = HTML.split('id="page-settings"', 1)[1]
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        self.assertIn(f"<strong>TOEIC Dictionary · Phase 5 · {version} · GitHub-only</strong>", info)
        self.assertNotIn('class="sidebar-version">Phase 5', HTML)
        self.assertNotIn("udm=50", HTML)
        self.assertNotIn("Chế độ GitHub-only", HTML)

    def test_keyboard_focus_and_mobile_label_font_have_no_important_override(self):
        self.assertIn(".practice-mode-tile:focus-visible", CSS)
        self.assertIn(".practice-more-modes > summary:focus-visible", CSS)
        self.assertIn(".tts-advanced > summary:focus-visible", CSS)
        self.assertNotRegex(CSS, r"\.mobile-bottom-nav button small\s*\{[^}]*!important")
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        generated_floor = design.split("/* DESIGN_LEGACY_FONT_FLOOR:BEGIN */", 1)[1].split(
            "/* DESIGN_LEGACY_FONT_FLOOR:END */", 1
        )[0]
        self.assertNotIn(".mobile-bottom-nav button small", generated_floor)
        self.assertIn(":not(.mobile-bottom-nav button small)", design)
        self.assertNotRegex(design, r"\.mobile-bottom-nav button small\s*\{[^}]*!important")

    def test_mobile_styles_use_shared_tokens_and_reduce_motion(self):
        self.assertIn(".skill-tile-grid", CSS)
        self.assertIn("@media (max-width: 640px)", CSS)
        self.assertIn("env(safe-area-inset-bottom)", CSS)
        self.assertIn("@media (prefers-reduced-motion:reduce)", CSS)
        self.assertNotIn("@import", CSS)
        self.assertNotIn("https://", CSS)

    def test_responsive_overflow_and_wrapping_guards_present(self):
        self.assertIn(".alphabet-grid { grid-template-columns:repeat(6,minmax(0,1fr)); }", CSS)
        self.assertIn(".alphabet-grid { grid-template-columns:repeat(5,minmax(0,1fr)); }", CSS)
        self.assertIn(".grammar-library-toolbar { grid-template-columns:repeat(2,minmax(0,1fr)); }", CSS)
        self.assertIn(".mock-question-line,.mock-group-audio { flex-wrap:wrap; }", CSS)
        self.assertIn(".mock-hero-score>i { max-width:100%; white-space:normal; text-align:center; line-height:1.25; }", CSS)
        self.assertIn(".mock-guided-flow { grid-template-columns:minmax(0,1fr); }", CSS)
        self.assertIn(".mock-guided-flow-copy { min-width:0; overflow-wrap:anywhere; }", CSS)



    def test_p0_focus_ring_uses_profile_token_and_clear_outline(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        self.assertEqual(PROFILE["cssVariables"]["--ds-color-focus"], "#1B4F85")
        self.assertIn("outline: 3px solid var(--ds-color-focus);", design)
        self.assertIn("outline-offset: 2px;", design)
        self.assertIn("box-shadow: none;", design)
        self.assertIn(".ds-hero :focus-visible", design)

    def test_p0_mock_guided_flow_has_readable_semantic_typography_and_live_regions(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        flow = design.split("/* Time-boxed exam navigation", 1)[1].split("/* v2.66.0", 1)[0]
        self.assertIn("color: var(--ds-color-muted);", flow)
        self.assertIn("font-size: var(--ds-font-caption);", flow)
        self.assertIn('content: "Đang làm";', flow)
        self.assertNotRegex(flow, r"\.mock-guided-flow-time (?:small|span)\s*\{[^}]*font-size:\s*(?:8|9|10)px")
        guided = HTML.split('id="mockGuidedFlow"', 1)[1].split("</section>", 1)[0]
        self.assertNotIn('aria-live="polite"', guided.split(">", 1)[0])
        self.assertIn('id="mockFlowLeadIn" aria-live="polite"', guided)
        self.assertIn('id="mockFlowCountdown" role="timer"', guided)

    def test_p0_mock_answers_use_shared_button_and_minimum_height_tokens(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        self.assertIn(".mock-choice-button { min-height: var(--ds-option-min); line-height: 1.5; }", design)
        self.assertNotRegex(design, r"\.mock-choice-button\s*\{[^}]*font-size:[^}]*!important")
        self.assertNotRegex(design, r"\.mock-choice-button\s*>\s*strong\s*\{[^}]*font-size:")
        self.assertIn("  .mock-choice-button, .mock-audio-button, .mock-map-button,", design)
        self.assertIn("font-size: var(--ds-font-button) !important;", design)

    def test_p0_search_controls_have_explicit_accessible_names(self):
        labels = {
            "globalSearch": "Tìm từ vựng",
            "dictionarySearch": "Tìm từ vựng hoặc nghĩa tiếng Việt",
            "flashTopicSearch": "Tìm chủ đề flashcard",
            "grammarSearch": "Tìm bài ngữ pháp",
            "readingSearch": "Tìm bài đọc",
            "listeningSearch": "Tìm bài nghe",
            "dataSearch": "Tìm trong dữ liệu cá nhân",
        }
        for element_id, label in labels.items():
            self.assertRegex(HTML, rf'id="{element_id}"[^>]*aria-label="{label}"')
        self.assertIn('<kbd aria-hidden="true">Ctrl K</kbd>', HTML)
        self.assertIn('<span aria-hidden="true">⌕</span>', HTML)


    def test_p1_caption_scales_but_mobile_navigation_caption_stays_fixed(self):
        self.assertEqual(PROFILE["cssVariables"]["--ds-font-caption"], "calc(13px * var(--ds-scale, 1))")
        self.assertEqual(PROFILE["cssVariables"]["--ds-font-nav-caption"], "13px")
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        self.assertIn(".mobile-bottom-nav button small { font-size: var(--ds-font-nav-caption);", design)
        self.assertIn("font-size:var(--ds-font-nav-caption)", CSS)

    def test_p1_semantic_tiles_keep_distinct_typography_roles(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        self.assertIn(".skill-tile strong { font-family:var(--ds-font-heading); font-size:var(--ds-font-card-title);", CSS)
        self.assertIn(".skill-tile small { display:block; margin-top:var(--ds-space-1); color:currentColor; font-size:var(--ds-font-caption);", CSS)
        self.assertIn(".font-scale-option strong { font-size:var(--ds-font-label); }", CSS)
        self.assertIn(".font-scale-option small { color:var(--ds-color-muted); font-size:var(--ds-font-caption); }", CSS)
        self.assertIn("body button :where(span, small, strong):where(:not(.mobile-bottom-nav button small)) { font-size: inherit; }", design)
        self.assertNotIn("font-size: inherit !important", design)

    def test_p1_skip_link_and_current_navigation_state_are_accessible(self):
        self.assertIn('<a class="skip-link" href="#page-content">Bỏ qua đến nội dung chính</a>', HTML)
        self.assertRegex(HTML, r'<div class="page-stack" id="page-content" tabindex="-1">')
        self.assertLess(HTML.index('<header class="topbar">'), HTML.index('<div class="page-stack" id="page-content"'))
        self.assertIn('<main class="main-area" id="main-content" tabindex="-1">', HTML)
        self.assertGreaterEqual(HTML.count('aria-current="page"'), 2)
        navigate = APP.split("function navigate(page){", 1)[1].split("function filteredWords(", 1)[0]
        self.assertIn("$$('[data-page]').forEach", navigate)
        self.assertNotIn("behavior:'smooth'", navigate)
        self.assertIn("resetMainNavigationScroll(page)", navigate)
        self.assertIn("b.setAttribute('aria-current','page')", navigate)
        self.assertIn("b.removeAttribute('aria-current')", navigate)

    def test_p1_footer_copy_is_not_clamped_and_old_component_tokens_are_replaced(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        footer = design.split(".learning-card-footer small,", 1)[1].split(".learning-card-footer .secondary-button", 1)[0]
        self.assertNotIn("-webkit-line-clamp", footer)
        self.assertNotIn("overflow: hidden", footer)
        self.assertEqual(PROFILE["cssVariables"]["--ds-shadow-current-group"],
                         "0 0 0 2px color-mix(in srgb, var(--ds-color-brand) 12%, transparent)")
        self.assertIn(".mock-question-group.is-current-group { border-color: var(--ds-color-brand); box-shadow: var(--ds-shadow-current-group); }", design)
        for token in ("var(--ds-color-border)", "var(--ds-radius-panel)", "var(--ds-color-surface)",
                      "var(--ds-font-body)", "var(--ds-color-muted)", "var(--ds-color-success)",
                      "var(--ds-color-danger)", "var(--ds-color-brand)"):
            self.assertIn(token, design)
        transcript = design.split(".foundation-listening-transcript-turns > div > strong", 1)[1].split("}", 1)[0]
        self.assertIn("var(--ds-color-muted-strong)", transcript)
        self.assertNotIn("var(--ds-color-text-secondary)", transcript)

    def test_p1_static_ui_copy_uses_sentence_case_and_truthful_practice_label(self):
        for label in ("Listening · Part 1–4", "Reading · Part 5–7", "Kiểm tra nhanh",
                      "Thi thử rút gọn", "Bài thi chưa hoàn tất", "Bản đồ câu hỏi",
                      "Nhiệm vụ từ vựng hôm nay", "Lượt học từ vựng",
                      "Chuẩn bị câu tiếp theo", "Nội dung đang phân tích",
                      "Bắt đầu ôn tập"):
            self.assertIn(label, HTML)
        self.assertIn("TOEIC FULL TEST", HTML)
        self.assertNotIn("Ôn nhanh 5 phút", HTML)


    def test_p2_tablet_odd_cards_receive_balanced_full_row_layout(self):
        design = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
        self.assertIn(".metric-grid > .metric-card:last-child:nth-child(odd) { grid-column: 1 / -1; }", design)
        self.assertIn(".mock-mode-grid > .mock-mode-card:last-child:nth-child(odd) { grid-column: 1 / -1; }", design)
        self.assertIn("max-width: 850px", design)
        self.assertIn("max-width: 1199px", design)

    def test_p2_decorative_glyphs_and_loading_skeletons_are_accessible(self):
        empty_icons = re.findall(r'<div class="empty-state"[^>]*>\s*<div([^>]*)>([⌕∑▤♫])</div>', HTML)
        self.assertEqual(len(empty_icons), 5)
        self.assertTrue(all('aria-hidden="true"' in attrs for attrs, _glyph in empty_icons))
        practice = HTML.split('<section class="page" id="page-practice">', 1)[1].split(
            '<section class="page" id="page-grammar">', 1
        )[0]
        practice_icons = re.findall(r'<b([^>]*)>[^<]+</b>', practice)
        self.assertEqual(len(practice_icons), 9)
        self.assertTrue(all('aria-hidden="true"' in attrs for attrs in practice_icons))
        for element_id in ("learningObjectiveProgress", "learningOutcomeCriteria",
                           "learningRecallQueue", "foundationPathNote", "ttsVoiceStatus"):
            opening = re.search(rf'<(?:div|p)[^>]*id="{element_id}"[^>]*>', HTML)
            self.assertIsNotNone(opening, element_id)
            self.assertNotIn("aria-label=", opening.group(0), element_id)
        self.assertEqual(HTML.count('class="sr-only">Đang tải…</span>'), 5)
        app_css = (ROOT / "assets/css/app.css").read_text(encoding="utf-8")
        self.assertIn(".sr-only{", app_css)
        self.assertNotIn('aria-busy="true"', HTML)

    def test_p2_sidebar_navigation_uses_distinct_semantic_icons(self):
        for symbol in ('id="icon-headphones"', 'id="icon-file-text"', 'id="icon-text"'):
            self.assertIn(symbol, HTML)
        self.assertIn('data-page="grammar" title="Ngữ pháp" aria-label="Ngữ pháp"><span class="nav-icon"><svg class="ui-icon"><use href="#icon-text"', HTML)
        self.assertIn('data-page="reading" title="Đọc hiểu" aria-label="Đọc hiểu"><span class="nav-icon"><svg class="ui-icon"><use href="#icon-file-text"', HTML)
        self.assertIn('data-page="listening" title="Nghe" aria-label="Nghe"><span class="nav-icon"><svg class="ui-icon"><use href="#icon-headphones"', HTML)

    def test_p2_manifest_theme_and_primary_button_modifiers_are_defined(self):
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(manifest["theme_color"], "#14305A")
        self.assertIn('<meta name="theme-color" content="#14305A">', HTML)
        friendly = (ROOT / "assets/css/friendly-study.css").read_text(encoding="utf-8")
        self.assertIn(".primary-button--highlight {", friendly)
        self.assertIn(".primary-button--lg { min-height:var(--ds-touch-target-large); }", friendly)

    def test_p2_objective_panel_uses_distinct_eyebrow(self):
        progress = HTML.split('class="objective-progress-header"', 1)[1].split("</header>", 1)[0]
        self.assertIn("<p class=\"eyebrow\">Mục tiêu kỹ năng</p>", progress)
        self.assertIn("<h2>Theo dõi mục tiêu học tập</h2>", progress)

if __name__ == "__main__":
    unittest.main()
