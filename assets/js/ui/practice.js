import {
  $,
  $$,
  state,
  uiRefs,
  escapeHtml,
  normalizedAnswer,
  displayWord,
  REVIEW_INTERVALS
} from '../core/state.js?__release=2.96.6';
import { dbSet, dbDelete, enqueuePracticeSessionWrite, savePracticeSession } from '../core/storage.js?__release=2.96.6';
import { getPrimarySense, getAllPos, lookupWord, findRelatedSources } from '../core/vocabulary.js?__release=2.96.6';
import { chooseSentenceCompletionQuestion } from '../sentence-completion.js?__release=2.96.6';
import { getLearnerFacingRelatedGlossaryDefinition } from '../related-glossary-quality.js?__release=2.96.6';
import {
  showModalLayer,
  hideModalLayer,
  resetModalLayer,
  openLearningFocus,
  setLearningFocusHeader,
  showAssessmentResultModal,
  closeAssessmentResultModal
} from './modal.js?__release=2.96.6';
import { navigate, animateLearningLevelMeter } from './shell.js?__release=2.96.6';
import { renderDashboardPrimaryAction, trackObjectivePractice, saveObjectivePractice } from './dashboard.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';

const POS_EXPLANATIONS = {
  n: 'Danh từ – chỉ người, vật, sự việc, khái niệm hoặc địa điểm.',
  v: 'Động từ – diễn tả hành động, trạng thái hoặc quá trình.',
  adj: 'Tính từ – bổ nghĩa cho danh từ hoặc đứng sau một số động từ nối.',
  adv: 'Trạng từ – bổ nghĩa cho động từ, tính từ, trạng từ hoặc cả câu.',
  prep: 'Giới từ – thể hiện quan hệ về thời gian, địa điểm, phương thức...',
  conj: 'Liên từ – nối từ, cụm từ hoặc mệnh đề.',
  pron: 'Đại từ – thay thế cho danh từ hoặc cụm danh từ.',
  'n/v': 'Có thể dùng như danh từ hoặc động từ tùy ngữ cảnh.'
};

export function syncPracticeModeSelection(mode) {
  const select = $('#practiceMode');
  if (select && mode) select.value = mode;
  $$('[data-practice-mode]').forEach(button => {
    const selected = button.dataset.practiceMode === mode;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

export function updatePracticeFocusHeader(mode) {
  const sentenceMode = mode === 'sentence-completion';
  setLearningFocusHeader(
    sentenceMode ? 'Ôn tập TOEIC Part 5' : 'Ôn tập từ vựng',
    sentenceMode
      ? 'Đọc câu, xét ngữ pháp và ngữ cảnh, rồi chọn một phương án A–D.'
      : 'Một câu hỏi mỗi lần. Hoàn thành đáp án để xem giải thích và tiến độ.',
    sentenceMode ? 'TOEIC PART 5 · INCOMPLETE SENTENCES' : 'SMART REVIEW · FOCUSED SESSION'
  );
}

export function startPracticeFocus(forcedItemId = null) {
  if (state.practiceReviewPending || state.autoAdvanceWaiting) {
    toast('Hãy hoàn tất phần giải thích của câu hiện tại trước.', 'error');
    return;
  }
  const panel = $('.quiz-panel');
  if (!panel) return;
  state.practiceSessionId = null;
  state.practiceResumeNoticeDismissed = false;
  const mode = $('#practiceMode')?.value || 'random';
  panel.hidden = false;
  nextQuestion(mode, forcedItemId).then(started => {
    if (!started) {
      panel.hidden = true;
      return;
    }
    const actualMode = state.currentQuestion?.mode || mode;
    updatePracticeFocusHeader(actualMode);
    openLearningFocus({
      kind: 'practice',
      title: actualMode === 'sentence-completion' ? 'Ôn tập TOEIC Part 5' : 'Ôn tập từ vựng',
      subtitle:
        actualMode === 'sentence-completion'
          ? 'Đọc câu, xét ngữ pháp và ngữ cảnh, rồi chọn một phương án A–D.'
          : 'Một câu hỏi mỗi lần. Hoàn thành đáp án để xem giải thích và tiến độ.',
      eyebrow: actualMode === 'sentence-completion' ? 'TOEIC PART 5 · INCOMPLETE SENTENCES' : 'SMART REVIEW · FOCUSED SESSION',
      elements: [panel]
    });
  });
}

export function getWordProgress(id) {
  return state.progress[id] || { reviewCount: 0, correctCount: 0, wrongCount: 0, streak: 0, intervalIndex: -1, dueAt: 0, lastReviewedAt: 0, lastAnswer: '' };
}

export function eligibleModes(word) {
  const senses = word.senses || [];
  const modes = ['missing', 'meaning-to-word', 'word-to-meaning', 'pos'];
  if (senses.some(s => (s.synonyms || []).length)) modes.push('synonym');
  if (senses.some(s => (s.antonyms || []).length)) modes.push('antonym');
  if (word.verb_forms && ['vs_es', 'v2', 'v3', 'ving'].some(k => word.verb_forms[k])) modes.push('verb');
  return modes;
}

export function getPracticeVocabulary() {
  return Array.isArray(state.words) && state.words.length ? state.words : Array.isArray(state.baseWords) ? state.baseWords : [];
}

export function getSentenceCompletionWordPool() {
  const effective = getPracticeVocabulary();
  const byId = new Map(effective.map(word => [String(word.id), word]));
  const baseById = new Map((state.baseWords || []).map(word => [String(word.id), word]));
  for (const question of state.sentenceCompletionItems || []) {
    const id = String(question.wordId || '');
    if (id && !byId.has(id) && baseById.has(id)) byId.set(id, baseById.get(id));
  }
  return [...byId.values()];
}

export function isPracticeModeAvailable(mode, vocabulary = getPracticeVocabulary()) {
  if (mode === 'random') return vocabulary.length > 0;
  if (mode === 'sentence-completion') return (state.sentenceCompletionItems || []).length > 0;
  return vocabulary.some(word => eligibleModes(word).includes(mode));
}

export function refreshPracticeModeAvailability() {
  const vocabulary = getPracticeVocabulary();
  const tiles = $$('#practiceModeGrid [data-practice-mode]');
  for (const tile of tiles) {
    const available = isPracticeModeAvailable(tile.dataset.practiceMode, vocabulary);
    tile.hidden = !available;
    tile.disabled = !available;
    tile.setAttribute('aria-hidden', String(!available));
  }
  const more = $('#practiceMoreModes');
  if (more) {
    const hasAvailableMore = $$('#practiceMoreModes [data-practice-mode]').some(tile => !tile.hidden);
    more.hidden = !hasAvailableMore;
    if (!hasAvailableMore) more.open = false;
  }
  const select = $('#practiceMode');
  if (select) {
    for (const option of select.options) {
      if (!option.value) continue;
      const available = isPracticeModeAvailable(option.value, vocabulary);
      option.hidden = !available;
      option.disabled = !available;
    }
    if (!isPracticeModeAvailable(select.value, vocabulary)) select.value = 'random';
  }
}

export function wordWeight(word, now = Date.now()) {
  const p = getWordProgress(word.id);
  if (!p.reviewCount) return 3.5;
  if (p.dueAt && p.dueAt <= now) return 7 + Math.min(p.wrongCount || 0, 4);
  if ((p.wrongCount || 0) > (p.correctCount || 0)) return 5.5;
  if ((p.streak || 0) < 2) return 3.2;
  if ((p.streak || 0) >= 3) return 1.1;
  return 2;
}

export function practiceModeFallbacks(requestedMode) {
  const ordered = ['random', 'word-to-meaning', 'meaning-to-word', 'missing', 'pos', 'verb', 'synonym', 'antonym'];
  return ordered.filter(mode => mode !== requestedMode);
}

export function choosePracticeWord(mode = 'random') {
  const now = Date.now();
  const vocabulary = getPracticeVocabulary();
  const candidates = vocabulary.filter(w => eligibleModes(w).includes(mode) || mode === 'random');
  if (!candidates.length) return null;
  let fresh = candidates.filter(w => !state.sessionSeenIds.includes(w.id));
  if (!fresh.length) {
    state.sessionSeenIds = [];
    fresh = candidates;
  }
  const weighted = fresh.map(word => ({ word, weight: wordWeight(word, now) }));
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  let point = Math.random() * total;
  for (const item of weighted) {
    point -= item.weight;
    if (point <= 0) return item.word;
  }
  return weighted[weighted.length - 1].word;
}

export function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function uniqueValues(values) {
  return [...new Map(values.filter(Boolean).map(v => [normalizedAnswer(v), String(v)])).values()];
}

export function makeChoices(correctValues, distractors, count = 4) {
  const valid = uniqueValues(correctValues);
  const answer = valid[Math.floor(Math.random() * valid.length)] || '';
  const options = uniqueValues([...distractors]).filter(v => !valid.some(c => normalizedAnswer(c) === normalizedAnswer(v)));
  return shuffle([answer, ...shuffle(options).slice(0, Math.max(0, count - 1))]);
}

export function maskWord(word) {
  const chars = [...word];
  if (chars.length <= 2) return chars.map((ch, i) => (i === 0 ? ch : '_')).join(' ');
  const reveal = new Set([0, chars.length - 1]);
  if (chars.length >= 6) reveal.add(Math.floor(chars.length / 2));
  return chars.map((ch, i) => (reveal.has(i) ? ch : '_')).join(' ');
}

export function makeQuestion(mode = 'random', forcedWordId = null) {
  if (mode === 'sentence-completion') {
    return chooseSentenceCompletionQuestion(
      state.sentenceCompletionItems,
      getSentenceCompletionWordPool(),
      state.progress,
      state.sentenceCompletionSeenIds,
      Math.random,
      forcedWordId
    );
  }
  const vocabulary = getPracticeVocabulary();
  const chosen = forcedWordId ? vocabulary.find(w => w.id === forcedWordId) : choosePracticeWord(mode);
  if (!chosen) return null;
  const supported = eligibleModes(chosen);
  const actualMode = mode === 'random' ? supported[Math.floor(Math.random() * supported.length)] : mode;
  const allSenses = chosen.senses || [];
  const sense =
    actualMode === 'synonym'
      ? allSenses.find(s => (s.synonyms || []).length) || getPrimarySense(chosen)
      : actualMode === 'antonym'
        ? allSenses.find(s => (s.antonyms || []).length) || getPrimarySense(chosen)
        : getPrimarySense(chosen);
  const q = {
    wordId: chosen.id,
    mode: actualMode,
    word: chosen.word,
    prompt: '',
    hint: '',
    choices: [],
    accepted: [],
    expectedWord: false,
    answerLabel: 'Câu trả lời',
    expectedDisplay: ''
  };
  if (actualMode === 'missing') {
    q.prompt = `Hoàn thành từ: ${maskWord(displayWord(chosen.word))}`;
    q.hint = sense.meaning_vi || 'Điền đầy đủ chữ cái còn thiếu.';
    q.accepted = [chosen.word];
    q.expectedWord = true;
    q.expectedDisplay = displayWord(chosen.word);
  } else if (actualMode === 'meaning-to-word') {
    const selected = allSenses[Math.floor(Math.random() * allSenses.length)] || sense;
    q.prompt = `Từ tiếng Anh nào có nghĩa: “${selected.meaning_vi}”?`;
    q.hint = selected.definition_en || 'Nhập từ tiếng Anh tương ứng.';
    q.accepted = [chosen.word];
    q.expectedWord = true;
    q.expectedDisplay = displayWord(chosen.word);
  } else if (actualMode === 'word-to-meaning') {
    q.prompt = `“${displayWord(chosen.word)}” có nghĩa là gì?`;
    q.hint = chosen.phonetic?.us || 'Chọn nghĩa tiếng Việt phù hợp.';
    q.accepted = allSenses.map(s => s.meaning_vi).filter(Boolean);
    q.expectedDisplay = q.accepted[0] || '';
    const distractors = getPracticeVocabulary().filter(w => w.id !== chosen.id).map(w => getPrimarySense(w).meaning_vi).filter(Boolean);
    q.choices = makeChoices(q.accepted, distractors);
  } else if (actualMode === 'pos') {
    const options = allSenses.map(s => s.pos).filter(Boolean);
    q.prompt = `“${displayWord(chosen.word)}” thuộc loại từ nào?`;
    q.hint = 'Chọn ký hiệu loại từ phù hợp với nghĩa chính.';
    q.accepted = options;
    q.expectedDisplay = options.join(' / ');
    q.choices = shuffle(['n', 'v', 'adj', 'adv', 'prep', 'conj', 'pron', 'n/v'].filter(x => !options.includes(x)).slice(0, Math.max(0, 4 - options.length)).concat(options));
  } else if (actualMode === 'synonym' || actualMode === 'antonym') {
    const key = actualMode === 'synonym' ? 'synonyms' : 'antonyms';
    q.accepted = sense[key] || [];
    q.prompt = actualMode === 'synonym' ? `Từ nào đồng nghĩa gần nhất với “${displayWord(chosen.word)}”?` : `Từ nào trái nghĩa với “${displayWord(chosen.word)}”?`;
    q.hint = sense.meaning_vi || 'Chọn một từ phù hợp.';
    q.expectedDisplay = q.accepted.join(', ');
    const distractors = getPracticeVocabulary().filter(w => w.id !== chosen.id).flatMap(w => getPrimarySense(w)[key] || []);
    q.choices = makeChoices(q.accepted, distractors);
  } else if (actualMode === 'verb') {
    const forms = chosen.verb_forms || {};
    const candidates = [['V-s/es', forms.vs_es], ['V2', forms.v2], ['V3', forms.v3], ['V-ing', forms.ving]].filter(x => x[1]);
    const chosenForm = candidates[Math.floor(Math.random() * candidates.length)];
    if (!chosenForm) return makeQuestion('meaning-to-word');
    q.verbLabel = chosenForm[0];
    q.prompt = `Dạng ${chosenForm[0]} của động từ “${displayWord(forms.v1 || chosen.word)}” là gì?`;
    q.hint = 'Chú ý quy tắc chia động từ hoặc dạng bất quy tắc.';
    q.accepted = [chosenForm[1]];
    q.expectedWord = true;
    q.expectedDisplay = displayWord(chosenForm[1]);
  }
  q.prompt = q.prompt || `Hãy ôn từ “${displayWord(chosen.word)}”.`;
  return q;
}

export function progressPriorityLabel(wordId) {
  const p = getWordProgress(wordId);
  if (!p.reviewCount) return 'Từ mới';
  if (p.dueAt && p.dueAt <= Date.now()) return 'Đến hạn ôn';
  if (p.wrongCount > p.correctCount || p.streak === 0) return 'Cần củng cố';
  if (p.streak >= 3) return 'Đã ghi nhớ';
  return 'Đang học';
}

export function renderQuestion() {
  const q = state.currentQuestion;
  if (!q) {
    $('#questionType').textContent = 'SẴN SÀNG';
    $('#questionPrompt').textContent = 'Chọn “Câu hỏi mới” để bắt đầu.';
    const sentenceDisplay = $('#sentenceCompletionDisplay');
    if (sentenceDisplay) {
      sentenceDisplay.hidden = true;
      sentenceDisplay.innerHTML = '';
    }
    $('#questionHint').textContent = 'Câu hỏi được chọn từ kho từ vựng và ưu tiên từ bạn chưa thuộc.';
    $('#choiceList').hidden = true;
    $('#answerForm').hidden = false;
    $('#answerInput').value = '';
    $('#nextQuestionButton').disabled = true;
    $('#answerFeedback').hidden = true;
    $('#choiceReview').hidden = true;
    return;
  }
  const names = {
    missing: 'MISSING LETTERS',
    'meaning-to-word': 'VIETNAMESE → ENGLISH',
    'word-to-meaning': 'ENGLISH → VIETNAMESE',
    pos: 'PART OF SPEECH',
    synonym: 'SYNONYM',
    antonym: 'ANTONYM',
    verb: 'VERB FORMS',
    'sentence-completion': 'TOEIC PART 5 · INCOMPLETE SENTENCES'
  };
  $('#questionType').textContent = names[q.mode] || 'PRACTICE';
  $('#questionPrompt').textContent = q.prompt;
  $('#questionHint').textContent = q.hint || '';
  const sentenceDisplay = $('#sentenceCompletionDisplay');
  if (sentenceDisplay) {
    const active = q.mode === 'sentence-completion';
    sentenceDisplay.hidden = !active;
    sentenceDisplay.innerHTML = active
      ? `<span class="sentence-context-label">HOÀN THÀNH CÂU</span>${
          q.grammarCategory ? `<span class="sentence-category-label">${escapeHtml(q.grammarCategory)}</span>` : ''
        }<p>${escapeHtml(q.sentence).replace('_____', '<span class="sentence-blank">__________</span>')}</p>`
      : '';
  }
  $('#questionCounter').textContent =
    q.mode === 'sentence-completion'
      ? `${state.sentenceCompletionSeenIds.length} câu đã gặp trong lượt này`
      : `${state.sessionSeenIds.length} từ đã gặp trong lượt này`;
  $('#questionPriority').textContent = progressPriorityLabel(q.wordId);
  const isChoice = q.choices?.length > 0;
  $('#choiceList').hidden = !isChoice;
  $('#choiceList').innerHTML = isChoice
    ? q.choices
        .map((choice, i) => {
          const picked = state.questionAnswered && state.lastFeedback && normalizedAnswer(state.lastFeedback.input) === normalizedAnswer(choice);
          const isRight = q.accepted.some(a => normalizedAnswer(a) === normalizedAnswer(choice));
          const revealFeedback = state.questionAnswered && !state.pendingSinglePractice;
          const cls = revealFeedback && isRight ? ' correct-choice' : revealFeedback && picked ? ' wrong-choice' : '';
          return `<button type="button" class="choice-option${picked ? ' selected' : ''}${cls}" data-choice="${escapeHtml(choice)}" ${
            state.questionAnswered ? 'disabled' : ''
          }><span>${String.fromCharCode(65 + i)}</span>${escapeHtml(choice)}</button>`;
        })
        .join('')
    : '';
  $('#answerForm').hidden = isChoice;
  $('#answerInput').value = '';
  $('#answerInput').disabled = state.questionAnswered;
  $('#answerLabel').textContent = q.expectedWord ? 'NHẬP TỪ TIẾNG ANH' : 'Câu trả lời';
  $('#answerInput').placeholder =
    q.mode === 'verb' ? 'Nhập dạng động từ...' : q.mode === 'missing' ? 'Điền từ hoàn chỉnh...' : 'Nhập câu trả lời...';
  $('#checkAnswerButton').disabled = state.questionAnswered;
  const revealFeedback = state.questionAnswered && !state.pendingSinglePractice;
  $('#answerFeedback').hidden = !revealFeedback;
  $('#nextQuestionButton').disabled = !state.questionAnswered || state.practiceReviewPending;
  $('#skipQuestionButton').disabled = state.questionAnswered;
  if (revealFeedback && state.lastFeedback) {
    renderFeedback(state.lastFeedback);
  } else {
    $('#answerReference').hidden = true;
    $('#choiceReview').hidden = true;
    $('#characterFeedback').hidden = true;
    $('#autoAdvanceRow').hidden = true;
  }
}

export function alignCharacters(expected, actual) {
  const a = [...expected];
  const b = [...actual];
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  const cells = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1].toLowerCase() === b[j - 1].toLowerCase() && dp[i][j] === dp[i - 1][j - 1]) {
      cells.push({ expected: a[i - 1], actual: b[j - 1], status: 'correct' });
      i--;
      j--;
      continue;
    }
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      cells.push({ expected: a[i - 1], actual: b[j - 1], status: 'wrong' });
      i--;
      j--;
      continue;
    }
    if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      cells.push({ expected: a[i - 1], actual: '', status: 'wrong' });
      i--;
      continue;
    }
    cells.push({ expected: '', actual: b[j - 1], status: 'wrong extra' });
    j--;
  }
  return cells.reverse();
}

export function getChoiceExplanation(q, choice, isCorrect) {
  if (q.mode === 'sentence-completion') {
    const index = (q.choices || []).findIndex(option => normalizedAnswer(option) === normalizedAnswer(choice));
    return q.optionExplanations?.[index] || (isCorrect ? q.explanation : 'Phương án này không phù hợp với cấu trúc hoặc ý nghĩa của câu.');
  }
  if (q.mode === 'pos') return POS_EXPLANATIONS[choice] || 'Ký hiệu loại từ trong tiếng Anh.';
  if (q.mode === 'word-to-meaning') {
    const sources = state.words.filter(w => (w.senses || []).some(s => normalizedAnswer(s.meaning_vi) === normalizedAnswer(choice)));
    if (sources.length) {
      return `Nghĩa này được dùng cho: ${sources
        .slice(0, 3)
        .map(w => `${displayWord(w.word)} (${getAllPos(w).join('/') || '—'})`)
        .join(', ')}.`;
    }
    return 'Đây là một phương án diễn đạt nghĩa tiếng Việt khác; hãy đối chiếu với nghĩa chính của từ trong câu hỏi.';
  }
  if (q.mode === 'synonym' || q.mode === 'antonym') {
    const exact = lookupWord(choice);
    if (exact) {
      const senses = (exact.senses || [])
        .map(s => `${s.pos || '—'}: ${s.meaning_vi || 'chưa có nghĩa'}${s.definition_en ? ` (${s.definition_en})` : ''}`)
        .join('; ');
      return `Nghĩa của ${displayWord(exact.word)}: ${senses || 'Chưa có nghĩa tiếng Việt.'}`;
    }
    const alias = state.relatedTerms?.get(normalizedAnswer(choice));
    const relationKey = q.mode === 'synonym' ? 'synonyms' : 'antonyms';
    const relation = q.mode === 'synonym' ? 'đồng nghĩa với' : 'trái nghĩa với';
    const source = state.words.find(w => w.id === q.wordId);
    const refs = findRelatedSources(choice, relationKey);
    if (alias) {
      const learnerDefinition = getLearnerFacingRelatedGlossaryDefinition(alias.definition_en);
      const details = [alias.pos ? `Loại từ: ${alias.pos}` : '', learnerDefinition ? `English: ${learnerDefinition}` : '']
        .filter(Boolean)
        .join(' · ');
      const context = refs.length
        ? ` Có liên hệ ${relationKey === 'synonyms' ? 'đồng nghĩa' : 'trái nghĩa'} trong dữ liệu với: ${refs
            .map(w => `${displayWord(w.word)} (${getPrimarySense(w).meaning_vi})`)
            .join('; ')}.`
        : '';
      return `Nghĩa tiếng Việt: ${alias.meaning_vi}.${details ? ` ${details}.` : ''} Đây là phương án ${relation} ${displayWord(q.word)} trong câu hỏi hiện tại.${context}`;
    }
    if (isCorrect) {
      const meaning = source ? getPrimarySense(source).meaning_vi : '';
      return `Phương án này được lưu là ${relation} ${displayWord(q.word)}. Nghĩa riêng của lựa chọn chưa có trong bảng tham chiếu; nghĩa từ gốc: ${
        meaning || 'xem từ điển gốc'
      }.`;
    }
    if (refs.length) {
      return `Được dùng trong nhóm từ liên hệ của ${refs
        .map(w => `${displayWord(w.word)} – ${getPrimarySense(w).meaning_vi}`)
        .join('; ')}. Chưa có nghĩa độc lập đã kiểm chứng trong bảng tham chiếu.`;
    }
    return 'Chưa có nghĩa riêng trong bảng tham chiếu hiện tại. Hãy đối chiếu với từ điển gốc hoặc thêm nguồn tham khảo đã kiểm chứng.';
  }
  const exact = lookupWord(choice);
  if (exact) return `${getAllPos(exact).join('/')} · ${(exact.senses || []).map(s => s.meaning_vi).filter(Boolean).join('; ')}`;
  return isCorrect ? 'Đáp án khớp với dạng cần điền.' : 'So sánh với đáp án chuẩn và thông tin từ vựng bên dưới.';
}

export function renderChoiceReview(q, feedback) {
  const host = $('#choiceReview');
  if (!q?.choices?.length) {
    host.hidden = true;
    host.innerHTML = '';
    return;
  }
  host.hidden = false;
  host.innerHTML = `<div class="choice-review-title"><strong>Giải nghĩa toàn bộ lựa chọn</strong><span>A–D</span></div><div class="choice-review-list">${q.choices
    .map((choice, i) => {
      const correct = q.accepted.some(x => normalizedAnswer(x) === normalizedAnswer(choice));
      const selected = normalizedAnswer(feedback.input) === normalizedAnswer(choice);
      const badge = correct
        ? q.mode === 'synonym'
          ? 'ĐÚNG · ĐỒNG NGHĨA'
          : q.mode === 'antonym'
            ? 'ĐÚNG · TRÁI NGHĨA'
            : 'ĐÁP ÁN ĐÚNG'
        : selected
          ? 'BẠN ĐÃ CHỌN · SAI'
          : 'PHƯƠNG ÁN KHÔNG ĐÚNG';
      const cls = correct ? 'is-correct' : selected ? 'is-selected-wrong' : 'is-neutral';
      return `<article class="choice-review-item ${cls}"><div class="choice-review-head"><span class="choice-review-letter">${String.fromCharCode(
        65 + i
      )}</span><strong>${escapeHtml(choice)}</strong><em>${badge}</em></div><p>${escapeHtml(getChoiceExplanation(q, choice, correct))}</p></article>`;
    })
    .join('')}</div>`;
}

export function renderWordReference(w, q, feedback) {
  if (!w) return '';
  const sentenceReview =
    q?.mode === 'sentence-completion'
      ? `<section class="sentence-answer-review"><h3>Câu hoàn chỉnh</h3><p class="sentence-completed-text">${escapeHtml(
          q.sentence || ''
        ).replace('_____', `<strong>${escapeHtml(q.accepted?.[0] || '')}</strong>`)}</p><p><b>Dịch nghĩa:</b> ${escapeHtml(
          q.translationVi || ''
        )}</p><p><b>Nhóm ngữ pháp:</b> ${escapeHtml(q.grammarCategory || '')}</p><p><b>Trọng tâm ngữ pháp:</b> ${escapeHtml(
          q.grammarPoint || ''
        )}</p><p><b>Vì sao chỉ có một đáp án:</b> ${escapeHtml(q.singleAnswerReason || '')}</p></section>`
      : '';
  const senses = (w.senses || [])
    .map(
      s =>
        `<div class="reference-sense"><span class="meaning-pos">${escapeHtml(s.pos || '')}</span><strong>${escapeHtml(s.meaning_vi || '')}</strong>${
          s.definition_en ? `<small>${escapeHtml(s.definition_en)}</small>` : ''
        }${s.synonyms?.length ? `<p><b>Đồng nghĩa:</b> ${s.synonyms.map(escapeHtml).join(', ')}</p>` : ''}${
          s.antonyms?.length ? `<p><b>Trái nghĩa:</b> ${s.antonyms.map(escapeHtml).join(', ')}</p>` : ''
        }</div>`
    )
    .join('');
  const examples = (w.examples || [])
    .map(e => `<small class="reference-example">${escapeHtml(e.en)}${e.vi ? ` — ${escapeHtml(e.vi)}` : ''}</small>`)
    .join('');
  const family = (w.word_family || []).length
    ? `<p><b>Word family:</b> ${w.word_family
        .map(f => `${escapeHtml(displayWord(f.word))} (${escapeHtml(f.pos || '')}) – ${escapeHtml(f.meaning_vi || '')}`)
        .join('; ')}</p>`
    : '';
  const forms = w.verb_forms
    ? `<p><b>Verb forms:</b> ${Object.entries({
        V1: w.verb_forms.v1,
        'V-s/es': w.verb_forms.vs_es,
        V2: w.verb_forms.v2,
        V3: w.verb_forms.v3,
        'V-ing': w.verb_forms.ving
      })
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${escapeHtml(v)}`)
        .join(' · ')}</p>`
    : '';
  const selected = feedback.correct
    ? 'Bạn đã trả lời đúng.'
    : `Bạn nhập/chọn: ${escapeHtml(feedback.input)} · Đáp án: ${escapeHtml(feedback.expected)}`;
  return `${sentenceReview}<div class="reference-title-row"><strong>${escapeHtml(displayWord(w.word))}</strong><span>${escapeHtml(
    w.phonetic?.us || ''
  )}</span></div><p class="reference-overview">${escapeHtml(selected)}</p>${senses}${family}${forms}${
    w.collocations?.length ? `<p><b>Collocations:</b> ${w.collocations.map(escapeHtml).join(', ')}</p>` : ''
  }${examples}${w.topics?.length ? `<p><b>Chủ đề:</b> ${w.topics.map(escapeHtml).join(', ')}</p>` : ''}`;
}

export function renderFeedback(feedback) {
  $('#answerFeedback').hidden = false;
  $('#answerFeedback').classList.remove('is-compact');
  $('#answerReference').hidden = false;
  $('#feedbackHeading').textContent = feedback.correct ? 'Chính xác! Bạn làm tốt lắm.' : 'Chưa chính xác – hãy ghi nhớ vị trí cần sửa.';
  $('#feedbackHeading').className = `feedback-heading ${feedback.correct ? 'is-correct' : 'is-wrong'}`;
  const q = state.currentQuestion;
  $('#feedbackExplanation').textContent =
    q?.mode === 'sentence-completion'
      ? q.explanation || 'Hãy đối chiếu cấu trúc và ngữ cảnh của câu.'
      : feedback.correct
        ? 'Đáp án đã được ghi nhận. Hãy xem nghĩa của tất cả lựa chọn bên dưới.'
        : `Đáp án đúng: ${feedback.expected}. Bạn có thể xem lại từng lựa chọn để ghi nhớ.`;
  if (q?.expectedWord) {
    const cells = alignCharacters(q.expectedDisplay, feedback.input || '');
    $('#characterFeedback').hidden = false;
    $('#characterFeedback').innerHTML = cells
      .map(c => `<span class="char-cell ${c.status}"><b>${escapeHtml(c.actual || '·')}</b><small>${escapeHtml(c.expected || 'thừa')}</small></span>`)
      .join('');
  } else {
    $('#characterFeedback').hidden = true;
    $('#characterFeedback').innerHTML = '';
  }
  const w = state.words.find(x => x.id === q?.wordId);
  $('#answerReference').innerHTML = renderWordReference(w, q, feedback);
  renderChoiceReview(q, feedback);
  updateAutoAdvanceUI();
}

export function compactInlinePracticeFeedback() {
  const host = $('#answerFeedback');
  if (!host) return;
  host.classList.add('is-compact');
  const ref = $('#answerReference');
  const review = $('#choiceReview');
  if (ref) ref.hidden = true;
  if (review) review.hidden = true;
}

export function openPracticeReviewModal(feedback) {
  if (!state.currentQuestion || !feedback) return;
  renderFeedback(feedback);
  const q = state.currentQuestion;
  const title = feedback.correct ? 'Bạn đã trả lời chính xác' : 'Cùng xem lại đáp án';
  const result = feedback.correct ? 'Chính xác' : 'Chưa chính xác';
  const inputLabel = q.choices?.length ? 'Phương án bạn đã chọn' : 'Câu trả lời của bạn';
  const detail = $('#answerReference').innerHTML;
  const choices = $('#choiceReview').hidden ? '' : $('#choiceReview').innerHTML;
  const chars = $('#characterFeedback').hidden
    ? ''
    : `<section class="review-detail-section"><h3>Đối chiếu từng ký tự</h3><div class="character-feedback">${$('#characterFeedback').innerHTML}</div></section>`;
  $('#modalLayer').classList.remove('is-auto-advance-wait', 'is-learning-detail');
  $('#modalLayer').classList.add('is-practice-review');
  $('#modalLayer').dataset.modalType = 'practice-review';
  $('#closeModal').hidden = false;
  $('#closeModal').setAttribute('aria-label', 'Đóng giải thích và giữ câu hiện tại');
  $('#closeModal').title = 'Đóng giải thích, giữ câu hiện tại';
  $('#modalEyebrow').textContent = 'SMART REVIEW · GIẢI THÍCH ĐÁP ÁN';
  $('#modalTitle').textContent = title;
  $('#modalContent').innerHTML = `<div class="practice-review-result ${feedback.correct ? 'is-correct' : 'is-wrong'}"><span class="practice-review-status">${result}</span><strong>${escapeHtml(
    displayWord(q.word)
  )}</strong><p>${escapeHtml(q.prompt)}</p><div class="practice-review-answer-grid"><div><small>${inputLabel}</small><b>${escapeHtml(
    feedback.input
  )}</b></div><div><small>ĐÁP ÁN CHUẨN</small><b>${escapeHtml(
    feedback.expected || q.accepted[0] || '—'
  )}</b></div></div></div><p class="practice-review-explanation">${
    q.mode === 'sentence-completion'
      ? escapeHtml(q.explanation || '')
      : feedback.correct
        ? 'Bạn đã chọn đúng. Hãy xem thêm nghĩa và cách dùng để ghi nhớ lâu hơn.'
        : `Đáp án đúng là ${escapeHtml(feedback.expected || q.accepted[0] || '—')}. Đọc phần giải thích để hiểu điểm khác biệt.`
  }</p>${chars}<section class="review-detail-section"><h3>Giải nghĩa từ vựng</h3>${
    detail || '<p>Chưa có thông tin giải thích chi tiết.</p>'
  }</section>${choices ? `<section class="review-detail-section"><h3>Phân tích từng lựa chọn</h3>${choices}</section>` : ''}${
    q.mode === 'sentence-completion'
      ? `<section class="review-detail-section explanation-rubric" aria-label="Tự đánh giá khả năng giải thích"><h3>Tự kiểm tra cách bạn hiểu câu hỏi</h3><p>Đọc phần giải thích rồi tự đánh giá. Đây là ghi nhận do bạn tự chọn, không phải chấm tự động hay xác nhận độc lập.</p>${[
          ['clue', 'Tôi xác định được dấu hiệu ngữ pháp hoặc từ vựng quyết định.'],
          ['fit', 'Tôi giải thích được vì sao đáp án đúng phù hợp với cấu trúc và ngữ cảnh.'],
          ['distractor', 'Tôi chỉ ra được ít nhất một lý do phương án nhiễu không phù hợp.']
        ]
          .map(
            ([key, label], i) =>
              `<fieldset class="explanation-rubric-item"><legend>${i + 1}. ${label}</legend><label><input type="radio" name="rubric-${key}" value="yes" data-explanation-rubric="${key}"> Làm được</label><label><input type="radio" name="rubric-${key}" value="no" data-explanation-rubric="${key}"> Chưa làm được</label></fieldset>`
          )
          .join(
            ''
          )}<button type="button" class="secondary-button" data-save-explanation-rubric>Lưu tự đánh giá (0–3)</button><small class="explanation-rubric-status" data-explanation-rubric-status>Chưa có tự đánh giá cho câu này.</small></section>`
      : ''
  }<div class="practice-review-footer"><button type="button" class="secondary-button" data-practice-review-ai>Phân tích thêm bằng Google AI</button><button type="button" class="primary-button" data-practice-review-ok>OK · Tiếp tục</button></div>`;
  $('#answerFeedback').hidden = false;
  compactInlinePracticeFeedback();
  showModalLayer();
  $('#modalContent [data-practice-review-ok]')?.focus();
}

export function closeAutoAdvanceWaitModal() {
  const layer = $('#modalLayer');
  if (layer?.dataset.modalType !== 'practice-wait') return;
  resetModalLayer();
}

export function showAutoAdvanceWaitModal() {
  const layer = $('#modalLayer');
  layer.classList.remove('is-practice-review', 'is-learning-detail');
  layer.classList.add('is-auto-advance-wait');
  layer.dataset.modalType = 'practice-wait';
  $('#closeModal').hidden = false;
  $('#closeModal').setAttribute('aria-label', 'Hủy tự chuyển câu');
  $('#closeModal').title = 'Hủy tự chuyển câu';
  $('#modalEyebrow').textContent = 'SMART REVIEW · CHUẨN BỊ CÂU TIẾP THEO';
  $('#modalTitle').textContent = 'Đang chuẩn bị câu hỏi mới';
  $('#modalContent').innerHTML = `<div class="auto-next-wait-card" role="status" aria-live="polite"><div class="auto-next-wait-loader" aria-hidden="true"><span></span></div><p class="auto-next-wait-kicker">BẠN ĐÃ HOÀN THÀNH CÂU HỎI</p><h3 id="autoAdvanceWaitStatus">Đang chuẩn bị câu tiếp theo</h3><p id="autoAdvanceWaitHint">Bạn có thể xem thời gian chờ hoặc giữ câu hiện tại để chuyển thủ công.</p><div class="auto-next-wait-meter"><div class="auto-next-wait-ring" id="autoAdvanceWaitRing"><strong id="autoAdvanceWaitCountdown">${
    Number(state.settings.autoNextDelaySeconds) || 3
  }</strong><small>GIÂY</small></div><div class="auto-next-wait-progress"><span id="autoAdvanceWaitProgress"></span></div><div class="auto-next-wait-stage" id="autoAdvanceWaitStage">Đang chọn nội dung phù hợp với tiến độ học.</div></div><button type="button" class="secondary-button" data-auto-advance-cancel>Giữ câu này · Chuyển thủ công</button></div>`;
  showModalLayer();
  updateAutoAdvanceUI();
  $('#closeModal').focus();
}

export async function cancelAutoAdvanceWait() {
  if (!state.autoAdvanceWaiting) {
    closeAutoAdvanceWaitModal();
    return;
  }
  clearAutoAdvance();
  state.autoAdvanceWaiting = false;
  state.autoAdvanceCancelled = true;
  closeAutoAdvanceWaitModal();
  $('#nextQuestionButton').disabled = false;
  await savePracticeSession();
  updateAutoAdvanceUI();
  toast('Đã giữ câu hiện tại. Bạn có thể tự chuyển sang câu tiếp theo.');
}

export async function acknowledgePracticeReview() {
  if (!state.practiceReviewPending) return;
  state.practiceReviewPending = false;
  if (state.settings.autoNextEnabled && !state.autoAdvanceCancelled) {
    state.autoAdvanceWaiting = true;
    await savePracticeSession();
    $('#nextQuestionButton').disabled = true;
    showAutoAdvanceWaitModal();
    scheduleAutoAdvance();
    return;
  }
  state.autoAdvanceWaiting = false;
  $('#modalLayer').classList.remove('is-practice-review');
  delete $('#modalLayer').dataset.modalType;
  $('#closeModal').hidden = false;
  hideModalLayer();
  $('#modalContent').innerHTML = '';
  await savePracticeSession();
  $('#nextQuestionButton').disabled = false;
  clearAutoAdvance();
  updateAutoAdvanceUI();
}

export async function dismissPracticeReviewModal() {
  if (!state.practiceReviewPending) {
    resetModalLayer();
    return;
  }
  clearAutoAdvance();
  state.practiceReviewPending = false;
  state.autoAdvanceWaiting = false;
  state.autoAdvanceCancelled = true;
  resetModalLayer();
  renderQuestion();
  $('#nextQuestionButton').disabled = !state.questionAnswered;
  await savePracticeSession();
  updateAutoAdvanceUI();
  toast('Đã đóng phần giải thích. Kết quả vẫn được giữ; bạn có thể xem lại ngay trên câu hiện tại.');
}

export async function updatePracticeProgress(wordId, correct, input) {
  const now = Date.now();
  const p = getWordProgress(wordId);
  p.reviewCount = (p.reviewCount || 0) + 1;
  p.lastReviewedAt = now;
  p.lastAnswer = String(input || '');
  if (correct) {
    p.correctCount = (p.correctCount || 0) + 1;
    p.streak = (p.streak || 0) + 1;
    p.intervalIndex = Math.min((p.intervalIndex ?? -1) + 1, REVIEW_INTERVALS.length - 1);
  } else {
    p.wrongCount = (p.wrongCount || 0) + 1;
    p.streak = 0;
    p.intervalIndex = 0;
  }
  p.dueAt = now + REVIEW_INTERVALS[Math.max(0, p.intervalIndex)];
  state.progress[wordId] = p;
  await dbSet('studyProgress', state.progress);
  updatePracticeStats();
}

export function updatePracticeStats() {
  const validIds = new Set(state.words.map(w => w.id));
  const entries = Object.entries(state.progress)
    .filter(([id]) => validIds.has(id))
    .map(([, p]) => p);
  const reviewed = entries.reduce((sum, p) => sum + (p.reviewCount || 0), 0);
  const correct = entries.reduce((sum, p) => sum + (p.correctCount || 0), 0);
  const due = state.words.filter(w => {
    const p = getWordProgress(w.id);
    return !p.reviewCount || (p.dueAt && p.dueAt <= Date.now()) || p.wrongCount > p.correctCount;
  }).length;
  const mastered = entries.filter(p => (p.streak || 0) >= 3).length;
  $('#practiceReviewed').textContent = reviewed.toLocaleString('vi-VN');
  $('#homeReviewed').textContent = reviewed.toLocaleString('vi-VN');
  $('#homeAccuracy').textContent = `${reviewed ? Math.round((correct / reviewed) * 100) : 0}%`;
  $('#homeDue').textContent = due.toLocaleString('vi-VN');
  renderDashboardPrimaryAction(due);
  $('#practiceAccuracy').textContent = `${reviewed ? Math.round((correct / reviewed) * 100) : 0}%`;
  $('#practiceDue').textContent = due.toLocaleString('vi-VN');
  $('#practiceMastered').textContent = mastered.toLocaleString('vi-VN');
  const levelLabel = $('#learningLevelLabel');
  const levelDetail = $('#learningLevelDetail');
  const levelBar = $('#learningLevelProgress');
  const levelScore = $('#learningLevelScore');
  if (levelLabel && levelDetail && levelBar) {
    const coverage = state.words.length ? mastered / state.words.length : 0;
    const accuracyRate = reviewed ? correct / reviewed : 0;
    const index = Math.min(100, Math.round(coverage * 75 + accuracyRate * 25));
    const band = index >= 72 ? 'B2' : index >= 48 ? 'B1' : index >= 24 ? 'A2' : 'A1';
    levelLabel.textContent = reviewed ? `Mức tham chiếu ${band}` : 'Chưa đủ dữ liệu';
    levelDetail.textContent = reviewed
      ? `${mastered} từ đã ghi nhớ · độ chính xác ${Math.round(accuracyRate * 100)}%`
      : 'Hãy trả lời ít nhất một số câu hỏi để bắt đầu đo tiến độ.';
    levelBar.dataset.target = String(index);
    if (levelScore) {
      levelScore.hidden = !reviewed;
      if (!reviewed) levelScore.textContent = '0/100';
    }
    if (levelLabel.closest('.level-meter-panel')?.dataset.levelMeterVisible === 'true') {
      animateLearningLevelMeter();
    } else {
      levelBar.style.width = '0%';
      if (levelBar.dataset.current === undefined) levelBar.dataset.current = '0';
      if (levelScore && reviewed) levelScore.textContent = '0/100';
    }
  }
  const weak = state.words
    .filter(w => {
      const p = getWordProgress(w.id);
      return p.reviewCount && (p.wrongCount > 0 || (p.dueAt && p.dueAt <= Date.now()));
    })
    .sort((a, b) => {
      const pa = getWordProgress(a.id);
      const pb = getWordProgress(b.id);
      return pb.wrongCount * 3 - pa.wrongCount * 3 + (pa.dueAt || 0) - (pb.dueAt || 0);
    })
    .slice(0, 6);
  $('#weakWordList').innerHTML = weak.length
    ? weak
        .map(w => {
          const p = getWordProgress(w.id);
          return `<button class="weak-word-item" data-weak-word="${escapeHtml(w.id)}"><span><strong>${escapeHtml(
            displayWord(w.word)
          )}</strong><small>${escapeHtml(getPrimarySense(w).meaning_vi || '')}</small></span><em>${p.wrongCount} lỗi</em></button>`;
        })
        .join('')
    : '<p class="muted">Bạn chưa có từ sai. Hãy bắt đầu luyện tập để tạo dữ liệu ưu tiên.</p>';
}

export async function submitAnswer(value) {
  const q = state.currentQuestion;
  if (!q || state.questionAnswered || state.pendingSinglePractice) return;
  const input = String(value ?? '').trim();
  if (!input) {
    toast('Hãy nhập hoặc chọn câu trả lời trước.', 'error');
    return;
  }
  const correct = q.accepted.some(answer => normalizedAnswer(answer) === normalizedAnswer(input));
  const answeredAt = Date.now();
  const responseDurationMs = Number.isFinite(state.questionStartedAt) ? Math.max(0, answeredAt - state.questionStartedAt) : null;
  state.questionAnswered = true;
  state.practiceReviewPending = true;
  state.lastFeedback = { correct, input, expected: q.expectedDisplay || q.accepted[0] || '' };
  state.pendingSinglePractice = { wordId: q.wordId, questionId: q.id, mode: q.mode, correct, input, answeredAt, responseDurationMs };
  await savePracticeSession();
  renderQuestion();
  $('#nextQuestionButton').disabled = true;
  $('#skipQuestionButton').disabled = true;
  showSinglePracticeResult();
}

export function showSinglePracticeResult() {
  const pending = state.pendingSinglePractice;
  if (!pending) return;
  showAssessmentResultModal({
    eyebrow: pending.mode === 'sentence-completion' ? 'TOEIC PART 5 · COMPLETE' : 'SMART REVIEW · COMPLETE',
    title: 'Bạn đã hoàn thành câu hỏi',
    correct: pending.correct ? 1 : 0,
    incorrect: pending.correct ? 0 : 1,
    total: 1,
    description: 'Lựa chọn đã được ghi nhận. Hãy xác nhận để lưu kết quả học tập và mở phần giải thích.'
  });
}

export async function confirmSinglePracticeResult({ openReview = true } = {}) {
  const pending = state.pendingSinglePractice;
  const q = state.currentQuestion;
  if (!pending || !q) return;
  try {
    await updatePracticeProgress(pending.wordId, pending.correct, pending.input);
    if (q.mode === 'sentence-completion') {
      if (!state.sentenceCompletionSeenIds.includes(q.id)) state.sentenceCompletionSeenIds.push(q.id);
      trackObjectivePractice(q.id, { id: q.id, choiceIds: [`part5:${q.id}`] }, pending.correct, pending.answeredAt, pending.responseDurationMs);
      await saveObjectivePractice();
    } else if (!state.sessionSeenIds.includes(q.wordId)) {
      state.sessionSeenIds.push(q.wordId);
    }
    if (state.reminder.enabled) {
      state.reminder.pendingAnswered = true;
      state.reminder.pendingWordId = null;
      state.reminder.nextAt = Date.now() + state.reminder.intervalMinutes * 60000;
      await dbSet('reminderSettings', state.reminder);
    }
    state.pendingSinglePractice = null;
    if (!openReview) {
      state.practiceReviewPending = false;
      state.autoAdvanceWaiting = false;
      state.autoAdvanceCancelled = true;
      clearAutoAdvance();
    }
    await savePracticeSession();
    closeAssessmentResultModal();
    uiRefs.handlers.renderReminderStatus?.();
    uiRefs.handlers.recordRobotAnswerOutcome?.(pending.correct);
    if (openReview) openPracticeReviewModal(state.lastFeedback);
    else {
      renderQuestion();
      $('#nextQuestionButton').disabled = !state.questionAnswered;
      updateAutoAdvanceUI();
    }
    const savedWordProgress = state.progress[pending.wordId];
    if (pending.correct && savedWordProgress?.streak === 3) {
      toast(pending.correct ? 'Đã ghi nhận câu trả lời đúng.' : 'Đã lưu kết quả. Từ này sẽ được ưu tiên ôn lại.');
    }
  } catch (error) {
    console.warn('Không lưu được kết quả luyện tập:', error);
    toast('Không thể lưu kết quả học tập trên thiết bị (bộ nhớ trình duyệt có thể đã đầy).', 'error');
  }
}

export async function nextQuestion(modeOverride = null, forcedItemId = null) {
  clearAutoAdvance();
  state.autoAdvanceWaiting = false;
  closeAutoAdvanceWaitModal();
  state.autoAdvanceCancelled = false;
  const requestedMode = modeOverride || $('#practiceMode')?.value || 'random';
  let actualMode = requestedMode;
  let q = makeQuestion(requestedMode, forcedItemId);
  if (!q && forcedItemId) q = makeQuestion(requestedMode, null);
  if (!q) {
    for (const candidate of practiceModeFallbacks(requestedMode)) {
      q = makeQuestion(candidate, null);
      if (q) {
        actualMode = candidate;
        break;
      }
    }
  }
  if (!q) {
    const sentenceBankEmpty = requestedMode === 'sentence-completion' && !state.sentenceCompletionItems?.length;
    const vocabularyEmpty = !getPracticeVocabulary().length;
    toast(
      vocabularyEmpty
        ? 'Chưa tải được dữ liệu từ vựng. Hãy tải lại ứng dụng khi có kết nối.'
        : sentenceBankEmpty
          ? 'Ngân hàng TOEIC Part 5 chưa tải được. Hãy kiểm tra dữ liệu ứng dụng và thử lại.'
          : 'Chưa tìm được câu hỏi hợp lệ. Hãy tải lại dữ liệu học tập rồi thử lại.',
      'error'
    );
    return false;
  }
  if (actualMode !== requestedMode) {
    syncPracticeModeSelection(actualMode);
    const requestedLabel = requestedMode === 'sentence-completion' ? 'TOEIC Part 5' : requestedMode;
    const fallbackLabel =
      actualMode === 'word-to-meaning'
        ? 'Từ → Nghĩa'
        : actualMode === 'meaning-to-word'
          ? 'Nghĩa → Từ'
          : actualMode === 'missing'
            ? 'Điền chữ thiếu'
            : 'Ôn tập thông minh';
    toast(`Dạng ${requestedLabel} chưa có câu phù hợp. Đã chuyển sang ${fallbackLabel} để bạn tiếp tục học.`);
  }
  if (!state.practiceSessionId) {
    state.practiceSessionId = `practice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    state.practiceResumeNoticeDismissed = false;
  }
  state.currentQuestion = q;
  state.questionStartedAt = null;
  state.questionAnswered = false;
  state.practiceReviewPending = false;
  state.lastFeedback = null;
  await savePracticeSession();
  state.questionStartedAt = Date.now();
  renderQuestion();
  return true;
}

export async function skipQuestion() {
  if (!state.currentQuestion || state.questionAnswered) return;
  if (state.currentQuestion.mode === 'sentence-completion') state.sentenceCompletionSeenIds.push(state.currentQuestion.id);
  else state.sessionSeenIds.push(state.currentQuestion.wordId);
  await nextQuestion($('#practiceMode').value);
}

export function clearAutoAdvance() {
  if (state.autoAdvanceTimer) {
    clearInterval(state.autoAdvanceTimer);
    state.autoAdvanceTimer = null;
  }
  if (state.autoAdvanceTransitionTimer) {
    clearTimeout(state.autoAdvanceTransitionTimer);
    state.autoAdvanceTransitionTimer = null;
  }
  state.autoAdvanceAt = null;
  state.autoAdvanceRemaining = null;
  $('#autoAdvanceRow')?.classList.remove('is-loading');
}

export function updateAutoAdvanceUI() {
  const row = $('#autoAdvanceRow');
  if (row) row.hidden = true;
  const active =
    !!state.autoAdvanceWaiting && !!state.questionAnswered && !state.practiceReviewPending && !!state.settings.autoNextEnabled && !state.autoAdvanceCancelled;
  const layer = $('#modalLayer');
  if (!active) {
    if (layer?.dataset.modalType === 'practice-wait') closeAutoAdvanceWaitModal();
    return;
  }
  const remaining = state.autoAdvanceAt
    ? state.autoAdvanceAt - Date.now()
    : state.autoAdvanceRemaining ?? (Number(state.settings.autoNextDelaySeconds) || 3) * 1000;
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const duration = Math.max(1000, state.autoAdvanceDuration || (Number(state.settings.autoNextDelaySeconds) || 3) * 1000);
  const elapsed = Math.min(1, Math.max(0, 1 - Math.max(0, remaining) / duration));
  const count = $('#autoAdvanceWaitCountdown');
  const status = $('#autoAdvanceWaitStatus');
  const hint = $('#autoAdvanceWaitHint');
  const progress = $('#autoAdvanceWaitProgress');
  const ring = $('#autoAdvanceWaitRing');
  const stage = $('#autoAdvanceWaitStage');
  if (count) {
    const next = String(seconds || '✓');
    if (count.textContent !== next) {
      count.textContent = next;
      count.classList.remove('count-tick');
      void count.offsetWidth;
      count.classList.add('count-tick');
    }
  }
  if (progress) progress.style.width = `${Math.round(elapsed * 100)}%`;
  if (ring) {
    ring.style.setProperty('--ring-progress', `${Math.round(elapsed * 100)}%`);
    ring.classList.toggle('is-final', seconds <= 1);
  }
  if (status) status.textContent = seconds > 0 ? 'Đang chuẩn bị câu tiếp theo' : 'Đang tải câu hỏi mới…';
  if (hint) {
    hint.textContent =
      seconds > 0
        ? 'Hệ thống đang chọn từ phù hợp với lịch sử ôn tập của bạn.'
        : 'Một chút nữa thôi, câu hỏi tiếp theo đang được mở.';
  }
  if (stage) stage.textContent = seconds > 0 ? `Còn ${seconds} giây · Bạn có thể giữ câu để chuyển thủ công.` : 'Đang hoàn tất chuyển câu…';
}

export function pauseAutoAdvance() {
  if (state.autoAdvanceAt) state.autoAdvanceRemaining = Math.max(0, state.autoAdvanceAt - Date.now());
  if (state.autoAdvanceTimer) {
    clearInterval(state.autoAdvanceTimer);
    state.autoAdvanceTimer = null;
  }
  state.autoAdvanceAt = null;
  if (state.questionAnswered) updateAutoAdvanceUI();
}

export function resumeAutoAdvance() {
  if (
    !state.questionAnswered ||
    state.practiceReviewPending ||
    !state.autoAdvanceWaiting ||
    !state.settings.autoNextEnabled ||
    state.autoAdvanceCancelled ||
    state.activePage !== 'practice' ||
    document.hidden
  ) {
    return;
  }
  if (state.autoAdvanceTimer || state.autoAdvanceTransitionTimer) return;
  const delay = state.autoAdvanceRemaining ?? (Number(state.settings.autoNextDelaySeconds) || 3) * 1000;
  state.autoAdvanceRemaining = null;
  state.autoAdvanceAt = Date.now() + Math.max(0, delay);
  state.autoAdvanceTimer = setInterval(() => {
    if (state.activePage !== 'practice' || document.hidden) return;
    const remaining = state.autoAdvanceAt - Date.now();
    updateAutoAdvanceUI();
    if (remaining <= 0) {
      clearInterval(state.autoAdvanceTimer);
      state.autoAdvanceTimer = null;
      state.autoAdvanceAt = null;
      const row = $('#autoAdvanceRow');
      row?.classList.add('is-loading');
      const countdown = $('#autoAdvanceCountdown');
      const status = $('#autoAdvanceStatus');
      if (countdown) countdown.textContent = '…';
      if (status) status.textContent = 'Đang tải câu hỏi tiếp theo…';
      state.autoAdvanceTransitionTimer = setTimeout(async () => {
        state.autoAdvanceTransitionTimer = null;
        if (state.activePage === 'practice' && !document.hidden) {
          state.autoAdvanceWaiting = false;
          closeAutoAdvanceWaitModal();
          await nextQuestion();
        }
      }, 520);
    }
  }, 100);
  updateAutoAdvanceUI();
}

export function scheduleAutoAdvance() {
  clearAutoAdvance();
  state.autoAdvanceCancelled = false;
  if (!state.settings.autoNextEnabled || !state.questionAnswered || state.practiceReviewPending || !state.autoAdvanceWaiting) {
    updateAutoAdvanceUI();
    return;
  }
  state.autoAdvanceRemaining = (Number(state.settings.autoNextDelaySeconds) || 3) * 1000;
  state.autoAdvanceDuration = state.autoAdvanceRemaining;
  resumeAutoAdvance();
  void savePracticeSession();
}

export async function holdCurrentQuestion() {
  clearAutoAdvance();
  state.autoAdvanceWaiting = false;
  state.autoAdvanceCancelled = true;
  closeAutoAdvanceWaitModal();
  await savePracticeSession();
  updateAutoAdvanceUI();
  toast('Đã giữ câu hỏi. Bạn có thể xem kỹ đáp án và giải nghĩa.');
}

export function hasResumablePracticeSession() {
  return Boolean(
    state.currentQuestion &&
      (!state.questionAnswered || state.pendingSinglePractice || state.practiceReviewPending || state.autoAdvanceWaiting || state.autoAdvanceCancelled)
  );
}

export async function resumePracticeSession() {
  state.practiceResumeNoticeDismissed = false;
  await savePracticeSession();
  navigate('practice', { skipResumableToast: true });
  if (state.pendingSinglePractice && state.lastFeedback) {
    showSinglePracticeResult();
    return;
  }
  if (state.questionAnswered && state.practiceReviewPending && state.lastFeedback) {
    openPracticeReviewModal(state.lastFeedback);
    return;
  }
  if (state.questionAnswered && !state.autoAdvanceCancelled && state.settings.autoNextEnabled) {
    if (!state.autoAdvanceWaiting) state.autoAdvanceWaiting = true;
    if (!state.autoAdvanceRemaining) {
      state.autoAdvanceRemaining = (Number(state.settings.autoNextDelaySeconds) || 3) * 1000;
      state.autoAdvanceDuration = state.autoAdvanceRemaining;
    }
    showAutoAdvanceWaitModal();
    resumeAutoAdvance();
  }
}

export async function cancelPracticeSession() {
  pauseAutoAdvance();
  clearAutoAdvance();
  state.currentQuestion = null;
  state.questionAnswered = false;
  state.practiceReviewPending = false;
  state.pendingSinglePractice = null;
  state.sessionSeenIds = [];
  state.sentenceCompletionSeenIds = [];
  state.lastFeedback = null;
  state.autoAdvanceCancelled = false;
  state.autoAdvanceWaiting = false;
  state.autoAdvanceRemaining = 0;
  state.autoAdvanceDuration = 0;
  state.practiceSessionId = null;
  state.practiceResumeNoticeDismissed = false;
  await enqueuePracticeSessionWrite(() => dbDelete('practiceSession'));
  renderQuestion();
  updatePracticeStats();
  toast('Đã hủy phiên học đang dở. Tiến độ và lịch sử học đã lưu vẫn được giữ nguyên.');
}

export function buildPracticeAIPrompt() {
  const q = state.currentQuestion;
  const f = state.lastFeedback;
  const w = state.words.find(x => x.id === q?.wordId);
  if (!q || !f || !w) return 'Hãy giải thích câu hỏi TOEIC hiện tại và cách tìm đáp án đúng.';
  const options = (q.choices || [])
    .map((choice, i) => {
      const correct = q.accepted.some(x => normalizedAnswer(x) === normalizedAnswer(choice));
      return `${String.fromCharCode(65 + i)}. ${choice}\n   Trạng thái: ${
        correct ? 'Đáp án đúng hợp lệ' : 'Phương án nhiễu'
      }\n   Giải nghĩa tham chiếu trong kho: ${getChoiceExplanation(q, choice, correct)}`;
    })
    .join('\n');
  return `Bạn là giáo viên TOEIC và chuyên gia giải thích từ vựng/ngữ pháp cho người Việt. Hãy phân tích toàn bộ câu hỏi, đáp án và các phương án lựa chọn dưới đây.\n\nDạng bài: ${
    q.mode
  }\nCÂU HỎI: ${q.prompt}\n${q.sentence ? `CÂU CẦN HOÀN THÀNH: ${q.sentence}` : ''}\n${
    q.translationVi ? `BẢN DỊCH THAM CHIẾU: ${q.translationVi}` : ''
  }\n${q.grammarPoint ? `TRỌNG TÂM NGỮ PHÁP: ${q.grammarPoint}` : ''}\n${
    q.explanation ? `GIẢI THÍCH BIÊN SOẠN: ${q.explanation}` : ''
  }\nGỢI Ý: ${q.hint || 'Không có'}\nTỪ MỤC TIÊU: ${displayWord(w.word)}\nIPA: ${w.phonetic?.us || 'Chưa có'}\nCÁC NGHĨA: ${(w.senses || [])
    .map(s => `${s.pos}: ${s.meaning_vi} (${s.definition_en || ''})`)
    .join('; ')}\nTừ đồng nghĩa: ${(w.senses || []).flatMap(s => s.synonyms || []).join(', ') || 'Không có'}\nTừ trái nghĩa: ${
    (w.senses || []).flatMap(s => s.antonyms || []).join(', ') || 'Không có'
  }\nWORD FAMILY: ${JSON.stringify(w.word_family || [])}\nVERB FORMS: ${JSON.stringify(w.verb_forms || {})}\n\nCÁC LỰA CHỌN:\n${
    options || 'Câu trả lời dạng nhập văn bản.'
  }\n\nCâu trả lời NGƯỜI HỌC: ${f.input}\nKẾT QUẢ: ${f.correct ? 'ĐÚNG' : 'SAI'}\nĐÁP ÁN ĐÚNG: ${f.expected}\nVÍ DỤ CỦA TỪ: ${
    (w.examples || []).map(e => `${e.en} — ${e.vi}`).join('; ') || 'Chưa có'
  }\n\nHÃY TRẢ LỜI THEO CẤU TRÚC:\n1. Kết luận ngắn về câu trả lời của tôi.\n2. Giải thích vì sao đáp án đúng là đúng, theo ngữ cảnh của câu hỏi.\n3. Phân tích TỪNG lựa chọn A/B/C/D: nghĩa tiếng Việt, loại từ, sắc thái, vì sao đúng hoặc sai. Không bỏ qua lựa chọn sai.\n4. So sánh các từ gần nghĩa/dễ nhầm và chỉ ra bẫy TOEIC.\n5. Mở rộng word family, collocations và ví dụ thực tế nếu có.\n6. Mẹo ghi nhớ và cách phân biệt.\n7. Tạo thêm 3 câu hỏi tương tự, để đáp án ở cuối.\nKhông tự khẳng định nghĩa nếu dữ liệu chưa đủ; hãy ghi rõ phần nào cần tra từ điển.`;
}
