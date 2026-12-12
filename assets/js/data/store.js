// IndexedDB personal-data store. Legacy contract: DB toeic-vocabulary-phase1, store workspace, v1.
const DB='toeic-vocabulary-phase1', SN='workspace', VER=1;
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
  return new Promise((res,rej)=>{const out=fn(s);t.oncomplete=()=>res(out?.result!==undefined?out.result:out?.value);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});
}
export const idb={
  get:k=>tx('readonly',s=>s.get(k)),
  set:(k,v)=>tx('readwrite',s=>s.put(v,k)),
  del:k=>tx('readwrite',s=>s.delete(k)),
  keys:()=>tx('readonly',s=>s.getAllKeys()),
  all:()=>tx('readonly',s=>s.getAll()),
};
// One session-state object per workflow key; JSON-serializable, written atomically.
export const SESSION_KEY='tw.sessions.v1';
export async function loadSessions(){try{return await idb.get(SESSION_KEY)||{}}catch{return {}}}
export async function saveSessions(s){try{await idb.set(SESSION_KEY,s)}catch(e){console.warn('session save failed',e)}}
