// Static JSON loader: fetch + memory cache + small sessionStorage cache for index files.
import {applyGrammarRuntimeOverrides} from '../modules/grammar-overrides.js';
const mem={},srcMeta={},inflight=new Map(),CACHE_MAX=30*1024;
async function cached(path,small,fresh=false){
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  if(!fresh&&mem[path]){
    if(offline)srcMeta[path]='cache';
    return mem[path];
  }
  const sk='tw.cache:'+path;
  if(!fresh&&small){try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[path]=j;srcMeta[path]='cache';return j}}catch{}}
  if(!fresh&&inflight.has(path))return inflight.get(path);
  const p=(async()=>{
    let r;
    try{
      r=await fetch(path,{cache:fresh?'no-store':'force-cache'});
    }catch(e){
      if(offline){
        throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+path+') chưa được tải trước trên thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
      }
      throw e;
    }
    if(!r.ok)throw new Error('HTTP '+r.status+' — '+path);
    const j=await r.json();
    if(small){try{const s=JSON.stringify(j);if(s.length<CACHE_MAX)sessionStorage.setItem(sk,s)}catch{}}
    mem[path]=j;
    srcMeta[path]=offline?'cache':'network';
    return j;
  })();
  if(!fresh)inflight.set(path,p);
  try{return await p}
  finally{if(inflight.get(path)===p)inflight.delete(path)}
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
export const dataSourceKind=path=>srcMeta[path]||'unknown';
export const loadJSON=(path,small=false,fresh=false)=>cached(path,small,fresh);
export const manifest=(fresh=false)=>loadJSON(DATA_PATHS.manifest,true,fresh);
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
