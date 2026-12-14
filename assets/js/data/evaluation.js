// Skill evaluation (L, R, W, S), CEFR / TOEIC / IELTS reference estimator, and unlockable achievement badges.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round5=n=>Math.max(5,Math.min(495,Math.round(n/5)*5));

export function computeEvaluation(progress={}, sessions={}){
  const p=progress||{};
  // Listening (L): listeningScore + mockHistory L-heavy/general
  const lEntries=Object.values(p.listeningScore||{});
  const lAcc=lEntries.length?lEntries.reduce((s,x)=>s+(x.total?x.correct/x.total:0),0)/lEntries.length:0;
  const lVol=clamp(lEntries.length/12,0,1);
  const L=lEntries.length?Math.round((lAcc*0.75+lVol*0.25)*100):0;

  // Reading (R): readingScore + grammarScore + part5/mockHistory
  const rEntries=[...Object.values(p.readingScore||{}),...Object.values(p.grammarScore||{})];
  const rAcc=rEntries.length?rEntries.reduce((s,x)=>s+(x.total?x.correct/x.total:0),0)/rEntries.length:0;
  const mh=p.mockHistory||[];
  const mAcc=mh.length?mh.slice(0,5).reduce((s,x)=>s+(x.total?x.good/x.total:0),0)/Math.min(5,mh.length):0;
  const rBase=rEntries.length&&mh.length?(rAcc*0.6+mAcc*0.4):rEntries.length?rAcc:mh.length?mAcc:0;
  const rVol=clamp((rEntries.length+mh.length*2)/16,0,1);
  const R=(rEntries.length||mh.length)?Math.round((rBase*0.75+rVol*0.25)*100):0;

  // Writing (W): saved drafts in sessions.writing.drafts
  const drafts=Object.values(sessions?.writing?.drafts||{}).filter(d=>String(d?.txt||'').trim().length>0);
  const wWords=drafts.reduce((s,d)=>s+String(d.txt||'').trim().split(/\s+/).filter(Boolean).length,0);
  const W=drafts.length?clamp(Math.round((clamp(drafts.length/4,0,1)*0.5+clamp(wWords/160,0,1)*0.5)*100),10,100):0;

  // Speaking (S): recorded speaking sessions in progress.speakingDone
  const spCount=Object.keys(p.speakingDone||{}).length;
  const S=spCount?clamp(Math.round(clamp(spCount/5,0,1)*100),20,100):0;

  const overall=Math.round((L+R+W+S)/4);
  const cefr=overall>=85?'C1':overall>=70?'B2':overall>=50?'B1':overall>=35?'A2':overall>=15?'A1':'PRE-A1';
  const toeicL=L?round5(L/100*495):5;
  const toeicR=R?round5(R/100*495):5;
  const toeicTotal=(L||R)?(toeicL+toeicR):0;
  const ielts=overall===0?'—':overall>=85?'7.5':overall>=70?'6.5':overall>=55?'5.5':overall>=40?'4.5':overall>=25?'4.0':'3.0';

  return {
    skills:{L,R,W,S},
    overall,
    cefr,
    toeic:{l:toeicL,r:toeicR,total:toeicTotal},
    ielts,
    counts:{l:lEntries.length,r:rEntries.length,w:drafts.length,s:spCount,mock:mh.length}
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
  {id:'cefr_a1',icon:'🌱',title:'Cấp độ A1',hint:'Đạt tổng hợp >= 15%',check:(p,s,ev)=>ev.overall>=15},
  {id:'cefr_a2',icon:'🌿',title:'Cấp độ A2',hint:'Đạt tổng hợp >= 35%',check:(p,s,ev)=>ev.overall>=35},
  {id:'cefr_b1',icon:'📘',title:'Cấp độ B1',hint:'Đạt tổng hợp >= 50%',check:(p,s,ev)=>ev.overall>=50},
  {id:'cefr_b2',icon:'🚀',title:'Cấp độ B2',hint:'Đạt tổng hợp >= 70%',check:(p,s,ev)=>ev.overall>=70},
  {id:'cefr_c1',icon:'👑',title:'Cấp độ C1',hint:'Đạt tổng hợp >= 85%',check:(p,s,ev)=>ev.overall>=85},
  {id:'lis_pro',icon:'🎧',title:'Thính giác TOEIC',hint:'Kỹ năng Nghe (L) >= 70%',check:(p,s,ev)=>ev.skills.L>=70},
  {id:'read_pro',icon:'📖',title:'Bậc thầy Đọc hiểu',hint:'Kỹ năng Đọc (R) >= 70%',check:(p,s,ev)=>ev.skills.R>=70},
  {id:'write_pro',icon:'✍️',title:'Cây bút Công sở',hint:'Lưu ít nhất 1 bài Viết',check:(p,s,ev)=>ev.counts.w>=1},
  {id:'speak_pro',icon:'🎙️',title:'Tự tin Giao tiếp',hint:'Ghi âm ít nhất 1 bài Nói',check:(p,s,ev)=>ev.counts.s>=1},
  {id:'mock_first',icon:'📝',title:'Chiến binh Thi thử',hint:'Hoàn thành 1 bài Thi thử',check:(p,s,ev)=>ev.counts.mock>=1},
  {id:'vocab_50',icon:'🗂️',title:'Kho từ vựng 50+',hint:'Học >= 50 từ vựng',check:(p)=>Object.keys(p?.words||{}).length>=50},
  {id:'streak_7',icon:'🔥',title:'Kiên trì 7 ngày',hint:'Duy trì chuỗi học >= 7 ngày',check:(p)=>calcStreak(p?.days)>=7}
];

export function evaluateBadges(progress={}, sessions={}, ev=null){
  const e=ev||computeEvaluation(progress,sessions);
  const items=BADGES.map(b=>({...b,earned:!!b.check(progress,sessions,e)}));
  return {unlocked:items.filter(x=>x.earned).length,total:items.length,items};
}
