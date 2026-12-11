"""Regression checks for the guided B1 / B2 / C1 intermediate-to-advanced pathway."""
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class B1C1LearningPathwayTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from helpers import read_all_js
        cls.data = json.loads((ROOT / "data/learning-path/b1-c1.json").read_text(encoding="utf-8"))
        cls.foundation = json.loads((ROOT / "data/learning-path/pre-a1-a1.json").read_text(encoding="utf-8"))
        cls.app = read_all_js(ROOT)
        cls.sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        cls.workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")

    def test_stage_counts_ids_and_order(self):
        lessons = self.data.get("lessons", [])
        self.assertEqual(len(lessons), 30)
        ids = [row["id"] for row in lessons]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(re.fullmatch(r"(?:b1|b2|c1)-[a-z0-9-]+", value) for value in ids))
        for level, prefix in (("B1", "b1-"), ("B2", "b2-"), ("C1", "c1-")):
            stage_lessons = [row for row in lessons if row.get("level") == level]
            self.assertEqual(len(stage_lessons), 10, level)
            self.assertEqual([row.get("order") for row in stage_lessons], list(range(1, 11)), level)
            self.assertTrue(all(row["id"].startswith(prefix) for row in stage_lessons), level)

    def test_each_lesson_has_complete_teaching_recognition_and_application(self):
        question_ids = []
        app_ids = []
        for lesson in self.data["lessons"]:
            with self.subTest(lesson=lesson["id"]):
                self.assertTrue(lesson["title"])
                self.assertTrue(lesson["objective"])
                self.assertTrue(lesson["explanation"])
                self.assertTrue(lesson["focus"])
                self.assertTrue(lesson["tip"])
                self.assertGreaterEqual(len(lesson.get("examples", [])), 2)
                self.assertEqual(len(lesson["choices"]), 4)
                self.assertIn(lesson["answerIndex"], range(4))
                self.assertTrue(lesson["rationale"])

                bank = lesson.get("questionBank", [])
                self.assertEqual(len(bank), 3)
                for q in bank:
                    self.assertEqual(len(q["choices"]), 4)
                    self.assertIn(q["answerIndex"], range(4))
                    self.assertTrue(q["rationale"])
                    question_ids.append(q["id"])

                task = lesson.get("applicationTask")
                self.assertIsNotNone(task)
                self.assertEqual(task["id"], f"{lesson['id']}::apply1")
                self.assertEqual(len(task["choices"]), 4)
                self.assertIn(task["answerIndex"], range(4))
                self.assertTrue(task["prompt"] and task["rationale"] and task["focus"])
                app_ids.append(task["id"])

        self.assertEqual(len(question_ids), 90)
        self.assertEqual(len(question_ids), len(set(question_ids)))
        self.assertEqual(len(app_ids), 30)
        self.assertEqual(len(app_ids), len(set(app_ids)))

    def test_answer_positions_are_balanced_per_stage(self):
        for level in ("B1", "B2", "C1"):
            stage = [row for row in self.data["lessons"] if row["level"] == level]
            rec_answers = [q["answerIndex"] for row in stage for q in row["questionBank"]]
            app_answers = [row["applicationTask"]["answerIndex"] for row in stage]
            rec_counts = [rec_answers.count(i) for i in range(4)]
            app_counts = [app_answers.count(i) for i in range(4)]
            self.assertLessEqual(max(rec_counts) - min(rec_counts), 1, f"{level} rec {rec_counts}")
            self.assertLessEqual(max(app_counts) - min(app_counts), 1, f"{level} app {app_counts}")

    def test_foundation_pre_a1_a1_a2_contract_untouched(self):
        self.assertEqual(len(self.foundation["lessons"]), 23)
        foundation_ids = {row["id"] for row in self.foundation["lessons"]}
        b1c1_ids = {row["id"] for row in self.data["lessons"]}
        self.assertEqual(foundation_ids & b1c1_ids, set())

    def test_runtime_wiring_sw_and_workflow_registration(self):
        self.assertIn("./data/learning-path/b1-c1.json", self.app)
        self.assertIn("const stageOrder = { 'PRE-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };", self.app)
        self.assertIn("['PRE-A1', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(level)", self.app)
        self.assertIn('"./data/learning-path/b1-c1.json"', self.sw)
        self.assertIn("test_learning_pathway_b1_c1.py", self.workflow)


if __name__ == "__main__":
    unittest.main()
