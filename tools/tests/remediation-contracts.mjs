import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CEFR_LEVELS, normalizeCefrLevel, normalizeSenseCefr, matchesCefrFilter } from '../../assets/js/vocabulary-cefr.js';
import { buildFlashSessionPlan } from '../../assets/js/flashcard-session-plan.js';
import { assertValidSentenceCompletionBank } from '../../assets/js/sentence-completion.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

// CEFR normalization keeps word-level and sense-level classifications separate.
assert.deepEqual(CEFR_LEVELS, ['A1', 'A2', 'B1', 'B2', 'C1']);
assert.equal(normalizeCefrLevel('a1', { required: true }), 'A1');
assert.equal(normalizeCefrLevel('', { required: false }), '');
assert.throws(() => normalizeCefrLevel('', { required: true, context: 'Base record' }), /thiếu CEFR/);
assert.throws(() => normalizeCefrLevel('C2'), /CEFR không hợp lệ/);
assert.equal(normalizeSenseCefr({ cefr_level: 'A1' }, { required: true }), 'A1');
assert.equal(normalizeSenseCefr({}, { required: false }), '');
assert.throws(() => normalizeSenseCefr({ cefr_level: 'B3' }), /CEFR không hợp lệ/);

const mixedLevelWord = { id: 'bill-v', cefr_level: 'A2', senses: [{ pos: 'n', cefr_level: 'A1' }, { pos: 'v', cefr_level: 'A2' }] };
assert.equal(matchesCefrFilter(mixedLevelWord, 'A1'), true, 'sense-level A1 remains discoverable');
assert.equal(matchesCefrFilter(mixedLevelWord, 'A2'), true, 'record-level A2 remains discoverable');
assert.equal(matchesCefrFilter(mixedLevelWord, 'C1'), false);
assert.equal(matchesCefrFilter(mixedLevelWord, ''), true);

// Load all 26 canonical shards together; partial A–M / N–Z checks cause false missing-ID reports.
const manifest = JSON.parse(read('data/manifest.json'));
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const canonicalWords = alphabet.flatMap(letter => {
  const payload = JSON.parse(read('data/vocabulary/' + letter + '.json'));
  assert.equal(payload.letter, letter, letter + ' shard declares its own letter');
  return payload.words;
});
assert.equal(canonicalWords.length, manifest.totalWords, 'all canonical shards match manifest total');
const recordCounts = Object.fromEntries(CEFR_LEVELS.map(level => [level, 0]));
let senseCount = 0;
for (const word of canonicalWords) {
  assert.ok(word.id && word.word, 'canonical vocabulary records retain stable IDs and headwords');
  recordCounts[normalizeCefrLevel(word.cefr_level, { required: true, context: word.id })] += 1;
  assert.ok(Array.isArray(word.senses) && word.senses.length > 0, word.id + ' has senses');
  for (const sense of word.senses) {
    normalizeSenseCefr(sense, { required: true, context: word.id + ' sense' });
    senseCount += 1;
  }
}
assert.deepEqual(recordCounts, manifest.cefrLevels, 'word-level CEFR distribution equals manifest values');
assert.equal(senseCount, 1629, 'canonical sense inventory retains its current audited size');

// The full current Part 5 question bank must resolve against the complete A–Z ID set.
const part5Bank = JSON.parse(read('data/practice/part5-sentence-completion.json')).questions;
assert.ok(Array.isArray(part5Bank) && part5Bank.length > 0);
assert.equal(assertValidSentenceCompletionBank(part5Bank, canonicalWords).length, part5Bank.length, 'all Part 5 items resolve and pass the current bank contract');

// Fixed-10 preview is a pure calculation and explains short-topic top-ups.
const topicSix = Array.from({ length: 6 }, (_, index) => ({ id: 'topic-' + index }));
const libraryTwelve = [...topicSix, ...Array.from({ length: 6 }, (_, index) => ({ id: 'other-' + index }))];
const sixWordPlan = buildFlashSessionPlan(topicSix, libraryTwelve);
assert.deepEqual({ topicCount: sixWordPlan.topicCount, selectedTopicCount: sixWordPlan.selectedTopicCount, supplementalCount: sixWordPlan.supplementalCount, available: sixWordPlan.availableSessionCount, canStart: sixWordPlan.canStart }, { topicCount: 6, selectedTopicCount: 6, supplementalCount: 4, available: 10, canStart: true });
const insufficientPlan = buildFlashSessionPlan(topicSix.slice(0, 3), topicSix.slice(0, 3));
assert.equal(insufficientPlan.canStart, false);
assert.equal(insufficientPlan.availableSessionCount, 3);
const tenWordPlan = buildFlashSessionPlan(libraryTwelve.slice(0, 10), libraryTwelve.slice(0, 10));
assert.equal(tenWordPlan.supplementalCount, 0);
assert.equal(tenWordPlan.canStart, true);
const thirteenWords = Array.from({ length: 13 }, (_, index) => ({ id: 'w-' + index }));
const largeTopicPlan = buildFlashSessionPlan(thirteenWords, thirteenWords);
assert.equal(largeTopicPlan.selectedTopicCount, 10);
assert.equal(largeTopicPlan.supplementalCount, 0);
assert.equal(largeTopicPlan.canStart, true);
assert.equal(buildFlashSessionPlan([], []).canStart, false);

// Part 5 rejects empty and malformed banks before application state can be assigned.
const validQuestion = {
  id: 'part5-contract-q1', wordId: 'word-1', sentence: 'The revised schedule _____ ready for review.',
  choices: ['is', 'are', 'be', 'being'], answerIndex: 0,
  optionExplanations: ['Subject-verb agreement.', 'Plural verb does not agree.', 'Base form is not finite.', 'Participle cannot complete this clause.'],
  grammarPoint: 'Subject–Verb Agreement', explanation: 'A singular subject takes a singular verb.',
  translationVi: 'Lịch trình đã sửa sẵn sàng để xem xét.',
  singleAnswerReason: 'The singular subject requires the singular present form.',
  grammarCategory: 'Subject–Verb Agreement', contentSource: 'original-editorial',
  editorialStatus: 'reserve-pending-independent-review', reviewNote: 'internal-author-check; independent-second-review-pending'
};
const validBank = [validQuestion];
assert.equal(assertValidSentenceCompletionBank(validBank, [{ id: 'word-1' }]), validBank);
assert.throws(() => assertValidSentenceCompletionBank([], [{ id: 'word-1' }]), /ít nhất một câu hỏi/);
assert.throws(() => assertValidSentenceCompletionBank([{ ...validQuestion, id: '', choices: ['same', 'same', 'same', 'same'] }], [{ id: 'word-1' }]), /không hợp lệ/);

// Runtime wiring and legacy learner-data compatibility remain explicitly guarded.
const app = read('assets/js/app.js');
const html = read('index.html');
const sw = read('sw.js');
const friendlyCss = read('assets/css/friendly-study.css');
assert.match(app, /assertValidSentenceCompletionBank\(data\.questions, state\.baseWords\)/);
assert.match(app, /payload\.words\.map\(raw=>normalizeRecord\(raw,\{requireCefr:true\}\)\)/);
assert.match(app, /senses:normalized\.senses\.map\(\(\{cefr_level,\.\.\.sense\}\)=>sense\)/);
assert.match(app, /normalizeRecord\(override,\{baseRecord:base\}\)/);
assert.match(app, /matchesCefrFilter\(w,level\)/);
assert.match(app, /buildFlashSessionPlan\(candidates, state\.words, FLASH_SESSION_SIZE\)/);
assert.match(html, /<option value="C1">C1 · Cao cấp<\/option>/);
assert.match(sw, /vocabulary-cefr\.js\?__release=2\.96\.6/);
assert.match(sw, /flashcard-session-plan\.js\?__release=2\.96\.6/);


assert.match(app,/practiceSessionId/,'Practice saves a stable session identity');
assert.match(app,/resumeNoticeDismissed/,'Dismissed Resume notices persist per Practice/Mock session');
assert.match(app,/root:pageContent/,'Scroll reveal observes the nested page scroller');
assert.match(app,/function submitMockExam\(\)[\s\S]*?Nộp bài và xem kết quả\?[\s\S]*?label:'Nộp bài'[\s\S]*?finishMockExam\(false\)/,'Mock submit waits for Toast acceptance');
assert.match(app,/function showResumableActivityToast\(\)[\s\S]*?onDismiss/,'Resume Toast remembers dismissal');
assert.match(html,/theme-color" content="#FFFFFF"/,'browser chrome matches the white header');
assert.match(html,/apple-mobile-web-app-status-bar-style" content="default"/);
assert.match(html,/robot-head-svg" data-emotion="happy"/,'static Robot Buddy has a visible default emotion');
assert.doesNotMatch(html,/Bạn đồng hành TOEIC · Offline/,'obsolete Offline label is removed');
assert.match(friendlyCss,/safe-area-inset-top/,'header fills the mobile safe area');
assert.match(friendlyCss,/grid-template-columns:minmax\(0,1fr\) auto/,'mobile header removes the hidden install column');
assert.match(friendlyCss,/pointer-events:none/,'Toast region does not intercept clicks outside Toast cards');
assert.match(friendlyCss,/body\[data-theme="friendly-study"\] \.toast-region \.toast \{ pointer-events:none!important; \}/,'Toast card message surface allows clicks through to the page');
assert.match(friendlyCss,/\.toast-region \.toast-close \{ pointer-events:auto!important; \}/,'Toast close control stays clickable');
assert.match(friendlyCss,/top:calc\(54px \+ env\(safe-area-inset-top,0px\) \+ 10px\)!important/,'Mobile action Toasts appear below the opaque header');
assert.match(friendlyCss,/right:max\(10px,env\(safe-area-inset-right,0px\)\)!important/,'Mobile action Toasts use the top-right safe area');
assert.doesNotMatch(friendlyCss,/left:268px!important|right:82px!important|bottom:calc\(78px \+ env\(safe-area-inset-bottom,0px\)\)!important/,'Obsolete left/bottom Toast offsets are removed');
assert.match(friendlyCss,/right:clamp\(10px,2vw,24px\)!important/,'Desktop action Toasts stay in the top-right corner');
const swRelease = sw.match(/^const VERSION = '([^']+)';$/m);
const swUiCache = sw.match(/^const UI_CACHE_REVISION = 'friendly-study-v(\d+)';$/m);
assert.ok(swRelease, 'Service Worker application version is declared');
assert.equal(swRelease[1], manifest.version, 'UI-only updates preserve the application/data release');
assert.ok(swUiCache, 'Service Worker UI cache revision is declared');
assert.ok(Number(swUiCache[1]) >= 84, 'Service Worker UI cache revision is advanced beyond the v83 baseline without changing data version');
assert.match(friendlyCss,/body\[data-theme="friendly-study"\] \.topbar \{\s*position:relative;/,'Header is static within the fixed app shell, not an unnecessary sticky layer');
assert.match(friendlyCss,/transform:none!important; -webkit-transform:none!important; will-change:auto!important/,'Header avoids transformed/backdrop compositor blur at the safe-area edge');
assert.match(friendlyCss,/\.toast \{ pointer-events:none; \}/,'Toast message surfaces do not block the page behind them');
assert.match(friendlyCss,/\.toast-actions,[\s\S]*?\.toast-close \{ pointer-events:auto; \}/,'Toast action buttons and close control remain interactive');

assert.match(app,/window\.addEventListener\('orientationchange',(?:scheduleApply|settleAfterRotation)/,'Orientation changes schedule responsive header updates');
assert.match(app,/window\.visualViewport\?\.addEventListener\('resize',scheduleApply/,'Visual viewport resize schedules responsive header updates');
assert.match(app,/--app-viewport-height/,'Application shell height follows the current visual viewport');
assert.match(app,/document\.body\.dataset\.deviceType=profile\.device==='Điện thoại'\?'phone'/,'Phone identity is retained for landscape layouts wider than 640px');
assert.match(friendlyCss,/@media screen and \(orientation:landscape\) and \(max-height:600px\) and \(max-width:1100px\)/,'Wide phone landscape keeps touch navigation instead of a desktop side rail');
assert.match(friendlyCss,/@media screen and \(orientation:portrait\) and \(min-width:641px\) and \(max-width:850px\)/,'Tablet portrait navigation works from CSS orientation before JS');
assert.match(friendlyCss,/@media screen and \(orientation:landscape\) and \(min-width:641px\) and \(max-width:850px\)/,'Tablet landscape navigation works from CSS orientation before JS');
assert.match(friendlyCss,/\.topbar::before[\s\S]*?background:#fff!important[\s\S]*?backdrop-filter:none!important/,'Header safe-area backing is fully opaque without blur');
console.log('PASS: full A–Z CEFR, Part 5 fail-closed validation, legacy CEFR preservation and fixed-10 preview planning contracts.');