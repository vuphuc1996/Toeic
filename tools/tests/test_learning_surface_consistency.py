"""Shared visual-system checks for Foundation and Spaced Recall surfaces."""
import re
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
DASHBOARD_JS = (ROOT / "assets/js/ui/dashboard.js").read_text(encoding="utf-8")
ALL_CSS = read_all_css(ROOT)


class LearningSurfaceConsistencyTests(unittest.TestCase):
    def test_recall_queue_uses_shared_panel_header_and_learning_card_components(self):
        self.assertIn('class="panel recall-queue-panel"', HTML)
        self.assertIn('class="panel-header recall-queue-header"', HTML)
        self.assertIn('class="library-count recall-queue-count"', HTML)
        self.assertIn('class="learning-card recall-queue-item"', DASHBOARD_JS)
        self.assertIn('data-recall-open=', DASHBOARD_JS)

    def test_foundation_path_uses_shared_panel_and_learning_card_components(self):
        self.assertIn('class="panel foundation-intro"', HTML)
        self.assertIn('class="learning-card-grid foundation-card-grid"', HTML)
        self.assertIn('class="learning-card foundation-card"', ALL_JS)
        self.assertIn('class="page-heading compact-heading"', HTML)

    def test_learning_surface_typography_uses_semantic_tokens(self):
        for token in ("--ds-font-card-title", "--ds-font-support", "--ds-font-caption", "--ds-font-meta"):
            self.assertIn(token, ALL_CSS)

    def test_learning_surfaces_use_viewport_and_content_width_breakpoints(self):
        self.assertIn(".learning-card-grid", ALL_CSS)
        self.assertIn("minmax(", ALL_CSS)
        self.assertIn("@media (max-width: 850px)", ALL_CSS)
        self.assertIn("@media (max-width: 640px)", ALL_CSS)
        self.assertNotRegex(ALL_CSS, r"@media\s*\([^)]*(?:device-width|device-height)")

    def test_recall_list_does_not_expose_internal_stable_ids_as_copy(self):
        block = re.search(r"export function renderRecallQueue\(\) \{([\s\S]*?)\n\}", DASHBOARD_JS)
        self.assertIsNotNone(block)
        self.assertNotIn(">${escapeHtml(item.itemId)}<", block.group(1))
        self.assertIn('data-recall-item="${escapeHtml(item.itemId)}"', block.group(1))


if __name__ == "__main__":
    unittest.main()
