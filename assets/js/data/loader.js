// Static JSON loader: fetch + memory cache + small sessionStorage cache for index files.
const mem={},CACHE_MAX=30*1024;
async function cached(path,small){
  if(mem[path])return mem[path];
  const sk='tw.cache:'+path;
  if(small){try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[path]=j;return j}}catch{}}
  const r=await fetch(path,{cache:'force-cache'});
  if(!r.ok)throw new Error('HTTP '+r.status+' — '+path);
  const j=await r.json();
  if(small){try{const s=JSON.stringify(j);if(s.length<CACHE_MAX)sessionStorage.setItem(sk,s)}catch{}}
  mem[path]=j;return j;
}
export const loadJSON=(path,small=false)=>cached(path,small);
export const manifest=()=>loadJSON('data/manifest.json',true);
export const categories=()=>loadJSON('data/categories.json',true);
export const letterWords=async letter=>(await loadJSON(`data/vocabulary/${letter}.json`)).words;
export const grammarLessons=async()=>(await loadJSON('data/grammar/lessons.json',true)).lessons;
export const listeningLibrary=async()=>(await loadJSON('data/listening/listening-library.json',true)).listening;
export const readingLibrary=async()=>(await loadJSON('data/readings/reading-library.json',true)).readings;
export const practicePart5=async()=>(await loadJSON('data/practice/part5-sentence-completion.json',true)).questions;
export const robotLibrary=()=>loadJSON('data/robot/robot-library.json',true);
