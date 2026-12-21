import fs from 'node:fs';
import assert from 'node:assert/strict';

// Minimal DOM/window shims so shared.js can be imported directly in Node.
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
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

const getQuestionStem = q => String(q?.question || q?.sentence || q?.prompt || '').trim();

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

const PILOT_20 = [
  ['verb-patterns-toeic', 2],
  ['toeic-wish-would-rather-it-is-time', 1],
  ['toeic-perfect-participle-having-v3', 3],
  ['parts-of-speech', 0],
  ['nouns-countability', 0],
  ['participial-adjectives-toeic', 0],
  ['subject-verb-agreement', 0],
  ['passive-voice', 0],
  ['prepositions-place', 0],
  ['dependent-prepositions-business-toeic', 0],
  ['prepositions-time-deadlines-toeic', 0],
  ['conditionals', 0],
  ['reduced-relative-participial-clauses-toeic', 0],
  ['parallel-structure-toeic', 0],
  ['batch025-inversion-negative-adverbials-toeic', 0],
  ['perfect-tense-sequence-toeic', 0],
  ['toeic-future-perfect-continuous', 0],
  ['conjunctions', 0],
  ['transition-connectors-part6-toeic', 0],
  ['toeic-compound-prepositions-phrases', 0]
];

const GENERIC_FALLBACK_RE = /chưa đáp ứng đúng cấu trúc\/ngữ cảnh mà câu hỏi yêu cầu/;
const HARDCODED_LETTER_RE = /(?:^|[\s(,;])([A-D](?:\/[A-D])+|(?:Đáp án|đáp án|Phương án|phương án|Lựa chọn|lựa chọn)\s+[A-D]|[A-D][\.:])(?=$|[\s).,;:])/u;
const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/;

function main() {
  const rawLessons = JSON.parse(fs.readFileSync('data/grammar/lessons.json', 'utf8')).lessons;
  const lessons = applyGrammarRuntimeOverrides(rawLessons);
  assert.equal(lessons.length, 154, `Expected 154 lessons, got ${lessons.length}`);

  const perms4 = [
    [0, 1, 2, 3],
    [1, 2, 3, 0],
    [2, 3, 0, 1],
    [3, 0, 1, 2],
    [2, 1, 0, 3],
    [1, 0, 3, 2],
    [3, 2, 1, 0]
  ];

  let totalQuestions = 0;
  let totalChecks = 0;
  const failures = [];

  for (const l of lessons) {
    const qs = getResolvedGrammarQuestions(l);
    for (let qi = 0; qi < qs.length; qi++) {
      const q = qs[qi];
      totalQuestions++;
      const ch = q.choices || [];
      if (ch.length < 2) continue;
      const permSet = ch.length === 4 ? perms4 : [ch.map((_, i) => i), ch.map((_, i) => ch.length - 1 - i)];

      for (const perm of permSet) {
        totalChecks++;
        const html = formatExplanationHtml(q, {
          perm,
          userChoice: perm[0],
          includeTip: true,
          dedupeLetterLines: true
        });
        const dispAnsSlot = perm.indexOf(q.answerIndex);
        const dispAnsLtr = 'ABCD'[dispAnsSlot];
        const origAnsLtr = 'ABCD'[q.answerIndex];
        const plain = stripTags(html);

        // 1. Verify the displayed exp-line marked "✓ Đáp án đúng" ALWAYS has the displayed letter matching perm.indexOf(answerIndex).
        const okLineRe = new RegExp(`\\b${dispAnsLtr}\\.\\s[\\s\\S]*?✓ Đáp án đúng`);
        if (!okLineRe.test(plain)) {
          failures.push({ id: `${l.id}:${qi}`, perm, check: 'ok_line_letter', dispAnsLtr });
          break;
        }

        // 2. Verify exp-detail (when present) does not leave stale answer reference to original letter when moved.
        const detMatch = html.match(/<div class="exp-detail">([\s\S]*?)<\/div>/);
        const detPlain = detMatch ? stripTags(detMatch[1]) : '';
        if (detPlain && origAnsLtr !== dispAnsLtr) {
          const badAnsRef = new RegExp(`(?:Đáp án|đáp án|Lựa chọn|lựa chọn|Phương án|phương án)\\s+${origAnsLtr}(?![\\p{L}\\p{N}_])`, 'u');
          if (badAnsRef.test(detPlain)) {
            failures.push({ id: `${l.id}:${qi}`, perm, check: 'stale_ans_ref', origAnsLtr, dispAnsLtr, detPlain: detPlain.slice(0, 140) });
            break;
          }
        }

        // 3. Verify correlative-conjunction templates like 'either A or B' are NEVER corrupted into 'either C or D'.
        const rawExp = String(q.answerExplanation || q.explanation || '');
        const templateMatches = [...rawExp.matchAll(/(['"“])((?:either|neither|both|not\s+only|whether)\s+[A-D]\s+(?:or|nor|and|but(?:\s+also)?)\s+[A-D])\1/gi)];
        for (const tm of templateMatches) {
          if (detPlain && !detPlain.includes(tm[2])) {
            failures.push({ id: `${l.id}:${qi}`, perm, check: 'template_corrupted', expected: tm[2], detPlain: detPlain.slice(0, 180) });
            break;
          }
        }

        // 4. Verify deduplication: if dedupeLetterLines stripped duplicate A./B./C./D. prose, exp-detail should be omitted.
        const hasAllCE = Array.isArray(q.choiceExplanations) && q.choiceExplanations.length === ch.length && q.choiceExplanations.every(x => String(x || '').trim().length > 0);
        if (hasAllCE && (/^[A-D][\.:]\s/.test(rawExp.trim()) || /^[A-D]\s+đúng[:\s]/i.test(rawExp.trim())) && detMatch) {
          failures.push({ id: `${l.id}:${qi}`, perm, check: 'dedupe_failed' });
          break;
        }
      }
    }
  }

  // 5. Targeted unit checks for slash-separated groups, Vietnamese verbs ('thiếu', 'đều'), and quote protection.
  const slashQ = {
    choices: ['went', 'go', 'goes', 'gone'],
    answerIndex: 0,
    explanation: "B/C/D sai thì. C thiếu trợ động từ. D đều không hợp lệ. Đáp án A đúng."
  };
  const slashHtml = formatExplanationHtml(slashQ, { perm: [1, 2, 3, 0], userChoice: 1 });
  const slashDet = stripTags((slashHtml.match(/<div class="exp-detail">([\s\S]*?)<\/div>/) || [])[1] || '');
  // perm [1,2,3,0] => orig 0->D, 1->A, 2->B, 3->C; B/C/D -> A/B/C, C thiếu -> B thiếu, D đều -> C đều, Đáp án A -> Đáp án D
  assert(slashDet.includes('A/B/C sai thì'), `Slash group not remapped: ${slashDet}`);
  assert(slashDet.includes('B thiếu trợ động từ'), `Verb 'thiếu' not remapped: ${slashDet}`);
  assert(slashDet.includes('C đều không hợp lệ'), `Verb 'đều' not remapped: ${slashDet}`);
  assert(slashDet.includes('Đáp án D đúng'), `Answer ref not remapped: ${slashDet}`);

  // Correlative quote protection check (should NOT corrupt 'either A or B' while STILL remapping real answer letter).
  const corrQ = {
    choices: ['or', 'nor', 'and', 'yet'],
    answerIndex: 0,
    explanation: "Chọn A vì đi với cặp 'either A or B' và (cả A và B). B/C/D sai."
  };
  const corrHtml = formatExplanationHtml(corrQ, { perm: [2, 3, 0, 1], userChoice: 2 });
  const corrDet = stripTags((corrHtml.match(/<div class="exp-detail">([\s\S]*?)<\/div>/) || [])[1] || '');
  assert(corrDet.includes("'either A or B'"), `Correlative template corrupted: ${corrDet}`);
  assert(corrDet.includes('(cả A và B)'), `Vietnamese parenthesized formula corrupted: ${corrDet}`);
  assert(corrDet.includes('A/B/D sai'), `Remaining slash options not remapped properly: ${corrDet}`);

  // 6. GRAM-002 Phase 2 Pilot (20 questions): exhaustive 4! = 24 permutations, zero generic fallback,
  // zero hardcoded A/B/C/D letter drift, unique Vietnamese rationales, and key/stem/choice preservation.
  const rawById = new Map(rawLessons.map(l => [l.id, l]));
  const resById = new Map(lessons.map(l => [l.id, l]));
  const all24 = allPerms([0, 1, 2, 3]);
  assert.equal(all24.length, 24, 'Expected 24 permutations for 4 choices');
  let pilotChecks = 0;

  for (const [lessonId, qi] of PILOT_20) {
    const rawL = rawById.get(lessonId);
    const resL = resById.get(lessonId);
    assert(rawL && resL, `Missing pilot lesson: ${lessonId}`);
    const q = getResolvedGrammarQuestions(resL)[qi];
    assert(q, `Missing pilot question: ${lessonId}:${qi}`);

    // Verify answerIndex, choices, and stem match raw source (exercises[] for restored cloned lessons, questions[] otherwise).
    const rawUseEx = Boolean(rawL.exercises?.length) && Array.isArray(rawL.questions) && rawL.questions.some(rq =>
      ['quarterly sales report', 'All travel reimbursement', 'heavy traffic', 'updated manual', 'reached a final', 'three new hubs', 'Tokyo office']
        .some(sig => String(rq.question || '').includes(sig))
    );
    const rawQ = (rawUseEx ? rawL.exercises : rawL.questions)[qi];
    assert(rawQ, `Missing raw pilot source question: ${lessonId}:${qi}`);
    assert.equal(q.answerIndex, rawQ.answerIndex, `answerIndex drifted for ${lessonId}:${qi}`);
    assert.deepEqual(q.choices, rawQ.choices, `choices drifted for ${lessonId}:${qi}`);
    const resolvedStem = getQuestionStem(q);
    const rawStem = getQuestionStem(rawQ);
    assert(resolvedStem.length > 0, `Missing runtime stem for ${lessonId}:${qi}`);
    assert(rawStem.length > 0, `Missing raw source stem for ${lessonId}:${qi}`);
    assert.equal(resolvedStem, rawStem, `stem drifted for ${lessonId}:${qi}`);

    // Verify rich Vietnamese explanation & unique choiceExplanations with no generic fallback / no hardcoded letters.
    const expText = String(q.explanation || '').trim();
    const ansExpText = String(q.answerExplanation || '').trim();
    assert(expText.length >= 60, `Short explanation for ${lessonId}:${qi}`);
    assert.equal(expText, ansExpText, `explanation !== answerExplanation for ${lessonId}:${qi}`);
    assert(VI_DIACRITIC_RE.test(expText), `Non-Vietnamese explanation for ${lessonId}:${qi}`);
    assert(!GENERIC_FALLBACK_RE.test(expText), `Generic fallback in explanation for ${lessonId}:${qi}`);
    assert(!HARDCODED_LETTER_RE.test(expText), `Hardcoded A/B/C/D in explanation for ${lessonId}:${qi}: ${expText}`);
    assert(String(q.tip || '').trim().length >= 15, `Missing/short tip for ${lessonId}:${qi}`);
    assert(String(q.grammarRule || '').trim().length >= 5, `Missing/short grammarRule for ${lessonId}:${qi}`);

    assert(Array.isArray(q.choiceExplanations) && q.choiceExplanations.length === 4, `Expected 4 choiceExplanations for ${lessonId}:${qi}`);
    const seenCE = new Set();
    for (let oi = 0; oi < 4; oi++) {
      const ce = String(q.choiceExplanations[oi] || '').trim();
      assert(ce.length >= 25, `Short choiceExplanation[${oi}] for ${lessonId}:${qi}`);
      assert(!GENERIC_FALLBACK_RE.test(ce), `Generic fallback in choiceExplanation[${oi}] for ${lessonId}:${qi}`);
      assert(!HARDCODED_LETTER_RE.test(ce), `Hardcoded A/B/C/D in choiceExplanation[${oi}] for ${lessonId}:${qi}: ${ce}`);
      assert(VI_DIACRITIC_RE.test(ce), `Non-Vietnamese choiceExplanation[${oi}] for ${lessonId}:${qi}`);
      assert(!seenCE.has(ce), `Duplicate choiceExplanation[${oi}] for ${lessonId}:${qi}`);
      seenCE.add(ce);
    }

    // Verify all 24 permutations map every original choice's explanation to its exact displayed letter.
    for (const perm of all24) {
      pilotChecks++;
      const html = formatExplanationHtml(q, {
        perm,
        userChoice: perm[0],
        includeTip: true,
        dedupeLetterLines: true
      });
      const lines = [...html.matchAll(/<div class="exp-line[^"]*">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
      assert.equal(lines.length, 4, `Expected 4 exp-lines for ${lessonId}:${qi} perm=${perm.join(',')}`);
      for (let di = 0; di < 4; di++) {
        const oi = perm[di];
        const dispLtr = 'ABCD'[di];
        const line = lines[di];
        assert(line.startsWith(`${dispLtr}.`), `Displayed letter mismatch for ${lessonId}:${qi} perm=${perm} di=${di}: ${line}`);
        assert(line.includes(q.choiceExplanations[oi]), `Mapped explanation mismatch for ${lessonId}:${qi} perm=${perm} oi=${oi} di=${di}`);
        if (oi === q.answerIndex) {
          assert(line.includes('✓ Đáp án đúng'), `Missing correct badge on ${dispLtr} for ${lessonId}:${qi}`);
        } else {
          assert(!line.includes('✓ Đáp án đúng'), `Unexpected correct badge on wrong choice ${dispLtr} for ${lessonId}:${qi}`);
        }
      }
    }
  }

  // 7. Verify backward compatibility: total remaining generic fallback questions across all 154 lessons equals 503 (523 - 20).
  let fallbackCount = 0;
  for (const l of lessons) {
    for (const q of getResolvedGrammarQuestions(l)) {
      if (Array.isArray(q.choiceExplanations) && q.choiceExplanations.some(c => GENERIC_FALLBACK_RE.test(String(c || '')))) {
        fallbackCount++;
      }
    }
  }
  assert.equal(fallbackCount, 503, `Expected 503 remaining generic fallback questions after 20-item pilot, got ${fallbackCount}`);

  // 8. Static check: pre-answer explanation hiding remains guarded by answered && hasExp in content.js.
  const contentJs = fs.readFileSync('assets/js/modules/content.js', 'utf8');
  assert(/const expBlockHtml=\(answered&&hasExp\)/.test(contentJs), 'content.js missing answered&&hasExp guard on expBlockHtml');
  assert(/\$\{answered&&hasExp\?`[^`]*data-gram-exp=/.test(contentJs), 'content.js missing answered&&hasExp guard on data-gram-exp container');

  assert.equal(failures.length, 0, `Grammar shuffle explanation failures (${failures.length}): ${JSON.stringify(failures.slice(0, 5), null, 2)}`);
  console.log('GRAMMAR_SHUFFLE_EXPLANATIONS_PASS', JSON.stringify({
    lessons: lessons.length,
    totalQuestions,
    totalChecks,
    pilotQuestions: PILOT_20.length,
    pilotPermutationChecks: pilotChecks,
    remainingFallbackQuestions: fallbackCount,
    preAnswerHidingGuard: 'PASS',
    failures: failures.length,
    slashTest: 'PASS',
    correlativeQuoteTest: 'PASS'
  }, null, 2));
}

main();
