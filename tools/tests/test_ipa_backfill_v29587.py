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

    def test_exact_set_equality_and_uniqueness_across_batch_and_patch(self):
        batch_ids = [row["id"] for row in self.batch["records"]]
        op_ids = [op["id"] for op in self.patch["operations"]]
        source_ids = [row["id"] for row in self.patch["sourceEvidence"]]
        guard_ids = [row["id"] for row in self.patch["identityGuard"]]

        # Uniqueness in every list
        self.assertEqual(len(batch_ids), len(set(batch_ids)), "Batch 030 IDs must be strictly unique")
        self.assertEqual(len(op_ids), len(set(op_ids)), "Patch operation IDs must be strictly unique")
        self.assertEqual(len(source_ids), len(set(source_ids)), "Source evidence IDs must be strictly unique")
        self.assertEqual(len(guard_ids), len(set(guard_ids)), "Identity guard IDs must be strictly unique")
        self.assertEqual(len(batch_ids), 47)

        # Exact set equality among all four collections
        batch_set = set(batch_ids)
        self.assertEqual(batch_set, set(op_ids), "Batch IDs and Patch operation IDs must be set-equal")
        self.assertEqual(batch_set, set(source_ids), "Batch IDs and Source evidence IDs must be set-equal")
        self.assertEqual(batch_set, set(guard_ids), "Batch IDs and Identity guard IDs must be set-equal")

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
        batch_031_ids = {row["id"] for row in read_json("data/vocabulary/batch-031.json")["words"]}
        batch_032_ids = {row["id"] for row in read_json("data/vocabulary/batch-032.json")["words"]}
        batch_033_ids = {row["id"] for row in read_json("data/vocabulary/batch-033.json")["words"]}
        batch_034_ids = {row["id"] for row in read_json("data/vocabulary/batch-034.json")["words"]}
        batch_035_ids = {row["id"] for row in read_json("data/vocabulary/batch-035.json")["words"]}
        batch_036_ids = {row["id"] for row in read_json("data/vocabulary/batch-036.json")["words"]}
        later_037_to_040_ids = {
            row["id"]
            for rel in (
                "data/vocabulary/batch-037.json",
                "data/vocabulary/batch-038.json",
                "data/vocabulary/batch-039.json",
                "data/vocabulary/batch-040.json",
            )
            for row in read_json(rel)["words"]
        }
        base_ids = (
            set(self.records)
            - batch_031_ids - batch_032_ids - batch_033_ids
            - batch_034_ids - batch_035_ids - batch_036_ids
            - later_037_to_040_ids
        )
        self.assertEqual(len(base_ids), 1281)
        actual_sha = hashlib.sha256("\n".join(sorted(base_ids)).encode("utf-8")).hexdigest()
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
        ipa_005_patch = read_json("patches/v2.95.97/batch-001-us-ipa-application.json")
        ipa_005_map = {row["id"]: row["new"] for row in ipa_005_patch["operations"]}
        ipa_006_patch = read_json("patches/v2.95.97/batch-003-us-ipa-application.json")
        ipa_006_map = {row["id"]: row["new"] for row in ipa_006_patch["operations"]}
        self.assertEqual(ipa_006_map, {"warehouseman-n": "/ˈwer.haʊs.mən/"})
        ipa_007_patch = read_json("patches/v2.95.97/batch-004-us-ipa-application.json")
        ipa_007_map = {row["id"]: row["new"] for row in ipa_007_patch["operations"]}
        self.assertEqual(ipa_007_map, {"noncompliant-adj": "/ˌnɑːn.kəmˈplaɪ.ənt/"})
        ipa_008_patch = read_json("patches/v2.95.97/batch-005-us-ipa-application.json")
        ipa_008_map = {row["id"]: row["new"] for row in ipa_008_patch["operations"]}
        ipa_009_patch = read_json("patches/v2.95.97/batch-006-us-ipa-application.json")
        ipa_009_map = {row["id"]: row["new"] for row in ipa_009_patch["operations"]}
        ipa_010_patch = read_json("patches/v2.95.98/batch-001-us-ipa-application.json")
        ipa_010_map = {row["id"]: row["new"] for row in ipa_010_patch["operations"]}
        ipa_011_patch = read_json("patches/v2.95.98/batch-002-us-ipa-application.json")
        ipa_011_map = {row["id"]: row["new"] for row in ipa_011_patch["operations"]}
        ipa_012_patch = read_json("patches/v2.95.98/batch-003-us-ipa-application.json")
        ipa_012_map = {row["id"]: row["new"] for row in ipa_012_patch["operations"]}
        ipa_013_patch = read_json("patches/v2.95.98/batch-004-us-ipa-application.json")
        ipa_013_map = {row["id"]: row["new"] for row in ipa_013_patch["operations"]}
        ipa_014_patch = read_json("patches/v2.95.98/batch-005-us-ipa-application.json")
        ipa_014_map = {row["id"]: row["new"] for row in ipa_014_patch["operations"]}
        self.assertEqual(ipa_009_map, {"year-end-n": "/ˌjɪr ˈend/"})
        self.assertEqual(ipa_008_map, {"backorder-n": "/ˈbæk ˌɔːr.dɚ/", "franchisor-n": "/ˈfræn.tʃaɪ.zɚ/"})
        for rid in excluded_ids:
            actual = (self.records[rid].get("phonetic") or {}).get("us", "")
            if rid in ipa_006_map:
                self.assertEqual(actual, ipa_006_map[rid], rid)
            elif rid in ipa_007_map:
                self.assertEqual(actual, ipa_007_map[rid], rid)
            elif rid in ipa_008_map:
                self.assertEqual(actual, ipa_008_map[rid], rid)
            elif rid in ipa_009_map:
                self.assertEqual(actual, ipa_009_map[rid], rid)
            elif rid in ipa_012_map:
                self.assertEqual(actual, ipa_012_map[rid], rid)
            else:
                self.assertEqual(actual, "", rid)
        subsequent_populated_ids = {
            "asphyxiation-n", "boiler-n", "deficiency-n", "insulation-n",
            "installation-n", "masonry-n", "moisture-n", "sprinkler-n", "workflow-n",
            *ipa_005_map.keys(),
            *ipa_006_map.keys(),
            *ipa_007_map.keys(),
            *ipa_008_map.keys(),
            *ipa_009_map.keys(),
            *ipa_010_map.keys(),
            *ipa_011_map.keys(),
            *ipa_012_map.keys(),
            *ipa_013_map.keys(),
            *ipa_014_map.keys(),
        }
        for batch_rel, expected_count in (("data/vocabulary/batch-028.json", 40), ("data/vocabulary/batch-029.json", 60), ("data/vocabulary/batch-032.json", 40)):
            rows = read_json(batch_rel)["words"]
            self.assertEqual(len(rows), expected_count)
            for row in rows:
                if row["id"] in subsequent_populated_ids:
                    continue
                self.assertEqual((self.records[row["id"]].get("phonetic") or {}).get("us", ""), "", row["id"])

        batch_031 = read_json("data/vocabulary/batch-031.json")["words"]
        verified_patch = read_json("patches/v2.95.90/batch-003-us-ipa-verified.json")
        verified = {row["id"]: row["new"] for row in verified_patch["operations"]}
        self.assertEqual(len(batch_031), 33)
        self.assertEqual(len(verified), 14)
        batch_031_later_verified = {"asphyxiation-n": "/əsˌfɪk.siˈeɪ.ʃən/", **ipa_005_map, **ipa_013_map, **ipa_014_map}
        for row in batch_031:
            current_ipa = (self.records[row["id"]].get("phonetic") or {}).get("us", "")
            if row["id"] in verified:
                self.assertEqual(current_ipa, verified[row["id"]], row["id"])
            elif row["id"] in batch_031_later_verified:
                self.assertEqual(current_ipa, batch_031_later_verified[row["id"]], row["id"])
            else:
                self.assertEqual(current_ipa, "", row["id"])
        batch_033 = read_json("data/vocabulary/batch-033.json")["words"]
        self.assertEqual(len(batch_033), 40)
        for row in batch_033:
            self.assertTrue((self.records[row["id"]].get("phonetic") or {}).get("us", "").strip(), row["id"])
        batch_034 = read_json("data/vocabulary/batch-034.json")["words"]
        self.assertEqual(len(batch_034), 40)
        for row in batch_034:
            self.assertTrue((self.records[row["id"]].get("phonetic") or {}).get("us", "").strip(), row["id"])

        batch_035 = read_json("data/vocabulary/batch-035.json")["words"]
        self.assertEqual(len(batch_035), 7)
        for row in batch_035:
            self.assertTrue((self.records[row["id"]].get("phonetic") or {}).get("us", "").strip(), row["id"])

        batch_036 = read_json("data/vocabulary/batch-036.json")["words"]
        self.assertEqual(len(batch_036), 50)
        for row in batch_036:
            self.assertTrue((self.records[row["id"]].get("phonetic") or {}).get("us", "").strip(), row["id"])

    def test_us_ipa_coverage_and_remaining_blank_balance(self):
        populated = sum(1 for row in self.records.values() if (row.get("phonetic") or {}).get("us", "").strip())
        missing = len(self.records) - populated
        self.assertEqual(len(self.records), 1573)
        self.assertEqual(populated, 1443)
        self.assertEqual(missing, 130)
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
        pre_037 = {rid: row for rid, row in self.records.items() if rid not in later_ids}
        pre_037_populated = sum(1 for row in pre_037.values() if (row.get("phonetic") or {}).get("us", "").strip())
        self.assertEqual(len(pre_037), 1491)
        self.assertEqual(pre_037_populated, 1361)
        self.assertEqual(len(pre_037) - pre_037_populated, 130)
        self.assertAlmostEqual(pre_037_populated / len(pre_037), 1361 / 1491, places=5)

    def test_pos_formatting_regression_and_table_escaping(self):
        from tools.report_us_ipa_backfill import format_pos  # type: ignore

        cases = {
            "n": "n",
            "v": "v",
            "adj": "adj",
            "adv": "adv",
            "n/v": "n/v",
            "adj/n": "adj/n",
            "n|v": "n\\|v",
        }
        for token, expected in cases.items():
            result = format_pos(token)
            self.assertEqual(result, expected, f"Failed POS formatting for {token!r}")
            self.assertNotIn("a, d, j", result)
            self.assertNotIn("a, d, v", result)
            self.assertNotIn("n, /, v", result)

        list_cases = {
            ("n", "v"): "n, v",
            ("adj", "n"): "adj, n",
        }
        for tokens, expected in list_cases.items():
            self.assertEqual(format_pos(list(tokens)), expected)

    def test_ci_registers_this_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_ipa_backfill_v29587.py'", workflow)


if __name__ == "__main__":
    unittest.main()
