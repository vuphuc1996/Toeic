"""Regression checks for the source-verified TOEIC vocabulary Batch 035."""
from __future__ import annotations

import copy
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



def git_blob_sha1(raw: bytes) -> str:
    return hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()


class VocabularyBatch035Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-035.json")
        cls.batch36 = read_json("data/vocabulary/batch-036.json")
        ipa010 = read_json("patches/v2.95.98/batch-001-us-ipa-application.json")
        cls.ipa010_values = {row["id"]: row["new"] for row in ipa010["operations"]}
        ipa011 = read_json("patches/v2.95.98/batch-002-us-ipa-application.json")
        cls.ipa011_values = {row["id"]: row["new"] for row in ipa011["operations"]}
        ipa012 = read_json("patches/v2.95.98/batch-003-us-ipa-application.json")
        cls.ipa012_values = {row["id"]: row["new"] for row in ipa012["operations"]}
        ipa013 = read_json("patches/v2.95.98/batch-004-us-ipa-application.json")
        cls.ipa013_values = {row["id"]: row["new"] for row in ipa013["operations"]}
        ipa014 = read_json("patches/v2.95.98/batch-005-us-ipa-application.json")
        cls.ipa014_values = {row["id"]: row["new"] for row in ipa014["operations"]}
        cls.remediation_049 = read_json("patches/v2.96.0/batch-001-editorial-quality-remediation.json")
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
        ids = [
            "accountability-n", "debrief-v", "follow-up-n", "shortfall-n",
            "turnaround-n", "warehousing-n", "workstation-n",
        ]
        self.assertEqual(self.batch["batch"], "035")
        self.assertEqual(self.batch["version"], "2.95.98")
        self.assertEqual(self.batch["count"], 7)
        self.assertEqual([row["id"] for row in self.batch["words"]], ids)
        self.assertEqual(self.manifest["version"], read_json("package.json")["version"])
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        self.assertEqual(self.manifest["totalWords"], len(self.canonical))
        self.assertEqual(self.manifest["releaseAdditionIds"], current_release_addition_ids())
        self.assertEqual(sum(x["count"] for x in self.manifest["letters"]), len(self.canonical))
        self.assertEqual(sum(self.manifest["cefrLevels"].values()), len(self.canonical))
        self.assertEqual(self.manifest["cefrLevels"], canonical_cefr_distribution(self.canonical))

    def test_every_record_matches_canonical_and_source_evidence(self):
        evidence_by_id = {row["id"]: row for row in self.batch["sourceEvidence"]}
        self.assertEqual(len(evidence_by_id), 7)
        self.assertEqual(set(evidence_by_id), {row["id"] for row in self.batch["words"]})
        for row in self.batch["words"]:
            with self.subTest(record=row["id"]):
                self.assertIn(row["id"], self.canonical)
                canonical = self.canonical[row["id"]]
                self.assertEqual(canonical["word"], row["word"])
                self.assertEqual(canonical["senses"][0]["pos"], row["senses"][0]["pos"])
                self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
                self.assertIn(row["senses"][0]["pos"], {"n", "v"})
                self.assertEqual(row["senses"][0]["pos"], evidence_by_id[row["id"]]["pos"])
                self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
                self.assertTrue(row["phonetic"]["us"].strip())
                self.assertNotIn("uk", row["phonetic"])
                self.assertEqual(row["word_family"], [])
                self.assertTrue(set(row["topics"]).issubset(self.categories))
                self.assertTrue(all(
                    sense["definition_en"].strip() and sense["meaning_vi"].strip()
                    for sense in row["senses"]
                ))
                self.assertEqual(len(row["examples"]), 1)
                self.assertTrue(row["examples"][0]["en"].strip())
                self.assertTrue(row["examples"][0]["vi"].strip())
                self.assertEqual(row["examples"][0]["sense_index"], 0)
                self.assertGreaterEqual(len(row["collocations"]), 3)
                self.assertTrue(row["level_basis"].startswith("editorial-estimate"))
                evidence = evidence_by_id[row["id"]]
                self.assertEqual(evidence["word"], row["word"])
                self.assertEqual(evidence["phonetic"]["us"], row["phonetic"]["us"])
                self.assertEqual(
                    evidence["verificationStatus"], "source_verified_us_ipa_v2.95.98"
                )
                self.assertEqual(
                    evidence["dictionaryUrl"],
                    f"https://dictionary.cambridge.org/dictionary/english/{row['word']}",
                )
                self.assertEqual(
                    evidence["pronunciationUrl"],
                    f"https://dictionary.cambridge.org/pronunciation/english/{row['word']}",
                )

    def test_pos_cefr_and_ipa_batch_deltas(self):
        pos = {
            "n": sum(row["senses"][0]["pos"] == "n" for row in self.batch["words"]),
            "v": sum(row["senses"][0]["pos"] == "v" for row in self.batch["words"]),
        }
        cefr = {
            level: sum(row["cefr_level"] == level for row in self.batch["words"])
            for level in ("A1", "A2", "B1", "B2", "C1")
        }
        self.assertEqual(pos, {"n": 6, "v": 1})
        self.assertEqual(self.batch["posSummary"], pos)
        self.assertEqual(cefr, {"A1": 0, "A2": 0, "B1": 1, "B2": 5, "C1": 1})
        self.assertEqual(self.batch["cefrDelta"], cefr)
        self.assertEqual(self.batch["ipaSummary"], {"populated": 7, "leftBlank": 0})
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_append_only_shard_prefixes_are_preserved(self):
        previous_counts = self.batch["previousLetterCounts"]
        previous_blobs = self.batch["previousLetterGitBlobSha1"]
        self.assertEqual(set(previous_counts), set("ADFSTW"))
        self.assertEqual(set(previous_counts), set(previous_blobs))
        for letter, previous_count in previous_counts.items():
            with self.subTest(letter=letter):
                entry = next(x for x in self.manifest["letters"] if x["letter"] == letter)
                document = read_json(entry["file"].removeprefix("./"))
                prefix = copy.deepcopy(document["words"][:previous_count])
                for row in prefix:
                    if row["id"] in self.ipa010_values:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), self.ipa010_values[row["id"]])
                        row.setdefault("phonetic", {}).pop("us", None)
                        if not row["phonetic"]:
                            row["phonetic"] = {}
                    if row["id"] in self.ipa011_values:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), self.ipa011_values[row["id"]])
                        row.setdefault("phonetic", {}).pop("us", None)
                        if not row["phonetic"]:
                            row["phonetic"] = {}
                    if row["id"] in self.ipa012_values:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), self.ipa012_values[row["id"]])
                        row.setdefault("phonetic", {}).pop("us", None)
                        if not row["phonetic"]:
                            row["phonetic"] = {}
                    if row["id"] in self.ipa013_values:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), self.ipa013_values[row["id"]])
                        row.setdefault("phonetic", {}).pop("us", None)
                        if not row["phonetic"]:
                            row["phonetic"] = {}
                    if row["id"] in self.ipa014_values:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), self.ipa014_values[row["id"]])
                        row.setdefault("phonetic", {}).pop("us", None)
                        if not row["phonetic"]:
                            row["phonetic"] = {}
                remediation_ops = {
                    (op["id"], op["path"]): op["expect"]["old"]
                    for op in self.remediation_049.get("operations", [])
                }
                for row in prefix:
                    if (row["id"], "/word_family/1/pos") in remediation_ops:
                        row["word_family"][1]["pos"] = remediation_ops[(row["id"], "/word_family/1/pos")]
                    if (row["id"], "/senses/0/definition_en") in remediation_ops:
                        row["senses"][0]["definition_en"] = remediation_ops[(row["id"], "/senses/0/definition_en")]
                suffix_count = sum(
                    row["word"][0].upper() == letter for row in self.batch["words"]
                )
                suffix = document["words"][previous_count:previous_count + suffix_count]
                actual_prefix = (
                    json.dumps(
                        {
                            "schemaVersion": document["schemaVersion"],
                            "letter": letter,
                            "words": prefix,
                        },
                        ensure_ascii=False,
                        indent=2,
                    ) + "\n"
                ).encode("utf-8")
                self.assertEqual(git_blob_sha1(actual_prefix), previous_blobs[letter])
                expected_suffix = [
                    row["id"] for row in self.batch["words"]
                    if row["word"][0].upper() == letter
                ]
                batch36_ids = [
                    row["id"] for row in self.batch36["words"]
                    if row["word"][0].upper() == letter
                ]
                later_ids = [
                    row["id"]
                    for batch_number in ("037", "038", "039", "040")
                    for row in read_json(f"data/vocabulary/batch-{batch_number}.json")["words"]
                    if row["word"][0].upper() == letter
                ]
                self.assertEqual([row["id"] for row in suffix], expected_suffix)
                trailing = [row["id"] for row in document["words"][previous_count + suffix_count:]]
                self.assertEqual(trailing, batch36_ids + later_ids)

    def test_baseline_contains_all_and_only_current_canonical_ids(self):
        canonical_ids = sorted(self.canonical)
        self.assertEqual(len(canonical_ids), self.manifest["totalWords"])
        self.assertEqual(self.baseline["schemaVersion"], 1)
        self.assertTrue(self.baseline.get("createdFrom"))
        self.assertEqual(self.baseline["count"], len(canonical_ids))
        self.assertEqual(self.baseline["ids"], canonical_ids)
        self.assertEqual(
            self.baseline["idSetSha256"],
            hashlib.sha256("\n".join(canonical_ids).encode("utf-8")).hexdigest(),
        )

    def test_every_legacy_migration_profile_restores_batch_035(self):
        current_ids = [row['id'] for row in self.batch['words']]
        batch36_ids = [row['id'] for row in self.batch36['words']]
        later_ids = current_release_addition_ids()
        profiles = self.manifest['releaseRepairProfiles']
        self.assertGreaterEqual(len(profiles), 14)
        for profile in profiles:
            with self.subTest(previous_total=profile['previousTotalWords']):
                additions = profile['releaseAdditionIds']
                if profile['previousTotalWords'] <= 1434:
                    self.assertEqual(additions[-139:-132], current_ids)
                if profile['previousTotalWords'] <= 1441:
                    self.assertEqual(additions[-132:-82], batch36_ids)
                self.assertEqual(additions[-82:], later_ids)
                self.assertEqual(len(additions), self.manifest['totalWords'] - profile['previousTotalWords'])
                self.assertEqual(len(additions), len(set(additions)))
    def test_source_report_documents_all_seven_records(self):
        report_path = ROOT / "docs/reports/VOCABULARY_BATCH_035_SOURCE_VERIFICATION_v2.95.98.md"
        self.assertTrue(report_path.is_file())
        report = report_path.read_text(encoding="utf-8")
        self.assertIn("7/7", report)
        self.assertIn("1,441", report)
        self.assertIn("B1 +1 · B2 +5 · C1 +1", report)
        for row in self.batch["words"]:
            self.assertIn(row["word"], report)

    def test_batch_is_registered_in_candidate_ci(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_035.py'", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
