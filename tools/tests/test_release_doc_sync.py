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
        versions = re.findall(
            r"(?<![0-9.])v?(\d+\.\d+\.\d+)(?![0-9.])",
            self.index_html,
        )
        self.assertIn(self.version, versions, "HTML title/footer must show the canonical release")
        release_values = re.findall(r'__release=(\d+\.\d+\.\d+)', self.index_html)
        self.assertTrue(release_values, "runtime asset URLs must carry a release cache key")
        self.assertEqual(set(release_values), {self.version})
        self.assertIn(f'<meta name="app-release" content="{self.version}">', self.index_html)
        self.assertIn(f"TOEIC Dictionary v{self.version}", self.index_html)
        self.assertIn(f"Phiên bản {self.version}", self.index_html)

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
            if re.match(r"^\s*-\s*(?:Latest\s+candidate\s+branch\s+HEAD|Candidate\s+(?:branch\s+|tooling\s+)?baseline\s+HEAD|Candidate\s+release\s+application/data\s+baseline\s+SHA|Validated\s+application(?:/data)?\s+source\s+SHA)\s*:", line, re.I)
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
        manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["totalWords"], 1573)
        self.assertEqual(manifest["totalTopics"], 32)
        self.assertIn("1,573", self.readme)
        self.assertIn("1,443 / 1,573 (91.74%)", self.readme)
        self.assertIn("130", self.readme)
        # Release-specific v2.95.99 reports remain historical evidence, not current totals.
        backlog = ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md"
        self.assertTrue(backlog.is_file())
        self.assertIn("MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md", self.docs_readme)
        self.assertIn("1,491", self.current_version)
        self.assertIn("1,441", self.current_version)

    def test_progress_index_doc_sync(self):
        progress_json_path = ROOT / "docs/reports/PROJECT_PROGRESS_INDEX_v2.95.99.json"
        progress_md_path = ROOT / "docs/reports/PROJECT_PROGRESS_INDEX_v2.95.99.md"
        self.assertTrue(progress_json_path.is_file())
        self.assertTrue(progress_md_path.is_file())

        progress_json = json.loads(progress_json_path.read_text(encoding="utf-8"))
        progress_md = progress_md_path.read_text(encoding="utf-8")

        self.assertEqual(progress_json.get("weightedIndexPercent"), 86.11)
        self.assertIn("86.11%", progress_md)
        self.assertIn("1,491/3,000", progress_md)
        self.assertIn("32/33", progress_md)

        # Ensure no stale figures in progress index prose
        self.assertNotIn("1,292/1,441", progress_md)
        self.assertNotIn("149 blank records", progress_md)

        # Backlog summary heading matches table counts
        backlog_md = (ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md").read_text(encoding="utf-8")
        self.assertIn("## Human-review classification of the 130 remaining blank records", backlog_md)
        self.assertNotIn("classification of the 149 remaining blank records", backlog_md)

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
        actual_by_letter = {}
        actual_by_cefr = {}
        for entry in manifest["letters"]:
            payload = json.loads((ROOT / entry["file"].removeprefix("./")).read_text(encoding="utf-8"))
            blank_rows = [
                row for row in payload["words"]
                if not (row.get("phonetic") or {}).get("us", "").strip()
            ]
            records.extend(payload["words"])
            actual_by_letter[entry["letter"]] = len(blank_rows)
            for row in blank_rows:
                levels = sorted({
                    str(sense.get("cefr_level") or "")
                    for sense in row.get("senses", [])
                    if sense.get("cefr_level")
                })
                key = "/".join(levels) if levels else "unclassified"
                actual_by_cefr[key] = actual_by_cefr.get(key, 0) + 1

        populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in records)
        missing = len(records) - populated
        self.assertEqual((len(records), populated, missing), (1573, 1443, 130))
        self.assertIn("1,443 / 1,573 (91.74%)", self.readme)
        self.assertIn("130", self.readme)

        report = (ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md").read_text(encoding="utf-8")
        self.assertIn("MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.99.md", self.docs_readme)
        declared_by_letter = {
            letter: int(count)
            for letter, count in re.findall(r"[|]\s*([A-Z])\s*[|]\s*(\d+)\s*(?=[|])", report)
        }
        self.assertEqual(declared_by_letter, actual_by_letter)
        declared_by_cefr = {
            level: int(count)
            for level, count in re.findall(r"[|]\s*(A2|B1|B2|C1)\s*[|]\s*(\d+)\s*[|]", report)
        }
        self.assertEqual(
            declared_by_cefr,
            {level: count for level, count in actual_by_cefr.items() if level in {"A2", "B1", "B2", "C1"}},
        )
        self.assertEqual(sum(declared_by_letter.values()), 130)
        self.assertEqual(sum(declared_by_cefr.values()), 130)

    def test_current_candidate_release_gate_evidence_is_consistent(self):
        predecessor_sha = "c8e4fba09881ae6a0be48ccd6979fe541ae21880"
        validate_run = "47057554605"
        pages_run = "47057552308"
        acceptance = (ROOT / "docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.99.md").read_text(encoding="utf-8")
        change_manifest = (ROOT / "docs/reports/CHANGE_MANIFEST_v2.95.99.md").read_text(encoding="utf-8")

        for document in (self.readme, self.docs_readme, self.current_version, self.master_status, acceptance, change_manifest):
            with self.subTest(document_sha=predecessor_sha):
                self.assertIn(predecessor_sha, document)
                self.assertIn(validate_run, document)
                self.assertIn(pages_run, document)

        self.assertIn("Source Release Accepted | **PENDING**", acceptance)
        self.assertIn("Installed-PWA / Offline Verified | **UNVERIFIED**", acceptance)
        self.assertIn("Production Deployment Accepted on `main` | **NOT ACCEPTED**", acceptance)
        self.assertIn("1,361 / 1,491 (91.28%)", change_manifest)
        self.assertIn("130** blank", change_manifest)

    def test_v29599_exact_head_ci_pages_and_review_queue_reconcile(self):
        source_sha = "7907c65d5ebb7d90138c65f420aade6a5c7bb70a"
        validate_run = "47090996162"
        pages_run = "47090994647"
        acceptance = (ROOT / "docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.99.md").read_text(encoding="utf-8")
        change_manifest = (ROOT / "docs/reports/CHANGE_MANIFEST_v2.95.99.md").read_text(encoding="utf-8")
        queue = (ROOT / "docs/reports/TOEIC_INDEPENDENT_REVIEW_QUEUE_v2.95.99.md").read_text(encoding="utf-8")

        for document in (self.readme, self.docs_readme, self.current_version, self.master_status, acceptance, change_manifest):
            with self.subTest(document_sha=source_sha):
                self.assertIn(source_sha, document)
                self.assertIn(validate_run, document)
                self.assertIn(pages_run, document)

        self.assertIn("Candidate CI Verified (v2.95.99 current exact-SHA) | **PASS**", acceptance)
        self.assertIn("Pages Deployment Verified (v2.95.99 current exact-SHA) | **PASS**", acceptance)
        self.assertIn("190/190", acceptance)
        self.assertIn("build 7/7", acceptance)
        self.assertIn("| **Total** | **363**", queue)
        self.assertIn("All 363 items protected", queue)
        self.assertNotIn("All 360 items protected", queue)
        self.assertIn("| Listening Parts 1–4 | 196 |", queue)
        self.assertIn("| Reading Part 7 | 87 |", queue)
        self.assertIn("| Separate Part 5 sentence completion | 80 |", queue)

    def test_ci_registers_release_doc_sync_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_release_doc_sync.py'", workflow)


if __name__ == "__main__":
    unittest.main()
