// IndexedDB personal-data store. DB toeic-vocabulary-phase1, store workspace, v2 (preserves all v1 stores/data).
export const IDB_NAME='toeic-vocabulary-phase1',IDB_STORE='workspace',IDB_VERSION=2;
const DB=IDB_NAME,SN=IDB_STORE,VER=IDB_VERSION;
const BAD_KEYS=new Set(['__proto__','constructor','prototype']);
export const SESSION_KEY='tw.sessions.v1';

let openP=null;
const versionChangeListeners=new Set();
export function onStoreVersionChange(fn){
  if(typeof fn!=='function')return ()=>{};
  versionChangeListeners.add(fn);
  return ()=>versionChangeListeners.delete(fn);
}
function notifyVersionChange(info){
  for(const fn of [...versionChangeListeners]){
    try{fn(info)}catch{}
  }
}
function makeStoreError(code, message, cause=null){
  const err=new Error(message);
  err.code=code;
  if(cause)err.cause=cause;
  return err;
}

function open(){
  if(typeof indexedDB==='undefined')return Promise.reject(makeStoreError('IDB_UNAVAILABLE','Trình duyệt không hỗ trợ IndexedDB.'));
  if(openP)return openP;
  openP=new Promise((res,rej)=>{
    let settled=false;
    const rq=indexedDB.open(DB,VER);
    rq.onupgradeneeded=()=>{
      const db=rq.result;
      // v1 -> v2 preserves all existing object stores and records intact.
      if(!db.objectStoreNames.contains(SN))db.createObjectStore(SN);
    };
    rq.onsuccess=()=>{
      settled=true;
      const db=rq.result;
      db.onversionchange=ev=>{
        openP=null;
        try{db.close()}catch{}
        notifyVersionChange({type:'versionchange',oldVersion:ev?.oldVersion??VER,newVersion:ev?.newVersion??null});
      };
      db.onclose=()=>{openP=null};
      res(db);
    };
    rq.onblocked=()=>{
      if(!settled){
        settled=true;
        openP=null;
        const err=makeStoreError('IDB_BLOCKED','IndexedDB bị chặn bởi một tab khác. Hãy đóng bớt tab cũ rồi tải lại.');
        notifyVersionChange({type:'blocked',error:err});
        rej(err);
      }
    };
    rq.onerror=()=>{
      if(!settled){
        settled=true;
        openP=null;
        const rawErr=rq.error;
        if(rawErr?.name==='VersionError'){
          const err=makeStoreError('IDB_VERSION_ERROR','Tab này đang chạy phiên bản cơ sở dữ liệu cũ. Hãy tải lại trang để đồng bộ.',rawErr);
          notifyVersionChange({type:'versionerror',error:err});
          rej(err);
          return;
        }
        rej(rawErr||makeStoreError('IDB_OPEN_FAILED','Không thể mở IndexedDB.'));
      }
    };
  }).catch(e=>{openP=null;throw e});
  return openP;
}

async function tx(mode,fn){
  const db=await open();
  let t,s;
  try{
    t=db.transaction(SN,mode);
    s=t.objectStore(SN);
  }catch(e){
    openP=null;
    throw e;
  }
  return new Promise((res,rej)=>{
    let settled=false,out,syncErr=null;
    const fail=e=>{if(!settled){settled=true;rej(e||new Error('IndexedDB transaction failed'))}};
    t.oncomplete=()=>{if(!settled){settled=true;res(out?.result!==undefined?out.result:out?.value)}};
    t.onerror=()=>fail(syncErr||t.error);
    t.onabort=()=>fail(syncErr||t.error||new Error('IndexedDB transaction aborted'));
    try{
      out=fn(s);
    }catch(e){
      syncErr=e;
      try{t.abort()}catch{}
      fail(e);
    }
  });
}

export const idb={
  get:k=>tx('readonly',s=>s.get(k)),
  set:(k,v)=>tx('readwrite',s=>s.put(v,k)),
  del:k=>tx('readwrite',s=>s.delete(k)),
  keys:()=>tx('readonly',s=>s.getAllKeys()),
  all:()=>tx('readonly',s=>s.getAll()),
};

export async function exportAllStore(){
  const db=await open();
  const t=db.transaction(SN,'readonly');
  const s=t.objectStore(SN);
  return new Promise((res,rej)=>{
    let keys=[],vals=[];
    const kr=s.getAllKeys();
    const vr=s.getAll();
    kr.onsuccess=()=>{keys=kr.result||[]};
    vr.onsuccess=()=>{vals=vr.result||[]};
    t.oncomplete=()=>{
      const out={};
      for(let i=0;i<keys.length;i++){
        const k=keys[i];
        if(typeof k==='string'&&k.length>0&&!BAD_KEYS.has(k))out[k]=vals[i];
      }
      res(out);
    };
    t.onerror=()=>rej(t.error||new Error('IndexedDB export failed'));
    t.onabort=()=>rej(t.error||new Error('IndexedDB export aborted'));
  });
}

export async function restoreAllStore(entries, opts={}){
  if(!entries||typeof entries!=='object'||Array.isArray(entries))throw new Error('Dữ liệu store không hợp lệ');
  const pairs=Object.entries(entries).filter(([k])=>typeof k==='string'&&k.length>0&&!BAD_KEYS.has(k));
  const replace=!!opts.replace;
  if(!pairs.length&&!replace)return 0;
  await tx('readwrite',s=>{
    if(replace)s.clear();
    for(const [k,v] of pairs){s.put(v,k)}
  });
  return pairs.length;
}

export async function loadSessionsStrict(){
  const val=await idb.get(SESSION_KEY);
  return (val&&typeof val==='object'&&!Array.isArray(val))?val:{};
}

export async function loadSessions(){
  try{return await loadSessionsStrict()}catch{return {}}
}

export async function saveSessionsCas(snap, expectedSeq=null){
  const db=await open();
  let t,s;
  try{
    t=db.transaction(SN,'readwrite');
    s=t.objectStore(SN);
  }catch(e){
    openP=null;
    throw e;
  }
  return new Promise((res,rej)=>{
    let settled=false,abortErr=null;
    const fail=e=>{if(!settled){settled=true;rej(e||new Error('IndexedDB transaction failed'))}};
    t.oncomplete=()=>{if(!settled){settled=true;res({ok:true,seq:Number(snap?._meta?.seq)||0})}};
    t.onerror=()=>fail(abortErr||t.error);
    t.onabort=()=>fail(abortErr||t.error||new Error('IndexedDB transaction aborted'));
    try{
      const rq=s.get(SESSION_KEY);
      rq.onsuccess=()=>{
        try{
          const cur=rq.result;
          const curSeq=(cur&&typeof cur==='object'&&!Array.isArray(cur)&&Number.isFinite(Number(cur._meta?.seq)))?Number(cur._meta.seq):0;
          if(expectedSeq!==null&&curSeq>expectedSeq){
            const err=makeStoreError('SESSION_CONFLICT',`Xung đột phiên lưu trữ (IndexedDB seq=${curSeq} > expected=${expectedSeq}). Hãy tải lại trang để đồng bộ.`);
            err.currentSeq=curSeq;
            err.expectedSeq=expectedSeq;
            err.currentData=cur;
            abortErr=err;
            try{t.abort()}catch{}
            return;
          }
          s.put(snap,SESSION_KEY);
        }catch(innerErr){
          abortErr=innerErr;
          try{t.abort()}catch{}
          fail(innerErr);
        }
      };
      rq.onerror=()=>{
        abortErr=rq.error;
        try{t.abort()}catch{}
        fail(rq.error);
      };
    }catch(e){
      abortErr=e;
      try{t.abort()}catch{}
      fail(e);
    }
  });
}

export async function saveSessions(s){
  await idb.set(SESSION_KEY,s);
}
