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
        cls.index_html = (ROOT / "index.html").read_text(encoding="utf-8")

    def test_index_html_release_markers_match_manifest(self):
        # Every 2.95.x release marker in the user-facing HTML must match the
        # canonical manifest version, including the collapsed App Info panel.
        versions = re.findall(r"(?<![0-9.])v?(2\.95\.\d+)(?![0-9.])", self.index_html)
        self.assertTrue(versions, "index.html must expose at least one 2.95.x release marker")
        mismatches = sorted({version for version in versions if version != self.version})
        self.assertEqual(
            mismatches,
            [],
            f"index.html contains stale release markers; manifest={self.version}, found={mismatches}",
        )
        self.assertIn(
            f"TOEIC Dictionary · Phase 5 · {self.version}",
            self.index_html,
            "App Info must display the canonical release version",
        )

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
            if re.match(r"^\s*-\s*(?:Latest\s+candidate\s+branch\s+HEAD|Candidate\s+(?:branch\s+|tooling\s+)?baseline\s+HEAD|Validated\s+application\s+source\s+SHA)\s*:", line, re.I)
        ]
        self.assertEqual(len(head_lines), 2, f"Expected validated SHA and baseline HEAD lines in CURRENT_VERSION.md, got: {head_lines}")
        for gate in (
            "Source Release Accepted",
            "FullSource Package Accepted",
            "Candidate CI Verified",
            "Pages Deployment Verified",
            "Installed-PWA / Offline Verified",
            "Production Deployment Accepted on `main`",
        ):
            self.assertIn(gate, self.current_version)

    def test_validated_application_sha_and_run_ids(self):
        # Validated application source SHA
        validated_sha = "9a469e8b35fe50aac8c23a41640fb7d2741cd095"
        self.assertIn(validated_sha, self.current_version)
        self.assertIn(validated_sha, self.readme)
        self.assertIn(validated_sha, self.docs_readme)
        self.assertIn(validated_sha, self.master_status)

        # Validate run 46348913430
        self.assertIn("46348913430", self.current_version)
        self.assertIn("46348913430", self.readme)
        self.assertIn("46348913430", self.docs_readme)
        self.assertIn("46348913430", self.master_status)

        # Pages run 46348913087
        self.assertIn("46348913087", self.current_version)
        self.assertIn("46348913087", self.readme)
        self.assertIn("46348913087", self.docs_readme)
        self.assertIn("46348913087", self.master_status)

        # Ensure no claims of PENDING Pages when Pages has already deployed
        self.assertNotIn("Pages Deployment Verified (`v2.95.87`) | **PENDING**", self.readme)
        self.assertNotIn("Candidate CI Verified (`v2.95.87`) | **PENDING**", self.readme)

    def test_inventory_totals_consistency_across_docs(self):
        # Current canonical vocabulary and US IPA coverage
        self.assertIn("1,394", self.current_version)
        self.assertIn("1,189", self.current_version)
        self.assertIn("205", self.current_version)
        self.assertTrue((ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md").is_file())
        self.assertIn("MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.94.md", self.docs_readme)
        self.assertIn("1,354", self.current_version)  # immediately preceding release inventory
        self.assertIn("6/6", self.current_version)

        # Listening
        self.assertIn("102", self.current_version)
        self.assertIn("196", self.current_version)
        self.assertIn("298", self.current_version)
        self.assertIn("311", self.current_version)

        # Reading
        self.assertIn("200", self.current_version)
        self.assertIn("87", self.current_version)
        self.assertIn("80", self.current_version)

        # Protected main branch
        self.assertIn("256ca21461e78a7685bed773ddd622a64050e33a", self.readme)
        self.assertIn("256ca21461e78a7685bed773ddd622a64050e33a", self.current_version)
        self.assertIn("256ca21461e78a7685bed773ddd622a64050e33a", self.master_status)

    def test_ipa_backlog_metrics_match_current_inventory(self):
        manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        records = []
        for entry in manifest["letters"]:
            payload = json.loads((ROOT / entry["file"].removeprefix("./")).read_text(encoding="utf-8"))
            records.extend(payload["words"])
        populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in records)
        missing = len(records) - populated
        self.assertEqual((len(records), populated, missing), (1394, 1189, 205))
        self.assertIn("1,189 / 1,394 (85.29%)", self.current_version)
        self.assertIn("205", self.current_version)

    def test_ci_registers_release_doc_sync_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_release_doc_sync.py'", workflow)


if __name__ == "__main__":
    unittest.main()
