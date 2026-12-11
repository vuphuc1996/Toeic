import { $, $$, state, uiRefs, escapeHtml, displayWord } from '../core/state.js?__release=2.96.6';
import { releaseDataUrl } from '../core/release-loader.js?__release=2.96.6';
import { getPrimarySense } from '../core/vocabulary.js?__release=2.96.6';
import {
  createRobotBuddy,
  ROBOT_BEHAVIOR_POLICY,
  isRobotLearningPage,
  getRobotIdleDelayForPage,
  classifyRobotInteraction,
  detectRobotRapidTapPattern,
  accrueRobotStudyFocus,
  advanceRobotAnswerStreak
} from '../robot-buddy.js?__release=2.96.6';
import { buildRobotLearningInsights } from '../robot-learning-insights.js?__release=2.96.6';
import { navigate } from './shell.js?__release=2.96.6';
import { startPlacementDiagnostic } from './foundation.js?__release=2.96.6';
import { clearBackgroundToasts, toast } from './toast.js?__release=2.96.6';

const ROBOT_BUDDY_SETTINGS_KEY = 'toeic:robot-buddy-settings:v1';

let robotBuddyEngine = null;
let robotIdleTimer = null;
let robotNudgeTimer = null;
let robotIdleStage = 0;
let robotIdleSnoozeUntil = 0;
let robotIdleNoticeTimes = [];
let robotChatInitialized = false;
let robotTypingTimer = null;
let robotSpeakingTimer = null;
let robotStreamState = null;
let robotBuddyMuted = false;
let robotSleepTimer = null;
let robotTransientEmotionTimer = null;
let robotFocusTimer = null;
let robotRapidTapSamples = [];
let robotRapidTapCooldownUntil = 0;
let robotStudyFocusMs = 0;
let robotStudySampleAt = 0;
let robotLastMeaningfulActivityAt = 0;
let robotRestCooldownUntil = 0;
let robotWrongAnswerStreak = 0;
let robotCorrectAnswerStreak = 0;
let robotPendingNudgeReason = 'check-in';

export function isRobotBuddyMuted() {
  return robotBuddyMuted;
}

export function setRobotIdleSnoozeUntil(until) {
  robotIdleSnoozeUntil = Number(until) || 0;
}

export function robotHeadMarkup(extraClass = '', emotion = 'happy') {
  return `<svg class="robot-head-svg ${extraClass}" data-emotion="${escapeHtml(emotion)}" viewBox="0 0 100 100" role="img" aria-label="Robot Buddy" focusable="false">
    <path class="robot-antenna-stem" d="M50 12V6"/><circle class="robot-antenna-light" cx="50" cy="5" r="4"/>
    <path class="robot-shell" d="M17 47C17 26 31 16 50 16s33 10 33 31v18c0 15-13 25-33 25S17 80 17 65V47Z"/>
    <path class="robot-ear" d="M17 48h-5v17h5M83 48h5v17h-5"/>
    <path class="robot-face-panel" d="M25 48c0-13 10-22 25-22s25 9 25 22v16c0 12-10 19-25 19S25 76 25 64V48Z"/>
    <ellipse class="robot-eye" cx="39" cy="52" rx="7" ry="9"/><ellipse class="robot-eye" cx="61" cy="52" rx="7" ry="9"/>
    <circle class="robot-pupil" cx="40" cy="53" r="3.2"/><circle class="robot-pupil" cx="62" cy="53" r="3.2"/>
    <path class="robot-brow robot-brow-left" d="M32 40q7-5 14 0"/><path class="robot-brow robot-brow-right" d="M54 40q7-5 14 0"/>
    <path class="robot-mouth robot-mouth-smile" d="M39 68q11 12 22 0"/>
    <path class="robot-mouth robot-mouth-flat" d="M41 70h18"/>
    <path class="robot-mouth robot-mouth-o" d="M44 68q6-7 12 0q0 9-6 9t-6-9Z"/>
    <path class="robot-mouth robot-mouth-worried" d="M40 74q10-10 20 0"/>
    <path class="robot-cheek robot-cheek-left" d="M27 64q5 4 10 0"/><path class="robot-cheek robot-cheek-right" d="M63 64q5 4 10 0"/>
    <path class="robot-shine" d="M31 30q5-7 12-8"/>
  </svg>`;
}

export function setRobotEmotion(emotion = 'happy') {
  const allowed = ['happy', 'thinking', 'celebrate', 'caring', 'sleepy', 'idle', 'greeting', 'surprised', 'motivation', 'concerned', 'playful', 'listening', 'speaking', 'analyzing', 'look-left', 'look-right', 'confused', 'tired'];
  const selected = allowed.includes(emotion) ? emotion : 'happy';
  $$('#quickHelp .robot-head-svg, #quickHelpLauncher .robot-head-svg, #robotChatLog .robot-head-svg').forEach(node => {
    node.dataset.emotion = selected;
  });
  const launcher = $('#quickHelpLauncher');
  if (launcher) launcher.dataset.emotion = selected;
}

export function setRobotLauncherEmotion(emotion = 'happy') {
  const allowed = ['happy', 'thinking', 'analyzing', 'celebrate', 'caring', 'concerned', 'surprised', 'sleepy', 'idle', 'greeting', 'motivation', 'playful', 'listening', 'speaking', 'look-left', 'look-right', 'confused', 'tired'];
  const selected = allowed.includes(emotion) ? emotion : 'happy';
  const launcher = $('#quickHelpLauncher');
  if (launcher) {
    launcher.dataset.emotion = selected;
    $$('#quickHelpLauncher .robot-head-svg').forEach(node => {
      node.dataset.emotion = selected;
    });
  }
}

export function setRobotTransientEmotion(emotion = 'happy', duration = 1800) {
  if (robotTransientEmotionTimer) clearTimeout(robotTransientEmotionTimer);
  setRobotEmotion(emotion);
  setRobotLauncherEmotion(emotion);
  robotTransientEmotionTimer = setTimeout(() => {
    robotTransientEmotionTimer = null;
    const fallback = $('#quickHelpPanel') && !$('#quickHelpPanel').hidden ? 'listening' : 'happy';
    setRobotEmotion(fallback);
    setRobotLauncherEmotion(fallback);
  }, Math.max(250, Number(duration) || 1800));
}

export function closeRobotSettings() {
  const popover = $('#robotSettingsPopover');
  const button = $('#robotGearButton');
  if (popover) popover.hidden = true;
  if (button) button.setAttribute('aria-expanded', 'false');
}

export function toggleRobotSettings() {
  const popover = $('#robotSettingsPopover');
  const button = $('#robotGearButton');
  if (!popover || !button) return;
  const open = popover.hidden;
  popover.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  if (open) closeRobotPrompts();
}

export function closeRobotPrompts() {
  const drawer = $('#robotPromptsDrawer');
  const button = $('#robotPromptsToggle');
  if (drawer) drawer.hidden = true;
  if (button) button.setAttribute('aria-expanded', 'false');
}

export function toggleRobotPrompts() {
  const drawer = $('#robotPromptsDrawer');
  const button = $('#robotPromptsToggle');
  if (!drawer || !button) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  if (open) closeRobotSettings();
}

export function scheduleRobotSleep(delay = ROBOT_BEHAVIOR_POLICY.sleepAfterMs) {
  if (robotSleepTimer) clearTimeout(robotSleepTimer);
  if (!robotBuddyEngine) return;
  robotSleepTimer = setTimeout(() => {
    if (document.hidden || !document.hasFocus()) {
      scheduleRobotSleep(120000);
      return;
    }
    if (robotIdleTimer) {
      clearTimeout(robotIdleTimer);
      robotIdleTimer = null;
    }
    hideRobotIdleNudge();
    setRobotEmotion('sleepy');
    setRobotLauncherEmotion('sleepy');
  }, Math.max(60000, delay));
}

export function wakeRobotBuddy() {
  const launcher = $('#quickHelpLauncher');
  if (launcher?.dataset.emotion === 'sleepy') {
    setRobotEmotion('greeting');
    setRobotLauncherEmotion('greeting');
    window.setTimeout(() => {
      if (launcher.dataset.emotion === 'greeting') {
        setRobotEmotion($('#quickHelpPanel') && !$('#quickHelpPanel').hidden ? 'listening' : 'happy');
        setRobotLauncherEmotion('happy');
      }
    }, 850);
  }
  scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
}

function getRobotInteractionScope(event) {
  const rawTarget = event?.target;
  const target =
    rawTarget?.nodeType === 1
      ? rawTarget
      : rawTarget?.parentElement || (['scroll', 'wheel'].includes(event?.type) ? document.querySelector('.page.active') : null);
  if (!target) return 'ambient';
  if (target.closest('#quickHelp')) return 'companion';
  if (target.closest('#globalSearch') && isRobotLearningPage(state.activePage)) return 'study';
  if (target.closest('.mobile-bottom-nav,[data-page],[data-go],[data-menu-toggle],[data-group-page]')) return 'navigation';
  const ownerPage = target.closest('.page') || (['scroll', 'wheel'].includes(event?.type) ? document.querySelector('.page.active') : null);
  const page = ownerPage?.id?.replace(/^page-/, '') || state.activePage;
  const isAnswerAction = Boolean(
    target.closest(
      '[data-flash-answer],[data-reading-choice],[data-listening-choice],[data-grammar-choice],[data-placement-answer],[data-foundation-answer],[data-foundation-application-answer],[data-foundation-reading-answer],[data-foundation-listening-answer]'
    )
  );
  const isControl = Boolean(target.closest('button,a,input,select,textarea,[contenteditable="true"],[role="button"]'));
  const isReadingContent = Boolean(
    target.closest('.reading-passage,.reading-document-card,.dictionary-word-card,.word-card,.word-table .dictionary-word-row,.flashcard-front-panel,.flashcard-details-panel,.mock-question-card')
  );
  return classifyRobotInteraction({
    page,
    eventType: event?.type,
    insideLearningPage: Boolean(ownerPage?.classList.contains('active')),
    isAnswerAction,
    isControl,
    isReadingContent
  });
}

function robotControlSignature(target) {
  const control = target?.closest?.('button,a,[role="button"]');
  if (!control) return `${String(state.activePage)}:surface`;
  const keys = ['topic', 'letter', 'filterRemove', 'flashTopic', 'go', 'page', 'menuToggle'];
  for (const key of keys) {
    if (control.dataset?.[key]) return `${String(state.activePage)}:${key}:${control.dataset[key]}`;
  }
  const label = String(control.getAttribute('aria-label') || control.title || control.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 44);
  return `${String(state.activePage)}:${String(control.id || control.className?.toString().split(' ')[0] || 'control')}:${label}`;
}

function reactToRapidClicks(event, scope = 'study') {
  if (event?.type !== 'pointerdown' || (scope !== 'study' && scope !== 'ambient')) return false;
  const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
  const page = target?.closest?.('.page');
  if (!target || !page?.classList.contains('active') || target.closest('#quickHelp,input,textarea,select,[contenteditable="true"]')) return false;
  if (
    target.closest(
      '[data-flash-answer],[data-reading-choice],[data-listening-choice],[data-grammar-choice],[data-foundation-answer],[data-foundation-reading-answer],[data-foundation-listening-answer],[data-foundation-application-answer],[data-placement-answer]'
    )
  ) {
    return false;
  }
  const now = Date.now();
  if (now < robotRapidTapCooldownUntil) {
    robotRapidTapCooldownUntil = now + ROBOT_BEHAVIOR_POLICY.rapidTapCooldownMs;
    return true;
  }
  const signature = robotControlSignature(target);
  const result = detectRobotRapidTapPattern(robotRapidTapSamples, { at: now, page: state.activePage, signature }, now);
  robotRapidTapSamples = result.samples;
  if (result.triggered) {
    robotRapidTapCooldownUntil = now + ROBOT_BEHAVIOR_POLICY.rapidTapCooldownMs;
    robotLastMeaningfulActivityAt = 0;
    robotStudySampleAt = now;
    if (robotFocusTimer) {
      clearTimeout(robotFocusTimer);
      robotFocusTimer = null;
    }
    setRobotTransientEmotion('confused', 1800);
    return true;
  }
  return false;
}

function trackRobotStudyFatigue(now = Date.now()) {
  const snapshot = accrueRobotStudyFocus({
    focusedMs: robotStudyFocusMs,
    sampleAt: robotStudySampleAt,
    lastActivityAt: robotLastMeaningfulActivityAt,
    now,
    page: state.activePage,
    visible: !document.hidden,
    focused: document.hasFocus()
  });
  robotStudyFocusMs = snapshot.focusedMs;
  robotStudySampleAt = snapshot.sampleAt;
  if (!snapshot.active || now < robotRestCooldownUntil) return false;
  if (robotStudyFocusMs < ROBOT_BEHAVIOR_POLICY.focusedStudyFatigueMs) return false;
  robotStudyFocusMs = 0;
  robotRestCooldownUntil = now + ROBOT_BEHAVIOR_POLICY.tiredCooldownMs;
  setRobotTransientEmotion('tired', 4800);
  robotPendingNudgeReason = 'rest';
  if (robotCanNudge()) showRobotIdleNudge('rest');
  else scheduleRobotIdle(60000);
  return true;
}

function scheduleRobotFocusSample() {
  if (robotFocusTimer || !robotLastMeaningfulActivityAt) return;
  robotFocusTimer = setTimeout(() => {
    robotFocusTimer = null;
    trackRobotStudyFatigue(Date.now());
    if (!document.hidden && document.hasFocus() && Date.now() - robotLastMeaningfulActivityAt <= ROBOT_BEHAVIOR_POLICY.attentionWindowMs) {
      scheduleRobotFocusSample();
    }
  }, ROBOT_BEHAVIOR_POLICY.focusSampleIntervalMs);
}

function recordRobotStudyActivity() {
  const now = Date.now();
  trackRobotStudyFatigue(now);
  robotLastMeaningfulActivityAt = now;
  robotStudySampleAt = now;
  wakeRobotBuddy();
  hideRobotIdleNudge();
  scheduleRobotFocusSample();
  scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
  scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage));
}

export function recordRobotAnswerOutcome(correct) {
  const result = advanceRobotAnswerStreak({ correct: robotCorrectAnswerStreak, wrong: robotWrongAnswerStreak }, Boolean(correct));
  robotCorrectAnswerStreak = result.streak.correct;
  robotWrongAnswerStreak = result.streak.wrong;
  if (result.reaction === 'celebrate') setRobotTransientEmotion('celebrate', 1500);
  else if (result.reaction === 'concerned') setRobotTransientEmotion('concerned', 1900);
  else if (result.reaction === 'encouragement') {
    setRobotTransientEmotion('caring', 2600);
    robotPendingNudgeReason = 'encouragement';
    scheduleRobotIdle(90000);
  }
}

export function recordRobotAnswerBatch(records = []) {
  for (const record of records || []) recordRobotAnswerOutcome(Boolean(record?.correct));
}

let robotSessionOverrides = {};
let robotLastSavePersisted = true;

export function robotReadSettings() {
  return { ...readStoredRobotSettings(), ...robotSessionOverrides };
}

function readStoredRobotSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(ROBOT_BUDDY_SETTINGS_KEY) || 'null');
    if (value && typeof value === 'object') return value;
  } catch {}
  try {
    const legacy = JSON.parse(localStorage.getItem('toeic:robot-companion-onboarding:v1') || 'null');
    const choices = { accepted: 'start', skipped: 'skip', returning: 'returning' };
    if (legacy && typeof legacy === 'object' && choices[legacy.status]) {
      const migrated = { onboardingChoice: choices[legacy.status], muted: false, migratedFrom: 'v2.83.0' };
      localStorage.setItem(ROBOT_BUDDY_SETTINGS_KEY, JSON.stringify({ ...migrated, updatedAt: Date.now() }));
      return migrated;
    }
  } catch {}
  return {};
}

export function robotSaveSettings(patch) {
  const next = { ...robotReadSettings(), ...patch, updatedAt: Date.now() };
  try {
    localStorage.setItem(ROBOT_BUDDY_SETTINGS_KEY, JSON.stringify(next));
    robotSessionOverrides = {};
    robotLastSavePersisted = true;
  } catch (error) {
    robotSessionOverrides = { ...robotSessionOverrides, ...patch };
    robotLastSavePersisted = false;
    console.warn('Không thể lưu tùy chọn Robot Buddy:', error);
  }
  return next;
}

export function syncRobotSettingsCheckboxes() {
  const muteToggle = $('#settingsRobotMuteToggle');
  if (muteToggle) muteToggle.checked = !robotBuddyMuted;
  const insightsToggle = $('#settingsRobotInsightsToggle');
  if (insightsToggle) insightsToggle.checked = robotReadSettings().learningInsightsEnabled === true;
}

export function updateRobotInsightsToggle() {
  const button = $('#robotInsightsToggle');
  const enabled = robotReadSettings().learningInsightsEnabled === true;
  if (button) {
    button.textContent = enabled ? 'Phân tích tiến độ: Bật' : 'Phân tích tiến độ: Tắt';
    button.setAttribute('aria-pressed', String(enabled));
  }
  syncRobotSettingsCheckboxes();
}

export function updateRobotMuteToggle() {
  const button = $('#robotMuteToggle');
  const enabled = !robotBuddyMuted;
  if (button) {
    button.textContent = enabled ? 'Lời nhắc: Bật' : 'Lời nhắc: Tắt';
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Tắt lời nhắc tự động' : 'Bật lời nhắc tự động';
  }
  syncRobotSettingsCheckboxes();
}

function clearRobotProgressDashboards() {
  document.querySelectorAll('#robotChatLog .robot-progress-dashboard').forEach(node => node.remove());
}

export function toggleRobotInsights(event) {
  event?.preventDefault?.();
  event?.stopPropagation?.();
  const nextEnabled = robotReadSettings().learningInsightsEnabled !== true;
  robotSaveSettings({ learningInsightsEnabled: nextEnabled });
  if (!robotLastSavePersisted) {
    toast('Không lưu được tùy chọn trên thiết bị. Thay đổi chỉ áp dụng cho phiên này và có thể trở lại như cũ sau khi tải lại.', 'error');
  }
  updateRobotInsightsToggle();
  if (!nextEnabled) clearRobotProgressDashboards();
  appendRobotMessage(
    'bot',
    nextEnabled
      ? 'Mình đã bật phân tích tiến độ. Khi bạn hỏi “Tiến độ học của tôi”, mình sẽ đọc các bản ghi trên thiết bị để tổng hợp.'
      : 'Mình đã tắt phân tích tiến độ. Mình sẽ không đọc dữ liệu học tập để phân tích nữa. Bảng phân tích đã hiển thị được gỡ khỏi cuộc trò chuyện, nhưng các tin nhắn khác vẫn được giữ nguyên. Mình vẫn trò chuyện và hướng dẫn chức năng bình thường.'
  );
}

function renderRobotMessageText(content, message) {
  content.textContent = '';
  const emphasis = /(Robot Buddy|TOEIC Dictionary|Vũ Nguyễn Hoàng Phúc)/giu;
  let cursor = 0;
  let match;
  while ((match = emphasis.exec(message))) {
    if (match.index > cursor) content.append(document.createTextNode(message.slice(cursor, match.index)));
    const strong = document.createElement('strong');
    strong.textContent = match[0];
    content.append(strong);
    cursor = match.index + match[0].length;
  }
  if (cursor < message.length) content.append(document.createTextNode(message.slice(cursor)));
}

function appendRobotActions(bubble, actions = []) {
  if (!Array.isArray(actions) || !actions.length) return;
  const actionRow = document.createElement('div');
  actionRow.className = 'robot-chat-actions';
  actions.forEach(action => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'robot-chat-action';
    button.textContent = action.label || 'Mở';
    if (action.command) button.dataset.robotCommand = action.command;
    if (action.page) button.dataset.robotPage = action.page;
    actionRow.append(button);
  });
  if (actionRow.childNodes.length) bubble.append(actionRow);
}

function appendRobotMessage(role, text, actions = [], options = {}) {
  const log = $('#robotChatLog');
  if (!log) return null;
  const item = document.createElement('article');
  item.className = `robot-chat-message ${role === 'user' ? 'is-user' : 'is-bot'}`;
  if (role !== 'user') {
    const avatar = document.createElement('span');
    avatar.className = 'robot-chat-avatar';
    avatar.innerHTML = robotHeadMarkup();
    item.append(avatar);
  }
  const bubble = document.createElement('div');
  bubble.className = 'robot-chat-bubble';
  const content = document.createElement('p');
  const message = String(text || '');
  if (role === 'user') content.textContent = message;
  else if (options.stream) {
    item.setAttribute('aria-busy', 'true');
    content.classList.add('is-streaming');
    content.textContent = '';
  } else renderRobotMessageText(content, message);
  bubble.append(content);
  if (!options.deferActions) appendRobotActions(bubble, actions);
  item.append(bubble);
  log.append(item);
  log.scrollTop = log.scrollHeight;
  return options.stream ? { item, content, bubble } : item;
}

function finishRobotStream() {
  const active = robotStreamState;
  if (!active) return;
  if (active.timer) clearTimeout(active.timer);
  robotStreamState = null;
  active.item.removeAttribute('aria-busy');
  active.content.classList.remove('is-streaming');
  renderRobotMessageText(active.content, active.message);
  appendRobotActions(active.bubble, active.actions);
  const log = $('#robotChatLog');
  if (log) log.scrollTop = log.scrollHeight;
  if (typeof active.onComplete === 'function') active.onComplete();
}

function streamRobotMessage(text, actions = [], onComplete = null) {
  finishRobotStream();
  const message = String(text || '');
  const rendered = appendRobotMessage('bot', message, [], { stream: true, deferActions: true });
  if (!rendered) return null;
  const segmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
  const characters = segmenter ? Array.from(segmenter.segment(message), part => part.segment) : Array.from(message);
  const active = { ...rendered, message, actions, onComplete, timer: null, index: 0, characters };
  robotStreamState = active;
  const log = $('#robotChatLog');
  const finish = () => {
    if (robotStreamState === active) finishRobotStream();
  };
  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  if (reducedMotion || active.characters.length < 2) {
    finish();
    return rendered.item;
  }
  const tick = () => {
    if (robotStreamState !== active) return;
    const character = active.characters[active.index] || '';
    active.index = Math.min(active.characters.length, active.index + (/[.!?…。！？\n]/u.test(character) ? 1 : 2));
    active.content.textContent = active.characters.slice(0, active.index).join('');
    if (log) log.scrollTop = log.scrollHeight;
    if (active.index >= active.characters.length) {
      finish();
      return;
    }
    const pause = /[.!?…。！？]/u.test(character) ? 125 : 28;
    active.timer = setTimeout(tick, pause);
  };
  active.timer = setTimeout(tick, 18);
  return rendered.item;
}

function appendRobotChoiceButtons(choices) {
  const log = $('#robotChatLog');
  if (!log) return;
  const row = document.createElement('div');
  row.className = 'robot-onboarding-choices';
  choices.forEach(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = choice.primary ? 'robot-chat-action is-primary' : 'robot-chat-action';
    button.textContent = choice.label;
    button.dataset.robotChoice = choice.value;
    row.append(button);
  });
  log.append(row);
  log.scrollTop = log.scrollHeight;
}

function renderRobotQuickPrompts() {
  const root = $('#robotQuickPrompts');
  const drawer = $('#robotPromptsDrawer');
  if (!root || !drawer || !robotBuddyEngine) return;
  root.innerHTML = '';
  drawer.innerHTML = '';
  const prompts = Array.isArray(robotBuddyEngine.quickPrompts) ? robotBuddyEngine.quickPrompts : [];
  const preferred = [
    { label: 'Từ vựng', text: 'Tôi muốn tìm từ vựng' },
    { label: 'Flashcard', text: 'Tôi muốn học Flashcard' },
    { label: 'Nghe hiểu', text: 'Tôi muốn luyện Listening' },
    { label: 'Tiến độ', text: 'Phân tích tiến độ học của tôi' }
  ];
  const primary = preferred.map(item => prompts.find(prompt => prompt.text === item.text) || item);
  const primaryTexts = new Set(primary.map(item => item.text));
  primary.forEach(prompt => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'robot-prompt-chip robot-prompt-chip-primary';
    button.textContent = prompt.label;
    button.dataset.robotPrompt = prompt.text;
    root.append(button);
  });
  const more = prompts.filter(prompt => !primaryTexts.has(prompt.text));
  if (more.length) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'robot-prompts-toggle';
    toggle.id = 'robotPromptsToggle';
    toggle.dataset.robotPromptsToggle = 'true';
    toggle.setAttribute('aria-controls', 'robotPromptsDrawer');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Thêm menu +';
    root.append(toggle);
    const heading = document.createElement('strong');
    heading.className = 'robot-prompts-drawer-heading';
    heading.textContent = 'Khám phá thêm';
    drawer.append(heading);
    more.forEach(prompt => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'robot-prompt-chip robot-prompt-chip-secondary';
      button.textContent = prompt.label;
      button.dataset.robotPrompt = prompt.text;
      drawer.append(button);
    });
  }
  drawer.hidden = true;
}

function setRobotTyping(show) {
  const node = $('#robotTyping');
  if (node) node.hidden = !show;
  if (show) setRobotEmotion('thinking');
}

function getRobotLearningSnapshot() {
  return {
    words: state.words,
    vocabularyProgress: state.progress,
    flashProgress: state.flashProgress,
    grammarItems: state.grammarLessons,
    grammarProgress: state.grammarProgress,
    readingItems: state.readings,
    readingProgress: state.readingProgress,
    listeningItems: state.listening,
    listeningProgress: state.listeningProgress,
    foundationItems: state.foundationLessons,
    foundationProgressMap: state.foundationProgress,
    foundationReadingItems: state.foundationReadingPassages,
    foundationReadingProgress: state.foundationReadingProgress,
    foundationListeningItems: state.foundationListeningClips,
    foundationListeningProgress: state.foundationListeningProgress,
    objectiveProgress: state.objectiveProgress,
    objectiveResourceMap: state.objectiveResourceMap,
    mockHistory: state.mockHistory
  };
}

function getRobotLearningInsightsNow() {
  if (robotReadSettings().learningInsightsEnabled !== true) return null;
  return buildRobotLearningInsights(getRobotLearningSnapshot());
}

function getRobotInsightActions(insights) {
  if (!insights?.hasEvidence) return [];
  const routes = [
    { test: /tu vung/, page: 'dictionary', label: 'Mở Từ vựng' },
    { test: /flashcard/, page: 'flashcards', label: 'Mở Flashcard' },
    { test: /ngu phap/, page: 'grammar', label: 'Mở Ngữ pháp' },
    { test: /doc hieu|reading/, page: 'reading', label: 'Mở Đọc hiểu' },
    { test: /nghe hieu|listening/, page: 'listening', label: 'Mở Nghe hiểu' },
    { test: /foundation|nen tang|pre a1|a1 |a2 /, page: 'foundation', label: 'Mở Foundation' },
    { test: /thi thu|mock/, page: 'mock', label: 'Mở Thi thử' },
    { test: /on nho lai|recall/, page: 'practice', label: 'Mở Ôn tập' }
  ];
  const actions = [];
  const seen = new Set();
  for (const group of ['review', 'practice', 'learn']) {
    for (const item of insights.items?.[group] || []) {
      const area = String(item.area || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      const route = routes.find(entry => entry.test.test(area));
      if (route && !seen.has(route.page)) {
        seen.add(route.page);
        actions.push({ label: route.label, page: route.page });
      }
      if (actions.length >= 4) return actions;
    }
  }
  return actions;
}

function appendRobotProgressDashboard(insights, anchor = null, actions = []) {
  const log = $('#robotChatLog');
  if (!log || !insights) return null;
  if (robotReadSettings().learningInsightsEnabled !== true) return null;
  const dashboard = document.createElement('section');
  dashboard.className = 'robot-progress-dashboard';
  dashboard.setAttribute('aria-label', 'Bảng tiến độ học tập cục bộ');
  const heading = document.createElement('div');
  heading.className = 'robot-progress-dashboard-heading';
  const title = document.createElement('strong');
  title.textContent = 'Bản đồ tiến độ học tập';
  const note = document.createElement('small');
  note.textContent = 'Số liệu trên thiết bị · không phải điểm TOEIC chính thức';
  heading.append(title, note);
  dashboard.append(heading);
  const totals = document.createElement('div');
  totals.className = 'robot-progress-totals';
  const totalCards = [
    ['Cần học', insights.totals?.learn || 0, 'learn'],
    ['Cần luyện', insights.totals?.practice || 0, 'practice'],
    ['Cần ôn', insights.totals?.review || 0, 'review']
  ];
  for (const [label, value, kind] of totalCards) {
    const card = document.createElement('div');
    card.className = `robot-progress-total is-${kind}`;
    const caption = document.createElement('small');
    caption.textContent = label;
    const number = document.createElement('strong');
    number.textContent = Number(value).toLocaleString('vi-VN');
    card.append(caption, number);
    totals.append(card);
  }
  dashboard.append(totals);
  const list = document.createElement('div');
  list.className = 'robot-progress-section-list';
  for (const section of insights.sections || []) {
    const row = document.createElement('article');
    row.className = 'robot-progress-section';
    const top = document.createElement('div');
    top.className = 'robot-progress-section-top';
    const name = document.createElement('strong');
    name.textContent = section.name;
    const metric = document.createElement('span');
    if (Number.isFinite(section.totalUnits) && section.totalUnits > 0) {
      metric.textContent = `${section.studiedUnits || 0}/${section.totalUnits} mục có lượt học`;
    } else if (section.name === 'Thi thử') {
      metric.textContent = `${section.studiedUnits || 0} đề hoàn thành`;
    } else {
      metric.textContent = 'Chưa có mẫu số';
    }
    top.append(name, metric);
    row.append(top);
    if (Number.isFinite(section.coveragePercent)) {
      const track = document.createElement('div');
      track.className = 'robot-progress-track';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', `${section.name}: mức độ có lượt học`);
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      track.setAttribute('aria-valuenow', String(section.coveragePercent));
      const fill = document.createElement('span');
      fill.style.width = `${Math.max(0, Math.min(100, section.coveragePercent))}%`;
      track.append(fill);
      row.append(track);
      const foot = document.createElement('div');
      foot.className = 'robot-progress-section-foot';
      const coverage = document.createElement('small');
      coverage.textContent = `Mức độ đã có lượt học: ${section.coveragePercent}%`;
      const accuracy = document.createElement('small');
      accuracy.textContent =
        section.accuracy === null || section.attempted < 5
          ? `Chưa đủ dữ liệu đánh giá độ chính xác${section.attempted ? ` · ${section.attempted} câu đã trả lời` : ''}`
          : `${section.accuracy}% đúng · ${section.attempted} câu`;
      foot.append(coverage, accuracy);
      row.append(foot);
    } else {
      const foot = document.createElement('small');
      foot.className = 'robot-progress-section-foot-note';
      foot.textContent =
        section.accuracy === null
          ? 'Chưa có đủ bài thi đã hoàn thành để đánh giá.'
          : `Độ chính xác trung bình nội bộ: ${section.accuracy}% · ${section.attempted} câu`;
      row.append(foot);
    }
    const chips = document.createElement('div');
    chips.className = 'robot-progress-section-chips';
    for (const [label, key] of [
      ['Học', 'learn'],
      ['Luyện', 'practice'],
      ['Ôn', 'review']
    ]) {
      const value = Number(section[key]) || 0;
      if (!value) continue;
      const chip = document.createElement('span');
      chip.className = `is-${key}`;
      chip.textContent = `${label}: ${value}`;
      chips.append(chip);
    }
    if (chips.childNodes.length) row.append(chips);
    list.append(row);
  }
  dashboard.append(list);
  const foot = document.createElement('p');
  foot.className = 'robot-progress-dashboard-foot';
  foot.textContent =
    'Tỷ lệ trên là số bài/tài nguyên đã có ít nhất một lượt học so với kho đang có, không phải tỷ lệ hoàn thành khóa học. Ngưỡng Cần luyện/Cần ôn là tín hiệu gợi ý nội bộ; khi dữ liệu ít, hệ thống không kết luận điểm yếu.';
  dashboard.append(foot);
  if (Array.isArray(actions) && actions.length) {
    const actionRow = document.createElement('div');
    actionRow.className = 'robot-progress-actions';
    actions.forEach(action => {
      if (!action?.page) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'robot-chat-action';
      button.textContent = action.label || 'Mở nội dung';
      button.dataset.robotPage = action.page;
      actionRow.append(button);
    });
    if (actionRow.childNodes.length) dashboard.append(actionRow);
  }
  if (anchor?.parentNode) anchor.after(dashboard);
  else log.append(dashboard);
  log.scrollTop = log.scrollHeight;
  return dashboard;
}

function runRobotProgressAnalysis() {
  if (robotReadSettings().learningInsightsEnabled !== true) {
    streamRobotMessage('Phân tích tiến độ đang tắt. Bạn có thể bật lại bằng nút “Phân tích tiến độ: Tắt” ở phía trên.');
    return;
  }
  const insights = getRobotLearningInsightsNow();
  appendRobotMessage('user', 'Phân tích tiến độ học tập của tôi.');
  setRobotEmotion('analyzing');
  streamRobotMessage(
    'Mình sẽ tổng hợp những dấu vết học tập có sẵn trên thiết bị. Sau phần giới thiệu ngắn này, bạn sẽ thấy bảng riêng cho Cần học, Cần luyện và Cần ôn.',
    [],
    () => {
      appendRobotProgressDashboard(insights, null, getRobotInsightActions(insights));
      setRobotEmotion('analyzing');
    }
  );
}

function getRobotAppContext() {
  const page = state.activePage || 'dashboard';
  const pageLabels = {
    dashboard: 'Trang chủ',
    dictionary: 'Từ vựng',
    flashcards: 'Flashcard',
    practice: 'Ôn tập',
    mock: 'Thi thử TOEIC',
    grammar: 'Ngữ pháp',
    reading: 'Đọc hiểu',
    listening: 'Nghe hiểu',
    foundation: 'Lộ trình Foundation',
    settings: 'Cấu hình',
    data: 'Quản lý dữ liệu'
  };
  let currentItem = null;
  if (page === 'dictionary') {
    const word = state.words.find(item => item.id === state.activeWordId);
    if (word) {
      const sense = getPrimarySense(word);
      currentItem = { kind: 'word', title: displayWord(word.word), snippet: sense?.meaning_vi || sense?.definition_en || '' };
    }
  } else if (page === 'flashcards') {
    const word = state.flashSession?.words?.[state.flashSession.index];
    if (word) currentItem = { kind: 'flashcard', title: displayWord(word.word), snippet: getPrimarySense(word)?.meaning_vi || '' };
  } else if (page === 'practice') {
    const question = state.currentQuestion;
    if (question) currentItem = { kind: 'question', title: question.word ? displayWord(question.word) : 'Câu hỏi luyện tập', snippet: question.prompt || question.question || '' };
  } else if (page === 'grammar') {
    const lesson = state.grammarLessons.find(item => item.id === state.activeGrammarLesson);
    if (lesson) currentItem = { kind: 'lesson', title: lesson.title, snippet: lesson.summary || '' };
  } else if (page === 'reading') {
    const reading = state.readings.find(item => item.id === state.activeReading);
    if (reading) currentItem = { kind: 'reading', title: reading.title, snippet: `${reading.part || 'Reading'} · ${reading.documentType || reading.topic || ''}` };
  } else if (page === 'listening') {
    const listening = state.listening.find(item => item.id === state.activeListening);
    if (listening) currentItem = { kind: 'listening', title: listening.title, snippet: `${listening.part || 'Listening'} · ${listening.topic || ''}` };
  } else if (page === 'foundation') {
    const lesson = state.foundationLessons.find(item => item.id === state.activeFoundationLesson);
    if (lesson) currentItem = { kind: 'foundation', title: lesson.title, snippet: lesson.objective || lesson.focus || '' };
  }
  return { page, pageLabel: pageLabels[page] || 'khu vực hiện tại', currentItem };
}

function getRobotContextualNudge(category) {
  const context = getRobotAppContext();
  const item = context.currentItem;
  if (item?.title) {
    const tips = {
      dictionary: 'Thử nghe phát âm và tự đặt một câu với từ này nhé.',
      flashcards: 'Thử nhớ nghĩa trước khi lật thẻ nhé.',
      practice: 'Hãy tìm từ khóa và tự loại trừ từng lựa chọn nhé.',
      grammar: 'Xem ví dụ rồi tự làm một câu để kiểm tra nhé.',
      reading: 'Tìm bằng chứng trong bài đọc thay vì chỉ đoán theo từ khóa nhé.',
      listening: 'Lượt nghe tiếp theo, thử tập trung vào mục đích và hành động của người nói nhé.',
      foundation: 'Hoàn thành phần tự kiểm tra nhỏ trước khi sang bài tiếp theo nhé.'
    };
    return `Bạn vẫn đang ở ${context.pageLabel} với nội dung “${item.title}”. ${tips[context.page] || 'Mình có thể hỗ trợ nếu bạn cần.'}`;
  }
  return robotBuddyEngine.pick(category);
}

export function sendRobotMessage(rawText) {
  const text = String(rawText || '').trim();
  if (!text || !robotBuddyEngine) return;
  wakeRobotBuddy();
  finishRobotStream();
  if (robotSpeakingTimer) {
    clearTimeout(robotSpeakingTimer);
    robotSpeakingTimer = null;
  }
  if (robotTypingTimer) {
    clearTimeout(robotTypingTimer);
    robotTypingTimer = null;
  }
  setRobotTyping(false);
  appendRobotMessage('user', text);
  const input = $('#robotChatInput');
  if (input) input.value = '';
  setRobotTyping(true);
  const intent = robotBuddyEngine.classify(text);
  const settings = robotReadSettings();
  const reply = robotBuddyEngine.reply(text, getRobotAppContext());
  let progressInsights = null;
  if (intent.intent === 'insights' && settings.learningInsightsEnabled === true) {
    progressInsights = getRobotLearningInsightsNow();
    reply.actions = getRobotInsightActions(progressInsights);
  } else if (intent.intent === 'insights' && settings.learningInsightsEnabled !== true) {
    reply.text = 'Phân tích tiến độ đang tắt. Bạn có thể bật lại bằng nút “Phân tích tiến độ” phía trên; các hướng dẫn học tập thông thường vẫn hoạt động.';
  }
  robotTypingTimer = setTimeout(() => {
    robotTypingTimer = null;
    setRobotTyping(false);
    setRobotEmotion('speaking');
    const onComplete = () => {
      if (robotSpeakingTimer) clearTimeout(robotSpeakingTimer);
      robotSpeakingTimer = setTimeout(() => setRobotEmotion(reply.emotion || 'happy'), 220);
    };
    if (progressInsights) {
      streamRobotMessage(
        'Mình đang tổng hợp những dấu vết học tập đã có trên thiết bị. Bảng dưới đây tách riêng phần cần học, cần luyện và cần ôn; đây là gợi ý nội bộ, không phải điểm TOEIC chính thức.',
        [],
        () => {
          appendRobotProgressDashboard(progressInsights, null, reply.actions || []);
          onComplete();
        }
      );
    } else streamRobotMessage(reply.text, reply.actions || [], onComplete);
  }, 360);
}

function robotShowWelcome() {
  const log = $('#robotChatLog');
  if (!log || robotChatInitialized) return;
  robotChatInitialized = true;
  log.innerHTML = '';
  const enabled = robotReadSettings().learningInsightsEnabled === true;
  appendRobotMessage(
    'bot',
    'Xin chào! Mình là Robot Buddy 🤖. Mình có thể trò chuyện, giới thiệu chức năng và hướng dẫn bạn sử dụng ứng dụng. Nếu bạn chủ động bật Phân tích tiến độ, mình có thể tổng hợp dữ liệu học đã lưu ngay trên thiết bị để gợi ý nội dung cần học, luyện và ôn. Mình không gửi dữ liệu học tập ra ngoài và không phải chatbot AI trực tuyến.',
    [{ label: enabled ? 'Phân tích tiến độ của tôi' : 'Bật phân tích tiến độ', command: enabled ? 'analyze-progress' : 'enable-progress-analysis' }]
  );
  const settings = robotReadSettings();
  if (!settings.onboardingChoice) {
    appendRobotMessage('bot', 'Trước khi bắt đầu, bạn có muốn làm bài đánh giá đầu vào có sẵn để tham khảo điểm bắt đầu không?');
    appendRobotChoiceButtons([
      { label: 'Có, bắt đầu đánh giá', value: 'start', primary: true },
      { label: 'Không cần, bỏ qua', value: 'skip' }
    ]);
  } else {
    appendRobotMessage('bot', robotBuddyEngine.pick('greeting'));
    renderRobotQuickPrompts();
  }
}

export function setQuickHelpOpen(open) {
  const panel = $('#quickHelpPanel');
  const launcher = $('#quickHelpLauncher');
  if (!panel || !launcher) return;
  const returnFocusToLauncher = !open && panel.contains(document.activeElement);
  closeRobotSettings();
  closeRobotPrompts();
  panel.hidden = !open;
  launcher.setAttribute('aria-expanded', String(Boolean(open)));
  launcher.classList.toggle('is-open', Boolean(open));
  launcher.title = open ? 'Ẩn Robot Buddy' : 'Mở Robot Buddy';
  if (open) {
    clearBackgroundToasts({ includeEphemeral: false });
    hideRobotIdleNudge();
    wakeRobotBuddy();
    robotShowWelcome();
    launcher.classList.remove('has-update');
    setRobotEmotion('greeting');
    $('#robotChatInput')?.focus({ preventScroll: true });
  } else {
    if (robotLastMeaningfulActivityAt) scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage));
    scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
    if (returnFocusToLauncher) launcher.focus?.({ preventScroll: true });
  }
}

export function toggleQuickHelp() {
  setQuickHelpOpen($('#quickHelpPanel')?.hidden !== false);
}

export function hideRobotIdleNudge() {
  const node = $('#robotIdleNudge');
  if (node) node.hidden = true;
  if (robotNudgeTimer) {
    clearTimeout(robotNudgeTimer);
    robotNudgeTimer = null;
  }
}

function robotCanNudge() {
  if (document.hidden || !document.hasFocus()) return false;
  if ($('#quickHelpLauncher')?.dataset.emotion === 'sleepy') return false;
  if (robotBuddyMuted || Date.now() < robotIdleSnoozeUntil) return false;
  if (!isRobotLearningPage(state.activePage) || !robotLastMeaningfulActivityAt) return false;
  if ($('#quickHelp')?.hidden || ($('#quickHelpPanel') && !$('#quickHelpPanel').hidden)) return false;
  if (uiRefs.learningFocusState.active) return false;
  if (state.activePage === 'mock' && state.mockExam?.status === 'active') return false;
  for (const selector of ['#modalLayer', '#learningFocusBackdrop', '#installInviteBackdrop', '#googleSearchBackdrop', '#mobileGroupMenu']) {
    const node = $(selector);
    if (node && !node.hidden) return false;
  }
  const active = document.activeElement;
  if (active && active.matches('input,textarea,select,[contenteditable="true"]')) return false;
  if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) return false;
  const now = Date.now();
  robotIdleNoticeTimes = robotIdleNoticeTimes.filter(time => now - time < 3600000);
  return robotIdleNoticeTimes.length < ROBOT_BEHAVIOR_POLICY.maxNudgesPerHour;
}

export function scheduleRobotIdle(delay = getRobotIdleDelayForPage(state.activePage)) {
  if (robotIdleTimer) {
    clearTimeout(robotIdleTimer);
    robotIdleTimer = null;
  }
  if (robotBuddyMuted) {
    hideRobotIdleNudge();
    return;
  }
  if (!robotLastMeaningfulActivityAt || !isRobotLearningPage(state.activePage)) return;
  const now = Date.now();
  robotIdleNoticeTimes = robotIdleNoticeTimes.filter(time => now - time < 3600000);
  if (robotIdleNoticeTimes.length >= ROBOT_BEHAVIOR_POLICY.maxNudgesPerHour) {
    const wait = Math.max(60000, robotIdleNoticeTimes[0] + 3600000 - now + 1000);
    robotIdleTimer = setTimeout(() => scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage)), wait);
    return;
  }
  robotIdleTimer = setTimeout(() => {
    if (!robotCanNudge()) {
      scheduleRobotIdle(60000);
      return;
    }
    showRobotIdleNudge(robotPendingNudgeReason);
  }, Math.max(1000, delay));
}

function showRobotIdleNudge(reason = 'check-in') {
  const root = $('#robotIdleNudge');
  const message = $('#robotIdleMessage');
  if (robotBuddyMuted) {
    if (root) root.hidden = true;
    return;
  }
  if (!root || !message || !robotBuddyEngine) return;
  const context = getRobotAppContext();
  if (reason === 'rest') {
    message.textContent = 'Mình thấy bạn đã tập trung khoảng 25 phút. Nghỉ mắt, thư giãn một chút rồi mình học tiếp nhé!';
    setRobotEmotion('caring');
  } else if (reason === 'encouragement') {
    message.textContent = 'Một vài câu vừa rồi khá thử thách. Mình thử chậm lại, tìm từ khóa và loại trừ từng lựa chọn nhé!';
    setRobotEmotion('concerned');
  } else {
    const category = robotIdleStage === 0 ? 'caring' : 'encouragement';
    if (context.currentItem) {
      message.textContent = getRobotContextualNudge(category);
    } else {
      const insights = getRobotLearningInsightsNow();
      if (insights?.hasEvidence && insights.totals.review > 0 && robotIdleStage === 0) {
        message.textContent = `Bạn đang có ${insights.totals.review} mục đến hạn ôn trên thiết bị. Khi thuận tiện, hãy mở mình và hỏi “Tiến độ học của tôi” nhé!`;
      } else if (insights?.hasEvidence && insights.totals.practice > 0 && robotIdleStage === 1) {
        message.textContent = `Mình thấy có ${insights.totals.practice} mục nên luyện thêm theo kết quả đã lưu. Bạn cứ học từng phần nhỏ nhé!`;
      } else {
        message.textContent = robotBuddyEngine.pick(category);
      }
    }
    setRobotEmotion(robotIdleStage === 0 ? 'caring' : 'motivation');
  }
  robotPendingNudgeReason = 'check-in';
  root.hidden = false;
  const glance = robotIdleStage === 1 ? 'look-right' : 'look-left';
  setRobotLauncherEmotion(glance);
  window.setTimeout(() => {
    const launcher = $('#quickHelpLauncher');
    if (launcher?.dataset.emotion === glance) setRobotLauncherEmotion(reason === 'rest' ? 'tired' : 'happy');
  }, 700);
  robotIdleNoticeTimes.push(Date.now());
  robotIdleStage = Math.min(2, robotIdleStage + 1);
  if (robotNudgeTimer) clearTimeout(robotNudgeTimer);
  robotNudgeTimer = setTimeout(() => {
    hideRobotIdleNudge();
    scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage));
  }, ROBOT_BEHAVIOR_POLICY.nudgeDurationMs);
}

function robotActivity(event) {
  const scope = getRobotInteractionScope(event);
  if (scope === 'companion') return;
  if (scope === 'navigation') {
    hideRobotIdleNudge();
    wakeRobotBuddy();
    scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
    return;
  }
  if (scope === 'ambient') {
    reactToRapidClicks(event, scope);
    return;
  }
  if (scope !== 'study' && scope !== 'answer') return;
  if (reactToRapidClicks(event, scope)) return;
  recordRobotStudyActivity();
}

function initializeRobotIdleWatchers() {
  const onActivity = event => robotActivity(event);
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach(type => document.addEventListener(type, onActivity, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => {
    hideRobotIdleNudge();
    if (!document.hidden) {
      scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
      if (robotLastMeaningfulActivityAt && Date.now() - robotLastMeaningfulActivityAt <= ROBOT_BEHAVIOR_POLICY.attentionWindowMs) {
        robotStudySampleAt = Date.now();
        scheduleRobotFocusSample();
        scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage));
      }
    } else {
      if (robotIdleTimer) clearTimeout(robotIdleTimer);
      if (robotSleepTimer) clearTimeout(robotSleepTimer);
      if (robotFocusTimer) clearTimeout(robotFocusTimer);
      robotFocusTimer = null;
      robotStudySampleAt = Date.now();
    }
  });
  window.addEventListener('focus', () => {
    wakeRobotBuddy();
  });
  window.addEventListener('blur', () => {
    if (robotIdleTimer) clearTimeout(robotIdleTimer);
    if (robotSleepTimer) clearTimeout(robotSleepTimer);
    if (robotFocusTimer) clearTimeout(robotFocusTimer);
    robotFocusTimer = null;
    robotStudySampleAt = Date.now();
    hideRobotIdleNudge();
  });
  scheduleRobotSleep(ROBOT_BEHAVIOR_POLICY.sleepAfterMs);
}

export function handleRobotChoice(choice) {
  if (choice !== 'start' && choice !== 'skip') return;
  robotSaveSettings({ onboardingChoice: choice, muted: robotBuddyMuted });
  if (choice === 'start') {
    appendRobotMessage('user', 'Có, bắt đầu đánh giá đầu vào.');
    streamRobotMessage('Được rồi! Mình sẽ mở bài Placement hiện có. Đây là bài đánh giá tham khảo để gợi ý điểm bắt đầu, không phải chứng chỉ CEFR hay điểm ETS.');
    setQuickHelpOpen(false);
    setTimeout(() => startPlacementDiagnostic(), 250);
    return;
  }
  appendRobotMessage('user', 'Không cần, bỏ qua.');
  streamRobotMessage('Không sao cả! Bạn có thể vào học ngay. Khi cần tìm chức năng hoặc muốn trò chuyện, hãy nhấn vào đầu mình nhé.');
  renderRobotQuickPrompts();
}

export function handleRobotCommand(command, page = '') {
  if (command === 'analyze-progress') {
    runRobotProgressAnalysis();
    return;
  }
  if (command === 'enable-progress-analysis') {
    robotSaveSettings({ learningInsightsEnabled: true });
    updateRobotInsightsToggle();
    runRobotProgressAnalysis();
    return;
  }
  if (command === 'placement') {
    setQuickHelpOpen(false);
    startPlacementDiagnostic();
    return;
  }
  if (page) {
    setQuickHelpOpen(false);
    navigate(page);
  }
}

export function handleRobotInput(event) {
  event.preventDefault();
  const input = $('#robotChatInput');
  if (!input) return;
  sendRobotMessage(input.value);
}

export function initializeRobotCompanion() {
  if (robotBuddyEngine) return;
  const response = fetch(releaseDataUrl('./data/robot/robot-library.json'), { cache: 'reload' })
    .then(result => {
      if (!result.ok) throw new Error(`HTTP ${result.status}`);
      return result.json();
    })
    .catch(error => {
      console.warn('Không tải được thư viện Robot Buddy; dùng bộ câu dự phòng.', error);
      return null;
    });
  return response.then(library => {
    robotBuddyEngine = createRobotBuddy(library);
    const settings = robotReadSettings();
    robotBuddyMuted = settings.muted === true;
    updateRobotMuteToggle();
    updateRobotInsightsToggle();
    if (!settings.onboardingChoice) setQuickHelpOpen(true);
    else robotShowWelcome();
    initializeRobotIdleWatchers();
  });
}

export function toggleRobotMute(event) {
  event?.preventDefault?.();
  event?.stopPropagation?.();
  robotBuddyMuted = robotReadSettings().muted !== true;
  robotSaveSettings({ muted: robotBuddyMuted });
  updateRobotMuteToggle();
  hideRobotIdleNudge();
  if (robotBuddyMuted) {
    robotIdleSnoozeUntil = Number.MAX_SAFE_INTEGER;
    if (robotIdleTimer) {
      clearTimeout(robotIdleTimer);
      robotIdleTimer = null;
    }
    if (robotNudgeTimer) {
      clearTimeout(robotNudgeTimer);
      robotNudgeTimer = null;
    }
  } else {
    robotIdleSnoozeUntil = 0;
    if (robotLastMeaningfulActivityAt) scheduleRobotIdle(getRobotIdleDelayForPage(state.activePage));
  }
}
