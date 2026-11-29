"""Current-release IPA queue must cover every canonical blank without mutation."""
from __future__ import annotations
import hashlib
import json
import re
import unittest
from pathlib import Path

import cmudict
from tools.build_missing_ipa_review_queue import collect
from tools.cmudict_ipa import load_records

ROOT = Path(__file__).resolve().parents[2]
TOKEN = re.compile(r"^[A-Z]+[012]?$")


class MissingIpaCurrentInventoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records, cls.manifest = load_records()
        cls.queue = collect(cls.records, cmudict.dict())

    def test_queue_covers_exactly_every_canonical_blank_us_ipa_id(self):
        expected = {
            rid for rid, row in self.records.items()
            if not (row.get("phonetic") or {}).get("us", "").strip()
        }
        actual = [row["id"] for row in self.queue]
        self.assertEqual(len(actual), len(set(actual)))
        self.assertEqual(set(actual), expected)
        self.assertEqual(len(actual), len(expected))

    def test_new_vocabulary_batch_029_is_included_in_the_queue(self):
        batch = json.loads((ROOT / "data/vocabulary/batch-029.json").read_text(encoding="utf-8"))
        expected = {row["id"] for row in batch["words"] if not (row.get("phonetic") or {}).get("us", "").strip()}
        actual = {row["id"] for row in self.queue}
        self.assertEqual(len(expected), 60)
        self.assertTrue(expected.issubset(actual))

    def test_each_candidate_retains_exact_headword_and_explicit_review_only_policy(self):
        for row in self.queue:
            self.assertEqual(row["word"], self.records[row["id"]]["word"])
            self.assertEqual(row["decision"], "review_only_no_auto_apply")
            self.assertIn(row["status"], {
                "single_pronunciation_candidate", "multiple_pronunciations_review",
                "no_exact_dictionary_entry", "empty_dictionary_entry",
            })
            for variant in row["arpabet_variants"]:
                self.assertTrue(variant)
                self.assertTrue(all(TOKEN.fullmatch(token) for token in variant))

    def test_queue_is_deterministically_sorted_and_counts_reconcile(self):
        keys = [(row["word"].casefold(), row["id"]) for row in self.queue]
        self.assertEqual(keys, sorted(keys))
        counts = {}
        for row in self.queue:
            counts[row["status"]] = counts.get(row["status"], 0) + 1
        self.assertEqual(sum(counts.values()), len(self.queue))

    def test_audit_does_not_modify_canonical_vocabulary(self):
        paths = [ROOT / item["file"].removeprefix("./") for item in self.manifest["letters"]]
        before = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in paths}
        collect(self.records, cmudict.dict())
        after = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in paths}
        self.assertEqual(before, after)


if __name__ == "__main__":
    unittest.main()
