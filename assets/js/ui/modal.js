import { $, $$, icon, state, uiRefs, escapeHtml, normalizedAnswer, displayWord } from '../core/state.js?__release=2.96.6';
import { dbSet, savePracticeSession } from '../core/storage.js?__release=2.96.6';
import {
  getAllPos,
  getWordSource,
  topicsMarkup,
  posDisplayLabel,
  posCodes,
  normalizeRecord,
  recordSignature,
  persistPersonalVocabulary,
  lookupWord
} from '../core/vocabulary.js?__release=2.96.6';
import { stopSpeech } from '../core/tts.js?__release=2.96.6';
import { toast, clearBackgroundToasts } from './toast.js?__release=2.96.6';

export function isUsableFocusTarget(node) {
  if (!node || node === document.body || node.isConnected === false || node.hidden || node.disabled || node.inert) return false;
  if (node.getAttribute?.('aria-disabled') === 'true') return false;
  if (node.matches?.(':disabled')) return false;
  if (node.closest?.('[hidden], [inert], [aria-hidden="true"]')) return false;
  const style = typeof getComputedStyle === 'function' ? getComputedStyle(node) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  return true;
}

export function focusActivePageFallback() {
  const heading = $(`#page-${state.activePage} .page-heading h1`) || $(`#page-${state.activePage} h1`) || $('#main-content');
  if (!heading) return false;
  if (!heading.hasAttribute?.('tabindex')) heading.setAttribute?.('tabindex', '-1');
  heading.focus?.({ preventScroll: true });
  return true;
}

export function findFocusTargetReplacement(target) {
  const topic = target?.getAttribute?.('data-flash-topic');
  if (topic !== null && topic !== undefined) {
    return $$('[data-flash-topic]').find(node => node.getAttribute?.('data-flash-topic') === topic && isUsableFocusTarget(node)) || null;
  }
  return null;
}

export function focusTargetOrFallback(target) {
  if (isUsableFocusTarget(target)) {
    target.focus?.({ preventScroll: true });
    return true;
  }
  const replacement = findFocusTargetReplacement(target);
  if (isUsableFocusTarget(replacement)) {
    replacement.focus?.({ preventScroll: true });
    return true;
  }
  return focusActivePageFallback();
}

export function setModalBackgroundInert(enabled) {
  if (enabled) {
    if (uiRefs.modalBackgroundSnapshots) return;
    const targets = [$('.app-frame'), $('#quickHelp'), $('.mobile-bottom-nav')].filter(Boolean);
    uiRefs.modalBackgroundSnapshots = targets.map(node => ({
      node,
      inert: !!node.inert,
      ariaHidden: node.getAttribute?.('aria-hidden') ?? null
    }));
    for (const entry of uiRefs.modalBackgroundSnapshots) {
      entry.node.inert = true;
      entry.node.setAttribute?.('aria-hidden', 'true');
    }
    return;
  }
  if (!uiRefs.modalBackgroundSnapshots) return;
  for (const entry of uiRefs.modalBackgroundSnapshots) {
    entry.node.inert = entry.inert;
    if (entry.ariaHidden === null) entry.node.removeAttribute?.('aria-hidden');
    else entry.node.setAttribute?.('aria-hidden', entry.ariaHidden);
  }
  uiRefs.modalBackgroundSnapshots = null;
}

export function modalFocusableElements() {
  const layer = $('#modalLayer');
  if (!layer || layer.hidden) return [];
  const selector =
    'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable]:not([contenteditable="false"]),audio[controls],video[controls],[tabindex]:not([tabindex="-1"])';
  return [...layer.querySelectorAll(selector)].filter(node => {
    if (!isUsableFocusTarget(node)) return false;
    const tabindex = node.getAttribute?.('tabindex');
    if (tabindex !== null && tabindex !== undefined && Number(tabindex) > 0) return false;
    if (typeof node.getClientRects === 'function' && node.getClientRects().length === 0) return false;
    if (node.matches?.('input[type="radio"]') && node.name) {
      const checked = [...layer.querySelectorAll('input[type="radio"]')].find(item => item.name === node.name && item.checked);
      if (checked && checked !== node) return false;
    }
    return true;
  });
}

export function focusModalLayer() {
  const layer = $('#modalLayer');
  if (!layer) return;
  const target = modalFocusableElements()[0] || layer.querySelector('[role="dialog"]') || layer;
  target.focus?.({ preventScroll: true });
}

export function handleModalLayerKeydown(event) {
  const layer = $('#modalLayer');
  if (!layer || layer.hidden || event.key !== 'Tab') return;
  const focusables = modalFocusableElements();
  if (!focusables.length) {
    event.preventDefault();
    (layer.querySelector('[role="dialog"]') || layer).focus?.({ preventScroll: true });
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !layer.contains(active))) {
    event.preventDefault();
    last.focus?.({ preventScroll: true });
  } else if (!event.shiftKey && (active === last || !layer.contains(active))) {
    event.preventDefault();
    first.focus?.({ preventScroll: true });
  }
}

export function handleModalLayerFocusIn(event) {
  const layer = $('#modalLayer');
  if (!layer || layer.hidden || layer.contains(event.target)) return;
  focusModalLayer();
}

export function restoreModalFocus() {
  const target = uiRefs.modalReturnFocusTarget;
  uiRefs.modalReturnFocusTarget = null;
  focusTargetOrFallback(target);
}

export function learningFocusFocusableElements() {
  const dialog = $('#learningFocusDialog');
  if (!dialog || !uiRefs.learningFocusState.active) return [];
  const selector =
    'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable]:not([contenteditable="false"]),audio[controls],video[controls],[tabindex]:not([tabindex="-1"])';
  return [...dialog.querySelectorAll(selector)].filter(node => {
    if (!isUsableFocusTarget(node)) return false;
    const tabindex = node.getAttribute?.('tabindex');
    if (tabindex !== null && tabindex !== undefined && Number(tabindex) > 0) return false;
    if (typeof node.getClientRects === 'function' && node.getClientRects().length === 0) return false;
    return true;
  });
}

export function focusLearningFocusDialog() {
  const dialog = $('#learningFocusDialog');
  if (!dialog) return;
  const target = learningFocusFocusableElements()[0] || dialog;
  target.focus?.({ preventScroll: true });
}

export function handleLearningFocusKeydown(event) {
  const dialog = $('#learningFocusDialog');
  const modal = $('#modalLayer');
  if (!uiRefs.learningFocusState.active || !dialog || (modal && !modal.hidden) || event.key !== 'Tab') return;
  const focusables = learningFocusFocusableElements();
  if (!focusables.length) {
    event.preventDefault();
    dialog.focus?.({ preventScroll: true });
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !dialog.contains(active))) {
    event.preventDefault();
    last.focus?.({ preventScroll: true });
  } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
    event.preventDefault();
    first.focus?.({ preventScroll: true });
  }
}

export function handleLearningFocusFocusIn(event) {
  const dialog = $('#learningFocusDialog');
  const modal = $('#modalLayer');
  if (!uiRefs.learningFocusState.active || !dialog || (modal && !modal.hidden) || dialog.contains(event.target)) return;
  focusLearningFocusDialog();
}

export function setLearningFocusHeader(title, subtitle = '', eyebrow = 'Phiên học tập trung') {
  const titleNode = $('#learningFocusTitle');
  const subNode = $('#learningFocusSubtitle');
  const eyeNode = $('#learningFocusEyebrow');
  if (titleNode) titleNode.textContent = title || 'Không gian học tập';
  if (subNode) subNode.textContent = subtitle || 'Tập trung vào nội dung đang học.';
  if (eyeNode) eyeNode.textContent = eyebrow;
}

export function showModalLayer() {
  const root = $('#learningFocusBackdrop');
  const layer = $('#modalLayer');
  const focusDialog = $('#learningFocusDialog');
  if (!root || !layer) return;
  clearBackgroundToasts({ includeEphemeral: true });
  const opening = layer.hidden;
  if (opening) uiRefs.modalReturnFocusTarget = document.activeElement || null;
  setModalBackgroundInert(true);
  if (!uiRefs.learningFocusState.active) root.classList.add('is-modal-only');
  root.hidden = false;
  layer.hidden = false;
  layer.setAttribute('aria-hidden', 'false');
  if (focusDialog) {
    focusDialog.setAttribute('aria-hidden', 'true');
    focusDialog.inert = true;
  }
  document.body.classList.add('has-modal-overlay');
  if (opening || !layer.contains(document.activeElement)) focusModalLayer();
}

export function hideModalLayer() {
  const root = $('#learningFocusBackdrop');
  const layer = $('#modalLayer');
  const focusDialog = $('#learningFocusDialog');
  const wasVisible = !!layer && !layer.hidden;
  if (layer) {
    layer.hidden = true;
    layer.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('has-modal-overlay');
  if (root?.classList.contains('is-modal-only')) {
    root.classList.remove('is-modal-only');
    root.hidden = true;
  }
  if (focusDialog) {
    focusDialog.setAttribute('aria-hidden', 'false');
    focusDialog.inert = false;
  }
  if (!uiRefs.learningFocusState.active) setModalBackgroundInert(false);
  if (wasVisible) restoreModalFocus();
}

export function openLearningFocus({ kind = 'study', title, subtitle, eyebrow, elements = [] } = {}) {
  const backdrop = $('#learningFocusBackdrop');
  const host = $('#learningFocusContent');
  if (!backdrop || !host) return;
  clearBackgroundToasts({ includeEphemeral: true });
  if (!uiRefs.learningFocusState.active) {
    uiRefs.learningFocusState = { active: true, kind, nodes: [], returnFocusTarget: document.activeElement || null };
  } else if (kind) {
    uiRefs.learningFocusState.kind = kind;
  }
  setModalBackgroundInert(true);
  setLearningFocusHeader(title, subtitle, eyebrow);
  for (const selector of elements) {
    const node = typeof selector === 'string' ? $(selector) : selector;
    if (!node || uiRefs.learningFocusState.nodes.some(x => x.node === node)) continue;
    const placeholder = document.createComment(`learning-focus:${node.id || node.className || 'panel'}`);
    node.parentNode?.insertBefore(placeholder, node);
    uiRefs.learningFocusState.nodes.push({ node, placeholder });
    host.append(node);
  }
  backdrop.classList.remove('is-modal-only');
  backdrop.hidden = false;
  document.body.classList.add('has-learning-focus');
  requestAnimationFrame(() => $('#learningFocusClose')?.focus({ preventScroll: true }));
}

export function openLearningDetail({
  kind = 'learning-detail',
  title,
  subtitle = 'Học theo cùng một không gian; nội dung dài sẽ cuộn trong khung chung.',
  eyebrow = 'TOEIC LEARNING',
  content
} = {}) {
  const node = $('#modalContent');
  if (!node) return;
  stopSpeech();
  node.innerHTML = `<div class="learning-detail-surface">${content || ''}</div>`;
  hideModalLayer();
  $('#modalLayer')?.classList.remove('is-learning-detail');
  openLearningFocus({ kind, title, subtitle, eyebrow, elements: [node] });
}

export function resetModalLayer() {
  const layer = $('#modalLayer');
  if (!layer) return;
  stopSpeech();
  uiRefs.pendingPreviewAction = null;
  layer.classList.remove('is-practice-review', 'is-auto-advance-wait', 'is-learning-detail');
  delete layer.dataset.modalType;
  $('#closeModal').hidden = false;
  $('#closeModal').setAttribute('aria-label', 'Đóng cửa sổ');
  $('#closeModal').removeAttribute('title');
  hideModalLayer();
  $('#modalContent').innerHTML = '';
}

export async function confirmPendingAssessmentResult({ openReviewForSingle = false } = {}) {
  if (state.modalActionInProgress) return;
  state.modalActionInProgress = true;
  try {
    if (state.pendingPracticeBatch) await uiRefs.handlers.confirmPracticeBatchResult?.();
    else if (state.pendingFoundationAssessment) await uiRefs.handlers.confirmFoundationAssessmentResult?.();
    else if (state.pendingSinglePractice) await uiRefs.handlers.confirmSinglePracticeResult?.({ openReview: openReviewForSingle });
    else if (state.pendingFlashQuizResult) await uiRefs.handlers.confirmFlashQuizResult?.();
    else if (state.pendingPlacementResult) {
      state.pendingPlacementResult = false;
      closeAssessmentResultModal();
      uiRefs.handlers.finalizePlacementDiagnostic?.();
    } else if (state.pendingMockResult) await uiRefs.handlers.confirmMockExamResult?.();
    else closeAssessmentResultModal();
  } catch (error) {
    console.error('Không thể hoàn tất bước kết quả:', error);
    toast(`Chưa thể hoàn tất kết quả: ${error?.message || 'Lỗi lưu dữ liệu'}. Hãy thử lại.`, 'error');
  } finally {
    state.modalActionInProgress = false;
  }
}

export function closeModal() {
  const layer = $('#modalLayer');
  if (!layer || layer.hidden) return;
  const modalType = layer.dataset.modalType || '';
  if (modalType === 'assessment-result') {
    void confirmPendingAssessmentResult({ openReviewForSingle: false });
    return;
  }
  if (modalType === 'practice-review') {
    void uiRefs.handlers.dismissPracticeReviewModal?.().catch(error => {
      console.error(error);
      toast('Không thể lưu trạng thái câu hỏi. Hãy thử lại.', 'error');
    });
    return;
  }
  if (modalType === 'practice-wait') {
    void uiRefs.handlers.cancelAutoAdvanceWait?.().catch(error => {
      console.error(error);
      toast('Không thể hủy tự chuyển câu. Hãy thử lại.', 'error');
    });
    return;
  }
  if (
    state.pendingPracticeBatch ||
    state.pendingFoundationAssessment ||
    state.pendingSinglePractice ||
    state.pendingFlashQuizResult ||
    state.pendingPlacementResult ||
    state.pendingMockResult
  ) {
    void confirmPendingAssessmentResult({ openReviewForSingle: false });
    return;
  }
  if (state.practiceReviewPending) {
    void uiRefs.handlers.dismissPracticeReviewModal?.();
    return;
  }
  if (state.autoAdvanceWaiting) {
    void uiRefs.handlers.cancelAutoAdvanceWait?.();
    return;
  }
  resetModalLayer();
}

export function closeLearningFocus() {
  if (uiRefs.assessmentResultFocusState) {
    void confirmPendingAssessmentResult({ openReviewForSingle: false });
    return false;
  }
  if ($('#modalLayer') && !$('#modalLayer').hidden) {
    closeModal();
    return false;
  }
  if (
    state.practiceReviewPending ||
    state.autoAdvanceWaiting ||
    state.pendingPracticeBatch ||
    state.pendingFoundationAssessment ||
    state.pendingSinglePractice ||
    state.pendingFlashQuizResult ||
    state.pendingPlacementResult ||
    state.pendingMockResult
  ) {
    toast('Hãy hoàn tất hoặc đóng an toàn bước kết quả hiện tại trước khi rời phần đang làm.', 'error');
    return false;
  }
  if (!uiRefs.learningFocusState.active) return true;
  const kind = uiRefs.learningFocusState.kind;
  const returnFocusTarget = uiRefs.learningFocusState.returnFocusTarget;
  for (const entry of [...uiRefs.learningFocusState.nodes].reverse()) {
    const { node, placeholder } = entry;
    if (placeholder?.parentNode) {
      placeholder.parentNode.insertBefore(node, placeholder);
      placeholder.remove();
    }
  }
  uiRefs.learningFocusState = { active: false, kind: '', nodes: [], returnFocusTarget: null };
  $('#learningFocusBackdrop').hidden = true;
  document.body.classList.remove('has-learning-focus');
  setModalBackgroundInert(false);
  if (kind === 'flashcards') {
    ['#flashSession', '#flashQuiz', '#flashResult'].forEach(sel => {
      const el = $(sel);
      if (el) el.hidden = true;
    });
    state.flashSession = null;
    state.flashQuizAnswers = [];
    state.flashQuizIndex = 0;
    uiRefs.handlers.renderFlashHome?.();
  }
  if (kind === 'practice') {
    uiRefs.handlers.pauseAutoAdvance?.();
    const panel = $('.quiz-panel');
    if (panel) panel.hidden = true;
  }
  if (kind === 'learning-detail') {
    stopSpeech();
    const content = $('#modalContent');
    if (content) content.innerHTML = '';
    state.activeGrammarLesson = null;
    state.activeReading = null;
    state.activeListening = null;
  }
  focusTargetOrFallback(returnFocusTarget);
  return true;
}

export function assessmentConfettiMarkup() {
  return `<div class="assessment-result-confetti" aria-hidden="true">${Array.from(
    { length: 22 },
    (_, i) =>
      `<i style="--confetti-index:${i};--confetti-x:${(i * 37) % 100}%;--confetti-delay:${(i % 7) * 0.08}s;--confetti-rotation:${(i * 41) % 360}deg"></i>`
  ).join('')}</div>`;
}

export function assessmentResultBodyMarkup({
  correct = 0,
  incorrect = 0,
  total = 0,
  description = 'Bạn đã trả lời hết câu hỏi trong lượt này.'
} = {}) {
  return `${assessmentConfettiMarkup()}<p>${escapeHtml(description)}</p><div class="assessment-result-stats"><article><strong>${correct}</strong><span>Đúng</span></article><article><strong>${incorrect}</strong><span>Chưa đúng</span></article><article><strong>${total}</strong><span>Tổng câu</span></article></div><p class="assessment-result-note">Đáp án và phần giải thích chỉ mở sau khi bạn xác nhận.</p><div class="assessment-result-actions"><button type="button" class="primary-button" data-assessment-confirm>Xác nhận &amp; xem đáp án</button></div>`;
}

export function showAssessmentResultInLearningFocus({ eyebrow, title, bodyMarkup } = {}) {
  const backdrop = $('#learningFocusBackdrop');
  const dialog = $('#learningFocusDialog');
  const host = $('#learningFocusContent');
  const close = $('#learningFocusClose');
  if (!uiRefs.learningFocusState.active || !backdrop || backdrop.hidden || !dialog || !host) return false;
  hideModalLayer();
  if (!uiRefs.assessmentResultFocusState) {
    const titleNode = $('#learningFocusTitle');
    const subtitleNode = $('#learningFocusSubtitle');
    const eyebrowNode = $('#learningFocusEyebrow');
    uiRefs.assessmentResultFocusState = {
      header: {
        title: titleNode?.textContent || 'Không gian học tập',
        subtitle: subtitleNode?.textContent || 'Tập trung vào nội dung đang học.',
        eyebrow: eyebrowNode?.textContent || 'Phiên học tập trung'
      },
      close: { ariaLabel: close?.getAttribute('aria-label'), title: close?.getAttribute('title') },
      children: [...host.children].map(node => ({
        node,
        hidden: node.hidden,
        inert: node.inert,
        ariaHidden: node.getAttribute('aria-hidden')
      })),
      panel: null
    };
    for (const entry of uiRefs.assessmentResultFocusState.children) {
      entry.node.hidden = true;
      entry.node.inert = true;
      entry.node.setAttribute('aria-hidden', 'true');
    }
  } else {
    uiRefs.assessmentResultFocusState.panel?.remove();
  }
  const panel = document.createElement('section');
  panel.className = 'assessment-result-modal assessment-result-inline';
  panel.innerHTML = bodyMarkup;
  host.append(panel);
  uiRefs.assessmentResultFocusState.panel = panel;
  setLearningFocusHeader(title, 'Kết quả đã sẵn sàng. Xác nhận để xem đáp án và phần giải thích.', eyebrow);
  close?.setAttribute('aria-label', 'Xác nhận kết quả');
  close?.removeAttribute('title');
  dialog.setAttribute('aria-hidden', 'false');
  host.scrollTop = 0;
  panel.querySelector('[data-assessment-confirm]')?.focus();
  return true;
}

export function restoreAssessmentResultLearningFocus() {
  const snapshot = uiRefs.assessmentResultFocusState;
  if (!snapshot) return false;
  snapshot.panel?.remove();
  for (const entry of snapshot.children) {
    entry.node.hidden = entry.hidden;
    entry.node.inert = entry.inert;
    if (entry.ariaHidden === null) entry.node.removeAttribute('aria-hidden');
    else entry.node.setAttribute('aria-hidden', entry.ariaHidden);
  }
  setLearningFocusHeader(snapshot.header.title, snapshot.header.subtitle, snapshot.header.eyebrow);
  const close = $('#learningFocusClose');
  if (close) {
    if (snapshot.close.ariaLabel === null) close.removeAttribute('aria-label');
    else close.setAttribute('aria-label', snapshot.close.ariaLabel);
    if (snapshot.close.title === null) close.removeAttribute('title');
    else close.setAttribute('title', snapshot.close.title);
  }
  uiRefs.assessmentResultFocusState = null;
  return true;
}

export function showAssessmentResultModal({
  eyebrow = 'SESSION COMPLETE',
  title = 'Bạn đã hoàn thành',
  correct = 0,
  incorrect = 0,
  total = 0,
  description = 'Bạn đã trả lời hết câu hỏi trong lượt này.'
} = {}) {
  const bodyMarkup = assessmentResultBodyMarkup({ correct, incorrect, total, description });
  if (showAssessmentResultInLearningFocus({ eyebrow, title, bodyMarkup })) return;
  $('#modalEyebrow').textContent = eyebrow;
  $('#modalTitle').textContent = title;
  $('#modalLayer').classList.remove('is-practice-review', 'is-auto-advance-wait', 'is-learning-detail');
  $('#closeModal').hidden = false;
  $('#modalLayer').dataset.modalType = 'assessment-result';
  $('#modalContent').innerHTML = `<section class="assessment-result-modal">${bodyMarkup}</section>`;
  showModalLayer();
  $('#closeModal').focus();
}

export function closeAssessmentResultModal() {
  if (restoreAssessmentResultLearningFocus()) return;
  resetModalLayer();
}

export async function handleAssessmentResultSurfaceAction(e) {
  const confirmAssessment = e.target.closest?.('[data-assessment-confirm]');
  if (confirmAssessment) {
    await confirmPendingAssessmentResult({ openReviewForSingle: true });
    return true;
  }
  return false;
}

export function renderPreviewModal({
  eyebrow = 'PREVIEW',
  title = '',
  badges = [],
  lead = '',
  stats = [],
  highlights = [],
  startLabel = 'Bắt đầu học →',
  startDisabled = false,
  onStart = null
} = {}) {
  const layer = $('#modalLayer');
  const content = $('#modalContent');
  if (!layer || !content) return;
  uiRefs.pendingPreviewAction = typeof onStart === 'function' ? onStart : null;
  $('#modalEyebrow').textContent = eyebrow;
  $('#modalTitle').textContent = title;
  layer.classList.remove('is-practice-review', 'is-auto-advance-wait', 'is-learning-detail');
  layer.dataset.modalType = 'learning-preview';
  $('#closeModal').hidden = false;
  $('#closeModal').setAttribute('aria-label', 'Đóng xem trước');
  const badgeHtml = badges.filter(Boolean).map(b => `<span class="learning-level">${escapeHtml(b)}</span>`).join('');
  const statsHtml = stats.length
    ? `<div class="preview-modal-stats">${stats.map(s => `<div class="preview-modal-stat"><small>${escapeHtml(s.label)}</small><strong>${escapeHtml(s.value)}</strong></div>`).join('')}</div>`
    : '';
  const listHtml = highlights.length
    ? `<ul class="preview-modal-list">${highlights.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
    : '';
  content.innerHTML = `<div class="preview-modal-body">${badgeHtml ? `<div class="preview-modal-meta">${badgeHtml}</div>` : ''}${lead ? `<p class="preview-modal-lead">${escapeHtml(lead)}</p>` : ''}${statsHtml}${listHtml}<div class="preview-modal-actions"><button type="button" class="secondary-button" data-preview-close>Đóng</button><button type="button" class="primary-button" data-preview-start${startDisabled ? ' disabled' : ''}>${escapeHtml(startLabel)}</button></div></div>`;
  showModalLayer();
}

export function showDetail(id) {
  const w = state.words.find(x => x.id === id);
  if (!w) return;
  state.activeWordId = id;
  const origin = getWordSource(id);
  const originLabel =
    origin === 'base'
      ? 'Từ vựng gốc · chỉ đọc'
      : origin === 'personal-edit'
        ? 'Bản cá nhân ghi đè từ gốc'
        : 'Từ vựng cá nhân';
  $('#modalEyebrow').textContent = 'Chi tiết từ vựng';
  $('#modalTitle').textContent = 'Chi tiết từ vựng';
  const groups = [];
  (w.senses || []).forEach((sense, index) => {
    const key = String(sense.pos || '—').trim().toLowerCase();
    let group = groups.find(item => item.key === key);
    if (!group) {
      group = { key, pos: sense.pos || '—', senses: [] };
      groups.push(group);
    }
    group.senses.push({ sense, index });
  });
  const senseCards = groups
    .map(group => {
      const meanings = group.senses
        .map(({ sense, index }) => {
          const related = `${
            sense.synonyms?.length
              ? `<div class="sense-relations"><span class="sense-relation-label">Gần nghĩa</span><div class="detail-pills">${sense.synonyms.map(x => `<span class="detail-pill">≈ ${escapeHtml(x)}</span>`).join('')}</div></div>`
              : ''
          }${
            sense.antonyms?.length
              ? `<div class="sense-relations"><span class="sense-relation-label">Trái nghĩa</span><div class="detail-pills">${sense.antonyms.map(x => `<span class="detail-pill">≠ ${escapeHtml(x)}</span>`).join('')}</div></div>`
              : ''
          }`;
          const examples = (w.examples || [])
            .filter(example => (Number.isInteger(example.sense_index) ? example.sense_index === index : index === 0))
            .map(example => `<div class="example-card"><strong>${escapeHtml(example.en)}</strong><span>${escapeHtml(example.vi)}</span></div>`)
            .join('');
          return `<article class="meaning-entry"><div class="meaning-entry-title">${escapeHtml(sense.meaning_vi || 'Chưa có nghĩa')}</div>${
            sense.definition_en ? `<p class="meaning-definition">${escapeHtml(sense.definition_en)}</p>` : ''
          }${related}${examples ? `<div class="sense-examples"><span class="sense-example-label">VÍ DỤ NGỮ CẢNH</span>${examples}</div>` : ''}</article>`;
        })
        .join('');
      const includesVerb = group.senses.some(({ sense }) => posCodes(sense.pos).includes('v'));
      const verbForms =
        includesVerb && w.verb_forms
          ? `<div class="verb-form-block"><span class="sense-example-label">CÁC DẠNG ĐỘNG TỪ</span><div class="detail-pills">${Object.entries({
              V1: w.verb_forms.v1,
              'V-s/es': w.verb_forms.vs_es,
              V2: w.verb_forms.v2,
              V3: w.verb_forms.v3,
              'V-ing': w.verb_forms.ving
            })
              .filter(x => x[1])
              .map(([k, v]) => `<span class="detail-pill"><strong>${k}:</strong> ${escapeHtml(v)}</span>`)
              .join('')}</div></div>`
          : '';
      return `<section class="pos-detail-card"><header class="pos-detail-header"><strong>${escapeHtml(
        posDisplayLabel(group.pos)
      )}</strong><span>${escapeHtml(group.pos)}</span></header><div class="pos-detail-body">${meanings}${verbForms}</div></section>`;
    })
    .join('');
  const family = w.word_family?.length
    ? `<div class="detail-section"><h4>WORD FAMILY</h4><div class="detail-pills">${w.word_family
        .map(x => `<span class="detail-pill"><strong>${escapeHtml(displayWord(x.word))}</strong> · ${escapeHtml(x.pos || '')} — ${escapeHtml(x.meaning_vi || '')}</span>`)
        .join('')}</div></div>`
    : '';
  const editButton =
    origin === 'base'
      ? `<button class="secondary-button" data-edit="${escapeHtml(w.id)}">${icon('edit', 'ui-icon button-icon')} Tạo bản cá nhân</button>`
      : `<button class="secondary-button" data-edit="${escapeHtml(w.id)}">${icon('edit', 'ui-icon button-icon')} Sửa từ cá nhân</button>`;
  $('#modalContent').innerHTML = `<div class="word-origin-note">${escapeHtml(
    originLabel
  )} · Không thay đổi dữ liệu gốc trên GitHub.</div><h3 class="detail-word">${escapeHtml(
    displayWord(w.word)
  )}</h3><div class="detail-ipa">${escapeHtml(w.phonetic?.us || 'Chưa có phiên âm')}</div><div class="detail-cefr">${
    w.cefr_level ? `CEFR ${escapeHtml(w.cefr_level)} · mức gợi ý học tập` : 'Chưa gắn cấp độ CEFR'
  }</div><div class="pronunciation-toolbar"><button type="button" class="secondary-button" data-speak-word="${escapeHtml(
    w.word
  )}" data-accent="en-US">${icon('volume-2', 'ui-icon button-icon')} Nghe giọng Mỹ</button><button type="button" class="secondary-button" data-speak-word="${escapeHtml(
    w.word
  )}" data-accent="en-GB">${icon('volume-2', 'ui-icon button-icon')} Nghe giọng Anh</button><button type="button" class="text-button" data-stop-speech>⏹ Dừng</button></div><p class="pronunciation-note">Âm thanh do giọng đọc tiếng Anh có sẵn trên trình duyệt/thiết bị tổng hợp.</p><div class="detail-section pos-groups-section"><h4>NGHĨA THEO TỪ LOẠI</h4><div class="pos-detail-grid">${
    senseCards || '<p>Chưa có nghĩa.</p>'
  }</div></div>${family}<div class="detail-section"><h4>TOPICS</h4>${topicsMarkup(w.topics)}</div>${
    w.collocations?.length
      ? `<div class="detail-section"><h4>Cụm từ thường đi cùng</h4><div class="detail-pills">${w.collocations.map(x => `<span class="detail-pill">${escapeHtml(x)}</span>`).join('')}</div></div>`
      : ''
  }<div class="modal-actions"><button class="secondary-button" data-ai-word="${escapeHtml(w.id)}">${icon(
    'sparkles',
    'ui-icon button-icon'
  )} Tra cứu Google AI</button>${editButton}</div>`;
  showModalLayer();
}

export function openEditor(id = null) {
  const old = state.words.find(w => w.id === id);
  const s = old?.senses?.[0] || {};
  const origin = old ? getWordSource(id) : 'new';
  $('#modalEyebrow').textContent = old ? 'PERSONAL VOCABULARY · EDIT' : 'PERSONAL VOCABULARY · NEW';
  $('#modalTitle').textContent = old ? (origin === 'base' ? 'Tạo bản cá nhân từ từ gốc' : 'Chỉnh sửa từ vựng cá nhân') : 'Thêm từ vựng cá nhân';
  const topicOptions = state.categories.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)} · ${escapeHtml(c.label)}</option>`).join('');
  const isBase = origin === 'base';
  $('#modalContent').innerHTML = `<div class="personal-editor-note"><strong>${
    isBase ? 'Bạn đang tạo một bản ghi cá nhân dựa trên từ gốc.' : 'Đây là dữ liệu riêng của thiết bị.'
  }</strong><p>${
    isBase
      ? 'Từ gốc trên GitHub được giữ nguyên. Mọi thay đổi chỉ tạo bản ghi ghi đè cục bộ và có thể khôi phục.'
      : 'Thêm/sửa/xóa nội dung này không ảnh hưởng đến kho từ vựng gốc.'
  }</p></div><form id="wordEditorForm"><div class="editor-grid">
  <label class="field"><span class="field-label">Từ tiếng Anh *</span><input name="word" required value="${escapeHtml(old ? displayWord(old.word) : '')}" placeholder="Ví dụ: Schedule"></label>
  <label class="field"><span class="field-label">Phiên âm IPA</span><input name="ipa" value="${escapeHtml(old?.phonetic?.us || '')}" placeholder="/ˈskedʒ.uːl/"></label>
  <label class="field"><span class="field-label">Loại từ chính *</span><select name="pos"><option value="n">n – Danh từ</option><option value="v">v – Động từ</option><option value="adj">adj – Tính từ</option><option value="adv">adv – Trạng từ</option><option value="prep">prep – Giới từ</option><option value="conj">conj – Liên từ</option><option value="pron">pron – Đại từ</option><option value="n/v">n/v – Danh từ / Động từ</option></select></label>
  <label class="field"><span class="field-label">Chủ đề (có thể chọn nhiều)</span><select name="topics" multiple size="3">${topicOptions}</select></label>
  <label class="field full"><span class="field-label">Nghĩa tiếng Việt *</span><input name="meaning" required value="${escapeHtml(s.meaning_vi || '')}" placeholder="Nghĩa tiếng Việt"></label>
  <label class="field full"><span class="field-label">Giải thích tiếng Anh</span><input name="definition" value="${escapeHtml(s.definition_en || '')}" placeholder="English definition"></label>
  <label class="field"><span class="field-label">Từ đồng nghĩa</span><input name="synonyms" value="${escapeHtml((s.synonyms || []).join(', '))}" placeholder="arrange, plan"></label>
  <label class="field"><span class="field-label">Từ trái nghĩa</span><input name="antonyms" value="${escapeHtml((s.antonyms || []).join(', '))}" placeholder="cancel"></label>
  <label class="field full"><span class="field-label">Ví dụ tiếng Anh</span><input name="exampleEn" value="${escapeHtml(old?.examples?.[0]?.en || '')}" placeholder="The manager scheduled a meeting."></label>
  <label class="field full"><span class="field-label">Dịch ví dụ</span><input name="exampleVi" value="${escapeHtml(old?.examples?.[0]?.vi || '')}" placeholder="Quản lý đã lên lịch cuộc họp."></label>
  <label class="field full"><span class="field-label">Cụm từ thường đi cùng</span><input name="collocations" value="${escapeHtml((old?.collocations || []).join(', '))}" placeholder="work schedule, daily schedule"></label>
  </div><p class="editor-help">Các trường có dấu * là bắt buộc. Bản cá nhân được lưu trong IndexedDB của thiết bị này.</p><div class="modal-actions"><button type="submit" class="primary-button">Lưu từ vựng cá nhân</button>${
    origin === 'personal-edit' ? '<button type="button" class="secondary-button" id="restoreBaseWord">Khôi phục từ gốc</button>' : ''
  }</div></form>`;
  const form = $('#wordEditorForm');
  form.elements.pos.value = s.pos || 'n';
  const topics = old?.topics || [];
  [...form.elements.topics.options].forEach(o => (o.selected = topics.includes(o.value)));
  showModalLayer();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(form);
    const w = String(fd.get('word')).trim();
    const pos = String(fd.get('pos'));
    const baseRecord = old ? state.baseWords.find(base => base.id === old.id) || null : null;
    const record = normalizeRecord(
      {
        id: old?.id || undefined,
        word: w,
        phonetic: { us: String(fd.get('ipa') || '') },
        senses: [
          {
            pos,
            meaning_vi: String(fd.get('meaning') || ''),
            definition_en: String(fd.get('definition') || ''),
            synonyms: String(fd.get('synonyms') || '').split(',').map(x => x.trim()).filter(Boolean),
            antonyms: String(fd.get('antonyms') || '').split(',').map(x => x.trim()).filter(Boolean)
          },
          ...(old?.senses?.slice(1) || [])
        ],
        topics: [...form.elements.topics.selectedOptions].map(o => o.value),
        examples: [
          { en: String(fd.get('exampleEn') || ''), vi: String(fd.get('exampleVi') || ''), sense_index: 0 },
          ...(old?.examples?.slice(1) || [])
        ].filter(x => x.en || x.vi),
        collocations: String(fd.get('collocations') || '').split(',').map(x => x.trim()).filter(Boolean),
        word_family: old?.word_family || [],
        verb_forms: old?.verb_forms || null
      },
      { baseRecord }
    );
    const duplicate = state.words.find(x => x.id !== old?.id && normalizedAnswer(x.word) === normalizedAnswer(record.word));
    if (duplicate) {
      toast(`Từ này đã tồn tại: ${displayWord(duplicate.word)}. Hãy mở bản ghi đó để tạo bản cá nhân.`, 'error');
      return;
    }
    if (old && state.baseWords.some(x => x.id === old.id)) {
      state.personalVocabulary.overrides[old.id] = record;
      const base = state.baseWords.find(x => x.id === old.id);
      if (base) state.personalVocabulary.overrideBaseSigs[old.id] = recordSignature(base);
    } else if (old) {
      state.personalVocabulary.additions = state.personalVocabulary.additions.map(x => (x.id === old.id ? record : x));
    } else {
      state.personalVocabulary.additions.push(record);
    }
    await persistPersonalVocabulary();
    closeModal();
    uiRefs.handlers.updateOverview?.();
    uiRefs.handlers.renderDictionary?.();
    uiRefs.handlers.renderDataTable?.();
    uiRefs.handlers.renderQuestion?.();
    toast(old ? 'Đã lưu thay đổi trong dữ liệu cá nhân.' : 'Đã thêm từ vựng cá nhân.');
  });
  $('#restoreBaseWord')?.addEventListener('click', async () => {
    delete state.personalVocabulary.overrides[id];
    delete state.personalVocabulary.overrideBaseSigs[id];
    await persistPersonalVocabulary();
    closeModal();
    uiRefs.handlers.updateOverview?.();
    uiRefs.handlers.renderDictionary?.();
    uiRefs.handlers.renderDataTable?.();
    toast('Đã khôi phục bản gốc từ GitHub.');
  });
}

export function showAIPromptModal(prompt, query = 'Phân tích nội dung đang học theo ngữ cảnh TOEIC') {
  state.lastAIPrompt = String(prompt || '').trim();
  state.lastGoogleQuery = String(query || 'Phân tích nội dung TOEIC');
  uiRefs.handlers.clearAutoAdvance?.();
  state.autoAdvanceCancelled = true;
  void savePracticeSession();
  uiRefs.handlers.updateAutoAdvanceUI?.();
  $('#googleSearchSummary').textContent = state.lastGoogleQuery;
  $('#googleSearchContext').value = state.lastAIPrompt;
  $('#googleSearchBackdrop').hidden = false;
  document.body.classList.add('google-search-open');
  $('#runGoogleAIButton').focus();
}

export function closeGoogleSearchPanel() {
  $('#googleSearchBackdrop').hidden = true;
  document.body.classList.remove('google-search-open');
}

export function buildOneWayGoogleAIUrl(prompt) {
  const url = new URL('https://www.google.com/search');
  url.searchParams.set('udm', '50');
  url.searchParams.set('q', prompt);
  url.searchParams.set('hl', 'vi');
  return url.href;
}

export function openGoogleSearch() {
  const prompt = String(state.lastAIPrompt || $('#googleSearchContext').value || '').trim();
  if (!prompt) {
    toast('Không có nội dung để phân tích.', 'error');
    return;
  }
  const url = buildOneWayGoogleAIUrl(prompt);
  if (url.length > 12000) {
    toast('Nội dung quá dài để gửi trong một URL Google. Hãy rút gọn ngữ cảnh hoặc mở AI bằng từ/câu hỏi ngắn hơn.', 'error');
    return;
  }
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  closeGoogleSearchPanel();
  toast('Đã gửi một truy vấn sang Google AI Mode. Đóng tab Google để quay lại bài học.');
}

export function openGoogleAIFromPanel() {
  openGoogleSearch();
}

export function openLookupTerm(term) {
  const word = lookupWord(term);
  if (word) {
    showDetail(word.id);
    return;
  }
  showAIPromptModal(
    `Hãy giải thích từ/cụm từ tiếng Anh “${term}” trong ngữ cảnh TOEIC. Yêu cầu: IPA nếu có, loại từ, nghĩa tiếng Việt theo từng ngữ cảnh, collocations, từ đồng/trái nghĩa phù hợp, 3 ví dụ TOEIC và các lỗi thường gặp. Không suy đoán khi thiếu dữ liệu.`,
    `Tra nghĩa, cách dùng và ví dụ TOEIC của từ ${term}`
  );
}

export function buildWordAIPrompt(word) {
  const senses = (word.senses || [])
    .map(
      (s, i) =>
        `${i + 1}. Loại từ: ${s.pos}\n   Nghĩa tiếng Việt: ${s.meaning_vi}\n   Definition: ${s.definition_en || 'Chưa có'}\n   Synonyms: ${(s.synonyms || []).join(', ') || 'Chưa có'}\n   Antonyms: ${(s.antonyms || []).join(', ') || 'Chưa có'}`
    )
    .join('\n');
  const forms = word.verb_forms ? JSON.stringify(word.verb_forms, null, 2) : 'Không áp dụng/chưa có';
  return `Bạn là giáo viên tiếng Anh chuyên luyện TOEIC cho người học Việt Nam. Hãy phân tích đầy đủ mục từ sau, kiểm tra độ chính xác và không tự bịa dữ liệu.\n\nTỪ: ${displayWord(word.word)}\nIPA: ${word.phonetic?.us || 'Chưa có'}\nChủ đề: ${(word.topics || []).join(', ')}\nCÁC NGHĨA:\n${senses}\nWORD FAMILY: ${JSON.stringify(word.word_family || [], null, 2)}\nVERB FORMS: ${forms}\nCụm từ thường đi cùng: ${(word.collocations || []).join(', ') || 'Chưa có'}\nVÍ DỤ: ${(word.examples || []).map(e => `${e.en} — ${e.vi}`).join('\n') || 'Chưa có'}\n\nYÊU CẦU PHÂN TÍCH:\n1. Giải thích từng nghĩa và ngữ cảnh sử dụng; chỉ rõ loại từ n/v/adj/adv/prep...\n2. Phân biệt từ đồng nghĩa và trái nghĩa theo đúng ngữ cảnh, chỉ ra sắc thái khác nhau.\n3. Kiểm tra word family, V1/V-s/es/V2/V3/V-ing nếu là động từ.\n4. Nêu collocations và lỗi thường gặp của người Việt.\n5. Tạo tối thiểu 3 ví dụ theo bối cảnh TOEIC (văn phòng, cuộc họp, nhân sự, tài chính, vận chuyển...).\n6. Đề xuất mẹo ghi nhớ dễ hiểu.\n7. Tạo 5 câu hỏi ôn tập kèm đáp án và giải thích ở phần riêng cuối bài.\nNếu dữ liệu nguồn chưa đủ hoặc một quan hệ đồng/trái nghĩa không tự nhiên, hãy nói rõ thay vì suy đoán.`;
}

export function buildGrammarAIPrompt(lesson) {
  return `Bạn là giáo viên luyện thi TOEIC cho người Việt. Hãy dạy kỹ chủ điểm ngữ pháp sau, kiểm chứng cách dùng và không tự bịa quy tắc.\n\nCHỦ ĐIỂM: ${lesson.title}\nCấp độ: ${lesson.level}\nCÔNG THỨC: ${lesson.formula}\nGIẢI THÍCH HIỆN CÓ: ${lesson.explanation}\nVÍ DỤ: ${(lesson.examples || []).map(x => `${x.en} — ${x.vi} — ${(x.breakdown || []).map(y => `${y.part}: ${y.text} (${y.meaning})`).join('; ')}`).join('\n')}\nMẸO: ${(lesson.tips || []).join('\n')}\nBÀI TẬP: ${(lesson.exercises || []).map(x => `${x.question}\n${x.choices.map((c, i) => `${String.fromCharCode(65 + i)}. ${c}`).join('\n')}\nĐáp án: ${x.choices[x.answerIndex]} — ${x.explanation}`).join('\n\n')}\n\nHãy trình bày: (1) giải thích đơn giản, (2) cấu trúc và ngoại lệ, (3) phân tích từng ví dụ, (4) lỗi thường gặp, (5) bẫy TOEIC, (6) 5 câu hỏi mới có đáp án ở cuối.`;
}

export function buildReadingAIPrompt(reading) {
  return `Bạn là giáo viên TOEIC Reading. Hãy phân tích bài đọc sau cho người học Việt Nam.\n\nTIÊU ĐỀ: ${reading.title}\nChủ đề: ${reading.topic}\nCấp độ: ${reading.level}\nPASSAGE:\n${reading.passage}\n\nBẢN DỊCH THAM KHẢO:\n${reading.translation}\n\nTừ vựng:\n${(reading.vocabulary || []).map(x => `${x.word} (${x.pos}) — ${x.meaning}`).join('\n')}\n\nCÂU HỎI VÀ ĐÁP ÁN:\n${(reading.questions || []).map((x, i) => `${i + 1}. ${x.question}\n${x.choices.map((c, j) => `${String.fromCharCode(65 + j)}. ${c}`).join('\n')}\nĐáp án: ${x.choices[x.answerIndex]} — ${x.explanation}`).join('\n\n')}\n\nYêu cầu: dịch từng câu tự nhiên; phân tích cấu trúc ngữ pháp; giải thích từ khóa giúp tìm đáp án; phân tích vì sao từng lựa chọn đúng/sai; chỉ ra paraphrase và bẫy TOEIC; tạo 5 từ/cụm từ mở rộng và 3 câu hỏi tương tự. Hãy trả lời đầy đủ trong một lần, không hỏi ngược lại.`;
}

export function buildListeningAIPrompt(item) {
  return `Bạn là giáo viên luyện TOEIC Listening cho người học Việt Nam. Hãy phân tích bài nghe theo đúng thông tin dưới đây. Đây là nội dung luyện tập do ứng dụng tạo, không phải đề thi chính thức.\n\nPHẦN: ${item.part}\nTIÊU ĐỀ: ${item.title}\nChủ đề: ${item.topic}\nCấp độ: ${item.level}\n\nTRANSCRIPT:\n${(item.segments || []).map(s => `${s.speaker}: ${s.text}`).join('\n')}\n\nCÂU HỎI VÀ ĐÁP ÁN:\n${(item.questions || []).map((q, i) => `${i + 1}. ${q.question}\n${q.choices.map((c, j) => `${String.fromCharCode(65 + j)}. ${c}`).join('\n')}\nĐáp án: ${q.choices[q.answerIndex]}\nGiải thích hiện có: ${q.explanation}`).join('\n\n')}\n\nTừ vựng:\n${(item.vocabulary || []).map(v => `${v.word}: ${v.meaning}`).join('\n')}\n\nYÊU CẦU: Dịch từng lượt lời; giải thích nối âm, trọng âm và cụm từ quan trọng; chỉ ra từ khóa để bắt thông tin; phân tích lý do từng lựa chọn đúng/sai; hướng dẫn nghe bắt ý chính, thời gian, địa điểm, mục đích và suy luận; đề xuất một lần luyện nghe lại có mục tiêu. Hãy trả lời đầy đủ trong một phản hồi, không đặt câu hỏi ngược lại.`;
}

export function isStandaloneApp() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function isAppleMobile() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

const INSTALL_INVITE_KEY = 'toeic:pwa-install-invite:v1';
export function isAndroidDevice() {
  return /Android/i.test(navigator.userAgent || '');
}
export function isMobileOrTabletDevice() {
  const ua = navigator.userAgent || '';
  const appleTouch = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const mobileOrTabletUA = /Android|Mobile|Tablet|iPhone|iPad|iPod/i.test(ua) || navigator.userAgentData?.mobile === true;
  const compactTouchDevice = !!(
    navigator.maxTouchPoints > 0 &&
    window.matchMedia?.('(max-width: 1100px)').matches &&
    window.matchMedia?.('(pointer: coarse)').matches
  );
  return appleTouch || mobileOrTabletUA || compactTouchDevice;
}
function installInviteWasDismissed() {
  try {
    return localStorage.getItem(INSTALL_INVITE_KEY) === 'dismissed';
  } catch {
    return false;
  }
}
export function markInstallInviteDismissed() {
  try {
    localStorage.setItem(INSTALL_INVITE_KEY, 'dismissed');
  } catch {}
}
export function syncInstallButton() {
  const button = $('#installButton');
  if (!button) return;
  const show = !isStandaloneApp() && (isMobileOrTabletDevice() || !!state.deferredInstall);
  button.hidden = !show;
  button.title = isMobileOrTabletDevice() ? 'Hướng dẫn thêm vào màn hình chính' : 'Cài đặt TOEIC Dictionary';
  button.setAttribute('aria-label', button.title);
}
export function closeInstallInvite(remember = true) {
  state.installGuideOpen = false;
  $('#installInviteBackdrop').hidden = true;
  document.body.classList.remove('install-invite-open');
  if (remember) markInstallInviteDismissed();
}
export function openInstallInvite(view = 'welcome') {
  if (!isMobileOrTabletDevice() || isStandaloneApp()) return;
  state.installGuideOpen = view === 'guide';
  const content = $('#installInviteContent');
  if (view === 'guide') {
    const apple = isAppleMobile();
    const android = isAndroidDevice();
    let platformTitle = 'Thêm ứng dụng vào Màn hình chính';
    let platformIntro = 'Tên mục có thể hơi khác nhau tùy trình duyệt và phiên bản hệ điều hành.';
    let steps = '';
    if (apple) {
      platformTitle = 'Hướng dẫn cho iPhone / iPad';
      platformIntro = 'Thao tác bằng Safari. Trình duyệt khác trên iPhone/iPad có thể không hiển thị đủ tùy chọn.';
      steps =
        '<ol class="install-steps"><li>Mở địa chỉ TOEIC Dictionary bằng <strong>Safari</strong>.</li><li>Nhấn nút <strong>Chia sẻ</strong> (biểu tượng hình vuông có mũi tên hướng lên) ở thanh công cụ.</li><li>Kéo danh sách xuống và chọn <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong>.</li><li>Nếu thấy tùy chọn <strong>Open as Web App</strong>, hãy bật để mở như ứng dụng; giữ tên <strong>TOEIC Dictionary</strong>, sau đó nhấn <strong>Thêm (Add)</strong>.</li><li>Thoát Safari và mở TOEIC Dictionary từ biểu tượng quyển sách trên Màn hình chính.</li></ol>';
    } else if (android) {
      platformTitle = 'Hướng dẫn cho Android / máy tính bảng';
      platformIntro = 'Khuyến nghị Chrome hoặc Edge. Nếu trình duyệt hiện hộp cài đặt, bạn có thể dùng nút cài ngay bên dưới.';
      steps =
        '<ol class="install-steps"><li>Mở TOEIC Dictionary bằng <strong>Chrome</strong> hoặc <strong>Edge</strong>.</li><li>Nhấn menu <strong>⋮</strong> cạnh thanh địa chỉ.</li><li>Chọn <strong>Install and create shortcut</strong> hoặc mục tương đương như <strong>Install app / Add to Home screen</strong> tùy phiên bản Chrome/Edge.</li><li>Chọn <strong>Cài đặt (Install)</strong> hoặc <strong>Thêm (Add)</strong> để xác nhận.</li><li>Quay về Màn hình chính và mở biểu tượng <strong>TOEIC Dictionary</strong>.</li></ol>';
    } else {
      platformTitle = 'Hướng dẫn cho máy tính bảng';
      steps =
        '<ol class="install-steps"><li>Mở website bằng trình duyệt hiện đại.</li><li>Mở menu trình duyệt và tìm <strong>Install app</strong> hoặc <strong>Add to Home Screen</strong>.</li><li>Xác nhận thêm/cài đặt ứng dụng.</li><li>Mở TOEIC Dictionary từ biểu tượng vừa tạo.</li></ol>';
    }
    const nativeButton =
      state.deferredInstall && !apple
        ? `<button type="button" class="primary-button" data-install-action="install">Cài đặt ngay <svg class="ui-icon button-icon"><use href="#icon-download"></use></svg></button>`
        : '';
    content.innerHTML = `<p class="eyebrow">Hướng dẫn theo thiết bị</p><h2 id="installInviteTitle">${platformTitle}</h2><p id="installInviteDescription">${platformIntro}</p>${steps}<div class="install-invite-actions">${nativeButton}<button type="button" class="secondary-button" data-install-action="back">Quay lại</button><button type="button" class="text-button install-web-continue" data-install-action="dismiss">Đã hiểu, tiếp tục</button></div><p class="install-invite-footnote">Bạn phải tự xác nhận thao tác trong menu chia sẻ/cài đặt của thiết bị. Website không tự mở được menu Chia sẻ của iOS.</p>`;
  } else {
    content.innerHTML = `<p class="eyebrow">TOEIC Dictionary · Trải nghiệm di động</p><h2 id="installInviteTitle">Thêm từ điển vào Màn hình chính?</h2><p id="installInviteDescription">Bạn có thể mở TOEIC Dictionary nhanh như một ứng dụng, học tập thuận tiện hơn và dễ quay lại mỗi ngày.</p><div class="install-benefits"><span>${icon(
      'check-circle'
    )} Mở nhanh từ biểu tượng ứng dụng</span><span>${icon('check-circle')} Giao diện gọn, gần giống ứng dụng riêng</span><span>${icon(
      'check-circle'
    )} Vẫn dùng được khi offline với dữ liệu đã cache</span></div><div class="install-invite-actions"><button type="button" class="primary-button" data-install-action="guide">Hướng dẫn thêm vào màn hình chính ${icon(
      'arrow-right',
      'ui-icon button-icon'
    )}</button><button type="button" class="secondary-button" data-install-action="dismiss">Để sau, tiếp tục dùng trên web</button></div><p class="install-invite-footnote">Đây là lựa chọn tự nguyện. Chọn “Để sau, tiếp tục dùng trên web” để bỏ qua và sử dụng website bình thường.</p>`;
  }
  $('#installInviteBackdrop').hidden = false;
  document.body.classList.add('install-invite-open');
}
export async function runNativeInstall() {
  if (!state.deferredInstall) return;
  const promptEvent = state.deferredInstall;
  state.deferredInstall = null;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === 'accepted') {
      markInstallInviteDismissed();
      closeInstallInvite(false);
      toast('Đã bắt đầu cài đặt TOEIC Dictionary.');
    } else {
      toast('Bạn có thể tiếp tục dùng website hoặc cài đặt sau.');
    }
  } catch {
    toast('Không mở được hộp cài đặt. Hãy dùng hướng dẫn thủ công bên dưới.', 'error');
  }
  syncInstallButton();
}
export function initializeInstallInvite() {
  syncInstallButton();
  if (!isMobileOrTabletDevice() || isStandaloneApp() || installInviteWasDismissed()) return;
  window.setTimeout(() => {
    if (!isStandaloneApp() && !installInviteWasDismissed()) openInstallInvite('welcome');
  }, 850);
}
