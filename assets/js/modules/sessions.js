// Session persistence on IndexedDB: authoritative IDB CAS + monotonic LS crash-recovery mirror + multi-tab invalidation.
import {loadSessionsStrict,saveSessionsCas,onStoreVersionChange} from '../data/store.js';

export const states={IDLE:'idle',ACTIVE:'active',PAUSED:'paused',SAVED:'saved',COMPLETED:'completed'};
const MIRROR_KEY='tw.sessions.mirror.v1',PENDING_KEY='tw.sessions.pending.v1',CONFLICT_BACKUP_KEY='tw.sessions.conflict_backup.v1';
const SCHEMA_VER=2;
const BC_NAME='tw-sessions-sync-v1';
const WRITER_ID='tab-'+Math.random().toString(36).slice(2,10)+'-'+Date.now().toString(36);

let cache=null;
let seq=0;
let committedSeq=0;
let queuedSeq=0;
let writing=Promise.resolve();
let lastMirrorError='';
let lastIdbError='';
let conflictState=null;
let channel=null;
let listenersBound=false;
const conflictListeners=new Set();

function readLS(k){try{return typeof localStorage!=='undefined'?localStorage.getItem(k):null}catch{return null}}
function writeLS(k,v){
  try{
    if(typeof localStorage!=='undefined')localStorage.setItem(k,v);
    return true;
  }catch(e){
    lastMirrorError=String(e?.name||e?.message||'localStorage_write_failed');
    console.warn('session mirror write failed',k,e);
    return false;
  }
}
function delLS(k){try{if(typeof localStorage!=='undefined')localStorage.removeItem(k)}catch{}}
function isPlainObj(v){return Boolean(v&&typeof v==='object'&&!Array.isArray(v))}
function cloneJson(v){return JSON.parse(JSON.stringify(v??{}))}
function metaSeqOf(obj){
  const n=Number(obj?._meta?.seq);
  return (Number.isInteger(n)&&n>=0)?n:0;
}
function metaBaseSeqOf(obj){
  if(!isPlainObj(obj?._meta)||!Object.prototype.hasOwnProperty.call(obj._meta,'baseSeq'))return null;
  const n=Number(obj._meta.baseSeq);
  return (Number.isInteger(n)&&n>=0)?n:null;
}
function isPopulatedSessionObj(obj){
  return isPlainObj(obj)&&Object.keys(obj).some(k=>k!=='_meta');
}
function stampSessionMeta(obj, nextSeq, baseSeq){
  const out=isPlainObj(obj)?cloneJson(obj):{};
  out._meta={
    seq:nextSeq,
    baseSeq,
    writerId:WRITER_ID,
    updatedAt:Date.now(),
    schemaVer:SCHEMA_VER
  };
  return out;
}

export function getLastSessionError(){return lastIdbError||lastMirrorError}
export function getSessionPersistenceStatus(){
  return {
    writerId:WRITER_ID,
    seq,
    committedSeq,
    mirrorError:lastMirrorError,
    idbError:lastIdbError,
    conflict:conflictState?{...conflictState}:null,
    pending:readLS(PENDING_KEY)==='1'
  };
}
export function onSessionConflict(fn){
  if(typeof fn!=='function')return ()=>{};
  conflictListeners.add(fn);
  return ()=>conflictListeners.delete(fn);
}
function notifyConflict(info){
  conflictState=info;
  for(const fn of [...conflictListeners]){
    try{fn(info)}catch{}
  }
}
function makeConflictError(info){
  const err=new Error(info?.message||'Phát hiện xung đột phiên làm việc giữa các tab hoặc bộ nhớ đệm.');
  err.code=info?.code||'SESSION_CONFLICT';
  err.info=info;
  return err;
}
function broadcastEvent(msg){
  try{
    if(channel)channel.postMessage({...msg,writerId:WRITER_ID});
  }catch{}
}

function bindMultiTabListeners(){
  if(listenersBound)return;
  listenersBound=true;
  onStoreVersionChange(ev=>{
    notifyConflict({
      code:ev.type==='versionerror'?'IDB_VERSION_ERROR':(ev.type==='blocked'?'IDB_BLOCKED':'IDB_VERSION_CHANGE'),
      source:'indexeddb',
      message:ev?.error?.message||'Phiên bản dữ liệu hoặc tab khác đã thay đổi. Hãy tải lại trang để đồng bộ an toàn.',
      at:Date.now()
    });
  });
  if(typeof BroadcastChannel==='function'){
    try{
      channel=new BroadcastChannel(BC_NAME);
      channel.onmessage=ev=>{
        const msg=ev?.data;
        if(!msg||msg.writerId===WRITER_ID)return;
        if(msg.type==='session-committed'&&Number.isFinite(Number(msg.seq))&&Number(msg.seq)>committedSeq){
          notifyConflict({
            code:'CROSS_TAB_UPDATE',
            source:'broadcast_channel',
            externalSeq:Number(msg.seq),
            localCommittedSeq:committedSeq,
            message:'Một tab khác vừa cập nhật phiên học. Hãy tải lại trang để tránh ghi đè dữ liệu.',
            at:Date.now()
          });
        }
      };
    }catch{}
  }
  if(typeof addEventListener==='function'){
    addEventListener('storage',ev=>{
      if(!ev||ev.key!==MIRROR_KEY||!ev.newValue)return;
      try{
        const parsed=JSON.parse(ev.newValue);
        const extSeq=metaSeqOf(parsed);
        const extWriter=parsed?._meta?.writerId;
        if(extWriter&&extWriter!==WRITER_ID&&extSeq>committedSeq){
          notifyConflict({
            code:'CROSS_TAB_UPDATE',
            source:'storage_event',
            externalSeq:extSeq,
            localCommittedSeq:committedSeq,
            message:'Một tab khác vừa cập nhật bộ nhớ phiên. Hãy tải lại trang để đồng bộ.',
            at:Date.now()
          });
        }
      }catch{}
    });
    addEventListener('pagehide',()=>{
      if(readLS(PENDING_KEY)==='1'&&!conflictState){
        flushSessions().catch(()=>{});
      }
    });
  }
}

function syncMirror(targetCache, pendingVal=true){
  const ok=writeLS(MIRROR_KEY,JSON.stringify(targetCache||{}));
  if(ok){
    lastMirrorError='';
    if(pendingVal){
      if(!writeLS(PENDING_KEY,'1')){
        lastMirrorError='localStorage_pending_write_failed';
      }
    }
    return true;
  }
  // Do NOT update PENDING_KEY or pretend older mirror holds the newer sequence.
  // Any older mirror retains its own lower _meta.seq so revision comparison rejects stale recovery.
  return false;
}

function repairMirrorFromAuthoritative(authData){
  try{
    const ok=writeLS(MIRROR_KEY,JSON.stringify(authData||{}));
    if(ok){
      lastMirrorError='';
      delLS(PENDING_KEY);
    }
    return ok;
  }catch{
    return false;
  }
}

function stashBackupMirror(rawText, reason){
  if(!rawText)return;
  try{
    if(!readLS(CONFLICT_BACKUP_KEY)){
      writeLS(CONFLICT_BACKUP_KEY,JSON.stringify({at:Date.now(),reason,raw:rawText.slice(0,200000)}));
    }
  }catch{}
}

function hasBlockingConflict(){
  return Boolean(conflictState&&(conflictState.code==='SESSION_CONFLICT'||conflictState.code==='CROSS_TAB_UPDATE'||conflictState.code==='IDB_VERSION_ERROR'));
}

function queueWrite(){
  if(hasBlockingConflict()){
    const err=makeConflictError(conflictState);
    lastIdbError=err.message;
    writing=writing.then(()=>{throw err});
    writing.catch(()=>{});
    return writing;
  }
  const mySeq=++seq;
  const expectedSeq=Math.max(committedSeq,queuedSeq);
  queuedSeq=mySeq;
  cache=stampSessionMeta(cache,mySeq,committedSeq);
  syncMirror(cache,true);
  const snap=cloneJson(cache);
  writing=writing.catch(()=>{}).then(async()=>{
    if(hasBlockingConflict())throw makeConflictError(conflictState);
    await saveSessionsCas(snap,expectedSeq);
    committedSeq=Math.max(committedSeq,mySeq);
    lastIdbError='';
    if(mySeq===seq)delLS(PENDING_KEY);
    broadcastEvent({type:'session-committed',seq:committedSeq});
    return {ok:true,seq:committedSeq};
  }).catch(e=>{
    queuedSeq=committedSeq;
    lastIdbError=String(e?.message||e||'session_save_failed');
    if(e?.code==='SESSION_CONFLICT'||e?.code==='IDB_VERSION_ERROR'){
      notifyConflict({
        code:e.code,
        source:'indexeddb_cas',
        externalSeq:e.currentSeq??null,
        localCommittedSeq:expectedSeq,
        message:e.message,
        at:Date.now()
      });
    }
    console.warn('session save failed',e);
    throw e;
  });
  return writing;
}

export function clearSessionMirror(){delLS(PENDING_KEY);delLS(MIRROR_KEY)}

export function resetSessionRuntimeConflicts(){
  conflictState=null;
  lastIdbError='';
  lastMirrorError='';
}

export async function initSessions(){
  bindMultiTabListeners();
  resetSessionRuntimeConflicts();
  let idbData={};
  let idbReadFailed=false;
  try{
    idbData=await loadSessionsStrict();
  }catch(e){
    idbReadFailed=true;
    lastIdbError=String(e?.message||e||'idb_read_failed');
    if(e?.code==='IDB_VERSION_ERROR'||e?.code==='IDB_BLOCKED'){
      notifyConflict({code:e.code,source:'indexeddb_open',message:e.message,at:Date.now()});
    }
  }

  const idbPopulated=isPopulatedSessionObj(idbData);
  const idbSeq=metaSeqOf(idbData);
  const hasPending=readLS(PENDING_KEY)==='1';

  if(hasPending){
    const raw=readLS(MIRROR_KEY);
    let parsed=null;
    if(raw){
      try{
        const candidate=JSON.parse(raw);
        if(isPlainObj(candidate))parsed=candidate;
      }catch{}
    }

    if(!parsed){
      // Malformed mirror must never overwrite IDB. Preserve it and recover authoritative IDB.
      if(raw)stashBackupMirror(raw,'malformed_pending_mirror');
      if(!idbReadFailed){
        cache=isPlainObj(idbData)?cloneJson(idbData):{};
        committedSeq=idbSeq;
        queuedSeq=idbSeq;
        seq=idbSeq;
        repairMirrorFromAuthoritative(cache);
        return cache;
      }
    }else{
      const hasMirrorMeta=isPlainObj(parsed._meta)&&Number.isInteger(Number(parsed._meta.seq))&&Number(parsed._meta.seq)>=1;
      const mSeq=metaSeqOf(parsed);
      const mBase=metaBaseSeqOf(parsed);

      if(!hasMirrorMeta){
        if(idbPopulated){
          // Metadata-free legacy mirror MUST NOT overwrite a populated authoritative IDB record.
          stashBackupMirror(raw,'legacy_mirror_over_populated_idb');
          cache=cloneJson(idbData);
          committedSeq=idbSeq;
          queuedSeq=idbSeq;
          seq=idbSeq;
          repairMirrorFromAuthoritative(cache);
          return cache;
        }
        // Empty IDB (or legacy unmigrated environment): allow initial bootstrap from valid mirror.
        const mySeq=1;
        committedSeq=0;
        queuedSeq=mySeq;
        seq=mySeq;
        cache=stampSessionMeta(parsed,mySeq,0);
        syncMirror(cache,true);
        writing=writing.catch(()=>{}).then(async()=>{
          await saveSessionsCas(cloneJson(cache),0);
          committedSeq=mySeq;
          if(mySeq===seq)delLS(PENDING_KEY);
        }).catch(e=>{
          queuedSeq=committedSeq;
          lastIdbError=String(e?.message||e||'session_bootstrap_failed');
          console.warn('session bootstrap save failed',e);
        });
        return cache;
      }

      // Mirror has explicit metadata: recover ONLY if mSeq > idbSeq and either its baseSeq matches IDB
      // or the same tab's monotonic write queue already committed an earlier in-flight seq (mBase < idbSeq).
      const sameWriter=Boolean(parsed._meta?.writerId&&idbData?._meta?.writerId&&parsed._meta.writerId===idbData._meta.writerId);
      const baseMatches=(!idbPopulated&&idbSeq===0)||(mBase===null?idbSeq===0:(mBase===idbSeq||(sameWriter&&mBase<idbSeq)));
      const canRecover=(!idbReadFailed)&&(baseMatches&&mSeq>idbSeq||(!idbPopulated&&idbSeq===0));
      if(canRecover){
        cache=cloneJson(parsed);
        committedSeq=idbSeq;
        queuedSeq=idbSeq;
        seq=Math.max(idbSeq,mSeq-1);
        queueWrite().catch(()=>{});
        return cache;
      }

      // IDB is equal or newer, or mirror baseSeq diverged: IDB wins; repair mirror.
      if(!idbReadFailed){
        stashBackupMirror(raw,'stale_or_diverged_mirror');
        cache=cloneJson(idbData);
        committedSeq=idbSeq;
        queuedSeq=idbSeq;
        seq=idbSeq;
        repairMirrorFromAuthoritative(cache);
        return cache;
      }
    }
  }

  cache=isPlainObj(idbData)?cloneJson(idbData):{};
  committedSeq=idbSeq;
  queuedSeq=idbSeq;
  seq=idbSeq;
  return cache;
}

export function getSessions(){return cache||{}}
export function getSession(k){return cache?.[k]||null}

export function setSession(k,v){
  cache=cache||{};
  cache[k]=v;
  const p=queueWrite();
  p.catch(()=>{});
  return p;
}

export function clearSession(k){
  if(cache)delete cache[k];
  const p=queueWrite();
  p.catch(()=>{});
  return p;
}

export function restoreSessionMemory(k, val){
  cache=cache||{};
  if(val===undefined||val===null)delete cache[k];
  else cache[k]=cloneJson(val);
  if(!conflictState){
    syncMirror(cache,readLS(PENDING_KEY)==='1');
  }
}

export async function flushSessions(){
  if(hasBlockingConflict()){
    throw makeConflictError(conflictState);
  }
  const mySeq=++seq;
  const expectedSeq=Math.max(committedSeq,queuedSeq);
  queuedSeq=mySeq;
  cache=stampSessionMeta(cache,mySeq,committedSeq);
  syncMirror(cache,true);
  const snap=cloneJson(cache);
  writing=writing.catch(()=>{}).then(async()=>{
    if(hasBlockingConflict())throw makeConflictError(conflictState);
    await saveSessionsCas(snap,expectedSeq);
    committedSeq=Math.max(committedSeq,mySeq);
    lastIdbError='';
    if(mySeq===seq)delLS(PENDING_KEY);
    broadcastEvent({type:'session-committed',seq:committedSeq});
    return {ok:true,seq:committedSeq};
  }).catch(e=>{
    queuedSeq=committedSeq;
    lastIdbError=String(e?.message||e||'session_flush_failed');
    if(e?.code==='SESSION_CONFLICT'||e?.code==='IDB_VERSION_ERROR'){
      notifyConflict({
        code:e.code,
        source:'indexeddb_cas',
        externalSeq:e.currentSeq??null,
        localCommittedSeq:expectedSeq,
        message:e.message,
        at:Date.now()
      });
    }
    throw e;
  });
  await writing;
  return {ok:true,seq:committedSeq};
}
