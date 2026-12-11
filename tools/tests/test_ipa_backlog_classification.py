"""Regression tests for the current exclusive missing-US-IPA backlog classification."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

from tools.audit_ipa_backlog_classification import (
    EXPECTED_MISSING,
    MULTI_POS_IDS,
    POLICY_LOCKED_IDS,
    VARIANT_IDS,
    classify_missing,
    load_inventory,
)

ROOT = Path(__file__).resolve().parents[2]


class IpaBacklogClassificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records, cls.manifest = load_inventory()
        cls.result = classify_missing(cls.records)

    def test_canonical_ipa_balance_reconciles(self):
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        app_source = (ROOT / "assets/js/core/state.js").read_text(encoding="utf-8")
        html_source = (ROOT / "index.html").read_text(encoding="utf-8")
        worker_source = (ROOT / "sw.js").read_text(encoding="utf-8")
        app_version = re.search(r"APP_RELEASE_VERSION = ['\"]([^'\"]+)['\"]", app_source)
        html_version = re.search(r"<meta name=\"app-release\" content=\"([^\"]+)\"", html_source)
        worker_version = re.search(r"const VERSION = ['\"]([^'\"]+)['\"]", worker_source)
        self.assertIsNotNone(app_version, "APP_RELEASE_VERSION marker must exist")
        self.assertIsNotNone(html_version, "HTML app-release marker must exist")
        self.assertIsNotNone(worker_version, "Service Worker VERSION marker must exist")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertEqual(self.manifest["version"], app_version.group(1))
        self.assertEqual(self.manifest["version"], html_version.group(1))
        self.assertEqual(self.manifest["version"], worker_version.group(1))
        self.assertEqual(self.manifest["totalWords"], 1573)
        self.assertEqual(self.result["populated_us_ipa"], 1443)
        self.assertEqual(self.result["missing_us_ipa"], EXPECTED_MISSING)
        self.assertEqual(
            self.result["populated_us_ipa"] + self.result["missing_us_ipa"],
            self.result["canonical_total"],
        )
        self.assertEqual(self.result["coverage_percent"], 91.74)

    def test_four_groups_are_mutually_exclusive_and_complete(self):
        groups = self.result["groups"]
        self.assertEqual(
            self.result["group_counts"],
            {
                "multi_word_compounds": 107,
                "multi_pos_divergent": 5,
                "competing_us_variants": 4,
                "policy_locked_specialized": 14,
            },
        )
        flattened = [rid for group in groups.values() for rid in group]
        self.assertEqual(len(flattened), len(set(flattened)))
        expected_missing = {
            rid for rid, row in self.records.items()
            if not (row.get("phonetic") or {}).get("us", "").strip()
        }
        self.assertEqual(set(flattened), expected_missing)
        self.assertEqual(set(groups["multi_pos_divergent"]), MULTI_POS_IDS)
        self.assertEqual(set(groups["competing_us_variants"]), VARIANT_IDS)
        self.assertEqual(set(groups["policy_locked_specialized"]), POLICY_LOCKED_IDS)

    def test_compound_group_contains_only_multiword_or_hyphenated_forms(self):
        for rid in self.result["groups"]["multi_word_compounds"]:
            word = str(self.records[rid].get("word") or "")
            self.assertGreaterEqual(
                len(word.replace("-", " ").split()),
                2,
                f"{rid} ({word}) is not a multi-word/hyphenated compound",
            )

    def test_ipa006_warehouseman_is_populated_and_removed_from_policy_locked_queue(self):
        records, _manifest = load_inventory()
        row = records["warehouseman-n"]
        self.assertEqual(row["word"], "warehouseman")
        self.assertEqual(row["senses"][0]["pos"], "n")
        self.assertEqual(row["senses"][0]["cefr_level"], "B1")
        self.assertEqual(row["phonetic"]["us"], "/ˈwer.haʊs.mən/")
        self.assertNotIn("warehouseman-n", self.result["groups"]["policy_locked_specialized"])
        self.assertNotIn("warehouseman-n", self.result["groups"]["multi_word_compounds"])

    def test_ipa007_noncompliant_alternate_spelling_is_populated_and_unlocked(self):
        records, _manifest = load_inventory()
        row = records["noncompliant-adj"]
        self.assertEqual(row["word"], "noncompliant")
        self.assertEqual(row["senses"][0]["pos"], "adj")
        self.assertEqual(row["senses"][0]["cefr_level"], "C1")
        self.assertEqual(row["phonetic"]["us"], "/ˌnɑːn.kəmˈplaɪ.ənt/")
        self.assertNotIn("noncompliant-adj", self.result["groups"]["policy_locked_specialized"])
        self.assertNotIn("noncompliant-adj", self.result["groups"]["multi_word_compounds"])
        patch = json.loads(
            (ROOT / "patches/v2.95.97/batch-004-us-ipa-application.json").read_text(encoding="utf-8")
        )
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(patch["sourceEvidence"][0]["verificationStatus"], "source_verified_us_ipa_v2.95.97_alternate_spelling")

    def test_ipa008_backorder_and_franchisor_alternate_spellings_are_populated(self):
        records, _manifest = load_inventory()
        expected = {
            "backorder-n": ("backorder", "n", "B2", "/ˈbæk ˌɔːr.dɚ/"),
            "franchisor-n": ("franchisor", "n", "C1", "/ˈfræn.tʃaɪ.zɚ/"),
        }
        groups = self.result["groups"]
        for record_id, (word, pos, cefr, ipa) in expected.items():
            row = records[record_id]
            self.assertEqual(row["word"], word)
            self.assertEqual(row["senses"][0]["pos"], pos)
            self.assertEqual(row["senses"][0]["cefr_level"], cefr)
            self.assertEqual(row["phonetic"]["us"], ipa)
            self.assertNotIn(record_id, groups["policy_locked_specialized"])
            self.assertNotIn(record_id, groups["multi_word_compounds"])
        patch = json.loads(
            (ROOT / "patches/v2.95.97/batch-005-us-ipa-application.json").read_text(encoding="utf-8")
        )
        self.assertEqual(patch["batch"], "IPA-008")
        self.assertEqual(patch["count"], 2)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual({row["id"] for row in patch["operations"]}, set(expected))
        self.assertEqual({row["id"] for row in patch["sourceEvidence"]}, set(expected))

    def test_ipa009_year_end_exact_hyphenated_headword_is_populated_and_unlocked(self):
        row = self.records["year-end-n"]
        self.assertEqual(row["word"], "year-end")
        self.assertEqual(row["senses"][0]["pos"], "n/adj")
        self.assertEqual(row["senses"][0]["cefr_level"], "B1")
        self.assertEqual(row["phonetic"]["us"], "/ˌjɪr ˈend/")
        self.assertNotIn("year-end-n", self.result["groups"]["policy_locked_specialized"])
        self.assertNotIn("year-end-n", self.result["groups"]["multi_word_compounds"])
        patch = json.loads(
            (ROOT / "patches/v2.95.97/batch-006-us-ipa-application.json").read_text(encoding="utf-8")
        )
        self.assertEqual(patch["batch"], "IPA-009")
        self.assertEqual(patch["count"], 1)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual([row["id"] for row in patch["operations"]], ["year-end-n"])

    def test_forklift_is_counted_once_in_policy_locked_group(self):
        groups = self.result["groups"]
        self.assertIn("forklift-n", groups["policy_locked_specialized"])
        self.assertNotIn("forklift-n", groups["multi_word_compounds"])
        batch032 = json.loads(
            (ROOT / "data/vocabulary/batch-032.json").read_text(encoding="utf-8")
        )
        batch032_ids = {row["id"] for row in batch032["words"]}
        self.assertEqual(len(batch032_ids), 40)
        self.assertEqual(
            len(batch032_ids & set(groups["multi_word_compounds"])),
            22,
        )
        self.assertEqual(
            {rid for rid in batch032_ids if (self.records[rid].get("phonetic") or {}).get("us", "").strip()},
            {
                "administrative-leave-n", "annual-leave-n", "air-freight-n",
                "career-break-n", "code-of-conduct-n",
                "expense-account-n", "fulfillment-center-n",
                "key-performance-indicator-n", "maternity-leave-n",
                "parental-leave-n", "pay-raise-n",
                "power-outage-n", "sick-leave-n", "work-permit-n",
                "employment-agency-n", "job-description-n", "loading-bay-n",
            },
        )
        self.assertEqual(
            batch032_ids & set(groups["policy_locked_specialized"]),
            {"forklift-n"},
        )

    def test_audit_uses_current_manifest_version_without_a_hardcoded_release(self):
        audit = (ROOT / "tools/audit_ipa_backlog_classification.py").read_text(encoding="utf-8")
        self.assertNotIn("EXPECTED_VERSION", audit)
        self.assertNotIn("2.96.0", audit)
        self.assertNotIn('"version": None', audit)
    def test_report_and_ci_register_the_exclusive_audit(self):
        report = (
            ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.96.0.md"
        ).read_text(encoding="utf-8")
        self.assertIn("`forklift-n` is not counted in this group", report)
        self.assertIn("107** multi-word open/hyphenated compounds + **5**", report)
        self.assertIn("14** policy-locked/specialized entries = **130**", report)
        workflow = (
            ROOT / ".github/workflows/validate-data.yml"
        ).read_text(encoding="utf-8")
        self.assertIn("test_ipa_backlog_classification.py", workflow)
        self.assertIn("tools/audit_ipa_backlog_classification.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
