"""Regression tests for Related Glossary Batch 048 exact canonical-sense additions."""
from __future__ import annotations
import copy
import hashlib
import importlib.util
import json
import unittest
from pathlib import Path
from glossary_test_helpers import restore_batch_048

ROOT = Path(__file__).resolve().parents[2]
TERMS = {"conversion", "jeopardize", "prohibit", "purchasing"}


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def git_blob_sha1(raw: bytes) -> str:
    header = b"blob " + str(len(raw)).encode("ascii") + b"\0"
    return hashlib.sha1(header + raw).hexdigest()


class RelatedGlossaryBatch048Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.glossary = read_json("data/related-terms.json")
        cls.patch = read_json("patches-related-terms/v2.95.99/related-terms-048.json")
        cls.ledger = read_json("patches-related-terms/v2.95.99/batch-048-glossary-ledger.json")
        cls.manifest = read_json("data/manifest.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            shard = read_json(entry["file"].removeprefix("./"))
            for row in shard["words"]:
                cls.canonical[row["word"].casefold()] = row
        cls.by_term = {row["term"].casefold(): row for row in cls.glossary["terms"]}

    def test_inventory_provenance_and_unique_identity(self):
        self.assertEqual(self.patch["batchId"], "related-glossary-048-v2.95.99")
        self.assertEqual(self.patch["count"], 4)
        self.assertEqual(self.ledger["batch"], "048")
        self.assertEqual(self.ledger["release"], "2.95.99")
        self.assertEqual(self.ledger["count"], 4)
        self.assertEqual({x["set"]["term"].casefold() for x in self.patch["operations"]}, TERMS)
        self.assertEqual({x["term"].casefold() for x in self.ledger["records"]}, TERMS)
        self.assertEqual(len(self.glossary["terms"]), 601)
        normalized = [x["term"].strip().casefold() for x in self.glossary["terms"]]
        self.assertEqual(len(normalized), len(set(normalized)))
        self.assertEqual(self.patch["baseFileGitBlobSha1"], self.ledger["baseFileGitBlobSha1"])

    def test_fields_are_exact_copies_of_canonical_sense_zero(self):
        for term in TERMS:
            with self.subTest(term=term):
                sense = self.canonical[term]["senses"][0]
                row = self.by_term[term]
                self.assertEqual(row["meaning_vi"], sense["meaning_vi"])
                self.assertEqual(row["definition_en"], sense["definition_en"])
                self.assertEqual(row["pos"], sense["pos"])
                self.assertEqual(row["source"], "canonical-vocabulary-senses")
                self.assertEqual(row["sourceHeadword"], self.canonical[term]["word"])
                self.assertEqual(row["sourceRelease"], "2.95.99")
                self.assertEqual(row["sourceSenseIndex"], 0)

    def test_relation_anchor_context_is_preserved_and_sense_aligned(self):
        expected = {
            "conversion": ("transition", "synonyms", "synonym"),
            "jeopardize": ("ensure", "antonyms", "antonym"),
            "prohibit": ("permit", "antonyms", "antonym"),
            "purchasing": ("procurement", "synonyms", "synonym"),
        }
        records = {x["term"].casefold(): x for x in self.ledger["records"]}
        for term, (anchor, field, label) in expected.items():
            with self.subTest(term=term):
                source = self.canonical[anchor]
                self.assertIn(term, [x.casefold() for x in source["senses"][0].get(field, [])])
                self.assertEqual(records[term]["anchor"], anchor)
                self.assertEqual(records[term]["relation"], label)
                self.assertEqual(records[term]["decision"], "accept")
        self.assertIn("to allow something", self.canonical["permit"]["senses"][0]["definition_en"])
        self.assertEqual(self.canonical["prohibit"]["senses"][0]["pos"], "v")

    def test_guarded_addition_reconstructs_exact_pre_batch_file(self):
        # The current release also contains Batch 049; restore it first, then
        # remove the four Batch 048 records to reconstruct the exact v2.95.99 base.
        restored = restore_batch_048(self.glossary, ROOT)
        payload = (json.dumps(restored, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        self.assertEqual(git_blob_sha1(payload), self.patch["baseFileGitBlobSha1"])

    def test_live_candidate_audit_reconciles(self):
        spec = importlib.util.spec_from_file_location(
            "related_glossary_candidate_audit_batch048",
            ROOT / "tools/audit-related-glossary-candidates.py",
        )
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        result = module.collect()
        self.assertEqual(result["glossary_count"], 601)
        self.assertEqual(result["referenced_distinct"], 804)
        self.assertEqual(result["covered"], 590)
        self.assertEqual(result["missing_distinct"], 214)
        self.assertEqual(result["missing_occurrences"], 215)
        self.assertEqual(result["canonical_candidates"], 0)

    def test_ci_registers_batch_048(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_related_glossary_batch_048.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
