from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
DESIGN = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
FRIENDLY = (ROOT / "assets/css/friendly-study.css").read_text(encoding="utf-8")
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class SessionCancellationAndGlobalUIRegressionTests(unittest.TestCase):
    def test_practice_session_writes_share_one_serial_queue(self):
        self.assertIn("let practiceSessionWriteQueue = Promise.resolve();", APP)
        self.assertIn("practiceSessionWriteQueue.then(operation, operation)", APP)
        self.assertIn("function practiceSessionSnapshot()", APP)
        self.assertRegex(
            APP,
            r"async function savePracticeSession\(\)[\s\S]*?enqueuePracticeSessionWrite\(\(\) => snapshot\.currentQuestion",
        )

    def test_cancel_is_a_serialized_terminal_delete(self):
        self.assertIn("await enqueuePracticeSessionWrite(()=>dbDelete('practiceSession'));", APP)
        start = APP.index("async function cancelPracticeSession()")
        end = APP.index("function showResumableActivityToast()", start)
        cancel = APP[start:end]
        self.assertIn("state.currentQuestion=null", cancel)
        self.assertIn("state.practiceSessionId=null", cancel)
        self.assertNotIn("savePracticeSession()", cancel)

    def test_cancel_toast_does_not_save_a_dismissed_marker_first(self):
        start = APP.index("if(hasResumablePracticeSession()")
        end = APP.index("function applyLearnerFontScale()", start)
        toast = APP[start:end]
        self.assertIn("closeOnClick:false", toast)
        self.assertIn("await cancelPracticeSession()", toast)
        self.assertIn("_toastDismiss({silent:true})", toast)

    def test_all_viewports_disable_browser_zoom(self):
        viewport = re.search(r'<meta name="viewport" content="([^"]+)"', HTML)
        self.assertIsNotNone(viewport)
        self.assertIn("maximum-scale=1", viewport.group(1))
        self.assertIn("minimum-scale=1", viewport.group(1))
        self.assertNotIn("user-scalable=no", viewport.group(1))
        self.assertIn("function lockViewportZoom()", APP)
        self.assertIn("lockViewportZoom();", APP[APP.index("function bindEvents()"):])
        for gesture in ("gesturestart", "gesturechange", "gestureend"):
            self.assertIn(gesture, APP)
        self.assertIn("event.touches?.length > 1", APP)
        self.assertIn("event.ctrlKey || event.metaKey", APP)

    def test_form_focus_is_subtle_but_action_focus_remains_visible(self):
        start = DESIGN.index("button:focus-visible")
        end = DESIGN.index("input, select, textarea { max-width:100%; }", start)
        focus_group = DESIGN[start:end]
        self.assertNotIn("input:focus-visible", focus_group)
        self.assertNotIn("select:focus-visible", focus_group)
        self.assertIn("button:focus-visible", focus_group)
        self.assertRegex(
            DESIGN,
            r":where\(input:not\(:disabled\), select:not\(:disabled\), textarea:not\(:disabled\)\):focus-visible",
        )
        self.assertIn("outline: none;", DESIGN)
        self.assertIn("box-shadow: none;", DESIGN)

    def test_flashcard_journey_cards_wrap_and_reflow(self):
        start = FRIENDLY.index("Flashcard journey is an adaptive list")
        picker = FRIENDLY[start:]
        self.assertIn("grid-template-columns:repeat(2,minmax(0,1fr));", picker)
        self.assertIn("grid-template-columns:minmax(0,1fr);", picker)
        self.assertIn("overflow-wrap:anywhere;", picker)
        self.assertIn("-webkit-line-clamp:2;", picker)
        self.assertIn("min-height:82px;", picker)

    def test_dictionary_topic_cards_keep_scroll_insets_and_neutral_selection(self):
        start = FRIENDLY.index("Dictionary topic panel has deliberate breathing room")
        closure = FRIENDLY[start:]
        self.assertIn("padding:4px 5px 6px;", closure)
        self.assertIn("min-height:68px;", closure)
        self.assertIn("background:#e8edf5;", closure)
        self.assertIn("box-shadow:none;", closure)
        self.assertIn("font-size:var(--ds-font-label);", closure)

    def test_mobile_header_is_solid_without_backdrop_blur(self):
        start = FRIENDLY.index("iOS Safari and embedded WebViews")
        solid = FRIENDLY[start:]
        self.assertIn('body[data-theme="friendly-study"] .topbar {', solid)
        self.assertIn("background:#fff!important;", solid)
        self.assertIn("backdrop-filter:none!important;", solid)
        self.assertIn("-webkit-backdrop-filter:none!important;", solid)
        self.assertIn("background-image:none!important;", solid)

    def test_service_worker_ui_cache_matches_candidate_snapshot(self):
        self.assertIn("const UI_CACHE_REVISION = 'friendly-study-v87';", SW)


if __name__ == "__main__":
    unittest.main()
