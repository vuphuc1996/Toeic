// Learning sessions: Flashcards (exactly 10 new words), Spaced Repetition Review, Mock Test.
// Session state machine: idle → active → paused/saved → completed. Persisted via sessions.js.
import {reg} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {getSession,setSession,clearSession,states} from './sessions.js';
import {flashcardsPool,reviewQueue,recordAnswer,markSeen,logMinutes,wordById} from '../data/progress.js';
import {head,bar,speakWord,stopSpeak,empty} from './shared.js';
import {ctx,redraw} from './screens.js';

/* ================= Flashcards — always exactly 10 words per session ================= */
function flDefault(){return {state:states.IDLE,ids:[],i:0,flip:false,answers:{},startedAt:0}}
function fl(){return getSession('flashcards')||flDefault()}

reg('flashcards',{title:'Flashcards',render:()=>{
  const f=fl(),total=f.ids.length||10;
  let body='';
  if(f.state===states.COMPLETED){
    body=`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã xem hết ${f.ids.length} thẻ</h3><p class="mut sm">Từ đã được ghi vào bộ ôn tập. Quay lại sau để ôn theo lịch ngắt quãng.</p><div class="row"><button class="btn p" data-act="fstart">Học 10 từ mới</button><a class="btn" href="#/review">Mở Ôn tập</a></div></div>`;
  }else if(f.state===states.IDLE){
    body=`<div class="card stack"><span class="badge">PHIÊN 10 TỪ</span><h3>Sẵn sàng học 10 từ mới?</h3><p class="mut">Mỗi phiên có đúng 10 từ lấy từ kho từ vựng. Khi kho còn ít từ chưa học, phiên sẽ ngắn hơn theo số từ thực tế. Bạn có thể dừng và quay lại đúng thẻ đang học.</p><div class="row"><button class="btn p" data-act="fstart">Bắt đầu phiên</button><a class="btn" href="#/dictionary">Chọn từ trong Từ điển</a></div></div>`;
  }else{
    const w=f.words?.[f.i];
    if(!w){body=empty('Phiên không còn từ nào','Hãy bắt đầu một phiên mới.',['<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>'].join(''))}
    else{
      const meaning=w.meaning||w.senses?.[0]?.meaning_vi||'',def=w.definition||w.senses?.[0]?.definition_en||'',phon=w.phonetic?.us||w.phonetic||'';
      body=`<div class="stack" style="max-width:640px;margin:auto">
      <div class="row sp sm"><b>Thẻ ${f.i+1} / ${total}</b><span class="mut">${f.flip?'Mặt sau':'Mặt trước · chưa hiện nghĩa'}</span></div>
      ${bar((f.i+1)/total*100,'Tiến độ phiên')}
      <button class="fc ${f.flip?'back':''}" data-act="flip" aria-label="Thẻ ${esc(w.word)}. ${f.flip?'Đang hiện nghĩa':'Nhấn để lật'}">
        <div class="stack wrap" style="gap:6px;align-items:center">${f.flip
          ?`<b class="sm">${esc(meaning)}</b><span class="mut sm wrap">${esc(def)}</span>`
          :`<b>${esc(w.word)}</b><span class="mut">${esc(phon)}</span>`}</div>
      </button>
      <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe</button><button class="btn" data-act="flip">Lật thẻ</button><button class="btn p" data-act="fnext" style="margin-left:auto">${f.i<total-1?'Thẻ tiếp →':'Hoàn thành'}</button></div>
    </div>`;
    }
  }
  return `${head('Flashcards','Học theo phiên đúng 10 từ · tách biệt với Ôn tập ngắt quãng.')}${body}`;
}});

export async function flashStart(){
  stopSpeak();
  const f=flDefault();
  toast({type:'info',title:'Đang tạo phiên',msg:'Chọn 10 từ từ kho từ vựng…'});
  const ids=await flashcardsPool(ctx.progress);
  if(!ids.length)return toast({type:'warning',title:'Chưa có từ nào',msg:'Kho từ vựng chưa tải được. Hãy thử lại.'});
  f.ids=ids;f.state=states.ACTIVE;f.startedAt=Date.now();
  f.words=await Promise.all(ids.map(id=>wordById(id)));
  setSession('flashcards',f);redraw();
}
export function flashFlip(){const f=fl();f.flip=!f.flip;setSession('flashcards',f);redraw()}
export async function flashNext(){
  const f=fl();stopSpeak();
  markSeen(ctx.progress,f.ids[f.i]);
  f.answers[f.ids[f.i]]=f.flip?1:0;
  if(f.i<f.ids.length-1){f.i++;f.flip=false;setSession('flashcards',f)}
  else{f.state=states.COMPLETED;setSession('flashcards',f);logMinutes(ctx.progress,5);toast({type:'success',title:'Hoàn thành phiên',msg:'Bạn đã xem '+f.ids.length+' thẻ.'})}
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
    if(!w)body=empty('Phiên ôn trống','Không có từ nào trong hàng đợi.',['<div><button class="btn" data-act="rdone">Kết thúc</button></div>'].join(''));
    else body=`<div class="card stack" style="max-width:640px">
      <div class="row sp sm"><b>Từ ${r.i+1} / ${r.queue.length}</b><span class="mut">${esc(w.cefr||'')}</span></div>
      ${bar((r.i+1)/r.queue.length*100,'Tiến độ ôn')}
      <div class="wrap"><h2>${esc(w.word)}</h2><p class="mut">${esc(w.phonetic||'')}</p></div>
      ${r.rev?`<div class="card tint"><b class="wrap">${esc(w.meaning||'')}</b><p class="mut sm wrap">${esc(w.definition||'')}</p></div>
      <div class="row">${['Chưa nhớ','Hơi nhớ','Đã nhớ'].map((x,q)=>`<button class="btn ${q===2?'p':''}" data-act="rnext" data-arg="${q}">${x}</button>`).join('')}</div>`
      :`<p class="mut">Hãy thử tự nhớ nghĩa trước khi mở đáp án.</p><div><button class="btn p" data-act="rrev">Xem đáp án</button></div>`}
    </div>`;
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
  if(r.i<r.queue.length-1){r.i++;setSession('review',r)}
  else{r.state=states.COMPLETED;setSession('review',r);logMinutes(ctx.progress,4);toast({type:'success',title:'Hoàn thành phiên ôn',msg:'Lịch ôn đã được cập nhật.'})}
  redraw();
}
export function reviewPause(){const r=rv();if(r.state===states.ACTIVE){r.state=states.PAUSED;setSession('review',r)}}
export function reviewSave(){const r=rv();if(r.state===states.ACTIVE){r.state=states.SAVED;setSession('review',r)}}

/* ================= Mock Test — real Part 5 bank (80 questions) ================= */
const MK_SIZE=20;
function mkDefault(){return {state:states.IDLE,ph:'answer',cur:0,ans:{},marked:{},startedAt:0,elapsed:0}}
const mk=()=>getSession('mocktest')||mkDefault();

reg('mocktest',{title:'Thi thử TOEIC',render:()=>{
  const m=mk(),qs=ctx.p5||[],total=m.limit||qs.length;
  if(!qs.length)return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}${empty('Đang nạp ngân hàng câu hỏi…','Nếu không mở được, hãy kiểm tra kết nối hoặc thử lại.','<button class="btn p" data-act="mreload">Tải lại</button>')}`;
  const rev=m.ph==='review',good=qs.filter((q,i)=>m.ans[i]===q.answerIndex).length;
  if(m.state===states.COMPLETED&&rev){
    return `${head('Đáp án và giải thích',`Đúng ${good}/${total} · tỷ lệ đúng không phải điểm TOEIC quy đổi.`)}
    <div class="grid split"><section class="card q">
      <div class="sm mut">Câu ${m.cur+1} / ${total}</div><h3 class="wrap">${esc(qs[m.cur].sentence)}</h3>
      ${qs[m.cur].choices.map((o,i)=>`<button class="opt ${i===qs[m.cur].answerIndex?'ok':i===m.ans[m.cur]?'bad':''}" disabled aria-pressed="${m.ans[m.cur]===i}"><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}${i===qs[m.cur].answerIndex?' ✓ Đáp án đúng':''}</span></button>`).join('')}
      <div class="card tint sm"><b>Giải thích</b> ${esc(qs[m.cur].explanation||'')}</div>
      <div class="row"><button class="btn" data-act="mprev" ${m.cur?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${m.cur<total-1?'':'disabled'}>Sau →</button></div>
    </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qMap(m,qs,total,rev)}</div><button class="btn" data-act="mreset">Làm bài mới</button></section></div>`;
  }
  if(m.ph==='summary'){
    const nAns=Object.keys(m.ans).length;
    return `${head('Tóm tắt bài làm','Chưa mở đáp án và giải thích.')}<div class="card stack"><h3>Đã trả lời ${nAns} / ${total} câu</h3><p class="mut">${total-nAns?`Còn ${total-nAns} câu chưa làm sẽ tính là chưa đúng.`:'Bạn đã trả lời tất cả các câu.'}</p><p class="sm mut">Sau khi xác nhận, bạn không thể sửa câu trả lời.</p><div class="row"><button class="btn" data-act="mback">← Quay lại làm bài</button><button class="btn p" data-act="mconfirm">Xác nhận &amp; xem đáp án</button></div></div>`;
  }
  const q=qs[m.cur],nAns=Object.keys(m.ans).length;
  return `${head('Thi thử TOEIC · Part 5',`Đã trả lời ${nAns}/${total} · đáp án chỉ hiện sau khi bạn nộp và xác nhận.`)}
  <div class="grid split"><section class="card q">
    <div class="sm mut">Câu ${m.cur+1} / ${total} ${m.marked[m.cur]?'· <span class="badge">Đánh dấu xem lại</span>':''}</div>
    <h3 class="wrap">${esc(q.sentence)}</h3>
    ${q.choices.map((o,i)=>`<button class="opt ${m.ans[m.cur]===i?'sel':''}" data-act="ans" data-arg="${i}" aria-pressed="${m.ans[m.cur]===i}"><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}</span></button>`).join('')}
    <div class="row"><button class="btn" data-act="mprev" ${m.cur?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${m.cur<total-1?'':'disabled'}>Sau →</button><button class="btn ${m.marked[m.cur]?'p':''}" data-act="mmark" style="margin-left:auto">${m.marked[m.cur]?'Bỏ đánh dấu':'Đánh dấu xem lại'}</button></div>
  </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qMap(m,qs,total,false)}</div><div class="stack" style="gap:8px"><button class="btn p" data-act="msubmit">Nộp bài</button><span class="sm mut">Câu đã trả lời ${nAns} · đánh dấu ${Object.keys(m.marked).length}</span></div></section></div>`;
}});
const qMap=(m,qs,total,rev)=>qs.slice(0,total).map((q,i)=>`<button class="chip ${i in m.ans?'done':''} ${m.marked[i]&&!rev?'mk':''}" data-act="goq" data-arg="${i}" aria-pressed="${i===m.cur}" aria-label="Câu ${i+1}${i in m.ans?', đã trả lời':''}${m.marked[i]?', đánh dấu xem lại':''}">${i+1}</button>`).join('');

export async function mockReload(){
  const m=mkDefault();
  try{const {practicePart5}=await import('../data/loader.js');const bank=await practicePart5();const excluded=new Set(['p5-sc-688','p5-sc-1403','p5-sc-706',...Array.from({length:100},(_,i)=>'p5-sc-'+(1251+i))]);const seen=new Set();ctx.p5=bank.filter(q=>!excluded.has(q.id)&&['approved','verified'].includes(q.editorialStatus)&&q.mockEligible!==false&&!seen.has(q.sentence.trim().toLowerCase())&&seen.add(q.sentence.trim().toLowerCase())).map(q=>q.id==='p5-sc-1372'?{...q,answerIndex:0}:q)}catch{ctx.p5=[]}
  m.limit=Math.min(MK_SIZE,(ctx.p5||[]).length);
  setSession('mocktest',m);redraw();
}
export function mockStart(){const m=mkDefault();m.limit=Math.min(MK_SIZE,(ctx.p5||[]).length);m.state=states.ACTIVE;m.startedAt=Date.now();setSession('mocktest',m);redraw()}
export function mockAns(a){const m=mk();m.ans[m.cur]=+a;m.state=states.ACTIVE;setSession('mocktest',m);redraw()}
export const mockGo=i=>{const m=mk();m.cur=+i;setSession('mocktest',m);redraw()};
export const mockPrev=()=>{const m=mk();m.cur=Math.max(0,m.cur-1);setSession('mocktest',m);redraw()};
export const mockNext=()=>{const m=mk();m.cur=Math.min((m.limit||20)-1,m.cur+1);setSession('mocktest',m);redraw()};
export function mockMark(){const m=mk();m.marked[m.cur]=!m.marked[m.cur];if(!m.marked[m.cur])delete m.marked[m.cur];setSession('mocktest',m);redraw()}
export function mockSubmit(){const m=mk();m.ph='summary';setSession('mocktest',m);redraw()}
export function mockBack(){const m=mk();m.ph='answer';setSession('mocktest',m);redraw()}
export async function mockConfirm(){
  if(await modal({title:'Mở đáp án?',html:'<p>Sau khi xác nhận, bạn không thể sửa câu trả lời.</p>',actions:[{t:'Quay lại',v:'no'},{t:'Xác nhận',v:'ok',k:'p'}]})==='ok'){
    const m=mk();m.ph='review';m.cur=0;m.state=states.COMPLETED;setSession('mocktest',m);redraw();
  }
}
export function mockReset(){const m=mkDefault();m.limit=Math.min(MK_SIZE,(ctx.p5||[]).length);setSession('mocktest',m);redraw()}
export function mockPause(){const m=mk();if(m.state===states.ACTIVE&&m.ph==='answer'){m.state=states.PAUSED;setSession('mocktest',m)}}
export function mockSave(){const m=mk();if(m.state===states.ACTIVE&&m.ph==='answer'){m.state=states.SAVED;setSession('mocktest',m)}}
export const mkDirty=()=>{const m=mk();return m.state===states.ACTIVE&&m.ph==='answer'&&Object.keys(m.ans).length>0};
