"""Regression checks for source-evidenced TOEIC vocabulary expansion Batch 034."""
from __future__ import annotations

import hashlib
import json
import re
import unicodedata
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
    return hashlib.sha1(
        b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw
    ).hexdigest()


def norm_term(value: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", str(value or "")).split()).casefold()


class VocabularyBatch034Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.batch = read_json("data/vocabulary/batch-034.json")
        cls.baseline = read_json("tools/baseline-ids.json")
        cls.categories = {x["id"] for x in read_json("data/categories.json")["categories"]}
        cls.related_terms = {
            norm_term(row.get("term", ""))
            for row in read_json("data/related-terms.json").get("terms", [])
            if norm_term(row.get("term", ""))
        }
        cls.canonical = {}
        cls.canonical_letter = {}
        for entry in cls.manifest["letters"]:
            document = read_json(entry["file"].removeprefix("./"))
            for row in document["words"]:
                cls.canonical[row["id"]] = row
                cls.canonical_letter[row["id"]] = entry["letter"]

    def test_release_metadata_and_inventory_delta(self):
        self.assertEqual(self.batch["batch"], "034")
        self.assertEqual(self.batch["version"], "2.95.97")
        self.assertEqual(self.batch["count"], 40)
        ids = [row["id"] for row in self.batch["words"]]
        words = [row["word"].casefold() for row in self.batch["words"]]
        self.assertEqual(len(ids), 40)
        self.assertEqual(len(set(ids)), 40)
        self.assertEqual(len(set(words)), 40)
        for replacement_id in ("correspond-v", "reasonable-adj", "profitable-adj", "innovative-adj"):
            self.assertIn(replacement_id, ids)
        for conflicting_id in ("waive-v", "cautious-adj", "prospective-adj", "versatile-adj"):
            self.assertNotIn(conflicting_id, ids)
            self.assertNotIn(conflicting_id, self.canonical)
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
        prior_relation_targets = {
            norm_term(term)
            for row_id, row in self.canonical.items()
            if row_id not in evidence_by_id
            for sense in row.get("senses", [])
            for field in ("synonyms", "antonyms")
            for term in (sense.get(field) or [])
            if norm_term(term)
        }
        for row in self.batch["words"]:
            with self.subTest(record=row["id"]):
                self.assertIn(row["id"], self.canonical)
                canonical = self.canonical[row["id"]]
                self.assertEqual(canonical["word"], row["word"])
                self.assertEqual(canonical["senses"][0]["pos"], row["senses"][0]["pos"])
                self.assertEqual(row["word"][0].upper(), self.canonical_letter[row["id"]])
                pos = row["senses"][0]["pos"]
                self.assertEqual(pos, evidence_by_id[row["id"]]["pos"])
                self.assertIn(pos, {"v", "adj", "adv"})
                if pos == "v":
                    self.assertIsInstance(row.get("verb_forms"), dict)
                else:
                    self.assertIsNone(row.get("verb_forms"))
                self.assertEqual(row["cefr_level"], row["senses"][0]["cefr_level"])
                self.assertTrue(row["phonetic"]["us"].strip())
                self.assertNotIn("uk", row["phonetic"])
                self.assertEqual(row["word_family"], [])
                self.assertNotIn(norm_term(row["word"]), self.related_terms)
                self.assertNotIn(norm_term(row["word"]), prior_relation_targets)
                self.assertTrue(set(row["topics"]).issubset(self.categories))
                self.assertTrue(all(s["definition_en"].strip() and s["meaning_vi"].strip()
                                    for s in row["senses"]))
                self.assertTrue(row["examples"] and row["examples"][0]["en"].strip()
                                and row["examples"][0]["vi"].strip())
                self.assertGreaterEqual(len(row["collocations"]), 3)
                evidence = evidence_by_id[row["id"]]
                self.assertEqual(evidence["word"], row["word"])
                self.assertEqual(evidence["phonetic"]["us"], row["phonetic"]["us"])
                self.assertEqual(evidence["verificationStatus"], "source_verified_us_ipa_v2.95.97")
                self.assertEqual(
                    evidence["dictionaryUrl"],
                    f"https://dictionary.cambridge.org/dictionary/english/{row['word']}",
                )
                self.assertEqual(
                    evidence["pronunciationUrl"],
                    f"https://dictionary.cambridge.org/pronunciation/english/{row['word']}",
                )

    def test_editorial_qa_corrections_are_synced_and_bad_collocations_removed(self):
        by_id = {row["id"]: row for row in self.batch["words"]}
        expected_collocations = {
            "cautiously-adv": ["proceed cautiously", "cautiously assess risks", "cautiously expand operations"],
            "imperative-adj": ["it is imperative that", "imperative to comply", "an imperative need"],
            "paramount-adj": ["of paramount importance", "paramount concern", "a paramount consideration"],
        }
        for record_id, expected in expected_collocations.items():
            self.assertEqual(by_id[record_id]["collocations"], expected)
        self.assertNotIn("optimistic cautiously", by_id["cautiously-adv"]["collocations"])
        self.assertEqual(
            by_id["customary-adj"]["examples"][0]["en"],
            "It is customary for this international hotel chain to offer guests complimentary refreshments upon arrival.",
        )
        self.assertIn("có thông lệ", by_id["customary-adj"]["examples"][0]["vi"])
        self.assertIn("major cities", by_id["disposable-adj"]["examples"][0]["en"])
        self.assertIn("Thu nhập khả dụng", by_id["disposable-adj"]["examples"][0]["vi"])
        self.assertIn("packaging material for solar panels", by_id["innovative-adj"]["examples"][0]["en"])
        self.assertIn("các tấm pin mặt trời", by_id["innovative-adj"]["examples"][0]["vi"])
        for record_id in ("cautiously-adv", "customary-adj", "disposable-adj", "imperative-adj", "innovative-adj", "paramount-adj"):
            self.assertEqual(self.canonical[record_id], by_id[record_id])

    def test_batch_cefr_delta_and_pos_inventory_are_consistent(self):
        delta = {level: sum(1 for row in self.batch["words"] if row["cefr_level"] == level)
                 for level in ("A1", "A2", "B1", "B2", "C1")}
        self.assertEqual(delta, {"A1": 0, "A2": 0, "B1": 3, "B2": 30, "C1": 7})
        self.assertEqual(self.batch["cefrDelta"], delta)
        pos = {key: sum(1 for row in self.batch["words"] if row["senses"][0]["pos"] == code)
               for key, code in (("v", "v"), ("adj", "adj"), ("adv", "adv"))}
        self.assertEqual(pos, {"v": 17, "adj": 15, "adv": 8})
        self.assertEqual(self.batch["posSummary"], pos)
        self.assertEqual(sum(pos.values()), 40)
        self.assertEqual(self.batch["ipaSummary"]["populated"], 40)
        self.assertEqual(self.batch["ipaSummary"]["leftBlank"], 0)
        self.assertEqual(self.batch["reciprocalLinksSummary"]["addedReciprocalLinks"], 0)

    def test_source_report_is_referenced_and_documents_batch_034(self):
        report_path = ROOT / "docs/reports/VOCABULARY_BATCH_034_SOURCE_VERIFICATION_v2.95.97.md"
        self.assertTrue(report_path.is_file())
        self.assertIn("docs/reports/VOCABULARY_BATCH_034_SOURCE_VERIFICATION_v2.95.97.md",
                      self.batch["sources"])
        report = report_path.read_text(encoding="utf-8")
        self.assertIn("40/40", report)
        self.assertIn("B1 +3 · B2 +30 · C1 +7", report)
        self.assertIn("1,434 total canonical", report)

    def test_batch_034_records_remain_in_their_original_append_positions(self):
        # The historical per-letter counts describe the shard immediately after
        # Batch 034 was appended. Later IPA/editorial releases may legitimately
        # change earlier row content, so their old Git blob hashes are audit
        # metadata rather than a hash of today's mutable shard prefix.
        post_append_counts = self.batch["previousLetterCounts"]
        historical_blob_shas = self.batch["previousLetterGitBlobSha1"]
        self.assertEqual(set(post_append_counts), set(historical_blob_shas))
        self.assertEqual(set(post_append_counts), set("ABCDEIMOPRSTU"))
        for letter, post_append_count in post_append_counts.items():
            with self.subTest(letter=letter):
                entry = next(x for x in self.manifest["letters"] if x["letter"] == letter)
                document = read_json(entry["file"].removeprefix("./"))
                batch_ids = [
                    row["id"] for row in self.batch["words"]
                    if row["word"][0].upper() == letter
                ]
                self.assertTrue(re.fullmatch(r"[0-9a-f]{40}", historical_blob_shas[letter]))
                self.assertGreaterEqual(post_append_count, len(batch_ids))
                batch_start = post_append_count - len(batch_ids)
                batch_end = post_append_count
                self.assertLessEqual(batch_end, len(document["words"]))
                current_batch_slice = document["words"][batch_start:batch_end]
                self.assertEqual([row["id"] for row in current_batch_slice], batch_ids)
                self.assertEqual(len({row["id"] for row in current_batch_slice}), len(batch_ids))

    def test_current_canonical_baseline_matches_all_vocabulary_ids(self):    def test_current_canonical_baseline_matches_all_vocabulary_ids(self):
        canonical_ids = sorted(self.canonical)
        self.assertEqual(len(canonical_ids), self.manifest["totalWords"])
        self.assertEqual(self.baseline["schemaVersion"], 1)
        self.assertTrue(self.baseline.get("createdFrom"))
        self.assertEqual(self.baseline["count"], len(canonical_ids))
        self.assertEqual(self.baseline["ids"], canonical_ids)
        self.assertEqual(self.baseline["idSetSha256"],
                         hashlib.sha256("\n".join(canonical_ids).encode("utf-8")).hexdigest())

    def test_batch_034_test_is_registered_in_candidate_ci(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_batch_034.py'", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
