"""Quality gates for staged TOEIC Vocabulary Batch 040 (not runtime data)."""
from __future__ import annotations
import json
import unicodedata
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH_PATH = ROOT / "staging/vocabulary/batch-040-candidate.json"
EXPECTED_WORDS = [
    "capitalization",
    "misstatement",
    "write-off",
    "impairment",
    "non-compliance",
    "non-compliant",
    "underpayment",
    "overpayment",
    "appropriation",
    "tax avoidance",
    "tax evasion",
    "tax-exempt",
    "taxable",
    "income tax",
    "sales tax",
    "tax haven",
    "goodwill",
    "consolidation",
    "tax return",
    "withholding tax",
    "devaluation",
    "tax relief",
    "revalue",
    "revaluation",
    "corporation tax",
    "overdraw",
    "overdrawn",
    "underfunded",
    "pretax",
    "tax base"
]
EXPECTED_POS = {"n":22,"adj":6,"v":2}
EXPECTED_CEFR = {"B1":5,"B2":22,"C1":3}

def norm(value: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", value or "").split()).casefold()

class VocabularyBatch040CandidateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch = json.loads(BATCH_PATH.read_text(encoding="utf-8"))
        cls.manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        cls.categories = {row["id"] for row in json.loads((ROOT / "data/categories.json").read_text(encoding="utf-8"))["categories"]}
        cls.canonical = {}
        cls.canonical_ids = set()
        for entry in cls.manifest["letters"]:
            shard = json.loads((ROOT / entry["file"].removeprefix("./")).read_text(encoding="utf-8"))
            for row in shard["words"]:
                cls.canonical[norm(row["word"])] = row
                cls.canonical_ids.add(row["id"])

    def test_candidate_only_metadata_and_runtime_baseline(self):
        self.assertEqual(self.batch["batch"], "040-candidate")
        self.assertEqual(self.batch["version"], "2.96.0-candidate")
        self.assertEqual(self.batch["status"], "promoted-to-canonical-v2.96.0")
        self.assertEqual(self.batch["promotedInVersion"], "2.96.0")
        self.assertEqual(self.batch["canonicalBatchFile"], "data/vocabulary/batch-040.json")
        self.assertTrue(self.batch["editorialStatus"].startswith("candidate-only"))
        self.assertEqual(self.batch["previousCanonicalTotal"], self.manifest["previousReleaseTotalWords"])
        self.assertGreaterEqual(tuple(int(x) for x in self.manifest["version"].split(".")), (2, 96, 0))
        self.assertEqual(self.manifest["totalWords"], 1573)
        self.assertEqual(self.batch["count"], 30)
        self.assertEqual(len(self.batch["words"]), 30)
        promoted = json.loads((ROOT / "data/vocabulary/batch-040.json").read_text(encoding="utf-8"))
        self.assertEqual(promoted["words"], self.batch["words"])

    def test_headwords_unique_and_absent_from_canonical_and_prior_staging(self):
        rows = self.batch["words"]
        normalized = [norm(row["word"]) for row in rows]
        ids = [row["id"] for row in rows]
        self.assertEqual(set(normalized), {norm(word) for word in EXPECTED_WORDS})
        self.assertEqual(len(normalized), 30)
        self.assertEqual(len(set(ids)), 30)
        prior_staged = set()
        for batch_number in (37, 38, 39):
            path = ROOT / f"staging/vocabulary/batch-{batch_number:03d}-candidate.json"
            prior = json.loads(path.read_text(encoding="utf-8"))
            prior_staged.update(norm(row["word"]) for row in prior["words"])
        promoted_ids = set(self.manifest["releaseAdditionIds"])
        pre_037_canonical = {k: v for k, v in self.canonical.items() if v["id"] not in promoted_ids}
        pre_037_ids = self.canonical_ids - promoted_ids
        for row in rows:
            with self.subTest(word=row["word"]):
                self.assertNotIn(norm(row["word"]), pre_037_canonical)
                self.assertNotIn(row["id"], pre_037_ids)
                self.assertNotIn(norm(row["word"]), prior_staged)
                self.assertIn(row["id"], self.canonical_ids)
                self.assertEqual(self.canonical[norm(row["word"])], row)

    def test_pos_cefr_ipa_examples_collocations_topics_and_verb_forms(self):
        self.assertEqual(self.batch["posSummary"], EXPECTED_POS)
        self.assertEqual(self.batch["cefrDelta"], EXPECTED_CEFR)
        self.assertEqual(self.batch["ipaSummary"], {"populated": 30, "leftBlank": 0})
        evidence = {row["id"]: row for row in self.batch["sourceEvidence"]}
        self.assertEqual(len(evidence), 30)
        self.assertEqual(set(evidence), {row["id"] for row in self.batch["words"]})
        for row in self.batch["words"]:
            with self.subTest(word=row["word"]):
                self.assertEqual(row["id"], norm(row["word"]).replace(" ", "-") + "-" + row["senses"][0]["pos"])
                self.assertEqual(len(row["senses"]), 1)
                sense = row["senses"][0]
                self.assertIn(sense["pos"], {"n", "adj", "v"})
                self.assertIn(sense["cefr_level"], {"B1", "B2", "C1"})
                self.assertEqual(row["cefr_level"], sense["cefr_level"])
                self.assertTrue(row["level_basis"].strip())
                ipa = row["phonetic"]["us"]
                self.assertTrue(ipa.startswith("/") and ipa.endswith("/"))
                self.assertTrue(sense["meaning_vi"].strip())
                self.assertTrue(sense["definition_en"].strip())
                self.assertEqual(len(row["examples"]), 1)
                self.assertTrue(row["examples"][0]["en"].strip())
                self.assertTrue(row["examples"][0]["vi"].strip())
                self.assertEqual(row["examples"][0]["sense_index"], 0)
                self.assertEqual(len(row["collocations"]), 3)
                self.assertTrue(all(item.strip() for item in row["collocations"]))
                self.assertTrue(set(row["topics"]).issubset(self.categories))
                if sense["pos"] == "v":
                    self.assertEqual(set(row["verb_forms"]), {"v1", "vs_es", "v2", "v3", "ving"})
                else:
                    self.assertIsNone(row["verb_forms"])
                source = evidence[row["id"]]
                self.assertEqual(source["word"], row["word"])
                self.assertEqual(source["pos"], sense["pos"])
                self.assertEqual(source["cefr_level"], row["cefr_level"])
                self.assertEqual(source["phonetic"]["us"], ipa)
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_candidate_batch_040")
                self.assertTrue(source["dictionaryUrl"].startswith("https://dictionary.cambridge.org/dictionary/english/"))
                self.assertTrue(source["pronunciationUrl"].startswith("https://dictionary.cambridge.org/pronunciation/english/"))
                self.assertTrue(source["sourceNote"].strip())
                if row["word"] == "overdrawn":
                    self.assertEqual(source["cefrStatus"], "official-cambridge-c1")
                    self.assertIn("C1", row["level_basis"])
                else:
                    self.assertEqual(source["cefrStatus"], "editorial-estimate-not-official")
                    self.assertIn("editorial-estimate", row["level_basis"])

    def test_report_documents_every_headword_and_both_source_links(self):
        report = (ROOT / "docs/reports/VOCABULARY_BATCH_040_CANDIDATE_REVIEW.md").read_text(encoding="utf-8")
        self.assertIn("30/30", report)
        self.assertIn("candidate staging only", report)
        for source in self.batch["sourceEvidence"]:
            self.assertIn(source["word"], report)
            self.assertIn(source["dictionaryUrl"], report)
            self.assertIn(source["pronunciationUrl"], report)

    def test_ci_registers_this_candidate_batch(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_vocabulary_batch_040_candidate.py", workflow)

if __name__ == "__main__":
    unittest.main(verbosity=2)
