"""Regression checks for TOEIC vocabulary expansion Batch 031."""
from __future__ import annotations
import copy
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))

def current_release_addition_ids():
    return [
        row["id"]
        for batch_number in ("037", "038", "039", "040")
        for row in read_json(f"data/vocabulary/batch-{batch_number}.json")["words"]
    ]


def canonical_cefr_distribution(records):
    counts = {}
    for row in records.values():
        level = row.get("cefr_level") or "<missing>"
        counts[level] = counts.get(level, 0) + 1
    return dict(sorted(counts.items()))



class VocabularyBatch031Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-031.json")
        cls.batch_032 = read_json("data/vocabulary/batch-032.json")
        cls.batch_033 = read_json("data/vocabulary/batch-033.json")
        cls.batch_034 = read_json("data/vocabulary/batch-034.json")
        cls.batch_035 = read_json("data/vocabulary/batch-035.json")
        cls.batch_036 = read_json("data/vocabulary/batch-036.json")
        cls.ipa_operations = {}
        for ledger_path in ("patches/v2.95.95/batch-001-us-ipa-application.json",
                            "patches/v2.95.96/batch-001-us-ipa-application.json",
                            "patches/v2.95.97/batch-001-us-ipa-application.json",
                            "patches/v2.95.98/batch-004-us-ipa-application.json",
                            "patches/v2.95.98/batch-005-us-ipa-application.json"):
            ledger = read_json(ledger_path)
            cls.ipa_operations.update({item["id"]: item["new"] for item in ledger["operations"]})
        cls.canonical = {}
        cls.canonical_letter = {}
        cls.by_word = {}
        for item in cls.manifest["letters"]:
            doc = read_json(item["file"].removeprefix("./"))
            for row in doc["words"]:
                cls.canonical[row["id"]] = row
                cls.canonical_letter[row["id"]] = item["letter"]
                cls.by_word[row["word"].casefold()] = row

    def test_batch_metadata_and_inventory_delta(self):
        self.assertEqual(self.batch["batch"], "031")
        self.assertEqual(self.batch["version"], "2.95.88")
        self.assertEqual(self.batch["count"], 33)
        self.assertEqual(len(self.batch["words"]), 33)
        ids = [row["id"] for row in self.batch["words"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(self.manifest["totalWords"], len(self.canonical))
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        self.assertEqual(self.manifest["releaseAdditionIds"], current_release_addition_ids())
        profile_1281 = next(p for p in self.manifest["releaseRepairProfiles"] if p["previousTotalWords"] == 1281)
        historical_lineage = (
            ids
            + [row["id"] for row in self.batch_032["words"]]
            + [row["id"] for row in self.batch_033["words"]]
            + [row["id"] for row in self.batch_034["words"]]
            + [row["id"] for row in self.batch_035["words"]]
            + [row["id"] for row in self.batch_036["words"]]
        )
        self.assertEqual(len(historical_lineage), 210)
        self.assertEqual(1281 + len(historical_lineage), 1491)
        expected_lineage = historical_lineage + current_release_addition_ids()
        self.assertEqual(profile_1281["releaseAdditionIds"], expected_lineage)
        self.assertEqual(len(profile_1281["releaseAdditionIds"]), 292)
        self.assertEqual(1281 + len(expected_lineage), self.manifest["totalWords"])
        self.assertEqual(set(self.batch["ipaSummary"]["blankWords"]), {row["word"] for row in self.batch["words"]})
        self.assertEqual(self.batch["ipaSummary"]["populated"], 0)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 33)
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_every_batch_record_matches_its_canonical_letter_inventory(self):
        for row in self.batch["words"]:
            self.assertIn(row["id"], self.canonical)
            current = copy.deepcopy(self.canonical[row["id"]])
            historical = copy.deepcopy(row)
            expected_ipa = self.ipa_operations.get(row["id"])
            if expected_ipa:
                self.assertFalse((historical.get("phonetic") or {}).get("us", "").strip())
                self.assertEqual((current.get("phonetic") or {}).get("us"), expected_ipa)
                current.setdefault("phonetic", {}).pop("us", None)
            self.assertEqual(current, historical)
            self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
            self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
            self.assertEqual(row["word_family"], [])
            has_verb = any(s.get("pos") == "v" for s in row["senses"])
            if has_verb:
                self.assertIsInstance(row["verb_forms"], dict)
                self.assertEqual(row["verb_forms"]["v1"], row["word"])
            else:
                self.assertIsNone(row["verb_forms"])
            self.assertFalse(row["phonetic"].get("us"))
            self.assertGreaterEqual(len(row["collocations"]), 3)
            self.assertTrue(row["examples"][0]["en"].strip())
            self.assertTrue(row["examples"][0]["vi"].strip())
            self.assertEqual(row["examples"][0]["sense_index"], 0)

    def test_new_headwords_are_unique_and_topics_are_canonical(self):
        words = [row["word"].casefold() for row in self.batch["words"]]
        self.assertEqual(len(words), len(set(words)))
        categories = {item["id"] for item in read_json("data/categories.json")["categories"]}
        for row in self.batch["words"]:
            self.assertTrue(row["topics"])
            self.assertTrue(set(row["topics"]).issubset(categories))
            self.assertTrue(all(sense["definition_en"].strip() and sense["meaning_vi"].strip() for sense in row["senses"]))

    def test_prospect_p1_example_remediation_preserved(self):
        prospect = self.canonical["prospect-n"]
        self.assertIn("promising prospects", prospect["examples"][0]["en"])
        self.assertIn("khách hàng tiềm năng", prospect["examples"][0]["vi"])

    def test_ci_registers_this_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_031.py'", workflow)


if __name__ == "__main__":
    unittest.main()
