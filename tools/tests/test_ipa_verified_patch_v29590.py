"""Guard historical Batch 031 source evidence and its v2.95.95 guarded application."""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PATCH_PATH = "patches/v2.95.90/batch-003-us-ipa-verified.json"
EXPECTED = {
    "procure-v": ("procure", "v", "/prəˈkjʊr/"),
    "bookkeeping-n": ("bookkeeping", "n", "/ˈbʊkˌkiː.pɪŋ/"),
    "replenish-v": ("replenish", "v", "/rɪˈplen.ɪʃ/"),
    "liquidity-n": ("liquidity", "n", "/lɪˈkwɪd.ə.t̬i/"),
    "ergonomic-adj": ("ergonomic", "adj", "/ˌɝː.ɡəˈnɑː.mɪk/"),
    "waybill-n": ("waybill", "n", "/ˈweɪ.bɪl/"),
    "no-show-n": ("no-show", "n", "/ˌnoʊˈʃoʊ/"),
    "telecommuting-n": ("telecommuting", "n", "/ˈtel.ə.kə.mjuː.t̬ɪŋ/"),
    "demurrage-n": ("demurrage", "n", "/dɪˈmɝː.ɪdʒ/"),
    "headhunter-n": ("headhunter", "n", "/ˈhedˌhʌn.t̬ɚ/"),
    "attrition-n": ("attrition", "n", "/əˈtrɪʃ.ən/"),
    "lockout-n": ("lockout", "n", "/ˈlɑːk.aʊt/"),
    "stevedore-n": ("stevedore", "n", "/ˈstiː.və.dɔːr/"),
    "eyewash-n": ("eyewash", "n", "/ˈaɪ.wɑːʃ/"),
}


def read_json(relative_path: str):
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


class VerifiedUsIpaPatchV29590Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.patch = read_json(PATCH_PATH)
        cls.application = read_json("patches/v2.95.95/batch-001-us-ipa-application.json")
        cls.canonical = {}
        for entry in cls.manifest["letters"]:
            payload = read_json(entry["file"].removeprefix("./"))
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

    def test_patch_lineage_and_controlled_scope(self):
        self.assertEqual(self.patch["batchId"], "v2.95.90-us-ipa-003")
        self.assertEqual(self.patch["baseDataVersion"], "2.95.90")
        self.assertEqual(self.patch["targetDataVersion"], "2.95.91")
        self.assertEqual(self.patch["batch"], "031")
        self.assertEqual(self.patch["count"], 14)
        self.assertEqual(self.patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.patch["applicationStatus"], "source_verified_pending_guarded_application")
        package = read_json("package.json")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertGreaterEqual(tuple(int(part) for part in self.manifest["version"].split(".")), (2, 95, 99))

    def test_patch_records_match_the_exact_verified_inventory(self):
        actual = {
            row["id"]: (row["word"], row["pos"], row["phonetic"]["us"])
            for row in self.patch["records"]
        }
        self.assertEqual(actual, EXPECTED)
        self.assertEqual(len(self.patch["records"]), 14)
        self.assertEqual(len({row["id"] for row in self.patch["records"]}), 14)

    def test_every_operation_is_guarded_to_the_us_ipa_field_only(self):
        operations = self.patch["operations"]
        self.assertEqual(len(operations), 14)
        self.assertEqual({op["id"] for op in operations}, set(EXPECTED))
        for op in operations:
            with self.subTest(record=op["id"]):
                self.assertEqual(op["path"], "/phonetic/us")
                self.assertEqual(op["expect"], {"old": ""})
                self.assertEqual(op["new"], EXPECTED[op["id"]][2])

    def test_sources_are_exact_cambridge_pronunciation_pages(self):
        evidence = {row["id"]: row for row in self.patch["sourceEvidence"]}
        self.assertEqual(set(evidence), set(EXPECTED))
        for rid, (word, pos, ipa) in EXPECTED.items():
            with self.subTest(record=rid):
                row = evidence[rid]
                self.assertEqual(row["word"], word)
                self.assertEqual(row["pos"], pos)
                self.assertEqual(row["ipa"], ipa)
                self.assertEqual(row["source"], "Cambridge Dictionary — US pronunciation")
                self.assertEqual(
                    row["sourceUrl"],
                    f"https://dictionary.cambridge.org/pronunciation/english/{word}",
                )

    def test_canonical_ids_words_and_pos_match_and_guarded_ipa_is_applied(self):
        for rid, (word, pos, ipa) in EXPECTED.items():
            with self.subTest(record=rid):
                self.assertIn(rid, self.canonical)
                record = self.canonical[rid]
                self.assertEqual(record["word"], word)
                self.assertIn(pos, {sense["pos"] for sense in record["senses"]})
                self.assertEqual((record.get("phonetic") or {}).get("us", ""), ipa)

    def test_guarded_application_artifact_matches_all_14_source_verified_operations(self):
        application = self.application
        self.assertEqual(application["applicationStatus"], "applied_guarded")
        self.assertEqual(application["baseDataVersion"], "2.95.94")
        self.assertEqual(application["targetDataVersion"], "2.95.95")
        self.assertEqual(application["count"], 14)
        self.assertEqual(application["allowedPaths"], ["/phonetic/us"])
        operations = application["operations"]
        self.assertEqual(len(operations), 14)
        self.assertEqual({op["id"] for op in operations}, set(EXPECTED))
        for op in operations:
            with self.subTest(record=op["id"]):
                self.assertEqual(op["path"], "/phonetic/us")
                self.assertEqual(op["expect"], {"old": ""})
                self.assertEqual(op["new"], EXPECTED[op["id"]][2])
                self.assertEqual(self.canonical[op["id"]]["phonetic"]["us"], op["new"])

    def test_ci_registers_this_verification_guard(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_verified_patch_v29590.py", workflow)


if __name__ == "__main__":
    unittest.main()
