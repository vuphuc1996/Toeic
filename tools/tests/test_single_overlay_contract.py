"""The learning workspace and modal panels share exactly one viewport backdrop."""
from pathlib import Path
import unittest

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]


class SingleOverlayContractTests(unittest.TestCase):
    def test_modal_layer_is_nested_in_learning_focus_backdrop(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        root_start = html.index('id="learningFocusBackdrop"')
        layer_start = html.index('id="modalLayer"')
        root_end = html.index('</div>', layer_start)
        self.assertLess(root_start, layer_start)
        self.assertGreater(root_end, layer_start)
        self.assertNotIn('id="modalBackdrop"', html)
        self.assertNotIn('class="modal-backdrop"', html)
        self.assertEqual(html.count('class="learning-focus-backdrop"'), 1)

    def test_runtime_has_no_second_backdrop_identifier_or_class(self):
        all_js = read_all_js(ROOT)
        all_css = read_all_css(ROOT)
        self.assertNotIn("modalBackdrop", all_js)
        self.assertNotIn("modal-backdrop", all_js + all_css)
        self.assertIn("export function showModalLayer()", all_js)
        self.assertIn("export function hideModalLayer()", all_js)
        self.assertIn("body.has-modal-overlay", all_css)

    def test_assessment_result_reuses_active_learning_focus_and_confetti_last_longer(self):
        all_js = read_all_js(ROOT)
        all_css = read_all_css(ROOT)
        self.assertIn("export function showAssessmentResultInLearningFocus", all_js)
        self.assertIn("$('#learningFocusContent')?.addEventListener('click', handleAssessmentResultSurfaceAction)", all_js)
        self.assertIn("export function restoreAssessmentResultLearningFocus()", all_js)
        self.assertIn("animation: assessment-confetti-rise 2.4s", all_css)
        self.assertIn(".assessment-result-inline", all_css)


if __name__ == "__main__":
    unittest.main()
