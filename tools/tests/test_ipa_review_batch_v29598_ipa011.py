"""Regression suite for the IPA-011 exact-headword Cambridge US IPA application."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = {
    "direct-deposit-n": ("direct deposit", "n", "B2", "/ˌdɪ.rekt dɪˈpɑː.zɪt/", "https://dictionary.cambridge.org/us/pronunciation/english/direct-deposit", "D"),
    "exit-interview-n": ("exit interview", "n", "B2", "/ˈeɡ.zɪt ˌɪn.t̬ɚ.vjuː/", "https://dictionary.cambridge.org/pronunciation/english/exit-interview", "E"),
    "expense-account-n": ("expense account", "n", "B1", "/ɪkˈspens əˌkaʊnt/", "https://dictionary.cambridge.org/pronunciation/english/expense-account", "E"),
    "fire-drill-n": ("fire drill", "n", "B1", "/ˈfaɪr ˌdrɪl/", "https://dictionary.cambridge.org/us/pronunciation/english/fire-drill", "F"),
    "focus-group-n": ("focus group", "n", "B2", "/ˈfoʊ.kəs ˌɡruːp/", "https://dictionary.cambridge.org/pronunciation/english/focus-group", "F"),
    "market-share-n": ("market share", "n", "B2", "/ˈmɑːr.kɪt ˌʃer/", "https://dictionary.cambridge.org/pronunciation/english/market-share", "M"),
    "maternity-leave-n": ("maternity leave", "n", "B1", "/məˈtɝː.nə.t̬i ˌliːv/", "https://dictionary.cambridge.org/us/pronunciation/english/maternity-leave", "M"),
    "pay-raise-n": ("pay raise", "n", "B1", "/ˈpeɪ ˌreɪz/", "https://dictionary.cambridge.org/us/pronunciation/english/pay-raise", "P"),
    "petty-cash-n": ("petty cash", "n", "B2", "/ˌpet̬.i ˈkæʃ/", "https://dictionary.cambridge.org/pronunciation/english/petty-cash", "P"),
    "power-outage-n": ("power outage", "n", "B2", "/ˈpaʊ.ɚ ˌaʊ.t̬ɪdʒ/", "https://dictionary.cambridge.org/us/pronunciation/english/power-outage", "P"),
    "sick-leave-n": ("sick leave", "n", "B1", "/ˈsɪk ˌliːv/", "https://dictionary.cambridge.org/pronunciation/english/sick-leave", "S"),
    "smoke-detector-n": ("smoke detector", "n", "B1", "/ˈsmoʊk dɪˌtek.tɚ/", "https://dictionary.cambridge.org/pronunciation/english/smoke-detector", "S"),
    "time-zone-n": ("time zone", "n", "A2", "/ˈtaɪm ˌzoʊn/", "https://dictionary.cambridge.org/pronunciation/english/time-zone", "T"),
    "work-permit-n": ("work permit", "n", "B1", "/ˈwɝːk pɚˌmɪt/", "https://dictionary.cambridge.org/pronunciation/english/work-permit", "W"),
}
LEDGER_PATH = "patches/v2.95.98/batch-002-us-ipa-application.json"
REPORT_PATH = "docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md"


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29598Ipa011Tests(unittest.TestCase):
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
        self.assertEqual(self.ledger["batch"], "IPA-011")
        self.assertEqual(self.ledger["baseDataVersion"], "2.95.98")
        self.assertEqual(self.ledger["targetDataVersion"], "2.95.98")
        self.assertEqual(self.ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(self.ledger["count"], 14)
        self.assertEqual(self.ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(self.ledger["precondition"], {"path": "/phonetic/us", "oldValue": ""})
        self.assertEqual(set(self.ledger["changedShardFiles"]), {
            "data/vocabulary/D.json", "data/vocabulary/E.json", "data/vocabulary/F.json",
            "data/vocabulary/M.json", "data/vocabulary/P.json", "data/vocabulary/S.json",
            "data/vocabulary/T.json", "data/vocabulary/W.json",
        })

    def test_exact_identity_pos_cefr_and_source_ipa_match(self):
        operations = {row["id"]: row for row in self.ledger["operations"]}
        sources = {row["id"]: row for row in self.ledger["sourceEvidence"]}
        guards = {row["id"]: row for row in self.ledger["identityGuard"]}
        self.assertEqual(set(operations), set(EXPECTED))
        self.assertEqual(set(sources), set(EXPECTED))
        self.assertEqual(set(guards), set(EXPECTED))
        for record_id, (word, pos, cefr, ipa, url, _letter) in EXPECTED.items():
            with self.subTest(record=record_id):
                row = self.canonical[record_id]
                self.assertEqual(row["word"], word)
                self.assertEqual(len(row["senses"]), 1)
                self.assertEqual(row["senses"][0]["pos"], pos)
                self.assertEqual(row["cefr_level"], cefr)
                self.assertEqual(row["senses"][0]["cefr_level"], cefr)
                self.assertEqual(row["phonetic"]["us"], ipa)
                self.assertIsInstance(row.get("examples"), list)
                self.assertIsInstance(row.get("collocations"), list)
                self.assertEqual(guards[record_id], {"id": record_id, "word": word, "pos": pos, "cefr": cefr})
                self.assertEqual(operations[record_id], {
                    "id": record_id, "path": "/phonetic/us", "expect": {"old": ""}, "new": ipa
                })
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], url)
                self.assertEqual(source["pronunciationUrl"], url)
                self.assertEqual(source["sourceIpaRaw"], ipa)
                self.assertEqual(source["appliedIpa"], ipa)
                self.assertEqual(source["source"], "Cambridge Dictionary — exact-headword US pronunciation")
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_v2.95.98_exact_compound_headword")

    def test_only_eight_expected_shard_blobs_have_updated_manifest_fingerprints(self):
        updated_paths = {
            "data/vocabulary/D.json", "data/vocabulary/E.json", "data/vocabulary/F.json",
            "data/vocabulary/M.json", "data/vocabulary/P.json", "data/vocabulary/S.json",
            "data/vocabulary/T.json", "data/vocabulary/W.json",
        }
        changed = set(self.ledger["changedShardFiles"])
        self.assertEqual(changed, updated_paths)
        integrity = self.manifest["integrity"]
        for path in updated_paths:
            raw = self.shard_bytes[path]
            expected_blob_sha = hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()
            self.assertEqual(integrity["./" + path], expected_blob_sha, path)
        checks = self.ledger["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1441)
        self.assertEqual(checks["phoneticUsValuesChanged"], 14)
        for field in (
            "canonicalIdsChanged", "headwordsChanged", "sensesChanged",
            "definitionsChanged", "meaningsViChanged", "examplesChanged",
            "collocationsChanged", "topicsChanged", "relationshipsChanged",
            "assessmentIdsChanged", "answerKeysChanged", "scoringChanged",
            "mockEligibilityChanged",
        ):
            self.assertEqual(checks[field], 0, field)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])

    def test_report_and_ci_register_exact_ipa011_review(self):
        report = (ROOT / REPORT_PATH).read_text(encoding="utf-8")
        for record_id, (word, _pos, _cefr, ipa, url, _letter) in EXPECTED.items():
            self.assertIn(record_id, report)
            self.assertIn(word, report)
            self.assertIn(ipa, report)
            self.assertIn(url, report)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29598_ipa011.py", workflow)
        self.assertRegex((ROOT / "sw.js").read_text(encoding="utf-8"), r"(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)")


if __name__ == "__main__":
    unittest.main(verbosity=2)
