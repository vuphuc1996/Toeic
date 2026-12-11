import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readAllJs, readRepo, stripModuleSyntax } from './_modular_sources.mjs';

const allJs = readAllJs({ includeSw: false });
const modalJs = readRepo('assets/js/ui/modal.js');
const librariesJs = readRepo('assets/js/ui/libraries.js');
const practiceJs = readRepo('assets/js/ui/practice.js');
const html = readRepo('index.html');
const nodes = new Map();
let activeElement = null;
function makeNode() {
  const classes = new Set();
  return {
    hidden: true,
    disabled: false,
    innerHTML: '',
    textContent: '',
    dataset: {},
    attributes: {},
    classList: {
      add: (...values) => values.forEach(value => classes.add(value)),
      remove: (...values) => values.forEach(value => classes.delete(value)),
      contains: value => classes.has(value),
      toggle: (value, force) => { if (force === undefined ? !classes.has(value) : force) classes.add(value); else classes.delete(value); return classes.has(value); },
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    removeAttribute(name) { delete this.attributes[name]; },
    getAttribute(name) { return this.attributes[name] ?? null; },
    focus() { this.focused = true; activeElement = this; },
    querySelector(selector) { return selector === '[role="dialog"]' ? (this.dialog || null) : null; },
    querySelectorAll() { return this.focusables || []; },
    contains(node) { return node === this || node === this.dialog || (this.focusables || []).includes(node); },
    closest() { return null; },
    isConnected: true,
  };
}
function $(selector) {
  if (!nodes.has(selector)) nodes.set(selector, makeNode());
  return nodes.get(selector);
}
const context = {
  learningFocusState: { active: false, kind: '', nodes: [] },
  assessmentResultFocusState: null,
  modalReturnFocusTarget: null,
  document: { get activeElement() { return activeElement; }, body: { classList: { add() {}, remove() {}, contains() { return false; } } } },
  state: {
    modalActionInProgress: false,
    pendingPracticeBatch: null,
    pendingFoundationAssessment: null,
    pendingSinglePractice: null,
    pendingFlashQuizResult: null,
    pendingPlacementResult: false,
    pendingMockResult: null,
    practiceReviewPending: false,
    autoAdvanceWaiting: false,
    autoAdvanceCancelled: false,
    questionAnswered: true,
    reminder: { enabled: false },
    currentQuestion: { wordId: 'w-1', id: 'q-1', mode: 'word-to-meaning' },
    lastFeedback: { correct: true, input: 'invoice', expected: 'invoice' },
    progress: { 'w-1': { streak: 1 } },
    sessionSeenIds: [],
    sentenceCompletionSeenIds: [],
  },
  $, stopSpeech() {}, toast(message) { context.toasts.push(message); }, toasts: [],
  clearAutoAdvance() { context.clearedTimers = (context.clearedTimers || 0) + 1; },
  async savePracticeSession() { context.savedSession = true; },
  renderQuestion() { context.renderedQuestion = true; },
  updateAutoAdvanceUI() { context.updatedAutoAdvance = true; },
  async updatePracticeProgress() { context.updatedProgress = true; },
  renderReminderStatus() {},
  openPracticeReviewModal() { context.openedReview = true; },
  closeAssessmentResultModal() { context.resetModalLayer(); },
  async confirmPracticeBatchResult() { context.confirmedBatch = true; },
  getPracticeBatch() { return { progress: {}, questions: Array.from({ length: 10 }, () => ({})) }; },
  isPracticeDraftSetComplete() { return true; },
  summarizePracticeDraftSet() { return { answered: 10, correct: 8, incorrect: 2, total: 10 }; },
  async confirmFoundationAssessmentResult() { context.confirmedFoundation = true; },
  async confirmFlashQuizResult() { context.confirmedFlash = true; },
  async confirmMockExamResult() { context.confirmedMock = true; },
  finalizePlacementDiagnostic() { context.finalizedPlacement = true; },
  escapeHtml: value => String(value ?? ''),
  assessmentConfettiMarkup: () => '<div class="confetti"></div>',
  dbSet: async () => {},
  trackObjectivePractice() {},
  saveObjectivePractice: async () => {},
  clearBackgroundToasts() {},
  compactInlinePracticeFeedback() {},
  scheduleAutoAdvance() {},
  console: { error() {}, warn() {} },
};
context.uiRefs = {
  get learningFocusState() { return context.learningFocusState; },
  set learningFocusState(v) { context.learningFocusState = v; },
  get assessmentResultFocusState() { return context.assessmentResultFocusState; },
  set assessmentResultFocusState(v) { context.assessmentResultFocusState = v; },
  get modalReturnFocusTarget() { return context.modalReturnFocusTarget; },
  set modalReturnFocusTarget(v) { context.modalReturnFocusTarget = v; },
  modalBackgroundSnapshots: null,
  pendingPreviewAction: null,
  handlers: {
    confirmPracticeBatchResult: () => context.confirmPracticeBatchResult(),
    confirmFoundationAssessmentResult: () => context.confirmFoundationAssessmentResult(),
    confirmSinglePracticeResult: opts => context.confirmSinglePracticeResult(opts),
    confirmFlashQuizResult: () => context.confirmFlashQuizResult(),
    finalizePlacementDiagnostic: () => context.finalizePlacementDiagnostic(),
    confirmMockExamResult: () => context.confirmMockExamResult(),
    dismissPracticeReviewModal: () => context.dismissPracticeReviewModal(),
    cancelAutoAdvanceWait: () => context.cancelAutoAdvanceWait(),
    renderReminderStatus: () => context.renderReminderStatus(),
    renderQuestion: () => context.renderQuestion(),
    updateAutoAdvanceUI: () => context.updateAutoAdvanceUI(),
    clearAutoAdvance: () => context.clearAutoAdvance(),
    recordRobotAnswerOutcome() {},
  },
};
vm.createContext(context);

const modalStart = modalJs.indexOf('export function isUsableFocusTarget(');
const modalEnd = modalJs.indexOf('export function renderPreviewModal(', modalStart);
assert.ok(modalStart >= 0 && modalEnd > modalStart, 'missing ui/modal.js workflow block');

const batchStart = librariesJs.indexOf('export function maybeShowPracticeBatchResult(');
const batchEnd = librariesJs.indexOf('export async function stagePracticeBatchAnswer(', batchStart);
assert.ok(batchStart >= 0 && batchEnd > batchStart, 'missing maybeShowPracticeBatchResult');

const waitStart = practiceJs.indexOf('export function closeAutoAdvanceWaitModal(');
const waitEnd = practiceJs.indexOf('export async function updatePracticeProgress(', waitStart);
assert.ok(waitStart >= 0 && waitEnd > waitStart, 'missing practice wait/review dismissal block');

const singleStart = practiceJs.indexOf('export function showSinglePracticeResult(');
const singleEnd = practiceJs.indexOf('export async function nextQuestion(', singleStart);
assert.ok(singleStart >= 0 && singleEnd > singleStart, 'missing single practice result block');

vm.runInContext(
  [
    stripModuleSyntax(modalJs.slice(modalStart, modalEnd)),
    stripModuleSyntax(librariesJs.slice(batchStart, batchEnd)),
    stripModuleSyntax(practiceJs.slice(waitStart, waitEnd)),
    stripModuleSyntax(practiceJs.slice(singleStart, singleEnd)),
  ].join('\n'),
  context,
  { timeout: 1000 }
);

// Ordinary modals take initial focus, contain Tab navigation, and return focus to their opener.
const modalOpener = makeNode();
modalOpener.hidden = false;
const modalCloseButton = makeNode();
modalCloseButton.hidden = false;
const modalPrimaryAction = makeNode();
modalPrimaryAction.hidden = false;
const modalDialog = makeNode();
modalDialog.hidden = false;
$('#modalLayer').focusables = [modalCloseButton, modalPrimaryAction];
$('#modalLayer').dialog = modalDialog;
activeElement = modalOpener;
context.showModalLayer();
assert.equal($('.app-frame').inert, true, 'opening a modal must inert the application behind it');
assert.equal($('#quickHelp').getAttribute('aria-hidden'), 'true', 'background companion surface must be hidden from assistive technology');
assert.equal(activeElement, modalCloseButton, 'opening an ordinary modal must move focus to its first visible control');
let tabPrevented = false;
activeElement = modalCloseButton;
context.handleModalLayerKeydown({ key: 'Tab', shiftKey: true, preventDefault() { tabPrevented = true; } });
assert.equal(tabPrevented, true, 'Shift+Tab from the first control must be trapped');
assert.equal(activeElement, modalPrimaryAction, 'Shift+Tab from the first control must wrap to the last');
tabPrevented = false;
activeElement = modalPrimaryAction;
context.handleModalLayerKeydown({ key: 'Tab', shiftKey: false, preventDefault() { tabPrevented = true; } });
assert.equal(tabPrevented, true, 'Tab from the last control must be trapped');
assert.equal(activeElement, modalCloseButton, 'Tab from the last control must wrap to the first');
tabPrevented = false;
activeElement = modalOpener;
context.handleModalLayerKeydown({ key: 'Tab', shiftKey: false, preventDefault() { tabPrevented = true; } });
assert.equal(tabPrevented, true, 'focus that escapes the modal must return to its first control on Tab');
assert.equal(activeElement, modalCloseButton);
$('#modalLayer').focusables = [];
context.focusModalLayer();
assert.equal(activeElement, modalDialog, 'the dialog container is the fallback when no control is focusable');
context.hideModalLayer();
assert.equal($('.app-frame').inert, false, 'closing a modal must restore the application inert state');
assert.equal($('#quickHelp').getAttribute('aria-hidden'), null, 'closing a modal must restore the companion aria-hidden state');
assert.equal(activeElement, modalOpener, 'closing a modal must restore focus to its original opener');
$('#modalLayer').focusables = [];
$('#modalLayer').dialog = null;

// A completed single answer shows a real results modal with the three requested statistics.
context.state.pendingSinglePractice = { wordId: 'w-1', correct: true, mode: 'word-to-meaning' };
context.showSinglePracticeResult();
assert.equal($('#modalLayer').hidden, false);
assert.equal($('#modalLayer').dataset.modalType, 'assessment-result');
assert.equal($('#closeModal').hidden, false, 'result modal must expose a safe close action');
assert.equal($('#closeModal').focused, true, 'result modal must put keyboard focus on the close control');
assert.match($('#modalContent').innerHTML, /<strong>1<\/strong><span>Đúng<\/span>/);
assert.match($('#modalContent').innerHTML, /<strong>0<\/strong><span>Chưa đúng<\/span>/);
assert.match($('#modalContent').innerHTML, /<strong>1<\/strong><span>Tổng câu<\/span>/);

// Completing a multi-question practice set displays aggregate completion statistics.
context.state.pendingSinglePractice = null;
assert.equal(context.maybeShowPracticeBatchResult('grammar', 'lesson-1'), true);
assert.equal($('#modalLayer').hidden, false);
assert.equal(context.state.pendingPracticeBatch.kind, 'grammar');
assert.match($('#modalContent').innerHTML, /<strong>8<\/strong><span>Đúng<\/span>/);
assert.match($('#modalContent').innerHTML, /<strong>2<\/strong><span>Chưa đúng<\/span>/);
assert.match($('#modalContent').innerHTML, /<strong>10<\/strong><span>Tổng câu<\/span>/);
context.state.pendingPracticeBatch = null;

// Closing a pending single-answer result commits it without opening another blocking modal.
context.state.pendingSinglePractice = { wordId: 'w-1', correct: true, input: 'invoice', answeredAt: 100, responseDurationMs: 20 };
context.state.practiceReviewPending = true;
await context.confirmSinglePracticeResult({ openReview: false });
assert.equal(context.state.pendingSinglePractice, null);
assert.equal(context.state.practiceReviewPending, false);
assert.equal(context.state.autoAdvanceCancelled, true);
assert.equal(context.openedReview, undefined, 'safe close keeps feedback inline instead of reopening a modal');
assert.equal(context.renderedQuestion, true);
assert.equal(context.savedSession, true);

// The modal-aware close dispatcher commits a pending single answer and closes the overlay.
context.state.pendingSinglePractice = { wordId: 'w-1', correct: false, input: 'invoices', answeredAt: 200, responseDurationMs: 30 };
context.state.practiceReviewPending = true;
context.state.lastFeedback = { correct: false, input: 'invoices', expected: 'invoice' };
context.state.progress = { 'w-1': { streak: 0 } };
$('#modalLayer').hidden = false;
$('#modalLayer').dataset.modalType = 'assessment-result';
context.closeModal();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(context.state.pendingSinglePractice, null);
assert.equal(context.state.practiceReviewPending, false);
assert.equal($('#modalLayer').hidden, true, 'closing a completed-answer result must actually hide modalLayer');
assert.equal(context.renderedQuestion, true, 'answer explanation remains available inline after safe close');

// The modal-aware close dispatcher maps each remaining modal to a safe next action.
context.state.pendingPracticeBatch = { id: 'batch' };
$('#modalLayer').hidden = false;
$('#modalLayer').dataset.modalType = 'assessment-result';
context.closeModal();
await Promise.resolve();
assert.equal(context.confirmedBatch, true, 'closing assessment result confirms and commits the staged batch');
context.state.pendingPracticeBatch = null;

context.state.practiceReviewPending = true;
$('#modalLayer').hidden = false;
$('#modalLayer').dataset.modalType = 'practice-review';
context.closeModal();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(context.state.practiceReviewPending, false);
assert.equal(context.state.autoAdvanceCancelled, true);
assert.equal($('#modalLayer').hidden, true);
assert.equal(context.updatedAutoAdvance, true);
assert.equal(context.savedSession, true, 'closing explanation modal must persist the current answered question');

context.state.autoAdvanceWaiting = true;
$('#modalLayer').hidden = false;
$('#modalLayer').dataset.modalType = 'practice-wait';
context.closeModal();
await Promise.resolve();
assert.equal(context.state.autoAdvanceWaiting, false, 'closing the wait modal cancels the timer');
assert.equal(context.state.autoAdvanceCancelled, true);
assert.equal($('#modalLayer').hidden, true, 'closing the wait modal must hide the backdrop');

// A modal with no pending workflow still closes and clears every transient visual state.
context.state.autoAdvanceWaiting = false;
$('#modalLayer').hidden = false;
$('#modalLayer').dataset.modalType = 'ordinary';
$('#modalLayer').classList.add('is-practice-review', 'is-auto-advance-wait', 'is-learning-detail');
context.closeModal();
assert.equal($('#modalLayer').hidden, true);
assert.equal($('#modalLayer').dataset.modalType, undefined);
for (const cls of ['is-practice-review', 'is-auto-advance-wait', 'is-learning-detail']) {
  assert.equal($('#modalLayer').classList.contains(cls), false, `stale modal class must be removed: ${cls}`);
}
assert.match(allJs, /#closeModal'\)\.addEventListener\('click',\s*closeModal\)/, 'the close control must be wired to the state-aware dispatcher');
assert.match(allJs, /else if \(\$\('#modalLayer'\) && !\$\('#modalLayer'\)\.hidden\)\s*\{\s*e\.preventDefault\(\);\s*closeModal\(\);\s*\}/, 'Escape must close the visible modal through the same safe dispatcher');
assert.doesNotMatch(allJs, /modalBackdrop|modal-backdrop/, 'the duplicate modal backdrop must be removed from source');
assert.match(html, /id="modalLayer"[^>]*hidden/, 'modal panel layer must live in the shared learning focus overlay');
assert.doesNotMatch(html, /id="modalBackdrop"|class="modal-backdrop"/, 'there must not be a second full-screen backdrop');
assert.equal((html.match(/class="learning-focus-backdrop"/g) || []).length, 1, 'the application must use exactly one full-screen learning backdrop');

// A regular modal activates the shared learning backdrop without a second dimming surface.
context.learningFocusState.active = false;
context.showModalLayer();
assert.equal($('#learningFocusBackdrop').hidden, false);
assert.equal($('#learningFocusBackdrop').classList.contains('is-modal-only'), true);
assert.equal($('#modalLayer').hidden, false);
context.hideModalLayer();
assert.equal($('#learningFocusBackdrop').hidden, true, 'closing a modal-only overlay hides the one shared backdrop');

// A modal opened during a focused session reuses the existing backdrop and keeps the session mounted.
context.learningFocusState.active = true;
$('#learningFocusBackdrop').hidden = false;
context.showModalLayer();
assert.equal($('#learningFocusBackdrop').classList.contains('is-modal-only'), false);
assert.equal($('#learningFocusBackdrop').hidden, false, 'closing a nested modal must not close the active focus session');
assert.equal($('#learningFocusDialog').attributes['aria-hidden'], 'true');
context.hideModalLayer();
assert.equal($('#learningFocusBackdrop').hidden, false);
assert.equal($('#learningFocusDialog').attributes['aria-hidden'], 'false');
context.learningFocusState.active = false;
$('#learningFocusBackdrop').hidden = true;
assert.equal($('#learningFocusDialog').attributes['aria-hidden'], 'false');
console.log('Modal dismissal workflow PASS: assessment statistics render; X/Escape dispatch safely commits or dismisses each pending state; modal initial focus, Tab trapping, fallback focus and opener restoration are covered; learning progress remains saved; normal and focused modals share one dimming backdrop.');
