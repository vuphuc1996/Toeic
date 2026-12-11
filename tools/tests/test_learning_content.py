"""Dataset-level regression tests for the TOEIC L&R libraries."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

def load(rel):
    return json.loads((ROOT / rel).read_text(encoding='utf-8'))

class LearningContentTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.listening = load('data/listening/listening-library.json').get('listening', [])
        cls.reading = load('data/readings/reading-library.json').get('readings', [])
        cls.grammar = load('data/grammar/lessons.json').get('lessons', [])

    def test_listening_ids_are_unique(self):
        ids = [x.get('id') for x in self.listening]
        self.assertTrue(all(ids))
        self.assertEqual(len(ids), len(set(ids)))

    def test_all_four_listening_parts_exist(self):
        self.assertEqual({f'Part {i}' for i in range(1, 5)}, {x.get('part') for x in self.listening})

    def test_part1_has_minimum_eight_photograph_items(self):
        p1 = [x for x in self.listening if x.get('part') == 'Part 1']
        self.assertGreaterEqual(len(p1), 8)
        self.assertTrue(all(x.get('contentSource') == 'original-editorial' for x in p1))
        self.assertTrue(all(x.get('visualType') == 'photograph' and x.get('photo') for x in p1))

    def test_part1_images_exist_and_have_one_question(self):
        p1 = [x for x in self.listening if x.get('part') == 'Part 1']
        for item in p1:
            photo = item.get('photo', '')
            self.assertNotIn('image', item, f"{item.get('id')} must use the JPG-only Part 1 contract")
            self.assertRegex(photo, r'^\./assets/listening/part1-[a-z-]+\.jpg$')
            self.assertEqual(item.get('visualType'), 'photograph')
            self.assertEqual(len(item.get('questions', [])), 1)
            self.assertEqual(len(item.get('segments', [])), 4)

    def test_part1_answer_positions_are_distributed(self):
        answers = {x['questions'][0]['answerIndex'] for x in self.listening if x.get('part') == 'Part 1'}
        self.assertGreaterEqual(len(answers), 3)

    def test_part1_explanations_name_the_actual_answer_letter(self):
        for item in self.listening:
            if item.get('part') != 'Part 1':
                continue
            q = item['questions'][0]
            letter = 'ABCD'[q['answerIndex']]
            self.assertIn(f'Đáp án {letter}', q.get('explanation', ''))

    def test_all_listening_questions_have_valid_choices_and_explanations(self):
        for item in self.listening:
            for q in item.get('questions', []):
                expected = 3 if item.get('part') == 'Part 2' else 4
                self.assertEqual(len(q.get('choices', [])), expected, item.get('id'))
                self.assertIn(q.get('answerIndex'), range(expected), item.get('id'))
                self.assertTrue(q.get('question', '').strip())
                self.assertTrue(q.get('explanation', '').strip())

    def test_reading_ids_are_unique_and_every_part_exists(self):
        ids = [x.get('id') for x in self.reading]
        self.assertTrue(all(ids))
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual({'Part 5', 'Part 6', 'Part 7'}, {x.get('part') for x in self.reading})

    def test_all_reading_items_have_document_type_and_source(self):
        for item in self.reading:
            self.assertTrue(item.get('documentType'), item.get('id'))
            self.assertIn(item.get('contentSource'), ('original-editorial', 'licensed', 'official-permission'))

    def test_part6_blank_count_matches_question_count(self):
        import re
        for item in self.reading:
            if item.get('part') == 'Part 6':
                markers = re.findall(r'\[(\d+)\]', item.get('passage', ''))
                self.assertEqual(len(markers), len(item.get('questions', [])), item.get('id'))

    def test_part7_has_single_or_multiple_document_text(self):
        p7 = [x for x in self.reading if x.get('part') == 'Part 7']
        self.assertGreaterEqual(len(p7), 10)
        self.assertTrue(all(x.get('passage', '').strip() or x.get('documents') for x in p7))

    def test_all_reading_questions_have_four_choices_and_explanations(self):
        for item in self.reading:
            for q in item.get('questions', []):
                self.assertEqual(len(q.get('choices', [])), 4)
                self.assertIn(q.get('answerIndex'), range(4))
                self.assertTrue(q.get('question', '').strip())
                self.assertTrue(q.get('explanation', '').strip())

    def test_listening_reserve_batch_014_has_unique_unit_and_choice_ids(self):
        batch = [x for x in self.listening if x.get('editorialBatch') == '014']
        unit_ids = [x['id'] for x in batch]
        self.assertEqual(len(unit_ids), len(set(unit_ids)))
        choice_ids = [cid for item in batch for q in item.get('questions', []) for cid in q.get('choiceIds', [])]
        self.assertEqual(len(choice_ids), len(set(choice_ids)))
        self.assertEqual(sum(len(x.get('questions', [])) for x in batch), 17)
        self.assertEqual({x['id'] for x in batch}, {
            'part2-vendor-credit-note','part2-warehouse-shipment-hold','part2-purchase-order-return',
            'part2-orientation-leader','part2-inventory-report-frequency',
            'part3-printer-maintenance-contract','part3-branch-inventory-transfer',
            'part4-expense-reimbursement-procedure','part4-new-employee-orientation-room-change'
        })

    def test_question_pool_meets_one_form_blueprint(self):
        listen = {f'Part {i}': 0 for i in range(1, 5)}
        for item in self.listening:
            listen[item['part']] += len(item.get('questions', []))
        self.assertGreaterEqual(listen['Part 1'], 6)
        self.assertGreaterEqual(listen['Part 2'], 25)
        self.assertGreaterEqual(listen['Part 3'], 39)
        self.assertGreaterEqual(listen['Part 4'], 30)
        self.assertGreaterEqual(sum(listen.values()), 100)

        read = {f'Part {i}': 0 for i in range(5, 8)}
        p7_single = p7_multiple = 0
        for item in self.reading:
            count = len(item.get('questions', []))
            read[item['part']] += count
            if item['part'] == 'Part 7':
                if item.get('documentType') in ('DOUBLE PASSAGE', 'TRIPLE PASSAGE'):
                    p7_multiple += count
                else:
                    p7_single += count
        self.assertGreaterEqual(read['Part 5'], 30)
        self.assertGreaterEqual(read['Part 6'], 16)
        self.assertGreaterEqual(p7_single, 29)
        self.assertGreaterEqual(p7_multiple, 25)
        self.assertGreaterEqual(sum(read.values()), 100)

    def test_part3_and_part4_mock_eligible_sets_preserve_three_question_talks(self):
        practice_only = []
        for item in self.listening:
            if item.get('part') not in ('Part 3', 'Part 4'):
                continue
            questions = item.get('questions', [])
            eligible = [q for q in questions if q.get('mockEligible') is not False]
            self.assertEqual(len(eligible), 3, item.get('id'))
            self.assertEqual(len(questions) - len(eligible), sum(q.get('mockEligible') is False for q in questions), item.get('id'))
            practice_only.extend((item, q) for q in questions if q.get('mockEligible') is False)
        self.assertEqual(len(practice_only), 13)
        self.assertTrue(all(item.get('part') == 'Part 4' for item, _ in practice_only))
        self.assertTrue(all(question.get('mockEligible') is False for _, question in practice_only))

    def test_part3_conversations_have_multiple_speakers(self):
        for item in self.listening:
            if item.get('part') == 'Part 3':
                speakers = {s.get('speaker') for s in item.get('segments', []) if s.get('speaker')}
                self.assertGreaterEqual(len(speakers), 2, item.get('id'))

    def test_all_part7_multi_document_questions_are_tagged(self):
        multi = [x for x in self.reading if x.get('part') == 'Part 7' and x.get('documentType') in ('DOUBLE PASSAGE', 'TRIPLE PASSAGE')]
        self.assertGreaterEqual(sum(len(x.get('questions', [])) for x in multi), 25)
        self.assertTrue(all(len(x.get('documents', [])) == (2 if x.get('documentType') == 'DOUBLE PASSAGE' else 3) for x in multi))
        self.assertTrue(all(all(d.get('label', '').strip() and d.get('content', '').strip() for d in x['documents']) for x in multi))

    def test_listening_and_reading_rationales_are_written_in_vietnamese(self):
        import re
        vietnamese = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíịòóỏõọồốổỗộờớởợùúủũụừứửữựỳýỷỹỵ]", re.I)
        vietnamese_words = re.compile(r"\b(là|vì|do|nên|được|cần|khi|trong|tại|theo|sau|trước|để|cũng|phải|chỉ|có|không|nêu|cho|người|một|của|với|bằng|từ|nhờ|đây|bài|câu|chủ|động|danh|tính|trạng)\b", re.I)
        for library_name, items in (("Listening", self.listening), ("Reading", self.reading)):
            for item in items:
                for index, question in enumerate(item.get("questions", []), 1):
                    rationale = question.get("explanation", "")
                    self.assertRegex(rationale, vietnamese,
                                     f"{library_name} {item.get('id')} Q{index} needs Vietnamese characters")
                    self.assertRegex(rationale, vietnamese_words,
                                     f"{library_name} {item.get('id')} Q{index} must be explained in Vietnamese, not merely contain an accented English word")

    def test_part1_prompts_identify_photographs_not_illustrations(self):
        for item in self.listening:
            if item.get("part") == "Part 1":
                for question in item.get("questions", []):
                    self.assertIn("photograph", question.get("question", "").lower())
                    self.assertNotIn("illustration", question.get("question", "").lower())

    def test_part1_rendering_uses_only_declared_jpg_photos(self):
        from helpers import read_all_css, read_all_js
        app_js = read_all_js(ROOT)
        css = read_all_css(ROOT)
        self.assertIn("const photoSrc = item.part === 'Part 1' ? item.photo : '';", app_js)
        self.assertRegex(" ".join(app_js.split()), r'src="\$\{escapeHtml\(\s*photoSrc\s*\)\}"')
        self.assertNotIn("data-fallback-src", app_js)
        self.assertNotIn("SVG dự phòng", app_js)
        self.assertIn("src=\"${escapeHtml(group.photo)}\"", app_js)
        self.assertIn("ẢNH CHỤP", app_js)
        self.assertIn("part1-photo-frame", app_js)
        self.assertIn(".part1-photo-frame", css)
        self.assertNotIn("Nội dung bổ sung · đang chờ kiểm duyệt độc lập · chưa dùng trong Mock Exam", app_js)

    def test_part1_audio_keys_match_the_selected_photo_actions(self):
        checks = {
            'part1-reception-plant': (1, 'A woman is watering a potted plant indoors.'),
            'part1-restaurant-setting': (2, 'A restaurant employee is setting the table.'),
            'part1-photocopier': (3, 'An employee is operating a photocopier.'),
            'part1-office-cleaning': (0, 'A maintenance worker is sweeping the floor in a hallway.'),
        }
        for ident, (index, expected) in checks.items():
            item = next(x for x in self.listening if x.get('id') == ident)
            self.assertEqual(item['questions'][0]['answerIndex'], index)
            self.assertEqual(item['segments'][index]['text'], expected)

    def test_part1_photo_paths_are_cached_as_optional_assets(self):
        sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
        for item in self.listening:
            if item.get('part') == 'Part 1':
                self.assertIn(item['photo'], sw)

    def test_part1_photo_attribution_covers_every_part1_item(self):
        import csv
        attribution = ROOT / 'assets/listening/ATTRIBUTION.csv'
        with attribution.open(encoding='utf-8-sig', newline='') as handle:
            rows = list(csv.DictReader(handle))
        p1_ids = {x['id'] for x in self.listening if x.get('part') == 'Part 1'}
        self.assertEqual({r['question_id'] for r in rows}, p1_ids)
        for row in rows:
            self.assertTrue(row['photographer'].strip())
            self.assertTrue(row['source_type'].strip())
            self.assertTrue(row['provider'].strip())
            if row['source_type'] == 'licensed-stock':
                self.assertIn('pexels.com/photo/', row['source_page'])
                self.assertIn('pexels.com/license', row['license'])
            elif row['source_type'] == 'ai-generated':
                self.assertIn('AI-generated', row['license'])
                self.assertTrue(row['usage_basis'].strip())
            else:
                self.fail(f"Unsupported attribution source type: {row['source_type']}")

    def test_part1_has_no_svg_fallbacks_in_records_service_worker_or_assets(self):
        from helpers import read_all_js
        sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
        app_js = read_all_js(ROOT)
        p1 = [item for item in self.listening if item.get('part') == 'Part 1']
        self.assertTrue(all('image' not in item for item in p1))
        self.assertNotIn('part1-', sw.split('const REQUIRED = ', 1)[1].split(';', 1)[0])
        self.assertNotIn('data-fallback-src', app_js)
        self.assertFalse(list((ROOT / 'assets/listening').glob('part1-*.svg')))

    def test_ai_generated_part1_photo_does_not_reference_deleted_svg(self):
        item = next(x for x in self.listening if x.get('id') == 'part1-office-cleaning')
        self.assertEqual(item.get('photoSourceType'), 'ai-generated')
        self.assertFalse(item.get('image'))
        self.assertEqual(item.get('photo'), './assets/listening/part1-office-cleaning.jpg')
        sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
        self.assertNotIn('part1-office-cleaning.svg', sw)
        self.assertIn(item['photo'], sw)


    def test_part1_photo_actions_match_keyed_statements(self):
        expected = {
            'part1-meeting-documents': (0, 'Two employees are reviewing documents at a table.'),
            'part1-warehouse-box': (1, 'A worker is organizing cartons on a warehouse shelf.'),
            'part1-technician-inspection': (2, 'A technician is repairing an air-conditioning unit outdoors.'),
            'part1-airport-suitcase': (3, 'A traveler is pulling a suitcase through the terminal.'),
            'part1-presentation-room': (0, 'A presentation screen has been set up at the front of the room.'),
            'part1-reception-plant': (1, 'A woman is watering a potted plant indoors.'),
            'part1-restaurant-setting': (2, 'A restaurant employee is setting the table.'),
            'part1-photocopier': (3, 'An employee is operating a photocopier.'),
            'part1-office-cleaning': (0, 'A maintenance worker is sweeping the floor in a hallway.'),
        }
        for ident, (answer, statement) in expected.items():
            item = next(x for x in self.listening if x.get('id') == ident)
            self.assertEqual(item['questions'][0]['answerIndex'], answer, ident)
            self.assertEqual(item['segments'][answer]['text'], statement, ident)
            self.assertIn(f'Đáp án {"ABCD"[answer]}', item['questions'][0]['explanation'], ident)

    def test_listening_reserve_batch_counts_and_units(self):
        counts = {
            f'Part {i}': sum(
                sum(1 for q in x.get('questions', []) if q.get('mockEligible') is not False)
                for x in self.listening if x.get('part') == f'Part {i}'
            )
            for i in range(1, 5)
        }
        self.assertEqual(counts, {'Part 1': 12, 'Part 2': 61, 'Part 3': 123, 'Part 4': 102})
        p3 = next(x for x in self.listening if x.get('id') == 'part3-training-handouts')
        p4 = next(x for x in self.listening if x.get('id') == 'part4-east-elevator-maintenance')
        self.assertEqual(len(p3['segments']), 4)
        self.assertEqual(len(p3['questions']), 3)
        self.assertEqual(len({segment['speaker'] for segment in p3['segments']}), 2)
        self.assertEqual(len(p4['segments']), 1)
        self.assertEqual(len(p4['questions']), 3)

    def test_listening_batch_014_reserve_counts_and_units(self):
        batch = [x for x in self.listening if x.get('editorialBatch') == '014']
        self.assertEqual(len(batch), 9)
        self.assertEqual(sum(len(x.get('questions', [])) for x in batch), 17)
        expected = {'Part 2': 5, 'Part 3': 6, 'Part 4': 6}
        actual = {part: sum(len(x.get('questions', [])) for x in batch if x.get('part') == part) for part in expected}
        self.assertEqual(actual, expected)
        for item in batch:
            self.assertEqual(item.get('editorialStatus'), 'reserve-pending-independent-review', item['id'])
            self.assertEqual(item.get('contentSource'), 'original-editorial', item['id'])
            if item['part'] == 'Part 3':
                self.assertGreaterEqual(len({s.get('speaker') for s in item.get('segments', [])}), 2, item['id'])
            if item['part'] in ('Part 3', 'Part 4'):
                self.assertEqual(len(item.get('questions', [])), 3, item['id'])

    def test_reserve_question_ids_and_choice_ids_are_unique(self):
        new_ids = {'part2-monitor-delivery-arrival','part2-revised-budget-approval','part2-visitor-parking',
                   'part2-training-session-reschedule','part2-customer-survey-sent','part3-training-handouts',
                   'part4-east-elevator-maintenance'}
        chosen = [item for item in self.listening if item.get('id') in new_ids]
        self.assertEqual({item['id'] for item in chosen}, new_ids)
        all_choice_ids = []
        for item in chosen:
            for q in item.get('questions', []):
                self.assertTrue(q.get('explanation'))
                self.assertEqual(len(q['choiceIds']), len(q['choices']))
                self.assertEqual(len(q['choiceIds']), len(set(q['choiceIds'])))
                all_choice_ids.extend(q['choiceIds'])
        self.assertEqual(len(all_choice_ids), len(set(all_choice_ids)))

    def test_part2_invoice_distractors_are_distinct_from_the_answer(self):
        item = next(x for x in self.listening if x.get("id") == "part2-invoice-approval")
        question = item["questions"][0]
        self.assertEqual(question["choices"][question["answerIndex"]], "Not yet; Finance is still reviewing it.")
        self.assertNotEqual(question["choices"][0], question["choices"][2])
        self.assertNotIn("page two", question["choices"][0].lower())
        self.assertNotIn("second page", question["choices"][2].lower())


    def test_part2_display_prompt_is_consistent_and_translations_are_not_placeholders(self):
        import re
        part2 = [x for x in self.listening if x.get('part') == 'Part 2']
        self.assertGreaterEqual(len(part2), 25)
        for item in part2:
            self.assertEqual(item['questions'][0].get('question'), 'Choose the most appropriate response.', item.get('id'))
            translation = item.get('transcriptTranslation', '')
            self.assertTrue(translation.strip(), item.get('id'))
            self.assertNotRegex(translation, re.compile(r'nghe câu hỏi|lời nói tiếng anh|chọn phản hồi phù hợp nhất', re.I), item.get('id'))

    def test_part2_negative_tag_response_is_unambiguous(self):
        item = next(x for x in self.listening if x.get('id') == 'part2-room-unavailable')
        q = item['questions'][0]
        self.assertIn('That’s right', q['choices'][q['answerIndex']])
        self.assertIn('xác nhận', q['explanation'].lower())

    def test_part1_rationales_are_specific_to_the_photograph(self):
        for item in self.listening:
            if item.get("part") == "Part 1":
                rationale = item["questions"][0].get("explanation", "")
                self.assertNotIn("mô tả đúng hành động hoặc vật thể nổi bật", rationale)
                self.assertGreaterEqual(len(rationale), 100)

    def test_grammar_exercises_have_unique_lesson_ids_and_valid_answers(self):
        ids = [x.get('id') for x in self.grammar]
        self.assertTrue(all(ids))
        self.assertEqual(len(ids), len(set(ids)))
        self.assertGreaterEqual(len(self.grammar), 25)
        for lesson in self.grammar:
            for q in lesson.get('exercises', []):
                self.assertEqual(len(q.get('choices', [])), 4)
                self.assertIn(q.get('answerIndex'), range(4))
                self.assertTrue(q.get('explanation', '').strip())

    def test_all_listening_units_have_vietnamese_transcript_translation(self):
        expected_remediation = {
            'batch026-part3-vendor-call',
            'batch026-part3-training-room',
            'batch026-part3-invoice-correction',
            'batch026-part3-access-card',
            'batch026-part4-building-notice',
            'batch026-part4-travel-update',
            'batch026-part4-product-launch',
            'batch026-part4-policy-reminder',
        }
        for item in self.listening:
            self.assertTrue(item.get('transcriptTranslation', '').strip(), item.get('id'))
        actual = {item.get('id') for item in self.listening if item.get('id') in expected_remediation}
        self.assertEqual(actual, expected_remediation)

if __name__ == '__main__':
    unittest.main()
