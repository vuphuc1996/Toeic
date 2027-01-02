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

const BATCH_1_50 = [
  // WORD (12)
  ['toeic-quantity-expressions', 0, 'q-quant-1'],
  ['toeic-quantity-expressions', 1, 'q-quant-2'],
  ['toeic-quantity-expressions', 3, 'q-quant-4'],
  ['toeic-another-other-others', 0, 'q-oth-1'],
  ['toeic-another-other-others', 1, 'q-oth-2'],
  ['toeic-another-other-others', 2, 'q-oth-3'],
  ['toeic-collective-and-uncountable-nouns', 0, 'q-unc-1'],
  ['toeic-collective-and-uncountable-nouns', 1, 'q-unc-2'],
  ['toeic-collective-and-uncountable-nouns', 2, 'q-unc-3'],
  ['toeic-verb-collocations-business', 0, 'q-col-1'],
  ['toeic-verb-collocations-business', 1, 'q-col-2'],
  ['toeic-verb-collocations-business', 2, 'q-col-3'],
  // VERB (14)
  ['toeic-causative-verbs', 1, 'q-caus-2'],
  ['toeic-causative-verbs', 2, 'q-caus-3'],
  ['toeic-used-to-forms', 0, 'q-used-1'],
  ['toeic-used-to-forms', 1, 'q-used-2'],
  ['toeic-verb-preposition-collocations', 0, 'q-vp-1'],
  ['toeic-verb-preposition-collocations', 1, 'q-vp-2'],
  ['toeic-verb-preposition-collocations', 2, 'q-vp-3'],
  ['toeic-intransitive-active-verbs', 0, 'q-int-1'],
  ['toeic-intransitive-active-verbs', 2, 'q-int-3'],
  ['toeic-intransitive-active-verbs', 3, 'q-int-4'],
  ['toeic-gerund-vs-infinitive-pairs', 0, 'q-gvi-1'],
  ['toeic-gerund-vs-infinitive-pairs', 1, 'q-gvi-2'],
  ['toeic-passive-reporting-verbs', 1, 'q-prv-2'],
  ['toeic-passive-reporting-verbs', 3, 'q-prv-4'],
  // MODIFIER (10)
  ['toeic-time-prepositions-by-until', 0, 'q-tprep-1'],
  ['toeic-time-prepositions-by-until', 1, 'q-tprep-2'],
  ['toeic-so-such-too-enough', 0, 'q-deg-1'],
  ['toeic-so-such-too-enough', 1, 'q-deg-2'],
  ['toeic-adjective-preposition-collocations', 0, 'q-ap-1'],
  ['toeic-adjective-preposition-collocations', 1, 'q-ap-2'],
  ['toeic-make-keep-find-object-adj', 1, 'q-mka-2'],
  ['toeic-make-keep-find-object-adj', 2, 'q-mka-3'],
  ['toeic-compound-adjectives-hyphen', 0, 'q-ca2-1'],
  ['toeic-compound-adjectives-hyphen', 1, 'q-ca2-2'],
  // CLAUSE (8)
  ['toeic-reduced-relative-clauses', 0, 'q-rrc-1'],
  ['toeic-reduced-relative-clauses', 1, 'q-rrc-2'],
  ['toeic-cause-concession-prep-conj', 0, 'q-cc-1'],
  ['toeic-cause-concession-prep-conj', 1, 'q-cc-2'],
  ['toeic-noun-clauses-that-whether', 0, 'q-nc-1'],
  ['toeic-noun-clauses-that-whether', 1, 'q-nc-2'],
  ['toeic-who-whom-whose-which', 0, 'q-rel-1'],
  ['toeic-who-whom-whose-which', 1, 'q-rel-2'],
  // SENTENCE (4)
  ['toeic-correlative-conjunctions', 0, 'q-corr-1'],
  ['toeic-correlative-conjunctions', 1, 'q-corr-2'],
  ['toeic-conjunctive-adverbs-punctuation', 0, 'q-ca-1'],
  ['toeic-parallel-structure', 0, 'q-par-1'],
  // TENSE (2)
  ['toeic-future-perfect-continuous', 1, 'q-futp-2'],
  ['toeic-future-perfect-continuous', 2, 'q-futp-3']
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
    // In Phase 4A, cloned questions[] were reconstructed in source data; the 16 PILOT_20 items
    // that originally came from exercises[] are now preserved in resL.exercises[qi].
    const rawUseEx = Boolean(rawL.exercises?.length) && Array.isArray(rawL.questions) && rawL.questions.some(rq => Number(rq?.contentVersion) >= 2);
    const q = (rawUseEx ? resL.exercises : getResolvedGrammarQuestions(resL))[qi];
    assert(q, `Missing pilot question: ${lessonId}:${qi}`);

    // Verify answerIndex, choices, and stem match raw source (exercises[] for recovered exercises, questions[] otherwise).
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

  // 6b. GRAM-002 Phase 3 Batch 1 (50 locked questions): exhaustive 4! = 24 permutations (1,200 assertions),
  // zero generic fallback, zero hardcoded A/B/C/D letter drift, unique Vietnamese rationales,
  // and exact ID/stem/choices/answerIndex preservation against raw lessons.json.
  assert.equal(BATCH_1_50.length, 50, `Expected 50 Batch 1 items, got ${BATCH_1_50.length}`);
  const batch1IdSet = new Set(BATCH_1_50.map(x => x[2]));
  assert.equal(batch1IdSet.size, 50, 'Duplicate IDs found in BATCH_1_50');
  let batch1Checks = 0;

  for (const [lessonId, qi, expectedId] of BATCH_1_50) {
    const rawL = rawById.get(lessonId);
    const resL = resById.get(lessonId);
    assert(rawL && resL, `Missing Batch 1 lesson: ${lessonId}`);
    const q = getResolvedGrammarQuestions(resL)[qi];
    const rawQ = rawL.questions?.[qi];
    assert(q && rawQ, `Missing Batch 1 question: ${lessonId}:${qi} (${expectedId})`);
    assert.equal(q.id, expectedId, `Batch 1 ID mismatch at ${lessonId}:${qi}: got ${q.id}`);
    assert.equal(rawQ.id, expectedId, `Raw Batch 1 ID mismatch at ${lessonId}:${qi}: got ${rawQ.id}`);
    assert.equal(q.answerIndex, rawQ.answerIndex, `answerIndex drifted for ${expectedId}`);
    assert.deepEqual(q.choices, rawQ.choices, `choices drifted for ${expectedId}`);
    assert.equal(getQuestionStem(q), getQuestionStem(rawQ), `stem drifted for ${expectedId}`);

    const expText = String(q.explanation || '').trim();
    const ansExpText = String(q.answerExplanation || '').trim();
    assert(expText.length >= 60, `Short explanation for ${expectedId}`);
    assert.equal(expText, ansExpText, `explanation !== answerExplanation for ${expectedId}`);
    assert(VI_DIACRITIC_RE.test(expText), `Non-Vietnamese explanation for ${expectedId}`);
    assert(!GENERIC_FALLBACK_RE.test(expText), `Generic fallback in explanation for ${expectedId}`);
    assert(!HARDCODED_LETTER_RE.test(expText), `Hardcoded A/B/C/D in explanation for ${expectedId}: ${expText}`);
    assert(String(q.tip || '').trim().length >= 15, `Missing/short tip for ${expectedId}`);
    assert(!HARDCODED_LETTER_RE.test(String(q.tip || '')), `Hardcoded A/B/C/D in tip for ${expectedId}`);
    assert(String(q.grammarRule || '').trim().length >= 5, `Missing/short grammarRule for ${expectedId}`);

    assert(Array.isArray(q.choiceExplanations) && q.choiceExplanations.length === 4, `Expected 4 choiceExplanations for ${expectedId}`);
    const seenCE = new Set();
    for (let oi = 0; oi < 4; oi++) {
      const ce = String(q.choiceExplanations[oi] || '').trim();
      assert(ce.length >= 25, `Short choiceExplanation[${oi}] for ${expectedId}`);
      assert(!GENERIC_FALLBACK_RE.test(ce), `Generic fallback in choiceExplanation[${oi}] for ${expectedId}`);
      assert(!HARDCODED_LETTER_RE.test(ce), `Hardcoded A/B/C/D in choiceExplanation[${oi}] for ${expectedId}: ${ce}`);
      assert(VI_DIACRITIC_RE.test(ce), `Non-Vietnamese choiceExplanation[${oi}] for ${expectedId}`);
      assert(!seenCE.has(ce), `Duplicate choiceExplanation[${oi}] for ${expectedId}`);
      seenCE.add(ce);
    }

    // Special pedagogical guards from Phase 2.6 scope lock.
    if (expectedId === 'q-gvi-2') {
      assert(expText.includes('regret to inform') && expText.includes('regret informing'), 'q-gvi-2 must distinguish regret to inform vs regret informing');
    }
    if (expectedId === 'q-quant-4') {
      assert(expText.includes('đếm được'), 'q-quant-4 must clarify budget can be countable in other contexts');
      assert(!/budget' là danh từ không đếm được/i.test(expText), 'q-quant-4 must not claim budget is always uncountable');
    }
    if (expectedId === 'q-rrc-2') {
      assert(!/Vật \+ chỗ trống \+ giới từ/.test(String(q.tip || '')), 'q-rrc-2 must not keep preposition shortcut tip');
      assert(expText.includes('items that were purchased'), 'q-rrc-2 must show reduced passive relative clause derivation');
    }

    for (const perm of all24) {
      batch1Checks++;
      const html = formatExplanationHtml(q, {
        perm,
        userChoice: perm[0],
        includeTip: true,
        dedupeLetterLines: true
      });
      const lines = [...html.matchAll(/<div class="exp-line[^"]*">([\s\S]*?)<\/div>/g)].map(m => stripTags(m[1]));
      assert.equal(lines.length, 4, `Expected 4 exp-lines for ${expectedId} perm=${perm.join(',')}`);
      for (let di = 0; di < 4; di++) {
        const oi = perm[di];
        const dispLtr = 'ABCD'[di];
        const line = lines[di];
        assert(line.startsWith(`${dispLtr}.`), `Displayed letter mismatch for ${expectedId} perm=${perm} di=${di}: ${line}`);
        assert(line.includes(q.choiceExplanations[oi]), `Mapped explanation mismatch for ${expectedId} perm=${perm} oi=${oi} di=${di}`);
        if (oi === q.answerIndex) {
          assert(line.includes('✓ Đáp án đúng'), `Missing correct badge on ${dispLtr} for ${expectedId}`);
        } else {
          assert(!line.includes('✓ Đáp án đúng'), `Unexpected correct badge on wrong choice ${dispLtr} for ${expectedId}`);
        }
      }
    }
  }
  assert.equal(batch1Checks, 1200, `Expected 1200 Batch 1 permutation assertions, got ${batch1Checks}`);

  // 7. Verify remaining generic fallback questions across all 154 lessons' questions[] equals 302 after Phase 4A + Batch 2A + Batch 2B.
  let fallbackCount = 0;
  for (const l of lessons) {
    for (const q of getResolvedGrammarQuestions(l)) {
      if (Array.isArray(q.choiceExplanations) && q.choiceExplanations.some(c => GENERIC_FALLBACK_RE.test(String(c || '')))) {
        fallbackCount++;
      }
    }
  }
  assert.equal(fallbackCount, 302, `Expected 302 remaining generic fallback questions in questions[] after Phase 4A + Batch 2A + Batch 2B, got ${fallbackCount}`);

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
    batch1Questions: BATCH_1_50.length,
    batch1PermutationChecks: batch1Checks,
    remainingFallbackQuestions: fallbackCount,
    preAnswerHidingGuard: 'PASS',
    failures: failures.length,
    slashTest: 'PASS',
    correlativeQuoteTest: 'PASS'
  }, null, 2));
}

main();
