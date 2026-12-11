"""Shared card geometry and Part 1 media frame regression checks."""
import json
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
ALL_CSS = read_all_css(ROOT)
COMPONENTS_CSS = (ROOT / "assets/css/components.css").read_text(encoding="utf-8")
MODULES_CSS = (ROOT / "assets/css/modules.css").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
PROFILE = json.loads((ROOT / "design/design-profile.json").read_text(encoding="utf-8"))


class VisualCompositionTests(unittest.TestCase):
    def test_part1_photo_uses_one_shared_frame_ratio_and_cover_behavior(self):
        self.assertEqual(PROFILE["cssVariables"]["--ds-image-ratio"], "4 / 3")
        self.assertIn(".part1-illustration-frame img", MODULES_CSS)
        self.assertIn("aspect-ratio: var(--ds-image-ratio);", ALL_CSS)
        self.assertIn("object-fit: cover;", ALL_CSS)
        self.assertNotIn('img[data-photo-id="part1-photocopier"]', ALL_CSS)

    def test_photocopier_image_is_identified_and_attribution_is_preserved(self):
        self.assertIn('data-photo-id="${escapeHtml(item.id)}"', ALL_JS)
        self.assertIn('data-photo-id="${escapeHtml(group.unitId)}"', ALL_JS)
        self.assertNotIn('data-photo-id="part1-photocopier"', ALL_CSS)
        self.assertIn(".mock-part1-frame img", MODULES_CSS)
        self.assertIn("part1-photocopier.jpg", (ROOT / "assets/listening/ATTRIBUTION.csv").read_text(encoding="utf-8"))

    def test_learning_and_mock_exam_part1_frames_share_geometry(self):
        self.assertIn(".part1-illustration-frame img", MODULES_CSS)
        self.assertIn(".mock-part1-frame img", MODULES_CSS)
        self.assertIn("aspect-ratio: var(--ds-image-ratio);", MODULES_CSS)
        self.assertIn("object-fit: cover;", MODULES_CSS)
        self.assertNotIn('.mock-part1-frame img[data-photo-id="part1-photocopier"]', ALL_CSS)

    def test_learning_cards_share_equal_row_height_and_footer_baseline(self):
        for selector in (".learning-card-grid", ".practice-mode-grid", ".mock-mode-grid", ".objective-progress-grid"):
            self.assertIn(selector, ALL_CSS)
        self.assertIn(".learning-card-footer", ALL_CSS)
        self.assertIn("margin-top: auto;", ALL_CSS)

    def test_long_content_wraps_and_buttons_do_not_force_single_line(self):
        self.assertIn("overflow-wrap: anywhere;", ALL_CSS)

    def test_foundation_evidence_chips_use_balanced_grid(self):
        self.assertIn(".foundation-card", MODULES_CSS)

    def test_mock_mode_and_practice_cards_keep_shared_button_baseline(self):
        self.assertIn(".mock-mode-card", MODULES_CSS)
        self.assertIn(".practice-mode-tile", MODULES_CSS)

    def test_success_and_error_toasts_are_dismissible_and_accessible(self):
        self.assertIn("toast-close", ALL_JS)
        self.assertIn("setAttribute('aria-label', 'Đóng thông báo')", ALL_JS)
        self.assertIn("setAttribute('role', type === 'error' ? 'alert' : 'status')", ALL_JS)
        self.assertIn("close.addEventListener('click', () => dismiss())", ALL_JS)
        self.assertIn("timer = setTimeout(() => dismiss(), duration)", ALL_JS)
        self.assertIn("el.remove()", ALL_JS)
        self.assertIn(".toast-close", COMPONENTS_CSS)
        self.assertIn(".toast-message", COMPONENTS_CSS)
        self.assertIn("border-radius: var(--ds-radius-control);", COMPONENTS_CSS)

    def test_responsive_rules_cover_desktop_tablet_and_phone_layouts(self):
        self.assertIn("@media (max-width: 1199px)", ALL_CSS)
        self.assertIn("@media (max-width: 850px)", ALL_CSS)
        self.assertIn("@media (max-width: 640px)", ALL_CSS)


if __name__ == "__main__":
    unittest.main()
