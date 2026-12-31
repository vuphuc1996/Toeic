// Shared screen helpers and partials.
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {ctx} from './screens.js';
import {
  CURRENT_LISTENING_DATA_REV as LOADER_CURRENT_LISTENING_REV,
  WSG_CHOICE_ORDER_REV as LOADER_WSG_REV,
  WSH_QID_DATA_REV as LOADER_WSH_REV,
  LEGACY_PRESERVED_REV as LOADER_LEGACY_PRESERVED_REV,
  LEGACY_LISTENING_PATH as LOADER_LEGACY_LISTENING_PATH,
  VERSIONED_LISTENING_PATH_2967 as LOADER_VERSIONED_LISTENING_PATH_2967,
  VERSIONED_LISTENING_PATH_2968 as LOADER_VERSIONED_LISTENING_PATH_2968,
  SUPPORTED_LISTENING_DATASET_REVS,
  SUPPORTED_LISTENING_CHOICE_REVS,
  RUNTIME_LISTENING_CAPABILITIES
} from '../data/loader.js';

export const head=(t,s,x='')=>`<div class="page-h"><div><h1>${esc(t)}</h1><p class="mut">${esc(s)}</p></div>${x}</div>`;
export const demo=`<span class="badge">${icon('info',14)} Bản thử nghiệm</span>`;
export const chips=(n,l,c,act='chip')=>`<div class="chips" role="group" aria-label="${esc(n)}">${l.map(x=>`<button class="chip" aria-pressed="${x===c}" data-act="${act}" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
export const bar=(p,l='')=>`<div class="bar" role="progressbar" aria-label="${esc(l)}" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" style="--v:${Math.min(100,Math.max(0,p))}%"><i></i></div>`;
export const empty=(t,m,b='')=>`<div class="empty card"><span class="ico">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p>${b}</div>`;
export const loading=m=>`<div class="empty card" role="status"><span class="sk" style="width:52px;height:52px;border-radius:50%"></span><b>${esc(m)}</b></div>`;
export const badData=(t,m)=>`<div class="empty card" role="alert"><span class="ico" style="background:#fde9e7;color:var(--err)">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p><button class="btn" data-act="retry">Thử lại</button></div>`;
export const lnk=(r,t,c='')=>`<a class="btn ${c}" href="#/${r}">${esc(t)}</a>`;

export function isValidPerm(perm, n){
  if(!Array.isArray(perm)||perm.length!==n||n<0)return false;
  const seen=new Set();
  for(const v of perm){
    if(!Number.isInteger(v)||v<0||v>=n||seen.has(v))return false;
    seen.add(v);
  }
  return seen.size===n;
}
export function randomPerm(n){
  const arr=Array.from({length:n},(_,i)=>i);
  for(let i=n-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    const t=arr[i];arr[i]=arr[j];arr[j]=t;
  }
  return arr;
}

let tok=0,activeSeq=null,speechPauseTimer=null,speechWatchdogToken=0,currentUtterance=null,currentVoiceCleanup=null;

function ttsErrorMessage(code){
  if(code==='unsupported')return 'Trình duyệt/thiết bị này không hỗ trợ Web Speech API (TTS).';
  if(code==='no_voices')return 'Thiết bị chưa có giọng đọc tiếng Anh khả dụng hoặc trình phát không khởi chạy được.';
  if(code==='not-allowed'||code==='audio-busy')return 'Trình duyệt đang chặn hoặc thiết bị âm thanh đang bận. Hãy chạm lại nút Phát để cấp phép.';
  if(code==='interrupted'||code==='canceled')return 'Quá trình phát audio đã bị gián đoạn trước khi hoàn tất.';
  if(code==='empty_queue')return 'Bài nghe này chưa có nội dung để đọc.';
  return 'Không thể phát audio bằng giọng đọc trình duyệt (TTS).';
}

export function getTtsSupport(){
  const synth=(typeof window!=='undefined'&&'speechSynthesis' in window&&window.speechSynthesis)?window.speechSynthesis:null;
  const supported=Boolean(synth&&typeof SpeechSynthesisUtterance!=='undefined');
  let voices=[];
  if(supported){
    try{voices=synth.getVoices()||[]}catch{voices=[]}
  }
  const enVoices=voices.filter(v=>/^en/i.test(v?.lang||''));
  return {supported,voices,hasVoices:voices.length>0,enVoiceCount:enVoices.length};
}

export function subscribeTtsVoices(cb){
  const synth=(typeof window!=='undefined'&&'speechSynthesis' in window&&window.speechSynthesis)?window.speechSynthesis:null;
  if(!synth||typeof cb!=='function')return ()=>{};
  const handler=()=>{try{cb(getTtsSupport())}catch{}};
  if(typeof synth.addEventListener==='function'){
    synth.addEventListener('voiceschanged',handler);
    return ()=>{try{synth.removeEventListener('voiceschanged',handler)}catch{}};
  }
  const prev=synth.onvoiceschanged;
  synth.onvoiceschanged=e=>{try{prev?.call(synth,e)}catch{}handler()};
  return ()=>{if(synth.onvoiceschanged===handler)synth.onvoiceschanged=prev||null};
}

function clearTtsTimersAndListeners(){
  if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}
  speechWatchdogToken++;
  if(currentVoiceCleanup){try{currentVoiceCleanup()}catch{}currentVoiceCleanup=null}
  if(currentUtterance){
    try{
      currentUtterance.onstart=null;
      currentUtterance.onend=null;
      currentUtterance.onerror=null;
    }catch{}
    currentUtterance=null;
  }
}

export function speakWord(text,rate=1,{onStart,onDone,onErr,lang='en-US',noVoiceTimeoutMs=1400,silentToast=false}={}){
  const cur=++tok;
  activeSeq=null;
  clearTtsTimersAndListeners();
  const sup=getTtsSupport();
  if(!sup.supported){
    const err={code:'unsupported',message:ttsErrorMessage('unsupported')};
    onErr?.(err);
    if(!silentToast)toast({type:'error',title:'Không đọc được',msg:err.message});
    return false;
  }
  try{speechSynthesis.cancel()}catch{}
  const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;
  currentUtterance=u;
  let settled=false;
  const finishCleanup=()=>{settled=true;speechWatchdogToken++;if(currentUtterance===u){currentUtterance=null}if(currentVoiceCleanup){try{currentVoiceCleanup()}catch{}currentVoiceCleanup=null}};
  u.onstart=()=>{if(cur!==tok)return;settled=true;speechWatchdogToken++;onStart?.()};
  u.onend=()=>{if(cur!==tok)return;finishCleanup();onDone?.()};
  u.onerror=e=>{
    if(cur!==tok)return;
    finishCleanup();
    const code=e?.error||'synthesis_failed';
    onErr?.({code,message:ttsErrorMessage(code),event:e});
  };
  try{speechSynthesis.speak(u)}catch(e){
    if(cur===tok){finishCleanup();onErr?.({code:'synthesis_failed',message:ttsErrorMessage('synthesis_failed'),error:e})}
    return false;
  }
  if(!settled&&cur===tok&&!sup.hasVoices&&noVoiceTimeoutMs>0){
    const wTok=++speechWatchdogToken;
    currentVoiceCleanup=subscribeTtsVoices(next=>{
      if(cur!==tok||!next.hasVoices)return;
      if(speechWatchdogToken===wTok)speechWatchdogToken++;
    });
    setTimeout(()=>{
      if(speechWatchdogToken!==wTok||cur!==tok||settled)return;
      const latest=getTtsSupport();
      if(latest.hasVoices)return;
      tok++;
      finishCleanup();
      try{speechSynthesis.cancel()}catch{}
      onErr?.({code:'no_voices',message:ttsErrorMessage('no_voices')});
    },noVoiceTimeoutMs);
  }
  return true;
}

const ABBR_RE=/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Ave|Rd|Co|Inc|Ltd|Corp|Dept|No|Fig|vs|etc|e\.g|i\.e|a\.m|p\.m|U\.S|U\.K)\./gi;
function protectText(raw){
  let s=String(raw||'').replace(/\s+/g,' ').trim();
  if(!s)return '';
  s=s.replace(ABBR_RE,m=>m.replace(/\./g,'\uE002'));
  s=s.replace(/(?<=\d),(?=\d)/g,'\uE001');
  s=s.replace(/(?<=\d)\.(?=\d)/g,'\uE002');
  s=s.replace(/(?<=\d):(?=\d)/g,'\uE003');
  s=s.replace(/\.{3,}/g,'.');
  return s;
}
function restoreText(s){
  return String(s||'').replace(/\uE001/g,',').replace(/\uE002/g,'.').replace(/\uE003/g,':').trim();
}
function splitClauseChunks(sent){
  const clean=restoreText(sent);
  if(!clean)return [];
  const rawParts=sent.split(/(?<=[,;:\u2014\u2013])\s+/);
  if(rawParts.length<=1)return [{text:clean,pauseType:'sent'}];
  const merged=[];
  for(const part of rawParts){
    const p=part.trim();
    if(!p)continue;
    if(merged.length){
      const prev=merged[merged.length-1];
      const prevText=restoreText(prev);
      const curText=restoreText(p);
      const isShortIntro=/^(?:hi|hello|hey|oh|well|yes|no|actually|sorry|sure|excuse me|good morning|good afternoon|however|meanwhile|unfortunately|fortunately)[,;:]$/i.test(prevText);
      if(!isShortIntro&&(prevText.length<12||curText.length<12)){
        merged[merged.length-1]=prev+' '+p;
        continue;
      }
    }
    merged.push(p);
  }
  return merged.map((m,i)=>{
    const txt=restoreText(m).replace(/^[.,;:!?\u2014\u2013-]+$/,'').trim();
    if(!txt)return null;
    const isLast=i===merged.length-1;
    const pType=isLast?'sent':(/[;:]$/.test(txt)?'semi':'comma');
    return {text:txt,pauseType:pType};
  }).filter(Boolean);
}

export function splitSpeechChunks(text, basePauseMs=700){
  const p=protectText(text);
  if(!p)return [];
  const sents=p.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
  const out=[];
  sents.forEach((s,si)=>{
    const chunks=splitClauseChunks(s);
    const endCh=restoreText(s).slice(-1);
    const sentPause=endCh==='?'||endCh==='!'?550:600;
    chunks.forEach((c,ci)=>{
      const isEndChunk=ci===chunks.length-1;
      const isEndSeg=si===sents.length-1&&isEndChunk;
      let wait=300;
      if(c.pauseType==='semi')wait=360;
      else if(c.pauseType==='sent')wait=isEndSeg?Math.max(sentPause,basePauseMs):sentPause;
      out.push({text:c.text,pauseAfterMs:wait});
    });
  });
  return out;
}

const DIALOGUE_LINE_RE=/^(M|W|Man|Woman|Narrator|Announcer|Speaker\s*[A-Z0-9]+|[A-Z][a-zA-Z]{1,18}):\s*(.+)$/;
export function parseDialogueTurns(seg){
  const spRaw=String(seg?.speaker||'').trim();
  const txt=String(seg?.text||'').trim();
  if(!txt)return [];
  const lines=txt.split(/\n+/).map(l=>l.trim()).filter(Boolean);
  const turns=[];
  let curSpeaker=spRaw;
  for(const line of lines){
    const m=line.match(DIALOGUE_LINE_RE);
    if(m){
      const tag=m[1].trim();
      curSpeaker=tag==='M'?'Man':tag==='W'?'Woman':tag;
      turns.push({speaker:curSpeaker,voice:seg?.voice||'',text:m[2].trim()});
    }else if(line){
      turns.push({speaker:curSpeaker&&curSpeaker.toLowerCase()!=='dialogue'?curSpeaker:'Speaker',voice:seg?.voice||'',text:line});
    }
  }
  return turns;
}

const FEMALE_NAME_RE=/^(?:w|woman|female|speaker a|speaker 1|ms\.|mrs\.|maya|priya|nora|mia|lena|erin|hr coordinator)$/i;
const MALE_NAME_RE=/^(?:m|man|male|speaker b|speaker 2|mr\.|daniel|leo|ethan|mark|alex|noah|luis)$/i;
function resolveTurnVoiceSlot(speaker, explicitVoice, speakerSlots){
  const ev=String(explicitVoice||'').toLowerCase();
  if(ev==='narrator'||ev==='male'||ev==='female'||ev==='third')return ev;
  const key=String(speaker||'speaker').trim().toLowerCase();
  if(key==='narrator')return 'narrator';
  if(speakerSlots.has(key))return speakerSlots.get(key);
  let slot;
  if(FEMALE_NAME_RE.test(key))slot='female';
  else if(MALE_NAME_RE.test(key))slot='male';
  else{
    const used=[...speakerSlots.values()];
    slot=used.length===0?'female':used.length===1?(used[0]==='female'?'male':'female'):'third';
  }
  speakerSlots.set(key,slot);
  return slot;
}

function pickSpeakerProfile(item, voices){
  const g=String(item?.voice||'').toLowerCase(),sp=String(item?.speaker||'').toLowerCase();
  const enVoices=(voices||[]).filter(v=>/^en/i.test(v.lang||''));
  const fVoice=enVoices.find(v=>/female|samantha|victoria|karen|zira|aria|jenny|libby|google us english/i.test(v.name))||enVoices[0]||null;
  const mVoice=enVoices.find(v=>v!==fVoice&&/male|daniel|alex|david|guy|ryan|mark|christopher|google uk english male/i.test(v.name))||enVoices.find(v=>v!==fVoice)||fVoice;
  const tVoice=enVoices.find(v=>v!==fVoice&&v!==mVoice)||mVoice||fVoice;
  const singleVoice=enVoices.length<=1;
  if(g==='male'||MALE_NAME_RE.test(sp))return {voice:mVoice,pitch:singleVoice||mVoice===fVoice?0.96:1.0};
  if(g==='female'||FEMALE_NAME_RE.test(sp))return {voice:fVoice,pitch:singleVoice||mVoice===fVoice?1.04:1.0};
  if(g==='third'||/speaker [c3]|manager|supervisor|clerk|receptionist/i.test(sp))return {voice:tVoice,pitch:singleVoice||tVoice===fVoice?1.02:1.0};
  return {voice:enVoices[0]||null,pitch:1.0};
}

function expandQueueItems(raw, defaultPauseMs){
  const expanded=[];
  for(const x of raw){
    const obj=typeof x==='object'&&x!==null?x:{text:String(x??'')};
    const txt=String(obj.text??'').trim();
    if(!txt)continue;
    if(obj.noSplit){
      expanded.push({text:txt,speaker:obj.speaker||'',voice:obj.voice||'',pitch:obj.pitch,pauseAfterMs:typeof obj.pauseAfterMs==='number'?obj.pauseAfterMs:defaultPauseMs});
      continue;
    }
    const basePause=typeof obj.pauseAfterMs==='number'?obj.pauseAfterMs:defaultPauseMs;
    const chunks=splitSpeechChunks(txt,basePause);
    if(!chunks.length)continue;
    chunks.forEach((c,ci)=>{
      const isLast=ci===chunks.length-1;
      expanded.push({
        text:c.text,
        speaker:obj.speaker||'',
        voice:obj.voice||'',
        pitch:obj.pitch,
        pauseAfterMs:isLast?Math.max(c.pauseAfterMs,basePause):c.pauseAfterMs
      });
    });
  }
  return expanded;
}

function runSequenceStep(seq){
  if(!activeSeq||activeSeq.id!==seq.id||seq.paused)return;
  if(seq.idx>=seq.queue.length){
    const cb=seq.onDone;
    clearTtsTimersAndListeners();
    activeSeq=null;
    cb?.();
    return;
  }
  const curIdx=seq.idx;
  seq.currentIdx=curIdx;
  const item=seq.queue[seq.idx++];
  const sup=getTtsSupport();
  const u=new SpeechSynthesisUtterance(item.text);
  u.lang=seq.lang;u.rate=seq.rate;
  const prof=pickSpeakerProfile(item,sup.voices);
  if(prof.voice)u.voice=prof.voice;
  u.pitch=typeof item.pitch==='number'?item.pitch:prof.pitch;
  const wait=typeof item.pauseAfterMs==='number'?item.pauseAfterMs:seq.pauseMs;
  clearTtsTimersAndListeners();
  currentUtterance=u;
  let stepSettled=false;
  seq.onStep?.({step:curIdx+1,total:seq.queue.length,speaker:item.speaker||''});
  u.onstart=()=>{
    if(!activeSeq||activeSeq.id!==seq.id||seq.paused)return;
    stepSettled=true;
    seq.ttsAlive=true;
    seq.startedStep=curIdx;
    speechWatchdogToken++;
    if(currentVoiceCleanup){try{currentVoiceCleanup()}catch{}currentVoiceCleanup=null}
    seq.onStart?.({step:curIdx+1,total:seq.queue.length,speaker:item.speaker||''});
  };
  u.onend=()=>{
    if(!activeSeq||activeSeq.id!==seq.id||seq.paused)return;
    stepSettled=true;
    seq.ttsAlive=true;
    clearTtsTimersAndListeners();
    if(seq.idx<seq.queue.length){
      const pauseSeqId=seq.id;
      speechPauseTimer=setTimeout(()=>{speechPauseTimer=null;if(activeSeq&&activeSeq.id===pauseSeqId)runSequenceStep(seq)},wait);
    }else{
      const cb=seq.onDone;
      activeSeq=null;
      cb?.();
    }
  };
  u.onerror=e=>{
    if(!activeSeq||activeSeq.id!==seq.id||seq.paused)return;
    stepSettled=true;
    clearTtsTimersAndListeners();
    const cb=seq.onErr;
    activeSeq=null;
    const code=e?.error||'synthesis_failed';
    cb?.({code,message:ttsErrorMessage(code),event:e});
  };
  try{speechSynthesis.speak(u)}catch(e){
    stepSettled=true;
    if(activeSeq&&activeSeq.id===seq.id&&!seq.paused){
      clearTtsTimersAndListeners();
      const cb=seq.onErr;
      activeSeq=null;
      cb?.({code:'synthesis_failed',message:ttsErrorMessage('synthesis_failed'),error:e});
    }
    return;
  }
  if(!stepSettled&&!seq.ttsAlive&&activeSeq&&activeSeq.id===seq.id&&!seq.paused&&!sup.hasVoices&&seq.noVoiceTimeoutMs>0){
    const watchdogSeqId=seq.id;
    const wTok=++speechWatchdogToken;
    currentVoiceCleanup=subscribeTtsVoices(next=>{
      if(!activeSeq||activeSeq.id!==watchdogSeqId||seq.paused||!next.hasVoices)return;
      if(speechWatchdogToken===wTok)speechWatchdogToken++;
    });
    setTimeout(()=>{
      if(speechWatchdogToken!==wTok||stepSettled||!activeSeq||activeSeq.id!==watchdogSeqId||seq.paused||seq.startedStep===curIdx)return;
      const latest=getTtsSupport();
      if(latest.hasVoices)return;
      tok++;
      clearTtsTimersAndListeners();
      const cb=seq.onErr;
      activeSeq=null;
      try{speechSynthesis.cancel()}catch{}
      cb?.({code:'no_voices',message:ttsErrorMessage('no_voices')});
    },seq.noVoiceTimeoutMs);
  }
}

export function speakSequence(parts,rate=1,{pauseMs=700,onStart,onStep,onDone,onErr,lang='en-US',noVoiceTimeoutMs=1400,silentToast=false}={}){
  const raw=Array.isArray(parts)?parts:[parts];
  const queue=expandQueueItems(raw,pauseMs);
  const cur=++tok;
  activeSeq=null;
  clearTtsTimersAndListeners();
  if(!queue.length){
    onErr?.({code:'empty_queue',message:ttsErrorMessage('empty_queue')});
    return false;
  }
  const sup=getTtsSupport();
  if(!sup.supported){
    const err={code:'unsupported',message:ttsErrorMessage('unsupported')};
    onErr?.(err);
    if(!silentToast)toast({type:'error',title:'Không đọc được',msg:err.message});
    return false;
  }
  try{speechSynthesis.cancel()}catch{}
  const seq={id:cur,queue,idx:0,currentIdx:0,startedStep:-1,ttsAlive:false,rate,pauseMs,lang,onStart,onStep,onDone,onErr,noVoiceTimeoutMs,paused:false};
  activeSeq=seq;
  runSequenceStep(seq);
  return true;
}

export function pauseSpeak(){
  if(!activeSeq||activeSeq.paused)return false;
  activeSeq.paused=true;
  activeSeq.id=++tok;
  activeSeq.idx=Math.max(0,activeSeq.currentIdx);
  clearTtsTimersAndListeners();
  try{speechSynthesis?.cancel()}catch{}
  return true;
}

export function resumeSpeak(){
  if(!activeSeq||!activeSeq.paused)return false;
  activeSeq.paused=false;
  activeSeq.id=++tok;
  runSequenceStep(activeSeq);
  return true;
}

export function getSpeakState(){
  if(!activeSeq)return 'idle';
  return activeSeq.paused?'paused':'playing';
}

export const stopSpeak=()=>{
  tok++;
  activeSeq=null;
  clearTtsTimersAndListeners();
  try{speechSynthesis?.cancel()}catch{}
};

export function wordListItem(w,selectedId){
  const s0=w.senses?.[0]||{};
  return `<li><button class="item" data-act="pick" data-arg="${esc(w.id)}" ${selectedId===w.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(w.word)}</b> <span class="mut sm">${esc(w.phonetic?.us||'')}</span><small>${esc(s0.meaning_vi||'')}</small></span>${icon('arr',15)}</button></li>`;
}
export function detailCard(w){
  const senses=w.senses||[],ex=(w.examples||[]).slice(0,4);
  const tipText=w.tips||w.tip||'';
  const rawW=String(w.word||''),folded=rawW.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const hasAccent=folded!==rawW;
  const accentNote=hasAccent?(folded.toLowerCase()==='resume'?'Từ mượn tiếng Pháp (không dấu: resume). Phân biệt: résumé (danh từ = sơ yếu lý lịch/CV) ≠ resume (động từ tiếng Anh = tiếp tục).':`Từ có dấu / từ mượn (tìm không dấu: ${folded}).`):'';
  const uniq=arr=>[...new Set(arr.map(x=>String(x||'').trim()).filter(Boolean))];
  const syns=uniq([...(Array.isArray(w.synonyms)?w.synonyms:[]),...senses.flatMap(s=>Array.isArray(s.synonyms)?s.synonyms:[])]);
  const ants=uniq([...(Array.isArray(w.antonyms)?w.antonyms:[]),...senses.flatMap(s=>Array.isArray(s.antonyms)?s.antonyms:[])]);
  const vf=w.verb_forms&&typeof w.verb_forms==='object'?w.verb_forms:null;
  const vfParts=vf?[['V1',vf.v1],['V2',vf.v2],['V3',vf.v3],['V-ing',vf.ving],['V-s/es',vf.vs_es]].filter(([,v])=>v):[];
  return `<article class="card stack" aria-label="Chi tiết từ: ${esc(w.word)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(w.word)}</h2><div class="mut wrap">${esc(w.phonetic?.us||'')} ${w.phonetic?.uk&&w.phonetic.uk!==w.phonetic?.us?`· UK ${esc(w.phonetic.uk)}`:''} ${w._letter?`· ${esc(w._letter)}`:''}</div></div><div class="row" style="gap:6px">${w.cefr_level?`<span class="badge">${esc(w.cefr_level)}</span>`:''}${w.ielts_band?`<span class="badge topic-tag">IELTS ${esc(w.ielts_band)}</span>`:''}</div></div>
  ${(w.topics||[]).length||w.domain?`<div class="chips" aria-label="Chủ đề">${w.domain?`<span class="badge topic-tag">${esc(w.domain)}</span>`:''}${(w.topics||[]).map(t=>`<span class="badge topic-tag">${esc(t)}</span>`).join('')}</div>`:''}
  <div><h3>Nghĩa</h3>${senses.map(s=>{const en=String(s.definition_en||'').trim(),vi=String(s.meaning_vi||'').trim();return `<div class="stack" style="gap:4px;margin-top:8px"><b class="sm">${esc(posLabel(s.pos))}</b><p class="wrap">${esc(vi)}</p>${en&&en!==vi?`<p class="mut sm wrap">${esc(en)}</p>`:''}</div>`}).join('')||'<p class="mut sm">Chưa có nghĩa trong dữ liệu.</p>'}</div>
  ${vfParts.length?`<div><h3>Chia động từ</h3><div class="chips" style="margin-top:4px">${vfParts.map(([k,v])=>`<span class="badge"><b>${esc(k)}:</b> ${esc(v)}</span>`).join('')}</div></div>`:''}
  ${ex.length?`<div><h3>Ví dụ</h3>${ex.map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p></div>`).join('')}</div>`:''}
  ${syns.length?`<div><h3>Từ đồng nghĩa</h3><div class="chips" style="margin-top:4px">${syns.map(s=>`<span class="badge">${esc(s)}</span>`).join('')}</div></div>`:''}
  ${ants.length?`<div><h3>Từ trái nghĩa</h3><div class="chips" style="margin-top:4px">${ants.map(a=>`<span class="badge">${esc(a)}</span>`).join('')}</div></div>`:''}
  ${accentNote?`<div class="card tint sm"><b>Nhận biết mặt chữ:</b> ${esc(accentNote)}</div>`:''}
  ${tipText?`<div><h3>Mẹo ghi nhớ</h3><p class="wrap sm">${esc(tipText)}</p></div>`:''}
  ${(w.collocations||[]).length?`<div><h3>Cụm từ thường đi kèm</h3><p class="wrap sm">${esc(w.collocations.join(' · '))}</p></div>`:''}
  ${(w.word_family||[]).length?`<div><h3>Họ từ</h3><p class="wrap sm">${esc(w.word_family.map(x=>typeof x==='string'?x:[x?.word||'',x?.pos?`(${x.pos})`:'',x?.meaning_vi?`: ${x.meaning_vi}`:''].filter(Boolean).join(' ').replace(' :',':')).filter(Boolean).join(' · '))}</p></div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>${inReview(w.id)?`<span class="badge" style="background:#e7f5ed;color:var(--ok)">✓ Đang trong bộ ôn tập</span>`:`<button class="btn p" data-act="addrev" data-arg="${esc(w.id)}">+ Thêm vào Ôn tập</button>`}<button class="btn" data-act="ai" data-arg="word">✨ Hỏi Google AI</button>${ctx.cur==='dictionary'?'<a class="btn" href="#/word">Mở toàn trang ↗</a>':''}</div>
  </article>`;
}
const inReview=id=>!!(ctx.progress?.words?.[id]);
const POS={n:'danh từ',noun:'danh từ',v:'động từ',verb:'động từ',adj:'tính từ',adjective:'tính từ',adv:'trạng từ',adverb:'trạng từ',phr:'cụm từ',phrase:'cụm từ',prep:'giới từ',preposition:'giới từ',conj:'liên từ',conjunction:'liên từ',pron:'đại từ',pronoun:'đại từ',det:'hạn định từ',determiner:'hạn định từ',interj:'thán từ',interjection:'thán từ'};
export const posLabel=p=>POS[p]||p||'';

export function buildAiPrompt(kind, data={}){
  if(kind==='word'&&data.word){
    const s0=data.senses?.[0]||{};
    const meaning=s0.meaning_vi||data.meaning_vi||'';
    const def=(s0.definition_en||data.definition_en||'').trim();
    const ex=data.examples?.[0]?.en||'';
    return `Hãy giải thích chi tiết từ vựng TOEIC "${data.word}" (${data.phonetic?.us||''}, CEFR ${data.cefr_level||''}).\nNghĩa: ${meaning}${def&&def!==meaning?'\nĐịnh nghĩa EN: '+def:''}${ex?'\nVí dụ: '+ex:''}\nHãy cho thêm 2 collocations hay gặp trong đề TOEIC, bẫy dễ nhầm và 1 câu ví dụ kèm dịch tiếng Việt.`;
  }
  if(kind==='grammar'&&data.title){
    return `Hãy giải thích ngắn gọn chủ điểm ngữ pháp TOEIC "${data.title}" (${data.level||''}).\nCông thức: ${data.formula||'N/A'}\nTóm tắt: ${data.summary||''}\nHãy nêu các dấu hiệu nhận biết nhanh trong TOEIC Part 5 và 2 ví dụ đối chiếu dễ nhầm.`;
  }
  if(kind==='listening'&&data.title){
    const segs=(data.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
    const qTxt=getListeningQuestionText(data);
    const q=qTxt?`\nCâu hỏi hiện tại: ${qTxt}\nCác lựa chọn: ${(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ')}`:'';
    return `Hãy phân tích bài luyện nghe TOEIC (${data.part||''}) "${data.title}".\nTranscript:\n${segs}${q}\nHãy giải thích từ khóa bẫy nghe và ngữ cảnh tình huống công sở.`;
  }
  if(kind==='reading'&&data.title){
    const txt=(data.passage||(data.documents||[]).map(d=>d.text||d.content||'').join('\n\n')).slice(0,1200);
    const q=data.question?`\nCâu hỏi hiện tại: ${data.question}\nCác lựa chọn: ${(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ')}`:'';
    return `Hãy phân tích bài đọc TOEIC (${data.part||''}) "${data.title}".\nNội dung trích dẫn:\n${txt}${q}\nHãy chỉ ra câu chứa thông tin trả lời, từ đồng nghĩa/paraphrase và giải thích chi tiết.`;
  }
  if(kind==='mocktest'&&data.sentence){
    const ch=(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ');
    const ansInfo=data.review&&data.answerIndex!==undefined?`\nĐáp án đúng: ${'ABCD'[data.answerIndex]} (${data.choices?.[data.answerIndex]||''})\nGiải thích gốc: ${data.explanation||''}`:'\n(Đang làm bài: chỉ gợi ý phương pháp phân tích ngữ pháp/từ loại, chưa chốt đáp án.)';
    return `Hãy phân tích câu hỏi TOEIC:\n"${data.sentence}"\nLựa chọn: ${ch}${ansInfo}`;
  }
  return 'Tôi đang ôn luyện TOEIC (Từ vựng, Ngữ pháp, Nghe hiểu, Đọc hiểu). Hãy đóng vai trợ giảng TOEIC và hỏi tôi muốn luyện kỹ năng nào hôm nay.';
}

export function openGoogleAiHandoff(prompt, title='Mở Google AI'){
  const fullPrompt=String(prompt||'');
  const truncated=fullPrompt.length>1500;
  const url='https://www.google.com/search?udm=50&q='+encodeURIComponent(fullPrompt.slice(0,1500));
  let win=null;
  try{
    win=window.open(url,'_blank');
    if(win){try{win.opener=null}catch{}}
  }catch{}
  if(win){
    if(truncated){
      toast({type:'info',title:'Prompt vượt 1500 ký tự',msg:'Đường dẫn chỉ chứa 1500 ký tự đầu của prompt.'});
    }
    return Promise.resolve({url,prompt:fullPrompt,opened:true,truncated});
  }
  return modal({
    title,
    html:`<p class="mut sm">Trình duyệt đã chặn mở tab mới tự động. Bạn có thể mở liên kết bên dưới hoặc sao chép toàn bộ prompt.</p>
    ${truncated?`<p class="sm" style="color:var(--warn);margin-top:6px">Lưu ý: Prompt dài ${fullPrompt.length} ký tự; đường dẫn chỉ chứa 1500 ký tự đầu. Ô bên dưới và nút sao chép giữ nguyên toàn bộ nội dung gốc.</p>`:''}
    <textarea id="ai-prompt-box" class="field" readonly style="min-height:140px;margin-top:8px">${esc(fullPrompt)}</textarea>
    <div class="row" style="margin-top:10px">
      <a class="btn p" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-v="open">Mở Google AI ↗</a>
    </div>`,
    actions:[{t:'Sao chép toàn bộ prompt',v:'copy'},{t:'Đóng',v:'cancel'}]
  }).then(async v=>{
    if(v==='copy'){
      try{await navigator.clipboard?.writeText(fullPrompt);toast({type:'success',title:'Đã sao chép toàn bộ prompt'})}
      catch{toast({type:'info',title:'Hãy sao chép thủ công',msg:'Trình duyệt chưa cấp quyền clipboard.'})}
    }
    return {url,prompt:fullPrompt,opened:false,truncated};
  });
}

export const PART_DIRECTIONS={
  'Part 1':{
    en:'Directions: For each question in this part, you will hear four statements about a picture in your textbook. When you hear the statements, you must select the one statement that best describes what you see in the picture. Then find the number of the question on your answer sheet and mark your answer. The statements will not be printed in your test book and will be spoken only one time.',
    example:'Example. Look at the picture marked Example. A. He is reading a newspaper. B. He is typing on a laptop. C. He is watering a plant. D. He is opening a window. Statement B, He is typing on a laptop, is the best description of the picture, so you should select answer B.',
    vi:'Hướng dẫn Part 1: Bạn sẽ nghe 4 câu mô tả một bức ảnh (A, B, C, D). Chọn câu mô tả đúng nhất nội dung trong ảnh. Các câu sẽ không được in trên màn hình và chỉ đọc một lượt.'
  },
  'Part 2':{
    en:'Directions: You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only one time. Select the best response to the question or statement and mark the letter (A), (B), or (C) on your answer sheet.',
    example:'Example. Where is the meeting room? A. To meet the new director. B. It is the first room on the right. C. Yes, at two o clock. The best response to the question Where is the meeting room? is choice B, It is the first room on the right, so you should select answer B.',
    vi:'Hướng dẫn Part 2: Bạn sẽ nghe một câu hỏi hoặc câu nói và 3 câu phản hồi (A, B, C) bằng tiếng Anh. Cả câu hỏi lẫn 3 đáp án đều không in trên màn hình. Chọn phản hồi phù hợp nhất.'
  },
  'Part 3':{
    en:'Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.',
    example:'',
    vi:'Hướng dẫn Part 3: Bạn sẽ nghe các đoạn hội thoại giữa 2 đến 3 người, sau đó trả lời các câu hỏi về nội dung đã nghe. Đoạn hội thoại không in trên màn hình.'
  },
  'Part 4':{
    en:'Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.',
    example:'',
    vi:'Hướng dẫn Part 4: Bạn sẽ nghe các bài nói ngắn của một người nói, sau đó trả lời các câu hỏi về nội dung bài nói. Bài nói không in trên màn hình.'
  }
};

const LIS_TOPIC_MAP=[
  [/airport|flight/i,'Sân bay & Chuyến bay'],
  [/bank/i,'Ngân hàng & Tài chính'],
  [/construct/i,'Xây dựng & Kỹ thuật'],
  [/customer|service/i,'Chăm sóc khách hàng'],
  [/facilit|building/i,'Cơ sở vật chất & Tòa nhà'],
  [/financ|account/i,'Tài chính & Kế toán'],
  [/food|restaurant|hospitality/i,'Ẩm thực & Nhà hàng'],
  [/health/i,'Y tế & Sức khỏe'],
  [/hotel/i,'Khách sạn & Lưu trú'],
  [/hr|human|staff|training/i,'Nhân sự & Đào tạo'],
  [/it|tech|science/i,'Công nghệ & Kỹ thuật'],
  [/legal|contract/i,'Pháp lý & Hợp đồng'],
  [/ship|logistic|warehouse|inventory|supply/i,'Vận chuyển & Kho vận'],
  [/market|sales/i,'Tiếp thị & Bán hàng'],
  [/meeting|present/i,'Hội họp & Thuyết trình'],
  [/purchas|procure/i,'Thu mua & Đặt hàng'],
  [/retail|shop/i,'Bán lẻ & Mua sắm'],
  [/travel|transport/i,'Du lịch & Công tác'],
  [/weather|environ/i,'Thời tiết & Môi trường'],
  [/event/i,'Sự kiện & Lịch trình'],
  [/office|business|operat/i,'Văn phòng & Kinh doanh']
];
export function listeningTopicLabel(topic){
  const t=String(topic||'').trim();
  for(const [re,lbl] of LIS_TOPIC_MAP)if(re.test(t))return lbl;
  return t||'Tình huống công sở';
}

const PART_SPOKEN={'Part 1':'Part One','Part 2':'Part Two','Part 3':'Part Three','Part 4':'Part Four'};
const PART_CUE={
  'Part 1':'Now listen to the four statements.',
  'Part 2':'Now listen to the question and three responses.',
  'Part 3':'Now listen to the conversation.',
  'Part 4':'Now listen to the talk.'
};

export const LISTENING_RELEASE_STATUSES=new Set(['approved','verified']);
export const isListeningReleaseEligible=it=>Boolean(it?.id&&LISTENING_RELEASE_STATUSES.has(String(it.editorialStatus||'').trim()));
export function getListeningQuestionText(q){
  const raw=q?.question??q?.prompt??'';
  return typeof raw==='string'?raw.trim():String(raw||'').trim();
}
export function summarizeListeningInventory(list){
  const items=Array.isArray(list)?list:[];
  let releaseEligible=0,approved=0,verified=0,reserve=0,missing=0,quarantined=0,other=0;
  for(const it of items){
    const st=it&&typeof it.editorialStatus==='string'?it.editorialStatus.trim():'';
    if(!st){missing++;continue}
    if(st==='approved'){approved++;releaseEligible++;}
    else if(st==='verified'){verified++;releaseEligible++;}
    else if(st==='reserve-pending-independent-review'){reserve++;}
    else if(st==='archived-duplicate'){quarantined++;}
    else{other++;}
  }
  return {total:items.length,releaseEligible,approved,verified,reserve,missing,quarantined,other};
}

export function buildListeningAudioParts(it, opts={}){
  if(!it)return [];
  const parts=[];
  const partName=String(it.part||'').trim();
  const dirObj=PART_DIRECTIONS[partName];
  if(opts.includeDirections && dirObj?.en){
    const dirBody=String(dirObj.en).replace(/^Directions:\s*/i,'').trim();
    const exBody=String(dirObj.example||'').replace(/^Example\.\s*/i,'').trim();
    parts.push({text:`${PART_SPOKEN[partName]||partName}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:500,noSplit:true});
    parts.push({text:'Directions.',speaker:'Narrator',voice:'narrator',pauseAfterMs:650,noSplit:true});
    if(dirBody)parts.push({text:dirBody,speaker:'Narrator',voice:'narrator',pauseAfterMs:1200});
    if(opts.includeExample!==false && exBody){
      parts.push({text:'Example.',speaker:'Narrator',voice:'narrator',pauseAfterMs:650,noSplit:true});
      parts.push({text:exBody,speaker:'Narrator',voice:'narrator',pauseAfterMs:1250});
    }
    if(PART_CUE[partName]){
      parts.push({text:PART_CUE[partName],speaker:'Narrator',voice:'narrator',pauseAfterMs:1000,noSplit:true});
    }
  }
  const segs=it.segments||[];
  const speakerSlots=new Map();
  if(partName==='Part 1'){
    segs.forEach((s,i)=>{
      const txt=String(s?.text||'').trim(),ltr='ABCD'[i]||String(i+1);
      if(txt){
        parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:650,noSplit:true});
        parts.push({text:txt,speaker:s?.speaker||'Narrator',voice:s?.voice||'female',pauseAfterMs:1300});
      }
    });
    return parts;
  }
  if(partName==='Part 2'){
    segs.forEach((s,si)=>{
      const slot=resolveTurnVoiceSlot(s?.speaker||'Speaker',s?.voice||'female',speakerSlots);
      parts.push({text:String(s?.text||'').trim(),speaker:s?.speaker||'Speaker',voice:slot,pauseAfterMs:si===segs.length-1?1100:650});
    });
    const q0=(it.questions||[])[0];
    const ch=q0?.choices||[];
    const rawPerm=Array.isArray(opts.perm)?opts.perm:opts.perms?.[0];
    const perm=isValidPerm(rawPerm,ch.length)?rawPerm:ch.map((_,i)=>i);
    perm.forEach((oi,di)=>{
      const ctxt=String(ch[oi]||'').trim(),ltr='ABC'[di]||String(di+1);
      if(ctxt){
        parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:600,noSplit:true});
        parts.push({text:ctxt,speaker:'Speaker',voice:di%2===0?'male':'female',pauseAfterMs:1100});
      }
    });
    return parts;
  }
  if(opts.includeDialogue!==false){
    const turns=segs.flatMap(parseDialogueTurns);
    turns.forEach((t,ti)=>{
      const spKey=String(t.speaker||'Speaker').trim().toLowerCase();
      const nextSp=turns[ti+1]?String(turns[ti+1].speaker||'Speaker').trim().toLowerCase():'';
      const isTurnSwitch=!!nextSp&&nextSp!==spKey;
      const isLastTurn=ti===turns.length-1;
      const slot=resolveTurnVoiceSlot(t.speaker,t.voice,speakerSlots);
      parts.push({
        text:t.text,
        speaker:t.speaker,
        voice:slot,
        pauseAfterMs:isLastTurn?900:(isTurnSwitch?500:700)
      });
    });
  }
  if(opts.includeQuestions!==false && (it.questions||[]).length){
    (it.questions||[]).forEach((q,qi)=>{
      const qTxt=getListeningQuestionText(q);
      if(qTxt){
        parts.push({text:`Question ${qi+1}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:600,noSplit:true});
        parts.push({text:qTxt,speaker:'Narrator',voice:'narrator',pauseAfterMs:900});
      }
      const ch=q?.choices||[];
      const pList=Array.isArray(opts.perms?.[qi])&&opts.perms[qi].length===ch.length?opts.perms[qi]:(Array.isArray(opts.perm)&&opts.perm.length===ch.length?opts.perm:ch.map((_,i)=>i));
      pList.forEach((oi,di)=>{
        const ltr='ABCD'[di]||String(di+1);
        const c=ch[oi];
        if(c){
          parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:550,noSplit:true});
          parts.push({text:c,speaker:'Narrator',voice:'narrator',pauseAfterMs:850});
        }
      });
    });
  }
  return parts;
}

export function formatExplanationHtml(q, opts={}){
  if(!q)return '';
  const fmt=opts.hlFn||esc;
  const segs=opts.segs||[],transList=opts.transList||[];
  const ch=q.choices||[];
  const perm=Array.isArray(opts.perm)&&opts.perm.length===ch.length?opts.perm:ch.map((_,i)=>i);
  const rawChoiceExps=Array.isArray(q.choiceExplanations)&&q.choiceExplanations.length===ch.length?q.choiceExplanations:(Array.isArray(q.optionExplanations)&&q.optionExplanations.length===ch.length?q.optionExplanations:null);
  const choiceExps=rawChoiceExps;
  const lines=perm.map((oi,di)=>{
    const ltr='ABCD'[di]||String(di+1);
    const isOk=oi===q.answerIndex,isUser=opts.userChoice===oi;
    const tag=isOk?'<span class="hl-ok">✓ Đáp án đúng</span>':isUser?'<span class="hl-cue">✕ Bạn chọn sai</span>':'<span class="mut">Loại trừ</span>';
    const txt=(opts.isPart1&&segs[oi]?.text)?segs[oi].text:ch[oi];
    const vi=(opts.isPart1&&transList[oi])?` <span class="mut">(${esc(transList[oi].replace(/^[A-D]\.\s*/,''))})</span>`:'';
    const cExp=choiceExps?String(choiceExps[oi]||'').trim():'';
    return `<div class="exp-line"><b>${ltr}.</b> ${esc(txt||'')}${vi} · ${tag}${cExp?`<div class="sm mut" style="margin-top:2px">${fmt(cExp)}</div>`:''}</div>`;
  }).join('');
  const hasAllChoiceExps=!!(choiceExps&&choiceExps.every(x=>String(x||'').trim().length>0));
  const reasonTxt=String(q.singleAnswerReason||'').trim();
  let rawExp=String(q.answerExplanation||q.explanation||'').trim()
    .replace(/\s+(?=[A-D][\.:]\s)/g,'\n')
    .replace(/\s+(?=Đáp án\s+[A-D])/g,'\n');
  const skipRawForDup=!!(opts.dedupeLetterLines&&hasAllChoiceExps&&rawExp&&(/^[A-D][\.:]\s/.test(rawExp)||/^[A-D]\s+đúng[:\s]/i.test(rawExp)));
  if(skipRawForDup)rawExp='';
  else if(opts.dedupeLetterLines&&hasAllChoiceExps){
    if(reasonTxt)rawExp=reasonTxt;
    else if(rawExp)rawExp=rawExp.split(/\n+/).filter(p=>!/^[A-D][\.:]\s/.test(p)).join('\n').trim();
  }
  const isShuffled=perm.some((oi,di)=>oi!==di);
  if(rawExp&&isShuffled){
    const ltrMap={};
    perm.forEach((oi,di)=>{ltrMap['ABCD'[oi]]='ABCD'[di]});
    const quotes=[];
    const stash=m=>{quotes.push(m);return `\uE020${quotes.length-1}\uE021`};
    // Protect quoted/parenthesized English correlative-conjunction formulas (e.g. 'either A or B', 'Both A and B', '(cả A và B)')
    rawExp=rawExp.replace(/(['"“])(?:(?:either|neither|both|not\s+only|whether)\s+[A-D]\s+(?:or|nor|and|but(?:\s+also)?)\s+[A-D]|[A-D]\s+(?:or|nor|and|và)\s+[A-D])\1|\((?:cả|hoặc|liệu)\s+[A-D]\s+(?:và|hoặc|hay)\s+[A-D]\)/giu,stash);
    const singlePassRe=/^([A-D])([\.:]\s)|(?<![\p{L}\p{N}_])(Đáp án|đáp án|Lựa chọn|lựa chọn|Phương án|phương án|Câu|câu)\s+([A-D])(?![\p{L}\p{N}_])|\(([A-D])\)|(?<![\p{L}\p{N}_])([A-D](?:\/[A-D])+)(?![\p{L}\p{N}_])|(?<![\p{L}\p{N}_])([A-D])(\s+(?:và|hoặc)\s+)([A-D])(?![\p{L}\p{N}_])|(?<=^|[\s;,.])([A-D])(?=[\.:]\s|\s+(?:và|hoặc|nói|trả lời|là|nhắc|đề cập|xác nhận|chỉ|giải thích|sai|đúng|lặp|dùng|nêu|không|đáp|bị|nêu rõ|thiếu|đều)\b)/gmu;
    rawExp=rawExp.replace(singlePassRe,(m,s1,s1p,k2,l2,p3,sl,a4,sep4,b4,st5)=>{
      if(s1)return (ltrMap[s1]||s1)+s1p;
      if(l2)return `${k2} ${ltrMap[l2]||l2}`;
      if(p3)return `(${ltrMap[p3]||p3})`;
      if(sl)return sl.split('/').map(x=>ltrMap[x]||x).sort().join('/');
      if(a4)return `${ltrMap[a4]||a4}${sep4}${ltrMap[b4]||b4}`;
      if(st5)return ltrMap[st5]||st5;
      return m;
    });
    if(quotes.length)rawExp=rawExp.replace(/\uE020(\d+)\uE021/g,(_,i)=>quotes[+i]??'');
    const expLines=rawExp.split(/\n+/);
    const optRows=expLines.filter(p=>/^[A-D][\.:]\s/.test(p)).sort((a,b)=>a[0].localeCompare(b[0]));
    if(optRows.length>=2){
      const lead=expLines.filter(p=>!/^[A-D][\.:]\s/.test(p));
      rawExp=[...lead,...optRows].join('\n');
    }
  }
  const ruleTxt=String(q.grammarRule||'').trim();
  const tipTxt=opts.includeTip?String(q.tip||'').trim():'';
  const expHtml=rawExp?`<div class="exp-detail">${rawExp.split(/\n+/).map(p=>`<p>${fmt(p)}</p>`).join('')}</div>`:'';
  const ruleHtml=ruleTxt?`<div class="sm" style="margin-top:2px"><b>Cấu trúc:</b> <code>${esc(ruleTxt)}</code></div>`:'';
  const tipHtml=tipTxt?`<div class="sm" style="margin-top:2px"><b>Mẹo nhanh:</b> ${esc(tipTxt)}</div>`:'';
  return `<div class="stack" style="gap:6px">${lines}${expHtml}${ruleHtml}${tipHtml}</div>`;
}

export const CURRENT_LISTENING_DATA_REV=LOADER_CURRENT_LISTENING_REV;
export const WSG_CHOICE_ORDER_REV=LOADER_WSG_REV;
export const WSH_QID_DATA_REV=LOADER_WSH_REV;
export const LEGACY_PRESERVED_REV=LOADER_LEGACY_PRESERVED_REV;
export const LEGACY_LISTENING_PATH=LOADER_LEGACY_LISTENING_PATH;
export const VERSIONED_LISTENING_PATH_2967=LOADER_VERSIONED_LISTENING_PATH_2967;
export const VERSIONED_LISTENING_PATH_2968=LOADER_VERSIONED_LISTENING_PATH_2968;
export {SUPPORTED_LISTENING_DATASET_REVS,RUNTIME_LISTENING_CAPABILITIES};
export const SUPPORTED_CHOICE_ORDER_REVS=SUPPORTED_LISTENING_CHOICE_REVS;
export const RECOGNIZED_PRE_WSG_REVS=Object.freeze(new Set([CURRENT_LISTENING_DATA_REV]));
export const LISTENING_COMPAT_ERROR_CODES=Object.freeze(new Set([
  'UNKNOWN_LISTENING_DATASET_REVISION',
  'MISSING_VERSIONED_LISTENING_METADATA',
  'REQUESTED_REVISION_UNAVAILABLE',
  'INVALID_LISTENING_DATASET_METADATA',
  'INVALID_LISTENING_DATASET_PATH',
  'LEGACY_PATH_ISOLATION_VIOLATION',
  'VERSIONED_PATH_DOWNGRADE_REJECTED',
  'MISSING_LISTENING_MANIFEST_INTEGRITY',
  'LISTENING_INTEGRITY_MISMATCH',
  'LISTENING_REVISION_INCOMPATIBLE',
  'VERSIONED_LISTENING_UNAVAILABLE'
]));
export const isListeningCompatError=err=>Boolean(err&&typeof err==='object'&&typeof err.code==='string'&&LISTENING_COMPAT_ERROR_CODES.has(err.code));
const REV_TOKEN_RE=/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;
const CANONICAL_CHOICE_ID_RE=/^listening:[^:\s]+:\d+:choice:([1-9]\d*)$/;
const isPlainObj=v=>Boolean(v&&typeof v==='object'&&!Array.isArray(v));

export function getQuestionChoiceRevision(q, currentDataRevision=CURRENT_LISTENING_DATA_REV){
  if(!isPlainObj(q))return null;
  if(Object.prototype.hasOwnProperty.call(q,'choiceOrderRevision')&&q.choiceOrderRevision!==undefined){
    if(typeof q.choiceOrderRevision!=='string')return null;
    const trimmed=q.choiceOrderRevision.trim();
    return REV_TOKEN_RE.test(trimmed)?trimmed:null;
  }
  const fallback=typeof currentDataRevision==='string'&&currentDataRevision.trim()?currentDataRevision.trim():CURRENT_LISTENING_DATA_REV;
  return REV_TOKEN_RE.test(fallback)?fallback:CURRENT_LISTENING_DATA_REV;
}

export function validateChoiceRevisionCompatibility(q, supportedRevisions=SUPPORTED_CHOICE_ORDER_REVS){
  if(!isPlainObj(q))return {ok:false,reason:'invalid_question_object',revision:null};
  const rev=getQuestionChoiceRevision(q);
  if(!rev)return {ok:false,reason:'malformed_choice_order_revision',revision:null};
  const allowed=supportedRevisions instanceof Set?supportedRevisions:new Set(supportedRevisions||[]);
  if(!allowed.has(rev))return {ok:false,reason:'unknown_choice_order_revision',revision:rev};
  return {ok:true,revision:rev};
}

export function validateListeningCorpusCompatibility(items, supportedRevisions=SUPPORTED_CHOICE_ORDER_REVS){
  if(!Array.isArray(items))return {ok:true,incompatible:[]};
  const incompatible=[];
  for(const it of items){
    if(!isPlainObj(it))continue;
    const qs=Array.isArray(it.questions)?it.questions:[];
    for(let qi=0;qi<qs.length;qi++){
      const chk=validateChoiceRevisionCompatibility(qs[qi],supportedRevisions);
      if(!chk.ok){
        incompatible.push({id:it.id||'',qi,reason:chk.reason,revision:chk.revision});
      }
    }
  }
  return {ok:incompatible.length===0,incompatible};
}

export function isWsGMigrationTarget(q){
  if(!isPlainObj(q))return false;
  if(Object.prototype.hasOwnProperty.call(q,'legacyChoices'))return false;
  if(getQuestionChoiceRevision(q)!==WSG_CHOICE_ORDER_REV)return false;
  return Array.isArray(q.previousChoices)&&Array.isArray(q.choices)&&q.previousChoices.length===q.choices.length;
}

export function buildWsGChoiceIndexMap(q){
  if(!isPlainObj(q))return {ok:false,reason:'invalid_question_object'};
  if(Object.prototype.hasOwnProperty.call(q,'legacyChoices'))return {ok:false,reason:'excluded_legacy_choices'};
  const rev=getQuestionChoiceRevision(q);
  if(!rev)return {ok:false,reason:'malformed_choice_order_revision'};
  if(rev===LEGACY_PRESERVED_REV)return {ok:false,reason:'excluded_revision_2_17_0'};
  if(rev!==WSG_CHOICE_ORDER_REV)return {ok:false,reason:'not_wsg_revision'};
  if(!Array.isArray(q.previousChoices)||!Array.isArray(q.choices))return {ok:false,reason:'missing_choice_arrays'};
  const n=q.choices.length;
  if(n<2||q.previousChoices.length!==n)return {ok:false,reason:'choice_length_mismatch'};
  if(!Number.isInteger(q.previousAnswerIndex)||q.previousAnswerIndex<0||q.previousAnswerIndex>=n){
    return {ok:false,reason:'invalid_previous_answer_index'};
  }
  if(!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=n){
    return {ok:false,reason:'invalid_answer_index'};
  }

  const prevNfc=[];
  const currNfc=[];
  for(let i=0;i<n;i++){
    const oldVal=q.previousChoices[i];
    const newVal=q.choices[i];
    if(typeof oldVal!=='string'||oldVal.trim().length===0)return {ok:false,reason:'invalid_previous_choice_text'};
    if(typeof newVal!=='string'||newVal.trim().length===0)return {ok:false,reason:'invalid_current_choice_text'};
    prevNfc.push(oldVal.normalize('NFC'));
    currNfc.push(newVal.normalize('NFC'));
  }

  if(new Set(prevNfc).size!==n||new Set(currNfc).size!==n){
    return {ok:false,reason:'duplicate_normalized_choices'};
  }

  const currIdxByNfc=new Map();
  for(let i=0;i<n;i++)currIdxByNfc.set(currNfc[i],i);

  const oldToNew=new Array(n);
  const seenNew=new Set();
  for(let oldOi=0;oldOi<n;oldOi++){
    const newOi=currIdxByNfc.get(prevNfc[oldOi]);
    if(!Number.isInteger(newOi)||newOi<0||newOi>=n||seenNew.has(newOi)){
      return {ok:false,reason:'choice_bijection_failed'};
    }
    if(currNfc[newOi]!==prevNfc[oldOi])return {ok:false,reason:'post_lookup_text_mismatch'};
    seenNew.add(newOi);
    oldToNew[oldOi]=newOi;
  }
  if(seenNew.size!==n)return {ok:false,reason:'incomplete_bijection'};

  if(currNfc[q.answerIndex]!==prevNfc[q.previousAnswerIndex]){
    return {ok:false,reason:'answer_text_invariant_failed'};
  }
  if(oldToNew[q.previousAnswerIndex]!==q.answerIndex){
    return {ok:false,reason:'answer_index_mapping_mismatch'};
  }

  if(!Array.isArray(q.choiceIds)||q.choiceIds.length!==n){
    return {ok:false,reason:'invalid_choice_ids_array'};
  }
  const seenChoiceIds=new Set();
  const seenOrigSlots=new Set();
  for(let newOi=0;newOi<n;newOi++){
    const cid=q.choiceIds[newOi];
    if(typeof cid!=='string'||!cid.trim()||seenChoiceIds.has(cid)){
      return {ok:false,reason:'invalid_or_duplicate_choice_id'};
    }
    seenChoiceIds.add(cid);
    const m=cid.match(CANONICAL_CHOICE_ID_RE);
    if(!m)return {ok:false,reason:'non_canonical_choice_id'};
    const origSlot=Number(m[1])-1;
    if(!Number.isInteger(origSlot)||origSlot<0||origSlot>=n||seenOrigSlots.has(origSlot)){
      return {ok:false,reason:'invalid_canonical_choice_slot'};
    }
    seenOrigSlots.add(origSlot);
    if(oldToNew[origSlot]!==newOi){
      return {ok:false,reason:'misaligned_canonical_choice_id'};
    }
  }
  if(seenOrigSlots.size!==n)return {ok:false,reason:'incomplete_canonical_choice_slots'};

  if(Object.prototype.hasOwnProperty.call(q,'previousChoiceIds')&&q.previousChoiceIds!==undefined){
    if(!Array.isArray(q.previousChoiceIds)||q.previousChoiceIds.length!==n){
      return {ok:false,reason:'invalid_previous_choice_ids'};
    }
    const seenPrevIds=new Set();
    for(let oldOi=0;oldOi<n;oldOi++){
      const pid=q.previousChoiceIds[oldOi];
      if(typeof pid!=='string'||!pid.trim()||seenPrevIds.has(pid)){
        return {ok:false,reason:'invalid_or_duplicate_previous_choice_id'};
      }
      seenPrevIds.add(pid);
      const pm=pid.match(CANONICAL_CHOICE_ID_RE);
      if(pm&&(Number(pm[1])-1)!==oldOi){
        return {ok:false,reason:'misaligned_previous_canonical_choice_id'};
      }
    }
  }

  return {ok:true,oldToNew};
}

