"""Regression tests for the owner-approved Friendly Study mobile-first presentation."""
import json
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
        self.assertIn("friendly-study.css?__release=2.95.87", HTML)
        self.assertIn("./assets/css/friendly-study.css", SW)
        self.assertIn("friendly-study-v1", SW)

    def test_mobile_styles_use_shared_tokens_and_reduce_motion(self):
        self.assertIn(".skill-tile-grid", CSS)
        self.assertIn("@media (max-width: 640px)", CSS)
        self.assertIn("env(safe-area-inset-bottom)", CSS)
        self.assertIn("@media (prefers-reduced-motion:reduce)", CSS)
        self.assertNotIn("@import", CSS)
        self.assertNotIn("https://", CSS)


if __name__ == "__main__":
    unittest.main()
