"""Regression suite for the IPA-012 exact-headword Cambridge US IPA application."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "balance-sheet-n": {
        "word": "balance sheet",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈbæl.ə ns ˌʃiːt/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/balance-sheet",
        "letter": "B"
    },
    "employment-agency-n": {
        "word": "employment agency",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/ɪmˈplɔɪ.mənt ˌeɪ.dʒ ə n.si/",
        "url": "https://dictionary.cambridge.org/us/pronunciation/english/employment-agency",
        "letter": "E"
    },
    "job-description-n": {
        "word": "job description",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/ˈdʒɑːb dɪˌskrɪp.ʃ ə n/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/job-description",
        "letter": "J"
    },
    "loading-bay-n": {
        "word": "loading bay",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/ˈloʊdɪŋ ˌbeɪ/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/loading-bay",
        "letter": "L"
    },
    "service-charge-n": {
        "word": "service charge",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈsɝː.vɪs ˌtʃɑːrdʒ/",
        "url": "https://dictionary.cambridge.org/us/pronunciation/english/service-charge",
        "letter": "S"
    },
    "working-capital-n": {
        "word": "working capital",
        "pos": "n",
        "cefr": "C1",
        "ipa": "/ˈwɝː.kɪŋ ˌkæp.ɪ.t̬ə l/",
        "url": "https://dictionary.cambridge.org/pronunciation/english/working-capital",
        "letter": "W"
    }
}
LEDGER_PATH = "patches/v2.95.98/batch-003-us-ipa-application.json"
REPORT_PATH = "docs/reports/US_IPA_REVIEW_BATCH_012_v2.95.98.md"


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29598Ipa012Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger = read_json(LEDGER_PATH)
        cls.canonical = {}
        cls.shard_bytes = {}
        for entry in cls.manifest["letters"]:
            path = entry["file"].removeprefix("./")
            raw = (ROOT / path).read_bytes()
            payload = json.loads(raw.decode("utf-8"))
            cls.shard_bytes[path] = raw
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

    def test_current_inventory_and_guarded_ledger_metadata(self):
        package = read_json("package.json")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertGreaterEqual(tuple(int(part) for part in self.manifest["version"].split(".")), (2, 96, 0))
        self.assertEqual(self.manifest["totalWords"], 1573)
        populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in self.canonical.values())
        self.assertEqual((len(self.canonical), populated, len(self.canonical) - populated), (1573, 1443, 130))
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
        pre_037 = {rid: row for rid, row in self.canonical.items() if rid not in later_ids}
        pre_037_populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in pre_037.values())
        self.assertEqual((len(pre_037), pre_037_populated, len(pre_037) - pre_037_populated), (1491, 1361, 130))
        self.assertEqual(self.ledger["batch"], "IPA-012")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(self.ledger["count"], 6)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.ledger["precondition"], {"path": "/phonetic/us", "oldValue": ""})
        self.assertEqual(set(self.ledger["changedShardFiles"]), {
            "data/vocabulary/B.json", "data/vocabulary/E.json", "data/vocabulary/J.json",
            "data/vocabulary/L.json", "data/vocabulary/S.json", "data/vocabulary/W.json",
        })

    def test_exact_identity_pos_cefr_and_source_ipa_match(self):
        operations = {row["id"]: row for row in self.ledger["operations"]}
        sources = {row["id"]: row for row in self.ledger["sourceEvidence"]}
        guards = {row["id"]: row for row in self.ledger["identityGuard"]}
        self.assertEqual(set(operations), set(EXPECTED))
        self.assertEqual(set(sources), set(EXPECTED))
        self.assertEqual(set(guards), set(EXPECTED))
        for record_id, expected in EXPECTED.items():
            with self.subTest(record=record_id):
                row = self.canonical[record_id]
                self.assertEqual(row["word"], expected["word"])
                self.assertEqual(len(row["senses"]), 1)
                self.assertEqual(row["senses"][0]["pos"], expected["pos"])
                self.assertEqual(row["cefr_level"], expected["cefr"])
                self.assertEqual(row["senses"][0]["cefr_level"], expected["cefr"])
                self.assertEqual(row["phonetic"]["us"], expected["ipa"])
                self.assertIsInstance(row.get("examples"), list)
                self.assertIsInstance(row.get("collocations"), list)
                self.assertEqual(guards[record_id], {
                    "id": record_id, "word": expected["word"], "pos": expected["pos"], "cefr": expected["cefr"]
                })
                self.assertEqual(operations[record_id], {
                    "id": record_id, "path": "/phonetic/us", "expect": {"old": ""}, "new": expected["ipa"]
                })
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], expected["url"])
                self.assertEqual(source["pronunciationUrl"], expected["url"])
                self.assertEqual(source["sourceIpaRaw"], expected["ipa"])
                self.assertEqual(source["appliedIpa"], expected["ipa"])
                self.assertEqual(source["source"], "Cambridge Dictionary — exact-headword US pronunciation")
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_v2.95.98_exact_compound_headword")

    def test_shard_integrity_and_invariants_are_reconciled(self):
        for record_id, expected in EXPECTED.items():
            path = f"data/vocabulary/{expected['letter']}.json"
            raw = self.shard_bytes[path]
            blob_sha = hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + bytes([0]) + raw).hexdigest()
            self.assertEqual(self.manifest["integrity"]["./" + path], blob_sha)
        checks = self.ledger["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1441)
        self.assertEqual(checks["phoneticUsValuesChanged"], 6)
        for field in (
            "canonicalIdsChanged", "headwordsChanged", "sensesChanged", "definitionsChanged",
            "meaningsViChanged", "examplesChanged", "collocationsChanged", "topicsChanged",
            "relationshipsChanged", "assessmentIdsChanged", "answerKeysChanged", "scoringChanged",
            "mockEligibilityChanged",
        ):
            self.assertEqual(checks[field], 0, field)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])

    def test_report_backlog_and_ci_register_the_batch(self):
        report = (ROOT / REPORT_PATH).read_text(encoding="utf-8")
        for record_id, expected in EXPECTED.items():
            self.assertIn(record_id, report)
            self.assertIn(expected["ipa"], report)
            self.assertIn(expected["url"], report)
        backlog = (ROOT / "docs/reports/MISSING_US_IPA_BACKLOG_SUMMARY_v2.95.98.md").read_text(encoding="utf-8")
        self.assertIn("90.98%", backlog)
        self.assertIn("107** multi-word open/hyphenated compounds", backlog)
        self.assertIn("**130** unique IDs", backlog)
        sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        self.assertRegex(sw, r"(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)")
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29598_ipa012.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
