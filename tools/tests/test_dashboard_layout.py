"""Static regression tests for the TOEIC dashboard diagnostic layout."""
import re
import unittest
from pathlib import Path

from helpers import read_all_css

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
ALL_CSS = read_all_css(ROOT)
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")


class DashboardLayoutTests(unittest.TestCase):
    def test_diagnostics_section_is_not_wrapped_in_generic_panel_frame(self):
        match = re.search(r'<section class="([^"]*)" id="toeicProgressPanel"', HTML)
        self.assertIsNotNone(match, "dashboard diagnostic section is missing")
        classes = set(match.group(1).split())
        self.assertIn("toeic-progress-panel", classes)
        self.assertNotIn("panel", classes)

    def test_diagnostics_has_a_clear_title_and_description_hierarchy(self):
        self.assertIn('class="toeic-progress-header"', HTML)
        self.assertIn('<p class="eyebrow">Đánh giá TOEIC</p>', HTML)
        self.assertIn('<h2>Tiến độ theo kỹ năng &amp; Part</h2>', HTML)
        self.assertIn('class="toeic-progress-description"', HTML)

    def test_listening_and_reading_groups_have_separate_mount_points(self):
        self.assertIn('id="toeicListeningParts"', HTML)
        self.assertIn('id="toeicReadingParts"', HTML)
        self.assertIn('data-progress-exam="toeic" data-progress-skill="listening"', HTML)
        self.assertIn('aria-label="TOEIC Listening Part 1 đến 4"', HTML)
        self.assertIn('data-progress-exam="toeic" data-progress-skill="reading"', HTML)
        self.assertIn('aria-label="TOEIC Reading Part 5 đến 7"', HTML)

    def test_priority_recommendation_is_announced_accessibly(self):
        self.assertRegex(HTML, r'id="toeicPriorityText"[^>]*role="status"[^>]*aria-live="polite"')

    def test_layout_has_tablet_and_mobile_breakpoints(self):
        self.assertRegex(MODULES_CSS, r'\.toeic-progress-columns\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)')
        self.assertIn('@media (max-width: 850px)', MODULES_CSS)
        self.assertIn('@media (max-width: 640px)', MODULES_CSS)
        self.assertRegex(MODULES_CSS, r'\.toeic-part-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)')
        self.assertNotIn('!important', ALL_CSS)

    def test_part_cards_prevent_grid_overflow_and_have_keyboard_focus(self):
        self.assertIn('.toeic-part-card', MODULES_CSS)
        self.assertIn(':focus-visible', ALL_CSS)


if __name__ == "__main__":
    unittest.main()
