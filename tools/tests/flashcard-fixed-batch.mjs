import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const html = read('index.html');
const app = read('assets/js/app.js');
const css = read('assets/css/friendly-study.css');
const workflow = read('.github/workflows/validate-data.yml');

assert.match(app, /const FLASH_SESSION_SIZE=10/);
assert.doesNotMatch(html, /flashSessionPlanner|data-flash-size|flash-session-size-options|5 từ|15 từ|Chọn phiên học phù hợp/);
assert.doesNotMatch(app, /flashSessionTarget|sessionSize|sessionTarget|recommendedNextSize|flashSessionPlanner|data-flash-size/);
assert.doesNotMatch(css, /flash-session-planner|flash-session-size-options/);
assert.match(html, /flash-session-fixed-pill/);
assert.match(html, /Mỗi phiên luôn có đúng 10 từ/);
assert.match(html, /aria-valuemax="10"/);

const ranking = app.match(/function flashRankedPool\([\s\S]*?\n}\nfunction flashPickBatch/);
assert.ok(ranking, 'the shared Flashcard priority-ranking function must exist');
assert.match(ranking[0], /overdue\?0:weak\?1:fresh\?2:3/);
assert.match(ranking[0], /right\.lapses-left\.lapses/);
assert.match(ranking[0], /left\.interval-right\.interval/);

const picker = app.match(/function flashPickBatch\([\s\S]*?\n}\nfunction startFlashSession/);
assert.ok(picker, 'the common fixed-batch picker must exist');
assert.match(picker[0], /Math\.min\(FLASH_SESSION_SIZE/);
assert.match(picker[0], /picked\.length<requested&&topic!=='ALL'/);
assert.match(picker[0], /flashRankedPool\('ALL',skip\)/);
assert.match(picker[0], /const excluded=new Set/);

const start = app.match(/function startFlashSession\([\s\S]*?\n}\nasync function advanceFlashCard/);
assert.ok(start, 'startFlashSession must be a single shared entry point');
assert.match(start[0], /function startFlashSession\(topic='ALL',includeIds=\[\],excludeIds=\[\]\)/);
assert.match(start[0], /requestedIds\.map\(flashRecord\)/);
assert.match(start[0], /flashPickBatch\(topic,FLASH_SESSION_SIZE-selected\.length/);
assert.match(start[0], /selected\.length!==FLASH_SESSION_SIZE/);
assert.match(start[0], /size:FLASH_SESSION_SIZE,words:selected\.slice\(0,FLASH_SESSION_SIZE\)/);
assert.match(start[0], /supplementedCount/);

const finish = app.match(/async function finishFlashLearning\([\s\S]*?\n}\nfunction renderFlashQuiz/);
assert.ok(finish, 'completion must persist progress before opening the quiz');
assert.match(finish[0], /ss\.words\.length!==FLASH_SESSION_SIZE/);
assert.match(finish[0], /progress\.lastSeen=completedAt/);
assert.match(finish[0], /await dbSet\('flashProgress',state\.flashProgress\)/);
assert.match(finish[0], /renderFlashDailyGoal\(\)/);
assert.match(app, /function renderFlashDailyGoal\(stats=flashStats\(\)\)/);
assert.match(app, /aria-valuetext/);

const result = app.match(/async function confirmFlashQuizResult\([\s\S]*?\n}\n\nasync function handleAssessmentResultSurfaceAction/);
assert.ok(result, 'the fixed-10 quiz result path must exist');
assert.match(result[0], /good\.length===FLASH_SESSION_SIZE/);
assert.match(result[0], /Học tiếp 10 từ/);
assert.match(result[0], /bổ sung đủ 10 từ/);
assert.doesNotMatch(result[0], /nextSize|sessionTarget|recommendedNextSize/);

const resultEvents = app.match(/\$\('#flashResult'\)\?\.addEventListener\('click',[\s\S]*?\n  \}\);/);
assert.ok(resultEvents, 'Flashcard result actions must be delegated once');
assert.match(resultEvents[0], /previousIds/);
assert.match(resultEvents[0], /previousCorrectIds/);
assert.match(resultEvents[0], /startFlashSession\(topic,wrongIds,previousCorrectIds\)/);
assert.equal((app.match(/\$\('#flashTopicGrid'\)\?\.addEventListener\('click'/g) || []).length, 1,
  'topic activation must have exactly one delegated listener');

assert.match(workflow, /node tools\/tests\/flashcard-fixed-batch\.mjs/);
assert.match(workflow, /UI\/UX browser regression/);
assert.match(app, /renderAdditionalFlashSenses\(w,posDisplayLabel\)/);
assert.match(app, /from '\.\/flashcard-senses\.js\?__release=\d+\.\d+\.\d+'/);
assert.match(workflow, /node tools\/tests\/flashcard-senses\.mjs/);
assert.match(read('assets/css/app.css'), /\.flash-additional-senses[\s\S]*?var\(--ds-color-border\)/);
assert.match(read('assets/css/app.css'), /\.flash-additional-sense>strong[\s\S]*?var\(--ds-font-support\)/);
assert.match(read('assets/css/app.css'), /\.flash-additional-example[\s\S]*?var\(--ds-line-body\)/);

console.log('PASS: all Flashcard entry points enforce exactly 10 unique words; topic-shortage fallback, review priority, next-batch exclusions and lastSeen daily progress are covered; size controls are absent.');
