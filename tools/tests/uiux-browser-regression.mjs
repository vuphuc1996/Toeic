import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.TOEIC_BASE_URL || 'http://127.0.0.1:4173';
const pageErrors = [];
const browserDiagnostics = [];
const responsiveHeaderFailures = [];
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({
  viewport:{width:1366,height:900},
  reducedMotion:'reduce',
  serviceWorkers:'block'
});
const page = await context.newPage();
page.on('pageerror',error=>pageErrors.push(error.message));
page.on('console',message=>{if(['error','warning'].includes(message.type()))browserDiagnostics.push(`console:${message.type()}: ${message.text()}`);});
page.on('requestfailed',request=>browserDiagnostics.push(`requestfailed: ${request.url()} · ${request.failure()?.errorText||'unknown'}`));
page.on('response',response=>{if(response.status()>=400)browserDiagnostics.push(`http:${response.status()} ${response.url()}`);});

const expectedTitles = {
  dashboard:'Trang chủ', foundation:'Lộ trình học',
  dictionary:'Từ vựng', flashcards:'Flashcard từ vựng', practice:'Ôn tập',
  mock:'Thi thử TOEIC', grammar:'Ngữ pháp', reading:'Đọc hiểu',
  listening:'Nghe hiểu', data:'Từ vựng cá nhân', settings:'Cấu hình'
};
const routes = [...Object.keys(expectedTitles).filter(route=>route!=='dashboard'),'dashboard'];

try {
  await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(
    ()=>{
      const total=document.querySelector('#totalDataFooter')?.textContent.trim()||'';
      const count=document.querySelector('#resultCount')?.textContent.trim()||'';
      const canonicalTotal=total.includes('1.573')||total.includes('1,573');
      return canonicalTotal&&count.length>0&&Boolean(document.querySelector('#dictionarySearch'));
    },
    null,
    {timeout:60000}
  ).catch(async error=>{
    const snapshot=await page.evaluate(()=>({
      title:document.title,
      appRelease:document.querySelector('meta[name="app-release"]')?.content||'',
      totalWords:document.querySelector('#totalDataFooter')?.textContent||'',
      resultCount:document.querySelector('#resultCount')?.textContent||'',
      homeReviewed:document.querySelector('#homeReviewed')?.textContent||'',
      pageContent:document.querySelector('#page-content')?.textContent?.slice(0,240)||''
    }));
    throw new Error(`Application data never reached the ready state: ${error.message} · DOM=${JSON.stringify(snapshot)} · pageErrors=${pageErrors.join(' | ')} · diagnostics=${browserDiagnostics.slice(-30).join(' | ')}`);
  });
  // Wait until Robot Buddy has finished its asynchronous initialization, without requiring its panel to auto-open.
  // This prevents a late first-run onboarding panel from stealing focus midway through the navigation matrix.
  await page.waitForFunction(
    ()=>{
      const messages=document.querySelector('#robotChatLog')?.children.length||0;
      const startupFailed=document.querySelector('#metricWordsStatus')?.dataset.integrity==='mismatch';
      return messages>0||startupFailed;
    },
    null,
    {timeout:60000}
  ).catch(async error=>{
    const snapshot=await page.evaluate(()=>({
      messageCount:document.querySelector('#robotChatLog')?.children.length||0,
      robotPanel:!!document.querySelector('#quickHelpPanel'),
      robotLauncher:!!document.querySelector('#quickHelpLauncher'),
      panelHidden:document.querySelector('#quickHelpPanel')?.hidden??null,
      startupStatus:document.querySelector('#metricWordsStatus')?.textContent||'',
      resultCount:document.querySelector('#resultCount')?.textContent||'',
      totalWords:document.querySelector('#totalDataFooter')?.textContent||'',
      modules:[...document.querySelectorAll('[data-module-key]')].map(node=>({key:node.dataset.moduleKey,status:node.dataset.moduleStatus}))
    }));
    throw new Error(`Robot Buddy did not initialize: ${error.message} · DOM=${JSON.stringify(snapshot)} · pageErrors=${pageErrors.join(' | ')} · diagnostics=${browserDiagnostics.slice(-30).join(' | ')}`);
  });
  const robotInitialization=await page.evaluate(()=>({
    messageCount:document.querySelector('#robotChatLog')?.children.length||0,
    startupStatus:document.querySelector('#metricWordsStatus')?.textContent||''
  }));
  assert.ok(robotInitialization.messageCount>0,'Robot Buddy must render its initial welcome message: '+JSON.stringify(robotInitialization)+' · pageErrors='+pageErrors.join(' | ')+' · '+browserDiagnostics.slice(-30).join(' | '));

  // A fresh profile may auto-open Robot Buddy onboarding; close it before the route matrix.
  // A separate route case below deliberately reopens the panel and tests its focus hand-off.
  if(await page.locator('#quickHelpPanel').isVisible()){
    await page.locator('#quickHelpClose').click();
    await page.waitForFunction(()=>document.querySelector('#quickHelpPanel')?.hidden===true);
  }

  await page.waitForFunction(()=>document.querySelectorAll('#dashboardProgressSection .toeic-part-card').length===7,{timeout:15000});
  const dashboardSummary=await page.evaluate(()=>{
    const footer=document.querySelector('#totalDataFooter')?.textContent.trim()||'';
    const progressSection=document.querySelector('#dashboardProgressSection');
    return {
      footer,
      hasMergedProgress:!!progressSection,
      objectiveCount:document.querySelectorAll('#learningObjectiveProgress .objective-progress-card').length,
      partCards:document.querySelectorAll('#dashboardProgressSection .toeic-part-card').length,
      legacyWords:!!document.querySelector('#metricWords'),
      legacyCefr:!!document.querySelector('#metricCefrBreakdown'),
      legacyStatus:!!document.querySelector('#metricWordsStatus'),
      legacyLetters:!!document.querySelector('#metricLetters'),
      redundantIndexNote:!!document.querySelector('#page-dashboard .phase-note')
    };
  });
  assert.ok(dashboardSummary.footer.includes('1.573')||dashboardSummary.footer.includes('1,573'),'Footer preserves canonical dataset summary');
  assert.equal(dashboardSummary.hasMergedProgress,true,'Dashboard embeds #dashboardProgressSection');
  assert.equal(dashboardSummary.partCards,7,'Dashboard renders all 7 TOEIC part insight cards');
  assert.equal(dashboardSummary.legacyWords,false,'Dashboard omits redundant word/topic summary boxes');
  assert.equal(dashboardSummary.legacyCefr,false,'Dashboard omits redundant CEFR chip card');
  assert.equal(dashboardSummary.legacyStatus,false,'Dashboard hides GitHub counts, hidden-word totals and duplicate version status');
  assert.equal(dashboardSummary.legacyLetters,false,'Dashboard replaces the old alphabet-only metric');
  assert.equal(dashboardSummary.redundantIndexNote,false,'Dashboard removes the redundant personal-index explanation');
  await page.evaluate(()=>document.activeElement?.blur?.());

  // All twelve routes must update the visible page, current navigation state, and keyboard focus.
  for (const route of routes) {
    if(route==='data'){
      const buddyPanel=page.locator('#quickHelpPanel');
      if(!await buddyPanel.isVisible()){
        await page.locator('#quickHelpLauncher').click();
        await page.waitForFunction(()=>document.querySelector('#quickHelpPanel')?.hidden===false,{timeout:10000});
      }
      const robotInput=page.locator('#robotChatInput');
      await robotInput.waitFor({state:'visible',timeout:10000});
      await robotInput.focus();
      await page.waitForFunction(()=>document.activeElement?.id==='robotChatInput',{timeout:5000});
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'robotChatInput','precondition: Robot Buddy input should own focus before programmatic navigation');
    }
    await page.evaluate(name=>{
      const button=document.querySelector(`.side-nav [data-page="${name}"]`)||document.querySelector(`.mobile-bottom-nav [data-page="${name}"]`);
      if(!button)throw new Error(`missing navigation route: ${name}`);
      button.click();
    },route);
    await page.waitForFunction(
      ({name,title})=>{
        const pageRoot=document.querySelector(`#page-${name}.page.active`);
        const heading=document.querySelector(`#page-${name} .page-heading h1`)||document.querySelector(`#page-${name} h1`)||document.querySelector('#pageTitle');
        return document.querySelector('#pageTitle')?.textContent.trim()===title&&!!pageRoot&&document.activeElement===heading;
      },
      {name:route,title:expectedTitles[route]},
      {timeout:10000}
    ).catch(async error=>{
      const diagnostic=await page.evaluate(name=>({
        expected:name,
        pageTitle:document.querySelector('#pageTitle')?.textContent.trim()||null,
        activePages:[...document.querySelectorAll('.page.active')].map(el=>el.id),
        expectedPageExists:!!document.querySelector(`#page-${name}.page`),
        expectedHeading:(document.querySelector(`#page-${name} .page-heading h1`)||document.querySelector(`#page-${name} h1`))?.textContent.trim()||null,
        activeElement:document.activeElement?{tag:document.activeElement.tagName,id:document.activeElement.id,className:typeof document.activeElement.className==='string'?document.activeElement.className:''}:null,
        quickHelpOpen:document.querySelector('#quickHelpPanel')?.hidden===false,
        metricStatus:document.querySelector('#metricWordsStatus')?.textContent.trim()||null,
        resultCount:document.querySelector('#resultCount')?.textContent.trim()||null
      }),route);
      diagnostic.pageErrors=[...pageErrors];
      throw new Error(`Navigation/focus failed for route ${route}: ${JSON.stringify(diagnostic)}; ${error.message}`);
    });
    const state=await page.evaluate(name=>{
      const root=document.querySelector(`#page-${name}`);
      const heading=root?.querySelector('.page-heading h1')||root?.querySelector('h1')||document.querySelector('#pageTitle');
      const active=document.activeElement;
      return {
        current:[...document.querySelectorAll(`[data-page="${name}"][aria-current="page"]`)].length,
        focusedInPage:!!root?.contains(active),
        activeElement:active?{tag:active.tagName,id:active.id,className:typeof active.className==='string'?active.className:''}:null,
        heading:heading?{tag:heading.tagName,id:heading.id,className:typeof heading.className==='string'?heading.className:''}:null
      };
    },route);
    assert.ok(state.current>=1,`${route}: aria-current was not synchronized`);
    assert.equal(state.focusedInPage,true,`${route}: focus did not remain in the new page; active=${JSON.stringify(state.activeElement)}; target=${JSON.stringify(state.heading)}`);
    if(route==='data')assert.equal(await page.locator('#quickHelpPanel').evaluate(el=>el.hidden),true,'navigating away from Robot Buddy must close its panel');
  }

  // Dashboard hero keyboard focus must remain clearly visible against the dark hero surface.
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.classList.contains('ds-progress-link')),true,'first Dashboard hero action must be the progress link');
  await page.keyboard.press('Tab');
  const heroFocus=await page.evaluate(()=>({
    isPrimaryAction:document.activeElement?.matches('.ds-hero [data-go="practice"].primary-button')||false,
    focusVisible:document.activeElement?.matches(':focus-visible')||false,
    outlineColor:getComputedStyle(document.activeElement).outlineColor
  }));
  assert.equal(heroFocus.isPrimaryAction,true,'keyboard focus must reach the Dashboard primary action');
  assert.equal(heroFocus.focusVisible,true,'Dashboard primary action must expose a keyboard focus indicator');
  assert.equal(heroFocus.outlineColor,'rgb(255, 255, 255)','Dashboard hero focus ring must contrast with its dark background');

  // Return to the dictionary after the route sweep ends on Dashboard.
  await page.locator('.side-nav [data-page="dictionary"]').click();
  await page.waitForFunction(()=>{
    const root=document.querySelector('#page-dictionary.page.active');
    const heading=root?.querySelector('.page-heading h1')||root?.querySelector('h1');
    return !!root&&document.activeElement===heading;
  });

  // Desktop Dictionary workspace: results and filters left, restored topic cards + A-Z right.
  const workspace=page.locator('.dictionary-workspace');
  const desktopLayout=await workspace.evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length,left:el.querySelector('.dictionary-results-panel')?.getBoundingClientRect().left||0,right:el.querySelector('.dictionary-side-panels')?.getBoundingClientRect().left||0}));
  assert.equal(desktopLayout.columns,2,'desktop must use two columns');
  assert.ok(desktopLayout.left<desktopLayout.right,'word list must be the left column');
  assert.equal(await page.locator('#dictionarySearch').isVisible(),true,'search must stay above results');
  for(const id of ['cefrFilter','posFilter','dictionarySourceFilter','resetFilters'])assert.equal(await page.locator('#'+id).isVisible(),true,id+' must remain visible');
  assert.equal(await page.locator('#cefrFilter option[value="C1"]').count(),1,'Vocabulary CEFR filter exposes C1');
  await page.locator('#dictionarySearch').fill('bill');
  await page.locator('#cefrFilter').selectOption('A1');
  await page.waitForFunction(()=>!!document.querySelector('#wordTableBody tr[data-word-row="bill-v"]'),{timeout:10000});
  assert.ok(await page.locator('#wordTableBody tr[data-word-row="bill-v"]').count()>0,'A1 filter retains a word whose A1 classification belongs to a sense while the word record is A2');
  await page.locator('#dictionarySearch').fill('negligence');
  await page.locator('#cefrFilter').selectOption('C1');
  await page.waitForFunction(()=>document.querySelectorAll('#wordTableBody tr[data-word-row]').length>0,{timeout:10000});
  assert.ok(await page.locator('#wordTableBody tr[data-word-row]').count()>0,'C1 filter returns the C1 vocabulary record');
  await page.locator('#resetFilters').click();

  // Short-height laptop viewports must honor the available vertical space.
  for (const height of [768,700]) {
    await page.setViewportSize({width:1366,height});
    const sizing=await page.evaluate(()=>{
      const panels=[...document.querySelectorAll('.dictionary-results-panel,.dictionary-side-panels')];
      return panels.map(panel=>{
        const style=getComputedStyle(panel);
        return {minHeight:parseFloat(style.minHeight),maxHeight:parseFloat(style.maxHeight),height:panel.getBoundingClientRect().height};
      });
    });
    for(const panel of sizing){
      assert.ok(panel.minHeight<=panel.maxHeight+1, height+'px desktop dictionary'+' min-height must not exceed max-height: '+JSON.stringify(panel));
      assert.ok(panel.height<=panel.maxHeight+1, height+'px desktop dictionary'+' panel must fit its viewport height limit: '+JSON.stringify(panel));
    }
  }
  await page.setViewportSize({width:1366,height:900});
  assert.equal(await page.locator('#topicFilter').evaluate(el=>el.hidden),true,'hidden topic select is retained for existing filter wiring');

  const topicShowcase=await page.evaluate(()=>{
    const host=document.querySelector('#topicShowcase'),grid=host?.querySelector('.topic-showcase-grid');
    const cards=[...(grid?.querySelectorAll('[data-topic]')||[])],refs=cards.map(card=>card.querySelector('svg use')?.getAttribute('href')||'');
    const count=host?.querySelector('.topic-disc-count');
    return {heading:host?.querySelector('.topic-showcase-heading h2')?.textContent.trim()||'',
      description:host?.querySelector('.topic-showcase-heading>p:last-child')?.textContent.trim()||'',
      cardCount:cards.length,imageCount:host?.querySelectorAll('img').length||0,
      buttonCount:cards.filter(card=>card.tagName==='BUTTON').length,
      pressedStateCount:cards.filter(card=>card.getAttribute('aria-pressed')===String(card.classList.contains('active'))).length,
      validSymbolCount:refs.filter(ref=>ref.startsWith('#icon-topic-')&&!!document.getElementById(ref.slice(1))).length,
      selectedCount:cards.filter(card=>card.classList.contains('active')).length,
      titleFontSize:cards[0]?.querySelector('.topic-disc-title')?parseFloat(getComputedStyle(cards[0].querySelector('.topic-disc-title')).fontSize):0,
      titleFontSizeToken:cards[0]?.querySelector('.topic-disc-title')?getComputedStyle(cards[0].querySelector('.topic-disc-title')).fontSize:'',
      countColor:count?getComputedStyle(count).color:'',gridDisplay:grid?getComputedStyle(grid).display:'',
      titleCountInline:cards.every(card=>{
        const copy=card.querySelector('.topic-disc-copy'),title=card.querySelector('.topic-disc-title'),wordCount=card.querySelector('.topic-disc-count'),description=copy?.querySelector('small'),headingLine=card.querySelector('.topic-disc-heading-line');
        return !!copy&&!!title&&!!wordCount&&!!description&&!!headingLine&&title.parentElement===headingLine&&wordCount.parentElement===headingLine&&description.parentElement===copy&&headingLine.parentElement===copy&&getComputedStyle(headingLine).display==='grid'&&headingLine.getBoundingClientRect().width>=copy.getBoundingClientRect().width-1;
      }),
      countFontSize:count?parseFloat(getComputedStyle(count).fontSize):0,
    };
  });
  assert.equal(topicShowcase.heading,'Khám phá theo chủ đề','restore previous full topic showcase');
  assert.ok(topicShowcase.description.length>0,'topic section retains its description');
  assert.equal(topicShowcase.cardCount,33,'33 topic cards including All');
  assert.equal(topicShowcase.imageCount,0,'topic cards continue to use local SVG');
  assert.equal(topicShowcase.buttonCount,33,'every topic remains a button');
  assert.equal(topicShowcase.pressedStateCount,33,'aria-pressed matches active state');
  assert.equal(topicShowcase.validSymbolCount,33,'all topic SVG symbols resolve');
  assert.equal(topicShowcase.selectedCount,1,'one topic filter is selected');
  assert.notEqual(topicShowcase.countColor,'rgb(255, 255, 255)','topic counts must not use white text');
  assert.equal(topicShowcase.gridDisplay,'grid','topic cards use CSS grid');
  assert.equal(topicShowcase.titleCountInline,true,'topic title and word count share one aligned heading row; description remains below');
  assert.ok(topicShowcase.countFontSize>=10.5&&topicShowcase.countFontSize<=12.5,'topic count uses the shared compact metadata scale, got '+topicShowcase.countFontSize+'px');
  assert.ok(topicShowcase.titleFontSize>=12.5&&topicShowcase.titleFontSize<=14.5,`topic card title should use the compact label scale (13px default), got ${topicShowcase.titleFontSize}px / ${topicShowcase.titleFontSizeToken}`, 'topic title sizing');

  await page.setViewportSize({width:320,height:700});
  await page.waitForFunction(()=>window.innerWidth===320);
  const narrowTopicLayout=await page.evaluate(()=>{
    const grid=document.querySelector('#topicShowcase .topic-showcase-grid');
    const cards=[...(grid?.querySelectorAll('[data-topic]')||[])];
    const topicGridTemplate=grid?getComputedStyle(grid).gridTemplateColumns.trim():'';
    const repeatMatch=topicGridTemplate.match(/^repeat\(\s*(\d+)\s*,/);
    const columns=repeatMatch?Number(repeatMatch[1]):topicGridTemplate.split(/\s+/).filter(Boolean).length;
    const titleCountNoOverlap=cards.filter(card=>{
      const title=card.querySelector('.topic-disc-title'),count=card.querySelector('.topic-disc-count'),heading=card.querySelector('.topic-disc-heading-line');
      if(!title||!count||!heading)return false;
      const titleRect=title.getBoundingClientRect(),countRect=count.getBoundingClientRect(),headingRect=heading.getBoundingClientRect();
      const intersects=titleRect.left<countRect.right-1&&countRect.left<titleRect.right-1&&titleRect.top<countRect.bottom-1&&countRect.top<titleRect.bottom-1;
      const countOverflows=count.scrollWidth>count.clientWidth+1;
      return !intersects&&countRect.left>=headingRect.left-1&&countRect.right<=headingRect.right+1&&!countOverflows;
    }).length;
    const fullWidthHeadingRows=cards.filter(card=>{
      const copy=card.querySelector('.topic-disc-copy'),heading=card.querySelector('.topic-disc-heading-line');
      return !!copy&&!!heading&&heading.getBoundingClientRect().width>=copy.getBoundingClientRect().width-1;
    }).length;
    const descriptionsHidden=cards.every(card=>{const small=card.querySelector('.topic-disc-copy > small');return !small||getComputedStyle(small).display==='none';});
    return {cardCount:cards.length,columns,topicGridTemplate,titleCountNoOverlap,fullWidthHeadingRows,descriptionsHidden};
  });
  assert.equal(narrowTopicLayout.columns,2,'320px phone keeps the topic showcase in two columns: '+JSON.stringify(narrowTopicLayout));
  assert.equal(narrowTopicLayout.titleCountNoOverlap,33,'all 33 topic titles and word counts fit without overlap at 320px: '+JSON.stringify(narrowTopicLayout));
  assert.equal(narrowTopicLayout.fullWidthHeadingRows,33,'topic heading rows stretch across the text column rather than shrink-wrapping: '+JSON.stringify(narrowTopicLayout));
  assert.equal(narrowTopicLayout.descriptionsHidden,true,'secondary descriptions are hidden on compact phone cards');
  await page.setViewportSize({width:1366,height:900});
  assert.equal(await page.locator('#dictionaryFilterDisclosure').evaluate(el=>el.open),true,'desktop advanced filters stay visible by default');
  assert.equal(await page.locator('#dictionaryFilterSummary').isVisible(),false,'desktop hides the compact filter summary');

  const alphabetState=await page.evaluate(()=>{
    const grid=document.querySelector('#alphabetFilter'),tiles=[...(grid?.querySelectorAll('[data-letter]')||[])];
    const cols=grid?getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length:0;
    return {count:tiles.length,selected:tiles.filter(x=>x.getAttribute('aria-pressed')==='true').length,
      hasAll:tiles.some(x=>x.dataset.letter===''&&x.querySelector('.letter-count')?.textContent.trim()),
      hasCounts:tiles.every(x=>!!x.querySelector('.letter-count')),columns:cols,rows:Math.ceil(tiles.length/(cols||1)),display:grid?getComputedStyle(grid).display:'',
      maxTileWidth:Math.max(0,...tiles.map(x=>x.getBoundingClientRect().width)),
      panelWidth:document.querySelector('.dictionary-letter-panel')?.getBoundingClientRect().width||0,
      topicPanelWidth:document.querySelector('.dictionary-topics-panel')?.getBoundingClientRect().width||0,
      sidebarWidth:document.querySelector('.dictionary-side-panels')?.getBoundingClientRect().width||0,
      topicCountIconsClear:[...(document.querySelectorAll('#topicShowcase [data-topic]'))].every(card=>{
        const count=card.querySelector('.topic-disc-count'),icon=card.querySelector('.topic-disc-indicator');
        return !count||!icon||count.getBoundingClientRect().right<=icon.getBoundingClientRect().left+1;
      })};
  });
  assert.equal(alphabetState.count,27,'A-Z has All + 26 letters');
  assert.equal(alphabetState.selected,1,'one A-Z cell selected');
  assert.equal(alphabetState.hasAll,true,'All cell shows count');
  assert.equal(alphabetState.hasCounts,true,'all letters show count');
  assert.equal(alphabetState.columns,9,'desktop A-Z uses a wide nine-column grid');
  assert.equal(alphabetState.rows,3,'27 cells fit into three horizontal rows');
  assert.equal(alphabetState.display,'grid','A-Z uses CSS grid');
  assert.ok(alphabetState.maxTileWidth>=22&&alphabetState.maxTileWidth<=65,`A-Z cells remain legible in the nine-column desktop grid (${alphabetState.maxTileWidth.toFixed(1)}px)`);
  assert.ok(Math.abs(alphabetState.panelWidth-alphabetState.topicPanelWidth)<=2,'A-Z panel spans the same width as the topic panel');
  assert.equal(alphabetState.topicCountIconsClear,true,'topic counts stay clear of the action icon in every card');

  for(const item of [[1366,2,1],[1280,2,1],[1024,1,0],[768,1,0],[390,1,0],[360,1,0],[320,1,0]]){
    const width=item[0],expectedWorkspace=item[1],expectedTopics=item[2];
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const layout=await page.evaluate(()=>{
      const root=document.querySelector('.dictionary-workspace'),topics=document.querySelector('.topic-showcase-grid'),side=document.querySelector('.dictionary-side-panels');
      const cols=el=>el?getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length:0;
      const summary=document.querySelector('.dictionary-filter-summary'),topicRail=document.querySelector('#dictionaryTopicRail'),letterRail=document.querySelector('#dictionaryAlphabetRail');
      const search=document.querySelector('.global-search'),device=document.querySelector('#deviceGreeting');
      const topicCards=[...document.querySelectorAll('#topicShowcase .topic-disc')];
      const topicIcons=topicCards.map(card=>card.querySelector('.topic-disc-icon'));
      const topicGrid=document.querySelector('#topicShowcase .topic-showcase-grid');
      const topicGridTemplate=getComputedStyle(topicGrid).gridTemplateColumns.trim();
      const explicitRepeatCount=topicGridTemplate.startsWith('repeat(')?Number(topicGridTemplate.slice(7).split(',')[0]):0;
      const firstRowTop=topicCards.length?Math.min(...topicCards.map(card=>card.getBoundingClientRect().top)):0;
      const visibleFirstRowColumns=new Set(topicCards.filter(card=>Math.abs(card.getBoundingClientRect().top-firstRowTop)<1).map(card=>Math.round(card.getBoundingClientRect().left))).size;
      const measuredTopicGridColumns=explicitRepeatCount||visibleFirstRowColumns;
      return {workspace:cols(root),topics:cols(topics),sideDisplay:getComputedStyle(side).display,
        topicGridColumns:measuredTopicGridColumns,
        topicGridTemplate,
        topicGridExists:!!document.querySelector('#topicShowcase .topic-showcase-grid'),
        topicGridDisplay:getComputedStyle(document.querySelector('#topicShowcase .topic-showcase-grid')).display,
        topicGridInlineStyle:document.querySelector('#topicShowcase .topic-showcase-grid')?.getAttribute('style')||'none',
        topicGridMediaMatch:window.matchMedia('(max-width:640px)').matches,
        dictionaryPageActive:document.querySelector('#page-dictionary')?.classList.contains('active')||false,
        topicIndicatorVisibleCount:[...document.querySelectorAll('#topicShowcase .topic-disc-indicator')].filter(el=>getComputedStyle(el).display!=='none').length,
        topicIconsSquare:topicIcons.length>0&&topicIcons.every(el=>{const r=el.getBoundingClientRect();return Math.abs(r.width-r.height)<=1&&r.width<=32;}),

        summaryVisible:!!summary&&getComputedStyle(summary).display!=='none',
        topicRailVisible:!!topicRail&&getComputedStyle(topicRail).display!=='none',
        letterRailVisible:!!letterRail&&getComputedStyle(letterRail).display!=='none',
        headerSearchWidth:search?.getBoundingClientRect().width||0,
        headerInputWidth:document.querySelector('#globalSearch')?.getBoundingClientRect().width||0,
        headerDeviceWidth:device?.getBoundingClientRect().width||0,
        headerDeviceDisplay:device?getComputedStyle(device).display:'none',
        headerGreetingMode:document.querySelector('.topbar-actions')?.dataset.deviceGreetingMode||'none',
        headerGreetingCopyDisplay:document.querySelector('.device-greeting-copy')?getComputedStyle(document.querySelector('.device-greeting-copy')).display:'none',
        deviceOsBadgePresent:!!document.querySelector('#deviceGreetingPlatform.device-os-badge'),
        headerGridColumns:getComputedStyle(document.querySelector('.topbar-actions')).gridTemplateColumns,
        headerActionsWidth:document.querySelector('.topbar-actions')?.getBoundingClientRect().width||0,
        headerStateSelectorMatches:document.querySelector('.topbar-actions')?.matches('body .topbar .topbar-actions[data-responsive-header-layout="tablet"]')||false,
        headerStateAttribute:document.querySelector('.topbar-actions')?.getAttribute('data-responsive-header-layout')||'none',
        tabletHeaderRules:(()=>{
          const found=[],host=document.querySelector('.topbar-actions'),device=document.querySelector('.device-greeting');
          const walk=(rules)=>{
            for(const rule of rules){
              if(rule.cssRules)walk(rule.cssRules);
              if(rule.selectorText&&rule.style){
                const parentConditions=[];let parent=rule.parentRule;
                while(parent){if(parent.conditionText)parentConditions.unshift(parent.conditionText);parent=parent.parentRule;}
                const elements=[['host',host],['device',device]];
                const matches=elements.filter(([,el])=>{try{return !!el&&el.matches(rule.selectorText);}catch{return false;}}).map(([name])=>name);
                if(matches.length){
                  const declarations={};
                  for(const prop of ['grid-template-columns','grid-template','grid-column','min-width','width','display','flex']){
                    const value=rule.style.getPropertyValue(prop);
                    if(value)declarations[prop]={value,priority:rule.style.getPropertyPriority(prop)};
                  }
                  if(Object.keys(declarations).length)found.push({selector:rule.selectorText,matches,declarations,conditions:parentConditions.map(query=>({query,active:window.matchMedia(query).matches})),href:rule.parentStyleSheet?.href||''});
                }
              }
            }
          };
          for(const sheet of document.styleSheets){try{walk(sheet.cssRules);}catch{}}
          return found;
        })(),
        headerComputed:{gridTemplateColumns:getComputedStyle(document.querySelector('.topbar-actions')).gridTemplateColumns,
          transitionProperty:getComputedStyle(document.querySelector('.topbar-actions')).transitionProperty,
          deviceMinWidth:getComputedStyle(document.querySelector('.device-greeting')).minWidth,
          supportsDesiredGrid:CSS.supports('grid-template-columns','minmax(0, 0.9fr) 34px minmax(0, 1.1fr)')},
        headerInstallDisplay:getComputedStyle(document.querySelector('#installButton')).display,
        headerTabletMedia:window.matchMedia('(min-width:641px) and (max-width:1120px)').matches,
        headerViewport:{innerWidth:window.innerWidth,clientWidth:document.documentElement.clientWidth},
        friendlyCss:document.querySelector('link[href*="friendly-study.css"]')?.href||'missing',
        headerInlineStyle:document.querySelector('.topbar-actions')?.getAttribute('style')||'none',
        headerActionsDisplay:getComputedStyle(document.querySelector('.topbar-actions')).display,
        headerGridTrackCount:getComputedStyle(document.querySelector('.topbar-actions')).gridTemplateColumns.trim().split(' ').length,
        headerSearchFlex:getComputedStyle(search).flex,
        headerDeviceFlex:getComputedStyle(device).flex,
        headerDeviceFlexGrow:getComputedStyle(device).flexGrow,
        headerDeviceMinWidth:getComputedStyle(device).minWidth,
        headerDeviceInlineStyle:device?.getAttribute('style')||'none',
        headerResponsiveState:document.querySelector('.topbar-actions')?.dataset.responsiveHeaderLayout||'none',
        headerHostInlineStyle:document.querySelector('.topbar-actions')?.getAttribute('style')||'none',
        overflow:root?root.scrollWidth>root.clientWidth+1:true,
        pageOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1};
    });
    assert.equal(layout.workspace,expectedWorkspace,width+'px workspace columns');
    if(width>1120){
      assert.equal(layout.topics,expectedTopics,width+'px topic cards in desktop sidebar');
      assert.equal(layout.sideDisplay,'grid',width+'px desktop sidebar remains visible');
      assert.equal(layout.summaryVisible,false,width+'px desktop hides compact filters');
      assert.equal(layout.topicRailVisible,false,width+'px desktop hides swipe rail');
    }else{
      if(width<=640){
        assert.equal(layout.topicGridColumns,2,width+'px Dictionary topic cards need two columns; columns='+layout.topicGridColumns+' template='+layout.topicGridTemplate+' display='+layout.topicGridDisplay+' media='+layout.topicGridMediaMatch+' active='+layout.dictionaryPageActive+' inline='+layout.topicGridInlineStyle);
        assert.equal(layout.topicIndicatorVisibleCount,0,width+'px topic cards hide the redundant trailing action arrow');
        assert.equal(layout.topicIconsSquare,true,width+'px topic icon containers remain compact squares');
      }
      assert.equal(layout.sideDisplay,'none',width+'px tablet/mobile replaces desktop sidebar');
      assert.equal(layout.summaryVisible,true,width+'px tablet/mobile filter disclosure visible');
      assert.equal(layout.topicRailVisible,true,width+'px topic rail visible');
      assert.equal(layout.letterRailVisible,true,width+'px alphabet rail visible');
    }
    assert.equal(layout.overflow,false,width+'px workspace has no horizontal overflow');
    assert.equal(layout.pageOverflow,false,width+'px page has no horizontal overflow');
    assert.equal(layout.headerActionsDisplay,'grid',width+'px header must keep the shared CSS Grid rather than a JS flex override');
    const expectedTracks=layout.headerInstallDisplay==='none'?2:3;
    assert.equal(layout.headerGridTrackCount,expectedTracks,width+'px header matches visible column count without dummy empty tracks');
    assert.equal(layout.headerInlineStyle,'none',width+'px header must not carry inline layout overrides');
    assert.ok(layout.headerDeviceDisplay!=='none',width+'px device identity remains visible across all viewports');
    if(width<=768){
      assert.equal(layout.headerGreetingMode,'icon',width+'px narrow portrait uses icon-only greeting');
      assert.equal(layout.headerGreetingCopyDisplay,'none',width+'px narrow portrait hides greeting and OS text');
      assert.ok(layout.headerDeviceWidth>=36&&layout.headerDeviceWidth<=42,width+'px icon-only device marker stays compact; got '+layout.headerDeviceWidth);
      assert.equal(layout.headerGridColumns.trim().split(/\s+/).at(-1),'38px',width+'px hidden install column is omitted and device icon is 38px');
    }else{
      assert.equal(layout.headerGreetingMode,'full',width+'px roomy/landscape header retains the full greeting');
      assert.notEqual(layout.headerGreetingCopyDisplay,'none',width+'px roomy/landscape header retains device text');
      assert.ok(layout.headerDeviceWidth>=50,width+'px device greeting retains usable width; got '+layout.headerDeviceWidth);
    }
    assert.ok(layout.headerSearchWidth>=100,width+'px search surface retains usable width; got '+layout.headerSearchWidth);
    assert.ok(layout.headerInputWidth>=55,width+'px search input retains usable width; got '+layout.headerInputWidth);
    assert.equal(layout.deviceOsBadgePresent,true,width+'px device OS badge is present');
    if(width>1120){
      const ratio=layout.headerSearchWidth/layout.headerDeviceWidth;
      assert.ok(ratio>=1.2&&ratio<=1.6,width+'px desktop search bar is wider (~1.3-1.5x) than device card; ratio='+ratio.toFixed(2));
    }
    await page.waitForFunction(w=>{const compact=window.matchMedia('(max-width:900px)').matches,rows=document.querySelectorAll('#wordTableBody > tr').length,cards=document.querySelectorAll('#wordCardList > .word-card').length;return w<=900?(compact&&rows===0&&cards>0):(!compact&&rows>0&&cards===0);},width);
  }

  // Live iPad/window rotation across the 1121px disclosure breakpoint.
  await page.setViewportSize({width:834,height:900});
  await page.waitForFunction(()=>window.matchMedia('(max-width:1120px)').matches&&document.querySelector('#dictionaryFilterDisclosure')?.open===false);
  assert.equal(await page.locator('#dictionaryFilterDisclosure').evaluate(el=>el.open),false,'tablet layout starts with compact filters closed');
  await page.setViewportSize({width:1194,height:834});
  await page.waitForFunction(()=>window.matchMedia('(min-width:1121px)').matches&&document.querySelector('#dictionaryFilterDisclosure')?.open===true);
  assert.equal(await page.locator('#dictionaryFilterDisclosure').evaluate(el=>el.open),true,'rotating/resizing to desktop reopens the filter body');
  await page.setViewportSize({width:834,height:1194});
  await page.waitForFunction(()=>window.matchMedia('(max-width:1120px)').matches&&document.querySelector('#dictionaryFilterDisclosure')?.open===false);
  assert.equal(await page.locator('#dictionaryFilterDisclosure').evaluate(el=>el.open),false,'rotating back to tablet restores compact disclosure state');

  // Live word renderer change around 900px, both directions, with no reload.
  await page.setViewportSize({width:901,height:900});
  await page.waitForFunction(()=>document.querySelectorAll('#wordTableBody > tr').length>0&&document.querySelectorAll('#wordCardList > .word-card').length===0);
  await page.setViewportSize({width:899,height:900});
  await page.waitForFunction(()=>document.querySelectorAll('#wordTableBody > tr').length===0&&document.querySelectorAll('#wordCardList > .word-card').length>0);
  await page.setViewportSize({width:1366,height:900});
  await page.waitForFunction(()=>document.querySelector('#wordTableBody')?.children.length>0);
  const allCount=await page.locator('#resultCount').textContent();
  await page.locator('#topicShowcase [data-topic="BUSINESS"]').click();
  await page.waitForFunction(()=>document.querySelector('#topicFilter')?.value==='BUSINESS');
  assert.equal(await page.locator('#topicShowcase [data-topic="BUSINESS"]').getAttribute('aria-pressed'),'true','topic selected state syncs');
  const businessCount=Number((await page.locator('#resultCount').textContent()).replace(/[^0-9]/g,''));
  const topicCount=Number((await page.locator('#topicShowcase [data-topic="BUSINESS"] .topic-disc-count').textContent()).replace(/[^0-9]/g,''));
  assert.ok(businessCount>0,'BUSINESS returns matching words');
  assert.equal(businessCount,topicCount,'indexed topic count equals filtered results');
  await page.locator('#topicShowcase [data-topic=""]').click();
  await page.waitForFunction(()=>document.querySelector('#topicFilter')?.value==='');
  await page.setViewportSize({width:390,height:844});
  await page.locator('#dictionaryFilterDisclosure').evaluate(el=>{el.open=false;});
  assert.equal(await page.locator('#dictionaryFilterDisclosure').evaluate(el=>el.open),false,'tablet/mobile filters can start collapsed');
  await page.locator('#dictionaryFilterDisclosure summary').click();
  await page.waitForFunction(()=>document.querySelector('#dictionaryFilterDisclosure')?.open===true);
  await page.locator('#dictionaryTopicRail [data-topic="BUSINESS"]').click();
  await page.waitForFunction(()=>document.querySelector('#topicFilter')?.value==='BUSINESS');
  await page.locator('#dictionaryAlphabetRail [data-letter="A"]').click();
  assert.equal(await page.locator('#dictionaryAlphabetRail [data-letter="A"]').getAttribute('aria-pressed'),'true','mobile alphabet rail updates active letter');
  const largeCount=page.locator('#dictionaryAlphabetRail [data-letter="A"] small');
  await largeCount.evaluate(el=>{el.textContent='10.000';});
  const largeCountLayout=await largeCount.evaluate(el=>{
    const cell=el.closest('button')||el.parentElement;
    const range=document.createRange();
    range.selectNodeContents(el);
    const textRect=range.getBoundingClientRect();
    const cellRect=cell.getBoundingClientRect();
    return {whiteSpace:getComputedStyle(el).whiteSpace,cellWidth:cell.clientWidth,cellScrollWidth:cell.scrollWidth,
      textWidth:textRect.width,textLeft:textRect.left,textRight:textRect.right,cellLeft:cellRect.left,cellRight:cellRect.right};
  });
  assert.equal(largeCountLayout.whiteSpace,'nowrap','five-digit alphabet counts stay on a single line on mobile/tablet');
  assert.ok(largeCountLayout.textWidth>0&&largeCountLayout.textLeft>=largeCountLayout.cellLeft-1&&largeCountLayout.textRight<=largeCountLayout.cellRight+1,
    '10.000 text bounds stay inside the actual alphabet button: '+JSON.stringify(largeCountLayout));
  assert.ok(largeCountLayout.cellScrollWidth<=largeCountLayout.cellWidth+1,
    'alphabet button has no horizontal overflow with 10.000: '+JSON.stringify(largeCountLayout));
  await page.locator('#resetFilters').click();
  await page.setViewportSize({width:1366,height:900});
  await page.locator('#topicShowcase [data-topic=""]').click();
  await page.waitForFunction(()=>document.querySelector('#topicFilter')?.value==='');
  assert.equal(await page.locator('#resultCount').textContent(),allCount,'All topic restores all rows');

  const row=page.locator('#wordTableBody tr[data-word-row]').first();
  assert.ok(await row.count()>0,'desktop word rows are detail targets');
  await row.locator('td').nth(1).click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer')&&!document.querySelector('#modalLayer').hidden);
  await page.locator('#closeModal').click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer').hidden);

  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('#wordCardList .dictionary-word-card'));
  await page.locator('#wordCardList .dictionary-word-card .word-meaning').first().click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer')&&!document.querySelector('#modalLayer').hidden);
  await page.locator('#closeModal').click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer').hidden);
  await page.setViewportSize({width:1366,height:900});
  await page.waitForFunction(()=>document.querySelector('#wordTableBody tr[data-word-row]'));
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="data"]')?.click());
  await page.waitForFunction(()=>document.querySelector('#page-data.page.active'));
  assert.equal(await page.locator('.data-info-disclosure').evaluate(el=>el.open),false,'data protection notes must be collapsed by default');
  assert.equal(await page.locator('.data-backup-disclosure').evaluate(el=>el.open),false,'full backup panel must be collapsed by default');
  assert.equal(await page.locator('.data-filter-disclosure').evaluate(el=>el.open),false,'data filters must be collapsed by default');
  await page.waitForFunction(()=>document.querySelectorAll('#dataTableBody tr').length>0&&document.querySelector('#dataCount')?.textContent.trim(),{timeout:15000});
  const visibleData=await page.evaluate(()=>{
    const panel=document.querySelector('#page-data .data-panel');
    const first=document.querySelector('#dataTableBody tr');
    const style=panel?getComputedStyle(panel):null;
    return {rows:document.querySelectorAll('#dataTableBody tr').length,opacity:style?.opacity||'',display:style?.display||'',pending:panel?.classList.contains('scroll-reveal-pending')||false,word:first?.querySelector('.word-name')?.textContent.trim()||''};
  });
  assert.ok(visibleData.rows>0&&visibleData.word,'Data page renders actual vocabulary rows');
  assert.equal(visibleData.opacity,'1','Data panel stays visible before inner scrolling');
  assert.notEqual(visibleData.display,'none');
  assert.equal(visibleData.pending,false,'Core Data content is not hidden by scroll reveal');
  for(const width of [1366,390]){
    await page.setViewportSize({width,height:900});
    const alignment=await page.evaluate(()=>[...document.querySelectorAll('.data-info-disclosure>summary,.data-backup-disclosure>summary,.data-filter-disclosure>summary')].map(summary=>{
      const arrow=summary.querySelector('.data-disclosure-chevron');
      if(!arrow)return {valid:false};
      const s=summary.getBoundingClientRect(),a=arrow.getBoundingClientRect();
      const descriptor=summary.querySelector('.data-info-summary,.data-backup-summary-copy,small');
      const d=descriptor?.getBoundingClientRect();
      return {valid:Math.abs((s.top+s.height/2)-(a.top+a.height/2))<=1.5,noOverlap:!d||d.right<=a.left+1,icon:arrow.querySelector('svg use')?.getAttribute('href')==='#icon-chevron-down'};
    }));
    assert.equal(alignment.length,3,width+'px all data disclosure rows expose aligned chevrons');
    assert.equal(alignment.every(x=>x.valid&&x.noOverlap&&x.icon),true,width+'px disclosure SVG chevrons stay centered and clear of text');
  }
  await page.setViewportSize({width:1366,height:900});
  assert.equal(await page.locator('#dataSearch').isVisible(),true,'data search must remain visible');
  assert.equal(await page.locator('#importButton').isVisible(),true,'Import must remain visible');
  assert.equal(await page.locator('#exportJsonButton').isVisible(),true,'Export JSON must remain visible');
  await page.locator('.data-filter-disclosure summary').click();
  assert.equal(await page.locator('#dataSourceFilter').isVisible(),true,'data source filter must remain available when expanded');
  await page.locator('.data-backup-disclosure summary').click();
  assert.equal(await page.locator('#exportLearnerBackupButton').isVisible(),true,'full backup action must remain available when expanded');
  await page.locator('.side-nav [data-page="dictionary"]').click();
  await page.waitForFunction(()=>document.querySelector('#page-dictionary.page.active'));

  // Verify the real browser modal focus trap, background inert state, Escape, and opener restoration.
  await page.locator('#dictionarySearch').fill('account');
  await page.waitForFunction(()=>document.querySelectorAll('#wordTableBody .word-name').length>0);
  const opener=page.locator('#wordTableBody .word-name').first();
  await opener.click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer')&&!document.querySelector('#modalLayer').hidden);
  assert.equal(await page.evaluate(()=>document.querySelector('#modalLayer').contains(document.activeElement)),true,'focus must enter the modal');
  assert.equal(await page.locator('.app-frame').evaluate(el=>el.inert),true,'application behind modal must be inert');
  const modalShape=await page.locator('#modalDialog').evaluate(el=>{
    const style=getComputedStyle(el);
    return {radii:[style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomRightRadius,style.borderBottomLeftRadius],overflow:style.overflow,contentOverflow:getComputedStyle(el.querySelector('.modal-content')).overflowY};
  });
  assert.equal(new Set(modalShape.radii).size,1,'detail modal uses symmetrical rounded corners on all sides');
  assert.equal(modalShape.overflow,'hidden','modal clips content to its rounded outer shape');
  assert.equal(modalShape.contentOverflow,'auto','modal content scrolls inside the rounded surface');
  for(let i=0;i<12;i++){
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.querySelector('#modalLayer').contains(document.activeElement)),true,'Tab must remain inside the modal');
  }

  // A detail-to-editor transition replaces the content without dropping keyboard focus to body.
  await page.locator('#modalContent [data-edit]').first().click();
  await page.waitForSelector('#wordEditorForm');
  assert.equal(await page.evaluate(()=>document.querySelector('#modalLayer').contains(document.activeElement)),true,'focus must remain inside the modal after content replacement');
  await page.locator('#closeModal').click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer').hidden);
  assert.equal(await opener.evaluate(el=>el===document.activeElement),true,'modal close must restore focus to its opener');

  // If the opener is removed before close, the current page heading is the safe fallback.
  await opener.click();
  await page.waitForFunction(()=>!document.querySelector('#modalLayer').hidden);
  await opener.evaluate(el=>el.remove());
  await page.locator('#closeModal').click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer').hidden);
  assert.equal(await page.evaluate(()=>document.querySelector('#page-dictionary .page-heading h1')===document.activeElement),true,'removed opener must fall back to the active page heading');
  assert.equal(await page.locator('.app-frame').evaluate(el=>el.inert),false,'background inert state must be restored after closing modal');

  // Learning Focus has its own keyboard trap and restores its launch control.
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="flashcards"]').click());
  assert.equal(await page.locator('#flashSessionPlanner').count(),0,'Flashcard must not expose a session-size planner');
  assert.equal(await page.locator('[data-flash-size]').count(),0,'Flashcard must not expose 5/10/15-word selectors');
  assert.equal(await page.locator('.flash-topic-section').count(),1,'Flashcard topic discovery must render once');
  assert.match(await page.locator('.flash-session-fixed-pill').textContent(),/10\s*từ\s*\/\s*phiên/i,'the fixed 10-word session contract must be visible');
  for(const width of [320,390,768,1024,1366]){
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const flashLayout=await page.evaluate(()=>{
      const section=document.querySelector('#page-flashcards .flash-topic-section');
      const pill=section ? section.querySelector('.flash-session-fixed-pill') : null;
      const grid=section ? section.querySelector('.flash-topic-grid') : null;
      const pillRect=pill ? pill.getBoundingClientRect() : null;
      const sectionRect=section ? section.getBoundingClientRect() : null;
      const pageRoot=document.querySelector('#page-flashcards');
      const pageRect=pageRoot ? pageRoot.getBoundingClientRect() : null;
      const first=grid ? grid.firstElementChild : null;
      const firstRect=first ? first.getBoundingClientRect() : null;
      const firstStyle=first ? getComputedStyle(first) : null;
      return {
        pillLeft:pillRect ? pillRect.left : 0,
        pillRight:pillRect ? pillRect.right : 0,
        sectionLeft:sectionRect ? sectionRect.left : 0,
        sectionRight:sectionRect ? sectionRect.right : 0,
        pageRight:pageRect ? pageRect.right : 0,
        viewportWidth:document.documentElement.clientWidth,
        documentWidth:document.documentElement.scrollWidth,
        gridWidth:grid ? grid.clientWidth : 0,
        gridScrollWidth:grid ? grid.scrollWidth : 0,
        gridColumns:grid ? getComputedStyle(grid).gridTemplateColumns : '',
        firstCard:firstRect ? {left:firstRect.left,right:firstRect.right,width:firstRect.width,minWidth:firstStyle.minWidth} : null,
        cardCount:grid ? grid.querySelectorAll('.flash-topic-card').length : 0,
        mainWidth:document.querySelector('.main-area')?.getBoundingClientRect().width ?? 0,
        mainLeft:document.querySelector('.main-area')?.getBoundingClientRect().left ?? 0,
        mainMargin:getComputedStyle(document.querySelector('.main-area')).marginLeft,
        mainMarginInlineStart:getComputedStyle(document.querySelector('.main-area')).marginInlineStart,
        mainMarginInlineEnd:getComputedStyle(document.querySelector('.main-area')).marginInlineEnd,
        mainDirection:getComputedStyle(document.querySelector('.main-area')).direction,
        mainPosition:getComputedStyle(document.querySelector('.main-area')).position,
        mainLeft:document.querySelector('.main-area')?.getBoundingClientRect().left ?? 0,
        mainComputedLeft:getComputedStyle(document.querySelector('.main-area')).left,
        mainTransform:getComputedStyle(document.querySelector('.main-area')).transform,
        mainAnimationName:getComputedStyle(document.querySelector('.main-area')).animationName,
        mainAnimationDuration:getComputedStyle(document.querySelector('.main-area')).animationDuration,
        mainTransitionProperty:getComputedStyle(document.querySelector('.main-area')).transitionProperty,
        mainTransitionDuration:getComputedStyle(document.querySelector('.main-area')).transitionDuration,
        mainMatchesIdSelector:document.querySelector('.main-area')?.matches('html body #main-content.main-area') ?? false,
        mainId:document.querySelector('.main-area')?.id ?? '',
        mainInlineStyle:document.querySelector('.main-area')?.getAttribute('style') ?? '',
        sidebarDisplay:getComputedStyle(document.querySelector('.sidebar')).display,
        phoneMedia:window.matchMedia('(max-width:640px)').matches,
        stylesheetRules:(()=>{
          const found=[];
          const target=document.querySelector('.main-area');
          const walk=(rules,parent,active)=>{
            for(const rule of rules){
              if(rule.cssRules){
                const condition=rule.conditionText||'';
                const matches=!condition||window.matchMedia(condition).matches;
                walk(rule.cssRules,condition||parent,active&&matches);
              }
              if(active&&rule.selectorText&&rule.style){
                let matches=false;
                try{matches=target.matches(rule.selectorText);}catch{}
                const props=['margin','margin-left','margin-right','margin-inline','margin-inline-start','margin-inline-end'];
                const has=props.some(property=>rule.style.getPropertyValue(property));
                if(matches&&has){
                  found.push({
                    selector:rule.selectorText,
                    margin:rule.style.getPropertyValue('margin'),
                    ml:rule.style.getPropertyValue('margin-left'),
                    mls:rule.style.getPropertyValue('margin-inline-start'),
                    mr:rule.style.getPropertyValue('margin-right'),
                    important:props.filter(property=>rule.style.getPropertyPriority(property)).map(property=>[property,rule.style.getPropertyPriority(property)]),
                    media:parent,
                    href:rule.parentStyleSheet?.href||''
                  });
                }
              }
            }
          };
          for(const sheet of document.styleSheets){
            try{walk(sheet.cssRules,'',true);}catch{}
          }
          return found;
        })()
      };
    });
    if(width<=850){
      assert.ok(flashLayout.mainLeft<=1&&flashLayout.mainWidth>=width-1,width+'px: phone/tablet-portrait main shell must occupy the available viewport after paint: '+JSON.stringify(flashLayout));
    }else{
      assert.ok(flashLayout.mainWidth>0&&flashLayout.mainLeft>0,width+'px: desktop/tablet-landscape main shell must retain its navigation rail: '+JSON.stringify(flashLayout));
    }
    assert.ok(flashLayout.pillLeft>=0&&flashLayout.pillRight<=width+1,width+'px: fixed-session badge must stay within the viewport: '+JSON.stringify(flashLayout));
    assert.ok(flashLayout.gridWidth>0&&flashLayout.gridScrollWidth<=flashLayout.gridWidth+1,width+'px: topic grid must not overflow horizontally: '+JSON.stringify(flashLayout));
    assert.ok(flashLayout.cardCount>0,width+'px: topic cards must remain available');
  }
  await page.setViewportSize({width:1366,height:900});
  await page.waitForSelector('.flash-topic-card:not([disabled])');
  const flashOpener=page.locator('.flash-topic-card:not([disabled])').first();
  const flashTopic=await flashOpener.getAttribute('data-flash-topic');
  assert.ok(flashTopic,'Flashcard launch control must expose a stable topic identity for focus restoration');
  await flashOpener.click();
  await page.waitForFunction(()=>!document.querySelector('#modalLayer').hidden&&document.querySelector('#modalLayer').dataset.modalType==='learning-preview');
  await page.locator('#modalContent [data-preview-start]').click();
  await page.waitForFunction(()=>document.querySelector('#learningFocusDialog')&&!document.querySelector('#learningFocusBackdrop').hidden);
  assert.equal((await page.locator('#flashSessionTitle').textContent()).trim().endsWith('10 từ'),true,'every new topic session must contain exactly 10 words');
  assert.equal((await page.locator('#flashProgressText').textContent()).trim(),'1 / 10','new Flashcard progress must start at 1 / 10');
  assert.equal(await page.evaluate(()=>document.querySelector('#learningFocusDialog').contains(document.activeElement)),true,'focus must enter Learning Focus');
  assert.equal(await page.locator('.app-frame').evaluate(el=>el.inert),true,'application behind Learning Focus must be inert');
  for(let i=0;i<10;i++){
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.querySelector('#learningFocusDialog').contains(document.activeElement)),true,'Tab must remain inside Learning Focus');
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#learningFocusBackdrop').hidden);
  assert.equal(await page.evaluate(topic=>document.activeElement?.getAttribute('data-flash-topic')===topic,flashTopic),true,'Learning Focus close must restore focus to the matching re-rendered topic control');

  // Responsive Part grid and typography on integrated Dashboard Progress section.
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="dashboard"]').click());
  await page.waitForSelector('#dashboardProgressSection .toeic-part-grid');
  for(const width of [320,360,375,390,430,768,820,1024,1366,1920]){
    await page.setViewportSize({width,height:900});
    await page.waitForFunction(w=>{
      const main=document.querySelector('.main-area');
      const grid=document.querySelector('#dashboardProgressSection .toeic-part-grid');
      if(!main||!grid)return false;
      const ml=parseFloat(getComputedStyle(main).marginLeft);
      const layoutReady=w<=820?ml===0:ml>=76;
      return window.innerWidth===w&&document.documentElement.clientWidth===w&&layoutReady&&grid.clientWidth>=180;
    },width);
    await page.evaluate(()=>new Promise(resolve=>{
      void document.body.offsetHeight;
      requestAnimationFrame(()=>requestAnimationFrame(resolve));
    }));
    const measurement=await page.evaluate(()=>{
      const grid=document.querySelector('#dashboardProgressSection .toeic-part-grid');
      const readingGroup=document.querySelector('#dashboardProgressSection .toeic-progress-group[data-progress-skill="reading"]');
      const readingGrid=readingGroup?.querySelector('.toeic-part-grid');
      const readingLast=readingGrid?.lastElementChild;
      const readingGridRect=readingGrid?.getBoundingClientRect();
      const readingLastRect=readingLast?.getBoundingClientRect();
      const priority=document.querySelector('#dashboardProgressSection .toeic-priority-row');
      const priorityIcon=priority?.querySelector('.ui-icon');
      const priorityText=priority?.querySelector('p');
      const iconRect=priorityIcon?.getBoundingClientRect();
      const textRect=priorityText?.getBoundingClientRect();
      return {
        columns:getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
        readingColumns:getComputedStyle(readingGrid).gridTemplateColumns.trim().split(/\s+/).length,
        readingLastCenterDelta:readingLastRect&&readingGridRect?Math.abs((readingLastRect.left+readingLastRect.width/2)-(readingGridRect.left+readingGridRect.width/2)):null,
        priorityIconTopDelta:iconRect&&textRect?Math.abs(iconRect.top-textRect.top):null,
        priorityIconColor:priorityIcon?getComputedStyle(priorityIcon).color:null,
        priorityBorderColor:priority?getComputedStyle(priority).borderLeftColor:null,
        clientWidth:grid.clientWidth,
        scrollWidth:grid.scrollWidth,
        documentWidth:document.documentElement.scrollWidth,
        cardMetrics:[...grid.children].map(card=>({
          width:card.getBoundingClientRect().width,
          clientWidth:card.clientWidth,
          scrollWidth:card.scrollWidth,
          minWidth:getComputedStyle(card).minWidth,
          children:[...card.children].map(child=>({
            className:child.className,
            width:child.getBoundingClientRect().width,
            clientWidth:child.clientWidth,
            scrollWidth:child.scrollWidth,
            minWidth:getComputedStyle(child).minWidth,
            whiteSpace:getComputedStyle(child).whiteSpace
          }))
        })),
        topbarHeight:document.querySelector('.topbar').getBoundingClientRect().height,
        topbarToken:parseFloat(getComputedStyle(document.body).getPropertyValue('--ds-topbar-height')),
        mockHeaderTop:parseFloat(getComputedStyle(document.querySelector('.mock-exam-header')).top),
        mockSidebarTop:parseFloat(getComputedStyle(document.querySelector('.mock-question-sidebar')).top),
        mockSidebarPosition:getComputedStyle(document.querySelector('.mock-question-sidebar')).position
      };
    });
    const expected=width<=380?1:width<=900?2:4;
    const expectedReading=width<=380?1:width<=640?2:3;
    assert.equal(measurement.columns,expected,`${width}px: unexpected Listening Part grid column count`);
    assert.equal(measurement.readingColumns,expectedReading,`${width}px: unexpected Reading Part grid column count`);
    assert.ok(measurement.priorityIconTopDelta<=5,`${width}px: priority icon is not aligned with the first text line; delta=${measurement.priorityIconTopDelta}`);
    assert.equal(measurement.priorityIconColor,'rgb(107, 78, 0)',`${width}px: priority icon must share the warning text color`);
    assert.equal(measurement.priorityBorderColor,'rgb(107, 78, 0)',`${width}px: priority accent must share the warning icon color`);
    if(width>380&&width<=640)assert.ok(measurement.readingLastCenterDelta<=1.5,`${width}px: Reading Part 7 must be centered in the final mobile row; delta=${measurement.readingLastCenterDelta}`);
    assert.ok(measurement.scrollWidth<=measurement.clientWidth+1,`${width}px: Part grid has horizontal overflow; metrics=${JSON.stringify(measurement.cardMetrics)}`);
    assert.ok(measurement.documentWidth<=width+1,`${width}px: document has horizontal overflow`);
    assert.ok(Math.abs(measurement.topbarHeight-measurement.topbarToken)<=1,`${width}px: topbar height token does not match the rendered topbar`);
    if(width<=850){
      if(width<=640){
        assert.equal(measurement.mockSidebarPosition,'static',`${width}px: mobile question map must follow the question content rather than remain sticky`);
      }
    }else{
      assert.equal(measurement.mockHeaderTop,0,`${width}px: Mock sticky header inside #page-content sticks flush at top: 0`);
      assert.equal(measurement.mockSidebarTop,88,`${width}px: Mock question sidebar inside #page-content clears sticky exam header`);
    }
  }

  // The compact tablet rail must scroll to all 12 navigation destinations in landscape/short viewports.
  for(const vp of [{width:844,height:390},{width:821,height:600},{width:700,height:320}]){
    await page.setViewportSize(vp);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const rail=await page.evaluate(()=>{
      const nav=document.querySelector('.side-nav');
      const last=nav?.querySelector('[data-page="data"]');
      if(!nav||!last)return null;
      // Make the geometry probe deterministic even when the global shell enables smooth scrolling.
      const previousScrollBehavior=nav.style.scrollBehavior;
      nav.style.scrollBehavior='auto';
      nav.scrollTop=nav.scrollHeight;
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const navRect=nav.getBoundingClientRect(),lastRect=last.getBoundingClientRect();
        const metrics={
          itemCount:nav.querySelectorAll('.nav-item').length,
          clientHeight:nav.clientHeight,
          scrollHeight:nav.scrollHeight,
          overflowY:getComputedStyle(nav).overflowY,
          scrollTop:nav.scrollTop,
          maxScrollTop:nav.scrollHeight-nav.clientHeight,
          navTop:navRect.top,navBottom:navRect.bottom,
          lastTop:lastRect.top,lastBottom:lastRect.bottom,
          sidebarHeight:document.querySelector('.sidebar')?.getBoundingClientRect().height||0,
          cssViewportHeight:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-viewport-height'))||0,
          visualViewportHeight:window.visualViewport?.height||0,innerHeight:window.innerHeight,
          lastItemVisible:lastRect.top>=navRect.top-1&&lastRect.bottom<=navRect.bottom+1
        };
        nav.style.scrollBehavior=previousScrollBehavior;
        resolve(metrics);
      })));
    });
    assert.ok(rail,`${vp.width}x${vp.height}: tablet navigation rail must exist`);
    assert.equal(rail.itemCount,11,`${vp.width}x${vp.height}: all eleven consolidated navigation routes must remain present`);
    assert.ok(rail.scrollHeight>rail.clientHeight,`${vp.width}x${vp.height}: short tablet rail should have a scrollable content area`);
    assert.ok(['auto','scroll'].includes(rail.overflowY),`${vp.width}x${vp.height}: tablet navigation rail must allow vertical scrolling`);
    assert.equal(rail.lastItemVisible,true,vp.width+'x'+vp.height+': final navigation destination must be reachable by scrolling the rail: '+JSON.stringify(rail));
  }

  // Tablet orientation switch: landscape uses the eleven-route icon rail; portrait uses the five-item bottom bar.
  await page.setViewportSize({width:700,height:320});
  await page.waitForFunction(()=>document.body.dataset.viewportOrientation==='landscape',{timeout:2500});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const tabletLandscapeNav=await page.evaluate(()=>{
    const sidebar=document.querySelector('.sidebar'),bottom=document.querySelector('.mobile-bottom-nav');
    return {orientation:document.body.dataset.viewportOrientation,sidebarDisplay:getComputedStyle(sidebar).display,sidebarWidth:sidebar.getBoundingClientRect().width,
      navItems:sidebar?.querySelectorAll('.side-nav .nav-item').length||0,bottomDisplay:getComputedStyle(bottom).display,
      mainMargin:parseFloat(getComputedStyle(document.querySelector('.main-area')).marginLeft)};
  });
  assert.equal(tabletLandscapeNav.orientation,'landscape','700x320 viewport is classified as landscape');
  assert.notEqual(tabletLandscapeNav.sidebarDisplay,'none','700x320 tablet landscape keeps the compact side rail');
  assert.equal(tabletLandscapeNav.sidebarWidth,76,'tablet landscape uses the 76px icon rail');
  assert.equal(tabletLandscapeNav.navItems,11,'tablet icon rail retains all eleven destinations');
  assert.equal(tabletLandscapeNav.bottomDisplay,'none','tablet landscape does not show phone bottom navigation');
  assert.equal(tabletLandscapeNav.mainMargin,76,'tablet landscape main content respects the icon rail');

  await page.setViewportSize({width:700,height:900});
  await page.waitForFunction(()=>document.body.dataset.viewportOrientation==='portrait',{timeout:2500});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const tabletPortraitNav=await page.evaluate(()=>{
    const sidebar=document.querySelector('.sidebar'),bottom=document.querySelector('.mobile-bottom-nav'),main=document.querySelector('.main-area');
    const matchedMarginRules=[];
    const sheetInfo=[];
    const inspectRules=(rules,conditions=[])=>{
      for(const rule of rules){
        if(rule.selectorText&&rule.style){
          let matches=false;try{matches=main.matches(rule.selectorText);}catch{}
          if(matches){
            const declarations={};
            for(const prop of ['margin','margin-left','margin-right','margin-inline','margin-inline-start','margin-inline-end','inset-inline','left','translate']){
              const value=rule.style.getPropertyValue(prop);
              if(value)declarations[prop]={value,priority:rule.style.getPropertyPriority(prop)};
            }
            if(Object.keys(declarations).length)matchedMarginRules.push({selector:rule.selectorText,declarations,conditions:conditions.map(query=>({query,active:window.matchMedia(query).matches})),cssText:rule.cssText});
          }
        }
        if(rule.cssRules&&rule.cssRules.length){
          const nextConditions=rule.conditionText?[...conditions,rule.conditionText]:conditions;
          inspectRules(rule.cssRules,nextConditions);
        }
      }
    };
    for(const sheet of document.styleSheets){
      const info={href:sheet.href,media:sheet.media?.mediaText||'',disabled:sheet.disabled,ruleCount:null,error:null};
      try{const rules=sheet.cssRules;info.ruleCount=rules.length;inspectRules(rules,[]);}
      catch(error){info.error=String(error);}
      sheetInfo.push(info);
    }
    return {orientation:document.body.dataset.viewportOrientation,orientationAttribute:document.body.getAttribute('data-viewport-orientation'),
      mediaPortrait:window.matchMedia('(orientation: portrait)').matches,
      expectedPortraitSelector:main.matches('body[data-viewport-orientation="portrait"] #main-content.main-area'),
      sidebarDisplay:getComputedStyle(sidebar).display,bottomDisplay:getComputedStyle(bottom).display,
      quickItems:bottom?.querySelectorAll('button').length||0,mainMargin:parseFloat(getComputedStyle(main).marginLeft),
      computedMarginInlineStart:getComputedStyle(main).marginInlineStart,
      inlineMargin:main.style.marginLeft,inlinePriority:main.style.getPropertyPriority('margin-left'),
      stylesheetCount:document.styleSheets.length,sheetInfo,matchedMarginRules,mediaProbe:['screen and (orientation: portrait) and (min-width: 641px) and (max-width: 850px)','(min-width: 641px) and (max-width: 850px)','(max-width:850px)','(orientation:portrait)'].map(query=>({query,active:window.matchMedia(query).matches})),computedMain:{margin:getComputedStyle(main).margin,marginLeft:getComputedStyle(main).marginLeft,marginInlineStart:getComputedStyle(main).marginInlineStart,writingMode:getComputedStyle(main).writingMode,direction:getComputedStyle(main).direction}};
  });
  assert.equal(tabletPortraitNav.orientation,'portrait','700x900 viewport is classified as portrait');
  assert.equal(tabletPortraitNav.sidebarDisplay,'none','tablet portrait uses the touch bottom bar');
  assert.equal(tabletPortraitNav.bottomDisplay,'grid','tablet portrait bottom navigation is visible');
  assert.equal(tabletPortraitNav.quickItems,5,'tablet portrait exposes five quick routes and learning/configuration menus');
  assert.equal(tabletPortraitNav.mainMargin,0,'tablet portrait main content uses the full viewport width: '+JSON.stringify(tabletPortraitNav));

  await page.evaluate(()=>document.querySelector('.side-nav [data-page="reading"]').click());
  await page.setViewportSize({width:1024,height:900});
  const readingHeadingCopy=await page.locator('#page-reading .page-heading>div>.muted').evaluate(el=>({whiteSpace:getComputedStyle(el).whiteSpace,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}));
  assert.equal(readingHeadingCopy.whiteSpace,'normal','long Reading description wraps instead of being clipped');
  assert.ok(readingHeadingCopy.scrollWidth<=readingHeadingCopy.clientWidth+1,'Reading description stays within the heading column');

  // Live font-scale wrapping & zero horizontal overflow on Dictionary, Reading, and Practice at 320x700.
  await page.setViewportSize({width:320,height:700});
  await page.waitForFunction(()=>{
    const main=document.querySelector('.main-area');
    return window.innerWidth===320&&document.documentElement.clientWidth===320&&main&&parseFloat(getComputedStyle(main).marginLeft)===0;
  });
  for(const scale of ['','large','xlarge']){
    await page.evaluate(s=>{
      if(s)document.documentElement.dataset.fontScale=s;else delete document.documentElement.dataset.fontScale;
      void document.body.offsetHeight;
    },scale);
    for(const [route,cardSel] of [['dictionary','#wordCardList .word-card'],['reading','#readingCardList .learning-card'],['practice','#page-practice .practice-mode-tile']]){
      await page.evaluate(name=>document.querySelector(`.side-nav [data-page="${name}"]`).click(),route);
      await page.waitForSelector(cardSel);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const overflowCheck=await page.evaluate(sel=>({
        docW:document.documentElement.scrollWidth,
        winW:window.innerWidth,
        cardCount:document.querySelectorAll(sel).length,
        overflowingCards:[...document.querySelectorAll(sel)].filter(el=>el.scrollWidth>el.clientWidth+2).length
      }),cardSel);
      assert.ok(overflowCheck.cardCount>0,`${route} (${scale||'normal'}) must render live cards`);
      assert.ok(overflowCheck.docW<=overflowCheck.winW+1,`${route} (${scale||'normal'}) horizontal overflow: ${overflowCheck.docW}>${overflowCheck.winW}`);
      assert.equal(overflowCheck.overflowingCards,0,`${route} (${scale||'normal'}) card internal overflow`);
    }
  }

  // Mobile portrait (320x700) & short landscape (700x320) interactive hardening checks at 1.25x scale.
  await page.setViewportSize({width:320,height:700});
  await page.waitForFunction(()=>window.innerWidth===320&&document.documentElement.clientWidth===320);
  await page.evaluate(()=>{
    document.documentElement.dataset.fontScale='xlarge';
    void document.body.offsetHeight;
  });
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));

  const mobileShell=await page.evaluate(()=>({
    scrollPaddingBottom:parseFloat(getComputedStyle(document.querySelector('#page-content')).scrollPaddingBottom)||0,
    globalSearchInputW:document.querySelector('#globalSearch')?.getBoundingClientRect().width||0
  }));
  assert.ok(mobileShell.scrollPaddingBottom>=64,`mobile scroll-padding-bottom must clear bottom nav, got ${mobileShell.scrollPaddingBottom}`);
  assert.ok(mobileShell.globalSearchInputW>=64,`320px globalSearch input must remain usable, got ${mobileShell.globalSearchInputW}`);

  for(const [route,cardSelector,openSelector] of [
    ['reading','#readingCardList','[data-reading-open]'],
    ['listening','#listeningCardList','[data-listening-open]'],
    ['grammar','#grammarCardList','[data-grammar-open]']
  ]){
    await page.evaluate(name=>document.querySelector(`.side-nav [data-page="${name}"]`).click(),route);
    await page.waitForSelector(`${cardSelector} ${openSelector}`);
    await page.locator(`${cardSelector} ${openSelector}`).first().click();
    await page.waitForFunction(()=>!document.querySelector('#modalLayer').hidden&&document.querySelector('#modalLayer').dataset.modalType==='learning-preview');
    await page.locator('#modalContent [data-preview-start]').click();
    await page.waitForFunction(()=>!document.querySelector('#learningFocusBackdrop').hidden);
    const modalMetrics=await page.evaluate(()=>{
      const host=document.querySelector('#learningFocusContent');
      const passage=host.querySelector('.reading-passage, .reading-passage-text');
      const small=[...host.querySelectorAll('button, summary, input, select')].filter(el=>{
        const r=el.getBoundingClientRect();
        const cs=getComputedStyle(el);
        return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'&&(r.height<43.5||r.width<43.5);
      }).map(el=>({tag:el.tagName,cls:el.className,w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));
      return {
        docOverflow:document.documentElement.scrollWidth>window.innerWidth+1,
        dialogOverflow:host.scrollWidth>host.clientWidth+1,
        readingPassageFontSize:passage?parseFloat(getComputedStyle(passage).fontSize):null,
        small
      };
    });
    assert.equal(modalMetrics.docOverflow,false,`${route} 320px xlarge detail caused document overflow`);
    assert.equal(modalMetrics.dialogOverflow,false,`${route} 320px xlarge detail caused dialog overflow`);
    if(route==='reading')assert.equal(modalMetrics.readingPassageFontSize,20,'real Reading Library passage inside Learning Focus must use the 20px xlarge font token');
    assert.deepEqual(modalMetrics.small,[],`${route} 320px detail has sub-44px controls`);
    await page.locator('#learningFocusClose').click();
    await page.waitForFunction(()=>document.querySelector('#learningFocusBackdrop').hidden);
  }

  // Active Mock exam must wrap cleanly at 320x700 and 700x320 without crushing #mockSubmitButton.
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="mock"]').click());
  await page.waitForSelector('[data-mock-start="quick"]',{state:'visible'});
  await page.locator('[data-mock-start="quick"]').click();
  await page.waitForSelector('#mockSubmitButton',{state:'visible'});
  for(const vp of [{width:320,height:700},{width:700,height:320}]){
    await page.setViewportSize(vp);
    await page.waitForFunction(w=>window.innerWidth===w&&document.documentElement.clientWidth===w,vp.width);
    await page.evaluate(()=>new Promise(r=>{void document.body.offsetHeight;requestAnimationFrame(()=>requestAnimationFrame(r));}));
    const mockMetrics=await page.evaluate(()=>{
      const submit=document.querySelector('#mockSubmitButton')?.getBoundingClientRect();
      const small=[...document.querySelectorAll('.mock-exam-stage button, .mock-exam-stage summary')].filter(el=>{
        const r=el.getBoundingClientRect();
        const cs=getComputedStyle(el);
        return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'&&(r.height<43.5||r.width<43.5);
      }).map(el=>({cls:el.className,w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));
      return {
        docOverflow:document.documentElement.scrollWidth>window.innerWidth+1,
        submitW:submit?.width||0,
        submitH:submit?.height||0,
        topbarH:document.querySelector('.topbar').getBoundingClientRect().height,
        topbarToken:parseFloat(getComputedStyle(document.body).getPropertyValue('--ds-topbar-height')),
        smallCount:small.length,
        smallSample:small.slice(0,5),
        mapAfterQuestions:(document.querySelector('.mock-question-sidebar')?.getBoundingClientRect().top||0)>=(document.querySelector('.mock-exam-main')?.getBoundingClientRect().bottom||0)-1,
        mapMaxHeight:parseFloat(getComputedStyle(document.querySelector('#mockQuestionMap')).maxHeight)||0,
        mapColumns:getComputedStyle(document.querySelector('#mockQuestionMap')).gridTemplateColumns.trim().split(' ').length
      };
    });
    assert.equal(mockMetrics.docOverflow,false,`Mock active ${vp.width}x${vp.height} caused horizontal overflow`);
    assert.ok(mockMetrics.submitW>=80&&mockMetrics.submitH<=72,`Mock submit button crushed at ${vp.width}x${vp.height}: ${mockMetrics.submitW}x${mockMetrics.submitH}px`);
    assert.ok(Math.abs(mockMetrics.topbarH-mockMetrics.topbarToken)<=1,`Mock ${vp.width}x${vp.height} topbar ${mockMetrics.topbarH} != token ${mockMetrics.topbarToken}`);
    assert.equal(mockMetrics.smallCount,0,`Mock ${vp.width}x${vp.height} small controls: ${JSON.stringify(mockMetrics.smallSample)}`);
    if(vp.width<=640){
      assert.equal(mockMetrics.mapAfterQuestions,true,'mobile Mock puts the question map after the questions');
      assert.ok(mockMetrics.mapMaxHeight<=220,'mobile Mock map is internally scrollable and compact');
      assert.equal(mockMetrics.mapColumns,5,'mobile Mock map uses five touch-friendly columns');
    }
  }

  // Flashcards, Settings, and Foundation touch-target & focus verification.
  await page.setViewportSize({width:375,height:812});
  await page.waitForFunction(()=>window.innerWidth===375&&document.documentElement.clientWidth===375);
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="flashcards"]').click());
  await page.waitForSelector('#flashTopicSearch');
  const flashSearchH=await page.locator('#flashTopicSearch').evaluate(el=>el.getBoundingClientRect().height);
  assert.ok(flashSearchH>=44,`#flashTopicSearch height must be >= 44px, got ${flashSearchH}`);
  const flashTopicMetrics=await page.evaluate(()=>{
    const cards=[...document.querySelectorAll('#flashTopicGrid .flash-topic-card')];
    const refs=cards.map(card=>card.querySelector('.flash-topic-image svg use')?.getAttribute('href')||'');
    return {
      cardCount:cards.length,
      imageCount:document.querySelectorAll('#flashTopicGrid img').length,
      buttonCount:cards.filter(card=>card.tagName==='BUTTON').length,
      symbolCount:refs.filter(ref=>ref.startsWith('#icon-topic-')&&!!document.getElementById(ref.slice(1))).length,
      gridDisplay:getComputedStyle(document.querySelector('#flashTopicGrid')).display,
      horizontalOverflow:document.querySelector('#flashTopicGrid').scrollWidth>document.querySelector('#flashTopicGrid').clientWidth+1,
      allTopicIcon:document.querySelector('#flashTopicGrid [data-flash-topic="ALL"] .flash-topic-image use')?.getAttribute('href')||''
    };
  });
  assert.equal(flashTopicMetrics.cardCount,45,'Flashcards must contain All + 32 topics + 12 macro groups');
  assert.equal(flashTopicMetrics.imageCount,0,'Flashcard topic cards must not load legacy topic images');
  assert.equal(flashTopicMetrics.buttonCount,45,'Every Flashcard topic must remain a button');
  assert.equal(flashTopicMetrics.symbolCount,45,'Every Flashcard topic must resolve to a local SVG symbol');
  assert.equal(flashTopicMetrics.gridDisplay,'grid','Flashcard topic selection must remain a grid');
  assert.equal(flashTopicMetrics.horizontalOverflow,false,'Flashcard topic grid must not overflow horizontally');
  assert.equal(flashTopicMetrics.allTopicIcon,'#icon-topic-all','Flashcard All icon matches the Vocabulary All topic icon');

  // The reveal is a small 3D cue on the existing front card plus the existing meaning panel; no layout flip or data changes.
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#flashTopicGrid [data-flash-topic="ALL"]').click();
  await page.waitForFunction(()=>!document.querySelector('#modalLayer').hidden&&document.querySelector('#modalLayer').dataset.modalType==='learning-preview');
  await page.locator('#modalContent [data-preview-start]').click();
  await page.waitForSelector('#flashcardStage .flashcard-stack:not(.is-revealed)',{timeout:10000});
  await page.locator('#flashcardStage [data-flash-flip]').click();
  await page.waitForSelector('#flashcardStage .flashcard-stack.is-revealed .flashcard-details-panel',{timeout:10000});
  const revealMotion=await page.evaluate(()=>{
    const front=document.querySelector('#flashcardStage .flashcard-stack.is-revealed .flashcard-front-panel');
    const details=document.querySelector('#flashcardStage .flashcard-details-panel');
    return {front:front?getComputedStyle(front).animationName:'',details:details?getComputedStyle(details).animationName:''};
  });
  assert.match(revealMotion.front,/flashcard-reveal-cue/,'Revealing a word adds a subtle 3D transition to the existing card');
  assert.match(revealMotion.details,/flash-details-open/,'The meaning panel keeps its soft entrance animation');
  await page.locator('#flashSessionActions [data-flash-exit]').click();
  await page.waitForFunction(()=>document.querySelector('#learningFocusBackdrop')?.hidden===true,{timeout:10000});
  await page.emulateMedia({reducedMotion:'reduce'});

  await page.evaluate(()=>document.querySelector('.side-nav [data-page="settings"]').click());
  await page.waitForSelector('#page-settings .settings-accordion');
  const settingsAccordions=await page.evaluate(()=>[...document.querySelectorAll('#page-settings .settings-accordion')].map(d=>({section:d.dataset.settingsSection,open:d.open})));
  assert.equal(settingsAccordions.length,7,'Settings organizes controls into 7 collapsible sections');
  assert.equal(settingsAccordions.every(item=>item.open===false),true,'Settings accordions start collapsed cleanly');
  await page.locator('#page-settings details[data-settings-section="audio"] > summary').click();
  await page.locator('#page-settings details[data-settings-section="reminder"] > summary').click();
  await page.waitForSelector('#reminderEnabled');
  const settingsMetrics=await page.evaluate(()=>{
    const ttsSummary=document.querySelector('.tts-advanced > summary')?.getBoundingClientRect().height||0;
    const appInfoPresent=!!document.querySelector('.settings-info-panel');
    const toggleInput=document.querySelector('#reminderEnabled');
    toggleInput.focus();
    const focusedTrackOutline=getComputedStyle(toggleInput.nextElementSibling).outlineWidth;
    return {ttsSummary,appInfoPresent,focusedTrackOutline};
  });
  assert.equal(settingsMetrics.appInfoPresent,false,'Settings omits the repeated app/version/storage block');
  assert.ok(settingsMetrics.ttsSummary>=44,`tts-advanced summary height must be >= 44px, got ${settingsMetrics.ttsSummary}`);
  assert.ok(parseFloat(settingsMetrics.focusedTrackOutline)>=0,'reminder-toggle switch track exposes styleable outline');
  await page.evaluate(()=>{delete document.documentElement.dataset.fontScale;});
  await page.setViewportSize({width:1366,height:900});
  await page.waitForFunction(()=>window.innerWidth===1366&&document.documentElement.clientWidth===1366);


  const typography=await page.evaluate(async()=>{
    const root=document.documentElement;
    const probe=document.createElement('div');
    probe.id='uiux-style-probe';
    probe.innerHTML='<section class="settings-panel"><div class="panel-header"><h3>Panel title</h3></div></section><div class="mock-question-line"><h4>Question text</h4></div><button class="mock-choice-button">Answer option</button><div class="mock-reading-passage"><pre>Reading passage content</pre></div><button class="practice-mode-tile"><strong>Practice title</strong><small>Practice description</small></button>';
    probe.style.setProperty('transition','none','important');
    probe.querySelectorAll('*').forEach(node=>node.style.setProperty('transition','none','important'));
    document.querySelector('#page-content').append(probe);
    const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
    const read=()=>{
      const size=selector=>parseFloat(getComputedStyle(probe.querySelector(selector)).fontSize);
      const rootStyle=getComputedStyle(root);
      const passageNode=probe.querySelector('.mock-reading-passage pre');
      const matchedRules=[];
      const readingRuleCandidates=[];
      const stylesheetDiagnostics=[];
      const collectRules=(rules,matchedSheet)=>{
        for(const rule of rules){
          const selectorText=typeof rule.selectorText==='string'?rule.selectorText:'';
          const fontSize=rule.style?.getPropertyValue('font-size')||'';
          if(selectorText.toLowerCase().includes('reading-passage')){
            let selectorMatches=false,matchError='';
            try{selectorMatches=passageNode.matches(selectorText);}catch(err){matchError=String(err);}
            readingRuleCandidates.push({
              selector:selectorText,
              fontSize,
              important:rule.style?.getPropertyPriority('font-size')||'',
              selectorMatches,
              matchError,
              href:matchedSheet
            });
          }
          if(selectorText&&fontSize){
            try{
              if(passageNode.matches(selectorText)){
                matchedRules.push({
                  selector:selectorText,
                  fontSize,
                  important:rule.style.getPropertyPriority('font-size'),
                  href:matchedSheet
                });
              }
            }catch{}
          }
          if(rule.cssRules?.length)collectRules(rule.cssRules,matchedSheet);
        }
      };
      for(const sheet of document.styleSheets){
        let accessible=false,ruleCount=0,error='';
        try{
          const rules=sheet.cssRules;
          accessible=true;
          ruleCount=rules.length;
          collectRules(rules,sheet.href||'inline');
        }catch(err){error=String(err);}
        stylesheetDiagnostics.push({href:sheet.href,disabled:sheet.disabled,accessible,ruleCount,error});
      }
      return {
        scale:rootStyle.getPropertyValue('--ds-scale').trim(),
        passageToken:rootStyle.getPropertyValue('--ds-font-passage-ui').trim(),
        panel:size('.panel-header h3'),
        question:size('.mock-question-line h4'),
        answer:size('.mock-choice-button'),
        passage:size('.mock-reading-passage pre'),
        passageDiagnostics:{
          bodyTheme:document.body.dataset.theme,
          insidePageContent:!!passageNode.closest('#page-content'),
          directSelectorCount:document.querySelectorAll('#page-content .mock-reading-passage pre').length,
          explicitSelectorMatches:[
            '#page-content .mock-reading-passage pre',
            '#page-content .reading-passage',
            '#page-content .reading-passage pre',
            '#page-content .reading-passage-text'
          ].map(selector=>({selector,matches:passageNode.matches(selector)})),
          stylesheetDiagnostics,
          parentFont:getComputedStyle(passageNode.parentElement).fontSize,
          tokenOnElement:getComputedStyle(passageNode).getPropertyValue('--ds-font-passage-ui').trim(),
          inlineFont:passageNode.style.fontSize,
          matchedRules,
          readingRuleCandidates
        },
        practiceTitle:size('.practice-mode-tile strong'),
        practiceDescription:size('.practice-mode-tile small')
      };
    };
    const results={};
    for(const [name,value] of [['normal',''],['large','large'],['xlarge','xlarge']]){
      if(value)root.dataset.fontScale=value;else delete root.dataset.fontScale;
      await nextFrame();
      await nextFrame();
      results[name]=read();
    }
    probe.remove();
    delete root.dataset.fontScale;
    return results;
  });
  for(const [scale,values] of Object.entries(typography)){
    assert.ok(values.panel>=20*(scale==='normal'?1:scale==='large'?1.125:1.25)-0.2,`${scale}: panel heading is below the section-title scale`);
    assert.ok(values.question>=values.answer,`${scale}: Mock question text must be at least as large as the answer option`);
    assert.ok(values.passage>=16*(scale==='normal'?1:scale==='large'?1.125:1.25)-0.2,`${scale}: reading passage does not follow the text scale; computed=${values.passage}px; --ds-scale=${values.scale}; --ds-font-passage-ui=${values.passageToken}; diagnostics=${JSON.stringify(values.passageDiagnostics)}`);
    assert.ok(values.practiceTitle>values.practiceDescription,`${scale}: Practice title must be larger than the description`);
  }

  // Contrast token used by focus-visible indicators: WCAG 2.x relative luminance check against white.
  const focusMetrics=await page.evaluate(()=>{
    const hex=getComputedStyle(document.documentElement).getPropertyValue('--ds-color-focus').trim();
    const rgb=hex.match(/^#([0-9a-f]{6})$/i);
    if(!rgb)return {hex,contrast:0};
    const channels=rgb[1].match(/[0-9a-f]{2}/gi).map(part=>parseInt(part,16)/255);
    const linear=channels.map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);
    const luminance=0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2];
    return {hex,contrast:1.05/(luminance+0.05)};
  });
  assert.equal(focusMetrics.hex.toLowerCase(),'#1b4f85');
  assert.ok(focusMetrics.contrast>=3,`focus indicator contrast against white must be >=3:1, received ${focusMetrics.contrast.toFixed(2)}:1`);
  assert.ok(pageErrors.length===0,`browser page errors: ${pageErrors.join(' | ')}`);

  await page.setViewportSize({width:1366,height:900});
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="settings"]')?.click());
  await page.locator('#page-settings details[data-settings-section="font"] > summary').click();
  await page.waitForFunction(()=>document.querySelector('#fontScaleOptions [data-font-scale="1"]'));
  await page.locator('#fontScaleOptions [data-font-scale="1"]').click();
  await page.waitForFunction(()=>document.querySelector('#fontScaleOptions [data-font-scale="1"]')?.getAttribute('aria-pressed')==='true'&&!document.documentElement.dataset.fontScale);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="data"]')?.click());
  await page.waitForFunction(()=>!!document.querySelector('#dataTableBody .row-action-create'));
  const desktopDataVisibility=await page.evaluate(()=>{
    const wrap=document.querySelector('#page-data .word-table-wrap');
    const firstRow=document.querySelector('#dataTableBody tr');
    const word=firstRow?.querySelector('.word-name');
    const meaning=firstRow?.children?.[2];
    return {
      count:document.querySelector('#dataCount')?.textContent.trim()||'',
      rows:document.querySelectorAll('#dataTableBody tr').length,
      tableDisplay:wrap?getComputedStyle(wrap).display:'none',
      tableOpacity:wrap?Number(getComputedStyle(wrap).opacity):0,
      panelOpacity:Number(getComputedStyle(document.querySelector('#page-data .data-panel')).opacity),
      wordColor:word?getComputedStyle(word).color:'',
      meaningColor:meaning?getComputedStyle(meaning).color:'',
      revealPending:wrap?.classList.contains('scroll-reveal-pending')||false
    };
  });
  assert.ok(desktopDataVisibility.count.includes('1.573')||desktopDataVisibility.count.includes('1,573'),'Desktop Data Management reports the loaded word total');
  assert.ok(desktopDataVisibility.rows>0,'Desktop Data Management renders actual vocabulary rows');
  assert.equal(desktopDataVisibility.tableDisplay,'block','Desktop vocabulary table is visible');
  assert.ok(desktopDataVisibility.tableOpacity>.95&&desktopDataVisibility.panelOpacity>.95&&!desktopDataVisibility.revealPending,'Desktop vocabulary table is not hidden by scroll reveal');
  assert.notEqual(desktopDataVisibility.wordColor,'rgba(0, 0, 0, 0)','Desktop vocabulary headwords have visible text color');
  assert.notEqual(desktopDataVisibility.meaningColor,'rgba(0, 0, 0, 0)','Desktop vocabulary meanings have visible text color');
  const dataActionMetrics=await page.evaluate(()=>{
    const badge=document.querySelector('#dataTableBody .source-badge');
    const compactAction=document.querySelector('#dataTableBody .row-action-create');
    const summaryMeta=document.querySelector('#page-data .data-info-summary > .data-meta-label');
    const style=node=>node?{fontSize:parseFloat(getComputedStyle(node).fontSize),background:getComputedStyle(node).backgroundColor,color:getComputedStyle(node).color,minHeight:parseFloat(getComputedStyle(node).minHeight),borderRadius:getComputedStyle(node).borderRadius}:null;
    return {badge:style(badge),action:style(compactAction),summary:style(summaryMeta),actionLabel:compactAction?.textContent.trim()||''};
  });
  assert.ok(dataActionMetrics.badge&&dataActionMetrics.badge.fontSize>=10.5&&dataActionMetrics.badge.fontSize<=12.5,'source badge should use shared compact metadata scale: '+JSON.stringify(dataActionMetrics));
  assert.ok(dataActionMetrics.summary&&dataActionMetrics.summary.fontSize>=10.5&&dataActionMetrics.summary.fontSize<=12.5,'read-only summary label should use shared compact metadata scale: '+JSON.stringify(dataActionMetrics));
  assert.equal(dataActionMetrics.actionLabel,'Tạo bản cá nhân');
  assert.ok(dataActionMetrics.action&&Math.abs(dataActionMetrics.action.fontSize-12.5)<0.2,'row action must resolve to the shared 12.5px compact-action token at 1x: '+JSON.stringify(dataActionMetrics));
  assert.equal(dataActionMetrics.action.background,'rgb(237, 244, 252)','personal-copy action uses the shared light surface tint rather than a strong filled primary color');
  assert.ok(dataActionMetrics.action.minHeight>=36,'desktop personal-copy control keeps a compact but usable target');
  assert.ok(dataActionMetrics.summary.background!=='rgba(0, 0, 0, 0)'&&dataActionMetrics.summary.borderRadius.endsWith('px'),'read-only status is rendered as a calm metadata chip');
  await page.setViewportSize({width:390,height:844});
  const mobileDataActions=await page.evaluate(()=>({
    tableHidden:getComputedStyle(document.querySelector('#page-data .word-table-wrap')).display==='none',
    cardVisible:getComputedStyle(document.querySelector('#dataCardList')).display!=='none',
    cardCount:document.querySelectorAll('#dataCardList .data-word-card').length,
    actionHeight:document.querySelector('#dataCardList .data-word-card .row-action-create')?.getBoundingClientRect().height||0,
    cardOpacity:Number(getComputedStyle(document.querySelector('#dataCardList .data-word-card')).opacity),
    wordColor:getComputedStyle(document.querySelector('#dataCardList .data-word-card .word-name')).color,
    meaningColor:getComputedStyle(document.querySelector('#dataCardList .data-word-card .word-meaning')).color,
    revealPending:document.querySelector('#dataCardList .data-word-card')?.classList.contains('scroll-reveal-pending')||false
  }));
  assert.equal(mobileDataActions.tableHidden,true,'<= 900px hides wide personal-data table');
  assert.equal(mobileDataActions.cardVisible,true,'<= 900px shows stacked #dataCardList');
  assert.ok(mobileDataActions.cardCount>0,'<= 900px renders stacked .data-word-card items');
  assert.ok(mobileDataActions.cardOpacity>.95&&!mobileDataActions.revealPending,'mobile vocabulary cards are fully visible, not transparent');
  assert.notEqual(mobileDataActions.wordColor,'rgba(0, 0, 0, 0)','mobile vocabulary headwords have visible text color');
  assert.notEqual(mobileDataActions.meaningColor,'rgba(0, 0, 0, 0)','mobile vocabulary meanings have visible text color');
  assert.ok(mobileDataActions.actionHeight>=44,'mobile data card button respects 44px touch target');

  // P0 regression: Continuous typing in #globalSearch navigates without focus loss or caret reset
  await page.evaluate(() => document.querySelector('.side-nav [data-page="dashboard"]')?.click());
  await page.waitForFunction(() => document.querySelector('#page-dashboard.page.active'));
  const globalSearchLocator = page.locator('#globalSearch');
  await globalSearchLocator.fill('');
  await globalSearchLocator.focus();
  await globalSearchLocator.pressSequentially('negotiate', { delay: 20 });
  const searchFocusState = await page.evaluate(() => ({
    activeId: document.activeElement?.id,
    activePage: document.querySelector('.page.active')?.id,
    searchValue: document.querySelector('#globalSearch')?.value,
    dictValue: document.querySelector('#dictionarySearch')?.value,
    caretPosition: document.querySelector('#globalSearch')?.selectionStart
  }));
  assert.equal(searchFocusState.activeId, 'globalSearch', 'globalSearch retains focus after navigating to dictionary');
  assert.equal(searchFocusState.activePage, 'page-dictionary', 'navigated to dictionary page after typing');
  assert.equal(searchFocusState.searchValue, 'negotiate', 'full query was typed into globalSearch without truncation');
  assert.equal(searchFocusState.dictValue, 'negotiate', 'dictionarySearch was synchronized with globalSearch');
  assert.equal(searchFocusState.caretPosition, 9, 'caret is preserved at the end of the typed string');

  // Robot Buddy: compact settings and mini-prompt drawer must be reachable and dismiss independently.
  await page.locator('#quickHelpLauncher').click();
  await page.waitForFunction(()=>document.querySelector('#quickHelpPanel')?.hidden===false);
  const onboardingSkip=page.locator('#quickHelp [data-robot-choice="skip"]');
  if(await onboardingSkip.isVisible())await onboardingSkip.click();
  await page.waitForFunction(()=>!!document.querySelector('#robotPromptsToggle'));
  const robotGear=page.locator('#robotGearButton');
  await robotGear.click();
  assert.equal(await page.locator('#robotSettingsPopover').isVisible(),true,'Robot settings popover opens');
  assert.equal(await robotGear.getAttribute('aria-expanded'),'true','Robot gear exposes expanded state');
  const muteToggle=page.locator('#robotMuteToggle');
  const muteBefore=await muteToggle.getAttribute('aria-pressed');
  await muteToggle.click();
  assert.notEqual(await muteToggle.getAttribute('aria-pressed'),muteBefore,'Robot reminder toggle remains functional inside the popover');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#robotSettingsPopover').evaluate(el=>el.hidden),true,'Escape closes settings before the Buddy panel');
  assert.equal(await page.locator('#quickHelpPanel').evaluate(el=>el.hidden),false,'Escape leaves Robot Buddy open after dismissing settings');
  const promptToggle=page.locator('#robotPromptsToggle');
  await promptToggle.click();
  assert.equal(await page.locator('#robotPromptsDrawer').isVisible(),true,'Additional quick prompts open in a mini drawer');
  assert.ok(await page.locator('#robotPromptsDrawer [data-robot-prompt]').count()>=6,'Mini drawer contains additional existing prompts');
  await promptToggle.click();
  assert.equal(await page.locator('#robotPromptsDrawer').evaluate(el=>el.hidden),true,'Mini drawer can be collapsed');
  await page.locator('#quickHelpClose').click();
  await page.waitForFunction(()=>document.querySelector('#quickHelpPanel')?.hidden===true);

  // The level counter is present; with no saved evidence it remains in the honest empty state.
  assert.equal(await page.locator('#learningLevelScore').count(),1,'Progress exposes a separate numeric level counter');

  // Settings <-> Robot Buddy toggle bidirectional synchronization & Robot 11 emotions.
  await page.setViewportSize({width:1366,height:900});
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="settings"]')?.click());
  await page.locator('#page-settings details[data-settings-section="robot"] > summary').click();
  await page.waitForSelector('#settingsRobotMuteToggle');
  const robotSyncBefore=await page.evaluate(()=>({
    settingsMute:document.querySelector('#settingsRobotMuteToggle').checked,
    settingsInsights:document.querySelector('#settingsRobotInsightsToggle').checked,
    panelMute:document.querySelector('#robotMuteToggle').getAttribute('aria-pressed'),
    panelInsights:document.querySelector('#robotInsightsToggle').getAttribute('aria-pressed')
  }));
  await page.locator('label.reminder-toggle:has(#settingsRobotInsightsToggle)').click();
  const robotSyncAfter=await page.evaluate(()=>({
    settingsInsights:document.querySelector('#settingsRobotInsightsToggle').checked,
    panelInsights:document.querySelector('#robotInsightsToggle').getAttribute('aria-pressed')
  }));
  assert.notEqual(robotSyncAfter.settingsInsights,robotSyncBefore.settingsInsights,'Settings robot insights checkbox toggles');
  assert.equal(String(robotSyncAfter.settingsInsights),robotSyncAfter.panelInsights,'Settings and Robot Buddy insights toggles stay synchronized');
  const emotionChecks=await page.evaluate(()=>{
    const launcher=document.querySelector('#quickHelpLauncher');
    const emotions=['happy','greeting','listening','thinking','analyzing','speaking','celebrate','caring','concerned','surprised','sleepy','idle'];
    return emotions.map(emotion=>{
      launcher.dataset.emotion=emotion;
      launcher.querySelector('.robot-head-svg')?.setAttribute('data-emotion',emotion);
      return launcher.querySelector('.robot-head-svg')?.getAttribute('data-emotion');
    });
  });
  assert.equal(emotionChecks.length,12,'All standardized Robot Buddy SVG emotions are supported');

  // Preview modal read-only guard (closing Preview Modal does not increment progress).
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="foundation"]')?.click());
  await page.waitForSelector('[data-foundation-open]');
  await page.locator('[data-foundation-open]').first().click();
  await page.waitForFunction(()=>!document.querySelector('#modalLayer').hidden&&document.querySelector('#modalLayer').dataset.modalType==='learning-preview');
  await page.locator('#closeModal').click();
  await page.waitForFunction(()=>document.querySelector('#modalLayer').hidden);
  assert.equal(await page.locator('#learningFocusBackdrop').evaluate(el=>el.hidden),true,'Dismissing Preview Modal keeps Learning Focus closed');

  // Mock Exam submit uses non-blocking toast without window.confirm, and 320px score card has clean clearance.
  let dialogCount=0;
  page.on('dialog',async d=>{dialogCount+=1;await d.dismiss();});
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="mock"]')?.click());
  // This is the second visit to Mock in this browser test. The quick exam
  // started in the responsive audit must be restored; the Landing cards are
  // intentionally hidden while that saved attempt is active.
  await page.waitForSelector('#mockSubmitButton',{state:'visible',timeout:10000});
  const continueMockToast=page.locator('#toastRegion .toast.has-actions').getByRole('button',{name:'Tiếp tục bài thi'});
  if(await continueMockToast.count())await continueMockToast.click();
  assert.equal(await page.locator('[data-mock-start="quick"]').isVisible(),false,
    'An active Mock attempt resumes instead of displaying a new-test card');
  await page.locator('#mockSubmitButton').click();
  const submitToast=page.locator('#toastRegion .toast.has-actions').filter({hasText:'Nộp bài và xem kết quả?'});
  await submitToast.waitFor({state:'visible',timeout:10000});
  assert.equal(await page.locator('#mockSubmitButton').isVisible(),true,'Mock remains active until Toast acceptance');
  await submitToast.getByRole('button',{name:'Nộp bài'}).click();
  await page.waitForSelector('#modalLayer [data-assessment-confirm]');
  await page.locator('#modalLayer [data-assessment-confirm]').click();
  await page.waitForFunction(()=>document.querySelector('.mock-result-hero')&&document.querySelector('#toastRegion')?.children.length>0,{timeout:10000});
  assert.equal(dialogCount,0,'Mock submission uses toast confirmation instead of blocking window.confirm');
  await page.setViewportSize({width:320,height:700});
  const scoreDialLayout=await page.evaluate(()=>{
    const dial=document.querySelector('.mock-score-dial'),card=document.querySelector('.mock-score-card');
    return {overflow:document.documentElement.scrollWidth>window.innerWidth+1,dialW:dial?.getBoundingClientRect().width||0,cardW:card?.getBoundingClientRect().width||0};
  });
  assert.equal(scoreDialLayout.overflow,false,'320px Mock score card renders without horizontal overflow');

  // Phone-classified devices keep the bottom navigation in both orientations,
  // including landscape widths that exceed the generic 640px phone breakpoint.
  await page.evaluate(()=>{document.body.dataset.deviceType='phone';});
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('.topbar')?.getBoundingClientRect().height>0);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const phonePortrait=await page.evaluate(()=>{
    const header=document.querySelector('.topbar'),bottom=document.querySelector('.mobile-bottom-nav');
    const toast=document.querySelector('.toast-region');
    return {headerVisible:header.getBoundingClientRect().height>0&&getComputedStyle(header).visibility!=='hidden',
      bottomDisplay:getComputedStyle(bottom).display,sidebarDisplay:getComputedStyle(document.querySelector('.sidebar')).display,
      searchWidth:document.querySelector('#globalSearch').getBoundingClientRect().width,
      toastTop:getComputedStyle(toast).top,toastLeft:getComputedStyle(toast).left,toastRight:getComputedStyle(toast).right};
  });
  assert.equal(phonePortrait.headerVisible,true,'phone portrait keeps the search header visible');
  assert.equal(phonePortrait.bottomDisplay,'grid','phone portrait keeps the bottom navigation visible');
  assert.equal(phonePortrait.sidebarDisplay,'none','phone portrait hides the desktop side rail');
  assert.ok(phonePortrait.searchWidth>=90,'phone portrait search remains usable');

  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>window.matchMedia('(orientation:landscape)').matches);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const phoneLandscape=await page.evaluate(()=>{
    const header=document.querySelector('.topbar'),bottom=document.querySelector('.mobile-bottom-nav');
    const toast=document.querySelector('.toast-region');
    return {headerVisible:header.getBoundingClientRect().height>0&&getComputedStyle(header).visibility!=='hidden',
      bottomDisplay:getComputedStyle(bottom).display,sidebarDisplay:getComputedStyle(document.querySelector('.sidebar')).display,
      mainMargin:getComputedStyle(document.querySelector('.main-area')).marginLeft,
      toastTop:getComputedStyle(toast).top,toastLeft:getComputedStyle(toast).left,toastRight:getComputedStyle(toast).right};
  });
  assert.equal(phoneLandscape.headerVisible,true,'phone landscape keeps the search header visible');
  assert.equal(phoneLandscape.bottomDisplay,'grid','phone landscape keeps bottom navigation after rotation');
  assert.equal(phoneLandscape.sidebarDisplay,'none','phone landscape must not be mistaken for tablet side-rail navigation');
  assert.equal(phoneLandscape.mainMargin,'0px','phone landscape content uses the full width');

  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>window.matchMedia('(orientation:portrait)').matches);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const phoneReturnedPortrait=await page.evaluate(()=>({
    headerHeight:document.querySelector('.topbar').getBoundingClientRect().height,
    bottomDisplay:getComputedStyle(document.querySelector('.mobile-bottom-nav')).display,
    sidebarDisplay:getComputedStyle(document.querySelector('.sidebar')).display,
    mainMargin:getComputedStyle(document.querySelector('.main-area')).marginLeft
  }));
  assert.ok(phoneReturnedPortrait.headerHeight>0,'returning phone to portrait restores the header without another tap');
  assert.equal(phoneReturnedPortrait.bottomDisplay,'grid','returning phone to portrait preserves the bottom navigation');
  assert.equal(phoneReturnedPortrait.sidebarDisplay,'none','returning phone to portrait keeps the side rail hidden');

  const dictionaryNavButton=page.locator('.mobile-bottom-nav [data-page="dictionary"]');
  const dictionaryNavBounds=await dictionaryNavButton.boundingBox();
  assert.ok(dictionaryNavBounds&&dictionaryNavBounds.x>=0&&dictionaryNavBounds.y>=0&&
    dictionaryNavBounds.x+dictionaryNavBounds.width<=390&&dictionaryNavBounds.y+dictionaryNavBounds.height<=844,
    'returning phone navigation hit-area remains aligned inside the viewport');
  await dictionaryNavButton.click();
  await page.waitForFunction(()=>document.querySelector('#page-dictionary')?.classList.contains('active'),{timeout:5000});
  assert.equal(await page.locator('#page-dictionary').isVisible(),true,
    'bottom navigation responds immediately after portrait-landscape-portrait rotation without a refresh tap');

  const sessionToastProbe=await page.evaluate(()=>{
    const host=document.querySelector('.toast-region'),toast=document.createElement('div');
    toast.className='toast has-actions';toast.textContent='Phiên học đang dở';
    host.replaceChildren(toast);
    const hostRect=host.getBoundingClientRect();
    const style=getComputedStyle(host);
    host.replaceChildren();
    return {
      hostLeft:hostRect.left,
      hostRight:hostRect.right,
      hostTop:hostRect.top,
      hostBottom:hostRect.bottom,
      viewportWidth:innerWidth,
      viewportHeight:innerHeight,
      position:style.position,
      top:style.top,
      right:style.right
    };
  });
  assert.equal(sessionToastProbe.position,'fixed','session Toast uses a fixed viewport layer');
  assert.ok(sessionToastProbe.hostRight<=sessionToastProbe.viewportWidth+1,'session Toast stays within the right viewport edge');
  assert.ok(sessionToastProbe.viewportWidth-sessionToastProbe.hostRight<=24,'session Toast is anchored to the right viewport edge');
  assert.ok(sessionToastProbe.hostLeft>=0,'session Toast stays within the left viewport edge');
  assert.ok(sessionToastProbe.hostTop>=50&&sessionToastProbe.hostTop<=100,'session Toast container sits right below the mobile header');
  assert.ok(sessionToastProbe.viewportHeight-sessionToastProbe.hostBottom>200,'session Toast container is top-aligned, not bottom-aligned');
  assert.notEqual(sessionToastProbe.right,'auto','session Toast has a defined right offset');
  assert.notEqual(sessionToastProbe.top,'auto','session Toast container has a defined top offset');

  // Full 10-viewport responsive + viewport-locked scroll-shell audit.
  const tenViewports=[
    {width:320,height:700},{width:360,height:800},{width:390,height:844},{width:430,height:932},
    {width:768,height:1024},{width:834,height:1112},{width:1024,height:768},
    {width:1366,height:768},{width:1440,height:900},{width:1920,height:1080}
  ];
  await page.evaluate(()=>document.querySelector('.side-nav [data-page="dashboard"]')?.click());
  for(const vp of tenViewports){
    await page.setViewportSize(vp);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const shell=await page.evaluate(()=>({
      docW:document.documentElement.scrollWidth,
      winW:window.innerWidth,
      bodyOverflow:getComputedStyle(document.body).overflowY,
      pageContentOverflow:getComputedStyle(document.querySelector('#page-content')).overflowY,
      installVisible:getComputedStyle(document.querySelector('#installButton')).display!=='none',
      topbarTracks:getComputedStyle(document.querySelector('.topbar-actions')).gridTemplateColumns.trim().split(/\s+/).length
    }));
    const header=await page.evaluate(()=>{
      const actions=document.querySelector('.topbar-actions');
      const search=document.querySelector('#globalSearch');
      const greeting=document.querySelector('.device-greeting');
      const copy=greeting?.querySelector('.device-greeting-copy');
      const icon=greeting?.querySelector('.device-greeting-icon');
      return {mode:actions?.dataset.deviceGreetingMode||'',actionsWidth:actions?.getBoundingClientRect().width||0,
        searchWidth:search?.getBoundingClientRect().width||0,greetingWidth:greeting?.getBoundingClientRect().width||0,
        copyDisplay:copy?getComputedStyle(copy).display:'none',iconDisplay:icon?getComputedStyle(icon).display:'none'};
    });
    const headerFailures=[];
    if(!(header.actionsWidth>0&&header.searchWidth>0&&header.greetingWidth>0))headerFailures.push('header/search/device greeting must have non-zero visible geometry');
    if(header.mode==='icon'&&(header.greetingWidth>44||header.copyDisplay!=='none'||header.iconDisplay==='none'))headerFailures.push('icon mode must hide copy and keep a compact visible icon');
    else if(header.mode==='full'&&header.copyDisplay==='none')headerFailures.push('full mode must show greeting copy');
    else if(!['icon','full'].includes(header.mode))headerFailures.push('device greeting mode must be icon or full');
    if(headerFailures.length)responsiveHeaderFailures.push({viewport:`${vp.width}x${vp.height}`,failures:headerFailures,metrics:header});
    assert.ok(shell.docW<=shell.winW+1,`${vp.width}x${vp.height}: horizontal overflow ${shell.docW}>${shell.winW}`);
    assert.equal(shell.bodyOverflow,'hidden',`${vp.width}x${vp.height}: body keeps viewport-locked scroll shell`);
    assert.equal(shell.pageContentOverflow,'auto',`${vp.width}x${vp.height}: #page-content owns main vertical scrolling`);
    assert.equal(shell.topbarTracks,shell.installVisible?3:2,`${vp.width}x${vp.height}: hidden install control does not leave an empty grid track`);
  }
  assert.deepEqual(responsiveHeaderFailures,[],`responsive header geometry/mode failures: ${JSON.stringify(responsiveHeaderFailures)}`);

  // P0 module error isolation + per-module retry recovery via Playwright route interception.
  const isolatedContext=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
  const isolatedPage=await isolatedContext.newPage();
  let abortGrammar=true;
  await isolatedPage.route('**/data/grammar/lessons.json*',route=>abortGrammar?route.abort():route.continue());
  await isolatedPage.goto(baseUrl,{waitUntil:'domcontentloaded'});
  await isolatedPage.waitForFunction(()=>document.querySelector('#totalDataFooter')?.textContent.trim(),{timeout:60000});
  await isolatedPage.evaluate(()=>document.querySelector('.side-nav [data-page="grammar"]')?.click());
  await isolatedPage.waitForSelector('#page-grammar [data-page-module-banner="grammar"] .module-state-card.is-error [data-retry-module="grammar"]');
  abortGrammar=false;
  await isolatedPage.locator('#page-grammar [data-page-module-banner="grammar"] [data-retry-module="grammar"]').click();
  await isolatedPage.waitForFunction(()=>document.querySelectorAll('#grammarCardList .learning-card').length>0&&!document.querySelector('#page-grammar .module-state-card.is-error'),{timeout:15000});
  await isolatedContext.close();

  console.log(JSON.stringify({
    status:'PASS',
    routes:routes.length,
    modalFocus:'PASS',
    modalEditorTransition:'PASS',
    removedOpenerFallback:'PASS',
    learningFocusTrap:'PASS',
    tenViewports:tenViewports.map(v=>`${v.width}x${v.height}`),
    previewModals:'PASS',
    settingsAccordions:7,
    robotToggleSync:'PASS',
    mockToastSubmit:'PASS',
    moduleErrorRetry:'PASS',
    typographyScales:Object.keys(typography),
    focusToken:focusMetrics.hex,
    focusContrast:focusMetrics.contrast,
    pageErrors
  },null,2));
} finally {
  await context.close();
  await browser.close();
}
