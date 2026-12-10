import {
  $,
  icon,
  state,
  uiRefs,
  escapeHtml,
  displayWord,
  DEFAULT_TTS_SETTINGS,
  PRACTICE_DEFAULT_REMINDER,
  REMINDER_INTERVAL_OPTIONS
} from '../core/state.js?__release=2.96.6';
import { dbGet, dbSet, savePracticeSession } from '../core/storage.js?__release=2.96.6';
import { refreshSpeechVoiceSelectors } from '../core/tts.js?__release=2.96.6';
import { navigate, applyLearnerFontScale } from './shell.js?__release=2.96.6';
import { isAppleMobile, isStandaloneApp } from './modal.js?__release=2.96.6';
import {
  makeQuestion,
  renderQuestion,
  updatePracticeStats,
  refreshPracticeModeAvailability,
  clearAutoAdvance,
  showAutoAdvanceWaitModal,
  closeAutoAdvanceWaitModal,
  scheduleAutoAdvance,
  pauseAutoAdvance,
  resumeAutoAdvance,
  updateAutoAdvanceUI
} from './practice.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';

export function setAutoNextSettings(enabled, seconds) {
  state.settings.autoNextEnabled = !!enabled;
  state.settings.autoNextDelaySeconds = [3, 5, 10].includes(Number(seconds)) ? Number(seconds) : 3;
  dbSet('appSettings', state.settings).catch(err => console.warn('Không lưu được cấu hình tự chuyển:', err));
  if (!state.settings.autoNextEnabled) {
    clearAutoAdvance();
    state.autoAdvanceWaiting = false;
    closeAutoAdvanceWaitModal();
    $('#nextQuestionButton').disabled = !state.questionAnswered || state.practiceReviewPending;
  } else if (state.questionAnswered && !state.practiceReviewPending && !state.autoAdvanceCancelled) {
    state.autoAdvanceWaiting = true;
    showAutoAdvanceWaitModal();
    scheduleAutoAdvance();
  }
  updateAutoAdvanceUI();
}

export function formatRemaining(ms) {
  if (ms <= 0) return 'đã đến giờ nhắc';
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h} giờ ${m} phút` : `${m} phút ${s} giây`;
}

export function renderReminderStatus() {
  const enabled = !!state.reminder.enabled;
  const toggle = $('#reminderEnabled');
  if (toggle) toggle.checked = enabled;
  const interval = $('#reminderInterval');
  if (interval) {
    const selected = String(state.reminder.intervalMinutes || 60);
    interval.value = REMINDER_INTERVAL_OPTIONS.map(String).includes(selected) ? selected : '60';
  }
  const dot = $('#reminderStatusDot');
  if (dot) dot.classList.toggle('enabled', enabled);
  const supported = 'Notification' in window && 'serviceWorker' in navigator;
  const permission = supported ? Notification.permission : 'unsupported';
  const permissionButton = $('#notificationPermissionButton');
  if (permissionButton) {
    const label =
      permission === 'granted'
        ? 'Thông báo đã được cấp quyền'
        : permission === 'denied'
          ? 'Thông báo đang bị chặn'
          : permission === 'unsupported'
            ? 'Không hỗ trợ thông báo'
            : 'Cho phép thông báo';
    permissionButton.innerHTML = `${icon('bell', 'ui-icon button-icon')}${label}`;
    permissionButton.disabled = permission === 'granted' || permission === 'unsupported' || permission === 'denied';
  }
  const info = $('#reminderInfo');
  if (info) {
    if (!enabled) info.textContent = 'Nhắc nhở đang tắt. Bật để bắt đầu chu kỳ.';
    else if (permission === 'unsupported') info.textContent = 'Thiết bị/trình duyệt không hỗ trợ thông báo hệ thống. Popup trong website vẫn hoạt động khi trang đang mở.';
    else if (permission === 'denied') info.textContent = 'Bạn đã chặn thông báo. Hãy cho phép Notifications trong cài đặt của trình duyệt hoặc thiết bị.';
    else if (permission !== 'granted') info.textContent = 'Lịch nhắc được lưu cục bộ và chỉ được kiểm tra khi ứng dụng đang hoạt động. Cấp quyền Notifications để có thể hiển thị thông báo hệ thống trong lúc đó.';
    else {
      info.textContent = `Đã cấp quyền thông báo. Bộ hẹn giờ chỉ được kiểm tra khi ứng dụng đang hoạt động; không đảm bảo gửi đúng giờ khi đã đóng ứng dụng. ${state.reminder.nextAt ? `Lần kiểm tra tiếp theo: ${formatRemaining(state.reminder.nextAt - Date.now())}.` : 'Đang chuẩn bị chu kỳ nhắc.'}`;
    }
  }
  const help = $('#notificationPlatformHelp');
  if (help) {
    if (isAppleMobile() && !isStandaloneApp()) {
      help.textContent = 'iPhone/iPad: để hiện thông báo hệ thống, hãy thêm website vào Màn hình chính bằng Safari, mở từ biểu tượng TOEIC Dictionary rồi mới cấp quyền Notifications.';
    } else if (isAppleMobile()) {
      help.textContent = 'iPhone/iPad: bạn đang dùng PWA. Cho phép Notifications và kiểm tra Cài đặt iOS → Thông báo → TOEIC Dictionary.';
    } else if (/Android/i.test(navigator.userAgent)) {
      help.textContent = 'Android: dùng Chrome/Edge, cấp quyền Notifications cho website/PWA và kiểm tra cài đặt thông báo của hệ điều hành.';
    } else {
      help.textContent = 'PC/laptop: cấp quyền Notifications cho website trong trình duyệt và cài đặt thông báo Windows/macOS.';
    }
  }
}

export async function setReminderEnabled(enabled) {
  state.reminder.enabled = !!enabled;
  state.reminder.intervalMinutes = Number($('#reminderInterval').value) || 60;
  state.reminder.nextAt = enabled ? Date.now() + state.reminder.intervalMinutes * 60000 : null;
  state.reminder.pendingAnswered = true;
  state.reminder.pendingWordId = null;
  await dbSet('reminderSettings', state.reminder);
  renderReminderStatus();
  toast(enabled ? 'Đã bật nhắc nhở cục bộ.' : 'Đã tắt nhắc nhở học tập.');
}

export async function requestNotificationPermission() {
  if (isAppleMobile() && !isStandaloneApp()) {
    toast('Trên iPhone/iPad, hãy thêm website vào Màn hình chính và mở từ biểu tượng TOEIC Dictionary trước khi xin quyền thông báo.', 'error');
    renderReminderStatus();
    return;
  }
  if (!('Notification' in window)) {
    toast('Trình duyệt này không hỗ trợ thông báo hệ thống.', 'error');
    return;
  }
  if (Notification.permission === 'denied') {
    toast('Thông báo đang bị chặn. Hãy cho phép quyền Notifications trong cài đặt website của trình duyệt.', 'error');
    return;
  }
  try {
    const permission = (await state.notificationProvider?.requestPermission?.()) || (await Notification.requestPermission());
    renderReminderStatus();
    toast(
      permission === 'granted' ? 'Đã cấp quyền thông báo.' : permission === 'denied' ? 'Bạn đã chặn thông báo.' : 'Chưa cấp quyền thông báo.',
      permission === 'granted' ? 'success' : 'error'
    );
  } catch {
    toast('Không thể yêu cầu quyền thông báo trên thiết bị này.', 'error');
  }
}

export function showReminderPopup(title, body) {
  const host = $('#toastRegion');
  host.querySelectorAll('.reminder-popup').forEach(node => node.remove());
  const popup = document.createElement('section');
  popup.className = 'reminder-popup';
  popup.setAttribute('role', 'status');
  popup.innerHTML = `<div class="reminder-popup-head"><span class="reminder-popup-icon">${icon('book-open')}</span><strong>${escapeHtml(title)}</strong><button type="button" data-reminder-close aria-label="Đóng thông báo">×</button></div><p>${escapeHtml(body)}</p><div class="reminder-popup-actions"><button type="button" class="reminder-popup-open" data-reminder-open>Ôn tập ngay</button><span>TOEIC DICTIONARY</span></div>`;
  popup.addEventListener('click', event => {
    if (event.target.closest('[data-reminder-close]')) popup.remove();
    if (event.target.closest('[data-reminder-open]')) {
      popup.remove();
      navigate('practice');
    }
  });
  host.append(popup);
  window.setTimeout(() => {
    if (popup.isConnected) popup.remove();
  }, 18000);
}

export async function deliverReminder(title, body) {
  let delivered = false;
  if ('Notification' in window && Notification.permission === 'granted' && state.notificationProvider) {
    try {
      const result = await state.notificationProvider.sendNotification({
        title,
        body,
        url: new URL('./?open=practice', location.href).href,
        tag: 'toeic-study-reminder'
      });
      delivered = !!result.delivered;
    } catch (err) {
      console.warn('Không thể gửi thông báo hệ thống:', err);
    }
  }
  if (document.visibilityState === 'visible' && !delivered) showReminderPopup(title, body);
  return delivered || document.visibilityState === 'visible';
}

export async function checkReminder() {
  if (state.reminderChecking || !state.reminder.enabled || !state.reminder.nextAt || Date.now() < state.reminder.nextAt) return;
  state.reminderChecking = true;
  try {
    let title;
    let body;
    if (state.reminder.pendingAnswered) {
      const q = makeQuestion('random');
      if (q) {
        state.currentQuestion = q;
        state.questionAnswered = false;
        state.lastFeedback = null;
        state.reminder.pendingWordId = q.wordId;
        await savePracticeSession();
        renderQuestion();
      }
      title = 'TOEIC Dictionary – Đến giờ ôn tập';
      body = q ? `${q.prompt} Mở ứng dụng để trả lời.` : 'Đã đến giờ dành vài phút cho từ vựng TOEIC.';
      state.reminder.pendingAnswered = false;
    } else {
      title = 'TOEIC Dictionary – Nhắc bạn quay lại';
      body = 'Bạn chưa trả lời câu hỏi trước đó. Hãy dành 1–2 phút ôn lại từ vựng nhé!';
    }
    state.reminder.lastTriggeredAt = Date.now();
    state.reminder.nextAt = Date.now() + state.reminder.intervalMinutes * 60000;
    await dbSet('reminderSettings', state.reminder);
    await deliverReminder(title, body);
    renderReminderStatus();
  } catch (err) {
    console.warn('Không thể xử lý nhắc nhở:', err);
  } finally {
    state.reminderChecking = false;
  }
}

export async function initializePractice() {
  state.progress = (await dbGet('studyProgress')) || {};
  const reminder = await dbGet('reminderSettings');
  if (reminder && typeof reminder === 'object') state.reminder = { ...PRACTICE_DEFAULT_REMINDER, ...reminder };
  if (!REMINDER_INTERVAL_OPTIONS.includes(Number(state.reminder.intervalMinutes))) state.reminder.intervalMinutes = 60;
  const settings = await dbGet('appSettings');
  if (settings && typeof settings === 'object') state.settings = { ...state.settings, ...settings, tts: { ...DEFAULT_TTS_SETTINGS, ...(settings.tts || {}) } };
  else state.settings.tts = { ...DEFAULT_TTS_SETTINGS };
  if (![3, 5, 10].includes(Number(state.settings.autoNextDelaySeconds))) state.settings.autoNextDelaySeconds = 3;
  if (![1, 1.125, 1.25].includes(Number(state.settings.fontScale))) state.settings.fontScale = 1;
  applyLearnerFontScale(state.settings.fontScale);
  const session = await dbGet('practiceSession');
  if (session) {
    state.practiceSessionId =
      session.practiceSessionId || (session.currentQuestion ? `practice-legacy-${String(session.currentQuestion.id || session.currentQuestion.wordId || 'saved')}` : null);
    state.practiceResumeNoticeDismissed = Boolean(session.resumeNoticeDismissed);
    state.currentQuestion = session.currentQuestion || null;
    state.questionAnswered = !!session.questionAnswered;
    state.practiceReviewPending = !!session.practiceReviewPending;
    state.pendingSinglePractice = session.pendingSinglePractice || null;
    state.sessionSeenIds = Array.isArray(session.sessionSeenIds) ? session.sessionSeenIds : [];
    state.sentenceCompletionSeenIds = Array.isArray(session.sentenceCompletionSeenIds) ? session.sentenceCompletionSeenIds : [];
    state.lastFeedback = session.lastFeedback || null;
    state.autoAdvanceCancelled = !!session.autoAdvanceCancelled;
    state.autoAdvanceWaiting = !!session.autoAdvanceWaiting;
    if (state.currentQuestion?.word) {
      const oldWord = String(state.currentQuestion.word);
      const newWord = displayWord(oldWord);
      state.currentQuestion.prompt = String(state.currentQuestion.prompt || '').split(oldWord).join(newWord);
      state.currentQuestion.word = newWord;
      if (state.currentQuestion.expectedWord && state.currentQuestion.expectedDisplay) {
        state.currentQuestion.expectedDisplay = displayWord(state.currentQuestion.expectedDisplay);
      }
    }
  }
  if (state.currentQuestion && !state.words.some(w => w.id === state.currentQuestion.wordId)) {
    state.currentQuestion = null;
    state.questionAnswered = false;
  }
  updatePracticeStats();
  renderQuestion();
  renderReminderStatus();
  syncSettingsUI();
  refreshPracticeModeAvailability();
  if (state.reminder.enabled && !state.reminder.nextAt) {
    state.reminder.nextAt = Date.now() + state.reminder.intervalMinutes * 60000;
    await dbSet('reminderSettings', state.reminder);
  }
  setInterval(() => {
    checkReminder();
    renderReminderStatus();
  }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAutoAdvance();
    else {
      checkReminder();
      resumeAutoAdvance();
    }
  });
  window.addEventListener('focus', () => {
    checkReminder();
    resumeAutoAdvance();
  });
  if (new URLSearchParams(location.search).get('open') === 'practice') navigate('practice');
}

export function syncSettingsUI() {
  const enabled = $('#autoNextEnabled');
  if (enabled) enabled.checked = !!state.settings.autoNextEnabled;
  const delay = $('#autoNextDelay');
  if (delay) delay.value = String([3, 5, 10].includes(Number(state.settings.autoNextDelaySeconds)) ? state.settings.autoNextDelaySeconds : 3);
  renderReminderStatus();
  const tts = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const controls = {
    ttsAccent: tts.accent,
    ttsDefaultGender: tts.defaultGender,
    ttsRate: String(tts.rate),
    ttsPitch: String(tts.pitch),
    ttsVolume: String(tts.volume),
    ttsWordPause: String(tts.wordPauseMs),
    ttsSentencePause: String(tts.sentencePauseMs)
  };
  for (const [id, value] of Object.entries(controls)) {
    const el = $(`#${id}`);
    if (el) el.value = value;
  }
  const fontScale = Number(state.settings.fontScale) || 1;
  document.querySelectorAll('[data-font-scale]').forEach(button => {
    const selected = Number(button.dataset.fontScale) === fontScale;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  refreshSpeechVoiceSelectors();
  uiRefs.handlers.syncRobotSettingsCheckboxes?.();
}
