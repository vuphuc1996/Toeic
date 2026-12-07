"""Regression checks for TOEIC vocabulary expansion Batch 032."""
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



class VocabularyBatch032Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-032.json")
        cls.batch33 = read_json("data/vocabulary/batch-033.json")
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
        cls.editorial_remediations = {}
        for editorial_ledger_path in (
            "patches/v2.95.97/batch-002-vocabulary-editorial-corrections.json",
            "patches/v2.96.0/batch-001-editorial-quality-remediation.json",
        ):
            ledger = read_json(editorial_ledger_path)
            for op in ledger["operations"]:
                cls.editorial_remediations.setdefault(op["id"], []).append(op)

        cls.baseline = read_json("tools/baseline-ids.json")
        cls.canonical = {}
        cls.canonical_letter = {}
        for item in cls.manifest["letters"]:
            doc = read_json(item["file"].removeprefix("./"))
            for row in doc["words"]:
                cls.canonical[row["id"]] = row
                cls.canonical_letter[row["id"]] = item["letter"]

    def test_release_metadata_and_inventory_delta(self):
        self.assertEqual(self.batch["batch"], "032")
        self.assertEqual(self.batch["version"], "2.95.90")
        self.assertEqual(self.batch["qualityCompletionVersion"], "2.95.92")
        self.assertEqual(self.batch["count"], 40)
        self.assertEqual(len(self.batch["words"]), 40)
        ids = [row["id"] for row in self.batch["words"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(self.manifest["version"], read_json("package.json")["version"])
        self.assertEqual(self.manifest["previousReleaseTotalWords"], self.manifest["totalWords"] - len(self.manifest["releaseAdditionIds"]))
        self.assertEqual(self.manifest["totalWords"], len(self.canonical))
        batch33_ids = [row["id"] for row in self.batch33["words"]]
        batch34_ids = [row["id"] for row in self.batch34["words"]]
        batch35_ids = [row["id"] for row in self.batch35["words"]]
        batch36_ids = [row["id"] for row in self.batch36["words"]]
        self.assertEqual(self.manifest["releaseAdditionIds"], current_release_addition_ids())
        self.assertEqual(self.batch33["count"], 40)
        self.assertEqual(self.batch33["version"], "2.95.94")
        self.assertEqual(self.batch34["count"], 40)
        self.assertEqual(self.batch34["version"], "2.95.97")
        profile = next(p for p in self.manifest["releaseRepairProfiles"] if p["previousTotalWords"] == 1314)
        historical_lineage = ids + batch33_ids + batch34_ids + batch35_ids + batch36_ids
        self.assertEqual(len(historical_lineage), 177)
        self.assertEqual(1314 + len(historical_lineage), 1491)
        expected_lineage = historical_lineage + current_release_addition_ids()
        self.assertEqual(profile["releaseAdditionIds"], expected_lineage)
        self.assertEqual(len(profile["releaseAdditionIds"]), 259)
        self.assertEqual(1314 + len(expected_lineage), self.manifest["totalWords"])
        self.assertEqual(set(self.batch["ipaSummary"]["blankWords"]), {row["word"] for row in self.batch["words"]})
        self.assertEqual(self.batch["ipaSummary"]["populated"], 0)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 40)
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_each_batch_record_matches_canonical_inventory(self):
        for row in self.batch["words"]:
            with self.subTest(record=row["id"]):
                self.assertIn(row["id"], self.canonical)
                canonical_row = copy.deepcopy(self.canonical[row["id"]])
                applied_ipa = self.ipa_operations.get(row["id"])
                if applied_ipa:
                    self.assertEqual(canonical_row["phonetic"]["us"], applied_ipa)
                    if row["id"] in self.ipa_blank_value_restore_ids:
                        canonical_row["phonetic"]["us"] = ""
                    else:
                        canonical_row["phonetic"].pop("us", None)
                        if not canonical_row["phonetic"]:
                            canonical_row["phonetic"] = {}
                self.assertEqual(canonical_row, row)
                self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
                self.assertEqual(row["senses"][0]["pos"], "n")
                self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
                self.assertEqual(row["phonetic"], {})
                self.assertEqual(row["word_family"], [])
                self.assertIsNone(row["verb_forms"])
                self.assertGreaterEqual(len(row["collocations"]), 3)
                self.assertTrue(row["examples"][0]["en"].strip())
                self.assertTrue(row["examples"][0]["vi"].strip())
                self.assertEqual(row["examples"][0]["sense_index"], 0)

    def test_headwords_topics_and_cefr_delta_are_consistent(self):
        words = [row["word"].casefold() for row in self.batch["words"]]
        ids = [row["id"] for row in self.batch["words"]]
        self.assertEqual(len(words), len(set(words)))
        self.assertEqual(len(ids), len(set(ids)))
        categories = {item["id"] for item in read_json("data/categories.json")["categories"]}
        for row in self.batch["words"]:
            self.assertTrue(row["topics"])
            self.assertTrue(set(row["topics"]).issubset(categories))
            self.assertTrue(all(s["definition_en"].strip() and s["meaning_vi"].strip() for s in row["senses"]))
        delta = {level: sum(1 for row in self.batch["words"] if row["cefr_level"] == level)
                 for level in ("A1", "A2", "B1", "B2", "C1")}
        self.assertEqual(delta, {"A1": 0, "A2": 2, "B1": 16, "B2": 13, "C1": 9})
        self.assertEqual(self.batch["cefrDelta"], delta)
        self.assertEqual(self.manifest["cefrLevels"], canonical_cefr_distribution(self.canonical))

    def test_canonical_baseline_matches_the_full_current_release_inventory(self):
        canonical_ids = sorted(self.canonical)
        self.assertEqual(self.baseline["count"], len(canonical_ids))
        self.assertEqual(self.baseline["ids"], canonical_ids)
        self.assertEqual(
            self.baseline["idSetSha256"],
            hashlib.sha256("\n".join(canonical_ids).encode("utf-8")).hexdigest(),
        )

    def test_source_and_ipa_policy_is_explicit(self):
        self.assertGreaterEqual(len(self.batch["sources"]), 5)
        self.assertTrue(any("dictionary.cambridge.org" in item for item in self.batch["sources"]))
        self.assertIn("docs/reports/VOCABULARY_BATCH_032_SOURCE_VERIFICATION_v2.95.92.md", self.batch["sources"])
        self.assertIn("source-verified vocabulary quality completion (v2.95.92)", self.batch["editorialStatus"])
        self.assertIn("deliberately blank", self.batch["sourcePolicy"])

    def test_batch_032_is_append_only_and_preserves_exact_v29589_shard_prefixes(self):
        previous_counts = self.batch["previousLetterCounts"]
        previous_blob_shas = self.batch["previousLetterGitBlobSha1"]
        self.assertEqual(set(previous_counts), set(previous_blob_shas))
        self.assertEqual(len(previous_counts), 16)
        batch_ids = {row["id"] for row in self.batch["words"]}
        current_release_ids = set(current_release_addition_ids())

        for letter, previous_count in previous_counts.items():
            with self.subTest(letter=letter):
                entry = next(item for item in self.manifest["letters"] if item["letter"] == letter)
                document = read_json(entry["file"].removeprefix("./"))
                historical_words = [
                    row for row in document["words"]
                    if row["id"] not in current_release_ids
                ]
                prefix = copy.deepcopy(historical_words[:previous_count])
                suffix = historical_words[previous_count:]
                current_suffix = [
                    row for row in document["words"]
                    if row["id"] in current_release_ids
                ]
                for row in prefix:
                    expected_ipa = self.ipa_operations.get(row["id"])
                    if expected_ipa:
                        self.assertEqual((row.get("phonetic") or {}).get("us"), expected_ipa, row["id"])
                        if row["id"] in self.ipa_blank_value_restore_ids:
                            row.setdefault("phonetic", {})["us"] = ""
                        else:
                            row.setdefault("phonetic", {}).pop("us", None)
                            if not row["phonetic"]:
                                row["phonetic"] = {}
                    if row["id"] in self.editorial_remediations:
                        for op in self.editorial_remediations[row["id"]]:
                            if op["path"] == "/word_family/1/pos":
                                row["word_family"][1]["pos"] = op["expect"]["old"]
                            elif op["path"] == "/senses/0/definition_en":
                                row["senses"][0]["definition_en"] = op["expect"]["old"]
                            elif op["path"] == "/collocations":
                                row["collocations"] = op["old"]
                            elif op["path"] == "/examples":
                                row["examples"] = [op["old"]]
                old_payload = (json.dumps(
                    {"schemaVersion": document["schemaVersion"], "letter": letter, "words": prefix},
                    ensure_ascii=False,
                    indent=2,
                ) + "\n").encode("utf-8")
                git_blob = hashlib.sha1(
                    b"blob " + str(len(old_payload)).encode("ascii") + b"\0" + old_payload
                ).hexdigest()
                self.assertEqual(git_blob, previous_blob_shas[letter])

                expected_suffix = [
                    row["id"] for row in self.batch["words"]
                    if row["word"][0].upper() == letter
                ]
                batch33_suffix = [
                    row["id"] for row in self.batch33["words"]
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
                self.assertEqual(
                    [row["id"] for row in suffix],
                    expected_suffix + batch33_suffix + batch34_suffix + batch35_suffix + batch36_suffix,
                )
                expected_current_suffix = [
                    row["id"] for row in (
                        read_json("data/vocabulary/batch-037.json")["words"]
                        + read_json("data/vocabulary/batch-038.json")["words"]
                        + read_json("data/vocabulary/batch-039.json")["words"]
                        + read_json("data/vocabulary/batch-040.json")["words"]
                    )
                    if row["word"][0].upper() == letter
                ]
                self.assertEqual([row["id"] for row in current_suffix], expected_current_suffix)
                self.assertTrue(all(row["id"] not in batch_ids for row in prefix))

    def test_notice_period_and_import_quota_pass_headword_specific_content_guards(self):
        notice = next(row for row in self.batch["words"] if row["id"] == "notice-period-n")
        quota = next(row for row in self.batch["words"] if row["id"] == "import-quota-n")
        ap = next(row for row in self.batch["words"] if row["id"] == "accounts-payable-n")
        ca = next(row for row in self.batch["words"] if row["id"] == "cash-advance-n")
        af = next(row for row in self.batch["words"] if row["id"] == "air-freight-n")
        kpi = next(row for row in self.batch["words"] if row["id"] == "key-performance-indicator-n")

        self.assertIn("notice period", notice["examples"][0]["en"].casefold())
        self.assertIn("Thời hạn báo trước", notice["examples"][0]["vi"])
        self.assertEqual(quota["collocations"][2], "import quota allocation")
        self.assertIn("import quota", quota["collocations"][2])
        self.assertNotIn("team", ap["examples"][0]["en"].casefold())
        self.assertNotIn("department", " ".join(ap["collocations"]).casefold())
        self.assertIn("credit card", ca["senses"][0]["definition_en"].casefold())
        self.assertIn("cardholder", ca["examples"][0]["en"].casefold())
        self.assertEqual(af["word"], "air freight")
        self.assertNotEqual(kpi["collocations"][0], kpi["word"])

    def test_ci_registers_this_batch_test(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_032.py'", workflow)


if __name__ == "__main__":
    unittest.main()
