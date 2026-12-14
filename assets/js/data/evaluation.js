// Grounded skill progress & reference evaluation (separates activity from ungraded skills).
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round5=n=>Math.max(5,Math.min(495,Math.round(n/5)*5));

function gradedStatus(scorePct, count){
  if(!count)return {key:'none',label:'Không có dữ liệu',badgeCls:'badge'};
  if(scorePct===null)return {key:'progress',label:`Đang tiến hành (${count} bài)`,badgeCls:'badge badge-warn'};
  return {key:'ready',label:'Có dữ liệu',badgeCls:'badge badge-ok'};
}

export function computeEvaluation(progress={}, sessions={}){
  const p=progress||{};
  const lEntries=Object.values(p.listeningScore||{});
  const lAcc=lEntries.length?lEntries.reduce((s,x)=>s+(x.total?x.correct/x.total:0),0)/lEntries.length:0;
  const L=lEntries.length>=2?Math.round((lAcc*0.8+clamp(lEntries.length/12,0,1)*0.2)*100):null;

  const rEntries=[...Object.values(p.readingScore||{}),...Object.values(p.grammarScore||{})];
  const rAcc=rEntries.length?rEntries.reduce((s,x)=>s+(x.total?x.correct/x.total:0),0)/rEntries.length:0;
  const mh=p.mockHistory||[];
  const mAcc=mh.length?mh.slice(0,5).reduce((s,x)=>s+(x.total?x.good/x.total:0),0)/Math.min(5,mh.length):0;
  const rCount=rEntries.length+mh.length;
  const rBase=rEntries.length&&mh.length?(rAcc*0.6+mAcc*0.4):rEntries.length?rAcc:mh.length?mAcc:0;
  const R=rCount>=2?Math.round((rBase*0.8+clamp(rCount/16,0,1)*0.2)*100):null;

  const drafts=Object.values(sessions?.writing?.drafts||{}).filter(d=>String(d?.txt||'').trim().length>0);
  const spCount=Object.keys(p.speakingDone||{}).length;

  const enoughForRef=(lEntries.length>=3)&&(rCount>=3)&&L!==null&&R!==null;
  const lrAvg=enoughForRef?Math.round((L+R)/2):null;
  const cefr=!enoughForRef?'Chưa đủ dữ liệu':lrAvg>=85?'C1':lrAvg>=70?'B2':lrAvg>=50?'B1':lrAvg>=35?'A2':lrAvg>=15?'A1':'PRE-A1';
  const toeicL=enoughForRef?round5(L/100*495):null;
  const toeicR=enoughForRef?round5(R/100*495):null;
  const toeicTotal=enoughForRef?(toeicL+toeicR):null;

  return {
    enoughForRef,
    skills:{L,R,W:drafts.length,S:spCount},
    status:{
      L:gradedStatus(L,lEntries.length),
      R:gradedStatus(R,rCount),
      W:{key:'ungraded',label:'Chưa hỗ trợ đánh giá tự động',badgeCls:'badge'},
      S:{key:'ungraded',label:'Chưa hỗ trợ đánh giá tự động',badgeCls:'badge'}
    },
    lrAvg,
    cefr,
    toeic:{l:toeicL,r:toeicR,total:toeicTotal},
    counts:{l:lEntries.length,r:rCount,rEntries:rEntries.length,w:drafts.length,s:spCount,mock:mh.length}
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
