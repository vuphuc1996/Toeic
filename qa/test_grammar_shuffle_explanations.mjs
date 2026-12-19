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

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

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

  assert.equal(failures.length, 0, `Grammar shuffle explanation failures (${failures.length}): ${JSON.stringify(failures.slice(0, 5), null, 2)}`);
  console.log('GRAMMAR_SHUFFLE_EXPLANATIONS_PASS', JSON.stringify({
    lessons: lessons.length,
    totalQuestions,
    totalChecks,
    failures: failures.length,
    slashTest: 'PASS',
    correlativeQuoteTest: 'PASS'
  }, null, 2));
}

main();
