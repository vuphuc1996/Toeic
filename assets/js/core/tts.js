import {
  $,
  state,
  escapeHtml,
  DEFAULT_TTS_SETTINGS,
  SPEECH_START_TIMEOUT_MS,
  SPEECH_END_TIMEOUT_MIN_MS,
  PART1_OPTION_LABEL_PAUSE_MS,
  PART1_OPTION_GAP_MS,
  PART_SEQUENCE_PAUSE_MS,
  PART_OPTION_LABEL_PAUSE_MS,
  PART_OPTION_GAP_MS,
  PART1_LEAD_IN_TEXT
} from './state.js?__release=2.96.6';
import { dbSet } from './storage.js?__release=2.96.6';
import { toast } from '../ui/toast.js?__release=2.96.6';

let listeningPlaybackToken = 0;
let listeningGapTimer = null;
let listeningGapResolve = null;
let activeSpeechCancel = null;
let activeSpeechResumeRecovery = null;
let speechVoicesCache = [];
let listeningPlaybackPaused = false;
let listeningPlaybackActive = false;
let listeningPlaybackResumeGeneration = 0;
let lastSpeechError = '';
const listeningPlaybackTimers = new Set();

export function createListeningPlaybackTimer(callback, delay) {
  const timer = { remaining: Math.max(0, Number(delay) || 0), startedAt: 0, timeoutId: null, done: false };
  const arm = () => {
    if (timer.done || timer.timeoutId !== null || listeningPlaybackPaused) return;
    timer.startedAt = Date.now();
    timer.timeoutId = setTimeout(() => {
      timer.timeoutId = null;
      if (timer.done) return;
      timer.done = true;
      listeningPlaybackTimers.delete(timer);
      callback();
    }, timer.remaining);
  };
  timer.pause = () => {
    if (timer.done || timer.timeoutId === null) return;
    clearTimeout(timer.timeoutId);
    timer.timeoutId = null;
    timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
  };
  timer.resume = () => {
    if (timer.done || timer.timeoutId !== null || listeningPlaybackPaused) return;
    arm();
  };
  timer.clear = () => {
    if (timer.done) return;
    timer.done = true;
    if (timer.timeoutId !== null) clearTimeout(timer.timeoutId);
    timer.timeoutId = null;
    listeningPlaybackTimers.delete(timer);
  };
  listeningPlaybackTimers.add(timer);
  timer.resume();
  return timer;
}

export function updateListeningPlaybackToggle() {
  const button = $('#listeningPauseToggle');
  if (!button) return;
  button.disabled = !listeningPlaybackActive;
  button.textContent = listeningPlaybackPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
  button.setAttribute(
    'aria-label',
    listeningPlaybackPaused ? 'Tiếp tục audio từ vị trí đã dừng' : 'Tạm dừng audio tại vị trí hiện tại'
  );
}

export function setListeningPlaybackPaused(paused) {
  if (!listeningPlaybackActive) return false;
  const next = Boolean(paused);
  if (next === listeningPlaybackPaused) return true;
  const synth = window.speechSynthesis;
  try {
    if (next) {
      if (typeof synth.pause !== 'function' || typeof synth.resume !== 'function') {
        toast('Trình duyệt không hỗ trợ tạm dừng và tiếp tục giọng đọc.', 'error');
        return false;
      }
      synth.pause();
    } else if (typeof synth.resume === 'function') {
      synth.resume();
    }
  } catch (error) {
    console.warn('Không thể thay đổi trạng thái phát audio:', error);
    toast('Không thể thay đổi trạng thái phát audio trên thiết bị này.', 'error');
    return false;
  }
  listeningPlaybackPaused = next;
  if (!next) listeningPlaybackResumeGeneration++;
  for (const timer of [...listeningPlaybackTimers]) {
    if (next) timer.pause();
    else timer.resume();
  }
  if (!next) activeSpeechResumeRecovery?.();
  const status = $('#listeningPlayerStatus');
  if (status) {
    status.textContent = next
      ? 'Đã tạm dừng tại vị trí hiện tại. Nhấn “Tiếp tục” để nghe từ đúng đoạn đang dừng.'
      : 'Đang tiếp tục phát từ vị trí đã dừng…';
  }
  updateListeningPlaybackToggle();
  return true;
}

export function toggleListeningPlayback() {
  return setListeningPlaybackPaused(!listeningPlaybackPaused);
}

export function getSpeechVoices() {
  if (!('speechSynthesis' in window)) return [];
  try {
    speechVoicesCache = (window.speechSynthesis.getVoices() || []).filter(v =>
      String(v.lang || '').toLowerCase().startsWith('en')
    );
  } catch (error) {
    speechVoicesCache = [];
    console.warn('Không đọc được voice catalog; sẽ dùng voice mặc định:', error);
  }
  return speechVoicesCache;
}

export function classifyVoiceGender(voice) {
  const name = String(voice?.name || '').toLowerCase();
  const femaleNames =
    /\b(samantha|victoria|karen|moira|tessa|ava|aria|jenny|zira|hazel|susan|female|woman|siri female|google uk english female|microsoft zira|microsoft aria|microsoft jenny)\b/i;
  const maleNames =
    /\b(daniel|alex|fred|tom|arthur|oliver|guy|david|mark|george|ryan|lee|james|male|man|google uk english male|microsoft david|microsoft guy|microsoft ryan)\b/i;
  if (femaleNames.test(name)) return 'female';
  if (maleNames.test(name)) return 'male';
  return '';
}

export function classifyVoiceHint(value = '') {
  const hint = String(value || '').toLowerCase();
  if (/female|woman|nữ|woman speaker|she\b/.test(hint)) return 'female';
  if (/male|man|nam|he\b/.test(hint)) return 'male';
  return '';
}

export function recommendedMaleVoice(voices = getSpeechVoices()) {
  return (
    voices.find(v => /\bdaniel\b/i.test(v.name || '') && String(v.lang || '').toLowerCase() === 'en-gb') ||
    voices.find(v => /\bdaniel\b/i.test(v.name || '')) ||
    null
  );
}

export function refreshSpeechVoiceSelectors() {
  const voices = getSpeechVoices();
  const suggestedMale = recommendedMaleVoice(voices);
  const options = voices
    .map(v => {
      const gender = classifyVoiceGender(v);
      const label =
        v === suggestedMale
          ? ' · gợi ý rõ ràng trên iPhone'
          : gender === 'male'
            ? ' · nhận diện nam'
            : gender === 'female'
              ? ' · nhận diện nữ'
              : ' · chưa xác định giới tính';
      return `<option value="${escapeHtml(v.voiceURI || v.name)}">${escapeHtml(v.name)} — ${escapeHtml(v.lang || 'en')}${label}</option>`;
    })
    .join('');
  for (const gender of ['male', 'female']) {
    const select = $(`#tts${gender === 'male' ? 'Male' : 'Female'}Voice`);
    if (!select) continue;
    const saved = state.settings?.tts?.[`${gender}VoiceURI`] || '';
    select.innerHTML = `<option value="">Tự chọn voice phù hợp</option>${options}`;
    const selected = saved || (gender === 'male' && suggestedMale ? suggestedMale.voiceURI || suggestedMale.name : '');
    if (selected) {
      if (Array.from(select.options || []).some(option => option.value === selected)) select.value = selected;
      else if (typeof document !== 'undefined' && document.createElement) {
        const missing = document.createElement('option');
        missing.value = selected;
        missing.textContent = 'Voice đã lưu nhưng thiết bị hiện tại không cung cấp';
        select.append(missing);
        select.value = selected;
      }
    }
    select.disabled = !voices.length;
  }
  const status = $('#ttsVoiceStatus');
  if (status) {
    status.textContent = voices.length
      ? `Đã tìm thấy ${voices.length} voice tiếng Anh trên thiết bị này.${suggestedMale ? ' Giọng nam gợi ý: ' + suggestedMale.name + ' — ' + suggestedMale.lang + '.' : ''}`
      : 'Trình duyệt chưa cung cấp danh sách voice tiếng Anh. Khi phát, ứng dụng sẽ thử voice mặc định của hệ thống; hãy cài thêm English voice nếu không nghe được.';
  }
}

export function chooseEnglishVoice(accent = 'en-US', speaker = '', voiceHint = '', excludeNames = []) {
  const voices = getSpeechVoices();
  if (!voices.length) return null;
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const lang = accent === 'en-GB' ? 'en-GB' : 'en-US';
  const exact = voices.filter(v => String(v.lang || '').toLowerCase() === lang.toLowerCase());
  const pool = exact.length ? exact : voices;
  const wanted = classifyVoiceHint(voiceHint || speaker) || cfg.defaultGender;
  const preferredURI = wanted === 'male' ? cfg.maleVoiceURI : wanted === 'female' ? cfg.femaleVoiceURI : '';
  if (preferredURI) {
    const chosen = voices.find(v => (v.voiceURI || v.name) === preferredURI);
    if (chosen) return chosen;
  }
  if (wanted === 'male') {
    const daniel = recommendedMaleVoice(voices);
    if (daniel && !excludeNames.includes(daniel.name)) return daniel;
  }
  const gendered = pool.filter(v => classifyVoiceGender(v) === wanted);
  const preferred = gendered.length ? gendered : pool;
  const available = preferred.filter(v => !excludeNames.includes(v.name));
  const candidates = available.length ? available : preferred;
  return candidates.find(v => /natural|neural|premium|enhanced/i.test(v.name)) || candidates.find(v => v.localService !== false) || candidates[0] || null;
}

export function configureUtterance(utterance, { accent, gender, voice, rate, systemDefault = false } = {}) {
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const chosen = systemDefault ? null : voice || chooseEnglishVoice(accent || cfg.accent, '', gender || cfg.defaultGender);
  utterance.lang = chosen?.lang || accent || cfg.accent || 'en-US';
  utterance.rate = Math.min(1.15, Math.max(0.75, Number(rate ?? cfg.rate) || 0.92));
  utterance.pitch = Math.min(1.2, Math.max(0.8, Number(cfg.pitch) || 1));
  utterance.volume = Math.min(1, Math.max(0.1, Number(cfg.volume) || 1));
  if (chosen) utterance.voice = chosen;
  return utterance;
}

export function stopSpeech() {
  listeningPlaybackToken++;
  listeningPlaybackActive = false;
  listeningPlaybackPaused = false;
  for (const timer of [...listeningPlaybackTimers]) timer.clear();
  if (listeningGapTimer) {
    listeningGapTimer.clear();
    listeningGapTimer = null;
  }
  if (listeningGapResolve) {
    const resolve = listeningGapResolve;
    listeningGapResolve = null;
    resolve(false);
  }
  const cancelActive = activeSpeechCancel;
  activeSpeechCancel = null;
  if (cancelActive) cancelActive();
  activeSpeechResumeRecovery = null;
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (error) {
      console.warn('Không thể dừng speech synthesis:', error);
    }
  }
  const status = $('#listeningPlayerStatus');
  if (status) status.textContent = 'Đã dừng audio.';
  document.querySelectorAll('[id^="foundationListeningStatus-"]').forEach(foundationStatus => {
    foundationStatus.textContent = 'Đã dừng audio.';
  });
  if (typeof document !== 'undefined') {
    document.querySelectorAll('[data-reading-audio-status]').forEach(node => {
      node.textContent = 'Đã dừng đọc.';
    });
  }
  updateListeningPlaybackToggle();
  return listeningPlaybackToken;
}

export function waitSpeechGap(ms, token) {
  return new Promise(resolve => {
    if (token !== listeningPlaybackToken) return resolve(false);
    if (listeningGapTimer) {
      listeningGapTimer.clear();
      listeningGapTimer = null;
    }
    listeningGapResolve = resolve;
    listeningGapTimer = createListeningPlaybackTimer(() => {
      listeningGapTimer = null;
      listeningGapResolve = null;
      resolve(token === listeningPlaybackToken);
    }, Math.max(0, ms));
  });
}

export function prepareSpeechEngine(token) {
  if (token !== listeningPlaybackToken || !('speechSynthesis' in window)) return false;
  const synth = window.speechSynthesis;
  try {
    if (typeof synth.getVoices === 'function') synth.getVoices();
    if (synth.paused && !listeningPlaybackPaused && typeof synth.resume === 'function') synth.resume();
  } catch (error) {
    console.warn('Không thể khởi động speech synthesis:', error);
  }
  return token === listeningPlaybackToken;
}

export function speechFailureMessage() {
  const messages = {
    'start-timeout': 'Trình duyệt không khởi động được giọng đọc sau 10 giây. Hãy thử bấm nghe lại hoặc chọn voice khác trong Cấu hình.',
    'end-timeout': 'Giọng đọc đã bắt đầu nhưng không gửi tín hiệu kết thúc. Hãy dừng audio rồi thử phát lại.',
    'not-allowed': 'Trình duyệt đã chặn phát âm. Hãy bấm trực tiếp nút Nghe và kiểm tra quyền âm thanh của trang.',
    'voice-unavailable': 'Voice đã chọn không khả dụng. Hệ thống đã thử dùng voice mặc định; vui lòng chọn voice khác nếu vẫn không nghe được.',
    'language-unavailable': 'Thiết bị không có voice phù hợp với ngôn ngữ đang chọn. Hãy kiểm tra gói giọng đọc tiếng Anh.',
    network: 'Voice trực tuyến gặp lỗi mạng. Hãy thử voice cài sẵn trên thiết bị.',
    'synthesis-failed': 'Bộ đọc của trình duyệt gặp lỗi. Hãy thử lại hoặc chọn voice khác trong Cấu hình.'
  };
  return messages[lastSpeechError] || 'Không thể phát âm thanh. Hãy bấm nghe lại hoặc kiểm tra voice trong Cấu hình.';
}

export function speakUtterance(text, { accent = 'en-US', voice = null, gender = 'female', rate = null, onStart = null } = {}, token) {
  return new Promise(resolve => {
    const clean = String(text || '').trim();
    if (token !== listeningPlaybackToken || !clean) return resolve(false);
    let settled = false;
    let startTimer = null;
    let endTimer = null;
    let resumeTimer = null;
    let fallbackAttempted = false;
    let resumeRecoveryAttempted = false;
    let activeAttempt = 0;
    let lastBoundaryIndex = 0;

    const clearWatchdogs = () => {
      startTimer?.clear();
      endTimer?.clear();
      resumeTimer?.clear();
      startTimer = null;
      endTimer = null;
      resumeTimer = null;
    };
    const finish = (ok, error = '') => {
      if (settled) return;
      settled = true;
      activeAttempt++;
      clearWatchdogs();
      if (error) lastSpeechError = error;
      if (activeSpeechCancel === cancelActive) activeSpeechCancel = null;
      if (activeSpeechResumeRecovery === resumeRecoverySignal) activeSpeechResumeRecovery = null;
      resolve(ok && token === listeningPlaybackToken);
    };
    const cancelActive = () => finish(false, 'canceled');
    activeSpeechCancel = cancelActive;
    let resumeRecoverySignal = null;

    const enqueue = (selectedVoice, usingFallback = false, textToSpeak = clean, baseOffset = 0) => {
      if (settled || token !== listeningPlaybackToken) return finish(false, 'canceled');
      const attempt = ++activeAttempt;
      const resumeGenerationAtQueue = listeningPlaybackResumeGeneration;
      let utterance;
      let utteranceStarted = false;

      const recoverAfterResume = () => {
        if (settled || attempt !== activeAttempt || resumeRecoveryAttempted) return;
        resumeRecoveryAttempted = true;
        const resumeOffset = lastBoundaryIndex > 0 ? Math.min(lastBoundaryIndex, clean.length) : 0;
        const resumeText = resumeOffset > 0 ? clean.slice(resumeOffset) : clean;
        clearWatchdogs();
        activeAttempt++;
        if (activeSpeechResumeRecovery === resumeRecoverySignal) activeSpeechResumeRecovery = null;
        try {
          window.speechSynthesis.cancel();
        } catch (error) {
          console.warn('Không thể làm mới utterance sau Resume:', error);
        }
        enqueue(null, true, resumeText, resumeOffset);
      };

      resumeRecoverySignal = () => {
        if (settled || attempt !== activeAttempt || resumeRecoveryAttempted || !utteranceStarted) return;
        if (resumeTimer) {
          resumeTimer.clear();
          resumeTimer = null;
        }
        resumeTimer = createListeningPlaybackTimer(() => {
          resumeTimer = null;
          if (attempt === activeAttempt) recoverAfterResume();
        }, SPEECH_START_TIMEOUT_MS);
      };
      activeSpeechResumeRecovery = resumeRecoverySignal;

      try {
        utterance = configureUtterance(new SpeechSynthesisUtterance(textToSpeak), {
          accent,
          gender,
          voice: selectedVoice,
          rate,
          systemDefault: usingFallback
        });
      } catch {
        finish(false, 'synthesis-failed');
        return;
      }

      const estimatedDuration = Math.min(
        180000,
        Math.max(SPEECH_END_TIMEOUT_MIN_MS, Math.ceil((textToSpeak.length * 260) / Math.max(0.75, utterance.rate || 1)) + 12000)
      );
      startTimer = createListeningPlaybackTimer(() => {
        if (attempt !== activeAttempt) return;
        if (listeningPlaybackResumeGeneration > resumeGenerationAtQueue) recoverAfterResume();
        else finish(false, 'start-timeout');
      }, SPEECH_START_TIMEOUT_MS);
      endTimer = createListeningPlaybackTimer(() => {
        if (attempt === activeAttempt) finish(false, 'end-timeout');
      }, estimatedDuration);

      utterance.onstart = () => {
        if (settled || attempt !== activeAttempt || token !== listeningPlaybackToken) return;
        utteranceStarted = true;
        if (startTimer) {
          startTimer.clear();
          startTimer = null;
        }
        if (resumeTimer) {
          resumeTimer.clear();
          resumeTimer = null;
        }
        onStart?.();
      };
      utterance.onboundary = event => {
        if (settled || attempt !== activeAttempt || token !== listeningPlaybackToken) return;
        const boundary = Number(event?.charIndex);
        if (Number.isFinite(boundary) && boundary >= 0) {
          lastBoundaryIndex = Math.max(lastBoundaryIndex, Math.min(clean.length, baseOffset + Math.floor(boundary)));
        }
      };
      utterance.onend = () => {
        if (!settled && attempt === activeAttempt) finish(true);
      };
      utterance.onerror = event => {
        if (settled || attempt !== activeAttempt) return;
        const error = String(event?.error || 'synthesis-failed');
        if (!usingFallback && !fallbackAttempted && selectedVoice && token === listeningPlaybackToken && !['canceled', 'interrupted'].includes(error)) {
          fallbackAttempted = true;
          clearWatchdogs();
          if (activeSpeechResumeRecovery === resumeRecoverySignal) activeSpeechResumeRecovery = null;
          enqueue(null, true, textToSpeak, baseOffset);
          return;
        }
        finish(false, error);
      };

      try {
        const synth = window.speechSynthesis;
        if (!listeningPlaybackPaused && typeof synth.resume === 'function') synth.resume();
        synth.speak(utterance);
      } catch {
        if (attempt === activeAttempt) finish(false, 'synthesis-failed');
      }
    };
    lastSpeechError = '';
    enqueue(voice, false, clean, 0);
  });
}

export async function speakText(text, accent = null, speaker = '', gender = null, lifecycle = {}) {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Trình duyệt/thiết bị này chưa hỗ trợ đọc phát âm.', 'error');
    lifecycle.onError?.();
    return false;
  }
  const clean = String(text || '').trim();
  if (!clean) return false;
  stopSpeech();
  const token = listeningPlaybackToken;
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  if (lifecycle.onPrepare) lifecycle.onPrepare();
  if (!prepareSpeechEngine(token) || token !== listeningPlaybackToken) return false;
  const voice = chooseEnglishVoice(accent || cfg.accent, speaker, gender || cfg.defaultGender);
  const ok = await speakUtterance(
    clean,
    { accent: accent || cfg.accent, gender: gender || cfg.defaultGender, voice, rate: cfg.rate, onStart: lifecycle.onStart },
    token
  );
  if (token !== listeningPlaybackToken) return false;
  if (!ok) {
    lifecycle.onError?.();
    toast(speechFailureMessage(), 'error');
    return false;
  }
  lifecycle.onEnd?.();
  return true;
}

export async function playListeningAudio(id, options = {}) {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Thiết bị chưa hỗ trợ Text-to-Speech.', 'error');
    return;
  }
  const item = state.listening.find(x => x.id === id);
  if (!item) return;
  const segments = item.segments || [];
  if (!segments.length) return;
  const isPart1 = item.part === 'Part 1';
  if (isPart1 && segments.length !== 4) {
    const message = 'Bài Listening Part 1 chưa đủ bốn mô tả A–D nên chưa thể phát theo định dạng chuẩn.';
    const status = options.statusElement || $('#listeningPlayerStatus');
    if (status) status.textContent = message;
    toast(message, 'error');
    return;
  }
  stopSpeech();
  const playbackToken = ++listeningPlaybackToken;
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const speed = Number(options.speed ?? $('#listeningSpeed')?.value ?? cfg.rate);
  const status = options.statusElement || $('#listeningPlayerStatus');
  listeningPlaybackActive = true;
  listeningPlaybackPaused = false;
  updateListeningPlaybackToggle();

  try {
    const speakerVoices = new Map();
    const usedVoiceNames = { female: [], male: [] };
    const resolveSpeakerVoice = segment => {
      const speaker = String(segment.speaker || 'Speaker').trim();
      const key = speaker.toLowerCase();
      if (speakerVoices.has(key)) return speakerVoices.get(key);
      const gender = classifyVoiceHint(segment.voice || speaker) || cfg.defaultGender;
      const segmentAccent = segment.accent || cfg.accent;
      const voice = chooseEnglishVoice(segmentAccent, speaker, gender, usedVoiceNames[gender] || []);
      if (voice) {
        speakerVoices.set(key, voice);
        (usedVoiceNames[gender] || []).push(voice.name);
      }
      return voice;
    };
    const partMeta = {
      'Part 1': { name: String(item.topic || item.title || 'Photographs').trim(), leadIn: PART1_LEAD_IN_TEXT },
      'Part 2': { name: 'Question–Response', leadIn: 'Now, listen to the question and choose the best response.' },
      'Part 3': { name: 'Conversations', leadIn: 'Now, listen to the conversation and answer the questions.' },
      'Part 4': { name: 'Short Talks', leadIn: 'Now, listen to the talk and answer the questions.' }
    };
    const meta = partMeta[item.part] || {
      name: String(item.topic || item.title || 'Listening').trim(),
      leadIn: 'Now, listen to the audio and answer the questions.'
    };
    const leadSegment = segments[0];
    if (status) status.textContent = 'Đang khởi động giọng đọc…';
    if (!prepareSpeechEngine(playbackToken) || playbackToken !== listeningPlaybackToken) return;

    const say = async (value, segment = leadSegment, label = 'Đang đọc…') => {
      if (playbackToken !== listeningPlaybackToken) return false;
      const gender = classifyVoiceHint(segment?.voice || segment?.speaker) || cfg.defaultGender;
      const voice = resolveSpeakerVoice(segment || leadSegment);
      if (status) status.textContent = label;
      const ok = await speakUtterance(
        value,
        { accent: segment?.accent || cfg.accent, gender, voice, rate: speed, onStart: () => { if (status) status.textContent = label; } },
        playbackToken
      );
      if (playbackToken !== listeningPlaybackToken) return false;
      if (!ok) {
        if (status) status.textContent = speechFailureMessage();
        return false;
      }
      return true;
    };

    const title = `${item.part}: ${meta.name}`;
    if (options.skipLeadIn !== true) {
      if (status) status.textContent = `Đang giới thiệu ${title}…`;
      if (!(await say(title, leadSegment, `Đang giới thiệu ${title}…`))) return;
      if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, playbackToken))) return;
      if (!(await say(meta.leadIn, leadSegment, `Đang đọc câu dẫn ${item.part || 'Listening'}…`))) return;
      if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, playbackToken))) return;
    } else if (status) {
      status.textContent = `Đang phát nội dung ${title} sau câu dẫn…`;
    }

    for (let index = 0; index < segments.length; index++) {
      if (playbackToken !== listeningPlaybackToken) return;
      const segment = segments[index];
      const speaker = segment.speaker || `Lượt lời ${index + 1}`;
      const segmentLabel = isPart1 ? `Lựa chọn ${String.fromCharCode(65 + index)}/4` : `${speaker} (${index + 1}/${segments.length})`;
      const optionText = String(segment.text || '').replace(/^\s*[A-D][.)]\s+/i, '').trim();
      if (
        !(await say(
          isPart1 ? `${String.fromCharCode(65 + index)}.` : optionText,
          segment,
          isPart1 ? `Đang đọc nhãn ${String.fromCharCode(65 + index)}…` : `Đang phát ${segmentLabel}…`
        ))
      ) {
        return;
      }
      if (isPart1) {
        if (!(await waitSpeechGap(PART1_OPTION_LABEL_PAUSE_MS, playbackToken))) return;
        if (!(await say(optionText, segment, `Đang đọc nội dung lựa chọn ${String.fromCharCode(65 + index)}…`))) return;
      }
      if (index < segments.length - 1) {
        const gap = isPart1 ? PART1_OPTION_GAP_MS : Math.max(500, Number(cfg.sentencePauseMs) || 850);
        if (status) status.textContent = `${segmentLabel} vừa kết thúc · chuẩn bị lượt tiếp theo trong ${(gap / 1000).toFixed(2)} giây…`;
        if (!(await waitSpeechGap(gap, playbackToken))) return;
      }
    }

    const questions = Array.isArray(item.questions) ? item.questions : [];
    if (!isPart1 && questions.length) {
      if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, playbackToken))) return;
      for (let questionIndex = 0; questionIndex < questions.length; questionIndex++) {
        const question = questions[questionIndex];
        const isPart2 = item.part === 'Part 2';
        if (!isPart2 && question.question) {
          if (
            !(await say(
              `Question ${questionIndex + 1}. ${question.question}`,
              leadSegment,
              `Đang đọc câu hỏi ${questionIndex + 1}/${questions.length}…`
            ))
          ) {
            return;
          }
        }
        const choices = Array.isArray(question.choices) ? question.choices : [];
        if (choices.length) {
          if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, playbackToken))) return;
          for (let choiceIndex = 0; choiceIndex < choices.length; choiceIndex++) {
            const letter = String.fromCharCode(65 + choiceIndex);
            if (!(await say(`${letter}.`, leadSegment, `Đang đọc nhãn lựa chọn ${letter}…`))) return;
            if (!(await waitSpeechGap(PART_OPTION_LABEL_PAUSE_MS, playbackToken))) return;
            if (!(await say(String(choices[choiceIndex]), leadSegment, `Đang đọc lựa chọn ${letter}…`))) return;
            if (choiceIndex < choices.length - 1 && !(await waitSpeechGap(PART_OPTION_GAP_MS, playbackToken))) return;
          }
        }
        if (questionIndex < questions.length - 1 && !(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, playbackToken))) return;
      }
    }

    if (playbackToken === listeningPlaybackToken && status) {
      status.textContent = `Đã phát xong ${title}, câu dẫn, nội dung và ${
        isPart1 ? 'bốn lựa chọn A–D' : 'câu hỏi cùng các lựa chọn'
      }. Bạn có thể nghe lại hoặc mở transcript.`;
    }
  } finally {
    if (playbackToken === listeningPlaybackToken) {
      listeningPlaybackActive = false;
      listeningPlaybackPaused = false;
      updateListeningPlaybackToggle();
    }
  }
}

export async function playListeningVocabulary(id) {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Thiết bị chưa hỗ trợ Text-to-Speech.', 'error');
    return;
  }
  const item = state.listening.find(x => x.id === id);
  if (!item) return;
  const words = (item.vocabulary || []).map(v => String(v.word || '').trim()).filter(Boolean);
  if (!words.length) {
    toast('Bài nghe này chưa có danh sách từ vựng để phát.', 'error');
    return;
  }
  stopSpeech();
  const token = ++listeningPlaybackToken;
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const status = $('#listeningPlayerStatus');
  if (status) status.textContent = 'Đang khởi động giọng đọc…';
  if (!prepareSpeechEngine(token) || token !== listeningPlaybackToken) return;
  if (status) status.textContent = `Đang yêu cầu đọc danh sách ${words.length} từ…`;
  for (let i = 0; i < words.length; i++) {
    if (token !== listeningPlaybackToken) return;
    if (status) status.textContent = `Từ ${i + 1}/${words.length}: ${words[i]}`;
    const ok = await speakUtterance(words[i], { accent: cfg.accent, gender: cfg.defaultGender }, token);
    if (token !== listeningPlaybackToken) return;
    if (!ok) {
      if (status) status.textContent = speechFailureMessage();
      return;
    }
    if (i < words.length - 1 && !(await waitSpeechGap(cfg.wordPauseMs, token))) return;
  }
  if (token === listeningPlaybackToken && status) {
    status.textContent = `Đã đọc xong ${words.length} từ. Khoảng nghỉ giữa các từ: ${(cfg.wordPauseMs / 1000).toFixed(1)} giây.`;
  }
}

export async function playReadingText(id) {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Thiết bị chưa hỗ trợ Text-to-Speech.', 'error');
    return;
  }
  const reading = state.readings.find(item => item.id === id);
  if (!reading) return;
  const status = $(`#learningFocusContent [data-reading-audio-status]`);
  const part = String(reading.part || 'Reading');
  const partNames = { 'Part 5': 'Incomplete Sentences', 'Part 6': 'Text Completion', 'Part 7': 'Reading Comprehension' };
  const title = `${part}: ${partNames[part] || reading.topic || reading.title || 'Reading'}`;
  const leadIns = {
    'Part 5': 'Now, complete each sentence with the best answer.',
    'Part 6': 'Now, read the text and choose the best answer for each blank.',
    'Part 7': 'Now, read the passage and answer the questions.'
  };
  const leadIn = leadIns[part] || 'Now, read the following text and answer the questions.';
  const documentText = (reading.documents || [])
    .map((doc, index) => `${String(doc.label || `Document ${index + 1}`).trim()}. ${String(doc.content || '').trim()}`)
    .filter(value => !/^Document \d+\.\s*$/i.test(value))
    .join('\n\n');
  const text = [String(reading.passage || '').trim(), documentText].filter(Boolean).join('\n\n');
  const questions = Array.isArray(reading.questions) ? reading.questions : [];
  if (!text && !questions.length) {
    toast('Bài đọc này chưa có nội dung tiếng Anh để phát.', 'error');
    return;
  }
  stopSpeech();
  const token = listeningPlaybackToken;
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const gender = cfg.defaultGender || 'female';
  if (status) status.textContent = 'Đang khởi động giọng đọc…';
  if (!prepareSpeechEngine(token) || token !== listeningPlaybackToken) return;
  const say = async (value, label) => {
    if (token !== listeningPlaybackToken) return false;
    if (status) status.textContent = label || 'Đang đọc…';
    const ok = await speakUtterance(value, { accent: cfg.accent, gender, rate: cfg.rate, onStart: () => { if (status) status.textContent = label || 'Đang đọc…'; } }, token);
    if (token !== listeningPlaybackToken) return false;
    if (!ok) {
      if (status) status.textContent = speechFailureMessage();
      return false;
    }
    return true;
  };
  if (!(await say(title, `Đang giới thiệu ${title}…`))) return;
  if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
  if (!(await say(leadIn, 'Đang đọc hướng dẫn phần Reading…'))) return;
  if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
  if (text) {
    if (!(await say(text, 'Đang đọc văn bản tiếng Anh…'))) return;
    if (questions.length && !(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
  }
  for (let index = 0; index < questions.length; index++) {
    const question = questions[index];
    if (question.question && !(await say(`Question ${index + 1}. ${question.question}`, `Đang đọc câu hỏi ${index + 1}/${questions.length}…`))) return;
    if (!question.question && index === 0 && !text && !(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
    const choices = Array.isArray(question.choices) ? question.choices : [];
    if (choices.length) {
      if (!(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
      for (let choiceIndex = 0; choiceIndex < choices.length; choiceIndex++) {
        const letter = String.fromCharCode(65 + choiceIndex);
        if (!(await say(`${letter}.`, `Đang đọc nhãn lựa chọn ${letter}…`))) return;
        if (!(await waitSpeechGap(PART_OPTION_LABEL_PAUSE_MS, token))) return;
        if (!(await say(String(choices[choiceIndex]), `Đang đọc lựa chọn ${letter}…`))) return;
        if (choiceIndex < choices.length - 1 && !(await waitSpeechGap(PART_OPTION_GAP_MS, token))) return;
      }
    }
    if (index < questions.length - 1 && !(await waitSpeechGap(PART_SEQUENCE_PAUSE_MS, token))) return;
  }
  if (token === listeningPlaybackToken && status) {
    status.textContent = 'Đã đọc xong giới thiệu Part, văn bản, câu hỏi và các lựa chọn. Bạn có thể nghe lại hoặc chọn Dừng.';
  }
}

export async function playFoundationListening(clipId) {
  const clip = state.foundationListeningClips.find(item => item.id === clipId);
  if (!clip) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Thiết bị chưa hỗ trợ đọc đoạn nghe. Hãy dùng Cấu hình để kiểm tra giọng đọc.', 'error');
    return;
  }
  const cfg = { ...DEFAULT_TTS_SETTINGS, ...(state.settings.tts || {}) };
  const segments =
    Array.isArray(clip.segments) && clip.segments.length
      ? clip.segments
      : String(clip.script || '')
          .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
          ?.map(text => ({ speaker: 'Narrator', voice: cfg.defaultGender, text: text.trim(), accent: cfg.accent })) || [];
  if (!segments.length) {
    toast('Bài nghe chưa có nội dung để phát.', 'error');
    return;
  }
  stopSpeech();
  const playbackToken = ++listeningPlaybackToken;
  const status = $(`[id="foundationListeningStatus-${String(clipId).replace(/[^a-zA-Z0-9_-]/g, '-')}"]`);
  if (status) status.textContent = 'Đang khởi động giọng đọc…';
  if (!prepareSpeechEngine(playbackToken) || playbackToken !== listeningPlaybackToken) return;

  const speakerVoices = new Map();
  const usedVoiceNames = { female: [], male: [] };
  const resolveVoice = segment => {
    const speaker = String(segment.speaker || 'Narrator').trim();
    const key = speaker.toLowerCase();
    if (speakerVoices.has(key)) return speakerVoices.get(key);
    const gender = classifyVoiceHint(segment.voice || speaker) || cfg.defaultGender;
    const voice = chooseEnglishVoice(segment.accent || cfg.accent, speaker, gender, usedVoiceNames[gender] || []);
    if (voice) {
      speakerVoices.set(key, voice);
      (usedVoiceNames[gender] || []).push(voice.name);
    }
    return voice;
  };
  for (let index = 0; index < segments.length; index++) {
    if (playbackToken !== listeningPlaybackToken) return;
    const segment = segments[index];
    const speaker = segment.speaker || `Lượt lời ${index + 1}`;
    const gender = classifyVoiceHint(segment.voice || speaker) || cfg.defaultGender;
    const voice = resolveVoice(segment);
    if (status) status.textContent = `Đang nghe ${speaker} (${index + 1}/${segments.length})…`;
    const played = await speakUtterance(
      segment.text,
      { accent: segment.accent || cfg.accent, gender, voice, rate: cfg.rate, onStart: () => { if (status) status.textContent = `${speaker} đang nói…`; } },
      playbackToken
    );
    if (playbackToken !== listeningPlaybackToken) return;
    if (!played) {
      if (status) status.textContent = speechFailureMessage();
      toast(speechFailureMessage(), 'error');
      return;
    }
    if (index < segments.length - 1) {
      const gap = Math.max(500, Number(cfg.sentencePauseMs) || 850);
      if (status) status.textContent = `Đã hết lượt ${speaker} · nghỉ ${(gap / 1000).toFixed(2)} giây…`;
      if (!(await waitSpeechGap(gap, playbackToken))) return;
    }
  }
  if (playbackToken === listeningPlaybackToken && status) {
    status.textContent = 'Đã phát xong. Bạn có thể nghe lại hoặc mở transcript.';
  }
}

export function saveTtsSetting(key, value) {
  if (!state.settings.tts) state.settings.tts = { ...DEFAULT_TTS_SETTINGS };
  const limits = { wordPauseMs: [300, 2500], sentencePauseMs: [300, 2500] };
  if (limits[key]) value = Math.min(limits[key][1], Math.max(limits[key][0], Number(value) || limits[key][0]));
  state.settings.tts[key] = value;
  dbSet('appSettings', state.settings).catch(err => console.warn('Không lưu được cấu hình giọng đọc:', err));
}

export function bindTtsSettings() {
  const bindings = [
    ['ttsAccent', 'accent', v => v],
    ['ttsDefaultGender', 'defaultGender', v => v],
    ['ttsRate', 'rate', Number],
    ['ttsPitch', 'pitch', Number],
    ['ttsVolume', 'volume', Number],
    ['ttsWordPause', 'wordPauseMs', Number],
    ['ttsSentencePause', 'sentencePauseMs', Number],
    ['ttsMaleVoice', 'maleVoiceURI', v => v],
    ['ttsFemaleVoice', 'femaleVoiceURI', v => v]
  ];
  for (const [id, key, cast] of bindings) {
    const el = $(`#${id}`);
    if (!el) continue;
    el.addEventListener('change', () => saveTtsSetting(key, cast(el.value)));
  }
  $('#refreshSpeechVoices')?.addEventListener('click', () => {
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
    refreshSpeechVoiceSelectors();
    toast('Đã làm mới danh sách voice từ thiết bị.');
  });
  $('#previewMaleVoice')?.addEventListener('click', () => speakText('Good morning. The meeting will begin in ten minutes.', null, '', 'male'));
  $('#previewFemaleVoice')?.addEventListener('click', () => speakText('Good morning. The meeting will begin in ten minutes.', null, '', 'female'));
  $('#previewDefaultVoice')?.addEventListener('click', () =>
    speakText('This is a natural English pronunciation sample. Please listen to the clarity and speaking rhythm.')
  );
  if ('speechSynthesis' in window) {
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', refreshSpeechVoiceSelectors);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshSpeechVoiceSelectors;
    }
    refreshSpeechVoiceSelectors();
  }
}
