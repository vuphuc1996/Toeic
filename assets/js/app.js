import {
  APP_RELEASE_VERSION,
  $,
  $$,
  state,
  uiRefs,
  registerUiHandlers,
  LEARNING_MODULE_DEFS,
  REMINDER_INTERVAL_OPTIONS,
  FLASH_SESSION_SIZE,
  COMPACT_LAYOUT_MEDIA_QUERY,
  normalizedAnswer,
  displayWord,
  renderExamWorkspaceMatrix
} from './core/state.js?__release=2.96.6';
import { saveMockStorage, savePracticeSession, exportLearnerBackup, restoreLearnerBackupFile } from './core/storage.js?__release=2.96.6';
import {
  fetchReleaseResponseWithRetry,
  fetchFreshReleaseResponse,
  readReleaseJson,
  ensureLearningModule,
  loadAllLearningModules,
  renderModuleHealthDashboard,
  syncPageModuleStateBanner,
  registerSW
} from './core/release-loader.js?__release=2.96.6';
import { sortWords, normalizeRecord, loadPersonalVocabulary, updateStorageLabel, migrateChoiceIdentity } from './core/vocabulary.js?__release=2.96.6';
import {
  speakText,
  stopSpeech,
  playListeningAudio,
  playListeningVocabulary,
  playReadingText,
  playFoundationListening,
  toggleListeningPlayback,
  bindTtsSettings
} from './core/tts.js?__release=2.96.6';
import { ensureObjectiveProgress, recordExplanationRubric } from './learning-outcome-progress.js?__release=2.96.6';
import { toast, showResumableActivityToast } from './ui/toast.js?__release=2.96.6';
import {
  isMobileOrTabletDevice,
  markInstallInviteDismissed,
  syncInstallButton,
  closeInstallInvite,
  openInstallInvite,
  runNativeInstall,
  initializeInstallInvite,
  closeGoogleSearchPanel,
  openGoogleSearch,
  showAIPromptModal,
  buildWordAIPrompt,
  buildGrammarAIPrompt,
  buildReadingAIPrompt,
  buildListeningAIPrompt,
  openLookupTerm,
  showDetail,
  openEditor,
  closeModal,
  closeLearningFocus,
  handleModalLayerKeydown,
  handleLearningFocusKeydown,
  handleModalLayerFocusIn,
  handleLearningFocusFocusIn,
  handleAssessmentResultSurfaceAction,
  resetModalLayer
} from './ui/modal.js?__release=2.96.6';
import {
  navigate,
  openMobileGroupMenu,
  bindResponsiveHeaderLayout,
  initializeScrollReveal,
  setLearnerFontScale,
  renderDeviceGreeting,
  updateDate
} from './ui/shell.js?__release=2.96.6';
import { updateOverview, renderToeicPartInsights, renderLearningObjectiveProgress, renderRecallQueue, renderDashboardFigmaOverview, openRecallItem, saveObjectivePractice } from './ui/dashboard.js?__release=2.96.6';
import { populateFilters, syncTopicShowcaseSelection, renderTopicShowcase, renderDictionaryAlphabet, renderDictionary, goToLetter } from './ui/dictionary.js?__release=2.96.6';
import {
  renderFlashHome,
  openFlashTopicPreview,
  renderFlashTopicPicker,
  filterFlashTopicPicker,
  startFlashSession,
  advanceFlashCard,
  renderFlashQuiz,
  answerFlashQuiz,
  confirmFlashQuizResult
} from './ui/flashcards.js?__release=2.96.6';
import {
  startPracticeFocus,
  updatePracticeFocusHeader,
  nextQuestion,
  skipQuestion,
  submitAnswer,
  renderQuestion,
  updatePracticeStats,
  holdCurrentQuestion,
  buildPracticeAIPrompt,
  cancelAutoAdvanceWait,
  acknowledgePracticeReview,
  dismissPracticeReviewModal,
  hasResumablePracticeSession,
  resumePracticeSession,
  cancelPracticeSession,
  pauseAutoAdvance,
  resumeAutoAdvance,
  clearAutoAdvance,
  updateAutoAdvanceUI,
  refreshPracticeModeAvailability,
  confirmSinglePracticeResult
} from './ui/practice.js?__release=2.96.6';
import {
  openFoundationPreview,
  startPlacementDiagnostic,
  answerPlacementQuestion,
  renderPlacementQuestion,
  finalizePlacementDiagnostic,
  applyPlacementLevel,
  renderFoundationPath,
  exportFoundationProductionPortfolio,
  showFoundationAssessmentResult,
  confirmFoundationAssessmentResult,
  playAlphabetSound,
  answerFoundationListening,
  answerFoundationReading,
  answerFoundationRecall,
  saveFoundationProduction,
  saveFoundationProductionRevision,
  answerFoundationApplication,
  answerFoundationQuestion
} from './ui/foundation.js?__release=2.96.6';
import {
  openGrammarPreview,
  openReadingPreview,
  openListeningPreview,
  retryPracticeQuestion,
  retryAllPracticeQuestions,
  maybeShowPracticeBatchResult,
  confirmPracticeBatchResult,
  renderGrammarLibrary,
  openGrammarLesson,
  answerGrammarExercise,
  renderReadingLibrary,
  openReadingDetail,
  answerReadingQuestion,
  renderListeningLibrary,
  openListeningDetail,
  answerListeningQuestion
} from './ui/libraries.js?__release=2.96.6';
import {
  loadMockState,
  openMockWorkspace,
  startMockExam,
  resumeMockExam,
  discardMockExam,
  setMockAnswer,
  toggleMockFlag,
  submitMockExam,
  showPendingMockResult,
  confirmMockExamResult,
  renderMockExam,
  renderMockHome
} from './ui/mock.js?__release=2.96.6';
import { renderReminderStatus, setReminderEnabled, requestNotificationPermission, initializePractice, setAutoNextSettings, syncSettingsUI } from './ui/settings.js?__release=2.96.6';
import { renderDataTable, deleteWord, exportJSON, exportCSV, importFile, resetWorkspace } from './ui/data-manager.js?__release=2.96.6';
import {
  setQuickHelpOpen,
  toggleQuickHelp,
  closeRobotSettings,
  toggleRobotSettings,
  closeRobotPrompts,
  toggleRobotPrompts,
  wakeRobotBuddy,
  hideRobotIdleNudge,
  scheduleRobotIdle,
  sendRobotMessage,
  handleRobotChoice,
  handleRobotCommand,
  handleRobotInput,
  showRobotChatBackButton,
  restoreRobotTopicMenu,
  initializeRobotCompanion,
  toggleRobotMute,
  toggleRobotInsights,
  robotReadSettings,
  recordRobotAnswerOutcome,
  recordRobotAnswerBatch,
  syncRobotSettingsCheckboxes,
  isRobotBuddyMuted,
  setRobotIdleSnoozeUntil
} from './ui/robot-panel.js?__release=2.96.6';
import { dbGet, dbSet } from './core/storage.js?__release=2.96.6';

registerUiHandlers({
  populateFilters,
  renderTopicShowcase,
  renderDictionaryAlphabet,
  renderDictionary,
  syncTopicShowcaseSelection,
  goToLetter,
  renderToeicPartInsights,
  renderLearningObjectiveProgress,
  renderRecallQueue,
  renderDashboardFigmaOverview,
  updateOverview,
  navigate,
  saveMockStorage,
  openMockWorkspace,
  resumeMockExam,
  discardMockExam,
  showPendingMockResult,
  confirmMockExamResult,
  hasResumablePracticeSession,
  savePracticeSession,
  resumePracticeSession,
  cancelPracticeSession,
  pauseAutoAdvance,
  resumeAutoAdvance,
  clearAutoAdvance,
  updateAutoAdvanceUI,
  dismissPracticeReviewModal,
  cancelAutoAdvanceWait,
  renderQuestion,
  updatePracticeStats,
  nextQuestion,
  refreshPracticeModeAvailability,
  startPracticeFocus,
  confirmSinglePracticeResult,
  confirmPracticeBatchResult,
  openGrammarLesson,
  openReadingDetail,
  openListeningDetail,
  renderGrammarLibrary,
  renderReadingLibrary,
  renderListeningLibrary,
  confirmFoundationAssessmentResult,
  finalizePlacementDiagnostic,
  renderFoundationPath,
  confirmFlashQuizResult,
  renderFlashHome,
  renderReminderStatus,
  syncSettingsUI,
  renderDataTable,
  setQuickHelpOpen,
  recordRobotAnswerOutcome,
  recordRobotAnswerBatch,
  syncRobotSettingsCheckboxes
});

async function loadData() {
  const manifestResponse = await fetchReleaseResponseWithRetry('./data/manifest.json', APP_RELEASE_VERSION);
  let manifest = await readReleaseJson('./data/manifest.json', manifestResponse, APP_RELEASE_VERSION);
  if (manifest.version !== APP_RELEASE_VERSION) {
    const freshManifest = await fetchFreshReleaseResponse('./data/manifest.json', APP_RELEASE_VERSION);
    manifest = await readReleaseJson('./data/manifest.json', freshManifest, APP_RELEASE_VERSION);
  }
  if (manifest.version !== APP_RELEASE_VERSION) {
    throw new Error(`Lệch phiên bản dữ liệu sau khi đồng bộ lại: giao diện ${APP_RELEASE_VERSION}, manifest ${manifest.version || 'không xác định'}. Hãy tải lại toàn bộ bản phát hành.`);
  }
  if (!Array.isArray(manifest.letters) || !manifest.letters.length) {
    throw new Error('Manifest không có danh sách dữ liệu từ vựng A–Z hợp lệ.');
  }
  const declaredTotal = manifest.letters.reduce((sum, item) => sum + (Number.isInteger(item.count) ? item.count : 0), 0);
  if (!Number.isInteger(manifest.totalWords) || declaredTotal !== manifest.totalWords) {
    throw new Error(`Manifest không nhất quán: tổng count A–Z là ${declaredTotal}, totalWords là ${manifest.totalWords}.`);
  }
  const fetchReleaseJson = path => fetchReleaseResponseWithRetry(path, manifest.version);
  const [categoryResponse, relatedResponse, ...letterResponses] = await Promise.all([
    fetchReleaseJson(manifest.categories),
    fetchReleaseJson('./data/related-terms.json').catch(() => null),
    ...manifest.letters.map(x => fetchReleaseJson(x.file))
  ]);
  if (!categoryResponse.ok) throw new Error('Không đọc được categories.json.');
  const categoryData = await readReleaseJson(manifest.categories, categoryResponse, manifest.version, manifest);
  if (relatedResponse?.ok) {
    const relatedData = await readReleaseJson('./data/related-terms.json', relatedResponse, manifest.version, manifest);
    state.relatedTerms = new Map((relatedData.terms || []).map(item => [normalizedAnswer(item.term), item]));
  } else {
    state.relatedTerms = new Map();
  }
  const loaded = [];
  for (let i = 0; i < letterResponses.length; i++) {
    let response = letterResponses[i];
    const entry = manifest.letters[i];
    let payload = await readReleaseJson(entry.file, response, manifest.version, manifest);
    const isSyncedLetter = data => Boolean(data && data.letter === entry.letter && Array.isArray(data.words) && data.words.length === entry.count);
    if (!isSyncedLetter(payload)) {
      response = await fetchFreshReleaseResponse(entry.file, manifest.version);
      payload = await readReleaseJson(entry.file, response, manifest.version, manifest);
    }
    if (!Array.isArray(payload.words)) throw new Error(`Tệp ${entry.letter}.json không có mảng words sau khi đồng bộ lại.`);
    if (payload.letter !== entry.letter) throw new Error(`Sai dữ liệu chữ ${entry.letter} sau khi đồng bộ lại: payload tự khai báo chữ ${payload.letter || 'trống'}.`);
    if (payload.words.length !== entry.count) {
      throw new Error(`Dữ liệu từ vựng chữ ${entry.letter} vẫn chưa đồng bộ sau khi tải mới: manifest yêu cầu ${entry.count}, tải được ${payload.words.length}. Ứng dụng đã dừng để bảo vệ dữ liệu.`);
    }
    loaded.push(...payload.words.map(raw => normalizeRecord(raw, { requireCefr: true })));
  }
  const uniqueIds = new Set(loaded.map(item => item.id));
  const uniqueWords = new Set(loaded.map(item => normalizedAnswer(item.word)));
  if (loaded.length !== manifest.totalWords) {
    throw new Error(`Dữ liệu từ vựng chưa đồng bộ: manifest ${manifest.totalWords} từ nhưng tải được ${loaded.length}. Hãy tải lại bản phát hành đầy đủ.`);
  }
  if (uniqueIds.size !== loaded.length || uniqueWords.size !== loaded.length) {
    throw new Error('Dữ liệu từ vựng có ID hoặc từ vựng trùng lặp; ứng dụng đã dừng để tránh tính sai số lượng.');
  }
  state.dataManifest = manifest;
  state.baseWords = sortWords(loaded);
  state.categories = categoryData.categories || [];
  await loadPersonalVocabulary();
  updateOverview();
  populateFilters();
  renderDictionary();
  renderDataTable();
  updateStorageLabel();

  try {
    const saved = JSON.parse(localStorage.getItem('toeic:foundation-reading-progress:v1') || '{}');
    state.foundationReadingProgress = saved && typeof saved === 'object' ? saved : {};
  } catch {
    state.foundationReadingProgress = {};
  }
  try {
    const saved = JSON.parse(localStorage.getItem('toeic:foundation-listening-progress:v1') || '{}');
    state.foundationListeningProgress = saved && typeof saved === 'object' ? saved : {};
  } catch {
    state.foundationListeningProgress = {};
  }
  try {
    const saved = JSON.parse(localStorage.getItem('toeic:alphabet-sound-progress:v1') || '{}');
    state.alphabetSoundProgress = saved && typeof saved === 'object' ? saved : {};
  } catch {
    state.alphabetSoundProgress = {};
  }
  try {
    state.placementState = JSON.parse(localStorage.getItem('toeic:placement-diagnostic:v1') || 'null');
  } catch {
    state.placementState = null;
  }
  try {
    const saved = JSON.parse(localStorage.getItem('toeic:foundation-progress:v1') || '{}');
    state.foundationProgress = saved && typeof saved === 'object' ? saved : {};
  } catch {
    state.foundationProgress = {};
  }
  try {
    const saved = JSON.parse(localStorage.getItem('toeic:foundation-assessment-drafts:v1') || '{}');
    state.foundationAssessmentDrafts = saved && typeof saved === 'object' ? saved : {};
  } catch {
    state.foundationAssessmentDrafts = {};
  }
  try {
    const level = localStorage.getItem('toeic:learning-start-level:v1');
    if (['ALL', 'PRE-A1', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(level)) state.foundationStartLevel = level;
  } catch {}

  await loadAllLearningModules(manifest);

  try {
    state.grammarProgress = (await dbGet('grammarProgress')) || {};
    state.readingProgress = (await dbGet('readingProgress')) || {};
    state.listeningProgress = (await dbGet('listeningProgress')) || {};
    state.objectiveProgress = ensureObjectiveProgress((await dbGet('objectiveProgress')) || {});
    await migrateChoiceIdentity();
    state.flashProgress = (await dbGet('flashProgress')) || {};
    state.learnerStorageStatus = { status: 'READY', error: null };
  } catch (storageErr) {
    console.warn('Lỗi đọc dữ liệu học tập cục bộ:', storageErr);
    state.learnerStorageStatus = { status: 'ERROR', error: storageErr?.message || 'Không đọc được IndexedDB trên thiết bị' };
  }
  renderModuleHealthDashboard();
  syncPageModuleStateBanner(state.activePage);
  renderToeicPartInsights();
  renderLearningObjectiveProgress();
  renderGrammarLibrary();
  renderReadingLibrary();
  renderListeningLibrary();
  updateOverview();
}

function bindEvents(){
  bindTtsSettings();
  bindResponsiveHeaderLayout();
  initializeScrollReveal();
  $('#fontScaleOptions')?.addEventListener('click', event => {
    const button = event.target.closest('[data-font-scale]');
    if (button) void setLearnerFontScale(button.dataset.fontScale);
  });
  $('#newQuestionButton').addEventListener('click', startPracticeFocus);
  $('#practiceModeGrid')?.addEventListener('click', e => {
    const b = e.target.closest('[data-practice-mode]');
    if (!b) return;
    const select = $('#practiceMode');
    if (select) {
      select.value = b.dataset.practiceMode;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    $$('[data-practice-mode]').forEach(x => {
      const selected = x === b;
      x.classList.toggle('is-selected', selected);
      x.setAttribute('aria-pressed', String(selected));
    });
  });
  $('#nextQuestionButton').addEventListener('click', () => nextQuestion());
  $('#skipQuestionButton').addEventListener('click', skipQuestion);
  $('#practiceMode').addEventListener('change', () => {
    if (uiRefs.learningFocusState.active && uiRefs.learningFocusState.kind === 'practice') {
      const mode = $('#practiceMode').value;
      nextQuestion(mode).then(started => {
        if (started) updatePracticeFocusHeader(state.currentQuestion?.mode || mode);
      });
    }
  });
  $('#answerForm').addEventListener('submit', e => {
    e.preventDefault();
    submitAnswer($('#answerInput').value);
  });
  $('#choiceList').addEventListener('click', e => {
    const b = e.target.closest('[data-choice]');
    if (b && !state.questionAnswered) {
      $$('.choice-option', $('#choiceList')).forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
      submitAnswer(b.dataset.choice);
    }
  });
  $('#weakWordList').addEventListener('click', e => {
    const b = e.target.closest('[data-weak-word]');
    if (b) showDetail(b.dataset.weakWord);
  });
  $('#reminderEnabled').addEventListener('change', e => setReminderEnabled(e.target.checked));
  $('#reminderInterval').addEventListener('change', async () => {
    const selected = Number($('#reminderInterval').value);
    state.reminder.intervalMinutes = REMINDER_INTERVAL_OPTIONS.includes(selected) ? selected : 60;
    if (state.reminder.enabled) state.reminder.nextAt = Date.now() + state.reminder.intervalMinutes * 60000;
    await dbSet('reminderSettings', state.reminder);
    renderReminderStatus();
    toast(`Đã cập nhật chu kỳ ${state.reminder.intervalMinutes} phút.`);
  });
  $('#notificationPermissionButton').addEventListener('click', requestNotificationPermission);
  $('#autoNextEnabled').addEventListener('change', e => setAutoNextSettings(e.target.checked, $('#autoNextDelay').value));
  $('#autoNextDelay').addEventListener('change', () => setAutoNextSettings($('#autoNextEnabled').checked, $('#autoNextDelay').value));
  $('#holdQuestionButton').addEventListener('click', holdCurrentQuestion);
  $('#analyzeAnswerAIButton').addEventListener('click', () => showAIPromptModal(buildPracticeAIPrompt()));

  const compactLayoutMedia = window.matchMedia(COMPACT_LAYOUT_MEDIA_QUERY);
  const refreshCompactTableViews = () => {
    if (state.activePage === 'dictionary') renderDictionary();
    if (state.activePage === 'data') renderDataTable();
  };
  if (typeof compactLayoutMedia.addEventListener === 'function') compactLayoutMedia.addEventListener('change', refreshCompactTableViews);
  else compactLayoutMedia.addListener?.(refreshCompactTableViews);

  $('#quickHelpLauncher')?.addEventListener('click', toggleQuickHelp);
  $('#quickHelpClose')?.addEventListener('click', () => setQuickHelpOpen(false));
  $('#robotGearButton')?.addEventListener('click', event => {
    event.stopPropagation();
    toggleRobotSettings();
  });
  $('#robotChatForm')?.addEventListener('submit', handleRobotInput);
  $('#robotMuteToggle')?.addEventListener('click', toggleRobotMute, true);
  $('#robotInsightsToggle')?.addEventListener('click', toggleRobotInsights, true);
  $('#robotIdleNeedHelp')?.addEventListener('click', () => {
    hideRobotIdleNudge();
    setQuickHelpOpen(true);
  });
  $('#robotIdleDismiss')?.addEventListener('click', () => {
    hideRobotIdleNudge();
    setRobotIdleSnoozeUntil(Date.now() + 600000);
    scheduleRobotIdle(600000);
  });
  $('#quickHelp')?.addEventListener('click', event => {
    wakeRobotBuddy();
    const more = event.target.closest('[data-robot-prompts-toggle]');
    if (more) {
      toggleRobotPrompts();
      return;
    }
    const back = event.target.closest('[data-robot-back]');
    if (back) {
      restoreRobotTopicMenu();
      return;
    }
    const choice = event.target.closest('[data-robot-choice]');
    if (choice) {
      handleRobotChoice(choice.dataset.robotChoice);
      return;
    }
    const prompt = event.target.closest('[data-robot-prompt]');
    if (prompt) {
      closeRobotPrompts();
      if (prompt.dataset.robotTopic === 'true') showRobotChatBackButton();
      sendRobotMessage(prompt.dataset.robotPrompt);
      return;
    }
    const command = event.target.closest('[data-robot-command],[data-robot-page]');
    if (command) {
      closeRobotPrompts();
      handleRobotCommand(command.dataset.robotCommand || '', command.dataset.robotPage || '');
    }
  });
  document.addEventListener('pointerdown', event => {
    const target = event.target;
    const settings = $('#robotSettingsPopover');
    const gear = $('#robotGearButton');
    if (settings && !settings.hidden && !settings.contains(target) && !gear?.contains(target)) closeRobotSettings();
    const drawer = $('#robotPromptsDrawer');
    const prompts = $('#robotQuickPrompts');
    if (drawer && !drawer.hidden && !drawer.contains(target) && !prompts?.contains(target)) closeRobotPrompts();
  });
  document.addEventListener(
    'keydown',
    event => {
      if (event.key !== 'Escape') return;
      const settings = $('#robotSettingsPopover');
      const drawer = $('#robotPromptsDrawer');
      if (settings && !settings.hidden) {
        closeRobotSettings();
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (drawer && !drawer.hidden) {
        closeRobotPrompts();
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) renderRecallQueue();
  });
  window.addEventListener('focus', renderRecallQueue);
  document.addEventListener(
    'error',
    event => {
      const image = event.target;
      if (image instanceof HTMLImageElement && image.matches('.flash-topic-image img,.flashcard-art img')) {
        image.hidden = true;
        image.parentElement?.classList.add('image-missing');
      }
    },
    true
  );
  $$('[data-page]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.page)));
  $$('[data-menu-toggle]').forEach(b => b.addEventListener('click', () => openMobileGroupMenu(b.dataset.menuToggle)));
  $('#mobileGroupMenu')?.addEventListener('click', e => {
    if (e.target.closest('[data-group-close]')) $('#mobileGroupMenu').hidden = true;
    const item = e.target.closest('[data-group-page]');
    if (item) {
      $('#mobileGroupMenu').hidden = true;
      navigate(item.dataset.groupPage);
    }
  });
  $$('[data-go]').forEach(b => b.addEventListener('click', () => navigate(b.dataset.go)));
  document.addEventListener('click', e => {
    const scrollBtn = e.target.closest('[data-scroll-target]');
    if (scrollBtn) {
      const target = $(scrollBtn.dataset.scrollTarget);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const retryBtn = e.target.closest('[data-retry-module]');
    if (retryBtn) {
      const key = retryBtn.dataset.retryModule;
      if (key === 'all') {
        Object.keys(LEARNING_MODULE_DEFS)
          .filter(k => state.moduleStatus?.[k]?.status === 'ERROR')
          .forEach(k => void ensureLearningModule(k, { retry: true }));
      } else if (key) {
        void ensureLearningModule(key, { retry: true });
      }
    }
  });

  $('#learningRecallQueue')?.addEventListener('click', e => {
    const button = e.target.closest('[data-recall-open]');
    if (button) openRecallItem(button.dataset.recallOpen, button.dataset.recallItem);
  });
  $('#toeicProgressPanel')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-toeic-part]');
    if (!btn) return;
    const area = btn.dataset.toeicArea;
    const part = btn.dataset.toeicPart;
    navigate(area);
    const filter = area === 'listening' ? $('#listeningPartFilter') : $('#readingPartFilter');
    if (filter) {
      filter.value = part;
      if (area === 'listening') renderListeningLibrary();
      else renderReadingLibrary();
    }
  });
  $('#alphabetFilter').addEventListener('click', e => {
    const b = e.target.closest('[data-letter]');
    if (b && !b.disabled) {
      state.activeLetter = b.dataset.letter;
      renderDictionary();
    }
  });
  $('#topicShowcase')?.addEventListener('click', e => {
    const b = e.target.closest('[data-topic]');
    if (!b || !e.currentTarget.contains(b)) return;
    $('#topicFilter').value = b.dataset.topic || '';
    state.activeLetter = '';
    syncTopicShowcaseSelection();
    renderDictionary();
  });
  $('#dictionaryFilterRails')?.addEventListener('click', e => {
    const topic = e.target.closest('[data-topic]');
    if (topic) {
      $('#topicFilter').value = topic.dataset.topic || '';
      state.activeLetter = '';
      syncTopicShowcaseSelection();
      renderDictionary();
      return;
    }
    const letter = e.target.closest('[data-letter]');
    if (letter && !letter.disabled) {
      state.activeLetter = letter.dataset.letter || '';
      renderDictionary();
    }
  });
  ['dictionarySearch', 'topicFilter', 'posFilter', 'cefrFilter', 'dictionarySourceFilter'].forEach(id =>
    $('#' + id).addEventListener('input', () => {
      if (id === 'dictionarySearch' && document.activeElement !== $('#globalSearch')) {
        const gs = $('#globalSearch');
        if (gs && gs.value !== $('#dictionarySearch').value) gs.value = $('#dictionarySearch').value;
      }
      if (id === 'topicFilter') syncTopicShowcaseSelection();
      renderDictionary();
    })
  );
  $('#dictionarySourceFilter').addEventListener('change', renderDictionary);
  $('#resetFilters').addEventListener('click', () => {
    state.activeLetter = '';
    $('#dictionarySearch').value = '';
    const gs = $('#globalSearch');
    if (gs) gs.value = '';
    $('#topicFilter').value = '';
    $('#posFilter').value = '';
    $('#cefrFilter').value = '';
    $('#dictionarySourceFilter').value = 'all';
    syncTopicShowcaseSelection();
    renderDictionary();
  });
  $('#activeFilters')?.addEventListener('click', event => {
    const button = event.target.closest('[data-filter-remove]');
    if (!button) return;
    const key = button.dataset.filterRemove;
    if (key === 'all') {
      $('#resetFilters')?.click();
      return;
    }
    if (key === 'letter') state.activeLetter = '';
    else if (key === 'topic') $('#topicFilter').value = '';
    else if (key === 'pos') $('#posFilter').value = '';
    else if (key === 'level') $('#cefrFilter').value = '';
    else if (key === 'source') $('#dictionarySourceFilter').value = 'all';
    syncTopicShowcaseSelection();
    renderDictionary();
  });
  const openDictionaryRow = event => {
    const explicit = event.target.closest('[data-detail]');
    const row = event.target.closest('[data-word-row]');
    const id = explicit?.dataset.detail || (row && !event.target.closest('a,input,select,textarea,button') ? row.dataset.wordRow : '');
    if (id) showDetail(id);
  };
  const activateDictionaryRow = event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const row = event.target.closest('[data-word-row]');
    if (!row || event.target !== row) return;
    event.preventDefault();
    showDetail(row.dataset.wordRow);
  };
  $('#wordTableBody').addEventListener('click', openDictionaryRow);
  $('#wordCardList').addEventListener('click', openDictionaryRow);
  $('#wordTableBody').addEventListener('keydown', activateDictionaryRow);
  $('#wordCardList').addEventListener('keydown', activateDictionaryRow);
  $('#dataTableBody').addEventListener('click', e => {
    const detail = e.target.closest('[data-detail]');
    if (detail) {
      showDetail(detail.dataset.detail);
      return;
    }
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-delete]');
    if (edit) {
      openEditor(edit.dataset.edit);
      return;
    }
    if (del) deleteWord(del.dataset.delete);
  });
  $('#dataCardList')?.addEventListener('click', e => {
    const detail = e.target.closest('[data-detail]');
    if (detail) {
      showDetail(detail.dataset.detail);
      return;
    }
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-delete]');
    if (edit) {
      openEditor(edit.dataset.edit);
      return;
    }
    if (del) deleteWord(del.dataset.delete);
  });
  $('#settingsRobotMuteToggle')?.addEventListener('change', e => {
    const shouldMute = !e.target.checked;
    if (shouldMute !== isRobotBuddyMuted()) toggleRobotMute();
    else syncRobotSettingsCheckboxes();
  });
  $('#settingsRobotInsightsToggle')?.addEventListener('change', e => {
    const desired = Boolean(e.target.checked);
    const current = robotReadSettings().learningInsightsEnabled === true;
    if (desired !== current) toggleRobotInsights();
    else syncRobotSettingsCheckboxes();
  });
  $('#dataSearch').addEventListener('input', renderDataTable);
  $('#grammarSearch').addEventListener('input', renderGrammarLibrary);
  $('#grammarCategoryFilter').addEventListener('change', renderGrammarLibrary);
  $('#grammarLevelFilter').addEventListener('change', renderGrammarLibrary);
  $('#grammarPartFilter')?.addEventListener('change', renderGrammarLibrary);
  $('#readingSearch').addEventListener('input', renderReadingLibrary);
  $('#readingPartFilter')?.addEventListener('change', renderReadingLibrary);
  $('#readingTopicFilter').addEventListener('change', renderReadingLibrary);
  $('#readingLevelFilter').addEventListener('change', renderReadingLibrary);
  $('#listeningSearch').addEventListener('input', renderListeningLibrary);
  $('#listeningPartFilter').addEventListener('change', renderListeningLibrary);
  $('#listeningLevelFilter').addEventListener('change', renderListeningLibrary);
  $('#page-mock')?.addEventListener('click', e => {
    const start = e.target.closest('[data-mock-start]');
    if (start) {
      startMockExam(start.dataset.mockStart);
      return;
    }
    const answer = e.target.closest('[data-mock-answer]');
    if (answer) {
      setMockAnswer(answer.dataset.mockAnswer, Number(answer.dataset.choiceIndex));
      return;
    }
    const flag = e.target.closest('[data-mock-flag]');
    if (flag) {
      toggleMockFlag(flag.dataset.mockFlag);
      return;
    }
    const audio = e.target.closest('[data-mock-audio]');
    if (audio) {
      playListeningAudio(audio.dataset.mockAudio, { statusElement: document.getElementById(`mock-audio-status-${audio.dataset.mockAudio}`) });
      return;
    }
    const jump = e.target.closest('[data-mock-jump]');
    if (jump) {
      document.getElementById(`mock-question-${jump.dataset.mockJump}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      $$('#mockQuestionMap [data-mock-jump]').forEach(button => button.classList.toggle('is-current', button === jump));
      return;
    }
    if (e.target.closest('#mockSubmitButton')) {
      submitMockExam();
      return;
    }
    if (e.target.closest('#mockClearFlagsButton')) {
      if (state.mockExam) {
        state.mockExam.flags = [];
        saveMockStorage();
        renderMockExam();
      }
      return;
    }
    const newExam = e.target.closest('[data-mock-new]');
    if (newExam) {
      state.lastMockResult = null;
      renderMockHome();
      startMockExam(newExam.dataset.mockNew);
      return;
    }
    if (e.target.closest('[data-mock-home]')) {
      state.lastMockResult = null;
      saveMockStorage();
      renderMockHome();
    }
  });
  document.addEventListener(
    'error',
    event => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement)) return;
      if (image.matches('.mock-part1-image') && !image.dataset.fallbackApplied) {
        const fallback = image.dataset.fallbackSrc;
        if (fallback && image.src !== new URL(fallback, document.baseURI).href) {
          image.dataset.fallbackApplied = '1';
          image.src = fallback;
          return;
        }
        image.closest('.mock-part1-frame')?.classList.add('image-missing');
      }
    },
    true
  );
  $('#flashStudyAllButton')?.addEventListener('click', () => openFlashTopicPreview('ALL'));
  $('#flashChooseTopicButton')?.addEventListener('click', renderFlashTopicPicker);
  $('#modalContent')?.addEventListener('input', e => {
    if (e.target?.id === 'flashTopicSearch') filterFlashTopicPicker();
  });
  $('#flashcardStage')?.addEventListener('click', e => {
    const speak = e.target.closest('[data-flash-speak]');
    if (speak) {
      e.stopPropagation();
      speakText(speak.dataset.flashSpeak, null, '', state.settings.tts?.defaultGender || 'female');
      return;
    }
    if (e.target.closest('[data-flash-flip]') || e.target.closest('[data-flash-card]')) advanceFlashCard();
  });
  $('#flashcardStage')?.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-flash-card]')) {
      e.preventDefault();
      advanceFlashCard();
    }
  });
  $('#flashSessionActions')?.addEventListener('click', e => {
    if (e.target.closest('[data-flash-exit]')) closeLearningFocus();
  });
  $('#flashQuizStage')?.addEventListener('click', e => {
    const button = e.target.closest('[data-flash-answer]');
    if (button) answerFlashQuiz(button.dataset.flashAnswer);
  });
  $('#flashQuizActions')?.addEventListener('click', e => {
    const speak = e.target.closest('[data-flash-quiz-speak]');
    if (speak) speakText(speak.dataset.flashQuizSpeak, null, '', state.settings.tts?.defaultGender || 'female');
    if (e.target.closest('[data-flash-quiz-next]')) {
      state.flashQuizIndex++;
      renderFlashQuiz();
    }
  });
  $('#flashResult')?.addEventListener('click', e => {
    const ss = state.flashSession;
    const topic = ss?.topic || 'ALL';
    if (e.target.closest('[data-flash-next-batch]')) {
      const previousIds = [...new Set([...(ss?.batchExcludeIds || []), ...(ss?.words || []).map(word => word.id)])];
      startFlashSession(topic, [], previousIds);
      return;
    }
    if (e.target.closest('[data-flash-review-wrong]')) {
      const wrongIds = [...new Set((ss?.pendingWrongIds || state.flashQuizAnswers.filter(item => !item.correct).map(item => item.id)).slice(0, FLASH_SESSION_SIZE))];
      const wrongSet = new Set(wrongIds);
      const previousCorrectIds = [...new Set([...(ss?.batchExcludeIds || []), ...(ss?.words || []).filter(word => !wrongSet.has(word.id)).map(word => word.id)])];
      startFlashSession(topic, wrongIds, previousCorrectIds, { reviewOnly: true });
      return;
    }
    if (e.target.closest('[data-flash-home]')) closeLearningFocus();
  });
  $('#grammarCardList').addEventListener('click', e => {
    const b = e.target.closest('[data-grammar-open]');
    if (b) openGrammarPreview(b.dataset.grammarOpen);
  });
  $('#readingCardList').addEventListener('click', e => {
    const b = e.target.closest('[data-reading-open]');
    if (b) openReadingPreview(b.dataset.readingOpen);
  });
  $('#listeningCardList').addEventListener('click', e => {
    const b = e.target.closest('[data-listening-open]');
    if (b) openListeningPreview(b.dataset.listeningOpen);
  });
  $('#dataLetterFilter').addEventListener('change', renderDataTable);
  $('#dataTopicFilter').addEventListener('change', renderDataTable);
  $('#dataPosFilter').addEventListener('change', renderDataTable);
  $('#dataSourceFilter').addEventListener('change', renderDataTable);
  $('#resetDataFilters').addEventListener('click', () => {
    $('#dataSearch').value = '';
    $('#dataLetterFilter').value = '';
    $('#dataTopicFilter').value = '';
    $('#dataPosFilter').value = '';
    $('#dataSourceFilter').value = 'all';
    renderDataTable();
  });
  $('#addWordButton').addEventListener('click', () => openEditor());
  $('#importButton').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importFile(file);
    } catch (err) {
      toast(`Import thất bại: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });
  $('#exportJsonButton').addEventListener('click', exportJSON);
  $('#exportCsvButton').addEventListener('click', exportCSV);
  $('#resetLocalButton').addEventListener('click', resetWorkspace);
  $('#exportLearnerBackupButton')?.addEventListener('click', exportLearnerBackup);
  $('#restoreLearnerBackupButton')?.addEventListener('click', () => $('#learnerBackupFile')?.click());
  $('#learnerBackupFile')?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await restoreLearnerBackupFile(file);
    } catch (error) {
      toast(`Khôi phục thất bại: ${error.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });
  $('#closeModal').addEventListener('click', closeModal);
  $('#learningFocusClose')?.addEventListener('click', closeLearningFocus);
  $('#learningFocusContent')?.addEventListener('click', handleAssessmentResultSurfaceAction);
  $('#foundationLessonList')?.addEventListener('click', e => {
    const b = e.target.closest('[data-foundation-open]');
    if (b) openFoundationPreview(b.dataset.foundationOpen);
  });
  $('#startPlacementDiagnostic')?.addEventListener('click', startPlacementDiagnostic);
  document.addEventListener('click', e => {
    const answer = e.target.closest('[data-placement-answer]');
    if (answer) {
      answerPlacementQuestion(answer);
      return;
    }
    if (e.target.closest('[data-placement-next]')) {
      if (state.placementState) {
        state.placementState.index++;
        renderPlacementQuestion();
      }
      return;
    }
    const apply = e.target.closest('[data-placement-apply]');
    if (apply) {
      applyPlacementLevel(apply.dataset.placementApply);
      return;
    }
    if (e.target.closest('[data-placement-retry]')) startPlacementDiagnostic();
  });
  $('#foundationStartLevel')?.addEventListener('change', e => {
    const level = e.target.value;
    state.foundationStartLevel = ['ALL', 'PRE-A1', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(level) ? level : 'ALL';
    try {
      localStorage.setItem('toeic:learning-start-level:v1', state.foundationStartLevel);
    } catch {}
    renderFoundationPath();
  });
  $('#learningFocusBackdrop')?.addEventListener('click', e => {
    if (e.target.id === 'learningFocusBackdrop') return;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && uiRefs.learningFocusState.active && $('#modalLayer')?.hidden !== false) closeLearningFocus();
  });
  document.addEventListener('keydown', handleModalLayerKeydown);
  document.addEventListener('keydown', handleLearningFocusKeydown);
  document.addEventListener('focusin', handleModalLayerFocusIn);
  document.addEventListener('focusin', handleLearningFocusFocusIn);
  $('#modalLayer')?.addEventListener('click', e => {
    if (
      e.target.id === 'modalLayer' &&
      (state.practiceReviewPending ||
        state.autoAdvanceWaiting ||
        state.pendingPracticeBatch ||
        state.pendingFoundationAssessment ||
        state.pendingSinglePractice ||
        state.pendingFlashQuizResult ||
        state.pendingPlacementResult ||
        state.pendingMockResult)
    ) {
      return;
    }
    if (e.target.id === 'modalLayer') closeModal();
  });
  $('#closeGoogleSearch').addEventListener('click', closeGoogleSearchPanel);
  $('#googleSearchBackdrop').addEventListener('click', e => {
    if (e.target.id === 'googleSearchBackdrop') closeGoogleSearchPanel();
  });
  $('#runGoogleAIButton').addEventListener('click', openGoogleSearch);
  $('#modalContent').addEventListener('click', e => {
    if (e.target.closest('[data-foundation-production-export]')) exportFoundationProductionPortfolio();
  });
  $('#modalContent').addEventListener('click', async e => {
    const previewStart = e.target.closest('[data-preview-start]');
    if (previewStart) {
      const action = uiRefs.pendingPreviewAction;
      uiRefs.pendingPreviewAction = null;
      resetModalLayer();
      if (typeof action === 'function') action();
      return;
    }
    if (e.target.closest('[data-preview-close]')) {
      closeModal();
      return;
    }
    if (await handleAssessmentResultSurfaceAction(e)) return;
    const practiceBatchResult = e.target.closest('[data-practice-batch-result]');
    if (practiceBatchResult) {
      maybeShowPracticeBatchResult(practiceBatchResult.dataset.practiceBatchResult, practiceBatchResult.dataset.resourceId);
      return;
    }
    const foundationBatchResult = e.target.closest('[data-foundation-batch-result]');
    if (foundationBatchResult) {
      const kind = foundationBatchResult.dataset.foundationBatchResult;
      const lessonId = foundationBatchResult.dataset.lessonId;
      const scopeId = foundationBatchResult.dataset.foundationScope || '';
      const questions =
        kind === 'foundation-recognition'
          ? state.foundationLessons.find(x => x.id === lessonId)?.questionBank || []
          : kind === 'foundation-application'
            ? [{ ...state.foundationLessons.find(x => x.id === lessonId)?.applicationTask, id: state.foundationLessons.find(x => x.id === lessonId)?.applicationTask?.id }]
            : kind === 'foundation-reading'
              ? (scopeId === 'reading2' ? state.foundationReadingExtendedPassages : state.foundationReadingPassages).find(x => x.lessonId === lessonId)?.questions || []
              : state.foundationListeningClips.find(x => x.lessonId === lessonId && (scopeId === 'listening2' ? x.evidenceScope === 'listening2' : !x.supplementary))?.questions || [];
      showFoundationAssessmentResult(kind, lessonId, questions, scopeId);
      return;
    }
    const alphabetPlay = e.target.closest('[data-alphabet-play]');
    if (alphabetPlay) {
      playAlphabetSound(alphabetPlay);
      return;
    }
    const foundationListening = e.target.closest('[data-foundation-listening-answer]');
    if (foundationListening) {
      answerFoundationListening(foundationListening);
      return;
    }
    const foundationListenPlay = e.target.closest('[data-foundation-listening-play]');
    if (foundationListenPlay) {
      playFoundationListening(foundationListenPlay.dataset.foundationListeningPlay);
      return;
    }
    const foundationListenStop = e.target.closest('[data-foundation-listening-stop]');
    if (foundationListenStop) {
      stopSpeech();
      return;
    }
    const foundationTranscriptToggle = e.target.closest('[data-foundation-listening-transcript-toggle]');
    if (foundationTranscriptToggle) {
      const transcript = foundationTranscriptToggle.closest('[data-foundation-listening]')?.querySelector('[data-foundation-listening-transcript]');
      if (transcript) {
        transcript.hidden = !transcript.hidden;
        foundationTranscriptToggle.textContent = transcript.hidden ? 'Hiện transcript' : 'Ẩn transcript';
      }
      return;
    }
    const foundationReading = e.target.closest('[data-foundation-reading-answer]');
    if (foundationReading) {
      answerFoundationReading(foundationReading);
      return;
    }
    const foundationApplication = e.target.closest('[data-foundation-application-answer]');
    if (foundationApplication) {
      answerFoundationApplication(foundationApplication);
      return;
    }
    const foundationRecall = e.target.closest('[data-foundation-recall-answer]');
    if (foundationRecall) {
      answerFoundationRecall(foundationRecall);
      return;
    }
    const foundationProduction = e.target.closest('[data-foundation-production-save]');
    if (foundationProduction) {
      saveFoundationProduction(foundationProduction);
      return;
    }
    const foundationProductionRevision = e.target.closest('[data-foundation-production-revision-save]');
    if (foundationProductionRevision) {
      saveFoundationProductionRevision(foundationProductionRevision);
      return;
    }
    const foundationAnswer = e.target.closest('[data-foundation-answer]');
    if (foundationAnswer) {
      answerFoundationQuestion(foundationAnswer);
      return;
    }
    const edit = e.target.closest('[data-edit]');
    const ai = e.target.closest('[data-ai-word]');
    const grammarAI = e.target.closest('[data-ai-lesson]');
    const readingAI = e.target.closest('[data-ai-reading]');
    const listeningAI = e.target.closest('[data-ai-listening]');
    const reviewAI = e.target.closest('[data-practice-review-ai]');
    const grammarChoice = e.target.closest('[data-grammar-choice]');
    const readingChoice = e.target.closest('[data-reading-choice]');
    const readingSpeak = e.target.closest('[data-reading-speak]');
    const lookup = e.target.closest('[data-lookup-term]');
    const listeningChoice = e.target.closest('[data-listening-choice]');
    const speak = e.target.closest('[data-speak-word]');
    const stop = e.target.closest('[data-stop-speech]');
    const play = e.target.closest('[data-listening-play]');
    const pauseListening = e.target.closest('[data-listening-pause-toggle]');
    const vocabPlay = e.target.closest('[data-listening-vocab-play]');
    const reviewOk = e.target.closest('[data-practice-review-ok]');
    const saveRubric = e.target.closest('[data-save-explanation-rubric]');
    const retry = e.target.closest('[data-practice-retry]');
    const retryAll = e.target.closest('[data-practice-retry-all]');
    const waitCancel = e.target.closest('[data-auto-advance-cancel]');
    if (retry) {
      retryPracticeQuestion(retry);
      return;
    }
    if (retryAll) {
      retryAllPracticeQuestions(retryAll);
      return;
    }
    if (waitCancel) {
      cancelAutoAdvanceWait();
      return;
    }
    if (reviewOk) {
      acknowledgePracticeReview();
      return;
    }
    if (saveRubric) {
      const keys = ['clue', 'fit', 'distractor'];
      const ratings = keys.map(key => {
        const selected = $(`#modalContent [data-explanation-rubric="${key}"]:checked`);
        return selected ? selected.value === 'yes' : null;
      });
      if (ratings.some(value => value === null)) {
        toast('Hãy tự đánh giá đủ cả 3 tiêu chí trước khi lưu.', 'error');
        return;
      }
      const q = state.currentQuestion;
      const objectiveIds = state.objectiveResourceIndex?.[q?.id] || [];
      state.objectiveProgress = recordExplanationRubric(state.objectiveProgress, objectiveIds, q?.id, ratings, Date.now());
      try {
        await saveObjectivePractice();
      } catch (error) {
        console.warn('Không lưu được tự đánh giá:', error);
        toast('Không thể lưu tự đánh giá trên thiết bị này (bộ nhớ trình duyệt có thể đã đầy).', 'error');
        return;
      }
      const score = ratings.filter(Boolean).length;
      const status = $('#modalContent [data-explanation-rubric-status]');
      if (status) status.textContent = `Đã lưu tự đánh giá ${score}/3. Đây là tự báo cáo, không phải điểm mastery.`;
      saveRubric.disabled = true;
      saveRubric.textContent = `Đã lưu · ${score}/3`;
      return;
    }
    if (reviewAI) {
      showAIPromptModal(buildPracticeAIPrompt(), 'Phân tích câu trả lời ôn tập hiện tại');
      return;
    }
    if (edit) openEditor(edit.dataset.edit);
    if (ai) {
      const w = state.words.find(x => x.id === ai.dataset.aiWord);
      if (w) showAIPromptModal(buildWordAIPrompt(w), `Giải thích từ ${displayWord(w.word)} theo ngữ cảnh TOEIC`);
    }
    if (grammarChoice) answerGrammarExercise(grammarChoice);
    if (readingChoice) answerReadingQuestion(readingChoice);
    if (readingSpeak) {
      playReadingText(readingSpeak.dataset.readingSpeak);
      return;
    }
    if (lookup) openLookupTerm(lookup.dataset.lookupTerm);
    if (grammarAI) {
      const lesson = state.grammarLessons.find(x => x.id === grammarAI.dataset.aiLesson);
      if (lesson) showAIPromptModal(buildGrammarAIPrompt(lesson), `Phân tích ngữ pháp ${lesson.title}`);
    }
    if (readingAI) {
      const reading = state.readings.find(x => x.id === readingAI.dataset.aiReading);
      if (reading) showAIPromptModal(buildReadingAIPrompt(reading), `Phân tích bài đọc TOEIC ${reading.title}`);
    }
    if (listeningChoice) answerListeningQuestion(listeningChoice);
    if (listeningAI) {
      const item = state.listening.find(x => x.id === listeningAI.dataset.aiListening);
      if (item) showAIPromptModal(buildListeningAIPrompt(item), `Phân tích bài nghe TOEIC ${item.title}`);
    }
    if (speak) speakText(speak.dataset.speakWord, speak.dataset.accent || null, '', state.settings.tts?.defaultGender || 'female');
    if (stop) stopSpeech();
    if (play) playListeningAudio(play.dataset.listeningPlay);
    if (vocabPlay) playListeningVocabulary(vocabPlay.dataset.listeningVocabPlay);
    if (pauseListening) toggleListeningPlayback();
  });
  document.addEventListener('click', async e => {
    const save = e.target.closest('[data-save-outcome-rubric]');
    if (!save) return;
    const form = save.closest('[data-outcome-rubric]');
    const criterionId = save.dataset.criterionId;
    const questionKey = save.dataset.questionKey;
    if (!form || !criterionId || !questionKey) return;
    const keys = ['clue', 'fit', 'distractor'];
    const ratings = keys.map(key => {
      const selected = [...form.querySelectorAll('[data-outcome-rubric-key]')].find(input => input.dataset.outcomeRubricKey === key && input.checked);
      return selected ? selected.value === 'yes' : null;
    });
    if (ratings.some(value => value === null)) {
      toast('Hãy tự đánh giá đủ cả 3 tiêu chí trước khi lưu.', 'error');
      return;
    }
    state.objectiveProgress = recordExplanationRubric(state.objectiveProgress, [criterionId], questionKey, ratings, Date.now());
    try {
      await saveObjectivePractice();
    } catch (error) {
      console.warn('Không lưu được rubric mục tiêu:', error);
      toast('Không thể lưu tự đánh giá trên thiết bị này (bộ nhớ trình duyệt có thể đã đầy).', 'error');
      return;
    }
    const score = ratings.filter(Boolean).length;
    const status = form.querySelector('[data-outcome-rubric-status]');
    if (status) status.textContent = `Đã lưu tự đánh giá ${score}/3. Đây là tự báo cáo, không phải điểm mastery.`;
    save.disabled = true;
    save.textContent = `Đã lưu · ${score}/3`;
  });

  let isGlobalSearchComposing = false;
  const globalSearchInput = $('#globalSearch');
  function syncGlobalSearchToDictionary(target) {
    const val = target.value;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const dictSearch = $('#dictionarySearch');
    if (dictSearch && dictSearch.value !== val) dictSearch.value = val;
    if (val.length >= 2) {
      if (state.activePage !== 'dictionary') navigate('dictionary', { skipFocus: true });
      else renderDictionary();
    } else if (state.activePage === 'dictionary' && val.length === 0) {
      renderDictionary();
    }
    if (document.activeElement === target && typeof start === 'number') {
      try {
        target.setSelectionRange(start, end);
      } catch {}
    }
  }
  if (globalSearchInput) {
    globalSearchInput.addEventListener('compositionstart', () => {
      isGlobalSearchComposing = true;
    });
    globalSearchInput.addEventListener('compositionend', e => {
      isGlobalSearchComposing = false;
      syncGlobalSearchToDictionary(e.target);
    });
    globalSearchInput.addEventListener('input', e => {
      if (isGlobalSearchComposing || e.isComposing) return;
      syncGlobalSearchToDictionary(e.target);
    });
    globalSearchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const val = e.target.value;
        const dictSearch = $('#dictionarySearch');
        if (dictSearch && dictSearch.value !== val) dictSearch.value = val;
        if (state.activePage !== 'dictionary') navigate('dictionary', { skipFocus: true });
        else renderDictionary();
      }
    });
  }
  $('#modalContent').addEventListener('input', e => {
    const field = e.target.closest('[data-foundation-production-text],[data-foundation-revision-text]');
    if (!field) return;
    const panel = field.closest('[data-foundation-production]');
    const revision = field.hasAttribute('data-foundation-revision-text');
    const counter = panel?.querySelector(revision ? '[data-foundation-revision-count]' : '[data-foundation-production-count]');
    if (!counter) return;
    const count = field.value.trim().split(/\s+/).filter(Boolean).length;
    const minimum = Number(panel.dataset.minimumWords) || 3;
    counter.textContent = `${count}/${minimum} từ tối thiểu${count >= minimum ? ' · Đủ độ dài' : ''}`;
    counter.classList.toggle('is-ready', count >= minimum);
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#globalSearch')?.focus();
    }
    if (e.key === 'Escape') {
      if ($('#googleSearchBackdrop') && !$('#googleSearchBackdrop').hidden) closeGoogleSearchPanel();
      else if ($('#modalLayer') && !$('#modalLayer').hidden) {
        e.preventDefault();
        closeModal();
      } else if ($('#quickHelpPanel') && !$('#quickHelpPanel').hidden) setQuickHelpOpen(false);
      else if ($('#installInviteBackdrop').hidden) closeModal();
    }
  });
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    state.deferredInstall = e;
    syncInstallButton();
    if (state.installGuideOpen) openInstallInvite('guide');
  });
  window.addEventListener('appinstalled', () => {
    markInstallInviteDismissed();
    closeInstallInvite(false);
    syncInstallButton();
    toast('TOEIC Dictionary đã được thêm vào thiết bị.');
  });
  $('#installButton').addEventListener('click', () => {
    if (isMobileOrTabletDevice()) openInstallInvite('guide');
    else if (state.deferredInstall) runNativeInstall();
  });
  $('#installInviteBackdrop').addEventListener('click', e => {
    const action = e.target.closest('[data-install-action]')?.dataset.installAction;
    if (action === 'dismiss') closeInstallInvite(true);
    else if (action === 'guide') openInstallInvite('guide');
    else if (action === 'back') openInstallInvite('welcome');
    else if (action === 'install') runNativeInstall();
  });
  window.addEventListener('pageshow', syncInstallButton);
}

async function init() {
  let startupCompleted = false;
  let startupStage = 'kiểm tra phiên bản giao diện';
  try {
    const shellRelease = document.querySelector('meta[name="app-release"]')?.content;
    if (shellRelease !== APP_RELEASE_VERSION) {
      throw new Error(`HTML/JavaScript release mismatch: HTML ${shellRelease || 'missing'} · JS ${APP_RELEASE_VERSION}`);
    }
    bindEvents();
    updateDate();
    renderDeviceGreeting();
    renderExamWorkspaceMatrix();
    startupStage = 'đồng bộ manifest và dữ liệu từ vựng A–Z';
    await loadData();
    startupStage = 'khôi phục tiến độ và cài đặt học tập';
    await initializePractice();
    startupStage = 'khôi phục trạng thái bài thi';
    loadMockState();
    updatePracticeStats();
    startupStage = 'khởi tạo Robot Buddy';
    await initializeRobotCompanion();
    startupCompleted = true;
  } catch (err) {
    const startupError = `${startupStage}: ${err?.message || String(err)}`;
    console.error('TOEIC startup aborted:', startupError, err);
    const resultCount = $('#resultCount');
    if (resultCount) resultCount.textContent = 'Không thể khởi tạo ứng dụng';
    const updateBanner = $('#appUpdateBanner');
    if (updateBanner) {
      updateBanner.hidden = false;
      const copy = updateBanner.querySelector('.app-update-copy small');
      if (copy) copy.textContent = 'Ứng dụng phát hiện tài nguyên chưa đồng bộ. Hãy tải lại sau khi kết nối mạng ổn định.';
      const button = $('#appUpdateApply');
      if (button) {
        button.textContent = 'Tải lại và đồng bộ';
        button.onclick = () => window.location.reload();
      }
    }
    toast(`Không khởi tạo được ứng dụng · ${startupError}`, 'error');
  }
  await registerSW();
  initializeInstallInvite();
  if (startupCompleted) showResumableActivityToast();
}

init();
