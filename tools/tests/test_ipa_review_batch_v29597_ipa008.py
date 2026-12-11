"""Regression coverage for IPA-008 alternate-spelling Cambridge US IPA applications."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "backorder-n": {
        "word": "backorder",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈbæk ˌɔːr.dɚ/",
        "url": "https://dictionary.cambridge.org/us/dictionary/english/back-order",
        "source_marker": "US also backorder",
    },
    "franchisor-n": {
        "word": "franchisor",
        "pos": "n",
        "cefr": "C1",
        "ipa": "/ˈfræn.tʃaɪ.zɚ/",
        "url": "https://dictionary.cambridge.org/us/dictionary/english/franchiser",
        "source_marker": "also franchisor",
    },
}


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29597Ipa008Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json("patches/v2.95.97/batch-005-us-ipa-application.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

    def test_current_manifest_inventory_and_coverage(self):
        package = read_json("package.json")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertGreaterEqual(tuple(int(part) for part in self.manifest["version"].split(".")), (2, 96, 0))
        self.assertEqual(self.manifest["totalWords"], 1573)
        populated = sum(
            bool((row.get("phonetic") or {}).get("us", "").strip())
            for row in self.canonical.values()
        )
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

    def test_ledger_has_exact_unique_operations_sources_and_guards(self):
        self.assertEqual(self.ledger["batch"], "IPA-008")
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.97")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.97")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(self.ledger["count"], 2)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        operation_ids = [row["id"] for row in self.ledger["operations"]]
        source_ids = [row["id"] for row in self.ledger["sourceEvidence"]]
        guard_ids = [row["id"] for row in self.ledger["identityGuard"]]
        self.assertEqual(len(operation_ids), len(set(operation_ids)))
        self.assertEqual(set(operation_ids), set(EXPECTED))
        self.assertEqual(set(operation_ids), set(source_ids))
        self.assertEqual(set(operation_ids), set(guard_ids))

    def test_each_canonical_record_matches_source_identity_and_guarded_ipa(self):
        operations = {row["id"]: row for row in self.ledger["operations"]}
        sources = {row["id"]: row for row in self.ledger["sourceEvidence"]}
        guards = {row["id"]: row for row in self.ledger["identityGuard"]}
        for record_id, expected in EXPECTED.items():
            with self.subTest(record=record_id):
                row = self.canonical[record_id]
                self.assertEqual(row["word"], expected["word"])
                self.assertEqual(row["senses"][0]["pos"], expected["pos"])
                self.assertEqual(row["senses"][0]["cefr_level"], expected["cefr"])
                self.assertEqual(row["phonetic"]["us"], expected["ipa"])
                self.assertEqual(operations[record_id]["path"], "/phonetic/us")
                self.assertEqual(operations[record_id]["expect"], {"old": ""})
                self.assertEqual(operations[record_id]["new"], expected["ipa"])
                self.assertEqual(
                    guards[record_id],
                    {
                        "id": record_id,
                        "word": expected["word"],
                        "pos": expected["pos"],
                        "cefr": expected["cefr"],
                    },
                )
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], expected["url"])
                self.assertEqual(source["appliedIpa"], expected["ipa"])
                self.assertIn(expected["source_marker"], source["source"])
                self.assertEqual(source["sourceIpaRaw"], expected["ipa"])
                self.assertRegex(expected["ipa"], r"^/[^/]+/$")

    def test_only_backorder_and_franchisor_canonical_ipa_fields_are_changed(self):
        self.assertEqual(
            self.ledger["changedShardFiles"],
            ["data/vocabulary/B.json", "data/vocabulary/F.json"],
        )
        checks = self.ledger["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1434)
        for key in (
            "canonicalIdsChanged", "sensesChanged", "definitionsChanged",
            "meaningsViChanged", "examplesChanged", "collocationsChanged",
            "topicsChanged", "relationshipsChanged", "assessmentIdsChanged",
            "answerKeysChanged", "scoringChanged", "mockEligibilityChanged",
        ):
            self.assertEqual(checks[key], 0, key)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])

    def test_ipa008_source_report_and_candidate_ci_are_registered(self):
        report_path = ROOT / "docs/reports/US_IPA_REVIEW_BATCH_008_v2.95.97.md"
        self.assertTrue(report_path.is_file())
        report = report_path.read_text(encoding="utf-8")
        self.assertIn("back order (US also backorder)", report)
        self.assertIn("franchiser (also franchisor)", report)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29597_ipa008.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
