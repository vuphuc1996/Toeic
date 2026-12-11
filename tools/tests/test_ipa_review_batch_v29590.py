"""Keep historical review ledgers distinct from the later guarded canonical IPA application."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATCH_PATHS = (
    "patches/v2.95.90/batch-001-us-ipa-review.json",
    "patches/v2.95.90/batch-002-us-ipa-review.json",
)


def read_json(relative_path: str):
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29590Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record
        cls.patches = [read_json(path) for path in PATCH_PATHS]
        cls.applied_patch = read_json("patches/v2.95.90/batch-003-us-ipa-verified.json")
        cls.records = [record for patch in cls.patches for record in patch["records"]]

    def test_batch_metadata_and_version_lineage(self):
        package = read_json("package.json")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertGreaterEqual(tuple(int(part) for part in self.manifest["version"].split(".")), (2, 95, 99))
        self.assertEqual([patch["batchId"] for patch in self.patches], [
            "v2.95.90-us-ipa-001",
            "v2.95.90-us-ipa-002",
        ])
        for patch, expected_count in zip(self.patches, (10, 4)):
            self.assertEqual(patch["baseDataVersion"], "2.95.89")
            self.assertEqual(patch["targetDataVersion"], "2.95.90")
            self.assertEqual(patch["batch"], "031")
            self.assertEqual(patch["count"], expected_count)
            self.assertEqual(len(patch["records"]), expected_count)
            self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
            self.assertEqual(patch["applicationStatus"], "prepared_not_applied")
            self.assertIn("independent phonetic review", patch["editorialStatus"])

    def test_exact_candidate_inventory_and_identity_uniqueness(self):
        ids = [record["id"] for record in self.records]
        self.assertEqual(len(ids), 14)
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(set(ids), {
            "procure-v", "bookkeeping-n", "replenish-v", "liquidity-n",
            "ergonomic-adj", "waybill-n", "no-show-n", "telecommuting-n",
            "demurrage-n", "headhunter-n", "attrition-n", "lockout-n",
            "stevedore-n", "eyewash-n",
        })

    def test_each_candidate_matches_canonical_id_word_and_part_of_speech(self):
        for candidate in self.records:
            with self.subTest(record=candidate["id"]):
                canonical = self.canonical[candidate["id"]]
                self.assertEqual(canonical["word"], candidate["word"])
                canonical_pos = {sense["pos"] for sense in canonical["senses"]}
                self.assertIn(candidate["pos"], canonical_pos)

    def test_each_candidate_has_cambridge_us_ipa_evidence(self):
        for candidate in self.records:
            with self.subTest(record=candidate["id"]):
                ipa = candidate["phonetic"]["us"]
                self.assertRegex(ipa, r"^/[^/]+/$")
                self.assertTrue(
                    candidate["sourceUrl"].startswith(
                        "https://dictionary.cambridge.org/pronunciation/english/"
                    ),
                    candidate["sourceUrl"],
                )
                self.assertEqual(candidate["source"], "Cambridge Dictionary — US pronunciation")
                self.assertEqual(
                    candidate["reviewStatus"],
                    "source_checked_pending_independent_phonetic_review",
                )

    def test_review_ledgers_remain_historical_and_guarded_values_match_canonical(self):
        self.assertNotIn("operations", self.patches[0])
        self.assertNotIn("operations", self.patches[1])
        self.assertEqual([patch["applicationStatus"] for patch in self.patches],
                         ["prepared_not_applied", "prepared_not_applied"])
        verified = {row["id"]: row for row in self.applied_patch["records"]}
        self.assertEqual(len(verified), 14)
        for candidate in self.records:
            canonical = self.canonical[candidate["id"]]
            applied = verified[candidate["id"]]
            self.assertEqual(
                (canonical.get("phonetic") or {}).get("us", ""),
                applied["phonetic"]["us"],
                f"{candidate['id']} must match the later source-verified guarded patch",
            )
            self.assertEqual(candidate["reviewStatus"],
                             "source_checked_pending_independent_phonetic_review")

    def test_ci_registers_this_review_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29590.py", workflow)


if __name__ == "__main__":
    unittest.main()
