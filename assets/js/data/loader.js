// Static JSON loader: memory + durable CacheStorage ('toeic-workspace-data-v1') with manifest revision tracking, atomic write-after-parse, legacy sessionStorage cleanup, and offline fallback.
import {applyGrammarRuntimeOverrides} from '../modules/grammar-overrides.js';
const mem={},srcMeta={},inflight=new Map(),stalePaths=new Set(),CACHE_MAX=30*1024;
const DATA_CACHE_NAME='toeic-workspace-data-v1';
const REV_KEY='tw.revs'; // legacy sessionStorage key (kept in sync for compatibility)
const DURABLE_REV_KEY='tw.data.revs.v1'; // durable localStorage revision map paired with CacheStorage
const uncachedPaths=new Set();
let revMap=null,manifestRevalidated=false,lastQuotaError='',lastQuotaFlag=false;
const baseKey=p=>String(p||'').split('?')[0];
const hasCacheStorage=()=>typeof caches!=='undefined'&&typeof caches.open==='function';
function readStorageJson(store,key){
  try{
    if(!store)return null;
    const raw=store.getItem(key);
    if(!raw)return null;
    const j=JSON.parse(raw);
    return (j&&typeof j==='object'&&!Array.isArray(j))?j:null;
  }catch{return null}
}
function loadRevMap(){
  if(revMap)return revMap;
  const durable=typeof localStorage!=='undefined'?readStorageJson(localStorage,DURABLE_REV_KEY):null;
  const legacy=typeof sessionStorage!=='undefined'?readStorageJson(sessionStorage,REV_KEY):null;
  // Prefer durable localStorage map; merge legacy sessionStorage entries if present so tests/stale session overrides still trigger eviction.
  revMap={...(durable||{}),...(legacy||{})};
  return revMap;
}
function saveRevMap(next){
  revMap=next;
  try{if(typeof localStorage!=='undefined')localStorage.setItem(DURABLE_REV_KEY,JSON.stringify(next))}catch(e){
    if(e?.name==='QuotaExceededError')lastQuotaError=e.message||'QuotaExceededError';
  }
  try{if(typeof sessionStorage!=='undefined')sessionStorage.setItem(REV_KEY,JSON.stringify(next))}catch{}
}
function saveEntryRev(bk,sha1){
  if(typeof sha1!=='string'||!sha1)return;
  const cur=loadRevMap();
  if(cur[bk]===sha1)return;
  saveRevMap({...cur,[bk]:sha1});
}
function removeLegacySessionCache(rel){
  try{if(typeof sessionStorage!=='undefined')sessionStorage.removeItem('tw.cache:'+rel)}catch{}
}
function clearOrphanedLegacySessionCache(integ){
  try{
    if(typeof sessionStorage==='undefined')return;
    const hadSessionRevs=!!sessionStorage.getItem(REV_KEY);
    const hadDurableRevs=typeof localStorage!=='undefined'&&!!localStorage.getItem(DURABLE_REV_KEY);
    if(hadSessionRevs&&hadDurableRevs)return;
    const toRemove=[];
    for(let i=0;i<sessionStorage.length;i++){
      const k=sessionStorage.key(i);
      if(k&&k.startsWith('tw.cache:')){
        const rel=k.slice('tw.cache:'.length);
        // When neither revision map is present, legacy tw.cache:* entries cannot prove freshness; evict them safely.
        if(!hadSessionRevs&&!hadDurableRevs&&(!integ||rel in integ))toRemove.push(k);
        else if(integ&&rel in integ&&!hadSessionRevs&&!hadDurableRevs)toRemove.push(k);
      }
    }
    toRemove.forEach(k=>{try{sessionStorage.removeItem(k)}catch{}});
  }catch{}
}
function cacheUrlFor(bk){
  try{return new URL('./'+bk,location.href).href}catch{return bk}
}
async function readDurableCache(bk){
  if(!hasCacheStorage())return null;
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
    if(!res||!res.ok)return null;
    const text=await res.text();
    const json=JSON.parse(text);
    return (json!==null&&typeof json==='object')?json:null;
  }catch{return null}
}
async function deleteDurableCache(bk){
  if(!hasCacheStorage())return;
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    await cache.delete(cacheUrlFor(bk),{ignoreSearch:true});
  }catch{}
}
async function writeDurableCache(bk,rawText){
  if(typeof rawText!=='string'||!rawText)return false;
  if(!hasCacheStorage()){
    uncachedPaths.add(bk);
    lastQuotaError='Trình duyệt không hỗ trợ CacheStorage; dữ liệu vừa tải chỉ dùng tạm trong phiên hiện tại.';
    lastQuotaFlag=false;
    return false;
  }
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const res=new Response(rawText,{
      status:200,
      headers:{'Content-Type':'application/json; charset=utf-8','X-TW-Cached-At':String(Date.now())}
    });
    await cache.put(cacheUrlFor(bk),res);
    uncachedPaths.delete(bk);
    if(uncachedPaths.size===0){lastQuotaError='';lastQuotaFlag=false}
    return true;
  }catch(e){
    const msg=String(e?.message||e||'');
    uncachedPaths.add(bk);
    if(e?.name==='QuotaExceededError'||/quota/i.test(msg)){
      lastQuotaFlag=true;
      lastQuotaError='Bộ nhớ đệm thiết bị đã đầy (QuotaExceededError); dữ liệu vừa tải chỉ dùng được trong phiên hiện tại (RAM) và không khả dụng khi mở lại ngoại tuyến.';
      console.warn('data cache quota exceeded for',bk,e);
    }else{
      lastQuotaError='Không thể lưu dữ liệu vào bộ nhớ đệm (CacheStorage); dữ liệu vừa tải chỉ giữ tạm trong RAM.';
      console.warn('data cache write failed for',bk,e);
    }
    return false;
  }
}
// Compare manifest revision tokens (fast path) and evict stale memory, sessionStorage & CacheStorage entries.
// Note: this compares opaque revision tokens from manifest.integrity; for byte-level SHA-1 verification call verifyCachedEntrySha1(rel).
async function syncIntegrity(m){
  const integ=m&&typeof m.integrity==='object'?m.integrity:null;
  if(!integ)return;
  clearOrphanedLegacySessionCache(integ);
  const prev=loadRevMap();
  const next={...prev};
  const evictions=[];
  for(const [rel,sha1] of Object.entries(integ)){
    if(typeof sha1!=='string'||!sha1)continue;
    if(prev[rel]&&prev[rel]!==sha1){
      stalePaths.add(rel);
      for(const k of Object.keys(mem)){if(baseKey(k)===rel)delete mem[k]}
      removeLegacySessionCache(rel);
      evictions.push(deleteDurableCache(rel));
    }
    next[rel]=sha1;
  }
  saveRevMap(next);
  if(evictions.length)await Promise.allSettled(evictions);
}
function isValidPayloadFor(bk,json){
  if(!json||typeof json!=='object'||Array.isArray(json))return false;
  if(bk===DATA_PATHS.manifest){
    const hasTotal=typeof json.totalWords==='number'&&Number.isFinite(json.totalWords)&&json.totalWords>0;
    const hasLetters=!!(json.letters&&typeof json.letters==='object');
    const hasInteg=json.integrity!==null&&typeof json.integrity==='object'&&!Array.isArray(json.integrity);
    const validInteg=json.integrity===undefined||hasInteg;
    return hasTotal&&validInteg&&(hasInteg||hasLetters);
  }
  return true;
}
function cacheModeFor(path,fresh,revalidate){
  if(fresh)return 'no-store';
  const bk=baseKey(path);
  if(stalePaths.has(bk))return 'reload';
  if(revalidate)return 'no-cache';
  const curRev=loadRevMap()[bk];
  if(manifestRevalidated&&curRev)return 'default';
  return 'no-cache';
}
async function readFallback(bk,sk,allowSession,offline=false){
  if(mem[bk]){
    if(uncachedPaths.has(bk))srcMeta[bk]=offline?'memory_only':'network_uncached';
    else if(offline||!srcMeta[bk])srcMeta[bk]='cache';
    return mem[bk];
  }
  const durable=await readDurableCache(bk);
  if(durable&&isValidPayloadFor(bk,durable)){mem[bk]=durable;uncachedPaths.delete(bk);srcMeta[bk]='cache';return durable}
  if(allowSession){
    try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);if(isValidPayloadFor(bk,j)){mem[bk]=j;srcMeta[bk]='cache';return j}}}catch{}
  }
  return null;
}
async function cached(path,small,fresh=false,revalidate=false){
  const bk=baseKey(path);
  const sk='tw.cache:'+bk;
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const needNet=fresh||(!offline&&(revalidate||stalePaths.has(bk)));
  if(!needNet){
    const hit=await readFallback(bk,sk,small,offline);
    if(hit)return hit;
  }
  if(!fresh&&inflight.has(bk))return inflight.get(bk);
  const p=(async()=>{
    let r;
    try{
      if(offline){
        const hit=await readFallback(bk,sk,small,true);
        if(hit)return hit;
        throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+bk+') chưa được tải trước vào bộ nhớ đệm thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
      }
      r=await fetch(path,{cache:cacheModeFor(path,fresh,revalidate)});
    }catch(e){
      if(offline||(!fresh&&revalidate)){
        const hit=await readFallback(bk,sk,small,offline);
        if(hit)return hit;
      }
      if(offline){
        throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+bk+') chưa được tải trước vào bộ nhớ đệm thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
      }
      throw e;
    }
    if(!r.ok)throw new Error('HTTP '+r.status+' — '+bk);
    // Atomic update: read, parse, and validate full JSON payload before replacing memory or CacheStorage.
    const rawText=await r.text();
    let j;
    try{j=JSON.parse(rawText)}catch(parseErr){
      throw new Error('Dữ liệu JSON không hợp lệ hoặc bị gián đoạn ('+bk+'): '+String(parseErr?.message||parseErr));
    }
    if(!isValidPayloadFor(bk,j)){
      throw new Error('Cấu trúc dữ liệu không hợp lệ ('+bk+')');
    }
    stalePaths.delete(bk);
    if(bk===DATA_PATHS.manifest){
      manifestRevalidated=true;
      await syncIntegrity(j);
    }else if(mem[DATA_PATHS.manifest]?.integrity?.[bk]){
      saveEntryRev(bk,mem[DATA_PATHS.manifest].integrity[bk]);
    }
    const cacheOk=await writeDurableCache(bk,rawText);
    if(small&&rawText.length<CACHE_MAX){try{sessionStorage.setItem(sk,rawText)}catch{}}
    mem[bk]=j;
    srcMeta[bk]=cacheOk?'network':'network_uncached';
    return j;
  })();
  if(!fresh)inflight.set(bk,p);
  try{return await p}
  finally{if(inflight.get(bk)===p)inflight.delete(bk)}
}
// Optional byte-level SHA-1 verification using Web Crypto against manifest.integrity[rel].
export async function verifyCachedEntrySha1(rel){
  const bk=baseKey(rel);
  const expected=mem[DATA_PATHS.manifest]?.integrity?.[bk]||loadRevMap()[bk]||null;
  if(!expected)return {ok:false,reason:'missing_expected_sha1',path:bk};
  if(!hasCacheStorage()||typeof crypto==='undefined'||!crypto.subtle){
    return {ok:false,reason:'crypto_or_cache_unavailable',path:bk,expected};
  }
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
    if(!res)return {ok:false,reason:'not_cached',path:bk,expected};
    const buf=await res.arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-1',buf);
    const actual=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
    return {ok:actual===expected,path:bk,expected,actual,bytes:buf.byteLength};
  }catch(e){
    return {ok:false,reason:String(e?.message||e),path:bk,expected};
  }
}
export async function verifyAllCachedSha1(){
  const info=await getDataCacheInfo();
  if(!info.supported)return {supported:false,total:0,ok:0,failed:0,skipped:0,results:[]};
  const rels=info.keys.map(u=>{
    try{const p=new URL(u).pathname;const idx=p.indexOf('/data/');return idx>=0?p.slice(idx+1):''}catch{return ''}
  }).filter(Boolean).sort();
  let ok=0,failed=0,skipped=0;
  const results=[];
  for(const rel of rels){
    const r=await verifyCachedEntrySha1(rel);
    if(r.ok)ok++;
    else if(r.reason==='missing_expected_sha1'||r.reason==='not_cached')skipped++;
    else failed++;
    results.push(r);
  }
  return {supported:true,total:rels.length,ok,failed,skipped,results};
}
export async function getDataCacheInfo(){
  if(!hasCacheStorage())return {cacheName:DATA_CACHE_NAME,supported:false,count:0,keys:[],lastQuotaError,quotaExceeded:lastQuotaFlag,uncachedPaths:[...uncachedPaths],sha1VerificationMode:'on_demand_diagnostic'};
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const reqs=await cache.keys();
    return {cacheName:DATA_CACHE_NAME,supported:true,count:reqs.length,keys:reqs.map(r=>r.url),lastQuotaError,quotaExceeded:lastQuotaFlag,uncachedPaths:[...uncachedPaths],sha1VerificationMode:'on_demand_diagnostic'};
  }catch(e){
    return {cacheName:DATA_CACHE_NAME,supported:false,count:0,keys:[],lastQuotaError:lastQuotaError||String(e?.message||e),quotaExceeded:lastQuotaFlag,uncachedPaths:[...uncachedPaths],sha1VerificationMode:'on_demand_diagnostic'};
  }
}
const READING_REV='2.96.18-r7';
export const DATA_PATHS={
  manifest:'data/manifest.json',
  grammar:'data/grammar/lessons.json',
  verbs:'data/verbs/irregular-verbs.json',
  listening:'data/listening/listening-library.json',
  reading:`data/readings/reading-library.json?v=${READING_REV}`,
  part5:'data/practice/part5-sentence-completion.json'
};
export const dataSourceKind=path=>srcMeta[baseKey(path)]||'unknown';
export const loadJSON=(path,small=false,fresh=false)=>cached(path,small,fresh,false);
export const manifest=(fresh=false)=>cached(DATA_PATHS.manifest,true,fresh,!manifestRevalidated);
export const letterList=m=>Array.isArray(m?.letters)?m.letters.map(l=>typeof l==='string'?l:l.letter):Object.keys(m?.letters||{});
export const categories=()=>loadJSON('data/categories.json',true);
export const letterWords=async letter=>(await loadJSON(`data/vocabulary/${letter}.json`)).words;
export const grammarLessons=async(fresh=false)=>applyGrammarRuntimeOverrides((await loadJSON(DATA_PATHS.grammar,true,fresh)).lessons);
export const listeningLibrary=async(fresh=false)=>(await loadJSON(DATA_PATHS.listening,true,fresh)).listening;
export const readingLibrary=async(fresh=false)=>(await loadJSON(DATA_PATHS.reading,true,fresh)).readings;
export const readingLibraryActive=async(fresh=false)=>(await readingLibrary(fresh)).filter(r=>r?.editorialStatus!=='archived-reading-part5');
export const practicePart5=async(fresh=false)=>(await loadJSON(DATA_PATHS.part5,true,fresh)).questions;
export const practicePart5Active=async(fresh=false)=>(await practicePart5(fresh)).filter(q=>q?.editorialStatus!=='archived-duplicate');
export const robotLibrary=()=>loadJSON('data/robot/robot-library.json',true);
export const irregularVerbs=async(fresh=false)=>(await loadJSON(DATA_PATHS.verbs,true,fresh)).verbs||[];
export const speakingBank=async()=>(await loadJSON('data/ielts/speaking-bank.json',true)).sets||[];
export const writingPrompts=async()=>(await loadJSON('data/ielts/writing-prompts.json',true)).prompts||[];
export const placementDiagnostic=()=>loadJSON('data/learning-path/placement-diagnostic.json',true);
export const alphabetSounds=()=>loadJSON('data/learning-path/alphabet-sounds.json',true);
export const foundationListening=()=>loadJSON('data/learning-path/foundation-listening.json',true);
export const foundationReading=()=>loadJSON('data/learning-path/foundation-reading.json',true);
export const relatedTerms=async()=>(await loadJSON('data/related-terms.json',true)).terms||[];
export const academicVocab=async()=>(await loadJSON('data/ielts/academic-vocab-c1-c2.json',true)).words||[];
const cacheResetListeners=new Set();
export function onDataCacheReset(fn){if(typeof fn==='function')cacheResetListeners.add(fn)}
export function resetDataLoaderCache(){
  for(const k of Object.keys(mem))delete mem[k];
  for(const k of Object.keys(srcMeta))delete srcMeta[k];
  stalePaths.clear();
  inflight.clear();
  manifestRevalidated=false;
  revMap=null;
  uncachedPaths.clear();
  cacheResetListeners.forEach(fn=>{try{fn()}catch{}});
}
