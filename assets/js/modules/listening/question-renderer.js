// Listening Question Model & Renderer Contract — Layer C helper.
// Supports TOEIC choice items AND 11 IELTS Listening question types
// (including SUMMARY_COMPLETION and MULTIPLE_CHOICE_MULTI) without forcing A-D.

import { IELTS_QUESTION_TYPES } from './profiles.js';

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const ALL_LISTENING_QUESTION_TYPES = Object.freeze([...new Set(['MULTIPLE_CHOICE', ...IELTS_QUESTION_TYPES])]);

const TEXT_INPUT_TYPES = new Set([
  'FORM_COMPLETION',
  'NOTE_COMPLETION',
  'SUMMARY_COMPLETION',
  'TABLE_COMPLETION',
  'FLOW_CHART_COMPLETION',
  'SENTENCE_COMPLETION',
  'SHORT_ANSWER'
]);

export function validateListeningQuestionModel(q, profile = null) {
  const errors = [];
  if (!q || typeof q !== 'object') return { valid: false, errors: ['Question must be an object.'] };
  const qType = String(q.questionType || 'MULTIPLE_CHOICE').toUpperCase();
  if (profile?.supportedQuestionTypes && !profile.supportedQuestionTypes.includes(qType)) {
    errors.push(`Question type "${qType}" is not supported by profile "${profile.id}".`);
  }
  if (!ALL_LISTENING_QUESTION_TYPES.includes(qType)) {
    errors.push(`Unsupported listening questionType: ${qType}`);
  }
  const hasChoices = Array.isArray(q.choices) && q.choices.length > 0;
  const hasAccepted = Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0;
  const hasAnswerIndex = Number.isInteger(q.answerIndex) && q.answerIndex >= 0;

  if (TEXT_INPUT_TYPES.has(qType)) {
    if (!hasAccepted && !q.manualReviewRequired) {
      errors.push(`${qType} requires acceptedAnswers[] or manualReviewRequired=true.`);
    }
    if (q.wordLimit !== undefined && (!Number.isInteger(q.wordLimit) || q.wordLimit < 1)) {
      errors.push(`Invalid wordLimit: ${q.wordLimit}`);
    }
  } else if (qType === 'MULTIPLE_CHOICE_MULTI') {
    if (!hasChoices || q.choices.length < 2) {
      errors.push('MULTIPLE_CHOICE_MULTI requires at least 2 choices[].');
    }
    if (!hasAccepted && !Array.isArray(q.acceptedIndices)) {
      errors.push('MULTIPLE_CHOICE_MULTI requires acceptedAnswers[] or acceptedIndices[].');
    }
    if (q.maxSelections !== undefined && (!Number.isInteger(q.maxSelections) || q.maxSelections < 2)) {
      errors.push(`Invalid maxSelections for MULTIPLE_CHOICE_MULTI: ${q.maxSelections}`);
    }
  } else if (qType === 'MATCHING' || qType === 'PLAN_MAP_DIAGRAM_LABELLING') {
    if (!hasChoices && !Array.isArray(q.options) && !hasAccepted) {
      errors.push(`${qType} requires options/choices or acceptedAnswers.`);
    }
  } else {
    if (!hasChoices) errors.push('MULTIPLE_CHOICE requires non-empty choices[].');
    if (hasChoices && !hasAnswerIndex && !hasAccepted) {
      errors.push('MULTIPLE_CHOICE requires answerIndex or acceptedAnswers[].');
    }
  }
  return { valid: errors.length === 0, errors, questionType: qType };
}

/**
 * Render safe HTML markup for any supported TOEIC or IELTS listening question.
 */
export function renderListeningQuestion(q, opts = {}) {
  const qType = String(q?.questionType || 'MULTIPLE_CHOICE').toUpperCase();
  const prompt = escHtml(q?.prompt || q?.question || '');
  const qNum = Number.isInteger(opts.questionNumber) ? `<b>${opts.questionNumber}.</b> ` : '';
  const disabled = opts.disabled ? ' disabled' : '';
  const userVal = opts.value !== undefined && opts.value !== null ? String(opts.value) : '';
  const nameAttr = escHtml(opts.inputName || q?.id || 'lq');
  const limitHint = q?.wordLimit
    ? `<small class="mut sm" data-word-limit="${q.wordLimit}">Max ${q.wordLimit} word${q.wordLimit === 1 ? '' : 's'}${q.allowNumbers ? ' and/or a number' : ''}</small>`
    : '';
  const unitHint = q?.unitHint ? `<small class="mut sm">Unit: ${escHtml(q.unitHint)}</small>` : '';

  if (qType === 'SUMMARY_COMPLETION' && q?.summaryContext) {
    return `<div class="lis-q-item" data-q-type="${escHtml(qType)}">
      <p class="wrap mut sm" data-summary-context="1">${escHtml(q.summaryContext)}</p>
      <label class="wrap" for="${nameAttr}">${qNum}${prompt}</label>
      <div class="row" style="gap:8px;margin-top:6px">
        <input id="${nameAttr}" name="${nameAttr}" type="text" class="field" value="${escHtml(userVal)}" placeholder="Complete the summary"${disabled}>
        ${limitHint}${unitHint}
      </div>
    </div>`;
  }

  if (TEXT_INPUT_TYPES.has(qType)) {
    return `<div class="lis-q-item" data-q-type="${escHtml(qType)}">
      <label class="wrap" for="${nameAttr}">${qNum}${prompt}</label>
      <div class="row" style="gap:8px;margin-top:6px">
        <input id="${nameAttr}" name="${nameAttr}" type="text" class="field" value="${escHtml(userVal)}" placeholder="Type your answer"${disabled}>
        ${limitHint}${unitHint}
      </div>
    </div>`;
  }

  if (qType === 'MULTIPLE_CHOICE_MULTI') {
    const choices = Array.isArray(q?.choices) ? q.choices : [];
    const picked = new Set((Array.isArray(opts.value) ? opts.value : (userVal ? userVal.split(',') : [])).map(v => String(v).trim().toUpperCase()));
    const maxSel = Number.isInteger(q?.maxSelections) ? q.maxSelections : (Array.isArray(q?.acceptedAnswers) ? q.acceptedAnswers.length : 2);
    return `<div class="lis-q-item" data-q-type="${escHtml(qType)}" data-max-selections="${maxSel}">
      <p class="wrap">${qNum}${prompt} <small class="mut sm">(Choose ${maxSel})</small></p>
      <div class="stack" style="gap:6px;margin-top:6px">
        ${choices.map((c, i) => {
          const ltr = 'ABCDEFGH'[i] || String(i + 1);
          const checked = picked.has(ltr) ? ' checked' : '';
          return `<label class="opt row" style="gap:8px;cursor:pointer"><input type="checkbox" name="${nameAttr}" value="${ltr}"${checked}${disabled}><b>${ltr}</b><span class="wrap">${escHtml(c)}</span></label>`;
        }).join('')}
      </div>
    </div>`;
  }

  if (qType === 'MATCHING' || qType === 'PLAN_MAP_DIAGRAM_LABELLING') {
    const optsList = Array.isArray(q?.options) ? q.options : (Array.isArray(q?.choices) ? q.choices : []);
    const mapImg = q?.diagramUrl
      ? `<img class="listening-image" src="${escHtml(q.diagramUrl)}" alt="${escHtml(q.diagramAlt || 'Diagram')}" loading="lazy" decoding="async">`
      : '';
    return `<div class="lis-q-item" data-q-type="${escHtml(qType)}">
      ${mapImg}
      <label class="wrap" for="${nameAttr}">${qNum}${prompt}</label>
      <select id="${nameAttr}" name="${nameAttr}" class="field"${disabled}>
        <option value="">Select…</option>
        ${optsList.map((o, i) => {
          const val = String(o?.key ?? String.fromCharCode(65 + i));
          const lbl = String(o?.label ?? o);
          return `<option value="${escHtml(val)}"${userVal === val ? ' selected' : ''}>${escHtml(val)} — ${escHtml(lbl)}</option>`;
        }).join('')}
      </select>
    </div>`;
  }

  const choices = Array.isArray(q?.choices) ? q.choices : [];
  return `<div class="lis-q-item" data-q-type="${escHtml(qType)}">
    <p class="wrap">${qNum}${prompt}</p>
    <div class="stack" style="gap:6px;margin-top:6px">
      ${choices.map((c, i) => {
        const ltr = 'ABCD'[i] || String(i + 1);
        return `<button type="button" class="opt${String(i) === userVal ? ' sel' : ''}" data-q-choice="${i}"${disabled}><b>${ltr}</b><span class="wrap">${escHtml(c)}</span></button>`;
      }).join('')}
    </div>
  </div>`;
}
