// Exam Profiles — Layer B.
// Strictly separates TOEIC_LISTENING and IELTS_LISTENING contracts without conflating rules.

import { AUDIO_SOURCE_TYPES, DELIVERY_MODES, PLAYBACK_MODES } from './playback-engine.js';

export const TOEIC_PART1_EXAMPLE_IMAGE = 'assets/media/toeic-part1-example.jpg';

// Original ~1-minute TOEIC Listening Comprehension Directions (authored for practice; not copied from ETS).
export const TOEIC_GENERAL_DIRECTIONS = Object.freeze({
  id: 'toeic-general-listening-directions-v1',
  title: 'Listening Comprehension Directions',
  targetDurationSec: 60,
  disclaimer: 'Original practice directions authored for this application (not official ETS audio).',
  segments: Object.freeze([
    'Listening Comprehension.',
    'In the Listening section, you will be asked to demonstrate how well you understand spoken English.',
    'The entire Listening section lasts approximately forty-five minutes and contains one hundred questions divided into four parts.',
    'Specific directions will be given for each part before it begins.',
    'For every question, listen carefully and select the best answer, then mark the corresponding letter on your answer sheet.',
    'Do not write or make any marks in your test book.',
    'You will hear each recording according to the rules of your selected test mode. Now let us begin with Part One.'
  ]),
  vi: 'Hướng dẫn chung phần Nghe: Bạn sẽ nghe tiếng Anh qua 4 phần (khoảng 45 phút, 100 câu trong cấu trúc đề TOEIC đầy đủ). Mỗi phần đều có hướng dẫn riêng trước khi bắt đầu. Hãy lắng nghe kỹ và đánh dấu đáp án đúng nhất vào phiếu trả lời (Answer Sheet). Tuyệt đối không viết hoặc ghi chú lên đề thi (Test Book).'
});

const TALK_TYPE_RULES = Object.freeze([
  [/voice\s*mail|telephone\s*message|phone\s*message|recorded\s*message/i, 'telephone message'],
  [/announcement/i, 'announcement'],
  [/report/i, 'report'],
  [/broadcast|news\s*report|radio/i, 'broadcast'],
  [/advertis|commercial|promo/i, 'advertisement'],
  [/excerpt\s+from\s+a\s+meeting|meeting/i, 'excerpt from a meeting'],
  [/tour|guide/i, 'tour'],
  [/briefing/i, 'briefing'],
  [/instruction/i, 'instructions'],
  [/presentation|launch/i, 'presentation'],
  [/speech|address/i, 'speech']
]);

/**
 * Determine the exact TOEIC Part 4 talk subtype from real passage metadata (never one-size-fits-all).
 */
export function resolveToeicTalkType(item) {
  if (!item) return 'talk';
  const explicit = String(item.talkType || item.format || item.subType || '').trim();
  if (explicit && explicit.toLowerCase() !== 'talk') return explicit.toLowerCase();
  const haystack = `${item.title || ''} ${item.topic || ''} ${item.id || ''}`;
  for (const [re, label] of TALK_TYPE_RULES) {
    if (re.test(haystack)) return label;
  }
  return 'talk';
}

export const TOEIC_LISTENING = Object.freeze({
  id: 'TOEIC_LISTENING',
  name: 'TOEIC Listening',
  variants: Object.freeze(['CLASSIC']),
  defaultVariant: 'CLASSIC',
  defaultLocale: 'en-US',
  defaultDeliveryMode: DELIVERY_MODES.COMPUTER_BASED,
  audioSourceDefault: AUDIO_SOURCE_TYPES.SYNTHETIC_TTS,
  requiresMultiAccentAudio: false,
  speakChoicesAfterPrompt: true,
  totalParts: 4,
  generalDirections: TOEIC_GENERAL_DIRECTIONS,
  replayPolicy: Object.freeze({
    [PLAYBACK_MODES.EXAM]: 'once_per_recording',
    [PLAYBACK_MODES.PRACTICE]: 'unlimited',
    [PLAYBACK_MODES.REVIEW]: 'unlimited'
  }),
  deliveryModes: Object.freeze({
    [DELIVERY_MODES.PAPER_BASED]: Object.freeze({
      timing: Object.freeze({ preListeningMs: 0, previewMs: 0, answeringMs: 5000, sectionTransitionMs: 1500, transferCheckingMs: 0 })
    }),
    [DELIVERY_MODES.COMPUTER_BASED]: Object.freeze({
      timing: Object.freeze({ preListeningMs: 0, previewMs: 0, answeringMs: 2500, sectionTransitionMs: 1200, transferCheckingMs: 0 })
    }),
    [DELIVERY_MODES.PRACTICE_SIMULATION]: Object.freeze({
      timing: Object.freeze({ preListeningMs: 0, previewMs: 0, answeringMs: 1000, sectionTransitionMs: 800, transferCheckingMs: 0 })
    })
  }),
  parts: Object.freeze({
    'Part 1': Object.freeze({
      spokenLabel: 'Part One',
      label: 'Photographs',
      audioFormat: 'choice_statements',
      numberingRule: 'per_item',
      questionIntroTemplate: 'Look at the picture marked number {num} in your test book.',
      postDirectionsCue: 'Now listen to the four statements.',
      directions: Object.freeze({
        en: 'Directions: For each question in this part, you will hear four statements about a picture in your test book. When you hear the statements, you must select the one statement that best describes what you see in the picture. Then find the number of the question on your answer sheet and mark your answer. The statements will not be printed in your test book and will be spoken only one time.',
        vi: 'Hướng dẫn Part 1: Bạn sẽ nghe 4 câu mô tả một bức ảnh (A, B, C, D). Chọn câu mô tả đúng nhất nội dung trong ảnh. Các câu sẽ không được in trên màn hình và chỉ đọc một lượt.'
      }),
      example: Object.freeze({
        intro: 'Example. Look at the picture marked Example.',
        image: TOEIC_PART1_EXAMPLE_IMAGE,
        imageAlt: 'A man sitting at an office desk typing on a laptop computer.',
        requiresImage: true,
        choices: Object.freeze([
          'He is reading a newspaper.',
          'He is typing on a laptop.',
          'He is watering a plant.',
          'He is opening a window.'
        ]),
        answerIndex: 1,
        explanation: 'Statement B, He is typing on a laptop, is the best description of the picture, so you should select answer B.',
        text: 'Example. Look at the picture marked Example. A. He is reading a newspaper. B. He is typing on a laptop. C. He is watering a plant. D. He is opening a window. Statement B, He is typing on a laptop, is the best description of the picture, so you should select answer B.'
      }),
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: true, includeExampleExplanation: true }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: true, includeExampleExplanation: true }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      })
    }),
    'Part 2': Object.freeze({
      spokenLabel: 'Part Two',
      label: 'Question-Response',
      audioFormat: 'question_and_responses',
      numberingRule: 'per_item',
      questionIntroTemplate: 'Number {num}.',
      postDirectionsCue: 'Now listen to the question and three responses.',
      directions: Object.freeze({
        en: 'Directions: You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only one time. Select the best response to the question or statement and mark the letter (A), (B), or (C) on your answer sheet.',
        vi: 'Hướng dẫn Part 2: Bạn sẽ nghe một câu hỏi hoặc câu nói và 3 câu phản hồi (A, B, C) bằng tiếng Anh. Cả câu hỏi lẫn 3 đáp án đều không in trên màn hình. Chọn phản hồi phù hợp nhất.'
      }),
      // Preserved in data/metadata for reference, but excluded from Exam & Practice playback sequence per project rule!
      example: Object.freeze({
        preservedInDataOnly: true,
        requiresImage: false,
        text: 'Example. Where is the meeting room? A. To meet the new director. B. It is the first room on the right. C. Yes, at two o clock. The best response to the question Where is the meeting room? is choice B, It is the first room on the right, so you should select answer B.'
      }),
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      })
    }),
    'Part 3': Object.freeze({
      spokenLabel: 'Part Three',
      label: 'Conversations',
      audioFormat: 'conversation',
      numberingRule: 'group_range',
      defaultAudioType: 'conversation',
      resolveAudioType: () => 'conversation',
      groupNoticeTemplate: 'Questions {start} through {end} refer to the following {audioType}.',
      singleQuestionNoticeTemplate: 'Question {start} refers to the following {audioType}.',
      postDirectionsCue: 'Now listen to the conversation.',
      directions: Object.freeze({
        en: 'Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.',
        vi: 'Hướng dẫn Part 3: Bạn sẽ nghe các đoạn hội thoại giữa 2 đến 3 người, sau đó trả lời các câu hỏi về nội dung đã nghe. Đoạn hội thoại không in trên màn hình.'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      })
    }),
    'Part 4': Object.freeze({
      spokenLabel: 'Part Four',
      label: 'Talks',
      audioFormat: 'talk',
      numberingRule: 'group_range',
      defaultAudioType: 'talk',
      resolveAudioType: resolveToeicTalkType,
      groupNoticeTemplate: 'Questions {start} through {end} refer to the following {audioType}.',
      singleQuestionNoticeTemplate: 'Question {start} refers to the following {audioType}.',
      postDirectionsCue: 'Now listen to the talk.',
      directions: Object.freeze({
        en: 'Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.',
        vi: 'Hướng dẫn Part 4: Bạn sẽ nghe các bài nói ngắn của một người nói, sau đó trả lời các câu hỏi về nội dung bài nói. Bài nói không in trên màn hình.'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      })
    })
  })
});

export const IELTS_QUESTION_TYPES = Object.freeze([
  'MULTIPLE_CHOICE',
  'MULTIPLE_CHOICE_MULTI',
  'MATCHING',
  'PLAN_MAP_DIAGRAM_LABELLING',
  'FORM_COMPLETION',
  'NOTE_COMPLETION',
  'SUMMARY_COMPLETION',
  'TABLE_COMPLETION',
  'FLOW_CHART_COMPLETION',
  'SENTENCE_COMPLETION',
  'SHORT_ANSWER'
]);

export const IELTS_LISTENING = Object.freeze({
  id: 'IELTS_LISTENING',
  name: 'IELTS Listening',
  // Academic and General Training share the exact same Listening profile (no duplicated dataset!).
  variants: Object.freeze(['ACADEMIC', 'GENERAL_TRAINING']),
  defaultVariant: 'ACADEMIC',
  sharedAcrossVariants: true,
  defaultLocale: 'en-GB',
  defaultDeliveryMode: DELIVERY_MODES.COMPUTER_BASED,
  activeDeliveryMode: DELIVERY_MODES.COMPUTER_BASED,
  // Scope transparency: architecture contract & TEST_ONLY fixture only (no live IELTS UI route or recorded audio yet).
  integrationStatus: 'ARCHITECTURE_CONTRACT_ONLY',
  audioSourceDefault: AUDIO_SOURCE_TYPES.RECORDED_AUDIO,
  requiresMultiAccentAudio: true,
  syntheticTtsSufficient: false,
  speakChoicesAfterPrompt: false,
  supportedAccents: Object.freeze(['en-GB', 'en-AU', 'en-NZ', 'en-US', 'en-CA']),
  supportedQuestionTypes: IELTS_QUESTION_TYPES,
  totalParts: 4,
  questionsPerPart: 10,
  totalQuestions: 40,
  generalDirections: Object.freeze({
    id: 'ielts-general-listening-directions-v1',
    title: 'IELTS Listening Test Instructions',
    targetDurationSec: 45,
    disclaimer: 'Original architectural contract placeholder for future IELTS Listening implementation.',
    segments: Object.freeze([
      'You will hear four different recordings and answer forty questions.',
      'Each recording will be played once only in exam mode.',
      'You will have time to preview the questions before each recording and time to check your answers after.'
    ]),
    vi: 'Cấu trúc chuẩn IELTS Listening: 4 phần, mỗi phần 10 câu (tổng 40 câu). Audio ghi âm chỉ phát 1 lần trong chế độ thi.'
  }),
  replayPolicy: Object.freeze({
    [PLAYBACK_MODES.EXAM]: 'once_per_recording',
    [PLAYBACK_MODES.PRACTICE]: 'unlimited',
    [PLAYBACK_MODES.REVIEW]: 'unlimited'
  }),
  deliveryModes: Object.freeze({
    [DELIVERY_MODES.COMPUTER_BASED]: Object.freeze({
      status: 'ACTIVE',
      allowTransferSheet: false,
      timing: Object.freeze({
        preListeningMs: 15000,
        previewMs: 25000,
        answeringMs: 8000,
        sectionTransitionMs: 20000,
        transferTimeMs: 0,
        answerReviewTimeMs: 120000
      }),
      // Answer-review time is explicitly configurable per market / test center organizer (never hardcoded globally).
      marketOverrides: Object.freeze({
        VN: Object.freeze({ answerReviewTimeMs: 120000, note: 'Default computer-based review window for Vietnam; override per test center if needed.' })
      })
    }),
    [DELIVERY_MODES.PAPER_BASED]: Object.freeze({
      status: 'LEGACY',
      deprecatedForMarkets: Object.freeze(['VN']),
      note: 'Legacy reference only. Do NOT use paper_based configuration for the Vietnam market.',
      allowTransferSheet: true,
      timing: Object.freeze({
        preListeningMs: 20000,
        previewMs: 30000,
        answeringMs: 10000,
        sectionTransitionMs: 30000,
        transferTimeMs: 600000,
        answerReviewTimeMs: 0
      })
    }),
    [DELIVERY_MODES.PRACTICE_SIMULATION]: Object.freeze({
      status: 'ACTIVE',
      allowTransferSheet: false,
      allowReplay: true,
      timing: Object.freeze({
        preListeningMs: 0,
        previewMs: 10000,
        answeringMs: 5000,
        sectionTransitionMs: 5000,
        transferTimeMs: 0,
        answerReviewTimeMs: 60000
      })
    })
  }),
  parts: Object.freeze({
    'Part 1': Object.freeze({
      spokenLabel: 'Part 1',
      label: 'Everyday Social Conversation',
      context: 'social_everyday',
      speakerCountMin: 2,
      questionCount: 10,
      audioFormat: 'recording',
      numberingRule: 'group_range',
      defaultAudioType: 'conversation',
      groupNoticeTemplate: 'Questions {start} to {end}. Listen to the conversation and answer the questions.',
      directions: Object.freeze({
        en: 'You will hear a conversation between two people set in an everyday social context.',
        vi: 'Part 1: Hội thoại giữa 2 người trong tình huống xã hội thường ngày (10 câu).'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      }),
      timing: Object.freeze({ previewMs: 30000, answeringMs: 10000 })
    }),
    'Part 2': Object.freeze({
      spokenLabel: 'Part 2',
      label: 'Everyday Social Monologue',
      context: 'social_everyday',
      speakerCountMin: 1,
      speakerCountMax: 1,
      questionCount: 10,
      audioFormat: 'recording',
      numberingRule: 'group_range',
      defaultAudioType: 'talk',
      groupNoticeTemplate: 'Questions {start} to {end}. Listen to the talk and answer the questions.',
      directions: Object.freeze({
        en: 'You will hear a monologue set in an everyday social context.',
        vi: 'Part 2: Một người nói trong tình huống xã hội thường ngày (10 câu).'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      }),
      timing: Object.freeze({ previewMs: 30000, answeringMs: 10000 })
    }),
    'Part 3': Object.freeze({
      spokenLabel: 'Part 3',
      label: 'Educational or Training Conversation',
      context: 'educational_training',
      speakerCountMin: 2,
      speakerCountMax: 4,
      questionCount: 10,
      audioFormat: 'recording',
      numberingRule: 'group_range',
      defaultAudioType: 'discussion',
      groupNoticeTemplate: 'Questions {start} to {end}. Listen to the discussion and answer the questions.',
      directions: Object.freeze({
        en: 'You will hear a conversation between up to four people set in an educational or training context.',
        vi: 'Part 3: Hội thoại giữa tối đa 4 người trong bối cảnh giáo dục hoặc đào tạo (10 câu).'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      }),
      timing: Object.freeze({ previewMs: 35000, answeringMs: 12000 })
    }),
    'Part 4': Object.freeze({
      spokenLabel: 'Part 4',
      label: 'Academic Monologue',
      context: 'academic',
      speakerCountMin: 1,
      speakerCountMax: 1,
      questionCount: 10,
      audioFormat: 'recording',
      numberingRule: 'group_range',
      defaultAudioType: 'lecture',
      groupNoticeTemplate: 'Questions {start} to {end}. Listen to the lecture and answer the questions.',
      directions: Object.freeze({
        en: 'You will hear a monologue on an academic subject.',
        vi: 'Part 4: Bài nói/bài giảng độc thoại về chủ đề học thuật (10 câu).'
      }),
      example: null,
      modePolicy: Object.freeze({
        [PLAYBACK_MODES.EXAM]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.PRACTICE]: Object.freeze({ includeExample: false, includeExampleExplanation: false }),
        [PLAYBACK_MODES.REVIEW]: Object.freeze({ includeExample: false, includeExampleExplanation: false })
      }),
      timing: Object.freeze({ previewMs: 40000, answeringMs: 10000 })
    })
  })
});

export const EXAM_PROFILES = Object.freeze({
  TOEIC_LISTENING,
  IELTS_LISTENING
});

export function getExamProfile(profileId) {
  return EXAM_PROFILES[String(profileId || '').trim().toUpperCase()] || null;
}

/**
 * Resolve IELTS delivery timing with explicit separation of transferTimeMs vs answerReviewTimeMs
 * and market/test-center configurability (blocks paper_based in deprecated markets like VN unless explicitly forced for legacy tests).
 */
export function resolveIeltsTiming({ deliveryMode = DELIVERY_MODES.COMPUTER_BASED, market = 'VN', testCenter = null, centerReviewTimeMs = null, allowLegacyPaper = false } = {}) {
  const mkt = String(market || '').trim().toUpperCase();
  const cfg = IELTS_LISTENING.deliveryModes[deliveryMode] || IELTS_LISTENING.deliveryModes[DELIVERY_MODES.COMPUTER_BASED];
  if (deliveryMode === DELIVERY_MODES.PAPER_BASED && Array.isArray(cfg.deprecatedForMarkets) && cfg.deprecatedForMarkets.includes(mkt) && !allowLegacyPaper) {
    throw new Error(`IELTS paper_based delivery mode is LEGACY and not permitted for market "${mkt}". Use computer_based.`);
  }
  const mktOverride = cfg.marketOverrides?.[mkt] || {};
  const centerOverride = testCenter && Number.isFinite(centerReviewTimeMs) && centerReviewTimeMs >= 0 ? centerReviewTimeMs : null;
  const answerReviewTimeMs = centerOverride ?? mktOverride.answerReviewTimeMs ?? cfg.timing.answerReviewTimeMs ?? 0;
  return {
    deliveryMode,
    deliveryStatus: cfg.status || 'ACTIVE',
    market: mkt || null,
    testCenter: testCenter || null,
    preListeningMs: cfg.timing.preListeningMs ?? 0,
    previewMs: cfg.timing.previewMs ?? 0,
    answeringMs: cfg.timing.answeringMs ?? 0,
    sectionTransitionMs: cfg.timing.sectionTransitionMs ?? 0,
    transferTimeMs: cfg.timing.transferTimeMs ?? 0,
    answerReviewTimeMs,
    transferCheckingMs: (cfg.timing.transferTimeMs ?? 0) + answerReviewTimeMs
  };
}

/**
 * Derive legacy-compatible PART_DIRECTIONS dictionary directly from TOEIC_LISTENING profile
 * so there is only a single source of truth.
 */
export const TOEIC_LEGACY_PART_DIRECTIONS = Object.freeze(
  Object.fromEntries(
    Object.entries(TOEIC_LISTENING.parts).map(([part, cfg]) => [
      part,
      {
        en: cfg.directions.en,
        example: cfg.example?.text || '',
        exampleImage: cfg.example?.image || '',
        exampleImageAlt: cfg.example?.imageAlt || '',
        examplePreservedInDataOnly: Boolean(cfg.example?.preservedInDataOnly),
        vi: cfg.directions.vi
      }
    ])
  )
);
