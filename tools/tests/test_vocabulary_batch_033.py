"""Regression checks for source-evidenced TOEIC vocabulary expansion Batch 033."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))

def current_release_addition_ids():
    return [
        row["id"]
        for batch_number in ("037", "038", "039", "040")
        for row in read_json(f"data/vocabulary/batch-{batch_number}.json")["words"]
    ]


def canonical_cefr_distribution(records):
    counts = {}
    for row in records.values():
        level = row.get("cefr_level") or "<missing>"
        counts[level] = counts.get(level, 0) + 1
    return dict(sorted(counts.items()))



class VocabularyBatch033Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-033.json")
        cls.batch34 = read_json("data/vocabulary/batch-034.json")
        cls.batch35 = read_json("data/vocabulary/batch-035.json")
        cls.batch36 = read_json("data/vocabulary/batch-036.json")
        cls.ipa_operations = {}
        cls.ipa_blank_value_restore_ids = set()
        for ledger_path in ("patches/v2.95.95/batch-001-us-ipa-application.json",
                            "patches/v2.95.96/batch-001-us-ipa-application.json",
                            "patches/v2.95.97/batch-001-us-ipa-application.json",
                            "patches/v2.95.97/batch-003-us-ipa-application.json",
                            "patches/v2.95.97/batch-004-us-ipa-application.json",
                            "patches/v2.95.97/batch-005-us-ipa-application.json",
                            "patches/v2.95.97/batch-006-us-ipa-application.json",
                            "patches/v2.95.98/batch-001-us-ipa-application.json",
                            "patches/v2.95.98/batch-002-us-ipa-application.json",
                            "patches/v2.95.98/batch-003-us-ipa-application.json",
                            "patches/v2.95.98/batch-004-us-ipa-application.json",
                            "patches/v2.95.98/batch-005-us-ipa-application.json"):
            ledger = read_json(ledger_path)
            cls.ipa_operations.update({item["id"]: item["new"] for item in ledger["operations"]})
            if ledger.get("batch") in {"IPA-006", "IPA-007", "IPA-008", "IPA-009"}:
                cls.ipa_blank_value_restore_ids.update(item["id"] for item in ledger["operations"])

        cls.baseline = read_json("tools/baseline-ids.json")
        cls.categories = {x["id"] for x in read_json("data/categories.json")["categories"]}
        cls.canonical = {}
        cls.canonical_letter = {}
        for entry in cls.manifest["letters"]:
            document = read_json(entry["file"].removeprefix("./"))
            for row in document["words"]:
                cls.canonical[row["id"]] = row
                cls.canonical_letter[row["id"]] = entry["letter"]

    def test_release_metadata_and_inventory_delta(self):
        self.assertEqual(self.batch["batch"], "033")
        self.assertEqual(self.batch["version"], "2.95.94")
        self.assertEqual(self.batch["count"], 40)
        ids = [row["id"] for row in self.batch["words"]]
        self.assertEqual(len(ids), 40)
        self.assertEqual(len(set(ids)), 40)
        self.assertEqual(self.manifest["version"], read_json("package.json")["version"])
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        self.assertEqual(self.manifest["totalWords"], len(self.canonical))
        self.assertEqual(self.manifest["releaseAdditionIds"], current_release_addition_ids())
        self.assertEqual(sum(x["count"] for x in self.manifest["letters"]), len(self.canonical))
        self.assertEqual(sum(self.manifest["cefrLevels"].values()), len(self.canonical))
        self.assertEqual(self.manifest["cefrLevels"], canonical_cefr_distribution(self.canonical))

    def test_each_batch_record_matches_canonical_inventory_and_evidence(self):
        evidence_by_id = {x["id"]: x for x in self.batch["sourceEvidence"]}
        self.assertEqual(len(evidence_by_id), 40)
        self.assertEqual(set(evidence_by_id), {row["id"] for row in self.batch["words"]})
        for row in self.batch["words"]:
            with self.subTest(record=row["id"]):
                self.assertIn(row["id"], self.canonical)
                self.assertEqual(self.canonical[row["id"]], row)
                self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
                self.assertEqual(row["senses"][0]["pos"], evidence_by_id[row["id"]]["pos"])
                self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
                self.assertTrue(row["phonetic"]["us"].strip())
                self.assertNotIn("uk", row["phonetic"])
                self.assertEqual(row["word_family"], [])
                self.assertTrue(set(row["topics"]).issubset(self.categories))
                self.assertTrue(all(s["definition_en"].strip() and s["meaning_vi"].strip()
                                    for s in row["senses"]))
                self.assertTrue(row["examples"] and row["examples"][0]["en"].strip()
                                and row["examples"][0]["vi"].strip())
                self.assertGreaterEqual(len(row["collocations"]), 3)
                evidence = evidence_by_id[row["id"]]
                self.assertEqual(evidence["word"], row["word"])
                self.assertEqual(evidence["phonetic"]["us"], row["phonetic"]["us"])
                self.assertEqual(evidence["verificationStatus"], "source_verified_us_ipa_v2.95.94")
                self.assertTrue(evidence["dictionaryUrl"].startswith(
                    "https://dictionary.cambridge.org/dictionary/english/"
                ))
                self.assertTrue(evidence["pronunciationUrl"].startswith(
                    "https://dictionary.cambridge.org/pronunciation/english/"
                ))

    def test_batch_cefr_delta_and_pos_inventory_are_consistent(self):
        delta = {level: sum(1 for row in self.batch["words"] if row["cefr_level"] == level)
                 for level in ("A1", "A2", "B1", "B2", "C1")}
        self.assertEqual(delta, {"A1": 0, "A2": 2, "B1": 11, "B2": 21, "C1": 6})
        self.assertEqual(self.batch["cefrDelta"], delta)
        pos = {key: sum(1 for row in self.batch["words"] if row["senses"][0]["pos"] == code)
               for key, code in (("v", "v"), ("adj", "adj"), ("adv", "adv"))}
        self.assertEqual(pos, {"v": 17, "adj": 15, "adv": 8})
        self.assertEqual(self.batch["posSummary"], pos)
        self.assertEqual(sum(pos.values()), 40)
        self.assertEqual(self.batch["ipaSummary"]["populated"], 40)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 0)
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_source_report_is_referenced_and_keeps_acceptance_boundary_explicit(self):
        report_path = ROOT / "docs/reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md"
        self.assertTrue(report_path.is_file())
        self.assertIn("docs/reports/VOCABULARY_BATCH_033_SOURCE_VERIFICATION_v2.95.94.md",
                      self.batch["sources"])
        report = report_path.read_text(encoding="utf-8")
        self.assertIn("does not claim that all 40 external pages", report)
        self.assertIn("sourceEvidence", report)

    def test_batch_033_is_append_only_and_preserves_historical_id_prefixes(self):
        previous_counts = self.batch["previousLetterCounts"]
        previous_blob_shas = self.batch["previousLetterGitBlobSha1"]
        self.assertEqual(set(previous_counts), set(previous_blob_shas))
        self.assertEqual(len(previous_counts), 16)

        # Captured from the immutable v2.95.99 (1,491-word) release immediately
        # before batches 037–040. Compare IDs rather than full record bytes:
        # later source-backed IPA maintenance may update phonetics, but must not
        # alter existing word identity or order.
        expected_prefix_id_hashes = {
            "A": "20d1135f", "C": "20cadef1", "D": "0a3c0531", "E": "e4cc545a",
            "F": "8be1dc20", "H": "094f66f6", "I": "215b6969", "J": "6209168a",
            "L": "063f5573", "N": "8b031438", "O": "60f9cf4c", "P": "c515843e",
            "R": "489527ea", "S": "8253f1ac", "T": "4d7438db", "U": "54369af2",
        }
        self.assertEqual(set(previous_counts), set(expected_prefix_id_hashes))

        def fnv1a32(value: str) -> str:
            digest = 0x811C9DC5
            for byte in value.encode("utf-8"):
                digest ^= byte
                digest = (digest * 0x01000193) & 0xFFFFFFFF
            return f"{digest:08x}"

        for letter, previous_count in previous_counts.items():
            with self.subTest(letter=letter):
                entry = next(x for x in self.manifest["letters"] if x["letter"] == letter)
                document = read_json(entry["file"].removeprefix("./"))
                prefix_ids = [row["id"] for row in document["words"][:previous_count]]
                suffix = document["words"][previous_count:]
                self.assertEqual(len(prefix_ids), previous_count)
                self.assertEqual(fnv1a32("\n".join(prefix_ids)), expected_prefix_id_hashes[letter])

                expected_suffix = [
                    row["id"] for row in self.batch["words"]
                    if row["word"][0].upper() == letter
                ]
                batch34_suffix = [
                    row["id"] for row in self.batch34["words"]
                    if row["word"][0].upper() == letter
                ]
                batch35_suffix = [
                    row["id"] for row in self.batch35["words"]
                    if row["word"][0].upper() == letter
                ]
                batch36_suffix = [
                    row["id"] for row in self.batch36["words"]
                    if row["word"][0].upper() == letter
                ]
                later_suffixes = [
                    row["id"]
                    for batch_number in ("037", "038", "039", "040")
                    for row in read_json("data/vocabulary/batch-" + batch_number + ".json")["words"]
                    if row["word"][0].upper() == letter
                ]
                self.assertEqual(
                    [row["id"] for row in suffix],
                    expected_suffix + batch34_suffix + batch35_suffix + batch36_suffix + later_suffixes,
                )

    def test_current_canonical_baseline_matches_all_vocabulary_ids(self):
        canonical_ids = set(self.canonical)
        baseline_ids = set(self.baseline["ids"])
        release_addition_ids = set(self.manifest["releaseAdditionIds"])

        # The current baseline was refreshed at v2.96.0 and includes the 82
        # approved additions. Removing that exact registered delta must reproduce
        # the independently recorded v2.95.99 historical baseline.
        self.assertEqual(len(baseline_ids), self.baseline["count"])
        self.assertEqual(
            self.baseline["idSetSha256"],
            hashlib.sha256("\n".join(sorted(baseline_ids)).encode("utf-8")).hexdigest(),
        )
        self.assertEqual(canonical_ids, baseline_ids)
        self.assertEqual(len(release_addition_ids), 82)
        self.assertTrue(release_addition_ids.issubset(baseline_ids))
        historical_ids = baseline_ids - release_addition_ids
        self.assertEqual(len(historical_ids), self.manifest["previousReleaseTotalWords"])
        self.assertEqual(
            hashlib.sha256("\n".join(sorted(historical_ids)).encode("utf-8")).hexdigest(),
            "d83bfd48c8e6b7c8d32bf155d24fc3e65d2625e6b1ffa0e13941a766cc5a846c",
        )
        self.assertEqual(len(canonical_ids), self.manifest["totalWords"])
        self.assertEqual(
            len(release_addition_ids),
            self.manifest["totalWords"] - self.manifest["previousReleaseTotalWords"],
        )

    def test_batch_033_test_is_registered_in_candidate_ci(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_033.py'", workflow)


if __name__ == "__main__":
    unittest.main()
