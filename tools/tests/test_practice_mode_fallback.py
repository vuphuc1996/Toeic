"""Regression checks for review mode availability and flashcard result layering."""
import json
import re
import string
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
APP = read_all_js(ROOT)
PRACTICE_JS = (ROOT / "assets/js/ui/practice.js").read_text(encoding="utf-8")
MODAL_JS = (ROOT / "assets/js/ui/modal.js").read_text(encoding="utf-8")
FLASHCARDS_JS = (ROOT / "assets/js/ui/flashcards.js").read_text(encoding="utf-8")
CSS = read_all_css(ROOT)


def load_json(relative_path):
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


class PracticeModeFallbackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.words = [
            word
            for letter in string.ascii_uppercase
            for word in load_json(f"data/vocabulary/{letter}.json").get("words", [])
        ]
        cls.word_by_id = {str(word.get("id")): word for word in cls.words}
        cls.bank = load_json("data/practice/part5-sentence-completion.json")
        cls.app = APP

    def test_part5_review_targets_resolve_against_release_vocabulary(self):
        questions = self.bank.get("questions", [])
        self.assertTrue(questions, "Part 5 review bank must not be empty")
        missing = sorted({str(row.get("wordId")) for row in questions if str(row.get("wordId")) not in self.word_by_id})
        self.assertEqual(missing, [], f"Part 5 targets missing from immutable release vocabulary: {missing}")

    def test_part5_question_pool_restores_hidden_local_targets_from_base_release(self):
        start = PRACTICE_JS.index("export function getSentenceCompletionWordPool()")
        end = PRACTICE_JS.index("export function isPracticeModeAvailable(", start)
        helper = PRACTICE_JS[start:end]
        self.assertIn("getPracticeVocabulary()", helper)
        self.assertIn("state.baseWords", helper)
        self.assertIn("state.sentenceCompletionItems", helper)
        self.assertIn("if (id && !byId.has(id) && baseById.has(id)) byId.set(id, baseById.get(id))", helper)
        self.assertRegex(
            " ".join(PRACTICE_JS.split()),
            r"chooseSentenceCompletionQuestion\(\s*state\.sentenceCompletionItems,\s*getSentenceCompletionWordPool\(\)",
        )

    def test_vocabulary_review_uses_base_data_when_local_effective_pool_is_empty(self):
        start = PRACTICE_JS.index("export function getPracticeVocabulary()")
        end = PRACTICE_JS.index("export function getSentenceCompletionWordPool(", start)
        helper = PRACTICE_JS[start:end]
        self.assertIn("state.words", helper)
        self.assertIn("state.baseWords", helper)
        self.assertRegex(helper, r"state\.words\)\s*&&\s*state\.words\.length\s*\?\s*state\.words\s*:\s*Array\.isArray\(state\.baseWords\)")
        self.assertIn(
            "const vocabulary = getPracticeVocabulary()",
            PRACTICE_JS[PRACTICE_JS.index("export function choosePracticeWord("):PRACTICE_JS.index("export function shuffle(")],
        )

    def test_unavailable_selected_mode_retries_smart_and_common_modes(self):
        start = PRACTICE_JS.index("export function practiceModeFallbacks(")
        end = PRACTICE_JS.index("export function choosePracticeWord(", start)
        helper = PRACTICE_JS[start:end]
        for mode in ("random", "word-to-meaning", "meaning-to-word", "missing", "pos", "verb", "synonym", "antonym"):
            self.assertIn(f"'{mode}'", helper)
        next_question = PRACTICE_JS[PRACTICE_JS.index("export async function nextQuestion("):PRACTICE_JS.index("export async function skipQuestion(")]
        self.assertIn("for (const candidate of practiceModeFallbacks(requestedMode))", next_question)
        self.assertIn("if (q) {", next_question)
        self.assertIn("actualMode = candidate;", next_question)
        self.assertIn("syncPracticeModeSelection(actualMode)", next_question)
        self.assertIn("Dạng ${requestedLabel} chưa có câu phù hợp. Đã chuyển sang ${fallbackLabel}", next_question)

    def test_practice_focus_header_uses_the_actual_fallback_question_mode(self):
        start = PRACTICE_JS.index("export function startPracticeFocus(")
        end = PRACTICE_JS.index("export function getWordProgress(", start)
        block = PRACTICE_JS[start:end]
        self.assertIn("nextQuestion(mode, forcedItemId).then(started =>", block)
        self.assertIn("const actualMode = state.currentQuestion?.mode || mode", block)
        self.assertIn("updatePracticeFocusHeader(actualMode)", block)

    def test_flashcard_confirmation_reuses_learning_focus_without_duplicate_modal(self):
        body = MODAL_JS[MODAL_JS.index("export function assessmentResultBodyMarkup("):MODAL_JS.index("export function showAssessmentResultInLearningFocus(")]
        self.assertIn("data-assessment-confirm", body)
        focus_surface = MODAL_JS[MODAL_JS.index("export function showAssessmentResultInLearningFocus("):MODAL_JS.index("export function restoreAssessmentResultLearningFocus(")]
        self.assertIn("if (!uiRefs.learningFocusState.active", focus_surface)
        self.assertIn("hideModalLayer()", focus_surface)
        self.assertIn("assessment-result-inline", focus_surface)
        self.assertIn("host.append(panel)", focus_surface)
        self.assertIn("panel.querySelector('[data-assessment-confirm]')?.focus()", focus_surface)
        result_dispatch = MODAL_JS[MODAL_JS.index("export function showAssessmentResultModal("):MODAL_JS.index("export function closeAssessmentResultModal(")]
        self.assertIn("if (showAssessmentResultInLearningFocus({ eyebrow, title, bodyMarkup })) return", result_dispatch)
        self.assertIn("dataset.modalType = 'assessment-result'", result_dispatch, "Non-Learning-Focus flows retain the modal fallback")
        finish = FLASHCARDS_JS[FLASHCARDS_JS.index("export async function finishFlashQuiz("):FLASHCARDS_JS.index("export async function confirmFlashQuizResult(")]
        self.assertIn("showAssessmentResultModal", finish)
        self.assertIn("state.flashQuizAnswers.length !== ss.quiz.length", finish)
        confirm = FLASHCARDS_JS[FLASHCARDS_JS.index("export async function confirmFlashQuizResult("):]
        self.assertIn("await dbSet('flashProgress', state.flashProgress)", confirm)
        self.assertIn("closeAssessmentResultModal()", confirm)
        self.assertLess(confirm.index("await dbSet('flashProgress'"), confirm.index("closeAssessmentResultModal()"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
