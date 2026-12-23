import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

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
const { getSession, setSession } = await import('../assets/js/modules/sessions.js');
const { questionReviewKey, questionFingerprint, migrateGrammarReviewBank } = await import('../assets/js/modules/review-bank.js');

const GENERIC_FALLBACK_RE = /chưa đáp ứng đúng cấu trúc\/ngữ cảnh mà câu hỏi yêu cầu/;
const FORBIDDEN_BOILERPLATE_RES = [
  /làm lệch nghĩa hoặc sai cấu trúc câu mục tiêu/i,
  /không kết hợp tự nhiên với ngữ cảnh/i,
  /chưa bảo đảm tính chính xác ngữ pháp\/collocation/i,
  /ở dạng quá khứ\/phân từ bị động không khớp/i,
  /mang dạng tính từ/i
];
const HARDCODED_LETTER_RE = /(?:^|[\s(,;])([A-D](?:\/[A-D])+|(?:Đáp án|đáp án|Phương án|phương án|Lựa chọn|lựa chọn)\s+[A-D]|[A-D][\.:])(?=$|[\s).,;:])/u;
const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/;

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

async function runDataAndShuffleChecks() {
  const rawData = JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8'));
  const rawLessons = rawData.lessons;
  const lessons = applyGrammarRuntimeOverrides(rawLessons);

  assert.equal(lessons.length, 154, `Expected 154 lessons, got ${lessons.length}`);

  const allIds = new Set();
  const allStems = new Set();
  let totalQ = 0;
  let totalEx = 0;
  let lessonsWithEx = 0;
  let replacedCount = 0;
  let normalizedCount = 0;
  let permChecks = 0;
  const all24 = allPerms([0, 1, 2, 3]);
  const qById = new Map();

  for (const l of lessons) {
    const qs = getResolvedGrammarQuestions(l);
    assert(qs.length > 0, `Empty questions for ${l.id}`);
    for (const q of qs) {
      totalQ++;
      assert(q.id && typeof q.id === 'string', `Missing q.id in ${l.id}`);
      assert(!allIds.has(q.id), `Duplicate id: ${q.id}`);
      allIds.add(q.id);
      assert(q.question && typeof q.question === 'string', `Missing q.question for ${q.id}`);
      assert(!('prompt' in q), `Leftover q.prompt in ${q.id}`);
      const norm = q.question.trim().toLowerCase();
      assert(!allStems.has(norm), `Duplicate stem detected for ${q.id}: ${norm}`);
      allStems.add(norm);
      assert(Array.isArray(q.choices) && q.choices.length >= 2, `Bad choices for ${q.id}`);
      assert(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.choices.length, `Bad answerIndex for ${q.id}`);
      qById.set(q.id, { lessonId: l.id, q });

      if (q.legacyPromptMigrated) normalizedCount++;

      if (q.contentVersion === 2) {
        replacedCount++;
        assert(q.previousStem && q.previousFingerprint && q.legacySrsKey, `Missing migration metadata on ${q.id}`);
        assert.equal(q.choices.length, 4, `Expected 4 choices on replaced ${q.id}`);
        assert.equal(new Set(q.choices.map(c => c.toLowerCase())).size, 4, `Duplicate choices in ${q.id}`);
        assert.equal(q.explanation, q.answerExplanation, `explanation !== answerExplanation on ${q.id}`);
        assert(VI_DIACRITIC_RE.test(q.explanation), `Non-Vietnamese explanation on ${q.id}`);
        assert(!GENERIC_FALLBACK_RE.test(q.explanation), `Generic fallback in explanation on ${q.id}`);
        assert(!HARDCODED_LETTER_RE.test(q.explanation), `Hardcoded letter in explanation on ${q.id}: ${q.explanation}`);
        assert(q.tip && !HARDCODED_LETTER_RE.test(q.tip), `Bad tip on ${q.id}`);
        assert(Array.isArray(q.choiceExplanations) && q.choiceExplanations.length === 4, `Expected 4 choiceExplanations on ${q.id}`);
        assert.equal(new Set(q.choiceExplanations).size, 4, `Duplicate choiceExplanations on ${q.id}`);
        for (const ce of q.choiceExplanations) {
          assert(!GENERIC_FALLBACK_RE.test(ce), `Generic fallback in choiceExplanations on ${q.id}`);
          for (const rx of FORBIDDEN_BOILERPLATE_RES) {
            assert(!rx.test(ce), `Forbidden boilerplate ${rx} in choiceExplanations on ${q.id}: ${ce}`);
          }
          assert(!HARDCODED_LETTER_RE.test(ce), `Hardcoded letter in choiceExplanations on ${q.id}: ${ce}`);
          assert(VI_DIACRITIC_RE.test(ce), `Non-Vietnamese choiceExplanation on ${q.id}`);
        }
        // Exhaustive 24 permutations for every single replaced question (351 * 24 = 8,424 checks)
        for (const perm of all24) {
          permChecks++;
          const html = formatExplanationHtml(q, { perm, userChoice: perm[0], includeTip: true, dedupeLetterLines: true });
          const lines = [...html.matchAll(/<div class="exp-line[^"]*">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
          assert.equal(lines.length, 4, `Expected 4 exp-lines for ${q.id}`);
          for (let di = 0; di < 4; di++) {
            const oi = perm[di];
            const dispLtr = 'ABCD'[di];
            assert(lines[di].startsWith(`${dispLtr}.`), `Letter mismatch for ${q.id}`);
            assert(lines[di].includes(q.choiceExplanations[oi]), `Mapped explanation mismatch for ${q.id}`);
            if (oi === q.answerIndex) assert(lines[di].includes('✓ Đáp án đúng'), `Missing correct badge for ${q.id}`);
            else assert(!lines[di].includes('✓ Đáp án đúng'), `Unexpected correct badge for ${q.id}`);
          }
        }
      }
    }

    if (Array.isArray(l.exercises) && l.exercises.length > 0) {
      lessonsWithEx++;
      for (const ex of l.exercises) {
        totalEx++;
        assert(ex.id && typeof ex.id === 'string', `Missing ex.id in ${l.id}`);
        assert(!allIds.has(ex.id), `Duplicate ex.id: ${ex.id}`);
        allIds.add(ex.id);
        assert(Array.isArray(ex.choices) && ex.choices.length === 4, `Bad ex choices in ${ex.id}`);
        assert(Number.isInteger(ex.answerIndex) && ex.answerIndex >= 0 && ex.answerIndex < ex.choices.length, `Bad ex answerIndex in ${ex.id}`);
      }
    }
  }

  assert.equal(totalQ, 1078, `Expected 1078 questions, got ${totalQ}`);
  assert.equal(replacedCount, 351, `Expected 351 replaced questions, got ${replacedCount}`);
  assert.equal(normalizedCount, 244, `Expected 244 unchanged normalized questions (+1 replaced), got ${normalizedCount}`);
  assert.equal(lessonsWithEx, 58, `Expected 58 lessons with exercises, got ${lessonsWithEx}`);
  assert.equal(totalEx, 169, `Expected 169 recovered exercises, got ${totalEx}`);

  // Verify all 9 editorial review fixes explicitly
  const sv4 = qById.get('sentence-svo-q4').q;
  assert(!sv4.choices.some(c => /protocol(ing|led)/i.test(c)), 'sentence-svo-q4 must not contain protocoling/protocolled');
  assert.equal(sv4.choices[sv4.answerIndex], 'the protocol');

  const par3 = qById.get('batch025-parallel-structure-toeic-q3').q;
  assert(!par3.choices.includes('workingly'), 'batch025-parallel-structure-toeic-q3 must not contain workingly');
  assert.equal(par3.choices[par3.answerIndex], 'workplace');

  const par5 = qById.get('batch025-parallel-structure-toeic-q5').q;
  assert(par5.question.includes('petty cash'), 'batch025-parallel-structure-toeic-q5 must use lowercase petty cash');
  assert.equal(par5.choices[par5.answerIndex], 'nor');

  const art1 = qById.get('batch025-articles-institutional-nouns-toeic-q1').q;
  assert(art1.question.includes('downtown hospital') && art1.explanation.includes('AmE') && art1.explanation.includes('BrE'));
  assert.equal(art1.choices[art1.answerIndex], 'the');

  const ger3 = qById.get('gerund-infinitive-business-verbs-toeic-q3').q;
  assert(!ger3.choices.includes('be use') && ger3.choices.includes('to use'));
  assert.equal(ger3.choices[ger3.answerIndex], 'using');

  const pp2 = qById.get('present-perfect-q2').q;
  assert(!pp2.choices.includes('ever') && pp2.question.startsWith('The payroll clerk has _____'));
  assert.equal(pp2.choices[pp2.answerIndex], 'already');

  const cond3 = qById.get('conditionals-q3').q;
  assert.equal(cond3.choices[cond3.answerIndex], 'fails');
  assert(cond3.question.includes('If the barcode scanner _____ to read'));

  const b26c1 = qById.get('batch026-conditionals-toeic-q1').q;
  assert(b26c1.explanation.includes('trừ khi người không có thẩm quyền mở vỏ máy'));
  assert.equal(b26c1.choices[b26c1.answerIndex], 'unless');

  const prep2 = qById.get('toeic-prep-time-by-until-within-q2').q;
  assert.equal(prep2.choices[prep2.answerIndex], 'until');
  assert(prep2.question.includes('Museum admission remains discounted'));

  // Semantic regression guards for known Phase 4A false grammar labels
  const cond1 = qById.get('conditionals-q1').q;
  const cond1Exp = (c) => cond1.choiceExplanations[cond1.choices.indexOf(c)];
  assert(cond1Exp('will arrive').includes('tương lai đơn') && !/tính từ/i.test(cond1Exp('will arrive')), 'conditionals-q1 will arrive must not be mislabeled adjective');
  assert(cond1Exp('arrived').includes('nội động từ') && cond1Exp('arrived').includes('không có thể bị động'), 'conditionals-q1 arrived must clarify intransitive active past');
  assert(cond1Exp('had arrived').includes('quá khứ hoàn thành chủ động') && cond1Exp('had arrived').includes('không phải bị động'), 'conditionals-q1 had arrived must clarify past perfect active');

  const ps1 = qById.get('present-simple-q1').q;
  const ps1Exp = (c) => ps1.choiceExplanations[ps1.choices.indexOf(c)];
  assert(ps1Exp('has opened').includes('hiện tại hoàn thành chủ động') && !/bị động/i.test(ps1Exp('has opened')), 'present-simple-q1 has opened must not be mislabeled passive');
  assert(ps1Exp('opened').includes('quá khứ đơn chủ động') && !/bị động/i.test(ps1Exp('opened')), 'present-simple-q1 opened must not be mislabeled passive');
  assert(ps1Exp('will opening').includes("nguyên mẫu không 'to'") && ps1Exp('will opening').includes("'be'"), 'present-simple-q1 will opening must explain will + V0 and missing be');

  const red5 = qById.get('reduced-relative-participial-clauses-toeic-q5').q;
  assert(!/bị động/i.test(red5.choiceExplanations[red5.choices.indexOf('worked')]), 'reduced-relative-participial-clauses-toeic-q5 worked must not be mislabeled passive');

  const caus1 = qById.get('toeic-part5-causative-verbs-q1').q;
  assert(!/bị động/i.test(caus1.choiceExplanations[caus1.choices.indexOf('practiced')]), 'toeic-part5-causative-verbs-q1 practiced must not be mislabeled passive');

  // Verify manifest SHA-1 integrity across all 88 files
  const manifest = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  let manifestOk = 0;
  for (const [fp, expectedSha1] of Object.entries(manifest.integrity)) {
    const actualSha1 = crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
    assert.equal(actualSha1, expectedSha1, `manifest SHA-1 mismatch for ${fp}`);
    manifestOk++;
  }

  return { lessons: lessons.length, totalQ, replacedCount, semanticGuards: 4, editorialFlagsVerified: 9, normalizedIncludingReplaced: normalizedCount + 1, lessonsWithEx, totalEx, permChecks, manifestOk };
}

function runSrsMigrationTest() {
  const lessons = JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8')).lessons;
  const svLesson = lessons.find(l => l.id === 'sentence-svo');
  const svQ1 = svLesson.questions[0]; // answered right
  const svQ2 = svLesson.questions[1]; // answered wrong
  const svQ3 = svLesson.questions[2]; // recovered from wrong
  const svQ4 = svLesson.questions[3]; // unstudied
  const normLesson = lessons.find(l => l.questions.some(q => q.legacyPromptMigrated));
  const normIdx = normLesson.questions.findIndex(q => q.legacyPromptMigrated);
  const normQ = normLesson.questions[normIdx];
  const unchangedLesson = lessons.find(l => l.id === 'toeic-quantity-expressions');
  const unchangedQ = unchangedLesson.questions[0];

  const replacedRightOldKey = `grammar:sentence-svo:${svQ1.id}`;
  const replacedRightNewKey = questionReviewKey('grammar', 'sentence-svo', 0, svQ1);
  assert.equal(replacedRightNewKey, `grammar:sentence-svo:${svQ1.id}:v2`);

  const replacedWrongOldKey = `grammar:sentence-svo:${svQ2.id}`;
  const replacedWrongNewKey = questionReviewKey('grammar', 'sentence-svo', 1, svQ2);

  const replacedRecoveredOldKey = `grammar:sentence-svo:${svQ3.id}`;
  const replacedRecoveredNewKey = questionReviewKey('grammar', 'sentence-svo', 2, svQ3);

  const unstudiedNewKey = questionReviewKey('grammar', 'sentence-svo', 3, svQ4);

  const normOldKey = normQ.legacySrsKey;
  const normNewKey = questionReviewKey('grammar', normLesson.id, normIdx, normQ);
  assert.notEqual(normOldKey, normNewKey);

  const unchangedKey = questionReviewKey('grammar', 'toeic-quantity-expressions', 0, unchangedQ);
  assert.equal(unchangedKey, `grammar:toeic-quantity-expressions:${unchangedQ.id}`);

  const exKey = questionReviewKey('grammar-ex', 'sentence-svo', 0, svLesson.exercises[0]);
  assert.equal(exKey, `grammar-ex:sentence-svo:${svLesson.exercises[0].id}`);

  const flashcardKey = 'vocab:w1';
  const mockPart5Key = 'part5:p5-1';

  const seededBank = {
    items: {
      [replacedRightOldKey]: {
        id: replacedRightOldKey, kind: 'grammar', sourceId: 'sentence-svo', questionId: svQ1.id,
        prompt: svQ1.previousStem, fingerprint: svQ1.previousFingerprint,
        seen: 4, reps: 4, right: 4, wrong: 0, lapses: 0, recovered: 0,
        box: 3, interval: 6, ease: 2.5, due: 123456, last: 123000, lastResult: 1
      },
      [replacedWrongOldKey]: {
        id: replacedWrongOldKey, kind: 'grammar', sourceId: 'sentence-svo', questionId: svQ2.id,
        prompt: svQ2.previousStem, fingerprint: svQ2.previousFingerprint,
        seen: 2, reps: 0, right: 0, wrong: 2, lapses: 2, recovered: 0,
        box: 0, interval: 1, ease: 1.9, due: 100000, last: 122500, lastResult: 0
      },
      [replacedRecoveredOldKey]: {
        id: replacedRecoveredOldKey, kind: 'grammar', sourceId: 'sentence-svo', questionId: svQ3.id,
        prompt: svQ3.previousStem, fingerprint: svQ3.previousFingerprint,
        seen: 3, reps: 1, right: 1, wrong: 2, lapses: 2, recovered: 1,
        box: 1, interval: 2, ease: 2.1, due: 150000, last: 122800, lastResult: 1
      },
      [normOldKey]: {
        id: normOldKey, kind: 'grammar', sourceId: normLesson.id, questionId: '',
        prompt: normQ.question, choices: normQ.choices, answerIndex: normQ.answerIndex,
        fingerprint: questionFingerprint(normQ),
        seen: 3, reps: 3, right: 3, wrong: 0, lapses: 0, recovered: 0,
        box: 4, interval: 14, ease: 2.6, due: 999999, last: 122000, lastResult: 1
      },
      [unchangedKey]: {
        id: unchangedKey, kind: 'grammar', sourceId: 'toeic-quantity-expressions', questionId: unchangedQ.id,
        prompt: unchangedQ.question, choices: unchangedQ.choices, answerIndex: unchangedQ.answerIndex,
        fingerprint: questionFingerprint(unchangedQ),
        seen: 5, reps: 4, right: 4, wrong: 1, lapses: 1, recovered: 1,
        box: 3, interval: 7, ease: 2.4, due: 555555, last: 121000, lastResult: 1
      },
      [flashcardKey]: {
        id: flashcardKey, kind: 'vocab', sourceId: 'core', questionId: 'w1',
        seen: 6, reps: 5, right: 5, wrong: 1, box: 4, interval: 15, ease: 2.55, due: 777777, last: 120000, lastResult: 1
      },
      [mockPart5Key]: {
        id: mockPart5Key, kind: 'part5', sourceId: 'mock-1', questionId: 'p5-1',
        seen: 2, reps: 2, right: 1, wrong: 1, box: 2, interval: 3, ease: 2.3, due: 444444, last: 119000, lastResult: 1
      }
    },
    archivedItems: {},
    vocabTelemetry: { w1: { seen: 6, right: 5, wrong: 1 } },
    history: [
      { key: replacedRightOldKey, kind: 'grammar', sourceId: 'sentence-svo', correct: true, at: 123000 },
      { key: replacedWrongOldKey, kind: 'grammar', sourceId: 'sentence-svo', correct: false, at: 122500 },
      { key: replacedRecoveredOldKey, kind: 'grammar', sourceId: 'sentence-svo', correct: true, at: 122800 },
      { key: unchangedKey, kind: 'grammar', sourceId: 'toeic-quantity-expressions', correct: true, at: 121000 },
      { key: mockPart5Key, kind: 'part5', sourceId: 'mock-1', correct: true, at: 119000 }
    ],
    sessions: [],
    migrations: [],
    totals: { attempts: 22, correct: 15, wrong: 7, recovered: 2 }
  };

  setSession('questionReviewBank', seededBank);
  const res1 = migrateGrammarReviewBank(lessons, 200000);
  assert.equal(res1.archivedCount, 3, `Expected 3 archived replaced records, got ${res1.archivedCount}`);
  assert.equal(res1.normalizedCount, 1, `Expected 1 normalized unchanged record, got ${res1.normalizedCount}`);

  const after1 = getSession('questionReviewBank');
  const migrationsAfter1 = after1.migrations.length;

  // 1) Replaced right/wrong/recovered archived without deletion; :v2 keys start fresh
  assert(!after1.items[replacedRightOldKey] && !after1.items[replacedRightNewKey]);
  assert(!after1.items[replacedWrongOldKey] && !after1.items[replacedWrongNewKey]);
  assert(!after1.items[replacedRecoveredOldKey] && !after1.items[replacedRecoveredNewKey]);
  assert(!after1.items[unstudiedNewKey], 'Unstudied question must remain absent on :v2');

  const archRight = after1.archivedItems[replacedRightOldKey];
  assert.equal(archRight.superseded, true);
  assert.equal(archRight.supersededBy, replacedRightNewKey);
  assert.equal(archRight.seen, 4);
  assert.equal(archRight.reps, 4);
  assert.equal(archRight.interval, 6);
  assert.equal(archRight.ease, 2.5);
  assert.equal(archRight.box, 3);
  assert.equal(archRight.due, 123456);

  const archWrong = after1.archivedItems[replacedWrongOldKey];
  assert.equal(archWrong.wrong, 2);
  assert.equal(archWrong.lapses, 2);
  assert.equal(archWrong.lastResult, 0);

  const archRec = after1.archivedItems[replacedRecoveredOldKey];
  assert.equal(archRec.wrong, 2);
  assert.equal(archRec.right, 1);
  assert.equal(archRec.recovered, 1);

  // 2) Schema-normalized unchanged question keeps exact mastery under new stable id
  assert(after1.items[normNewKey], 'Normalized question must carry mastery to new stable id');
  assert.equal(after1.items[normNewKey].seen, 3);
  assert.equal(after1.items[normNewKey].box, 4);
  assert.equal(after1.items[normNewKey].interval, 14);
  assert.equal(after1.items[normNewKey].ease, 2.6);
  assert.equal(after1.archivedItems[normOldKey].superseded, false);

  // 3) Untouched Batch 1 question, Flashcard, and Mock Test stay 100% intact
  assert.equal(after1.items[unchangedKey].seen, 5);
  assert.equal(after1.items[unchangedKey].box, 3);
  assert.equal(after1.items[flashcardKey].seen, 6);
  assert.equal(after1.items[flashcardKey].due, 777777);
  assert.equal(after1.vocabTelemetry.w1.right, 5);
  assert.equal(after1.items[mockPart5Key].seen, 2);
  assert.equal(after1.items[mockPart5Key].due, 444444);

  // 4) Multi-entry history preserved intact (0 deletions)
  assert.equal(after1.history.length, 5, 'History entries must never be deleted');

  // 5) Idempotency check (no duplicate archive or migration entries on 2nd run)
  const res2 = migrateGrammarReviewBank(lessons, 200001);
  const after2 = getSession('questionReviewBank');
  assert.equal(res2.archivedCount, 0);
  assert.equal(res2.normalizedCount, 0);
  assert.equal(Object.keys(after2.archivedItems).length, Object.keys(after1.archivedItems).length, 'No duplicate archivedItems on 2nd run');
  assert.equal(after2.migrations.length, migrationsAfter1, 'No duplicate migration records on 2nd run');

  return { res1, idempotent: true, historyPreserved: after1.history.length, flashcardsUntouched: true, mockTestUntouched: true, migrationsAfter1 };
}

async function runPlaywrightUiTest() {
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
      if (!sessionStorage.getItem('p4a_onb')) {
        localStorage.setItem('tw.prefs.v1', JSON.stringify({
          learnerName: 'Phase4A QA', avatar: 'fox', size: 100, buddy: true, anim: true, onboarded: true
        }));
        sessionStorage.setItem('p4a_onb', '1');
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
      exTitle: document.querySelector('#gram-exercises h3')?.textContent || '',
      exLeakedOk: document.querySelectorAll('#gram-exercises .chip.ok').length,
      exLeakedExp: document.querySelectorAll('#gram-exercises [data-gram-ex-exp]').length,
      ex0Ans: document.querySelector('#gram-exercises [data-gram-ex="0"] [data-act="gexans"]')?.dataset?.arg || ''
    }));
    assert.equal(init.quizCount, 7);
    assert.equal(init.exCount, 2);
    assert(init.exTitle.includes('Bài tập nền tảng (2 câu)'));
    assert.equal(init.exLeakedOk, 0);
    assert.equal(init.exLeakedExp, 0);

    // Answer Exercise 1 using its exact correct choice (independent from #gram-quiz)
    const ex0CorrectArg = await pg.evaluate(async () => {
      const { grammarLessons } = await import('./assets/js/data/loader.js');
      const ls = await grammarLessons();
      const l = ls.find(x => x.id === 'sentence-svo');
      return `${l.id}:0:${l.exercises[0].answerIndex}`;
    });
    await pg.click(`#gram-exercises [data-act="gexans"][data-arg="${ex0CorrectArg}"]`);
    await pg.waitForSelector('#gram-exercises [data-gram-ex="0"] .badge-ok');

    const afterAns = await pg.evaluate(() => ({
      quizHeader: document.querySelector('#gram-quiz .sm.mut')?.textContent || '',
      exHeader: document.querySelector('#gram-exercises .sm.mut')?.textContent || '',
      exExpVisible: Boolean(document.querySelector('#gram-exercises [data-gram-ex-exp="0"]'))
    }));
    assert(afterAns.quizHeader.includes('Đã trả lời 0/7'), 'Answering exercises[] must NOT mutate #gram-quiz');
    assert(afterAns.exHeader.includes('Đã trả lời 1/2') && afterAns.exHeader.includes('Đúng 1/1'));
    assert.equal(afterAns.exExpVisible, true);

    // Reload and confirm recovered exercise answer persists cleanly
    await pg.reload();
    await pg.waitForSelector('#gram-exercises [data-gram-ex="0"] .badge-ok');
    const afterReload = await pg.evaluate(() => document.querySelector('#gram-exercises .sm.mut')?.textContent || '');
    assert(afterReload.includes('Đã trả lời 1/2'), 'Recovered exercise progress must persist across reload');

    // Answer 1 #gram-quiz question first to confirm reset independence
    const q0Arg = await pg.evaluate(() => document.querySelector('#gram-quiz [data-gram-q="0"] [data-act="gans"]')?.dataset?.arg || '');
    if (q0Arg) {
      await pg.click(`#gram-quiz [data-act="gans"][data-arg="${q0Arg}"]`);
      await pg.waitForSelector('#gram-quiz [data-gram-q="0"] [disabled]');
    }
    const afterQuizAns = await pg.evaluate(() => document.querySelector('#gram-quiz .sm.mut')?.textContent || '');
    assert(afterQuizAns.includes('Đã trả lời 1/7'), `Expected quiz 1/7 before exercise reset, got: ${afterQuizAns}`);

    // Reset exercises[] independently
    await pg.click('#gram-exercises [data-act="gexreset"]');
    await pg.waitForSelector('#gram-exercises [data-gram-ex="0"] button:not([disabled])');
    const afterReset = await pg.evaluate(() => ({
      exHeader: document.querySelector('#gram-exercises .sm.mut')?.textContent || '',
      quizHeader: document.querySelector('#gram-quiz .sm.mut')?.textContent || ''
    }));
    assert(afterReset.exHeader.includes('Đã trả lời 0/2'));
    assert(afterReset.quizHeader.includes('Đã trả lời 1/7'), 'Resetting #gram-exercises must NOT clear #gram-quiz progress');
    assert.equal(errs.length, 0, `Page errors: ${errs.join('; ')}`);

    return { quizCount: init.quizCount, exCount: init.exCount, persistence: 'PASS', resetIndependence: 'PASS', pageErrors: errs.length };
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
}

async function main() {
  const dataCheck = await runDataAndShuffleChecks();
  const srsCheck = runSrsMigrationTest();
  const uiCheck = await runPlaywrightUiTest();
  console.log('PHASE4A_GRAMMAR_SRS_PASS', JSON.stringify({ dataCheck, srsCheck, uiCheck }, null, 2));
}

main();
