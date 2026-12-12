"""Playwright QA. Usage: python3 qa/run_qa.py  (serves repo on :8123, writes qa/report.json + qa/screenshots/*)"""
import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
VPS=[(320,740),(360,800),(390,844),(430,932),(844,390),(932,430),(768,1024),(820,1180),(1180,820),(1024,768),(1366,768),(1440,900),(1920,1080)]
ROUTES='dashboard dictionary word flashcards review roadmap grammar listening reading speaking writing mocktest buddy settings data'.split()
srv=subprocess.Popen([sys.executable,'-m','http.server','8123','-d','.'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
R={};U='http://localhost:8123/index.html'
def prof(w):return 'mobile' if w<600 else 'tablet' if w<1024 else 'desktop' if w<1440 else 'large'
with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h in VPS:
    k=f'{w}x{h}';r=R[k]={'profile':prof(w),'issues':[]};errs=[]
    ctx=b.new_context(viewport={'width':w,'height':h},has_touch=w<1024,device_scale_factor=1);pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto(U);pg.wait_for_selector('#main h1')
    for rt in ROUTES:
      pg.evaluate(f"location.hash='#/{rt}'");pg.wait_for_timeout(60)
      o=pg.evaluate("""()=>({ov:document.documentElement.scrollWidth-innerWidth,h1:!!document.querySelector('#main h1'),cur:!!document.querySelector('[aria-current=page]'),
        clip:[...document.querySelectorAll('.btn,.chip,.nv:not([hidden]),.badge')].filter(e=>e.offsetParent&&getComputedStyle(e).overflow!='visible'&&e.scrollWidth>e.clientWidth+1&&e.getBoundingClientRect().width>20).length,
        small:[...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)}).length})""")
      if o['ov']>0:r['issues'].append(f'{rt}: horizontal overflow {o["ov"]}px')
      if not o['h1']:r['issues'].append(f'{rt}: empty route')
      if rt!='word' and not o['cur']:r['issues'].append(f'{rt}: no active nav')
      if o['clip']:r['issues'].append(f'{rt}: {o["clip"]} clipped controls')
      if o['small']:r['issues'].append(f'{rt}: {o["small"]} targets <44px')
    pg.evaluate("location.hash='#/dashboard'");pg.wait_for_timeout(1200)
    L=pg.evaluate("""()=>{const q=s=>document.querySelector(s),vis=e=>e&&getComputedStyle(e).display!='none';return{sb:vis(q('.sb'))?q('.sb').getBoundingClientRect().width:0,bn:vis(q('.bn')),menu:vis(q('#menu')),tr:document.querySelector('.shell').style.transform||getComputedStyle(q('.shell')).transform}}""")
    r['layout']=L
    exp={'mobile':L['bn'] and L['sb']==0,'tablet':L['sb']==72 and L['menu'] and not L['bn'],'desktop':L['sb']>=232 and not L['bn'],'large':L['sb']>=232 and not L['bn']}[r['profile']]
    r['layout_ok']=bool(exp and L['tr'] in('none',''))
    pg.screenshot(path=f'qa/screenshots/{k}-dashboard.png')
    # chat
    pg.click('.fab');pg.wait_for_timeout(300)
    c=pg.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),c=r(document.querySelector('.chat')),x=r(document.querySelector('.chat [data-a=close]')),f=r(document.querySelector('.chat form')),n=document.querySelector('.bn'),nb=n&&getComputedStyle(n).display!='none'?r(n).top:innerHeight;
      return{inVp:c.left>=0&&c.top>=0&&c.right<=innerWidth&&c.bottom<=innerHeight,close:x.left>=c.left&&x.right<=c.right+0.5&&x.top>=c.top&&x.bottom<=c.bottom,form:f.bottom<=c.bottom+0.5&&f.top>c.top,navOverlap:c.bottom>nb+0.5,w:c.width,h:c.height}}""")
    r['chat']=c;pg.screenshot(path=f'qa/screenshots/{k}-chat.png')
    pg.fill('.chat input','thi thử');pg.press('.chat input','Enter');pg.wait_for_timeout(100)
    r['chat_reply']=pg.locator('.chat .msg').count()>=3
    pg.click('.chat [data-a=close]');pg.wait_for_timeout(100);r['chat_close_ok']=pg.locator('.chat').is_hidden() and pg.locator('.fab').is_visible()
    pg.click('.fab');pg.keyboard.press('Escape');r['chat_esc_ok']=pg.locator('.chat').is_hidden()
    pg.click('.fab');pg.click('.chat [data-a=min]');r['mini_ok']=pg.evaluate("document.querySelector('.fab').classList.contains('mini')");pg.click('.fab');pg.click('.chat [data-a=close]')
    # fab doesn't cover controls: main has bottom padding
    r['pad_bottom']=pg.evaluate("parseFloat(getComputedStyle(document.querySelector('#main')).paddingBottom)")>=72
    # toast positions
    pg.evaluate("location.hash='#/settings'");pg.click('[data-arg=error]');pg.click('[data-arg=success]');pg.wait_for_timeout(300)
    t=pg.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),ts=[...document.querySelectorAll('.toast')].map(r),f=r(document.querySelector('.fab')),n=document.querySelector('.bn'),nb=n&&getComputedStyle(n).display!='none'?r(n):null;
      const ov=(a,b)=>!(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom);return{n:ts.length,fab:ts.some(x=>ov(x,f)),nav:!!nb&&ts.some(x=>ov(x,nb)),stack:ts.length<2||!ov(ts[0],ts[1]),vp:ts.every(x=>x.left>=0&&x.right<=innerWidth&&x.top>=0&&x.bottom<=innerHeight)}}""")
    r['toast']=t;pg.screenshot(path=f'qa/screenshots/{k}-toasts.png')
    # error toast persists >3s
    pg.wait_for_timeout(3500);r['error_toast_survives_3s']=pg.locator('.toast.t-error').count()==1 and pg.locator('.toast.t-success').count()==0
    r['console_errors']=errs[:3]
    if r['profile']=='mobile':
      pg.evaluate("location.hash='#/dashboard'");pg.click('[data-sheet=L]');pg.wait_for_timeout(350)
      r['sheet']={'open':pg.locator('dialog.sheet[open]').count()==1,'lock':pg.evaluate("document.documentElement.classList.contains('lock')")}
      pg.screenshot(path=f'qa/screenshots/{k}-sheet.png');pg.keyboard.press('Escape');pg.wait_for_timeout(100)
      r['sheet']['esc_closes']=pg.locator('dialog.sheet[open]').count()==0;r['sheet']['focus_restored']=pg.evaluate("document.activeElement.dataset.sheet=='L'");r['sheet']['unlock']=not pg.evaluate("document.documentElement.classList.contains('lock')")
    if r['profile']=='tablet':
      pg.click('#menu');pg.wait_for_timeout(350);r['drawer']={'open':pg.locator('dialog.drawer[open]').count()==1}
      pg.screenshot(path=f'qa/screenshots/{k}-drawer.png');pg.mouse.click(w-5,h//2);pg.wait_for_timeout(100);r['drawer']['backdrop_closes']=pg.locator('dialog.drawer[open]').count()==0
    if r['profile'] in('desktop','large'):
      pg.click('#col');pg.wait_for_timeout(450);r['collapse_w']=pg.evaluate("document.querySelector('.sb').getBoundingClientRect().width");pg.click('#col')
    ctx.close()
  # behaviour tests at 390 and 1366
  B={}
  def new(w,h,**kw):
    c=b.new_context(viewport={'width':w,'height':h},**kw);pg=c.new_page();pg.goto(U);pg.wait_for_selector('#main h1');return c,pg
  c,pg=new(1366,768)
  pg.goto(U+'#/flashcards');pg.click('[data-act=fstart]');pg.click('[data-act=flip]');pg.click('[data-act=fnext]')
  pg.evaluate("location.hash='#/dictionary'");pg.wait_for_timeout(200)
  B['interrupt_dialog']=pg.locator('dialog.dlg[open]').count()==1 and pg.evaluate("location.hash")=='#/flashcards'
  pg.click('[data-v=save]');pg.wait_for_timeout(200);B['save_and_exit_navigates']=pg.evaluate("location.hash")=='#/dictionary'
  pg.evaluate("location.hash='#/flashcards'");pg.wait_for_timeout(100);B['resume_position_card2']='Thẻ 2 / 10' in pg.inner_text('#main')
  B['flashcard_total_10']='/ 10' in pg.inner_text('#main')
  c.close();c,pg=new(1366,768)
  pg.evaluate("location.hash='#/mocktest'");pg.wait_for_timeout(100);pg.click('[data-act=ans][data-arg="0"]')
  B['mock_no_answers_before_confirm']=pg.locator('.opt.ok').count()==0 and 'Đáp án đúng' not in pg.inner_text('#main')
  pg.click('[data-act=msubmit]');B['mock_summary_hides_answers']='Đáp án đúng' not in pg.inner_text('#main') and 'Xác nhận' in pg.inner_text('#main')
  pg.click('[data-act=mconfirm]');pg.wait_for_selector('dialog[open]');B['mock_confirm_dialog']=True;pg.click('dialog [data-v=ok]');pg.wait_for_timeout(150);B['mock_reveals_after_confirm']=pg.locator('.opt.ok').count()==1
  pg.goto(U+'#/dictionary');pg.fill('[name=q]','zzzz');B['dict_empty_state']='Không tìm thấy' in pg.inner_text('#main');pg.fill('[name=q]','sched');B['dict_results']=pg.locator('#res .item').count()==2
  pg.evaluate("location.hash='#/settings'");pg.click('[data-act=sw][data-arg=buddy]');B['buddy_hidden']=pg.locator('.fab').is_hidden();pg.reload();pg.wait_for_selector('#main h1');B['buddy_disabled_persists_reload']=pg.locator('.fab').is_hidden()
  pg.goto(U+'#/reading');pg.wait_for_timeout(100);B['reading_no_overflow_long_url']=pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
  pg.keyboard.press('Tab');B['focus_visible_ring']=pg.evaluate("getComputedStyle(document.activeElement).outlineStyle!='none'")
  c.close()
  c,pg=new(390,844,reduced_motion='reduce',has_touch=True)
  B['reduced_motion_transitions_off']=pg.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-std'))<1")
  c.close()
  c,pg=new(844,390,has_touch=True)  # landscape: simulate keyboard shrinking visual viewport via CSS var
  pg.click('.fab');pg.evaluate("document.documentElement.style.setProperty('--vvh','200px')");pg.wait_for_timeout(100)
  B['landscape_chat_fits_when_viewport_shrinks']=pg.evaluate("(()=>{const c=document.querySelector('.chat').getBoundingClientRect(),f=document.querySelector('.chat form').getBoundingClientRect();return c.top>=0&&f.bottom<=c.bottom+.5&&c.height<=216})()")
  c.close()
  b.close()
R['behaviours']=B;json.dump(R,open('qa/report.json','w'),ensure_ascii=False,indent=1);srv.terminate()
for k,v in R.items():
  if k=='behaviours':continue
  bad=v['issues']+([] if v['layout_ok'] else['layout'])+[x for x in('chat_close_ok','chat_esc_ok','mini_ok','chat_reply','pad_bottom','error_toast_survives_3s') if not v[x]]+([] if v['chat']['inVp'] and v['chat']['close'] and v['chat']['form'] and not v['chat']['navOverlap'] else['chat geometry %s'%v['chat']])+([] if not v['toast']['fab'] and not v['toast']['nav'] and v['toast']['stack'] and v['toast']['vp'] else['toast %s'%v['toast']])
  print(k,v['profile'],'PASS' if not bad else 'FAIL',bad[:6],v['console_errors'])
print(B)
