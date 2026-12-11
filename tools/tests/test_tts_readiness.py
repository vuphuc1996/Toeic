import json
import re
import unittest
from pathlib import Path

from helpers import read_all_css, read_all_js

ROOT = Path(__file__).resolve().parents[2]
ALL_JS = read_all_js(ROOT)
TTS_JS = (ROOT / "assets/js/core/tts.js").read_text(encoding="utf-8")
MOCK_JS = (ROOT / "assets/js/ui/mock.js").read_text(encoding="utf-8")
LIB_JS = (ROOT / "assets/js/ui/libraries.js").read_text(encoding="utf-8")
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
CSS = read_all_css(ROOT)
WORKFLOW = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
LISTENING = json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))["listening"]


class SpeechReadinessTests(unittest.TestCase):
    def test_audio_start_is_immediate_and_watchdogs_are_defined(self):
        self.assertRegex(ALL_JS, r"SPEECH_START_TIMEOUT_MS\s*=\s*10000")
        self.assertRegex(ALL_JS, r"SPEECH_END_TIMEOUT_MIN_MS\s*=\s*20000")
        self.assertRegex(ALL_JS, r"PART1_TITLE_PAUSE_MS\s*=\s*1000")
        self.assertRegex(ALL_JS, r"PART1_LEAD_IN_PAUSE_MS\s*=\s*1000")
        self.assertRegex(ALL_JS, r"PART1_OPTION_LABEL_PAUSE_MS\s*=\s*1500")
        self.assertRegex(ALL_JS, r"PART1_OPTION_GAP_MS\s*=\s*1300")

    def test_voice_selector_refresh_helper_is_defined_and_used(self):
        self.assertRegex(TTS_JS, r"function\s+refreshSpeechVoiceSelectors\s*\(")
        helper = TTS_JS[TTS_JS.index("export function refreshSpeechVoiceSelectors("):TTS_JS.index("export function chooseEnglishVoice(")]
        self.assertIn("getSpeechVoices()", helper)
        self.assertRegex(helper, r"gender\s*===\s*'male'[\s\S]*gender\s*===\s*'female'")
        self.assertIn("ttsVoiceStatus", helper)
        self.assertRegex(helper, r"select\.disabled\s*=\s*!voices\.length")
        self.assertIn("refreshSpeechVoiceSelectors", TTS_JS[TTS_JS.index("export function bindTtsSettings("):])

    def test_voice_catalogue_is_checked_synchronously_without_startup_buffer(self):
        prepare = TTS_JS[TTS_JS.index("export function prepareSpeechEngine("):TTS_JS.index("export function speechFailureMessage(")]
        self.assertIn("synth.getVoices()", prepare)
        self.assertIn("synth.resume()", prepare)
        self.assertNotRegex(prepare, r"\n\s*await\s+")
        self.assertNotIn("waitSpeechGap", prepare)
        self.assertNotIn("TTS_PREPARATION_DELAY_MS", ALL_JS)

    def test_all_single_utterance_routes_queue_speech_without_awaiting_preparation(self):
        speak = TTS_JS[TTS_JS.index("export async function speakText("):TTS_JS.index("export async function playListeningAudio(")]
        self.assertIn("prepareSpeechEngine(token)", speak)
        self.assertNotIn("await prepareSpeechEngine", speak)
        self.assertRegex(speak, r"const\s+ok\s*=\s*await\s+speakUtterance\(")
        self.assertLess(speak.index("speakUtterance("), speak.index("if (!ok)"))
        self.assertEqual(len(re.findall(r"\bsynth\.speak\(utterance\)", ALL_JS)), 1)
        self.assertEqual(len(re.findall(r"function\s+speakText\s*\(", ALL_JS)), 1)
        self.assertEqual(len(re.findall(r"function\s+speakUtterance\s*\(", ALL_JS)), 1)

    def test_shared_speech_utterance_has_watchdogs_and_default_voice_fallback(self):
        utterance = TTS_JS[TTS_JS.index("export function speakUtterance("):TTS_JS.index("export async function speakText(")]
        self.assertIn("SPEECH_START_TIMEOUT_MS", utterance)
        self.assertIn("SPEECH_END_TIMEOUT_MIN_MS", utterance)
        self.assertIn("fallbackAttempted", utterance)
        self.assertRegex(utterance, r"enqueue\(null,\s*true,\s*resumeText,\s*resumeOffset\)")
        self.assertRegex(utterance, r"enqueue\(null,\s*true,\s*textToSpeak,\s*baseOffset\)")
        self.assertRegex(utterance, r"resumeRecoveryAttempted\s*=\s*true", "resume recovery must be attempted at most once per utterance")
        self.assertRegex(utterance, r"fallbackAttempted\s*=\s*true", "a named voice may fall back to the system voice only once")
        self.assertRegex(utterance, r"lastBoundaryIndex\s*>\s*0\s*\?\s*Math\.min\(lastBoundaryIndex,\s*clean\.length\)\s*:\s*0", "resume fallback continues from the latest spoken boundary")
        self.assertIn("activeAttempt", utterance, "stale events from a failed voice must not settle its fallback attempt")
        self.assertIn("getSpeechVoices()", TTS_JS)
        self.assertIn("speechFailureMessage()", TTS_JS)

    def test_part1_uses_title_lead_in_separate_labels_and_descriptions(self):
        play = TTS_JS[TTS_JS.index("export async function playListeningAudio("):TTS_JS.index("export async function playListeningVocabulary(")]
        self.assertLess(play.index("prepareSpeechEngine(playbackToken)"), play.index("const say = async"))
        self.assertNotIn("await prepareSpeechEngine", play)
        self.assertRegex(play, r"'Part 1':\s*\{\s*name:\s*String\(item\.topic\s*\|\|\s*item\.title\s*\|\|\s*'Photographs'\)\.trim\(\),\s*leadIn:\s*PART1_LEAD_IN_TEXT\s*\}")
        self.assertRegex(play, r"const\s+title\s*=\s*`\$\{item\.part\}:\s*\$\{meta\.name\}`")
        self.assertRegex(play, r"say\(title,\s*leadSegment")
        self.assertRegex(play, r"waitSpeechGap\(PART_SEQUENCE_PAUSE_MS,\s*playbackToken\)")
        self.assertRegex(play, r"say\(meta\.leadIn,\s*leadSegment")
        self.assertRegex(play, r"isPart1\s*\?\s*`\$\{String\.fromCharCode\(65 \+ index\)\}\.`\s*:\s*optionText")
        self.assertRegex(play, r"waitSpeechGap\(PART1_OPTION_LABEL_PAUSE_MS,\s*playbackToken\)")
        self.assertRegex(play, r"say\(optionText,\s*segment,\s*`Đang đọc nội dung lựa chọn")
        self.assertRegex(play, r"const\s+gap\s*=\s*isPart1\s*\?\s*PART1_OPTION_GAP_MS")
        self.assertRegex(play, r"waitSpeechGap\(gap,\s*playbackToken\)")
        self.assertNotIn("cfg.part1LeadInPauseMs", play)
        self.assertNotIn("cfg.part1OptionPauseMs", play)

    def test_parts_2_to_4_have_heading_lead_in_questions_and_lettered_choices(self):
        play = TTS_JS[TTS_JS.index("export async function playListeningAudio("):TTS_JS.index("export async function playListeningVocabulary(")]
        for part, title, lead in (
            ("Part 2", "Question–Response", "Now, listen to the question and choose the best response."),
            ("Part 3", "Conversations", "Now, listen to the conversation and answer the questions."),
            ("Part 4", "Short Talks", "Now, listen to the talk and answer the questions."),
        ):
            self.assertRegex(play, rf"'{part}':\s*\{{\s*name:\s*'{re.escape(title)}',\s*leadIn:\s*'{re.escape(lead)}'\s*\}}")
        self.assertRegex(play, r"const\s+choices\s*=\s*Array\.isArray\(question\.choices\)\s*\?\s*question\.choices\s*:\s*\[\]")
        self.assertRegex(play, r"say\(`\$\{letter\}\.`,\s*leadSegment")
        self.assertRegex(play, r"waitSpeechGap\(PART_OPTION_LABEL_PAUSE_MS,\s*playbackToken\)")
        self.assertRegex(play, r"say\(String\(choices\[choiceIndex\]\),\s*leadSegment")

    def test_every_part1_unit_has_four_clean_description_segments(self):
        part1 = [item for item in LISTENING if item.get("part") == "Part 1"]
        self.assertTrue(part1, "Listening library must include Part 1 units")
        for item in part1:
            self.assertEqual(len(item.get("segments", [])), 4, item.get("id"))
            self.assertTrue(item.get("topic"), item.get("id"))
            for segment in item["segments"]:
                self.assertIsInstance(segment.get("text"), str)
                self.assertTrue(segment["text"].strip())

    def test_practice_and_mock_part1_use_the_same_full_audio_pipeline(self):
        self.assertIn("playListeningAudio(play.dataset.listeningPlay)", ALL_JS)
        self.assertIn("playListeningAudio(audio.dataset.mockAudio", ALL_JS)
        mock = MOCK_JS[MOCK_JS.index("export function updateMockGuidedFlow("):MOCK_JS.index("export function renderMockExam(")]
        self.assertRegex(mock, r"if\s*\(group\.part\s*===\s*'Part 1'\)\s*\{")
        self.assertRegex(mock, r"playListeningAudio\(group\.unitId,\s*\{\s*statusElement\s*\}\);")
        self.assertIn("skipLeadIn: true", mock)
        self.assertRegex(mock, r"Part 1: \$\{group\.topic \|\| group\.title \|\| 'Photographs'\}\. \$\{PART1_LEAD_IN_TEXT\}")
        markup = MOCK_JS[MOCK_JS.index("function mockGroupMarkup("):MOCK_JS.index("export function ensureMockGuidedFlow(")]
        self.assertIn("nhãn A/B/C/D (nghỉ 1,5 giây)", markup)

    def test_practice_transcript_exposes_part_title_lead_in_and_letter_labels(self):
        detail = LIB_JS[LIB_JS.index("export function openListeningDetail("):LIB_JS.index("export async function answerListeningQuestion(")]
        self.assertIn("transcript-part-title", detail)
        self.assertRegex(detail, r"\$\{escapeHtml\(item\.part\)\}:\s*\$\{escapeHtml\(\s*transcriptPartMeta\.name\s*\)\}")
        self.assertIn("transcript-lead-in", detail)
        self.assertIn("OPTION ${letter}", detail)
        self.assertIn("${letter}. ", detail)
        self.assertIn("Now, listen to the four statements.", ALL_JS)

    def test_vocabulary_playback_uses_synchronous_preparation(self):
        play = TTS_JS[TTS_JS.index("export async function playListeningVocabulary("):TTS_JS.index("export async function playReadingText(")]
        self.assertIn("prepareSpeechEngine(token)", play)
        self.assertNotIn("await prepareSpeechEngine", play)
        self.assertLess(play.index("prepareSpeechEngine(token)"), play.index("for (let i = 0; i < words.length; i++)"))

    def test_reading_passages_use_the_same_tts_pipeline(self):
        self.assertRegex(ALL_JS, r'data-reading-speak="\$\{escapeHtml\(\s*id\s*\)\}"')
        reader = TTS_JS[TTS_JS.index("export async function playReadingText(id) {"):TTS_JS.index("export async function playFoundationListening(")]
        self.assertRegex(reader, r"const\s+title\s*=\s*`\$\{part\}:\s*\$\{partNames\[part\]\s*\|\|\s*reading\.topic")
        self.assertIn("Now, read the passage and answer the questions.", reader)
        self.assertRegex(reader, r"say\(text,\s*'Đang đọc văn bản tiếng Anh…'\)")
        self.assertRegex(reader, r"say\(`Question \$\{index \+ 1\}\. \$\{question\.question\}`")
        self.assertRegex(reader, r"say\(`\$\{letter\}\.`")
        self.assertRegex(reader, r"waitSpeechGap\(PART_OPTION_LABEL_PAUSE_MS,\s*token\)")

    def test_fixed_timing_is_not_user_configurable(self):
        for control in ("ttsStartupDelay", "ttsPart1LeadInPause", "ttsPart1OptionPause"):
            self.assertNotIn(f'id="{control}"', HTML)
            self.assertNotIn(f"['{control}'", ALL_JS)
        self.assertIn("Nhấn Nghe để đưa nội dung vào bộ phát ngay", HTML)
        self.assertNotIn("Mọi lượt đọc chờ voice và chuẩn bị engine 2 giây", HTML)
        self.assertIn("nghỉ 1,5 giây rồi mới đọc mô tả", HTML)

    def test_reading_audio_toolbar_is_responsive_and_accessible(self):
        start = LIB_JS.index("const readerToolbar =")
        self.assertIn('aria-live="polite"', LIB_JS[start:LIB_JS.index("const content =", start)])
        self.assertIn(".reading-audio-toolbar", CSS)
        self.assertRegex(CSS, r"@media\s*\(\s*max-width:\s*640px\s*\)\s*\{[\s\S]*?\.reading-audio-toolbar")

    def test_regression_is_executed_by_ci(self):
        self.assertIn("test_tts_readiness.py", WORKFLOW)
        self.assertIn("listening-tts-regression.mjs", WORKFLOW)


if __name__ == "__main__":
    unittest.main(verbosity=2)
