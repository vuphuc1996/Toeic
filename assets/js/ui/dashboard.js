import { $, $$, icon, state, uiRefs, escapeHtml, renderExamWorkspaceMatrix } from '../core/state.js?__release=2.96.6';
import { dbSet } from '../core/storage.js?__release=2.96.6';
import { ensurePracticeProgress, summarizePracticeProgress } from '../practice-progress.js?__release=2.96.6';
import {
  ensureObjectiveProgress,
  recordObjectiveAttempt,
  summarizeAllObjectives,
  summarizeOutcomeCriteria,
  summarizeCriterionWeaknesses,
  listDueRecallItems
} from '../learning-outcome-progress.js?__release=2.96.6';
import { navigate } from './shell.js?__release=2.96.6';
import { toast } from './toast.js?__release=2.96.6';
import { summarizeFoundationLesson } from '../foundation-evidence.js?__release=2.96.6';

export function collectToeicPartStats(items, progressMap, parts) {
  return parts.map(part => {
    const subset = items.filter(item => item.part === part);
    const total = subset.reduce((sum, item) => sum + (item.questions || []).length, 0);
    let answered = 0;
    let correct = 0;
    let totalAttempts = 0;
    subset.forEach(item => {
      const progress = ensurePracticeProgress(progressMap[item.id] || {});
      const summary = summarizePracticeProgress(progress, (item.questions || []).length);
      answered += summary.attempted;
      correct += summary.correct;
      totalAttempts += summary.totalAttempts;
    });
    return {
      part,
      total,
      answered,
      correct,
      totalAttempts,
      accuracy: answered ? Math.round((correct / answered) * 100) : null,
      coverage: total ? Math.round((answered / total) * 100) : 0
    };
  });
}

export function renderPartStatCards(hostId, stats, area) {
  const host = $(`#${hostId}`);
  if (!host) return;
  host.innerHTML = stats
    .map(
      stat =>
        `<button type="button" class="toeic-part-card" data-toeic-area="${area}" data-toeic-part="${stat.part}"><span class="toeic-part-name">${stat.part}</span><strong>${stat.answered}<small> / ${stat.total} câu</small></strong><span class="toeic-part-track"><i style="width:${stat.coverage}%"></i></span><span class="toeic-part-meta">${
          stat.accuracy === null ? 'Chưa có lượt làm' : `${stat.accuracy}% đúng`
        } · ${stat.coverage}% hoàn thành · ${stat.totalAttempts} lượt làm</span></button>`
    )
    .join('');
}

export function renderToeicPartInsights() {
  if (!$('#toeicProgressPanel')) return;
  const listen = collectToeicPartStats(state.listening, state.listeningProgress, ['Part 1', 'Part 2', 'Part 3', 'Part 4']);
  const read = collectToeicPartStats(state.readings, state.readingProgress, ['Part 5', 'Part 6', 'Part 7']);
  renderPartStatCards('toeicListeningParts', listen, 'listening');
  renderPartStatCards('toeicReadingParts', read, 'reading');
  const attempted = [...listen, ...read]
    .filter(x => x.answered > 0)
    .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100));
  const priority = $('#toeicPriorityText');
  if (priority) {
    if (!attempted.length) priority.textContent = 'Hoàn thành một số câu luyện tập để hệ thống xác định Part cần ưu tiên.';
    else {
      const weakest = attempted[0];
      priority.innerHTML =
        '<strong>Part nên ưu tiên:</strong> ' +
        weakest.part +
        ' · ' +
        weakest.accuracy +
        '% đúng sau ' +
        weakest.answered +
        ' câu. Chọn thẻ Part để luyện tiếp.';
    }
  }
  const chart = $('#toeicAccuracyChart');
  if (chart) {
    chart.innerHTML = [...listen, ...read]
      .map(stat => {
        const value = stat.accuracy === null ? null : Math.max(0, Math.min(100, stat.accuracy));
        const meter =
          value === null
            ? '<span class="toeic-chart-empty">Chưa có dữ liệu</span>'
            : '<span class="toeic-chart-track" role="progressbar" aria-label="' +
              stat.part +
              ' chính xác" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
              value +
              '" aria-valuetext="' +
              value +
              '% đúng"><i style="width:' +
              value +
              '%"></i></span>';
        return (
          '<div class="toeic-chart-row" role="listitem"><strong>' +
          stat.part +
          '</strong>' +
          meter +
          '<span class="toeic-chart-value">' +
          (value === null ? '—' : value + '%') +
          '</span></div>'
        );
      })
      .join('');
  }
}

export function renderDashboardPrimaryAction(dueCount = state.dashboardDueCount || 0) {
  const eyebrow = $('#homeHeroEyebrow');
  const title = $('#homeHeroTitle');
  const description = $('#homeHeroDescription');
  const primary = $('#homePrimaryAction');
  const secondary = $('#homeHeroSecondary');
  state.dashboardDueCount = Math.max(0, Number(dueCount) || 0);
  if (!eyebrow || !title || !description || !primary) return;
  const recommendation =
    state.dashboardDueCount > 0
      ? {
          eyebrow: 'ƯU TIÊN HÔM NAY',
          title: 'Bạn có nội dung cần ôn tập',
          description: `Có ${state.dashboardDueCount.toLocaleString('vi-VN')} từ cần học hoặc ôn lại theo tiến độ đang lưu. Hoàn thành một lượt ngắn trước khi học nội dung mới.`,
          action: 'Ôn tập ngay',
          page: 'practice'
        }
      : {
          eyebrow: 'GỢI Ý CHO HÔM NAY',
          title: 'Khám phá thêm từ vựng TOEIC',
          description:
            'Chưa có nội dung đến hạn theo dữ liệu hiện tại. Bạn có thể học từ mới hoặc tiếp tục một kỹ năng mình muốn cải thiện.',
          action: 'Khám phá từ vựng',
          page: 'dictionary'
        };
  eyebrow.textContent = recommendation.eyebrow;
  title.textContent = recommendation.title;
  description.textContent = recommendation.description;
  primary.dataset.go = recommendation.page;
  primary.setAttribute('aria-label', recommendation.action);
  primary.innerHTML = escapeHtml(recommendation.action) + ' ' + icon('arrow-right', 'ui-icon button-icon');
  if (secondary) {
    secondary.dataset.scrollTarget = '#dashboardProgressSection';
    delete secondary.dataset.go;
    secondary.textContent = 'Xem phân tích tiến độ ↓';
  }
}

export function objectiveCriterionQuestionKey(question) {
  const firstChoiceId = Array.isArray(question?.choiceIds) ? question.choiceIds[0] : null;
  if (typeof firstChoiceId === 'string' && firstChoiceId.trim()) return firstChoiceId.replace(/:choice:\d+$/, '');
  return typeof question?.id === 'string' && question.id.trim() ? question.id : null;
}

export function trackObjectivePractice(resourceId, question, correct, answeredAt = Date.now(), durationMs = null) {
  if (!resourceId || !question) return;
  const objectiveIds = state.objectiveResourceIndex?.[resourceId] || [];
  const stableChoiceIds = Array.isArray(question.choiceIds) ? question.choiceIds.join('|') : '';
  const itemId = question.id || `${resourceId}::index:${question.__index ?? 'unknown'}::${stableChoiceIds}`;
  if (objectiveIds.length) {
    state.objectiveProgress = recordObjectiveAttempt(state.objectiveProgress, objectiveIds, itemId, correct, answeredAt, durationMs);
  }
  const criterionKey = objectiveCriterionQuestionKey(question);
  const criterionIds = criterionKey ? state.objectiveCriterionIndex?.[criterionKey] || [] : [];
  if (criterionIds.length) {
    state.objectiveProgress = recordObjectiveAttempt(state.objectiveProgress, criterionIds, criterionKey, correct, answeredAt, durationMs);
  }
}

export async function saveObjectivePractice() {
  state.objectiveProgress = ensureObjectiveProgress(state.objectiveProgress);
  await dbSet('objectiveProgress', state.objectiveProgress);
  renderLearningObjectiveProgress();
  renderLearningOutcomeCriteria();
}

export function renderOutcomeExplanationRubric(criterionId, question) {
  const questionKey = objectiveCriterionQuestionKey(question);
  if (!questionKey || !(state.objectiveCriterionIndex?.[questionKey] || []).includes(criterionId)) return '';
  const saved = state.objectiveProgress?.objectives?.[criterionId]?.explanationRubrics?.[questionKey];
  const ratings = Array.isArray(saved?.latestRatings) && saved.latestRatings.length === 3 ? saved.latestRatings : [null, null, null];
  const checks = [
    ['clue', 'Tôi xác định được dấu hiệu ngữ pháp hoặc từ vựng quyết định.'],
    ['fit', 'Tôi giải thích được vì sao đáp án đúng phù hợp với cấu trúc và ngữ cảnh.'],
    ['distractor', 'Tôi chỉ ra được ít nhất một lý do phương án nhiễu không phù hợp.']
  ];
  const items = checks
    .map(
      ([key, label], index) =>
        `<fieldset class="explanation-rubric-item"><legend>${index + 1}. ${label}</legend><label><input type="radio" name="outcome-rubric-${escapeHtml(
          criterionId
        )}-${escapeHtml(questionKey)}-${key}" value="yes" data-outcome-rubric-key="${key}" ${
          ratings[index] === true ? 'checked' : ''
        }> Làm được</label><label><input type="radio" name="outcome-rubric-${escapeHtml(criterionId)}-${escapeHtml(
          questionKey
        )}-${key}" value="no" data-outcome-rubric-key="${key}" ${ratings[index] === false ? 'checked' : ''}> Chưa làm được</label></fieldset>`
    )
    .join('');
  const score = ratings.filter(value => value === true).length;
  return `<details class="review-detail-section explanation-rubric outcome-explanation-rubric" data-outcome-rubric data-outcome-rubric-criterion="${escapeHtml(
    criterionId
  )}" data-outcome-rubric-item="${escapeHtml(
    questionKey
  )}"><summary><strong>Tự đánh giá cách giải thích (0–3)</strong></summary><p>Đây là tự báo cáo để bạn nhận ra cách suy luận; không phải chấm tự động hay xác nhận độc lập.</p>${items}<button type="button" class="secondary-button" data-save-outcome-rubric data-criterion-id="${escapeHtml(
    criterionId
  )}" data-question-key="${escapeHtml(questionKey)}">${saved ? `Cập nhật tự đánh giá · ${score}/3` : 'Lưu tự đánh giá (0–3)'}</button><small class="explanation-rubric-status" data-outcome-rubric-status>${
    saved ? `Đã lưu tự đánh giá ${score}/3.` : 'Chưa có tự đánh giá cho câu này.'
  }</small></details>`;
}

export function renderLearningOutcomeCriteria() {
  const host = $('#learningOutcomeCriteria');
  if (!host || !state.foundationOutcomeRegistry || !state.objectiveResourceMap || !state.objectiveCriterionMap) return;
  const rows = summarizeOutcomeCriteria(
    state.objectiveProgress,
    state.foundationOutcomeRegistry,
    state.objectiveResourceMap,
    state.objectiveCriterionMap,
    Date.now()
  );
  const mappedCount = rows.filter(row => row.mappingCount > 0).length;
  const count = $('#learningOutcomeCriterionCount');
  if (count) count.textContent = `${mappedCount}/${rows.length} có ánh xạ`;
  const groups = state.foundationOutcomeRegistry.objectives.filter(group => !String(group.objectiveId || '').startsWith('foundation-'));
  const statusLabel = {
    content_review_pending: 'Chờ duyệt nội dung',
    not_instrumented: 'Chưa có đo lường riêng',
    insufficient_evidence: 'Chưa đủ dữ liệu',
    in_progress: 'Đang củng cố',
    practice_threshold_met: 'Đạt ngưỡng luyện tập'
  };
  const weaknessSummary = summarizeCriterionWeaknesses(rows, state.objectiveProgress, Date.now());
  const priorityHtml = weaknessSummary.weaknessCount
    ? `<div class="objective-criterion-note" data-criterion-revision-summary="true"><span><strong>Ưu tiên ôn tập theo tiêu chí (${
        weaknessSummary.weaknessCount
      }):</strong> ${weaknessSummary.weaknesses
        .slice(0, 2)
        .map(item => `${escapeHtml(item.title)} — ${escapeHtml(item.reasonLabel)}`)
        .join(' · ')}</span></div>`
    : '';
  host.innerHTML =
    priorityHtml +
    groups
      .map(group => {
        const groupRows = rows.filter(row => row.objectiveId === group.objectiveId);
        if (!groupRows.length) return '';
        const mapped = groupRows.filter(row => row.mappingCount > 0).length;
        const parent = state.objectiveResourceMap.objectives.find(item => item.id === group.objectiveId);
        const cards = groupRows
          .map(row => {
            const percent = row.observedPercent === null ? '—' : `${row.observedPercent}%`;
            const metricLabel =
              row.evidenceMetric === 'explanation_rubric'
                ? 'Tự đánh giá giải thích · tự báo cáo'
                : row.evidenceMetric === 'delayed_correct_rate'
                  ? 'Ôn nhớ lại cách quãng'
                  : row.evidenceMetric === 'timed_accuracy'
                    ? 'Độ chính xác có giới hạn thời gian'
                    : 'Độ chính xác câu hỏi';
            const target = row.timeTargetMs ? ` · Mục tiêu nội bộ ≤ ${Math.round(row.timeTargetMs / 1000)} giây/câu` : '';
            const note =
              row.status === 'content_review_pending'
                ? 'Cổng duyệt nội dung vẫn khóa việc công nhận ngưỡng.'
                : `Kho câu có ánh xạ: ${row.mappingCount} · Chỉ câu người học đã hoàn thành mới được tính vào dữ liệu.`;
            return `<article class="objective-criterion-card"><div class="objective-criterion-top"><strong>${escapeHtml(
              row.title
            )}</strong><span>${percent}</span></div><div class="objective-progress-track"><i style="width:${
              row.evidenceCoveragePercent
            }%"></i></div><div class="objective-progress-meta"><span>${row.observedItemCount}/${
              row.minimumUniqueItems
            } câu độc lập · ${row.evidenceCoveragePercent}% dữ liệu · ${escapeHtml(
              statusLabel[row.status] || row.status
            )}</span><small>${row.observedCorrectCount}/${row.observedItemCount} tín hiệu</small></div><div class="objective-criterion-note"><span>${escapeHtml(
              metricLabel + target
            )}</span><span>${escapeHtml(note)}</span></div></article>`;
          })
          .join('');
        return `<details class="objective-criterion-group"><summary><span><strong>${escapeHtml(
          parent?.title || group.objectiveId
        )}</strong><small>${mapped}/${groupRows.length} tiêu chí có ánh xạ câu hỏi</small></span><b>${
          groupRows.filter(row => row.status === 'practice_threshold_met').length
        }/${groupRows.length} đạt ngưỡng</b></summary><div class="objective-criterion-list">${cards}</div></details>`;
      })
      .join('');
}

export function renderRecallQueue() {
  const host = $('#learningRecallQueue');
  if (!host || !state.objectiveResourceMap) return;
  const due = listDueRecallItems(
    state.objectiveProgress,
    state.objectiveResourceMap,
    Date.now(),
    60,
    state.foundationOutcomeRegistry,
    state.objectiveCriterionMap
  );
  const count = $('#learningRecallQueueCount');
  if (count) count.textContent = `${due.length} mục đến hạn`;
  if (!due.length) {
    host.innerHTML =
      '<div class="recall-queue-empty"><strong>Chưa có câu TOEIC đến hạn ôn.</strong><span>Lịch ôn sẽ xuất hiện sau khi bạn luyện câu hỏi và đến mốc nhớ lại. Hàng đợi sẽ tự cập nhật khi mở lại ứng dụng hoặc quay về cửa sổ này.</span></div>';
    return;
  }
  host.innerHTML = due
    .map(item => {
      const status = item.latestCorrect ? 'Lần gần nhất: đúng' : 'Lần gần nhất: cần củng cố';
      const date = new Date(item.dueAt).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      const partLabel = item.isOutcomeCriterion
        ? 'Tiêu chí kỹ năng'
        : item.part || ({ listening: 'Listening', reading: 'Reading', grammar: 'Ngữ pháp', practice: 'Ôn tập' }[item.kind] || 'Luyện tập');
      const actionLabel = item.isOutcomeCriterion ? 'Mở đúng câu →' : 'Mở ôn tập →';
      return `<article class="learning-card recall-queue-item"><div class="learning-card-top"><span class="learning-category">${escapeHtml(
        partLabel
      )}</span><span class="learning-level">${
        item.latestCorrect ? 'Lần gần nhất: đúng' : 'Cần củng cố'
      }</span></div><h3>${escapeHtml(item.objectiveTitle)}</h3><p>Đến hạn ${escapeHtml(date)} · ${
        item.attempts
      } lượt làm</p><div class="learning-card-footer"><small>${escapeHtml(
        status
      )} · Câu hỏi đã đến lịch ôn</small><button type="button" class="secondary-button" data-recall-open="${escapeHtml(
        item.objectiveId
      )}" data-recall-item="${escapeHtml(item.itemId)}">${actionLabel}</button></div></article>`;
    })
    .join('');
}

export function renderLearningObjectiveProgress() {
  const host = $('#learningObjectiveProgress');
  if (!host || !state.objectiveResourceMap) return;
  const policy = { defaultThreshold: 0.8, minimumUniqueItems: 10 };
  const rows = summarizeAllObjectives(state.objectiveProgress, state.objectiveResourceMap, policy);
  const active = rows.filter(row => row.kind !== 'learning_path');
  host.innerHTML = active
    .map(row => {
      const status =
        row.status === 'content_review_pending'
          ? 'Chờ kiểm duyệt nội dung'
          : row.status === 'practice_threshold_met'
            ? 'Đạt ngưỡng luyện tập'
            : row.status === 'in_progress'
              ? 'Đang củng cố'
              : 'Chưa đủ dữ liệu';
      const accuracy = row.accuracyPercent === null ? '—' : `${row.accuracyPercent}%`;
      const width = row.evidenceCoveragePercent;
      const averageTime =
        row.averageResponseTimeMs === null ? 'Chưa đo thời gian' : `TB ${Math.round(row.averageResponseTimeMs / 1000)} giây/lượt`;
      const recall = row.recallChecks ? `Ôn nhớ lại: ${row.recallAccuracyPercent}% (${row.recallChecks} lượt)` : 'Ôn nhớ lại: chưa có dữ liệu';
      const due = row.dueRecallItems ? ` · ${row.dueRecallItems} câu đến hạn ôn` : '';
      const explanation = row.explanationRubricItems
        ? `Tự đánh giá giải thích: ${row.explanationRubricAverage}/3 · ${row.explanationRubricItems} câu`
        : 'Tự đánh giá giải thích: chưa có dữ liệu';
      return `<article class="objective-progress-card"><div class="objective-progress-top"><strong>${escapeHtml(
        row.title
      )}</strong><span>${accuracy}</span></div><div class="objective-progress-track"><i style="width:${width}%"></i></div><div class="objective-progress-meta"><span>${row.uniqueItems}/${
        row.minimumUniqueItems
      } câu độc lập · ${row.evidenceCoveragePercent}% dữ liệu · ${status}</span><small>${
        row.totalAttempts
      } lượt trả lời</small></div><div class="objective-progress-extra"><span>${escapeHtml(averageTime)}</span><span>${escapeHtml(
        recall + due
      )}</span><span>${escapeHtml(explanation)}</span></div></article>`;
    })
    .join('');
  renderLearningOutcomeCriteria();
  renderRecallQueue();
}

export function findRecallQuestionIndex(resourceId, questions, itemId) {
  const direct = (questions || []).findIndex(question => question.id === itemId);
  if (direct >= 0) return direct;
  const match = String(itemId).match(new RegExp(`^${resourceId.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}::index:(\\d+)::`));
  return match ? Number(match[1]) : -1;
}

export function findStableChoiceQuestionIndex(questions, questionKey) {
  return (questions || []).findIndex(question => {
    const choiceId = Array.isArray(question?.choiceIds) ? question.choiceIds[0] : null;
    return typeof choiceId === 'string' && choiceId.replace(/:choice:\d+$/, '') === questionKey;
  });
}

export function openRecallItem(objectiveId, itemId) {
  const criterionMapping = state.objectiveCriterionMap?.mappings?.find(
    row => row.criterionId === objectiveId && row.questionKey === itemId
  );
  if (criterionMapping) {
    const objective = (state.objectiveResourceMap?.objectives || []).find(row => row.id === criterionMapping.objectiveId);
    const resourceId = criterionMapping.resourceId;
    if (objective?.kind === 'grammar') {
      const lesson = state.grammarLessons.find(row => row.id === resourceId);
      const index = findStableChoiceQuestionIndex(lesson?.exercises, criterionMapping.questionKey);
      if (lesson && index >= 0) {
        navigate('grammar');
        uiRefs.handlers.openGrammarLesson?.(lesson.id);
        requestAnimationFrame(() => {
          $(`#learningFocusContent [data-grammar-exercise="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return;
      }
    }
    if (objective?.kind === 'reading') {
      const reading = state.readings.find(row => row.id === resourceId);
      const index = findStableChoiceQuestionIndex(reading?.questions, criterionMapping.questionKey);
      if (reading && index >= 0) {
        navigate('reading');
        uiRefs.handlers.openReadingDetail?.(reading.id);
        requestAnimationFrame(() => {
          $(`#learningFocusContent [data-reading-question="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return;
      }
    }
    if (objective?.kind === 'listening') {
      const listening = state.listening.find(row => row.id === resourceId);
      const index = findStableChoiceQuestionIndex(listening?.questions, criterionMapping.questionKey);
      if (listening && index >= 0) {
        navigate('listening');
        uiRefs.handlers.openListeningDetail?.(listening.id);
        requestAnimationFrame(() => {
          $(`#learningFocusContent [data-listening-question="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return;
      }
    }
    if (objective?.kind === 'practice' && objective.part === 'Part 5') {
      if (state.practiceReviewPending || state.autoAdvanceWaiting) {
        toast('Hãy hoàn tất phần giải thích hoặc chuyển câu hiện tại trước khi mở ôn nhớ lại.', 'error');
        return;
      }
      const exactQuestion = state.sentenceCompletionItems.find(question => question.id === criterionMapping.questionId);
      const mode = $('#practiceMode');
      if (mode) mode.value = 'sentence-completion';
      $$('[data-practice-mode]').forEach(button => {
        const selected = button.dataset.practiceMode === 'sentence-completion';
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      navigate('practice');
      uiRefs.handlers.startPracticeFocus?.(exactQuestion ? exactQuestion.id : null);
      toast(exactQuestion ? 'Đã mở đúng câu TOEIC Part 5 đến hạn ôn.' : 'Câu Part 5 không còn trong kho hiện tại.');
      return;
    }
    toast('Không tìm thấy câu hỏi nguồn để mở lại mục tiêu này.', 'error');
    return;
  }
  const objective = (state.objectiveResourceMap?.objectives || []).find(row => row.id === objectiveId);
  if (!objective) return;
  const resources = objective.resourceIds || [];
  if (objective.kind === 'grammar') {
    const lesson = state.grammarLessons.find(row => resources.includes(row.id) && findRecallQuestionIndex(row.id, row.exercises, itemId) >= 0);
    if (lesson) {
      const index = findRecallQuestionIndex(lesson.id, lesson.exercises, itemId);
      navigate('grammar');
      uiRefs.handlers.openGrammarLesson?.(lesson.id);
      requestAnimationFrame(() =>
        $(`#learningFocusContent [data-grammar-exercise="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      );
      return;
    }
    navigate('grammar');
    return;
  }
  if (objective.kind === 'reading') {
    const reading = state.readings.find(row => resources.includes(row.id) && findRecallQuestionIndex(row.id, row.questions, itemId) >= 0);
    if (reading) {
      const index = findRecallQuestionIndex(reading.id, reading.questions, itemId);
      navigate('reading');
      uiRefs.handlers.openReadingDetail?.(reading.id);
      requestAnimationFrame(() =>
        $(`#learningFocusContent [data-reading-question="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      );
      return;
    }
    navigate('reading');
    return;
  }
  if (objective.kind === 'listening') {
    const listening = state.listening.find(row => resources.includes(row.id) && findRecallQuestionIndex(row.id, row.questions, itemId) >= 0);
    if (listening) {
      const index = findRecallQuestionIndex(listening.id, listening.questions, itemId);
      navigate('listening');
      uiRefs.handlers.openListeningDetail?.(listening.id);
      requestAnimationFrame(() =>
        $(`#learningFocusContent [data-listening-question="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      );
      return;
    }
    navigate('listening');
    return;
  }
  if (objective.kind === 'practice' && objective.part === 'Part 5') {
    if (state.practiceReviewPending || state.autoAdvanceWaiting) {
      toast('Hãy hoàn tất phần giải thích hoặc chuyển câu hiện tại trước khi mở ôn nhớ lại.', 'error');
      return;
    }
    const mode = $('#practiceMode');
    if (mode) mode.value = 'sentence-completion';
    $$('[data-practice-mode]').forEach(button => {
      const selected = button.dataset.practiceMode === 'sentence-completion';
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const exactQuestion = state.sentenceCompletionItems.find(question => question.id === itemId);
    navigate('practice');
    uiRefs.handlers.startPracticeFocus?.(exactQuestion ? itemId : null);
    toast(
      exactQuestion
        ? 'Đã mở đúng câu TOEIC Part 5 đến hạn ôn.'
        : 'Câu Part 5 trong lịch ôn đã thay đổi; ứng dụng sẽ mở một câu Part 5 còn hợp lệ để bạn tiếp tục.'
    );
    return;
  }
  if (objective.kind === 'learning_path') {
    navigate('foundation');
    return;
  }
  navigate('practice');
}


function dashboardTimestamp(value) {
  if (value === null || value === undefined || value === '') return null;
  let timestamp;
  if (typeof value === 'number') timestamp = value;
  else if (typeof value === 'string' && /^[0-9]+(?:\.[0-9]+)?$/.test(value.trim())) timestamp = Number(value);
  else timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  if (timestamp > 0 && timestamp < 1e12) timestamp *= 1000;
  return timestamp;
}

function dashboardSkillCoverage(items, progressMap, parts) {
  const rows = collectToeicPartStats(items || [], progressMap || {}, parts);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const answered = rows.reduce((sum, row) => sum + row.answered, 0);
  return total ? Math.max(0, Math.min(100, Math.round((answered / total) * 100))) : null;
}

function dashboardSetSkill(prefix, value, meta) {
  const percent = $('#dashboard' + prefix + 'Percent');
  const bar = $('#dashboard' + prefix + 'Bar');
  const caption = $('#dashboard' + prefix + 'Meta');
  if (percent) percent.textContent = value === null ? '—' : value + '%';
  if (bar) bar.style.width = value === null ? '0%' : value + '%';
  if (caption) caption.textContent = meta || (value === null ? 'Chưa có dữ liệu' : 'Câu hỏi đã hoàn thành');
}

function dashboardRenderWeeklyActivity(now = new Date()) {
  const plot = $('#dashboardWeeklyPlot');
  if (!plot) return;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    days.push({ date, count: 0 });
  }
  const dayIndex = new Map(days.map((day, index) => [day.date.toDateString(), index]));
  for (const progress of Object.values(state.flashProgress || {})) {
    const timestamp = dashboardTimestamp(progress && progress.lastSeen);
    if (timestamp === null) continue;
    const viewedAt = new Date(timestamp);
    const key = new Date(viewedAt.getFullYear(), viewedAt.getMonth(), viewedAt.getDate()).toDateString();
    const index = dayIndex.get(key);
    if (index !== undefined) days[index].count += 1;
  }
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const max = Math.max(1, ...days.map(day => day.count));
  const maxScale = Math.max(4, Math.ceil(max / 4) * 4);
  const yLabels = [maxScale, Math.round(maxScale * 0.75), Math.round(maxScale * 0.5), Math.round(maxScale * 0.25), 0];
  const grid = '<div class="figma-weekly-grid" aria-hidden="true">' +
    yLabels.map((label, index) => '<div class="figma-weekly-gridline figma-weekly-gridline-' + index + '"><span>' + label + '</span><i></i></div>').join('') +
    '</div>';
  const bars = '<div class="figma-weekly-bars">' + days.map(day => {
    const height = day.count ? Math.max(4, Math.round((day.count / maxScale) * 100)) : 0;
    const label = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(day.date).replace('.', '');
    const isToday = day.date.toDateString() === today.toDateString();
    return '<div class="figma-weekly-column" title="' + day.count + ' từ có lần xem gần nhất">' +
      '<span class="figma-weekly-value">' + (day.count || '') + '</span>' +
      '<span class="figma-weekly-bar-area"><i class="' + (isToday ? 'is-today' : '') + '" style="height:' + height + '%"></i></span>' +
      '<span class="figma-weekly-day' + (isToday ? ' is-today' : '') + '">' + escapeHtml(label) + '</span>' +
      '</div>';
  }).join('') + '</div>';
  plot.innerHTML = grid + bars;
  const summary = $('#dashboardWeeklySummary');
  if (summary) {
    summary.textContent = total
      ? total.toLocaleString('vi-VN') + ' từ có lần xem gần nhất trong 7 ngày'
      : 'Chưa có dữ liệu xem Flashcard trong 7 ngày gần nhất';
  }
  const range = $('#dashboardWeeklyDate');
  if (range) {
    const format = date => new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(date);
    range.textContent = format(days[0].date) + ' – ' + format(days[6].date);
  }
}

export function renderDashboardFigmaOverview() {
  const root = $('.figma-dashboard-desktop');
  if (!root) return;
  const now = new Date();
  const date = $('#dashboardTodayLabel');
  if (date) {
    date.textContent = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long' }).format(now);
  }

  const flashValues = Object.values(state.flashProgress || {});
  const isToday = value => {
    const parsed = dashboardTimestamp(value);
    return parsed !== null && new Date(parsed).toDateString() === now.toDateString();
  };
  const todayViewed = flashValues.filter(item => isToday(item && item.lastSeen)).length;
  const dailyTarget = 10;
  const dailyProgress = Math.min(dailyTarget, todayViewed);
  const dueCount = flashValues.filter(item => {
    const dueAt = dashboardTimestamp(item && item.dueAt);
    return Number(item && item.reps) > 0 && dueAt !== null && dueAt <= now.getTime();
  }).length;
  const dailyRing = $('#dashboardDailyGoalRing');
  const ringTrack = $('#dashboardDailyGoalTrack');
  const ringCircumference = 2 * Math.PI * 48;
  if (dailyRing) {
    dailyRing.style.strokeDasharray = String(ringCircumference);
    dailyRing.style.strokeDashoffset = String(ringCircumference * (1 - dailyProgress / dailyTarget));
  }
  if (ringTrack) {
    ringTrack.setAttribute('aria-valuenow', String(dailyProgress));
    ringTrack.setAttribute('aria-valuetext', dailyProgress + ' trên ' + dailyTarget + ' từ');
  }
  const dailyCount = $('#dashboardDailyCount');
  if (dailyCount) dailyCount.textContent = String(dailyProgress);
  const dailyCountLabel = $('#dashboardDailyCountLabel');
  if (dailyCountLabel) dailyCountLabel.textContent = '/ ' + dailyTarget + ' từ';
  const dailyHeadline = $('#dashboardDailyHeadline');
  if (dailyHeadline) {
    dailyHeadline.textContent = dailyProgress >= dailyTarget
      ? 'Bạn đã hoàn thành mục tiêu hôm nay'
      : 'Còn ' + (dailyTarget - dailyProgress) + ' từ để đạt mục tiêu';
  }
  const dailyDescription = $('#dashboardDailyDescription');
  if (dailyDescription) {
    dailyDescription.textContent = dueCount
      ? 'Có ' + dueCount.toLocaleString('vi-VN') + ' từ đã đến lịch ôn theo Flashcard.'
      : 'Duy trì nhịp học với một phiên Flashcard gồm đúng 10 từ.';
  }
  const dailyDue = $('#dashboardDailyDueNote');
  if (dailyDue) dailyDue.textContent = dueCount.toLocaleString('vi-VN') + ' từ Flashcard đến hạn ôn · Mục tiêu hôm nay: 10 từ.';
  const dailyAction = $('#dashboardDailyAction');
  if (dailyAction) {
    dailyAction.dataset.go = 'flashcards';
    dailyAction.setAttribute('aria-label', dailyProgress >= dailyTarget ? 'Tiếp tục học Flashcard' : 'Bắt đầu phiên Flashcard 10 từ');
    const label = dailyAction.childNodes[0];
    if (label && label.nodeType === Node.TEXT_NODE) {
      label.textContent = dailyProgress >= dailyTarget ? 'Tiếp tục học ' : 'Học 10 từ ';
    }
  }
  const reviewCount = $('#dashboardReviewCount');
  if (reviewCount) reviewCount.textContent = dueCount.toLocaleString('vi-VN') + ' từ đến hạn';
  const reviewHint = $('#dashboardReviewHint');
  if (reviewHint) reviewHint.textContent = dueCount ? 'Theo lịch ôn Flashcard đã lưu.' : 'Không có từ Flashcard đến hạn.';

  const completedMocks = (state.mockHistory || [])
    .filter(row => row && row.status === 'completed' && Number.isFinite(Number(row.completedAt)))
    .sort((a, b) => Number(b.completedAt) - Number(a.completedAt));
  const latestMock = completedMocks[0] || null;
  const mockAccuracy = latestMock && Number.isFinite(Number(latestMock.accuracy))
    ? Math.max(0, Math.min(100, Number(latestMock.accuracy)))
    : null;
  const score = $('#dashboardMockAccuracy');
  const scoreDetail = $('#dashboardMockAccuracyDetail');
  const scoreNote = $('#dashboardMockAccuracyNote');
  const scoreBar = $('#dashboardMockAccuracyBar');
  const scoreTrack = $('#dashboardMockAccuracyTrack');
  if (score) score.textContent = mockAccuracy === null ? '—' : Math.round(mockAccuracy) + '%';
  if (scoreDetail) {
    scoreDetail.textContent = latestMock
      ? Number(latestMock.correct || 0).toLocaleString('vi-VN') + '/' + Number(latestMock.questions || 0).toLocaleString('vi-VN') + ' câu đúng'
      : 'Chưa có bài thi thử hoàn thành';
  }
  if (scoreNote) {
    scoreNote.textContent = latestMock
      ? 'Tỷ lệ đúng bài thi thử gần nhất · không phải điểm TOEIC quy đổi'
      : 'Chưa có kết quả thi thử để hiển thị';
  }
  if (scoreBar) scoreBar.style.width = mockAccuracy === null ? '0%' : mockAccuracy + '%';
  if (scoreTrack) {
    scoreTrack.setAttribute('aria-valuenow', String(Math.round(mockAccuracy || 0)));
    scoreTrack.setAttribute('aria-valuetext', mockAccuracy === null ? 'Chưa có dữ liệu' : Math.round(mockAccuracy) + '% câu đúng');
  }

  const validIds = new Set((state.words || []).map(word => word.id));
  const progressEntries = Object.entries(state.progress || {}).filter(([id]) => validIds.has(id)).map(([, value]) => value || {});
  const reviewed = progressEntries.reduce((sum, item) => sum + (Number(item.reviewCount) || 0), 0);
  const correct = progressEntries.reduce((sum, item) => sum + (Number(item.correctCount) || 0), 0);
  const mastered = progressEntries.filter(item => (Number(item.streak) || 0) >= 3).length;
  const coverage = state.words && state.words.length ? mastered / state.words.length : 0;
  const accuracyRate = reviewed ? correct / reviewed : 0;
  const referenceIndex = Math.min(100, Math.round(coverage * 75 + accuracyRate * 25));
  const referenceBand = !reviewed ? null : referenceIndex >= 72 ? 'B2' : referenceIndex >= 48 ? 'B1' : referenceIndex >= 24 ? 'A2' : 'A1';
  const bandLabel = $('#dashboardLearningBand');
  if (bandLabel) bandLabel.textContent = referenceBand ? referenceBand + ' hiện tại' : 'Chưa đủ dữ liệu';
  const bandNote = $('#dashboardLearningBandNote');
  if (bandNote) {
    bandNote.textContent = referenceBand
      ? 'Chỉ số tham chiếu nội bộ · ' + mastered.toLocaleString('vi-VN') + ' từ đạt chuỗi ghi nhớ'
      : 'Cần có lượt ôn tập trước khi xác định mức tham chiếu.';
  }
  const levelRank = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
  $$('.figma-cefr-level').forEach(node => {
    node.classList.toggle('is-current', Boolean(referenceBand) && node.dataset.level === referenceBand);
    node.classList.toggle('is-past', Boolean(referenceBand) && levelRank[node.dataset.level] < levelRank[referenceBand]);
  });

  const rank = { 'PRE-A1': 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const selected = state.foundationStartLevel || 'ALL';
  const allLessons = Array.isArray(state.foundationLessons) ? state.foundationLessons : [];
  const roadmapLessons = selected === 'ALL'
    ? allLessons
    : allLessons.filter(lesson => (rank[lesson.level] === undefined ? 99 : rank[lesson.level]) >= (rank[selected] || 0));
  const completedLessons = roadmapLessons.filter(lesson =>
    summarizeFoundationLesson(state.foundationProgress || {}, lesson.id).status === 'practice_threshold_met'
  ).length;
  const roadmapPercent = roadmapLessons.length ? Math.round((completedLessons / roadmapLessons.length) * 100) : null;
  const roadmapLabel = $('#dashboardRoadmapLabel');
  if (roadmapLabel) roadmapLabel.textContent = selected === 'ALL' ? 'Tất cả cấp độ' : 'Từ ' + selected + ' trở lên';
  const roadmapCount = $('#dashboardRoadmapCount');
  if (roadmapCount) roadmapCount.textContent = roadmapPercent === null ? 'Chưa có dữ liệu' : completedLessons + ' / ' + roadmapLessons.length + ' bài';
  const roadmapBar = $('#dashboardRoadmapBar');
  if (roadmapBar) roadmapBar.style.width = roadmapPercent === null ? '0%' : roadmapPercent + '%';
  const roadmapTrack = $('#dashboardRoadmapTrack');
  if (roadmapTrack) {
    roadmapTrack.setAttribute('aria-valuenow', String(roadmapPercent || 0));
    roadmapTrack.setAttribute('aria-valuetext', roadmapPercent === null ? 'Chưa có dữ liệu' : roadmapPercent + '% hoàn thành');
  }
  const nextLesson = roadmapLessons.find(lesson =>
    summarizeFoundationLesson(state.foundationProgress || {}, lesson.id).status !== 'practice_threshold_met'
  );
  const roadmapHint = $('#dashboardRoadmapHint');
  if (roadmapHint) {
    roadmapHint.textContent = roadmapPercent === null
      ? 'Chưa có bài học trong lộ trình để tính tiến độ.'
      : nextLesson ? 'Bài tiếp theo: ' + nextLesson.title : 'Bạn đã đạt ngưỡng cho tất cả bài trong phạm vi này.';
  }

  const listeningPercent = dashboardSkillCoverage(state.listening, state.listeningProgress, ['Part 1', 'Part 2', 'Part 3', 'Part 4']);
  const readingPercent = dashboardSkillCoverage(state.readings, state.readingProgress, ['Part 5', 'Part 6', 'Part 7']);
  dashboardSetSkill('Listening', listeningPercent, listeningPercent === null ? 'Chưa có câu hỏi Listening khả dụng' : 'Tỷ lệ câu hỏi đã hoàn thành');
  dashboardSetSkill('Reading', readingPercent, readingPercent === null ? 'Chưa có câu hỏi Reading khả dụng' : 'Tỷ lệ câu hỏi đã hoàn thành');
  dashboardSetSkill('Speaking', null, 'Chưa có dữ liệu trong ứng dụng');
  dashboardSetSkill('Writing', null, 'Chưa có dữ liệu trong ứng dụng');

  dashboardRenderWeeklyActivity(now);
}

export function updateOverview() {
  const totalDataFooter = $('#totalDataFooter');
  if (totalDataFooter) totalDataFooter.textContent = (state.words || []).length.toLocaleString('vi-VN');
  if (state.progress) uiRefs.handlers.updatePracticeStats?.();
  renderToeicPartInsights();
  renderLearningObjectiveProgress();
  renderExamWorkspaceMatrix();
  renderDashboardFigmaOverview();
}
