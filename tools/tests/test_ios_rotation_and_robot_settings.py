from __future__ import annotations

import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
CSS = (ROOT / "assets/css/friendly-study.css").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class IOSRotationAndRobotSettingsRegressionTests(unittest.TestCase):
    def test_app_shell_height_uses_layout_viewport_not_visual_viewport(self):
        start = APP.index("const syncViewportHeight=()=>")
        end = APP.index("const apply=()=>", start)
        sync = APP[start:end]
        self.assertIn("window.innerHeight", sync)
        self.assertIn("document.documentElement.clientHeight", sync)
        self.assertNotIn("window.visualViewport?.height", sync)

    def test_rotation_reapplies_responsive_layout(self):
        start = APP.index("function bindResponsiveHeaderLayout()")
        end = APP.index("const SCROLL_REVEAL_SELECTOR", start)
        responsive = APP[start:end]
        self.assertIn("window.addEventListener('orientationchange',settleAfterRotation", responsive)
        self.assertIn("window.screen?.orientation?.addEventListener?.('change',settleAfterRotation)", responsive)
        self.assertIn("window.addEventListener('pageshow',settleAfterRotation)", responsive)

    def test_robot_toggles_use_capture_phase(self):
        self.assertIn("$('#robotMuteToggle')?.addEventListener('click',toggleRobotMute,true);", APP)
        self.assertIn("$('#robotInsightsToggle')?.addEventListener('click',toggleRobotInsights,true);", APP)
        self.assertNotIn("$('#robotMuteToggle')?.addEventListener('click',toggleRobotMute);", APP)
        self.assertNotIn("$('#robotInsightsToggle')?.addEventListener('click',toggleRobotInsights);", APP)

    def test_robot_settings_are_derived_from_persisted_state(self):
        self.assertIn("robotBuddyMuted=robotReadSettings().muted!==true;", APP)
        self.assertIn("const nextEnabled=robotReadSettings().learningInsightsEnabled!==true;", APP)
        self.assertIn("robotSaveSettings({muted:robotBuddyMuted});", APP)
        self.assertIn("robotSaveSettings({learningInsightsEnabled:nextEnabled});", APP)

    def test_muting_robot_cancels_pending_reminder_timers(self):
        start = APP.index("function toggleRobotMute(event)")
        end = APP.index("function detectDeviceProfile()", start)
        toggle = APP[start:end]
        self.assertIn("clearTimeout(robotIdleTimer)", toggle)
        self.assertIn("clearTimeout(robotNudgeTimer)", toggle)
        self.assertIn("hideRobotIdleNudge()", toggle)

    def test_ios_shell_preserves_header_and_scroll_stack(self):
        start = CSS.index("iOS Safari: keep one authoritative layout viewport")
        ios = CSS[start:]
        self.assertIn("height:100dvh!important;", ios)
        self.assertIn("flex:0 0 auto!important;", ios)
        self.assertIn("flex:1 1 0!important;", ios)
        self.assertIn("overflow-y:auto!important;", ios)
        self.assertIn("position:fixed!important;", ios)
        self.assertIn("bottom:0!important;", ios)
        self.assertIn("env(safe-area-inset-bottom,0px)", ios)

    def test_robot_popover_has_real_position_and_touch_targets(self):
        start = CSS.index("iOS Safari: keep one authoritative layout viewport")
        ios = CSS[start:]
        self.assertIn(".robot-settings-popover {", ios)
        self.assertIn("position:absolute!important;", ios)
        self.assertIn("pointer-events:auto!important;", ios)
        self.assertIn("min-height:48px!important;", ios)
        self.assertIn(".robot-settings-popover[hidden] { display:none!important; }", ios)

    def test_service_worker_cache_revision(self):
        self.assertIn("const UI_CACHE_REVISION = 'friendly-study-v89';", SW)


if __name__ == "__main__":
    unittest.main()
