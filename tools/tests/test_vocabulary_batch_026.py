"""Structural, IPA, provenance, and Word Family regression tests for Batch 026 (v2.95.72)."""
from __future__ import annotations
import importlib.util
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from cmudict_ipa import arpabet_to_ipa

wf_spec = importlib.util.spec_from_file_location("wf_audit", ROOT / "tools/audit-word-family-graph.py")
wf_mod = importlib.util.module_from_spec(wf_spec)
assert wf_spec.loader is not None
wf_spec.loader.exec_module(wf_mod)


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


class VocabularyBatch026Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.pkg = read_json("package.json")
        cls.batch = read_json("data/vocabulary/batch-026.json")
        cls.batch_028 = read_json("data/vocabulary/batch-028.json")
        cls.batch_029 = read_json("data/vocabulary/batch-029.json")
        cls.batch_031 = read_json("data/vocabulary/batch-031.json")
        cls.batch_032 = read_json("data/vocabulary/batch-032.json")
        cls.batch_033 = read_json("data/vocabulary/batch-033.json")
        cls.batch_034 = read_json("data/vocabulary/batch-034.json")
        cls.batch_035 = read_json("data/vocabulary/batch-035.json")
        cls.batch_036 = read_json("data/vocabulary/batch-036.json")
        cls.batch_037 = read_json("data/vocabulary/batch-037.json")
        cls.batch_038 = read_json("data/vocabulary/batch-038.json")
        cls.batch_039 = read_json("data/vocabulary/batch-039.json")
        cls.batch_040 = read_json("data/vocabulary/batch-040.json")
        cls.remediation_049 = read_json("patches/v2.96.0/batch-001-editorial-quality-remediation.json")
        cls.cmu_ledger = read_json("tools/vocabulary-batch-026-cmudict-v2.95.72.json")
        cls.patch = read_json("patches/v2.95.72/batch-001-word-family-expansion.json")
        cls.patch_027 = read_json("patches/v2.95.73/batch-001-word-family-reciprocity.json")
        cls.v72_audit = read_json("docs/reports/WORD_FAMILY_GRAPH_AUDIT_v2.95.72.json")
        cls.records = {}
        cls.by_word = {}
        for item in cls.manifest["letters"]:
            data = read_json(item["file"].removeprefix("./"))
            for row in data["words"]:
                cls.records[row["id"]] = row
                cls.by_word[row["word"].casefold()] = row

    def test_batch_metadata_and_release_delta(self):
        self.assertEqual(self.batch["batch"], "026")
        self.assertEqual(self.batch["version"], "2.95.72")
        self.assertEqual(self.batch["count"], 40)
        self.assertEqual(len(self.batch["words"]), 40)
        self.assertEqual(self.patch["batch"], "026")
        self.assertEqual(self.patch["baseDataVersion"], "2.95.71")
        self.assertEqual(self.patch["targetDataVersion"], "2.95.72")
        self.assertEqual(self.manifest["version"], self.pkg["version"])
        version = self.manifest["version"]
        for marker_rel in ("index.html", "assets/js/core/state.js", "sw.js", "docs/versions/CURRENT_VERSION.md"):
            self.assertIn(version, (ROOT / marker_rel).read_text(encoding="utf-8"), marker_rel)
        self.assertEqual(self.manifest["totalWords"], 1573)
        self.assertEqual(self.manifest["previousReleaseTotalWords"], 1491)
        batch_ids = [w["id"] for w in self.batch["words"]]
        current_addition_ids = (
            [w["id"] for w in self.batch_037["words"]]
            + [w["id"] for w in self.batch_038["words"]]
            + [w["id"] for w in self.batch_039["words"]]
            + [w["id"] for w in self.batch_040["words"]]
        )
        self.assertEqual(self.manifest["releaseAdditionIds"], current_addition_ids)
        self.assertEqual(self.patch["count"], 40)
        self.assertEqual([r["id"] for r in self.patch["records"]], batch_ids)
        profile_1141 = next(p for p in self.manifest["releaseRepairProfiles"] if p["previousTotalWords"] == 1141)
        expected_profile_ids = (
            batch_ids
            + [w["id"] for w in self.batch_028["words"]]
            + [w["id"] for w in self.batch_029["words"]]
            + [w["id"] for w in self.batch_031["words"]]
            + [w["id"] for w in self.batch_032["words"]]
            + [w["id"] for w in self.batch_033["words"]]
            + [w["id"] for w in self.batch_034["words"]]
            + [w["id"] for w in self.batch_035["words"]]
            + [w["id"] for w in self.batch_036["words"]]
            + current_addition_ids
        )
        self.assertEqual(profile_1141["releaseAdditionIds"], expected_profile_ids)

    def test_every_batch_record_matches_canonical_inventory_and_schema(self):
        remediated_defs = {
            op["id"]: op["new"]
            for op in self.remediation_049.get("operations", [])
            if op.get("path") == "/senses/0/definition_en"
        }
        for entry in self.batch["words"]:
            rid = entry["id"]
            self.assertIn(rid, self.records)
            canonical = self.records[rid]
            if rid in remediated_defs:
                expected = json.loads(json.dumps(entry))
                expected["senses"][0]["definition_en"] = remediated_defs[rid]
                self.assertEqual(canonical, expected)
            else:
                self.assertEqual(canonical, entry)
            self.assertEqual(canonical["cefr_level"], canonical["senses"][0]["cefr_level"])
            self.assertFalse(canonical["senses"][0]["definition_en"].casefold().startswith(canonical["word"].casefold()))
            self.assertGreaterEqual(len(canonical["collocations"]), 3, rid)
            self.assertGreaterEqual(len(canonical["examples"][0]["en"].split()), 5, rid)
            self.assertIsNone(canonical["verb_forms"])
            self.assertTrue(canonical["word_family"])

    def test_cmudict_ipa_provenance_matches_every_record(self):
        self.assertEqual(self.batch["ipaSummary"]["populated"], 40)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 0)
        self.assertEqual(self.cmu_ledger["recordCount"], 40)
        ledger_by_id = {row["id"]: row for row in self.cmu_ledger["records"]}
        self.assertEqual(set(ledger_by_id), {w["id"] for w in self.batch["words"]})
        for rid, row in ledger_by_id.items():
            computed = arpabet_to_ipa(row["arpabet"])
            self.assertEqual(computed, row["phoneticUs"], rid)
            self.assertEqual(self.records[rid]["phonetic"]["us"], computed, rid)

    def _reconstruct_v29572_audit(self):
        from glossary_test_helpers import reverse_batch_027_word_family
        documents = {
            (ROOT / item["file"].removeprefix("./")).resolve(): read_json(item["file"].removeprefix("./"))
            for item in self.manifest["letters"]
        }
        later_ids = {row["id"] for row in read_json("data/vocabulary/batch-028.json")["words"]}
        later_ids.update(row["id"] for row in read_json("data/vocabulary/batch-029.json")["words"])
        later_ids.update(row["id"] for row in read_json("data/vocabulary/batch-031.json")["words"])
        later_ids.update(row["id"] for row in self.batch_032["words"])
        later_ids.update(row["id"] for row in self.batch_033["words"])
        later_ids.update(row["id"] for row in self.batch_034["words"])
        later_ids.update(row["id"] for row in self.batch_035["words"])
        later_ids.update(row["id"] for row in self.batch_036["words"])
        later_ids.update(row["id"] for row in self.batch_037["words"])
        later_ids.update(row["id"] for row in self.batch_038["words"])
        later_ids.update(row["id"] for row in self.batch_039["words"])
        later_ids.update(row["id"] for row in self.batch_040["words"])
        remediation_ops = {
            (op["id"], op["path"]): op["expect"]["old"]
            for op in self.remediation_049.get("operations", [])
        }
        for document in documents.values():
            document["words"] = [row for row in document["words"] if row["id"] not in later_ids]
            for row in document["words"]:
                if (row["id"], "/word_family/1/pos") in remediation_ops:
                    row["word_family"][1]["pos"] = remediation_ops[(row["id"], "/word_family/1/pos")]
                if (row["id"], "/senses/0/definition_en") in remediation_ops:
                    row["senses"][0]["definition_en"] = remediation_ops[(row["id"], "/senses/0/definition_en")]
        restored = reverse_batch_027_word_family(documents, ROOT)
        self.assertEqual(len(restored), 12)
        return wf_mod.audit_data([(path.name, doc) for path, doc in documents.items()])

    def test_word_family_graph_improvement_and_zero_new_mismatches(self):
        report = self._reconstruct_v29572_audit()
        self.assertEqual(report["headwords"], 1181)
        self.assertEqual(report["headwords_with_family"], 322)
        self.assertEqual(report["link_count"], 420)
        self.assertEqual(len(report["missing_targets"]), 50)
        self.assertEqual(len(report["pos_mismatches"]), 1)
        self.assertEqual(len(report["meaning_mismatches"]), 72)
        self.assertEqual(len(report["nonreciprocal_links"]), 10)
        self.assertEqual(len(report["duplicate_links"]), 0)
        self.assertEqual(len(report["duplicate_headwords"]), 0)
        self.assertEqual(len(report["malformed"]), 0)
        if "self_references" in report:
            removed_pairs = {(item["owner"], item["target"]) for item in self.patch_027["removedSelfLinks"]}
            reconstructed_self = {(item["source"], item["target"]) for item in report["self_references"]}
            self.assertEqual(len(report["self_references"]), len(self.patch_027["removedSelfLinks"]))
            self.assertEqual(reconstructed_self, removed_pairs)
        for excluded in ("convention", "purchaser", "employ"):
            self.assertNotIn(excluded, self.by_word)

    def test_reconstructed_graph_matches_historical_v2_95_72_audit_json(self):
        report = self._reconstruct_v29572_audit()
        self.assertEqual(self.v72_audit["version"], "2.95.72")
        for key in (
            "headwords",
            "duplicate_headwords",
            "link_count",
            "headwords_with_family",
            "missing_targets",
            "pos_mismatches",
            "meaning_mismatches",
            "nonreciprocal_links",
            "duplicate_links",
            "malformed",
        ):
            self.assertEqual(report[key], self.v72_audit[key], f"Mismatch in historical .72 field {key}")

    def test_ci_registers_this_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_026.py'", workflow)


if __name__ == "__main__":
    unittest.main()
