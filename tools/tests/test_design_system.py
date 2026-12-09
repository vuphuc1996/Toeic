"""Cross-device design-system regression tests."""
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
CSS = (ROOT / "assets/css/design-system.css").read_text(encoding="utf-8")
APP_CSS = (ROOT / "assets/css/app.css").read_text(encoding="utf-8")
FRIENDLY_CSS = (ROOT / "assets/css/friendly-study.css").read_text(encoding="utf-8")
SW = (ROOT / "sw.js").read_text(encoding="utf-8")

class DesignSystemTests(unittest.TestCase):
    def test_tablet_landscape_sidebar_navigation_scrolls_and_footer_stays_visible(self):
        combined = CSS + APP_CSS + FRIENDLY_CSS
        self.assertRegex(combined, r"@media \(min-width: 641px\) and \(max-width: 850px\)[\s\S]*?\.side-nav \{[\s\S]*?overflow-y: auto;[\s\S]*?\.sidebar-bottom \{[\s\S]*?flex: 0 0 auto;")
        self.assertRegex(combined, r"\.sidebar-bottom\s*\{[^}]*margin-top: auto;")

    def test_short_laptop_viewports_use_compact_sidebar_without_hiding_status(self):
        compact = re.search(r"@media \(min-width: 851px\) and \(max-height: 820px\) \{([\s\S]*?)\n\}", APP_CSS)
        self.assertIsNotNone(compact)
        self.assertIn(".local-state { padding: 8px 10px; }", compact.group(1))
        self.assertIn(".sidebar-version { padding-top: 7px;", compact.group(1))
        self.assertNotIn("display: none", compact.group(1))

    def test_design_system_stylesheet_is_linked_after_feature_styles(self):
        self.assertRegex(HTML, r'href="\./assets/css/app\.css\?__release=\d+\.\d+\.\d+"')
        self.assertRegex(HTML, r'href="\./assets/css/design-system\.css\?__release=\d+\.\d+\.\d+"')
        self.assertLess(HTML.index('./assets/css/app.css?'), HTML.index('./assets/css/design-system.css?'))

    def test_shared_type_scale_and_system_font_stack_are_defined(self):
        self.assertIn("--ds-text:", CSS)
        self.assertIn("-apple-system", CSS)
        self.assertIn("Roboto", CSS)
        self.assertIn("Noto Sans", CSS)

    def test_phone_uses_safe_area_aware_bottom_navigation(self):
        self.assertRegex(CSS, r"@media \(max-width: 640px\)[\s\S]*?env\(safe-area-inset-bottom\)")
        self.assertRegex(CSS, r"grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)")

    def test_tablet_landscape_uses_sidebar_while_portrait_uses_phone_navigation(self):
        self.assertRegex(CSS, r"@media \(min-width: 641px\) and \(max-width: 850px\)[\s\S]*?\.mobile-bottom-nav \{ display: none")
        portrait = re.search(r"@media screen and \(orientation: portrait\) and \(min-width: 641px\) and \(max-width: 850px\) \{([\s\S]*?)\n\}", CSS)
        self.assertIsNotNone(portrait)
        self.assertIn(".sidebar { display: none; }", portrait.group(1))
        self.assertIn(".mobile-bottom-nav {", portrait.group(1))
        self.assertIn("display: grid;", portrait.group(1))
        self.assertIn("grid-template-columns: repeat(5, minmax(0, 1fr));", portrait.group(1))

    def test_compact_tablet_rail_hides_wordmark_and_centers_icon_controls(self):
        self.assertRegex(CSS, r"@media \(min-width: 641px\) and \(max-width: 850px\)[\s\S]*?\.brand-copy,[\s\S]*?display: none !important")
        self.assertRegex(CSS, r"\.nav-item \{ width: 100%; min-height: 48px; justify-content: center")

    def test_small_laptop_topbar_is_compacted_before_desktop_breakpoint(self):
        self.assertRegex(CSS, r"@media \(min-width: 851px\) and \(max-width: 1199px\)[\s\S]*?\.global-search \{ width: clamp\(140px, 18vw, 210px\)")

    def test_touch_controls_and_reduced_motion_are_supported(self):
        self.assertIn("@media (pointer: coarse)", CSS)
        self.assertIn("@media (prefers-reduced-motion: reduce)", CSS)
        self.assertIn("--ds-touch: var(--ds-touch-target)", CSS)
        self.assertIn("--ds-touch-target: 48px", CSS)

    def test_page_and_modal_effects_are_short_and_reduced_motion_safe(self):
        self.assertIn(".page.active { animation: ds-page-in", CSS)
        self.assertIn(".modal-layer:not([hidden]) .modal { animation: ds-modal-in 220ms", CSS)
        reduce_block = CSS.split("@media (prefers-reduced-motion: reduce)", 1)[1]
        self.assertIn("animation-duration: .01ms !important", reduce_block)

    def test_design_system_is_precached_by_service_worker(self):
        self.assertIn("./assets/css/design-system.css", SW)
        self.assertIn("design-system.css", SW)

    def test_ui_controls_have_a_consistent_accessible_focus_ring(self):
        self.assertIn(":focus-visible", CSS)
        self.assertIn("--ds-focus", CSS)

    def test_legacy_metadata_uses_the_shared_caption_role(self):
        self.assertIn("Content floor: important text never inherits a legacy micro-size", CSS)
        self.assertIn("font-size: max(var(--ds-font-caption), 1em) !important", CSS)
        self.assertRegex(CSS, r"\.mobile-bottom-nav button small\s*\{\s*font-size: var\(--ds-font-nav-caption\);")
        self.assertNotRegex(CSS, r"\.mobile-bottom-nav button small\s*\{[^}]*!important")

    def test_compact_buttons_use_the_canonical_button_role(self):
        self.assertIn(".pronunciation-toolbar .secondary-button", CSS)
        self.assertIn("font-size: var(--ds-font-button) !important", CSS)
        self.assertIn("min-height: var(--ds-touch-target)", CSS)

    def test_touch_icon_actions_use_full_target_size(self):
        self.assertRegex(CSS, r"@media \(pointer: coarse\)[\s\S]*?\.icon-action,[\s\S]*?min-width: 44px; min-height: 44px")
        self.assertIn(".alphabet-chip { min-width: 44px; min-height: 44px; }", CSS)


    def test_requested_learning_sections_use_the_shared_readable_scale(self):
        for token in ("--ds-font-card-title", "--ds-font-section-title", "--ds-font-caption"):
            self.assertIn(token, CSS)
        for selector in (".objective-progress-top strong", ".objective-progress-meta", ".foundation-intro-header h2", ".foundation-level-picker select", ".practice-mode-tile strong", ".practice-mode-tile small", ".mock-mode-label", ".mock-mode-card > p"):
            self.assertIn(selector, CSS, selector)

    def test_application_wide_typography_floor_covers_legacy_feature_copy(self):
        self.assertIn("Content floor: important text never inherits a legacy micro-size", CSS)
        self.assertIn("font-size: max(var(--ds-font-support), 1em) !important", CSS)
        self.assertIn("font-size: max(var(--ds-font-caption), 1em) !important", CSS)
        for selector in (".objective-progress-meta", ".practice-mode-tile small", ".mock-mode-label", ".mock-exam-timer span", ".mock-result-note", ".mobile-bottom-nav button small"):
            self.assertIn(selector, CSS, selector)

    def test_foundation_intro_resets_legacy_two_column_template(self):
        self.assertRegex(CSS, r"\.foundation-intro\.panel\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)")

    def test_data_management_metadata_and_actions_use_shared_component_roles(self):
        self.assertIn("body #page-data .data-info-summary > .data-meta-label", CSS)
        self.assertIn("body .read-only-label", CSS)
        self.assertIn("font-size:var(--ds-font-meta)", CSS)
        self.assertIn("body #page-dictionary .dictionary-word-badges .source-badge", CSS)
        self.assertIn("body #page-dictionary .dictionary-word-badges .cefr-badge", CSS)

        self.assertIn("body .row-action:not(.icon-action)", CSS)
        self.assertIn("font-size:var(--ds-font-action-compact)", CSS)
        self.assertIn("background:var(--ds-color-surface-tint)", CSS)
        self.assertIn("@media (pointer:coarse) {", CSS)
        self.assertIn("body .row-action-create { min-height:44px; }", CSS)
        self.assertIn("#page-data .source-badge.base { padding:2px 6px; }", FRIENDLY_CSS)
        self.assertNotIn("#page-data .source-badge.base { padding:2px 6px; border-radius", FRIENDLY_CSS)
        self.assertIn("#page-data .row-action-create { min-width:0; }", FRIENDLY_CSS)
        self.assertNotRegex(APP_CSS, r"\.source-badge\{[^}]*font-size:")
        self.assertNotRegex(APP_CSS, r"\.read-only-label\{[^}]*font-size:")
        self.assertNotRegex(FRIENDLY_CSS, r"\.dictionary-word-badges \.source-badge,[^{]+\{[^}]*font-size:")
        self.assertNotRegex(FRIENDLY_CSS, r"\.dictionary-word-pos-cell \.pos-tag,[^{]+\{[^}]*font-size:")


    def test_topic_heading_row_stretches_and_keeps_count_separate(self):
        self.assertIn("body #page-dictionary .topic-disc-heading-line {", CSS)
        self.assertIn("grid-template-columns:minmax(0,1fr) max-content;", CSS)
        self.assertIn("width:100%;", CSS[CSS.index("body #page-dictionary .topic-disc-heading-line {"):])
        self.assertIn("overflow-wrap:anywhere;", CSS[CSS.index("body #page-dictionary .topic-disc-heading-line > .topic-disc-title {"):])

    def test_tablet_portrait_final_layout_has_no_legacy_sidebar_offset(self):
        self.assertIn("@media screen and (orientation:portrait) and (min-width:641px) and (max-width:850px)", FRIENDLY_CSS)
        self.assertIn('html body[data-viewport-orientation="portrait"] #main-content.main-area {', FRIENDLY_CSS)
        self.assertIn("margin-left:0!important;", FRIENDLY_CSS)
        self.assertIn("margin-inline-start:0!important;", FRIENDLY_CSS)

    def test_practice_and_mock_cards_reflow_without_microcopy(self):
        self.assertIn("grid-template-columns: repeat(auto-fit, minmax(min(100%, 225px), 1fr))", CSS)
        self.assertRegex(CSS, r"@media \(max-width: 1100px\)[\s\S]*?\.mock-mode-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); ")
        self.assertRegex(CSS, r"\.practice-mode-tile small \{ font-size: var\(--ds-font-support\) !important")

    def test_generated_profile_is_the_only_owner_of_legacy_design_aliases(self):
        roots = re.findall(r":root\s*\{([^{}]*)\}", CSS)
        self.assertEqual(len(roots), 1, "only the generated profile block may define :root tokens")
        self.assertNotIn("--ds-content-max: 1600px", CSS)
        self.assertNotIn("--ds-touch: 44px", CSS)
        self.assertNotIn("--ds-border: #bcc9d8", CSS)
        self.assertIn("--ds-content-max: 1440px", CSS)
        self.assertIn("--ds-border: var(--ds-color-border)", CSS)
        self.assertIn("--ds-focus: var(--ds-focus-ring)", CSS)

    def test_topbar_heights_are_profile_tokens_and_only_five_responsive_modes_remain(self):
        for token in (
            "--ds-topbar-height-desktop", "--ds-topbar-height-tablet",
            "--ds-topbar-height-phone", "--ds-topbar-height-phone-compact",
            "--ds-topbar-height-landscape-short",
        ):
            self.assertIn(token, FRIENDLY_CSS)
        self.assertNotRegex(FRIENDLY_CSS, r"--ds-topbar-height:\s*(?:76|70|62|58|54|50|44)px")
        self.assertIn("--ds-topbar-height:var(--ds-topbar-height-desktop)", FRIENDLY_CSS)
        self.assertIn("--ds-topbar-height:var(--ds-topbar-height-tablet)", FRIENDLY_CSS)
        self.assertIn("--ds-topbar-height:var(--ds-topbar-height-phone)", FRIENDLY_CSS)

    def test_shared_assessment_components_do_not_use_a_third_color_namespace(self):
        self.assertNotRegex(CSS, r"var\(--color-[a-z-]+")
        self.assertIn("var(--ds-color-brand-soft)", CSS)
        self.assertIn("var(--ds-color-surface-subtle)", CSS)

    def test_low_contrast_legacy_ipa_and_row_action_colors_use_muted_token(self):
        self.assertRegex(APP_CSS, r"\.word-ipa\{[^}]*color:var\(--ds-color-muted\)")
        self.assertRegex(APP_CSS, r"\.detail-ipa\{[^}]*color:var\(--ds-color-muted\)")
        self.assertRegex(APP_CSS, r"\.row-action\{[^}]*color:var\(--ds-color-muted\)")

    def test_selected_dictionary_topic_keeps_one_pixel_border(self):
        self.assertIn("border:1px solid var(--ds-color-brand)!important;", FRIENDLY_CSS)
        self.assertNotIn("border:1.5px solid var(--ds-color-brand)!important;", FRIENDLY_CSS)
        current = re.search(r"\.mock-map-button\.is-current\s*\{([^}]*)\}", CSS)
        self.assertIsNotNone(current)
        self.assertNotIn("font-weight", current.group(1))

    def test_overlay_stack_uses_profile_owned_semantic_z_index_tokens(self):
        combined = APP_CSS + CSS + FRIENDLY_CSS
        for token in (
            "--ds-z-modal", "--ds-z-header", "--ds-z-sidebar", "--ds-z-mobile-navigation",
            "--ds-z-robot-buddy", "--ds-z-learning-focus", "--ds-z-mobile-sheet",
            "--ds-z-toast", "--ds-z-assessment-result", "--ds-z-skip-link",
            "--ds-z-install-prompt", "--ds-z-update-notice", "--ds-z-global-search",
        ):
            self.assertIn("z-index:var(" + token + ")", combined, token)

    def test_legacy_css_roots_are_removed_and_profile_owns_all_compatibility_aliases(self):
        self.assertEqual(len(re.findall(r":root\s*\{", APP_CSS)), 0)
        self.assertEqual(len(re.findall(r":root\s*\{", FRIENDLY_CSS)), 0)
        self.assertEqual(len(re.findall(r":root\s*\{", CSS)), 1)
        profile = json.loads((ROOT / "design" / "design-profile.json").read_text(encoding="utf-8"))
        for token in ("--font", "--canvas", "--surface", "--ink", "--muted", "--line", "--navy",
                      "--navy-2", "--blue-soft", "--green", "--red", "--shadow", "--radius",
                      "--toeic-body-size", "--toeic-copy", "--toeic-muted", "--page-gutter",
                      "--panel-gap", "--panel-radius", "--control-height"):
            self.assertIn(token, profile["cssVariables"], token)

    def test_remaining_legacy_color_names_are_profile_aliases_not_unowned_variables(self):
        profile = json.loads((ROOT / "design" / "design-profile.json").read_text(encoding="utf-8"))
        expected = {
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
        }
        for token, value in expected.items():
            self.assertEqual(profile["cssVariables"].get(token), value, token)
        for token in expected:
            self.assertIn("var(" + token + ",", APP_CSS + CSS + FRIENDLY_CSS)

    def test_every_css_custom_property_reference_has_profile_or_runtime_ownership(self):
        combined = APP_CSS + CSS + FRIENDLY_CSS
        declared = set(re.findall(r"(--[a-z0-9_-]+)\\s*:", combined))
        referenced = set(re.findall(r"var\\(\\s*(--[a-z0-9_-]+)", combined))
        profile = json.loads((ROOT / "design" / "design-profile.json").read_text(encoding="utf-8"))
        runtime = {"--score-value", "--confetti-x", "--confetti-rotation", "--confetti-delay"}
        missing = referenced - declared - set(profile["cssVariables"]) - runtime
        self.assertEqual(missing, set(), "every CSS variable must have a profile, local or runtime owner")
        app_js = (ROOT / "assets" / "js" / "app.js").read_text(encoding="utf-8")
        for token in runtime:
            self.assertIn(token, app_js, token)

if __name__ == "__main__":
    unittest.main()
