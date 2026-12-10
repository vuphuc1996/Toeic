import {
  $,
  $$,
  state,
  escapeHtml,
  PART1_LEAD_IN_TEXT,
  MOCK_HISTORY_KEY,
  MOCK_ACTIVE_KEY,
  MOCK_RESULT_KEY,
  MOCK_PENDING_REVIEW_KEY,
  MOCK_USAGE_KEY,
  MOCK_PART_TIPS
} from '../core/state.js?__release=2.96.6';
import { readMockStorage, saveMockStorage } from '../core/storage.js?__release=2.96.6';
import { speakText, playListeningAudio, stopSpeech } from '../core/tts.js?__release=2.96.6';
import {
  MOCK_MODES,
  createMockExam,
  getExamQuestions,
  getMockSectionForTime,
  scoreMockExam,
  countMockPool,
  isQuestionMockEligible
} from '../mock-engine.js?__release=2.96.6';
import { buildMockScoreReadiness } from '../mock-score-readiness.js?__release=2.96.6';
import {
  buildMockQuestionSchedule,
  getMockScheduledQuestion,
  getMockTransitionLeadIn,
  getMockQuestionTimeRemaining
} from '../mock-flow.js?__release=2.96.6';
import { showAssessmentResultModal, closeAssessmentResultModal } from './modal.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';

export function loadMockState() {
  const history = readMockStorage(MOCK_HISTORY_KEY, []);
  state.mockHistory = Array.isArray(history) ? history.slice(-60) : [];
  const storedUsage = readMockStorage(MOCK_USAGE_KEY, null);
  if (storedUsage && typeof storedUsage === 'object' && !Array.isArray(storedUsage)) {
    state.mockUsageCounts = storedUsage;
  } else {
    state.mockUsageCounts = {};
  }
  const recentUsage = {};
  for (const attempt of state.mockHistory) {
    for (const id of attempt.questionIds || []) recentUsage[id] = (Number(recentUsage[id]) || 0) + 1;
  }
  for (const [id, count] of Object.entries(recentUsage)) {
    state.mockUsageCounts[id] = Math.max(Number(state.mockUsageCounts[id]) || 0, count);
  }
  try {
    localStorage.setItem(MOCK_USAGE_KEY, JSON.stringify(state.mockUsageCounts));
  } catch (error) {
    console.warn('Không thể khởi tạo lịch sử sử dụng câu hỏi thi thử:', error);
  }
  const pending = readMockStorage(MOCK_PENDING_REVIEW_KEY, null);
  state.pendingMockResult = pending?.exam && pending?.score ? pending : null;
  const lastResult = readMockStorage(MOCK_RESULT_KEY, null);
  state.lastMockResult = !state.pendingMockResult && lastResult?.exam && lastResult?.score ? lastResult : null;
  const active = readMockStorage(MOCK_ACTIVE_KEY, null);
  if (active && active.status === 'active' && active.sections?.listening && active.sections?.reading) {
    state.mockExam = active;
  } else {
    state.mockExam = null;
  }
}

export function mockPoolCount(rows, parts) {
  return countMockPool(rows, parts);
}

export function mockFormatDuration(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = value % 60;
  return h ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function mockModeName(id) {
  return MOCK_MODES[id]?.label || 'Thi thử TOEIC';
}

export function mockResultBand(accuracy) {
  if (accuracy >= 85) return 'Tốt';
  if (accuracy >= 75) return 'Khá tốt';
  if (accuracy >= 65) return 'Tiệm cận mục tiêu luyện tập';
  if (accuracy >= 50) return 'Đang hình thành nền tảng';
  return 'Cần củng cố nền tảng';
}

export function openMockWorkspace() {
  if (state.pendingMockResult) {
    showPendingMockResult();
    return;
  }
  if (state.mockExam?.status === 'active') {
    if (getMockSectionForTime(state.mockExam, Date.now()) === 'expired') {
      finishMockExam(true);
      return;
    }
    resumeMockExam();
    return;
  }
  if (state.lastMockResult) {
    renderMockResult(state.lastMockResult.exam, state.lastMockResult.score);
    return;
  }
  renderMockHome();
}

export function renderMockHome() {
  $('#mockLanding').hidden = false;
  $('#mockExamStage').hidden = true;
  $('#mockResultStage').hidden = true;
  const listening = mockPoolCount(state.listening, ['Part 1', 'Part 2', 'Part 3', 'Part 4']);
  const reading = mockPoolCount(state.readings, ['Part 5', 'Part 6', 'Part 7']);
  const pendingItems = state.listening.filter(item => item.editorialStatus === 'reserve-pending-independent-review');
  const pending = pendingItems.reduce((n, item) => n + (item.questions || []).length, 0);
  $('#mockPoolStats').innerHTML = `<div class="mock-pool-chip"><strong>${listening}</strong><span>Listening khả dụng</span></div><div class="mock-pool-chip"><strong>${reading}</strong><span>Reading khả dụng</span></div><div class="mock-pool-chip"><strong>${state.listening.length + state.readings.length}</strong><span>Cụm bài nguồn</span></div><div class="mock-pool-chip"><strong>${pending}</strong><span>Câu reserve đang chờ duyệt</span></div>`;
  const listeningParts = ['Part 1', 'Part 2', 'Part 3', 'Part 4'];
  const twoFormTargets = { 'Part 1': 12, 'Part 2': 50, 'Part 3': 78, 'Part 4': 60 };
  const eligibleByPart = Object.fromEntries(
    listeningParts.map(part => [
      part,
      state.listening
        .filter(item => item.part === part && (!item.editorialStatus || item.editorialStatus === 'approved-for-mock'))
        .reduce((n, item) => n + (item.questions || []).filter(isQuestionMockEligible).length, 0)
    ])
  );
  const pendingByPart = Object.fromEntries(
    listeningParts.map(part => [part, pendingItems.filter(item => item.part === part).reduce((n, item) => n + (item.questions || []).length, 0)])
  );
  const projectedByPart = Object.fromEntries(listeningParts.map(part => [part, eligibleByPart[part] + pendingByPart[part]]));
  const readinessRows = listeningParts
    .map(
      part =>
        `<div class="mock-readiness-row"><strong>${part}</strong><span>Đang dùng: ${eligibleByPart[part]}</span><span>Chờ duyệt: ${pendingByPart[part]}</span><b>${projectedByPart[part]} / ${twoFormTargets[part]}</b></div>`
    )
    .join('');
  const projectedTotal = listeningParts.reduce((n, part) => n + projectedByPart[part], 0);
  const part1Gap = Math.max(0, twoFormTargets['Part 1'] - projectedByPart['Part 1']);
  const approvedText = `Sau khi được duyệt toàn bộ, ngân hàng dự kiến có ${projectedTotal} câu. Part 1 hiện có ${projectedByPart['Part 1']} câu ảnh JPG đã khai báo nguồn; còn thiếu ${part1Gap} ảnh riêng để đạt 12 vị trí cho hai đề không lặp.`;
  const readiness = $('#mockPoolReadiness');
  if (readiness) {
    readiness.innerHTML = `<div class="mock-readiness-head"><div><strong>Khả năng tạo hai đề Listening 100 câu</strong><small>Chỉ nội dung đã được phê duyệt mới được đưa vào Mock Exam.</small></div><span>${listening} khả dụng · ${pending} chờ duyệt</span></div><div class="mock-readiness-grid">${readinessRows}</div><p>${approvedText}</p>`;
  }
  renderToeicScoreReadiness();

  $('#mockHistoryCount').textContent = `${state.mockHistory.filter(x => x.status === 'completed').length} lượt`;
  renderMockHistory();
  if (state.mockTickTimer) {
    clearInterval(state.mockTickTimer);
    state.mockTickTimer = null;
  }
}

export function renderToeicScoreReadiness() {
  const host = $('#toeicScoreReadiness');
  if (!host) return;
  const snapshot = buildMockScoreReadiness(state.mockHistory);
  if (!snapshot.enough) {
    host.innerHTML = `<div class="score-readiness-heading"><div><p class="eyebrow">Theo dõi bằng chứng tiến bộ TOEIC</p><h3>Theo dõi tiến bộ hướng tới mục tiêu</h3></div><span class="score-readiness-status">Chưa đủ dữ liệu</span></div><p>Đã có <strong>${snapshot.count}/3</strong> bài Full Mock hoàn thành đủ 200 câu. Sau 3 bài, hệ thống mới hiển thị xu hướng Listening và Reading qua nhiều lần thi.</p><div class="score-readiness-progress"><span style="width:${Math.min(100, (snapshot.count / 3) * 100)}%"></span></div><small>Mục tiêu cá nhân 500+ và chuẩn thiết kế hệ thống 850+ được giữ riêng. Chưa quy đổi tỷ lệ đúng thành điểm ETS.</small>`;
    return;
  }
  const trend = value => (value > 5 ? 'Tăng' : value < -5 ? 'Giảm' : 'Ổn định');
  const listeningMetric = snapshot.listeningTrendEnough
    ? `<div><small>Listening · trung bình (${snapshot.listeningDistinctForms} bộ câu hỏi)</small><strong>${snapshot.listeningAverage}%</strong><span>${trend(snapshot.listeningChange)} ${snapshot.listeningChange > 0 ? '+' : ''}${snapshot.listeningChange} điểm %</span>${snapshot.listeningWarning ? `<small class="score-readiness-caveat">${escapeHtml(snapshot.listeningWarning)}</small>` : ''}</div>`
    : `<div><small>Listening · xu hướng tạm ẩn</small><strong>Chưa đủ bộ đề độc lập</strong><span>${snapshot.listeningDistinctForms} bộ câu hỏi khác nhau được nhận diện</span><small class="score-readiness-caveat">${escapeHtml(snapshot.listeningWarning)}</small></div>`;
  host.innerHTML = `<div class="score-readiness-heading"><div><p class="eyebrow">Theo dõi bằng chứng tiến bộ TOEIC</p><h3>Xu hướng qua 3 bài Full Mock gần nhất</h3></div><span class="score-readiness-status">Đủ dữ liệu bài thi</span></div><div class="score-readiness-metrics">${listeningMetric}<div><small>Reading · trung bình</small><strong>${snapshot.readingAverage}%</strong><span>${trend(snapshot.readingChange)} ${snapshot.readingChange > 0 ? '+' : ''}${snapshot.readingChange} điểm %</span></div></div><p>Đây là tỷ lệ đúng trung bình của 3 bài Full Mock gần nhất. Listening chỉ mở xu hướng khi xác nhận ít nhất hai bộ câu hỏi khác nhau; độ trùng lặp cao vẫn được cảnh báo. Không phải điểm TOEIC /495 hoặc /990, không dự báo chắc chắn khả năng đạt 500+ hay 850+.</p><small>Điểm ETS cần được hiệu chuẩn theo đề thi tương đương và phương pháp quy đổi của ETS. Kết quả học tập cá nhân vẫn cần đối chiếu với bài thi chính thức.</small>`;
}

export function renderMockHistory() {
  const rows = state.mockHistory.filter(x => x.status === 'completed').slice(-5).reverse();
  $('#mockHistoryList').innerHTML = rows.length
    ? rows
        .map(
          item =>
            `<div class="mock-history-row"><strong>${escapeHtml(mockModeName(item.modeId))}</strong><span>${new Date(item.completedAt).toLocaleString('vi-VN')}</span><b>${Number(item.correct || 0)}/${Number(item.questions || 0)} · ${Number(item.accuracy || 0)}%</b><small>Listening ${Number(item.listeningAccuracy || 0)}% · Reading ${Number(item.readingAccuracy || 0)}%</small></div>`
        )
        .join('')
    : '<p class="muted">Bạn chưa hoàn thành bài thi nào.</p>';
}

export function startMockExam(modeId) {
  const quickHelpRoot = $('#quickHelp');
  if (quickHelpRoot) quickHelpRoot.hidden = true;
  if (state.mockExam?.status === 'active') {
    if (state.mockExam.resumeNoticeDismissed) {
      resumeMockExam();
      return;
    }
    toast('Bạn đang có bài thi chưa hoàn tất. Tiếp tục để quay lại bài hiện tại hoặc hủy bài cũ để tạo đề mới.', 'warning', {
      key: 'resumable-activity',
      persistent: true,
      onDismiss: () => {
        if (state.mockExam?.status === 'active') {
          state.mockExam.resumeNoticeDismissed = true;
          saveMockStorage();
        }
      },
      actions: [
        { label: 'Tiếp tục bài thi', variant: 'primary', onClick: () => resumeMockExam() },
        {
          label: 'Hủy bài cũ và tạo đề mới',
          variant: 'danger',
          onClick: () => {
            markMockAttemptAbandoned();
            startMockExam(modeId);
          }
        }
      ]
    });
    return;
  }
  try {
    const used = state.mockUsageCounts || {};
    const exam = createMockExam({ modeId, listening: state.listening, readings: state.readings, usageCounts: used });
    exam.reusedQuestionCount = exam.questionIds.filter(id => (Number(used[id]) || 0) > 0).length;
    for (const id of exam.questionIds) state.mockUsageCounts[id] = (Number(state.mockUsageCounts[id]) || 0) + 1;
    state.mockExam = exam;
    state.lastMockResult = null;
    state.mockHistory.push({ attemptId: exam.id, modeId, status: 'in-progress', startedAt: exam.startedAt, questionIds: [...exam.questionIds] });
    state.mockHistory = state.mockHistory.slice(-60);
    saveMockStorage();
    if (exam.reusedQuestionCount) {
      toast(`Đề mới có ${exam.reusedQuestionCount} câu từng xuất hiện trước đó; ngân hàng chưa đủ để tạo đề hoàn toàn mới ở mọi Part.`, 'error');
    }
    renderMockExam();
  } catch (error) {
    console.error(error);
    toast(error.message || 'Không thể tạo đề thi thử.', 'error');
  }
}

export function markMockAttemptAbandoned() {
  const exam = state.mockExam;
  if (!exam) return;
  stopSpeech();
  if (state.mockTickTimer) {
    clearInterval(state.mockTickTimer);
    state.mockTickTimer = null;
  }
  const record = state.mockHistory.find(item => item.attemptId === exam.id);
  if (record) {
    record.status = 'abandoned';
    record.abandonedAt = Date.now();
  }
  state.mockExam = null;
  saveMockStorage();
}

export function resumeMockExam() {
  if (!state.mockExam) return;
  state.mockExam.resumeNoticeDismissed = false;
  saveMockStorage();
  if (getMockSectionForTime(state.mockExam, Date.now()) === 'expired') {
    finishMockExam(true);
    return;
  }
  renderMockExam();
}

export function discardMockExam() {
  if (!state.mockExam) return;
  markMockAttemptAbandoned();
  renderMockHome();
  toast('Đã hủy bài thi đang làm. Lịch sử được giữ lại với trạng thái đã bỏ dở.');
}

export function getMockVisibleQuestions() {
  const exam = state.mockExam;
  if (!exam) return [];
  const area = exam.currentSection === 'reading' ? 'reading' : 'listening';
  const offset = area === 'reading' ? getExamQuestions(exam.sections.listening).length : 0;
  const rows = [];
  let number = offset;
  for (const group of exam.sections[area].groups) {
    for (const question of group.questions) {
      number++;
      rows.push({ group, question, number, area });
    }
  }
  return rows;
}

function mockChoicesMarkup(group, question) {
  const isPart1 = group.part === 'Part 1';
  const choices = isPart1 ? ['A', 'B', 'C', 'D'] : question.choices;
  return `<div class="mock-choice-grid">${choices
    .map(
      (choice, index) =>
        `<button type="button" class="mock-choice-button ${state.mockExam.answers?.[question.id] === index ? 'is-selected' : ''}" data-mock-answer="${escapeHtml(question.id)}" data-choice-index="${index}" aria-pressed="${state.mockExam.answers?.[question.id] === index}"><strong>${String.fromCharCode(65 + index)}</strong><span>${isPart1 ? '' : escapeHtml(choice)}</span></button>`
    )
    .join('')}</div>`;
}

function mockQuestionMarkup(group, question, number) {
  const flagged = (state.mockExam.flags || []).includes(question.id);
  return `<article class="mock-question-card" id="mock-question-${escapeHtml(question.id)}" data-mock-question-id="${escapeHtml(question.id)}"><div class="mock-question-line"><span class="mock-question-number">QUESTION ${number}</span><h4>${escapeHtml(question.question)}</h4><button type="button" class="mock-flag-button ${flagged ? 'is-flagged' : ''}" data-mock-flag="${escapeHtml(question.id)}" aria-pressed="${flagged}">${flagged ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button></div>${mockChoicesMarkup(group, question)}</article>`;
}

function mockGroupMarkup(group, numberById) {
  const first = group.questions[0];
  const _start = numberById.get(first?.id) || 0;
  const title = group.title || group.unitId;
  const isListening = group.area === 'listening';
  let media = '';
  if (isListening) {
    const audioLabel =
      group.part === 'Part 1'
        ? `Part 1: ${group.topic || title} → câu dẫn → nhãn A/B/C/D (nghỉ 1,5 giây) → mô tả`
        : group.part === 'Part 2'
          ? 'Nghe câu hỏi và chọn phản hồi'
          : 'Nghe toàn bộ nội dung trước khi trả lời';
    media = `<div class="mock-group-audio"><button type="button" class="mock-audio-button" data-mock-audio="${escapeHtml(group.unitId)}">▶ Phát audio / TTS</button><small id="mock-audio-status-${escapeHtml(group.unitId)}">${audioLabel} · Transcript chỉ mở sau khi nộp bài.</small></div>`;
    if (group.part === 'Part 1') {
      media += `<figure class="mock-part1-frame"><img class="mock-part1-image" data-photo-id="${escapeHtml(group.unitId)}" src="${escapeHtml(group.photo)}" alt="${escapeHtml(group.imageAlt)}" loading="lazy"><figcaption>PHOTOGRAPH · ${escapeHtml(title)}</figcaption></figure>`;
    }
  } else if (group.part !== 'Part 5') {
    const docs = group.documents || [];
    if (docs.length) {
      media = `<div class="mock-reading-passage">${docs
        .map(doc => `<div class="reading-document-card"><span class="reading-passage-label">${escapeHtml(doc.label || 'DOCUMENT')}</span><pre>${escapeHtml(doc.content || '')}</pre></div>`)
        .join('')}</div>`;
    } else if (group.passage) {
      media = `<div class="mock-reading-passage"><span class="reading-passage-label">${escapeHtml(group.documentType || group.part)}</span><pre>${escapeHtml(group.passage)}</pre></div>`;
    }
  }
  const tip =
    group.part === 'Part 2'
      ? 'Mỗi câu hỏi có một phản hồi phù hợp nhất.'
      : group.part === 'Part 3' || group.part === 'Part 4'
        ? 'Nghe hết hội thoại/bài nói; các câu hỏi trong cùng nhóm được giữ nguyên thứ tự.'
        : group.part === 'Part 1'
          ? 'Nghe tên chủ đề Part 1, câu dẫn, từng nhãn A–D; mỗi nhãn nghỉ 1,5 giây trước khi đọc mô tả. Quan sát ảnh và chọn câu mô tả đúng nhất.'
          : '';
  return `<section class="mock-question-group" data-mock-group="${escapeHtml(group.unitId)}"><header class="mock-group-header"><div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(group.topic || tip)}</p></div><span class="mock-group-part">${escapeHtml(group.part)}</span></header>${media}${group.questions.map(question => mockQuestionMarkup(group, question, numberById.get(question.id) || 0)).join('')}</section>`;
}

export function ensureMockGuidedFlow(exam) {
  if (!exam.flow || typeof exam.flow !== 'object') {
    exam.flow = { enabled: true, voiceEnabled: true, activeQuestionIds: { listening: null, reading: null }, lastAnnouncedIds: { listening: null, reading: null }, schedules: {} };
  }
  exam.flow.activeQuestionIds = exam.flow.activeQuestionIds || { listening: null, reading: null };
  exam.flow.lastAnnouncedIds = exam.flow.lastAnnouncedIds || { listening: null, reading: null };
  exam.flow.schedules = exam.flow.schedules || {};
  if (!Array.isArray(exam.flow.schedules.listening)) {
    exam.flow.schedules.listening = buildMockQuestionSchedule(
      exam.sections.listening,
      'listening',
      exam.startedAt,
      (exam.listeningDeadlineAt - exam.startedAt) / 1000,
      0
    );
  }
  if (!Array.isArray(exam.flow.schedules.reading)) {
    exam.flow.schedules.reading = buildMockQuestionSchedule(
      exam.sections.reading,
      'reading',
      exam.listeningDeadlineAt,
      (exam.totalDeadlineAt - exam.listeningDeadlineAt) / 1000,
      getExamQuestions(exam.sections.listening).length
    );
  }
  return exam.flow;
}

export function updateMockGuidedFlow(timestamp = Date.now()) {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') return;
  const area = exam.currentSection === 'reading' ? 'reading' : 'listening';
  const flow = ensureMockGuidedFlow(exam);
  const schedule = flow.schedules[area] || [];
  const slot = getMockScheduledQuestion(schedule, timestamp);
  if (!slot) return;
  const sectionQuestions = getExamQuestions(exam.sections[area]);
  const previous = slot.index > 0 ? schedule[slot.index - 1] : null;
  const group = exam.sections[area].groups.find(item => item.unitId === slot.unitId);
  const changed = flow.activeQuestionIds[area] !== slot.questionId;
  if (changed) {
    flow.activeQuestionIds[area] = slot.questionId;
    flow.lastAnnouncedIds[area] = slot.questionId;
    saveMockStorage();
    const leadIn =
      group?.part === 'Part 1'
        ? `Part 1: ${group.topic || group.title || 'Photographs'}. ${PART1_LEAD_IN_TEXT}`
        : getMockTransitionLeadIn(previous, slot, sectionQuestions.length);
    const label = `${area === 'listening' ? 'Listening' : 'Reading'} · ${slot.part} · Câu ${slot.questionNumber}`;
    const copy = $('#mockFlowQuestionLabel');
    const lead = $('#mockFlowLeadIn');
    const status = $('#mockFlowStatus');
    if (copy) copy.textContent = label;
    if (lead) lead.textContent = leadIn;
    if (status) status.textContent = area === 'listening' ? 'Đang chuẩn bị nội dung nghe' : 'Đang chuyển câu đọc';
    $$('#mockQuestionGroups .mock-question-card').forEach(card => card.classList.toggle('is-current', card.dataset.mockQuestionId === slot.questionId));
    $$('#mockQuestionGroups .mock-question-group').forEach(card => card.classList.toggle('is-current-group', card.dataset.mockGroup === slot.unitId));
    $$('#mockQuestionMap [data-mock-jump]').forEach(button => button.classList.toggle('is-current', button.dataset.mockJump === slot.questionId));
    document.getElementById(`mock-question-${slot.questionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (flow.voiceEnabled) {
      const previousGroupChanged = !previous || previous.unitId !== slot.unitId;
      if (area === 'listening' && group && previousGroupChanged) {
        const statusElement = document.getElementById(`mock-audio-status-${group.unitId}`);
        if (group.part === 'Part 1') {
          playListeningAudio(group.unitId, { statusElement });
        } else {
          speakText(leadIn, null, '', state.settings.tts?.defaultGender || 'female', {
            onStart: () => {
              if (status) status.textContent = 'Đang đọc câu dẫn';
            },
            onEnd: () => {
              if (state.mockExam?.id === exam.id && state.mockExam.currentSection === 'listening') {
                playListeningAudio(group.unitId, { statusElement, skipLeadIn: true });
              }
            }
          });
        }
      } else {
        speakText(leadIn, null, '', state.settings.tts?.defaultGender || 'female', {
          onStart: () => {
            if (status) status.textContent = 'Đang đọc câu dẫn';
          },
          onEnd: () => {
            if (status) status.textContent = area === 'listening' ? 'Tiếp tục cùng audio hiện tại' : 'Đã chuyển đến câu hiện tại';
          }
        });
      }
    }
  }
  const remaining = getMockQuestionTimeRemaining(slot, timestamp);
  const duration = Math.max(1, slot.allottedMs || 1000);
  const elapsed = Math.max(0, Math.min(duration, timestamp - slot.startAt));
  const countdown = $('#mockFlowCountdown');
  const progress = $('#mockFlowProgress');
  const status = $('#mockFlowStatus');
  const copy = $('#mockFlowQuestionLabel');
  if (countdown) countdown.textContent = mockFormatDuration(remaining);
  if (progress) progress.style.width = `${Math.min(100, Math.max(0, (elapsed / duration) * 100))}%`;
  if (copy) copy.textContent = `${area === 'listening' ? 'Listening' : 'Reading'} · ${slot.part} · Câu ${slot.questionNumber}`;
  if (status && remaining > 0) status.textContent = area === 'listening' ? 'Thời gian cho câu/cụm nghe' : 'Thời gian cho câu/cụm đọc';
  $('#mockBottomProgress').textContent = `Câu ${slot.questionNumber} · ${slot.part} · ${Number.isInteger(exam.answers?.[slot.questionId]) ? 'Đã chọn' : 'Chưa chọn'} · ${sectionQuestions.length} câu trong phần`;
}

export function renderMockExam() {
  const exam = state.mockExam;
  if (!exam) return;
  ensureMockGuidedFlow(exam);
  $('#mockLanding').hidden = true;
  $('#mockResultStage').hidden = true;
  $('#mockExamStage').hidden = false;
  const area = exam.currentSection === 'reading' ? 'reading' : 'listening';
  const section = exam.sections[area];
  const rows = getMockVisibleQuestions();
  const numberById = new Map(rows.map(row => [row.question.id, row.number]));
  const answered = rows.filter(row => Number.isInteger(exam.answers?.[row.question.id])).length;
  const flagged = (exam.flags || []).filter(id => rows.some(row => row.question.id === id)).length;
  $('#mockExamModeLabel').textContent = `${exam.modeLabel.toUpperCase()} · ${rows.length} CÂU TRONG PHẦN NÀY`;
  $('#mockSectionEyebrow').textContent = area === 'listening' ? 'SECTION I · LISTENING' : 'SECTION II · READING';
  $('#mockSectionTitle').textContent = area === 'listening' ? 'Listening Comprehension' : 'Reading Comprehension';
  $('#mockSectionDescription').textContent = `${rows.length} câu hỏi · ${mockFormatDuration(section.seconds)} phút · ${section.groups.length} cụm bài`;
  $('#mockAnsweredCount').textContent = `${answered} / ${rows.length}`;
  $('#mockAnsweredBar').style.width = `${rows.length ? (answered / rows.length) * 100 : 0}%`;
  $('#mockMapCount').textContent = `${answered}/${rows.length} · ${flagged} đánh dấu`;
  $('#mockQuestionMap').innerHTML = rows
    .map(
      row =>
        `<button type="button" class="mock-map-button ${Number.isInteger(exam.answers?.[row.question.id]) ? 'is-answered' : ''} ${(exam.flags || []).includes(row.question.id) ? 'is-flagged' : ''}" data-mock-jump="${escapeHtml(row.question.id)}" aria-label="Đến câu ${row.number}">${row.number}</button>`
    )
    .join('');
  $('#mockQuestionGroups').innerHTML = section.groups.map(group => mockGroupMarkup(group, numberById)).join('');
  $('#mockFlowQuestionLabel').textContent = 'Đang chuẩn bị câu đầu tiên';
  $('#mockFlowLeadIn').textContent = 'Hệ thống tự chuyển đến câu tiếp theo theo thời gian đã phân bổ.';
  $('#mockBottomProgress').textContent = `Đang hiển thị ${rows.length} câu · ${answered} đã chọn`;
  $('#mockFinishSectionButton').hidden = true;
  $('#mockTestRules').innerHTML =
    area === 'listening'
      ? '<strong>Listening:</strong> hệ thống tự chuyển câu/cụm theo thời gian, đọc câu dẫn và phát nội dung nghe khi sang nhóm mới. Question Map chỉ dùng để quay lại câu cần kiểm tra; transcript và đáp án chỉ mở sau khi nộp bài. Hết giờ tự chuyển sang Reading.'
      : '<strong>Reading:</strong> hệ thống tự phân bổ thời gian theo đoạn đọc và số câu, đọc câu dẫn mỗi khi chuyển vị trí. Có thể dùng Question Map để quay lại câu; hết giờ tự nộp bài.';
  updateMockTimer();
  if (state.mockTickTimer) clearInterval(state.mockTickTimer);
  state.mockTickTimer = setInterval(updateMockTimer, 1000);
}

export function updateMockTimer() {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') {
    if (state.mockTickTimer) {
      clearInterval(state.mockTickTimer);
      state.mockTickTimer = null;
    }
    return;
  }
  const phase = getMockSectionForTime(exam, Date.now());
  if (phase === 'expired') {
    finishMockExam(true);
    return;
  }
  if (phase !== exam.currentSection) {
    exam.currentSection = phase;
    stopSpeech();
    saveMockStorage();
    toast('Đã hết giờ Listening. Hệ thống chuyển sang Reading.');
    renderMockExam();
    return;
  }
  const end = phase === 'listening' ? exam.listeningDeadlineAt : exam.totalDeadlineAt;
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  $('#mockTimerLabel').textContent = phase === 'listening' ? 'LISTENING REMAINING' : 'READING REMAINING';
  $('#mockTimerValue').textContent = mockFormatDuration(left);
  $('#mockTimerHint').textContent = phase === 'listening' ? 'Tự chuyển sang Reading khi hết giờ' : 'Tự nộp bài khi hết 120/60/15 phút';
  $('#mockTimerValue').classList.toggle('is-urgent', left <= 300);
  updateMockGuidedFlow(Date.now());
}

export function setMockAnswer(questionId, choiceIndex) {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') return;
  const livePhase = getMockSectionForTime(exam, Date.now());
  if (livePhase === 'expired' || livePhase !== exam.currentSection) {
    updateMockTimer();
    return;
  }
  const rows = getMockVisibleQuestions();
  const row = rows.find(item => item.question.id === questionId);
  if (!row || !Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= row.question.choices.length) return;
  exam.answers[questionId] = choiceIndex;
  saveMockStorage();
  renderMockExam();
  document.getElementById(`mock-question-${questionId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

export function toggleMockFlag(questionId) {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') return;
  const flags = new Set(exam.flags || []);
  flags.has(questionId) ? flags.delete(questionId) : flags.add(questionId);
  exam.flags = [...flags];
  saveMockStorage();
  renderMockExam();
}

export function submitMockExam() {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') return;
  const livePhase = getMockSectionForTime(exam, Date.now());
  if (livePhase === 'expired') {
    finishMockExam(true);
    return;
  }
  if (livePhase !== exam.currentSection) {
    updateMockTimer();
    return;
  }
  const score = scoreMockExam(exam);
  const left = score.total.questions - score.total.answered;
  const message = left
    ? `Bạn đã trả lời ${score.total.answered}/${score.total.questions} câu. ${left} câu đang bỏ trống và sẽ tính là chưa đúng. Nộp bài và xem kết quả?`
    : `Bạn đã trả lời đủ ${score.total.questions} câu. Nộp bài và xem kết quả?`;
  toast(message, 'warning', {
    persistent: true,
    actions: [
      { label: 'Nộp bài', variant: 'primary', onClick: () => finishMockExam(false) },
      { label: 'Tiếp tục làm bài', variant: 'secondary', onClick: () => {} }
    ]
  });
}

export function finishMockExam(timedOut = false) {
  const exam = state.mockExam;
  if (!exam || exam.status !== 'active') return;
  stopSpeech();
  if (state.mockTickTimer) {
    clearInterval(state.mockTickTimer);
    state.mockTickTimer = null;
  }
  exam.status = 'submitted-pending-review';
  exam.completedAt = Date.now();
  exam.timedOut = Boolean(timedOut);
  const score = scoreMockExam(exam);
  exam.score = score;
  const record = state.mockHistory.find(item => item.attemptId === exam.id);
  if (record) Object.assign(record, { status: 'submitted-pending-review', submittedAt: exam.completedAt, timedOut: Boolean(timedOut) });
  state.pendingMockResult = { exam, score };
  state.mockExam = null;
  state.lastMockResult = null;
  saveMockStorage();
  showPendingMockResult();
}

export function showPendingMockResult() {
  const pending = state.pendingMockResult;
  if (!pending) return;
  const { score, exam } = pending;
  showAssessmentResultModal({
    eyebrow: 'MOCK EXAM · COMPLETED',
    title: 'Bạn đã hoàn thành bài thi',
    correct: score.total.correct,
    incorrect: score.total.questions - score.total.correct,
    total: score.total.questions,
    description: `${exam.modeLabel || 'Bài thi TOEIC'} · ${exam.timedOut ? 'Đã hết thời gian.' : 'Đã nộp bài.'} Kết quả tổng hợp đã sẵn sàng; transcript, đáp án và giải thích chỉ mở sau khi xác nhận.`
  });
}

export function confirmMockExamResult() {
  const pending = state.pendingMockResult;
  if (!pending) return;
  const { exam, score } = pending;
  const record = state.mockHistory.find(item => item.attemptId === exam.id);
  if (record) {
    Object.assign(record, {
      status: 'completed',
      completedAt: exam.completedAt,
      correct: score.total.correct,
      questions: score.total.questions,
      accuracy: score.total.accuracy,
      listeningAccuracy: score.listening.accuracy,
      readingAccuracy: score.reading.accuracy
    });
  }
  state.lastMockResult = { exam, score };
  state.pendingMockResult = null;
  saveMockStorage();
  closeAssessmentResultModal();
  renderMockResult(exam, score);
  toast(`Đã lưu kết quả ${exam.modeLabel || 'thi thử'}: ${score.total.correct}/${score.total.questions} câu đúng (${score.total.accuracy}%).`, 'success');
}

function mockSectionScoreMarkup(label, data, detail) {
  const title = label === 'LISTENING' ? 'LISTENING · PART 1–4' : 'READING · PART 5–7';
  const status = data.accuracy >= 85 ? 'Nền tảng tốt' : data.accuracy >= 75 ? 'Đã đạt mốc luyện tập' : data.accuracy >= 50 ? 'Cần tăng độ chính xác' : 'Cần củng cố ưu tiên';
  const next = data.target75 ? `Cần thêm ${data.target75} câu đúng ở một bài cùng quy mô để chạm mốc 75%.` : 'Bạn đã đạt mốc nội bộ 75%; bước tiếp theo là hướng tới 85%.';
  return `<article class="mock-score-card"><div class="mock-score-head"><div><small>SECTION SCORE</small><strong>${title}</strong></div><span>${status}</span></div><div class="mock-score-body"><div class="mock-score-dial" style="--score-value:${data.accuracy}%"><div><strong>${data.accuracy}%</strong><small>CHÍNH XÁC</small></div></div><div class="mock-score-details"><div class="mock-score-raw"><strong>${data.correct}</strong><span>/ ${data.questions} câu đúng</span></div><p>${detail}</p><div class="mock-score-target"><strong>MỤC TIÊU 75%</strong><span>${next}</span></div><div class="mock-score-next">${data.unanswered ? `${data.unanswered} câu bỏ trống cũng cần được xử lý.` : 'Hãy tiếp tục giữ tốc độ và độ chính xác ở phần này.'}</div></div></div></article>`;
}

function mockReviewGroupMarkup(group, numberById, exam) {
  const listeningTranscript =
    group.area === 'listening' && (group.segments || []).length
      ? `<details class="mock-review-transcript"><summary>Transcript sau khi thi</summary><div>${group.segments.map(segment => `<p><strong>${escapeHtml(segment.speaker || 'Speaker')}:</strong> ${escapeHtml(segment.text || '')}</p>`).join('')}${group.translation ? `<p class="mock-review-translation">${escapeHtml(group.translation)}</p>` : ''}</div></details>`
      : '';
  const readingText = (group.documents || []).length
    ? group.documents.map(doc => `<div class="reading-document-card"><strong>${escapeHtml(doc.label || 'DOCUMENT')}</strong><pre>${escapeHtml(doc.content || '')}</pre></div>`).join('')
    : group.passage
      ? `<pre>${escapeHtml(group.passage)}</pre>`
      : '';
  const readingContext = group.area === 'reading' && readingText ? `<details class="mock-review-transcript"><summary>Xem lại đoạn đọc / tài liệu</summary><div>${readingText}</div></details>` : '';
  return `<div class="mock-review-part"><h3>${escapeHtml(group.part)} · ${escapeHtml(group.title)}</h3>${listeningTranscript}${readingContext}${group.questions
    .map(question => {
      const selected = Number.isInteger(exam.answers?.[question.id]) ? exam.answers[question.id] : null;
      const correct = selected === question.answerIndex;
      const isP1 = group.part === 'Part 1';
      const answerText = isP1
        ? `(${String.fromCharCode(65 + question.answerIndex)}) ${group.segments?.[question.answerIndex]?.text || ''}`
        : `(${String.fromCharCode(65 + question.answerIndex)}) ${question.choices[question.answerIndex] || ''}`;
      const selectedText = selected === null ? 'Chưa trả lời' : isP1 ? String.fromCharCode(65 + selected) : `(${String.fromCharCode(65 + selected)}) ${question.choices[selected] || ''}`;
      return `<article class="mock-review-question"><h4>Câu ${numberById.get(question.id) || ''} · ${correct ? 'Đúng' : selected === null ? 'Bỏ trống' : 'Chưa đúng'}</h4><div class="mock-review-answer">Bạn chọn: <strong class="${correct ? '' : 'is-wrong'}">${escapeHtml(selectedText)}</strong><br>Đáp án: <strong>${escapeHtml(answerText)}</strong></div><p>${escapeHtml(question.explanation || 'Chưa có giải thích biên tập cho câu này.')}</p></article>`;
    })
    .join('')}</div>`;
}

export function renderMockResult(exam, score) {
  if (state.mockTickTimer) {
    clearInterval(state.mockTickTimer);
    state.mockTickTimer = null;
  }
  $('#mockLanding').hidden = true;
  $('#mockExamStage').hidden = true;
  const stage = $('#mockResultStage');
  stage.hidden = false;
  const used = Math.max(0, Math.min(exam.totalMinutes * 60, Math.round(((exam.completedAt || Date.now()) - exam.startedAt) / 1000)));
  const partRows = Object.entries(score.parts).sort((a, b) => Number(a[0].replace('Part ', '')) - Number(b[0].replace('Part ', '')));
  const weakest = partRows.filter(([, item]) => item.accuracy < 75).sort((a, b) => a[1].accuracy - b[1].accuracy);
  const recs = weakest.length
    ? weakest
        .slice(0, 4)
        .map(
          ([part, item], index) =>
            `<div class="mock-recommendation"><strong>${index === 0 ? 'ƯU TIÊN CAO' : 'CẦN CỦNG CỐ'} · ${escapeHtml(part)} · ${item.accuracy}% (${item.correct}/${item.questions})</strong><p>${escapeHtml(MOCK_PART_TIPS[part])} Sau khi ôn, hãy làm lại một nhóm câu mới cùng Part và đặt mục tiêu tối thiểu 75%.</p></div>`
        )
        .join('')
    : '<div class="mock-recommendation"><strong>Tiếp tục duy trì</strong><p>Độ chính xác ở cả các Part đã đạt từ 75% trở lên. Hãy luyện đề mới để kiểm tra khả năng duy trì kết quả với câu hỏi chưa gặp và nâng dần mục tiêu lên 85%.</p></div>';
  const lqs = getExamQuestions(exam.sections.listening);
  const rqs = getExamQuestions(exam.sections.reading);
  const numberById = new Map([...lqs, ...rqs].map((q, index) => [q.id, index + 1]));
  const review = [...exam.sections.listening.groups, ...exam.sections.reading.groups].map(group => mockReviewGroupMarkup(group, numberById, exam)).join('');
  const reused = Number(exam.reusedQuestionCount || 0);
  stage.innerHTML = `<div class="mock-result-hero"><div><p class="eyebrow">${escapeHtml(exam.modeLabel)} · Kết quả luyện tập</p><h1>${score.total.accuracy >= 75 ? 'Bạn đã đạt mốc luyện tập 75%!' : 'Đã hoàn thành bài thi'}</h1><p>${new Date(exam.completedAt).toLocaleString('vi-VN')} · Thời gian thực tế ${mockFormatDuration(used)} ${exam.timedOut ? '· Tự động nộp khi hết giờ' : ''}</p></div><div class="mock-result-total"><strong>${score.total.correct}/${score.total.questions}</strong><span>Tổng câu đúng · ${score.total.accuracy}%</span></div></div>
    <section class="mock-result-skills"><div class="mock-result-section-heading"><div><p class="eyebrow">Báo cáo luyện tập TOEIC</p><h2>Kết quả theo hai kỹ năng</h2><p>Điểm số hiện tại theo số câu đúng và tỷ lệ chính xác của bài thi này.</p></div><span class="mock-result-target-chip">Mục tiêu nội bộ: ≥ 75%</span></div><div class="mock-result-score-grid">${mockSectionScoreMarkup('LISTENING', score.listening, `${score.listening.answered} đã trả lời · ${score.listening.unanswered} bỏ trống`)}${mockSectionScoreMarkup('READING', score.reading, `${score.reading.answered} đã trả lời · ${score.reading.unanswered} bỏ trống`)}</div></section>
    <div class="mock-result-note"><strong>${escapeHtml(mockResultBand(score.total.accuracy))}.</strong> Đây là điểm luyện tập theo số câu đúng, chưa phải điểm TOEIC quy đổi. ETS báo Listening và Reading riêng trên thang 5–495, nhưng quy đổi số câu đúng bằng phương pháp equating theo từng đề; ứng dụng chưa có dữ liệu hiệu chuẩn tương ứng nên không tự tạo điểm /495 hoặc /990. Ngân hàng hiện tại được ưu tiên câu chưa dùng gần đây; lần này có ${reused} câu từng xuất hiện trong lịch sử cục bộ.</div>
    <section class="panel"><div class="panel-header"><div><h3>Phân tích theo từng Part</h3><p class="muted">Mục tiêu luyện tập nội bộ: từ 75% đúng trở lên.</p></div></div><div class="mock-part-grid">${partRows.map(([part, item]) => `<div class="mock-part-result ${item.correct === item.questions ? 'is-all-correct' : item.correct === 0 ? 'is-all-wrong' : 'is-mixed'}"><strong>${escapeHtml(part)}</strong><span>${item.correct}/${item.questions} đúng</span><b>${item.accuracy}%</b><div class="mock-part-track"><i style="width:${item.accuracy}%"></i></div></div>`).join('')}</div></section>
    <section class="panel"><div class="panel-header"><div><h3>Bạn nên cố gắng ở đâu?</h3><p class="muted">Ưu tiên những Part có tỷ lệ chính xác thấp nhất.</p></div></div><div class="mock-recommendation-list">${recs}</div></section>
    <div class="mock-result-actions"><button type="button" class="primary-button" data-mock-new="${escapeHtml(exam.modeId)}">Làm đề mới cùng chế độ</button><button type="button" class="secondary-button" data-mock-home>Về danh sách thi thử</button></div>
    <details class="mock-review-details"><summary>Xem lại toàn bộ ${score.total.questions} câu, đáp án và giải thích</summary><div class="mock-review-body">${review}</div></details>`;
}
