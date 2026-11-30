"""Regression checks for the v2.95.87 Cambridge US IPA backfill batch 030."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


class UsIpaBackfillV29587Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.records = {}
        for entry in cls.manifest["letters"]:
            for row in read_json(entry["file"].removeprefix("./"))["words"]:
                cls.records[row["id"]] = row
        cls.batch = read_json("data/vocabulary/batch-030.json")
        cls.patch = read_json("patches/v2.95.87/batch-001-us-ipa.json")

    def test_batch_metadata_and_version_lineage(self):
        self.assertEqual(self.batch["batch"], "030")
        self.assertEqual(self.batch["release"], "2.95.87")
        self.assertEqual(self.batch["count"], 47)
        self.assertEqual(len(self.batch["records"]), 47)
        self.assertEqual(self.patch["baseDataVersion"], "2.95.86")
        self.assertEqual(self.patch["targetDataVersion"], "2.95.87")
        self.assertEqual(self.patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(len(self.patch["operations"]), 47)
        self.assertIn("independent phonetic review pending", self.patch["editorialStatus"])

    def test_every_applied_ipa_matches_canonical_and_cambridge_evidence(self):
        seen = set()
        for row in self.batch["records"]:
            rid = row["id"]
            self.assertIn(rid, self.records)
            self.assertNotIn(rid, seen)
            seen.add(rid)
            canonical = self.records[rid]
            self.assertEqual(canonical["word"], row["word"])
            self.assertEqual(canonical["phonetic"]["us"], row["phonetic"]["us"])
            ipa = row["phonetic"]["us"]
            self.assertTrue(ipa.startswith("/") and ipa.endswith("/"), (rid, ipa))
            self.assertNotIn("ər", ipa, rid)
            self.assertTrue(row["sourceUrl"].startswith("https://dictionary.cambridge.org/us/dictionary/english/"))
            self.assertTrue(row["url"] if "url" in row else row["sourceUrl"])

    def test_patch_operations_preserve_preconditions_and_id_sha(self):
        actual_sha = hashlib.sha256("\n".join(sorted(self.records)).encode("utf-8")).hexdigest()
        self.assertEqual(self.patch["idSetSha256"], actual_sha)
        sources = {row["id"]: row for row in self.patch["sourceEvidence"]}
        guards = {row["id"]: row["word"] for row in self.patch["identityGuard"]}
        self.assertEqual(set(sources), set(guards))
        for op in self.patch["operations"]:
            self.assertEqual(op["path"], "/phonetic/us")
            self.assertEqual(op["expect"], {"old": ""})
            canonical = self.records[op["id"]]
            self.assertEqual(canonical["word"], guards[op["id"]])
            self.assertEqual(canonical["phonetic"]["us"], op["new"])
            self.assertEqual(sources[op["id"]]["ipa"], op["new"])

    def test_protected_and_ambiguous_candidates_remain_blank(self):
        excluded_ids = {row["id"] for row in self.patch["excludedPre028Candidates"]}
        self.assertIn("ventilation-n", excluded_ids)
        self.assertIn("advocate-vn", excluded_ids)
        self.assertIn("affiliate-n", excluded_ids)
        self.assertIn("approximate-adjv", excluded_ids)
        self.assertIn("delegate-v", excluded_ids)
        self.assertEqual(len(excluded_ids), 32)
        for rid in excluded_ids:
            self.assertEqual((self.records[rid].get("phonetic") or {}).get("us", ""), "", rid)
        for batch_rel, expected_count in (("data/vocabulary/batch-028.json", 40), ("data/vocabulary/batch-029.json", 60)):
            rows = read_json(batch_rel)["words"]
            self.assertEqual(len(rows), expected_count)
            for row in rows:
                self.assertEqual((self.records[row["id"]].get("phonetic") or {}).get("us", ""), "", row["id"])

    def test_us_ipa_coverage_and_remaining_blank_balance(self):
        populated = sum(1 for row in self.records.values() if (row.get("phonetic") or {}).get("us", "").strip())
        missing = len(self.records) - populated
        self.assertEqual(len(self.records), 1281)
        self.assertEqual(populated, 1149)
        self.assertEqual(missing, 132)

    def test_ci_registers_this_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_ipa_backfill_v29587.py'", workflow)


if __name__ == "__main__":
    unittest.main()
