import { $, state, icon, escapeHtml, displayWord, ALPHABET, TOPIC_ICON_BY_ID, COMPACT_LAYOUT_MEDIA_QUERY } from '../core/state.js?__release=2.96.6';
import {
  getPrimarySense,
  posMarkup,
  topicsMarkup,
  sourceBadgeMarkup,
  filteredWords
} from '../core/vocabulary.js?__release=2.96.6';
import { navigate } from './shell.js?__release=2.96.6';

export function populateFilters() {
  const options = state.categories.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`).join('');
  const topicFilter = $('#topicFilter');
  if (topicFilter) topicFilter.innerHTML = '<option value="">Tất cả chủ đề</option>' + options;
  const dataTopicFilter = $('#dataTopicFilter');
  if (dataTopicFilter) dataTopicFilter.innerHTML = '<option value="">Tất cả chủ đề</option>' + options;
  const dataLetterFilter = $('#dataLetterFilter');
  if (dataLetterFilter) {
    dataLetterFilter.innerHTML = '<option value="">Tất cả A–Z</option>' + ALPHABET.map(l => `<option value="${l}">${l}</option>`).join('');
  }
  const grammarCategories = [...new Set(state.grammarLessons.map(x => x.category).filter(Boolean))].sort();
  const grammarPartFilter = $('#grammarPartFilter');
  if (grammarPartFilter) {
    grammarPartFilter.innerHTML =
      '<option value="">Tất cả Part</option>' +
      ['Part 5', 'Part 6']
        .map(x => `<option value="${x}">${x === 'Part 5' ? 'Part 5 · Incomplete Sentences' : 'Part 6 · Text Completion'}</option>`)
        .join('');
  }
  const grammarCatFilter = $('#grammarCategoryFilter');
  if (grammarCatFilter) {
    grammarCatFilter.innerHTML = '<option value="">Tất cả nhóm</option>' + grammarCategories.map(x => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
  }
  const cefrLevels = ['A1', 'A2', 'B1', 'B2'];
  const grammarLevelFilter = $('#grammarLevelFilter');
  if (grammarLevelFilter) grammarLevelFilter.innerHTML = '<option value="">Tất cả cấp độ</option>' + cefrLevels.map(x => `<option value="${x}">${x}</option>`).join('');
  const readingParts = [...new Set(state.readings.map(x => x.part).filter(Boolean))].sort();
  const readingPartFilter = $('#readingPartFilter');
  if (readingPartFilter) {
    readingPartFilter.innerHTML = '<option value="">Tất cả Part</option>' + readingParts.map(x => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
  }
  const readingTopics = [...new Set(state.readings.map(x => x.topic).filter(Boolean))].sort();
  const readingTopicFilter = $('#readingTopicFilter');
  if (readingTopicFilter) readingTopicFilter.innerHTML = '<option value="">Tất cả chủ đề</option>' + readingTopics.map(x => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
  const readingLevelFilter = $('#readingLevelFilter');
  if (readingLevelFilter) readingLevelFilter.innerHTML = '<option value="">Tất cả cấp độ</option>' + cefrLevels.map(x => `<option value="${x}">${x}</option>`).join('');
  const listeningLevels = [...new Set(state.listening.map(x => x.level).filter(Boolean))].sort();
  const listeningLevelFilter = $('#listeningLevelFilter');
  if (listeningLevelFilter) listeningLevelFilter.innerHTML = '<option value="">Tất cả cấp độ</option>' + listeningLevels.map(x => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
}

export function renderTopicShowcase() {
  const host = $('#topicShowcase');
  if (!host) return;
  const cards = [
    { id: '', label: 'Tất cả từ vựng', description: 'Hiển thị toàn bộ thư viện từ vựng.', icon: 'all', count: (state.words || []).length },
    ...state.categories.map(category => ({
      id: category.id,
      label: category.label,
      description: category.description || 'Khám phá từ vựng theo ngữ cảnh.',
      icon: TOPIC_ICON_BY_ID[category.id] || 'office',
      count: state.topicWordIndex.get(category.id)?.length || 0
    }))
  ];
  const selectedTopic = $('#topicFilter')?.value || '';
  const cardMarkup = cards
    .map(topic => {
      const active = topic.id === selectedTopic;
      return (
        '<button type="button" class="topic-disc' +
        (active ? ' active' : '') +
        '" data-topic="' +
        escapeHtml(topic.id) +
        '" aria-pressed="' +
        String(active) +
        '">' +
        '<span class="topic-disc-icon">' +
        icon('topic-' + topic.icon) +
        '</span>' +
        '<span class="topic-disc-copy"><span class="topic-disc-heading-line"><strong class="topic-disc-title">' +
        escapeHtml(topic.label) +
        '</strong><span class="topic-disc-count">' +
        topic.count.toLocaleString('vi-VN') +
        ' từ</span></span><small>' +
        escapeHtml(topic.description) +
        '</small></span>' +
        '<span class="topic-disc-indicator" aria-hidden="true">' +
        icon('arrow-right') +
        '</span></button>'
      );
    })
    .join('');
  host.innerHTML =
    '<header class="topic-showcase-header"><div class="topic-showcase-heading"><p class="eyebrow">KHO TỪ VỰNG</p><h2>Khám phá theo chủ đề</h2><p>Chọn một ngữ cảnh để lọc và học từ vựng liên quan.</p></div><span class="topic-showcase-total">' +
    state.categories.length.toLocaleString('vi-VN') +
    ' chủ đề</span></header><div class="topic-showcase-grid">' +
    cardMarkup +
    '</div>';
  const rail = $('#dictionaryTopicRail');
  if (rail) {
    rail.innerHTML = cards
      .map(topic => {
        const active = topic.id === selectedTopic;
        return (
          '<button type="button" class="dictionary-filter-chip' +
          (active ? ' selected' : '') +
          '" data-topic="' +
          escapeHtml(topic.id) +
          '" aria-pressed="' +
          String(active) +
          '"><span>' +
          escapeHtml(topic.label) +
          '</span><small>' +
          topic.count.toLocaleString('vi-VN') +
          ' từ</small></button>'
        );
      })
      .join('');
  }
}

export function syncTopicShowcaseSelection(topicId = $('#topicFilter')?.value || '') {
  ['#topicShowcase', '#dictionaryTopicRail'].forEach(selector => {
    const host = $(selector);
    if (!host) return;
    host.querySelectorAll('[data-topic]').forEach(button => {
      const selected = button.dataset.topic === topicId;
      button.classList.toggle('active', selected);
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  });
}

export function renderDictionaryAlphabet() {
  const host = $('#alphabetFilter');
  const rail = $('#dictionaryAlphabetRail');
  if (!host && !rail) return;
  const counts = new Map(ALPHABET.map(letter => [letter, 0]));
  for (const word of state.words || []) {
    const first = String(word.word || '').trim().charAt(0).toUpperCase();
    if (counts.has(first)) counts.set(first, counts.get(first) + 1);
  }
  const total = (state.words || []).length;
  const items = [
    { letter: '', label: 'ALL', count: total, all: true },
    ...ALPHABET.map(letter => ({ letter, label: letter, count: counts.get(letter) || 0 }))
  ];
  const tiles = items
    .map(item => {
      const selected = (state.activeLetter || '') === item.letter;
      const label = item.all ? 'Tất cả từ vựng' : 'Lọc từ bắt đầu bằng ' + item.letter;
      return (
        '<button type="button" class="letter-tile' +
        (item.all ? ' letter-tile-all' : '') +
        (selected ? ' selected' : '') +
        '" data-letter="' +
        item.letter +
        '" aria-label="' +
        label +
        ', ' +
        item.count.toLocaleString('vi-VN') +
        ' từ" aria-pressed="' +
        String(selected) +
        '"' +
        (!item.all && item.count === 0 ? ' disabled' : '') +
        '><span class="letter-mark">' +
        item.label +
        '</span><span class="letter-count">' +
        item.count.toLocaleString('vi-VN') +
        '</span></button>'
      );
    })
    .join('');
  if (host) {
    host.innerHTML = tiles;
    host.dataset.ready = 'true';
  }
  if (rail) {
    rail.innerHTML = items
      .map(item => {
        const selected = (state.activeLetter || '') === item.letter;
        return (
          '<button type="button" class="dictionary-filter-chip dictionary-letter-chip' +
          (selected ? ' selected' : '') +
          '" data-letter="' +
          item.letter +
          '" aria-pressed="' +
          String(selected) +
          '"' +
          (!item.all && item.count === 0 ? ' disabled' : '') +
          '><span>' +
          item.label +
          '</span><small>' +
          item.count.toLocaleString('vi-VN') +
          '</small></button>'
        );
      })
      .join('');
  }
}

export function dictionaryWordBadgesMarkup(w) {
  const cefr = w.cefr_level
    ? '<span class="cefr-badge cefr-' + escapeHtml(w.cefr_level.toLowerCase()) + '">' + escapeHtml(w.cefr_level) + '</span>'
    : '';
  return '<span class="dictionary-word-badges">' + sourceBadgeMarkup(w.id) + cefr + '</span>';
}

export function renderDictionary() {
  const filterDisclosure = $('#dictionaryFilterDisclosure');
  if (filterDisclosure && filterDisclosure.dataset.initialized !== 'true') {
    const desktopFilterLayout = window.matchMedia('(min-width:1200px)');
    filterDisclosure.open = desktopFilterLayout.matches;
    filterDisclosure.dataset.initialized = 'true';
    const syncFilterDisclosure = event => {
      filterDisclosure.open = event.matches;
    };
    if (typeof desktopFilterLayout.addEventListener === 'function') desktopFilterLayout.addEventListener('change', syncFilterDisclosure);
    else desktopFilterLayout.addListener?.(syncFilterDisclosure);
  }
  const alphabetGrid = $('#alphabetFilter');
  if (!alphabetGrid?.dataset.ready) renderDictionaryAlphabet();
  const selectedLetter = state.activeLetter || '';
  [alphabetGrid, $('#dictionaryAlphabetRail')].filter(Boolean).forEach(grid =>
    grid.querySelectorAll('[data-letter]').forEach(button => {
      const selected = button.dataset.letter === selectedLetter;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    })
  );
  const list = filteredWords();
  $('#resultCount').textContent = `${list.length.toLocaleString('vi-VN')} từ vựng`;
  const topic = $('#topicFilter')?.value || '';
  const pos = $('#posFilter')?.value || '';
  const level = $('#cefrFilter')?.value || '';
  const source = $('#dictionarySourceFilter')?.value || 'all';
  const posLabels = { n: 'Danh từ', v: 'Động từ', adj: 'Tính từ', adv: 'Trạng từ', prep: 'Giới từ', conj: 'Liên từ', pron: 'Đại từ' };
  const activeFilters = [
    state.activeLetter ? { key: 'letter', label: `Chữ cái: ${state.activeLetter}` } : null,
    topic ? { key: 'topic', label: `Chủ đề: ${state.categories.find(item => item.id === topic)?.label || topic}` } : null,
    pos ? { key: 'pos', label: `Loại từ: ${posLabels[pos] || pos}` } : null,
    level ? { key: 'level', label: `CEFR: ${level}` } : null,
    source !== 'all' ? { key: 'source', label: `Nguồn: ${source === 'base' ? 'Từ điển gốc' : 'Từ cá nhân'}` } : null
  ].filter(Boolean);
  const activeFilterHost = $('#activeFilters');
  if (activeFilterHost) {
    activeFilterHost.innerHTML =
      activeFilters
        .map(
          filter =>
            `<button type="button" class="dictionary-active-filter-chip" data-filter-remove="${filter.key}" aria-label="Bỏ bộ lọc ${escapeHtml(
              filter.label
            )}"><span>${escapeHtml(filter.label)}</span><span class="dictionary-active-filter-close" aria-hidden="true">×</span></button>`
        )
        .join('') + (activeFilters.length ? '<button type="button" class="dictionary-active-filter-clear" data-filter-remove="all">Xóa tất cả</button>' : '');
  }
  const filterCount = $('#dictionaryFilterCount');
  if (filterCount) {
    filterCount.textContent = String(activeFilters.length);
    filterCount.hidden = activeFilters.length === 0;
  }
  const summary = $('#dictionaryFilterSummary');
  if (summary) {
    summary.textContent = activeFilters.length ? `${activeFilters.length} điều kiện đang bật` : 'Chủ đề · Chữ cái · CEFR · Loại từ · Nguồn';
  }
  const compactLayout = window.matchMedia(COMPACT_LAYOUT_MEDIA_QUERY).matches;
  if (compactLayout) {
    $('#wordTableBody').replaceChildren();
    $('#wordCardList').innerHTML = list
      .map(w => {
        const s = getPrimarySense(w);
        return `<article class="word-card dictionary-word-card" data-word-row="${escapeHtml(
          w.id
        )}" tabindex="0" aria-label="Mở chi tiết ${escapeHtml(displayWord(w.word))}">
   <div class="word-card-head dictionary-word-head"><div class="dictionary-word-primary"><button class="word-name" data-detail="${escapeHtml(
     w.id
   )}">${escapeHtml(displayWord(w.word))}</button><span class="word-ipa">${escapeHtml(
     w.phonetic?.us || ''
   )}</span>${dictionaryWordBadgesMarkup(w)}</div><div class="dictionary-word-pos">${posMarkup(w)}</div></div>
   <div class="word-meaning">${escapeHtml(s.meaning_vi || '—')}</div>${topicsMarkup(w.topics)}</article>`;
      })
      .join('');
  } else {
    $('#wordCardList').replaceChildren();
    $('#wordTableBody').innerHTML = list
      .map(w => {
        const s = getPrimarySense(w);
        return `<tr class="dictionary-word-row" data-word-row="${escapeHtml(
          w.id
        )}" tabindex="0" aria-label="Mở chi tiết ${escapeHtml(displayWord(w.word))}">
   <td><div class="dictionary-word-primary"><button class="word-name" data-detail="${escapeHtml(
     w.id
   )}">${escapeHtml(displayWord(w.word))}</button><span class="word-ipa">${escapeHtml(
     w.phonetic?.us || ''
   )}</span>${dictionaryWordBadgesMarkup(w)}</div></td>
   <td class="dictionary-word-pos-cell">${posMarkup(w)}</td><td>${escapeHtml(s.meaning_vi || '—')}</td><td>${topicsMarkup(w.topics)}</td></tr>`;
      })
      .join('');
  }
  $('#dictionaryEmpty').hidden = list.length > 0;
}

export function goToLetter(letter) {
  state.activeLetter = letter || '';
  const ds = $('#dictionarySearch');
  if (ds) ds.value = '';
  const gs = $('#globalSearch');
  if (gs) gs.value = '';
  const tf = $('#topicFilter');
  if (tf) tf.value = '';
  const pf = $('#posFilter');
  if (pf) pf.value = '';
  syncTopicShowcaseSelection();
  navigate('dictionary');
}
