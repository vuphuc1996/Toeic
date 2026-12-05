"""Regression checks for TOEIC vocabulary expansion Batch 028."""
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


class VocabularyBatch028Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-028.json")
        cls.ipa_operations = {}
        for ledger_path in ("patches/v2.95.96/batch-001-us-ipa-application.json",
                            "patches/v2.95.97/batch-001-us-ipa-application.json",
                            "patches/v2.95.98/batch-002-us-ipa-application.json",
                            "patches/v2.95.98/batch-003-us-ipa-application.json",
                            "patches/v2.95.98/batch-004-us-ipa-application.json",
                            "patches/v2.95.98/batch-005-us-ipa-application.json"):
            ledger = read_json(ledger_path)
            cls.ipa_operations.update({item["id"]: item for item in ledger["operations"]})
        cls.batch_029 = read_json("data/vocabulary/batch-029.json")
        cls.batch_031 = read_json("data/vocabulary/batch-031.json")
        cls.batch_032 = read_json("data/vocabulary/batch-032.json")
        cls.batch_033 = read_json("data/vocabulary/batch-033.json")
        cls.batch_034 = read_json("data/vocabulary/batch-034.json")
        cls.batch_035 = read_json("data/vocabulary/batch-035.json")
        cls.batch_036 = read_json("data/vocabulary/batch-036.json")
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
        self.assertEqual(self.batch["batch"], "028")
        self.assertEqual(self.batch["version"], "2.95.76")
        self.assertEqual(self.batch["count"], 40)
        self.assertEqual(len(self.batch["words"]), 40)
        ids = [row["id"] for row in self.batch["words"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(self.manifest["totalWords"], len(self.canonical))
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        profile_1181 = next(p for p in self.manifest["releaseRepairProfiles"] if p["previousTotalWords"] == 1181)
        historical_lineage = (
            ids
            + [row["id"] for row in self.batch_029["words"]]
            + [row["id"] for row in self.batch_031["words"]]
            + [row["id"] for row in self.batch_032["words"]]
            + [row["id"] for row in self.batch_033["words"]]
            + [row["id"] for row in self.batch_034["words"]]
            + [row["id"] for row in self.batch_035["words"]]
            + [row["id"] for row in self.batch_036["words"]]
        )
        self.assertEqual(len(historical_lineage), 310)
        self.assertEqual(1181 + len(historical_lineage), 1491)
        expected_lineage = historical_lineage + current_release_addition_ids()
        self.assertEqual(profile_1181["releaseAdditionIds"], expected_lineage)
        self.assertEqual(len(profile_1181["releaseAdditionIds"]), 392)
        self.assertEqual(1181 + len(expected_lineage), self.manifest["totalWords"])
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        self.assertEqual(set(self.batch["ipaSummary"]["blankWords"]), {row["word"] for row in self.batch["words"]})
        self.assertEqual(self.batch["ipaSummary"]["populated"], 0)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 40)
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_every_batch_record_matches_its_canonical_letter_inventory(self):
        for row in self.batch["words"]:
            self.assertIn(row["id"], self.canonical)
            current = copy.deepcopy(self.canonical[row["id"]])
            historical = copy.deepcopy(row)
            operation = self.ipa_operations.get(row["id"])
            if operation:
                self.assertFalse((historical.get("phonetic") or {}).get("us", "").strip())
                self.assertEqual((current.get("phonetic") or {}).get("us"), operation["new"])
                current.setdefault("phonetic", {}).pop("us", None)
            self.assertEqual(current, historical)
            self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
            self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
            self.assertEqual(row["word_family"], [])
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
