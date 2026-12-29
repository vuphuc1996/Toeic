// Learner progress: per-word SRS records, daily activity, sessions. Stored in IndexedDB (workspace store).
import {idb} from './store.js';
import {manifest,letterList,letterWords,onDataCacheReset} from './loader.js';
export const PKEY='tw.progress.v1';
const DAY=86400000;
// Leitner-style boxes (box 0 = new/again, 6 = mastered); intervals in days.
const BOX_DAYS=[0,1,3,7,14,30,60];
export const emptyProgress=()=>({words:{},days:{},totals:{sessions:0,wordsSeen:0,reviews:0},grammar:{},grammarScore:{},grammarPartial:{},grammarExercises:{},listeningDone:{},listeningScore:{},readingDone:{},readingScore:{},roadmap:{},roadmapScore:{},roadmapAns:{},roadmapSel:null,foundationAns:{},speakingDone:{},p5Wrong:{},mockWrong:{},mockHistory:[],mockTests:[],placement:null});
function normalizeProgress(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return emptyProgress();
  return {
    words:p.words&&typeof p.words==='object'?p.words:{},
    days:p.days&&typeof p.days==='object'?p.days:{},
    totals:{sessions:Number(p.totals?.sessions)||0,wordsSeen:Number(p.totals?.wordsSeen)||0,reviews:Number(p.totals?.reviews)||0},
    grammar:p.grammar&&typeof p.grammar==='object'?p.grammar:{},
    grammarScore:p.grammarScore&&typeof p.grammarScore==='object'?p.grammarScore:{},
    grammarPartial:p.grammarPartial&&typeof p.grammarPartial==='object'&&!Array.isArray(p.grammarPartial)?p.grammarPartial:{},
    grammarExercises:p.grammarExercises&&typeof p.grammarExercises==='object'&&!Array.isArray(p.grammarExercises)?p.grammarExercises:{},
    roadmap:p.roadmap&&typeof p.roadmap==='object'?p.roadmap:{},
    roadmapScore:p.roadmapScore&&typeof p.roadmapScore==='object'?p.roadmapScore:{},
    roadmapAns:p.roadmapAns&&typeof p.roadmapAns==='object'?p.roadmapAns:{},
    roadmapSel:typeof p.roadmapSel==='string'?p.roadmapSel:null,
    foundationAns:p.foundationAns&&typeof p.foundationAns==='object'&&!Array.isArray(p.foundationAns)?p.foundationAns:{},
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
let progressReadState='idle',progressLoadFailed=false,progressLoadError='';
export function getProgressLoadStatus(){return {state:progressReadState,failed:progressLoadFailed,error:progressLoadError}}
export function isProgressWriteBlocked(){return progressLoadFailed}
export async function loadProgress(){
  try{
    const raw=await idb.get(PKEY);
    progressLoadFailed=false;
    progressLoadError='';
    if(raw===undefined||raw===null){
      progressReadState='empty';
      return emptyProgress();
    }
    progressReadState='ok';
    return normalizeProgress(raw);
  }catch(e){
    progressLoadFailed=true;
    progressLoadError=String(e?.message||e||'IDB_READ_FAILED');
    progressReadState='error';
    console.warn('progress load failed',e);
    return emptyProgress();
  }
}
export async function writeProgress(p,opts={}){
  if(progressLoadFailed&&opts?.allowOverwriteOnLoadError!==true){
    const err=new Error('Không thể ghi tiến độ khi chưa đọc được dữ liệu IndexedDB trước đó ('+(progressLoadError||'IDB_READ_FAILED')+').');
    err.code='PROGRESS_READ_UNCERTAIN';
    throw err;
  }
  p.savedAt=Date.now();
  await idb.set(PKEY,p);
  if(opts?.allowOverwriteOnLoadError===true){
    progressLoadFailed=false;
    progressLoadError='';
    progressReadState='ok';
  }
  return p;
}
export function recordAnswer(p,wordId,quality,meta={}){
  // quality: 0 forgotten/wrong, 1 shaky/assisted/recovered, 2 known independently
  const prev=p.words[wordId];
  const w=prev?{...prev}:{box:0,seen:0,right:0,wrong:0,last:0,due:0};
  const hintUsed=!!meta?.hintUsed;
  const isRecovered=!!meta?.recovered;
  const effQuality=(hintUsed||isRecovered)&&quality>0?1:quality;
  w.seen=(Number(w.seen)||0)+1;
  w.last=Date.now();
  w.lastResult=effQuality===0?0:1;
  w.lastQuality=effQuality;
  w.lastHintUsed=hintUsed;
  w.lastRecovered=effQuality>0&&isRecovered;
  w.classificationVersion=2;

  if(effQuality===0){
    w.wrong=(Number(w.wrong)||0)+1;
    w.box=Math.max(0,(Number(w.box)||0)-1);
    w.lastRecovered=false;
    w.lastClassification='wrong';
  }else{
    w.right=(Number(w.right)||0)+1;
    if(isRecovered&&hintUsed){
      w.recoveredCount=(Number(w.recoveredCount)||0)+1;
      w.assistedRight=(Number(w.assistedRight)||0)+1;
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
      w.lastClassification='recovered_assisted';
    }else if(isRecovered){
      w.recoveredCount=(Number(w.recoveredCount)||0)+1;
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
      w.lastClassification='recovered';
    }else if(hintUsed){
      w.assistedRight=(Number(w.assistedRight)||0)+1;
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
      w.lastClassification='assisted';
    }else if(effQuality===2){
      w.box=Math.min(6,(Number(w.box)||0)+1);
      w.independentRight=(Number(w.independentRight)||0)+1;
      w.lastClassification='independent';
    }else{
      w.box=Math.max(0,Math.min(6,(Number(w.box)||0)));
      w.shakyRight=(Number(w.shakyRight)||0)+1;
      w.lastClassification='shaky';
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

// Single source of truth for vocabulary SRS classification (unique-word counts; overlapping behavior buckets documented explicitly).
export function summarizeVocabProgress(wordsMap={}){
  const all=Object.values(wordsMap||{});
  let viewedOnly=0,tested=0,independent=0,assisted=0,recovered=0,shaky=0,unclassifiedLegacy=0,weak=0,developing=0,learned=0,mastered=0;
  let rightAttempts=0,wrongAttempts=0,independentAttempts=0,assistedAttempts=0,recoveredAttempts=0,shakyAttempts=0;

  for(const w of all){
    if(!w||typeof w!=='object')continue;
    const seen=Number(w.seen)||0;
    const right=Number(w.right)||0;
    const wrong=Number(w.wrong)||0;
    const box=Number(w.box)||0;
    const indep=Number(w.independentRight)||0;
    const assist=Number(w.assistedRight)||0;
    const recov=Number(w.recoveredCount)||0;
    const sh=Number(w.shakyRight)||0;

    rightAttempts+=right;
    wrongAttempts+=wrong;
    independentAttempts+=indep;
    assistedAttempts+=assist;
    recoveredAttempts+=recov;
    shakyAttempts+=sh;

    if(seen>0&&right===0&&wrong===0)viewedOnly++;
    if(right+wrong>0)tested++;
    if(indep>0)independent++;
    if(assist>0)assisted++;
    if(recov>0)recovered++;
    if(sh>0)shaky++;
    if(right>0&&indep===0&&assist===0&&recov===0&&sh===0)unclassifiedLegacy++;
    if(wrong>0&&(box<5||w.lastResult===0))weak++;
    if(box>=2&&box<5)developing++;
    if(box>=2)learned++;
    if(box>=5&&w.lastResult!==0)mastered++;
  }

  return {
    total:all.length,
    viewedOnly,
    tested,
    independent,
    assisted,
    recovered,
    shaky,
    unclassifiedLegacy,
    weak,
    developing,
    learned,
    mastered,
    attemptTotals:{
      right:rightAttempts,
      wrong:wrongAttempts,
      independentRight:independentAttempts,
      assistedRight:assistedAttempts,
      recoveredCount:recoveredAttempts,
      shakyRight:shakyAttempts
    }
  };
}

export function stats(p){
  const vb=summarizeVocabProgress(p?.words);
  const today=localDateKey();
  return {
    ...vb,
    due:dueList(p||{words:{}}).length,
    todayMinutes:(p?.days||{})[today]||0,
    totals:(p?.totals)||{sessions:0,wordsSeen:0,reviews:0}
  };
}
// --- Flashcards / Review word pools ---
let letterIndex=null;
onDataCacheReset(()=>{letterIndex=null});
async function ensureIndex(){
  if(letterIndex)return letterIndex;
  const m=await manifest();
  letterIndex=letterList(m);
  return letterIndex;
}
let lastVocabPoolStatus={okLetters:0,totalLetters:0,failedLetters:[],partial:false,error:''};
export function getLastVocabPoolStatus(){return {okLetters:lastVocabPoolStatus.okLetters,totalLetters:lastVocabPoolStatus.totalLetters,failedLetters:[...lastVocabPoolStatus.failedLetters],partial:!!lastVocabPoolStatus.partial,error:lastVocabPoolStatus.error}}
export async function retryVocabPool(){return vocabPool()}
export async function vocabPool(){
  // Lightweight pool: id, word, phonetic, pos, meaning, cefr, letter — loaded concurrently with deterministic A-Z order.
  const letters=await ensureIndex();
  const failed=[];
  const chunks=await Promise.all(letters.map(async L=>{
    try{
      const ws=await letterWords(L);
      const out=[];
      for(const w of ws){
        const s0=w.senses?.[0]||{};
        out.push({id:w.id,word:w.word,phonetic:w.phonetic?.us||'',pos:s0.pos||'',meaning:s0.meaning_vi||'',definition:s0.definition_en||'',tips:w.tips||w.tip||'',cefr:w.cefr_level||'',example:w.examples?.[0]||null,topics:w.topics||[],letter:L});
      }
      return out;
    }catch(e){
      console.warn('letter load failed',L,e);
      failed.push(L);
      return [];
    }
  }));
  const pool=chunks.flat();
  failed.sort();
  const isPartial=failed.length>0&&failed.length<letters.length;
  lastVocabPoolStatus={
    okLetters:letters.length-failed.length,
    totalLetters:letters.length,
    failedLetters:failed,
    partial:isPartial,
    error:failed.length?`Không tải được ${failed.length}/${letters.length} nhóm từ vựng (${failed.join(', ')}).`:''
  };
  if(letters.length>0&&failed.length===letters.length){
    const err=new Error(lastVocabPoolStatus.error||'Không tải được kho từ vựng.');
    err.code='VOCAB_POOL_LOAD_FAILED';
    err.failedLetters=[...failed];
    throw err;
  }
  return pool;
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export async function flashcardsCandidates(p,opts={}){
  // Ordered candidate IDs within filter: fresh (shuffled) first, then old least-recently-seen first. Never pads outside filters.
  const all=Array.isArray(opts.pool)?opts.pool:await vocabPool(),prog=p?.words||{};
  let pool=all;
  if(opts.topic&&opts.topic!=='Tất cả')pool=pool.filter(w=>(w.topics||[]).includes(opts.topic));
  if(opts.cefr&&opts.cefr!=='Tất cả')pool=pool.filter(w=>w.cefr===opts.cefr);
  const fresh=pool.filter(w=>!prog[w.id]).map(w=>w.id);
  const old=pool.filter(w=>prog[w.id]).sort((a,b)=>(prog[a.id].last||0)-(prog[b.id].last||0)).map(w=>w.id);
  return shuffle(fresh).concat(old);
}
export async function flashcardsPool(p,opts={}){
  // Bounded up to opts.limit (default 10) for callers needing a pre-sized list.
  const candidates=await flashcardsCandidates(p,opts);
  const limit=opts.limit===Infinity||opts.all?candidates.length:Math.max(0,Number.isFinite(Number(opts.limit))?Number(opts.limit):10);
  return candidates.slice(0,limit);
}
export async function reviewQueue(p){
  const pool=await vocabPool(),now=Date.now();
  const due=Object.entries(p?.words||{}).filter(([,w])=>(w.due||0)<=now)
    .sort((a,b)=>(a[1].due||0)-(b[1].due||0)).map(([id])=>id);
  const byId=new Map(pool.map(w=>[w.id,w]));return due.map(id=>byId.get(id)).filter(Boolean);
}
export async function wordById(id){const L=(id.match(/^[a-z]/)||['a'])[0].toUpperCase();try{const ws=await letterWords(L);return ws.find(w=>w.id===id)}catch{return null}}
