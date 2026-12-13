// Roadmap (real learning-path data), Grammar (real lessons), Listening (real library + TTS), Reading (real passages), Speaking, Writing.
import {reg} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc,prefs} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {grammarLessons,listeningLibrary,readingLibrary,loadJSON} from '../data/loader.js';
import {head,chips,bar,speakWord,speakSequence,stopSpeak,empty,loading,badData,lnk} from './shared.js';
import {getSession,setSession,states} from './sessions.js';
import {ctx,redraw} from './screens.js';
import {logMinutes} from '../data/progress.js';

/* ================= Roadmap — real learning-path files ================= */
const R={level:'Tất cả',tracks:[],ready:false,err:null};
export async function roadmapLoad(){
  R.ready=false;R.err=null;
  try{
    const files=['pre-a1-a1.json','b1-c1.json'];
    const tracks=[];
    for(const f of files){try{const j=await loadJSON('data/learning-path/'+f,true);tracks.push({id:f,title:j.title,desc:j.description,level:(j.track||''),lessons:j.lessons||[]})}catch(e){console.warn('track failed',f,e)}}
    R.tracks=tracks;R.ready=true;
  }catch(e){R.err=String(e?.message||e);R.ready=true}
}
const LV_OPTS=['Tất cả','PRE-A1','A1','A2','B1','B2','C1'];
reg('roadmap',{title:'Lộ trình học',render:()=>{
  let body;
  if(!R.ready)body=R.err?badData('Không tải được lộ trình học.',R.err):loading('Đang nạp lộ trình…');
  else{
    const ts=R.tracks.filter(t=>R.level==='Tất cả'||t.lessons.some(l=>l.level===R.level));
    body=ts.length?`<div class="stack">${ts.map(t=>{
      const n=t.lessons.length,done=t.lessons.filter(l=>ctx.progress?.roadmap?.[l.id]).length;
      return `<article class="card stack" style="gap:8px"><div class="row sp"><span class="badge">${esc(t.level||'')}</span><span class="sm mut">${done} / ${n} bài hoàn thành</span></div><h3 class="wrap">${esc(t.title)}</h3><p class="mut sm wrap">${esc(t.desc||'')}</p>${bar(n?done/n*100:0,t.title)}
      <details><summary class="btn" style="display:inline-flex">Xem ${n} bài</summary><ul class="list" style="margin-top:10px">${t.lessons.map(l=>`<li><span class="item" style="cursor:default"><span class="grow wrap"><b class="sm">${esc(l.title)}</b><small>${esc(l.level||'')} · ${esc((l.objective||'').slice(0,90))}${(l.objective||'').length>90?'…':''}</small></span>${ctx.progress?.roadmap?.[l.id]?`<span class="badge" style="background:#e7f5ed;color:var(--ok)">✓</span>`:''}</span></li>`).join('')}</ul></details></article>`;
    }).join('')}</div>`:empty('Chưa có chặng ở cấp độ này','Hãy chọn cấp độ khác.');
  }
  return `${head('Lộ trình học','Các chặng học theo cấp độ, từ nền tảng đến nâng cao.')}<div class="stack">${chips('Cấp độ',LV_OPTS,R.level,'rlevel')}${body}<div class="card warn stack"><h3>Về cấp độ CEFR</h3><p class="mut sm">Phân loại cấp độ trong dữ liệu là ước lượng biên tập, dùng để gợi ý điểm bắt đầu — không phải chứng chỉ CEFR hay ETS.</p></div></div>`;
}});

/* ================= Grammar — real lessons.json (58 lessons) ================= */
const G={cat:'Tất cả',q:'',sel:null,lessons:[],ready:false,err:null};
let cats=null;
export async function grammarLoad(){
  G.ready=false;G.err=null;
  try{
    G.lessons=await grammarLessons();
    const ids=[...new Set(G.lessons.map(l=>l.category))];cats=ids;G.ready=true;
  }catch(e){G.err=String(e?.message||e);G.ready=true}
}
const GCAT={SENTENCE:'Câu',VERB:'Động từ',TENSE:'Thì',CLAUSE:'Mệnh đề',MODIFIER:'Từ bổ nghĩa',WORD:'Từ loại',OTHER:'Khác'};
reg('grammar',{title:'Ngữ pháp',render:()=>{
  if(!G.ready)return `${head('Ngữ pháp','Tìm bài học, xem công thức và ví dụ.')}${G.err?badData('Không tải được dữ liệu ngữ pháp.',G.err):loading('Đang nạp bài học…')}`;
  const q=G.q.trim().toLowerCase();
  let ls=G.lessons.filter(l=>(G.cat==='Tất cả'||l.category===G.cat)&&(!q||l.title.toLowerCase().includes(q)||(l.summary||'').toLowerCase().includes(q)));
  if(G.sel==null&&ls.length)G.sel=ls[0].id;
  const cur=G.lessons.find(l=>l.id===G.sel);
  return `${head('Ngữ pháp',`${G.lessons.length} bài học với công thức, giải thích và ví dụ.`)}
  <div class="grid split"><div class="stack">
    <input class="field" type="search" data-in="gq" value="${esc(G.q)}" aria-label="Tìm bài ngữ pháp" placeholder="Tìm bài học ngữ pháp…">
    ${chips('Loại',['Tất cả',...(cats||[]).map(c=>GCAT[c]||c)],G.cat==='Tất cả'?'Tất cả':GCAT[G.cat]||G.cat,'gcat')}
    <div id="gres" aria-live="polite"><ul class="list">${ls.length?ls.map(l=>`<li><button class="item" data-act="gsel" data-arg="${esc(l.id)}" ${G.sel===l.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(l.title)}</b><small>${esc(GCAT[l.category]||l.category||'')} · ${esc(l.level||'')}</small></span>${icon('arr',15)}</button></li>`).join(''):`<li>${empty('Không có bài phù hợp','Thử từ khóa khác hoặc xóa bộ lọc.','<button class="btn" data-act="gclr">Xóa tìm kiếm</button>')}</li>`}</ul></div>
  </div>
  <div class="pane">${cur?grammarCard(cur):'<div class="empty card"><b>Chọn một bài học</b></div>'}</div></div>`;
}});
function grammarCard(l){
  return `<article class="card stack"><span class="badge">${esc(GCAT[l.category]||l.category||'')} · ${esc(l.level||'')}</span><h2 class="wrap">${esc(l.title)}</h2>
  <p class="mut wrap">${esc(l.summary||'')}</p>
  ${l.formula?`<div><h3>Công thức</h3><p class="wrap"><code>${esc(l.formula)}</code></p></div>`:''}
  ${l.explanation?`<div><h3>Giải thích</h3><p class="wrap sm">${esc(l.explanation)}</p></div>`:''}
  ${(l.examples||[]).length?`<div><h3>Ví dụ</h3>${l.examples.slice(0,5).map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p>${(e.breakdown||[]).length?`<p class="sm mut wrap">${e.breakdown.map(b=>esc(b.part+': '+b.text+' = '+b.meaning)).join(' · ')}</p>`:''}</div>`).join('')}</div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(l.examples?.[0]?.en||l.title)}">${icon('lis',17,'currentColor')} Nghe ví dụ</button><button class="btn p" data-act="gdone">${ctx.progress?.grammar?.[l.id]?'✓ Đã hoàn thành':'Đánh dấu đã học'}</button></div></article>`;
}

/* ================= Listening — real library (148 items, Parts 1–4) + TTS ================= */
const L={part:'Part 1',idx:0,qi:0,playing:false,answered:{},confirmed:false,rate:1,items:null,ready:false,err:null};
export async function listeningLoad(){
  L.ready=false;L.err=null;
  try{L.items=await listeningLibrary();L.ready=true}catch(e){L.err=String(e?.message||e);L.ready=true}
}
const IMG={ 'part1-airport-suitcase':'assets/listening/part1-airport-suitcase.jpg','part1-construction-plans':'assets/listening/part1-construction-plans.jpg','part1-laboratory-bench':'assets/listening/part1-laboratory-bench.jpg','part1-meeting-documents':'assets/listening/part1-meeting-documents.jpg','part1-office-cleaning':'assets/listening/part1-office-cleaning.jpg','part1-photocopier':'assets/listening/part1-photocopier.jpg','part1-presentation-room':'assets/listening/part1-presentation-room.jpg','part1-reception-plant':'assets/listening/part1-reception-plant.jpg','part1-restaurant-setting':'assets/listening/part1-restaurant-setting.jpg','part1-supermarket-shelf':'assets/listening/part1-supermarket-shelf.jpg','part1-technician-inspection':'assets/listening/part1-technician-inspection.jpg','part1-warehouse-box':'assets/listening/part1-warehouse-box.jpg'};
reg('listening',{title:'Nghe hiểu',render:()=>{
  if(!L.ready)return `${head('Nghe hiểu','Luyện nghe theo Part 1–4.')}${L.err?badData('Không tải được thư viện nghe.',L.err):loading('Đang nạp bài nghe…')}`;
  const items=L.items.filter(x=>x.part===L.part);
  if(L.idx>=items.length)L.idx=0;
  const it=items[L.idx];
  const img=IMG[it.id]?`<img src="${IMG[it.id]}" alt="${esc(it.imageAlt||it.title)}" style="border-radius:12px;max-height:280px;object-fit:cover;width:100%" loading="lazy">`:'';
  const segs=it.segments||[],transcript=segs.map(s=>(s.speaker&&s.speaker!=='Narrator'?s.speaker+': ':'')+s.text).join('\n');
  return `${head('Nghe hiểu',`${L.items.length} bài luyện nghe Parts 1–4 · giọng đọc của thiết bị (TTS).`)}
  <div class="stack">
    ${chips('Part',['Part 1','Part 2','Part 3','Part 4'],L.part,'lpart')}
    <div class="row sp"><button class="btn" data-act="lprev" ${L.idx?'':'disabled'}>← Bài trước</button><span class="sm mut">Bài ${L.idx+1}/${items.length} · ${esc(it.topic||'')}</span><button class="btn" data-act="lnext" ${L.idx<items.length-1?'':'disabled'}>Bài sau →</button></div>
    <section class="card stack" aria-label="Trình phát"><div class="row sp"><div class="grow"><h3 class="wrap">${esc(it.title)}</h3><button class="btn sm" data-act="ltitle">🔊 Nghe tiêu đề</button></div><span class="badge">${esc(it.level||'')}</span></div>
    ${img}
    <div class="row"><button class="btn p" data-act="lplay" aria-pressed="${L.playing}">${L.playing?'■ Dừng':'▶ Phát toàn bài · có ngắt nghỉ'}</button><button class="btn" data-act="lreplay">↻ Nghe lại từ đầu</button></div>
    <div class="stack sm" style="gap:7px"><b>Từng lượt thoại</b>${segs.map((s,i)=>`<div class="row sp item"><span class="grow wrap"><b>${esc(s.speaker||'')}</b><small>${esc(s.text)}</small></span><button class="btn sm" data-act="lseg" data-arg="${i}">▶ Nghe lượt này</button></div>`).join('')}</div>
    <div><div class="sm mut" style="margin-bottom:6px">Tốc độ đọc</div>${chips('Tốc độ',['0.8×','1×','1.2×'],L.rate+'×','lrate')}</div>
    <details><summary class="btn" style="display:inline-flex">Hiện transcript</summary><p class="wrap" style="margin-top:10px;white-space:pre-line">${esc(transcript)}</p>${it.transcriptTranslation?`<p class="mut sm wrap" style="white-space:pre-line">${esc(it.transcriptTranslation)}</p>`:''}</details></section>
    ${listeningQ(it)}
  </div>`;
}});
function listeningQ(it){
  const qs=it.questions||[];if(!qs.length)return '';
  const q=qs[Math.min(L.qi,qs.length-1)],rev=L.confirmed;
  return `<section class="card stack" aria-label="Câu hỏi">${qs.map((_,i)=>`<button class="chip ${L.answered[i]!==undefined?'done':''}" data-act="lqi" data-arg="${i}" aria-pressed="${i===L.qi}">Câu ${i+1}${L.answered[i]!==undefined?' ✓':''}</button>`).join('')}
  <div class="row sp"><h3 class="wrap">${esc(q.question)}</h3><button class="btn sm" data-act="lquestion">🔊 Nghe câu hỏi</button></div>
  ${q.choices.map((o,i)=>rev
    ?`<div class="row sp"><button class="opt grow ${i===q.answerIndex?'ok':i===L.answered[L.qi]?'bad':''}" disabled><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}${i===q.answerIndex?' ✓ Đáp án đúng':''}</span></button><button class="btn sm" data-act="lchoice" data-arg="${i}">🔊</button></div>`
    :`<div class="row sp"><button class="opt grow ${L.answered[L.qi]===i?'sel':''}" data-act="lans" data-arg="${i}" aria-pressed="${L.answered[L.qi]===i}"><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}</span></button><button class="btn sm" data-act="lchoice" data-arg="${i}">🔊</button></div>`).join('')}
  ${rev?`<div class="card tint sm"><div class="row sp"><b>Giải thích</b><button class="btn sm" data-act="lexplain">🔊 Nghe giải thích</button></div> ${esc(q.explanation||'')}</div>`:''}
  <div class="row">${rev?'':`<button class="btn p" data-act="lconfirm" ${L.answered[L.qi]===undefined?'disabled':''}>Kiểm tra đáp án</button>`}<button class="btn" data-act="lnqi" ${L.qi<qs.length-1?'':'disabled'}>Câu tiếp →</button></div>
  <p class="sm mut">Đáp án và giải thích chỉ mở sau khi bạn chọn và xác nhận.</p></section>`;
}
function currentListening(){return L.items?.filter(x=>x.part===L.part)[L.idx]}
function listeningQueue(parts){
 L.playing=true;redraw();
 const ok=speakSequence(parts,L.rate,{pauseMs:900,onDone:()=>{L.playing=false;if(ctx.cur==='listening')redraw()},onErr:()=>{L.playing=false;if(ctx.cur==='listening')redraw()}});
 if(!ok){L.playing=false;redraw()}
}
function listeningReadOne(text,lang='en-US'){stopSpeak();L.playing=false;redraw();if(text)speakWord(text,L.rate,{lang})}
export function listeningPlay(){
 const it=currentListening();if(!it)return;
 if(L.playing){stopSpeak();L.playing=false;redraw();return}
 listeningQueue((it.segments||[]).flatMap(s=>String(s.text||'').split(/(?<=[.!?])\\s+/).filter(Boolean)));
}
export function listeningReplay(){stopSpeak();L.playing=false;listeningPlay()}
export function listeningSpeakTitle(){listeningReadOne(currentListening()?.title)}
export function listeningSpeakSegment(i){const t=currentListening()?.segments?.[+i]?.text;listeningQueue(String(t||'').split(/(?<=[.!?])\\s+/).filter(Boolean))}
export function listeningSpeakQuestion(){listeningReadOne(currentListening()?.questions?.[L.qi]?.question)}
export function listeningSpeakChoice(i){const t=currentListening()?.questions?.[L.qi]?.choices?.[+i];listeningReadOne(t?('Option '+String.fromCharCode(65+(+i))+'. '+t):'')}
export function listeningSpeakExplanation(){listeningReadOne(currentListening()?.questions?.[L.qi]?.explanation,'vi-VN')}
export function listeningPart(v){stopSpeak();L.playing=false;L.part=v;L.idx=0;L.qi=0;L.answered={};L.confirmed=false;redraw()}
export function listeningNav(d){stopSpeak();L.playing=false;L.idx+=d;L.qi=0;L.answered={};L.confirmed=false;redraw()}
export function listeningRate(v){L.rate=parseFloat(v);redraw()}
export function listeningAns(a){L.answered[L.qi]=+a;redraw()}
export function listeningQi(i){L.qi=+i;redraw()}
export function listeningConfirm(){L.confirmed=true;redraw()}
export const listeningStop=()=>{stopSpeak();L.playing=false};

/* ================= Reading — real passages (73) ================= */
const RD={part:'Part 5',idx:0,qi:0,answered:{},confirmed:false,items:null,ready:false,err:null};
export async function readingLoad(){
  RD.ready=false;RD.err=null;
  try{RD.items=await readingLibrary();RD.ready=true}catch(e){RD.err=String(e?.message||e);RD.ready=true}
}
reg('reading',{title:'Đọc hiểu',render:()=>{
  if(!RD.ready)return `${head('Đọc hiểu','Đọc bài khoán và trả lời câu hỏi.')}${RD.err?badData('Không tải được thư viện đọc.',RD.err):loading('Đang nạp bài đọc…')}`;
  const items=RD.items.filter(x=>(x.part||'Part 5')===RD.part);
  if(RD.idx>=items.length)RD.idx=0;
  const it=items[RD.idx],qs=it?.questions||[],q=qs[Math.min(RD.qi,Math.max(0,qs.length-1))],rev=RD.confirmed;
  return `${head('Đọc hiểu',`${RD.items.length} bài đọc Parts 5–7.`)}
  <div class="stack">
    ${chips('Part đọc',['Part 5','Part 6','Part 7'],RD.part,'rpart')}
    ${it?`<div class="row sp"><button class="btn" data-act="rdprev" ${RD.idx?'':'disabled'}>← Bài trước</button><span class="sm mut">Bài ${RD.idx+1}/${items.length} · ${esc(it.topic||'')} · ${it.wordCount||'?'} từ</span><button class="btn" data-act="rdnext" ${RD.idx<items.length-1?'':'disabled'}>Bài sau →</button></div>
    <article class="card prose wrap"><div class="row sp"><h3 class="wrap">${esc(it.title)}</h3><button class="btn sm" data-act="rdtitle">🔊 Nghe tiêu đề</button></div>${(it.documents||[]).length?it.documents.map((d,i)=>`<div style="margin-top:10px"><p class="sm mut">${esc(d.label||d.type||'')}</p><div class="row sp"><p style="white-space:pre-line" class="wrap grow">${esc(d.text||d.content||'')}</p><button class="btn sm" data-act="rddoc" data-arg="${i}">🔊 Nghe đoạn này</button></div></div>`).join(''):it.passage?`<div class="row sp"><p style="white-space:pre-line;margin-top:10px" class="grow">${esc(it.passage)}</p><button class="btn sm" data-act="rdpassage">🔊 Nghe bài đọc</button></div>`:''}${it.translation?`<details><summary class="btn sm" style="display:inline-flex;margin-top:10px">Xem dịch tham khảo</summary><p class="mut sm" style="white-space:pre-line;margin-top:8px">${esc(it.translation)}</p></details>`:''}</article>
    ${qs.length&&q?`<section class="card stack" aria-label="Câu hỏi đọc"><div class="chips">${qs.map((_,i)=>`<button class="chip ${RD.answered[i]!==undefined?'done':''}" data-act="rdqi" data-arg="${i}" aria-pressed="${i===RD.qi}">Câu ${i+1}${RD.answered[i]!==undefined?' ✓':''}</button>`).join('')}</div>
    <div class="row sp"><h3 class="wrap">${esc(q.question)}</h3><button class="btn sm" data-act="rdquestion">🔊 Nghe câu hỏi</button></div>
    ${q.choices.map((o,i)=>rev?`<div class="row sp"><button class="opt grow ${i===q.answerIndex?'ok':i===RD.answered[RD.qi]?'bad':''}" disabled><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}${i===q.answerIndex?' ✓ Đáp án đúng':''}</span></button><button class="btn sm" data-act="rdchoice" data-arg="${i}">🔊</button></div>`:`<div class="row sp"><button class="opt grow ${RD.answered[RD.qi]===i?'sel':''}" data-act="rdans" data-arg="${i}" aria-pressed="${RD.answered[RD.qi]===i}"><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}</span></button><button class="btn sm" data-act="rdchoice" data-arg="${i}">🔊</button></div>`).join('')}
    ${rev?`<div class="card tint sm"><div class="row sp"><b>Giải thích</b><button class="btn sm" data-act="rdexplain">🔊 Nghe giải thích</button></div> ${esc(q.explanation||'')}</div>`:''}
    <div class="row">${rev?'':`<button class="btn p" data-act="rdconfirm" ${RD.answered[RD.qi]===undefined?'disabled':''}>Kiểm tra đáp án</button>`}<button class="btn" data-act="rdnqi" ${RD.qi<qs.length-1?'':'disabled'}>Câu tiếp →</button></div>
    <p class="sm mut">Đáp án và giải thích chỉ mở sau khi bạn chọn và xác nhận.</p></section>`:''}`:empty('Không có bài đọc ở Part này','Chọn Part khác.')}
  </div>`;
}});
export const readingPart=v=>{RD.part=v;RD.idx=0;RD.qi=0;RD.answered={};RD.confirmed=false;redraw()};
export const readingNav=d=>{RD.idx+=d;RD.qi=0;RD.answered={};RD.confirmed=false;redraw()};
export const readingAns=a=>{RD.answered[RD.qi]=+a;redraw()};
export const readingQi=i=>{RD.qi=+i;redraw()};
export const readingConfirm=()=>{RD.confirmed=true;redraw()};
const currentReading=()=>RD.items?.filter(x=>(x.part||'Part 5')===RD.part)[RD.idx];
function readingReadOne(text,lang='en-US'){stopSpeak();if(text)speakWord(text,1,{lang})}
function readingReadParts(text){const parts=String(text||'').split(/(?<=[.!?])\\s+/).filter(Boolean);stopSpeak();if(parts.length)speakSequence(parts,1,{pauseMs:900})}
export function readingSpeakTitle(){readingReadOne(currentReading()?.title)}
export function readingSpeakDocument(i){const d=currentReading()?.documents?.[+i];readingReadParts(d?.text||d?.content)}
export function readingSpeakPassage(){readingReadParts(currentReading()?.passage)}
export function readingSpeakQuestion(){readingReadOne(currentReading()?.questions?.[RD.qi]?.question)}
export function readingSpeakChoice(i){const t=currentReading()?.questions?.[RD.qi]?.choices?.[+i];readingReadOne(t?('Option '+String.fromCharCode(65+(+i))+'. '+t):'')}
export function readingSpeakExplanation(){readingReadOne(currentReading()?.questions?.[RD.qi]?.explanation,'vi-VN')}

/* ================= Speaking — real device capabilities only ================= */
const SP={rec:null,recording:false,url:null,level:null,denied:false};
reg('speaking',{title:'Luyện Nói',render:()=>{
  const canRec=typeof MediaRecorder!=='undefined';
  return `${head('Luyện Nói Part 1','Đọc to câu mẫu và ghi âm để tự nghe lại. Bản ghi chỉ lưu trên thiết bị, không gửi đi đâu.')}
  <div class="grid g2">
  <article class="card stack"><h3>Câu mẫu</h3><p class="wrap">“In this picture, I can see two people in an office. On the left, a man is pointing at the screen.”</p>
  <div class="row"><button class="btn" data-act="speak" data-arg="In this picture, I can see two people in an office. On the left, a man is pointing at the screen.">${icon('lis',17,'currentColor')} Nghe câu mẫu</button></div></article>
  <article class="card stack"><h3>Ghi âm</h3>
  ${canRec?`<p class="mut sm">${SP.denied?'Quyền microphone bị từ chối. Hãy bật quyền truy cập trong cài đặt trình duyệt rồi thử lại.':SP.recording?'Đang ghi âm… Nhấn dừng để kết thúc.':'Ghi âm dùng microphone của thiết bị. Bản ghi không rời khỏi máy bạn.'}</p>
    <div class="row">${SP.recording?`<button class="btn d" data-act="spstop">■ Dừng ghi âm</button>`:`<button class="btn p" data-act="spstart">● Bắt đầu ghi âm</button>`}${SP.url?`<button class="btn" data-act="spclear">Xóa bản ghi</button>`:''}</div>
    ${SP.url?`<audio controls src="${SP.url}" style="width:100%"></audio><p class="sm mut">Bản ghi vừa rồi. Không có chức năng chấm điểm tự động.</p>`:''}`
  :`<p class="mut sm">Thiết bị hoặc trình duyệt này không hỗ trợ ghi âm trong ứng dụng (MediaRecorder). Không có chế độ giả lập.</p><div><button class="btn" disabled>● Bắt đầu ghi âm</button></div>`}
  </article></div>`;
}});
export async function speakingStart(){
  if(typeof MediaRecorder==='undefined')return;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    SP.denied=false;SP.recording=true;
    const chunks=[];
    SP.rec=new MediaRecorder(stream);
    SP.rec.ondataavailable=e=>chunks.push(e.data);
    SP.rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:SP.rec.mimeType||'audio/webm'});if(SP.url)URL.revokeObjectURL(SP.url);SP.url=URL.createObjectURL(blob);SP.recording=false;redraw()};
    SP.rec.start();redraw();
  }catch(e){SP.denied=true;SP.recording=false;toast({type:'error',title:'Không ghi được âm thanh',msg:'Quyền microphone bị từ chối hoặc không khả dụng.'});redraw()}
}
export function speakingStop(){SP.rec?.state==='recording'&&SP.rec.stop()}
export function speakingClear(){if(SP.url)URL.revokeObjectURL(SP.url);SP.url=null;redraw()}

/* ================= Writing — drafts saved per prompt in session store ================= */
const PROMPTS=[
  {id:'wr-free',title:'Luyện viết tự do',min:0,placeholder:'Viết bằng tiếng Anh…'}];
const WR={sel:0,txt:'',savedAt:null,ph:'edit'};
reg('writing',{title:'Viết',render:()=>{
  const p=PROMPTS[WR.sel],saved=getSession('writing');
  const words=WR.txt.trim()?WR.txt.trim().split(/\s+/).length:0;
  const restore=saved?.drafts?.[p.id];
  return `${head('Viết câu và email ngắn','Bài viết được lưu nháp trên thiết bị.')}
  <div class="stack">${chips('Đề bài',PROMPTS.map(x=>x.title),p.title,'wsel')}
  <div class="card stack"><label for="wr" class="mut">${esc(p.title)}${p.min?` (tối thiểu ${p.min} từ)`:''}</label>
  <textarea id="wr" class="field" data-in="wr" placeholder="${esc(p.placeholder)}">${esc(WR.txt)}</textarea>
  <div class="row sp"><span class="sm mut" id="wc" aria-live="polite">${words} từ</span><div class="row">
  ${restore&&!WR.txt.trim()?`<button class="btn" data-act="wrestore">Khôi phục nháp đã lưu</button>`:''}
  <button class="btn d" data-act="wclr">Xóa</button><button class="btn p" data-act="wsave" ${WR.txt.trim()?'':'disabled'}>Lưu nháp</button></div></div>
  ${WR.savedAt?`<span class="sm mut">Đã lưu lúc ${esc(WR.savedAt)}</span>`:''}</div></div>`;
}});
export const writingSelect=i=>{WR.sel=+i;WR.txt='';WR.savedAt=null;WR.ph='edit';redraw()};
export const writingInput=v=>{WR.txt=v;WR.savedAt=null;WR.ph='edit'};
export const writingSave=()=>{const p=PROMPTS[WR.sel],s=getSession('writing')||{state:states.ACTIVE,drafts:{}};
  if(!s.drafts)s.drafts={};s.drafts[p.id]={txt:WR.txt,at:Date.now()};
  if(WR.txt.trim())s.state=states.ACTIVE;else if(!Object.values(s.drafts).some(d=>d.txt.trim()))s.state=states.IDLE;
  setSession('writing',s);WR.savedAt=new Date().toLocaleTimeString('vi-VN');WR.ph='saved';
  toast({type:'success',title:'Đã lưu nháp'})};
export const writingRestore=()=>{const p=PROMPTS[WR.sel],s=getSession('writing');if(s?.drafts?.[p.id]){WR.txt=s.drafts[p.id].txt;WR.savedAt='đã khôi phục';redraw()}};
export async function writingClear(){
  if(!WR.txt.trim())return;
  if(await modal({title:'Xóa bài viết?',html:'<p>Nội dung hiện tại sẽ bị xóa và không thể khôi phục. Nháp đã lưu trước đó vẫn còn.</p>',actions:[{t:'Giữ lại',v:'no'},{t:'Xóa',v:'ok',k:'d'}]})==='ok'){WR.txt='';WR.savedAt=null;redraw()}
}
export const writingDirty=()=>WR.ph==='edit'&&!!WR.txt.trim();
export const writingSaveGuard=()=>{if(writingDirty())writingSave()};

export function grammarSelect(id){G.sel=id;redraw()}
export function grammarCategory(v){G.cat=v;redraw()}
export function grammarQuery(v){G.q=v;const el=ctx.view?.querySelector('#gres');if(el&&G.ready){const q=G.q.trim().toLowerCase(),ls=G.lessons.filter(x=>(G.cat==='Tất cả'||x.category===G.cat)&&(!q||x.title.toLowerCase().includes(q)||(x.summary||'').toLowerCase().includes(q)));el.innerHTML=`<ul class="list">${ls.map(x=>`<li><button class="item" data-act="gsel" data-arg="${esc(x.id)}"><span class="grow wrap"><b>${esc(x.title)}</b><small>${esc(GCAT[x.category]||x.category||'')} · ${esc(x.level||'')}</small></span></button></li>`).join('')}</ul>`}}
export function grammarDone(){const id=G.sel;if(id){ctx.progress.grammar=ctx.progress.grammar||{};ctx.progress.grammar[id]=Date.now();return id}return null}
export function roadmapLevel(v){R.level=v;redraw()}

