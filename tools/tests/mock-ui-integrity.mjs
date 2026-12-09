import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../../assets/js/app.js', import.meta.url), 'utf8');
const engine = fs.readFileSync(new URL('../../assets/js/mock-engine.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../../assets/css/app.css', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, 'index.html must not contain duplicate IDs');
for (const id of ['page-mock','mockLanding','mockPoolStats','mockExamStage','mockTimerValue','mockQuestionMap','mockQuestionGroups','mockResultStage','mockSubmitButton','mockHistoryList']) {
  assert.ok(ids.includes(id), `missing required Mock UI node #${id}`);
}
for (const mode of ['quick','half','full']) assert.ok(html.includes(`data-mock-start="${mode}"`), `missing ${mode} mode card`);
assert.match(app, /from ['"]\.\/mock-engine\.js\?__release=\d+\.\d+\.\d+['"]/);
assert.match(app, /toeic:mock-usage:v1/, 'lifetime question rotation must have its own LocalStorage key');
assert.match(app, /mockUsageCounts/);
assert.match(app, /mock-score-dial/);
assert.match(app, /equating theo từng đề/);
assert.match(engine, /new Set\(questionIds\)\.size !== questionIds\.length/);
assert.match(engine, /usageCounts = null/);
assert.match(app, /countMockPool\s*\(\s*rows\s*,\s*parts\s*\)/, 'mockPoolCount must delegate to countMockPool');
assert.match(app, /\.filter\(isQuestionMockEligible\)\.length/, 'eligibleByPart must filter question-level mockEligible flags');
assert.match(css, /\.mock-score-dial/);
assert.match(app, /function submitMockExam\(\)[\s\S]*?Nộp bài và xem kết quả\?[\s\S]*?label:'Nộp bài'[\s\S]*?finishMockExam\(false\)/, 'Mock requires Toast acceptance before finalizing');
assert.doesNotMatch(app, /function submitMockExam\(\)[^\n]*finishMockExam\(false\);toast\(/, 'Mock must not finalize before learner acceptance');
assert.match(sw, /"\.\/assets\/js\/mock-engine\.js\?__release=\d+\.\d+\.\d+"/);
assert.doesNotMatch(sw, /"\.\/assets\/js\/mock-engine\.js"/, 'Service Worker must not precache an unversioned duplicate');
assert.doesNotMatch(app, /dbSet\(['"]mock-/i, 'mock state must not be written into IndexedDB');

console.log(`Mock UI integrity PASS: ${ids.length} unique HTML IDs, three modes, split skill report, persistent usage ledger, no IndexedDB writes.`);
