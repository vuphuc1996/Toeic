// Dedicated QA test suite for Core Listening Playback Engine, TOEIC playback corrections,
// offline PWA Part 1 Example verification, Mock Test full-group Part 3/4 playback,
// and IELTS-ready architecture (using TEST_ONLY fixtures strictly under qa/fixtures/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const importMod = rel => import(pathToFileURL(path.join(ROOT, rel)).href);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function startStaticServer() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const full = path.join(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ srv, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function launchBrowser() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    undefined,
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell'
  ];
  let lastErr = null;
  for (const exe of candidates) {
    try {
      return await chromium.launch({
        headless: true,
        ...(exe ? { executablePath: exe } : {})
      });
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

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
    resolveIeltsTiming,
    getExamProfile
  } = profiles;

  const { ALL_LISTENING_QUESTION_TYPES, validateListeningQuestionModel, renderListeningQuestion } = qRenderer;

  // 1. Original Part 1 Example image exists outside assets/listening/** and is precached in sw.js r30
  assert.ok(fs.existsSync(path.join(ROOT, TOEIC_PART1_EXAMPLE_IMAGE)), `Missing Part 1 example image: ${TOEIC_PART1_EXAMPLE_IMAGE}`);
  assert.ok(!TOEIC_PART1_EXAMPLE_IMAGE.startsWith('assets/listening/'), 'Example image must not alter assets/listening/** aggregate hash');

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swVersion = (swSrc.match(/CACHE_VERSION\s*=\s*'([^']+)'/) || [])[1];
  assert.equal(swVersion, 'toeic-workspace-shell-v2.96.18-r30', `Expected sw.js CACHE_VERSION 'toeic-workspace-shell-v2.96.18-r30', got '${swVersion}'`);
  const shellMatch = swSrc.match(/SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(shellMatch, 'Could not find SHELL_ASSETS in sw.js');
  const shellAssets = [...shellMatch[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  assert.equal(shellAssets.length, 39, `Expected 39 SHELL_ASSETS entries, got ${shellAssets.length}`);
  assert.ok(shellAssets.includes('./assets/media/toeic-part1-example.jpg'), 'sw.js SHELL_ASSETS missing ./assets/media/toeic-part1-example.jpg');

  // 2. General TOEIC Listening Directions (~1 min, Answer Sheet, no notes in Test Book, NO spoken app TTS disclosure!)
  const genText = TOEIC_GENERAL_DIRECTIONS.segments.join(' ');
  assert.equal(TOEIC_GENERAL_DIRECTIONS.targetDurationSec, 60);
  assert.ok(/answer sheet/i.test(genText));
  assert.ok(/do not write or make any marks in your test book/i.test(genText));
  assert.ok(!/synthetic speech/i.test(genText), 'TOEIC_GENERAL_DIRECTIONS spoken audio must NOT contain Synthetic TTS disclosure');
  assert.ok(!/this app/i.test(genText), 'TOEIC_GENERAL_DIRECTIONS spoken audio must NOT contain app-specific disclosure');
  const wordCount = genText.split(/\s+/).filter(Boolean).length;
  assert.ok(wordCount >= 90 && wordCount <= 190, `Unexpected general directions word count: ${wordCount}`);

  // 3. TOEIC Part 1–4 full session playback plan checks
  const toeicSession = createPlaybackSession(TOEIC_LISTENING, { mode: PLAYBACK_MODES.EXAM, deliveryMode: DELIVERY_MODES.COMPUTER_BASED });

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

  // Replay blocked in Exam Mode
  const replayBlocked = toeicSession.buildPlan(p1Item1, { includeQuestionNumbers: true, questionNumber: 1 });
  assert.ok(replayBlocked.warnings.some(w => w.code === 'replay_blocked_exam_policy'));
  assert.equal(replayBlocked.events.filter(e => e.type === PLAYBACK_EVENT_TYPES.AUDIO_RECORDING).length, 0);

  toeicSession.onScreenChange();
  toeicSession.onBackground();
  toeicSession.onResume();
  assert.equal(toeicSession.getSnapshot().generalDirectionsPlayed, true);
  assert.ok(toeicSession.getSnapshot().playedRecordings.includes('part1-meeting-documents'));

  // Part 2 -> NO Example in Exam OR Practice playback, Example preserved in metadata
  const p2Item = {
    id: 'part2-report-deadline',
    part: 'Part 2',
    segments: [{ speaker: 'Woman', text: 'When is the report due?' }],
    questions: [{ id: 'q7', choices: ['Tomorrow morning.', 'In the lobby.', 'Yes, I did.'], answerIndex: 0 }]
  };
  const planP2 = toeicSession.buildPlan(p2Item, {
    includeGeneralDirections: true,
    includeDirections: true,
    includeExample: true,
    includeQuestionNumbers: true,
    questionNumber: 7
  });
  assert.ok(!planP2.events.some(e => e.type === PLAYBACK_EVENT_TYPES.GENERAL_DIRECTIONS));
  assert.ok(!planP2.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE), 'Part 2 must NOT play Example');
  assert.ok(TOEIC_LEGACY_PART_DIRECTIONS['Part 2'].example.includes('Where is the meeting room?'));
  assert.equal(planP2.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_PROMPT).spokenText, 'Number 7.');
  const planP2Practice = buildPlaybackPlan(TOEIC_LISTENING, p2Item, { mode: PLAYBACK_MODES.PRACTICE, includeDirections: true, includeExample: true, questionNumber: 7 });
  assert.ok(!planP2Practice.events.some(e => e.type === PLAYBACK_EVENT_TYPES.EXAMPLE));
  toeicSession.commitPlanStarted(planP2);

  // Part 3 -> Dynamic group range + full recording + ALL 3 question prompts in order + TTS warnings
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
  const p3Prompts = planP3.events.filter(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_PROMPT);
  assert.equal(p3Prompts.length, 3);
  assert.ok(p3Prompts[0].spokenText.includes('Number 32.'));
  assert.ok(p3Prompts[1].spokenText.includes('Number 33.'));
  assert.ok(p3Prompts[2].spokenText.includes('Number 34.'));
  const warnCodes = new Set(planP3.ttsWarnings.map(w => w.code));
  for (const c of ['time', 'currency', 'percent', 'date', 'phone', 'url']) {
    assert.ok(warnCodes.has(c), `Expected TTS warning code "${c}", got ${[...warnCodes]}`);
  }
  toeicSession.commitPlanStarted(planP3);

  // Part 4 talkType metadata resolution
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

  // Synthetic TTS disclosure check (UI helper, separate from spoken directions)
  const disc = buildAudioDisclosure('SYNTHETIC_TTS', TOEIC_LISTENING);
  assert.equal(disc.isSynthetic, true);
  assert.equal(disc.officialAudio, false);

  // 4. IELTS Architecture Tests (TEST_ONLY fixture strictly under qa/fixtures/)
  const ieltsFixturePath = path.join(ROOT, 'qa/fixtures/ielts_listening_test_only.json');
  const ieltsFixture = JSON.parse(fs.readFileSync(ieltsFixturePath, 'utf8'));
  assert.equal(ieltsFixture.TEST_ONLY, true);
  assert.equal(getExamProfile('IELTS_LISTENING').id, 'IELTS_LISTENING');
  assert.equal(IELTS_LISTENING.activeDeliveryMode, DELIVERY_MODES.COMPUTER_BASED);
  assert.equal(IELTS_LISTENING.integrationStatus, 'ARCHITECTURE_CONTRACT_ONLY');
  assert.deepEqual(IELTS_LISTENING.variants, ['ACADEMIC', 'GENERAL_TRAINING']);
  assert.equal(IELTS_LISTENING.sharedAcrossVariants, true);
  assert.equal(IELTS_LISTENING.totalParts, 4);
  assert.equal(IELTS_LISTENING.questionsPerPart, 10);
  assert.equal(IELTS_LISTENING.totalQuestions, 40);
  assert.equal(IELTS_LISTENING.syntheticTtsSufficient, false);
  assert.equal(IELTS_LISTENING.deliveryModes.paper_based.status, 'LEGACY');
  assert.ok(IELTS_LISTENING.deliveryModes.paper_based.deprecatedForMarkets.includes('VN'));
  assert.ok(ALL_LISTENING_QUESTION_TYPES.includes('SUMMARY_COMPLETION'));
  assert.ok(ALL_LISTENING_QUESTION_TYPES.includes('MULTIPLE_CHOICE_MULTI'));
  assert.ok(!/photograph|question-response|test book/i.test(JSON.stringify(IELTS_LISTENING)));

  // All 11 IELTS question types appear and validate + render cleanly
  assert.equal(IELTS_QUESTION_TYPES.length, 11, `Expected 11 IELTS question types, got ${IELTS_QUESTION_TYPES.length}`);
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
      assert.ok(html.includes(`data-q-type="${q.questionType}"`), `Renderer missing data-q-type for ${q.id}`);
      if (q.questionType === 'SUMMARY_COMPLETION') {
        assert.ok(html.includes(q.summaryContext.slice(0, 20)), 'SUMMARY_COMPLETION should render summaryContext');
      }
      if (q.questionType === 'MULTIPLE_CHOICE_MULTI') {
        assert.ok(html.includes('type="checkbox"'), 'MULTIPLE_CHOICE_MULTI should render checkbox inputs');
      }
    }
  }
  assert.equal(totalIeltsQ, 40);
  for (const reqType of IELTS_QUESTION_TYPES) {
    assert.ok(seenTypes.has(reqType), `Missing IELTS question type in TEST_ONLY fixture: ${reqType}`);
  }

  // resolveIeltsTiming() tests: VN computer_based default, testCenter override, paper_based LEGACY blocked for VN
  const vnDefault = resolveIeltsTiming({ market: 'VN' });
  assert.equal(vnDefault.deliveryMode, 'computer_based');
  assert.equal(vnDefault.deliveryStatus, 'ACTIVE');
  assert.equal(vnDefault.transferTimeMs, 0);
  assert.equal(vnDefault.answerReviewTimeMs, 120000);

  const vnCenterOverride = resolveIeltsTiming({ market: 'VN', testCenter: 'IDP-HCMC-01', centerReviewTimeMs: 180000 });
  assert.equal(vnCenterOverride.transferTimeMs, 0);
  assert.equal(vnCenterOverride.answerReviewTimeMs, 180000);
  assert.equal(vnCenterOverride.testCenter, 'IDP-HCMC-01');

  assert.throws(
    () => resolveIeltsTiming({ deliveryMode: DELIVERY_MODES.PAPER_BASED, market: 'VN' }),
    /LEGACY/i,
    'paper_based must be blocked for VN unless allowLegacyPaper: true'
  );
  const legacyAllowed = resolveIeltsTiming({ deliveryMode: DELIVERY_MODES.PAPER_BASED, market: 'VN', allowLegacyPaper: true });
  assert.equal(legacyAllowed.deliveryStatus, 'LEGACY');
  assert.equal(legacyAllowed.transferTimeMs, 600000);
  assert.equal(legacyAllowed.answerReviewTimeMs, 0);

  // IELTS multi-accent warning & separated transfer vs review timing in buildPlaybackPlan
  const ieltsTtsPlan = buildPlaybackPlan(IELTS_LISTENING, ieltsFixture.parts[0], {
    mode: PLAYBACK_MODES.EXAM,
    audioSource: AUDIO_SOURCE_TYPES.SYNTHETIC_TTS,
    deliveryMode: DELIVERY_MODES.PAPER_BASED,
    groupStartNumber: 1,
    groupEndNumber: 10
  });
  assert.ok(ieltsTtsPlan.warnings.some(w => w.code === 'synthetic_tts_multi_accent_limitation'));
  assert.equal(ieltsTtsPlan.timing.transferTimeMs, 600000);
  assert.equal(ieltsTtsPlan.timing.answerReviewTimeMs, 0);

  const ieltsCbPlan = buildPlaybackPlan(IELTS_LISTENING, ieltsFixture.parts[0], {
    mode: PLAYBACK_MODES.EXAM,
    deliveryMode: DELIVERY_MODES.COMPUTER_BASED,
    market: 'VN',
    groupStartNumber: 1,
    groupEndNumber: 10
  });
  assert.equal(ieltsCbPlan.timing.transferTimeMs, 0);
  assert.equal(ieltsCbPlan.timing.answerReviewTimeMs, 120000);

  // IELTS Exam Mode single-play policy & multi-speaker accent metadata
  const ieltsSession = createPlaybackSession(IELTS_LISTENING, { mode: PLAYBACK_MODES.EXAM, deliveryMode: DELIVERY_MODES.COMPUTER_BASED });
  const ieltsP1 = ieltsSession.buildPlan(ieltsFixture.parts[0], { includeDirections: true, includeQuestionNumbers: true, groupStartNumber: 1, groupEndNumber: 10 });
  assert.deepEqual(ieltsP1.distinctAccents, ['en-GB', 'en-AU']);
  assert.equal(ieltsP1.events.find(e => e.type === PLAYBACK_EVENT_TYPES.QUESTION_RANGE_NOTICE).spokenText, 'Questions 1 to 10. Listen to the conversation and answer the questions.');
  ieltsSession.commitPlanStarted(ieltsP1);
  const ieltsP1Replay = ieltsSession.buildPlan(ieltsFixture.parts[0], { includeQuestionNumbers: true, groupStartNumber: 1, groupEndNumber: 10 });
  assert.ok(ieltsP1Replay.warnings.some(w => w.code === 'replay_blocked_exam_policy'));

  // IELTS scoring: multi-select, summary completion, accepted answers, word limit, UK/US spelling, units, blank, manual review
  const multiQ = ieltsFixture.parts[2].questions[1]; // MULTIPLE_CHOICE_MULTI accepted ['A','C']
  assert.equal(scoreListeningAnswer(multiQ, ['C', 'A']).correct, true);
  assert.equal(scoreListeningAnswer(multiQ, ['A']).status, 'wrong_selection_count');
  assert.equal(scoreListeningAnswer(multiQ, []).status, 'blank');
  assert.equal(scoreListeningAnswer({ ...multiQ, partialCredit: true }, ['A', 'B']).status, 'partial_correct');
  assert.equal(scoreListeningAnswer(multiQ, ['A', 'B']).correct, false);

  const sumQ = ieltsFixture.parts[3].questions[7]; // SUMMARY_COMPLETION
  assert.equal(scoreListeningAnswer(sumQ, 'Energy').correct, true);
  assert.equal(scoreListeningAnswer(sumQ, 'lower energy').status, 'exceeded_word_limit');

  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], 'hannah clarke').correct, true);
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], 'Hannah Marie Clarke').status, 'exceeded_word_limit');
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[2], '£45').correct, true);
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[2], '45 POUNDS').correct, true);
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[0].questions[0], '').status, 'blank');
  assert.equal(scoreListeningAnswer(ieltsFixture.parts[2].questions[9], 'Some summary').status, 'manual_review_required');

  // UK/US spelling & extended unit normalization
  const ukUsQ = { questionType: 'SHORT_ANSWER', acceptedAnswers: ['research centre'], spellingRules: { normalizeUkUs: true } };
  assert.equal(scoreListeningAnswer(ukUsQ, 'research center').correct, true);
  const unitQ = { questionType: 'SHORT_ANSWER', acceptedAnswers: ['15 km'], normalizeUnits: true };
  assert.equal(scoreListeningAnswer(unitQ, '15 kilometres').correct, true);
  assert.equal(scoreListeningAnswer({ questionType: 'SHORT_ANSWER', acceptedAnswers: ['2 hrs'], normalizeUnits: true }, '2 hours').correct, true);
  assert.equal(scoreListeningAnswer({ questionType: 'SHORT_ANSWER', acceptedAnswers: ['12%'], normalizeUnits: true }, '12 percent').correct, true);
  assert.equal(scoreListeningAnswer({ questionType: 'SHORT_ANSWER', acceptedAnswers: ['$20'], normalizeUnits: true }, '20 dollars').correct, true);

  // Verify TEST_ONLY fixture is not leaked into data/ or sw.js or index.html
  assert.ok(!fs.existsSync(path.join(ROOT, 'data/ielts_listening_test_only.json')));
  const idxSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!swSrc.includes('ielts_listening_test_only') && !swSrc.includes('qa/'));
  assert.ok(!idxSrc.includes('ielts_listening_test_only') && !idxSrc.includes('qa/'));

  // 5. Real Playwright browser checks:
  //    (a) shared.js re-exports & live runtime wiring
  //    (b) Mock Test Part 3/4 FULL-GROUP playback + UI Synthetic TTS disclosure + strictExam blocking
  //    (c) Offline PWA install -> sw.js r30 precache -> setOffline(true) -> Part 1 Example image renders!
  const { srv, baseUrl } = await startStaticServer();
  let browser;
  let offlineProof = null;
  let mockGroupProof = null;
  try {
    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => navigator.serviceWorker !== undefined, null, { timeout: 15000 });

    // (a) Wait for Service Worker r30 to register & cache toeic-part1-example.jpg
    const swInfo = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      await navigator.serviceWorker.ready;
      const cacheNames = await caches.keys();
      const targetCache = cacheNames.find(n => n.includes('r30')) || cacheNames[0];
      const cache = targetCache ? await caches.open(targetCache) : null;
      const keys = cache ? (await cache.keys()).map(r => new URL(r.url).pathname) : [];
      const hasExampleImg = keys.some(p => p.endsWith('/assets/media/toeic-part1-example.jpg'));
      return { cacheNames, targetCache, count: keys.length, hasExampleImg, active: Boolean(reg.active) };
    });
    assert.equal(swInfo.hasExampleImg, true, `Expected /assets/media/toeic-part1-example.jpg in SW cache, got ${JSON.stringify(swInfo)}`);

    // (b) Verify shared.js runtime re-exports + Mock Test Part 3 FULL-GROUP playback + strictExam blocking + UI disclosure
    mockGroupProof = await page.evaluate(async () => {
      const shared = await import('./assets/js/modules/shared.js');
      const learn = await import('./assets/js/modules/learn.js');
      const sess = await import('./assets/js/modules/sessions.js');
      const { ctx } = await import('./assets/js/modules/screens.js');

      const exportsOk = (
        typeof shared.resolveIeltsTiming === 'function' &&
        typeof shared.renderListeningQuestion === 'function' &&
        typeof shared.validateListeningQuestionModel === 'function' &&
        Array.isArray(shared.ALL_LISTENING_QUESTION_TYPES) &&
        typeof shared.scoreListeningAnswer === 'function'
      );

      // Stub speechSynthesis synchronously + clamp long pauseMs timers to capture full queued spoken order quickly
      const spoken = [];
      const origDesc = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
      const origUtt = window.SpeechSynthesisUtterance;
      const origSetTimeout = window.setTimeout;
      window.setTimeout = (fn, ms, ...args) => origSetTimeout(fn, ms >= 200 ? 1 : ms, ...args);
      window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = 'en-US'; this.rate = 1; };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speaking: false,
          pending: false,
          paused: false,
          getVoices: () => [{ name: 'Test EN', lang: 'en-US', default: true }],
          addEventListener: () => {},
          removeEventListener: () => {},
          cancel: () => {},
          pause: () => {},
          resume: () => {},
          speak: u => {
            spoken.push(String(u.text || ''));
            origSetTimeout(() => u.onend && u.onend(), 0);
          }
        }
      });

      const waitIdle = async () => {
        for (let i = 0; i < 400; i++) {
          await new Promise(r => origSetTimeout(r, 10));
          if (learn.getMockTtsInfo().state === 'idle' && i > 2) break;
        }
      };

      const p3Group = [
        {
          _sec: 'L', _part: 'Part 3', _key: 'L:p3grp:0', _title: 'Budget review',
          _rawSegs: [{ speaker: 'Man', text: 'Let us check the shipping invoice.' }, { speaker: 'Woman', text: 'It arrived on Monday.' }],
          _hasAudio: true, question: 'What are they checking?', choices: ['An invoice', 'A contract', 'A ticket', 'A menu'], answerIndex: 0
        },
        {
          _sec: 'L', _part: 'Part 3', _key: 'L:p3grp:1', _title: 'Budget review',
          _rawSegs: [{ speaker: 'Man', text: 'Let us check the shipping invoice.' }, { speaker: 'Woman', text: 'It arrived on Monday.' }],
          _hasAudio: true, question: 'When did it arrive?', choices: ['Monday', 'Tuesday', 'Friday', 'Sunday'], answerIndex: 0
        },
        {
          _sec: 'L', _part: 'Part 3', _key: 'L:p3grp:2', _title: 'Budget review',
          _rawSegs: [{ speaker: 'Man', text: 'Let us check the shipping invoice.' }, { speaker: 'Woman', text: 'It arrived on Monday.' }],
          _hasAudio: true, question: 'Who speaks second?', choices: ['A woman', 'A driver', 'A clerk', 'A guest'], answerIndex: 0
        }
      ];

      // Test 1: Full-group playback on Part 3 group (group_range_notice -> recording -> ALL 3 prompts in order)
      ctx.p5 = p3Group;
      sess.setSession('mocktest', { mode: 'lr40', ph: 'answer', state: 'active', cur: 0, limit: 3, ans: {}, marked: {}, perms: [[0,1,2,3],[0,1,2,3],[0,1,2,3]], qids: p3Group.map(q => q._key) });
      learn.mockStart();
      spoken.length = 0;
      learn.mockPlay();
      await waitIdle();
      const joined = spoken.join(' || ');
      const idxNotice = joined.indexOf('Questions 1 through 3 refer to the following conversation.');
      const idxRec = joined.indexOf('shipping invoice');
      const idxQ1 = joined.indexOf('What are they checking?');
      const idxQ2 = joined.indexOf('When did it arrive?');
      const idxQ3 = joined.indexOf('Who speaks second?');

      // Test 2: strictExam once_per_recording replay block
      sess.setSession('mocktest', { mode: 'exam', strictExam: true, ph: 'answer', state: 'active', cur: 0, limit: 3, ans: {}, marked: {}, perms: [[0,1,2,3],[0,1,2,3],[0,1,2,3]], qids: p3Group.map(q => q._key) });
      learn.mockStart();
      spoken.length = 0;
      learn.mockPlay();
      await waitIdle();
      const strictReplayAllowed = learn.mockReplayContext();
      const strictErr = learn.getMockTtsInfo().error;

      // Test 3: UI Synthetic TTS disclosure element check in Mock Test render
      const scr = await import('./assets/js/modules/screens.js');
      sess.setSession('mocktest', { mode: 'lr40', ph: 'answer', state: 'active', cur: 0, limit: 3, ans: {}, marked: {}, perms: [[0,1,2,3],[0,1,2,3],[0,1,2,3]], qids: p3Group.map(q => q._key), startedAt: Date.now(), elapsedMs: 0, timed: true, limitSec: 1440 });
      ctx.p5 = p3Group;
      ctx.cur = 'mocktest';
      scr.redraw();
      await new Promise(r => origSetTimeout(r, 80));
      const disclosureEl = document.querySelector('[data-mk-tts-disclosure="1"]');
      const disclosureText = disclosureEl ? disclosureEl.textContent.trim() : '';

      window.setTimeout = origSetTimeout;
      window.SpeechSynthesisUtterance = origUtt;
      if (origDesc) Object.defineProperty(window, 'speechSynthesis', origDesc);

      return {
        exportsOk,
        orderOk: idxNotice >= 0 && idxNotice < idxRec && idxRec < idxQ1 && idxQ1 < idxQ2 && idxQ2 < idxQ3,
        indices: { idxNotice, idxRec, idxQ1, idxQ2, idxQ3 },
        strictReplayAllowed,
        strictErr,
        disclosureText
      };
    });

    assert.equal(mockGroupProof.exportsOk, true, 'shared.js missing required listening re-exports');
    assert.equal(mockGroupProof.orderOk, true, `Mock Test Part 3 full-group order wrong: ${JSON.stringify(mockGroupProof.indices)}`);
    assert.equal(mockGroupProof.strictReplayAllowed, false, 'strictExam must block mockReplayContext()');
    assert.ok(mockGroupProof.strictErr.includes('once_per_recording'), `Expected once_per_recording error, got: ${mockGroupProof.strictErr}`);
    assert.ok(mockGroupProof.disclosureText.includes('Synthetic TTS'), 'Mock Test UI missing Synthetic TTS disclosure banner');

    // (c) OFFLINE PWA proof: go offline, verify fetch & <img> rendering of Part 1 Example image from SW cache
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
    offlineProof = await page.evaluate(async () => {
      document.body.innerHTML = `<div style="padding:24px;font-family:system-ui,sans-serif;background:#fff;color:#111">
        <h2>Offline PWA Proof — Part 1 Example Image (SW r30)</h2>
        <p id="status">Loading offline...</p>
        <img id="ex-img" src="./assets/media/toeic-part1-example.jpg" alt="Part 1 Example Offline" style="max-width:640px;width:100%;height:auto;border:1px solid #ddd;border-radius:8px" />
      </div>`;
      const img = document.getElementById('ex-img');
      await new Promise((resolve, reject) => {
        if (img.complete) return resolve();
        img.onload = resolve;
        img.onerror = () => reject(new Error('Image failed to load offline'));
        setTimeout(() => reject(new Error('Image load timeout offline')), 5000);
      });
      const res = await fetch('./assets/media/toeic-part1-example.jpg');
      const ok = res.ok && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      document.getElementById('status').textContent = ok
        ? `OK — served offline (${img.naturalWidth}x${img.naturalHeight}, HTTP ${res.status}, navigator.onLine=${navigator.onLine})`
        : 'FAILED';
      return { ok, status: res.status, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, onLine: navigator.onLine };
    });
    assert.equal(offlineProof.ok, true, `Offline Part 1 Example image failed: ${JSON.stringify(offlineProof)}`);

    const shotDir = path.join(ROOT, 'qa/screenshots');
    fs.mkdirSync(shotDir, { recursive: true });
    await page.screenshot({ path: path.join(shotDir, 'part1_example_offline_verify.png'), fullPage: true });
    await context.setOffline(false);
  } finally {
    await browser?.close();
    srv.close();
  }

  console.log('LISTENING_PLAYBACK_ENGINE_AND_IELTS_ARCH_PASS', JSON.stringify({
    toeicGeneralDirectionsWords: wordCount,
    toeicGeneralDirectionsHasAppDisclosure: /synthetic speech|this app/i.test(genText),
    toeicPart1ExampleImage: TOEIC_PART1_EXAMPLE_IMAGE,
    swVersion,
    shellAssetsCount: shellAssets.length,
    offlineProof,
    mockGroupProof: { orderOk: mockGroupProof.orderOk, strictReplayAllowed: mockGroupProof.strictReplayAllowed, uiDisclosurePresent: mockGroupProof.disclosureText.length > 0 },
    toeicTtsWarningCodesDetected: [...warnCodes].sort(),
    ieltsParts: ieltsFixture.parts.length,
    ieltsQuestions: totalIeltsQ,
    ieltsQuestionTypesVerified: [...seenTypes].sort(),
    ieltsVnDefaultTiming: vnDefault,
    planPartsFlattenedSample: planToAudioParts(planP1Q1).length
  }));
}

run().catch(err => {
  console.error('ENGINE_TEST_FAILED', err);
  process.exit(1);
});
