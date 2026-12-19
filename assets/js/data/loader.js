// Static JSON loader: manifest-validated memory + sessionStorage cache with SHA-1 stale eviction and offline fallback.
import {applyGrammarRuntimeOverrides} from '../modules/grammar-overrides.js';
const mem={},srcMeta={},inflight=new Map(),stalePaths=new Set(),CACHE_MAX=30*1024;
const REV_KEY='tw.revs';
let revMap=null,manifestRevalidated=false;
const baseKey=p=>String(p||'').split('?')[0];
function loadRevMap(){
  if(revMap)return revMap;
  try{revMap=JSON.parse(sessionStorage.getItem(REV_KEY)||'{}')||{}}catch{revMap={}}
  return revMap;
}
function saveRevMap(next){
  revMap=next;
  try{sessionStorage.setItem(REV_KEY,JSON.stringify(next))}catch{}
}
function syncIntegrity(m){
  const integ=m&&typeof m.integrity==='object'?m.integrity:null;
  if(!integ)return;
  const prev=loadRevMap();
  const next={...prev};
  for(const [rel,sha1] of Object.entries(integ)){
    if(typeof sha1!=='string'||!sha1)continue;
    if(prev[rel]&&prev[rel]!==sha1){
      stalePaths.add(rel);
      for(const k of Object.keys(mem)){if(baseKey(k)===rel)delete mem[k]}
      try{sessionStorage.removeItem('tw.cache:'+rel)}catch{}
    }
    next[rel]=sha1;
  }
  saveRevMap(next);
}
function cacheModeFor(path,fresh,revalidate){
  if(fresh)return 'no-store';
  const bk=baseKey(path);
  if(stalePaths.has(bk))return 'reload';
  if(revalidate)return 'no-cache';
  return 'no-cache';
}
async function cached(path,small,fresh=false,revalidate=false){
  const bk=baseKey(path);
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const needNet=fresh||(!offline&&(revalidate||stalePaths.has(bk)));
  if(!needNet&&mem[bk]){
    if(offline)srcMeta[bk]='cache';
    return mem[bk];
  }
  const sk='tw.cache:'+bk;
  if(!needNet&&small){
    try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[bk]=j;srcMeta[bk]='cache';return j}}catch{}
  }
  if(!fresh&&inflight.has(bk))return inflight.get(bk);
  const p=(async()=>{
    let r;
    try{
      if(offline){
        if(mem[bk]){srcMeta[bk]='cache';return mem[bk]}
        try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[bk]=j;srcMeta[bk]='cache';return j}}catch{}
        throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+bk+') chưa được tải trước trên thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
      }
      r=await fetch(path,{cache:cacheModeFor(path,fresh,revalidate)});
    }catch(e){
      if(offline||(!fresh&&revalidate)){
        if(mem[bk]){srcMeta[bk]='cache';return mem[bk]}
        try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[bk]=j;srcMeta[bk]='cache';return j}}catch{}
      }
      if(offline){
        throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+bk+') chưa được tải trước trên thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
      }
      throw e;
    }
    if(!r.ok)throw new Error('HTTP '+r.status+' — '+bk);
    const j=await r.json();
    stalePaths.delete(bk);
    if(bk===DATA_PATHS.manifest){
      manifestRevalidated=true;
      syncIntegrity(j);
    }
    if(small){try{const s=JSON.stringify(j);if(s.length<CACHE_MAX)sessionStorage.setItem(sk,s)}catch{}}
    mem[bk]=j;
    srcMeta[bk]='network';
    return j;
  })();
  if(!fresh)inflight.set(bk,p);
  try{return await p}
  finally{if(inflight.get(bk)===p)inflight.delete(bk)}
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
export const relatedTerms=async()=>(await loadJSON('data/related-terms.json',true)).terms||[];
export const academicVocab=async()=>(await loadJSON('data/ielts/academic-vocab-c1-c2.json',true)).words||[];
export function resetDataLoaderCache(){
  for(const k of Object.keys(mem))delete mem[k];
  for(const k of Object.keys(srcMeta))delete srcMeta[k];
  stalePaths.clear();
  inflight.clear();
  manifestRevalidated=false;
  revMap=null;
}
