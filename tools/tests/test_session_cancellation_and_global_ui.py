from __future__ import annotations

import re
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
ALL_JS = read_all_js(ROOT)
STORAGE_JS = (ROOT / "assets/js/core/storage.js").read_text(encoding="utf-8")
PRACTICE_JS = (ROOT / "assets/js/ui/practice.js").read_text(encoding="utf-8")
TOAST_JS = (ROOT / "assets/js/ui/toast.js").read_text(encoding="utf-8")
ALL_CSS = read_all_css(ROOT)
TOKENS_CSS = (ROOT / "assets/css/tokens.css").read_text(encoding="utf-8")
LAYOUT_CSS = (ROOT / "assets/css/layout.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")


class SessionCancellationAndGlobalUIRegressionTests(unittest.TestCase):
    def test_practice_session_writes_share_one_serial_queue(self):
        self.assertIn("let practiceSessionWriteQueue = Promise.resolve();", STORAGE_JS)
        self.assertIn("practiceSessionWriteQueue.then(operation, operation)", STORAGE_JS)
        self.assertIn("export function practiceSessionSnapshot()", STORAGE_JS)
        self.assertRegex(
            STORAGE_JS,
            r"export async function savePracticeSession\(\)[\s\S]*?enqueuePracticeSessionWrite\(\(\) => \(?snapshot\.currentQuestion",
        )

    def test_cancel_is_a_serialized_terminal_delete(self):
        self.assertIn("await enqueuePracticeSessionWrite(() => dbDelete('practiceSession'));", PRACTICE_JS)
        start = PRACTICE_JS.index("export async function cancelPracticeSession()")
        end = PRACTICE_JS.index("export function buildPracticeAIPrompt()", start)
        cancel = PRACTICE_JS[start:end]
        self.assertIn("state.currentQuestion = null", cancel)
        self.assertIn("state.practiceSessionId = null", cancel)
        self.assertNotIn("savePracticeSession()", cancel)

    def test_cancel_toast_does_not_save_a_dismissed_marker_first(self):
        start = TOAST_JS.index("if (uiRefs.handlers.hasResumablePracticeSession?.()")
        toast = TOAST_JS[start:]
        self.assertIn("closeOnClick: false", toast)
        self.assertIn("await uiRefs.handlers.cancelPracticeSession?.()", toast)
        self.assertIn("_toastDismiss({ silent: true })", toast)

    def test_all_viewports_allow_native_browser_zoom(self):
        viewport = re.search(r'<meta name="viewport" content="([^"]+)"', HTML)
        self.assertIsNotNone(viewport)
        self.assertNotIn("maximum-scale=1", viewport.group(1))
        self.assertNotIn("user-scalable=no", viewport.group(1))
        self.assertNotIn("lockViewportZoom", ALL_JS)

    def test_action_focus_remains_visible(self):
        self.assertIn(":focus-visible", TOKENS_CSS)
        self.assertIn("outline: 3px solid var(--ds-color-focus);", TOKENS_CSS)
        self.assertNotIn("!important", ALL_CSS)

    def test_flashcard_journey_cards_wrap_and_reflow(self):
        self.assertIn(".flash-topic-grid", MODULES_CSS)
        self.assertIn("grid-template-columns:", MODULES_CSS)
        self.assertIn("overflow-wrap: anywhere;", ALL_CSS)

    def test_dictionary_topic_cards_keep_neutral_selection(self):
        self.assertIn(".topic-disc.selected", MODULES_CSS)
        self.assertIn("background: var(--ds-color-surface-tint);", ALL_CSS)

    def test_mobile_header_is_solid_without_backdrop_blur(self):
        compact_start = LAYOUT_CSS.index("@media (max-width: 850px)")
        compact_css = LAYOUT_CSS[compact_start:]
        self.assertIn("background: var(--ds-color-surface);", compact_css)
        self.assertIn("backdrop-filter: none;", compact_css)
        self.assertNotIn("!important", compact_css)

    def test_service_worker_ui_cache_matches_candidate_snapshot(self):
        self.assertRegex(SW, r"const UI_CACHE_REVISION = '(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)';")


if __name__ == "__main__":
    unittest.main()
