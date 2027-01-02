// Grounded skill progress & reference evaluation (separates scored L/R from ungraded W/S self-practice).
import {questionReviewStats,getWeakTopicsSummary} from '../modules/review-bank.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round5=n=>Math.max(5,Math.min(495,Math.round(n/5)*5));

function summarizeEntries(entries){
  let correct=0,total=0;
  for(const e of entries){
    const t=Number(e?.total)||0;
    const c=Math.min(t,Math.max(0,Number(e?.correct)||0));
    correct+=c;
    total+=t;
  }
  const wrong=Math.max(0,total-correct);
  const accuracyPct=total>0?Math.round((correct/total)*100):null;
  return {count:entries.length,correct,wrong,total,accuracyPct};
}

function gradedStatus(scorePct, count){
  if(!count)return {key:'none',label:'Chưa có dữ liệu',badgeCls:'badge'};
  if(scorePct===null)return {key:'insufficient',label:`Chưa đủ dữ liệu (${count}/2 bài)`,badgeCls:'badge badge-warn'};
  return {key:'ready',label:'Đã chấm điểm',badgeCls:'badge badge-ok'};
}

function practiceStatus(count){
  if(!count)return {key:'none',label:'Chưa có dữ liệu luyện tập',badgeCls:'badge'};
  return {key:'active',label:'Đã có hoạt động tự luyện',badgeCls:'badge badge-ok'};
}

export function computeEvaluation(progress={}, sessions={}){
  const p=progress||{};
  const lEntries=Object.values(p.listeningScore||{});
  const lSum=summarizeEntries(lEntries);
  const lAcc=lEntries.length?lEntries.reduce((s,x)=>{const t=Number(x?.total)||0;const c=Math.min(t,Math.max(0,Number(x?.correct)||0));return s+(t>0?c/t:0)},0)/lEntries.length:0;
  const L=lEntries.length>=2?Math.round((lAcc*0.8+clamp(lEntries.length/12,0,1)*0.2)*100):null;

  // Reading (R) must use pure Reading passages only; keep Grammar & Mock counts separate.
  const rEntries=Object.values(p.readingScore||{});
  const rSum=summarizeEntries(rEntries);
  const rAcc=rEntries.length?rEntries.reduce((s,x)=>{const t=Number(x?.total)||0;const c=Math.min(t,Math.max(0,Number(x?.correct)||0));return s+(t>0?c/t:0)},0)/rEntries.length:0;
  const R=rEntries.length>=2?Math.round((rAcc*0.8+clamp(rEntries.length/12,0,1)*0.2)*100):null;

  const gEntries=Object.values(p.grammarScore||{});
  const mh=p.mockHistory||[];
  const drafts=Object.values(sessions?.writing?.drafts||{}).filter(d=>String(d?.txt||'').trim().length>0);
  const spCount=Object.keys(p.speakingDone||{}).length;

  const rb=questionReviewStats();
  const weak=getWeakTopicsSummary(p);

  const enoughForRef=(lEntries.length>=3)&&(rEntries.length>=3)&&L!==null&&R!==null;
  const lrAvg=enoughForRef?Math.round((L+R)/2):null;
  const cefr=!enoughForRef?'Chưa đủ dữ liệu':lrAvg>=85?'C1':lrAvg>=70?'B2':lrAvg>=50?'B1':lrAvg>=35?'A2':lrAvg>=15?'A1':'PRE-A1';
  const toeicL=enoughForRef?round5(L/100*495):null;
  const toeicR=enoughForRef?round5(R/100*495):null;
  const toeicTotal=enoughForRef?(toeicL+toeicR):null;

  const gPartialCount=Object.keys(p.grammarPartial||{}).length;
  const gQuestionsCount=weak.grammarStats?.bankQuestionsCount||0;
  const vb=weak.vocabBreakdown||{viewedOnly:0,tested:0,independent:0,assisted:0,recovered:0,shaky:0,unclassifiedLegacy:0,mastered:0};

  return {
    enoughForRef,
    skills:{L,R,W:drafts.length,S:spCount},
    details:{
      L:{...lSum,scorePct:L},
      R:{...rSum,scorePct:R,grammarCount:gEntries.length,grammarPartialCount:gPartialCount,grammarQuestionsCount:gQuestionsCount,mockCount:mh.length},
      W:{count:drafts.length,ungraded:true},
      S:{count:spCount,ungraded:true}
    },
    status:{
      L:gradedStatus(L,lEntries.length),
      R:gradedStatus(R,rEntries.length),
      W:practiceStatus(drafts.length),
      S:practiceStatus(spCount)
    },
    reviewSummary:{
      total:rb.total,
      due:rb.due,
      wrong:rb.wrong,
      attempts:weak.totals.attempts,
      accuracyPct:weak.totals.accuracyPct,
      recoveryPct:weak.totals.recoveryPct,
      weakGrammarCount:weak.weakGrammarTopics.length,
      weakWordsCount:weak.weakWords.length,
      vocabViewedOnly:vb.viewedOnly,
      vocabTested:vb.tested,
      vocabIndependent:vb.independent,
      vocabAssisted:vb.assisted,
      vocabRecovered:vb.recovered||0,
      vocabShaky:vb.shaky||0,
      vocabUnclassifiedLegacy:vb.unclassifiedLegacy||0,
      vocabMastered:vb.mastered
    },
    lrAvg,
    cefr,
    toeic:{l:toeicL,r:toeicR,total:toeicTotal},
    counts:{l:lEntries.length,r:rEntries.length,grammar:gEntries.length,w:drafts.length,s:spCount,mock:mh.length}
  };
}

function calcStreak(days={}){
  let s=0;const d=new Date();
  for(let i=0;i<365;i++){
    const x=new Date(d);x.setDate(d.getDate()-i);
    const k=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
    if((days[k]||0)>0)s++;else if(i>0)break;
  }
  return s;
}

export const BADGES=[
  {id:'cefr_a1',icon:'🌱',title:'Khởi hành A1',hint:'Đủ dữ liệu Nghe/Đọc & đạt >= 15%',check:(p,s,ev)=>ev.enoughForRef&&ev.lrAvg>=15},
  {id:'cefr_a2',icon:'🌿',title:'Nền tảng A2',hint:'Đủ dữ liệu Nghe/Đọc & đạt >= 35%',check:(p,s,ev)=>ev.enoughForRef&&ev.lrAvg>=35},
  {id:'cefr_b1',icon:'📘',title:'Trung cấp B1',hint:'Đủ dữ liệu Nghe/Đọc & đạt >= 50%',check:(p,s,ev)=>ev.enoughForRef&&ev.lrAvg>=50},
  {id:'cefr_b2',icon:'🚀',title:'Khá giỏi B2',hint:'Đủ dữ liệu Nghe/Đọc & đạt >= 70%',check:(p,s,ev)=>ev.enoughForRef&&ev.lrAvg>=70},
  {id:'cefr_c1',icon:'👑',title:'Thành thạo C1',hint:'Đủ dữ liệu Nghe/Đọc & đạt >= 85%',check:(p,s,ev)=>ev.enoughForRef&&ev.lrAvg>=85},
  {id:'lis_pro',icon:'🎧',title:'Thính giác TOEIC',hint:'Nghe hiểu (L) >= 70% (>= 2 bài)',check:(p,s,ev)=>ev.skills.L!==null&&ev.skills.L>=70},
  {id:'read_pro',icon:'📖',title:'Bậc thầy Đọc hiểu',hint:'Đọc hiểu (R) >= 70% (>= 2 bài)',check:(p,s,ev)=>ev.skills.R!==null&&ev.skills.R>=70},
  {id:'write_pro',icon:'✍️',title:'Chăm chỉ Viết',hint:'Lưu ít nhất 1 bài Viết',check:(p,s,ev)=>ev.counts.w>=1},
  {id:'speak_pro',icon:'🎙️',title:'Luyện Nói chủ động',hint:'Ghi âm ít nhất 1 bài Nói',check:(p,s,ev)=>ev.counts.s>=1},
  {id:'mock_first',icon:'📝',title:'Chiến binh Thi thử',hint:'Hoàn thành 1 bài Thi thử',check:(p,s,ev)=>ev.counts.mock>=1},
  {id:'vocab_50',icon:'🗂️',title:'Kho từ vựng 50+',hint:'Học >= 50 từ vựng',check:(p)=>Object.keys(p?.words||{}).length>=50},
  {id:'streak_7',icon:'🔥',title:'Kiên trì 7 ngày',hint:'Duy trì chuỗi học >= 7 ngày',check:(p)=>calcStreak(p?.days)>=7}
];

export function evaluateBadges(progress={}, sessions={}, ev=null){
  const e=ev||computeEvaluation(progress,sessions);
  const items=BADGES.map(b=>({...b,earned:!!b.check(progress,sessions,e)}));
  return {unlocked:items.filter(x=>x.earned).length,total:items.length,items};
}
