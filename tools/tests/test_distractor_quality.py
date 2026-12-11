import importlib.util
import json
import re
import unittest
from collections import Counter
from pathlib import Path

from helpers import PART7_BASELINE_QUESTION_COUNTS_V232, read_all_js

ROOT = Path(__file__).resolve().parents[2]


class DistractorQualityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.listening = json.loads((ROOT / 'data/listening/listening-library.json').read_text(encoding='utf-8'))['listening']
        cls.reading = json.loads((ROOT / 'data/readings/reading-library.json').read_text(encoding='utf-8'))['readings']

    @staticmethod
    def find(items, item_id):
        return next(item for item in items if item['id'] == item_id)

    def test_current_distractor_audit_scope_contains_264_part3_part4_part7_questions(self):
        p3 = [x for x in self.listening if x.get('part') == 'Part 3' and x.get('editorialStatus') != 'reserve-pending-independent-review']
        p4 = [x for x in self.listening if x.get('part') == 'Part 4' and x.get('editorialStatus') != 'reserve-pending-independent-review']
        p7 = [x for x in self.reading if x.get('part') == 'Part 7']
        self.assertEqual(sum(len(x.get('questions', [])) for x in p3), 39)
        p4_mock_eligible = [q for unit in p4 for q in unit.get('questions', []) if q.get('mockEligible') is not False]
        self.assertEqual(len(p4_mock_eligible), 30)
        self.assertEqual(sum(len(x.get('questions', [])) for x in p7), 195)
        self.assertEqual(sum(len(x.get('questions', [])) for x in p3) + len(p4_mock_eligible) + sum(len(x.get('questions', [])) for x in p7), 264)
        practice_only = [(unit, q) for unit in p4 for q in unit.get('questions', []) if q.get('mockEligible') is False]
        self.assertEqual(len(practice_only), 13)
        self.assertTrue(all(unit.get('id', '').startswith('part4-') for unit, _ in practice_only))

    def test_reviewed_questions_have_four_unique_choices_and_valid_keys(self):
        scope = [x for x in self.listening if x.get('part') in ('Part 3', 'Part 4')]
        scope += [x for x in self.reading if x.get('part') == 'Part 7']
        for item in scope:
            for qn, question in enumerate(item.get('questions', []), 1):
                choices = question.get('choices', [])
                self.assertEqual(len(choices), 4, f"{item['id']} Q{qn}")
                normalized = [re.sub(r'[^a-z0-9]+', '', choice.casefold()) for choice in choices]
                self.assertEqual(len(normalized), len(set(normalized)), f"{item['id']} Q{qn}")
                self.assertIn(question.get('answerIndex'), range(4), f"{item['id']} Q{qn}")

    def test_twelve_revised_keys_and_original_answer_positions_are_preserved(self):
        expected = [
            (self.listening, 'part3-hotel-reservation', 0, 1, 'extend the guest'),
            (self.listening, 'part3-client-presentation', 2, 2, 'chart comparing'),
            (self.listening, 'part4-training-registration', 0, 0, 'respond to customer inquiries'),
            (self.reading, 'business-travel', 1, 0, 'boarding passes and hotel receipts'),
            (self.reading, 'customer-refund-email', 0, 1, 'replacement or instructions'),
            (self.reading, 'supplier-invoice-followup', 0, 1, 'quantity needs verification'),
            (self.reading, 'double-passage-order', 0, 1, 'incorrectly labeled carton'),
            (self.reading, 'part7-double-equipment-order', 0, 0, 'arrive on schedule'),
            (self.reading, 'part7-single-training-email', 0, 0, 'customer accounts and inquiries'),
            (self.reading, 'training-announcement', 0, 1, 'communicate with customers'),
            (self.reading, 'part7-triple-regional-sales-meeting', 0, 0, 'customer-retention report'),
            (self.reading, 'part7-triple-facility-renovation', 2, 0, 'notify security in advance'),
        ]
        for items, item_id, q_index, expected_index, text in expected:
            item = self.find(items, item_id)
            question = item['questions'][q_index]
            self.assertEqual(question['answerIndex'], expected_index, item_id)
            self.assertIn(text, question['choices'][expected_index].casefold(), item_id)
        self.assertEqual(len(expected), 12)

    def test_answer_positions_are_balanced_after_audited_choice_reorder(self):
        expected = {
            'Part 3': Counter({0: 10, 1: 10, 2: 10, 3: 9}),
            'Part 4': Counter({0: 8, 1: 8, 2: 7, 3: 7}),
            'Part 7': Counter({0: 16, 1: 16, 2: 16, 3: 15}),
        }
        actual = Counter()
        for item in self.listening + self.reading:
            if item.get('part') not in expected or item.get('editorialStatus') == 'reserve-pending-independent-review':
                continue
            questions = item.get('questions', [])
            if item.get('part') == 'Part 7':
                # Historical answer-position balance applies to the original 63 questions only.
                questions = questions[:PART7_BASELINE_QUESTION_COUNTS_V232.get(item.get('id'), 0)]
            for question in questions:
                if question.get('mockEligible') is False:
                    continue
                actual[(item['part'], question['answerIndex'])] += 1
        for part, distribution in expected.items():
            for index in range(4):
                self.assertEqual(actual[(part, index)], distribution[index], (part, index))
        history = (ROOT / 'docs/archive/PROJECT_HISTORY.md').read_text(encoding='utf-8')
        self.assertIn('TOEIC Distractor & Answer-Uniqueness Audit', history)
        self.assertIn('Reviewed 132 questions', history)
        self.assertIn('exactly one defensible answer', history)


    def test_batch_013_reserve_questions_are_not_in_the_old_balance_certificate(self):
        reserve = [x for x in self.listening if x.get('editorialStatus') == 'reserve-pending-independent-review']
        self.assertEqual(sum(len(x.get('questions', [])) for x in reserve if x['part'] == 'Part 3'), 84)
        self.assertEqual(sum(len(x.get('questions', [])) for x in reserve if x['part'] == 'Part 4'), 72)
        self.assertEqual(sum(len(x.get('questions', [])) for x in reserve if x['part'] == 'Part 2'), 36)
        self.assertEqual(sum(len(x.get('questions', [])) for x in reserve), 196)
        self.assertEqual(sum(len(x.get('questions', [])) for x in reserve if x['part'] == 'Part 1'), 4)
        batch027 = [x for x in reserve if x.get('editorialBatch') == '027']
        self.assertEqual(len(batch027), 16)
        self.assertEqual(sum(len(x.get('questions', [])) for x in batch027), 32)
        batch014 = [x for x in reserve if x.get('editorialBatch') == '014']
        self.assertEqual(len(batch014), 9)
        self.assertEqual(sum(len(x.get('questions', [])) for x in batch014), 17)
        batch015 = [x for x in reserve if x.get('editorialBatch') == '015']
        self.assertEqual(len(batch015), 34)
        self.assertEqual(sum(len(x.get('questions', [])) for x in batch015), 70)
        self.assertEqual(Counter(x['part'] for x in batch015), Counter({'Part 2': 16, 'Part 3': 11, 'Part 4': 7}))
        for item in reserve:
            expected_choice_count = 3 if item['part'] == 'Part 2' else 4
            for q in item['questions']:
                self.assertEqual(len(q['choices']), expected_choice_count, item['id'])
                self.assertEqual(len(q['choices']), len(set(q['choices'])), item['id'])
                self.assertIn(q['answerIndex'], range(expected_choice_count), item['id'])

    def test_learning_progress_stages_choice_and_commits_after_complete_set(self):
        app = read_all_js(ROOT)
        progress = (ROOT / 'assets/js/practice-progress.js').read_text(encoding='utf-8')
        stage = app[app.index('export async function stagePracticeBatchAnswer('):app.index('export async function confirmPracticeBatchResult(', app.index('export async function stagePracticeBatchAnswer('))]
        confirm = app[app.index('export async function confirmPracticeBatchResult('):app.index('export function renderGrammarLibrary(', app.index('export async function confirmPracticeBatchResult('))]
        self.assertIn('stagePracticeChoice(batch.progress, index, choiceIndex, now, startedAt)', stage)
        self.assertNotIn('recordPracticeAnswer(', stage, 'answer selection must stay a draft until the complete set is confirmed')
        self.assertIn('commitPracticeDraftSet(batch.progress, batch.questions', confirm)
        self.assertIn('recordPracticeAnswer(p, index, record)', progress)
        self.assertIn('draftAnswers', progress)
        self.assertIn('attemptHistory', app)
        self.assertIn('retryPracticeQuestion', app)


    def test_distractor_integrity_guard_rejects_prefix_leaks_and_missing_explanations(self):
        spec = importlib.util.spec_from_file_location("audit_distractors", ROOT / "tools/audit-distractors.py")
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)

        clean = {
            "choices": ["Check the invoice", "Call maintenance", "Schedule a briefing", "File a receipt"],
            "answerIndex": 0,
            "explanation": "Người nói yêu cầu kiểm tra hóa đơn trước khi thanh toán.",
        }
        self.assertEqual(mod.check_question_integrity("sample-unit", 1, clean), [])

        leaked = dict(clean, choices=["(A) Check the invoice", "Call maintenance", "Schedule a briefing", "File a receipt"])
        self.assertTrue(any("option-letter prefix" in e for e in mod.check_question_integrity("sample-unit", 1, leaked)))

        no_exp = dict(clean, explanation="   ")
        self.assertTrue(any("missing non-empty explanation" in e for e in mod.check_question_integrity("sample-unit", 1, no_exp)))

        for item in [x for x in self.listening if x.get("part") in ("Part 3", "Part 4")] + [x for x in self.reading if x.get("part") == "Part 7"]:
            for qn, q in enumerate(item.get("questions", []), 1):
                self.assertEqual(mod.check_question_integrity(item["id"], qn, q), [])


if __name__ == '__main__':
    unittest.main()
