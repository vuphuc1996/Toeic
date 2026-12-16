// Learning sessions: Flashcards (strictly 10 words), Spaced Repetition Review, Mock Test (Part 5 & TOEIC L&R 40/100/200).
// Session state machine: idle -> active -> paused/saved -> completed. Persisted via sessions.js.
import {reg} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {getSession,setSession,states} from './sessions.js';
import {flashcardsPool,reviewQueue,recordAnswer,markSeen,logMinutes,wordById,writeProgress,stats} from '../data/progress.js';
import {categories,practicePart5Active,listeningLibrary,readingLibraryActive} from '../data/loader.js';
import {head,chips,bar,speakWord,speakSequence,stopSpeak,empty,badData,posLabel,PART_DIRECTIONS,buildListeningAudioParts,formatExplanationHtml,isValidPerm} from './shared.js';
import {buddyEvent} from '../ui/buddy.js';
import {ctx,redraw} from './screens.js';

/* ================= Flashcards — always 10 words per session ================= */
const FC_CEFR=['Tất cả','A1','A2','B1','B2','C1'];
const F_OPT={topic:'Tất cả',cefr:'Tất cả',topics:null};
function flDefault(){return {state:states.IDLE,ids:[],i:0,flip:false,answers:{},startedAt:0}}
function fl(){return getSession('flashcards')||flDefault()}
async function ensureFcTopics(){
  if(F_OPT.topics)return F_OPT.topics;
  try{const c=await categories();F_OPT.topics=['Tất cả',...(c.categories||[]).map(x=>x.id)]}catch{F_OPT.topics=['Tất cả']}
  return F_OPT.topics;
}

reg('flashcards',{title:'Flashcards',render:()=>{
  const f=fl(),total=f.ids.length||10;
  let body='';
  if(f.state===states.COMPLETED){
    body=`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã xem hết ${f.ids.length} thẻ</h3><p class="mut sm">Từ đã được ghi vào bộ ôn tập. Quay lại sau để ôn theo lịch ngắt quãng.</p><div class="row"><button class="btn p" data-act="fstart">Học 10 từ mới</button><a class="btn" href="#/review">Mở Ôn tập</a></div></div>`;
  }else if(f.state===states.IDLE){
    body=`<div class="card stack"><span class="badge">PHIÊN 10 TỪ</span><h3>Sẵn sàng học 10 từ mới?</h3><p class="mut">Mỗi phiên có đúng 10 từ lấy từ kho từ vựng. Bạn có thể lọc theo trình độ CEFR hoặc chủ đề.</p>
    <div><div class="sm mut" style="margin-bottom:6px">Trình độ CEFR</div>${chips('CEFR Flashcard',FC_CEFR,F_OPT.cefr,'fcefr')}</div>
    <div class="row"><button class="btn p" data-act="fstart">Bắt đầu phiên</button><a class="btn" href="#/dictionary">Chọn từ trong Từ điển</a></div></div>`;
  }else{
    const w=f.words?.[f.i];
    if(!w){body=empty('Phiên không còn từ nào','Hãy bắt đầu một phiên mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>')}
    else{
      const meaning=w.meaning||w.senses?.[0]?.meaning_vi||'',rawDef=w.definition||w.senses?.[0]?.definition_en||'',def=(rawDef.trim()!==meaning.trim()?rawDef:'');
      const phon=w.phonetic?.us||w.phonetic||'',ex=w.examples?.[0],tip=w.tips||w.tip||'';
      body=`<div class="stack" style="max-width:640px;margin:auto">
      <div class="row sp sm"><b>Thẻ ${f.i+1} / ${total}</b><span class="mut">${f.flip?'Mặt sau':'Mặt trước · chưa hiện nghĩa'}</span></div>
      ${bar((f.i+1)/total*100,'Tiến độ phiên')}
      <button class="fc ${f.flip?'back':''}" data-act="flip" aria-label="Thẻ ${esc(w.word)}. ${f.flip?'Đang hiện nghĩa':'Nhấn để lật'}">
        <div class="stack wrap" style="gap:8px;align-items:center;width:100%">${f.flip
          ?`<div class="fc-meta"><span class="fc-word-sm">${esc(w.word)}</span>${phon?`<span class="fc-phon">${esc(phon)}</span>`:''}${w.pos||w.senses?.[0]?.pos?`<span class="fc-pos">${esc(posLabel(w.pos||w.senses?.[0]?.pos))}</span>`:''}${w.cefr_level?`<span class="badge">${esc(w.cefr_level)}</span>`:''}</div>
            <div class="fc-meaning">${esc(meaning)}</div>
            ${def?`<div class="fc-def">${esc(def)}</div>`:''}
            ${ex?`<div class="fc-ex-box"><div class="fc-ex-en">“${esc(ex.en)}”</div>${ex.vi?`<div class="fc-ex-vi">${esc(ex.vi)}</div>`:''}</div>`:''}
            ${tip?`<div class="fc-tip"><b>Mẹo ghi nhớ:</b> ${esc(tip)}</div>`:''}`
          :`<b>${esc(w.word)}</b><span class="mut">${esc(phon)}</span><span class="badge">${esc(w.cefr_level||'')}</span>`}</div>
      </button>
      <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe</button><button class="btn" data-act="flip">Lật thẻ</button><button class="btn p" data-act="fnext" style="margin-left:auto">${f.i<total-1?'Thẻ tiếp →':'Hoàn thành'}</button></div>
    </div>`;
    }
  }
  return `${head('Flashcards','Học theo phiên đúng 10 từ · tách biệt với Ôn tập ngắt quãng.')}${body}`;
}});

export function flashTopic(v){F_OPT.topic=v;redraw()}
export function flashCefr(v){F_OPT.cefr=v;redraw()}
export async function flashStart(){
  stopSpeak();
  await ensureFcTopics();
  const f=flDefault();
  toast({type:'info',title:'Đang tạo phiên',msg:'Chọn 10 từ từ kho từ vựng…'});
  const ids=await flashcardsPool(ctx.progress,{topic:F_OPT.topic,cefr:F_OPT.cefr});
  if(!ids.length)return toast({type:'warning',title:'Chưa có từ nào',msg:'Kho từ vựng chưa tải được. Hãy thử lại.'});
  f.ids=ids.slice(0,10);f.state=states.ACTIVE;f.startedAt=Date.now();
  f.words=await Promise.all(f.ids.map(id=>wordById(id)));
  setSession('flashcards',f);buddyEvent('flash_start');redraw();
}
export function flashFlip(){const f=fl();f.flip=!f.flip;setSession('flashcards',f);redraw()}
export async function flashNext(){
  const f=fl();stopSpeak();
  if(f.ids[f.i]){
    markSeen(ctx.progress,f.ids[f.i]);
    f.answers[f.ids[f.i]]=f.flip?1:0;
  }
  if(f.i<f.ids.length-1){f.i++;f.flip=false;setSession('flashcards',f)}
  else{f.state=states.COMPLETED;setSession('flashcards',f);logMinutes(ctx.progress,5);toast({type:'success',title:'Hoàn thành phiên',msg:'Bạn đã xem '+f.ids.length+' thẻ.'});buddyEvent('flash_done')}
  redraw();
}
export function flashPause(){const f=fl();if(f.state===states.ACTIVE){f.state=states.PAUSED;setSession('flashcards',f)}}
export function flashResume(){const f=fl();if(f.state===states.PAUSED||f.state===states.SAVED){f.state=states.ACTIVE;setSession('flashcards',f)}}
export function flashSave(){const f=fl();if(f.state===states.ACTIVE){f.state=states.SAVED;setSession('flashcards',f)}}

/* ================= Spaced Repetition Review — separate flow ================= */
function rvDefault(){return {state:states.IDLE,queue:[],i:0,rev:false,results:{},startedAt:0}}
const rv=()=>getSession('review')||rvDefault();

reg('review',{title:'Ôn tập ngắt quãng',render:()=>{
  const r=rv(),due=ctx.stats?.due||0;
  let body='';
  if(r.state===states.COMPLETED){
    const good=Object.values(r.results).filter(v=>v===2).length,bad=Object.values(r.results).filter(v=>v===0).length;
    body=`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã ôn ${r.queue.length} từ</h3><p class="mut sm">Đã nhớ: ${good} · Hơi nhớ: ${Object.values(r.results).filter(v=>v===1).length} · Chưa nhớ: ${bad}. Lịch ôn của từng từ đã được cập nhật theo đáp án của bạn.</p><div class="row"><button class="btn p" data-act="rstart">Ôn tiếp từ đến hạn</button><a class="btn" href="#/dashboard">Về Trang chủ</a></div></div>`;
  }else if(r.state===states.IDLE){
    body=`<div class="card tint stack"><h3>Đến lúc ôn từ vựng</h3><p class="mut">${due?`${due} từ đang đến hạn · lịch ôn theo thuật toán ngắt quãng.`:'Chưa có từ nào đến hạn. Hãy học Flashcards trước — từ mới sẽ vào lịch ôn tự động.'}</p><div>${due?`<button class="btn p" data-act="rstart">Bắt đầu phiên ôn</button>`:`<a class="btn p" href="#/flashcards">Học từ mới</a>`}</div></div>`;
  }else{
    const w=r.queue[r.i];
    if(!w)body=empty('Phiên ôn trống','Không có từ nào trong hàng đợi.','<div><button class="btn" data-act="rdone">Kết thúc</button></div>');
    else{
      const def=w.definition&&w.definition.trim()!==(w.meaning||'').trim()?w.definition:'';
      body=`<div class="card stack" style="max-width:640px">
      <div class="row sp sm"><b>Từ ${r.i+1} / ${r.queue.length}</b><span class="mut">${esc(w.cefr||'')}</span></div>
      ${bar((r.i+1)/r.queue.length*100,'Tiến độ ôn')}
      <div class="row sp"><div class="wrap"><h2>${esc(w.word)}</h2><p class="mut">${esc(w.phonetic||'')}</p></div><button class="btn sm" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe</button></div>
      ${r.rev?`<div class="card tint stack" style="gap:6px"><b class="wrap">${esc(w.meaning||'')}</b>${def?`<p class="mut sm wrap">${esc(def)}</p>`:''}${w.example?`<p class="sm wrap">“${esc(w.example.en)}” — <span class="mut">${esc(w.example.vi||'')}</span></p>`:''}</div>
      <div class="row">${['Chưa nhớ','Hơi nhớ','Đã nhớ'].map((x,q)=>`<button class="btn ${q===2?'p':''}" data-act="rnext" data-arg="${q}">${x}</button>`).join('')}</div>
      <p class="sm mut"><b>Chưa nhớ:</b> ôn lại sớm và lùi bậc · <b>Hơi nhớ:</b> giữ bậc hiện tại · <b>Đã nhớ:</b> tăng bậc và giãn ngày ôn.</p>`
      :`<p class="mut">Hãy thử tự nhớ nghĩa trước khi mở đáp án.</p><div><button class="btn p" data-act="rrev">Xem đáp án</button></div>`}
    </div>`;
    }
  }
  return `${head('Ôn tập ngắt quãng','Ôn lại từ đến hạn theo lịch · lưu lịch sử từng lần trả lời.')}${body}`;
}});

export async function reviewStart(){
  stopSpeak();
  const cur=rv();
  const fresh=rvDefault();
  if((cur.state===states.PAUSED||cur.state===states.SAVED)&&cur.queue?.length){cur.state=states.ACTIVE;setSession('review',cur);redraw();return}
  toast({type:'info',title:'Đang nạp hàng đợi',msg:'Tìm từ đến hạn ôn…'});
  const words=await reviewQueue(ctx.progress);
  if(!words.length)return toast({type:'info',title:'Không có từ đến hạn',msg:'Hãy học Flashcards để thêm từ mới vào lịch ôn.'});
  fresh.queue=words;fresh.state=states.ACTIVE;fresh.startedAt=Date.now();
  setSession('review',fresh);redraw();
}
export function reviewReveal(){const r=rv();r.rev=true;setSession('review',r);redraw()}
export async function reviewNext(q){
  const r=rv();stopSpeak();
  const id=r.queue[r.i]?.id;
  if(id){recordAnswer(ctx.progress,id,+q);r.results[id]=+q}
  r.rev=false;
  if(r.i<r.queue.length-1){r.i++;setSession('review',r);buddyEvent(+q===2?'right':+q===0?'wrong':'curious')}
  else{r.state=states.COMPLETED;setSession('review',r);logMinutes(ctx.progress,4);toast({type:'success',title:'Hoàn thành phiên ôn',msg:'Lịch ôn đã được cập nhật.'});buddyEvent('review_done')}
  redraw();
}
export function reviewDone(){const r=rv();r.state=states.COMPLETED;setSession('review',r);redraw()}
export function reviewPause(){const r=rv();if(r.state===states.ACTIVE){r.state=states.PAUSED;setSession('review',r)}}
export function reviewSave(){const r=rv();if(r.state===states.ACTIVE){r.state=states.SAVED;setSession('review',r)}}

/* ================= Mock Test — Part 5 + TOEIC L&R 40/100/200 ================= */
const MK_MODES=[
  {id:'part5',label:'Part 5 Ngẫu nhiên (20 câu)',min:10},
  {id:'wrong',label:'Ôn câu từng sai',min:10},
  {id:'lr40',label:'TOEIC L&R Rút gọn (40 câu)',min:24},
  {id:'lr100',label:'TOEIC L&R Trung bình (100 câu)',min:60},
  {id:'lr200',label:'TOEIC L&R Đầy đủ (200 câu)',min:120}
];
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const modeMeta=id=>MK_MODES.find(x=>x.id===id)||MK_MODES[0];
function mkDefault(mode='part5'){const meta=modeMeta(mode);return {state:states.IDLE,mode:meta.id,ph:'answer',cur:0,ans:{},marked:{},qids:[],perms:[],startedAt:0,elapsedMs:0,limit:20,timed:true,limitSec:meta.min*60}}
function permFor(q,m,idx){const n=(q?.choices||[]).length,p=m?.perms?.[idx];return isValidPerm(p,n)?p:Array.from({length:n},(_,i)=>i)}
const mk=()=>getSession('mocktest')||mkDefault();

let mkTimerId=null,mkRestoreErr=null,mkAutoSubmitting=false;
const isPart1=q=>q?._sec==='L'&&String(q?._part||'').trim().toLowerCase()==='part 1';
const identityPerm=q=>Array.from({length:(q?.choices||[]).length},(_,i)=>i);
const hasValidKeys=qids=>Array.isArray(qids)&&qids.length>0&&!qids.some(k=>typeof k!=='string'||!k)&&new Set(qids).size===qids.length;
function fmtSec(sec){const s=Math.max(0,Math.floor(sec));const mm=Math.floor(s/60),ss=s%60;return String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')}
function curElapsedMs(m){return (m.elapsedMs||0)+(m.state===states.ACTIVE&&m.startedAt?Math.max(0,Date.now()-m.startedAt):0)}
function timerState(m){
  const elSec=Math.floor(curElapsedMs(m)/1000);
  if(m.timed===false)return {sec:elSec,cls:'badge',expired:false,label:'Đã làm'};
  const limit=m.limitSec||(modeMeta(m.mode).min*60);
  const rem=Math.max(0,limit-elSec);
  const cls=rem<=60?'badge badge-err':rem<=300?'badge badge-warn':'badge';
  return {sec:rem,cls,expired:rem<=0,label:'Còn lại'};
}
export function mockStopTimer(){if(mkTimerId){clearInterval(mkTimerId);mkTimerId=null}}
function ensureMockTimer(){
  const m=mk();
  if(ctx.cur!=='mocktest'||m.state!==states.ACTIVE||m.ph!=='answer'){mockStopTimer();return}
  if(mkTimerId)return;
  mkTimerId=setInterval(()=>{
    const cur=mk();
    if(ctx.cur!=='mocktest'||cur.state!==states.ACTIVE||cur.ph!=='answer'){mockStopTimer();return}
    const ts=timerState(cur);
    const el=document.getElementById('mk-timer');
    if(el){el.textContent=(cur.timed===false?'⏱ ':'⏳ ')+fmtSec(ts.sec);el.className=ts.cls}
    if(ts.expired&&!mkAutoSubmitting){mkAutoSubmitting=true;mockStopTimer();mockAutoSubmit().finally(()=>{mkAutoSubmitting=false})}
  },1000);
}

function estScore(correct,total){
  if(!total)return 10;
  const raw=Math.round((correct/total)*495/5)*5;
  return Math.max(5,Math.min(495,raw));
}

reg('mocktest',{title:'Thi thử TOEIC',render:()=>{
  const m=mk(),qs=ctx.p5||[],total=Math.min(m.limit||qs.length,qs.length);
  const meta=modeMeta(m.mode),modeLabel=meta.label;
  if(mkRestoreErr)return `${head('Thi thử TOEIC','Khôi phục phiên thi thử.')}${badData('Không thể khôi phục phiên thi thử đã lưu.',mkRestoreErr)}<div class="row" style="margin-top:12px"><button class="btn" data-act="mreload">Thử khôi phục lại</button><button class="btn p" data-act="mreset">Bỏ phiên lỗi &amp; tạo đề mới</button></div>`;
  if(m.err)return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}${badData('Không tải được ngân hàng câu hỏi.',m.err)}`;
  if(!qs.length)return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}${m.mode==='wrong'?empty('Chưa có câu từng sai nào','Bạn chưa có câu trả lời sai nào trong Part 5 cần ôn lại, hoặc đã trả lời đúng lại các câu trước đó.','<button class="btn p" data-act="mmode" data-arg="part5">Làm Part 5 Ngẫu nhiên</button>'):empty('Chưa có câu hỏi phù hợp','Hãy thử chọn chế độ khác hoặc tải lại.','<button class="btn p" data-act="mreload">Tải lại</button>')}`;
  const rev=m.ph==='review',slice=qs.slice(0,total),good=slice.filter((q,i)=>m.ans[i]===q.answerIndex).length;
  if(m.state===states.IDLE){
    mockStopTimer();
    const hist=(ctx.progress?.mockHistory||[]).slice(0,10);
    const sugMin=Math.round((m.limitSec||meta.min*60)/60);
    return `${head('Thi thử TOEIC','Chọn chế độ, thời lượng gợi ý và bắt đầu làm bài.')}
    <div class="stack">
      ${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}
      <section class="card stack">
        <div class="row sp"><div class="grow"><h3>${esc(modeLabel)}</h3><p class="mut sm">${total} câu hỏi · thời lượng gợi ý ~${sugMin} phút.</p></div><span class="badge">Sẵn sàng</span></div>
        <div class="row">
          <button class="btn" data-act="mtimer" aria-pressed="${m.timed!==false}">⏱ Đếm ngược (${sugMin} phút): ${m.timed!==false?'Bật':'Tắt'}</button>
          <button class="btn p" data-act="mstart">Bắt đầu làm bài</button>
        </div>
      </section>
      ${hist.length?`<section class="card stack"><h3>Lịch sử 10 lần thi gần nhất</h3><ul class="list">${hist.map((h,hi)=>h.qids?.length?`<li><button class="item" data-act="mhist" data-arg="${hi}"><span class="grow wrap"><b>${esc(modeMeta(h.mode).label)}</b><small>${new Date(h.at).toLocaleString('vi-VN')}${h.durationSec?` · ${fmtSec(h.durationSec)}`:''}${h.limitSec?` / ${Math.round(h.limitSec/60)}p`:''}</small></span><span class="badge">${h.good}/${h.total}</span><span class="sm" style="color:var(--blue);font-weight:600">Xem lại →</span></button></li>`:`<li class="item" style="cursor:default"><span class="grow wrap"><b>${esc(modeMeta(h.mode).label)}</b><small>${new Date(h.at).toLocaleString('vi-VN')}${h.durationSec?` · ${fmtSec(h.durationSec)}`:''}${h.limitSec?` / ${Math.round(h.limitSec/60)}p`:''}</small></span><span class="badge">${h.good}/${h.total}</span></li>`).join('')}</ul></section>`:''}
    </div>`;
  }
  if(m.state===states.COMPLETED&&rev){
    mockStopTimer();
    const isLR=String(m.mode).startsWith('lr');
    const lQs=slice.filter(q=>q._sec==='L'),rQs=slice.filter(q=>q._sec==='R');
    const lGood=slice.filter((q,i)=>q._sec==='L'&&m.ans[i]===q.answerIndex).length;
    const rGood=slice.filter((q,i)=>q._sec==='R'&&m.ans[i]===q.answerIndex).length;
    const estTotal=isLR?(estScore(lGood,lQs.length)+estScore(rGood,rQs.length)):null;
    const curQ=slice[m.cur]||slice[0];
    return `${head('Đáp án và giải thích',isLR?`Đúng ${good}/${total} · Ước lượng tham khảo: ${estTotal}/990 (L: ${estScore(lGood,lQs.length)} · R: ${estScore(rGood,rQs.length)}).`:`Đúng ${good}/${total} · tỷ lệ đúng không phải điểm TOEIC quy đổi.`)}
    <div class="grid split"><section class="card q">
      <div class="sm mut">Câu ${m.cur+1} / ${total} ${curQ._part?`· ${esc(curQ._part)}`:''}</div>
      ${curQ._photo?`<img class="listening-image" src="${esc(curQ._photo)}" alt="${esc(curQ._imageAlt||curQ._part||'Part 1')}" width="1448" height="1086" loading="lazy" decoding="async">`:''}
      ${(curQ._transcript||curQ._context)?`<p class="sm mut wrap" style="white-space:pre-line;max-height:180px;overflow:auto">${esc(curQ._transcript||curQ._context)}</p>`:''}
      <h3 class="wrap">${esc(curQ.sentence||curQ.question||curQ.prompt||'')}</h3>
      ${permFor(curQ,m,m.cur).map((oi,di)=>{const p1t=(curQ._sec==='L'&&curQ._part==='Part 1'&&curQ._rawSegs?.[oi]?.text)?curQ._rawSegs[oi].text:curQ.choices[oi];return `<button class="opt ${oi===curQ.answerIndex?'ok':oi===m.ans[m.cur]?'bad':''}" disabled aria-pressed="${m.ans[m.cur]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(p1t)}${oi===curQ.answerIndex?' ✓ Đáp án đúng':oi===m.ans[m.cur]?' ✕ Bạn chọn':''}</span></button>`}).join('')}
      <div class="card tint sm"><b style="display:block;margin-bottom:6px">Giải thích chi tiết từng đáp án</b>${formatExplanationHtml(curQ,{segs:curQ._rawSegs||[],isPart1:curQ._sec==='L'&&curQ._part==='Part 1',perm:permFor(curQ,m,m.cur),userChoice:m.ans[m.cur]})}</div>
      <div class="row"><button class="btn" data-act="mprev" ${m.cur?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${m.cur<total-1?'':'disabled'}>Sau →</button><button class="btn" data-act="ai" data-arg="mocktest">✨ Hỏi Google AI</button></div>
    </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qMap(m,slice,total,rev)}</div><button class="btn" data-act="mreset">Làm bài mới</button></section></div>`;
  }
  if(m.ph==='summary'){
    mockStopTimer();
    const nAns=Object.keys(m.ans).length;
    return `${head('Tóm tắt bài làm','Chưa mở đáp án và giải thích.')}<div class="card stack"><h3>Đã trả lời ${nAns} / ${total} câu</h3><p class="mut">${total-nAns?`Còn ${total-nAns} câu chưa làm sẽ tính là chưa đúng.`:'Bạn đã trả lời tất cả các câu.'}</p><p class="sm mut">Sau khi xác nhận, bạn không thể sửa câu trả lời.</p><div class="row"><button class="btn" data-act="mback">← Quay lại làm bài</button><button class="btn p" data-act="mconfirm">Xác nhận &amp; xem đáp án</button></div></div>`;
  }
  const ts=timerState(m);
  if(m.state===states.PAUSED){
    mockStopTimer();
    return `${head('Thi thử TOEIC','Bài thi đang tạm dừng — đồng hồ đã ngừng tính giờ.')}
    <section class="card stack">
      <div class="row sp"><h3>${esc(modeLabel)}</h3><span id="mk-timer" class="${ts.cls}">${m.timed===false?'⏱ ':'⏳ '}${fmtSec(ts.sec)}</span></div>
      <p class="mut">Đã trả lời ${Object.keys(m.ans).length}/${total} câu. Nhấn Tiếp tục để mở lại câu hỏi và tính giờ tiếp.</p>
      <div class="row"><button class="btn p" data-act="mresume">▶ Tiếp tục làm bài</button><button class="btn" data-act="msubmit">Nộp bài</button></div>
    </section>`;
  }
  queueMicrotask(ensureMockTimer);
  const q=slice[Math.min(m.cur,total-1)],nAns=Object.keys(m.ans).length;
  return `${head('Thi thử TOEIC',`Đã trả lời ${nAns}/${total} · đáp án chỉ hiện sau khi bạn nộp và xác nhận.`)}
  <div class="stack">
  <div class="row sp"><span class="badge">${esc(modeLabel)}</span><div class="row"><span id="mk-timer" class="${ts.cls}" aria-live="off">${m.timed===false?'⏱ ':'⏳ '}${fmtSec(ts.sec)}</span><button class="btn sm" data-act="mpause">⏸ Tạm dừng</button></div></div>
  <div class="mock-layout"><section class="card q">
    <div class="sm mut">Câu ${m.cur+1} / ${total} ${q._part?`· ${esc(q._part)}`:''} ${m.marked[m.cur]?'· <span class="badge">Đánh dấu xem lại</span>':''}</div>
    ${q._sec==='L'?`${PART_DIRECTIONS[q._part]?`<details class="card tint sm"><summary style="cursor:pointer;font-weight:700">Part Directions &amp; Example (${esc(q._part)})</summary><p class="wrap sm" style="margin-top:6px">${esc(PART_DIRECTIONS[q._part].en)}</p>${PART_DIRECTIONS[q._part].example?`<p class="wrap sm" style="margin-top:6px"><b>Example:</b> ${esc(PART_DIRECTIONS[q._part].example)}</p>`:''}<p class="mut wrap sm" style="margin-top:4px">${esc(PART_DIRECTIONS[q._part].vi)}</p></details>`:''}${q._photo?`<img class="listening-image" src="${esc(q._photo)}" alt="${esc(q._imageAlt||q._part||'Part 1')}" width="1448" height="1086" loading="lazy" decoding="async">`:''}${(q._audioParts||[]).length?`<div class="row"><button class="btn p" data-act="mplay">${icon('lis',17,'currentColor')} Phát</button><button class="btn" data-act="mstop">■ Dừng</button></div>`:''}`:(q._context?`<p class="sm mut wrap" style="white-space:pre-line;max-height:180px;overflow:auto">${esc(q._context)}</p>`:'')}
    <h3 class="wrap">${esc(q.sentence||q.question||q.prompt||'')}</h3>
    ${permFor(q,m,m.cur).map((oi,di)=>{const maskL=q._sec==='L'&&(q._part==='Part 1'||q._part==='Part 2');const lbl=maskL?`Nghe câu ${'ABCD'[di]||di+1} trong audio`:q.choices[oi];return `<button class="opt ${m.ans[m.cur]===oi?'sel':''}" data-act="ans" data-arg="${di}" aria-pressed="${m.ans[m.cur]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(lbl)}</span></button>`}).join('')}
    <div class="row"><button class="btn" data-act="mprev" ${m.cur?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${m.cur<total-1?'':'disabled'}>Sau →</button><button class="btn" data-act="ai" data-arg="mocktest">✨ Hỏi Google AI</button><button class="btn ${m.marked[m.cur]?'p':''}" data-act="mmark" style="margin-left:auto">${m.marked[m.cur]?'Bỏ đánh dấu':'Đánh dấu xem lại'}</button></div>
  </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qMap(m,slice,total,false)}</div><div class="stack" style="gap:8px"><button class="btn p" data-act="msubmit">Nộp bài</button><span class="sm mut">Câu đã trả lời ${nAns} · đánh dấu ${Object.keys(m.marked).length}</span></div></section></div></div>`;
}});
const qMap=(m,qs,total,rev)=>qs.slice(0,total).map((q,i)=>{
  const stCls=rev?(m.ans[i]===q.answerIndex?'ok':'bad'):(i in m.ans?'done':'');
  const stLbl=rev?(m.ans[i]===q.answerIndex?', đúng':', sai'):(i in m.ans?', đã trả lời':'');
  return `<button class="chip ${stCls} ${m.marked[i]&&!rev?'mk':''}" data-act="goq" data-arg="${i}" aria-pressed="${i===m.cur}" aria-label="Câu ${i+1}${stLbl}${m.marked[i]?', đánh dấu xem lại':''}">${i+1}</button>`;
}).join('');

function dedupPool(list){
  const seen=new Set(),out=[];
  for(const q of list){
    const k=q?._key;
    if(!k||seen.has(k))continue;
    seen.add(k);
    out.push(q);
  }
  return out;
}
async function buildMockPool(mode){
  const p5=await practicePart5Active();
  const cleanP5=p5.filter(q=>q?.id&&['approved','verified'].includes(q.editorialStatus)&&q.mockEligible!==false).map(q=>({...q,_key:String(q.id),_sec:'R',_part:'Part 5'}));
  if(mode==='wrong'){
    const wrongIds=new Set(Object.keys(ctx.progress?.p5Wrong||{}));
    return dedupPool(shuffle(cleanP5.filter(q=>wrongIds.has(q.id)))).slice(0,20);
  }
  if(mode==='lr40'||mode==='lr100'||mode==='lr200'){
    const target=mode==='lr40'?40:mode==='lr100'?100:200;
    const half=target/2;
    const [lis,rds]=await Promise.all([listeningLibrary(),readingLibraryActive()]);
    const lPool=[];
    for(const it of lis){
      if(!it?.id||it.editorialStatus==='reserve-pending-independent-review')continue;
      const ctxTxt=(it.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
      const audioParts=buildListeningAudioParts(it,{includeDirections:true,includeExample:true,includeQuestions:true});
      const qs=it.questions||[];
      for(let qi=0;qi<qs.length;qi++){
        const q=qs[qi];
        if(!q||q.mockEligible===false)continue;
        lPool.push({...q,_key:`L:${it.id}:${qi}`,_sec:'L',_part:it.part,_photo:it.photo||'',_imageAlt:it.imageAlt||it.title||'',_audioParts:audioParts,_rawSegs:it.segments||[],_transcript:ctxTxt});
      }
    }
    const rPool=[...cleanP5];
    for(const it of rds){
      if(!it?.id||it.editorialStatus==='reserve-pending-independent-review')continue;
      const ctxTxt=it.passage||(it.documents||[]).map(d=>d.text||d.content||'').join('\n\n');
      const qs=it.questions||[];
      for(let qi=0;qi<qs.length;qi++){
        const q=qs[qi];
        if(!q||q.mockEligible===false)continue;
        rPool.push({...q,_key:`R:${it.id}:${qi}`,_sec:'R',_part:it.part||'Part 7',_context:ctxTxt});
      }
    }
    return [...dedupPool(shuffle(lPool)).slice(0,half),...dedupPool(shuffle(rPool)).slice(0,half)];
  }
  return dedupPool(shuffle(cleanP5)).slice(0,20);
}

function makePerms(qs){return qs.map(q=>{const idxs=identityPerm(q);return isPart1(q)?idxs:shuffle(idxs)})}
export async function mockMode(label){
  mkRestoreErr=null;mkAutoSubmitting=false;
  const found=MK_MODES.find(x=>x.label===label||x.id===label);
  const mode=found?found.id:'part5';
  const m=mkDefault(mode);m.err=null;
  try{
    ctx.p5=await buildMockPool(mode);
    m.qids=ctx.p5.map(q=>q._key);
    if(ctx.p5.length&&!hasValidKeys(m.qids))throw new Error('Khóa câu hỏi không hợp lệ hoặc bị trùng.');
    m.perms=makePerms(ctx.p5);
  }catch(e){ctx.p5=[];m.err=String(e?.message||e)}
  m.limit=ctx.p5.length;
  setSession('mocktest',m);redraw();
}
async function restoreMockPool(saved, opts={}){
  if(!hasValidKeys(saved?.qids))return null;
  const allowReserve=!!opts.allowReserve;
  const [p5,lis,rds]=await Promise.all([
    practicePart5Active(),
    String(saved.mode).startsWith('lr')?listeningLibrary():Promise.resolve([]),
    String(saved.mode).startsWith('lr')?readingLibraryActive():Promise.resolve([])
  ]);
  const byKey=new Map();
  for(const q of p5){
    if(!q?.id)continue;
    if(!allowReserve&&(!['approved','verified'].includes(q.editorialStatus)||q.mockEligible===false))continue;
    byKey.set(String(q.id),{...q,_key:String(q.id),_sec:'R',_part:'Part 5'});
  }
  for(const it of lis){
    if(!it?.id)continue;
    if(!allowReserve&&it.editorialStatus==='reserve-pending-independent-review')continue;
    const ctxTxt=(it.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
    const audioParts=buildListeningAudioParts(it,{includeDirections:true,includeExample:true,includeQuestions:true});
    const qs=it.questions||[];
    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      if(!q||(!allowReserve&&q.mockEligible===false))continue;
      const key=`L:${it.id}:${qi}`;
      byKey.set(key,{...q,_key:key,_sec:'L',_part:it.part,_photo:it.photo||'',_imageAlt:it.imageAlt||it.title||'',_audioParts:audioParts,_rawSegs:it.segments||[],_transcript:ctxTxt});
    }
  }
  for(const it of rds){
    if(!it?.id||(!allowReserve&&it.editorialStatus==='reserve-pending-independent-review'))continue;
    const ctxTxt=it.passage||(it.documents||[]).map(d=>d.text||d.content||'').join('\n\n');
    const qs=it.questions||[];
    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      if(!q)continue;
      const key=`R:${it.id}:${qi}`;
      byKey.set(key,{...q,_key:key,_sec:'R',_part:it.part||'Part 7',_context:ctxTxt});
    }
  }
  const restored=saved.qids.map(key=>byKey.get(key)).filter(Boolean);
  return restored.length===saved.qids.length?restored:null;
}
export async function mockReload(){
  mkRestoreErr=null;
  const saved=getSession('mocktest');
  if(saved&&saved.state!==states.IDLE){
    const missingAllPerms=saved.perms===undefined||saved.perms===null;
    if(!hasValidKeys(saved.qids)||(!missingAllPerms&&(!Array.isArray(saved.perms)||saved.perms.length!==saved.qids.length))){
      ctx.p5=[];
      mkRestoreErr='Phiên thi thử đã lưu có khóa hoặc cấu trúc lựa chọn không hợp lệ. Dữ liệu phiên cũ vẫn được giữ nguyên.';
      redraw();
      return;
    }
    try{
      const restored=await restoreMockPool(saved,{allowReserve:true});
      if(restored){
        let permChanged=false;
        if(!Array.isArray(saved.perms)){
          saved.perms=makePerms(restored);
          permChanged=true;
        }
        restored.forEach((q,i)=>{
          const id=identityPerm(q);
          const cur=saved.perms[i];
          if(isPart1(q)){
            if(!Array.isArray(cur)||cur.length!==id.length||cur.some((v,idx)=>v!==id[idx])){
              saved.perms[i]=id;
              permChanged=true;
            }
          }else if(!isValidPerm(cur,id.length)){
            saved.perms[i]=shuffle(id);
            permChanged=true;
          }
        });
        if(permChanged)setSession('mocktest',saved);
        ctx.p5=restored;
        redraw();
        return;
      }
      ctx.p5=[];
      mkRestoreErr='Không khớp được toàn bộ câu hỏi từ dữ liệu hiện tại. Dữ liệu phiên cũ vẫn được giữ nguyên.';
      redraw();
      return;
    }catch(e){
      ctx.p5=[];
      mkRestoreErr=`Lỗi khôi phục phiên thi thử (${e?.message||e}). Dữ liệu phiên cũ vẫn được giữ nguyên.`;
      redraw();
      return;
    }
  }
  const curMode=mk().mode||'part5';
  await mockMode(curMode);
}
export function mockToggleTimer(){const m=mk();m.timed=m.timed===false;setSession('mocktest',m);redraw()}
export function mockStart(){const prev=mk(),m=mkDefault(prev.mode||'part5');m.timed=prev.timed!==false;m.limitSec=prev.limitSec||m.limitSec;m.qids=prev.qids?.length?prev.qids:(ctx.p5||[]).map(q=>q._key||q.id||'');m.perms=prev.perms?.length?prev.perms:makePerms(ctx.p5||[]);m.limit=(ctx.p5||[]).length;m.state=states.ACTIVE;m.startedAt=Date.now();m.elapsedMs=0;setSession('mocktest',m);buddyEvent('mock_start');redraw()}
export function mockAns(a){const m=mk(),q=(ctx.p5||[])[m.cur],perm=permFor(q,m,m.cur);m.ans[m.cur]=perm[+a];m.state=states.ACTIVE;setSession('mocktest',m);redraw()}
export const mockGo=i=>{const m=mk();m.cur=+i;setSession('mocktest',m);redraw()};
export const mockPrev=()=>{const m=mk();m.cur=Math.max(0,m.cur-1);setSession('mocktest',m);redraw()};
export const mockNext=()=>{const m=mk();m.cur=Math.min((m.limit||20)-1,m.cur+1);setSession('mocktest',m);redraw()};
export function mockMark(){const m=mk();m.marked[m.cur]=!m.marked[m.cur];if(!m.marked[m.cur])delete m.marked[m.cur];setSession('mocktest',m);redraw()}
export function mockSubmit(){const m=mk();m.elapsedMs=curElapsedMs(m);m.startedAt=0;m.ph='summary';mockStopTimer();setSession('mocktest',m);redraw()}
export function mockBack(){const m=mk();m.ph='answer';if(m.state===states.ACTIVE)m.startedAt=Date.now();setSession('mocktest',m);redraw()}
async function finalizeMock(m){
  if(!m||m.state===states.COMPLETED)return;
  mockStopTimer();
  const qs=(ctx.p5||[]).slice(0,m.limit||20);
  const nextProgress=JSON.parse(JSON.stringify(ctx.progress||{}));
  nextProgress.p5Wrong=nextProgress.p5Wrong||{};
  nextProgress.mockWrong=nextProgress.mockWrong||{};
  let good=0;
  qs.forEach((q,i)=>{
    const isP5=q._part==='Part 5'&&!/^listening:|^reading:/i.test(String(q.id||''));
    const wKey=String(q.id||q._key||'');
    if(m.ans[i]===q.answerIndex){
      good++;
      if(isP5&&wKey&&nextProgress.p5Wrong[wKey])delete nextProgress.p5Wrong[wKey];
      if(!isP5&&q._key&&nextProgress.mockWrong[q._key])delete nextProgress.mockWrong[q._key];
    }else if(wKey&&m.ans[i]!==undefined){
      if(isP5)nextProgress.p5Wrong[wKey]=Date.now();
      else nextProgress.mockWrong[q._key||wKey]=Date.now();
    }
  });
  const durationSec=Math.round(curElapsedMs(m)/1000);
  nextProgress.mockHistory=nextProgress.mockHistory||[];
  nextProgress.mockHistory.unshift({at:Date.now(),mode:m.mode,good,total:qs.length,durationSec,limitSec:m.timed!==false?(m.limitSec||0):0,qids:qs.map(q=>q._key),ans:{...m.ans},perms:(m.perms||[]).slice(0,qs.length),marked:{...m.marked}});
  if(nextProgress.mockHistory.length>15)nextProgress.mockHistory.length=15;
  logMinutes(nextProgress,Math.max(1,Math.round((durationSec||qs.length*30)/60)));
  try{
    await writeProgress(nextProgress);
    ctx.progress=nextProgress;ctx.stats=stats(ctx.progress);
    m.elapsedMs=durationSec*1000;m.startedAt=0;m.ph='review';m.cur=0;m.state=states.COMPLETED;
    setSession('mocktest',m);buddyEvent('mock_submit',{good,total:qs.length});redraw();
  }catch(e){
    toast({type:'error',title:'Không thể lưu kết quả',msg:(e?.message||'Lỗi ghi dữ liệu')+' — Bạn có thể thử lại.'});
    redraw();
  }
}
export async function mockConfirm(){
  if(await modal({title:'Mở đáp án?',html:'<p>Sau khi xác nhận, bạn không thể sửa câu trả lời.</p>',actions:[{t:'Quay lại',v:'no'},{t:'Xác nhận',v:'ok',k:'p'}]})==='ok'){
    await finalizeMock(mk());
  }
}
export async function mockAutoSubmit(){
  toast({type:'warning',title:'Hết giờ làm bài',msg:'Hệ thống đã tự động nộp bài của bạn.'});
  await finalizeMock(mk());
}
export function mockReset(){mockStopTimer();mockMode(mk().mode||'part5')}
export async function mockReviewHistory(idx){
  const h=ctx.progress?.mockHistory?.[+idx];
  if(!h||!h.qids?.length)return toast({type:'info',title:'Không có dữ liệu chi tiết',msg:'Bài thi cũ này chưa lưu danh sách câu hỏi chi tiết.'});
  toast({type:'info',title:'Đang mở lại bài thi…'});
  try{
    const restored=await restoreMockPool({mode:h.mode,qids:h.qids},{allowReserve:true});
    if(!restored||!restored.length)return toast({type:'error',title:'Không khôi phục được câu hỏi'});
    ctx.p5=restored;
    const m=mkDefault(h.mode);
    m.state=states.COMPLETED;m.ph='review';m.cur=0;
    m.qids=h.qids;m.ans={...(h.ans||{})};m.marked={...(h.marked||{})};
    m.perms=Array.isArray(h.perms)&&h.perms.length===restored.length?h.perms:makePerms(restored);
    m.limit=restored.length;m.timed=!!h.limitSec;m.limitSec=h.limitSec||0;m.elapsedMs=(h.durationSec||0)*1000;
    setSession('mocktest',m);redraw();
  }catch(e){
    toast({type:'error',title:'Lỗi mở lại bài thi',msg:String(e?.message||e)});
  }
}
export function mockPlay(){
  const m=mk(),q=(ctx.p5||[])[m.cur];
  if(!q)return;
  const parts=q._rawSegs?buildListeningAudioParts({part:q._part,segments:q._rawSegs,questions:[q]},{includeDirections:true,includeExample:true,includeQuestions:true,perm:permFor(q,m,m.cur)}):q._audioParts;
  if(parts?.length)speakSequence(parts,1,{pauseMs:800});
}
export function mockStop(){stopSpeak()}
export function mockPause(){const m=mk();if(m.state===states.ACTIVE&&m.ph==='answer'){m.elapsedMs=curElapsedMs(m);m.startedAt=0;m.state=states.PAUSED;mockStopTimer();setSession('mocktest',m);if(ctx.cur==='mocktest')redraw()}}
export function mockResume(){const m=mk();if(m.state===states.PAUSED){m.startedAt=Date.now();m.state=states.ACTIVE;setSession('mocktest',m);redraw()}}
export function mockSave(){const m=mk();if(m.state===states.ACTIVE&&m.ph==='answer'){m.state=states.SAVED;setSession('mocktest',m)}}
export const mkDirty=()=>{const m=mk();return m.state===states.ACTIVE&&m.ph==='answer'&&Object.keys(m.ans).length>0};

export function mockAiPayload(){
  const m=mk(),qs=ctx.p5||[],q=qs[Math.min(m.cur,Math.max(0,qs.length-1))];
  if(!q)return {};
  const review=m.state===states.COMPLETED&&m.ph==='review';
  const perm=permFor(q,m,Math.min(m.cur,Math.max(0,qs.length-1)));
  const dispChoices=perm.map(i=>q.choices[i]);
  return {sentence:q.sentence||q.question||q.prompt||'',choices:dispChoices,rawChoices:q.choices,perm,rawAnswerIndex:q.answerIndex,review,answerIndex:review?perm.indexOf(q.answerIndex):undefined,explanation:review?q.explanation:undefined};
}
