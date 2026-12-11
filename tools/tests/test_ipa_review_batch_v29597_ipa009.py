"""Regression coverage for IPA-009 exact hyphenated year-end US pronunciation."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED_IPA = "/ˌjɪr ˈend/"
SOURCE_URL = "https://dictionary.cambridge.org/us/pronunciation/english/year-end"


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29597Ipa009Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json("patches/v2.95.97/batch-006-us-ipa-application.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

    def test_current_manifest_inventory_and_ipa_balance(self):
        package = read_json("package.json")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertGreaterEqual(tuple(int(part) for part in self.manifest["version"].split(".")), (2, 96, 0))
        self.assertEqual(self.manifest["totalWords"], 1573)
        populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in self.canonical.values())
        self.assertEqual((len(self.canonical), populated, len(self.canonical) - populated), (1573, 1443, 130))
        later_ids = {
            row["id"]
            for rel in (
                "data/vocabulary/batch-037.json",
                "data/vocabulary/batch-038.json",
                "data/vocabulary/batch-039.json",
                "data/vocabulary/batch-040.json",
            )
            for row in read_json(rel)["words"]
        }
        pre_037 = {rid: row for rid, row in self.canonical.items() if rid not in later_ids}
        pre_037_populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in pre_037.values())
        self.assertEqual((len(pre_037), pre_037_populated, len(pre_037) - pre_037_populated), (1491, 1361, 130))
        self.assertAlmostEqual(pre_037_populated / len(pre_037), 1361 / 1491, places=5)

    def test_ledger_has_one_guarded_source_verified_operation(self):
        self.assertEqual(self.ledger["batch"], "IPA-009")
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.97")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.97")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(self.ledger["count"], 1)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.ledger["changedShardFiles"], ["data/vocabulary/Y.json"])
        self.assertEqual([row["id"] for row in self.ledger["operations"]], ["year-end-n"])
        self.assertEqual([row["id"] for row in self.ledger["identityGuard"]], ["year-end-n"])
        self.assertEqual([row["id"] for row in self.ledger["sourceEvidence"]], ["year-end-n"])

    def test_canonical_identity_pos_cefr_and_ipa_match_cambridge_evidence(self):
        row = self.canonical["year-end-n"]
        self.assertEqual(row["word"], "year-end")
        self.assertEqual(row["senses"][0]["pos"], "n/adj")
        self.assertEqual(row["senses"][0]["cefr_level"], "B1")
        self.assertEqual(row["phonetic"]["us"], EXPECTED_IPA)
        operation = self.ledger["operations"][0]
        self.assertEqual(operation["path"], "/phonetic/us")
        self.assertEqual(operation["expect"], {"old": ""})
        self.assertEqual(operation["new"], EXPECTED_IPA)
        self.assertEqual(
            self.ledger["identityGuard"][0],
            {"id": "year-end-n", "word": "year-end", "pos": "n/adj", "cefr": "B1"},
        )
        source = self.ledger["sourceEvidence"][0]
        self.assertEqual(source["sourceUrl"], SOURCE_URL)
        self.assertEqual(source["pronunciationUrl"], SOURCE_URL)
        self.assertEqual(source["sourceIpaRaw"], EXPECTED_IPA)
        self.assertEqual(source["appliedIpa"], EXPECTED_IPA)
        self.assertRegex(EXPECTED_IPA, r"^/[^/]+/$")

    def test_invariants_protect_all_non_ipa_fields_and_learner_state(self):
        checks = self.ledger["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1434)
        for field in (
            "canonicalIdsChanged", "sensesChanged", "definitionsChanged",
            "meaningsViChanged", "examplesChanged", "collocationsChanged",
            "topicsChanged", "relationshipsChanged", "assessmentIdsChanged",
            "answerKeysChanged", "scoringChanged", "mockEligibilityChanged",
        ):
            self.assertEqual(checks[field], 0, field)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])

    def test_source_report_and_candidate_ci_are_registered(self):
        report_path = ROOT / "docs/reports/US_IPA_REVIEW_BATCH_009_v2.95.97.md"
        self.assertTrue(report_path.is_file())
        report = report_path.read_text(encoding="utf-8")
        self.assertIn("year-end", report)
        self.assertIn(EXPECTED_IPA, report)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29597_ipa009.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
