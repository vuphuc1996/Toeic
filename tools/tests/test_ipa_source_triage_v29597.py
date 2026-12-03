"""Guard read-only US IPA source triage without changing canonical pronunciation data."""
from __future__ import annotations

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def canonical_records():
    manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
    rows = {}
    for entry in manifest["letters"]:
        shard = json.loads((ROOT / entry["file"].removeprefix("./")).read_text(encoding="utf-8"))
        for row in shard["words"]:
            rows[row["id"]] = row
    return manifest, rows


class UsIpaSourceTriageV29597Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest, cls.records = canonical_records()
        cls.report = (ROOT / "docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.97.md").read_text(encoding="utf-8")
        cls.current_report = (ROOT / "docs/reports/CANDIDATE_QA_ACCEPTANCE_v2.95.98.md").read_text(encoding="utf-8")
        cls.forklift_review = (ROOT / "docs/reports/US_IPA_SOURCE_REVIEW_FORKLIFT_v2.95.98.md").read_text(encoding="utf-8")
        cls.batch032 = json.loads((ROOT / "data/vocabulary/batch-032.json").read_text(encoding="utf-8"))

    def test_forklift_exact_headword_record_remains_guarded_and_blank(self):
        row = self.records["forklift-n"]
        self.assertEqual((row["word"], row["senses"][0]["pos"], row["senses"][0]["cefr_level"]), ("forklift", "n", "A2"))
        self.assertFalse((row.get("phonetic") or {}).get("us", "").strip())
        batch_ids = {item["id"] for item in self.batch032["words"]}
        self.assertIn("forklift-n", batch_ids)
        self.assertEqual(self.batch032["ipaSummary"]["leftBlank"], 40)

    def test_ventilation_exact_headword_retains_prior_blank_value(self):
        row = self.records["ventilation-n"]
        self.assertEqual((row["word"], row["senses"][0]["pos"], row["senses"][0]["cefr_level"]), ("ventilation", "n", "B2"))
        self.assertFalse((row.get("phonetic") or {}).get("us", "").strip())

    def test_candidate_sources_are_recorded_but_not_claimed_as_applied(self):
        self.assertIn("https://dictionary.cambridge.org/pronunciation/english/forklift", self.report)
        self.assertIn("https://dictionary.cambridge.org/us/pronunciation/english/ventilation", self.report)
        self.assertIn("Review candidate only", self.report)
        self.assertIn("Hold for transcription normalization review", self.report)
        self.assertIn("No IPA was auto-inferred", self.report)

    def test_forklift_source_conflict_is_documented_and_not_auto_applied(self):
        row = self.records["forklift-n"]
        self.assertFalse((row.get("phonetic") or {}).get("us", "").strip())
        self.assertIn("US/ˈfɔːrk.lɪft/", self.forklift_review)
        self.assertIn("/ˈfɔrkˌlift/", self.forklift_review)
        self.assertIn("No IPA was applied", self.forklift_review)
        self.assertIn("Cambridge Academic Content Dictionary", self.forklift_review)
        self.assertIn("forklift-n", self.current_report)

    def test_latest_candidate_release_status_is_consistent_across_docs(self):
        paths = (
            "README.md",
            "docs/README.md",
            "docs/versions/CURRENT_VERSION.md",
            "docs/MASTER_STATUS.md",
        )
        for rel in paths:
            with self.subTest(path=rel):
                content = (ROOT / rel).read_text(encoding="utf-8")
                self.assertIn("v2.95.98", content)
                self.assertIn("PENDING", content)

    def test_ci_registers_source_triage_regression(self):
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("test_ipa_source_triage_v29597.py", workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
