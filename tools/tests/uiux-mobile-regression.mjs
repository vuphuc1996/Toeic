import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl=process.env.TOEIC_BASE_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({
  viewport:{width:390,height:844},
  reducedMotion:'no-preference',
  serviceWorkers:'block'
});
const page=await context.newPage();
const pageErrors=[];
page.on('pageerror',error=>pageErrors.push(error.message));

try{
  await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(
    ()=>document.querySelector('#homeReviewed')?.textContent.trim()&&document.querySelector('#totalDataFooter')?.textContent.trim()&&document.querySelector('#dictionarySearch'),
    {timeout:60000}
  );
  await page.waitForFunction(()=>document.querySelector('#robotChatLog')?.children.length>0,{timeout:60000});
  if(await page.locator('#quickHelpPanel').isVisible())await page.locator('#quickHelpClose').click();

  const checkGreeting=async(width,height,expected)=>{
    await page.setViewportSize({width,height});
    await page.waitForFunction(value=>document.querySelector('.topbar-actions')?.dataset.deviceGreetingMode===value,expected,{timeout:10000});
    const state=await page.evaluate(()=>({
      mode:document.querySelector('.topbar-actions')?.dataset.deviceGreetingMode,
      copy:getComputedStyle(document.querySelector('.device-greeting-copy')).display,
      icon:getComputedStyle(document.querySelector('.device-greeting-icon')).display,
      railWidth:Math.round(document.querySelector('.topbar-actions')?.getBoundingClientRect().width||0),
      deviceWidth:Math.round(document.querySelector('.device-greeting')?.getBoundingClientRect().width||0),
      installDisplay:getComputedStyle(document.querySelector('#installButton')).display,
      topbarBackground:getComputedStyle(document.querySelector('.topbar')).backgroundColor,
      topbarFilter:getComputedStyle(document.querySelector('.topbar')).backdropFilter,
      topbarPosition:getComputedStyle(document.querySelector('.topbar')).position,
      topbarOpacity:getComputedStyle(document.querySelector('.topbar')).opacity,
      topbarTransform:getComputedStyle(document.querySelector('.topbar')).transform,
      topbarTop:Math.round(document.querySelector('.topbar').getBoundingClientRect().top),
      shellOverflow:getComputedStyle(document.querySelector('#page-content')).overflowY,
      documentOverflowY:getComputedStyle(document.documentElement).overflowY
    }));
    assert.equal(state.mode,expected,JSON.stringify({width,height,...state}));
    assert.equal(state.topbarBackground,'rgb(255, 255, 255)','Header remains opaque white at the safe-area edge');
    assert.equal(state.topbarFilter,'none','Header is not blurred by a backdrop filter');
    assert.equal(state.topbarPosition,'relative','Header is outside the scrolling pane and must not create a sticky compositing layer');
    assert.equal(state.topbarOpacity,'1','Header must remain fully opaque');
    assert.equal(state.topbarTransform,'none','Header must not be transformed into a blurry compositor layer');
    assert.equal(state.topbarTop,0,'Header remains flush with the app viewport top');
    assert.equal(state.installDisplay,'none','Mobile header hides install action without a blank column');
    assert.equal(state.shellOverflow,'auto','Page content scrolls inside the app shell');
    assert.equal(state.documentOverflowY,'hidden','Outer document does not compete with app scrolling');
    if(expected==='icon'){
      assert.equal(state.copy,'none','Portrait/small header must hide the greeting text and OS label');
      assert.notEqual(state.icon,'none','Icon-only mode keeps the device identity icon visible');
      assert.ok(state.deviceWidth<=44,'Icon-only mode must not reserve a text-width greeting column: '+JSON.stringify({width,height,...state}));
    }else{
      assert.notEqual(state.copy,'none','Landscape or roomy header must retain greeting and OS text');
    }
    return state;
  };

  await checkGreeting(320,700,'icon');
  await checkGreeting(390,844,'icon');
  await checkGreeting(768,1024,'icon');
  await checkGreeting(834,390,'full');
  await checkGreeting(1366,900,'full');
  await checkGreeting(390,844,'icon');
  await checkGreeting(844,390,'full');
  await checkGreeting(390,844,'icon');
  const chromeState=await page.evaluate(()=>({
    header:getComputedStyle(document.querySelector('.topbar')).position,
    headerHeight:document.querySelector('.topbar').getBoundingClientRect().height,
    footer:getComputedStyle(document.querySelector('.mobile-bottom-nav')).position,
    footerBottom:Math.round(document.querySelector('.mobile-bottom-nav').getBoundingClientRect().bottom),
    viewportHeight:window.innerHeight
  }));
  assert.equal(chromeState.header,'relative');
  assert.ok(chromeState.headerHeight>=48);
  assert.equal(chromeState.footer,'fixed');
  assert.ok(Math.abs(chromeState.footerBottom-chromeState.viewportHeight)<=2);

  await page.locator('#quickHelpLauncher').click();
  await page.locator('#robotGearButton').click();
  await page.waitForFunction(()=>!document.querySelector('#robotSettingsPopover')?.hidden);
  await page.locator('#robotMuteToggle').click();
  await page.waitForFunction(()=>document.querySelector('#robotMuteToggle')?.getAttribute('aria-pressed')==='false');
  const muteState=await page.evaluate(()=>({
    label:document.querySelector('#robotMuteToggle')?.textContent.trim(),
    stored:JSON.parse(localStorage.getItem('toeic:robot-buddy-settings:v1')||'{}').muted
  }));
  assert.equal(muteState.label,'Lời nhắc: Tắt');
  assert.equal(muteState.stored,true);
  await page.waitForTimeout(1200);
  assert.equal(await page.locator('#robotIdleNudge').isVisible(),false);
  await page.locator('#robotInsightsToggle').click();
  await page.waitForFunction(()=>document.querySelector('#robotInsightsToggle')?.getAttribute('aria-pressed')==='false');
  const insightsState=await page.evaluate(()=>({
    label:document.querySelector('#robotInsightsToggle')?.textContent.trim(),
    stored:JSON.parse(localStorage.getItem('toeic:robot-buddy-settings:v1')||'{}').learningInsightsEnabled
  }));
  assert.equal(insightsState.label,'Phân tích tiến độ: Tắt');
  assert.equal(insightsState.stored,false);
  await page.locator('#quickHelpClose').click();


  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('.topbar-actions')?.dataset.deviceGreetingMode==='icon');
  const hiddenPageReveal=await page.evaluate(()=>[...document.querySelectorAll('.page:not(.active) .scroll-reveal-pending')].length);
  assert.equal(hiddenPageReveal,0,'Inactive pages must not be marked as observed/transparent before they are opened');

  await page.locator('.mobile-bottom-nav [data-page="dictionary"]').click();
  await page.waitForFunction(()=>document.querySelector('#page-dictionary')?.classList.contains('active'),{timeout:12000});
  await page.waitForFunction(()=>{
    const root=document.querySelector('#page-dictionary');
    const workspace=root?.querySelector('.dictionary-workspace');
    if(!root||!workspace||!root.classList.contains('active'))return false;
    const box=workspace.getBoundingClientRect();
    return box.width>0&&box.height>0&&getComputedStyle(workspace).display!=='none'&&
      Number(getComputedStyle(workspace).opacity)>.95&&!workspace.classList.contains('scroll-reveal-pending');
  },{timeout:15000});
  await page.waitForFunction(()=>document.querySelectorAll('#page-dictionary .dictionary-word-card').length>0,{timeout:15000});
  const dictionaryState=await page.evaluate(()=>({
    count:document.querySelector('#resultCount')?.textContent.trim()||'',
    cards:document.querySelectorAll('#page-dictionary .dictionary-word-card').length,
    workspaceOpacity:getComputedStyle(document.querySelector('#page-dictionary .dictionary-workspace')).opacity,
    active:document.querySelector('.mobile-bottom-nav [data-page="dictionary"]')?.classList.contains('active')
  }));
  assert.ok(dictionaryState.count.length>0,'Dictionary result count is rendered');
  assert.ok(dictionaryState.cards>0,'Mobile dictionary cards are rendered, not just the selected menu marker');
  assert.equal(dictionaryState.active,true,'Mobile navigation reflects the active Vocabulary page');

  // Re-enter Vocabulary through the actual touch navigation; it must repaint after repeated route changes.
  await page.locator('.mobile-bottom-nav [data-page="dashboard"]').click();
  await page.waitForFunction(()=>document.querySelector('#page-dashboard')?.classList.contains('active'),{timeout:10000});
  await page.locator('.mobile-bottom-nav [data-page="dictionary"]').click();
  await page.waitForFunction(()=>{
    const root=document.querySelector('#page-dictionary');
    const workspace=root?.querySelector('.dictionary-workspace');
    const firstCard=root?.querySelector('.dictionary-word-card');
    return root?.classList.contains('active')&&workspace&&firstCard&&
      workspace.getBoundingClientRect().width>0&&getComputedStyle(workspace).display!=='none'&&
      Number(getComputedStyle(workspace).opacity)>.95;
  },{timeout:15000});

  await page.locator('#dictionaryFilterDisclosure > summary').click();
  await page.waitForFunction(()=>{
    const rail=document.querySelector('#dictionaryTopicRail');
    return !!rail&&rail.getClientRects().length>0&&getComputedStyle(rail).display!=='none';
  },{timeout:10000});
  const topic=page.locator('#page-dictionary #dictionaryTopicRail .dictionary-filter-chip[data-topic]').nth(1);
  await topic.click();
  await page.waitForFunction(()=>document.querySelector('#dictionaryTopicRail .dictionary-filter-chip.selected[aria-pressed="true"]'));
  const topicState=await page.evaluate(()=>{
    const active=document.querySelector('#dictionaryTopicRail .dictionary-filter-chip.selected');
    const idle=document.querySelector('#dictionaryTopicRail .dictionary-filter-chip:not(.selected)');
    const title=active?.querySelector('span');
    const count=active?.querySelector('small');
    return {
      activeBackground:active?getComputedStyle(active).backgroundColor:'',
      idleBackground:idle?getComputedStyle(idle).backgroundColor:'',
      activeBorder:active?getComputedStyle(active).borderTopColor:'',
      idleBorder:idle?getComputedStyle(idle).borderTopColor:'',
      titleColor:title?getComputedStyle(title).color:'',
      idleTitleColor:idle?.querySelector('span')?getComputedStyle(idle.querySelector('span')).color:'',
      titleWeight:title?Number(getComputedStyle(title).fontWeight):0,
      idleTitleWeight:idle?.querySelector('span')?Number(getComputedStyle(idle.querySelector('span')).fontWeight):0,
      titleSize:title?getComputedStyle(title).fontSize:'',
      idleTitleSize:idle?.querySelector('span')?getComputedStyle(idle.querySelector('span')).fontSize:'',
      countColor:count?getComputedStyle(count).color:'',
      idleCountColor:idle?.querySelector('small')?getComputedStyle(idle.querySelector('small')).color:'',
      countWeight:count?Number(getComputedStyle(count).fontWeight):0,
      idleCountWeight:idle?.querySelector('small')?Number(getComputedStyle(idle.querySelector('small')).fontWeight):0,
      countSize:count?getComputedStyle(count).fontSize:'',
      idleCountSize:idle?.querySelector('small')?getComputedStyle(idle.querySelector('small')).fontSize:''
    };
  });
  assert.equal(topicState.activeBackground,'rgb(232, 237, 245)','Selected topic uses neutral #e8edf5 fill');
  assert.notEqual(topicState.activeBackground,topicState.idleBackground,'Selected topic gets a subtle neutral inner fill, not a blue fill');
  assert.notEqual(topicState.activeBorder,topicState.idleBorder,'Selected topic remains identifiable by its border');
  assert.equal(topicState.titleColor,'rgb(20, 48, 90)','Selected topic title keeps high-contrast navy text');
  assert.equal(topicState.countColor,'rgb(20, 48, 90)','Selected topic count uses high-contrast ink on #e8edf5');
  assert.equal(topicState.titleWeight,topicState.idleTitleWeight,'Selecting a topic must not increase title font weight.');
  assert.equal(topicState.countWeight,topicState.idleCountWeight,'Selecting a topic must not increase count font weight.');
  assert.equal(topicState.titleSize,topicState.idleTitleSize,'Selecting a topic must not change title font size.');
  assert.equal(topicState.countSize,topicState.idleCountSize,'Selecting a topic must not change count font size.');
  await page.setViewportSize({width:1366,height:900});
  await page.waitForFunction(()=>document.querySelector('.topbar-actions')?.dataset.deviceGreetingMode==='full');
  await page.waitForFunction(()=>{
    const panel=document.querySelector('#page-dictionary .dictionary-alphabet-grid');
    return !!panel&&panel.getClientRects().length>0&&getComputedStyle(panel).display!=='none';
  },{timeout:10000});
  const alphabetTile=page.locator('#page-dictionary .dictionary-alphabet-grid .letter-tile:not(.letter-tile-all):not([disabled])').first();
  await alphabetTile.click();
  await page.waitForFunction(()=>document.querySelector('#page-dictionary .dictionary-alphabet-grid .letter-tile.selected:not(.letter-tile-all)'));
  await page.waitForFunction(()=>{
    const active=document.querySelector('#page-dictionary #alphabetFilter .letter-tile.selected:not(.letter-tile-all)');
    return !!active&&getComputedStyle(active).backgroundColor==='rgb(232, 237, 245)';
  },{timeout:5000});
  const alphabetState=await page.evaluate(()=>{
    const active=document.querySelector('#page-dictionary .dictionary-alphabet-grid .letter-tile.selected:not(.letter-tile-all)');
    const idle=document.querySelector('#page-dictionary .dictionary-alphabet-grid .letter-tile:not(.selected):not(.letter-tile-all):not([disabled])');
    const mark=active?.querySelector('.letter-mark'),count=active?.querySelector('.letter-count');
    return {
      activeBackground:active?getComputedStyle(active).backgroundColor:'',
      idleBackground:idle?getComputedStyle(idle).backgroundColor:'',
      activeMarkColor:mark?getComputedStyle(mark).color:'',
      idleMarkColor:idle?.querySelector('.letter-mark')?getComputedStyle(idle.querySelector('.letter-mark')).color:'',
      activeCountColor:count?getComputedStyle(count).color:'',
      idleCountColor:idle?.querySelector('.letter-count')?getComputedStyle(idle.querySelector('.letter-count')).color:'',
      weight:mark?Number(getComputedStyle(mark).fontWeight):0,
      idleMarkWeight:idle?.querySelector('.letter-mark')?Number(getComputedStyle(idle.querySelector('.letter-mark')).fontWeight):0,
      markSize:mark?getComputedStyle(mark).fontSize:'',
      idleMarkSize:idle?.querySelector('.letter-mark')?getComputedStyle(idle.querySelector('.letter-mark')).fontSize:'',
      countWeight:count?Number(getComputedStyle(count).fontWeight):0,
      idleCountWeight:idle?.querySelector('.letter-count')?Number(getComputedStyle(idle.querySelector('.letter-count')).fontWeight):0,
      countSize:count?getComputedStyle(count).fontSize:'',
      idleCountSize:idle?.querySelector('.letter-count')?getComputedStyle(idle.querySelector('.letter-count')).fontSize:''
    };
  });
  assert.equal(alphabetState.activeBackground,'rgb(232, 237, 245)','Selected alphabet tile uses neutral #e8edf5 fill');
  assert.notEqual(alphabetState.activeBackground,alphabetState.idleBackground,'Selected alphabet tile gets only the subtle neutral inner fill');
  assert.equal(alphabetState.activeMarkColor,'rgb(20, 48, 90)','Selected alphabet letter keeps high-contrast navy text');
  assert.equal(alphabetState.activeCountColor,'rgb(20, 48, 90)','Selected alphabet count uses high-contrast ink on #e8edf5');
  assert.equal(alphabetState.weight,alphabetState.idleMarkWeight,'Selecting an alphabet tile must not increase letter font weight.');
  assert.equal(alphabetState.countWeight,alphabetState.idleCountWeight,'Selecting an alphabet tile must not increase count font weight.');
  assert.equal(alphabetState.markSize,alphabetState.idleMarkSize,'Selecting an alphabet tile must not change letter font size.');
  assert.equal(alphabetState.countSize,alphabetState.idleCountSize,'Selecting an alphabet tile must not change count font size.');
  const desktopTopic=page.locator('#page-dictionary #topicShowcase .topic-disc[data-topic]').nth(1);
  await desktopTopic.click();
  await page.waitForFunction(()=>document.querySelector('#topicShowcase .topic-disc.active[aria-pressed="true"]'));
  const desktopTopicState=await page.evaluate(()=>{
    const active=document.querySelector('#topicShowcase .topic-disc.active');
    const idle=document.querySelector('#topicShowcase .topic-disc:not(.active)');
    const title=active?.querySelector('.topic-disc-title'),idleTitle=idle?.querySelector('.topic-disc-title');
    return {
      activeBackground:active?getComputedStyle(active).backgroundColor:'',
      idleBackground:idle?getComputedStyle(idle).backgroundColor:'',
      titleColor:title?getComputedStyle(title).color:'',
      idleTitleColor:idleTitle?getComputedStyle(idleTitle).color:'',
      titleWeight:title?Number(getComputedStyle(title).fontWeight):0,
      idleTitleWeight:idleTitle?Number(getComputedStyle(idleTitle).fontWeight):0,
      titleSize:title?getComputedStyle(title).fontSize:'',
      idleTitleSize:idleTitle?getComputedStyle(idleTitle).fontSize:''
    };
  });
  assert.equal(desktopTopicState.activeBackground,'rgb(232, 237, 245)','Desktop topic card uses neutral #e8edf5 fill');
  assert.notEqual(desktopTopicState.activeBackground,desktopTopicState.idleBackground,'Desktop topic card uses the subtle neutral selection fill');
  assert.equal(desktopTopicState.titleColor,'rgb(20, 48, 90)','Desktop topic title uses high-contrast navy text');
  assert.equal(desktopTopicState.titleWeight,desktopTopicState.idleTitleWeight,'Selecting a desktop topic must not increase title font weight.');
  assert.equal(desktopTopicState.titleSize,desktopTopicState.idleTitleSize,'Selecting a desktop topic must not change title font size.');

  assert.ok(pageErrors.length===0,'Mobile navigation must not raise runtime exceptions: '+pageErrors.join(' | '));

  console.log(JSON.stringify({
    status:'PASS',
    greetingModes:['390x844 icon','768x1024 icon','834x390 full','1366x900 full'],
    mobileDictionary:'visible after first navigation',
    hiddenPageReveal:'not pre-marked',
    topicSelection:'border only; neutral copy',
    dictionaryState,
    topicState,
    pageErrors
  },null,2));
}finally{
  await context.close();
  await browser.close();
}
