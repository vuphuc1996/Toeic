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

export function updateOverview() {
  const totalDataFooter = $('#totalDataFooter');
  if (totalDataFooter) totalDataFooter.textContent = (state.words || []).length.toLocaleString('vi-VN');
  if (state.progress) uiRefs.handlers.updatePracticeStats?.();
  renderToeicPartInsights();
  renderLearningObjectiveProgress();
  renderExamWorkspaceMatrix();
}
