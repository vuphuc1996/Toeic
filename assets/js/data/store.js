// IndexedDB personal-data store. Legacy contract: DB toeic-vocabulary-phase1, store workspace, v1.
const DB='toeic-vocabulary-phase1', SN='workspace', VER=1;
const BAD_KEYS=new Set(['__proto__','constructor','prototype']);
let openP=null;
function open(){
  if(openP)return openP;
  openP=new Promise((res,rej)=>{
    const rq=indexedDB.open(DB,VER);
    rq.onupgradeneeded=()=>{const db=rq.result;if(!db.objectStoreNames.contains(SN))db.createObjectStore(SN)};
    rq.onsuccess=()=>{rq.result.onversionchange=()=>rq.result.close();res(rq.result)};
    rq.onerror=()=>rej(rq.error);
  }).catch(e=>{openP=null;throw e});
  return openP;
}
async function tx(mode,fn){
  const db=await open(),t=db.transaction(SN,mode),s=t.objectStore(SN);
  return new Promise((res,rej)=>{
    let settled=false,out,syncErr=null;
    const fail=e=>{if(!settled){settled=true;rej(e||new Error('IndexedDB transaction failed'))}};
    t.oncomplete=()=>{if(!settled){settled=true;res(out?.result!==undefined?out.result:out?.value)}};
    t.onerror=()=>fail(t.error);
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
  const keys=(await idb.keys())||[];
  const out={};
  for(const k of keys){out[k]=await idb.get(k)}
  return out;
}
export async function restoreAllStore(entries){
  if(!entries||typeof entries!=='object'||Array.isArray(entries))throw new Error('Dữ liệu store không hợp lệ');
  const pairs=Object.entries(entries).filter(([k])=>typeof k==='string'&&k.length>0&&!BAD_KEYS.has(k));
  if(!pairs.length)return 0;
  await tx('readwrite',s=>{
    for(const [k,v] of pairs){s.put(v,k)}
  });
  return pairs.length;
}
// One session-state object per workflow key; JSON-serializable, written atomically.
export const SESSION_KEY='tw.sessions.v1';
export async function loadSessions(){try{return await idb.get(SESSION_KEY)||{}}catch{return {}}}
export async function saveSessions(s){await idb.set(SESSION_KEY,s)}
