// Static JSON loader: fetch + memory cache + small sessionStorage cache for index files.
const mem={},CACHE_MAX=30*1024;
async function cached(path,small){
  if(mem[path])return mem[path];
  const sk='tw.cache:'+path;
  if(small){try{const s=sessionStorage.getItem(sk);if(s){const j=JSON.parse(s);mem[path]=j;return j}}catch{}}
  let r;
  try{
    r=await fetch(path,{cache:'force-cache'});
  }catch(e){
    if(typeof navigator!=='undefined'&&!navigator.onLine){
      throw new Error('Bạn đang ngoại tuyến và dữ liệu này ('+path+') chưa được tải trước trên thiết bị. Hãy kết nối mạng một lần để nạp nội dung.');
    }
    throw e;
  }
  if(!r.ok)throw new Error('HTTP '+r.status+' — '+path);
  const j=await r.json();
  if(small){try{const s=JSON.stringify(j);if(s.length<CACHE_MAX)sessionStorage.setItem(sk,s)}catch{}}
  mem[path]=j;return j;
}
export const loadJSON=(path,small=false)=>cached(path,small);
export const manifest=()=>loadJSON('data/manifest.json',true);
export const letterList=m=>Array.isArray(m?.letters)?m.letters.map(l=>typeof l==='string'?l:l.letter):Object.keys(m?.letters||{});
export const categories=()=>loadJSON('data/categories.json',true);
export const letterWords=async letter=>(await loadJSON(`data/vocabulary/${letter}.json`)).words;
export const grammarLessons=async()=>(await loadJSON('data/grammar/lessons.json',true)).lessons;
export const listeningLibrary=async()=>(await loadJSON('data/listening/listening-library.json',true)).listening;
const READING_REV='2.96.18-r6';
export const readingLibrary=async()=>(await loadJSON(`data/readings/reading-library.json?v=${READING_REV}`,true)).readings;
export const readingLibraryActive=async()=>(await readingLibrary()).filter(r=>r?.editorialStatus!=='archived-reading-part5');
export const practicePart5=async()=>(await loadJSON('data/practice/part5-sentence-completion.json',true)).questions;
export const practicePart5Active=async()=>(await practicePart5()).filter(q=>q?.editorialStatus!=='archived-duplicate');
export const robotLibrary=()=>loadJSON('data/robot/robot-library.json',true);
export const irregularVerbs=async()=>(await loadJSON('data/verbs/irregular-verbs.json',true)).verbs||[];
export const speakingBank=async()=>(await loadJSON('data/ielts/speaking-bank.json',true)).sets||[];
export const writingPrompts=async()=>(await loadJSON('data/ielts/writing-prompts.json',true)).prompts||[];
export const placementDiagnostic=()=>loadJSON('data/learning-path/placement-diagnostic.json',true);
export const relatedTerms=async()=>(await loadJSON('data/related-terms.json',true)).terms||[];
export const academicVocab=async()=>(await loadJSON('data/ielts/academic-vocab-c1-c2.json',true)).words||[];
