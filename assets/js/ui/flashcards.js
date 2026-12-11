import {
  $,
  $$,
  icon,
  state,
  uiRefs,
  escapeHtml,
  normalizeText,
  displayWord,
  FLASH_SESSION_SIZE,
  TOPIC_ICON_BY_ID,
  FLASH_TOPIC_META,
  FLASH_TOPIC_GROUPS
} from '../core/state.js?__release=2.96.6';
import { dbSet } from '../core/storage.js?__release=2.96.6';
import { getPrimarySense, getAllPos, posDisplayLabel } from '../core/vocabulary.js?__release=2.96.6';
import { buildFlashSessionPlan } from '../flashcard-session-plan.js?__release=2.96.6';
import { renderAdditionalFlashSenses } from '../flashcard-senses.js?__release=2.96.6';
import {
  showModalLayer,
  openLearningFocus,
  renderPreviewModal,
  showAssessmentResultModal,
  closeAssessmentResultModal,
  setLearningFocusHeader
} from './modal.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';

export function flashTopicCandidates(topic = 'ALL') {
  return topic === 'ALL' ? state.words : state.topicWordIndex.get(topic) || [];
}

export function flashRecord(id) {
  return state.words.find(w => w.id === id) || null;
}

export function flashStats() {
  const vals = Object.values(state.flashProgress || {});
  return {
    known: vals.filter(x => (x.interval || 0) >= 3).length,
    due: vals.filter(x => (x.dueAt || 0) <= Date.now() && (x.reps || 0) > 0).length,
    today: vals.filter(x => x.lastSeen && new Date(x.lastSeen).toDateString() === new Date().toDateString()).length
  };
}

export function renderFlashDailyGoal(stats = flashStats()) {
  const dailyTarget = FLASH_SESSION_SIZE;
  const dailyProgress = Math.min(dailyTarget, stats.today);
  const dailyPercent = Math.round((dailyProgress / dailyTarget) * 100);
  const dailyCount = $('#flashDailyGoalCount');
  const dailyBar = $('#flashDailyGoalBar');
  const dailyTrack = dailyBar?.parentElement;
  const dailyHint = $('#flashDailyGoalHint');
  if (dailyCount) dailyCount.textContent = `${dailyProgress} / ${dailyTarget} từ`;
  if (dailyBar) dailyBar.style.width = `${dailyPercent}%`;
  if (dailyTrack) {
    dailyTrack.setAttribute('aria-valuenow', String(dailyProgress));
    dailyTrack.setAttribute('aria-valuetext', `${dailyProgress} trên ${dailyTarget} từ`);
  }
  if (dailyHint) {
    dailyHint.textContent =
      stats.today >= dailyTarget
        ? 'Bạn đã hoàn thành mục tiêu 10 từ hôm nay. Hãy duy trì nhịp học vừa sức nhé.'
        : `Còn ${dailyTarget - stats.today} từ để hoàn thành mục tiêu hôm nay.`;
  }
}

export function renderFlashHome() {
  const stats = flashStats();
  const known = $('#flashKnownCount');
  const due = $('#flashDueCount');
  const streak = $('#flashStreakCount');
  const mastery = $('#flashcardMasteryLabel');
  if (known) known.textContent = stats.known.toLocaleString('vi-VN');
  if (due) due.textContent = stats.due.toLocaleString('vi-VN');
  if (streak) streak.textContent = stats.today.toLocaleString('vi-VN');
  if (mastery) mastery.textContent = `${stats.known.toLocaleString('vi-VN')} từ đã ghi nhớ`;
  renderFlashDailyGoal(stats);
  uiRefs.handlers.renderDashboardFigmaOverview?.();
}

export function openFlashTopicPreview(topicId = 'ALL') {
  const cat =
    topicId === 'ALL'
      ? { id: 'ALL', label: 'Học tổng hợp', description: 'Trộn 10 từ ưu tiên từ các chủ đề theo mức độ ghi nhớ.' }
      : state.categories.find(c => c.id === topicId) ||
        FLASH_TOPIC_GROUPS.find(g => g.id === topicId) || { id: topicId, label: topicId, description: 'Chủ đề từ vựng TOEIC.' };
  const candidates = flashTopicCandidates(topicId);
  const plan = buildFlashSessionPlan(candidates, state.words, FLASH_SESSION_SIZE);
  const dueCount = candidates.filter(word => {
    const p = state.flashProgress?.[word.id];
    return p && Number(p.reps) > 0 && Number(p.dueAt) <= Date.now();
  }).length;
  const knownCount = candidates.filter(word => (state.flashProgress?.[word.id]?.correct || 0) >= 2).length;
  const sourceSummary = `${plan.selectedTopicCount} từ từ chủ đề · ${plan.supplementalCount} từ bổ sung`;
  renderPreviewModal({
    eyebrow: 'FLASHCARD · XEM TRƯỚC PHIÊN HỌC',
    title: cat.label,
    badges: [topicId === 'ALL' ? 'Tổng hợp' : topicId, `${candidates.length} từ khả dụng`],
    lead: cat.description || 'Ôn tập 10 từ mỗi phiên theo lịch ưu tiên từ đến hạn, từ yếu và từ mới.',
    stats: [
      { label: 'Từ trong chủ đề', value: `${candidates.length.toLocaleString('vi-VN')} từ` },
      { label: 'Số từ mỗi lượt', value: plan.canStart ? `${FLASH_SESSION_SIZE} từ` : `${plan.availableSessionCount}/${FLASH_SESSION_SIZE} từ` },
      { label: 'Nguồn từ trong phiên', value: sourceSummary },
      { label: 'Đã nhớ / Đến hạn', value: `${knownCount} nhớ · ${dueCount} đến hạn` }
    ],
    highlights: [
      plan.canStart
        ? plan.supplementalCount
          ? `Chủ đề có ${plan.topicCount} từ; phiên học lấy ${plan.selectedTopicCount} từ trong chủ đề và bổ sung ${plan.supplementalCount} từ từ thư viện tổng hợp để đủ 10.`
          : 'Phiên học lấy đủ 10 từ trong chủ đề đã chọn.'
        : `Toàn bộ thư viện hiện chỉ đủ ${plan.availableSessionCount}/10 từ khác nhau cho phiên này. Hãy bổ sung từ vựng trước khi bắt đầu.`,
      'Xem trước không làm thay đổi tiến độ hoặc lịch ôn của bạn.',
      'Lật từng thẻ để xem IPA, nghĩa tiếng Việt, ví dụ và collocations.',
      'Cuối phiên có bài kiểm tra nhanh 10 câu để cập nhật lịch ôn.'
    ],
    startLabel: plan.canStart ? 'Bắt đầu 10 từ →' : 'Chưa đủ 10 từ',
    startDisabled: !plan.canStart,
    onStart: () => startFlashSession(topicId)
  });
}

export function renderFlashTopicPicker() {
  const categories = [
    { id: 'ALL', label: 'Học tổng hợp', description: 'Kết hợp từ mới, từ yếu và từ đến hạn theo lịch ghi nhớ.' },
    ...state.categories.map(category => ({ id: category.id, label: category.label, description: category.description || '' })),
    ...FLASH_TOPIC_GROUPS
  ];
  const groupIcons = {
    SALES: 'marketing',
    SUPPLY_CHAIN: 'shipping',
    INSURANCE: 'finance',
    MANUFACTURING: 'facility',
    COMPLAINTS: 'customer',
    PUBLIC_RELATIONS: 'communication',
    RESEARCH: 'technology',
    ENERGY: 'environment',
    SAFETY: 'health',
    PUBLIC_SERVICE: 'legal',
    MEDIA: 'event',
    PROJECT: 'business'
  };
  const cards = categories
    .map(c => {
      const count = flashTopicCandidates(c.id).length;
      const symbol = c.id === 'ALL' ? 'all' : TOPIC_ICON_BY_ID[c.id] || groupIcons[c.id] || 'office';
      return `<button type="button" class="flash-topic-card" data-flash-picker-topic="${escapeHtml(c.id)}" data-flash-topic="${escapeHtml(
        c.id
      )}"${count < 1 ? ' disabled' : ''}><span class="flash-topic-image" aria-hidden="true">${icon(
        `topic-${symbol}`
      )}</span><span class="flash-topic-copy"><strong>${escapeHtml(c.label)}</strong><small>${count.toLocaleString('vi-VN')} từ · ${escapeHtml(
        c.description || 'Học từ vựng theo ngữ cảnh TOEIC.'
      )}</small></span><span class="flash-topic-arrow" aria-hidden="true">${icon('arrow-right')}</span></button>`;
    })
    .join('');
  const layer = $('#modalLayer');
  $('#modalEyebrow').textContent = 'FLASHCARD · CHỌN CHỦ ĐỀ';
  $('#modalTitle').textContent = 'Chọn hành trình học';
  layer.dataset.modalType = 'flash-topic-picker';
  layer.classList.remove('is-practice-review', 'is-auto-advance-wait', 'is-learning-detail');
  $('#closeModal').hidden = false;
  $('#modalContent').innerHTML = `<div class="flash-topic-picker"><p class="flash-topic-picker-intro">Mỗi phiên luôn có đúng 10 từ. Chọn một chủ đề hoặc dùng Học tổng hợp để kết hợp từ theo lịch ghi nhớ.</p><label class="field search-field flash-topic-search"><span aria-hidden="true">${icon(
    'search',
    'ui-icon'
  )}</span><input id="flashTopicSearch" type="search" aria-label="Tìm chủ đề Flashcard" placeholder="Tìm Office, Banking, Travel..." autocomplete="off"></label><div class="flash-topic-grid" id="flashTopicGrid">${cards}</div><p class="flash-topic-picker-empty" id="flashTopicPickerEmpty" hidden>Không tìm thấy chủ đề phù hợp. Hãy thử từ khóa khác.</p></div>`;
  showModalLayer();
  $('#flashTopicGrid')?.addEventListener('click', e => {
    const topic = e.target.closest('[data-flash-picker-topic]');
    if (topic && !topic.disabled) openFlashTopicPreview(topic.dataset.flashPickerTopic);
  });
  requestAnimationFrame(() => $('#flashTopicSearch')?.focus({ preventScroll: true }));
}

export function filterFlashTopicPicker() {
  const input = $('#flashTopicSearch');
  const grid = $('#flashTopicGrid');
  const empty = $('#flashTopicPickerEmpty');
  if (!input || !grid) return;
  const query = normalizeText(input.value);
  let visible = 0;
  grid.querySelectorAll('[data-flash-picker-topic]').forEach(button => {
    const match = !query || normalizeText(`${button.textContent} ${button.dataset.flashPickerTopic}`).includes(query);
    button.hidden = !match;
    if (match) visible++;
  });
  if (empty) empty.hidden = visible > 0;
}

export function flashRankedPool(topic = 'ALL', excludeIds = []) {
  const now = Date.now();
  const excluded = excludeIds instanceof Set ? excludeIds : new Set(excludeIds);
  const pool = flashTopicCandidates(topic).filter(word => !excluded.has(word.id));
  const tieBreak = new Map(pool.map(word => [word.id, Math.random()]));
  const rank = word => {
    const progress = state.flashProgress[word.id] || {};
    const reps = Number(progress.reps) || 0;
    const lapses = Number(progress.lapses) || 0;
    const interval = Number(progress.interval) || 0;
    const dueAt = Number(progress.dueAt) || 0;
    const overdue = reps > 0 && dueAt <= now;
    const weak = reps > 0 && lapses > 0;
    const fresh = reps === 0 && !progress.lastSeen;
    return { bucket: overdue ? 0 : weak ? 1 : fresh ? 2 : 3, lapses, interval, lastSeen: Number(progress.lastSeen) || 0 };
  };
  return pool.sort((a, b) => {
    const left = rank(a);
    const right = rank(b);
    return (
      left.bucket - right.bucket ||
      right.lapses - left.lapses ||
      left.interval - right.interval ||
      left.lastSeen - right.lastSeen ||
      (tieBreak.get(a.id) || 0) - (tieBreak.get(b.id) || 0)
    );
  });
}

export function flashPickBatch(topic = 'ALL', size = FLASH_SESSION_SIZE, exclude = []) {
  const numericSize = Number(size);
  const requested = Number.isFinite(numericSize) ? Math.max(0, Math.min(FLASH_SESSION_SIZE, Math.floor(numericSize))) : FLASH_SESSION_SIZE;
  if (!requested) return [];
  const excluded = new Set(Array.isArray(exclude) ? exclude : []);
  const picked = flashRankedPool(topic, excluded).slice(0, requested);
  if (picked.length < requested && topic !== 'ALL') {
    const skip = new Set([...excluded, ...picked.map(word => word.id)]);
    picked.push(...flashRankedPool('ALL', skip).slice(0, requested - picked.length));
  }
  return picked;
}

export function startFlashSession(topic = 'ALL', includeIds = [], excludeIds = [], options = {}) {
  const reviewOnly = options === true || options?.reviewOnly === true;
  const requestedIds = [...new Set((Array.isArray(includeIds) ? includeIds : []).map(String))].slice(0, FLASH_SESSION_SIZE);
  const selected = requestedIds.map(flashRecord).filter(Boolean);
  const reviewIds = selected.map(word => word.id);
  const blocked = new Set([...reviewIds, ...(Array.isArray(excludeIds) ? excludeIds.map(String) : [])]);
  if (selected.length < FLASH_SESSION_SIZE && !reviewOnly) {
    selected.push(...flashPickBatch(topic, FLASH_SESSION_SIZE - selected.length, [...blocked]));
  }
  const activeCount = reviewOnly ? selected.length : FLASH_SESSION_SIZE;
  if (!activeCount || selected.length !== activeCount) {
    toast(reviewOnly ? 'Không tìm thấy từ cần ôn.' : 'Chủ đề và thư viện hiện tại chưa đủ 10 từ cho một phiên học.', 'error');
    return;
  }
  const topicIds = new Set(flashTopicCandidates(topic).map(word => word.id));
  const reviewSet = new Set(reviewIds);
  const supplementedCount = selected.filter(word => !topicIds.has(word.id) && !reviewSet.has(word.id)).length;
  state.flashSession = {
    topic,
    size: activeCount,
    isTargetedReview: reviewOnly,
    words: selected.slice(0, activeCount),
    batchExcludeIds: [...new Set([...blocked])],
    index: 0,
    flipped: false,
    reviewIds,
    supplementedCount,
    learningFinished: false,
    isFinishingLearning: false
  };
  $('#flashQuiz').hidden = true;
  $('#flashResult').hidden = true;
  $('#flashSession').hidden = false;
  const topicLabel = FLASH_TOPIC_META[topic]?.label || FLASH_TOPIC_GROUPS.find(item => item.id === topic)?.label || 'Học tổng hợp';
  $('#flashSessionTitle').textContent = reviewOnly ? `${topicLabel} · Ôn ${activeCount} từ` : `${topicLabel} · ${FLASH_SESSION_SIZE} từ`;
  $('#flashSessionEyebrow').textContent = reviewOnly
    ? `REVIEW · ÔN ${activeCount} TỪ SAI`
    : reviewIds.length
      ? 'REVIEW · ÔN TỪ CHƯA NHỚ'
      : 'VOCABULARY QUEST';
  renderFlashCard();
  openLearningFocus({
    kind: 'flashcards',
    title: reviewOnly ? `${topicLabel} · Ôn tập` : topicLabel,
    subtitle: reviewOnly
      ? `Chỉ ôn lại ${activeCount} từ bạn vừa trả lời sai. Nếu vẫn sai, các từ này tiếp tục nằm trong hàng đợi ôn.`
      : 'Mỗi phiên học mới gồm đúng 10 từ. Lật thẻ để xem nghĩa, ví dụ và cách dùng.',
    eyebrow: reviewOnly ? `FLASHCARD · ÔN LẠI ${activeCount} TỪ` : 'FLASHCARD · PHIÊN 10 TỪ',
    elements: ['#flashSession', '#flashQuiz', '#flashResult']
  });
}

export async function advanceFlashCard() {
  const ss = state.flashSession;
  if (!ss || ss.isFinishingLearning || ss.learningFinished) return;
  if (!ss.flipped) {
    ss.flipped = true;
    renderFlashCard();
    return;
  }
  ss.index++;
  ss.flipped = false;
  if (ss.index >= ss.words.length) await finishFlashLearning();
  else renderFlashCard();
}

export function flashShuffle(a) {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

export function renderFlashCard() {
  const ss = state.flashSession;
  if (!ss) return;
  const w = ss.words[ss.index];
  if (!w) return;
  const sense = getPrimarySense(w);
  const example = w.examples?.[0] || {};
  const topic = w.topics?.[0] || 'OFFICE';
  const meta = FLASH_TOPIC_META[topic] || FLASH_TOPIC_META.ALL;
  const imagePath =
    typeof w.image === 'string' &&
    w.image.startsWith('./assets/vocabulary/') &&
    !w.image.includes('..') &&
    /\.(webp|avif|jpe?g|png)$/i.test(w.image) &&
    w.imageAlt &&
    w.imageStatus === 'approved'
      ? w.image
      : '';
  const imageMarkup = imagePath
    ? `<div class="flashcard-art"><img loading="lazy" decoding="async" src="${escapeHtml(imagePath)}" alt="${escapeHtml(w.imageAlt)}"></div>`
    : '';
  const additionalSensesMarkup = renderAdditionalFlashSenses(w, posDisplayLabel);
  const activeCount = ss.words.length;
  $('#flashProgressText').textContent = `${ss.index + 1} / ${activeCount}`;
  $('#flashProgressBar').style.width = `${((ss.index + 1) / activeCount) * 100}%`;
  const detailsMarkup = ss.flipped
    ? `<section class="flashcard-details-panel" aria-live="polite"><div class="flashcard-detail-heading"><span class="flash-kicker">MEANING & USAGE</span><span class="flash-detail-status">Mặt sau · ${
        ss.index + 1
      }/${ss.words.length}</span></div><h3>${escapeHtml(sense.meaning_vi || 'Chưa có nghĩa')}</h3><p class="flash-definition">${escapeHtml(
        sense.definition_en || ''
      )}</p>${additionalSensesMarkup}<div class="flash-example"><small>IN CONTEXT</small><p>${escapeHtml(
        example.en || 'Chưa có ví dụ.'
      )}</p><span>${escapeHtml(example.vi || '')}</span></div>${
        (w.collocations || []).length
          ? `<div class="flash-detail-section"><small>Cụm từ thường đi cùng</small><div class="flash-collocations">${w.collocations
              .slice(0, 4)
              .map(x => `<span>${escapeHtml(x)}</span>`)
              .join('')}</div></div>`
          : ''
      }<div class="flash-related-grid"><div><small>ĐỒNG NGHĨA</small><p>${
        (sense.synonyms || []).slice(0, 3).map(escapeHtml).join(' · ') || 'Đang cập nhật'
      }</p></div><div><small>TRÁI NGHĨA</small><p>${
        (sense.antonyms || []).slice(0, 3).map(escapeHtml).join(' · ') || 'Đang cập nhật'
      }</p></div></div>${
        w.verb_forms
          ? `<div class="flash-verb-forms"><span>V1 <b>${escapeHtml(w.verb_forms.v1 || w.word)}</b></span><span>V2 <b>${escapeHtml(
              w.verb_forms.v2 || '—'
            )}</b></span><span>V3 <b>${escapeHtml(w.verb_forms.v3 || '—')}</b></span><span>V-ing <b>${escapeHtml(
              w.verb_forms.ving || '—'
            )}</b></span></div>`
          : ''
      }</section>`
    : '';
  $('#flashcardStage').innerHTML = `<article class="flashcard-stack ${imageMarkup ? 'has-approved-art' : ''} ${
    ss.flipped ? 'is-revealed' : ''
  }"><section class="flashcard-front-panel" data-flash-card tabindex="0" role="button" aria-label="${
    ss.flipped ? 'Chuyển sang từ tiếp theo' : 'Lật thẻ để xem nghĩa'
  }"><div class="flashcard-front-meta"><span class="flash-topic-pill">${escapeHtml(meta.label || topic)}</span><span class="flash-card-count">${
    ss.index + 1
  }/${ss.words.length}</span></div><div class="flashcard-front-layout">${imageMarkup}<div class="flashcard-front-copy"><span class="flash-kicker">${
    ss.flipped ? 'WORD REVIEW' : 'GUESS THE WORD'
  }</span><h2><span class="hl-word">${escapeHtml(displayWord(w.word))}</span></h2><p class="flash-ipa">${escapeHtml(
    w.phonetic?.us || 'Chưa có IPA'
  )} · ${escapeHtml(getAllPos(w).join(' / ') || 'Vocabulary')}</p><p class="flash-tap-hint">${
    ss.flipped ? 'Từ đã được lật · xem phần giải nghĩa bên dưới' : 'Hãy thử đoán nghĩa và cách dùng trước khi lật thẻ.'
  }</p></div></div></section>${detailsMarkup}<div class="flashcard-buttons"><button class="secondary-button" data-flash-speak="${escapeHtml(
    w.word
  )}">🔊 Nghe phát âm</button><button class="primary-button" data-flash-flip>${ss.flipped ? 'Từ tiếp theo' : 'Lật thẻ xem nghĩa'} ${
    ss.flipped ? '→' : '↻'
  }</button></div></article>`;
  const sessionHint = ss.isTargetedReview
    ? `Đang ôn riêng ${ss.words.length} từ trả lời sai · không thêm từ mới.`
    : ss.supplementedCount
      ? `Chủ đề chưa đủ 10 từ · đã bổ sung ${ss.supplementedCount} từ từ thư viện tổng hợp.`
      : ss.reviewIds.length
        ? 'Ưu tiên từ bạn chưa nhớ · phiên vẫn đủ 10 từ.'
        : '10 từ cố định · ưu tiên từ đến hạn, từ yếu và từ mới.';
  $('#flashSessionActions').innerHTML = `<button class="text-button" data-flash-exit>Thoát lượt học</button><span class="muted" role="status">${
    ss.flipped ? 'Đọc ví dụ và nghe phát âm trước khi tiếp tục.' : sessionHint
  }</span>`;
}

export async function finishFlashLearning() {
  const ss = state.flashSession;
  if (!ss || ss.learningFinished || ss.isFinishingLearning) return;
  const expectedSize = ss.size || ss.words.length;
  if (!expectedSize || ss.words.length !== expectedSize || (!ss.isTargetedReview && expectedSize !== FLASH_SESSION_SIZE)) {
    toast('Số từ trong phiên không hợp lệ. Hãy chọn lại chủ đề.', 'error');
    return;
  }
  ss.isFinishingLearning = true;
  const completedAt = Date.now();
  ss.words.forEach(word => {
    const progress = state.flashProgress[word.id] || {};
    progress.lastSeen = completedAt;
    progress.reps = (progress.reps || 0) + 1;
    progress.dueAt = completedAt + Math.max(1, progress.interval || 1) * 86400000;
    state.flashProgress[word.id] = progress;
  });
  await dbSet('flashProgress', state.flashProgress);
  ss.learningFinished = true;
  ss.isFinishingLearning = false;
  renderFlashDailyGoal();
  ss.quiz = flashShuffle(ss.words);
  state.flashQuizIndex = 0;
  state.flashQuizAnswers = [];
  $('#flashSession').hidden = true;
  $('#flashQuiz').hidden = false;
  renderFlashQuiz();
  $('#flashQuiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function renderFlashQuiz() {
  const ss = state.flashSession;
  if (!ss?.quiz) return;
  const i = state.flashQuizIndex;
  if (i >= ss.quiz.length) {
    void finishFlashQuiz();
    return;
  }
  const w = ss.quiz[i];
  const correct = getPrimarySense(w).meaning_vi || '';
  const pool = flashShuffle(
    state.words
      .filter(x => x.id !== w.id)
      .map(x => getPrimarySense(x).meaning_vi)
      .filter(x => x && x !== correct)
  );
  const choices = flashShuffle([correct, ...[...new Set(pool)].slice(0, 3)]);
  $('#flashQuizProgress').textContent = `${i + 1} / ${ss.quiz.length}`;
  $('#flashQuizStage').innerHTML = `<div class="flash-quiz-question"><span class="flash-kicker">QUESTION ${
    i + 1
  }</span><h2><span class="hl-word">${escapeHtml(displayWord(w.word))}</span></h2><p>${escapeHtml(
    w.phonetic?.us || ''
  )} · Chọn nghĩa chính xác nhất</p><div class="flash-quiz-choices">${choices
    .map((c, j) => `<button class="flash-quiz-choice" data-flash-answer="${encodeURIComponent(c)}"><b>${String.fromCharCode(65 + j)}</b>${escapeHtml(c)}</button>`)
    .join('')}</div></div>`;
  $('#flashQuizActions').innerHTML = '<span class="muted">Chọn một đáp án để tiếp tục.</span>';
}

export async function answerFlashQuiz(encoded) {
  const ss = state.flashSession;
  const w = ss?.quiz?.[state.flashQuizIndex];
  if (!w) return;
  const answer = decodeURIComponent(encoded);
  const correct = getPrimarySense(w).meaning_vi || '';
  const ok = normalizeText(answer) === normalizeText(correct);
  if (state.flashQuizAnswers.some(entry => entry.id === w.id)) return;
  state.flashQuizAnswers.push({ id: w.id, choice: answer, correct: ok, answeredAt: Date.now() });
  const buttons = $$('#flashQuizStage [data-flash-answer]');
  buttons.forEach(button => {
    button.disabled = true;
    if (decodeURIComponent(button.dataset.flashAnswer) === answer) button.classList.add('is-selected');
  });
  if (state.flashQuizIndex < ss.quiz.length - 1) {
    $('#flashQuizActions').innerHTML =
      '<p class="assessment-draft-note">Đã ghi nhận lựa chọn. Đáp án sẽ được chấm sau khi hoàn thành toàn bộ lượt.</p><button type="button" class="primary-button" data-flash-quiz-next>Câu tiếp theo →</button>';
  } else {
    await finishFlashQuiz();
  }
}

export async function finishFlashQuiz() {
  const ss = state.flashSession;
  if (!ss || state.flashQuizAnswers.length !== ss.quiz.length || state.pendingFlashQuizResult) return;
  const answers = state.flashQuizAnswers.map(item => ({ ...item }));
  const correct = answers.filter(item => item.correct).length;
  state.pendingFlashQuizResult = { answers, total: ss.quiz.length, completedAt: Date.now() };
  showAssessmentResultModal({
    eyebrow: 'FLASH QUIZ · SESSION COMPLETE',
    title: 'Bạn đã hoàn thành lượt kiểm tra',
    correct,
    incorrect: answers.length - correct,
    total: answers.length,
    description: 'Toàn bộ lựa chọn đã được ghi nhận. Xác nhận để cập nhật lịch ôn và xem đáp án từng câu.'
  });
}

export async function confirmFlashQuizResult() {
  const pending = state.pendingFlashQuizResult;
  const ss = state.flashSession;
  if (!pending || !ss) return;
  for (const answer of pending.answers) {
    const progress = state.flashProgress[answer.id] || {};
    if (answer.correct) {
      progress.correct = (progress.correct || 0) + 1;
      progress.interval = Math.min(30, Math.max(1, (progress.interval || 0) * 2 || 2));
      progress.lapses = Math.max(0, (progress.lapses || 0) - 1);
      progress.dueAt = Date.now() + progress.interval * 86400000;
    } else {
      progress.lapses = (progress.lapses || 0) + 1;
      progress.interval = 0;
      progress.dueAt = Date.now() + 60000;
    }
    progress.lastQuiz = answer.answeredAt || Date.now();
    state.flashProgress[answer.id] = progress;
  }
  await dbSet('flashProgress', state.flashProgress);
  uiRefs.handlers.recordRobotAnswerBatch?.(pending.answers);

  const good = pending.answers.filter(item => item.correct);
  const wrong = pending.answers.filter(item => !item.correct);
  const pct = Math.round((good.length / Math.max(1, pending.answers.length)) * 100);
  const wrongIds = wrong.map(item => item.id);
  $('#flashResult').classList.remove('is-all-correct', 'is-mixed', 'is-all-wrong');
  $('#flashResult').classList.add(good.length === pending.answers.length ? 'is-all-correct' : good.length === 0 ? 'is-all-wrong' : 'is-mixed');
  ss.pendingWrongIds = wrongIds;
  state.pendingFlashQuizResult = null;
  closeAssessmentResultModal();
  $('#flashQuiz').hidden = true;
  $('#flashResult').hidden = false;
  setLearningFocusHeader('Hoàn thành lượt học', 'Xem kết quả và đối chiếu từng câu trước khi chọn lượt tiếp theo.', 'FLASHCARD · SESSION REVIEW');

  const reviewLabel = `Ôn lại ${wrong.length} từ sai`;
  const reviewRows = pending.answers
    .map((answer, index) => {
      const word = ss.quiz.find(item => item.id === answer.id);
      const correctMeaning = getPrimarySense(word || {}).meaning_vi || 'Chưa có nghĩa';
      return `<article class="flash-quiz-review-row ${answer.correct ? 'is-correct' : 'is-wrong'}"><div><strong>${index + 1}. ${escapeHtml(
        displayWord(word?.word || answer.id)
      )}</strong><span>${answer.correct ? 'Đúng' : 'Chưa đúng'}</span></div><p>Bạn chọn: ${escapeHtml(answer.choice)}</p><p>Đáp án: ${escapeHtml(
        correctMeaning
      )}</p></article>`;
    })
    .join('');
  const nextActions = wrong.length
    ? `<button class="primary-button" data-flash-review-wrong>${reviewLabel}</button><button class="secondary-button" data-flash-next-batch>Học tiếp 10 từ</button>`
    : '<button class="primary-button" data-flash-next-batch>Học tiếp 10 từ</button>';
  $('#flashResult').innerHTML = `
  <div class="flash-result-emoji">${pct >= 80 ? '🏆' : pct >= 60 ? '✨' : '💪'}</div>
  <span class="flash-kicker">SESSION COMPLETE · ${pending.answers.length} WORDS</span>
  <h2>${pct >= 80 ? 'Quá tốt! Bạn đang tiến bộ.' : pct >= 60 ? 'Làm tốt! Hãy củng cố thêm.' : 'Đừng lo, sai là một phần của việc ghi nhớ.'}</h2>
  <div class="flash-score"><strong>${good.length}/${pending.answers.length}</strong><span>${pct}% chính xác · ${wrong.length} câu cần củng cố</span></div>
  <div class="flash-result-bar" role="progressbar" aria-label="Độ chính xác phiên học" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
  <section class="flash-quiz-review"><h3>Đối chiếu câu trả lời</h3>${reviewRows}</section>
  <p>${
    wrong.length
      ? `Có ${wrong.length} từ cần ôn lại. Những từ này sẽ được ưu tiên ở lượt tiếp theo.`
      : ss.isTargetedReview
        ? `Bạn đã ôn đúng cả ${pending.answers.length} từ. Các từ này đã được cập nhật lịch ôn tiếp theo.`
        : 'Bạn đã hoàn thành cả 10 từ rất tốt. Lượt tiếp theo sẽ tiếp tục theo lịch ưu tiên.'
  }</p>
  <div class="flash-result-actions">${nextActions}<button class="text-button" data-flash-home>Về chọn chủ đề</button></div>`;
  renderFlashHome();
}
