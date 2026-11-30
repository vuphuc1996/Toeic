"""Regression checks preventing stale release links, duplicate HEAD lines, and doc/manifest drift."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class ReleaseDocSyncTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.version = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))["version"]
        cls.readme = (ROOT / "README.md").read_text(encoding="utf-8")
        cls.docs_readme = (ROOT / "docs/README.md").read_text(encoding="utf-8")
        cls.current_version = (ROOT / "docs/versions/CURRENT_VERSION.md").read_text(encoding="utf-8")
        cls.previous_version = (ROOT / "docs/versions/PREVIOUS_VERSION.md").read_text(encoding="utf-8")
        cls.master_status = (ROOT / "docs/MASTER_STATUS.md").read_text(encoding="utf-8")

    def test_docs_readme_relative_report_and_doc_links_resolve(self):
        self.assertIn(f"- Current release: `{self.version}`.", self.docs_readme)
        rel_links = re.findall(r"`((?:reports|versions)/[A-Za-z0-9_./-]+\.md)`", self.docs_readme)
        self.assertTrue(rel_links, "docs/README.md must link current release reports")
        missing = [rel for rel in rel_links if not (ROOT / "docs" / rel).is_file()]
        self.assertEqual(missing, [], f"Broken relative docs/ links in docs/README.md: {missing}")

        root_md_links = re.findall(r"`([A-Z0-9_.-]+\.md)`", self.docs_readme)
        for rel in root_md_links:
            self.assertTrue(
                (ROOT / "docs" / rel).is_file() or (ROOT / "docs/reports" / rel).is_file(),
                f"Broken Markdown doc reference in docs/README.md: {rel}",
            )

    def test_current_version_has_no_duplicate_head_lines_and_separates_gates(self):
        head_lines = [
            line for line in self.current_version.splitlines()
            if re.match(r"^\s*-\s*(?:Latest\s+candidate\s+branch\s+HEAD|Candidate\s+branch\s+baseline\s+HEAD)\s*:", line, re.I)
        ]
        self.assertEqual(len(head_lines), 1, f"Expected single canonical HEAD line in CURRENT_VERSION.md, got: {head_lines}")
        for gate in (
            "Source Release Accepted",
            "FullSource Package Accepted",
            "Candidate CI Verified",
            "Pages Deployment Verified",
            "Installed-PWA / Offline Verified",
            "Production Deployment Accepted on `main`",
        ):
            self.assertIn(gate, self.current_version)

    def test_root_readme_and_master_status_track_current_release_and_protected_main(self):
        self.assertIn(f"**v{self.version}**", self.readme)
        self.assertIn("256ca21461e78a7685bed773ddd622a64050e33a", self.readme)
        self.assertIn(f"**Phiên bản mã nguồn đang kiểm kê:** v{self.version}", self.master_status)
        self.assertIn(f"## Current release — v{self.version}", self.master_status)
        self.assertIn("Version: **v", self.previous_version)

    def test_ci_registers_release_doc_sync_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_release_doc_sync.py'", workflow)


if __name__ == "__main__":
    unittest.main()
