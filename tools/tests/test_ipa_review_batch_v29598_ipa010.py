"""Regression coverage for IPA-010 exact compound-headword Cambridge US pronunciations."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "annual-leave-n": {
        "word": "annual leave",
        "pos": "n",
        "cefr": "A2",
        "ipa": "/ˌæn.ju.əl ˈliːv/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/annual-leave"
    },
    "air-freight-n": {
        "word": "air freight",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/ˈer ˌfreɪt/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/air-freight"
    },
    "background-check-n": {
        "word": "background check",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈbæk.ɡraʊnd ˌtʃek/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/background-check"
    },
    "brand-awareness-n": {
        "word": "brand awareness",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˌbrænd əˈwer.nəs/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/brand-awareness"
    },
    "cash-flow-n": {
        "word": "cash flow",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈkæʃ ˌfloʊ/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/cash-flow"
    }
}
LEDGER_PATH = "patches/v2.95.98/batch-001-us-ipa-application.json"
REPORT_PATH = "docs/reports/US_IPA_REVIEW_BATCH_010_v2.95.98.md"


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29598Ipa010Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json(LEDGER_PATH)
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

    def test_ledger_has_exact_guarded_operations_sources_and_shards(self):
        self.assertEqual(self.ledger["batch"], "IPA-010")
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.98")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.98")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(self.ledger["count"], 5)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.ledger["precondition"], {"path": "/phonetic/us", "oldValue": ""})
        self.assertEqual(self.ledger["changedShardFiles"], [
            "data/vocabulary/A.json", "data/vocabulary/B.json", "data/vocabulary/C.json"
        ])
        for key in ("operations", "sourceEvidence", "identityGuard"):
            self.assertEqual({row["id"] for row in self.ledger[key]}, set(EXPECTED))
            self.assertEqual(len(self.ledger[key]), 5)
        operations = {row["id"]: row for row in self.ledger["operations"]}
        for record_id, expected in EXPECTED.items():
            self.assertEqual(operations[record_id]["path"], "/phonetic/us")
            self.assertEqual(operations[record_id]["expect"], {"old": ""})
            self.assertEqual(operations[record_id]["new"], expected["ipa"])

    def test_canonical_identity_pos_cefr_and_exact_source_ipa_match(self):
        operations = {row["id"]: row for row in self.ledger["operations"]}
        sources = {row["id"]: row for row in self.ledger["sourceEvidence"]}
        guards = {row["id"]: row for row in self.ledger["identityGuard"]}
        for record_id, expected in EXPECTED.items():
            with self.subTest(record=record_id):
                row = self.canonical[record_id]
                self.assertEqual(row["word"], expected["word"])
                self.assertEqual(len(row["senses"]), 1)
                self.assertEqual(row["senses"][0]["pos"], expected["pos"])
                self.assertEqual(row["senses"][0]["cefr_level"], expected["cefr"])
                self.assertEqual(row["cefr_level"], expected["cefr"])
                self.assertEqual(row["phonetic"]["us"], expected["ipa"])
                self.assertEqual(guards[record_id], {
                    "id": record_id, "word": expected["word"],
                    "pos": expected["pos"], "cefr": expected["cefr"]
                })
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], expected["url"])
                self.assertEqual(source["sourceIpaRaw"], expected["ipa"])
                self.assertEqual(source["appliedIpa"], expected["ipa"])
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_v2.95.98_exact_compound_headword")
                self.assertEqual(source["source"], "Cambridge Dictionary — exact-headword US pronunciation")
                self.assertRegex(expected["ipa"], r"^/[^/]+/$")
                self.assertIsInstance(row.get("examples"), list)
                self.assertIsInstance(row.get("collocations"), list)
                self.assertEqual(operations[record_id]["new"], row["phonetic"]["us"])

    def test_only_us_phonetic_fields_changed_and_source_report_is_registered(self):
        checks = self.ledger["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1441)
        self.assertEqual(checks["phoneticUsValuesChanged"], 5)
        for field in (
            "canonicalIdsChanged", "headwordsChanged", "sensesChanged",
            "definitionsChanged", "meaningsViChanged", "examplesChanged",
            "collocationsChanged", "topicsChanged", "relationshipsChanged",
            "assessmentIdsChanged", "answerKeysChanged", "scoringChanged",
            "mockEligibilityChanged",
        ):
            self.assertEqual(checks[field], 0, field)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])
        report = (ROOT / REPORT_PATH).read_text(encoding="utf-8")
        for record_id, expected in EXPECTED.items():
            self.assertIn(record_id, report)
            self.assertIn(expected["ipa"], report)
            self.assertIn(expected["url"], report)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29598_ipa010.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
