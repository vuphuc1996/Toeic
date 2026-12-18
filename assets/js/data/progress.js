// Learner progress: per-word SRS records, daily activity, sessions. Stored in IndexedDB (workspace store).
import {idb} from './store.js';
import {manifest,letterList,letterWords} from './loader.js';
export const PKEY='tw.progress.v1';
const DAY=86400000;
// Leitner-style boxes (box 0 = new/again, 6 = mastered); intervals in days.
const BOX_DAYS=[0,1,3,7,14,30,60];
export const emptyProgress=()=>({words:{},days:{},totals:{sessions:0,wordsSeen:0,reviews:0},grammar:{},grammarScore:{},grammarPartial:{},listeningDone:{},listeningScore:{},readingDone:{},readingScore:{},roadmap:{},roadmapScore:{},roadmapAns:{},roadmapSel:null,speakingDone:{},p5Wrong:{},mockWrong:{},mockHistory:[],mockTests:[],placement:null});
function normalizeProgress(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return emptyProgress();
  return {
    words:p.words&&typeof p.words==='object'?p.words:{},
    days:p.days&&typeof p.days==='object'?p.days:{},
    totals:{sessions:Number(p.totals?.sessions)||0,wordsSeen:Number(p.totals?.wordsSeen)||0,reviews:Number(p.totals?.reviews)||0},
    grammar:p.grammar&&typeof p.grammar==='object'?p.grammar:{},
    grammarScore:p.grammarScore&&typeof p.grammarScore==='object'?p.grammarScore:{},
    grammarPartial:p.grammarPartial&&typeof p.grammarPartial==='object'&&!Array.isArray(p.grammarPartial)?p.grammarPartial:{},
    roadmap:p.roadmap&&typeof p.roadmap==='object'?p.roadmap:{},
    roadmapScore:p.roadmapScore&&typeof p.roadmapScore==='object'?p.roadmapScore:{},
    roadmapAns:p.roadmapAns&&typeof p.roadmapAns==='object'?p.roadmapAns:{},
    roadmapSel:typeof p.roadmapSel==='string'?p.roadmapSel:null,
    speakingDone:p.speakingDone&&typeof p.speakingDone==='object'?p.speakingDone:{},
    listeningDone:p.listeningDone&&typeof p.listeningDone==='object'?p.listeningDone:{},
    listeningScore:p.listeningScore&&typeof p.listeningScore==='object'?p.listeningScore:{},
    readingDone:p.readingDone&&typeof p.readingDone==='object'?p.readingDone:{},
    readingScore:p.readingScore&&typeof p.readingScore==='object'?p.readingScore:{},
    p5Wrong:p.p5Wrong&&typeof p.p5Wrong==='object'?p.p5Wrong:{},
    mockWrong:p.mockWrong&&typeof p.mockWrong==='object'&&!Array.isArray(p.mockWrong)?p.mockWrong:{},
    mockHistory:Array.isArray(p.mockHistory)?p.mockHistory:[],
    mockTests:Array.isArray(p.mockTests)?p.mockTests:[],
    placement:p.placement&&typeof p.placement==='object'?p.placement:null,
    savedAt:p.savedAt||0
  };
}
export async function loadProgress(){try{return normalizeProgress(await idb.get(PKEY))}catch(e){console.warn('progress load failed',e);return emptyProgress()}}
export async function writeProgress(p){p.savedAt=Date.now();await idb.set(PKEY,p);return p}
export function recordAnswer(p,wordId,quality,meta={}){
  // quality: 0 forgotten, 1 shaky, 2 known
  const w=p.words[wordId]||{box:0,seen:0,right:0,wrong:0,last:0,due:0};
  const hintUsed=!!meta?.hintUsed;
  const effQuality=hintUsed&&quality>0?1:quality;
  w.seen=(Number(w.seen)||0)+1;w.last=Date.now();
  w.lastResult=effQuality===0?0:1;
  w.lastHintUsed=hintUsed;
  if(effQuality===0){
    w.wrong=(Number(w.wrong)||0)+1;
    w.box=Math.max(0,(Number(w.box)||0)-1);
  }else{
    w.right=(Number(w.right)||0)+1;
    if(hintUsed){
      w.assistedRight=(Number(w.assistedRight)||0)+1;
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
    }else if(effQuality===2){
      w.box=Math.min(6,(Number(w.box)||0)+1);
      w.independentRight=(Number(w.independentRight)||0)+1;
    }else{
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
      if(meta?.recovered)w.recoveredCount=(Number(w.recoveredCount)||0)+1;
    }
  }
  w.due=Date.now()+Math.max(1,BOX_DAYS[w.box]||1)*DAY;
  p.words[wordId]=w;p.totals.reviews=(Number(p.totals.reviews)||0)+1;
  return w;
}
export function markSeen(p,wordId){const w=p.words[wordId]||{box:0,seen:0,right:0,wrong:0,last:0,due:0};w.seen=(Number(w.seen)||0)+1;w.last=Date.now();if(!w.due)w.due=Date.now()+DAY;p.words[wordId]=w;p.totals.wordsSeen=(Number(p.totals.wordsSeen)||0)+1}
export function localDateKey(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');return y+'-'+m+'-'+d}
export function logMinutes(p,mins,dateKey){const k=dateKey||localDateKey();p.days[k]=(p.days[k]||0)+Math.max(0,Math.round(mins));return p.days[k]}
export const dueList=p=>{const now=Date.now();return Object.entries(p?.words||{}).filter(([,w])=>(w.due||0)<=now).map(([id])=>id)};
export function stats(p){
  const all=Object.values(p?.words||{}),n=all.length;
  const viewedOnly=all.filter(w=>(w.seen||0)>0&&!(w.right||0)&&!(w.wrong||0)).length;
  const tested=all.filter(w=>(w.right||0)+(w.wrong||0)>0).length;
  const weak=all.filter(w=>(w.wrong||0)>0&&((w.box||0)<5||w.lastResult===0)).length;
  const developing=all.filter(w=>(w.box||0)>=2&&(w.box||0)<5).length;
  const independent=all.filter(w=>{
    const indep=Number(w.independentRight)||0;
    const assist=Number(w.assistedRight)||0;
    if(indep>0)return true;
    return (Number(w.right)||0)>assist&&w.lastResult!==0;
  }).length;
  const assisted=all.filter(w=>(Number(w.assistedRight)||0)>0&&(Number(w.independentRight)||0)===0).length;
  const learned=all.filter(w=>w.box>=2).length,mastered=all.filter(w=>(w.box||0)>=5&&w.lastResult!==0).length;
  const today=localDateKey();
  return {total:n,learned,mastered,viewedOnly,tested,independent,assisted,weak,developing,due:dueList(p||{words:{}}).length,todayMinutes:(p?.days||{})[today]||0,totals:(p?.totals)||{sessions:0,wordsSeen:0,reviews:0}};
}
// --- Flashcards / Review word pools ---
let letterIndex=null;
async function ensureIndex(){
  if(letterIndex)return letterIndex;
  const m=await manifest();
  letterIndex=letterList(m);
  return letterIndex;
}
export async function vocabPool(){
  // Lightweight pool: id, word, phonetic, pos, meaning, cefr, letter — loaded letter by letter.
  const letters=await ensureIndex(),pool=[];
  for(const L of letters){
    try{const ws=await letterWords(L);for(const w of ws){const s0=w.senses?.[0]||{};pool.push({id:w.id,word:w.word,phonetic:w.phonetic?.us||'',pos:s0.pos||'',meaning:s0.meaning_vi||'',definition:s0.definition_en||'',tips:w.tips||w.tip||'',cefr:w.cefr_level||'',example:w.examples?.[0]||null,topics:w.topics||[],letter:L})}}catch(e){console.warn('letter load failed',L,e)}
  }
  return pool;
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export async function flashcardsPool(p,opts={}){
  // New-session words: least-recently-seen first, 10 max. Supports optional topic & cefr filter.
  const all=await vocabPool(),prog=p?.words||{};
  let pool=all;
  if(opts.topic&&opts.topic!=='Tất cả')pool=pool.filter(w=>(w.topics||[]).includes(opts.topic));
  if(opts.cefr&&opts.cefr!=='Tất cả')pool=pool.filter(w=>w.cefr===opts.cefr);
  if(pool.length<10)pool=all;
  const fresh=pool.filter(w=>!prog[w.id]).map(w=>w.id);
  const old=pool.filter(w=>prog[w.id]).sort((a,b)=>(prog[a.id].last||0)-(prog[b.id].last||0)).map(w=>w.id);
  return shuffle(fresh).concat(old).slice(0,10);
}
export async function reviewQueue(p){
  const pool=await vocabPool(),now=Date.now();
  const due=Object.entries(p?.words||{}).filter(([,w])=>(w.due||0)<=now)
    .sort((a,b)=>(a[1].due||0)-(b[1].due||0)).map(([id])=>id);
  const byId=new Map(pool.map(w=>[w.id,w]));return due.map(id=>byId.get(id)).filter(Boolean);
}
export async function wordById(id){const L=(id.match(/^[a-z]/)||['a'])[0].toUpperCase();try{const ws=await letterWords(L);return ws.find(w=>w.id===id)}catch{return null}}
