import { $, icon, state, escapeHtml, normalizeText, normalizedAnswer, displayWord, COMPACT_LAYOUT_MEDIA_QUERY } from '../core/state.js?__release=2.96.6';
import { downloadFile, dbSet, dbDelete } from '../core/storage.js?__release=2.96.6';
import { renderModuleHealthDashboard } from '../core/release-loader.js?__release=2.96.6';
import {
  getPrimarySense,
  posMarkup,
  topicsMarkup,
  sortWords,
  normalizeRecord,
  emptyPersonalVocabulary,
  recordSignature,
  rebuildEffectiveWords,
  getWordSource,
  updateStorageLabel,
  persistPersonalVocabulary,
  parseCSV,
  csvEscape
} from '../core/vocabulary.js?__release=2.96.6';
import { updateOverview } from './dashboard.js?__release=2.96.6';
import { renderDictionary } from './dictionary.js?__release=2.96.6';
import { renderQuestion } from './practice.js?__release=2.96.6';
import { toast, confirmToast } from './toast.js?__release=2.96.6';

export function renderDataTable() {
  const q = normalizeText($('#dataSearch').value);
  const letter = $('#dataLetterFilter').value;
  const topic = $('#dataTopicFilter').value;
  const pos = $('#dataPosFilter').value;
  const source = $('#dataSourceFilter')?.value || 'all';
  const list = sortWords(
    state.words.filter(w => {
      const origin = getWordSource(w.id);
      if (source === 'base' && origin !== 'base') return false;
      if (source === 'personal' && !['personal-add', 'personal-edit'].includes(origin)) return false;
      if (source === 'overrides' && origin !== 'personal-edit') return false;
      if (letter && w.word[0].toUpperCase() !== letter) return false;
      if (topic && !w.topics.includes(topic)) return false;
      if (pos && !w.senses.some(s => s.pos.split('/').includes(pos))) return false;
      return !q || normalizeText([w.word, ...w.senses.flatMap(s => [s.meaning_vi, s.definition_en, ...s.synonyms, ...s.antonyms]), ...w.topics].join(' ')).includes(q);
    })
  );
  $('#dataCount').textContent = `${list.length.toLocaleString('vi-VN')} / ${state.words.length.toLocaleString('vi-VN')} từ`;
  const compactLayout = window.matchMedia(COMPACT_LAYOUT_MEDIA_QUERY).matches;
  const tableBody = $('#dataTableBody');
  tableBody.replaceChildren();
  if (!compactLayout) {
    tableBody.innerHTML = list
      .map(w => {
        const s = getPrimarySense(w);
        const origin = getWordSource(w.id);
        const sourceLabel = origin === 'base' ? 'GỐC · CHỈ ĐỌC' : origin === 'personal-edit' ? 'CÁ NHÂN · BẢN RIÊNG' : 'CÁ NHÂN · TỰ THÊM';
        const actions =
          origin === 'base'
            ? `<button class="row-action row-action-create" data-edit="${escapeHtml(w.id)}">Tạo bản cá nhân</button>`
            : `<div class="row-actions"><button class="row-action icon-action" data-edit="${escapeHtml(w.id)}" title="Sửa dữ liệu cá nhân" aria-label="Sửa ${escapeHtml(displayWord(w.word))}">${icon('edit')}</button><button class="row-action icon-action danger-text" data-delete="${escapeHtml(w.id)}" title="Xóa khỏi thiết bị này" aria-label="Xóa ${escapeHtml(displayWord(w.word))}">${icon('trash')}</button></div>`;
        return `<tr><td><button class="word-name" data-detail="${escapeHtml(w.id)}">${escapeHtml(displayWord(w.word))}</button><span class="word-ipa">${escapeHtml(w.phonetic?.us || '')}</span><span class="source-badge ${origin}">${sourceLabel}</span></td><td>${posMarkup(w)}</td><td>${escapeHtml(s.meaning_vi || '—')}</td><td>${topicsMarkup(w.topics)}</td><td>${actions}</td></tr>`;
      })
      .join('');
  }
  const cardList = $('#dataCardList');
  if (cardList) {
    cardList.replaceChildren();
    if (compactLayout) {
      cardList.innerHTML = list
        .map(w => {
          const s = getPrimarySense(w);
          const origin = getWordSource(w.id);
          const sourceLabel = origin === 'base' ? 'GỐC · CHỈ ĐỌC' : origin === 'personal-edit' ? 'CÁ NHÂN · BẢN RIÊNG' : 'CÁ NHÂN · TỰ THÊM';
          const actions =
            origin === 'base'
              ? `<button type="button" class="row-action row-action-create" data-edit="${escapeHtml(w.id)}">Tạo bản cá nhân</button>`
              : `<div class="row-actions"><button type="button" class="row-action icon-action" data-edit="${escapeHtml(w.id)}" title="Sửa dữ liệu cá nhân" aria-label="Sửa ${escapeHtml(displayWord(w.word))}">${icon('edit')}</button><button type="button" class="row-action icon-action danger-text" data-delete="${escapeHtml(w.id)}" title="Xóa khỏi thiết bị này" aria-label="Xóa ${escapeHtml(displayWord(w.word))}">${icon('trash')}</button></div>`;
          return `<article class="word-card data-word-card"><div class="data-word-card-head"><div><button type="button" class="word-name" data-detail="${escapeHtml(w.id)}">${escapeHtml(displayWord(w.word))}</button><span class="word-ipa">${escapeHtml(w.phonetic?.us || '')}</span></div><span class="source-badge ${origin}">${sourceLabel}</span></div><div class="word-meaning">${escapeHtml(s.meaning_vi || '—')}</div><div class="data-word-card-meta">${posMarkup(w)}${topicsMarkup(w.topics)}</div><div class="data-word-card-actions">${actions}</div></article>`;
        })
        .join('');
    }
  }
  $('#dataEmpty').hidden = list.length > 0;
  updateStorageLabel();
  renderModuleHealthDashboard();
}

export async function deleteWord(id) {
  const item = state.words.find(w => w.id === id);
  if (!item) return;
  const origin = getWordSource(id);
  const message =
    origin === 'base'
      ? `Ẩn từ gốc “${displayWord(item.word)}” trên thiết bị này? Dữ liệu gốc trên GitHub không bị xóa.`
      : `Xóa “${displayWord(item.word)}” khỏi từ vựng cá nhân trên thiết bị này?`;
  confirmToast(
    message,
    async () => {
      if (state.baseWords.some(w => w.id === id)) {
        state.personalVocabulary.deletedBaseIds.push(id);
        delete state.personalVocabulary.overrides[id];
        delete state.personalVocabulary.overrideBaseSigs[id];
      } else {
        state.personalVocabulary.additions = state.personalVocabulary.additions.filter(w => w.id !== id);
      }
      await persistPersonalVocabulary();
      updateOverview();
      renderDictionary();
      renderDataTable();
      renderQuestion();
      toast('Đã cập nhật danh sách từ vựng cá nhân.');
    },
    { confirmLabel: origin === 'base' ? 'Ẩn từ trên thiết bị' : 'Xóa từ cá nhân', variant: 'danger' }
  );
}

export function personalExportRecords() {
  return sortWords([...state.personalVocabulary.additions, ...Object.values(state.personalVocabulary.overrides)]);
}

export function exportJSON() {
  const payload = {
    schemaVersion: 3,
    exportedAt: new Date().toISOString(),
    type: 'TOEIC_PERSONAL_VOCABULARY',
    note: 'Chỉ chứa thay đổi cá nhân; không bao gồm dữ liệu từ điển gốc của GitHub.',
    personalVocabulary: state.personalVocabulary,
    words: personalExportRecords()
  };
  downloadFile('toeic-personal-vocabulary.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  toast('Đã xuất dữ liệu từ vựng cá nhân.');
}

export function exportCSV() {
  const headers = ['id', 'word', 'ipa', 'pos', 'meaning_vi', 'definition_en', 'synonyms', 'antonyms', 'topics', 'example_en', 'example_vi', 'collocations', 'source'];
  const rows = personalExportRecords().map(w => {
    const sense = getPrimarySense(w);
    return [
      w.id,
      w.word,
      w.phonetic?.us || '',
      sense.pos,
      sense.meaning_vi,
      sense.definition_en,
      (sense.synonyms || []).join('|'),
      (sense.antonyms || []).join('|'),
      w.topics.join('|'),
      w.examples?.[0]?.en || '',
      w.examples?.[0]?.vi || '',
      w.collocations.join('|'),
      state.baseWords.some(b => b.id === w.id) ? 'override' : 'personal-add'
    ];
  });
  const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(csvEscape).join(',')).join('\r\n');
  downloadFile('toeic-personal-vocabulary.csv', csv, 'text/csv;charset=utf-8');
  toast('Đã xuất tệp từ vựng cá nhân CSV.');
}

export async function importFile(file) {
  const text = await file.text();
  let imported;
  let personalPayload = null;
  if (file.name.toLowerCase().endsWith('.csv')) imported = parseCSV(text.replace(/^\uFEFF/, ''));
  else {
    const parsed = JSON.parse(text);
    personalPayload = parsed.personalVocabulary || null;
    imported = Array.isArray(parsed) ? parsed : parsed.words || [];
  }
  if (personalPayload && Array.isArray(personalPayload.additions) && personalPayload.overrides) {
    const merged = emptyPersonalVocabulary();
    const importedBaseSigs = personalPayload.overrideBaseSigs || {};
    for (const raw of personalPayload.additions) {
      const base = state.baseWords.find(b => b.id === raw?.id || normalizedAnswer(b.word) === normalizedAnswer(raw?.word));
      const rec = normalizeRecord(raw, { baseRecord: base || null });
      if (base) {
        merged.overrides[base.id] = { ...rec, id: base.id };
        merged.overrideBaseSigs[base.id] = importedBaseSigs[rec.id] || recordSignature(base);
      } else {
        merged.additions.push(rec);
      }
    }
    for (const [id, raw] of Object.entries(personalPayload.overrides)) {
      const base = state.baseWords.find(b => b.id === id);
      if (base) {
        merged.overrides[id] = normalizeRecord({ ...raw, id }, { baseRecord: base });
        merged.overrideBaseSigs[id] = importedBaseSigs[id] || recordSignature(base);
      }
    }
    merged.deletedBaseIds = (personalPayload.deletedBaseIds || []).filter(id => state.baseWords.some(b => b.id === id));
    state.personalVocabulary = merged;
  } else {
    if (!Array.isArray(imported) || !imported.length) throw new Error('Không tìm thấy danh sách từ vựng trong tệp.');
    for (const raw of imported) {
      const base = state.baseWords.find(b => b.id === raw?.id || normalizedAnswer(b.word) === normalizedAnswer(raw?.word));
      const rec = normalizeRecord(raw, { baseRecord: base || null });
      if (base) {
        rec.id = base.id;
        state.personalVocabulary.overrides[base.id] = rec;
        state.personalVocabulary.overrideBaseSigs[base.id] = recordSignature(base);
      } else {
        const old = state.personalVocabulary.additions.findIndex(w => w.id === rec.id || normalizedAnswer(w.word) === normalizedAnswer(rec.word));
        if (old >= 0) state.personalVocabulary.additions[old] = rec;
        else state.personalVocabulary.additions.push(rec);
      }
    }
  }
  await persistPersonalVocabulary();
  updateOverview();
  renderDictionary();
  renderDataTable();
  toast('Import dữ liệu cá nhân hoàn tất. Dữ liệu gốc GitHub không bị thay đổi.');
}

export async function resetWorkspace() {
  confirmToast(
    'Xóa toàn bộ từ vựng cá nhân trên thiết bị này và hiển thị lại kho gốc GitHub? Dữ liệu học tập không bị xóa.',
    async () => {
      state.personalVocabulary = emptyPersonalVocabulary();
      await dbSet('personalVocabulary', state.personalVocabulary);
      await dbDelete('workspace');
      rebuildEffectiveWords();
      updateStorageLabel();
      updateOverview();
      renderDictionary();
      renderDataTable();
      toast('Đã xóa dữ liệu từ vựng cá nhân; kho gốc được khôi phục.');
    },
    { confirmLabel: 'Xóa dữ liệu cá nhân', variant: 'danger', cancelLabel: 'Giữ dữ liệu' }
  );
}
