// Global loading & interaction lock coordinator (in-memory only, never persisted to sessionStorage/IDB).
// Supports same-key deduplication, independent multi-key tracking, monotonic stale-response tokens,
// two-tier UI (blocking workspace overlay + non-blocking inline control busy state), and guaranteed try/finally cleanup.

const activeTasks=new Map();
const activeByKey=new Map();
const channelTokens=new Map();
const listeners=new Set();
let seq=0;
let overlayEl=null;

function ensureOverlay(){
  if(typeof document==='undefined')return null;
  if(overlayEl&&overlayEl.isConnected)return overlayEl;
  const host=document.querySelector('.main')||document.body;
  if(!host)return null;
  const existing=document.getElementById('global-loading-overlay');
  if(existing){overlayEl=existing;return overlayEl}
  const el=document.createElement('div');
  el.id='global-loading-overlay';
  el.className='gl-overlay';
  el.hidden=true;
  el.setAttribute('role','status');
  el.setAttribute('aria-live','polite');
  el.setAttribute('aria-atomic','true');
  el.innerHTML=`<div class="gl-card" tabindex="-1"><span class="gl-spinner" aria-hidden="true"></span><div class="gl-text"><b class="gl-msg">Đang xử lý…</b><small class="gl-detail mut" hidden></small></div></div>`;
  host.appendChild(el);
  overlayEl=el;
  return overlayEl;
}

function resolveLockTargets(opts={}){
  if(typeof document==='undefined')return [];
  const set=new Set();
  if(opts.targetEl&&opts.targetEl.nodeType===1)set.add(opts.targetEl);
  if(opts.lockSelector){
    try{
      document.querySelectorAll(opts.lockSelector).forEach(el=>set.add(el));
    }catch{}
  }
  return [...set];
}

const elementLockStates=new WeakMap();

export function getElementLockCount(el){
  return el?elementLockStates.get(el)?.count||0:0;
}

export function lockControl(el){
  if(!el||el.nodeType!==1||!el.isConnected)return ()=>{};
  let state=elementLockStates.get(el);
  if(!state){
    const hasDisabledProp='disabled'in el&&el.tagName!=='A';
    state={
      count:0,
      hadAriaDisabled:el.hasAttribute('aria-disabled'),
      prevAriaDisabled:el.getAttribute('aria-disabled'),
      hadAriaBusy:el.hasAttribute('aria-busy'),
      prevAriaBusy:el.getAttribute('aria-busy'),
      hadBusyClass:el.classList.contains('busy'),
      prevMinWidth:el.style.minWidth,
      hasDisabledProp,
      prevDisabled:hasDisabledProp?!!el.disabled:false
    };
    const rect=el.getBoundingClientRect?.();
    if(rect&&rect.width>0&&!el.style.minWidth){
      el.style.minWidth=Math.ceil(rect.width)+'px';
    }
    elementLockStates.set(el,state);
  }
  state.count+=1;
  el.classList.add('busy');
  el.setAttribute('aria-disabled','true');
  el.setAttribute('aria-busy','true');
  if(state.hasDisabledProp)el.disabled=true;

  let released=false;
  return ()=>{
    if(released)return;
    released=true;
    const cur=elementLockStates.get(el);
    if(!cur)return;
    cur.count=Math.max(0,cur.count-1);
    if(cur.count>0)return;
    elementLockStates.delete(el);
    try{
      if(!cur.hadBusyClass)el.classList.remove('busy');
      else el.classList.add('busy');
      if(!cur.hadAriaDisabled)el.removeAttribute('aria-disabled');
      else el.setAttribute('aria-disabled',cur.prevAriaDisabled);
      if(!cur.hadAriaBusy)el.removeAttribute('aria-busy');
      else el.setAttribute('aria-busy',cur.prevAriaBusy);
      if(cur.hasDisabledProp)el.disabled=cur.prevDisabled;
      el.style.minWidth=cur.prevMinWidth;
    }catch{}
  };
}

function syncUI(){
  if(typeof document==='undefined')return;
  const tasks=[...activeTasks.values()];
  const blocking=tasks.filter(t=>t.block!==false);
  const main=document.getElementById('main');
  const ov=ensureOverlay();

  if(blocking.length>0){
    const latest=blocking[blocking.length-1];
    document.documentElement.classList.add('is-loading-blocking');
    if(main){
      main.setAttribute('aria-busy','true');
      main.setAttribute('inert','');
    }
    if(ov){
      const msgEl=ov.querySelector('.gl-msg');
      const detEl=ov.querySelector('.gl-detail');
      if(msgEl)msgEl.textContent=latest.message||'Đang xử lý…';
      if(detEl){
        const extra=blocking.length>1?` (${blocking.length} tác vụ đang chạy)`:'';
        const txt=(latest.detail||'')+extra;
        detEl.textContent=txt;
        detEl.hidden=!txt;
      }
      ov.hidden=false;
    }
  }else{
    document.documentElement.classList.remove('is-loading-blocking');
    if(main){
      main.removeAttribute('aria-busy');
      main.removeAttribute('inert');
    }
    if(ov){
      ov.hidden=true;
    }
  }

  const snap=getLoadingState();
  listeners.forEach(fn=>{try{fn(snap)}catch{}});
}

export function nextToken(channel='default'){
  const k=String(channel||'default');
  const n=(channelTokens.get(k)||0)+1;
  channelTokens.set(k,n);
  return n;
}

export function currentToken(channel='default'){
  return channelTokens.get(String(channel||'default'))||0;
}

export function isLatestToken(channel='default', token){
  return token===currentToken(channel);
}

export function isLoadingKey(key){
  return activeByKey.has(String(key||''));
}

export function hasBlockingLoading(){
  for(const t of activeTasks.values()){
    if(t.block!==false)return true;
  }
  return false;
}

export function getLoadingState(){
  const tasks=[...activeTasks.values()];
  const blocking=tasks.filter(t=>t.block!==false);
  const latest=blocking[blocking.length-1]||tasks[tasks.length-1]||null;
  return {
    activeCount:tasks.length,
    blockingCount:blocking.length,
    keys:tasks.map(t=>t.key),
    message:latest?.message||'',
    detail:latest?.detail||''
  };
}

export function subscribeLoading(fn){
  if(typeof fn!=='function')return ()=>{};
  listeners.add(fn);
  return ()=>listeners.delete(fn);
}

export function clearLoadingScope(scope){
  const s=String(scope||'');
  if(!s)return;
  for(const [id,task] of [...activeTasks.entries()]){
    if(task.scope===s){
      activeTasks.delete(id);
      if(activeByKey.get(task.key)?.taskId===id)activeByKey.delete(task.key);
      task.unlockers.forEach(u=>{try{u()}catch{}});
    }
  }
  syncUI();
}

export function withLoading(opts, fn){
  const cfg=typeof opts==='string'?{key:opts}:(opts&&typeof opts==='object'?opts:{});
  const callback=typeof fn==='function'?fn:(typeof cfg.fn==='function'?cfg.fn:async()=>undefined);
  const key=String(cfg.key||`task:${++seq}`);
  const dedup=cfg.dedup!==false;

  if(dedup&&activeByKey.has(key)){
    return activeByKey.get(key).promise;
  }

  const taskId=++seq;
  const block=cfg.block!==false;
  const scope=String(cfg.scope||'global');
  const message=String(cfg.message||'Đang xử lý…');
  const detail=String(cfg.detail||'');
  const unlockers=resolveLockTargets(cfg).map(lockControl);

  const task={
    id:taskId,
    key,
    scope,
    block,
    message,
    detail,
    startedAt:Date.now(),
    unlockers
  };
  activeTasks.set(taskId,task);
  syncUI();

  let prom;
  prom=(async()=>{
    try{
      return await callback();
    }finally{
      activeTasks.delete(taskId);
      const entry=activeByKey.get(key);
      if(entry&&entry.taskId===taskId)activeByKey.delete(key);
      unlockers.forEach(u=>{try{u()}catch{}});
      syncUI();
    }
  })();

  if(dedup){
    activeByKey.set(key,{taskId,promise:prom});
  }
  return prom;
}
