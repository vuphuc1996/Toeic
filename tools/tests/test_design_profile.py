"""Tests the canonical design profile and its generated CSS token block."""
import json
import inspect
import re
import importlib.util
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROFILE_PATH = ROOT / "design" / "design-profile.json"
CSS_PATH = ROOT / "assets" / "css" / "design-system.css"
FRIENDLY_CSS = ROOT / "assets" / "css" / "friendly-study.css"
SYNC_SPEC = importlib.util.spec_from_file_location("sync_design_profile", ROOT / "tools" / "sync-design-profile.py")
SYNC_MODULE = importlib.util.module_from_spec(SYNC_SPEC)
SYNC_SPEC.loader.exec_module(SYNC_MODULE)


class DesignProfileTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.profile = json.loads(PROFILE_PATH.read_text(encoding="utf-8"))
        cls.css = CSS_PATH.read_text(encoding="utf-8")

    def test_profile_defines_all_semantic_design_roles(self):
        self.assertEqual(self.profile["profileId"], "friendly-study")
        variables = self.profile["cssVariables"]
        for token in (
            "--ds-font-family", "--ds-font-body", "--ds-font-support",
            "--ds-font-caption", "--ds-font-nav-caption", "--ds-font-label", "--ds-font-control",
            "--ds-font-button", "--ds-font-card-title", "--ds-font-section-title",
            "--ds-font-page-title", "--ds-color-canvas", "--ds-color-surface",
            "--ds-color-ink", "--ds-color-muted", "--ds-color-border",
            "--ds-color-brand", "--ds-radius-card", "--ds-radius-panel",
            "--ds-touch-target", "--ds-content-max",
        ):
            self.assertIn(token, variables)


    def test_caption_floor_parser_accepts_fixed_and_scaled_semantic_tokens(self):
        self.assertEqual(SYNC_MODULE.caption_floor_px("13px"), 13.0)
        self.assertEqual(SYNC_MODULE.caption_floor_px("calc(13px * var(--ds-scale, 1))"), 13.0)

    def test_sync_profile_scans_all_three_stylesheets_for_legacy_font_floor(self):
        self.assertEqual(SYNC_MODULE.FRIENDLY_CSS, ROOT / "assets" / "css" / "friendly-study.css")
        self.assertIn("FRIENDLY_CSS.read_text(encoding=\"utf-8\")", inspect.getsource(SYNC_MODULE.expected_legacy_floor))

    def test_friendly_study_compact_text_uses_semantic_metadata_tokens(self):
        fixed_small = []
        for declaration in re.finditer(r"font-size\s*:\s*([^;{}]+)", FRIENDLY_CSS.read_text(encoding="utf-8"), re.I):
            value = declaration.group(1).strip()
            if "var(--ds-font-" in value or "var(--ds-text" in value:
                continue
            numbers = re.findall(r"([0-9.]+)\s*(px|rem)\b", value, re.I)
            if any(float(number) * (16 if unit.lower() == "rem" else 1) < 13 for number, unit in numbers):
                fixed_small.append(value)
        self.assertEqual(fixed_small, [], "fixed sub-caption text must use a named profile role")

    def test_profile_has_content_first_responsive_widths(self):
        self.assertEqual(self.profile["breakpoints"]["phoneMaxPx"], 640)
        self.assertEqual(self.profile["breakpoints"]["compactTabletMaxPx"], 850)
        widths = self.profile["breakpoints"]["validationWidthsPx"]
        self.assertEqual(widths, sorted(widths))
        self.assertIn(320, widths)
        self.assertIn(1920, widths)

    def test_profile_and_generated_typography_floor_match_the_source_of_truth(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "tools" / "sync-design-profile.py"), "--check"],
            cwd=ROOT, capture_output=True, text=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_new_modules_are_forced_to_shared_semantic_type_roles(self):
        for token in ("--ds-font-body", "--ds-font-support", "--ds-font-caption",
                      "--ds-font-label", "--ds-font-control", "--ds-font-button",
                      "--ds-font-card-title", "--ds-font-section-title", "--ds-font-page-title"):
            self.assertIn(token, self.css)
        for selector in (".objective-progress-card", ".foundation-card",
                         ".recall-queue-item", ".practice-mode-tile", ".mock-mode-card",
                         ".mock-question-line h4", ".mock-choice-button"):
            self.assertIn(selector, self.css)

    def test_legacy_aliases_use_canonical_profile_tokens(self):
        for declaration in (
            "--font: var(--ds-font-family)",
            "--canvas: var(--ds-color-canvas)",
            "--ink: var(--ds-color-ink)",
            "--muted: var(--ds-color-muted)",
            "--line: var(--ds-color-border)",
        ):
            self.assertIn(declaration, self.css)

    def test_design_document_has_explicit_no_design_islands_governance(self):
        guide = (ROOT / "docs" / "DESIGN_SYSTEM.md").read_text(encoding="utf-8")
        self.assertIn("Visual governance — do not create design islands", guide)
        self.assertIn("design/design-profile.json", guide)
        self.assertIn("13 px is the enforced lower limit", guide)
        self.assertIn("DESIGN_LEGACY_FONT_FLOOR", self.css)


    def test_legacy_aliases_are_profile_generated_and_point_to_semantic_tokens(self):
        variables = self.profile["cssVariables"]
        expected = {
            "--ds-text": "var(--ds-font-body)",
            "--ds-text-sm": "var(--ds-font-support)",
            "--ds-text-xs": "var(--ds-font-meta)",
            "--ds-line": "var(--ds-line-body)",
            "--ds-touch": "var(--ds-touch-target)",
            "--ds-border": "var(--ds-color-border)",
            "--ds-focus": "var(--ds-focus-ring)",
            "--ds-radius-sm": "var(--ds-radius-control)",
            "--ds-radius-md": "var(--ds-radius-card)",
            "--ds-radius-lg": "var(--ds-radius-panel)",
            "--ds-topbar-height-desktop": "70px",
            "--ds-topbar-height-tablet": "58px",
            "--ds-topbar-height-phone": "54px",
            "--ds-topbar-height-phone-compact": "50px",
            "--ds-topbar-height-landscape-short": "44px",
            "--ds-z-modal": "4",
            "--ds-z-footer": "5",
            "--ds-z-mock-header": "8",
            "--ds-z-header": "16",
            "--ds-z-sidebar": "20",
            "--ds-z-mobile-navigation": "40",
            "--ds-z-robot-buddy": "45",
            "--ds-z-learning-focus": "62",
            "--ds-z-mobile-sheet": "70",
            "--ds-z-toast": "80",
            "--ds-z-assessment-result": "92",
            "--ds-z-skip-link": "100",
            "--ds-z-install-prompt": "110",
            "--ds-z-update-notice": "140",
            "--ds-z-global-search": "150",
            "--font": "var(--ds-font-family)",
            "--canvas": "var(--ds-color-canvas)",
            "--surface": "var(--ds-color-surface)",
            "--ink": "var(--ds-color-ink)",
            "--muted": "var(--ds-color-muted)",
            "--line": "var(--ds-color-border)",
            "--navy": "var(--ds-color-brand-deep)",
            "--navy-2": "var(--ds-color-brand)",
            "--blue-soft": "var(--ds-color-brand-soft)",
            "--green": "var(--ds-color-success)",
            "--red": "var(--ds-color-danger)",
            "--shadow": "var(--ds-shadow-app-legacy)",
            "--radius": "var(--ds-radius-card)",
            "--toeic-body-size": "var(--ds-font-body)",
            "--toeic-copy": "var(--ds-color-muted-strong)",
            "--toeic-muted": "var(--ds-color-muted)",
            "--page-gutter": "var(--ds-page-gutter)",
            "--panel-gap": "clamp(var(--ds-space-3), 1.35vw, var(--ds-space-5))",
            "--ds-radius-panel-compact": "clamp(11px, 1.1vw, 16px)",
            "--panel-radius": "var(--ds-radius-panel-compact)",
            "--control-height": "var(--ds-touch-target)",
            "--border": "var(--ds-color-border)",
            "--surface-soft": "var(--ds-color-surface-subtle)",
            "--primary": "var(--ds-color-brand)",
            "--ink-soft": "var(--ds-color-muted)",
            "--line-soft": "var(--ds-color-border)",
            "--surface-muted": "var(--ds-color-surface-subtle)",
            "--text-secondary": "var(--ds-color-muted)",
            "--text": "var(--ds-color-ink)",
            "--accent": "var(--ds-color-brand)",
            "--success": "var(--ds-color-success)",
            "--border-color": "var(--ds-color-border)",
            "--panel-bg": "var(--ds-color-surface)",
            "--text-primary": "var(--ds-color-ink)",
            "--ds-z-modal": "4",
            "--ds-z-footer": "5",
            "--ds-z-mock-header": "8",
            "--ds-z-header": "16",
            "--ds-z-sidebar": "20",
            "--ds-z-mobile-navigation": "40",
            "--ds-z-robot-buddy": "45",
            "--ds-z-learning-focus": "62",
            "--ds-z-mobile-sheet": "70",
            "--ds-z-toast": "80",
            "--ds-z-assessment-result": "92",
            "--ds-z-skip-link": "100",
            "--ds-z-install-prompt": "110",
            "--ds-z-update-notice": "140",
            "--ds-z-global-search": "150",
        }
        for token, value in expected.items():
            self.assertEqual(variables.get(token), value, token)
        self.assertEqual(self.profile["profileRevision"], "3.5.0")

if __name__ == "__main__":
    unittest.main()
