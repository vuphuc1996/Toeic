"""Regression checks for viewport-first responsive layout behavior."""
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
ALL_CSS = read_all_css(ROOT)
LAYOUT_CSS = (ROOT / "assets/css/layout.css").read_text(encoding="utf-8")
TOKENS_CSS = (ROOT / "assets/css/tokens.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
HTML = (ROOT / "index.html").read_text(encoding="utf-8")


class ResponsiveLayoutTests(unittest.TestCase):
    def test_viewport_meta_and_no_device_inch_assumptions(self):
        self.assertIn('name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"', HTML)
        self.assertNotRegex(HTML, r'maximum-scale\s*=|user-scalable\s*=\s*no')
        self.assertNotRegex(ALL_CSS, r'@media\s*\([^)]*(?:device-width|device-height)')
        self.assertNotIn("!important", ALL_CSS)

    def test_fluid_intrinsic_layout_and_overflow_protection(self):
        for token in ("--ds-page-gutter", "minmax(0, 1fr)", "overflow-x: clip", "overflow-wrap: anywhere", "min-width: 0"):
            self.assertIn(token, ALL_CSS, token)

    def test_tablet_compact_navigation_and_safe_areas(self):
        self.assertIn(
            "@media (max-width: 850px), screen and (orientation: landscape) and (max-height: 600px) and (max-width: 1199px)",
            LAYOUT_CSS,
        )
        self.assertIn(".sidebar {\n    display: none;\n  }", LAYOUT_CSS)
        self.assertIn("display: grid;\n    grid-template-columns: repeat(5, minmax(0, 1fr));", LAYOUT_CSS)
        self.assertIn("env(safe-area-inset-bottom", LAYOUT_CSS)

    def test_ipad_and_small_laptop_breakpoints_are_clean(self):
        self.assertIn("@media (max-width: 1199px)", LAYOUT_CSS)
        self.assertIn("@media (max-width: 640px)", LAYOUT_CSS)

    def test_dialogs_fit_dynamic_viewport(self):
        self.assertIn("100dvh", ALL_CSS)
        self.assertIn("overscroll-behavior: contain", ALL_CSS)

    def test_robot_input_uses_accessible_touch_target_without_zoom_lock(self):
        self.assertIn(".robot-chat-form input", MODULES_CSS)
        self.assertIn("min-height: 44px", MODULES_CSS)
        self.assertNotIn("lockViewportZoom", ALL_JS)

    def test_robot_progress_dashboard_is_responsive_and_accessible(self):
        self.assertIn(".robot-progress-dashboard", MODULES_CSS)
        self.assertIn(".robot-progress-track", MODULES_CSS)
        self.assertIn("setAttribute('role', 'progressbar')", ALL_JS)


if __name__ == "__main__":
    unittest.main()
