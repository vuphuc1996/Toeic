import assert from 'node:assert/strict';
import { readAllJs, readAllCss, readRepo } from './_modular_sources.mjs';

const html = readRepo('index.html');
const appJs = readRepo('assets/js/app.js');
const flashcardsJs = readRepo('assets/js/ui/flashcards.js');
const stateJs = readRepo('assets/js/core/state.js');
const modulesCss = readRepo('assets/css/modules.css');
const modalJs = readRepo('assets/js/ui/modal.js');
const allJs = readAllJs({ includeSw: false });
const allCss = readAllCss();
const workflow = readRepo('.github/workflows/validate-data.yml');

assert.match(stateJs, /export const FLASH_SESSION_SIZE = 10/);
assert.doesNotMatch(html, /flashSessionPlanner|data-flash-size|flash-session-size-options|5 từ|15 từ|Chọn phiên học phù hợp/);
assert.doesNotMatch(allJs, /flashSessionTarget|sessionSize|sessionTarget|recommendedNextSize|flashSessionPlanner|data-flash-size/);
assert.doesNotMatch(allCss, /flash-session-planner|flash-session-size-options/);
assert.match(html, /flash-session-fixed-pill/);
assert.match(html, /Mỗi phiên luôn có đúng 10 từ/);
assert.match(html, /aria-valuemax="10"/);

assert.match(flashcardsJs, /buildFlashSessionPlan\(candidates,\s*state\.words,\s*FLASH_SESSION_SIZE\)/);
assert.match(flashcardsJs, /startDisabled:\s*!plan\.canStart/);
assert.match(flashcardsJs, /plan\.supplementalCount/);
assert.match(readRepo('assets/js/flashcard-session-plan.js'), /export function buildFlashSessionPlan/);

const ranking = flashcardsJs.match(/export function flashRankedPool\([\s\S]*?\n\}\n\nexport function flashPickBatch/);
assert.ok(ranking, 'the shared Flashcard priority-ranking function must exist');
assert.match(ranking[0], /overdue \? 0 : weak \? 1 : fresh \? 2 : 3/);
assert.match(ranking[0], /right\.lapses - left\.lapses/);
assert.match(ranking[0], /left\.interval - right\.interval/);

const picker = flashcardsJs.match(/export function flashPickBatch\([\s\S]*?\n\}\n\nexport function startFlashSession/);
assert.ok(picker, 'the common fixed-batch picker must exist');
assert.match(picker[0], /Math\.min\(FLASH_SESSION_SIZE/);
assert.match(picker[0], /picked\.length < requested && topic !== 'ALL'/);
assert.match(picker[0], /flashRankedPool\('ALL',\s*skip\)/);
assert.match(picker[0], /const excluded = new Set/);

const start = flashcardsJs.match(/export function startFlashSession\([\s\S]*?\n\}\n\nexport async function advanceFlashCard/);
assert.ok(start, 'startFlashSession must be a single shared entry point');
assert.match(start[0], /export function startFlashSession\(topic = 'ALL',\s*includeIds = \[\],\s*excludeIds = \[\],\s*options = \{\}\)/);
assert.match(start[0], /requestedIds\.map\(flashRecord\)/);
assert.match(start[0], /flashPickBatch\(topic,\s*FLASH_SESSION_SIZE - selected\.length/);
assert.match(start[0], /selected\.length !== activeCount/);
assert.match(start[0], /const reviewOnly = options === true \|\| options\?\.reviewOnly === true/);
assert.match(start[0], /if \(selected\.length < FLASH_SESSION_SIZE && !reviewOnly\)/);
assert.match(start[0], /size:\s*activeCount,\s*isTargetedReview:\s*reviewOnly/);
assert.match(start[0], /size:\s*activeCount,\s*isTargetedReview:\s*reviewOnly,\s*words:\s*selected\.slice\(0,\s*activeCount\)/);
assert.match(start[0], /supplementedCount/);

const finish = flashcardsJs.match(/export async function finishFlashLearning\([\s\S]*?\n\}\n\nexport function renderFlashQuiz/);
assert.ok(finish, 'completion must persist progress before opening the quiz');
assert.match(finish[0], /ss\.words\.length !== expectedSize/);
assert.match(finish[0], /!ss\.isTargetedReview && expectedSize !== FLASH_SESSION_SIZE/);
assert.match(finish[0], /progress\.lastSeen = completedAt/);
assert.match(finish[0], /await dbSet\('flashProgress',\s*state\.flashProgress\)/);
assert.match(finish[0], /renderFlashDailyGoal\(\)/);
assert.match(flashcardsJs, /export function renderFlashDailyGoal\(stats = flashStats\(\)\)/);
assert.match(flashcardsJs, /aria-valuetext/);

const result = flashcardsJs.match(/export async function confirmFlashQuizResult\([\s\S]*$/);
assert.ok(result, 'the fixed-10 quiz result path must exist');
assert.match(result[0], /good\.length === pending\.answers\.length/);
assert.match(result[0], /progress\.dueAt = Date\.now\(\) \+ progress\.interval \* 86400000/);
assert.match(result[0], /Học tiếp 10 từ/);
assert.match(result[0], /reviewLabel = `Ôn lại \$\{wrong\.length\} từ sai`/);
assert.doesNotMatch(result[0], /nextSize|sessionTarget|recommendedNextSize/);
assert.match(modalJs, /handleAssessmentResultSurfaceAction/);

const resultEvents = appJs.match(/\$\('#flashResult'\)\?\.addEventListener\('click',[\s\S]*?\n  \}\);/);
assert.ok(resultEvents, 'Flashcard result actions must be delegated once');
assert.match(resultEvents[0], /previousIds/);
assert.match(resultEvents[0], /previousCorrectIds/);
assert.match(resultEvents[0], /startFlashSession\(topic,\s*wrongIds,\s*previousCorrectIds,\s*\{\s*reviewOnly:\s*true\s*\}\)/);
assert.match(resultEvents[0], /\.\.\.\(ss\?\.batchExcludeIds \|\| \[\]\)/);
assert.equal(
  (allJs.match(/\$\('#flashTopicGrid'\)\?\.addEventListener\('click'/g) || []).length,
  1,
  'topic activation must have exactly one delegated listener'
);

assert.match(workflow, /node tools\/tests\/flashcard-fixed-batch\.mjs/);
assert.match(workflow, /UI\/UX browser regression/);
assert.match(flashcardsJs, /renderAdditionalFlashSenses\(w,\s*posDisplayLabel\)/);
assert.match(flashcardsJs, /from '\.\.\/flashcard-senses\.js\?__release=\d+\.\d+\.\d+'/);
assert.match(workflow, /node tools\/tests\/flashcard-senses\.mjs/);
assert.match(modulesCss, /\.flash-additional-senses[\s\S]*?var\(--ds-color-border\)/);
assert.match(modulesCss, /\.flash-additional-sense > strong[\s\S]*?var\(--ds-font-support\)/);
assert.match(modulesCss, /\.flash-additional-example[\s\S]*?var\(--ds-line-body\)/);

console.log('PASS: new Flashcard sessions stay at 10 words; missed-word reviews contain only misses, preserve original batch exclusions, update spaced-repetition dates, and keep size controls absent.');
