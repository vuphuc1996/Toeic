"""Regression tests for TOEIC cross-bank identity and answer-key contracts."""
from __future__ import annotations
import hashlib
import importlib.util
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("assessment_bank_contracts", ROOT / "tools/audit-assessment-bank-contracts.py")
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(MODULE)


def question(prefix: str, *, count: int = 4, answer: int = 0, choices=None):
    values = choices or [f"option {index}" for index in range(count)]
    return {
        "question": "Select the best answer.",
        "sentence": "Select the best answer.",
        "choices": values,
        "answerIndex": answer,
        "explanation": "The source supports this answer.",
        "choiceIds": [f"{prefix}:choice:{index}" for index in range(1, count + 1)],
    }


def fixture(*, listening=None, reading=None, p5=None, grammar=None):
    return MODULE.audit_data(
        listening if listening is not None else [{
            "id": "listening-unit", "part": "Part 1", "editorialStatus": "approved-for-mock",
            "questions": [question("listen-q1")],
        }],
        reading if reading is not None else [{
            "id": "reading-unit", "part": "Part 5", "editorialStatus": "internal-editorial-reviewed",
            "questions": [question("read-q1")],
        }],
        p5 if p5 is not None else {
            "bankId": "part5-practice", "editorialStatus": "reserve-pending-independent-review",
            "questions": [{
                "id": "p5-q1", "sentence": "The team will _____ the form.",
                "choices": ["complete", "completion", "completely", "completed"],
                "answerIndex": 0, "explanation": "An infinitive follows the preceding to.",
                "optionExplanations": ["Correct verb form.", "Noun form.", "Adverb form.", "Past participle."],
            }],
        },
        grammar if grammar is not None else [{
            "id": "grammar-unit", "exercises": [question("grammar-q1")],
        }],
    )


class AssessmentBankContractTests(unittest.TestCase):
    def test_current_all_bank_contracts_and_inventory(self):
        data = MODULE.build(ROOT)
        self.assertEqual(data["structuralErrors"], [])
        self.assertEqual(len(data["policyFlags"]), 91)
        self.assertTrue(all("missing editorialStatus" in flag for flag in data["policyFlags"]))
        self.assertTrue(data["sourcesUnchanged"])
        self.assertEqual(data["totals"]["questions"], 847)
        self.assertEqual(data["banks"]["listening"]["questions"], 311)
        self.assertEqual(data["banks"]["reading"]["questions"], 287)
        self.assertEqual(data["banks"]["separatePart5"]["questions"], 80)
        self.assertEqual(data["banks"]["grammar"]["questions"], 169)
        self.assertEqual(data["totals"]["approvedForMock"], 70)
        self.assertEqual(data["totals"]["humanReviewRequired"], 608)
        self.assertEqual(data["totals"]["practiceSupport"], 169)
        self.assertEqual(data["totals"]["blocked"], 0)
        self.assertEqual(data["duplicateChoiceIdCount"], 0)

    def test_part2_requires_three_choices_and_other_toeic_parts_four(self):
        listening = [
            {"id": "p2", "part": "Part 2", "editorialStatus": "approved-for-mock",
             "questions": [question("p2-q1", count=3)]},
            {"id": "p1", "part": "Part 1", "editorialStatus": "approved-for-mock",
             "questions": [question("p1-q1", count=4)]},
        ]
        self.assertEqual(fixture(listening=listening)["structuralErrors"], [])

    def test_normalized_duplicate_choice_text_is_rejected(self):
        bad = question("bad", choices=["Ｆｏｒｍ  Ａ", "form a", "Option C", "Option D"])
        data = fixture(listening=[{
            "id": "bad-unit", "part": "Part 1", "editorialStatus": "approved-for-mock",
            "questions": [bad],
        }])
        self.assertTrue(any("normalized duplicates" in error for error in data["structuralErrors"]))

    def test_boolean_and_out_of_range_answer_indexes_are_rejected(self):
        bool_question = question("bool-q")
        bool_question["answerIndex"] = True
        range_question = question("range-q")
        range_question["answerIndex"] = 4
        data = fixture(listening=[{
            "id": "bad-answer-unit", "part": "Part 1", "editorialStatus": "approved-for-mock",
            "questions": [bool_question, range_question],
        }])
        self.assertEqual(sum("answerIndex must be an integer" in error for error in data["structuralErrors"]), 2)

    def test_choice_ids_must_be_unique_across_banks(self):
        listen = question("listen-q")
        read = question("read-q")
        listen["choiceIds"][0] = "shared:choice:1"
        read["choiceIds"][0] = "shared:choice:1"
        data = fixture(
            listening=[{"id": "l", "part": "Part 1", "questions": [listen]}],
            reading=[{"id": "r", "part": "Part 5", "questions": [read]}],
        )
        self.assertTrue(any("already used by" in error for error in data["structuralErrors"]))

    def test_part5_requires_unique_question_ids_and_option_explanations(self):
        bank = {
            "bankId": "p5",
            "questions": [
                {"id": "same", "sentence": "The team will _____ the form.",
                 "choices": ["complete", "completion", "completely", "completed"], "answerIndex": 0,
                 "explanation": "Verb form required.", "optionExplanations": ["a", "b", "c", "d"]},
                {"id": "same", "sentence": "The team will _____ the report.",
                 "choices": ["submit", "submission", "submitting", "submitted"], "answerIndex": 0,
                 "explanation": "Verb form required.", "optionExplanations": ["a", "", "c", "d"]},
            ],
        }
        errors = fixture(p5=bank)["structuralErrors"]
        self.assertTrue(any("duplicate stable question id" in error for error in errors))
        self.assertTrue(any("option explanation must be non-empty" in error for error in errors))

    def test_missing_editorial_status_is_unclassified_and_never_approved(self):
        legacy = [{
            "id": "legacy-unit", "part": "Part 1",
            "questions": [question("legacy-q")],
        }]
        data = fixture(listening=legacy)
        self.assertEqual(data["banks"]["listening"]["approvedForMock"], 0)
        self.assertEqual(data["banks"]["listening"]["humanReviewRequired"], 1)
        self.assertTrue(any("missing editorialStatus" in flag for flag in data["policyFlags"]))

    def test_reserve_and_unknown_editorial_statuses_are_never_approved(self):
        reserve = [{
            "id": "reserve-unit", "part": "Part 1",
            "editorialStatus": "reserve-pending-independent-review",
            "questions": [question("reserve-q")],
        }]
        data = fixture(listening=reserve)
        self.assertEqual(data["banks"]["listening"]["approvedForMock"], 0)
        self.assertEqual(data["banks"]["listening"]["humanReviewRequired"], 1)
        unknown = [{
            "id": "unknown-unit", "part": "Part 1",
            "editorialStatus": "editorial-status-not-recognized",
            "questions": [question("unknown-q")],
        }]
        blocked = fixture(listening=unknown)
        self.assertEqual(blocked["banks"]["listening"]["approvedForMock"], 0)
        self.assertEqual(blocked["banks"]["listening"]["blocked"], 1)
        self.assertEqual(len(blocked["policyFlags"]), 1)

    def test_practice_only_banks_never_enter_mock(self):
        data = fixture()
        self.assertTrue(data["banks"]["separatePart5"]["practiceOnly"])
        self.assertTrue(data["banks"]["grammar"]["practiceOnly"])
        self.assertEqual(data["banks"]["separatePart5"]["approvedForMock"], 0)
        self.assertEqual(data["banks"]["grammar"]["approvedForMock"], 0)

    def test_audit_is_read_only_and_summary_cli_emits_json(self):
        tracked = [ROOT / path for path in MODULE.SOURCE_FILES.values()]
        before = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in tracked}
        result = subprocess.run(
            [sys.executable, str(ROOT / "tools/audit-assessment-bank-contracts.py"), "--summary-json"],
            cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
        )
        summary = json.loads(result.stdout)
        after = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in tracked}
        self.assertEqual(before, after)
        self.assertTrue(summary["sourcesUnchanged"])
        self.assertEqual(summary["totals"]["questions"], 847)
        self.assertEqual(summary["structuralErrorCount"], 0)
        self.assertEqual(summary["policyFlagCount"], 91)
        self.assertEqual(summary["blockingPolicyFlagCount"], 0)


if __name__ == "__main__":
    unittest.main()
