// Learner progress: per-word SRS records, daily activity, sessions. Stored in IndexedDB (workspace store).
import {idb} from './store.js';
import {manifest,letterWords} from './loader.js';
const PKEY='tw.progress.v1';
const DAY=86400000;
// Leitner-style boxes (box 0 = new/again, 6 = mastered); intervals in days.
const BOX_DAYS=[0,1,3,7,14,30,60];
export const emptyProgress=()=>({words:{},days:{},totals:{sessions:0,wordsSeen:0,reviews:0},grammar:{}});
function normalizeProgress(p){if(!p||typeof p!=='object'||Array.isArray(p))return emptyProgress();return {words:p.words&&typeof p.words==='object'?p.words:{},days:p.days&&typeof p.days==='object'?p.days:{},totals:{sessions:Number(p.totals?.sessions)||0,wordsSeen:Number(p.totals?.wordsSeen)||0,reviews:Number(p.totals?.reviews)||0},grammar:p.grammar&&typeof p.grammar==='object'?p.grammar:{},mockTests:Array.isArray(p.mockTests)?p.mockTests:[],savedAt:p.savedAt||0}}
export async function loadProgress(){try{return normalizeProgress(await idb.get(PKEY))}catch(e){console.warn('progress load failed',e);return emptyProgress()}}
export async function writeProgress(p){p.savedAt=Date.now();try{await idb.set(PKEY,p)}catch(e){console.warn('progress save failed',e)}return p}
export function recordAnswer(p,wordId,quality){
  // quality: 0 forgotten, 1 shaky, 2 known
  const w=p.words[wordId]||{box:0,seen:0,right:0,wrong:0,last:0,due:0};
  w.seen++;w.last=Date.now();
  if(quality===0){w.wrong++;w.box=Math.max(0,w.box-1)}
  else{w.right++;if(quality===2)w.box=Math.min(6,w.box+1);else w.box=Math.max(0,Math.min(6,w.box))}
  w.due=Date.now()+Math.max(1,BOX_DAYS[w.box]||1)*DAY;
  p.words[wordId]=w;p.totals.reviews++;
  return w;
}
export function markSeen(p,wordId){const w=p.words[wordId]||{box:0,seen:0,right:0,wrong:0,last:0,due:0};w.seen++;w.last=Date.now();if(!w.due)w.due=Date.now()+DAY;p.words[wordId]=w;p.totals.wordsSeen++}
export function localDateKey(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');return y+'-'+m+'-'+d}
export function logMinutes(p,mins,dateKey){const k=dateKey||localDateKey();p.days[k]=(p.days[k]||0)+Math.max(0,Math.round(mins));return p.days[k]}
export const dueList=p=>{const now=Date.now();return Object.entries(p.words).filter(([,w])=>(w.due||0)<=now).map(([id])=>id)};
export function stats(p){
  const all=Object.values(p.words),n=all.length;
  const learned=all.filter(w=>w.box>=2).length,mastered=all.filter(w=>w.box>=5).length;
  const today=localDateKey();
  return {total:n,learned,mastered,due:dueList(p).length,todayMinutes:p.days[today]||0,totals:p.totals};
}
// --- Flashcards / Review word pools ---
let letterIndex=null;
async function ensureIndex(){
  if(letterIndex)return letterIndex;
  const m=await manifest();
  letterIndex=Array.isArray(m.letters)?m.letters.map(l=>l.letter):Object.keys(m.letters||{});
  return letterIndex;
}
export async function vocabPool(){
  // Lightweight pool: id, word, phonetic, pos, meaning, cefr, letter — loaded letter by letter.
  const letters=await ensureIndex(),pool=[];
  for(const L of letters){
    try{const ws=await letterWords(L);for(const w of ws){const s0=w.senses?.[0]||{};pool.push({id:w.id,word:w.word,phonetic:w.phonetic?.us||'',pos:s0.pos||'',meaning:s0.meaning_vi||'',cefr:w.cefr_level||'',letter:L})}}catch(e){console.warn('letter load failed',L,e)}
  }
  return pool;
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export async function flashcardsPool(p){
  // New-session words: least-recently-seen first, 10 max (or fewer if pool small). No repeats within a session.
  const pool=await vocabPool(),prog=p.words||{};
  const fresh=pool.filter(w=>!prog[w.id]).map(w=>w.id);
  const old=pool.filter(w=>prog[w.id]).sort((a,b)=>(prog[a.id].last||0)-(prog[b.id].last||0)).map(w=>w.id);
  return shuffle(fresh).concat(old).slice(0,10);
}
export async function reviewQueue(p){
  const pool=await vocabPool(),now=Date.now();
  const due=Object.entries(p.words).filter(([,w])=>(w.due||0)<=now)
    .sort((a,b)=>(a[1].due||0)-(b[1].due||0)).map(([id])=>id);
  const byId=new Map(pool.map(w=>[w.id,w]));return due.map(id=>byId.get(id)).filter(Boolean);
}
export async function wordById(id){const L=(id.match(/^[a-z]/)||['a'])[0].toUpperCase();try{const ws=await letterWords(L);return ws.find(w=>w.id===id)}catch{return null}}
