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

export const CURRENT_LISTENING_DATA_REV='2.96.6';
export const WSG_CHOICE_ORDER_REV='2.96.7';
export const WSH_QID_DATA_REV='2.96.8';
export const LEGACY_PRESERVED_REV='2.17.0';
export const LEGACY_LISTENING_PATH='data/listening/listening-library.json';
export const VERSIONED_LISTENING_PATH_2967='data/listening/listening-library-2.96.7.json';
export const VERSIONED_LISTENING_PATH_2968='data/listening/listening-library-2.96.8.json';
export const SUPPORTED_LISTENING_DATASET_REVS=Object.freeze(new Set([CURRENT_LISTENING_DATA_REV,WSG_CHOICE_ORDER_REV,WSH_QID_DATA_REV]));
export const SUPPORTED_LISTENING_CHOICE_REVS=Object.freeze(new Set([CURRENT_LISTENING_DATA_REV,LEGACY_PRESERVED_REV,WSG_CHOICE_ORDER_REV]));
export const RUNTIME_LISTENING_CAPABILITIES=Object.freeze({
  legacyRevision:CURRENT_LISTENING_DATA_REV,
  wsgRevision:WSG_CHOICE_ORDER_REV,
  wshRevision:WSH_QID_DATA_REV,
  supportedDatasetRevisions:Object.freeze([CURRENT_LISTENING_DATA_REV,WSG_CHOICE_ORDER_REV,WSH_QID_DATA_REV]),
  supportedChoiceOrderRevisions:Object.freeze([CURRENT_LISTENING_DATA_REV,LEGACY_PRESERVED_REV,WSG_CHOICE_ORDER_REV]),
  legacyPath:LEGACY_LISTENING_PATH,
  versionedPath2967:VERSIONED_LISTENING_PATH_2967,
  versionedPath2968:VERSIONED_LISTENING_PATH_2968
});

const LISTENING_REV_TOKEN_RE=/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;
const SHA1_HEX_RE=/^[0-9a-f]{40}$/i;
let activeListeningInfo={revision:CURRENT_LISTENING_DATA_REV,path:LEGACY_LISTENING_PATH,versioned:false,manifestVersion:CURRENT_LISTENING_DATA_REV,sourceKind:'unknown'};

function makeLoaderError(code,msg,extra={}){
  const err=new Error(msg);
  err.code=code;
  Object.assign(err,extra);
  return err;
}
function isSafeListeningRelPath(p){
  const s=String(p||'').trim();
  if(!s||s.includes('..')||s.includes('?')||s.includes('#')||s.includes(':')||s.includes('\\'))return false;
  return /^data\/listening\/[A-Za-z0-9._-]+\.json$/.test(s);
}
async function sha1HexFromBytes(bytes){
  if(typeof crypto==='undefined'||!crypto.subtle)throw makeLoaderError('LISTENING_CRYPTO_UNAVAILABLE','Trình duyệt không hỗ trợ Web Crypto SHA-1 để kiểm tra toàn vẹn dữ liệu Listening.');
  const buf=bytes instanceof ArrayBuffer?bytes:(ArrayBuffer.isView(bytes)?bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength):new TextEncoder().encode(String(bytes||'')));
  const digest=await crypto.subtle.digest('SHA-1',buf);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

export function resolveListeningDatasetDescriptor(m,opts={}){
  const requestedRev=opts&&opts.revision?String(opts.revision).trim():null;
  if(requestedRev!==null){
    if(!LISTENING_REV_TOKEN_RE.test(requestedRev)||!SUPPORTED_LISTENING_DATASET_REVS.has(requestedRev)){
      throw makeLoaderError('UNKNOWN_LISTENING_DATASET_REVISION',`Phiên bản dữ liệu Listening không được hỗ trợ (${requestedRev||'unknown'}). Hãy cập nhật ứng dụng.`,{revision:requestedRev||null});
    }
  }
  const hasExplicitMeta=m&&typeof m==='object'&&(Object.prototype.hasOwnProperty.call(m,'listeningDataset')||Object.prototype.hasOwnProperty.call(m,'listeningDatasets'));
  const mVer=String(m?.version||CURRENT_LISTENING_DATA_REV).trim();
  const integ=m&&typeof m.integrity==='object'&&!Array.isArray(m.integrity)?m.integrity:{};

  if(!hasExplicitMeta){
    if(requestedRev&&requestedRev!==CURRENT_LISTENING_DATA_REV){
      throw makeLoaderError('REQUESTED_REVISION_UNAVAILABLE',`Manifest hiện tại không khai báo phiên bản Listening ${requestedRev}. Không thể hạ cấp âm thầm về ${CURRENT_LISTENING_DATA_REV}.`,{revision:requestedRev});
    }
    if(mVer&&mVer!==CURRENT_LISTENING_DATA_REV){
      if(!SUPPORTED_LISTENING_DATASET_REVS.has(mVer)){
        throw makeLoaderError('UNKNOWN_LISTENING_DATASET_REVISION',`Phiên bản manifest Listening chưa được hỗ trợ (${mVer}). Hãy tải lại ứng dụng.`,{revision:mVer});
      }
      throw makeLoaderError('MISSING_VERSIONED_LISTENING_METADATA',`Manifest phiên bản ${mVer} thiếu siêu dữ liệu đường dẫn listeningDataset riêng biệt.`,{revision:mVer});
    }
    const legSha=typeof integ[LEGACY_LISTENING_PATH]==='string'?integ[LEGACY_LISTENING_PATH].trim().toLowerCase():null;
    return {revision:CURRENT_LISTENING_DATA_REV,path:LEGACY_LISTENING_PATH,versioned:false,requireSha1:false,expectedSha1:legSha,manifestVersion:mVer||CURRENT_LISTENING_DATA_REV};
  }

  let selectedEntry=null;
  const dsSingle=m.listeningDataset;
  const dsMap=m.listeningDatasets;
  if(requestedRev){
    if(dsMap&&typeof dsMap==='object'&&!Array.isArray(dsMap)&&dsMap[requestedRev]&&typeof dsMap[requestedRev]==='object'){
      selectedEntry={revision:requestedRev,path:dsMap[requestedRev].path};
    }else if(dsSingle&&typeof dsSingle==='object'&&!Array.isArray(dsSingle)){
      if(String(dsSingle.revision||'').trim()===requestedRev){
        selectedEntry={revision:requestedRev,path:dsSingle.path};
      }else if(String(dsSingle.previousRevision||'').trim()===requestedRev&&dsSingle.previousPath){
        selectedEntry={revision:requestedRev,path:dsSingle.previousPath};
      }else if(String(dsSingle.legacyRevision||'').trim()===requestedRev&&dsSingle.legacyPath){
        selectedEntry={revision:requestedRev,path:dsSingle.legacyPath};
      }
    }
    if(!selectedEntry){
      throw makeLoaderError('REQUESTED_REVISION_UNAVAILABLE',`Phiên bản dữ liệu Listening yêu cầu (${requestedRev}) không có trong manifest hiện tại.`,{revision:requestedRev});
    }
  }else if(dsSingle&&typeof dsSingle==='object'&&!Array.isArray(dsSingle)){
    selectedEntry={revision:String(dsSingle.revision||'').trim(),path:dsSingle.path};
  }else{
    throw makeLoaderError('INVALID_LISTENING_DATASET_METADATA','Siêu dữ liệu listeningDataset trong manifest không hợp lệ.');
  }

  const rev=String(selectedEntry.revision||'').trim();
  const relPath=String(selectedEntry.path||'').trim();
  if(!LISTENING_REV_TOKEN_RE.test(rev)||!SUPPORTED_LISTENING_DATASET_REVS.has(rev)){
    throw makeLoaderError('UNKNOWN_LISTENING_DATASET_REVISION',`Phiên bản dữ liệu Listening (${rev||'unknown'}) chưa được phiên bản ứng dụng này hỗ trợ. Hãy tải lại để cập nhật.`,{revision:rev||null});
  }
  if(!isSafeListeningRelPath(relPath)){
    throw makeLoaderError('INVALID_LISTENING_DATASET_PATH',`Đường dẫn dữ liệu Listening không hợp lệ (${relPath||'empty'}).`,{revision:rev,path:relPath});
  }
  if(rev!==CURRENT_LISTENING_DATA_REV&&relPath===LEGACY_LISTENING_PATH){
    throw makeLoaderError('LEGACY_PATH_ISOLATION_VIOLATION',`Phiên bản Listening ${rev} không được phép dùng chung đường dẫn cũ ${LEGACY_LISTENING_PATH}.`,{revision:rev,path:relPath});
  }
  const expectedSha1Raw=typeof integ[relPath]==='string'?integ[relPath].trim():'';
  const isVersioned=rev!==CURRENT_LISTENING_DATA_REV||relPath!==LEGACY_LISTENING_PATH;
  if(isVersioned&&!SHA1_HEX_RE.test(expectedSha1Raw)){
    throw makeLoaderError('MISSING_LISTENING_MANIFEST_INTEGRITY',`Thiếu mã toàn vẹn SHA-1 hợp lệ trong manifest cho tài nguyên Listening ${relPath} (${rev}).`,{revision:rev,path:relPath});
  }
  return {
    revision:rev,
    path:relPath,
    versioned:isVersioned,
    requireSha1:isVersioned,
    expectedSha1:expectedSha1Raw?expectedSha1Raw.toLowerCase():null,
    manifestVersion:mVer||rev
  };
}

export async function validateListeningPayload(json,descriptor,rawBytes=null){
  if(!json||typeof json!=='object'||Array.isArray(json)||!Array.isArray(json.listening)){
    throw makeLoaderError('INVALID_LISTENING_PAYLOAD',`Cấu trúc dữ liệu Listening không hợp lệ (${descriptor?.path||''}).`,{path:descriptor?.path||''});
  }
  if(descriptor?.requireSha1){
    if(!descriptor.expectedSha1||!SHA1_HEX_RE.test(descriptor.expectedSha1)){
      throw makeLoaderError('MISSING_LISTENING_MANIFEST_INTEGRITY',`Thiếu mã SHA-1 hợp lệ để kiểm chứng ${descriptor.path}.`,{path:descriptor.path,revision:descriptor.revision});
    }
    if(!rawBytes){
      throw makeLoaderError('LISTENING_INTEGRITY_BYTES_MISSING',`Không thể kiểm chứng SHA-1 cho ${descriptor.path}.`,{path:descriptor.path,revision:descriptor.revision});
    }
    const actualSha1=await sha1HexFromBytes(rawBytes);
    if(actualSha1!==descriptor.expectedSha1.toLowerCase()){
      throw makeLoaderError('LISTENING_INTEGRITY_MISMATCH',`Kiểm tra toàn vẹn SHA-1 thất bại cho ${descriptor.path}. Dữ liệu cũ vẫn được giữ nguyên.`,{path:descriptor.path,revision:descriptor.revision,expected:descriptor.expectedSha1,actual:actualSha1});
    }
  }
  const declaredRaw=json.datasetRevision??json.listeningRevision??json.version;
  if(declaredRaw!==undefined&&declaredRaw!==null){
    const declared=String(declaredRaw).trim();
    if(!LISTENING_REV_TOKEN_RE.test(declared)||!SUPPORTED_LISTENING_DATASET_REVS.has(declared)){
      throw makeLoaderError('UNKNOWN_LISTENING_DATASET_REVISION',`Dữ liệu Listening mang phiên bản không được hỗ trợ (${declared||'unknown'}).`,{revision:declared||null,path:descriptor.path});
    }
    if(descriptor.revision===CURRENT_LISTENING_DATA_REV&&declared!==CURRENT_LISTENING_DATA_REV){
      throw makeLoaderError('LEGACY_PATH_ISOLATION_VIOLATION',`Đường dẫn Listening cũ (${descriptor.path}) trả về dữ liệu phiên bản ${declared}; bị chặn để bảo vệ tab cũ.`,{revision:declared,path:descriptor.path});
    }
    if(descriptor.revision!==CURRENT_LISTENING_DATA_REV&&declared!==descriptor.revision){
      throw makeLoaderError('VERSIONED_PATH_DOWNGRADE_REJECTED',`Đường dẫn Listening ${descriptor.revision} trả về dữ liệu phiên bản ${declared}; từ chối thay thế không khớp phiên bản.`,{revision:declared,expectedRevision:descriptor.revision,path:descriptor.path});
    }
  }
  for(const it of json.listening){
    if(!it||typeof it!=='object')continue;
    const qs=Array.isArray(it.questions)?it.questions:[];
    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      if(!q||typeof q!=='object')continue;
      if(Object.prototype.hasOwnProperty.call(q,'choiceOrderRevision')&&q.choiceOrderRevision!==undefined){
        const qRev=typeof q.choiceOrderRevision==='string'?q.choiceOrderRevision.trim():'';
        if(!qRev||!LISTENING_REV_TOKEN_RE.test(qRev)||!SUPPORTED_LISTENING_CHOICE_REVS.has(qRev)){
          throw makeLoaderError('LISTENING_REVISION_INCOMPATIBLE',`Dữ liệu Listening chứa phiên bản lựa chọn chưa tương thích (${qRev||'malformed'}). Hãy tải lại ứng dụng để cập nhật.`,{revision:qRev||null,path:descriptor.path,itemId:it.id||'',qi});
        }
        if(descriptor.path===LEGACY_LISTENING_PATH&&descriptor.revision===CURRENT_LISTENING_DATA_REV&&qRev===WSG_CHOICE_ORDER_REV){
          throw makeLoaderError('LEGACY_PATH_ISOLATION_VIOLATION',`Đường dẫn cũ ${LEGACY_LISTENING_PATH} chứa dữ liệu 2.96.7 chưa tách phiên bản. Dừng nạp để bảo vệ tương thích.`,{revision:qRev,path:descriptor.path,itemId:it.id||'',qi});
        }
      }
    }
  }
  return true;
}

async function readListeningCacheVerified(descriptor,allowUncachedMem=true){
  const bk=descriptor.path;
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const trackedRev=loadRevMap()[bk];
  if(!offline&&descriptor.expectedSha1&&trackedRev&&trackedRev!==descriptor.expectedSha1){
    delete mem[bk];
    return null;
  }
  if(mem[bk]){
    try{
      if(descriptor.requireSha1&&hasCacheStorage()&&!uncachedPaths.has(bk)){
        const cache=await caches.open(DATA_CACHE_NAME);
        const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
        if(!res||!res.ok){delete mem[bk];return null}
        const buf=await res.arrayBuffer();
        await validateListeningPayload(mem[bk],descriptor,buf);
      }else if(!allowUncachedMem&&uncachedPaths.has(bk)){
        return null;
      }else{
        await validateListeningPayload(mem[bk],{...descriptor,requireSha1:false},null);
      }
      if(uncachedPaths.has(bk))srcMeta[bk]=offline?'memory_only':'network_uncached';
      else if(offline||!srcMeta[bk])srcMeta[bk]='cache';
      return mem[bk];
    }catch{
      delete mem[bk];
      return null;
    }
  }
  if(!hasCacheStorage())return null;
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
    if(!res||!res.ok)return null;
    const buf=await res.arrayBuffer();
    const rawText=new TextDecoder('utf-8').decode(buf);
    const json=JSON.parse(rawText);
    await validateListeningPayload(json,descriptor,buf);
    mem[bk]=json;
    uncachedPaths.delete(bk);
    srcMeta[bk]='cache';
    return json;
  }catch{
    return null;
  }
}

async function loadListeningVersioned(descriptor,fresh=false){
  const bk=descriptor.path;
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const needNet=fresh||(!offline&&stalePaths.has(bk));
  if(!needNet){
    const hit=await readListeningCacheVerified(descriptor);
    if(hit){
      activeListeningInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]||'cache'};
      return hit;
    }
  }
  if(offline){
    const hit=await readListeningCacheVerified(descriptor);
    if(hit){
      activeListeningInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]||'cache'};
      return hit;
    }
    if(descriptor.versioned){
      throw makeLoaderError('VERSIONED_LISTENING_UNAVAILABLE',`Bạn đang ngoại tuyến và phiên bản dữ liệu Listening ${descriptor.revision} (${bk}) chưa có trong bộ nhớ đệm. Không thể tự động lùi về phiên bản cũ.`,{revision:descriptor.revision,path:bk});
    }
    throw makeLoaderError('OFFLINE_LISTENING_UNAVAILABLE',`Bạn đang ngoại tuyến và dữ liệu này (${bk}) chưa được tải trước vào bộ nhớ đệm thiết bị. Hãy kết nối mạng một lần để nạp nội dung.`,{revision:descriptor.revision,path:bk});
  }
  const inflightKey=`listening:${descriptor.revision}:${bk}`;
  if(!fresh&&inflight.has(inflightKey))return inflight.get(inflightKey);
  const p=(async()=>{
    const r=await fetch(bk,{cache:cacheModeFor(bk,fresh,false)});
    if(!r.ok){
      throw makeLoaderError(descriptor.versioned?'VERSIONED_LISTENING_FETCH_FAILED':'LISTENING_FETCH_FAILED',`HTTP ${r.status} — ${bk}`,{status:r.status,path:bk,revision:descriptor.revision});
    }
    const buf=await r.arrayBuffer();
    const rawText=new TextDecoder('utf-8').decode(buf);
    let j;
    try{j=JSON.parse(rawText)}catch(parseErr){
      throw makeLoaderError('INVALID_LISTENING_PAYLOAD',`Dữ liệu JSON không hợp lệ hoặc bị gián đoạn (${bk}): ${String(parseErr?.message||parseErr)}`,{path:bk,revision:descriptor.revision});
    }
    await validateListeningPayload(j,descriptor,buf);
    stalePaths.delete(bk);
    if(mem[DATA_PATHS.manifest]?.integrity?.[bk]){
      saveEntryRev(bk,mem[DATA_PATHS.manifest].integrity[bk]);
    }
    const cacheOk=await writeDurableCache(bk,rawText);
    mem[bk]=j;
    srcMeta[bk]=cacheOk?'network':'network_uncached';
    activeListeningInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]};
    return j;
  })();
  if(!fresh)inflight.set(inflightKey,p);
  try{return await p}
  finally{if(inflight.get(inflightKey)===p)inflight.delete(inflightKey)}
}

export const getActiveListeningDatasetInfo=()=>({...activeListeningInfo});

export const LEGACY_READING_DATA_REV='2.96.18-r7';
export const VERSIONED_READING_DATA_REV='2.96.18-r8';
export const LEGACY_READING_PATH='data/readings/reading-library.json';
export const VERSIONED_READING_PATH_R8='data/readings/reading-library-2.96.18-r8.json';
export const SUPPORTED_READING_DATASET_REVS=Object.freeze(new Set([LEGACY_READING_DATA_REV,VERSIONED_READING_DATA_REV]));
let activeReadingInfo={revision:LEGACY_READING_DATA_REV,path:LEGACY_READING_PATH,versioned:false,manifestVersion:CURRENT_LISTENING_DATA_REV,sourceKind:'unknown'};

function isSafeReadingRelPath(p){
  const s=String(p||'').trim();
  if(!s||s.includes('..')||s.includes('?')||s.includes('#')||s.includes(':')||s.includes('\\'))return false;
  return /^data\/readings\/[A-Za-z0-9._-]+\.json$/.test(s);
}

export function resolveReadingDatasetDescriptor(m,opts={}){
  const requestedRev=opts&&opts.revision?String(opts.revision).trim():null;
  if(requestedRev!==null){
    if(!LISTENING_REV_TOKEN_RE.test(requestedRev)||!SUPPORTED_READING_DATASET_REVS.has(requestedRev)){
      throw makeLoaderError('UNKNOWN_READING_DATASET_REVISION',`Phiên bản dữ liệu Reading không được hỗ trợ (${requestedRev||'unknown'}). Hãy cập nhật ứng dụng.`,{revision:requestedRev||null});
    }
  }
  const hasExplicitMeta=m&&typeof m==='object'&&(Object.prototype.hasOwnProperty.call(m,'readingDataset')||Object.prototype.hasOwnProperty.call(m,'readingDatasets'));
  const mVer=String(m?.version||CURRENT_LISTENING_DATA_REV).trim();
  const integ=m&&typeof m.integrity==='object'&&!Array.isArray(m.integrity)?m.integrity:{};

  if(!hasExplicitMeta){
    if(requestedRev&&requestedRev!==LEGACY_READING_DATA_REV){
      throw makeLoaderError('REQUESTED_READING_REVISION_UNAVAILABLE',`Manifest hiện tại không khai báo phiên bản Reading ${requestedRev}. Không thể hạ cấp âm thầm về ${LEGACY_READING_DATA_REV}.`,{revision:requestedRev});
    }
    const legSha=typeof integ[LEGACY_READING_PATH]==='string'?integ[LEGACY_READING_PATH].trim().toLowerCase():null;
    return {revision:LEGACY_READING_DATA_REV,path:LEGACY_READING_PATH,versioned:false,requireSha1:false,expectedSha1:legSha,manifestVersion:mVer};
  }

  let selectedEntry=null;
  const dsSingle=m.readingDataset;
  const dsMap=m.readingDatasets;
  if(requestedRev){
    if(dsMap&&typeof dsMap==='object'&&!Array.isArray(dsMap)&&dsMap[requestedRev]&&typeof dsMap[requestedRev]==='object'){
      selectedEntry={revision:requestedRev,path:dsMap[requestedRev].path};
    }else if(dsSingle&&typeof dsSingle==='object'&&!Array.isArray(dsSingle)){
      if(String(dsSingle.revision||'').trim()===requestedRev){
        selectedEntry={revision:requestedRev,path:dsSingle.path};
      }else if(String(dsSingle.previousRevision||'').trim()===requestedRev&&dsSingle.previousPath){
        selectedEntry={revision:requestedRev,path:dsSingle.previousPath};
      }else if(String(dsSingle.legacyRevision||'').trim()===requestedRev&&dsSingle.legacyPath){
        selectedEntry={revision:requestedRev,path:dsSingle.legacyPath};
      }
    }
    if(!selectedEntry){
      throw makeLoaderError('REQUESTED_READING_REVISION_UNAVAILABLE',`Phiên bản dữ liệu Reading yêu cầu (${requestedRev}) không có trong manifest hiện tại.`,{revision:requestedRev});
    }
  }else if(dsSingle&&typeof dsSingle==='object'&&!Array.isArray(dsSingle)){
    selectedEntry={revision:String(dsSingle.revision||'').trim(),path:dsSingle.path};
  }else{
    throw makeLoaderError('INVALID_READING_DATASET_METADATA','Siêu dữ liệu readingDataset trong manifest không hợp lệ.');
  }

  const rev=String(selectedEntry.revision||'').trim();
  const relPath=String(selectedEntry.path||'').trim();
  if(!LISTENING_REV_TOKEN_RE.test(rev)||!SUPPORTED_READING_DATASET_REVS.has(rev)){
    throw makeLoaderError('UNKNOWN_READING_DATASET_REVISION',`Phiên bản dữ liệu Reading (${rev||'unknown'}) chưa được phiên bản ứng dụng này hỗ trợ. Hãy tải lại để cập nhật.`,{revision:rev||null});
  }
  if(!isSafeReadingRelPath(relPath)){
    throw makeLoaderError('INVALID_READING_DATASET_PATH',`Đường dẫn dữ liệu Reading không hợp lệ (${relPath||'empty'}).`,{revision:rev,path:relPath});
  }
  if(rev!==LEGACY_READING_DATA_REV&&relPath===LEGACY_READING_PATH){
    throw makeLoaderError('READING_LEGACY_PATH_ISOLATION_VIOLATION',`Phiên bản Reading ${rev} không được phép dùng chung đường dẫn cũ ${LEGACY_READING_PATH}.`,{revision:rev,path:relPath});
  }
  const expectedSha1Raw=typeof integ[relPath]==='string'?integ[relPath].trim():'';
  const isVersioned=rev!==LEGACY_READING_DATA_REV||relPath!==LEGACY_READING_PATH;
  if(isVersioned&&!SHA1_HEX_RE.test(expectedSha1Raw)){
    throw makeLoaderError('MISSING_READING_MANIFEST_INTEGRITY',`Thiếu mã toàn vẹn SHA-1 hợp lệ trong manifest cho tài nguyên Reading ${relPath} (${rev}).`,{revision:rev,path:relPath});
  }
  return {
    revision:rev,
    path:relPath,
    versioned:isVersioned,
    requireSha1:isVersioned,
    expectedSha1:expectedSha1Raw?expectedSha1Raw.toLowerCase():null,
    manifestVersion:mVer||rev
  };
}

export async function validateReadingPayload(json,descriptor,rawBytes=null){
  if(!json||typeof json!=='object'||Array.isArray(json)||!Array.isArray(json.readings)){
    throw makeLoaderError('INVALID_READING_PAYLOAD',`Cấu trúc dữ liệu Reading không hợp lệ (${descriptor?.path||''}).`,{path:descriptor?.path||''});
  }
  if(descriptor?.requireSha1){
    if(!descriptor.expectedSha1||!SHA1_HEX_RE.test(descriptor.expectedSha1)){
      throw makeLoaderError('MISSING_READING_MANIFEST_INTEGRITY',`Thiếu mã SHA-1 hợp lệ để kiểm chứng ${descriptor.path}.`,{path:descriptor.path,revision:descriptor.revision});
    }
    if(!rawBytes){
      throw makeLoaderError('READING_INTEGRITY_BYTES_MISSING',`Không thể kiểm chứng SHA-1 cho ${descriptor.path}.`,{path:descriptor.path,revision:descriptor.revision});
    }
    const actualSha1=await sha1HexFromBytes(rawBytes);
    if(actualSha1!==descriptor.expectedSha1.toLowerCase()){
      throw makeLoaderError('READING_INTEGRITY_MISMATCH',`Kiểm tra toàn vẹn SHA-1 thất bại cho ${descriptor.path}. Dữ liệu cũ vẫn được giữ nguyên.`,{path:descriptor.path,revision:descriptor.revision,expected:descriptor.expectedSha1,actual:actualSha1});
    }
  }
  const declaredRaw=json.datasetRevision??json.readingRevision;
  if(descriptor?.versioned&&(declaredRaw===undefined||declaredRaw===null||String(declaredRaw).trim()==='')){
    throw makeLoaderError('READING_VERSIONED_PAYLOAD_MISSING_REVISION',`Dữ liệu Reading phiên bản hóa (${descriptor.path}) thiếu trường datasetRevision.`,{path:descriptor.path,expectedRevision:descriptor.revision});
  }
  if(declaredRaw!==undefined&&declaredRaw!==null){
    const declared=String(declaredRaw).trim();
    if(!LISTENING_REV_TOKEN_RE.test(declared)||!SUPPORTED_READING_DATASET_REVS.has(declared)){
      throw makeLoaderError('UNKNOWN_READING_DATASET_REVISION',`Dữ liệu Reading mang phiên bản không được hỗ trợ (${declared||'unknown'}).`,{revision:declared||null,path:descriptor.path});
    }
    if(descriptor.revision===LEGACY_READING_DATA_REV&&declared!==LEGACY_READING_DATA_REV){
      throw makeLoaderError('READING_LEGACY_PATH_ISOLATION_VIOLATION',`Đường dẫn Reading cũ (${descriptor.path}) trả về dữ liệu phiên bản ${declared}; bị chặn để bảo vệ tab cũ.`,{revision:declared,path:descriptor.path});
    }
    if(descriptor.revision!==LEGACY_READING_DATA_REV&&declared!==descriptor.revision){
      throw makeLoaderError('READING_VERSIONED_PATH_MISMATCH',`Đường dẫn Reading ${descriptor.revision} trả về dữ liệu phiên bản ${declared}; từ chối thay thế không khớp phiên bản.`,{revision:declared,expectedRevision:descriptor.revision,path:descriptor.path});
    }
  }
  return true;
}

async function readReadingCacheVerified(descriptor,allowUncachedMem=true){
  const bk=descriptor.path;
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const trackedRev=loadRevMap()[bk];
  if(!offline&&descriptor.expectedSha1&&trackedRev&&trackedRev!==descriptor.expectedSha1){
    delete mem[bk];
    return null;
  }
  if(mem[bk]){
    try{
      if(descriptor.requireSha1&&hasCacheStorage()&&!uncachedPaths.has(bk)){
        const cache=await caches.open(DATA_CACHE_NAME);
        const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
        if(!res||!res.ok){delete mem[bk];return null}
        const buf=await res.arrayBuffer();
        await validateReadingPayload(mem[bk],descriptor,buf);
      }else if(!allowUncachedMem&&uncachedPaths.has(bk)){
        return null;
      }else{
        await validateReadingPayload(mem[bk],{...descriptor,requireSha1:false},null);
      }
      if(uncachedPaths.has(bk))srcMeta[bk]=offline?'memory_only':'network_uncached';
      else if(offline||!srcMeta[bk])srcMeta[bk]='cache';
      return mem[bk];
    }catch{
      delete mem[bk];
      return null;
    }
  }
  if(!hasCacheStorage())return null;
  try{
    const cache=await caches.open(DATA_CACHE_NAME);
    const res=await cache.match(cacheUrlFor(bk),{ignoreSearch:true});
    if(!res||!res.ok)return null;
    const buf=await res.arrayBuffer();
    const rawText=new TextDecoder('utf-8').decode(buf);
    const json=JSON.parse(rawText);
    await validateReadingPayload(json,descriptor,buf);
    mem[bk]=json;
    uncachedPaths.delete(bk);
    srcMeta[bk]='cache';
    return json;
  }catch{
    return null;
  }
}

async function loadReadingVersioned(descriptor,fresh=false){
  const bk=descriptor.path;
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const needNet=fresh||(!offline&&stalePaths.has(bk));
  if(!needNet){
    const hit=await readReadingCacheVerified(descriptor);
    if(hit){
      activeReadingInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]||'cache'};
      return hit;
    }
  }
  if(offline){
    const hit=await readReadingCacheVerified(descriptor);
    if(hit){
      activeReadingInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]||'cache'};
      return hit;
    }
    if(descriptor.versioned){
      throw makeLoaderError('VERSIONED_READING_UNAVAILABLE',`Bạn đang ngoại tuyến và phiên bản dữ liệu Reading ${descriptor.revision} (${bk}) chưa có trong bộ nhớ đệm. Không thể tự động lùi về phiên bản cũ.`,{revision:descriptor.revision,path:bk});
    }
    throw makeLoaderError('OFFLINE_READING_UNAVAILABLE',`Bạn đang ngoại tuyến và dữ liệu này (${bk}) chưa được tải trước vào bộ nhớ đệm thiết bị. Hãy kết nối mạng một lần để nạp nội dung.`,{revision:descriptor.revision,path:bk});
  }
  const inflightKey=`reading:${descriptor.revision}:${bk}`;
  if(!fresh&&inflight.has(inflightKey))return inflight.get(inflightKey);
  const p=(async()=>{
    const r=await fetch(bk,{cache:cacheModeFor(bk,fresh,false)});
    if(!r.ok){
      throw makeLoaderError(descriptor.versioned?'VERSIONED_READING_FETCH_FAILED':'READING_FETCH_FAILED',`HTTP ${r.status} — ${bk}`,{status:r.status,path:bk,revision:descriptor.revision});
    }
    const buf=await r.arrayBuffer();
    const rawText=new TextDecoder('utf-8').decode(buf);
    let j;
    try{j=JSON.parse(rawText)}catch(parseErr){
      throw makeLoaderError('INVALID_READING_PAYLOAD',`Dữ liệu JSON không hợp lệ hoặc bị gián đoạn (${bk}): ${String(parseErr?.message||parseErr)}`,{path:bk,revision:descriptor.revision});
    }
    await validateReadingPayload(j,descriptor,buf);
    stalePaths.delete(bk);
    if(mem[DATA_PATHS.manifest]?.integrity?.[bk]){
      saveEntryRev(bk,mem[DATA_PATHS.manifest].integrity[bk]);
    }
    const cacheOk=await writeDurableCache(bk,rawText);
    mem[bk]=j;
    srcMeta[bk]=cacheOk?'network':'network_uncached';
    activeReadingInfo={revision:descriptor.revision,path:bk,versioned:descriptor.versioned,manifestVersion:descriptor.manifestVersion,sourceKind:srcMeta[bk]};
    return j;
  })();
  if(!fresh)inflight.set(inflightKey,p);
  try{return await p}
  finally{if(inflight.get(inflightKey)===p)inflight.delete(inflightKey)}
}

export const getActiveReadingDatasetInfo=()=>({...activeReadingInfo});

const READING_REV=LEGACY_READING_DATA_REV;
export const DATA_PATHS={
  manifest:'data/manifest.json',
  grammar:'data/grammar/lessons.json',
  verbs:'data/verbs/irregular-verbs.json',
  listening:LEGACY_LISTENING_PATH,
  reading:`${LEGACY_READING_PATH}?v=${READING_REV}`,
  part5:'data/practice/part5-sentence-completion.json'
};
export const dataSourceKind=path=>srcMeta[baseKey(path)]||'unknown';
export const loadJSON=(path,small=false,fresh=false)=>cached(path,small,fresh,false);
export const manifest=(fresh=false)=>cached(DATA_PATHS.manifest,true,fresh,!manifestRevalidated);
export const letterList=m=>Array.isArray(m?.letters)?m.letters.map(l=>typeof l==='string'?l:l.letter):Object.keys(m?.letters||{});
export const categories=()=>loadJSON('data/categories.json',true);
export const letterWords=async letter=>(await loadJSON(`data/vocabulary/${letter}.json`)).words;
export const grammarLessons=async(fresh=false)=>applyGrammarRuntimeOverrides((await loadJSON(DATA_PATHS.grammar,true,fresh)).lessons);
export const listeningLibrary=async(fresh=false,opts={})=>{
  const m=await manifest(fresh);
  const descriptor=resolveListeningDatasetDescriptor(m,opts);
  const payload=await loadListeningVersioned(descriptor,fresh);
  return payload.listening;
};
export const readingLibrary=async(fresh=false,opts={})=>{
  const m=await manifest(fresh);
  const descriptor=resolveReadingDatasetDescriptor(m,opts);
  const payload=await loadReadingVersioned(descriptor,fresh);
  return payload.readings;
};
export const readingLibraryActive=async(fresh=false,opts={})=>(await readingLibrary(fresh,opts)).filter(r=>r?.editorialStatus!=='archived-reading-part5');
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
  activeListeningInfo={revision:CURRENT_LISTENING_DATA_REV,path:LEGACY_LISTENING_PATH,versioned:false,manifestVersion:CURRENT_LISTENING_DATA_REV,sourceKind:'unknown'};
  activeReadingInfo={revision:LEGACY_READING_DATA_REV,path:LEGACY_READING_PATH,versioned:false,manifestVersion:CURRENT_LISTENING_DATA_REV,sourceKind:'unknown'};
  cacheResetListeners.forEach(fn=>{try{fn()}catch{}});
}
