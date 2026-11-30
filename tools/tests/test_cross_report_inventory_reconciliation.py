"""Deterministic cross-report inventory reconciliation test.

Validates that current learning banks and all release reports share the identical
source inventory, eligibility policies, and reserve totals.
"""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class CrossReportInventoryReconciliationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        cls.version = cls.manifest["version"]

        cls.listening_data = json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))["listening"]
        cls.reading_data = json.loads((ROOT / "data/readings/reading-library.json").read_text(encoding="utf-8"))["readings"]
        cls.grammar_data = json.loads((ROOT / "data/grammar/lessons.json").read_text(encoding="utf-8"))["lessons"]
        cls.part5_data = json.loads((ROOT / "data/practice/part5-sentence-completion.json").read_text(encoding="utf-8"))["questions"]

    def test_listening_bank_exact_inventory_counts(self):
        raw_questions = sum(len(u.get("questions", [])) for u in self.listening_data)
        self.assertEqual(raw_questions, 311, "Raw Listening questions must be exactly 311")

        eligible_units = [u for u in self.listening_data if not u.get("editorialStatus") or u.get("editorialStatus") == "approved-for-mock"]
        reserve_units = [u for u in self.listening_data if u.get("editorialStatus") == "reserve-pending-independent-review"]

        mock_approved = sum(
            sum(1 for q in u.get("questions", []) if q.get("mockEligible") is not False)
            for u in eligible_units
        )
        self.assertEqual(mock_approved, 102, "Mock-approved Listening pool must be exactly 102")

        reserve_questions = sum(len(u.get("questions", [])) for u in reserve_units)
        self.assertEqual(reserve_questions, 196, "Listening reserve pool must be exactly 196")

        practice_only = sum(
            sum(1 for q in u.get("questions", []) if q.get("mockEligible") is False)
            for u in eligible_units
        )
        self.assertEqual(practice_only, 13, "Practice-only Part 4 questions must be exactly 13")

        total_potentially_available = mock_approved + reserve_questions
        self.assertEqual(total_potentially_available, 298, "Potentially available after all pending approvals must be 298")
        self.assertEqual(total_potentially_available + practice_only, raw_questions)

        # Part 1 exact breakdown
        p1_units = [u for u in self.listening_data if u.get("part") == "Part 1"]
        self.assertEqual(len(p1_units), 12, "Part 1 must have 12 photograph resources")
        p1_approved = sum(1 for u in p1_units if not u.get("editorialStatus") or u.get("editorialStatus") == "approved-for-mock")
        p1_reserve = sum(1 for u in p1_units if u.get("editorialStatus") == "reserve-pending-independent-review")
        self.assertEqual(p1_approved, 8, "Part 1 approved must be 8")
        self.assertEqual(p1_reserve, 4, "Part 1 reserve must be 4")

    def test_reading_and_support_bank_exact_inventory_counts(self):
        r_eligible = [u for u in self.reading_data if u.get("editorialStatus") != "reserve-pending-independent-review"]
        r_reserve = [u for u in self.reading_data if u.get("editorialStatus") == "reserve-pending-independent-review"]

        r_approved_q = sum(len(u.get("questions", [])) for u in r_eligible)
        self.assertEqual(r_approved_q, 200, "Reading Mock-approved questions must be exactly 200")

        r_reserve_q = sum(len(u.get("questions", [])) for u in r_reserve)
        self.assertEqual(r_reserve_q, 87, "Reading Part 7 reserve questions must be exactly 87")

        self.assertEqual(len(self.part5_data), 80, "Separate Part 5 review-only questions must be exactly 80")
        self.assertEqual(len(self.grammar_data), 58, "Grammar lessons must be exactly 58")

    def test_reports_match_exact_reconciled_inventory(self):
        reports_dir = ROOT / "docs/reports"

        # Check Listening readiness report
        lr_file = reports_dir / f"TOEIC_LISTENING_READINESS_v{self.version}.md"
        if lr_file.is_file():
            text = lr_file.read_text(encoding="utf-8")
            self.assertIn("102", text)
            self.assertIn("196", text)
            self.assertIn("298", text)
            self.assertNotIn("193", text)

        # Check Mock readiness report
        mr_file = reports_dir / f"TOEIC_MOCK_READINESS_v{self.version}.md"
        if mr_file.is_file():
            text = mr_file.read_text(encoding="utf-8")
            self.assertIn("102", text)
            self.assertIn("196", text)
            self.assertIn("200", text)
            self.assertIn("87", text)
            self.assertIn("80", text)
            self.assertNotIn("193", text)

        # Check Answer leakage report
        al_file = reports_dir / f"TOEIC_ANSWER_LEAKAGE_DIAGNOSTIC_v{self.version}.md"
        if al_file.is_file():
            text = al_file.read_text(encoding="utf-8")
            self.assertIn("196 Listening reserve questions", text)
            self.assertNotIn("193 Listening reserve questions", text)

        # Check Seven part content audit
        sp_file = reports_dir / f"TOEIC_SEVEN_PART_CONTENT_AUDIT_v{self.version}.md"
        if sp_file.is_file():
            text = sp_file.read_text(encoding="utf-8")
            self.assertIn("196 Listening reserve items", text)
            self.assertNotIn("193 Listening reserve items", text)


if __name__ == "__main__":
    unittest.main()
