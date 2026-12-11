"""Quality gates for staged TOEIC Vocabulary Batch 038 (not runtime data)."""
from __future__ import annotations

import json
import unicodedata
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH_PATH = ROOT / "staging/vocabulary/batch-038-candidate.json"
EXPECTED_WORDS = {
    "bank statement", "book value", "borrower", "chargeback", "credit line",
    "debit", "due date", "guarantor", "lender", "prepayment",
}


def norm(value: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", value or "").split()).casefold()


class VocabularyBatch038CandidateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch = json.loads(BATCH_PATH.read_text(encoding="utf-8"))
        cls.manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        cls.categories = {
            x["id"] for x in json.loads((ROOT / "data/categories.json").read_text(encoding="utf-8"))["categories"]
        }
        cls.canonical = {}
        cls.canonical_ids = set()
        for entry in cls.manifest["letters"]:
            shard = json.loads((ROOT / entry["file"].removeprefix("./")).read_text(encoding="utf-8"))
            for row in shard["words"]:
                cls.canonical[norm(row["word"])] = row
                cls.canonical_ids.add(row["id"])

    def test_candidate_only_metadata_and_inventory_baseline(self):
        self.assertEqual(self.batch["batch"], "038-candidate")
        self.assertEqual(self.batch["version"], "2.96.0-candidate")
        self.assertEqual(self.batch["status"], "promoted-to-canonical-v2.96.0")
        self.assertEqual(self.batch["promotedInVersion"], "2.96.0")
        self.assertEqual(self.batch["canonicalBatchFile"], "data/vocabulary/batch-038.json")
        self.assertTrue(self.batch["editorialStatus"].startswith("candidate-only"))
        self.assertEqual(self.batch["previousCanonicalTotal"], self.manifest["previousReleaseTotalWords"])
        self.assertGreaterEqual(tuple(int(x) for x in self.manifest["version"].split(".")), (2, 96, 0))
        self.assertEqual(self.manifest["totalWords"], 1573)
        self.assertEqual(self.batch["count"], 10)
        self.assertEqual(len(self.batch["words"]), 10)
        promoted = json.loads((ROOT / "data/vocabulary/batch-038.json").read_text(encoding="utf-8"))
        self.assertEqual(promoted["words"], self.batch["words"])

    def test_exact_headwords_and_ids_are_unique_and_not_canonical(self):
        rows = self.batch["words"]
        normalized = [norm(row["word"]) for row in rows]
        ids = [row["id"] for row in rows]
        self.assertEqual(set(normalized), EXPECTED_WORDS)
        self.assertEqual(len(normalized), len(set(normalized)))
        self.assertEqual(len(ids), len(set(ids)))
        promoted_ids = set(self.manifest["releaseAdditionIds"])
        pre_037_canonical = {k: v for k, v in self.canonical.items() if v["id"] not in promoted_ids}
        pre_037_ids = self.canonical_ids - promoted_ids
        for row in rows:
            with self.subTest(word=row["word"]):
                self.assertNotIn(norm(row["word"]), pre_037_canonical)
                self.assertNotIn(row["id"], pre_037_ids)
                self.assertIn(row["id"], self.canonical_ids)
                self.assertEqual(self.canonical[norm(row["word"])], row)

    def test_pos_cefr_ipa_examples_collocations_and_topics(self):
        self.assertEqual(self.batch["posSummary"], {"n": 10})
        self.assertEqual(self.batch["cefrDelta"], {"B1": 3, "B2": 3, "C1": 4})
        self.assertEqual(self.batch["ipaSummary"], {"populated": 10, "leftBlank": 0})
        evidence = {row["id"]: row for row in self.batch["sourceEvidence"]}
        self.assertEqual(set(evidence), {row["id"] for row in self.batch["words"]})
        for row in self.batch["words"]:
            with self.subTest(word=row["word"]):
                self.assertEqual(len(row["senses"]), 1)
                sense = row["senses"][0]
                self.assertEqual(sense["pos"], "n")
                self.assertIn(sense["cefr_level"], {"B1", "B2", "C1"})
                self.assertEqual(row["cefr_level"], sense["cefr_level"])
                ipa = row["phonetic"]["us"]
                self.assertTrue(ipa.startswith("/") and ipa.endswith("/"))
                self.assertNotIn("uk", row["phonetic"])
                self.assertTrue(sense["meaning_vi"].strip())
                self.assertTrue(sense["definition_en"].strip())
                self.assertEqual(len(row["examples"]), 1)
                self.assertTrue(row["examples"][0]["en"].strip())
                self.assertTrue(row["examples"][0]["vi"].strip())
                self.assertEqual(row["examples"][0]["sense_index"], 0)
                self.assertGreaterEqual(len(row["collocations"]), 3)
                self.assertTrue(set(row["topics"]).issubset(self.categories))
                source = evidence[row["id"]]
                self.assertEqual(source["word"], row["word"])
                self.assertEqual(source["pos"], sense["pos"])
                self.assertEqual(source["cefr_level"], row["cefr_level"])
                self.assertEqual(source["phonetic"]["us"], ipa)
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_candidate_batch_038")
                self.assertTrue(source["dictionaryUrl"].startswith("https://dictionary.cambridge.org/us/dictionary/english/"))
                self.assertTrue(source["pronunciationUrl"].startswith("https://dictionary.cambridge.org/us/pronunciation/english/"))
                self.assertTrue(source["sourceNote"].strip())
        debit = next(row for row in self.batch["sourceEvidence"] if row["word"] == "debit")
        self.assertIn("explicitly labels B2", debit["cefrStatus"])
        for source in self.batch["sourceEvidence"]:
            if source["word"] != "debit":
                self.assertIn("editorial-estimate", source["cefrStatus"])

    def test_source_report_documents_all_ten_entries(self):
        report = (ROOT / "docs/reports/VOCABULARY_BATCH_038_CANDIDATE_REVIEW.md").read_text(encoding="utf-8")
        self.assertIn("10/10", report)
        self.assertIn("candidate staging only", report)
        for source in self.batch["sourceEvidence"]:
            self.assertIn(source["word"], report)
            self.assertIn(source["dictionaryUrl"], report)
            self.assertIn(source["pronunciationUrl"], report)

    def test_ci_registers_candidate_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_vocabulary_batch_038_candidate.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
