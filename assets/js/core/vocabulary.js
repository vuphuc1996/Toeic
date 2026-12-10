import {
  $,
  state,
  uiRefs,
  escapeHtml,
  normalizeText,
  normalizedAnswer,
  displayWord,
  FLASH_TOPIC_GROUPS
} from './state.js?__release=2.96.6';
import { dbGet, dbSet } from './storage.js?__release=2.96.6';
import { normalizeCefrLevel, normalizeSenseCefr, matchesCefrFilter } from '../vocabulary-cefr.js?__release=2.96.6';
import { detectLegacyReleaseAdditionRepair } from '../vocabulary-release-integrity.js?__release=2.96.6';
import { ensurePracticeProgress } from '../practice-progress.js?__release=2.96.6';

export function getPrimarySense(item) {
  return item?.senses?.[0] || { pos: '', meaning_vi: '', definition_en: '', synonyms: [], antonyms: [] };
}

export function getAllPos(item) {
  return [...new Set((item?.senses || []).map(s => s.pos).filter(Boolean))];
}

export function topicsMarkup(topics = []) {
  return `<div class="topic-list">${topics.slice(0, 3).map(t => `<span class="topic-tag">${escapeHtml(t)}</span>`).join('')}${topics.length > 3 ? `<span class="topic-tag">+${topics.length - 3}</span>` : ''}</div>`;
}

export function posMarkup(item) {
  return getAllPos(item).map(p => `<span class="pos-tag">${escapeHtml(p)}</span>`).join(' ') || '<span class="pos-tag">—</span>';
}

export function posDisplayLabel(pos = '') {
  const labels = {
    n: 'Danh từ',
    v: 'Động từ',
    adj: 'Tính từ',
    adv: 'Trạng từ',
    prep: 'Giới từ',
    pron: 'Đại từ',
    conj: 'Liên từ',
    det: 'Từ hạn định',
    aux: 'Trợ động từ',
    interj: 'Thán từ',
    num: 'Số từ'
  };
  return (
    String(pos || '—')
      .split(/[\/,\s]+/)
      .filter(Boolean)
      .map(code => labels[code.toLowerCase()] || code.toUpperCase())
      .join(' / ') || 'Chưa phân loại'
  );
}

export function posCodes(pos = '') {
  return String(pos || '')
    .toLowerCase()
    .split(/[\/,\s]+/)
    .filter(Boolean);
}

export function sortWords(words) {
  return [...words].sort((a, b) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' }));
}

export function normalizeRecord(raw, { requireCefr = false, baseRecord = null } = {}) {
  if (!raw || typeof raw !== 'object') throw new Error('Bản ghi không hợp lệ.');
  const word = String(raw.word || '').trim();
  if (!word) throw new Error('Thiếu trường word.');
  const id = String(raw.id || `${normalizeText(word).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`).trim();
  let senses = Array.isArray(raw.senses) ? raw.senses : [];
  if (!senses.length && (raw.meaning_vi || raw.pos)) {
    senses = [
      {
        pos: String(raw.pos || ''),
        meaning_vi: String(raw.meaning_vi || ''),
        definition_en: String(raw.definition_en || ''),
        synonyms: raw.synonyms || [],
        antonyms: raw.antonyms || []
      }
    ];
  }
  senses = senses.map((sense, index) => {
    const ownSenseCefr = normalizeSenseCefr(sense, { required: requireCefr, context: `Từ "${word}", nghĩa ${index + 1}` });
    const inheritedSenseCefr = ownSenseCefr || normalizeSenseCefr(baseRecord?.senses?.[index]);
    return {
      pos: String(sense.pos || ''),
      cefr_level: inheritedSenseCefr,
      meaning_vi: String(sense.meaning_vi || ''),
      definition_en: String(sense.definition_en || ''),
      synonyms: Array.isArray(sense.synonyms) ? sense.synonyms : String(sense.synonyms || '').split(',').map(x => x.trim()).filter(Boolean),
      antonyms: Array.isArray(sense.antonyms) ? sense.antonyms : String(sense.antonyms || '').split(',').map(x => x.trim()).filter(Boolean)
    };
  });
  if (!senses.length) throw new Error(`Từ "${word}" cần có ít nhất một nghĩa hoặc loại từ.`);
  const cefr_level = normalizeCefrLevel(raw.cefr_level || raw.level || baseRecord?.cefr_level || '', { required: requireCefr, context: `Từ "${word}"` });
  const topics = Array.isArray(raw.topics) ? raw.topics : String(raw.topics || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
  const examples = Array.isArray(raw.examples) ? raw.examples : [];
  return {
    id,
    word,
    cefr_level,
    level_basis: String(raw.level_basis || 'editorial-estimate'),
    phonetic: raw.phonetic && typeof raw.phonetic === 'object' ? raw.phonetic : { us: String(raw.ipa || '') },
    senses,
    topics: [...new Set(topics)],
    word_family: Array.isArray(raw.word_family) ? raw.word_family : [],
    verb_forms: raw.verb_forms && typeof raw.verb_forms === 'object' ? raw.verb_forms : null,
    examples: examples
      .map(e => ({
        en: String(e.en || ''),
        vi: String(e.vi || ''),
        sense_index: Number.isInteger(e.sense_index) && e.sense_index >= 0 && e.sense_index < senses.length ? e.sense_index : 0
      }))
      .sort((a, b) => a.sense_index - b.sense_index),
    collocations: Array.isArray(raw.collocations) ? raw.collocations : String(raw.collocations || '').split(',').map(x => x.trim()).filter(Boolean)
  };
}

export function emptyPersonalVocabulary() {
  return { schemaVersion: 3, additions: [], overrides: {}, overrideBaseSigs: {}, deletedBaseIds: [] };
}

export function recordSignature(record) {
  const normalized = normalizeRecord(record);
  return JSON.stringify({ ...normalized, senses: normalized.senses.map(({ cefr_level, ...sense }) => sense) });
}

export function rebuildTopicWordIndex() {
  const index = new Map();
  const groupsBySource = new Map();
  for (const group of FLASH_TOPIC_GROUPS) {
    for (const sourceId of group.sources) {
      let groups = groupsBySource.get(sourceId);
      if (!groups) {
        groups = [];
        groupsBySource.set(sourceId, groups);
      }
      groups.push(group.id);
    }
  }
  for (const word of state.words || []) {
    const topics = new Set(Array.isArray(word.topics) ? word.topics : []);
    const matchedGroups = new Set();
    for (const topicId of topics) {
      let words = index.get(topicId);
      if (!words) {
        words = [];
        index.set(topicId, words);
      }
      words.push(word);
      for (const groupId of groupsBySource.get(topicId) || []) matchedGroups.add(groupId);
    }
    for (const groupId of matchedGroups) {
      let words = index.get(groupId);
      if (!words) {
        words = [];
        index.set(groupId, words);
      }
      words.push(word);
    }
  }
  state.topicWordIndex = index;
}

export function rebuildEffectiveWords() {
  const personal = state.personalVocabulary || emptyPersonalVocabulary();
  const deleted = new Set(personal.deletedBaseIds || []);
  const overrides = personal.overrides || {};
  const used = new Set();
  const merged = [];
  state.wordSources = new Map();
  state.staleOverrideIds = [];
  for (const base of state.baseWords) {
    if (deleted.has(base.id)) continue;
    const override = overrides[base.id];
    const item = override ? normalizeRecord(override, { baseRecord: base }) : base;
    if (override) {
      const savedSig = personal.overrideBaseSigs?.[base.id];
      if (savedSig && savedSig !== recordSignature(base)) state.staleOverrideIds.push(base.id);
    }
    merged.push(item);
    used.add(item.id);
    state.wordSources.set(item.id, override ? 'personal-edit' : 'base');
  }
  for (const raw of personal.additions || []) {
    const item = normalizeRecord(raw);
    if (used.has(item.id)) continue;
    if (merged.some(w => normalizedAnswer(w.word) === normalizedAnswer(item.word))) continue;
    merged.push(item);
    used.add(item.id);
    state.wordSources.set(item.id, 'personal-add');
  }
  state.words = sortWords(merged);
  rebuildTopicWordIndex();
  uiRefs.handlers.renderTopicShowcase?.();
  uiRefs.handlers.renderDictionaryAlphabet?.();
  state.localWorkspace =
    Object.keys(personal.overrides || {}).length > 0 ||
    (personal.additions || []).length > 0 ||
    (personal.deletedBaseIds || []).length > 0;
  const staleNote = $('#staleOverrideNote');
  if (staleNote) {
    staleNote.hidden = !state.staleOverrideIds.length;
    staleNote.textContent = state.staleOverrideIds.length
      ? `${state.staleOverrideIds.length} bản ghi cá nhân đang dựa trên phiên bản từ điển gốc cũ. Nội dung cá nhân vẫn được giữ nguyên; hãy mở từng từ để đối chiếu trước khi khôi phục bản gốc.`
      : '';
  }
}

export async function loadPersonalVocabulary() {
  const saved = await dbGet('personalVocabulary');
  if (saved && typeof saved === 'object' && Array.isArray(saved.additions) && saved.overrides && Array.isArray(saved.deletedBaseIds)) {
    const overrides = Object.fromEntries(
      Object.entries(saved.overrides).map(([id, record]) => [
        id,
        normalizeRecord(record, { baseRecord: state.baseWords.find(base => base.id === id) || null })
      ])
    );
    const overrideBaseSigs = { ...(saved.overrideBaseSigs || {}) };
    let baseSignatureMigrationNeeded = Number(saved.schemaVersion || 2) < 3 || !saved.overrideBaseSigs;
    for (const id of Object.keys(overrides)) {
      if (!overrideBaseSigs[id]) {
        const base = state.baseWords.find(w => w.id === id);
        if (base) {
          overrideBaseSigs[id] = recordSignature(base);
          baseSignatureMigrationNeeded = true;
        }
      }
    }
    state.personalVocabulary = {
      schemaVersion: 3,
      additions: saved.additions.map(normalizeRecord),
      overrides,
      overrideBaseSigs,
      deletedBaseIds: [...new Set(saved.deletedBaseIds.map(String))]
    };
    const legacySnapshot = await dbGet('workspace');
    const repairIds = detectLegacyReleaseAdditionRepair({
      deletedBaseIds: state.personalVocabulary.deletedBaseIds,
      legacyRecords: legacySnapshot,
      baseWords: state.baseWords,
      releaseAdditionIds: state.dataManifest?.releaseAdditionIds || [],
      previousTotalWords: state.dataManifest?.previousReleaseTotalWords,
      releaseRepairProfiles: state.dataManifest?.releaseRepairProfiles || [],
      currentTotalWords: state.dataManifest?.totalWords
    });
    if (repairIds.length) {
      const repairSet = new Set(repairIds);
      state.personalVocabulary.deletedBaseIds = state.personalVocabulary.deletedBaseIds.filter(id => !repairSet.has(id));
      state.vocabularyMigrationRestoredCount = repairIds.length;
      baseSignatureMigrationNeeded = true;
    }
    if (baseSignatureMigrationNeeded) await dbSet('personalVocabulary', state.personalVocabulary);
  } else {
    const legacy = await dbGet('workspace');
    const personal = emptyPersonalVocabulary();
    if (Array.isArray(legacy)) {
      const baseById = new Map(state.baseWords.map(w => [w.id, w]));
      const baseByWord = new Map(state.baseWords.map(w => [normalizedAnswer(w.word), w]));
      for (const raw of legacy) {
        let record;
        try {
          record = normalizeRecord(raw);
        } catch {
          continue;
        }
        const base = baseById.get(record.id) || baseByWord.get(normalizedAnswer(record.word));
        if (base) record = normalizeRecord(raw, { baseRecord: base });
        if (base) {
          record.id = base.id;
          if (recordSignature(record) !== recordSignature(base)) {
            personal.overrides[base.id] = record;
            personal.overrideBaseSigs[base.id] = recordSignature(base);
          }
        } else {
          personal.additions.push(record);
        }
      }
      personal.deletedBaseIds = [];
      await dbSet('personalVocabulary', personal);
    }
    state.personalVocabulary = personal;
  }
  rebuildEffectiveWords();
}

export function getWordSource(id) {
  return state.wordSources.get(id) || 'base';
}

export function sourceBadgeMarkup(id) {
  const source = getWordSource(id);
  const label = source === 'base' ? 'TỪ ĐIỂN GỐC' : source === 'personal-edit' ? 'BẢN CÁ NHÂN' : 'TỪ CÁ NHÂN';
  return `<span class="source-badge ${source}">${label}</span>`;
}

export function personalRecordCount() {
  return (
    (state.personalVocabulary.additions || []).length +
    Object.keys(state.personalVocabulary.overrides || {}).length +
    (state.personalVocabulary.deletedBaseIds || []).length
  );
}

export function updateStorageLabel() {
  const add = state.personalVocabulary.additions.length;
  const edit = Object.keys(state.personalVocabulary.overrides).length;
  const hidden = state.personalVocabulary.deletedBaseIds.length;
  const label = $('#storageLabel');
  if (label) label.textContent = `Dữ liệu cá nhân trên thiết bị: ${add} thêm · ${edit} sửa · ${hidden} ẩn từ gốc (IndexedDB)`;
}

export async function persistPersonalVocabulary() {
  state.personalVocabulary.additions = sortWords(state.personalVocabulary.additions.map(normalizeRecord));
  state.personalVocabulary.deletedBaseIds = [...new Set(state.personalVocabulary.deletedBaseIds)];
  await dbSet('personalVocabulary', state.personalVocabulary);
  rebuildEffectiveWords();
  updateStorageLabel();
}

export function filteredWords() {
  const query = normalizeText($('#dictionarySearch')?.value || '');
  const topic = $('#topicFilter')?.value || '';
  const pos = $('#posFilter')?.value || '';
  const level = $('#cefrFilter')?.value || '';
  const source = $('#dictionarySourceFilter')?.value || 'all';
  const candidates = topic ? state.topicWordIndex.get(topic) || [] : state.words;
  return candidates.filter(w => {
    const origin = getWordSource(w.id);
    if (source === 'base' && origin !== 'base') return false;
    if (source === 'personal' && !['personal-add', 'personal-edit'].includes(origin)) return false;
    if (state.activeLetter && w.word[0].toUpperCase() !== state.activeLetter) return false;
    if (pos && !w.senses.some(s => s.pos.split('/').includes(pos))) return false;
    if (level && !matchesCefrFilter(w, level)) return false;
    if (query) {
      const search = [
        w.word,
        w.phonetic?.us,
        ...w.senses.flatMap(s => [s.meaning_vi, s.definition_en, ...s.synonyms, ...s.antonyms]),
        ...w.topics
      ].join(' ');
      if (!normalizeText(search).includes(query)) return false;
    }
    return true;
  });
}

export function lookupWord(term) {
  const needle = normalizedAnswer(term);
  return (
    state.words.find(w => normalizedAnswer(w.word) === needle) ||
    state.words.find(w => (w.word_family || []).some(f => normalizedAnswer(f.word) === needle)) ||
    null
  );
}

export function findRelatedSources(term, relationKey = null) {
  const needle = normalizedAnswer(term);
  return state.words
    .filter(w =>
      (w.senses || []).some(s => {
        const keys = relationKey ? [relationKey] : ['synonyms', 'antonyms'];
        return keys.some(k => (s[k] || []).some(x => normalizedAnswer(x) === needle));
      })
    )
    .slice(0, 3);
}

export function choiceIdAt(question, index) {
  return Array.isArray(question?.choiceIds) ? String(question.choiceIds[index] || '') : '';
}

export function savedChoiceText(question, saved) {
  if (!saved?.answered) return '';
  if (typeof saved.choiceText === 'string' && saved.choiceText.trim()) return saved.choiceText;
  const index = Number(saved.choiceIndex);
  if (!Number.isInteger(index) || index < 0) return '';
  const legacy = question?.legacyChoices?.[index];
  if (typeof legacy === 'string') return legacy;
  return question?.choices?.[index] ?? '';
}

export function savedChoiceIsArchived(question, saved) {
  if (!saved?.answered) return false;
  const choiceId = String(saved.choiceId || '');
  if (choiceId && Array.isArray(question?.choiceIds) && question.choiceIds.includes(choiceId)) return false;
  if (choiceId && Array.isArray(question?.legacyChoiceIds) && question.legacyChoiceIds.includes(choiceId)) return true;
  const index = Number(saved.choiceIndex);
  const text = savedChoiceText(question, saved);
  return Number.isInteger(index) && index >= 0 && text !== String(question?.choices?.[index] ?? '');
}

export function savedChoiceWrongClass(question, saved, index) {
  const choiceId = String(saved?.choiceId || '');
  const selectedIndex = choiceId && Array.isArray(question?.choiceIds) ? question.choiceIds.indexOf(choiceId) : Number(saved?.choiceIndex);
  return Boolean(saved?.answered && !savedChoiceIsArchived(question, saved) && selectedIndex === index && index !== question.answerIndex);
}

export function savedChoiceHistoryMarkup(question, saved) {
  if (!savedChoiceIsArchived(question, saved)) return '';
  return `<span class="historical-choice-note">Lựa chọn đã lưu trước lần cập nhật: ${escapeHtml(savedChoiceText(question, saved))}</span>`;
}

export async function migrateChoiceIdentity() {
  const groups = [
    { progress: state.readingProgress, items: state.readings, key: 'readingProgress', questionsKey: 'questions' },
    { progress: state.listeningProgress, items: state.listening, key: 'listeningProgress', questionsKey: 'questions' },
    { progress: state.grammarProgress, items: state.grammarLessons, key: 'grammarProgress', questionsKey: 'exercises' }
  ];
  for (const group of groups) {
    let changed = false;
    for (const item of group.items) {
      const progress = ensurePracticeProgress(group.progress[item.id] || {});
      const answers = progress.answers;
      const questions = item[group.questionsKey] || [];
      const savedRecords = [
        ...Object.entries(answers),
        ...Object.entries(progress.attemptHistory).flatMap(([index, history]) =>
          (Array.isArray(history) ? history : []).map(saved => [index, saved])
        )
      ];
      for (const [rawIndex, saved] of savedRecords) {
        if (!saved?.answered) continue;
        const question = questions[Number(rawIndex)];
        if (!question) continue;
        const currentIds = Array.isArray(question.choiceIds) ? question.choiceIds : [];
        const storedId = String(saved.choiceId || '');
        if (storedId) {
          const currentIndex = currentIds.indexOf(storedId);
          if (currentIndex >= 0) {
            const oldIndex = Number(saved.choiceIndex);
            if (Number.isInteger(oldIndex) && oldIndex >= 0 && oldIndex !== currentIndex && saved.previousChoiceIndex === undefined) {
              saved.previousChoiceIndex = oldIndex;
              changed = true;
            }
            if (oldIndex !== currentIndex) {
              saved.choiceIndex = currentIndex;
              changed = true;
            }
          }
          continue;
        }
        const oldIndex = Number(saved.choiceIndex);
        if (!Number.isInteger(oldIndex) || oldIndex < 0) continue;
        const previousIds = Array.isArray(question.previousChoiceIds) ? question.previousChoiceIds : [];
        const previousChoices = Array.isArray(question.previousChoices) ? question.previousChoices : [];
        const legacyIds = Array.isArray(question.legacyChoiceIds) ? question.legacyChoiceIds : [];
        const legacyChoices = Array.isArray(question.legacyChoices) ? question.legacyChoices : [];
        if (oldIndex >= (previousIds.length || question.choices?.length || 0)) continue;
        let choiceId = '';
        let historicalText = '';
        if (previousIds[oldIndex]) {
          const legacyText = legacyChoices[oldIndex];
          const previousText = previousChoices[oldIndex];
          const archivedLegacy = Boolean(
            legacyIds[oldIndex] && typeof legacyText === 'string' && legacyText !== previousText && (!saved.choiceText || saved.choiceText === legacyText)
          );
          if (archivedLegacy) {
            choiceId = String(legacyIds[oldIndex]);
            historicalText = legacyText;
          } else {
            choiceId = String(previousIds[oldIndex]);
            historicalText = typeof previousText === 'string' ? previousText : '';
          }
        } else {
          const savedText = typeof saved.choiceText === 'string' ? saved.choiceText.trim() : '';
          const currentTextIndex = savedText ? (question.choices || []).findIndex(choice => String(choice) === savedText) : -1;
          const legacyText = legacyChoices[oldIndex];
          const hasLegacySnapshot = Boolean(legacyIds[oldIndex] && typeof legacyText === 'string' && legacyText !== question.choices?.[oldIndex]);
          if (hasLegacySnapshot && (!savedText || savedText === legacyText)) {
            choiceId = String(legacyIds[oldIndex]);
            historicalText = legacyText;
          } else if (currentTextIndex >= 0) {
            choiceId = choiceIdAt(question, currentTextIndex);
            historicalText = savedText;
          } else if (savedText) {
            continue;
          } else {
            choiceId = choiceIdAt(question, oldIndex);
            historicalText = String(question.choices?.[oldIndex] ?? '');
          }
        }
        if (!choiceId) continue;
        saved.choiceId = choiceId;
        changed = true;
        if (saved.previousChoiceIndex === undefined) {
          saved.previousChoiceIndex = oldIndex;
          changed = true;
        }
        if ((typeof saved.choiceText !== 'string' || !saved.choiceText.trim()) && historicalText) {
          saved.choiceText = historicalText;
          changed = true;
        }
        const currentIndex = currentIds.indexOf(choiceId);
        if (currentIndex >= 0 && currentIndex !== oldIndex) {
          saved.choiceIndex = currentIndex;
          changed = true;
        }
      }
    }
    if (changed) await dbSet(group.key, group.progress);
  }
}

export function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell.replace(/\r$/, ''));
    rows.push(row);
  }
  const [headers, ...items] = rows;
  return items
    .filter(r => r.some(x => x.trim()))
    .map(r => Object.fromEntries(headers.map((h, i) => [h.trim(), r[i] ?? ''])))
    .map(r => ({
      id: r.id,
      word: r.word,
      phonetic: { us: r.ipa },
      senses: [
        {
          pos: r.pos,
          meaning_vi: r.meaning_vi,
          definition_en: r.definition_en,
          synonyms: String(r.synonyms || '').split('|').filter(Boolean),
          antonyms: String(r.antonyms || '').split('|').filter(Boolean)
        }
      ],
      topics: String(r.topics || '').split('|').filter(Boolean),
      examples: [{ en: r.example_en, vi: r.example_vi }],
      collocations: String(r.collocations || '').split('|').filter(Boolean)
    }));
}
