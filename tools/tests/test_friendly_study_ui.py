"""Regression tests for the Friendly Study modular UI presentation."""
import json
import re
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
ALL_CSS = read_all_css(ROOT)
TOKENS_CSS = (ROOT / "assets/css/tokens.css").read_text(encoding="utf-8")
LAYOUT_CSS = (ROOT / "assets/css/layout.css").read_text(encoding="utf-8")
COMPONENTS_CSS = (ROOT / "assets/css/components.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
STORAGE_JS = (ROOT / "assets/js/core/storage.js").read_text(encoding="utf-8")
SHELL_JS = (ROOT / "assets/js/ui/shell.js").read_text(encoding="utf-8")
PRACTICE_JS = (ROOT / "assets/js/ui/practice.js").read_text(encoding="utf-8")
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
        progress = HTML.split('<section class="dashboard-progress-section" id="dashboardProgressSection"', 1)[1].split(
            '<section class="page" id="page-foundation">', 1
        )[0]
        for marker in (
            'id="toeicListeningParts"', 'id="toeicReadingParts"',
            'id="learningObjectiveProgress"', 'id="learningOutcomeCriteria"',
            'id="learningRecallQueue"', 'id="learningLevelProgress"',
        ):
            self.assertIn(marker, progress)
            self.assertEqual(HTML.count(marker), 1)

    def test_progress_is_reachable_from_desktop_and_mobile_menus(self):
        self.assertIn('data-scroll-target="#dashboardProgressSection"', HTML)
        self.assertIn("if (page === 'progress') page = 'dashboard';", SHELL_JS)
        self.assertIn("dashboard: 'Tổng quan học tập'", SHELL_JS)

    def test_skill_cards_reuse_existing_icons_and_routes(self):
        for route in ("dictionary", "grammar", "reading", "listening"):
            self.assertIn(f'data-go="{route}"', HTML)
        for icon in ("icon-book-open", "icon-bookmark", "icon-grid", "icon-bell", "icon-robot", "icon-trending"):
            self.assertIn(f'id="{icon}"', HTML)

    def test_font_scale_uses_existing_app_settings_and_indexeddb_v1(self):
        self.assertIn("fontScale: 1", ALL_JS)
        self.assertIn("dbSet('appSettings', state.settings)", ALL_JS)
        self.assertIn("indexedDB.open(DB_NAME, 1)", STORAGE_JS)
        self.assertIn("data-font-scale", HTML)
        self.assertIn("dataset.fontScale", SHELL_JS)

    def test_modular_stylesheets_are_precached_and_cache_revision_is_current(self):
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        for sheet in ("tokens.css", "layout.css", "components.css", "modules.css", "app.css"):
            self.assertIn(f"{sheet}?__release={version}", HTML)
            self.assertIn(f"./assets/css/{sheet}?__release={version}", SW)
        self.assertRegex(SW, r"const UI_CACHE_REVISION = '(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)'")

    def test_practice_mode_collection_selectors_are_iterable(self):
        start = PRACTICE_JS.index("export function refreshPracticeModeAvailability()")
        end = PRACTICE_JS.index("\n}", start)
        function = PRACTICE_JS[start:end]
        self.assertIn("const tiles = " + "$" * 2 + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertIn("const hasAvailableMore = " + "$" * 2 + "('#practiceMoreModes [data-practice-mode]').some", function)

    def test_startup_initialization_orders_release_sync_before_learning_restore(self):
        app_js = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        start = app_js.index("async function init()")
        end = app_js.index("\ninit();", start)
        startup = app_js[start:end]
        steps = [
            "if (shellRelease !== APP_RELEASE_VERSION)",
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
        self.assertIn("${startupError}", startup)

    def test_learner_backup_restore_validates_and_exports_safety_copy_before_writes(self):
        start = STORAGE_JS.index("export async function restoreLearnerBackupFile(file)")
        restore = STORAGE_JS[start:]
        steps = [
            "await validateLearnerBackup(parsed)",
            "confirmToast(",
            "await buildFullLearnerBackup()",
            "await openDB()",
            "store.put(entry.value, entry.key)",
            "for (const entry of validated.localStorageEntries) localStorage.setItem",
        ]
        positions = [restore.index(step) for step in steps]
        self.assertEqual(positions, sorted(positions))
        self.assertIn("store.clear();", restore)
        self.assertIn("rollbackError", restore)
        self.assertIn("db.close();", restore)
        self.assertIn("indexedDB.open(DB_NAME, 1)", STORAGE_JS)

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
        self.assertNotRegex(
            ALL_JS,
            r"(?<!\$)\$\(\s*['\"][^'\"]+['\"]\s*\)\s*\.\s*(?:forEach|map|filter|some|reduce|flatMap|sort|length)\b",
        )
        self.assertNotRegex(
            ALL_JS,
            r"\bfor\s*\(\s*(?:const|let|var)\s+\w+\s+of\s+\$\(\s*['\"][^'\"]+['\"]\s*\)",
        )

    def test_practice_modes_are_grouped_and_hidden_when_data_is_unavailable(self):
        practice = HTML.split('<section class="page" id="page-practice">', 1)[1].split(
            '<section class="page" id="page-grammar">', 1
        )[0]
        for mode in ("random", "word-to-meaning", "meaning-to-word", "missing"):
            self.assertIn(f'data-practice-mode="{mode}"', practice.split('<details class="practice-more-modes"', 1)[0])
        more = practice.split('<details class="practice-more-modes" id="practiceMoreModes">', 1)[1].split("</details>", 1)[0]
        for mode in ("pos", "synonym", "antonym", "verb", "sentence-completion"):
            self.assertIn(f'data-practice-mode="{mode}"', more)
        self.assertIn("export function refreshPracticeModeAvailability()", PRACTICE_JS)
        self.assertIn("isPracticeModeAvailable(tile.dataset.practiceMode", PRACTICE_JS)
        self.assertIn("Bắt đầu ôn tập", practice)

    def test_grammar_and_reading_filters_use_canonical_cefr_levels(self):
        self.assertIn("const cefrLevels = ['A1', 'A2', 'B1', 'B2'];", ALL_JS)
        self.assertIn("function itemMatchesCefrLevel(itemLevel, selectedLevel)", ALL_JS)
        self.assertIn("match(/[ABC][12]/g)", ALL_JS)

    def test_mock_result_eyebrow_keeps_sentence_case(self):
        self.assertIn('<p class="eyebrow">${escapeHtml(exam.modeLabel)} · Kết quả luyện tập</p>', ALL_JS)

    def test_primary_navigation_and_table_labels_use_sentence_case_vietnamese(self):
        self.assertIn('<div class="nav-group-label">Luyện TOEIC</div>', HTML)
        self.assertIn('<div class="nav-group-label">Cài đặt</div>', HTML)
        self.assertIn("<th>Từ vựng</th>", HTML)
        self.assertIn("<th>Loại từ</th>", HTML)
        self.assertNotIn(">HỌC TẬP</div>", HTML)
        self.assertNotIn(">CẤU HÌNH</div>", HTML)

    def test_tts_settings_keep_simple_controls_visible_and_advanced_controls_collapsed(self):
        panel = HTML.split('<section class="settings-panel tts-settings-panel">', 1)[1].split("</section>", 1)[0]
        advanced = panel.split('<details class="tts-advanced">', 1)[1].split("</details>", 1)[0]
        for control in ("ttsDefaultGender", "ttsAccent", "ttsRate"):
            self.assertIn(f'id="{control}"', panel)
            self.assertNotIn(f'id="{control}"', advanced)
        for control in (
            "ttsMaleVoice", "ttsFemaleVoice", "ttsPitch", "ttsVolume",
            "ttsWordPause", "ttsSentencePause", "refreshSpeechVoices", "previewDefaultVoice",
        ):
            self.assertIn(f'id="{control}"', advanced)

    def test_loading_placeholders_use_shared_skeletons_and_reduced_motion(self):
        for marker in (
            'id="learningObjectiveProgress"', 'id="learningOutcomeCriterionCount"',
            'id="learningOutcomeCriteria"', 'id="learningRecallQueue"',
            'id="foundationPathNote"', 'id="resultCount"', 'id="ttsVoiceStatus"',
        ):
            fragment = HTML[HTML.index(marker) - 120:HTML.index(marker) + 240]
            self.assertIn("ds-skeleton", fragment, marker)
        self.assertIn(".ds-skeleton", COMPONENTS_CSS)
        self.assertIn("@media (prefers-reduced-motion: reduce)", ALL_CSS)

    def test_app_info_contains_release_identity_and_zero_important(self):
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        self.assertIn(f"Phiên bản {version}", HTML)
        self.assertNotIn("udm=50", HTML)
        self.assertNotIn("!important", ALL_CSS)

    def test_p0_search_controls_have_explicit_accessible_names(self):
        labels = {
            "globalSearch": "Tìm từ vựng",
            "dictionarySearch": "Tìm từ vựng hoặc nghĩa tiếng Việt",
            "grammarSearch": "Tìm bài ngữ pháp",
            "readingSearch": "Tìm bài đọc",
            "listeningSearch": "Tìm bài nghe",
            "dataSearch": "Tìm trong dữ liệu cá nhân",
        }
        for element_id, label in labels.items():
            self.assertRegex(HTML, rf'id="{element_id}"[^>]*aria-label="{label}"')
        self.assertIn("id=\"flashTopicSearch\"", ALL_JS)
        self.assertIn("aria-label=\"Tìm chủ đề Flashcard\"", ALL_JS)
        self.assertIn('<kbd aria-hidden="true">Ctrl K</kbd>', HTML)

    def test_p1_skip_link_and_current_navigation_state_are_accessible(self):
        self.assertIn('<a class="skip-link" href="#page-content">Bỏ qua đến nội dung chính</a>', HTML)
        self.assertRegex(HTML, r'<div class="page-stack" id="page-content" tabindex="-1">')
        self.assertLess(HTML.index('<header class="topbar">'), HTML.index('<div class="page-stack" id="page-content"'))
        self.assertIn('<main class="main-area" id="main-content" tabindex="-1">', HTML)
        self.assertGreaterEqual(HTML.count('aria-current="page"'), 2)
        self.assertIn("b.setAttribute('aria-current', 'page')", SHELL_JS)
        self.assertIn("b.removeAttribute('aria-current')", SHELL_JS)

    def test_p2_manifest_theme_and_primary_button_modifiers_are_defined(self):
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(manifest["theme_color"], "#14305A")
        self.assertIn(".primary-button--highlight", COMPONENTS_CSS)
        self.assertIn(".primary-button--lg", COMPONENTS_CSS)


if __name__ == "__main__":
    unittest.main()
