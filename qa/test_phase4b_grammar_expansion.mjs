import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT } from './verify_data_integrity.mjs';

// Minimal DOM/window shims for direct Node unit checks.
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const memStore = new Map();
globalThis.localStorage = {
  getItem: k => memStore.get(k) ?? null,
  setItem: (k, v) => memStore.set(k, String(v)),
  removeItem: k => memStore.delete(k)
};
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = {
  documentElement: { dataset: {}, classList: { toggle() {} } },
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null,
  createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, addEventListener() {} })
};

const { applyGrammarRuntimeOverrides, getResolvedGrammarQuestions } = await import('../assets/js/modules/grammar-overrides.js');
const { formatExplanationHtml } = await import('../assets/js/modules/shared.js');
const { questionReviewKey, questionFingerprint, recordQuestionReview, getQuestionReviewBank, migrateGrammarReviewBank } = await import('../assets/js/modules/review-bank.js');

const GENERIC_FALLBACK_RE = /chưa đáp ứng đúng cấu trúc\/ngữ cảnh mà câu hỏi yêu cầu/;
const FORBIDDEN_BOILERPLATE_RES = [
  /làm lệch nghĩa hoặc sai cấu trúc câu mục tiêu/i,
  /không kết hợp tự nhiên với ngữ cảnh/i,
  /chưa bảo đảm tính chính xác ngữ pháp\/collocation/i,
  /ở dạng quá khứ\/phân từ bị động không khớp/i,
  /mang dạng tính từ/i,
  /không phù hợp về ngữ pháp/i,
  /không hợp nghĩa trong ngữ cảnh/i,
  /sai dạng từ trong câu này/i
];
const HARDCODED_LETTER_RE = /(?:^|[\s(,;])([A-D](?:\/[A-D])+|(?:Đáp án|đáp án|Phương án|phương án|Lựa chọn|lựa chọn)\s+[A-D]|[A-D][\.:])(?=$|[\s).,;:])/u;
const GRAMMAR_FORMULA_VAR_RE = /Either A or B|Neither A nor B|Not only A but also B/i;
const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/;
const V_ED_PASSIVE_RE = /ở dạng quá khứ\/phân từ bị động|quá khứ\/phân từ bị động không khớp/i;

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

function allPerms(arr) {
  if (arr.length <= 1) return [arr];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of allPerms(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function startServer() {
  const root = process.cwd();
  const srv = http.createServer((req, res) => {
    let u = (req.url || '/').split('?')[0];
    if (u === '/') u = '/index.html';
    const fp = path.join(root, decodeURIComponent(u));
    if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(fp).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(resolve => srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port })));
}

function checkManifestSha1() {
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const entries = Object.entries(manifest.integrity || {});
  assert.equal(entries.length, EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT, `Expected ${EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT} manifest.integrity entries, got ${entries.length}`);
  let checked = 0;
  for (const [fp, expectedSha1] of entries) {
    assert(fs.existsSync(fp), `Manifest file missing: ${fp}`);
    const sha1 = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
    assert.equal(sha1, expectedSha1, `Manifest SHA-1 mismatch for ${fp}: got ${sha1}, expected ${expectedSha1}`);
    checked++;
  }
  return checked;
}

async function runDataAndShuffleChecks() {
  const rawData = JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8'));
  const lessons = applyGrammarRuntimeOverrides(rawData.lessons);
  assert.equal(lessons.length, 154, `Expected 154 lessons, got ${lessons.length}`);

  const allIds = new Set();
  const allStems = new Set();
  const newQuestions = [];
  const answerDist = [0, 0, 0, 0];
  let totalQ = 0;
  let totalEx = 0;
  let lessonsWithEx = 0;
  let permChecks = 0;
  let residualVedPassive = 0;
  const all24 = allPerms([0, 1, 2, 3]);

  for (const l of lessons) {
    const qs = getResolvedGrammarQuestions(l);
    assert.equal(qs.length, 7, `Expected 7 questions for lesson ${l.id}, got ${qs.length}`);

    const lessonNew = [];
    for (const q of qs) {
      totalQ++;
      assert(q.id && typeof q.id === 'string', `Missing q.id in ${l.id}`);
      assert(!allIds.has(q.id), `Duplicate ID across grammar bank: ${q.id}`);
      allIds.add(q.id);

      assert(q.question && typeof q.question === 'string', `Missing q.question for ${q.id}`);
      const normStem = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
      assert(!allStems.has(normStem), `Duplicate stem detected for ${q.id}: ${normStem}`);
      allStems.add(normStem);

      if (Array.isArray(q.choiceExplanations)) {
        for (const ce of q.choiceExplanations) {
          if (V_ED_PASSIVE_RE.test(ce)) residualVedPassive++;
        }
      }

      if (q.id.includes('-p4b-')) {
        lessonNew.push(q);
        newQuestions.push({ lessonId: l.id, q });
        assert(!('contentVersion' in q), `New question ${q.id} must NOT define contentVersion`);
        assert(q.id === `${l.id}-p4b-1` || q.id === `${l.id}-p4b-2`, `Unexpected new ID format: ${q.id}`);
        assert.equal(q.choices.length, 4, `Expected 4 choices on ${q.id}`);
        assert.equal(new Set(q.choices.map(c => c.trim().toLowerCase())).size, 4, `Duplicate choices in ${q.id}`);
        assert(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 4, `Bad answerIndex on ${q.id}`);
        answerDist[q.answerIndex]++;

        assert.equal(q.explanation, q.answerExplanation, `explanation !== answerExplanation on ${q.id}`);
        assert(VI_DIACRITIC_RE.test(q.explanation), `Non-Vietnamese explanation on ${q.id}`);
        assert(!GENERIC_FALLBACK_RE.test(q.explanation), `Generic fallback in explanation on ${q.id}`);
        assert(!HARDCODED_LETTER_RE.test(q.explanation), `Hardcoded letter in explanation on ${q.id}: ${q.explanation}`);
        assert(q.tip && typeof q.tip === 'string' && (!HARDCODED_LETTER_RE.test(q.tip) || GRAMMAR_FORMULA_VAR_RE.test(q.tip)), `Bad tip on ${q.id}: ${q.tip}`);
        assert(q.grammarRule && typeof q.grammarRule === 'string', `Missing grammarRule on ${q.id}`);
        assert(q.cefr && typeof q.cefr === 'string', `Missing cefr on ${q.id}`);
        assert(Array.isArray(q.choiceExplanations) && q.choiceExplanations.length === 4, `Expected 4 choiceExplanations on ${q.id}`);
        assert.equal(new Set(q.choiceExplanations.map(x => x.trim())).size, 4, `Duplicate choiceExplanations on ${q.id}`);

        for (const ce of q.choiceExplanations) {
          assert(VI_DIACRITIC_RE.test(ce), `Non-Vietnamese choiceExplanation on ${q.id}: ${ce}`);
          assert(!GENERIC_FALLBACK_RE.test(ce), `Generic fallback in choiceExplanations on ${q.id}: ${ce}`);
          assert(!HARDCODED_LETTER_RE.test(ce), `Hardcoded letter in choiceExplanations on ${q.id}: ${ce}`);
          for (const rx of FORBIDDEN_BOILERPLATE_RES) {
            assert(!rx.test(ce), `Boilerplate ${rx} in ${q.id}: ${ce}`);
          }
        }

        // Exhaustive 24 permutations for every new question (308 * 24 = 7,392 checks)
        for (const perm of all24) {
          permChecks++;
          const html = formatExplanationHtml(q, { perm, userChoice: perm[0], includeTip: true, dedupeLetterLines: true });
          const lines = [...html.matchAll(/<div class="exp-line[^"]*">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
          assert.equal(lines.length, 4, `Expected 4 exp-lines for ${q.id}`);
          for (let di = 0; di < 4; di++) {
            const oi = perm[di];
            const dispLtr = 'ABCD'[di];
            assert(lines[di].startsWith(`${dispLtr}.`), `Display letter mismatch for ${q.id}`);
            assert(lines[di].includes(q.choiceExplanations[oi]), `Mapped explanation mismatch for ${q.id}`);
            if (oi === q.answerIndex) assert(lines[di].includes('✓ Đáp án đúng'), `Missing correct badge for ${q.id}`);
            else assert(!lines[di].includes('✓ Đáp án đúng'), `Unexpected correct badge for ${q.id}`);
          }
        }
      }
    }

    assert.equal(lessonNew.length, 2, `Lesson ${l.id} must have exactly 2 -p4b- questions, got ${lessonNew.length}`);

    if (Array.isArray(l.exercises) && l.exercises.length > 0) {
      lessonsWithEx++;
      for (const ex of l.exercises) {
        totalEx++;
        assert(ex.id && typeof ex.id === 'string', `Missing ex.id in ${l.id}`);
        assert(!allIds.has(ex.id), `Duplicate ex.id: ${ex.id}`);
        allIds.add(ex.id);
      }
    }
  }

  assert.equal(totalQ, 1078, `Expected 1,078 total questions, got ${totalQ}`);
  assert.equal(newQuestions.length, 308, `Expected 308 new Phase 4B questions, got ${newQuestions.length}`);
  assert.equal(lessonsWithEx, 58, `Expected 58 lessons with exercises, got ${lessonsWithEx}`);
  assert.equal(totalEx, 169, `Expected 169 preserved exercises, got ${totalEx}`);
  assert.equal(allIds.size, 1247, `Expected 1,247 unique IDs (1078 + 169), got ${allIds.size}`);
  assert.deepEqual(answerDist, [77, 77, 77, 77], `Expected balanced answerIndex distribution [77,77,77,77], got ${JSON.stringify(answerDist)}`);
  assert.equal(permChecks, 308 * 24, `Expected 7,392 permutation checks, got ${permChecks}`);
  assert.equal(residualVedPassive, 0, `Expected 0 residual v_ed_as_passive labels, got ${residualVedPassive}`);

  const manifestFiles = checkManifestSha1();

  return {
    lessons: lessons.length,
    totalQuestions: totalQ,
    newQuestions: newQuestions.length,
    newChoiceExplanations: newQuestions.length * 4,
    uniqueIds: allIds.size,
    lessonsWithExercises: lessonsWithEx,
    preservedExercises: totalEx,
    answerDist,
    permChecks,
    residualVedPassive,
    manifestFiles,
    newQuestions
  };
}

function runSrsUnitCheck(lessons, newQuestions) {
  memStore.clear();
  const sample = newQuestions[0];
  const sampleLesson = lessons.find(l => l.id === sample.lessonId);
  const sampleIdx = sampleLesson.questions.findIndex(q => q.id === sample.q.id);
  const oldKey = questionReviewKey('grammar', sample.lessonId, 0, sampleLesson.questions[0]);
  const newKey = questionReviewKey('grammar', sample.lessonId, sampleIdx, sample.q);
  const exKey = questionReviewKey('grammar-ex', sample.lessonId, 0, sampleLesson.exercises[0]);

  assert.equal(newKey, `grammar:${sample.lessonId}:${sample.q.id}`, `Unexpected SRS key for new question: ${newKey}`);
  assert.notEqual(newKey, oldKey, 'New question SRS key collided with existing question key');
  assert.notEqual(newKey, exKey, 'New question SRS key collided with exercise key');

  // Verify ALL 308 new keys are globally unique across all 1,078 + 169 items
  const keys = new Set();
  for (const l of lessons) {
    l.questions.forEach((q, qi) => keys.add(questionReviewKey('grammar', l.id, qi, q)));
    (l.exercises || []).forEach((ex, ei) => keys.add(questionReviewKey('grammar-ex', l.id, ei, ex)));
  }
  assert.equal(keys.size, 1247, `Expected 1,247 unique SRS keys, got ${keys.size}`);

  // Record outcome on a new -p4b-1 question and verify it persists cleanly without touching other items
  recordQuestionReview(newKey, {
    kind: 'grammar',
    sourceId: sample.lessonId,
    questionId: sample.q.id,
    topic: sampleLesson.title,
    prompt: sample.q.question,
    choices: sample.q.choices,
    answerIndex: sample.q.answerIndex,
    fingerprint: questionFingerprint(sample.q)
  }, false, { section: 'grammar' });

  const bank = getQuestionReviewBank();
  assert(bank.items[newKey], 'Recorded new -p4b- question missing from review bank');
  assert.equal(bank.items[newKey].wrong, 1);
  assert.equal(bank.items[newKey].seen, 1);

  // Confirm migrateGrammarReviewBank leaves new Phase 4B records completely intact
  const mig = migrateGrammarReviewBank(lessons);
  const bankAfter = getQuestionReviewBank();
  assert(bankAfter.items[newKey], 'migrateGrammarReviewBank must preserve new -p4b- SRS record');
  assert.equal(bankAfter.items[newKey].wrong, 1);
  return { uniqueSrsKeys: keys.size, sampleKey: newKey, migrated: mig.migrated || 0 };
}

async function runPlaywrightUiCheck() {
  const { srv, port } = await startServer();
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  let browser;
  try {
    const execPath = fs.existsSync('/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell')
      ? '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
      : undefined;
    browser = await chromium.launch(execPath ? { executablePath: execPath } : {});
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => {
      if (!sessionStorage.getItem('p4b_onb')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({ learnerName: 'P4B Tester', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true }));
        sessionStorage.setItem('p4b_onb', '1');
      }
    });
    const pg = await ctx.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(String(e)));

    await pg.goto(baseUrl + '#/grammar');
    await pg.waitForSelector('#gram-quiz [data-gram-q]');
    await pg.waitForSelector('#gram-exercises [data-gram-ex]');

    const init = await pg.evaluate(() => ({
      quizCount: document.querySelectorAll('#gram-quiz [data-gram-q]').length,
      exCount: document.querySelectorAll('#gram-exercises [data-gram-ex]').length,
      quizTitle: document.querySelector('#gram-quiz h3')?.textContent || '',
      quizMeta: document.querySelector('#gram-quiz .sm.mut')?.textContent || '',
      exMeta: document.querySelector('#gram-exercises .sm.mut')?.textContent || ''
    }));
    assert.equal(init.quizCount, 7, `Expected 7 rendered quiz questions, got ${init.quizCount}`);
    assert.equal(init.exCount, 2, `Expected 2 rendered exercises, got ${init.exCount}`);
    assert(init.quizTitle.includes('Bài tập nhanh (7 câu)'), `Unexpected quiz title: ${init.quizTitle}`);
    assert(init.quizMeta.includes('Đã trả lời 0/7'), `Unexpected quiz meta: ${init.quizMeta}`);

    // Answer the first NEW Phase 4B question (index 5 = -p4b-1) using its exact correct answer
    const p4bArg = await pg.evaluate(async () => {
      const { grammarLessons } = await import('./assets/js/data/loader.js');
      const ls = await grammarLessons();
      const l = ls.find(x => x.id === 'sentence-svo');
      const q5 = l.questions[5];
      return { id: q5.id, arg: `${l.id}:5:${q5.answerIndex}`, ansText: q5.choices[q5.answerIndex] };
    });
    assert(p4bArg.id.endsWith('-p4b-1'), `Expected index 5 to be -p4b-1, got ${p4bArg.id}`);

    await pg.click(`#gram-quiz [data-act="gans"][data-arg="${p4bArg.arg}"]`);
    await pg.waitForSelector('#gram-quiz [data-gram-q="5"] .badge-ok');

    const afterAns = await pg.evaluate(() => ({
      quizMeta: document.querySelector('#gram-quiz .sm.mut')?.textContent || '',
      exMeta: document.querySelector('#gram-exercises .sm.mut')?.textContent || '',
      expText: document.querySelector('#gram-quiz [data-gram-exp="5"]')?.textContent || ''
    }));
    assert(afterAns.quizMeta.includes('Đã trả lời 1/7'), `Expected 1/7 after answering q5, got ${afterAns.quizMeta}`);
    assert(afterAns.exMeta.includes('Đã trả lời 0/2'), 'Answering new question must NOT affect #gram-exercises');
    assert(afterAns.expText.includes('Đáp án đúng') && afterAns.expText.includes(p4bArg.ansText), 'New question explanation did not render properly');

    // Click gdone to save partial progress (1/7), then reload and confirm BOTH SRS review record and grammarPartial persist
    await pg.click('[data-act="gdone"]');
    await pg.waitForTimeout(150);
    await pg.reload();
    await pg.waitForSelector('#gram-quiz [data-gram-q="5"]');
    const afterReload = await pg.evaluate(async (qid) => {
      const { loadProgress } = await import('./assets/js/data/progress.js');
      const { getQuestionReviewBank } = await import('./assets/js/modules/review-bank.js');
      const p = await loadProgress();
      const bank = getQuestionReviewBank();
      const rec = bank.items[`grammar:sentence-svo:${qid}`] || null;
      return {
        partial: p.grammarPartial?.['sentence-svo'] || null,
        srsRec: rec ? { seen: rec.seen, right: rec.right, wrong: rec.wrong, questionId: rec.questionId } : null,
        exMeta: document.querySelector('#gram-exercises .sm.mut')?.textContent || ''
      };
    }, p4bArg.id);
    assert.deepEqual({ answered: afterReload.partial?.answered, total: afterReload.partial?.total }, { answered: 1, total: 7 }, `Expected persisted grammarPartial 1/7, got ${JSON.stringify(afterReload.partial)}`);
    assert.deepEqual(afterReload.srsRec, { seen: 1, right: 1, wrong: 0, questionId: p4bArg.id }, `Expected persisted SRS entry for ${p4bArg.id}, got ${JSON.stringify(afterReload.srsRec)}`);
    assert(afterReload.exMeta.includes('Đã trả lời 0/2'), '#gram-exercises should remain independent after reload');

    // Quick regression check on Flashcards & Mock Test routes
    await pg.goto(baseUrl + '#/flashcards');
    await pg.waitForSelector('#main', { timeout: 5000 });
    await pg.goto(baseUrl + '#/mock');
    await pg.waitForSelector('#main', { timeout: 5000 });

    assert.equal(errs.length, 0, `Page errors during Phase 4B UI test: ${errs.join('; ')}`);
    return {
      quizCount: init.quizCount,
      exCount: init.exCount,
      answeredNewId: p4bArg.id,
      persistence: 'PASS',
      exerciseIndependence: 'PASS',
      flashcardsAndMockRoute: 'PASS',
      pageErrors: errs.length
    };
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
}

async function main() {
  const dataCheck = await runDataAndShuffleChecks();
  const rawLessons = applyGrammarRuntimeOverrides(JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8')).lessons);
  const srsCheck = runSrsUnitCheck(rawLessons, dataCheck.newQuestions);
  const uiCheck = await runPlaywrightUiCheck();
  const { newQuestions: _omitted, ...summary } = dataCheck;
  console.log('PHASE4B_GRAMMAR_EXPANSION_PASS', JSON.stringify({ dataCheck: summary, srsCheck, uiCheck }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
