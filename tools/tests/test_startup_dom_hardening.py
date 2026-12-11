"""Regression tests for startup, DOM collection contracts, and restore hardening."""
from __future__ import annotations

import re
import subprocess
import unittest
from pathlib import Path

from helpers import read_all_js

ROOT = Path(__file__).resolve().parents[2]
APP_JS = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
STATE_JS = (ROOT / "assets/js/core/state.js").read_text(encoding="utf-8")
PRACTICE_JS = (ROOT / "assets/js/ui/practice.js").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
INDEX_HTML = (ROOT / "index.html").read_text(encoding="utf-8")


class StartupDomHardeningTests(unittest.TestCase):
    def test_single_and_multi_node_helper_contracts(self):
        # $ contract: queries single element with root null guard
        self.assertRegex(
            STATE_JS,
            r"const\s+\$\s*=\s*\(selector,\s*root\s*=\s*document\)\s*=>\s*\(?root\s*\?\s*root\.querySelector\(selector\)\s*:\s*null\)?;",
            "The $ helper must return null if root is falsy and never crash on missing root"
        )
        # $$ contract: queries all matching elements and returns an Array, with root null guard
        self.assertRegex(
            STATE_JS,
            r"const\s+\$\$\s*=\s*\(selector,\s*root\s*=\s*document\)\s*=>\s*\(?root\s*\?\s*\[\.\.\.root\.querySelectorAll\(selector\)\]\s*:\s*\[\]\)?;",
            "The $$ helper must return an array (empty if root is falsy) to be safely iterable"
        )

    def test_tiles_is_not_iterable_prevention(self):
        # Ensure refreshPracticeModeAvailability uses $$ for practice tiles collection
        start = PRACTICE_JS.index("export function refreshPracticeModeAvailability()")
        end = PRACTICE_JS.index("export function wordWeight(", start)
        body = PRACTICE_JS[start:end]
        self.assertRegex(body, r"const\s+tiles\s*=\s*\$\$\('#practiceModeGrid \[data-practice-mode\]'\);")
        self.assertNotRegex(body, r"const\s+tiles\s*=\s*\$\('#practiceModeGrid", "tiles must never be queried with single-node $ helper")
        self.assertRegex(body, r"for\s*\(\s*const\s+tile\s+of\s+tiles\s*\)")

    def test_no_for_of_loops_directly_on_single_node_query(self):
        # Detect patterns like 'for (... of $(...))' which cause TypeError: ... is not iterable
        improper_loops = re.findall(r"for\s*\(\s*(?:const|let|var)\s+\w+\s+of\s+\$[^$]\([^)]+\)\)", ALL_JS)
        self.assertEqual(improper_loops, [], f"Found improper for...of loops on single-element $ query: {improper_loops}")

    def test_no_array_methods_called_directly_on_single_node_query(self):
        # Ensure array methods are not called directly on single-node $(...) helper
        improper_methods = re.findall(
            r"(?<!\$)\$\([^)]+\)\.(?:forEach|map|filter|some|every|reduce|flatMap)\s*\(",
            ALL_JS
        )
        self.assertEqual(improper_methods, [], f"Found array methods invoked on single-element $ query: {improper_methods}")

    def test_practice_mode_grid_exists_in_index_html(self):
        self.assertIn('id="practiceModeGrid"', INDEX_HTML)
        # Verify practice modes have data-practice-mode attributes
        practice_modes = re.findall(r'data-practice-mode="([^"]+)"', INDEX_HTML)
        self.assertGreater(len(practice_modes), 0)
        self.assertIn("random", practice_modes)

    def test_startup_release_mismatch_and_fresh_retry(self):
        # Verify loadData checks release and retries fresh manifest
        self.assertRegex(APP_JS, r"manifest\.version\s*!==\s*APP_RELEASE_VERSION")
        self.assertRegex(APP_JS, r"fetchFreshReleaseResponse\('\./data/manifest\.json',\s*APP_RELEASE_VERSION\)")
        self.assertIn("Lệch phiên bản dữ liệu sau khi đồng bộ lại: giao diện", APP_JS)

    def test_dom_helpers_runtime_execution_in_node(self):
        # Execute node probe verifying contract behaviors with null and mock DOM
        node_script = """
        const $ = (selector, root = document) => root ? root.querySelector(selector) : null;
        const $$ = (selector, root = document) => root ? [...root.querySelectorAll(selector)] : [];

        // Contract 1: null root must return null for $ and [] for $$
        if ($( '.test', null ) !== null) throw new Error('$ with null root did not return null');
        const emptyResult = $$('.test', null);
        if (!Array.isArray(emptyResult) || emptyResult.length !== 0) throw new Error('$$ with null root did not return empty array');

        // Contract 2: $$ result must be iterable even when empty
        let count = 0;
        for (const item of emptyResult) { count++; }
        if (count !== 0) throw new Error('Empty array iteration failed');

        // Contract 3: mock root querySelectorAll returns iterable array
        const mockRoot = {
            querySelectorAll(sel) {
                return [{ id: 'tile1', dataset: { practiceMode: 'random' } }, { id: 'tile2', dataset: { practiceMode: 'verb' } }];
            },
            querySelector(sel) {
                return { id: 'tile1' };
            }
        };
        const tiles = $$('#practiceModeGrid [data-practice-mode]', mockRoot);
        if (!Array.isArray(tiles) || tiles.length !== 2) throw new Error('$$ did not convert NodeList to Array');
        for (const tile of tiles) {
            if (!tile.dataset.practiceMode) throw new Error('Missing practiceMode');
        }
        console.log('DOM_CONTRACTS_VERIFIED');
        """
        proc = subprocess.run(["node", "-e", node_script], capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, f"Node verification failed: {proc.stderr}")
        self.assertIn("DOM_CONTRACTS_VERIFIED", proc.stdout)

    def test_ci_workflow_registers_startup_dom_hardening(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_startup_dom_hardening.py", workflow)


if __name__ == "__main__":
    unittest.main()
