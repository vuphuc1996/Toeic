"""Regression suite for IPA-013 reconciliation and IPA-014 exact-headword Cambridge US IPA application."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

IPA013_EXPECTED = {
    "capital-expenditure-n": {
        "word": "capital expenditure",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˌkæp.ə.t̬əl ɪkˈspen.də.tʃɚ/",
        "url": "https://dictionary.cambridge.org/dictionary/english/capital-expenditure",
        "letter": "C",
    },
    "code-of-conduct-n": {
        "word": "code of conduct",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˌkoʊd əv ˈkɑːn.dʌkt/",
        "url": "https://dictionary.cambridge.org/dictionary/english/code-of-conduct",
        "letter": "C",
    },
    "excess-baggage-n": {
        "word": "excess baggage",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/ɪkˌses ˈbæɡ.ɪdʒ/",
        "url": "https://dictionary.cambridge.org/dictionary/english/excess-baggage",
        "letter": "E",
    },
    "lost-and-found-n": {
        "word": "lost and found",
        "pos": "n",
        "cefr": "A2",
        "ipa": "/ˌlɑːst.ənˈfaʊnd/",
        "url": "https://dictionary.cambridge.org/dictionary/english/lost-and-found",
        "letter": "L",
    },
    "parental-leave-n": {
        "word": "parental leave",
        "pos": "n",
        "cefr": "B1",
        "ipa": "/pəˌren.təl ˈliːv/",
        "url": "https://dictionary.cambridge.org/dictionary/english/parental-leave",
        "letter": "P",
    },
    "point-of-sale-n": {
        "word": "point of sale",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˌpɔɪnt əv ˈseɪl/",
        "url": "https://dictionary.cambridge.org/dictionary/english/point-of-sale",
        "letter": "P",
    },
}

IPA013_UNRESOLVED = {
    "cold-call-n",
    "job-fair-n",
    "packing-list-n",
    "security-deposit-n",
}

IPA014_EXPECTED = {
    "administrative-leave-n": {
        "word": "administrative leave",
        "pos": "n",
        "cefr": "C1",
        "ipa": "/ədˌmɪn.ə.streɪ.t̬ɪv ˈliːv/",
        "url": "https://dictionary.cambridge.org/dictionary/english/administrative-leave",
        "letter": "A",
    },
    "air-duct-n": {
        "word": "air duct",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈer ˌdʌkt/",
        "url": "https://dictionary.cambridge.org/dictionary/english/air-duct",
        "letter": "A",
    },
    "boiler-room-n": {
        "word": "boiler room",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/ˈbɔɪ.lɚ ˌruːm/",
        "url": "https://dictionary.cambridge.org/dictionary/english/boiler-room",
        "letter": "B",
    },
    "career-break-n": {
        "word": "career break",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/kəˈrɪr ˌbreɪk/",
        "url": "https://dictionary.cambridge.org/dictionary/english/career-break",
        "letter": "C",
    },
    "fulfillment-center-n": {
        "word": "fulfillment center",
        "pos": "n",
        "cefr": "B2",
        "ipa": "/fʊlˈfɪl.mənt ˌsen.t̬ɚ/",
        "url": "https://dictionary.cambridge.org/dictionary/english/fulfillment-center",
        "letter": "F",
    },
    "key-performance-indicator-n": {
        "word": "key performance indicator",
        "pos": "n",
        "cefr": "C1",
        "ipa": "/ˌkiː pɚˈfɔːr.məns ˌɪn.də.keɪ.t̬ɚ/",
        "url": "https://dictionary.cambridge.org/dictionary/english/key-performance-indicator",
        "letter": "K",
    },
    "non-disclosure-agreement-n": {
        "word": "non-disclosure agreement",
        "pos": "n",
        "cefr": "C1",
        "ipa": "/ˌnɑːn.dɪˈskloʊ.ʒɚ əˌɡriː.mənt/",
        "url": "https://dictionary.cambridge.org/dictionary/english/non-disclosure-agreement",
        "letter": "N",
    },
}


def read_json(path: str):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class UsIpaReviewBatchV29598Ipa013Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.ledger13 = read_json("patches/v2.95.98/batch-004-us-ipa-application.json")
        cls.ledger14 = read_json("patches/v2.95.98/batch-005-us-ipa-application.json")
        cls.canonical = {}
        cls.shard_bytes = {}
        for entry in cls.manifest["letters"]:
            path = entry["file"].removeprefix("./")
            raw = (ROOT / path).read_bytes()
            payload = json.loads(raw.decode("utf-8"))
            cls.shard_bytes[path] = raw
            for record in payload["words"]:
                cls.canonical[record["id"]] = record

    def _assert_batch_matches(self, ledger, expected_map, batch_name):
        self.assertEqual(ledger["batch"], batch_name)
        self.assertEqual(ledger["applicationStatus"], "applied_guarded")
        self.assertEqual(ledger["count"], len(expected_map))
        self.assertEqual(ledger["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(ledger["precondition"], {"path": "/phonetic/us", "oldValue": ""})

        operations = {row["id"]: row for row in ledger["operations"]}
        sources = {row["id"]: row for row in ledger["sourceEvidence"]}
        guards = {row["id"]: row for row in ledger["identityGuard"]}
        self.assertEqual(set(operations), set(expected_map))
        self.assertEqual(set(sources), set(expected_map))
        self.assertEqual(set(guards), set(expected_map))

        for record_id, expected in expected_map.items():
            with self.subTest(batch=batch_name, record=record_id):
                row = self.canonical[record_id]
                self.assertEqual(row["word"], expected["word"])
                self.assertEqual(len(row["senses"]), 1)
                self.assertEqual(row["senses"][0]["pos"], expected["pos"])
                self.assertEqual(row["cefr_level"], expected["cefr"])
                self.assertEqual(row["senses"][0]["cefr_level"], expected["cefr"])
                self.assertEqual((row.get("phonetic") or {}).get("us", ""), expected["ipa"])
                self.assertEqual(guards[record_id], {
                    "id": record_id, "word": expected["word"], "pos": expected["pos"], "cefr": expected["cefr"]
                })
                self.assertEqual(operations[record_id], {
                    "id": record_id, "path": "/phonetic/us", "expect": {"old": ""}, "new": expected["ipa"]
                })
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], expected["url"])
                self.assertEqual(source["appliedIpa"], expected["ipa"])
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_v2.95.98_exact_compound_headword")

    def test_ipa013_and_ipa014_applied_records_reconcile_with_shards(self):
        self._assert_batch_matches(self.ledger13, IPA013_EXPECTED, "IPA-013")
        self._assert_batch_matches(self.ledger14, IPA014_EXPECTED, "IPA-014")

    def test_ipa013_unresolved_items_remain_blank_and_documented(self):
        unresolved = {row["id"]: row for row in self.ledger13["unresolvedItems"]}
        self.assertEqual(set(unresolved), IPA013_UNRESOLVED)
        for rid in IPA013_UNRESOLVED:
            self.assertEqual(unresolved[rid]["status"], "reviewed_unresolved")
            self.assertEqual((self.canonical[rid].get("phonetic") or {}).get("us", ""), "")

    def test_shard_integrity_hashes_match_manifest(self):
        for entry in self.manifest["letters"]:
            path = entry["file"].removeprefix("./")
            raw = self.shard_bytes[path]
            blob_sha = hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + bytes([0]) + raw).hexdigest()
            self.assertEqual(self.manifest["integrity"]["./" + path], blob_sha)

    def test_ipa_balance_reconciles_to_canonical_shards(self):
        populated = sum(bool((row.get("phonetic") or {}).get("us", "").strip()) for row in self.canonical.values())
        missing = len(self.canonical) - populated
        self.assertEqual(populated + missing, self.manifest["totalWords"])
        self.assertGreaterEqual(populated, 1311)

    def test_reports_and_ci_registration(self):
        report13 = (ROOT / "docs/reports/US_IPA_REVIEW_BATCH_013_v2.95.98.md").read_text(encoding="utf-8")
        report14 = (ROOT / "docs/reports/US_IPA_REVIEW_BATCH_014_v2.95.98.md").read_text(encoding="utf-8")
        for rid, expected in IPA013_EXPECTED.items():
            self.assertIn(rid, report13)
            self.assertIn(expected["ipa"], report13)
        for rid in IPA013_UNRESOLVED:
            self.assertIn(rid, report13)
            self.assertIn("reviewed_unresolved", report13)
        for rid, expected in IPA014_EXPECTED.items():
            self.assertIn(rid, report14)
            self.assertIn(expected["ipa"], report14)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_review_batch_v29598_ipa013.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
