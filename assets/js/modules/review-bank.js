// Unified cross-content question & vocabulary spaced review bank.
// Persisted inside the existing IndexedDB-backed sessions store ('questionReviewBank').
import {getSession,setSession} from './sessions.js';
import {summarizeVocabProgress} from '../data/progress.js';

const BANK_KEY='questionReviewBank';
const DAY=86400000;
const INTERVALS=[0,1,3,7,14,30,60];
const clone=value=>value==null?value:JSON.parse(JSON.stringify(value));

function fnv1a(str){
  let h=2166136261;
  const s=String(str||'');
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h>>>0).toString(36);
}

export function questionFingerprint(q){
  if(!q||typeof q!=='object')return '';
  const stem=String(q.prompt||q.question||q.sentence||'').trim().toLowerCase().replace(/\s+/g,' ');
  const ch=(Array.isArray(q.choices)?q.choices:[]).map(c=>String(c||'').trim().toLowerCase()).sort().join('|');
  return stem?fnv1a(`${stem}||${ch}`):'';
}

export function questionReviewKey(kind, parentId, qi=0, q=null){
  const k=String(kind||'question').trim().toLowerCase();
  const pid=String(parentId||'').trim();
  const qid=String(q?.id||'').trim();
  const idx=Number.isFinite(Number(qi))?Number(qi):0;
  if(k==='grammar-ex'){
    return qid?`grammar-ex:${pid}:${qid}`:`grammar-ex:${pid}:ex${idx}:${questionFingerprint(q)||idx}`;
  }
  if(k==='grammar'){
    const ver=Number(q?.contentVersion)||1;
    if(ver>=2){
      return qid?`grammar:${pid}:${qid}:v${ver}`:`grammar:${pid}:q${idx}:v${ver}:${questionFingerprint(q)||idx}`;
    }
    return qid?`grammar:${pid}:${qid}`:`grammar:${pid}:q${idx}:${questionFingerprint(q)||idx}`;
  }
  if(k==='listening'||k==='reading'||k==='roadmap'){
    return qid?`${k}:${pid}:${qid}`:`${k}:${pid}:q${idx}`;
  }
  if(k==='part5'||k==='mocktest'){
    return qid?`part5:${qid}`:`${k}:${pid}:q${idx}:${questionFingerprint(q)||idx}`;
  }
  if(k==='vocab'||k==='flashcard'){
    return `vocab:${pid||qid}`;
  }
  return `${k}:${pid||'item'}:q${idx}:${qid||questionFingerprint(q)||idx}`;
}

const isVocabReviewItem=(id,item)=>String(id||'').startsWith('vocab:')||item?.kind==='vocab'||item?.kind==='flashcard';
const isHiddenConflictItem=item=>item?.conflictRole==='shadowed'||item?.conflictRole==='quarantined';
const isObjectiveBankItem=(id,item)=>!!(item&&!isVocabReviewItem(id,item)&&item.kind!=='speaking'&&item.kind!=='writing');
const isActiveObjectiveBankItem=(id,item)=>isObjectiveBankItem(id,item)&&!isHiddenConflictItem(item);

function readBank(){
  const bank=getSession(BANK_KEY);
  if(!bank||typeof bank!=='object'||Array.isArray(bank)){
    return {items:{},archivedItems:{},conflicts:{},vocabTelemetry:{},history:[],sessions:[],migrations:[],totals:{attempts:0,correct:0,wrong:0,recovered:0}};
  }
  if(!bank.items||typeof bank.items!=='object'||Array.isArray(bank.items))bank.items={};
  if(!bank.archivedItems||typeof bank.archivedItems!=='object'||Array.isArray(bank.archivedItems))bank.archivedItems={};
  if(!bank.conflicts||typeof bank.conflicts!=='object'||Array.isArray(bank.conflicts))bank.conflicts={};
  if(!bank.vocabTelemetry||typeof bank.vocabTelemetry!=='object'||Array.isArray(bank.vocabTelemetry))bank.vocabTelemetry={};
  if(!Array.isArray(bank.history))bank.history=[];
  if(!Array.isArray(bank.sessions))bank.sessions=[];
  if(!Array.isArray(bank.migrations))bank.migrations=[];
  if(!bank.totals||typeof bank.totals!=='object')bank.totals={attempts:0,correct:0,wrong:0,recovered:0};
  if(!Number.isFinite(Number(bank.totals.recovered)))bank.totals.recovered=0;
  return bank;
}

const STRING_SNAPSHOT_KEYS=[
  'kind','sourceId','sourceTitle','grammarCategory','grammarLevel','topic','cefr','pos',
  'prompt','explanation','answerExplanation','singleAnswerReason','grammarRule','tip','context','part','photo','questionId','fingerprint','legacySrsKey','audioSourceType',
  'wordId','word','phonetic','meaning','definition'
];

function cleanSnapshot(snapshot={}){
  const out={};
  for(const key of STRING_SNAPSHOT_KEYS){
    const value=snapshot[key];
    if(value===undefined||value===null)continue;
    if(typeof value==='string')out[key]=value.slice(0,key==='context'?2400:1200);
  }
  if(Array.isArray(snapshot.choices))out.choices=snapshot.choices.slice(0,8).map(x=>String(x).slice(0,300));
  const srcChoiceExps=Array.isArray(snapshot.choiceExplanations)?snapshot.choiceExplanations:(Array.isArray(snapshot.optionExplanations)?snapshot.optionExplanations:null);
  if(srcChoiceExps)out.choiceExplanations=srcChoiceExps.slice(0,8).map(x=>String(x||'').slice(0,400));
  if(Array.isArray(snapshot.rawSegments))out.rawSegments=snapshot.rawSegments.slice(0,12).map(x=>String(x).slice(0,1200));
  if(Array.isArray(snapshot.audioContextSegments)){
    out.audioContextSegments=snapshot.audioContextSegments.slice(0,12).map(s=>({
      speaker:String(s?.speaker||'').slice(0,80),
      voice:String(s?.voice||'').slice(0,32),
      text:String(s?.text||'').slice(0,1200)
    })).filter(s=>s.text);
  }
  if(Number.isInteger(snapshot.answerIndex))out.answerIndex=snapshot.answerIndex;
  if(Number.isInteger(snapshot.questionIndex)&&snapshot.questionIndex>=0)out.questionIndex=snapshot.questionIndex;
  if(Number.isInteger(snapshot.contentVersion)&&snapshot.contentVersion>=1)out.contentVersion=snapshot.contentVersion;
  if(snapshot.isPart1===true)out.isPart1=true;
  if(snapshot.example&&typeof snapshot.example==='object'){
    out.example={en:String(snapshot.example.en||'').slice(0,400),vi:String(snapshot.example.vi||'').slice(0,400)};
  }
  if(!out.fingerprint&&(out.prompt||out.choices)){
    out.fingerprint=questionFingerprint({prompt:out.prompt,choices:out.choices});
  }
  return out;
}

export function recordQuestionReview(key, snapshot, correct, meta={}){
  const id=String(key||'').trim();
  if(!id)return null;
  const bank=readBank(),now=Date.now();

  // Single-source Vocabulary SRS: vocabulary box/due lives exclusively in progress.words.
  // Here we record retrieval quiz telemetry, totals & history without inserting vocab:* into bank.items.
  if(isVocabReviewItem(id,snapshot)){
    const wid=String(snapshot?.wordId||snapshot?.sourceId||id.replace(/^vocab:/,'')).trim()||id;
    const prevT=bank.vocabTelemetry[wid];
    const vt=prevT||{wordId:wid,seen:0,right:0,wrong:0,recovered:0,firstAttemptRight:0,firstAttemptWrong:0,independentRight:0,assistedRight:0,firstAttemptAssisted:0,shakyRight:0,last:0,lastResult:null,wrongInCurrentRun:false};
    const wasWrongRun=!!vt.wrongInCurrentRun;
    const isRecovered=!!(wasWrongRun||meta.recovered);
    const isFirstAttempt=meta.firstAttempt!==undefined?!!meta.firstAttempt:!wasWrongRun;
    const hintUsed=!!meta.hintUsed;
    vt.seen=(Number(vt.seen)||0)+1;
    vt.last=now;
    vt.lastResult=correct?1:0;
    vt.lastHintUsed=hintUsed;
    vt.word=String(snapshot?.word||snapshot?.sourceTitle||vt.word||'');
    vt.topic=String(snapshot?.topic||vt.topic||'');
    vt.cefr=String(snapshot?.cefr||vt.cefr||'');
    bank.totals.attempts=(Number(bank.totals.attempts)||0)+1;
    if(correct){
      vt.right=(Number(vt.right)||0)+1;
      if(isRecovered){
        vt.recovered=(Number(vt.recovered)||0)+1;
        bank.totals.recovered=(Number(bank.totals.recovered)||0)+1;
        if(hintUsed)vt.assistedRight=(Number(vt.assistedRight)||0)+1;
      }else if(hintUsed){
        vt.assistedRight=(Number(vt.assistedRight)||0)+1;
        if(isFirstAttempt)vt.firstAttemptAssisted=(Number(vt.firstAttemptAssisted)||0)+1;
      }else if(Number(meta.quality)===1){
        vt.shakyRight=(Number(vt.shakyRight)||0)+1;
      }else{
        vt.independentRight=(Number(vt.independentRight)||0)+1;
        if(isFirstAttempt)vt.firstAttemptRight=(Number(vt.firstAttemptRight)||0)+1;
      }
      vt.wrongInCurrentRun=false;
      bank.totals.correct=(Number(bank.totals.correct)||0)+1;
    }else{
      vt.wrong=(Number(vt.wrong)||0)+1;
      if(!wasWrongRun&&isFirstAttempt)vt.firstAttemptWrong=(Number(vt.firstAttemptWrong)||0)+1;
      vt.wrongInCurrentRun=true;
      bank.totals.wrong=(Number(bank.totals.wrong)||0)+1;
    }
    bank.vocabTelemetry[wid]=vt;
    if(bank.items[id])delete bank.items[id];
    bank.history.unshift({
      id:`vocab:${wid}`,
      correct:!!correct,
      recovered:!!(correct&&isRecovered),
      firstAttempt:isFirstAttempt,
      hintUsed,
      at:now,
      kind:'vocab',
      sourceId:wid,
      sourceTitle:vt.word,
      grammarCategory:'',
      topic:vt.topic,
      wordId:wid
    });
    if(bank.history.length>500)bank.history.length=500;
    setSession(BANK_KEY,bank);
    return clone(vt);
  }

  const prev=bank.items[id];
  const rec=prev||{id,seen:0,right:0,wrong:0,recovered:0,firstAttemptRight:0,firstAttemptWrong:0,box:0,due:now,last:0,lastResult:null,wrongInCurrentRun:false};
  const wasWrongRun=!!rec.wrongInCurrentRun;
  const isFirstAttempt=meta.firstAttempt!==undefined?!!meta.firstAttempt:!wasWrongRun;
  rec.seen=(Number(rec.seen)||0)+1;
  rec.last=now;
  rec.lastResult=correct?1:0;
  bank.totals.attempts=(Number(bank.totals.attempts)||0)+1;

  if(correct){
    rec.right=(Number(rec.right)||0)+1;
    if(wasWrongRun){
      rec.recovered=(Number(rec.recovered)||0)+1;
      bank.totals.recovered=(Number(bank.totals.recovered)||0)+1;
    }else if(isFirstAttempt){
      rec.firstAttemptRight=(Number(rec.firstAttemptRight)||0)+1;
    }
    rec.box=wasWrongRun?1:Math.min(6,(Number(rec.box)||0)+1);
    rec.due=now+Math.max(1,INTERVALS[rec.box]||1)*DAY;
    rec.wrongInCurrentRun=false;
    bank.totals.correct=(Number(bank.totals.correct)||0)+1;
  }else{
    rec.wrong=(Number(rec.wrong)||0)+1;
    if(!wasWrongRun&&isFirstAttempt)rec.firstAttemptWrong=(Number(rec.firstAttemptWrong)||0)+1;
    rec.box=0;
    rec.due=now;
    rec.wrongInCurrentRun=true;
    bank.totals.wrong=(Number(bank.totals.wrong)||0)+1;
  }

  Object.assign(rec,cleanSnapshot(snapshot));
  bank.items[id]=rec;
  bank.history.unshift({
    id,
    correct:!!correct,
    recovered:!!(correct&&wasWrongRun),
    firstAttempt:isFirstAttempt,
    at:now,
    kind:rec.kind||'question',
    sourceId:rec.sourceId||'',
    sourceTitle:rec.sourceTitle||'',
    grammarCategory:rec.grammarCategory||'',
    topic:rec.topic||'',
    wordId:rec.wordId||''
  });
  if(bank.history.length>500)bank.history.length=500;
  setSession(BANK_KEY,bank);
  return clone(rec);
}

export function recordReviewSessionSummary(summary){
  if(!summary||typeof summary!=='object')return null;
  const bank=readBank();
  bank.sessions.unshift({...clone(summary),at:summary.at||Date.now()});
  if(bank.sessions.length>40)bank.sessions.length=40;
  setSession(BANK_KEY,bank);
  return clone(bank.sessions[0]);
}

export function getQuestionReviewBank(){
  return clone(readBank());
}

export function getReviewBankConflicts(){
  const bank=readBank();
  return clone(bank.conflicts);
}

export function allQuestionReviewItems(){
  const bank=readBank();
  return Object.entries(bank.items)
    .filter(([k,q])=>isActiveObjectiveBankItem(k,q))
    .map(([,q])=>clone(q));
}

export function dueQuestionReviews(limit=100){
  const now=Date.now(),bank=readBank();
  return Object.entries(bank.items)
    .filter(([k,q])=>isActiveObjectiveBankItem(k,q)&&q.due<=now&&Array.isArray(q.choices)&&q.choices.length>=2&&Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.choices.length)
    .map(([,q])=>q)
    .sort((a,b)=>(a.lastResult===0?0:1)-(b.lastResult===0?0:1)||(b.wrong||0)-(a.wrong||0)||(a.due||0)-(b.due||0))
    .slice(0,Math.max(1,Math.min(300,Number(limit)||100)))
    .map(q=>clone(q));
}

export function questionReviewStats(){
  const bank=readBank();
  const items=Object.entries(bank.items)
    .filter(([k,q])=>isActiveObjectiveBankItem(k,q))
    .map(([,q])=>q);
  const now=Date.now();
  return {
    total:items.length,
    due:items.filter(q=>(q.due||0)<=now).length,
    wrong:items.filter(q=>q.lastResult===0||q.wrongInCurrentRun).length,
    mastered:items.filter(q=>(q.box||0)>=5&&q.lastResult!==0&&!q.wrongInCurrentRun).length,
    attempts:Number(bank.totals.attempts)||0,
    correct:Number(bank.totals.correct)||0,
    incorrect:Number(bank.totals.wrong)||0,
    recovered:Number(bank.totals.recovered)||0,
    sessions:bank.sessions.length,
    conflicts:Object.keys(bank.conflicts||{}).length
  };
}

function isValidQuestionItem(q){
  return !!(q&&Array.isArray(q.choices)&&q.choices.length>=2&&Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.choices.length&&(q.prompt||q.question||q.sentence));
}

// Unified review queue across Vocabulary (single-source progress.words) + Objective Question Bank (Grammar, Part 5, Listening, Reading, Roadmap).
// Priority: 1 = wrong / unrecovered -> 2 = shaky / high-error -> 3 = due SRS (plus newly viewed untested vocab if due) -> 4 = weighted random mastered verification (box >= 5).
export function buildUnifiedReviewQueue(progress={}, vocabList=[], opts={}){
  const now=Date.now();
  const limit=Math.max(1,Math.min(30,Number(opts.limit)||12));
  const focusTopic=String(opts.focusTopic||'').trim().toLowerCase();
  const focusKind=String(opts.focusKind||'').trim().toLowerCase();
  const bank=readBank();
  const wordMap=new Map((vocabList||[]).map(w=>[w.id,w]));

  const wrongTier=[];
  const shakyTier=[];
  const dueTier=[];
  const masteredPool=[];
  const notDueDevelopingPool=[];

  // 1) Objective Questions from Review Bank (excludes vocab:*, ungraded Speaking/Writing, and shadowed/quarantined conflicts)
  for(const [key,q] of Object.entries(bank.items)){
    if(!isActiveObjectiveBankItem(key,q)||!isValidQuestionItem(q))continue;
    const isTopicMatch=focusTopic&&((q.sourceId||'').toLowerCase()===focusTopic||(q.grammarCategory||'').toLowerCase()===focusTopic||(q.topic||'').toLowerCase().includes(focusTopic)||(q.sourceTitle||'').toLowerCase().includes(focusTopic));
    const isKindMatch=focusKind&&(q.kind||'').toLowerCase()===focusKind;
    const boost=(isTopicMatch?2:0)+(isKindMatch?1:0);
    const entry={
      itemType:'question',
      reviewKey:q.id||key,
      kind:q.kind||'question',
      sourceId:q.sourceId||'',
      sourceTitle:q.sourceTitle||'',
      questionId:q.questionId||'',
      questionIndex:Number.isInteger(q.questionIndex)&&q.questionIndex>=0?q.questionIndex:null,
      grammarCategory:q.grammarCategory||'',
      part:q.part||'',
      topic:q.topic||'',
      prompt:q.prompt||'',
      choices:clone(q.choices),
      answerIndex:q.answerIndex,
      explanation:q.explanation||q.answerExplanation||'',
      answerExplanation:q.answerExplanation||q.explanation||'',
      singleAnswerReason:q.singleAnswerReason||'',
      choiceExplanations:Array.isArray(q.choiceExplanations)?clone(q.choiceExplanations):(Array.isArray(q.optionExplanations)?clone(q.optionExplanations):null),
      grammarRule:q.grammarRule||'',
      tip:q.tip||'',
      context:q.context||'',
      photo:q.photo||'',
      isPart1:!!q.isPart1,
      rawSegments:Array.isArray(q.rawSegments)?clone(q.rawSegments):null,
      audioContextSegments:Array.isArray(q.audioContextSegments)?clone(q.audioContextSegments):null,
      audioSourceType:q.audioSourceType||'',
      fingerprint:q.fingerprint||questionFingerprint(q),
      box:Number(q.box)||0,
      due:Number(q.due)||0,
      last:Number(q.last)||0,
      wrong:Number(q.wrong)||0,
      right:Number(q.right)||0,
      lastResult:q.lastResult,
      _boost:boost
    };
    if(q.lastResult===0||q.wrongInCurrentRun){
      entry.tier=1;entry.tierLabel='Câu làm sai · cần sửa lại';
      wrongTier.push(entry);
    }else if((q.wrong||0)>0&&((q.wrong||0)>=(q.right||0)||(q.box||0)<=2)){
      entry.tier=2;entry.tierLabel='Hay nhầm · cần củng cố';
      shakyTier.push(entry);
    }else if((q.due||0)<=now){
      entry.tier=3;entry.tierLabel='Đến hạn ôn SRS';
      dueTier.push(entry);
    }else if((q.box||0)>=5&&q.lastResult!==0&&!q.wrongInCurrentRun){
      entry.tier=4;entry.tierLabel='Kiểm tra duy trì trí nhớ';
      masteredPool.push(entry);
    }else{
      entry.tier=3;entry.tierLabel='Đang củng cố · chưa đến hạn';
      notDueDevelopingPool.push(entry);
    }
  }

  // 2) Vocabulary items exclusively from progress.words joined with vocabPool
  for(const [wid,rec] of Object.entries(progress?.words||{})){
    const w=wordMap.get(wid);
    if(!w||(!w.meaning&&!w.definition))continue;
    const isTopicMatch=focusTopic&&((w.topics||[]).some(t=>String(t).toLowerCase().includes(focusTopic))||wid.toLowerCase()===focusTopic);
    const isKindMatch=focusKind==='vocab'||focusKind==='vocabulary';
    const boost=(isTopicMatch?2:0)+(isKindMatch?1:0);
    const rightCnt=Number(rec.right)||0;
    const wrongCnt=Number(rec.wrong)||0;
    const box=Number(rec.box)||0;
    const due=Number(rec.due)||0;
    const isViewedOnly=(Number(rec.seen)||0)>0&&rightCnt===0&&wrongCnt===0;
    const entry={
      itemType:'vocab',
      reviewKey:`vocab:${wid}`,
      kind:'vocab',
      wordId:wid,
      id:wid,
      word:w.word,
      phonetic:w.phonetic||'',
      pos:w.pos||'',
      meaning:w.meaning||'',
      definition:w.definition||'',
      tips:w.tips||'',
      cefr:w.cefr||'',
      example:w.example?clone(w.example):null,
      topics:clone(w.topics||[]),
      fingerprint:`vocab:${wid}`,
      box,
      due,
      last:Number(rec.last)||0,
      wrong:wrongCnt,
      right:rightCnt,
      lastResult:rec.lastResult??null,
      _viewedOnly:isViewedOnly,
      _boost:boost
    };
    if(isViewedOnly){
      if(due<=now){
        entry.tier=3;entry.tierLabel='Từ mới xem · chưa kiểm tra';
        dueTier.push(entry);
      }else{
        entry.tier=3;entry.tierLabel='Từ mới xem · chưa kiểm tra';
        notDueDevelopingPool.push(entry);
      }
      continue;
    }
    if(wrongCnt>0&&(box===0||rec.lastResult===0)){
      entry.tier=1;entry.tierLabel='Từ chưa nhớ · cần ôn lại';
      wrongTier.push(entry);
    }else if(wrongCnt>0&&(wrongCnt>=rightCnt||box<=2)){
      entry.tier=2;entry.tierLabel='Từ dễ quên · tỉ lệ sai cao';
      shakyTier.push(entry);
    }else if(due<=now){
      entry.tier=3;entry.tierLabel='Từ đến hạn ôn SRS';
      dueTier.push(entry);
    }else if(box>=5&&rec.lastResult!==0){
      entry.tier=4;entry.tierLabel='Ôn ngẫu nhiên từ đã thuộc';
      masteredPool.push(entry);
    }else{
      entry.tier=3;entry.tierLabel='Từ đang củng cố · chưa đến hạn';
      notDueDevelopingPool.push(entry);
    }
  }

  wrongTier.sort((a,b)=>(b._boost-a._boost)||(b.wrong-a.wrong)||(a.due-b.due));
  shakyTier.sort((a,b)=>(b._boost-a._boost)||(b.wrong-a.wrong)||(a.due-b.due));
  dueTier.sort((a,b)=>(b._boost-a._boost)||((a._viewedOnly?1:0)-(b._viewedOnly?1:0))||(a.due-b.due));
  notDueDevelopingPool.sort((a,b)=>(b._boost-a._boost)||((a._viewedOnly?1:0)-(b._viewedOnly?1:0))||(a.due-b.due));

  // Weighted random selection from masteredPool (strictly box >= 5):
  // capped to ~20% of session size so mastered items resurface without drowning weak ones.
  const masteredScored=masteredPool.map(it=>{
    const ageDays=Math.max(1,(now-(it.last||now))/DAY);
    const weight=(1+Math.min(10,ageDays*0.4))*(it._boost>0?2:1);
    return {it,score:Math.random()*weight};
  }).sort((a,b)=>b.score-a.score).map(x=>x.it);

  const selected=[];
  const seenKeys=new Set();
  const seenWordIds=new Set();
  const seenFingerprints=new Set();
  const tryPush=it=>{
    if(selected.length>=limit)return false;
    if(seenKeys.has(it.reviewKey))return false;
    if(it.wordId&&seenWordIds.has(it.wordId))return false;
    // Part 1 items and cross-passage Reading items share generic stems/choices; scope fingerprint dedup by sourceId so distinct photos/passages are preserved.
    const fpDedupKey=it.fingerprint
      ?(it.kind==='listening'&&it.isPart1
        ?`p1:${it.sourceId||it.reviewKey}:${it.fingerprint}`
        :(it.kind==='reading'
          ?`rd:${it.sourceId||it.reviewKey}:${it.fingerprint}`
          :it.fingerprint))
      :'';
    if(fpDedupKey&&seenFingerprints.has(fpDedupKey))return false;
    seenKeys.add(it.reviewKey);
    if(it.wordId)seenWordIds.add(it.wordId);
    if(fpDedupKey)seenFingerprints.add(fpDedupKey);
    selected.push(it);
    return true;
  };

  const hasMastered=masteredScored.length>0;
  const targetMastered=hasMastered?Math.min(masteredScored.length,Math.max(1,Math.round(limit*0.2))):0;
  const priorityBudget=Math.max(1,limit-targetMastered);

  for(const it of [...wrongTier,...shakyTier,...dueTier]){
    if(selected.length>=priorityBudget)break;
    tryPush(it);
  }
  for(const it of masteredScored){
    if(selected.filter(x=>x.tier===4).length>=targetMastered)break;
    tryPush(it);
  }
  for(const it of [...wrongTier,...shakyTier,...dueTier,...masteredScored,...notDueDevelopingPool]){
    if(selected.length>=limit)break;
    tryPush(it);
  }

  return {
    queue:selected,
    counts:{
      wrong:wrongTier.length,
      shaky:shakyTier.length,
      due:dueTier.length,
      mastered:masteredPool.length,
      developing:notDueDevelopingPool.length,
      totalEligible:wrongTier.length+shakyTier.length+dueTier.length+masteredPool.length+notDueDevelopingPool.length
    }
  };
}

export function getWeakTopicsSummary(progress={}){
  const bank=readBank();
  const items=Object.entries(bank.items)
    .filter(([k,q])=>isActiveObjectiveBankItem(k,q))
    .map(([,q])=>q);
  const byGrammarTopic=new Map();
  const byKind=new Map();
  const weakQuestions=[];
  const recentHist=bank.history.slice(0,20);

  const recentWrongBySource=new Map();
  for(const h of recentHist){
    if(!h.correct&&(h.kind==='grammar'||h.kind==='grammar-ex')&&h.sourceId){
      recentWrongBySource.set(h.sourceId,(recentWrongBySource.get(h.sourceId)||0)+1);
    }
  }

  let gramAttempts=0,gramRight=0,gramWrong=0,gramRecovered=0,gramItemsCount=0;
  for(const q of items){
    if(!q)continue;
    const k=q.kind||'question';
    if(!byKind.has(k))byKind.set(k,{kind:k,attempts:0,wrong:0,right:0,recovered:0,unresolvedWrong:0});
    const ks=byKind.get(k);
    const seen=Number(q.seen)||0,w=Number(q.wrong)||0,r=Number(q.right)||0,rec=Number(q.recovered)||0;
    ks.attempts+=seen;ks.wrong+=w;ks.right+=r;ks.recovered+=rec;
    if(q.lastResult===0||q.wrongInCurrentRun)ks.unresolvedWrong++;

    if(k==='grammar'||k==='grammar-ex'){
      gramItemsCount++;
      gramAttempts+=seen;gramRight+=r;gramWrong+=w;gramRecovered+=rec;
      if(q.sourceId){
        const key=q.sourceId;
        if(!byGrammarTopic.has(key)){
          byGrammarTopic.set(key,{
            id:key,title:q.sourceTitle||key,category:q.grammarCategory||'',
            attempts:0,wrong:0,right:0,recovered:0,seen:0,unresolved:0,
            recentWrong20:recentWrongBySource.get(key)||0
          });
        }
        const gs=byGrammarTopic.get(key);
        gs.attempts+=seen;gs.seen+=seen;gs.wrong+=w;gs.right+=r;gs.recovered+=rec;
        if(q.lastResult===0||q.wrongInCurrentRun)gs.unresolved++;
      }
    }
    if(w>0){
      weakQuestions.push({id:q.id,kind:k,sourceId:q.sourceId||'',sourceTitle:q.sourceTitle||'',prompt:q.prompt||'',wrong:w,right:r,unresolved:q.lastResult===0||!!q.wrongInCurrentRun});
    }
  }

  // Merge saved completed grammarScore only if not already tracked in bank.items
  for(const [lid,sc] of Object.entries(progress?.grammarScore||{})){
    if(!sc||!sc.total)continue;
    const wrongs=Math.max(0,(Number(sc.total)||0)-(Number(sc.correct)||0));
    if(wrongs>0&&!byGrammarTopic.has(lid)){
      byGrammarTopic.set(lid,{
        id:lid,title:lid,category:'',
        attempts:Number(sc.total)||0,wrong:wrongs,right:Number(sc.correct)||0,
        recovered:0,seen:Number(sc.total)||0,unresolved:wrongs,
        recentWrong20:recentWrongBySource.get(lid)||0
      });
    }
  }

  const weakGrammarTopics=[...byGrammarTopic.values()]
    .filter(x=>x.wrong>0)
    .map(x=>{
      const attempts=Number(x.attempts)||0;
      const errorRate=attempts>0?Math.round((x.wrong/attempts)*100):0;
      return {...x,errorRate,smallSample:attempts<3};
    })
    .sort((a,b)=>
      (b.unresolved-a.unresolved)||
      (b.errorRate-a.errorRate)||
      (b.wrong-a.wrong)||
      (b.recentWrong20-a.recentWrong20)||
      (a.right-b.right)
    );

  // Only count words actually tested and failed/unmastered — NEVER newly viewed untested words (wrong=0, right=0).
  const wordEntries=Object.entries(progress?.words||{});
  const weakWords=wordEntries
    .filter(([,w])=>(w.wrong||0)>0&&((w.box||0)<5||w.lastResult===0))
    .map(([id,w])=>({id,box:w.box||0,wrong:w.wrong||0,right:w.right||0,seen:w.seen||0,due:w.due||0,lastResult:w.lastResult??null}))
    .sort((a,b)=>(b.wrong-a.wrong)||(a.box-b.box)||(a.right-b.right));

  const vocabBreakdown=summarizeVocabProgress(progress?.words);

  const recentWrong=recentHist.filter(h=>!h.correct).length;
  const recentRecovered=recentHist.filter(h=>h.recovered).length;
  const recentTotal=recentHist.length;
  const totalAttempts=Number(bank.totals.attempts)||0;
  const totalWrong=Number(bank.totals.wrong)||0;
  const totalRecovered=Number(bank.totals.recovered)||0;
  const totalRight=Number(bank.totals.correct)||0;

  return {
    weakGrammarTopics,
    weakWords,
    weakQuestions:weakQuestions.sort((a,b)=>(b.unresolved-a.unresolved)||(b.wrong-a.wrong)).slice(0,15),
    byKind:[...byKind.values()],
    recentSessions:bank.sessions.slice(0,5),
    grammarStats:{
      questionsAnswered:gramAttempts,
      questionRight:gramRight,
      questionWrong:gramWrong,
      questionRecovered:gramRecovered,
      bankQuestionsCount:gramItemsCount,
      completedLessons:Object.keys(progress?.grammar||{}).length,
      partialLessons:Object.keys(progress?.grammarPartial||{}).length
    },
    vocabBreakdown,
    totals:{
      attempts:totalAttempts,
      right:totalRight,
      wrong:totalWrong,
      recovered:totalRecovered,
      accuracyPct:totalAttempts?Math.round(totalRight/totalAttempts*100):null,
      recoveryPct:totalWrong?Math.min(100,Math.round(totalRecovered/totalWrong*100)):null
    },
    recentTrend:{
      total:recentTotal,
      wrong:recentWrong,
      recovered:recentRecovered,
      accuracyPct:recentTotal?Math.round((recentTotal-recentWrong)/recentTotal*100):null
    }
  };
}

/**
 * Safely migrate/archive grammar SRS records when questions are replaced (contentVersion >= 2)
 * or schema-normalized (missing q.id / q.prompt -> stable id / question).
 * - Never deletes bank.history or old SRS records.
 * - Replaced questions start fresh on their versioned key (e.g. grammar:<lid>:<qid>:v2);
 *   previous records are preserved in bank.archivedItems with superseded=true.
 * - Unchanged questions keep their exact mastery record (carrying forward only if a legacy
 *   no-id key was normalized to a stable q.id with the exact same content fingerprint).
 */
export function migrateGrammarReviewBank(lessons, now=Date.now()){
  const bank=readBank();
  if(!Array.isArray(lessons)||!lessons.length){
    return {archivedCount:0,normalizedCount:0,untouchedCount:Object.keys(bank.items).length,totalActiveItems:Object.keys(bank.items).length,totalArchivedItems:Object.keys(bank.archivedItems).length};
  }
  let archivedCount=0;
  let normalizedCount=0;

  for(const l of lessons){
    if(!l||!l.id||!Array.isArray(l.questions))continue;
    for(let qi=0;qi<l.questions.length;qi++){
      const q=l.questions[qi];
      if(!q||typeof q!=='object')continue;
      const newKey=questionReviewKey('grammar',l.id,qi,q);
      const newFp=questionFingerprint(q);
      const prevFp=String(q.previousFingerprint||'').trim();
      const legacyKey=String(q.legacySrsKey||'').trim();
      const ver=Number(q.contentVersion)||1;

      if(ver>=2){
        const candidateKeys=new Set();
        if(q.id)candidateKeys.add(`grammar:${l.id}:${q.id}`);
        if(prevFp)candidateKeys.add(`grammar:${l.id}:q${qi}:${prevFp}`);
        if(legacyKey)candidateKeys.add(legacyKey);
        for(const [ek,rec] of Object.entries(bank.items)){
          if(ek===newKey||!rec||rec.kind!=='grammar'||rec.sourceId!==l.id)continue;
          const sameId=Boolean(q.id&&rec.questionId===q.id);
          const samePrevFp=Boolean(prevFp&&rec.fingerprint===prevFp);
          if(sameId||samePrevFp)candidateKeys.add(ek);
        }
        for(const oldKey of candidateKeys){
          if(!oldKey||oldKey===newKey)continue;
          const oldRec=bank.items[oldKey];
          if(!oldRec)continue;
          if(oldRec.fingerprint&&newFp&&oldRec.fingerprint===newFp)continue;
          if(!bank.archivedItems[oldKey]){
            bank.archivedItems[oldKey]={
              ...clone(oldRec),
              archivedFromKey:oldKey,
              superseded:true,
              supersededBy:newKey,
              archivedAt:now,
              archiveReason:`content-replaced-v${ver}`
            };
          }
          delete bank.items[oldKey];
          archivedCount++;
        }
      }else if(legacyKey&&legacyKey!==newKey&&bank.items[legacyKey]){
        const oldRec=bank.items[legacyKey];
        const sameContent=!oldRec.fingerprint||!newFp||oldRec.fingerprint===newFp;
        if(sameContent){
          if(!bank.archivedItems[legacyKey]){
            bank.archivedItems[legacyKey]={
              ...clone(oldRec),
              archivedFromKey:legacyKey,
              superseded:false,
              migratedTo:newKey,
              archivedAt:now,
              archiveReason:'schema-id-normalized'
            };
          }
          if(!bank.items[newKey]){
            bank.items[newKey]={
              ...clone(oldRec),
              id:newKey,
              questionId:String(q.id||oldRec.questionId||''),
              legacySrsKey:legacyKey,
              migratedFromKey:legacyKey,
              migratedAt:now,
              fingerprint:newFp||oldRec.fingerprint
            };
          }
          delete bank.items[legacyKey];
          normalizedCount++;
        }
      }
    }
  }

  const totalActiveItems=Object.keys(bank.items).length;
  const totalArchivedItems=Object.keys(bank.archivedItems).length;
  const untouchedCount=Math.max(0,totalActiveItems-normalizedCount);
  if(archivedCount>0||normalizedCount>0){
    bank.migrations.push({
      id:'phase4a-grammar-srs-v2',
      at:now,
      archivedCount,
      normalizedCount,
      untouchedCount
    });
    setSession(BANK_KEY,bank);
  }
  return {archivedCount,normalizedCount,untouchedCount,totalActiveItems,totalArchivedItems};
}

const SRS_EQUALITY_FIELDS=['seen','right','wrong','recovered','firstAttemptRight','firstAttemptWrong','box','due','last','lastResult','wrongInCurrentRun'];
const normStem=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
const normChoicesSorted=arr=>(Array.isArray(arr)?arr:[]).map(c=>String(c||'').normalize('NFC').trim().toLowerCase()).sort().join('|');
const normSegList=arr=>(Array.isArray(arr)?arr:[]).map(s=>normStem(typeof s==='string'?s:(s?.text||''))).join('||');
const recordPayloadHash=rec=>fnv1a(JSON.stringify({
  id:rec?.id||'',
  questionId:rec?.questionId||'',
  sourceId:rec?.sourceId||'',
  seen:Number(rec?.seen)||0,
  right:Number(rec?.right)||0,
  wrong:Number(rec?.wrong)||0,
  recovered:Number(rec?.recovered)||0,
  firstAttemptRight:Number(rec?.firstAttemptRight)||0,
  firstAttemptWrong:Number(rec?.firstAttemptWrong)||0,
  box:Number(rec?.box)||0,
  due:Number(rec?.due)||0,
  last:Number(rec?.last)||0,
  lastResult:rec?.lastResult??null,
  wrongInCurrentRun:!!rec?.wrongInCurrentRun,
  fingerprint:rec?.fingerprint||'',
  prompt:rec?.prompt||''
}));

function areSrsFieldsIdentical(a,b){
  if(!a||!b)return false;
  for(const f of SRS_EQUALITY_FIELDS){
    if(f==='wrongInCurrentRun'){if(!!a[f]!==!!b[f])return false;}
    else if(f==='lastResult'){if((a[f]??null)!==(b[f]??null))return false;}
    else{if((Number(a[f])||0)!==(Number(b[f])||0))return false;}
  }
  return true;
}

function writeNonCollidingArchive(archivedItems, baseKey, payload){
  const hash=recordPayloadHash(payload);
  const entryMatches=(existing,targetHash)=>existing&&recordPayloadHash(existing)===targetHash;
  if(!archivedItems[baseKey]){
    archivedItems[baseKey]=payload;
    return {key:baseKey,reused:false};
  }
  if(entryMatches(archivedItems[baseKey],hash)){
    return {key:baseKey,reused:true};
  }
  const hashedKey=`${baseKey}::mig::${hash}`;
  if(!archivedItems[hashedKey]){
    archivedItems[hashedKey]=payload;
    return {key:hashedKey,reused:false};
  }
  if(entryMatches(archivedItems[hashedKey],hash)){
    return {key:hashedKey,reused:true};
  }
  let n=2;
  while(n<100){
    const k=`${hashedKey}::${n}`;
    if(!archivedItems[k]){
      archivedItems[k]=payload;
      return {key:k,reused:false};
    }
    if(entryMatches(archivedItems[k],hash)){
      return {key:k,reused:true};
    }
    n++;
  }
  const fallbackKey=`${hashedKey}::${Date.now()}`;
  archivedItems[fallbackKey]=payload;
  return {key:fallbackKey,reused:false};
}

function verifyListeningRecordIdentity(rec, passage, qi, q, candidateKey){
  if(!rec||typeof rec!=='object')return {ok:false,reason:'invalid_record'};
  const pid=String(passage?.id||'').trim();
  const qid=String(q?.id||'').trim();
  const fallbackKey=`listening:${pid}:q${qi}`;
  const isBareQid=Boolean(qid&&candidateKey===qid);
  if(candidateKey!==fallbackKey&&!isBareQid){
    return {ok:false,reason:'unrecognized_legacy_key'};
  }
  // Never match on sourceId alone. Require explicit stem + choice-content verification (and fingerprint when present).
  const expectedStem=normStem(q.prompt||q.question||'');
  const recStem=normStem(rec.prompt||'');
  if(!recStem||!expectedStem||recStem!==expectedStem){
    return {ok:false,reason:rec.sourceId===pid?'sourceid-only-stem-mismatch':'stem-mismatch'};
  }
  const currChoices=normChoicesSorted(q.choices);
  const prevChoices=Array.isArray(q.previousChoices)?normChoicesSorted(q.previousChoices):null;
  const recChoices=Array.isArray(rec.choices)?normChoicesSorted(rec.choices):'';
  if(!recChoices||(recChoices!==currChoices&&recChoices!==prevChoices)){
    return {ok:false,reason:'choice-content-mismatch'};
  }
  const newFp=questionFingerprint(q);
  const prevFp=Array.isArray(q.previousChoices)?questionFingerprint({prompt:q.prompt,question:q.question,choices:q.previousChoices}):'';
  if(rec.fingerprint){
    if(rec.fingerprint!==newFp&&(!prevFp||rec.fingerprint!==prevFp)){
      return {ok:false,reason:'fingerprint-mismatch'};
    }
  }
  if(rec.sourceId&&rec.sourceId!==pid){
    return {ok:false,reason:'sourceid-mismatch'};
  }
  // All 12 Part 1 questions share the generic stem/choices fingerprint ('n56vdg'): enforce passage + segment/photo corroboration.
  const isP1=passage?.part==='Part 1'||rec.isPart1===true;
  if(isP1){
    if(rec.sourceId!==pid)return {ok:false,reason:'part1-missing-sourceid'};
    const hasBothSegs=Array.isArray(rec.rawSegments)&&rec.rawSegments.length>0&&Array.isArray(passage?.segments)&&passage.segments.length>0;
    const hasBothPhoto=Boolean(rec.photo&&passage?.photo);
    if(hasBothSegs&&normSegList(rec.rawSegments)!==normSegList(passage.segments)){
      return {ok:false,reason:'part1-segment-mismatch'};
    }
    if(hasBothPhoto&&String(rec.photo)!==String(passage.photo)){
      return {ok:false,reason:'part1-photo-mismatch'};
    }
  }
  return {ok:true,newFp:newFp||prevFp||''};
}

let pendingListeningMigration=false;
export function markListeningMigrationPending(val=true){pendingListeningMigration=!!val;}
export function isListeningMigrationPending(){return pendingListeningMigration;}

/**
 * Hardened zero-sum, non-destructive Listening SRS key migration for Workstream H (2.96.8).
 * - Never modifies questionReviewKey().
 * - Never sums counters across keys (no attempt-level provenance exists in Review Bank).
 * - Never deletes either active record on conflict; uses bank.conflicts + conflictRole ('shadowed'|'quarantined').
 * - Never mutates bank.totals or bank.history.
 * - Never overwrites occupied bank.archivedItems entries.
 * - Commits atomically once per call only if dirty=true; strictly idempotent.
 */
export function migrateListeningReviewBank(passages, now=Date.now()){
  const liveBank=readBank();
  if(!Array.isArray(passages)||!passages.length){
    return {migratedCount:0,exactDupCount:0,conflictCount:0,quarantinedCount:0,untouchedCount:Object.keys(liveBank.items).length,totalActiveItems:Object.keys(liveBank.items).length,totalArchivedItems:Object.keys(liveBank.archivedItems).length,totalConflicts:Object.keys(liveBank.conflicts).length,dirty:false};
  }
  const bank=clone(liveBank);
  let dirty=false;
  let migratedCount=0;
  let exactDupCount=0;
  let conflictCount=0;
  let quarantinedCount=0;
  let untouchedCount=0;

  const ensureConflict=(oldKey,newKey,reason,oldRec,newRec,extra={})=>{
    const conflictId=`listening-conflict:${oldKey}->${newKey}`;
    if(!bank.conflicts[conflictId]){
      bank.conflicts[conflictId]={
        id:conflictId,
        kind:'listening',
        oldKey,
        newKey,
        reason,
        autoMerged:false,
        detectedAt:now,
        ...extra,
        oldSnapshot:oldRec?{seen:Number(oldRec.seen)||0,right:Number(oldRec.right)||0,wrong:Number(oldRec.wrong)||0,box:Number(oldRec.box)||0,due:Number(oldRec.due)||0,last:Number(oldRec.last)||0,lastResult:oldRec.lastResult??null,fingerprint:oldRec.fingerprint||'',sourceId:oldRec.sourceId||''}:null,
        newSnapshot:newRec?{seen:Number(newRec.seen)||0,right:Number(newRec.right)||0,wrong:Number(newRec.wrong)||0,box:Number(newRec.box)||0,due:Number(newRec.due)||0,last:Number(newRec.last)||0,lastResult:newRec.lastResult??null,fingerprint:newRec.fingerprint||'',sourceId:newRec.sourceId||''}:null
      };
      dirty=true;
    }
    return conflictId;
  };

  for(const passage of passages){
    if(!passage||!passage.id||!Array.isArray(passage.questions))continue;
    const isP1=passage.part==='Part 1';
    const transcriptTxt=(passage.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
    for(let qi=0;qi<passage.questions.length;qi++){
      const q=passage.questions[qi];
      if(!q||typeof q!=='object')continue;
      const qid=String(q.id||'').trim();
      if(!qid)continue;
      const newKey=questionReviewKey('listening',passage.id,qi,q);
      const legacyFallbackKey=`listening:${passage.id}:q${qi}`;
      const candidateKeys=[legacyFallbackKey];
      if(qid!==newKey&&qid!==legacyFallbackKey)candidateKeys.push(qid);

      let foundAnyLegacy=false;
      for(const oldKey of candidateKeys){
        if(!oldKey||oldKey===newKey)continue;
        const oldRec=bank.items[oldKey];
        if(!oldRec)continue;
        foundAnyLegacy=true;

        const newRec=bank.items[newKey];
        const idCheck=verifyListeningRecordIdentity(oldRec,passage,qi,q,oldKey);

        // Case D / E: identity verification failed -> preserve & quarantine without overwriting or deleting.
        if(!idCheck.ok){
          const conflictId=ensureConflict(oldKey,newKey,idCheck.reason,oldRec,newRec||null,{identityVerified:false});
          writeNonCollidingArchive(bank.archivedItems,oldKey,{
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            conflictId,
            archivedAt:now,
            archiveReason:idCheck.reason
          });
          if(oldRec.conflictRole!=='quarantined'||oldRec.conflictId!==conflictId||!oldRec.conflictPending){
            oldRec.conflictPending=true;
            oldRec.conflictId=conflictId;
            oldRec.conflictRole='quarantined';
            quarantinedCount++;
            dirty=true;
          }
          continue;
        }

        // Case A / B (Single legacy key only): move exact SRS state verbatim & archive non-collidingly.
        if(!newRec){
          const archPayload={
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            migratedTo:newKey,
            archivedAt:now,
            archiveReason:'listening-qid-backfill-v1'
          };
          const archRes=writeNonCollidingArchive(bank.archivedItems,oldKey,archPayload);
          const migrated={
            ...clone(oldRec),
            id:newKey,
            questionId:qid,
            sourceId:passage.id,
            sourceTitle:passage.title||oldRec.sourceTitle||passage.id,
            part:passage.part||oldRec.part||'',
            topic:passage.topic||oldRec.topic||'',
            prompt:String(q.prompt||q.question||oldRec.prompt||'').slice(0,1200),
            choices:Array.isArray(q.choices)?q.choices.slice(0,8).map(c=>String(c).slice(0,300)):oldRec.choices,
            answerIndex:Number.isInteger(q.answerIndex)?q.answerIndex:oldRec.answerIndex,
            explanation:String(q.explanation||oldRec.explanation||'').slice(0,1200),
            isPart1:isP1?true:(oldRec.isPart1===true),
            rawSegments:isP1?(passage.segments||[]).map(s=>String(s?.text||'').slice(0,300)):oldRec.rawSegments,
            context:isP1?'':(transcriptTxt||oldRec.context||'').slice(0,1800),
            fingerprint:idCheck.newFp||oldRec.fingerprint,
            legacySrsKey:oldKey,
            migratedFromKey:oldKey,
            archivedCopyKey:archRes.key,
            migratedAt:now
          };
          delete migrated.conflictPending;
          delete migrated.conflictId;
          delete migrated.conflictRole;
          bank.items[newKey]=migrated;
          delete bank.items[oldKey];
          migratedCount++;
          dirty=true;
          continue;
        }

        // Case F (exact duplicate backup): verify canonical identity + byte-identical SRS fields -> archive duplicate, zero sum.
        const newIdCheck=verifyListeningRecordIdentity(newRec,passage,qi,q,legacyFallbackKey);
        const newFpMatch=!newRec.fingerprint||newRec.fingerprint===idCheck.newFp||(Array.isArray(q.previousChoices)&&newRec.fingerprint===questionFingerprint({prompt:q.prompt,question:q.question,choices:q.previousChoices}));
        if(newIdCheck.ok&&newFpMatch&&areSrsFieldsIdentical(oldRec,newRec)){
          // Archive oldRec non-collidingly and remove duplicate active copy; never sum counters.
          writeNonCollidingArchive(bank.archivedItems,oldKey,{
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            duplicateOf:newKey,
            archivedAt:now,
            archiveReason:'exact-duplicate-backup-noop'
          });
          delete bank.items[oldKey];
          exactDupCount++;
          dirty=true;
          continue;
        }

        // Case C / G (dual-key divergent SRS counters or canonical newer): NEVER sum, NEVER delete either.
        const canonicalNewer=(Number(newRec.last)||0)>(Number(oldRec.last)||0);
        const conflictReason=!(newIdCheck.ok&&newFpMatch)
          ?'canonical-fingerprint-mismatch'
          :(canonicalNewer?'dual-key-canonical-newer':'dual-key-divergent-counters');
        const conflictId=ensureConflict(oldKey,newKey,conflictReason,oldRec,newRec,{
          identityVerified:Boolean(newFpMatch&&newIdCheck.ok),
          canonicalNewer
        });
        const archRes=writeNonCollidingArchive(bank.archivedItems,oldKey,{
          ...clone(oldRec),
          archivedFromKey:oldKey,
          superseded:false,
          conflictId,
          archivedAt:now,
          archiveReason:conflictReason
        });
        if(oldRec.conflictRole!=='shadowed'||oldRec.conflictId!==conflictId||!oldRec.conflictPending||oldRec.archivedCopyKey!==archRes.key){
          oldRec.conflictPending=true;
          oldRec.conflictId=conflictId;
          oldRec.conflictRole='shadowed';
          oldRec.archivedCopyKey=archRes.key;
          conflictCount++;
          dirty=true;
        }
      }

      if(!foundAnyLegacy&&bank.items[newKey]){
        untouchedCount++;
      }
    }
  }

  if(dirty){
    bank.migrations.push({
      id:'workstream-h-listening-srs-v1',
      at:now,
      migratedCount,
      exactDupCount,
      conflictCount,
      quarantinedCount,
      untouchedCount
    });
    setSession(BANK_KEY,bank);
  }
  pendingListeningMigration=false;
  return {
    migratedCount,
    exactDupCount,
    conflictCount,
    quarantinedCount,
    untouchedCount,
    totalActiveItems:Object.keys(bank.items).length,
    totalArchivedItems:Object.keys(bank.archivedItems).length,
    totalConflicts:Object.keys(bank.conflicts).length,
    dirty
  };
}

const GENERIC_PART6_STEM_RE=/^choose the best (?:word|phrase|sentence)\b/i;
const getReadingPassageContext=passage=>String(passage?.passage||(Array.isArray(passage?.documents)?passage.documents.map(d=>d?.text||d?.content||'').join('\n\n'):'')||'').slice(0,1800);
const normReadingContext=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');

function buildReadingFpCounts(passages){
  const counts=new Map();
  for(const p of (passages||[])){
    if(!p||!Array.isArray(p.questions))continue;
    for(const q of p.questions){
      if(!q||typeof q!=='object')continue;
      const fp=questionFingerprint(q);
      if(fp)counts.set(fp,(counts.get(fp)||0)+1);
    }
  }
  return counts;
}

export function verifyReadingRecordIdentity(rec, passage, q, qi, candidateKey, collisionFps=null){
  if(!rec||typeof rec!=='object')return {ok:false,reason:'invalid_record'};
  const pid=String(passage?.id||'').trim();
  const qid=String(q?.id||'').trim();
  const fallbackKey=`reading:${pid}:q${qi}`;
  const isBareQid=Boolean(qid&&candidateKey===qid);
  if(candidateKey!==fallbackKey&&!isBareQid){
    return {ok:false,reason:'unrecognized_legacy_key'};
  }
  // Never match on passage sourceId alone or fingerprint alone.
  if(!pid||rec.sourceId!==pid){
    return {ok:false,reason:rec.sourceId?'sourceid-mismatch':'missing-sourceid'};
  }
  const expectedStem=normStem(q?.question||q?.prompt||'');
  const recStem=normStem(rec.prompt||'');
  if(!recStem||!expectedStem||recStem!==expectedStem){
    return {ok:false,reason:'stem-mismatch'};
  }
  const currChoices=normChoicesSorted(q?.choices);
  const prevChoices=Array.isArray(q?.previousChoices)?normChoicesSorted(q.previousChoices):null;
  const recChoices=Array.isArray(rec.choices)?normChoicesSorted(rec.choices):'';
  if(!recChoices||(recChoices!==currChoices&&recChoices!==prevChoices)){
    return {ok:false,reason:'choice-content-mismatch'};
  }
  const newFp=questionFingerprint(q);
  const prevFp=Array.isArray(q?.previousChoices)?questionFingerprint({prompt:q.prompt,question:q.question,choices:q.previousChoices}):'';
  if(rec.fingerprint){
    if(rec.fingerprint!==newFp&&(!prevFp||rec.fingerprint!==prevFp)){
      return {ok:false,reason:'fingerprint-mismatch'};
    }
  }
  // Context corroboration for colliding fingerprints, generic Part 6 stems, and double/triple passages.
  const isColliding=Boolean(newFp&&collisionFps&&collisionFps.has(newFp));
  const isGenericP6=passage?.part==='Part 6'&&GENERIC_PART6_STEM_RE.test(expectedStem);
  const isMultiDoc=Array.isArray(passage?.documents)&&passage.documents.length>=2;
  const expectedCtx=normReadingContext(getReadingPassageContext(passage));
  const recCtx=normReadingContext(rec.context||'');
  if(recCtx){
    const exactOrPrefixMatch=recCtx===expectedCtx||(recCtx.length>=40&&expectedCtx.startsWith(recCtx))||(expectedCtx.length>=40&&recCtx.startsWith(expectedCtx));
    if(!exactOrPrefixMatch){
      return {ok:false,reason:isColliding||isGenericP6?'part6-or-collision-context-mismatch':'context-mismatch'};
    }
  }else if(isColliding||isGenericP6){
    return {ok:false,reason:'ambiguous-missing-context'};
  }else if(isMultiDoc&&!rec.fingerprint){
    return {ok:false,reason:'multidoc-missing-evidence'};
  }
  return {ok:true,newFp:newFp||prevFp||'',hasFingerprint:Boolean(rec.fingerprint)};
}

let pendingReadingMigration=false;
let readingMigrationBlocked=false;
let readingMigrationError='';
export function markReadingMigrationPending(val=true){pendingReadingMigration=!!val;}
export function isReadingMigrationPending(){return pendingReadingMigration;}
export function isReadingMigrationBlocked(){return readingMigrationBlocked;}
export function getReadingMigrationError(){return readingMigrationError;}

/**
 * Hardened zero-sum, non-destructive Reading SRS key migration (Wave 2 — 2.96.18-r8).
 * - Never modifies questionReviewKey().
 * - Never sums counters across keys.
 * - Preserves all 245 existing canonical keys untouched.
 * - Skips 65 archived questions without q.id.
 * - Fails closed on ambiguous/colliding stems, choices, fingerprints, or contexts.
 * - Commits atomically once on cloned bank when dirty=true; strictly idempotent.
 */
export function migrateReadingReviewBank(passages, now=Date.now()){
  const liveBank=readBank();
  if(!Array.isArray(passages)||!passages.length){
    return {migratedCount:0,exactDupCount:0,conflictCount:0,quarantinedCount:0,untouchedCount:Object.keys(liveBank.items).length,totalActiveItems:Object.keys(liveBank.items).length,totalArchivedItems:Object.keys(liveBank.archivedItems).length,totalConflicts:Object.keys(liveBank.conflicts).length,dirty:false,blocked:readingMigrationBlocked};
  }
  const fpCounts=buildReadingFpCounts(passages);
  const collisionFps=new Set([...fpCounts.entries()].filter(([,c])=>c>1).map(([fp])=>fp));
  const bank=clone(liveBank);
  let dirty=false;
  let migratedCount=0;
  let exactDupCount=0;
  let conflictCount=0;
  let quarantinedCount=0;
  let untouchedCount=0;

  const ensureConflict=(oldKey,newKey,reason,oldRec,newRec,extra={})=>{
    const conflictId=`reading-conflict:${oldKey}->${newKey}`;
    if(!bank.conflicts[conflictId]){
      bank.conflicts[conflictId]={
        id:conflictId,
        kind:'reading',
        oldKey,
        newKey,
        reason,
        autoMerged:false,
        resolutionStatus:'unresolved',
        displaySelection:newRec?'canonical':'quarantined-legacy',
        detectedAt:now,
        ...extra,
        oldSnapshot:oldRec?{seen:Number(oldRec.seen)||0,right:Number(oldRec.right)||0,wrong:Number(oldRec.wrong)||0,recovered:Number(oldRec.recovered)||0,firstAttemptRight:Number(oldRec.firstAttemptRight)||0,firstAttemptWrong:Number(oldRec.firstAttemptWrong)||0,box:Number(oldRec.box)||0,due:Number(oldRec.due)||0,last:Number(oldRec.last)||0,lastResult:oldRec.lastResult??null,wrongInCurrentRun:!!oldRec.wrongInCurrentRun,fingerprint:oldRec.fingerprint||'',sourceId:oldRec.sourceId||'',contextLen:String(oldRec.context||'').length}:null,
        newSnapshot:newRec?{seen:Number(newRec.seen)||0,right:Number(newRec.right)||0,wrong:Number(newRec.wrong)||0,recovered:Number(newRec.recovered)||0,firstAttemptRight:Number(newRec.firstAttemptRight)||0,firstAttemptWrong:Number(newRec.firstAttemptWrong)||0,box:Number(newRec.box)||0,due:Number(newRec.due)||0,last:Number(newRec.last)||0,lastResult:newRec.lastResult??null,wrongInCurrentRun:!!newRec.wrongInCurrentRun,fingerprint:newRec.fingerprint||'',sourceId:newRec.sourceId||'',contextLen:String(newRec.context||'').length}:null
      };
      dirty=true;
    }
    return conflictId;
  };

  for(const passage of passages){
    if(!passage||!passage.id||!Array.isArray(passage.questions))continue;
    if(passage.editorialStatus==='archived-reading-part5')continue;
    const passageTxt=getReadingPassageContext(passage);
    for(let qi=0;qi<passage.questions.length;qi++){
      const q=passage.questions[qi];
      if(!q||typeof q!=='object')continue;
      const qid=String(q.id||'').trim();
      if(!qid)continue;
      const newKey=questionReviewKey('reading',passage.id,qi,q);
      const legacyFallbackKey=`reading:${passage.id}:q${qi}`;
      const candidateKeys=[legacyFallbackKey];
      if(qid!==newKey&&qid!==legacyFallbackKey)candidateKeys.push(qid);

      let foundAnyLegacy=false;
      for(const oldKey of candidateKeys){
        if(!oldKey||oldKey===newKey)continue;
        const oldRec=bank.items[oldKey];
        if(!oldRec)continue;
        foundAnyLegacy=true;

        const newRec=bank.items[newKey];
        const idCheck=verifyReadingRecordIdentity(oldRec,passage,q,qi,oldKey,collisionFps);

        // Identity failure -> preserve & quarantine without overwriting or deleting.
        if(!idCheck.ok){
          const conflictId=ensureConflict(oldKey,newKey,idCheck.reason,oldRec,newRec||null,{identityVerified:false,displaySelection:'quarantined-legacy'});
          const archRes=writeNonCollidingArchive(bank.archivedItems,oldKey,{
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            conflictId,
            archivedAt:now,
            archiveReason:idCheck.reason
          });
          if(oldRec.conflictRole!=='quarantined'||oldRec.conflictId!==conflictId||!oldRec.conflictPending||oldRec.archivedCopyKey!==archRes.key){
            oldRec.conflictPending=true;
            oldRec.conflictId=conflictId;
            oldRec.conflictRole='quarantined';
            oldRec.archivedCopyKey=archRes.key;
            quarantinedCount++;
            dirty=true;
          }
          continue;
        }

        // CASE A: Single legacy key only -> move exact SRS state verbatim & archive non-collidingly.
        if(!newRec){
          const archRes=writeNonCollidingArchive(bank.archivedItems,oldKey,{
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            migratedTo:newKey,
            archivedAt:now,
            archiveReason:'reading-qid-backfill-v1'
          });
          const migrated={
            ...clone(oldRec),
            id:newKey,
            questionId:qid,
            questionIndex:qi,
            sourceId:passage.id,
            sourceTitle:passage.title||oldRec.sourceTitle||passage.id,
            part:passage.part||oldRec.part||'Part 7',
            topic:passage.topic||oldRec.topic||'',
            prompt:String(q.question||q.prompt||oldRec.prompt||'').slice(0,1200),
            choices:Array.isArray(q.choices)?q.choices.slice(0,8).map(c=>String(c).slice(0,300)):oldRec.choices,
            answerIndex:Number.isInteger(q.answerIndex)?q.answerIndex:oldRec.answerIndex,
            explanation:String(q.explanation||oldRec.explanation||'').slice(0,1200),
            context:(passageTxt||oldRec.context||'').slice(0,1800),
            fingerprint:idCheck.newFp||oldRec.fingerprint,
            legacySrsKey:oldKey,
            migratedFromKey:oldKey,
            archivedCopyKey:archRes.key,
            migratedAt:now
          };
          delete migrated.conflictPending;
          delete migrated.conflictId;
          delete migrated.conflictRole;
          bank.items[newKey]=migrated;
          delete bank.items[oldKey];
          migratedCount++;
          dirty=true;
          continue;
        }

        // CASE E: Exact duplicate backup -> verify both identities & byte-identical SRS fields, zero sum.
        const newIdCheck=verifyReadingRecordIdentity(newRec,passage,q,qi,legacyFallbackKey,collisionFps);
        const newFpMatch=!newRec.fingerprint||newRec.fingerprint===idCheck.newFp||(Array.isArray(q.previousChoices)&&newRec.fingerprint===questionFingerprint({prompt:q.prompt,question:q.question,choices:q.previousChoices}));
        if(newIdCheck.ok&&newFpMatch&&areSrsFieldsIdentical(oldRec,newRec)){
          writeNonCollidingArchive(bank.archivedItems,oldKey,{
            ...clone(oldRec),
            archivedFromKey:oldKey,
            superseded:false,
            duplicateOf:newKey,
            archivedAt:now,
            archiveReason:'exact-duplicate-backup-noop'
          });
          delete bank.items[oldKey];
          exactDupCount++;
          dirty=true;
          continue;
        }

        // CASE C / D: Dual-key divergent counters or canonical newer -> NEVER sum, NEVER delete either.
        const canonicalNewer=(Number(newRec.last)||0)>(Number(oldRec.last)||0);
        const conflictReason=!(newIdCheck.ok&&newFpMatch)
          ?'canonical-fingerprint-mismatch'
          :(canonicalNewer?'dual-key-canonical-newer':'dual-key-divergent-counters');
        const conflictId=ensureConflict(oldKey,newKey,conflictReason,oldRec,newRec,{
          identityVerified:Boolean(newFpMatch&&newIdCheck.ok),
          canonicalNewer,
          displaySelection:(newFpMatch&&newIdCheck.ok)?'canonical':'quarantined-legacy'
        });
        const archRes=writeNonCollidingArchive(bank.archivedItems,oldKey,{
          ...clone(oldRec),
          archivedFromKey:oldKey,
          superseded:false,
          conflictId,
          archivedAt:now,
          archiveReason:conflictReason
        });
        if(oldRec.conflictRole!=='shadowed'||oldRec.conflictId!==conflictId||!oldRec.conflictPending||oldRec.archivedCopyKey!==archRes.key){
          oldRec.conflictPending=true;
          oldRec.conflictId=conflictId;
          oldRec.conflictRole='shadowed';
          oldRec.archivedCopyKey=archRes.key;
          conflictCount++;
          dirty=true;
        }
      }

      if(!foundAnyLegacy&&bank.items[newKey]){
        untouchedCount++;
      }
    }
  }

  if(dirty){
    bank.migrations.push({
      id:'wave2-reading-srs-v1',
      at:now,
      migratedCount,
      exactDupCount,
      conflictCount,
      quarantinedCount,
      untouchedCount
    });
    try{
      setSession(BANK_KEY,bank);
      readingMigrationBlocked=false;
      readingMigrationError='';
    }catch(commitErr){
      readingMigrationBlocked=true;
      readingMigrationError=String(commitErr?.message||commitErr||'READING_MIGRATION_COMMIT_FAILED');
      throw commitErr;
    }
  }else{
    readingMigrationBlocked=false;
    readingMigrationError='';
  }
  pendingReadingMigration=false;
  return {
    migratedCount,
    exactDupCount,
    conflictCount,
    quarantinedCount,
    untouchedCount,
    totalActiveItems:Object.keys(bank.items).length,
    totalArchivedItems:Object.keys(bank.archivedItems).length,
    totalConflicts:Object.keys(bank.conflicts).length,
    dirty,
    blocked:readingMigrationBlocked
  };
}
