import assert from 'node:assert/strict';
import { readAllJs, readAllCss, readRepo } from './_modular_sources.mjs';

const html = readRepo('index.html');
const allJs = readAllJs({ includeSw: false });
const engine = readRepo('assets/js/mock-engine.js');
const allCss = readAllCss();
const sw = readRepo('sw.js');

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, 'index.html must not contain duplicate IDs');
for (const id of ['page-mock','mockLanding','mockPoolStats','mockExamStage','mockTimerValue','mockQuestionMap','mockQuestionGroups','mockResultStage','mockSubmitButton','mockHistoryList']) {
  assert.ok(ids.includes(id), `missing required Mock UI node #${id}`);
}
for (const mode of ['quick','half','full']) assert.ok(html.includes(`data-mock-start="${mode}"`), `missing ${mode} mode card`);
assert.match(allJs, /from ['"]\.\.?\/mock-engine\.js\?__release=\d+\.\d+\.\d+['"]/);
assert.match(allJs, /toeic:mock-usage:v1/, 'lifetime question rotation must have its own LocalStorage key');
assert.match(allJs, /mockUsageCounts/);
assert.match(allJs, /mock-score-dial/);
assert.match(allJs, /equating theo từng đề/);
assert.match(engine, /new Set\(questionIds\)\.size !== questionIds\.length/);
assert.match(engine, /usageCounts = null/);
assert.match(allJs, /countMockPool\s*\(\s*rows\s*,\s*parts\s*\)/, 'mockPoolCount must delegate to countMockPool');
assert.match(allJs, /\.filter\(isQuestionMockEligible\)\.length/, 'eligibleByPart must filter question-level mockEligible flags');
assert.match(allCss, /\.mock-score-dial/);
assert.match(allJs, /function submitMockExam\(\)[\s\S]*?Nộp bài và xem kết quả\?[\s\S]*?label:\s*'Nộp bài'[\s\S]*?finishMockExam\(false\)/, 'Mock requires Toast acceptance before finalizing');
assert.doesNotMatch(allJs, /function submitMockExam\(\)[^\n]*finishMockExam\(false\);toast\(/, 'Mock must not finalize before learner acceptance');
assert.match(sw, /"\.\/assets\/js\/mock-engine\.js\?__release=\d+\.\d+\.\d+"/);
assert.doesNotMatch(sw, /"\.\/assets\/js\/mock-engine\.js"/, 'Service Worker must not precache an unversioned duplicate');
assert.doesNotMatch(allJs, /dbSet\(['"]mock-/i, 'mock state must not be written into IndexedDB');

console.log(`Mock UI integrity PASS: ${ids.length} unique HTML IDs, three modes, split skill report, persistent usage ledger, no IndexedDB writes.`);
