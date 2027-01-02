// Dedicated QA test suite for Core Listening Playback Engine, TOEIC playback corrections,
// and IELTS-ready architecture (using TEST_ONLY fixtures strictly under qa/fixtures/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();

const importMod = rel => import(pathToFileURL(path.join(ROOT, rel)).href);

async function run() {
  const engine = await importMod('assets/js/modules/listening/playback-engine.js');
  const profiles = await importMod('assets/js/modules/listening/profiles.js');
  const qRenderer = await importMod('assets/js/modules/listening/question-renderer.js');

  const {
    PLAYBACK_EVENT_TYPES,
    AUDIO_SOURCE_TYPES,
    PLAYBACK_MODES,
    DELIVERY_MODES,
    buildPlaybackPlan,
    planToAudioParts,
    validatePlaybackPlan,
    createPlaybackSession,
    scoreListeningAnswer,
    buildAudioDisclosure,
    detectTtsTextWarnings
  } = engine;

  const {
    TOEIC_LISTENING,
    IELTS_LISTENING,
    IELTS_QUESTION_TYPES,
    TOEIC_GENERAL_DIRECTIONS,
    TOEIC_PART1_EXAMPLE_IMAGE,
    TOEIC_LEGACY_PART_DIRECTIONS,
    resolveToeicTalkType,
    getExamProfile
  } = profiles;

  const { validateListeningQuestionModel, renderListeningQuestion } = qRenderer;

  // 1. Check original Part 1 Example image exists outside assets/listening/**
  assert.ok(fs.existsSync(path.join(ROOT, TOEIC_PART1_EXAMPLE_IMAGE)), `Missing Part 1 example image: ${TOEIC_PART1_EXAMPLE_IMAGE}`);
  assert.ok(!TOEIC_PART1_EXAMPLE_IMAGE.startsWith('assets/listening/'), 'Example image must not alter assets/listening/** aggregate hash');

  // 2. General TOEIC Listening Directions (~1 min, Answer Sheet, no notes in Test Book, original disclaimer)
  const genText = TOEIC_GENERAL_DIRECTIONS.segments.join(' ');
  assert.equal(TOEIC_GENERAL_DIRECTIONS.targetDurationSec, 60);
  assert.ok(/answer sheet/i.test(genText));
  assert.ok(/do not write or make any marks in your test book/i.test(genText));
  assert.ok(/synthetic speech/i.test(genText));
  const wordCount = genText.split(/\s+/).filter(Boolean).length;
  assert.ok(wordCount >= 90 && wordCount <= 190, `Unexpected general directions word count: ${wordCount}`);

  // 3. TOEIC Part 1–4 full session playback plan checks
  const toeicSession = createPlaybackSession(TOEIC_LISTENING, { mode: PLAYBACK_MODES.EXAM, deliveryMode: DELIVERY_MODES.COMPUTER_BASED });

  // Part 1 item 1 -> General Directions + Part 1 Directions + Example (with image + A-D + explanation) + cue + Number 1 intro + A-D
  const p1Item1 = {
    id: 'part1-meeting-documents',
    part: 'Part 1',
    segments: [
      { speaker: 'Narrator', text: 'They are seated around a table.' },
      { speaker: 'Narrator', text: 'They are exiting a room.' },
      { speaker: 'Narrator', text: 'They are carrying suitcases.' },
      { speaker: 'Narrator', text: 'They are standing by a window.' }
    ],
    questions: [{ id: 'q1', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 }]
  };
  const planP1Q1 = toeicSession.buildPlan(p1Item1, {
    includeGeneralDirections: true,
    includeDirections: true,
    includeExample: true,
    includeQuestionNumbers: true,
    questionNumber: 1
  });
  assert.equal(validatePlaybackPlan(planP1Q1).valid, true);
  assert.deepEqual(
    planP1Q1.events.filter(e => !e.uiOnly).map(e => e.type),
    [
      PLAYBACK_EVENT_TYPES.GENERAL_DIRECTIONS,
      PLAYBACK_EVENT_TYPES.PART_DIRECTIONS,
      PLAYBACK_EVENT_TYPES.EXAMPLE,
      PLAYBACK_EVENT_TYPES.PRE_AUDIO_NOTICE,
      PLAYBACK_EVENT_TYPES.QUESTION_PROMPT,
      PLAYBACK_EVENT_TYPES.AUDIO_RECORDING
    ]
  );
  const p1DirEv = planP1Q1.events.find(e => e.type === PLAYBACK_EVENT_TYPES.PART_DIRECTIONS);
  assert.ok(p1DirEv.spokenText.includes('in your test book'));
  assert.ok(!p1DirEv.spokenText.includes('in your textbook'));
  const p1ExEv = planP1Q1.events.find(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE);
  assert.equal(p1ExEv.imageStatus, 'AVAILABLE');
  assert.equal(p1ExEv.image, TOEIC_PART1_EXAMPLE_IMAGE);
  assert.ok(p1ExEv.spokenText.includes('He is typing on a laptop.'));
  assert.ok(p1ExEv.spokenText.includes('Statement B'));
  const p1IntroEv = planP1Q1.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_PROMPT);
  assert.equal(p1IntroEv.spokenText, 'Look at the picture marked number 1 in your test book.');
  toeicSession.commitPlanStarted(planP1Q1);

  // Part 1 item 2 -> NO General Directions, NO Part Directions, NO Example; only Number 2 intro + recording!
  const p1Item2 = { ...p1Item1, id: 'part1-warehouse-box' };
  const planP1Q2 = toeicSession.buildPlan(p1Item2, {
    includeGeneralDirections: true,
    includeDirections: true,
    includeExample: true,
    includeQuestionNumbers: true,
    questionNumber: 2
  });
  assert.deepEqual(
    planP1Q2.events.filter(e => !e.uiOnly).map(e => e.type),
    [PLAYBACK_EVENT_TYPES.QUESTION_PROMPT, PLAYBACK_EVENT_TYPES.AUDIO_RECORDING]
  );
  assert.equal(planP1Q2.events[0].spokenText, 'Look at the picture marked number 2 in your test book.');
  toeicSession.commitPlanStarted(planP1Q2);

  // Part 1 item 1 replay in Exam Mode -> BLOCKED by once_per_recording policy!
  const replayBlocked = toeicSession.buildPlan(p1Item1, { includeQuestionNumbers: true, questionNumber: 1 });
  assert.ok(replayBlocked.warnings.some(w => w.code === 'replay_blocked_exam_policy'));
  assert.equal(replayBlocked.events.filter(e => e.type === PLAYBACK_EVENT_TYPES.AUDIO_RECORDING).length, 0);

  // Screen transition & background/resume preserve played flags
  toeicSession.onScreenChange();
  toeicSession.onBackground();
  toeicSession.onResume();
  assert.equal(toeicSession.getSnapshot().generalDirectionsPlayed, true);
  assert.ok(toeicSession.getSnapshot().playedRecordings.includes('part1-meeting-documents'));

  // Part 2 -> Directions, NO Example in Exam OR Practice playback, Example preserved in metadata, Number X spoken!
  const p2Item = {
    id: 'part2-report-deadline',
    part: 'Part 2',
    segments: [{ speaker: 'Woman', text: 'When is the report due?' }],
    questions: [{ id: 'q7', choices: ['Tomorrow morning.', 'In the lobby.', 'Yes, I did.'], answerIndex: 0 }]
  };
  const planP2 = toeicSession.buildPlan(p2Item, {
    includeGeneralDirections: true,
    includeDirections: true,
    includeExample: true, // Even if caller passes true, profile MUST block Part 2 Example!
    includeQuestionNumbers: true,
    questionNumber: 7
  });
  assert.ok(!planP2.events.some(e => e.type === PLAYBACK_EVENT_TYPES.GENERAL_DIRECTIONS));
  assert.ok(!planP2.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE), 'Part 2 must NOT play Example');
  assert.ok(TOEIC_LEGACY_PART_DIRECTIONS['Part 2'].example.includes('Where is the meeting room?'), 'Part 2 Example metadata must be preserved');
  assert.equal(planP2.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_PROMPT).spokenText, 'Number 7.');
  const planP2Practice = buildPlaybackPlan(TOEIC_LISTENING, p2Item, { mode: PLAYBACK_MODES.PRACTICE, includeDirections: true, includeExample: true, questionNumber: 7 });
  assert.ok(!planP2Practice.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE), 'Part 2 Practice must NOT play Example');
  toeicSession.commitPlanStarted(planP2);

  // Part 3 -> Dynamic group range from real data (e.g., 32 through 34), NO Example!
  const p3Item = {
    id: 'part3-budget-review',
    part: 'Part 3',
    title: 'Reviewing the quarterly budget',
    segments: [
      { speaker: 'Man', text: 'Did you see the updated figures for $12,500?' },
      { speaker: 'Woman', text: 'Yes, expenses rose 12 percent by May 14. Call 555-0192 or visit www.example.com at 2:30 P.M.' }
    ],
    questions: [
      { id: 'q32', prompt: 'What are the speakers discussing?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 },
      { id: 'q33', prompt: 'How much did expenses rise?', choices: ['A', 'B', 'C', 'D'], answerIndex: 1 },
      { id: 'q34', prompt: 'When should they call?', choices: ['A', 'B', 'C', 'D'], answerIndex: 2 }
    ]
  };
  const planP3 = toeicSession.buildPlan(p3Item, {
    includeDirections: true,
    includeExample: true,
    includeQuestionNumbers: true,
    groupStartNumber: 32,
    groupEndNumber: 34,
    questionNumbers: [32, 33, 34]
  });
  assert.ok(!planP3.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE));
  assert.equal(
    planP3.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_RANGE_NOTICE).spokenText,
    'Questions 32 through 34 refer to the following conversation.'
  );
  // Check TTS warning detection caught time, currency, percent, date, phone, url
  const warnCodes = new Set(planP3.ttsWarnings.map(w => w.code));
  for (const c of ['time', 'currency', 'percent', 'date', 'phone', 'url']) {
    assert.ok(warnCodes.has(c), `Expected TTS warning code "${c}", got ${[...warnCodes]}`);
  }
  toeicSession.commitPlanStarted(planP3);

  // Part 4 -> Metadata-driven talkType (announcement, telephone message, report, etc.)
  assert.equal(resolveToeicTalkType({ title: 'An office relocation announcement' }), 'announcement');
  assert.equal(resolveToeicTalkType({ title: 'A customer voicemail about an order' }), 'telephone message');
  assert.equal(resolveToeicTalkType({ title: 'Instructions for the quarterly inventory report', talkType: 'report' }), 'report');
  assert.equal(resolveToeicTalkType({ title: 'A warehouse safety briefing' }), 'briefing');
  assert.equal(resolveToeicTalkType({ title: 'Something general' }), 'talk');

  const p4Item = {
    id: 'part4-office-announcement',
    part: 'Part 4',
    title: 'An office relocation announcement',
    segments: [{ speaker: 'Speaker', text: 'Attention all staff, the north wing will close on Friday.' }],
    questions: [
      { id: 'q71', prompt: 'What is announced?', choices: ['A', 'B', 'C', 'D'], answerIndex: 0 },
      { id: 'q72', prompt: 'When will it close?', choices: ['A', 'B', 'C', 'D'], answerIndex: 1 },
      { id: 'q73', prompt: 'Where should staff go?', choices: ['A', 'B', 'C', 'D'], answerIndex: 2 }
    ]
  };
  const planP4 = toeicSession.buildPlan(p4Item, {
    includeDirections: true,
    includeQuestionNumbers: true,
    groupStartNumber: 71,
    groupEndNumber: 73,
    questionNumbers: [71, 72, 73]
  });
  assert.equal(
    planP4.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_RANGE_NOTICE).spokenText,
    'Questions 71 through 73 refer to the following announcement.'
  );

  // Review mode never emits general directions, part directions, or example
  const planReview = buildPlaybackPlan(TOEIC_LISTENING, p4Item, {
    mode: PLAYBACK_MODES.REVIEW,
    includeGeneralDirections: true,
    includeDirections: true,
    includeExample: true
  });
  assert.ok(!planReview.events.some(e => e.type === PLAYBACK_EVENT_TYPES.GENERAL_DIRECTIONS));
  assert.ok(!planReview.events.some(e => e.type === PLAYBACK_EVENT_TYPES.PART_DIRECTIONS));
  assert.ok(!planReview.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE));

  // Synthetic TTS disclosure check
  const disc = buildAudioDisclosure('SYNTHETIC_TTS', TOEIC_LISTENING);
  assert.equal(disc.isSynthetic, true);
  assert.equal(disc.officialAudio, false);

  // 4. IELTS Architecture Tests (TEST_ONLY fixture strictly under qa/fixtures/)
  const ieltsFixturePath = path.join(ROOT, 'qa/fixtures/ielts_listening_test_only.json');
  const ieltsFixture = JSON.parse(fs.readFileSync(ieltsFixturePath, 'utf8'));
  assert.equal(ieltsFixture.TEST_ONLY, true);
  assert.equal(getExamProfile('IELTS_LISTENING').id, 'IELTS_LISTENING');
  assert.deepEqual(IELTS_LISTENING.variants, ['ACADEMIC', 'GENERAL_TRAINING']);
  assert.equal(IELTS_LISTENING.sharedAcrossVariants, true);
  assert.equal(IELTS_LISTENING.totalParts, 4);
  assert.equal(IELTS_LISTENING.questionsPerPart, 10);
  assert.equal(IELTS_LISTENING.totalQuestions, 40);
  assert.equal(IELTS_LISTENING.syntheticTtsSufficient, false);

  // Verify zero TOEIC rules leak into IELTS profile
  assert.ok(!/photograph|question-response|test book/i.test(JSON.stringify(IELTS_LISTENING)));

  // Verify all 9 required IELTS question types appear and validate cleanly
  const seenTypes = new Set();
  let totalIeltsQ = 0;
  for (const partObj of ieltsFixture.parts) {
    assert.equal(partObj.questions.length, 10, `${partObj.part} must have 10 questions`);
    for (const q of partObj.questions) {
      totalIeltsQ++;
      seenTypes.add(q.questionType);
      const val = validateListeningQuestionModel(q, IELTS_LISTENING);
      assert.equal(val.valid, true, `Invalid IELTS question ${q.id}: ${val.errors.join(', ')}`);
      const html = renderListeningQuestion(q, { questionNumber: totalIeltsQ });
      assert.ok(html.includes(`data-q-type="${q.questionType}"`));
    }
  }
  assert.equal(totalIeltsQ, 40);
  for (const reqType of IELTS_QUESTION_TYPES) {
    assert.ok(seenTypes.has(reqType), `Missing IELTS question type in TEST_ONLY fixture: ${reqType}`);
  }

  // IELTS multi-accent warning when Synthetic TTS is selected
  const ieltsTtsPlan = buildPlaybackPlan(IELTS_LISTENING, ieltsFixture.parts[0], {
    mode: PLAYBACK_MODES.EXAM,
    audioSource: AUDIO_SOURCE_TYPES.SYNTHETIC_TTS,
    deliveryMode: DELIVERY_MODES.PAPER_BASED,
    groupStartNumber: 1,
    groupEndNumber: 10
  });
  assert.ok(ieltsTtsPlan.warnings.some(w => w.code === 'synthetic_tts_multi_accent_limitation'));
  assert.equal(ieltsTtsPlan.timing.transferCheckingMs, 600000, 'Paper-based IELTS must reserve 10-min transfer time');

  // Computer-based vs practice simulation timing differences
  const ieltsCbPlan = buildPlaybackPlan(IELTS_LISTENING, ieltsFixture.parts[0], {
    mode: PLAYBACK_MODES.EXAM,
    deliveryMode: DELIVERY_MODES.COMPUTER_BASED,
    groupStartNumber: 1,
    groupEndNumber: 10
  });
  assert.equal(ieltsCbPlan.timing.transferCheckingMs, 120000, 'Computer-based IELTS must reserve 2-min checking time');

  // IELTS Exam Mode single-play policy & multi-speaker accent metadata
  const ieltsSession = createPlaybackSession(IELTS_LISTENING, { mode: PLAYBACK_MODES.EXAM, deliveryMode: DELIVERY_MODES.COMPUTER_BASED });
  const ieltsP1 = ieltsSession.buildPlan(ieltsFixture.parts[0], { includeDirections: true, includeQuestionNumbers: true, groupStartNumber: 1, groupEndNumber: 10 });
  assert.deepEqual(ieltsP1.distinctAccents, ['en-GB', 'en-AU']);
  assert.equal(ieltsP1.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_RANGE_NOTICE).spokenText, 'Questions 1 to 10. Listen to the conversation and answer the questions.');
  ieltsSession.commitPlanStarted(ieltsP1);
  const ieltsP1Replay = ieltsSession.buildPlan(ieltsFixture.parts[0], { includeQuestionNumbers: true, groupStartNumber: 1, groupEndNumber: 10 });
  assert.ok(ieltsP1Replay.warnings.some(w => w.code === 'replay_blocked_exam_policy'));
  const ieltsPracticeReplay = buildPlaybackPlan(IELTS_LISTENING, ieltsFixture.parts[0], { mode: PLAYBACK_MODES.PRACTICE, includeQuestionNumbers: true, groupStartNumber: 1, groupEndNumber: 10 });
  assert.ok(!ieltsPracticeReplay.warnings.some(w => w.code === 'replay_blocked_exam_policy'));

  // IELTS scoring checks: accepted answers, word limit, unit normalization, blank, manual review
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], 'hannah clarke').correct, true);
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], 'Hannah Marie Clarke').status, 'exceeded_word_limit');
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[2], '45 POUNDS').correct, true);
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], '').status, 'blank');
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[2].questions[9], 'Some summary').status, 'manual_review_required');

  // Verify TEST_ONLY fixture is not leaked into data/ or sw.js or index.html
  assert.ok(!fs.existsSync(path.join(ROOT, 'data/ielts_listening_test_only.json')));
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const idxSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!swSrc.includes('ielts_listening_test_only') && !swSrc.includes('qa/'));
  assert.ok(!idxSrc.includes('ielts_listening_test_only') && !idxSrc.includes('qa/'));

  console.log('LISTENING_PLAYBACK_ENGINE_AND_IELTS_ARCH_PASS', JSON.stringify({
    toeicGeneralDirectionsWords: wordCount,
    toeicPart1ExampleImage: TOEIC_PART1_EXAMPLE_IMAGE,
    toeicTtsWarningCodesDetected: [...warnCodes].sort(),
    ieltsParts: ieltsFixture.parts.length,
    ieltsQuestions: totalIeltsQ,
    ieltsQuestionTypesVerified: [...seenTypes].sort(),
    swVersion: (swSrc.match(/CACHE_VERSION\s*=\s*'([^']+)'/) || [])[1],
    planPartsFlattenedSample: planToAudioParts(planP1Q1).length
  }));
}

run().catch(err => {
  console.error('ENGINE_TEST_FAILED', err);
  process.exit(1);
});
