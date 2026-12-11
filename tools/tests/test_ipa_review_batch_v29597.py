"""Regression coverage for the v2.95.97 source-verified IPA-005 application."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "boardroom-n": ("boardroom", "n", "B1", "/ˈbɔːrd.ruːm/"),
    "concessionaire-n": ("concessionaire", "n", "C1", "/kənˌseʃ.ənˈer/"),
    "decontamination-n": ("decontamination", "n", "B2", "/ˌdiː.kən.tæm.əˈneɪ.ʃən/"),
    "drainage-n": ("drainage", "n", "B2", "/ˈdreɪ.nɪdʒ/"),
    "drywall-n": ("drywall", "n", "B2", "/ˈdraɪ.wɑːl/"),
    "gutter-n": ("gutter", "n", "B2", "/ˈɡʌt̬.ɚ/"),
    "handrail-n": ("handrail", "n", "B2", "/ˈhænd.reɪl/"),
    "mold-n": ("mold", "n", "B2", "/moʊld/"),
    "retrofitting-n": ("retrofitting", "n", "B2", "/ˈret.roʊˌfɪt.ɪŋ/"),
}


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29597Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json("patches/v2.95.97/batch-001-us-ipa-application.json")
        cls.canonical = {}
        cls.canonical_letter = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record
                cls.canonical_letter[record["id"]] = entry["letter"]

    def test_manifest_lineage_and_inventory(self):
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
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.96")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.97")
        self.assertEqual(self.ledger["batch"], "IPA-005")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")

    def test_exact_set_and_unique_ids_across_operations_sources_and_guards(self):
        ids = [item["id"] for item in self.ledger["operations"]]
        source_ids = [item["id"] for item in self.ledger["sourceEvidence"]]
        guard_ids = [item["id"] for item in self.ledger["identityGuard"]]
        self.assertEqual(len(ids), 9)
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(set(ids), set(EXPECTED))
        self.assertEqual(set(ids), set(source_ids))
        self.assertEqual(set(ids), set(guard_ids))
        self.assertEqual(self.ledger["count"], 9)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.ledger["precondition"], {"path": "/phonetic/us", "oldValue": ""})

    def test_each_applied_value_matches_exact_identity_pos_cefr_and_source(self):
        operations = {item["id"]: item for item in self.ledger["operations"]}
        sources = {item["id"]: item for item in self.ledger["sourceEvidence"]}
        guards = {item["id"]: item for item in self.ledger["identityGuard"]}
        touched_letters = set()
        for rid, (word, pos, cefr, ipa) in EXPECTED.items():
            with self.subTest(record=rid):
                record = self.canonical[rid]
                touched_letters.add(self.canonical_letter[rid])
                self.assertEqual(record["word"], word)
                self.assertIn(pos, {sense["pos"] for sense in record["senses"]})
                self.assertEqual(record["cefr_level"], cefr)
                self.assertEqual((record.get("phonetic") or {}).get("us"), ipa)
                self.assertNotIn("uk", record.get("phonetic") or {})
                self.assertEqual(operations[rid]["path"], "/phonetic/us")
                self.assertEqual(operations[rid]["expect"], {"old": ""})
                self.assertEqual(operations[rid]["new"], ipa)
                self.assertEqual(guards[rid], {"id": rid, "word": word, "pos": pos, "cefr": cefr})
                source = sources[rid]
                self.assertEqual(source["word"], word)
                self.assertEqual(source["pos"], pos)
                self.assertEqual(source["cefr"], cefr)
                self.assertEqual(source["appliedIpa"], ipa)
                self.assertEqual(source["source"], "Cambridge Dictionary — US Pronunciation")
                self.assertEqual(source["sourceUrl"], f"https://dictionary.cambridge.org/pronunciation/english/{word}")
                self.assertRegex(ipa, r"^/[^/]+/$")
                self.assertNotIn(" ", ipa)
                self.assertIsInstance(record.get("examples"), list)
                self.assertTrue(record["examples"])
                self.assertIsInstance(record.get("collocations"), list)
                self.assertTrue(record["collocations"])
        self.assertEqual(touched_letters, {"B", "C", "D", "G", "H", "M", "R"})

    def test_ipa_005_report_documents_records_and_workflow_registers_test(self):
        report = (ROOT / "docs/reports/US_IPA_REVIEW_BATCH_005_v2.95.97.md").read_text(encoding="utf-8")
        for rid, (word, _pos, _cefr, ipa) in EXPECTED.items():
            self.assertIn(rid, report)
            self.assertIn(ipa, report)
            self.assertIn(f"https://dictionary.cambridge.org/pronunciation/english/{word}", report)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_ipa_review_batch_v29597.py'", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
