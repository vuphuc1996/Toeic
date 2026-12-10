"""Cross-device modular design-system regression tests."""
import json
import re
import unittest
from pathlib import Path

from helpers import read_all_css

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
TOKENS_CSS = (ROOT / "assets/css/tokens.css").read_text(encoding="utf-8")
LAYOUT_CSS = (ROOT / "assets/css/layout.css").read_text(encoding="utf-8")
COMPONENTS_CSS = (ROOT / "assets/css/components.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
APP_CSS = (ROOT / "assets/css/app.css").read_text(encoding="utf-8")
ALL_CSS = read_all_css(ROOT)
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class DesignSystemTests(unittest.TestCase):
    def test_desktop_sidebar_footer_stays_visible_and_navigation_scrolls(self):
        self.assertRegex(LAYOUT_CSS, r"\.side-nav\s*\{[\s\S]*?overflow-y:\s*auto;")
        self.assertRegex(LAYOUT_CSS, r"\.sidebar-bottom\s*\{[\s\S]*?margin-top:\s*auto;")

    def test_modular_stylesheets_are_linked_in_canonical_cascade_order(self):
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        ordered = [
            f"./assets/css/tokens.css?__release={version}",
            f"./assets/css/layout.css?__release={version}",
            f"./assets/css/components.css?__release={version}",
            f"./assets/css/modules.css?__release={version}",
            f"./assets/css/app.css?__release={version}",
        ]
        positions = [HTML.index(href) for href in ordered]
        self.assertEqual(positions, sorted(positions))
        self.assertNotIn("design-system.css", HTML)
        self.assertNotIn("friendly-study.css", HTML)
        self.assertFalse((ROOT / "assets/css/design-system.css").exists())
        self.assertFalse((ROOT / "assets/css/friendly-study.css").exists())

    def test_viewport_meta_unlocks_pinch_zoom_and_no_important_exists(self):
        self.assertIn('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', HTML)
        self.assertNotIn("maximum-scale=1", HTML)
        self.assertNotIn("user-scalable=no", HTML)
        self.assertNotIn("!important", ALL_CSS)

    def test_shared_type_scale_and_system_font_stack_are_defined(self):
        self.assertIn("--ds-font-family:", TOKENS_CSS)
        self.assertIn("system-ui", TOKENS_CSS)
        self.assertIn("Roboto", TOKENS_CSS)
        self.assertIn("Noto Sans", TOKENS_CSS)
        self.assertIn("--ds-font-body:", TOKENS_CSS)
        self.assertIn("--ds-font-caption:", TOKENS_CSS)

    def test_phone_and_compact_landscape_use_safe_area_aware_navigation(self):
        self.assertIn("@media (max-width: 850px), screen and (orientation: landscape) and (max-height: 600px) and (max-width: 1199px)", LAYOUT_CSS)
        self.assertIn("env(safe-area-inset-bottom", LAYOUT_CSS)
        self.assertIn("grid-template-columns: repeat(5, minmax(0, 1fr))", LAYOUT_CSS)

    def test_small_laptop_topbar_is_compacted_before_desktop_breakpoint(self):
        self.assertIn("@media (max-width: 1199px)", LAYOUT_CSS)
        self.assertIn(".device-greeting-copy", LAYOUT_CSS)

    def test_touch_controls_and_reduced_motion_are_supported(self):
        self.assertIn("@media (prefers-reduced-motion: reduce)", ALL_CSS)
        self.assertIn("--ds-touch-target: 48px", TOKENS_CSS)
        self.assertIn("--ds-option-min: 52px", TOKENS_CSS)

    def test_all_modular_stylesheets_are_precached_by_service_worker(self):
        version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        for sheet in ("tokens.css", "layout.css", "components.css", "modules.css", "app.css"):
            self.assertIn(f"./assets/css/{sheet}?__release={version}", SW)

    def test_ui_controls_have_a_consistent_accessible_focus_ring(self):
        self.assertIn(":focus-visible", TOKENS_CSS)
        self.assertIn("--ds-color-focus", TOKENS_CSS)

    def test_requested_learning_sections_use_shared_readable_scale(self):
        for token in ("--ds-font-card-title", "--ds-font-section-title", "--ds-font-caption", "--ds-font-meta"):
            self.assertIn(token, ALL_CSS)
        for selector in (
            ".objective-progress-card",
            ".foundation-intro",
            ".practice-mode-tile",
            ".mock-mode-card",
            ".mock-question-line h4",
            ".mock-choice-button",
        ):
            self.assertIn(selector, MODULES_CSS, selector)

    def test_data_management_metadata_and_actions_use_shared_component_roles(self):
        self.assertIn(".source-badge", COMPONENTS_CSS)
        self.assertIn(".row-action", COMPONENTS_CSS)
        self.assertIn(".row-action-create", COMPONENTS_CSS)
        self.assertIn("var(--ds-font-meta)", COMPONENTS_CSS)
        self.assertIn("var(--ds-font-action-compact)", COMPONENTS_CSS)
        self.assertIn("var(--ds-color-surface-tint)", COMPONENTS_CSS)

    def test_practice_and_mock_cards_use_responsive_tracks(self):
        self.assertIn(".practice-mode-grid", MODULES_CSS)
        self.assertIn(".mock-mode-grid", MODULES_CSS)
        self.assertIn("minmax(0, 1fr)", MODULES_CSS)


if __name__ == "__main__":
    unittest.main()
