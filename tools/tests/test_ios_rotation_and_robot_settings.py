from __future__ import annotations

import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
SHELL_JS = (ROOT / "assets/js/ui/shell.js").read_text(encoding="utf-8")
ROBOT_JS = (ROOT / "assets/js/ui/robot-panel.js").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
ALL_CSS = read_all_css(ROOT)
LAYOUT_CSS = (ROOT / "assets/css/layout.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class IOSRotationAndRobotSettingsRegressionTests(unittest.TestCase):
    def test_app_shell_height_uses_layout_viewport_not_visual_viewport(self):
        start = SHELL_JS.index("const syncViewportHeight = () =>")
        end = SHELL_JS.index("const apply = () =>", start)
        sync = SHELL_JS[start:end]
        self.assertIn("window.innerHeight", sync)
        self.assertIn("document.documentElement.clientHeight", sync)
        self.assertNotIn("window.visualViewport?.height", sync)

    def test_rotation_reapplies_responsive_layout(self):
        start = SHELL_JS.index("export function bindResponsiveHeaderLayout()")
        end = SHELL_JS.index("const SCROLL_REVEAL_SELECTOR", start)
        responsive = SHELL_JS[start:end]
        self.assertIn("window.addEventListener('orientationchange', settleAfterRotation", responsive)
        self.assertIn("window.screen?.orientation?.addEventListener?.('change', settleAfterRotation)", responsive)
        self.assertIn("window.addEventListener('pageshow', settleAfterRotation)", responsive)

    def test_robot_toggles_use_capture_phase(self):
        self.assertIn("$('#robotMuteToggle')?.addEventListener('click', toggleRobotMute, true);", APP)
        self.assertIn("$('#robotInsightsToggle')?.addEventListener('click', toggleRobotInsights, true);", APP)
        self.assertNotIn("$('#robotMuteToggle')?.addEventListener('click', toggleRobotMute);", APP)
        self.assertNotIn("$('#robotInsightsToggle')?.addEventListener('click', toggleRobotInsights);", APP)

    def test_robot_settings_are_derived_from_persisted_state(self):
        self.assertIn("robotBuddyMuted = robotReadSettings().muted !== true;", ROBOT_JS)
        self.assertIn("const nextEnabled = robotReadSettings().learningInsightsEnabled !== true;", ROBOT_JS)
        self.assertIn("robotSaveSettings({ muted: robotBuddyMuted });", ROBOT_JS)
        self.assertIn("robotSaveSettings({ learningInsightsEnabled: nextEnabled });", ROBOT_JS)

    def test_muting_robot_cancels_pending_reminder_timers(self):
        start = ROBOT_JS.index("export function toggleRobotMute(event)")
        end = ROBOT_JS.index("export function detectDeviceProfile()", start)
        toggle = ROBOT_JS[start:end]
        self.assertIn("clearTimeout(robotIdleTimer)", toggle)
        self.assertIn("clearTimeout(robotNudgeTimer)", toggle)
        self.assertIn("hideRobotIdleNudge()", toggle)

    def test_compact_shell_preserves_header_and_scroll_stack_without_important(self):
        self.assertIn("height: var(--app-viewport-height, 100dvh);", LAYOUT_CSS)
        self.assertIn("flex: 0 0 auto;", LAYOUT_CSS)
        self.assertIn("flex: 1 1 0;", LAYOUT_CSS)
        self.assertIn("overflow-y: auto;", LAYOUT_CSS)
        self.assertIn("position: fixed;", LAYOUT_CSS)
        self.assertIn("env(safe-area-inset-bottom", LAYOUT_CSS)
        self.assertNotIn("!important", ALL_CSS)

    def test_robot_popover_has_real_position_and_touch_targets(self):
        self.assertIn(".robot-settings-popover {", MODULES_CSS)
        self.assertIn("position: absolute;", MODULES_CSS)
        self.assertIn("pointer-events: auto;", MODULES_CSS)
        self.assertIn("min-height: 48px;", MODULES_CSS)
        self.assertIn(".robot-settings-popover[hidden] {\n  display: none;\n}", MODULES_CSS)

    def test_service_worker_cache_revision(self):
        self.assertIn("const UI_CACHE_REVISION = 'rebuild-v1';", SW)


if __name__ == "__main__":
    unittest.main()
