"""Regression for reversible v2.96.0 Related Glossary Batch 049 changes."""
from __future__ import annotations

import json
import unittest
from pathlib import Path

from glossary_test_helpers import restore_batch_049

ROOT = Path(__file__).resolve().parents[2]


class RelatedGlossaryBatch049Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.current = json.loads((ROOT / "data/related-terms.json").read_text(encoding="utf-8"))
        cls.add_patch = json.loads((ROOT / "patches-related-terms/v2.96.0/related-terms-049.json").read_text(encoding="utf-8"))
        cls.correction_patch = json.loads((ROOT / "patches-related-terms/v2.96.0/glossary-corrections-049.json").read_text(encoding="utf-8"))
        cls.restored = restore_batch_049(cls.current, ROOT)
        cls.current_by_term = {row["term"].casefold(): row for row in cls.current["terms"]}
        cls.restored_by_term = {row["term"].casefold(): row for row in cls.restored["terms"]}

    def test_only_batch_049_additions_are_removed(self):
        added = {op["term"].casefold() for op in self.add_patch["operations"]}
        self.assertEqual(len(added), 30)
        self.assertEqual(len(self.current["terms"]) - len(self.restored["terms"]), 30)
        self.assertTrue(added.isdisjoint(self.restored_by_term))
        for term in ("annually", "directive"):
            self.assertIn(term, self.restored_by_term)

    def test_guarded_definition_corrections_are_reversed(self):
        for operation in self.correction_patch["operations"]:
            term = operation["term"].casefold()
            self.assertEqual(
                self.restored_by_term[term]["definition_en"],
                operation["expect"]["definition_en"],
            )
            self.assertEqual(
                self.current_by_term[term]["definition_en"],
                operation["set"]["definition_en"],
            )

    def test_other_identity_and_provenance_fields_are_preserved(self):
        for operation in self.correction_patch["operations"]:
            term = operation["term"].casefold()
            current = self.current_by_term[term]
            restored = self.restored_by_term[term]
            for field in ("term", "meaning_vi", "pos", "source", "sourceUrls", "sourceHeadword", "sourceRelease", "sourceSenseIndex"):
                self.assertEqual(restored.get(field), current.get(field), f"{term}: {field}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
