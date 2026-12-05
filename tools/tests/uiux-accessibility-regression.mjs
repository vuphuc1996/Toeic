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
const dictionarySource = app.slice(dictionaryStart,dataTableStart);
assert.ok(filterSource.includes('return state.words.filter(w=>{'));
assert.ok(!filterSource.includes('sortWords('), 'filtering must preserve the already-sorted canonical word order instead of sorting on every click');
assert.ok(dictionarySource.includes('alphabetRail.dataset.ready'), 'alphabet controls must be created once and reused');
assert.ok(dictionarySource.includes("window.matchMedia('(max-width:640px)').matches"), 'dictionary must detect the visible responsive renderer');
assert.ok(dictionarySource.includes("$('#wordTableBody').replaceChildren()") && dictionarySource.includes("$('#wordCardList').replaceChildren()"), 'only the active desktop/mobile word renderer should be populated');
const bindStart = app.indexOf('function bindEvents(){');
const bindEnd = app.indexOf("document.addEventListener('visibilitychange'",bindStart);
assert.ok(bindStart>=0 && bindEnd>bindStart, 'dictionary responsive listener must be wired from bindEvents');
assert.ok(app.slice(bindStart,bindEnd).includes("dictionaryCompactLayout.addEventListener?.('change'"), 'crossing the compact breakpoint must refresh the visible dictionary renderer');
for (const selector of ['.toeic-part-card:focus-visible','.alphabet-chip:focus-visible','.flash-topic-card:focus-visible']) {
  const index = appCss.indexOf(selector);
  assert.notEqual(index, -1, `missing local focus rule: ${selector}`);
  const rule = appCss.slice(index, appCss.indexOf('}', index));
  assert.match(rule, /var\(--ds-color-focus\)/, `focus rule must use the shared focus token: ${selector}`);
}
assert.match(friendly, /\.mock-question-line h4,[\s\S]*?font-size:calc\(18px \* var\(--ds-scale,1\)\) !important/);
assert.ok(friendly.includes('html { background:var(--ds-color-canvas); --ds-font-passage-ui:16px; }'), 'default Reading passage token must be 16px');
assert.ok(friendly.includes('html[data-font-scale="large"] { --ds-scale:1.125; --ds-font-passage-ui:18px; }'), 'large Reading passage token must be 18px');
assert.ok(friendly.includes('html[data-font-scale="xlarge"] { --ds-scale:1.25; --ds-font-passage-ui:20px; }'), 'extra-large Reading passage token must be 20px');
assert.ok(friendly.includes('#page-content .mock-reading-passage pre,') && friendly.includes('font-size:var(--ds-font-passage-ui,16px) !important;'), 'Reading passage must use the page-scoped responsive scale token');
assert.match(friendly, /#learningFocusContent \.reading-passage,[\s\S]*?font-size:var\(--ds-font-passage-ui,16px\) !important/);
assert.match(friendly, /\.ds-hero[\s\S]*?outline:3px solid var\(--ds-color-surface\)/, 'Dashboard hero keyboard focus must use a contrasting outer ring');
assert.match(friendly, /#page-progress \.toeic-priority-row > \.ui-icon[\s\S]*?color:var\(--ds-color-warning-ink\)/);
assert.match(friendly, /#page-progress \.toeic-part-card \.toeic-part-meta[\s\S]*?font-size:var\(--ds-font-caption\)/);
assert.match(friendly, /\.practice-mode-tile strong[\s\S]*?font-size:var\(--ds-font-card-title\) !important/);
assert.match(friendly, /@media \(max-width:380px\)[\s\S]*?#page-progress \.toeic-part-grid \{ grid-template-columns:minmax\(0,1fr\); \}/);
assert.match(friendly, /#page-progress \.toeic-progress-group\[data-progress-skill="reading"\] \.toeic-part-grid \{[\s\S]*?repeat\(3,minmax\(0,1fr\)\)/);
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

console.log('UI/UX accessibility source regression PASS: modal/focus wiring, Learning Focus trap, safe navigation guard, CSS scale tokens, focus contrast hooks, forced-colors/non-color states, and skip-link target.');
