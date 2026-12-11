import assert from 'node:assert/strict';
import { readAllJs, readAllCss, readRepo as read } from './_modular_sources.mjs';
import { CEFR_LEVELS, normalizeCefrLevel, normalizeSenseCefr, matchesCefrFilter } from '../../assets/js/vocabulary-cefr.js';
import { buildFlashSessionPlan } from '../../assets/js/flashcard-session-plan.js';
import { assertValidSentenceCompletionBank } from '../../assets/js/sentence-completion.js';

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
const allJs = readAllJs({ includeSw: false });
const allCss = readAllCss();
const layoutCss = read('assets/css/layout.css');
const compCss = read('assets/css/components.css');
const shellJs = read('assets/js/ui/shell.js');
const html = read('index.html');
const sw = read('sw.js');

assert.match(allJs, /assertValidSentenceCompletionBank\(data\.questions,\s*state\.baseWords\)/);
assert.match(allJs, /payload\.words\.map\(raw\s*=>\s*normalizeRecord\(raw,\s*\{\s*requireCefr:\s*true\s*\}\)\)/);
assert.match(allJs, /senses:\s*normalized\.senses\.map\(\(\{\s*cefr_level,\s*\.\.\.sense\s*\}\)\s*=>\s*sense\)/);
assert.match(allJs, /normalizeRecord\(override,\s*\{\s*baseRecord:\s*base\s*\}\)/);
assert.match(allJs, /matchesCefrFilter\(w,\s*level\)/);
assert.match(allJs, /buildFlashSessionPlan\(candidates,\s*state\.words,\s*FLASH_SESSION_SIZE\)/);
assert.match(html, /<option value="C1">C1 · Cao cấp<\/option>/);
assert.match(sw, /vocabulary-cefr\.js\?__release=2\.96\.6/);
assert.match(sw, /flashcard-session-plan\.js\?__release=2\.96\.6/);

assert.match(allJs, /practiceSessionId/, 'Practice saves a stable session identity');
assert.match(allJs, /resumeNoticeDismissed/, 'Dismissed Resume notices persist per Practice/Mock session');
assert.match(allJs, /root:\s*pageContent/, 'Scroll reveal observes the nested page scroller');
assert.match(allJs, /function submitMockExam\(\)[\s\S]*?Nộp bài và xem kết quả\?[\s\S]*?label:\s*'Nộp bài'[\s\S]*?finishMockExam\(false\)/, 'Mock submit waits for Toast acceptance');
assert.match(allJs, /function showResumableActivityToast\(\)[\s\S]*?onDismiss/, 'Resume Toast remembers dismissal');
assert.match(html, /theme-color" content="#FFFFFF"/, 'browser chrome matches the white header');
assert.match(html, /apple-mobile-web-app-status-bar-style" content="default"/);
assert.match(html, /robot-head-svg" data-emotion="happy"/, 'static Robot Buddy has a visible default emotion');
assert.doesNotMatch(html, /Bạn đồng hành TOEIC · Offline/, 'obsolete Offline label is removed');

assert.equal(/!important/i.test(allCss), false, 'Rebuilt modular CSS contains zero !important overrides');
assert.match(layoutCss, /safe-area-inset-top/, 'header fills the mobile safe area');
assert.match(layoutCss, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto/, 'mobile header removes the hidden install column');
assert.match(compCss, /pointer-events:\s*none/, 'Toast region does not intercept clicks outside Toast cards');
assert.match(compCss, /\.toast\s*\{[\s\S]*?pointer-events:\s*none;/, 'Toast card message surface allows clicks through to the page');
assert.match(compCss, /\.toast-close\s*\{[\s\S]*?pointer-events:\s*auto;/, 'Toast close control stays clickable');
assert.match(compCss, /\.toast-actions\s*\{[\s\S]*?pointer-events:\s*auto;/, 'Toast action buttons remain interactive');
assert.match(compCss, /top:\s*calc\(54px \+ env\(safe-area-inset-top,\s*0px\) \+ 10px\)/, 'Mobile action Toasts appear below the opaque header');
assert.match(compCss, /right:\s*max\(10px,\s*env\(safe-area-inset-right,\s*0px\)\)/, 'Mobile action Toasts use the top-right safe area');
assert.doesNotMatch(allCss, /left:\s*268px|right:\s*82px|bottom:\s*calc\(78px \+ env\(safe-area-inset-bottom,\s*0px\)\)/, 'Obsolete left/bottom Toast offsets are removed');
assert.match(compCss, /right:\s*clamp\(10px,\s*2vw,\s*24px\)/, 'Desktop action Toasts stay in the top-right corner');

const swRelease = sw.match(/^const VERSION = '([^']+)';$/m);
const swUiCache = sw.match(/^const UI_CACHE_REVISION = '([^']+)';$/m);
assert.ok(swRelease, 'Service Worker application version is declared');
assert.equal(swRelease[1], manifest.version, 'UI-only updates preserve the application/data release');
assert.ok(swUiCache, 'Service Worker UI cache revision is declared');
assert.ok(
  /^figma-desktop-v\d+$/.test(swUiCache[1]) || (/^friendly-study-v(\d+)$/.test(swUiCache[1]) && Number(swUiCache[1].match(/\d+/)[0]) >= 84),
  `Service Worker UI cache revision must be modernized (got ${swUiCache[1]})`
);
assert.match(layoutCss, /\.topbar\s*\{\s*position:\s*relative;[\s\S]*?backdrop-filter:\s*none;\s*transform:\s*none;/, 'Mobile header is static and avoids blur/transform compositor artifacts');

assert.match(shellJs, /window\.addEventListener\('orientationchange',\s*(?:scheduleApply|settleAfterRotation)/, 'Orientation changes schedule responsive header updates');
assert.match(shellJs, /window\.visualViewport\?\.addEventListener\('resize',\s*scheduleApply/, 'Visual viewport resize schedules responsive header updates');
assert.match(shellJs, /--app-viewport-height/, 'Application shell height follows the current visual viewport');
assert.match(shellJs, /document\.body\.dataset\.deviceType\s*=\s*profile\.device\s*===\s*'Điện thoại'\s*\?\s*'phone'/, 'Phone identity is retained for landscape layouts wider than 640px');
assert.match(layoutCss, /@media \(max-width:\s*850px\),\s*screen and \(orientation:\s*landscape\) and \(max-height:\s*600px\) and \(max-width:\s*1199px\)[\s\S]*?\.sidebar\s*\{\s*display:\s*none;\s*\}/, 'Compact portrait and phone landscape keep touch navigation instead of desktop sidebar');
console.log('PASS: full A–Z CEFR, Part 5 fail-closed validation, legacy CEFR preservation and fixed-10 preview planning contracts.');