// Session persistence on IndexedDB: one object per workflow, state machine idle/active/paused/saved/completed.
import {loadSessions,saveSessions} from '../data/store.js';
export const states={IDLE:'idle',ACTIVE:'active',PAUSED:'paused',SAVED:'saved',COMPLETED:'completed'};
const MIRROR_KEY='tw.sessions.mirror.v1',PENDING_KEY='tw.sessions.pending.v1';
let cache=null,seq=0,writing=Promise.resolve(),lastMirrorError='';
function readLS(k){try{return typeof localStorage!=='undefined'?localStorage.getItem(k):null}catch{return null}}
function writeLS(k,v){try{if(typeof localStorage!=='undefined')localStorage.setItem(k,v);return true}catch(e){lastMirrorError=String(e?.name||e?.message||'localStorage_write_failed');console.warn('session mirror write failed',k,e);return false}}
function delLS(k){try{if(typeof localStorage!=='undefined')localStorage.removeItem(k)}catch{}}
export function getLastSessionError(){return lastMirrorError}
function syncMirror(){
  const ok=writeLS(MIRROR_KEY,JSON.stringify(cache||{}));
  if(ok){lastMirrorError='';writeLS(PENDING_KEY,'1')}
}
function queueWrite(){
  const mySeq=++seq;
  const snap=JSON.parse(JSON.stringify(cache||{}));
  writing=writing.then(()=>saveSessions(snap)).then(()=>{
    if(mySeq===seq)delLS(PENDING_KEY);
  }).catch(e=>console.warn('session save failed',e));
  return writing;
}
export function clearSessionMirror(){delLS(PENDING_KEY);delLS(MIRROR_KEY)}
export async function initSessions(){
  const idbData=await loadSessions();
  if(readLS(PENDING_KEY)==='1'){
    const raw=readLS(MIRROR_KEY);
    if(raw){
      try{
        const m=JSON.parse(raw);
        if(m&&typeof m==='object'&&!Array.isArray(m)){
          cache=m;
          queueWrite();
          return cache;
        }
      }catch{}
    }
  }
  cache=idbData;
  return cache;
}
export function getSessions(){return cache||{}}
export function getSession(k){return cache?.[k]||null}
export function setSession(k,v){cache=cache||{};cache[k]=v;syncMirror();queueWrite()}
export function clearSession(k){if(cache)delete cache[k];syncMirror();queueWrite()}
export async function flushSessions(){
  const mySeq=++seq;
  const snap=JSON.parse(JSON.stringify(cache||{}));
  await (writing=writing.then(()=>saveSessions(snap)));
  if(mySeq===seq)delLS(PENDING_KEY);
}
if(typeof addEventListener==='function'){
  addEventListener('pagehide',()=>{if(readLS(PENDING_KEY)==='1')flushSessions().catch(()=>{})});
}
