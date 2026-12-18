// Unified cross-content question & vocabulary spaced review bank.
// Persisted inside the existing IndexedDB-backed sessions store ('questionReviewBank').
import {getSession,setSession} from './sessions.js';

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
  if(k==='grammar'){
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
const isObjectiveBankItem=(id,item)=>!!(item&&!isVocabReviewItem(id,item)&&item.kind!=='speaking'&&item.kind!=='writing');

function readBank(){
  const bank=getSession(BANK_KEY);
  if(!bank||typeof bank!=='object'||Array.isArray(bank)){
    return {items:{},vocabTelemetry:{},history:[],sessions:[],totals:{attempts:0,correct:0,wrong:0,recovered:0}};
  }
  if(!bank.items||typeof bank.items!=='object'||Array.isArray(bank.items))bank.items={};
  if(!bank.vocabTelemetry||typeof bank.vocabTelemetry!=='object'||Array.isArray(bank.vocabTelemetry))bank.vocabTelemetry={};
  if(!Array.isArray(bank.history))bank.history=[];
  if(!Array.isArray(bank.sessions))bank.sessions=[];
  if(!bank.totals||typeof bank.totals!=='object')bank.totals={attempts:0,correct:0,wrong:0,recovered:0};
  if(!Number.isFinite(Number(bank.totals.recovered)))bank.totals.recovered=0;
  return bank;
}

const STRING_SNAPSHOT_KEYS=[
  'kind','sourceId','sourceTitle','grammarCategory','grammarLevel','topic','cefr','pos',
  'prompt','explanation','answerExplanation','grammarRule','tip','context','part','photo','questionId','fingerprint',
  'wordId','word','phonetic','meaning','definition'
];

function cleanSnapshot(snapshot={}){
  const out={};
  for(const key of STRING_SNAPSHOT_KEYS){
    const value=snapshot[key];
    if(value===undefined||value===null)continue;
    if(typeof value==='string')out[key]=value.slice(0,key==='context'?1800:1200);
  }
  if(Array.isArray(snapshot.choices))out.choices=snapshot.choices.slice(0,8).map(x=>String(x).slice(0,300));
  if(Array.isArray(snapshot.choiceExplanations))out.choiceExplanations=snapshot.choiceExplanations.slice(0,8).map(x=>String(x||'').slice(0,400));
  if(Array.isArray(snapshot.rawSegments))out.rawSegments=snapshot.rawSegments.slice(0,8).map(x=>String(x).slice(0,300));
  if(Number.isInteger(snapshot.answerIndex))out.answerIndex=snapshot.answerIndex;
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
    const vt=prevT||{wordId:wid,seen:0,right:0,wrong:0,recovered:0,firstAttemptRight:0,firstAttemptWrong:0,independentRight:0,assistedRight:0,firstAttemptAssisted:0,last:0,lastResult:null,wrongInCurrentRun:false};
    const wasWrongRun=!!vt.wrongInCurrentRun;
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
      if(hintUsed){
        vt.assistedRight=(Number(vt.assistedRight)||0)+1;
        if(!wasWrongRun&&isFirstAttempt)vt.firstAttemptAssisted=(Number(vt.firstAttemptAssisted)||0)+1;
      }else{
        vt.independentRight=(Number(vt.independentRight)||0)+1;
        if(!wasWrongRun&&isFirstAttempt)vt.firstAttemptRight=(Number(vt.firstAttemptRight)||0)+1;
      }
      if(wasWrongRun){
        vt.recovered=(Number(vt.recovered)||0)+1;
        bank.totals.recovered=(Number(bank.totals.recovered)||0)+1;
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
      recovered:!!(correct&&wasWrongRun),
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

export function allQuestionReviewItems(){
  const bank=readBank();
  return Object.entries(bank.items)
    .filter(([k,q])=>isObjectiveBankItem(k,q))
    .map(([,q])=>clone(q));
}

export function dueQuestionReviews(limit=100){
  const now=Date.now(),bank=readBank();
  return Object.entries(bank.items)
    .filter(([k,q])=>isObjectiveBankItem(k,q)&&q.due<=now&&Array.isArray(q.choices)&&q.choices.length>=2&&Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.choices.length)
    .map(([,q])=>q)
    .sort((a,b)=>(a.lastResult===0?0:1)-(b.lastResult===0?0:1)||(b.wrong||0)-(a.wrong||0)||(a.due||0)-(b.due||0))
    .slice(0,Math.max(1,Math.min(300,Number(limit)||100)))
    .map(q=>clone(q));
}

export function questionReviewStats(){
  const bank=readBank();
  const items=Object.entries(bank.items)
    .filter(([k,q])=>isObjectiveBankItem(k,q))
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
    sessions:bank.sessions.length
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

  // 1) Objective Questions from Review Bank (excludes vocab:* and ungraded Speaking/Writing)
  for(const [key,q] of Object.entries(bank.items)){
    if(!isObjectiveBankItem(key,q)||!isValidQuestionItem(q))continue;
    const isTopicMatch=focusTopic&&((q.sourceId||'').toLowerCase()===focusTopic||(q.grammarCategory||'').toLowerCase()===focusTopic||(q.topic||'').toLowerCase().includes(focusTopic)||(q.sourceTitle||'').toLowerCase().includes(focusTopic));
    const isKindMatch=focusKind&&(q.kind||'').toLowerCase()===focusKind;
    const boost=(isTopicMatch?2:0)+(isKindMatch?1:0);
    const entry={
      itemType:'question',
      reviewKey:q.id||key,
      kind:q.kind||'question',
      sourceId:q.sourceId||'',
      sourceTitle:q.sourceTitle||'',
      grammarCategory:q.grammarCategory||'',
      part:q.part||'',
      topic:q.topic||'',
      prompt:q.prompt||'',
      choices:clone(q.choices),
      answerIndex:q.answerIndex,
      explanation:q.explanation||q.answerExplanation||'',
      answerExplanation:q.answerExplanation||q.explanation||'',
      choiceExplanations:Array.isArray(q.choiceExplanations)?clone(q.choiceExplanations):null,
      grammarRule:q.grammarRule||'',
      tip:q.tip||'',
      context:q.context||'',
      photo:q.photo||'',
      isPart1:!!q.isPart1,
      rawSegments:Array.isArray(q.rawSegments)?clone(q.rawSegments):null,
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
    if(it.fingerprint&&seenFingerprints.has(it.fingerprint))return false;
    seenKeys.add(it.reviewKey);
    if(it.wordId)seenWordIds.add(it.wordId);
    if(it.fingerprint)seenFingerprints.add(it.fingerprint);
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
    .filter(([k,q])=>isObjectiveBankItem(k,q))
    .map(([,q])=>q);
  const byGrammarTopic=new Map();
  const byKind=new Map();
  const weakQuestions=[];
  const recentHist=bank.history.slice(0,20);

  const recentWrongBySource=new Map();
  for(const h of recentHist){
    if(!h.correct&&h.kind==='grammar'&&h.sourceId){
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

    if(k==='grammar'){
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

  const viewedOnlyCount=wordEntries.filter(([,w])=>(w.seen||0)>0&&!(w.right||0)&&!(w.wrong||0)).length;
  const testedCount=wordEntries.filter(([,w])=>(w.right||0)+(w.wrong||0)>0).length;
  const independentCount=wordEntries.filter(([,w])=>{
    const indep=Number(w.independentRight)||0;
    const assist=Number(w.assistedRight)||0;
    if(indep>0)return true;
    return (Number(w.right)||0)>assist&&w.lastResult!==0;
  }).length;
  const assistedCount=wordEntries.filter(([,w])=>(Number(w.assistedRight)||0)>0&&(Number(w.independentRight)||0)===0).length;
  const masteredCount=wordEntries.filter(([,w])=>(w.box||0)>=5&&w.lastResult!==0).length;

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
    vocabBreakdown:{
      total:wordEntries.length,
      viewedOnly:viewedOnlyCount,
      tested:testedCount,
      independent:independentCount,
      assisted:assistedCount,
      mastered:masteredCount,
      weak:weakWords.length
    },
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
