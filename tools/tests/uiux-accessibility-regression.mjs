import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../../assets/js/app.js');
const appCss = read('../../assets/css/app.css');
const friendly = read('../../assets/css/friendly-study.css');
const design = read('../../assets/css/design-system.css');
const html = read('../../index.html');

assert.match(app, /function handleModalLayerKeydown\(event\)/);
assert.match(app, /function handleModalLayerFocusIn\(event\)/);
assert.match(app, /function handleLearningFocusKeydown\(event\)/);
assert.match(app, /function handleLearningFocusFocusIn\(event\)/);
assert.match(app, /document\.addEventListener\('keydown',handleModalLayerKeydown\)/);
assert.match(app, /document\.addEventListener\('keydown',handleLearningFocusKeydown\)/);
assert.match(app, /document\.addEventListener\('focusin',handleModalLayerFocusIn\)/);
assert.match(app, /document\.addEventListener\('focusin',handleLearningFocusFocusIn\)/);
assert.match(app, /function setModalBackgroundInert\(enabled\)/);
assert.match(app, /entry\.node\.inert=true/);
assert.match(app, /if\(!focusClosed\|\|learningFocusState\.active\)return/);
assert.match(app, /function focusTargetOrFallback\(target\)/);
assert.match(app, /target\.focus\?\.\(\{preventScroll:true\}\)/);

const quickHelpStart = app.indexOf('function setQuickHelpOpen(open){');
const quickHelpEnd = app.indexOf('function toggleQuickHelp()', quickHelpStart);
assert.ok(quickHelpStart>=0 && quickHelpEnd>quickHelpStart, 'Robot Buddy open/close handler must exist');
const quickHelpHandler = app.slice(quickHelpStart, quickHelpEnd);
assert.ok(quickHelpHandler.includes('panel.contains(document.activeElement)'), 'closing Robot Buddy must detect focus inside its panel');
assert.ok(quickHelpHandler.includes('launcher.focus?.({preventScroll:true})'), 'closing Robot Buddy must return focus to its launcher');

const singularCollectionCall = /(?<!\$)\$\(['"][^'"]*['"]\)\s*\.(?:forEach|map|filter|some|every)\b/;
assert.doesNotMatch(app, singularCollectionCall, 'single-element $() must not be used as a collection');
const filterStart = app.indexOf('function filteredWords(){');
const dictionaryStart = app.indexOf('function renderDictionary(){');
const dataTableStart = app.indexOf('function renderDataTable(){', dictionaryStart);
assert.ok(filterStart>=0 && dictionaryStart>filterStart && dataTableStart>dictionaryStart, 'dictionary filter/render functions must exist');
const filterSource = app.slice(filterStart,dictionaryStart);
const dictionaryRenderStart = app.indexOf('function dictionaryWordBadgesMarkup(') >= 0 ? app.indexOf('function dictionaryWordBadgesMarkup(') : dictionaryStart;
const dictionarySource = app.slice(dictionaryRenderStart,dataTableStart);
const topicIndexStart = app.indexOf('function rebuildTopicWordIndex(){');
const topicIndexEnd = app.indexOf('function renderTopicShowcase(){',topicIndexStart);
assert.ok(topicIndexStart>=0 && topicIndexEnd>topicIndexStart, 'topic-to-word index builder must exist before topic cards render');
const topicIndexSource = app.slice(topicIndexStart,topicIndexEnd);
assert.ok(topicIndexSource.includes('state.topicWordIndex=index'), 'topic index must be rebuilt from the merged canonical vocabulary');
assert.ok(filterSource.includes('const candidates=topic?(state.topicWordIndex.get(topic)||[]):state.words;'), 'a selected topic must begin with its indexed word subset');
assert.ok(filterSource.includes('return candidates.filter(w=>{'), 'remaining dictionary filters must operate on the topic subset');
assert.ok(!filterSource.includes('w.topics.includes(topic)'), 'topic membership must not be re-scanned for every word after index lookup');
const vocabularyMergeStart = app.indexOf('state.words=sortWords(merged);');
assert.ok(vocabularyMergeStart>=0 && app.slice(vocabularyMergeStart,vocabularyMergeStart+180).includes('rebuildTopicWordIndex();'), 'the topic index must be refreshed after each merged vocabulary load');
const showcaseStart = app.indexOf('function renderTopicShowcase(){');
const showcaseEnd = app.indexOf('function syncTopicShowcaseSelection(',showcaseStart);
const showcaseSource = app.slice(showcaseStart,showcaseEnd);
assert.ok(showcaseSource.includes('state.topicWordIndex.get(category.id)?.length||0'), 'topic card counts must reuse the precomputed index');
assert.ok(!showcaseSource.includes('for(const word of state.words'), 'topic card rendering must not recount all vocabulary records');
const flashCandidateStart = app.indexOf('function flashTopicCandidates(topic=\'ALL\')');
const flashCandidateEnd = app.indexOf('function flashRecord(',flashCandidateStart);
assert.ok(flashCandidateStart>=0 && flashCandidateEnd>flashCandidateStart, 'Flashcard topic candidate helper must exist');
assert.ok(app.slice(flashCandidateStart,flashCandidateEnd).includes('state.topicWordIndex.get(topic)'), 'Flashcard must reuse the shared topic index');
const flashRenderStart = app.indexOf('function renderFlashHome(){');
const flashPickStart = app.indexOf('function flashPickBatch(',flashRenderStart);
assert.ok(flashRenderStart>=0 && flashPickStart>flashRenderStart, 'Flashcard topic render and session selection paths must exist');
const flashSource = app.slice(flashRenderStart,flashPickStart);
assert.ok(flashSource.includes('flashTopicCandidates(c.id).length'), 'all 45 Flashcard topic counts must reuse the shared index');
assert.ok(!flashSource.includes('state.words.filter('), 'Flashcard card rendering must not rescan the full vocabulary for each card');
const flashPickEnd = app.indexOf('function startFlashSession(',flashPickStart);
const flashPickSource = app.slice(flashPickStart,flashPickEnd);
assert.ok(flashPickSource.includes('flashTopicCandidates(topic).filter('), 'starting a Flashcard session must filter the selected indexed pool');
assert.ok(!flashPickSource.includes('state.words.filter('), 'Flashcard session start must not rescan the complete vocabulary');
assert.ok(!filterSource.includes('sortWords('), 'filtering must preserve the already-sorted canonical word order instead of sorting on every click');
assert.ok(app.includes('function renderDictionaryAlphabet()'), 'dictionary A–Z controls must be rendered as counted tiles');
assert.ok(dictionarySource.includes("$('#dictionaryAlphabetRail')") && dictionarySource.includes("querySelectorAll('[data-letter]')"), 'desktop and swipeable A–Z pressed states must stay synchronized');
assert.ok(app.includes('class="letter-tile'), 'A–Z controls must use the shared tile pattern');
assert.ok(friendly.includes('.dictionary-word-row:focus-visible') && friendly.includes('.dictionary-word-card:focus-visible'), 'row-level detail targets have visible keyboard focus');
assert.ok(friendly.includes('grid-template-columns:repeat(9,minmax(0,1fr))'), 'desktop A-Z grid uses nine columns and three rows');
assert.ok(html.includes('id="dictionaryFilterRails"') && html.includes('id="dictionaryTopicRail"') && html.includes('id="dictionaryAlphabetRail"'), 'tablet/mobile topic and A-Z filters are available as swipeable rails');
assert.ok(html.includes('class="dictionary-filter-disclosure"') && !html.includes('27 ô · 9 hàng'), 'tablet/mobile filters can collapse and grid dimensions are not displayed');
assert.ok(!html.slice(html.indexOf('id="page-dictionary"'),html.indexOf('id="page-flashcards"')).includes('Quản lý dữ liệu</button>'), 'Dictionary heading does not duplicate Data Management');
assert.ok(dictionarySource.includes("window.matchMedia('(max-width:900px)').matches"), 'tablet/mobile use compact word cards');
assert.ok(dictionarySource.includes('dictionary-word-badges') && dictionarySource.includes('dictionary-word-pos-cell'), 'source and CEFR badges share aligned wrappers');
assert.ok(html.includes('class="dictionary-workspace"') && html.includes('class="dictionary-side-panels"'), 'dictionary exposes the two-panel workspace');
assert.ok(app.includes('topic-showcase-heading') && app.includes('topic-showcase-grid'), 'topic picker restores the full visual card grid');
assert.ok(dictionarySource.includes('data-word-row') && dictionarySource.includes('dictionary-word-card'), 'desktop rows and mobile cards open the word detail modal');
assert.ok(dictionarySource.includes("window.matchMedia('(max-width:900px)').matches"), 'dictionary must detect the compact tablet/mobile renderer');
assert.ok(dictionarySource.includes("$('#wordTableBody').replaceChildren()") && dictionarySource.includes("$('#wordCardList').replaceChildren()"), 'only the active desktop/mobile word renderer should be populated');
const bindStart = app.indexOf('function bindEvents(){');
const bindEnd = app.indexOf("document.addEventListener('visibilitychange'",bindStart);
assert.ok(bindStart>=0 && bindEnd>bindStart, 'dictionary responsive listener must be wired from bindEvents');
assert.ok(app.slice(bindStart,bindEnd).includes("dictionaryCompactLayout.addEventListener?.('change'"), 'crossing the compact breakpoint must refresh the visible dictionary renderer');
for (const selector of ['.toeic-part-card:focus-visible','.flash-topic-card:focus-visible']) {
  const index = appCss.indexOf(selector);
  assert.notEqual(index, -1, `missing local focus rule: ${selector}`);
  const rule = appCss.slice(index, appCss.indexOf('}', index));
  assert.match(rule, /var\(--ds-color-focus\)/, `focus rule must use the shared focus token: ${selector}`);
}
const letterTileFocus = friendly.indexOf('.letter-tile:focus-visible');
assert.notEqual(letterTileFocus, -1, 'counted A–Z tiles must expose a keyboard focus rule in the UI stylesheet');
assert.match(friendly.slice(letterTileFocus, friendly.indexOf('}', letterTileFocus)), /var\(--ds-color-focus\)/, 'A–Z focus rule must use the shared focus token');
assert.match(friendly, /\.mock-question-line h4,[\s\S]*?font-size:calc\(18px \* var\(--ds-scale,1\)\) !important/);
assert.ok(friendly.includes('html { background:var(--ds-color-canvas); --ds-font-passage-ui:16px; }'), 'default Reading passage token must be 16px');
assert.ok(friendly.includes('html[data-font-scale="large"] { --ds-scale:1.125; --ds-font-passage-ui:18px; }'), 'large Reading passage token must be 18px');
assert.ok(friendly.includes('html[data-font-scale="xlarge"] { --ds-scale:1.25; --ds-font-passage-ui:20px; }'), 'extra-large Reading passage token must be 20px');
assert.ok(friendly.includes('#page-content .mock-reading-passage pre,') && friendly.includes('font-size:var(--ds-font-passage-ui,16px) !important;'), 'Reading passage must use the page-scoped responsive scale token');
assert.match(friendly, /#learningFocusContent \.reading-passage,[\s\S]*?font-size:var\(--ds-font-passage-ui,16px\) !important/);
assert.match(friendly, /\.ds-hero[\s\S]*?outline:3px solid var\(--ds-color-surface\)/, 'Dashboard hero keyboard focus must use a contrasting outer ring');
assert.match(friendly, /#dashboardProgressSection \.toeic-priority-row > \.ui-icon[\s\S]*?color:var\(--ds-color-warning-ink\)/);
assert.match(friendly, /#dashboardProgressSection \.toeic-part-card \.toeic-part-meta[\s\S]*?font-size:var\(--ds-font-caption\)/);
assert.match(friendly, /\.practice-mode-tile strong[\s\S]*?font-size:var\(--ds-font-card-title\) !important/);
assert.match(friendly, /@media \(max-width:380px\)[\s\S]*?#dashboardProgressSection \.toeic-part-grid \{ grid-template-columns:minmax\(0,1fr\); \}/);
assert.match(friendly, /#dashboardProgressSection \.toeic-progress-group\[data-progress-skill="reading"\] \.toeic-part-grid \{[\s\S]*?repeat\(3,minmax\(0,1fr\)\)/);
assert.match(design, /@media \(min-width: 641px\) and \(max-width: 850px\)[\s\S]*?\.side-nav \{[\s\S]*?overflow-y: auto/);
assert.match(html, /class="skip-link" href="#page-content"/);
assert.match(html, /id="page-content" tabindex="-1"/);
assert.match(html, /id="learningFocusDialog"[^>]*tabindex="-1"/);
assert.match(html, /id="pageTitle" aria-live="polite" aria-atomic="true"/);
assert.match(friendly, /@media \(forced-colors: active\)/);
assert.match(friendly, /\.choice-option\.correct-choice::after/);
assert.match(friendly, /\.choice-option\.wrong-choice::after/);
assert.match(friendly, /\.reminder-toggle input:focus-visible \+ i/);
assert.match(friendly, /scroll-padding-bottom:calc\(82px \+ env\(safe-area-inset-bottom\)\)/);


assert.ok(html.includes('id="dashboardProgressSection"') && !html.includes('id="metricWordsStatus"') && !html.includes('id="metricLetters"') && !html.includes('id="metricWords"') && !html.includes('id="metricCefrBreakdown"'), 'Dashboard merges progress analytics cleanly without redundant telemetry/summary cards');
assert.ok(!html.slice(html.indexOf('id="page-dashboard"'),html.indexOf('id="dashboardProgressSection"')).includes('Chỉ số học tập cá nhân'), 'Dashboard removes the duplicated personal-index note');
assert.ok(app.includes("const levels=['A1','A2','B1','B2','C1']") && app.includes('stat.topics.add(topicId)'), 'CEFR calculation helper remains intact and guarded');
assert.ok(app.includes("c.id==='ALL'?'all'"), 'Flashcard ALL icon matches Vocabulary ALL topic icon');
assert.ok(app.includes("item.isOutcomeCriterion ? 'Tiêu chí kỹ năng'"), 'Recall queue localizes outcome criterion type without exposing its enum');
assert.ok(!html.includes('class="panel settings-info-panel"'), 'Settings omits redundant app/version/storage details');
assert.ok(html.includes('<small>GỐC · CHỈ ĐỌC</small>'), 'Data source label is concise and clear');
assert.ok(app.includes('row-action row-action-create'), 'Creating a personal copy is displayed as a compact button');
assert.ok(friendly.includes('.foundation-portfolio-toggle') && friendly.includes('foundation-production-portfolio[open] > summary .foundation-portfolio-toggle'), 'Foundation summary control has a distinct click affordance');
assert.ok(friendly.includes('.practice-more-modes > summary:hover') && friendly.includes('.practice-more-modes[open] > summary'), 'Practice More disclosure has a subtle interactive surface');
assert.ok(friendly.includes('#page-dictionary .topic-disc-copy strong { color:var(--ds-color-brand-deep)!important; }')||friendly.includes('#page-dictionary .topic-disc-copy > .topic-disc-title'), 'Vocabulary topic titles use the blue brand hierarchy and a dedicated title row');
assert.ok(friendly.includes('.dashboard-library-summary') && friendly.includes('.topbar-actions .device-greeting'), 'Dashboard and responsive topbar have dedicated balanced layouts');

console.log('UI/UX accessibility source regression PASS: modal/focus wiring, Learning Focus trap, safe navigation guard, CSS scale tokens, focus contrast hooks, forced-colors/non-color states, and skip-link target.');

assert.ok(friendly.includes('.topic-disc-count') && friendly.includes('text-overflow:ellipsis') && friendly.includes('.topic-disc-indicator'), 'topic counts are clipped within their own column before the icon');
assert.ok(app.includes("window.matchMedia('(min-width:1121px)')"),'dictionary filter disclosure tracks the desktop breakpoint');
assert.ok(app.includes("desktopFilterLayout.addEventListener('change'"),'dictionary filters respond to live viewport changes');
assert.ok(app.includes("list.length.toLocaleString('vi-VN')"),'dictionary result counts use Vietnamese thousands separators');
assert.ok(!app.includes('Gốc ${baseCount} · Cá nhân ${personalCount}'),'internal source totals are not exposed in the learner filter summary');
assert.ok(friendly.includes('pointer:coarse')&&friendly.includes('pointer:fine'),'dictionary word controls distinguish desktop and touch pointer targets');
assert.ok(friendly.includes('touch-action:pan-x pan-y'),'horizontal filter rails preserve vertical page panning');
assert.ok(friendly.includes('@media screen and (orientation:portrait) and (min-width:641px) and (max-width:850px)') && friendly.includes('.main-area{margin-left:0!important'), 'tablet portrait layout is enforced by CSS even before JS resize state updates');
assert.ok(friendly.includes('.inline-disclosure-chevron'),'secondary disclosure controls expose a consistent chevron affordance');
assert.ok(friendly.includes('var(--ds-color-success-soft)')&&friendly.includes('var(--ds-color-danger-soft)'),'Flashcard answer review uses shared semantic result colors');
assert.ok(friendly.includes('.dictionary-letter-chip small') && friendly.includes('white-space:nowrap'), 'five-digit A-Z rail counts cannot wrap across lines');
assert.ok(friendly.includes('.modal-layer .modal') && friendly.includes('border-radius:18px!important') && friendly.includes('overflow:hidden'), 'detail dialogs keep equal rounded corners and clip content');
assert.ok(friendly.includes('.data-disclosure-chevron') && friendly.includes('align-self:center'), 'data management chevrons share a centered alignment rule');

assert.ok(!html.includes('class="ds-buddy-bubble"'), 'Home page omits redundant Buddy banner');
assert.ok(html.includes('<symbol id="icon-chevron-down"'), 'Disclosure chevron uses the shared SVG symbol');
assert.doesNotMatch(html, /⌄/, 'Text-glyph disclosure arrows are replaced by the shared icon');
assert.ok(html.includes('<button class="nav-item nav-subitem" data-page="flashcards" title="Flashcard từ vựng" aria-label="Flashcard từ vựng"><span class="nav-icon"><svg class="ui-icon"><use href="#icon-book-open"></use></svg></span>Flashcard từ vựng</button>'), 'Flashcards navigation shares the Vocabulary book icon');
assert.ok(html.indexOf('id="learningLevelLabel"') < html.indexOf('id="toeicProgressPanel"'), 'Personal learning index appears before Progress detail');
assert.ok(!html.includes('class="progress-page-intro"'), 'Redundant Progress paragraph is removed');
assert.ok(!html.includes('class="settings-shortcut-panel"'), 'Practice page no longer duplicates Settings entry');
assert.match(html, /id="mockPoolStats" hidden/);
assert.match(html, /id="mockPoolReadiness" hidden/);
assert.match(html, /id="toeicScoreReadiness" hidden/);
assert.doesNotMatch(html, /class="panel listening-intro"/, 'Listening no longer repeats its TTS disclaimer');
assert.ok(html.includes('Part 1–4 · Câu hỏi–đáp, hội thoại và thông báo · Giọng tiếng Anh Mỹ/Anh'));
assert.ok(app.includes("$('#flashResult').classList.add(good.length===pending.answers.length?'is-all-correct':good.length===0?'is-all-wrong':'is-mixed')"), 'Flashcard result receives aggregate outcome state');
assert.ok(app.includes('mock-part-result ${item.correct===item.questions?'), 'Mock Part cards receive per-Part outcome state');
assert.ok(friendly.includes('#page-data .data-info-summary strong') && friendly.includes('#page-dictionary .topic-disc-copy strong'), 'Vocabulary and Data Management share typography tokens');
assert.ok(friendly.includes('#flashResult.is-mixed') && friendly.includes('#flashResult.is-all-correct') && friendly.includes('#flashResult.is-all-wrong'), 'Flashcard results distinguish perfect, mixed and incorrect outcomes');
assert.ok(friendly.includes('#page-dictionary .dictionary-filter-rails,') && friendly.includes('#page-dictionary #dictionaryTopicRail,') && friendly.includes('#page-dictionary #dictionaryAlphabetRail{display:none!important}') && friendly.includes('@media (min-width:1121px)'), 'Desktop hides both tablet/mobile rails but retains detailed filters');

assert.ok(friendly.includes('#page-dictionary .dictionary-result-scroll .word-table th') && friendly.includes('#page-data .data-table th') && friendly.includes('#page-dictionary .dictionary-result-scroll .word-table td') && friendly.includes('#page-data .data-table td'), 'Vocabulary and Data Management table text uses shared font-size tokens');

assert.doesNotMatch(html, /GitHub Pages product|Phase 5|GitHub-only/, 'Learner-facing interface hides internal build/hosting labels');

assert.ok(friendly.includes('.flash-quiz-review-row.is-correct') && friendly.includes('.flash-quiz-review-row.is-wrong'), 'Flashcard answer review rows have clear correct/incorrect backgrounds');


const mobileMenuTriggers = [...html.matchAll(/<button[^>]*data-menu-toggle="(learning|config)"[^>]*>/g)].map(match=>match[0]);
assert.equal(mobileMenuTriggers.length,2,'Mobile Learning and Config sheets both expose dedicated triggers');
for(const trigger of mobileMenuTriggers){
  assert.match(trigger,/aria-haspopup="dialog"/,'Mobile sheet trigger declares its popup type');
  assert.match(trigger,/aria-expanded="false"/,'Mobile sheet trigger declares its initial collapsed state');
  assert.match(trigger,/aria-controls="mobileGroupMenu"/,'Mobile sheet trigger references its controlled dialog');
}
assert.match(html,/<section class="mobile-group-sheet" role="dialog" aria-modal="true" aria-labelledby="mobileGroupTitle"/,'Mobile sheet dialog has a programmatic label');

assert.doesNotMatch(friendly, /#page-dictionary\\s+\\.topic-disc-copy\\s*>\\s*\\.topic-disc-(?:title|count)/, 'Dictionary topic cards do not retain obsolete direct-child selector contracts');
assert.ok(app.includes('topic-disc-heading-line'), 'Dictionary topic renderer owns the current title/count wrapper');
assert.ok(html.includes('<label class="flash-topic-search"><span aria-hidden="true"><svg class="ui-icon"><use href="#icon-search"></use></svg></span><input'), 'Flashcard search uses the shared SVG search icon, not a platform-dependent glyph');
assert.doesNotMatch(html, /44 hành trình chủ đề/, 'Flashcard topic journey count is not hard-coded into learner-facing copy');
assert.ok(app.includes('function closeMobileGroupMenu(restoreFocus=false)'), 'Mobile sheet has one stateful close helper');
assert.ok(app.includes("$('[data-menu-toggle]').forEach"), 'Both mobile sheet triggers are bound through the collection helper');
assert.ok(app.includes('function handleMobileGroupMenuKeydown(event)'), 'Mobile sheet traps keyboard focus and supports Escape');
assert.ok(app.includes("setAttribute('aria-expanded',String(button===mobileGroupMenuOpener))"), 'Mobile sheet synchronizes expanded state with its active trigger');


assert.doesNotMatch(appCss, /\.nav-item\.active\{[^}]*font-weight/, "Sidebar selection preserves base typography");
assert.doesNotMatch(design, /\.mobile-bottom-nav button\.active\s*\{[^}]*font-weight/, "Bottom navigation selection preserves base typography");
assert.doesNotMatch(friendly, /\.nav-item\.active\s*\{[^}]*font-weight/, "Friendly Study nav selection does not add weight");
assert.doesNotMatch(design, /\.mobile-bottom-nav button\.active span\s*\{[^}]*transform/, "Bottom navigation selection does not shift its icon");


assert.match(html, /<h2 id="homeHeroTitle">/, "Home hero title uses the correct section heading level");
assert.match(html, /<h2>Thước đo tiến độ từ vựng<\/h2>/, "Dashboard level meter is a section heading");
assert.match(html, /<h2>Chọn dạng ôn tập<\/h2>/, "Practice mode panel uses a section heading");
assert.match(html, /<h2><svg class="ui-icon"><use href="#icon-trending"><\/use><\/svg> Từ cần củng cố<\/h2>/, "Weak-word panel uses a section heading");
assert.match(html, /<strong id="fontScaleTitle">2\. Cỡ chữ<\/strong>/, "Settings accordion summary owns the font-size section label");
assert.doesNotMatch(html, /<h[1-6][^>]*id="fontScaleTitle"/, "Settings does not repeat its accordion summary as a nested heading");


assert.doesNotMatch(html, /<b aria-hidden="true">(?:🎯|🔤|✍️|🧩|🏷️|🔗|↔️|📝)<\/b>/, "Practice mode cards use the shared SVG icon sprite");
assert.match(html, /class="flash-welcome-art"[^>]*>\s*<svg class="ui-icon"><use href="#icon-brain"><\/use><\/svg>/, "Flashcard welcome uses a stable SVG brain icon");
assert.match(html, /class="mock-hero-meta"><span><svg class="ui-icon"><use href="#icon-headphones"><\/use><\/svg> 100 Listening<\/span><span><svg class="ui-icon"><use href="#icon-file-text"><\/use><\/svg> 100 Reading<\/span>/, "Mock Listening/Reading labels use consistent SVG icons");
assert.doesNotMatch(html, /<span>♫ 100 Listening<\/span>|<span>▤ 100 Reading<\/span>/, "Mock metadata no longer uses platform-specific glyph icons");


assert.match(html, /mock-hero-meta"><span><svg class="ui-icon" aria-hidden="true"><use href="#icon-headphones"><\/use><\/svg> 100 Listening/,'Mock hero icons are decorative and accessible');
assert.match(app, /class="listening-wave" aria-hidden="true"><svg class="ui-icon"><use href="#icon-volume-2"><\/use><\/svg><\/span>/,'Listening player waveform uses the shared SVG icon sprite');
assert.doesNotMatch(app, /class="listening-wave">♫<\/span>/,'Listening player does not use a platform-dependent music glyph');
