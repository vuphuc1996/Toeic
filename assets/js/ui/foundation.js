import { $, $$, state, uiRefs, escapeHtml } from '../core/state.js?__release=2.96.6';
import { downloadFile } from '../core/storage.js?__release=2.96.6';
import { speakText } from '../core/tts.js?__release=2.96.6';
import {
  recordFoundationAttempt,
  summarizeFoundationLesson,
  recordFoundationApplicationAttempt,
  summarizeFoundationApplication,
  recordFoundationRecallAttempt,
  listDueFoundationRecallItems,
  recordFoundationProductionAttempt,
  recordFoundationProductionRevision,
  summarizeFoundationOutcomeProgress,
  summarizeFoundationProductionPortfolio,
  buildFoundationProductionPortfolioMarkdown
} from '../foundation-evidence.js?__release=2.96.6';
import { recordFoundationReadingAttempt, summarizeFoundationReading } from '../foundation-reading-evidence.js?__release=2.96.6';
import { recordFoundationListeningAttempt, summarizeFoundationListening } from '../foundation-listening-evidence.js?__release=2.96.6';
import { recordAlphabetSoundPractice, summarizeAlphabetSoundProgress } from '../alphabet-sound-progress.js?__release=2.96.6';
import {
  closeLearningFocus,
  openLearningDetail,
  renderPreviewModal,
  showAssessmentResultModal,
  closeAssessmentResultModal
} from './modal.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';

export const PLACEMENT_LEVELS = ['PRE-A1', 'A1', 'A2', 'B1'];
const ASSESSMENT_DRAFT_STORAGE_KEY = 'toeic:foundation-assessment-drafts:v1';

export function openFoundationPreview(id) {
  const lesson = (state.foundationLessons || []).find(item => item.id === id);
  if (!lesson) return;
  const evidence = summarizeFoundationLesson(state.foundationProgress, id);
  const bankLen = Array.isArray(lesson.questionBank) && lesson.questionBank.length ? lesson.questionBank.length : 1;
  renderPreviewModal({
    eyebrow: `FOUNDATION · ${lesson.level || 'A1'}`,
    title: lesson.title,
    badges: [lesson.level || 'Foundation', `Mục tiêu #${lesson.order || 1}`],
    lead: lesson.objective || lesson.explanation || 'Bài học nền tảng theo lộ trình từng bước.',
    stats: [
      { label: 'Câu nhận biết', value: `${evidence.uniqueQuestions}/${bankLen} câu` },
      { label: 'Độ chính xác', value: evidence.accuracyPercent === null ? 'Chưa làm' : `${evidence.accuracyPercent}%` },
      { label: 'Ngưỡng luyện tập', value: '3 câu · 80%' }
    ],
    highlights: [
      lesson.focus ? `Trọng tâm: ${lesson.focus}` : 'Bao gồm giải thích, ví dụ song ngữ và bài tập ứng dụng.',
      'Mở xem trước chưa ghi nhận lượt làm hoặc thay đổi trạng thái tiến độ.'
    ],
    startLabel: evidence.uniqueQuestions ? 'Tiếp tục bài học →' : 'Mở bài học →',
    onStart: () => openFoundationLesson(id)
  });
}

export function startPlacementDiagnostic() {
  const qs = state.placementQuestions || [];
  if (!qs.length) {
    toast('Chưa tải được bộ câu hỏi đánh giá.', 'error');
    return;
  }
  state.placementState = { answers: {}, index: 0, startedAt: Date.now() };
  renderPlacementQuestion();
}

export function renderPlacementQuestion() {
  const s = state.placementState;
  const qs = state.placementQuestions || [];
  if (!s) return;
  if (s.index >= qs.length) {
    finishPlacementDiagnostic();
    return;
  }
  const q = qs[s.index];
  const n = s.index + 1;
  const mapped = (state.placementObjectiveMap?.questionMappings || []).find(x => x.questionId === q.id);
  const domainLabel = mapped?.domainLabel || 'Nội dung tổng hợp';
  const choices = q.choices
    .map((c, i) => `<button type="button" class="foundation-choice" data-placement-answer="${i}">${String.fromCharCode(65 + i)}. ${escapeHtml(c)}</button>`)
    .join('');
  openLearningDetail({
    kind: 'learning-detail',
    title: 'Đánh giá điểm bắt đầu',
    subtitle: `Câu ${n}/${qs.length} · ${q.level}`,
    eyebrow: 'PLACEMENT CHECK · PRACTICE ESTIMATE',
    content: `<div class="placement-progress"><div class="foundation-progress-track"><span style="width:${Math.round(
      (n / qs.length) * 100
    )}%"></span></div><small>${n} / ${qs.length}</small></div><section class="foundation-question" data-placement-question><span class="foundation-level detail-pill">${
      q.level
    }</span><small class="placement-domain-label">Nhóm nội dung: ${escapeHtml(domainLabel)}</small><h3>${escapeHtml(
      q.prompt
    )}</h3><div class="foundation-choices">${choices}</div><p class="foundation-feedback" data-placement-feedback hidden></p></section><p class="placement-disclaimer">Bài đánh giá ngắn để gợi ý điểm bắt đầu, không phải chứng chỉ CEFR hoặc điểm ETS. Chưa đo kỹ năng nghe, nói và viết.</p>`
  });
}

export function answerPlacementQuestion(button) {
  const s = state.placementState;
  const qs = state.placementQuestions || [];
  const q = qs[s?.index];
  if (!s || !q || s.answers[q.id] !== undefined) return;
  const selected = Number(button.dataset.placementAnswer);
  if (!Number.isInteger(selected) || selected < 0 || selected > 3) return;
  s.answers[q.id] = selected;
  const host = button.closest('[data-placement-question]');
  host?.querySelectorAll('[data-placement-answer]').forEach(b => {
    b.disabled = true;
    if (Number(b.dataset.placementAnswer) === selected) b.classList.add('is-selected');
  });
  if (s.index === qs.length - 1) {
    finishPlacementDiagnostic();
    return;
  }
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'primary-button';
  next.textContent = 'Câu tiếp theo →';
  next.dataset.placementNext = 'true';
  host?.append(next);
}

export function finishPlacementDiagnostic() {
  const s = state.placementState;
  const qs = state.placementQuestions || [];
  if (!s) return;
  const counts = {};
  for (const lv of PLACEMENT_LEVELS) counts[lv] = { correct: 0, total: 0 };
  qs.forEach(q => {
    counts[q.level].total++;
    if (s.answers[q.id] === q.answerIndex) counts[q.level].correct++;
  });
  const correctTotal = qs.filter(q => s.answers[q.id] === q.answerIndex).length;
  state.pendingPlacementResult = true;
  showAssessmentResultModal({
    eyebrow: 'PLACEMENT CHECK · COMPLETE',
    title: 'Bạn đã hoàn thành bài đánh giá',
    correct: correctTotal,
    incorrect: qs.length - correctTotal,
    total: qs.length,
    description: 'Đã nhận đủ câu trả lời. Xác nhận để xem phân tích điểm bắt đầu và từng câu đã làm.'
  });
}

export function finalizePlacementDiagnostic() {
  const s = state.placementState;
  const qs = state.placementQuestions || [];
  if (!s) return;
  const counts = {};
  for (const lv of PLACEMENT_LEVELS) counts[lv] = { correct: 0, total: 0 };
  qs.forEach(q => {
    counts[q.level].total++;
    if (s.answers[q.id] === q.answerIndex) counts[q.level].correct++;
  });
  const passed = PLACEMENT_LEVELS.filter(lv => counts[lv].total >= 3 && counts[lv].correct >= 3);
  const recommended = passed.at(-1) || 'PRE-A1';
  const domainCounts = {};
  (state.placementObjectiveMap?.questionMappings || []).forEach(m => {
    const q = qs.find(x => x.id === m.questionId);
    if (!q) return;
    const d = domainCounts[m.domain] || (domainCounts[m.domain] = { label: m.domainLabel, correct: 0, total: 0 });
    d.total++;
    if (s.answers[q.id] === q.answerIndex) d.correct++;
  });
  const result = { recommended, counts, completedAt: Date.now(), answers: s.answers, questionCount: qs.length };
  try {
    localStorage.setItem('toeic:placement-diagnostic:v1', JSON.stringify(result));
  } catch {}
  state.placementState = null;
  const rows = PLACEMENT_LEVELS.map(lv => `<div class="placement-result-row"><strong>${lv}</strong><span>${counts[lv].correct}/${counts[lv].total} câu đúng</span></div>`).join('');
  const domainRows = Object.values(domainCounts)
    .map(d => `<div class="placement-result-row"><strong>${escapeHtml(d.label)}</strong><span>${d.correct}/${d.total} câu đúng</span></div>`)
    .join('');
  openLearningDetail({
    kind: 'learning-detail',
    title: 'Kết quả đánh giá điểm bắt đầu',
    subtitle: 'Kết quả tham khảo từ bài kiểm tra ngắn',
    eyebrow: 'YOUR PERSONAL START POINT',
    content: `<section class="foundation-question"><p class="foundation-kicker">ĐỀ XUẤT ĐIỂM BẮT ĐẦU</p><h2>${recommended}</h2><p>${
      recommended === 'PRE-A1'
        ? 'Nên bắt đầu từ nền tảng và điều chỉnh sau khi học thêm.'
        : `Bạn có thể bắt đầu từ ${recommended}; không cần hoàn thành các chặng thấp hơn trước.`
    }</p></section><section class="detail-section"><h3>Kết quả theo cấp độ</h3>${rows}</section><section class="detail-section"><h3>Kết quả theo nhóm nội dung</h3>${
      domainRows || '<p>Chưa có bản đồ nội dung để phân tích.</p>'
    }<p class="placement-disclaimer">Nhóm nội dung chỉ phản ánh các câu đã làm trong bài kiểm tra này, không phải điểm kỹ năng toàn diện.</p></section><section class="detail-section placement-question-review"><h3>Xem lại từng câu và đáp án</h3>${qs
      .map((q, i) => {
        const selected = s.answers[q.id];
        const ok = selected === q.answerIndex;
        return `<article class="mock-review-question"><h4>Câu ${i + 1} · ${ok ? 'Đúng' : 'Chưa đúng'}</h4><p>${escapeHtml(
          q.prompt
        )}</p><p>Bạn chọn: <strong>${escapeHtml(q.choices[selected] || 'Chưa trả lời')}</strong></p><p>Đáp án: <strong>${escapeHtml(
          q.choices[q.answerIndex] || ''
        )}</strong></p><p>${escapeHtml(q.rationale || '')}</p></article>`;
      })
      .join(
        ''
      )}</section><p class="placement-disclaimer">Ngưỡng gợi ý: ít nhất 3/4 câu đúng ở cấp độ đó. Đây chỉ là mẫu trắc nghiệm ngắn về từ vựng, ngữ pháp và đọc hiểu; chưa đánh giá nghe, nói, viết, tốc độ xử lý hay toàn bộ năng lực CEFR/TOEIC.</p><button type="button" class="primary-button" data-placement-apply="${recommended}">Áp dụng ${recommended} làm điểm bắt đầu</button><button type="button" class="secondary-button" data-placement-retry>Làm lại bài đánh giá</button>`
  });
}

export function applyPlacementLevel(level) {
  if (!['PRE-A1', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(level)) return;
  state.foundationStartLevel = level;
  try {
    localStorage.setItem('toeic:learning-start-level:v1', level);
  } catch {}
  closeLearningFocus();
  renderFoundationPath();
  toast(`Đã đặt điểm bắt đầu ${level}.`);
}

export function foundationProductionTasks(lesson) {
  const tasks = [lesson?.productionTask, ...(Array.isArray(lesson?.additionalProductionTasks) ? lesson.additionalProductionTasks : [])].filter(
    task => task && typeof task === 'object' && String(task.id || '').trim()
  );
  const unique = [...new Map(tasks.map(task => [String(task.id), task])).values()];
  return unique.length ? unique : lesson?.applicationTask ? [lesson.applicationTask] : [];
}

export function foundationProductionFieldKey(lessonId, taskId) {
  return `foundation-production-${String(lessonId || '').replace(/[^a-zA-Z0-9_-]/g, '-')}-${String(taskId || '').replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

export function renderFoundationPath() {
  const rank = { 'PRE-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const selector = $('#foundationStartLevel');
  if (selector) selector.value = state.foundationStartLevel || 'ALL';
  const all = state.foundationLessons || [];
  const selected = state.foundationStartLevel || 'ALL';
  const rows = selected === 'ALL' ? all : all.filter(x => (rank[x.level] ?? 99) >= (rank[selected] ?? 0));
  const done = rows.filter(lesson => summarizeFoundationLesson(state.foundationProgress, lesson.id).status === 'practice_threshold_met').length;
  const pct = rows.length ? Math.round((done / rows.length) * 100) : 0;
  const label = $('#foundationProgressLabel');
  const percent = $('#foundationProgressPercent');
  const bar = $('#foundationProgressBar');
  const hint = $('#foundationProgressHint');
  const list = $('#foundationLessonList');
  const note = $('#foundationPathNote');
  const meter = $('#foundationProgressMeter');
  const outcomeDashboard = $('#foundationOutcomeDashboard');
  if (!label || !percent || !bar || !hint || !list || !note) return;
  label.textContent = `${done} / ${rows.length} bài đạt ngưỡng`;
  percent.textContent = `${pct}%`;
  bar.style.width = `${pct}%`;
  meter?.setAttribute('aria-valuenow', String(pct));
  const dueRecallTotal = listDueFoundationRecallItems(state.foundationProgress, all).length;
  hint.textContent = rows.length
    ? `${done ? `${done} bài đạt ngưỡng nhận biết/hiểu dựa trên câu hỏi độc lập.` : 'Chỉ tính bằng chứng nhận biết/hiểu từ câu hỏi độc lập.'} ${dueRecallTotal} câu ôn tập cách quãng đang đến hạn; vận dụng/sản sinh được tự đánh giá riêng.`
    : 'Chưa có bài học được phát hành ở cấp độ này.';
  if (outcomeDashboard) outcomeDashboard.innerHTML = renderFoundationOutcomeDashboard(selected, all);
  const levelName = selected === 'ALL' ? 'tất cả cấp độ' : selected;
  note.textContent =
    selected === 'ALL'
      ? 'Bạn đang xem toàn bộ bài học hiện có.'
      : `Bạn đang bắt đầu từ ${levelName}. Các cấp độ thấp hơn chỉ được ẩn khỏi lộ trình, không bị xóa và có thể mở lại bằng cách đổi lựa chọn. ${
          rows.length ? '' : `Nội dung ${levelName} trở lên chưa được phát hành đầy đủ; bạn vẫn có thể dùng từ điển và các thư viện luyện tập hiện có.`
        }`;
  list.innerHTML = rows.length
    ? rows
        .map((lesson, index) => {
          const evidence = summarizeFoundationLesson(state.foundationProgress, lesson.id);
          const application = summarizeFoundationApplication(state.foundationProgress, lesson.id);
          const readingResource = (state.foundationReadingPassages || []).find(item => item.lessonId === lesson.id);
          const extendedReadingResource = (state.foundationReadingExtendedPassages || []).find(item => item.lessonId === lesson.id);
          const extendedReadingProgressId = extendedReadingResource ? `${lesson.id}::reading2` : '';
          const extendedReading = extendedReadingResource
            ? summarizeFoundationReading(state.foundationReadingProgress, extendedReadingProgressId, {
                minimumUniqueQuestions: extendedReadingResource.minimumUniqueQuestions || 3,
                practiceAccuracyThreshold: extendedReadingResource.practiceAccuracyThreshold || 0.67
              })
            : null;
          const listeningResource = (state.foundationListeningClips || []).find(item => item.lessonId === lesson.id && !item.supplementary);
          const extendedListeningResource = (state.foundationListeningClips || []).find(
            item => item.lessonId === lesson.id && item.supplementary && item.evidenceScope === 'listening2'
          );
          const extendedListening = summarizeFoundationListening(
            state.foundationListeningProgress,
            extendedListeningResource ? `${lesson.id}::listening2` : '',
            {
              minimumUniqueQuestions: extendedListeningResource?.minimumUniqueQuestions || 3,
              practiceAccuracyThreshold: extendedListeningResource?.practiceAccuracyThreshold || 0.67
            }
          );
          const reading = summarizeFoundationReading(state.foundationReadingProgress, lesson.id, {
            minimumUniqueQuestions: readingResource?.minimumUniqueQuestions || 2,
            practiceAccuracyThreshold: readingResource?.practiceAccuracyThreshold || 0.8
          });
          const listening = summarizeFoundationListening(state.foundationListeningProgress, lesson.id, {
            minimumUniqueQuestions: listeningResource?.minimumUniqueQuestions || 2,
            practiceAccuracyThreshold: listeningResource?.practiceAccuracyThreshold || 0.8
          });
          const readingTarget = readingResource?.questions?.length || 2;
          const listeningTarget = listeningResource?.questions?.length || 2;
          const recognitionStatus =
            evidence.status === 'practice_threshold_met'
              ? `Nhận biết: đạt · ${evidence.accuracyPercent}%`
              : evidence.uniqueQuestions
                ? `Nhận biết: ${evidence.uniqueQuestions}/3 câu`
                : 'Nhận biết: chưa có bằng chứng';
          const applicationStatus = application.uniqueTasks
            ? `Vận dụng: ${application.accuracyPercent}% đúng gần nhất`
            : 'Vận dụng: chưa thực hiện';
          const readingBaseStatus = reading.uniqueQuestions ? `${reading.uniqueQuestions}/${readingTarget} câu · ${reading.accuracyPercent}%` : 'chưa thực hiện';
          const readingExtendedStatus = extendedReading
            ? `Mở rộng · chờ duyệt ${extendedReading.uniqueQuestions}/${extendedReadingResource.questions.length} câu${
                extendedReading.accuracyPercent === null ? '' : ` · ${extendedReading.accuracyPercent}%`
              }`
            : '';
          const readingStatus = `Đọc hiểu: ${readingBaseStatus}${readingExtendedStatus ? ` · ${readingExtendedStatus}` : ''}`;
          const listeningBaseStatus = listening.uniqueQuestions
            ? `${listening.uniqueQuestions}/${listeningTarget} câu · ${listening.accuracyPercent}%`
            : 'chưa thực hiện';
          const listeningExtendedStatus = extendedListeningResource
            ? `Mở rộng · chờ duyệt ${extendedListening.uniqueQuestions}/${extendedListeningResource.questions.length} câu${
                extendedListening.accuracyPercent === null ? '' : ` · ${extendedListening.accuracyPercent}%`
              }`
            : '';
          const listeningStatus = `Nghe hiểu: ${listeningBaseStatus}${listeningExtendedStatus ? ` · ${listeningExtendedStatus}` : ''}`;
          const productionTasks = foundationProductionTasks(lesson);
          const completedProductionTasks = productionTasks.filter(task =>
            Number.isFinite(Number(state.foundationProgress[lesson.id]?.productionEvidence?.[task.id]?.latestScore))
          ).length;
          const productionStatus = productionTasks.length
            ? `Tự tạo câu: ${completedProductionTasks}/${productionTasks.length} nhiệm vụ có tự đánh giá`
            : 'Tự tạo câu: chưa có nhiệm vụ';
          const recallDue = listDueFoundationRecallItems(state.foundationProgress, [lesson]).length;
          const recallStatus = recallDue ? `Ôn lại: ${recallDue} câu đến hạn` : 'Ôn lại: theo lịch';
          return `<article class="learning-card foundation-card"><div class="learning-card-top"><span class="learning-category">Bài ${String(
            index + 1
          ).padStart(2, '0')}</span><span class="learning-level">${escapeHtml(lesson.level)}</span></div><h3>${escapeHtml(lesson.title)}</h3><p>${escapeHtml(
            lesson.objective
          )}</p><div class="foundation-card-evidence"><span>${recognitionStatus}</span><span>${applicationStatus}</span><span>${readingStatus}</span><span>${listeningStatus}</span><span>${productionStatus}</span><span>${recallStatus}</span></div><div class="learning-card-footer foundation-card-footer"><small>${
            evidence.uniqueQuestions
          } câu nhận biết độc lập</small><button type="button" class="secondary-button" data-foundation-open="${escapeHtml(lesson.id)}">${
            evidence.uniqueQuestions ? 'Tiếp tục ôn' : 'Bắt đầu học'
          } →</button></div></article>`;
        })
        .join('')
    : `<article class="learning-card foundation-card foundation-empty"><div class="learning-card-top"><span class="learning-category">${escapeHtml(
        selected
      )}</span><span class="learning-level">Đang xây dựng</span></div><h3>Chặng ${escapeHtml(
        selected
      )} chưa được phát hành</h3><p>Không tự động đưa bạn quay về Pre-A1/A1. Bạn vẫn có thể tiếp tục với từ điển, Ngữ pháp, Đọc hiểu, Nghe và Thi thử hiện có.</p><div class="learning-card-footer"><small>Nội dung sẽ được bổ sung theo lộ trình.</small><button type="button" class="secondary-button" data-go="dictionary">Mở từ điển →</button></div></article>`;
}

export function renderFoundationOutcomeDashboard(selected, lessons) {
  const stageOrder = { 'PRE-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const hostLevels = selected === 'ALL' ? Object.keys(stageOrder) : Object.keys(stageOrder).filter(level => stageOrder[level] >= (stageOrder[selected] ?? 0));
  const outcomes = summarizeFoundationOutcomeProgress(state.foundationProgress, lessons, state.foundationOutcomeRegistry || {}, Date.now());
  const groups = [
    { objectiveId: 'foundation-pre-a1-a1', title: 'Pre-A1 / A1', levels: ['PRE-A1', 'A1'] },
    { objectiveId: 'foundation-a2', title: 'A2', levels: ['A2'] }
  ].filter(group => group.levels.some(level => hostLevels.includes(level)));
  const cards = groups
    .map(group => {
      const rows = outcomes.filter(row => row.objectiveId === group.objectiveId);
      const names = { recognition: 'Nhận biết', production: 'Tự tạo câu · tự đánh giá', retention: 'Ghi nhớ cách quãng' };
      return `<section class="foundation-outcome-group"><h4>${group.title}</h4><div class="foundation-outcome-metrics">${rows
        .map(
          row =>
            `<article class="foundation-outcome-metric"><strong>${names[row.kind] || row.title}</strong><span>${row.uniqueItems}/${
              row.minimumUniqueItems
            } mục độc lập</span><span>${row.accuracyPercent === null ? 'Chưa có kết quả' : `${row.accuracyPercent}%`}</span><small>${
              row.kind === 'production'
                ? 'Tự báo cáo của người học'
                : row.kind === 'retention'
                  ? 'Chỉ tính câu đã ôn sau thời điểm đến hạn'
                  : 'Kết quả mới nhất theo ID câu hỏi'
            }</small></article>`
        )
        .join('')}</div></section>`;
    })
    .join('');
  const due = listDueFoundationRecallItems(state.foundationProgress, lessons).length;
  const showA2Portfolio = groups.some(group => group.objectiveId === 'foundation-a2');
  const a2Portfolio = showA2Portfolio ? renderFoundationProductionPortfolio(lessons.filter(lesson => lesson.level === 'A2')) : '';
  return `<section class="foundation-outcome-dashboard-inner"><div class="foundation-outcome-heading"><div><h3>Bằng chứng kết quả học tập</h3><p>Ba loại bằng chứng được theo dõi riêng; số lượng bài có sẵn không đồng nghĩa với mastery.</p></div><span class="foundation-outcome-due">${due} câu ôn đến hạn</span></div>${cards}${a2Portfolio}<p class="placement-disclaimer">Ngưỡng tham khảo: tối thiểu 10 mục độc lập và 80%. Tự đánh giá sản sinh không phải chấm điểm ngôn ngữ độc lập; ôn tập cách quãng không phải bảo đảm ghi nhớ lâu dài hoặc chứng nhận CEFR.</p></section>`;
}

export function exportFoundationProductionPortfolio() {
  const lessons = (state.foundationLessons || []).filter(lesson => lesson.level === 'A2');
  const summary = summarizeFoundationProductionPortfolio(state.foundationProgress, lessons, { level: 'A2' });
  if (!summary.startedTasks) {
    toast('Chưa có bài viết A2 nào được lưu để xuất.', 'error');
    return;
  }
  const markdown = buildFoundationProductionPortfolioMarkdown(state.foundationProgress, lessons, Date.now());
  const now = new Date();
  const stamp = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  downloadFile(`toeic-foundation-a2-writing-portfolio-${stamp}.md`, markdown, 'text/markdown;charset=utf-8');
  toast(`Đã xuất nhật ký ${summary.startedTasks} bài viết A2. Tệp chỉ chứa dữ liệu bạn đã lưu trên thiết bị.`);
}

export function renderFoundationProductionPortfolio(lessons) {
  const summary = summarizeFoundationProductionPortfolio(state.foundationProgress, lessons, { level: 'A2' });
  const recordRows = summary.records
    .map(item => {
      const ratingRows = item.rubric
        .map(
          (label, index) =>
            `<li><span>${escapeHtml(label)}</span><strong>${
              item.latestRatings[index] === true ? 'Đã xác nhận' : item.latestRatings[index] === false ? 'Cần rà lại' : 'Chưa có dữ liệu'
            }</strong></li>`
        )
        .join('');
      const trendLabel =
        item.trend === 'not_revised'
          ? 'Chưa viết lại'
          : item.trend === 'self_report_up'
            ? 'Tự đánh giá tăng'
            : item.trend === 'self_report_down'
              ? 'Tự đánh giá giảm'
              : 'Tự đánh giá không đổi';
      return `<details class="foundation-portfolio-row"><summary><span><strong>${escapeHtml(item.title)}</strong><small>${item.attemptCount} lượt tự đánh giá · ${item.revisionCount} lần viết lại</small></span><span class="foundation-portfolio-scores"><strong>${item.initialScore}/3 <i>→</i> ${item.latestScore}/3</strong><small>${trendLabel}</small></span></summary><div class="foundation-portfolio-row-detail"><ul>${ratingRows}</ul><button type="button" class="text-button" data-foundation-open="${escapeHtml(
        item.lessonId
      )}">Mở bài học để tiếp tục →</button></div></details>`;
    })
    .join('');
  const compareCount = summary.selfReportedImproved + summary.selfReportedUnchanged + summary.selfReportedReduced;
  return `<details class="foundation-production-portfolio"><summary><span><strong>Nhật ký viết A2</strong><small>${summary.startedTasks}/${summary.totalTasks} bài có dữ liệu · ${summary.revisedTasks} bài đã viết lại</small></span><span class="foundation-portfolio-toggle">Xem tổng kết</span></summary><div class="foundation-portfolio-content"><div class="foundation-portfolio-export"><div><strong>Xuất bài viết đã lưu</strong><small>Tải về Markdown gồm tình huống, câu trả lời ban đầu, các lần viết lại và phần tự đánh giá.</small></div><button type="button" class="secondary-button" data-foundation-production-export ${
    summary.startedTasks ? '' : 'disabled'
  }>Xuất nhật ký (.md)</button></div><div class="foundation-portfolio-metrics"><article><small>Bài đã bắt đầu</small><strong>${
    summary.startedTasks
  }/${summary.totalTasks}</strong></article><article><small>Bài đã viết lại</small><strong>${summary.revisedTasks}</strong></article><article><small>Tổng lượt tự đánh giá</small><strong>${
    summary.totalAttempts
  }</strong></article></div><section class="foundation-portfolio-trend"><h4>Thay đổi tự đánh giá sau khi viết lại</h4><div class="foundation-portfolio-trend-counts"><span>${
    summary.selfReportedImproved
  } tăng</span><span>${summary.selfReportedUnchanged} không đổi</span><span>${summary.selfReportedReduced} giảm</span></div><p>${
    compareCount
      ? `Đối chiếu ${compareCount} bài có ít nhất một lần viết lại. So sánh chỉ thực hiện trong từng bài theo bộ tiêu chí riêng của bài đó; đây là tự đánh giá, không phải chấm điểm ngôn ngữ độc lập.`
      : 'Khi bạn viết lại và tự đánh giá, ứng dụng sẽ đối chiếu từng bài với bộ tiêu chí riêng của bài đó.'
  }</p></section><section class="foundation-portfolio-records"><h4>Chi tiết theo bài học</h4>${
    recordRows || '<p class="foundation-portfolio-empty">Chưa có bài viết A2 được lưu. Hãy mở một bài A2 và hoàn thành phần Tự tạo câu để bắt đầu nhật ký.</p>'
  }</section><p class="foundation-portfolio-disclaimer">Dữ liệu đọc từ tiến độ hiện có trên thiết bị. Điểm là tự đánh giá của người học trên thang 0–3; ứng dụng không tự chấm ngữ pháp, không suy ra năng lực CEFR và không gửi bài viết ra ngoài thiết bị.</p></div></details>`;
}

export function renderAlphabetSoundLab() {
  const items = state.alphabetSoundItems || [];
  const summary = summarizeAlphabetSoundProgress(state.alphabetSoundProgress, items.length);
  const cards = items
    .map(item => {
      const saved = state.alphabetSoundProgress?.letters?.[item.id] || {};
      const nameCount = Math.max(0, Number(saved.letterName?.count) || 0);
      const wordCount = Math.max(0, Number(saved.exampleWord?.count) || 0);
      return `<article class="alphabet-sound-card" data-alphabet-card="${escapeHtml(item.id)}"><div class="alphabet-sound-card-head"><strong>${escapeHtml(
        item.letter
      )} <span>${escapeHtml(item.lowercase)}</span></strong><span class="alphabet-sound-letter-tag">${escapeHtml(
        item.letterNameIpa
      )}</span></div><div class="alphabet-sound-example"><strong>${escapeHtml(item.exampleWord)}</strong><span>${escapeHtml(
        item.exampleIpa
      )} · ${escapeHtml(item.exampleMeaning)}</span></div><div class="alphabet-sound-focus"><span>Âm tiêu biểu</span><strong>${escapeHtml(
        item.focusSound
      )}</strong><small>${escapeHtml(item.note)}</small></div><div class="alphabet-sound-actions"><button type="button" class="secondary-button" data-alphabet-play="${escapeHtml(
        item.id
      )}" data-alphabet-kind="letterName" aria-label="Nghe tên chữ ${escapeHtml(item.letter)}">${
        nameCount ? 'Nghe lại tên chữ' : 'Nghe tên chữ'
      }</button><button type="button" class="secondary-button" data-alphabet-play="${escapeHtml(
        item.id
      )}" data-alphabet-kind="exampleWord" aria-label="Nghe từ ví dụ ${escapeHtml(item.exampleWord)}">${
        wordCount ? 'Nghe lại từ mẫu' : 'Nghe từ mẫu'
      }</button></div><small class="alphabet-sound-status">Tên chữ: ${nameCount} lượt · Từ mẫu: ${wordCount} lượt</small></article>`;
    })
    .join('');
  return `<section class="detail-section alphabet-sound-lab" data-alphabet-sound-lab><div class="alphabet-sound-lab-heading"><div><h4>PHÒNG LUYỆN TÊN CHỮ VÀ ÂM ĐẦU</h4><p>Luyện đủ 26 chữ A–Z. Nghe tên chữ cái riêng, sau đó nghe từ mẫu để nhận biết một âm thường gặp.</p></div><div class="alphabet-sound-progress" data-alphabet-summary>${summary.practicedLetters}/${summary.expectedLetters} chữ đã luyện · ${summary.completedPairs}/${summary.expectedLetters} cặp đã chọn nghe đủ</div></div><div class="alphabet-sound-grid">${cards}</div><p class="alphabet-sound-disclaimer">Âm hiển thị là ví dụ nhập môn, không phải quy tắc phát âm đầy đủ. Một chữ có thể biểu thị nhiều âm tùy từ. Giọng đọc dùng TTS của thiết bị; số lượt chỉ ghi nhận thao tác phát, không đánh giá độ chính xác phát âm.</p></section>`;
}

export function playAlphabetSound(button) {
  const id = String(button.dataset.alphabetPlay || '').toUpperCase();
  const kind = button.dataset.alphabetKind;
  const item = state.alphabetSoundItems.find(entry => entry.id === id);
  if (!item || !['letterName', 'exampleWord'].includes(kind)) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    toast('Thiết bị chưa hỗ trợ đọc phát âm.', 'error');
    return;
  }
  void speakText(kind === 'letterName' ? item.letter : item.exampleWord, null, '', state.settings.tts?.defaultGender || 'female');
  state.alphabetSoundProgress = recordAlphabetSoundPractice(state.alphabetSoundProgress, id, kind, Date.now());
  try {
    localStorage.setItem('toeic:alphabet-sound-progress:v1', JSON.stringify(state.alphabetSoundProgress));
  } catch (error) {
    console.warn('Không lưu được tiến độ luyện bảng chữ cái:', error);
  }
  const card = button.closest('[data-alphabet-card]');
  const saved = state.alphabetSoundProgress.letters[id] || {};
  const nameCount = Number(saved.letterName?.count) || 0;
  const wordCount = Number(saved.exampleWord?.count) || 0;
  const status = card?.querySelector('.alphabet-sound-status');
  if (status) status.textContent = `Tên chữ: ${nameCount} lượt · Từ mẫu: ${wordCount} lượt`;
  const nameButton = card?.querySelector('[data-alphabet-kind="letterName"]');
  const wordButton = card?.querySelector('[data-alphabet-kind="exampleWord"]');
  if (nameButton) nameButton.textContent = nameCount ? 'Nghe lại tên chữ' : 'Nghe tên chữ';
  if (wordButton) wordButton.textContent = wordCount ? 'Nghe lại từ mẫu' : 'Nghe từ mẫu';
  const summary = summarizeAlphabetSoundProgress(state.alphabetSoundProgress, state.alphabetSoundItems.length);
  const summaryNode = $('[data-alphabet-summary]', button.closest('[data-alphabet-sound-lab]'));
  if (summaryNode) summaryNode.textContent = `${summary.practicedLetters}/${summary.expectedLetters} chữ đã luyện · ${summary.completedPairs}/${summary.expectedLetters} cặp đã chọn nghe đủ`;
}

export function saveFoundationAssessmentDrafts() {
  try {
    localStorage.setItem(ASSESSMENT_DRAFT_STORAGE_KEY, JSON.stringify(state.foundationAssessmentDrafts || {}));
  } catch (error) {
    console.warn('Không lưu được lựa chọn Foundation tạm:', error);
    toast('Không thể lưu lựa chọn tạm trên thiết bị này.', 'error');
  }
}

export function foundationDraftKey(kind, lessonId, scopeId = '') {
  return `${kind}::${lessonId}${scopeId ? `::${scopeId}` : ''}`;
}

export function foundationDraftToolbar(kind, lessonId, questions, scopeId = '') {
  const key = foundationDraftKey(kind, lessonId, scopeId);
  const answers = state.foundationAssessmentDrafts[key]?.answers || {};
  const count = (questions || []).filter(q => Number.isInteger(answers[q.id])).length;
  if (!count) return '';
  const complete = count === (questions || []).length;
  return `<div class="assessment-draft-toolbar"><span>Đã chọn tạm ${count}/${questions.length} câu · kết quả chưa được chấm</span>${
    complete
      ? `<button type="button" class="secondary-button" data-foundation-batch-result="${kind}" data-lesson-id="${escapeHtml(
          lessonId
        )}" data-foundation-scope="${escapeHtml(scopeId)}">Xem bảng hoàn thành</button>`
      : ''
  }</div>`;
}

export function showFoundationAssessmentResult(kind, lessonId, questions, scopeId = '') {
  const key = foundationDraftKey(kind, lessonId, scopeId);
  const draft = state.foundationAssessmentDrafts[key]?.answers || {};
  const answered = (questions || []).filter(q => Number.isInteger(draft[q.id]));
  if (!answered.length || answered.length !== (questions || []).length) return false;
  const correct = answered.filter(q => draft[q.id] === Number(q.answerIndex)).length;
  state.pendingFoundationAssessment = { kind, lessonId, questions, key, scopeId };
  showAssessmentResultModal({
    eyebrow: `FOUNDATION · ${kind.toUpperCase()}`,
    title: 'Bạn đã hoàn thành phần luyện tập',
    correct,
    incorrect: answered.length - correct,
    total: answered.length,
    description: 'Bạn đã trả lời hết câu hỏi trong phần này. Hãy xác nhận để lưu kết quả và mở phần giải thích.'
  });
  return true;
}

export function stageFoundationAssessment(kind, lessonId, questionId, choiceIndex, questions, scopeId = '') {
  if (!Array.isArray(questions) || !questions.length) return;
  const question = questions.find(q => q.id === questionId);
  if (!question || !Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= question.choices.length) return;
  const key = foundationDraftKey(kind, lessonId, scopeId);
  const entry = state.foundationAssessmentDrafts[key] || { answers: {}, startedAt: Date.now() };
  entry.answers = entry.answers || {};
  entry.answers[questionId] = choiceIndex;
  entry.answeredAt = entry.answeredAt || {};
  entry.answeredAt[questionId] = Date.now();
  state.foundationAssessmentDrafts[key] = entry;
  saveFoundationAssessmentDrafts();
  openFoundationLesson(lessonId);
  showFoundationAssessmentResult(kind, lessonId, questions, scopeId);
}

export function confirmFoundationAssessmentResult() {
  const pending = state.pendingFoundationAssessment;
  if (!pending) return;
  const { kind, lessonId, questions, key, scopeId = '' } = pending;
  const draft = state.foundationAssessmentDrafts[key]?.answers || {};
  if (!questions.every(q => Number.isInteger(draft[q.id]))) {
    toast('Chưa hoàn thành tất cả câu hỏi.', 'error');
    return;
  }
  const isListening = kind === 'foundation-listening';
  const isReading = kind === 'foundation-reading';
  const isFoundation = kind === 'foundation-recognition' || kind === 'foundation-application';
  if (!isListening && !isReading && !isFoundation) throw new Error(`Foundation assessment type không hợp lệ: ${kind}`);
  const progressKey = isListening ? 'foundationListeningProgress' : isReading ? 'foundationReadingProgress' : 'foundationProgress';
  const storageKey = isListening ? 'toeic:foundation-listening-progress:v1' : isReading ? 'toeic:foundation-reading-progress:v1' : 'toeic:foundation-progress:v1';
  const progressId = scopeId ? `${lessonId}::${scopeId}` : lessonId;
  let nextProgress = state[progressKey];
  for (const q of questions) {
    const correct = draft[q.id] === Number(q.answerIndex);
    const at = Number(state.foundationAssessmentDrafts[key]?.answeredAt?.[q.id]) || Date.now();
    if (kind === 'foundation-recognition') nextProgress = recordFoundationAttempt(nextProgress, lessonId, q.id, correct, at);
    else if (kind === 'foundation-application') nextProgress = recordFoundationApplicationAttempt(nextProgress, lessonId, q.id, correct, at);
    else if (isReading) nextProgress = recordFoundationReadingAttempt(nextProgress, progressId, q.id, correct, at);
    else nextProgress = recordFoundationListeningAttempt(nextProgress, progressId, q.id, correct, at);
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(nextProgress));
  } catch (error) {
    console.warn('Không thể lưu kết quả Foundation:', error);
    throw new Error('Không thể lưu kết quả Foundation trên thiết bị. Lựa chọn tạm vẫn được giữ; hãy thử xác nhận lại.');
  }
  state[progressKey] = nextProgress;
  uiRefs.handlers.recordRobotAnswerBatch?.(questions.map(q => ({ correct: draft[q.id] === Number(q.answerIndex) })));
  delete state.foundationAssessmentDrafts[key];
  saveFoundationAssessmentDrafts();
  state.pendingFoundationAssessment = null;
  closeAssessmentResultModal();
  openFoundationLesson(lessonId);
  renderFoundationPath();
  toast('Đã lưu kết quả Foundation và mở phần xem lại.');
}

export function renderFoundationProductionSection(lesson, application, saved, legacySaved = null, taskOverride = null, taskIndex = 0) {
  if (!application) return '';
  const task = taskOverride || lesson.productionTask || null;
  const taskId = task?.id || application.id;
  const minimumWords = Math.max(3, Number(task?.minimumWords) || 3);
  const fieldKey = foundationProductionFieldKey(lesson.id, taskId);
  const responseId = `${fieldKey}-response`;
  const revisionResponseId = `${fieldKey}-revision-response`;
  const rubric =
    Array.isArray(task?.rubric) && task.rubric.length === 3
      ? task.rubric
      : ['Tôi giải thích được vì sao cấu trúc phù hợp với ý định', 'Tôi chỉ ra được vì sao cách diễn đạt khác không phù hợp', 'Tôi tự tạo được câu mới phù hợp tình huống'];
  const requirements = (task?.requirements || []).map(item => `<li>${escapeHtml(item)}</li>`).join('');
  const contextHtml = task
    ? `<div class="foundation-production-context"><div><strong>Bối cảnh</strong><p>${escapeHtml(task.scenario)}</p></div><div><strong>Nhiệm vụ</strong><p>${escapeHtml(
        task.instruction
      )}</p></div>${requirements ? `<div><strong>Yêu cầu cần có</strong><ul>${requirements}</ul></div>` : ''}${
        task.sentenceFrame ? `<div class="foundation-production-frame"><strong>Khung gợi ý</strong><p>${escapeHtml(task.sentenceFrame)}</p></div>` : ''
      }${
        task.modelAnswer
          ? `<details class="foundation-production-model"><summary>Gợi ý tham khảo (chỉ mở sau khi bạn tự viết)</summary><p>${escapeHtml(
              task.modelAnswer
            )}</p><small>${escapeHtml(task.modelAnswerNote || 'Đây là ví dụ tham khảo, không phải đáp án duy nhất.')}</small></details>`
          : ''
      }</div>`
    : '';
  const initialResponse = String(saved?.initialResponse || saved?.attempts?.[0]?.response || saved?.latestResponse || '');
  const latestResponse = String(saved?.latestResponse || initialResponse);
  const initialAttempt = (saved?.attempts || []).find(item => item?.response === initialResponse) || saved?.attempts?.[0] || null;
  const initialRatings = Array.isArray(initialAttempt?.ratings) && initialAttempt.ratings.length === 3 ? initialAttempt.ratings : saved?.latestRatings || [];
  const count = initialResponse.trim().split(/\s+/).filter(Boolean).length;
  const latestCount = latestResponse.trim().split(/\s+/).filter(Boolean).length;
  const legacyNotice =
    taskIndex === 0 && task && legacySaved && !saved
      ? '<p class="placement-disclaimer">Bài tự tạo từ phiên bản trước vẫn được giữ trong dữ liệu học tập trên thiết bị. Bài tập theo tình huống A2 này có mã ghi nhận riêng nên cần thực hiện lại để được tính vào bằng chứng mới.</p>'
      : '';
  const rubricHtml = rubric
    .map(
      (label, index) =>
        `<div class="foundation-production-rubric-row"><strong>${index + 1}. ${escapeHtml(
          label
        )}</strong><label><input type="radio" name="${fieldKey}-self-${index}" value="yes" ${
          initialRatings?.[index] === true ? 'checked' : ''
        }> Có</label><label><input type="radio" name="${fieldKey}-self-${index}" value="no" ${
          initialRatings?.[index] === false ? 'checked' : ''
        }> Chưa chắc</label></div>`
    )
    .join('');
  const revisionChecklist = Array.isArray(task?.revisionChecklist) && task.revisionChecklist.length === 3 ? task.revisionChecklist : [];
  const revisionChecksHtml = revisionChecklist
    .map(
      (label, index) =>
        `<label class="foundation-revision-check"><input type="checkbox" data-foundation-revision-check value="${index}" ${
          saved?.latestRevisionChecks?.[index] === true ? 'checked' : ''
        }><span><strong>${escapeHtml(label)}</strong><small>Đã tự đối chiếu yêu cầu này</small></span></label>`
    )
    .join('');
  const revisionRubricHtml = rubric
    .map(
      (label, index) =>
        `<div class="foundation-production-rubric-row"><strong>${index + 1}. ${escapeHtml(
          label
        )}</strong><label><input type="radio" name="${fieldKey}-revision-${index}" value="yes" ${
          saved?.latestRatings?.[index] === true ? 'checked' : ''
        }> Có</label><label><input type="radio" name="${fieldKey}-revision-${index}" value="no" ${
          saved?.latestRatings?.[index] === false ? 'checked' : ''
        }> Chưa chắc</label></div>`
    )
    .join('');
  const previousRevisionSource = saved?.lastRevisionSource || saved?.initialResponse || saved?.latestResponse || '';
  const revisionHtml =
    saved && revisionChecklist.length
      ? `<details class="foundation-revision-workspace" open><summary>Rà soát và viết lại <span>${
          Number(saved.revisionCount) || 0
        } lượt sửa</span></summary><div class="foundation-revision-body"><div class="foundation-revision-previous"><strong>Bản trước để đối chiếu</strong><p>${escapeHtml(
          previousRevisionSource
        )}</p></div><div class="foundation-revision-checklist"><strong>Tự rà soát từng yêu cầu</strong>${revisionChecksHtml}</div><div class="foundation-revision-hint"><strong>Gợi ý sửa theo chủ điểm</strong><p>${escapeHtml(
          task.revisionHint || 'Đối chiếu từng yêu cầu với câu trả lời rồi viết lại cho rõ nghĩa.'
        )}</p></div><label class="foundation-production-label" for="${revisionResponseId}">Bản viết lại của bạn</label><textarea id="${revisionResponseId}" class="foundation-production-textarea" maxlength="500" rows="4" data-foundation-revision-text placeholder="Rewrite your response here...">${escapeHtml(
          latestResponse
        )}</textarea><p class="foundation-production-word-count" data-foundation-revision-count>${latestCount}/${minimumWords} từ tối thiểu${
          latestCount >= minimumWords ? ' · Đủ độ dài' : ''
        }</p><div class="foundation-production-rubric"><strong class="foundation-production-rubric-title">Tự đánh giá bản viết lại</strong>${revisionRubricHtml}</div><button type="button" class="primary-button" data-foundation-production-revision-save data-foundation-id="${escapeHtml(
          lesson.id
        )}" data-foundation-task-id="${escapeHtml(
          taskId
        )}">Lưu bản viết lại</button><p class="placement-disclaimer">Mỗi lần sửa được lưu thành một lượt riêng, gồm bản dựa trên, bản viết lại và tự đánh giá. Ứng dụng không tự chấm đúng/sai về ngôn ngữ.</p></div></details>`
      : '';
  const heading = taskIndex === 0 ? 'TỰ TẠO CÂU / SẢN SINH NGÔN NGỮ' : 'THỬ THÁCH VIẾT MỞ RỘNG';
  const title = task?.title ? `<h5 class="foundation-production-task-title">${escapeHtml(task.title)}</h5>` : '';
  return `<section class="detail-section foundation-production ${
    taskIndex > 0 ? 'foundation-production-extended' : ''
  }" data-foundation-production="${escapeHtml(taskId)}" data-minimum-words="${minimumWords}"><h4>${heading}</h4>${title}${legacyNotice}<p>${
    taskIndex === 0
      ? 'Viết câu trả lời theo tình huống và tự kiểm tra ba tiêu chí.'
      : 'Bài viết mở rộng giúp bạn kết hợp nhiều câu và vận dụng cấu trúc vào tình huống gần thực tế hơn.'
  } ${
    saved ? 'Bản đầu tiên được giữ riêng để đối chiếu; dùng khu vực viết lại bên dưới để lưu phiên bản mới. ' : ''
  }Ứng dụng không tự chấm ngữ pháp; câu trả lời và tự đánh giá chỉ được lưu trên thiết bị này.</p>${contextHtml}<label class="foundation-production-label" for="${responseId}">${
    saved ? 'Bản trả lời đầu tiên' : 'Câu trả lời tiếng Anh của bạn'
  }</label><textarea id="${responseId}" class="foundation-production-textarea" maxlength="500" rows="4" data-foundation-production-text placeholder="Write your own response in English...">${escapeHtml(
    initialResponse
  )}</textarea><p class="foundation-production-word-count" data-foundation-production-count>${count}/${minimumWords} từ tối thiểu${
    count >= minimumWords ? ' · Đủ độ dài' : ''
  }</p><div class="foundation-production-rubric"><strong class="foundation-production-rubric-title">Tự kiểm tra trước khi lưu</strong>${rubricHtml}</div><button type="button" class="secondary-button" data-foundation-production-save data-foundation-id="${escapeHtml(
    lesson.id
  )}" data-foundation-task-id="${escapeHtml(
    taskId
  )}">Lưu câu và tự đánh giá</button><p class="placement-disclaimer" data-foundation-production-summary>${
    saved
      ? `Lần gần nhất: ${saved.latestScore}/3 tiêu chí · ${saved.latestWordCount} từ · ${saved.attempts?.length || 1} lượt · ${
          Number(saved.revisionCount) || 0
        } lần viết lại. Đây là tự đánh giá, không phải kết quả chấm tự động.`
      : `Tối thiểu ${minimumWords} từ. Hệ thống giữ câu mới nhất và lịch sử tự đánh giá; không gửi câu trả lời lên máy chủ.`
  }</p>${revisionHtml}</section>`;
}

export function renderFoundationReadingPanel(passage, lessonId, scopeId = '') {
  if (!passage) return '';
  const progressId = scopeId ? `${lessonId}::${scopeId}` : lessonId;
  const draftKey = foundationDraftKey('foundation-reading', lessonId, scopeId);
  const summary = summarizeFoundationReading(state.foundationReadingProgress, progressId, {
    minimumUniqueQuestions: passage?.minimumUniqueQuestions || 2,
    practiceAccuracyThreshold: passage?.practiceAccuracyThreshold || 0.8
  });
  const heading = scopeId ? 'ĐỌC HIỂU MỞ RỘNG · BÀI ĐỌC A2' : `ĐỌC HIỂU · ${passage.level === 'A2' ? 'ĐOẠN VĂN NỀN TẢNG' : 'ĐOẠN NGẮN'}`;
  const questions = (passage.questions || [])
    .map((q, i) => {
      const saved = state.foundationReadingProgress[progressId]?.evidence?.[q.id];
      const hasDraft = Number.isInteger(state.foundationAssessmentDrafts[draftKey]?.answers?.[q.id]);
      return `<section class="foundation-question" data-foundation-reading-question="${escapeHtml(q.id)}"><h3>Câu đọc hiểu ${i + 1}/${
        passage.questions.length
      }</h3><p>${escapeHtml(q.prompt)}</p><div class="foundation-choices">${q.choices
        .map(
          (choice, j) =>
            `<button type="button" class="foundation-choice ${
              state.foundationAssessmentDrafts[draftKey]?.answers?.[q.id] === j ? 'is-selected' : ''
            }" data-foundation-reading-answer="${j}" data-foundation-reading-lesson="${escapeHtml(
              lessonId
            )}" data-foundation-reading-scope="${escapeHtml(scopeId)}" data-foundation-reading-question-id="${escapeHtml(
              q.id
            )}">${String.fromCharCode(65 + j)}. ${escapeHtml(choice)}</button>`
        )
        .join('')}</div>${foundationDraftToolbar('foundation-reading', lessonId, passage.questions, scopeId)}<p class="foundation-feedback" data-foundation-reading-feedback ${
        saved && !hasDraft ? '' : 'hidden'
      }>${saved && !hasDraft ? `${saved.latestCorrect ? 'Đúng ở lượt gần nhất.' : 'Cần đọc lại và ôn tập.'} · ${saved.attempts?.length || 1} lượt.` : ''}</p></section>`;
    })
    .join('');
  return `<section class="detail-section foundation-reading" data-foundation-reading="${escapeHtml(
    passage.id
  )}"><h4>${heading}</h4><p class="placement-disclaimer">Đọc toàn bộ nội dung trước, sau đó trả lời ba câu hỏi. Bạn có thể đọc lại văn bản khi cần.</p><h3>${escapeHtml(
    passage.title
  )}</h3><p class="foundation-reading-format">${escapeHtml(passage.format || 'Bài đọc')} · ${passage.text.trim().split(/\s+/).length} từ</p><div class="foundation-reading-text">${escapeHtml(
    passage.text
  )}</div>${questions}<p class="placement-disclaimer" data-foundation-reading-summary>${summary.uniqueQuestions}/${
    passage.questions.length
  } câu độc lập · ${summary.accuracyPercent === null ? 'Chưa có kết quả' : `${summary.accuracyPercent}% đúng gần nhất`}. Ngưỡng luyện tập: ${
    summary.minimumUniqueQuestions
  } câu độc lập và ${Math.round(summary.threshold * 100)}% đúng. Đây không phải chứng nhận CEFR.</p></section>`;
}

export function renderFoundationListeningPanel(clip, lessonId, scopeId = '') {
  const progressId = scopeId ? `${lessonId}::${scopeId}` : lessonId;
  const draftKey = foundationDraftKey('foundation-listening', lessonId, scopeId);
  const summary = summarizeFoundationListening(state.foundationListeningProgress, progressId, {
    minimumUniqueQuestions: clip?.minimumUniqueQuestions || 2,
    practiceAccuracyThreshold: clip?.practiceAccuracyThreshold || 0.8
  });
  const statusId = `foundationListeningStatus-${String(clip.id).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  const questions = (clip.questions || [])
    .map((q, i) => {
      const saved = state.foundationListeningProgress[progressId]?.evidence?.[q.id];
      const hasDraft = Number.isInteger(state.foundationAssessmentDrafts[draftKey]?.answers?.[q.id]);
      return `<section class="foundation-question" data-foundation-listening-question="${escapeHtml(q.id)}"><h3>Câu nghe hiểu ${i + 1}/${
        clip.questions.length
      }</h3><p>${escapeHtml(q.prompt)}</p><div class="foundation-choices">${q.choices
        .map(
          (choice, j) =>
            `<button type="button" class="foundation-choice ${
              state.foundationAssessmentDrafts[draftKey]?.answers?.[q.id] === j ? 'is-selected' : ''
            }" data-foundation-listening-answer="${j}" data-foundation-listening-lesson="${escapeHtml(
              lessonId
            )}" data-foundation-listening-scope="${escapeHtml(scopeId)}" data-foundation-listening-question-id="${escapeHtml(
              q.id
            )}">${String.fromCharCode(65 + j)}. ${escapeHtml(choice)}</button>`
        )
        .join('')}</div>${foundationDraftToolbar('foundation-listening', lessonId, clip.questions, scopeId)}<p class="foundation-feedback" data-foundation-listening-feedback ${
        saved && !hasDraft ? '' : 'hidden'
      }>${saved && !hasDraft ? `${saved.latestCorrect ? 'Đúng ở lượt gần nhất.' : 'Cần nghe lại và ôn tập.'} · ${saved.attempts?.length || 1} lượt.` : ''}</p></section>`;
    })
    .join('');
  return `<section class="detail-section foundation-listening" data-foundation-listening="${escapeHtml(clip.id)}"><h4>${
    clip.segments?.length ? 'NGHE HIỂU HỘI THOẠI' : 'NGHE HIỂU ĐOẠN NGẮN'
  }${scopeId ? ' · MỞ RỘNG' : ''}</h4>${
    scopeId
      ? '<p class="foundation-reading-review-note">Bài nghe bổ sung đang chờ kiểm duyệt độc lập. Kết quả chỉ dùng để luyện tập riêng, chưa cộng vào kết quả A2 chính thức hoặc kết luận năng lực CEFR.</p>'
      : ''
  }<p class="placement-disclaimer">Nghe bằng voice tiếng Anh trên thiết bị. Hội thoại A2 dùng voice nam/nữ đã cấu hình và nghỉ giữa các lượt theo mục Cấu hình → Giọng đọc. Đây là TTS của trình duyệt, không phải audio thu âm ETS.</p><h3>${escapeHtml(
    clip.title
  )}</h3><div class="foundation-listening-actions"><button type="button" class="secondary-button" data-foundation-listening-play="${escapeHtml(
    clip.id
  )}">▶ ${clip.segments?.length ? 'Phát hội thoại' : 'Phát đoạn nghe'}</button><button type="button" class="text-button" data-foundation-listening-stop>⏹ Dừng</button><button type="button" class="text-button" data-foundation-listening-transcript-toggle>Hiện transcript</button></div><p class="placement-disclaimer" id="${statusId}" aria-live="polite">Sẵn sàng phát · Có thể dừng bất cứ lúc nào.</p><div class="foundation-listening-transcript" data-foundation-listening-transcript hidden><strong>Transcript</strong>${
    clip.segments?.length
      ? `<div class="foundation-listening-transcript-turns">${clip.segments
          .map(segment => `<div><strong>${escapeHtml(segment.speaker)}</strong><p>${escapeHtml(segment.text)}</p></div>`)
          .join('')}</div>`
      : `<p>${escapeHtml(clip.script)}</p>`
  }</div>${questions}<p class="placement-disclaimer" data-foundation-listening-summary>${summary.uniqueQuestions}/${clip.questions.length} câu độc lập · ${
    summary.accuracyPercent === null ? 'Chưa có kết quả' : `${summary.accuracyPercent}% đúng gần nhất`
  }. Ngưỡng luyện tập: ${summary.minimumUniqueQuestions} câu độc lập và ${Math.round(summary.threshold * 100)}% đúng; không phải chứng nhận CEFR.</p></section>`;
}

export function openFoundationLesson(id) {
  const x = state.foundationLessons.find(item => item.id === id);
  if (!x) return;
  state.activeFoundationLesson = id;
  const openExtensionIds = new Set(Array.from($('#modalContent')?.querySelectorAll('details[data-foundation-extension][open]') || []).map(item => item.dataset.foundationExtension));
  const lessonDenominator = x.level === 'A2' ? 13 : 10;
  const examples = (x.examples || []).map(e => `<div class="example-card"><strong>${escapeHtml(e.en)}</strong><span>${escapeHtml(e.vi)}</span></div>`).join('');
  const bank =
    Array.isArray(x.questionBank) && x.questionBank.length
      ? x.questionBank
      : [{ id: `${x.id}::q1`, question: x.question, choices: x.choices, answerIndex: x.answerIndex, rationale: x.rationale }];
  const evidence = summarizeFoundationLesson(state.foundationProgress, id);
  const application = x.applicationTask;
  const applicationSaved = application ? state.foundationProgress[id]?.applicationEvidence?.[application.id] : null;
  const applicationSummary = summarizeFoundationApplication(state.foundationProgress, id);
  const applicationHtml = application
    ? `<section class="detail-section foundation-application" data-foundation-application="${escapeHtml(
        application.id
      )}"><h4>VẬN DỤNG TRONG NGỮ CẢNH</h4><p>${escapeHtml(application.focus || 'Áp dụng kiến thức vào tình huống thực tế.')}</p><h3>${escapeHtml(
        application.prompt
      )}</h3><div class="foundation-choices">${application.choices
        .map(
          (choice, index) =>
            `<button type="button" class="foundation-choice ${
              state.foundationAssessmentDrafts[foundationDraftKey('foundation-application', id)]?.answers?.[application.id] === index ? 'is-selected' : ''
            }" data-foundation-application-answer="${index}" data-foundation-id="${escapeHtml(x.id)}" data-foundation-task-id="${escapeHtml(
              application.id
            )}">${String.fromCharCode(65 + index)}. ${escapeHtml(choice)}</button>`
        )
        .join('')}</div>${foundationDraftToolbar('foundation-application', id, [{ id: application.id }])}<p class="foundation-feedback" data-foundation-application-feedback ${
        applicationSaved ? '' : 'hidden'
      }>${
        applicationSaved
          ? `${applicationSaved.latestCorrect ? 'Đạt ở lượt gần nhất.' : 'Cần luyện thêm.'} ${escapeHtml(application.rationale)} · ${
              applicationSaved.attempts?.length || 1
            } lượt.`
          : ''
      }</p><p class="placement-disclaimer" data-foundation-application-summary>${applicationSummary.uniqueTasks} tình huống đã thực hiện · ${
        applicationSummary.accuracyPercent === null ? 'Chưa có kết quả' : `${applicationSummary.accuracyPercent}% đúng gần nhất`
      }. Bằng chứng vận dụng được theo dõi riêng, không cộng vào câu hỏi nhận biết.</p></section>`
    : '';
  const productionTasks = foundationProductionTasks(x);
  const legacyProductionSaved = x.productionTask && application ? state.foundationProgress[id]?.productionEvidence?.[application.id] : null;
  const productionHtml = productionTasks
    .map((task, index) => {
      const productionSaved = state.foundationProgress[id]?.productionEvidence?.[task.id] || null;
      const section = renderFoundationProductionSection(x, application, productionSaved, index === 0 ? legacyProductionSaved : null, task, index);
      return index === 0
        ? section
        : `<details class="foundation-production-extension" data-foundation-extension="${escapeHtml(task.id)}"><summary><span><strong>${escapeHtml(
            task.title || 'Thử thách viết mở rộng'
          )}</strong><small>Thử thách bổ sung · tối thiểu ${Math.max(
            3,
            Number(task.minimumWords) || 3
          )} từ</small></span><span class="foundation-portfolio-toggle">Mở bài viết</span></summary>${section}</details>`;
    })
    .join('');
  const dueRecall = listDueFoundationRecallItems(state.foundationProgress, [x]);
  const recallScheduled = bank.filter(q => Number(state.foundationProgress[id]?.evidence?.[q.id]?.recallDueAt) > 0).length;
  const recallHtml = dueRecall.length
    ? `<section class="detail-section foundation-recall"><h4>ÔN TẬP CÁCH QUÃNG · ${dueRecall.length} CÂU ĐẾN HẠN</h4><p>Trả lời lại trước khi xem đáp án. Đúng sẽ lên lịch sau 3 ngày; chưa đúng sẽ được nhắc lại sau 1 ngày.</p>${dueRecall
        .map(
          item =>
            `<article class="foundation-recall-card"><h3>${escapeHtml(item.question)}</h3><div class="foundation-choices">${item.choices
              .map(
                (choice, index) =>
                  `<button type="button" class="foundation-choice" data-foundation-recall-answer="${index}" data-foundation-recall-lesson="${escapeHtml(
                    id
                  )}" data-foundation-recall-question="${escapeHtml(item.questionId)}">${String.fromCharCode(65 + index)}. ${escapeHtml(choice)}</button>`
              )
              .join('')}</div><small>Đến hạn từ ${new Date(item.dueAt).toLocaleString('vi-VN')}</small></article>`
        )
        .join('')}</section>`
    : `<section class="detail-section foundation-recall"><h4>ÔN TẬP CÁCH QUÃNG</h4><p>${
        recallScheduled
          ? `${recallScheduled} câu đã được lên lịch ôn. Câu đầu tiên sẽ đến hạn sau 24 giờ; sau mỗi lượt ôn, lịch tiếp theo là 1 hoặc 3 ngày tùy kết quả.`
          : 'Sau khi bạn trả lời câu nhận biết, hệ thống sẽ tự lên lịch ôn lại sau 24 giờ.'
      } Chưa có câu đến hạn.</p></section>`;
  const questions = bank
    .map((q, i) => {
      const saved = state.foundationProgress[id]?.evidence?.[q.id];
      const hasDraft = Number.isInteger(state.foundationAssessmentDrafts[foundationDraftKey('foundation-recognition', id)]?.answers?.[q.id]);
      return `<section class="foundation-question" data-foundation-question="${escapeHtml(x.id)}" data-foundation-question-id="${escapeHtml(
        q.id
      )}"><h3>Tự kiểm tra ${i + 1}/${bank.length}</h3><p>${escapeHtml(q.question)}</p><div class="foundation-choices">${q.choices
        .map(
          (c, j) =>
            `<button type="button" class="foundation-choice ${
              state.foundationAssessmentDrafts[foundationDraftKey('foundation-recognition', id)]?.answers?.[q.id] === j ? 'is-selected' : ''
            }" data-foundation-answer="${j}" data-foundation-id="${escapeHtml(x.id)}" data-foundation-question-id="${escapeHtml(
              q.id
            )}">${String.fromCharCode(65 + j)}. ${escapeHtml(c)}</button>`
        )
        .join('')}</div>${foundationDraftToolbar('foundation-recognition', id, bank)}<p class="foundation-feedback" data-foundation-feedback ${
        saved && !hasDraft ? '' : 'hidden'
      }>${saved && !hasDraft ? `${saved.latestCorrect ? 'Đã trả lời đúng gần nhất.' : 'Cần ôn lại.'} · ${saved.attempts?.length || 1} lượt.` : ''}</p></section>`;
    })
    .join('');
  const readingPassage = state.foundationReadingPassages.find(item => item.lessonId === id);
  const readingHtml = readingPassage ? renderFoundationReadingPanel(readingPassage, id) : '';
  const extendedReadingPassage = state.foundationReadingExtendedPassages.find(item => item.lessonId === id);
  const extendedReadingSummary = extendedReadingPassage
    ? summarizeFoundationReading(state.foundationReadingProgress, `${id}::reading2`, {
        minimumUniqueQuestions: extendedReadingPassage.minimumUniqueQuestions || 3,
        practiceAccuracyThreshold: extendedReadingPassage.practiceAccuracyThreshold || 0.67
      })
    : null;
  const extendedReadingHtml = extendedReadingPassage
    ? `<details class="foundation-reading-extension" data-foundation-extension="reading2"><summary><span><strong>Đọc hiểu mở rộng · ${escapeHtml(
        extendedReadingPassage.format || 'Bài đọc'
      )}</strong><small>${extendedReadingSummary.uniqueQuestions}/${extendedReadingPassage.questions.length} câu đã có bằng chứng · khoảng ${
        extendedReadingPassage.text.trim().split(/\s+/).length
      } từ</small></span><span class="foundation-portfolio-toggle">Mở bài đọc</span></summary><p class="foundation-reading-review-note">Nội dung bổ sung đang chờ kiểm duyệt độc lập. Tiến độ ở đây chỉ dùng để luyện tập riêng, chưa cộng vào kết quả A2 chính thức hoặc kết luận năng lực CEFR.</p>${renderFoundationReadingPanel(
        extendedReadingPassage,
        id,
        'reading2'
      )}</details>`
    : '';
  const listeningClip = state.foundationListeningClips.find(item => item.lessonId === id && !item.supplementary);
  const extendedListeningClip = state.foundationListeningClips.find(
    item => item.lessonId === id && item.supplementary && item.evidenceScope === 'listening2'
  );
  const listeningHtml = listeningClip ? renderFoundationListeningPanel(listeningClip, id) : '';
  const extendedListeningSummary = extendedListeningClip
    ? summarizeFoundationListening(state.foundationListeningProgress, `${id}::listening2`, {
        minimumUniqueQuestions: extendedListeningClip.minimumUniqueQuestions || 3,
        practiceAccuracyThreshold: extendedListeningClip.practiceAccuracyThreshold || 0.67
      })
    : null;
  const extendedListeningHtml = extendedListeningClip
    ? `<details class="foundation-reading-extension foundation-listening-extension" data-foundation-extension="listening2"><summary><span><strong>Nghe hiểu mở rộng · ${escapeHtml(
        extendedListeningClip.format || 'Tình huống nghe'
      )}</strong><small>${extendedListeningSummary.uniqueQuestions}/${extendedListeningClip.questions.length} câu đã có bằng chứng · 6 lượt thoại · ${escapeHtml(
        extendedListeningClip.title
      )}</small></span><span class="foundation-portfolio-toggle">Mở bài nghe</span></summary>${renderFoundationListeningPanel(
        extendedListeningClip,
        id,
        'listening2'
      )}</details>`
    : '';
  const alphabetHtml = id === 'pa1-alphabet' ? renderAlphabetSoundLab() : '';
  const content = `<p class="foundation-level detail-pill">${escapeHtml(x.level)} · MỤC TIÊU ${x.order}/${lessonDenominator}</p>${alphabetHtml}<section class="detail-section"><h4>SAU BÀI NÀY, BẠN CÓ THỂ</h4><p>${escapeHtml(
    x.objective
  )}</p></section><section class="detail-section"><h4>GIẢI THÍCH</h4><p>${escapeHtml(x.explanation)}</p><div class="foundation-focus">${escapeHtml(
    x.focus
  )}</div></section><section class="detail-section"><h4>VÍ DỤ SONG NGỮ</h4>${examples}</section><section class="detail-section"><h4>MẸO GHI NHỚ</h4><p>${escapeHtml(
    x.tip
  )}</p></section><section class="detail-section"><h4>BẰNG CHỨNG LUYỆN TẬP</h4><p data-foundation-evidence-summary>${
    evidence.uniqueQuestions
  }/3 câu độc lập · ${
    evidence.accuracyPercent === null ? 'Chưa có kết quả' : `${evidence.accuracyPercent}% đúng gần nhất`
  }. Cần ít nhất 3 câu độc lập và 80% đúng để đạt ngưỡng luyện tập. Đây không phải chứng nhận CEFR.</p></section>${questions}${recallHtml}${applicationHtml}${productionHtml}${readingHtml}${extendedReadingHtml}${listeningHtml}${extendedListeningHtml}<p class="placement-disclaimer">Câu hỏi tự kiểm tra đo nhận biết/hiểu; tình huống vận dụng, đọc hiểu, nghe hiểu và lượt luyện tên chữ/từ mẫu được theo dõi riêng. TTS không đánh giá độ chính xác phát âm; bài học chưa đánh giá nói/viết tự do hoặc giao tiếp tự nhiên.</p>`;
  openLearningDetail({
    kind: 'learning-detail',
    title: x.title,
    subtitle: 'Học theo từng bước · nghe, đọc, xem ví dụ, vận dụng và tự kiểm tra.',
    eyebrow: `FOUNDATION PATH · ${x.level}`,
    content
  });
  for (const detail of Array.from($('#modalContent')?.querySelectorAll('details[data-foundation-extension]') || [])) {
    if (openExtensionIds.has(detail.dataset.foundationExtension)) detail.open = true;
  }
  const candidates = [
    ['foundation-recognition', bank, ''],
    ...(application ? [['foundation-application', [{ ...application, id: application.id }], '']] : []),
    ...(readingPassage ? [['foundation-reading', readingPassage.questions, '']] : []),
    ...(extendedReadingPassage ? [['foundation-reading', extendedReadingPassage.questions, 'reading2']] : []),
    ...(listeningClip ? [['foundation-listening', listeningClip.questions, '']] : []),
    ...(extendedListeningClip ? [['foundation-listening', extendedListeningClip.questions, 'listening2']] : [])
  ];
  for (const [kind, items, scopeId] of candidates) {
    if (showFoundationAssessmentResult(kind, id, items, scopeId)) break;
  }
}

export function answerFoundationListening(button) {
  const lessonId = button.dataset.foundationListeningLesson;
  const scopeId = button.dataset.foundationListeningScope || '';
  const questionId = button.dataset.foundationListeningQuestionId;
  const index = Number(button.dataset.foundationListeningAnswer);
  const clip = state.foundationListeningClips.find(item => item.lessonId === lessonId && (scopeId === 'listening2' ? item.evidenceScope === 'listening2' : !item.supplementary));
  if (!clip) return;
  stageFoundationAssessment('foundation-listening', lessonId, questionId, index, clip.questions || [], scopeId);
}

export function answerFoundationReading(button) {
  const lessonId = button.dataset.foundationReadingLesson;
  const questionId = button.dataset.foundationReadingQuestionId;
  const index = Number(button.dataset.foundationReadingAnswer);
  const scopeId = button.dataset.foundationReadingScope || '';
  const source = scopeId === 'reading2' ? state.foundationReadingExtendedPassages : state.foundationReadingPassages;
  const passage = source.find(item => item.lessonId === lessonId);
  if (!passage) return;
  stageFoundationAssessment('foundation-reading', lessonId, questionId, index, passage.questions || [], scopeId);
}

export function answerFoundationRecall(button) {
  const lessonId = button.dataset.foundationRecallLesson;
  const questionId = button.dataset.foundationRecallQuestion;
  const index = Number(button.dataset.foundationRecallAnswer);
  const lesson = state.foundationLessons.find(item => item.id === lessonId);
  const question = lesson?.questionBank?.find(item => item.id === questionId);
  if (!lesson || !question || !Number.isInteger(index)) return;
  const saved = state.foundationProgress?.[lessonId]?.evidence?.[questionId];
  const dueAt = Number(saved?.recallDueAt) || 0;
  if (!dueAt || Date.now() < dueAt) {
    toast('Câu hỏi chưa đến thời điểm ôn tập cách quãng.', 'error');
    return;
  }
  const correct = index === Number(question.answerIndex);
  const next = recordFoundationRecallAttempt(state.foundationProgress, lessonId, questionId, correct, Date.now());
  if (next === state.foundationProgress) {
    toast('Không thể ghi nhận lượt ôn tập. Hãy thử mở lại bài học.', 'error');
    return;
  }
  state.foundationProgress = next;
  try {
    localStorage.setItem('toeic:foundation-progress:v1', JSON.stringify(state.foundationProgress));
  } catch (error) {
    console.warn('Không thể lưu lượt ôn Foundation:', error);
  }
  openFoundationLesson(lessonId);
  renderFoundationPath();
  toast(correct ? `Đúng. Đã hẹn ôn lại sau 3 ngày. ${question.rationale || ''}` : `Chưa đúng. Đã hẹn ôn lại sau 1 ngày. ${question.rationale || ''}`, correct ? 'success' : 'error');
}

export function findFoundationProductionTask(lesson, taskId) {
  return foundationProductionTasks(lesson).find(task => String(task.id) === String(taskId)) || null;
}

export function saveFoundationProduction(button) {
  const lessonId = button.dataset.foundationId;
  const taskId = button.dataset.foundationTaskId;
  const lesson = state.foundationLessons.find(item => item.id === lessonId);
  const task = findFoundationProductionTask(lesson, taskId);
  if (!lesson?.applicationTask || !task) return;
  const panel = button.closest('[data-foundation-production]');
  const response = $('[data-foundation-production-text]', panel)?.value || '';
  const minimumWords = Math.max(3, Number(task.minimumWords) || 3);
  const fieldKey = foundationProductionFieldKey(lessonId, taskId);
  const ratings = [0, 1, 2].map(index => {
    const selected = $(`input[name="${fieldKey}-self-${index}"]:checked`, panel);
    return selected ? selected.value === 'yes' : null;
  });
  if (response.trim().split(/\s+/).filter(Boolean).length < minimumWords) {
    toast(`Hãy viết câu trả lời có ít nhất ${minimumWords} từ theo tình huống.`, 'error');
    return;
  }
  if (ratings.some(value => value === null)) {
    toast('Hãy tự đánh giá đủ 3 tiêu chí trước khi lưu.', 'error');
    return;
  }
  const nextProgress = recordFoundationProductionAttempt(state.foundationProgress, lessonId, taskId, response, ratings, Date.now(), minimumWords);
  try {
    localStorage.setItem('toeic:foundation-progress:v1', JSON.stringify(nextProgress));
    state.foundationProgress = nextProgress;
  } catch (error) {
    console.warn('Không thể lưu tự đánh giá Foundation:', error);
    toast('Không thể lưu bằng chứng trên thiết bị này.', 'error');
    return;
  }
  openFoundationLesson(lessonId);
  renderFoundationPath();
  const saved = state.foundationProgress[lessonId]?.productionEvidence?.[taskId];
  toast(`Đã lưu câu tự tạo và tự đánh giá ${saved?.latestScore || 0}/3. Không có chấm điểm tự động.`);
}

export function saveFoundationProductionRevision(button) {
  const lessonId = button.dataset.foundationId;
  const taskId = button.dataset.foundationTaskId;
  const lesson = state.foundationLessons.find(item => item.id === lessonId);
  const task = findFoundationProductionTask(lesson, taskId);
  if (!lesson?.applicationTask || !task) return;
  const panel = button.closest('[data-foundation-production]');
  const response = $('[data-foundation-revision-text]', panel)?.value || '';
  const minimumWords = Math.max(3, Number(task.minimumWords) || 8);
  const fieldKey = foundationProductionFieldKey(lessonId, taskId);
  const reviewChecks = $$('[data-foundation-revision-check]', panel).map(field => field.checked);
  const ratings = [0, 1, 2].map(index => {
    const selected = $(`input[name="${fieldKey}-revision-${index}"]:checked`, panel);
    return selected ? selected.value === 'yes' : null;
  });
  if (response.trim().split(/\s+/).filter(Boolean).length < minimumWords) {
    toast(`Hãy viết lại câu trả lời có ít nhất ${minimumWords} từ.`, 'error');
    return;
  }
  if (reviewChecks.length !== 3 || reviewChecks.some(value => !value)) {
    toast('Hãy xác nhận đã rà soát đủ 3 yêu cầu trước khi lưu bản viết lại.', 'error');
    return;
  }
  if (ratings.some(value => value === null)) {
    toast('Hãy tự đánh giá đủ 3 tiêu chí cho bản viết lại.', 'error');
    return;
  }
  const nextProgress = recordFoundationProductionRevision(state.foundationProgress, lessonId, taskId, response, ratings, reviewChecks, Date.now(), minimumWords);
  if (nextProgress === state.foundationProgress) {
    toast('Bản viết lại cần khác bản trước và có đủ dữ liệu kiểm tra.', 'error');
    return;
  }
  try {
    localStorage.setItem('toeic:foundation-progress:v1', JSON.stringify(nextProgress));
    state.foundationProgress = nextProgress;
  } catch (error) {
    console.warn('Không thể lưu bản viết lại Foundation:', error);
    toast('Không thể lưu bản viết lại trên thiết bị này.', 'error');
    return;
  }
  openFoundationLesson(lessonId);
  renderFoundationPath();
  const saved = state.foundationProgress[lessonId]?.productionEvidence?.[taskId];
  toast(`Đã lưu bản viết lại lần ${saved?.revisionCount || 1} cùng lịch sử đối chiếu. Không có chấm điểm tự động.`);
}

export function answerFoundationApplication(button) {
  const lessonId = button.dataset.foundationId;
  const taskId = button.dataset.foundationTaskId;
  const index = Number(button.dataset.foundationApplicationAnswer);
  const task = state.foundationLessons.find(item => item.id === lessonId)?.applicationTask;
  if (!task || task.id !== taskId) return;
  stageFoundationAssessment('foundation-application', lessonId, taskId, index, [{ ...task, id: task.id }]);
}

export function answerFoundationQuestion(button) {
  const id = button.dataset.foundationId;
  const questionId = button.dataset.foundationQuestionId;
  const index = Number(button.dataset.foundationAnswer);
  const lesson = state.foundationLessons.find(item => item.id === id);
  if (!lesson || !questionId) return;
  const bank =
    Array.isArray(lesson.questionBank) && lesson.questionBank.length
      ? lesson.questionBank
      : [{ id: `${lesson.id}::q1`, question: lesson.question, choices: lesson.choices, answerIndex: lesson.answerIndex, rationale: lesson.rationale }];
  stageFoundationAssessment('foundation-recognition', id, questionId, index, bank);
}
