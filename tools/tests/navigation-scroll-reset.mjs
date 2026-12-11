import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readRepo, stripModuleSyntax } from './_modular_sources.mjs';

const modalSource = readRepo('assets/js/ui/modal.js');
const shellSource = readRepo('assets/js/ui/shell.js');
const dictionarySource = readRepo('assets/js/ui/dictionary.js');
const robotSource = readRepo('assets/js/ui/robot-panel.js');

class MockClassList {
  constructor(initial = []) {
    this._set = new Set(initial);
  }
  add(...names) {
    names.forEach(name => this._set.add(name));
  }
  remove(...names) {
    names.forEach(name => this._set.delete(name));
  }
  toggle(name, force) {
    if (force === undefined) {
      if (this._set.has(name)) { this._set.delete(name); return false; }
      this._set.add(name);
      return true;
    }
    if (force) { this._set.add(name); return true; }
    this._set.delete(name);
    return false;
  }
  contains(name) {
    return this._set.has(name);
  }
}

class MockNode {
  constructor({ id = '', classes = [], dataset = {}, hidden = false } = {}) {
    this.id = id;
    this.classList = new MockClassList(classes);
    this.dataset = { ...dataset };
    this.attributes = new Map();
    this.listeners = new Map();
    this.children = [];
    this.parentNode = null;
    this.hidden = hidden;
    this.value = '';
    this.textContent = '';
    this.innerHTML = '';
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.scrollCalls = [];
    this.focused = false;
  }
  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }
  removeAttribute(name) {
    this.attributes.delete(name);
  }
  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatchClick(target = this) {
    const handlers = this.listeners.get('click') || [];
    for (const handler of handlers) {
      handler({ target });
    }
  }
  insertBefore(newNode, refNode) {
    newNode.parentNode = this;
    const idx = refNode ? this.children.indexOf(refNode) : -1;
    if (idx >= 0) this.children.splice(idx, 0, newNode);
    else this.children.push(newNode);
    return newNode;
  }
  append(...nodes) {
    for (const node of nodes) {
      node.parentNode = this;
      this.children.push(node);
    }
  }
  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    if (idx >= 0) this.parentNode.children.splice(idx, 1);
    this.parentNode = null;
  }
  scrollTo(arg0, arg1) {
    if (typeof arg0 === 'object' && arg0 !== null) {
      this.scrollCalls.push({ top: arg0.top ?? 0, left: arg0.left ?? 0, behavior: arg0.behavior });
      this.scrollTop = arg0.top ?? 0;
      this.scrollLeft = arg0.left ?? 0;
      return;
    }
    this.scrollCalls.push({ top: Number(arg1) || 0, left: Number(arg0) || 0, behavior: undefined });
    this.scrollLeft = Number(arg0) || 0;
    this.scrollTop = Number(arg1) || 0;
  }
  focus() {
    this.focused = true;
  }
}

const PAGES = [
  'dashboard', 'foundation', 'dictionary', 'flashcards',
  'practice', 'mock', 'grammar', 'reading', 'listening', 'data', 'settings'
];

function createHarness() {
  const pageNodes = PAGES.map(name => new MockNode({
    id: `page-${name}`,
    classes: name === 'dashboard' ? ['page', 'active'] : ['page'],
  }));
  const sidebarNavButtons = PAGES.map(name => {
    const btn = new MockNode({
      classes: name === 'dashboard' ? ['nav-button', 'active'] : ['nav-button'],
      dataset: { page: name },
    });
    if (name === 'dashboard') btn.setAttribute('aria-current', 'page');
    return btn;
  });
  const mobileBottomButtons = ['dashboard', 'dictionary', 'practice'].map(name => {
    const btn = new MockNode({
      classes: name === 'dashboard' ? ['active'] : [],
      dataset: { page: name },
    });
    if (name === 'dashboard') btn.setAttribute('aria-current', 'page');
    return btn;
  });
  const allDataPageButtons = [...sidebarNavButtons, ...mobileBottomButtons];

  const mainContent = new MockNode({ id: 'main-content', classes: ['main-area'] });
  const pageContent = new MockNode({ id: 'page-content', classes: ['page-stack'] });
  const documentElement = new MockNode({ classes: ['html-root'] });
  const body = new MockNode({ classes: [] });
  const pageTitle = new MockNode({ id: 'pageTitle' });
  const quickHelp = new MockNode({ id: 'quickHelp', classes: ['quick-help', 'robot-buddy'] });
  const mobileGroupMenu = new MockNode({ id: 'mobileGroupMenu', hidden: true });
  const mobileGroupTitle = new MockNode({ id: 'mobileGroupTitle' });
  const mobileGroupOptions = new MockNode({ id: 'mobileGroupOptions' });

  const learningFocusBackdrop = new MockNode({ id: 'learningFocusBackdrop', hidden: true });
  const learningFocusDialog = new MockNode({ id: 'learningFocusDialog' });
  const learningFocusTitle = new MockNode({ id: 'learningFocusTitle' });
  const learningFocusSubtitle = new MockNode({ id: 'learningFocusSubtitle' });
  const learningFocusEyebrow = new MockNode({ id: 'learningFocusEyebrow' });
  const learningFocusContent = new MockNode({ id: 'learningFocusContent', classes: ['learning-focus-content'] });
  const learningFocusClose = new MockNode({ id: 'learningFocusClose' });
  const modalLayer = new MockNode({ id: 'modalLayer', hidden: true });
  const modalContent = new MockNode({ id: 'modalContent', classes: ['modal-content'] });

  const flashSession = new MockNode({ id: 'flashSession', hidden: true });
  const flashQuiz = new MockNode({ id: 'flashQuiz', hidden: true });
  const flashResult = new MockNode({ id: 'flashResult', hidden: true });
  const flashParent = new MockNode({ id: 'page-flashcards-host' });
  flashParent.append(flashSession, flashQuiz, flashResult);

  const quizPanel = new MockNode({ classes: ['panel', 'quiz-panel'], hidden: true });
  const quizHost = new MockNode({ classes: ['practice-layout'] });
  quizHost.append(quizPanel);

  // Inner scroll containers that must NEVER be reset by page navigation.
  const robotChatLog = new MockNode({ id: 'robotChatLog', classes: ['robot-chat-log'] });
  const robotQuickPrompts = new MockNode({ id: 'robotQuickPrompts', classes: ['robot-quick-prompts'] });
  const wordTableWrap = new MockNode({ classes: ['word-table-wrap'] });
  const modal = new MockNode({ classes: ['modal'] });
  const alphabetFilter = new MockNode({ id: 'alphabetFilter', classes: ['alphabet-row'] });
  const dictionarySearch = new MockNode({ id: 'dictionarySearch' });
  const topicFilter = new MockNode({ id: 'topicFilter' });
  const posFilter = new MockNode({ id: 'posFilter' });
  const listeningPartFilter = new MockNode({ id: 'listeningPartFilter' });
  const readingPartFilter = new MockNode({ id: 'readingPartFilter' });

  const selectorMap = new Map([
    ['#main-content', mainContent],
    ['#page-content', pageContent],
    ['#pageTitle', pageTitle],
    ['#quickHelp', quickHelp],
    ['#mobileGroupMenu', mobileGroupMenu],
    ['#mobileGroupTitle', mobileGroupTitle],
    ['#mobileGroupOptions', mobileGroupOptions],
    ['#learningFocusBackdrop', learningFocusBackdrop],
    ['#learningFocusDialog', learningFocusDialog],
    ['#learningFocusTitle', learningFocusTitle],
    ['#learningFocusSubtitle', learningFocusSubtitle],
    ['#learningFocusEyebrow', learningFocusEyebrow],
    ['#learningFocusContent', learningFocusContent],
    ['#learningFocusClose', learningFocusClose],
    ['#modalLayer', modalLayer],
    ['#modalContent', modalContent],
    ['#flashSession', flashSession],
    ['#flashQuiz', flashQuiz],
    ['#flashResult', flashResult],
    ['.quiz-panel', quizPanel],
    ['#robotChatLog', robotChatLog],
    ['#robotQuickPrompts', robotQuickPrompts],
    ['.word-table-wrap', wordTableWrap],
    ['.modal', modal],
    ['#alphabetFilter', alphabetFilter],
    ['#dictionarySearch', dictionarySearch],
    ['#topicFilter', topicFilter],
    ['#posFilter', posFilter],
    ['#listeningPartFilter', listeningPartFilter],
    ['#readingPartFilter', readingPartFilter],
  ]);

  const bySelectorAll = {
    '.page': pageNodes,
    '[data-page]': allDataPageButtons,
  };

  const doc = {
    scrollingElement: documentElement,
    documentElement,
    body,
    createComment(text) {
      return new MockNode({ id: `comment:${text}` });
    },
    querySelector(sel) {
      return selectorMap.get(sel) || null;
    },
    querySelectorAll(sel) {
      return bySelectorAll[sel] || [];
    },
  };

  const windowScrollCalls = [];
  const win = {
    scrollY: 0,
    scrollX: 0,
    scrollTo(arg0, arg1) {
      if (typeof arg0 === 'object' && arg0 !== null) {
        windowScrollCalls.push({ top: arg0.top ?? 0, left: arg0.left ?? 0, behavior: arg0.behavior });
        win.scrollY = arg0.top ?? 0;
        win.scrollX = arg0.left ?? 0;
        return;
      }
      windowScrollCalls.push({ top: Number(arg1) || 0, left: Number(arg0) || 0, behavior: undefined });
      win.scrollX = Number(arg0) || 0;
      win.scrollY = Number(arg1) || 0;
    },
  };

  const rafQueue = [];
  const calls = {
    quickHelpOpen: [],
    stopSpeech: 0,
    pauseAutoAdvance: 0,
    resumeAutoAdvance: 0,
    renders: [],
    toasts: [],
  };

  const context = {
    document: doc,
    window: win,
    requestAnimationFrame(cb) {
      rafQueue.push(cb);
      return rafQueue.length;
    },
    $: (sel, root = doc) => root.querySelector(sel),
    $$: (sel, root = doc) => [...root.querySelectorAll(sel)],
    state: {
      activePage: 'dashboard',
      activeLetter: '',
      mockExam: null,
      currentQuestion: { id: 'q1' },
      practiceReviewPending: false,
      autoAdvanceWaiting: false,
      pendingPracticeBatch: false,
      pendingFoundationAssessment: false,
      pendingSinglePractice: false,
      pendingFlashQuizResult: false,
      pendingPlacementResult: false,
      pendingMockResult: false,
      flashSession: null,
      flashQuizAnswers: [],
      flashQuizIndex: 0,
      activeGrammarLesson: null,
      activeReading: null,
      activeListening: null,
    },
    setQuickHelpOpen(open) { calls.quickHelpOpen.push(open); },
    stopSpeech() { calls.stopSpeech += 1; },
    pauseAutoAdvance() { calls.pauseAutoAdvance += 1; },
    resumeAutoAdvance() { calls.resumeAutoAdvance += 1; },
    nextQuestion() {},
    renderDictionary() {
      calls.renders.push('dictionary');
      // Mirror app.js renderDictionary preservation of horizontal alphabet scrollLeft.
      const prev = alphabetFilter.scrollLeft || 0;
      alphabetFilter.innerHTML = '<button data-letter="">ALL</button>';
      alphabetFilter.scrollLeft = prev;
    },
    renderFlashHome() { calls.renders.push('flashcards'); },
    renderDataTable() { calls.renders.push('data'); },
    renderQuestion() { calls.renders.push('practice-question'); },
    updatePracticeStats() { calls.renders.push('practice-stats'); },
    renderFoundationPath() { calls.renders.push('foundation'); },
    renderGrammarLibrary() { calls.renders.push('grammar'); },
    renderReadingLibrary() { calls.renders.push('reading'); },
    renderListeningLibrary() { calls.renders.push('listening'); },
    openMockWorkspace() { calls.renders.push('mock'); },
    renderToeicPartInsights() { calls.renders.push('toeic-parts'); },
    renderLearningObjectiveProgress() { calls.renders.push('objectives'); },
    renderRecallQueue() { calls.renders.push('recall-queue'); },
    renderReminderStatus() { calls.renders.push('settings'); },
    toast(msg, kind) { calls.toasts.push({ msg, kind }); },
    closeModal() { modalLayer.hidden = true; body.classList.remove('has-modal-overlay'); },
    confirmPendingAssessmentResult: async () => {},
    runRobotProgressAnalysis() {},
    robotSaveSettings() {},
    updateRobotInsightsToggle() {},
    startPlacementDiagnostic() {},
    syncTopicShowcaseSelection() {},
    syncPageModuleStateBanner() {},
    observeActivePageScrollReveal() {},
    showResumableActivityToast() {},
    clearBackgroundToasts() {},
    icon: name => `<span data-icon="${name}"></span>`,
  };
  context.uiRefs = {
    get learningFocusState() { return context.learningFocusState; },
    set learningFocusState(v) { context.learningFocusState = v; },
    assessmentResultFocusState: null,
    modalReturnFocusTarget: null,
    modalBackgroundSnapshots: null,
    pendingPreviewAction: null,
    handlers: {
      renderDictionary: () => context.renderDictionary(),
      renderFlashHome: () => context.renderFlashHome(),
      renderDataTable: () => context.renderDataTable(),
      renderQuestion: () => context.renderQuestion(),
      updatePracticeStats: () => context.updatePracticeStats(),
      renderFoundationPath: () => context.renderFoundationPath(),
      renderGrammarLibrary: () => context.renderGrammarLibrary(),
      renderReadingLibrary: () => context.renderReadingLibrary(),
      renderListeningLibrary: () => context.renderListeningLibrary(),
      openMockWorkspace: () => context.openMockWorkspace(),
      renderToeicPartInsights: () => context.renderToeicPartInsights(),
      renderLearningObjectiveProgress: () => context.renderLearningObjectiveProgress(),
      renderRecallQueue: () => context.renderRecallQueue(),
      renderReminderStatus: () => context.renderReminderStatus(),
      setQuickHelpOpen: open => context.setQuickHelpOpen(open),
      pauseAutoAdvance: () => context.pauseAutoAdvance(),
      resumeAutoAdvance: () => context.resumeAutoAdvance(),
      nextQuestion: () => context.nextQuestion(),
      hasResumablePracticeSession: () => false,
    },
  };
  context.learningFocusState = { active: false, kind: '', nodes: [] };

  vm.createContext(context);

  const focusStart = modalSource.indexOf('export function isUsableFocusTarget(');
  const focusEnd = modalSource.indexOf('export function assessmentConfettiMarkup(', focusStart);
  assert.notEqual(focusStart, -1, 'missing focus/modal block in ui/modal.js');
  assert.notEqual(focusEnd, -1, 'missing boundary after closeLearningFocus');

  const navStart = shellSource.indexOf('let navigationScrollResetToken =');
  const navEnd = shellSource.indexOf('export function bindResponsiveHeaderLayout(', navStart);
  assert.notEqual(navStart, -1, 'missing navigationScrollResetToken / resetMainNavigationScroll block');
  assert.notEqual(navEnd, -1, 'missing boundary after openMobileGroupMenu');

  const goToLetterStart = dictionarySource.indexOf('export function goToLetter(');
  assert.notEqual(goToLetterStart, -1, 'missing goToLetter in ui/dictionary.js');
  const goToLetterBlock = dictionarySource.slice(goToLetterStart);

  const robotCmdStart = robotSource.indexOf('export function handleRobotCommand(');
  const robotCmdEnd = robotSource.indexOf('export function handleRobotInput(', robotCmdStart);
  assert.notEqual(robotCmdStart, -1, 'missing handleRobotCommand in ui/robot-panel.js');
  assert.notEqual(robotCmdEnd, -1, 'missing boundary after handleRobotCommand');

  vm.runInContext(
    [
      stripModuleSyntax(modalSource.slice(focusStart, focusEnd)),
      stripModuleSyntax(shellSource.slice(navStart, navEnd)),
      stripModuleSyntax(goToLetterBlock),
      stripModuleSyntax(robotSource.slice(robotCmdStart, robotCmdEnd)),
    ].join('\n'),
    context,
    { timeout: 1000 }
  );

  // Wire click listeners mirroring bindEvents() lines 2288-2291 cleanly without stubbing 80 unrelated listeners.
  allDataPageButtons.forEach(b => b.addEventListener('click', () => context.navigate(b.dataset.page)));

  return {
    context,
    doc,
    win,
    pageNodes,
    sidebarNavButtons,
    mobileBottomButtons,
    mainContent,
    pageContent,
    documentElement,
    body,
    pageTitle,
    mobileGroupMenu,
    mobileGroupOptions,
    learningFocusBackdrop,
    learningFocusContent,
    robotChatLog,
    robotQuickPrompts,
    wordTableWrap,
    modal,
    alphabetFilter,
    windowScrollCalls,
    calls,
    flushAnimationFrames() {
      while (rafQueue.length) {
        const cb = rafQueue.shift();
        cb();
      }
    },
    simulateScrollDown(offset = 1840) {
      documentElement.scrollTop = offset;
      documentElement.scrollLeft = 18;
      body.scrollTop = Math.round(offset / 2);
      mainContent.scrollTop = 320;
      pageContent.scrollTop = offset;
      win.scrollY = offset;
      win.scrollX = 18;
    },
    assertPageAtTop(label) {
      assert.equal(documentElement.scrollTop, 0, `${label}: documentElement.scrollTop must be 0`);
      assert.equal(documentElement.scrollLeft, 0, `${label}: documentElement.scrollLeft must be 0`);
      assert.equal(body.scrollTop, 0, `${label}: document.body.scrollTop must be 0`);
      assert.equal(mainContent.scrollTop, 0, `${label}: #main-content.scrollTop must be 0`);
      assert.equal(pageContent.scrollTop, 0, `${label}: #page-content.scrollTop must be 0`);
      assert.equal(win.scrollY, 0, `${label}: window.scrollY must be 0`);
      assert.equal(win.scrollX, 0, `${label}: window.scrollX must be 0`);
    },
  };
}

// 1. Source-level invariants: no smooth scroll in navigate() and $$('[data-page]') is fixed.
{
  const navBlock = shellSource.slice(
    shellSource.indexOf('export function navigate('),
    shellSource.indexOf('export function openMobileGroupMenu(')
  );
  assert.match(navBlock, /\$\$\('\[data-page\]'\)\.forEach/, 'navigate() must query all [data-page] buttons using $$');
  assert.doesNotMatch(navBlock, /behavior:\s*['"]smooth['"]/, 'navigate() must never use smooth scroll for page reset');
  assert.match(navBlock, /const pageChanged = page !== state\.activePage;/, 'navigate() must compute pageChanged');
  assert.match(navBlock, /if \(pageChanged\) \{\s*resetMainNavigationScroll\(page\);[\s\S]*?target\.focus\?\.\(\{ preventScroll: true \}\)/, 'navigate() must reset scroll and move focus into the new page only after a page change');
}

// 2. Main reported flow: foundation (Lộ trình học) scrolled to bottom -> Từ điển (dictionary)
{
  const h = createHarness();
  h.context.navigate('foundation');
  h.flushAnimationFrames();
  assert.equal(h.context.state.activePage, 'foundation');

  // Seed inner scroll positions to ensure page navigation never resets internal containers.
  h.learningFocusContent.scrollTop = 410;
  h.robotChatLog.scrollTop = 290;
  h.robotQuickPrompts.scrollLeft = 145;
  h.wordTableWrap.scrollLeft = 220;
  h.modal.scrollTop = 180;
  h.alphabetFilter.scrollLeft = 96;

  h.simulateScrollDown(2640);
  const dictBtn = h.sidebarNavButtons.find(b => b.dataset.page === 'dictionary');
  dictBtn.dispatchClick();

  assert.equal(h.context.state.activePage, 'dictionary');
  assert.equal(h.pageTitle.textContent, 'Từ điển');
  h.assertPageAtTop('foundation -> dictionary (sync)');

  // Even if browser reflow temporarily nudges scrollTop before rAF, post-layout rAF re-clamps to 0.
  h.documentElement.scrollTop = 140;
  h.flushAnimationFrames();
  h.assertPageAtTop('foundation -> dictionary (post-rAF)');

  // Verify instant behavior only (no smooth scroll).
  assert.ok(h.windowScrollCalls.length >= 2);
  assert.ok(h.windowScrollCalls.every(call => call.behavior === 'instant' && call.top === 0 && call.left === 0));

  // Verify ARIA current state across desktop sidebar & mobile bottom nav.
  for (const btn of [...h.sidebarNavButtons, ...h.mobileBottomButtons]) {
    if (btn.dataset.page === 'dictionary') {
      assert.equal(btn.classList.contains('active'), true);
      assert.equal(btn.getAttribute('aria-current'), 'page');
    } else {
      assert.equal(btn.classList.contains('active'), false);
      assert.equal(btn.getAttribute('aria-current'), null);
    }
  }

  // Verify internal scroll containers were untouched.
  assert.equal(h.learningFocusContent.scrollTop, 410);
  assert.equal(h.robotChatLog.scrollTop, 290);
  assert.equal(h.robotQuickPrompts.scrollLeft, 145);
  assert.equal(h.wordTableWrap.scrollLeft, 220);
  assert.equal(h.modal.scrollTop, 180);
  assert.equal(h.alphabetFilter.scrollLeft, 96);
}

// 3. Multi-route matrix: dictionary -> grammar, reading -> listening -> dashboard, mobile bottom nav, #mobileGroupMenu, goToLetter, Robot Buddy
{
  const h = createHarness();

  // dictionary -> grammar
  h.context.navigate('dictionary');
  h.flushAnimationFrames();
  h.simulateScrollDown(1500);
  h.sidebarNavButtons.find(b => b.dataset.page === 'grammar').dispatchClick();
  h.assertPageAtTop('dictionary -> grammar');
  h.flushAnimationFrames();
  h.assertPageAtTop('dictionary -> grammar (post-rAF)');

  // reading -> listening -> dashboard (also checks stopSpeech on leaving listening)
  h.context.navigate('reading');
  h.flushAnimationFrames();
  h.simulateScrollDown(1320);
  h.context.navigate('listening');
  h.assertPageAtTop('reading -> listening');
  h.flushAnimationFrames();

  h.simulateScrollDown(980);
  h.sidebarNavButtons.find(b => b.dataset.page === 'dashboard').dispatchClick();
  assert.equal(h.calls.stopSpeech, 1, 'leaving listening must still call stopSpeech()');
  h.assertPageAtTop('listening -> dashboard');
  h.flushAnimationFrames();

  // foundation -> mobile bottom nav dictionary
  h.context.navigate('foundation');
  h.flushAnimationFrames();
  h.simulateScrollDown(2100);
  h.mobileBottomButtons.find(b => b.dataset.page === 'dictionary').dispatchClick();
  assert.equal(h.context.state.activePage, 'dictionary');
  h.assertPageAtTop('foundation -> mobile bottom nav dictionary');
  h.flushAnimationFrames();

  // Mobile group menu item -> foundation + legacy progress alias -> dashboard
  h.context.openMobileGroupMenu('learning');
  assert.equal(h.mobileGroupMenu.hidden, false);
  assert.match(h.mobileGroupOptions.innerHTML, /data-group-page="foundation"/);
  assert.doesNotMatch(h.mobileGroupOptions.innerHTML, /data-group-page="progress"/);
  h.simulateScrollDown(1450);
  h.mobileGroupMenu.hidden = true;
  h.context.navigate('progress');
  assert.equal(h.context.state.activePage, 'dashboard');
  h.assertPageAtTop('mobileGroupMenu -> progress alias -> dashboard');
  h.flushAnimationFrames();

  // goToLetter -> dictionary
  h.simulateScrollDown(840);
  h.context.goToLetter('B');
  assert.equal(h.context.state.activePage, 'dictionary');
  assert.equal(h.context.state.activeLetter, 'B');
  h.assertPageAtTop('goToLetter -> dictionary');
  h.flushAnimationFrames();

  // handleRobotCommand -> navigate('settings')
  h.simulateScrollDown(720);
  h.context.handleRobotCommand('', 'settings');
  assert.equal(h.context.state.activePage, 'settings');
  assert.equal(h.calls.quickHelpOpen.at(-1), false);
  h.assertPageAtTop('Robot Buddy -> settings');
  h.flushAnimationFrames();
}

// 4. Clicking already-active navigation item must preserve current scroll offset
{
  const h = createHarness();
  h.context.navigate('dictionary');
  h.flushAnimationFrames();
  const callsBefore = h.windowScrollCalls.length;
  h.simulateScrollDown(920);

  h.sidebarNavButtons.find(b => b.dataset.page === 'dictionary').dispatchClick();
  h.flushAnimationFrames();

  assert.equal(h.windowScrollCalls.length, callsBefore, 'clicking the active page must not trigger scroll reset');
  assert.equal(h.documentElement.scrollTop, 920);
  assert.equal(h.win.scrollY, 920);
}

// 5. Navigating away while Learning Focus overlay is open closes overlay, unlocks body scroll, and resets main scroll
{
  const h = createHarness();
  h.context.navigate('flashcards');
  h.flushAnimationFrames();
  h.simulateScrollDown(640);

  h.context.openLearningFocus({
    kind: 'flashcards',
    title: 'Flashcard',
    elements: ['#flashSession'],
  });
  assert.equal(h.learningFocusBackdrop.hidden, false);
  assert.equal(h.body.classList.contains('has-learning-focus'), true);

  h.context.navigate('reading');
  h.flushAnimationFrames();

  assert.equal(h.learningFocusBackdrop.hidden, true);
  assert.equal(h.body.classList.contains('has-learning-focus'), false);
  assert.equal(h.context.state.activePage, 'reading');
  h.assertPageAtTop('close Learning Focus on navigation');
}

// 6. Distinct scrollingElement (e.g. body) + rapid navigation rAF token safety
{
  const h = createHarness();
  h.doc.scrollingElement = h.body;

  h.context.navigate('foundation');
  h.flushAnimationFrames();
  h.simulateScrollDown(1750);

  // Rapidly switch dictionary -> grammar before rAF flushes.
  h.context.navigate('dictionary');
  h.simulateScrollDown(400);
  h.context.navigate('grammar');
  h.flushAnimationFrames();

  assert.equal(h.context.state.activePage, 'grammar');
  h.assertPageAtTop('distinct scrollingElement & rapid navigation');
}

console.log('Navigation scroll reset PASS: desktop/mobile/group/programmatic routes reset page scroll instantaneously to (0,0), preserve active-page scroll and inner containers, fix $$(\'[data-page]\') ARIA sync, and release Learning Focus cleanly.');
