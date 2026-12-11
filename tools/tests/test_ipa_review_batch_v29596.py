"""Regression coverage for the v2.95.96 source-verified IPA-004 application."""
from __future__ import annotations
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "asphyxiation-n": ("asphyxiation", "n", "C1", "/əsˌfɪk.siˈeɪ.ʃən/"),
    "boiler-n": ("boiler", "n", "B2", "/ˈbɔɪ.lɚ/"),
    "deficiency-n": ("deficiency", "n", "B2", "/dɪˈfɪʃ.ən.si/"),
    "insulation-n": ("insulation", "n", "B2", "/ˌɪn.səˈleɪ.ʃən/"),
    "installation-n": ("installation", "n", "B1", "/ˌɪn.stəˈleɪ.ʃən/"),
    "masonry-n": ("masonry", "n", "C1", "/ˈmeɪ.sən.ri/"),
    "moisture-n": ("moisture", "n", "B2", "/ˈmɔɪs.tʃɚ/"),
    "sprinkler-n": ("sprinkler", "n", "B2", "/ˈsprɪŋ.kəl.ɚ/"),
    "workflow-n": ("workflow", "n", "B2", "/ˈwɝːk.floʊ/"),
}

def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

class UsIpaReviewBatchV29596Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json("patches/v2.95.96/batch-001-us-ipa-application.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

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
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.95")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.96")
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

    def test_each_applied_value_matches_exact_identity_pos_cefr_and_source(self):
        operations = {item["id"]: item for item in self.ledger["operations"]}
        sources = {item["id"]: item for item in self.ledger["sourceEvidence"]}
        guards = {item["id"]: item for item in self.ledger["identityGuard"]}
        for rid, (word, pos, cefr, ipa) in EXPECTED.items():
            with self.subTest(record=rid):
                record = self.canonical[rid]
                self.assertEqual(record["word"], word)
                self.assertIn(pos, {sense["pos"] for sense in record["senses"]})
                self.assertEqual(record["cefr_level"], cefr)
                self.assertEqual((record.get("phonetic") or {}).get("us"), ipa)
                self.assertEqual(operations[rid]["path"], "/phonetic/us")
                self.assertEqual(operations[rid]["expect"], {"old": ""})
                self.assertEqual(operations[rid]["new"], ipa)
                self.assertEqual(guards[rid], {"id": rid, "word": word, "pos": pos, "cefr": cefr})
                source = sources[rid]
                self.assertEqual(source["ipa"], ipa)
                self.assertTrue(source["sourceUrl"].startswith("https://dictionary.cambridge.org/pronunciation/english/"))
                self.assertTrue(source["sourceUrl"].endswith("/" + word))
                self.assertEqual(source["sourceIpaRaw"].replace(" ", ""), ipa)
                self.assertEqual(source["reviewStatus"], "exact_headword_US_page_checked; extraction_whitespace_normalized")
                self.assertRegex(ipa, r"^/[^/]+/$")
                self.assertNotIn(" ", ipa)
                self.assertIsInstance(record.get("examples"), list)
                self.assertIsInstance(record.get("collocations"), list)

    def test_only_seven_named_letter_shards_are_declared_as_changed(self):
        self.assertEqual(self.ledger["changedShardFiles"], [
            "data/vocabulary/A.json", "data/vocabulary/B.json", "data/vocabulary/D.json",
            "data/vocabulary/I.json", "data/vocabulary/M.json", "data/vocabulary/S.json",
            "data/vocabulary/W.json",
        ])
        invariants = self.ledger["invariants"]
        self.assertEqual(invariants["canonicalHeadwordCount"], 1394)
        self.assertEqual(invariants["canonicalIdsChanged"], 0)
        self.assertEqual(invariants["sensesChanged"], 0)
        self.assertEqual(invariants["examplesChanged"], 0)
        self.assertEqual(invariants["collocationsChanged"], 0)
        self.assertFalse(invariants["indexedDbSchemaChanged"])

    def test_review_batch_is_registered_in_candidate_ci(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29596.py", workflow)

if __name__ == "__main__":
    unittest.main(verbosity=2)
