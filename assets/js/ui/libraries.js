import { $, icon, state, uiRefs, escapeHtml, normalizeText, displayWord, PART1_LEAD_IN_TEXT } from '../core/state.js?__release=2.96.6';
import { dbSet } from '../core/storage.js?__release=2.96.6';
import { choiceIdAt, savedChoiceWrongClass, savedChoiceHistoryMarkup } from '../core/vocabulary.js?__release=2.96.6';
import { stopSpeech } from '../core/tts.js?__release=2.96.6';
import {
  archiveAllPracticeAnswersForRetry,
  archivePracticeAnswerForRetry,
  countAttemptedPracticeQuestions,
  ensurePracticeProgress,
  getPracticeAttemptCount,
  getPracticeAttemptHistory,
  stagePracticeChoice,
  getPracticeDraftChoice,
  getPracticeDraftEntries,
  isPracticeDraftSetComplete,
  summarizePracticeDraftSet,
  commitPracticeDraftSet
} from '../practice-progress.js?__release=2.96.6';
import {
  renderPreviewModal,
  openLearningDetail,
  showAssessmentResultModal,
  closeAssessmentResultModal
} from './modal.js?__release=2.96.6';
import {
  renderToeicPartInsights,
  renderOutcomeExplanationRubric,
  trackObjectivePractice,
  saveObjectivePractice
} from './dashboard.js?__release=2.96.6';
import { toast, confirmToast } from './toast.js?__release=2.96.6';

export function itemMatchesCefrLevel(itemLevel, selectedLevel) {
  if (!selectedLevel) return true;
  const levels = String(itemLevel || '').toUpperCase().match(/[ABC][12]/g) || [];
  return levels.includes(String(selectedLevel).toUpperCase());
}

export function openGrammarPreview(id) {
  const lesson = (state.grammarLessons || []).find(item => item.id === id);
  if (!lesson) return;
  const progress = ensurePracticeProgress(state.grammarProgress[id] || {});
  const total = (lesson.exercises || []).length;
  const done = countAttemptedPracticeQuestions(progress, total);
  const parts = Array.isArray(lesson.parts) ? lesson.parts : lesson.partFocus ? [lesson.partFocus] : [];
  renderPreviewModal({
    eyebrow: `GRAMMAR · ${lesson.category || 'NGỮ PHÁP'}`,
    title: lesson.title,
    badges: [lesson.level || 'A2–B1', ...parts],
    lead: lesson.summary || lesson.explanation || 'Tổng hợp công thức, ví dụ phân tích và bài tập trắc nghiệm.',
    stats: [
      { label: 'Công thức trọng tâm', value: lesson.formula || '—' },
      { label: 'Số câu luyện tập', value: `${done}/${total} câu` },
      { label: 'Ví dụ minh họa', value: `${(lesson.examples || []).length} ví dụ` }
    ],
    highlights: (lesson.tips || []).slice(0, 2).length ? lesson.tips.slice(0, 2) : ['Xem công thức, phân tích câu và làm bài tập để mở giải thích chi tiết.'],
    startLabel: done > 0 ? 'Tiếp tục học bài →' : 'Bắt đầu học →',
    onStart: () => openGrammarLesson(id)
  });
}

export function openReadingPreview(id) {
  const reading = (state.readings || []).find(item => item.id === id);
  if (!reading) return;
  const prog = ensurePracticeProgress(state.readingProgress[id] || {});
  const total = (reading.questions || []).length;
  const done = countAttemptedPracticeQuestions(prog, total);
  const wordCount = Number(reading.wordCount) > 0 ? Number(reading.wordCount) : String(reading.passage || '').split(/\s+/).filter(Boolean).length;
  renderPreviewModal({
    eyebrow: `READING · ${reading.part || 'PART 7'}`,
    title: reading.title,
    badges: [reading.part || 'Reading', reading.level || 'B1', reading.documentType || reading.topic].filter(Boolean),
    lead: `Bài luyện đọc chủ đề ${reading.topic || 'TOEIC'}${reading.documentType ? ` (${reading.documentType})` : ''}. Đáp án và bản dịch được giữ riêng đến khi bạn hoàn tất lựa chọn.`,
    stats: [
      { label: 'Số câu hỏi', value: `${done}/${total} câu` },
      { label: 'Độ dài văn bản', value: reading.part === 'Part 5' ? `${total} câu độc lập` : `${wordCount} từ` },
      { label: 'Từ vựng ghi chú', value: `${(reading.vocabulary || []).length} từ` }
    ],
    highlights: ['Hỗ trợ nghe đọc TTS từng phần bài đọc và câu hỏi.', 'Chạm vào từ vựng trọng tâm để tra nghĩa nhanh trong từ điển.'],
    startLabel: done > 0 ? 'Tiếp tục bài đọc →' : 'Mở bài đọc →',
    onStart: () => openReadingDetail(id)
  });
}

export function openListeningPreview(id) {
  const item = (state.listening || []).find(x => x.id === id);
  if (!item) return;
  const prog = ensurePracticeProgress(state.listeningProgress[id] || {});
  const total = (item.questions || []).length;
  const done = countAttemptedPracticeQuestions(prog, total);
  renderPreviewModal({
    eyebrow: `LISTENING · ${item.part || 'PART 1'}`,
    title: item.title,
    badges: [item.part || 'Listening', item.level || 'B1', item.topic].filter(Boolean),
    lead: `Bài nghe TOEIC ${item.part || ''} chủ đề ${item.topic || 'Công sở'}. Bạn nên nghe toàn bộ trước khi mở transcript.`,
    stats: [
      { label: 'Số câu hỏi', value: `${done}/${total} câu` },
      { label: 'Số lượt thoại', value: `${(item.segments || []).length} lượt` },
      { label: 'Transcript', value: 'Ẩn mặc định' }
    ],
    highlights: ['Sử dụng giọng đọc tiếng Anh trên trình duyệt với tốc độ tùy chỉnh.', 'Mở xem trước không phát audio và không tính lượt trả lời.'],
    startLabel: done > 0 ? 'Tiếp tục bài nghe →' : 'Mở phòng nghe →',
    onStart: () => openListeningDetail(id)
  });
}

export function practiceAttemptHistoryMarkup(progress, index) {
  const history = getPracticeAttemptHistory(progress, index);
  if (!history.length) return '';
  const rows = history
    .map(
      (attempt, i) =>
        `<li><div class="attempt-history-line"><span>Lần ${Number(attempt.attemptNumber) || i + 1}</span><strong class="${
          attempt.correct ? 'attempt-history-correct' : 'attempt-history-wrong'
        }">${attempt.correct ? 'Đúng' : 'Sai'}</strong><span>Đã chọn: ${escapeHtml(attempt.choiceText || 'Chưa lưu lựa chọn')}</span></div>${
          attempt.correctChoiceText ? `<small>Đáp án đúng: ${escapeHtml(attempt.correctChoiceText)}</small>` : ''
        }${attempt.explanation ? `<p>${escapeHtml(attempt.explanation)}</p>` : ''}</li>`
    )
    .join('');
  return `<details class="practice-attempt-history"><summary>Lịch sử ${history.length} lần trước</summary><ol>${rows}</ol></details>`;
}

export function practiceRetryActionMarkup(kind, id, index, progress, saved) {
  if (!saved?.answered) return '';
  const attempts = getPracticeAttemptCount(progress, index);
  return `<div class="exercise-retry-row"><span>Lần làm ${attempts}</span><button type="button" class="text-button practice-retry-button" data-practice-retry="${kind}" data-practice-id="${escapeHtml(
    id
  )}" data-question-index="${index}">↻ Làm lại câu này</button></div>${practiceAttemptHistoryMarkup(progress, index)}`;
}

export function practiceRetryAllToolbar(kind, id, progress, questions) {
  const activeAnswers = Object.values(ensurePracticeProgress(progress).answers).filter(answer => answer?.answered).length;
  if (!activeAnswers) return '';
  const attempted = countAttemptedPracticeQuestions(progress, questions.length);
  return `<div class="learning-attempt-toolbar"><div><strong>${attempted}/${questions.length} câu đã thử · ${activeAnswers} câu có kết quả hiện tại</strong><small>Lịch sử các lần trả lời được giữ lại khi làm lại.</small></div><button type="button" class="secondary-button" data-practice-retry-all="${kind}" data-practice-id="${escapeHtml(
    id
  )}">↻ Làm lại toàn bộ bài</button></div>`;
}

export async function retryPracticeQuestion(button) {
  const kind = button.dataset.practiceRetry;
  const id = button.dataset.practiceId;
  const index = Number(button.dataset.questionIndex);
  const key = { reading: 'readingProgress', listening: 'listeningProgress', grammar: 'grammarProgress' }[kind];
  const map = kind === 'reading' ? state.readingProgress : kind === 'listening' ? state.listeningProgress : kind === 'grammar' ? state.grammarProgress : null;
  const renderer = kind === 'reading' ? openReadingDetail : kind === 'listening' ? openListeningDetail : kind === 'grammar' ? openGrammarLesson : null;
  if (!key || !map || !renderer || !id || !Number.isInteger(index) || index < 0) return;
  const progress = ensurePracticeProgress(map[id] || {});
  if (!archivePracticeAnswerForRetry(progress, index)) return;
  map[id] = progress;
  await dbSet(key, map);
  const host = $('#learningFocusContent');
  const previousScroll = host?.scrollTop || 0;
  renderer(id);
  requestAnimationFrame(() => {
    if (host) host.scrollTop = previousScroll;
  });
  if (kind === 'reading') renderReadingLibrary();
  else if (kind === 'listening') renderListeningLibrary();
  else renderGrammarLibrary();
  renderToeicPartInsights();
  toast('Đã mở lại câu hỏi. Lịch sử lần trước vẫn được lưu.');
}

export async function retryAllPracticeQuestions(button) {
  const kind = button.dataset.practiceRetryAll;
  const id = button.dataset.practiceId;
  const key = { reading: 'readingProgress', listening: 'listeningProgress', grammar: 'grammarProgress' }[kind];
  const map = kind === 'reading' ? state.readingProgress : kind === 'listening' ? state.listeningProgress : kind === 'grammar' ? state.grammarProgress : null;
  const items = kind === 'reading' ? state.readings : kind === 'listening' ? state.listening : kind === 'grammar' ? state.grammarLessons : [];
  const renderer = kind === 'reading' ? openReadingDetail : kind === 'listening' ? openListeningDetail : kind === 'grammar' ? openGrammarLesson : null;
  if (!key || !map || !renderer || !id) return;
  const item = items.find(x => x.id === id);
  if (!item) return;
  const progress = ensurePracticeProgress(map[id] || {});
  const count = Object.values(progress.answers).filter(answer => answer?.answered).length;
  if (!count) return;
  confirmToast(
    `Mở khóa lại ${count} câu trong “${item.title}”? Lịch sử trả lời cũ sẽ được giữ lại.`,
    async () => {
      const archived = archiveAllPracticeAnswersForRetry(progress);
      if (!archived) {
        toast('Không có câu trả lời mới cần mở khóa.', 'error');
        return;
      }
      map[id] = progress;
      await dbSet(key, map);
      const host = $('#learningFocusContent');
      const previousScroll = host?.scrollTop || 0;
      renderer(id);
      requestAnimationFrame(() => {
        if (host) host.scrollTop = previousScroll;
      });
      if (kind === 'reading') renderReadingLibrary();
      else if (kind === 'listening') renderListeningLibrary();
      else renderGrammarLibrary();
      renderToeicPartInsights();
      toast(`Đã mở khóa ${archived} câu. Lịch sử được bảo toàn.`);
    },
    { confirmLabel: 'Mở khóa câu hỏi', variant: 'primary', cancelLabel: 'Để sau' }
  );
}

export function getPracticeBatch(kind, id) {
  const config = {
    grammar: { items: state.grammarLessons, store: state.grammarProgress, key: 'grammarProgress', questionsKey: 'exercises', render: openGrammarLesson },
    reading: { items: state.readings, store: state.readingProgress, key: 'readingProgress', questionsKey: 'questions', render: openReadingDetail },
    listening: { items: state.listening, store: state.listeningProgress, key: 'listeningProgress', questionsKey: 'questions', render: openListeningDetail }
  }[kind];
  const item = config?.items.find(row => row.id === id);
  if (!item) return null;
  const questions = item[config.questionsKey] || [];
  const progress = ensurePracticeProgress(config.store[id] || {});
  config.store[id] = progress;
  return { ...config, kind, id, item, questions, progress };
}

export function practiceDraftToolbar(kind, id, progress, questions) {
  const drafts = getPracticeDraftEntries(progress).filter(entry => entry.index < questions.length);
  if (!drafts.length) return '';
  const complete = isPracticeDraftSetComplete(progress, questions.length);
  return `<div class="assessment-draft-toolbar"><span>Đã chọn tạm ${drafts.length}/${questions.length} câu · chưa hiển thị đúng/sai</span>${
    complete ? `<button type="button" class="secondary-button" data-practice-batch-result="${kind}" data-resource-id="${escapeHtml(id)}">Xem bảng hoàn thành</button>` : ''
  }</div>`;
}

export function refreshPracticeDetail(kind, id) {
  const host = $('#learningFocusContent');
  const previousScroll = host?.scrollTop || 0;
  const config = { grammar: openGrammarLesson, reading: openReadingDetail, listening: openListeningDetail }[kind];
  config?.(id);
  requestAnimationFrame(() => {
    if (host) host.scrollTop = previousScroll;
  });
  ({ grammar: renderGrammarLibrary, reading: renderReadingLibrary, listening: renderListeningLibrary }[kind])?.();
}

export function maybeShowPracticeBatchResult(kind, id) {
  const batch = getPracticeBatch(kind, id);
  if (!batch || !isPracticeDraftSetComplete(batch.progress, batch.questions.length)) return false;
  const summary = summarizePracticeDraftSet(batch.progress, batch.questions);
  if (!summary.answered) return false;
  state.pendingPracticeBatch = { kind, id };
  showAssessmentResultModal({
    eyebrow: `${kind.toUpperCase()} · SESSION COMPLETE`,
    title: 'Bạn đã hoàn thành lượt học',
    correct: summary.correct,
    incorrect: summary.incorrect,
    total: summary.total,
    description: 'Tất cả câu hỏi trong lượt này đã được chọn. Kết quả được giữ kín cho đến khi bạn xác nhận.'
  });
  return true;
}

export async function stagePracticeBatchAnswer(kind, id, index, choiceIndex, button) {
  const batch = getPracticeBatch(kind, id);
  const question = batch?.questions[index];
  if (!batch || !question || !Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= question.choices.length || batch.progress.answers[String(index)]?.answered) {
    return;
  }
  const now = Date.now();
  const startedAt = Number(button?.closest?.('[data-started-at]')?.dataset.startedAt) || now;
  if (!stagePracticeChoice(batch.progress, index, choiceIndex, now, startedAt)) return;
  batch.store[id] = batch.progress;
  await dbSet(batch.key, batch.store);
  refreshPracticeDetail(kind, id);
  maybeShowPracticeBatchResult(kind, id);
}

export async function confirmPracticeBatchResult() {
  const pending = state.pendingPracticeBatch;
  if (!pending) return;
  const batch = getPracticeBatch(pending.kind, pending.id);
  if (!batch) return;
  const result = commitPracticeDraftSet(batch.progress, batch.questions, ({ question, choiceIndex, correct, draft }) => ({
    choiceIndex,
    choiceId: choiceIdAt(question, choiceIndex),
    choiceText: question.choices[choiceIndex],
    correctChoiceText: question.choices[question.answerIndex],
    explanation: question.explanation,
    correct,
    answeredAt: Number(draft.answeredAt) || Date.now()
  }));
  if (!result.complete) {
    toast('Chưa đủ lựa chọn. Hãy hoàn thành tất cả câu trước khi xem đáp án.', 'error');
    return;
  }
  for (const row of result.records) {
    const question = batch.questions[row.index];
    if (batch.kind === 'listening' && batch.item.editorialStatus === 'reserve-pending-independent-review') continue;
    trackObjectivePractice(batch.id, { ...question, __index: row.index }, row.correct, row.answeredAt, Math.max(0, row.answeredAt - row.startedAt));
  }
  batch.store[batch.id] = batch.progress;
  try {
    await dbSet(batch.key, batch.store);
    await saveObjectivePractice();
  } catch (error) {
    console.warn('Không lưu được kết quả bài tập:', error);
    toast('Không thể lưu kết quả bài tập trên thiết bị này (bộ nhớ trình duyệt có thể đã đầy).', 'error');
    return;
  }
  state.pendingPracticeBatch = null;
  closeAssessmentResultModal();
  batch.render(batch.id);
  renderToeicPartInsights();
  if (!(batch.kind === 'listening' && batch.item.editorialStatus === 'reserve-pending-independent-review')) {
    uiRefs.handlers.recordRobotAnswerBatch?.(result.records);
  }
  toast(`Đã chấm ${result.committed} câu. Đáp án và giải thích đã mở.`);
}

export function renderGrammarLibrary() {
  const q = normalizeText($('#grammarSearch')?.value || '');
  const category = $('#grammarCategoryFilter')?.value || '';
  const level = $('#grammarLevelFilter')?.value || '';
  const part = $('#grammarPartFilter')?.value || '';
  const list = state.grammarLessons.filter(item => {
    if (category && item.category !== category) return false;
    if (level && !itemMatchesCefrLevel(item.level, level)) return false;
    const parts = Array.isArray(item.parts) ? item.parts : item.partFocus ? [item.partFocus] : [];
    if (part && !parts.includes(part)) return false;
    return !q || normalizeText([item.title, item.category, item.summary, item.formula, item.explanation, parts.join(' ')].join(' ')).includes(q);
  });
  $('#grammarCount').textContent = `${list.length} / ${state.grammarLessons.length} bài học`;
  $('#grammarCardList').innerHTML = list
    .map(item => {
      const progress = ensurePracticeProgress(state.grammarProgress[item.id] || {});
      const done = countAttemptedPracticeQuestions(progress, (item.exercises || []).length);
      const partLabel = (item.parts || (item.partFocus ? [item.partFocus] : [])).join(' · ');
      return `<article class="learning-card"><div class="learning-card-top"><span class="learning-category">${escapeHtml(item.category)}${
        partLabel ? ` · ${escapeHtml(partLabel)}` : ''
      }</span><span class="learning-level">${escapeHtml(item.level)}</span></div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(
        item.summary
      )}</p><div class="learning-formula">${escapeHtml(item.formula)}</div><div class="learning-card-footer"><small>${done}/${
        (item.exercises || []).length
      } câu đã làm</small><button class="secondary-button" data-grammar-open="${escapeHtml(item.id)}">Xem chi tiết <span>→</span></button></div></article>`;
    })
    .join('');
  $('#grammarEmpty').hidden = list.length > 0;
}

export function openGrammarLesson(id) {
  const lesson = state.grammarLessons.find(x => x.id === id);
  if (!lesson) return;
  state.activeGrammarLesson = id;
  const examples = (lesson.examples || [])
    .map(
      ex =>
        `<article class="lesson-example"><strong>${escapeHtml(ex.en)}</strong><span>${escapeHtml(ex.vi)}</span>${
          (ex.breakdown || []).length
            ? `<div class="sentence-breakdown">${ex.breakdown
                .map(part => `<div><small>${escapeHtml(part.part)}</small><b><span class="hl-word">${escapeHtml(part.text)}</span></b><span>${escapeHtml(part.meaning)}</span></div>`)
                .join('')}</div>`
            : ''
        }</article>`
    )
    .join('');
  const tips = (lesson.tips || []).map(t => `<li>${escapeHtml(t)}</li>`).join('');
  const prog = ensurePracticeProgress(state.grammarProgress[id] || {});
  const exercises = (lesson.exercises || [])
    .map((ex, i) => {
      const saved = prog.answers?.[i];
      const draftChoice = getPracticeDraftChoice(prog, i);
      const history = getPracticeAttemptHistory(prog, i);
      const attemptLabel = history.length && !saved ? ` · LÀM LẠI LẦN ${history.length + 1}` : '';
      const feedback = saved?.answered
        ? `<p class="exercise-feedback visible">${escapeHtml(`${saved.correct ? 'Chính xác.' : 'Chưa chính xác.'} ${ex.explanation}`)}</p>${practiceRetryActionMarkup(
            'grammar',
            id,
            i,
            prog,
            saved
          )}`
        : `<p class="exercise-feedback" hidden></p>${
            history.length
              ? `<small class="practice-retry-hint">Đã lưu ${history.length} lần trước. Bạn đang làm lại câu này.</small>${practiceAttemptHistoryMarkup(prog, i)}`
              : ''
          }`;
      const outcomeRubric = saved?.answered ? renderOutcomeExplanationRubric('grammar-core-error-explanation', ex) : '';
      return `<article class="lesson-exercise" data-started-at="${Date.now()}" data-grammar-exercise="${i}"><div class="exercise-kicker">BÀI TẬP ${
        i + 1
      }${attemptLabel}</div><h4>${escapeHtml(ex.question)}</h4><div class="exercise-choice-grid">${ex.choices
        .map(
          (choice, j) =>
            `<button type="button" class="exercise-choice ${saved?.answered && j === ex.answerIndex ? 'is-correct' : ''} ${
              saved?.answered && saved.choiceIndex === j && j !== ex.answerIndex ? 'is-wrong' : ''
            } ${!saved?.answered && draftChoice === j ? 'is-selected' : ''}" data-grammar-choice data-lesson-id="${escapeHtml(
              id
            )}" data-exercise-index="${i}" data-choice-index="${j}" data-choice-id="${escapeHtml(choiceIdAt(ex, j))}" ${
              saved?.answered ? 'disabled' : ''
            }><span>${String.fromCharCode(65 + j)}</span>${escapeHtml(choice)}</button>`
        )
        .join('')}</div>${feedback}${outcomeRubric}</article>`;
    })
    .join('');
  const retryToolbar = practiceRetryAllToolbar('grammar', id, prog, lesson.exercises || []) + practiceDraftToolbar('grammar', id, prog, lesson.exercises || []);
  const content = `<div class="lesson-intro"><p>${escapeHtml(lesson.summary)}</p><div class="lesson-formula">${escapeHtml(
    lesson.formula
  )}</div></div><section class="detail-section"><h4>GIẢI THÍCH</h4><p class="lesson-explanation">${escapeHtml(
    lesson.explanation
  )}</p></section><section class="detail-section"><h4>VÍ DỤ VÀ PHÂN TÍCH</h4>${examples}</section><section class="detail-section"><h4>MẸO GHI NHỚ</h4><ul class="lesson-tips">${tips}</ul></section><section class="detail-section"><h4>LUYỆN TẬP</h4>${retryToolbar}<div class="lesson-exercises">${exercises}</div></section><div class="modal-actions"><button class="primary-button" data-ai-lesson="${escapeHtml(
    id
  )}">${icon('sparkles', 'ui-icon button-icon')} Tra cứu Google AI</button></div>`;
  openLearningDetail({
    title: lesson.title,
    subtitle: lesson.summary,
    eyebrow: `GRAMMAR · ${(lesson.parts || []).join(' / ')} · ${lesson.category} · ${lesson.level}`,
    content
  });
  maybeShowPracticeBatchResult('grammar', id);
}

export async function answerGrammarExercise(button) {
  return stagePracticeBatchAnswer('grammar', button.dataset.lessonId, Number(button.dataset.exerciseIndex), Number(button.dataset.choiceIndex), button);
}

export function renderReadingLibrary() {
  const q = normalizeText($('#readingSearch')?.value || '');
  const topic = $('#readingTopicFilter')?.value || '';
  const level = $('#readingLevelFilter')?.value || '';
  const part = $('#readingPartFilter')?.value || '';
  const list = state.readings.filter(item => {
    if (part && item.part !== part) return false;
    if (topic && item.topic !== topic) return false;
    if (level && !itemMatchesCefrLevel(item.level, level)) return false;
    return !q || normalizeText([item.title, item.topic, item.level, item.passage, ...(item.vocabulary || []).map(x => x.word)].join(' ')).includes(q);
  });
  $('#readingCount').textContent = `${list.length} / ${state.readings.length} bài đọc`;
  $('#readingCardList').innerHTML = list
    .map(item => {
      const progress = ensurePracticeProgress(state.readingProgress[item.id] || {});
      const done = countAttemptedPracticeQuestions(progress, (item.questions || []).length);
      const sourceText = item.passage || (item.documents || []).map(doc => doc.content || '').join(' ') || '';
      const preview = (sourceText || item.questions?.[0]?.question || 'Bộ câu hỏi luyện TOEIC theo Part.').replace(/\s+/g, ' ').slice(0, 190);
      const wordCount = Number(item.wordCount) > 0 ? Number(item.wordCount) : sourceText.split(/\s+/).filter(Boolean).length;
      const wordMeta = item.part === 'Part 5' ? `${(item.questions || []).length} câu luyện` : `${wordCount} từ`;
      return `<article class="learning-card reading-card"><div class="learning-card-top"><span class="learning-category">${escapeHtml(
        item.part || 'Reading'
      )} · ${escapeHtml(item.documentType || item.topic)}</span><span class="learning-level">${escapeHtml(item.level)}</span></div><h3>${escapeHtml(
        item.title
      )}</h3><p>${escapeHtml(preview)}${preview.length >= 190 ? '…' : ''}</p><div class="reading-card-meta"><span>${wordMeta}</span><span>${done}/${
        (item.questions || []).length
      } câu đã làm</span></div><div class="learning-card-footer"><small>${escapeHtml(
        item.part || 'Reading'
      )} · TOEIC Practice</small><button class="secondary-button" data-reading-open="${escapeHtml(item.id)}">Xem chi tiết <span>→</span></button></div></article>`;
    })
    .join('');
  $('#readingEmpty').hidden = list.length > 0;
}

export function openReadingDetail(id) {
  const reading = state.readings.find(x => x.id === id);
  if (!reading) return;
  state.activeReading = id;
  const vocab = (reading.vocabulary || [])
    .map(
      v =>
        `<button type="button" class="reading-vocab-chip" data-lookup-term="${escapeHtml(v.word)}"><strong>${escapeHtml(displayWord(v.word))}</strong><small>${escapeHtml(
          v.pos
        )}</small><span>${escapeHtml(v.meaning)}</span></button>`
    )
    .join('');
  const prog = ensurePracticeProgress(state.readingProgress[id] || {});
  const documents = (reading.documents || [])
    .map(
      (doc, i) =>
        `<section class="reading-document-card"><div class="reading-passage-label">${escapeHtml(doc.label || `DOCUMENT ${i + 1}`)}</div><pre class="reading-passage">${escapeHtml(
          doc.content || ''
        )}</pre></section>`
    )
    .join('');
  const passageMarkup =
    reading.part === 'Part 5'
      ? '<div class="reading-part-intro"><span class="learning-category">PART 5 · INCOMPLETE SENTENCES</span><p>Chọn từ hoặc cụm từ phù hợp nhất để hoàn thành từng câu.</p></div>'
      : documents || reading.passage
        ? `<div class="reading-passage-card"><div class="reading-passage-label">${escapeHtml(reading.part || 'PASSAGE')} · ${
            reading.wordCount || String(reading.passage || '').split(/\s+/).filter(Boolean).length
          } WORDS</div>${documents || `<pre class="reading-passage">${escapeHtml(reading.passage || '')}</pre>`}</div>`
        : '';
  const questions = (reading.questions || [])
    .map((q, i) => {
      const saved = prog.answers?.[i];
      const draftChoice = getPracticeDraftChoice(prog, i);
      const history = getPracticeAttemptHistory(prog, i);
      const attemptLabel = history.length && !saved ? ` · LÀM LẠI LẦN ${history.length + 1}` : '';
      const feedback = saved?.answered
        ? `<p class="exercise-feedback visible">${savedChoiceHistoryMarkup(q, saved)}${escapeHtml(q.explanation)}</p>${practiceRetryActionMarkup(
            'reading',
            id,
            i,
            prog,
            saved
          )}`
        : `<p class="exercise-feedback" hidden></p>${
            history.length
              ? `<small class="practice-retry-hint">Đã lưu ${history.length} lần trước. Bạn đang làm lại câu này.</small>${practiceAttemptHistoryMarkup(prog, i)}`
              : ''
          }`;
      const outcomeRubric = saved?.answered && reading.part === 'Part 5' ? renderOutcomeExplanationRubric('reading-part-5-distractor-explanation', q) : '';
      return `<article class="lesson-exercise reading-question" data-started-at="${Date.now()}" data-reading-question="${i}"><div class="exercise-kicker">CÂU HỎI ${
        i + 1
      }${attemptLabel}</div><h4>${escapeHtml(q.question)}</h4><div class="exercise-choice-grid">${q.choices
        .map(
          (choice, j) =>
            `<button type="button" class="exercise-choice ${saved?.answered && j === q.answerIndex ? 'is-correct' : ''} ${
              savedChoiceWrongClass(q, saved, j) ? 'is-wrong' : ''
            } ${!saved?.answered && draftChoice === j ? 'is-selected' : ''}" data-reading-choice data-reading-id="${escapeHtml(
              id
            )}" data-question-index="${i}" data-choice-index="${j}" data-choice-id="${escapeHtml(choiceIdAt(q, j))}" ${
              saved?.answered ? 'disabled' : ''
            }><span>${String.fromCharCode(65 + j)}</span>${escapeHtml(choice)}</button>`
        )
        .join('')}</div>${feedback}${outcomeRubric}</article>`;
    })
    .join('');
  const vocabMarkup = vocab ? `<section class="detail-section"><h4>Từ vựng TRONG BÀI · NHẤN ĐỂ TRA CỨU</h4><div class="reading-vocab-grid">${vocab}</div></section>` : '';
  const retryToolbar = practiceRetryAllToolbar('reading', id, prog, reading.questions || []) + practiceDraftToolbar('reading', id, prog, reading.questions || []);
  const readerToolbar =
    reading.passage || (reading.documents || []).some(doc => doc.content) || reading.part === 'Part 5'
      ? `<div class="reading-audio-toolbar"><div><strong>Nghe đọc nội dung</strong><small>Đọc giới thiệu Part, câu dẫn, văn bản, câu hỏi và từng lựa chọn A–D theo thứ tự.</small></div><div class="reading-audio-actions"><button type="button" class="secondary-button" data-reading-speak="${escapeHtml(
          id
        )}">▶ Nghe đọc bài</button><button type="button" class="text-button" data-stop-speech>⏹ Dừng</button></div><p class="reading-audio-status" data-reading-audio-status aria-live="polite">Sẵn sàng đọc bài bằng TTS.</p></div>`
      : '';
  const content = `${passageMarkup}${readerToolbar}<details class="translation-details"><summary>Xem bản dịch tiếng Việt</summary><p>${escapeHtml(
    reading.translation || 'Chưa có bản dịch.'
  )}</p></details>${vocabMarkup}<section class="detail-section"><h4>${escapeHtml(
    reading.part || 'READING'
  )} · CÂU HỎI</h4>${retryToolbar}<div class="lesson-exercises">${questions}</div></section><div class="modal-actions"><button class="primary-button" data-ai-reading="${escapeHtml(
    id
  )}">${icon('sparkles', 'ui-icon button-icon')} Phân tích bài đọc bằng Google AI</button></div>`;
  openLearningDetail({
    title: reading.title,
    subtitle: `${reading.part || 'Reading'} · ${reading.documentType || reading.topic} · ${reading.level}`,
    eyebrow: 'READING · TOEIC LEARNING',
    content
  });
  maybeShowPracticeBatchResult('reading', id);
}

export async function answerReadingQuestion(button) {
  return stagePracticeBatchAnswer('reading', button.dataset.readingId, Number(button.dataset.questionIndex), Number(button.dataset.choiceIndex), button);
}

export function renderListeningLibrary() {
  const q = normalizeText($('#listeningSearch')?.value || '');
  const part = $('#listeningPartFilter')?.value || '';
  const level = $('#listeningLevelFilter')?.value || '';
  const list = state.listening.filter(item => {
    if (part && item.part !== part) return false;
    if (level && item.level !== level) return false;
    return (
      !q ||
      normalizeText(
        [item.title, item.topic, item.part, item.level, (item.segments || []).map(x => x.text).join(' '), (item.vocabulary || []).map(x => x.word).join(' ')].join(' ')
      ).includes(q)
    );
  });
  $('#listeningCount').textContent = `${list.length} / ${state.listening.length} bài nghe`;
  $('#listeningCardList').innerHTML = list
    .map(item => {
      const prog = ensurePracticeProgress(state.listeningProgress[item.id] || {});
      const done = countAttemptedPracticeQuestions(prog, (item.questions || []).length);
      const count = (item.questions || []).length;
      const kind = item.part === 'Part 1' ? 'Image Description' : item.part === 'Part 2' ? 'Question–Response' : item.part === 'Part 3' ? 'Conversation' : 'Short Talk';
      return `<article class="learning-card listening-card"><div class="learning-card-top"><span class="learning-category">${escapeHtml(
        item.part
      )} · ${escapeHtml(kind)}</span><span class="learning-level">${escapeHtml(item.level)}</span></div><h3>${escapeHtml(
        item.title
      )}</h3><p>${escapeHtml(item.topic)} · ${(item.segments || []).length} lượt lời · ${count} câu hỏi</p><div class="reading-card-meta"><span>${done}/${count} câu đã làm</span><span>Audio tổng hợp</span></div><div class="learning-card-footer"><small>Listening Practice · ${escapeHtml(
        item.topic
      )}</small><button class="secondary-button" data-listening-open="${escapeHtml(item.id)}">Xem chi tiết <span>→</span></button></div></article>`;
    })
    .join('');
  $('#listeningEmpty').hidden = list.length > 0;
}

export function openListeningDetail(id) {
  stopSpeech();
  const item = state.listening.find(x => x.id === id);
  if (!item) return;
  state.activeListening = id;
  const prog = ensurePracticeProgress(state.listeningProgress[id] || {});
  const questions = (item.questions || [])
    .map((q, i) => {
      const saved = prog.answers?.[i];
      const draftChoice = getPracticeDraftChoice(prog, i);
      const history = getPracticeAttemptHistory(prog, i);
      const attemptLabel = history.length && !saved ? ` · LÀM LẠI LẦN ${history.length + 1}` : '';
      const feedback = saved?.answered
        ? `<p class="exercise-feedback visible">${savedChoiceHistoryMarkup(q, saved)}${escapeHtml(q.explanation)}</p>${practiceRetryActionMarkup(
            'listening',
            id,
            i,
            prog,
            saved
          )}`
        : `<p class="exercise-feedback" hidden></p>${
            history.length
              ? `<small class="practice-retry-hint">Đã lưu ${history.length} lần trước. Bạn đang làm lại câu này.</small>${practiceAttemptHistoryMarkup(prog, i)}`
              : ''
          }`;
      return `<article class="lesson-exercise listening-question" data-started-at="${Date.now()}" data-listening-question="${i}"><div class="exercise-kicker">CÂU HỎI ${
        i + 1
      }${attemptLabel}</div><h4>${escapeHtml(q.question)}</h4><div class="exercise-choice-grid">${q.choices
        .map(
          (choice, j) =>
            `<button type="button" class="exercise-choice ${saved?.answered && j === q.answerIndex ? 'is-correct' : ''} ${
              savedChoiceWrongClass(q, saved, j) ? 'is-wrong' : ''
            } ${!saved?.answered && draftChoice === j ? 'is-selected' : ''}" data-listening-choice data-listening-id="${escapeHtml(
              id
            )}" data-question-index="${i}" data-choice-index="${j}" data-choice-id="${escapeHtml(choiceIdAt(q, j))}" ${
              saved?.answered ? 'disabled' : ''
            }><span>${String.fromCharCode(65 + j)}</span>${item.part === 'Part 1' ? '' : escapeHtml(choice)}</button>`
        )
        .join('')}</div>${feedback}</article>`;
    })
    .join('');
  const transcript = (item.segments || [])
    .map((seg, i) => {
      const isPart1 = item.part === 'Part 1';
      const letter = String.fromCharCode(65 + i);
      return `<div class="transcript-line"><small>${isPart1 ? `OPTION ${letter}` : escapeHtml(seg.speaker || `Speaker ${i + 1}`)}</small><p>${
        isPart1 ? `${letter}. ` : ''
      }${escapeHtml(seg.text)}</p></div>`;
    })
    .join('');
  const transcriptPartMeta = {
    'Part 1': { name: item.topic || item.title || 'Photographs', leadIn: PART1_LEAD_IN_TEXT },
    'Part 2': { name: 'Question–Response', leadIn: 'Now, listen to the question and choose the best response.' },
    'Part 3': { name: 'Conversations', leadIn: 'Now, listen to the conversation and answer the questions.' },
    'Part 4': { name: 'Short Talks', leadIn: 'Now, listen to the talk and answer the questions.' }
  }[item.part];
  const part1LeadInTranscript = transcriptPartMeta
    ? `<div class="transcript-line transcript-part-title"><small>PART TITLE</small><p>${escapeHtml(item.part)}: ${escapeHtml(
        transcriptPartMeta.name
      )}</p></div><div class="transcript-line transcript-lead-in"><small>LEAD-IN</small><p>${escapeHtml(transcriptPartMeta.leadIn)}</p></div>`
    : '';
  const photoSrc = item.part === 'Part 1' ? item.photo : '';
  const illustrationMarkup =
    item.part === 'Part 1' && photoSrc
      ? `<figure class="part1-illustration-frame part1-photo-frame"><img data-photo-id="${escapeHtml(item.id)}" src="${escapeHtml(
          photoSrc
        )}" alt="${escapeHtml(item.imageAlt || item.title)}" loading="eager" decoding="async"><figcaption>ẢNH CHỤP · Quan sát ảnh trước khi nghe</figcaption></figure>`
      : '';
  const vocab = (item.vocabulary || [])
    .map(v => `<button type="button" class="reading-vocab-chip" data-lookup-term="${escapeHtml(v.word)}"><strong>${escapeHtml(displayWord(v.word))}</strong><span>${escapeHtml(v.meaning)}</span></button>`)
    .join('');
  const vocabMarkup = vocab ? `<section class="detail-section"><h4>Từ vựng TRỌNG TÂM</h4><div class="reading-vocab-grid">${vocab}</div></section>` : '';
  const vocabPlayButton = vocab ? `<button type="button" class="secondary-button" data-listening-vocab-play="${escapeHtml(id)}">Đọc từ vựng chậm</button>` : '';
  const playLabel = item.part === 'Part 1' ? 'Nghe bốn mô tả A–D' : 'Nghe toàn bộ';
  const content = `${illustrationMarkup}<div class="listening-player-card"><div class="listening-player-head"><span class="listening-wave">♫</span><div><strong>${escapeHtml(
    item.part
  )} · ${escapeHtml(
    item.type === 'photograph' ? 'Mô tả ảnh' : item.type === 'conversation' ? 'Hội thoại' : item.type === 'talk' ? 'Bài nói ngắn' : 'Câu hỏi – đáp'
  )}</strong><small>${escapeHtml(item.topic)} · ${item.segments.length} lượt lời</small></div></div><div class="listening-player-actions"><button type="button" class="primary-button" data-listening-play="${escapeHtml(
    id
  )}">${icon('volume-2', 'ui-icon button-icon')} ${playLabel}</button>${vocabPlayButton}<button type="button" class="secondary-button" id="listeningPauseToggle" data-listening-pause-toggle disabled aria-label="Tạm dừng phát audio">⏸ Tạm dừng</button></div><div class="listening-player-status" id="listeningPlayerStatus" aria-live="polite">Sẵn sàng phát audio. Bạn nên nghe trước khi mở transcript.</div><div class="listening-speed-row"><label for="listeningSpeed">Tốc độ đọc trong bài này</label><select id="listeningSpeed"><option value="0.75">x0.75 · Chậm</option><option value="0.85">x0.85 · Rõ ràng</option><option value="0.92" selected>x0.92 · Tự nhiên</option><option value="1">x1.0 · Bình thường</option><option value="1.1">x1.1 · Nhanh</option></select></div><p class="tts-inline-note">Giọng nam/nữ, cao độ giọng và khoảng nghỉ được điều chỉnh trong mục Cấu hình → Giọng đọc.</p></div><section class="detail-section"><h4>QUESTIONS · CÂU HỎI NGHE HIỂU</h4><p class="listening-hint">${
    item.part === 'Part 1'
      ? 'Nghe tên chủ đề Part 1, câu dẫn, từng nhãn A–D; mỗi nhãn nghỉ 1,5 giây trước khi đọc mô tả. Quan sát ảnh và chọn mô tả khớp nhất. Transcript chỉ mở sau khi bạn đã làm.'
      : 'Nghe nội dung, sau đó chọn đáp án. Transcript và bản dịch được để bên dưới để bạn tự kiểm tra sau.'
  }</p>${practiceRetryAllToolbar('listening', id, prog, item.questions || [])}${practiceDraftToolbar(
    'listening',
    id,
    prog,
    item.questions || []
  )}<div class="lesson-exercises">${questions}</div></section><details class="transcript-details"><summary>Hiện transcript tiếng Anh</summary><div class="transcript-content">${part1LeadInTranscript}${transcript}</div><p class="transcript-translation"><strong>Dịch nghĩa:</strong> ${
    item.part === 'Part 1' ? 'Bây giờ, hãy nghe bốn câu mô tả. ' : ''
  }${escapeHtml(item.transcriptTranslation || 'Chưa có bản dịch.')}</p></details>${vocabMarkup}<div class="modal-actions"><button class="secondary-button" data-ai-listening="${escapeHtml(
    id
  )}">${icon('sparkles', 'ui-icon button-icon')} Phân tích bài nghe một chiều bằng Google AI</button></div>`;
  openLearningDetail({
    title: item.title,
    subtitle: `${item.part} · ${item.topic} · ${item.level}`,
    eyebrow: 'LISTENING · TOEIC LEARNING',
    content
  });
  maybeShowPracticeBatchResult('listening', id);
}

export async function answerListeningQuestion(button) {
  return stagePracticeBatchAnswer('listening', button.dataset.listeningId, Number(button.dataset.questionIndex), Number(button.dataset.choiceIndex), button);
}
