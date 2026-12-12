// All module screens. Fixtures below are SAMPLE data, not connected to IndexedDB or data/**.
import {reg,go,guards,routes} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc,prefs,save,applyPrefs,store} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {syncBuddy,setState,openBuddy} from '../ui/buddy.js';

const W=[['schedule','/ˈskedʒ.uːl/','n./v.','lịch trình, thời gian biểu; lên lịch','The meeting is on the schedule for Monday.','Cuộc họp có trong lịch vào thứ Hai.','Công sở'],['reschedule','/ˌriːˈskedʒ.uːl/','v.','dời lịch, đổi lịch','Can we reschedule the call to Friday?','Chúng ta dời cuộc gọi sang thứ Sáu được không?','Công sở'],['deadline','/ˈded.laɪn/','n.','hạn chót','The deadline for the report is tomorrow.','Hạn chót nộp báo cáo là ngày mai.','Công sở'],['confirm','/kənˈfɜːm/','v.','xác nhận','Please confirm your attendance by email.','Vui lòng xác nhận tham dự qua email.','Giao tiếp'],['invoice','/ˈɪn.vɔɪs/','n.','hóa đơn','The invoice was sent to the client.','Hóa đơn đã được gửi cho khách hàng.','Tài chính'],['agenda','/əˈdʒen.də/','n.','chương trình họp','Let us review the agenda first.','Hãy xem lại chương trình họp trước.','Công sở'],['colleague','/ˈkɒl.iːɡ/','n.','đồng nghiệp','My colleague will join us later.','Đồng nghiệp của tôi sẽ tham gia sau.','Công sở'],['negotiate','/nɪˈɡəʊ.ʃi.eɪt/','v.','đàm phán','They negotiate the contract terms.','Họ đàm phán các điều khoản hợp đồng.','Kinh doanh'],['receipt','/rɪˈsiːt/','n.','biên lai','Keep the receipt for a refund.','Hãy giữ biên lai để hoàn tiền.','Tài chính'],['vacancy','/ˈveɪ.kən.si/','n.','vị trí còn trống','There is a vacancy in the sales team.','Có một vị trí trống ở nhóm kinh doanh.','Nhân sự']];
const Q=[['The meeting has been ___ to next Monday.',['postponed','postpone','postponing','postpones'],0,'Bị động hiện tại hoàn thành: has been + V3.'],['All invoices must be submitted ___ Friday.',['by','at','in','of'],0,'“by + mốc thời gian” nghĩa là “chậm nhất là”.'],['She is responsible ___ training new staff.',['for','to','of','with'],0,'be responsible for + V-ing/N.'],['The new policy will take effect ___.',['immediate','immediately','immediacy','immediateness'],1,'Cần trạng từ bổ nghĩa cho động từ.'],['___ the rain, the event went ahead.',['Despite','Although','Because','However'],0,'Despite + cụm danh từ.'],['We need to ___ a decision by Friday.',['make','do','take','give'],0,'Kết hợp từ: make a decision.'],['The report is ___ complete than we expected.',['more','most','much','many'],0,'So sánh hơn với “than”.'],['Employees are ___ to wear ID badges.',['requiring','required','require','requirement'],1,'be required to + V (bị động).']];
const S={IDLE:'idle',ACTIVE:'active',PAUSED:'paused',SAVED:'saved',COMPLETED:'completed'};
const BACKUP_APP='toeic-workspace-proto',BACKUP_VER=1,MAX_IMPORT_BYTES=2*1024*1024;
const PREF_KEYS=['buddy','anim','remind','col','mini'],SIZES=[100,112.5,125],STATES=new Set(Object.values(S));
const rvQueue=24;

function defSessions(){
 return{
  fl:{state:S.IDLE,i:0,flip:false,run:false,done:false,startedAt:0,savedAt:0,updatedAt:0},
  rv:{state:S.IDLE,i:0,rev:false,run:false,done:false,startedAt:0,savedAt:0,updatedAt:0},
  mk:{state:S.IDLE,cur:0,ans:{},ph:'answer',startedAt:0,savedAt:0,updatedAt:0},
  wr:{state:S.IDLE,txt:'',saved:true,savedAt:0,updatedAt:0},
  dict:{q:'',sel:0},tab:{},lis:{play:false},gr:0,data:{last:null}
 };
}
function normInt(v,min,max,d=0){return Number.isInteger(v)&&v>=min&&v<=max?v:d}
function normSess(raw){
 const d=defSessions(),r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const fl=r.fl&&typeof r.fl==='object'?r.fl:{};
 const flState=STATES.has(fl.state)?fl.state:fl.done?S.COMPLETED:fl.run?S.ACTIVE:S.IDLE;
 d.fl={state:flState,i:normInt(fl.i,0,9,0),flip:!!fl.flip,run:flState===S.ACTIVE||flState===S.PAUSED||flState===S.SAVED,done:flState===S.COMPLETED,startedAt:Number(fl.startedAt)||0,savedAt:Number(fl.savedAt)||0,updatedAt:Number(fl.updatedAt)||0};
 const rv=r.rv&&typeof r.rv==='object'?r.rv:{};
 const rvState=STATES.has(rv.state)?rv.state:rv.done?S.COMPLETED:rv.run?S.ACTIVE:S.IDLE;
 d.rv={state:rvState,i:normInt(rv.i,0,rvQueue-1,0),rev:!!rv.rev,run:rvState===S.ACTIVE||rvState===S.PAUSED||rvState===S.SAVED,done:rvState===S.COMPLETED,startedAt:Number(rv.startedAt)||0,savedAt:Number(rv.savedAt)||0,updatedAt:Number(rv.updatedAt)||0};
 const mk=r.mk&&typeof r.mk==='object'?r.mk:{};
 const ans={};
 if(mk.ans&&typeof mk.ans==='object'&&!Array.isArray(mk.ans)){
  for(const [k,v] of Object.entries(mk.ans)){const ki=Number(k);if(Number.isInteger(ki)&&ki>=0&&ki<Q.length&&Number.isInteger(v)&&v>=0&&v<4)ans[ki]=v}
 }
 const ph=['answer','summary','review'].includes(mk.ph)?mk.ph:'answer';
 let mkState=STATES.has(mk.state)?mk.state:(ph==='review'?S.COMPLETED:(Object.keys(ans).length||ph==='summary'?S.ACTIVE:S.IDLE));
 if(ph==='review')mkState=S.COMPLETED;
 d.mk={state:mkState,cur:normInt(mk.cur,0,Q.length-1,0),ans,ph,startedAt:Number(mk.startedAt)||0,savedAt:Number(mk.savedAt)||0,updatedAt:Number(mk.updatedAt)||0};
 const wr=r.wr&&typeof r.wr==='object'?r.wr:{};
 const wrTxt=typeof wr.txt==='string'?wr.txt:'';
 const wrState=STATES.has(wr.state)?wr.state:(wrTxt.trim()?S.SAVED:S.IDLE);
 d.wr={state:wrState,txt:wrTxt,saved:wrState!==S.ACTIVE,savedAt:Number(wr.savedAt)||0,updatedAt:Number(wr.updatedAt)||0};
 const dict=r.dict&&typeof r.dict==='object'?r.dict:{};
 d.dict={q:typeof dict.q==='string'?dict.q:'',sel:normInt(dict.sel,0,W.length-1,0)};
 if(r.tab&&typeof r.tab==='object'&&!Array.isArray(r.tab)){
  for(const [k,v] of Object.entries(r.tab))if(typeof k==='string'&&typeof v==='string')d.tab[k]=v;
 }
 d.gr=normInt(r.gr,0,2,0);
 if(r.data&&typeof r.data==='object'&&typeof r.data.last==='string')d.data.last=r.data.last;
 return d;
}
const st=normSess(store.get('tw.sess.v1',{}));
const sessPayload=()=>({fl:st.fl,rv:st.rv,mk:st.mk,wr:{state:st.wr.state,txt:st.wr.txt,saved:st.wr.saved,savedAt:st.wr.savedAt,updatedAt:st.wr.updatedAt},dict:st.dict,tab:st.tab,gr:st.gr,data:st.data});
const persist=()=>{try{localStorage.setItem('tw.sess.v1',JSON.stringify(sessPayload()))}catch(e){throw e}};
const safePersist=()=>{try{persist()}catch{}};
const nAns=()=>Object.keys(st.mk.ans).length;

guards.push(
 {route:'flashcards',dirty:()=>st.fl.state===S.ACTIVE,get label(){return `Phiên Flashcard chưa hoàn tất (thẻ ${st.fl.i+1}/10).`},save(){st.fl.state=S.SAVED;st.fl.savedAt=Date.now();st.fl.updatedAt=st.fl.savedAt;safePersist()}},
 {route:'review',dirty:()=>st.rv.state===S.ACTIVE,get label(){return `Phiên Ôn tập đang dừng ở từ ${st.rv.i+1}/${rvQueue}.`},save(){st.rv.state=S.SAVED;st.rv.savedAt=Date.now();st.rv.updatedAt=st.rv.savedAt;safePersist()}},
 {route:'mocktest',dirty:()=>st.mk.state===S.ACTIVE&&st.mk.ph!=='review'&&(nAns()>0||st.mk.ph==='summary'),get label(){return `Bài thi thử đang làm dở (${nAns()}/${Q.length} câu đã chọn).`},save(){st.mk.state=S.SAVED;st.mk.savedAt=Date.now();st.mk.updatedAt=st.mk.savedAt;safePersist()}},
 {route:'writing',dirty:()=>st.wr.state===S.ACTIVE&&!!st.wr.txt.trim(),get label(){return 'Bài viết có thay đổi chưa lưu.'},save(){st.wr.saved=true;st.wr.state=S.SAVED;st.wr.savedAt=Date.now();st.wr.updatedAt=st.wr.savedAt;safePersist()}}
);

export const ctx={view:null,cur:'dashboard'};
const T=(n,d)=>st.tab[n]??d;
let speakToken=0;
export function stopSpeak(){
 speakToken++;
 try{speechSynthesis?.cancel()}catch{}
 if(st.lis.play){st.lis.play=false;if(ctx.cur==='listening'&&ctx.view)redraw()}
}
const speak=(t,rate=1,{onDone,onErr}={})=>{
 const tok=++speakToken;
 if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
  onErr?.();toast({type:'error',title:'Không đọc được',msg:'Thiết bị này không hỗ trợ đọc thành tiếng.'});return false;
 }
 try{speechSynthesis.cancel()}catch{}
 const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate;
 u.onend=()=>{if(tok!==speakToken)return;onDone?.()};
 u.onerror=e=>{if(tok!==speakToken)return;onErr?.(e)};
 try{speechSynthesis.speak(u);return true}catch(e){if(tok===speakToken)onErr?.(e);toast({type:'error',title:'Không đọc được',msg:'Không thể phát giọng đọc lúc này.'});return false}
};
const head=(t,s,x='')=>`<div class="page-h"><div><h1>${esc(t)}</h1><p class="mut">${esc(s)}</p></div>${x}</div>`;
const demo=`<span class="badge">${icon('info',14)} Dữ liệu minh họa</span>`;
const chips=(n,l,c)=>`<div class="chips" role="group" aria-label="${esc(n)}">${l.map(x=>`<button class="chip" aria-pressed="${x===c}" data-act="chip" data-arg="${esc(n)}|${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
const bar=(p,l='')=>`<div class="bar" role="progressbar" aria-label="${esc(l)}" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" style="--v:${p}%"><i></i></div>`;
const empty=(t,m,b='')=>`<div class="empty card"><span class="ico">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p>${b}</div>`;
const lnk=(r,t,c='')=>`<a class="btn ${c}" href="#/${r}">${esc(t)}</a>`;
const sessMeta=s=>s.state===S.SAVED?'Đã lưu vị trí':s.state===S.PAUSED?'Đang tạm dừng':'Đang học';

/* ---------- Dashboard ---------- */
const WEEK=[['T2',20],['T3',35],['T4',25],['T5',40],['T6',18],['T7',0],['CN',0]],SK=[['lis','Nghe','Listening',72,'listening'],['read','Đọc','Reading',64,'reading'],['speak','Nói','Speaking',38,'speaking'],['write','Viết','Writing',45,'writing']];
reg('dashboard',{title:'Tổng quan học tập',render:()=>`${head('Chào Minh Anh!','Hôm nay, bạn muốn luyện kỹ năng nào?',demo)}<div class="grid dash">
<section class="card dark a7 stack" aria-label="Tiến độ TOEIC"><div class="row sp"><h3>Tiến độ luyện TOEIC</h3><span class="badge" style="background:#273d65;color:#c6d3ed">Listening &amp; Reading</span></div>
<div class="row sp"><div><span class="big">645</span> <span class="mut">/ 800 điểm mục tiêu</span></div><span class="sm mut">Bài thi thử gần nhất</span></div>${bar(81,'Tiến độ so với mục tiêu 800')}
<hr style="border:0;border-top:1px solid #384d72;width:100%"><div class="row sp sm"><b>Trình độ CEFR</b><span class="mut">B1 hiện tại → B2 mục tiêu</span></div><div class="lv" aria-label="CEFR">${['A1','A2','B1','B2','C1','C2'].map(l=>`<span class="${l==='B1'?'cur':l==='B2'?'tgt':''}" ${l==='B1'?'title="Hiện tại" aria-label="B1, hiện tại"':l==='B2'?'title="Mục tiêu" aria-label="B2, mục tiêu"':''}>${l}</span>`).join('')}</div></section>
<section class="card a5" aria-label="Mục tiêu hôm nay"><div class="row sp"><h3>Mục tiêu hôm nay</h3><span class="badge">Hôm nay</span></div><div class="row nw" style="margin-top:14px;gap:18px"><div class="ring" role="img" aria-label="18 trên 30 phút"><svg width="112" height="112" fill="none" stroke-width="8"><circle cx="56" cy="56" r="48" stroke="#e8eefa"/><circle cx="56" cy="56" r="48" stroke="#2653cb" stroke-linecap="round" stroke-dasharray="301.6" stroke-dashoffset="${(301.6*(1-18/30)).toFixed(1)}"/></svg><div><b style="font-size:1.8rem;line-height:1">18</b><div class="sm mut">/ 30 phút</div></div></div><div class="stack grow" style="gap:8px"><b>Còn 12 phút để đạt mục tiêu</b><p class="mut sm">Ôn một bộ từ vựng ngắn để hoàn thành mục tiêu hôm nay.</p>${lnk('flashcards','Tiếp tục học →','p')}</div></div></section>
<section class="card a7" aria-label="Hoạt động tuần"><div class="row sp"><div><h3>Hoạt động học trong tuần</h3><span class="sm mut">138 phút học trong tuần này</span></div><span class="badge">08 – 14 tháng 6</span></div><div class="week" role="img" aria-label="Phút học theo ngày: ${WEEK.map(w=>w[0]+' '+w[1]).join(', ')}">${WEEK.map((w,i)=>`<div class="${i===4?'today':''}"><span>${w[1]||''}</span><i style="--v:${w[1]/40*100}%"></i><span>${w[0]}</span></div>`).join('')}</div></section>
<div class="stack a5"><section class="card stack" style="gap:8px"><div class="row sp"><h3>Lộ trình học</h3><a href="#/roadmap" class="sm" style="color:var(--blue);font-weight:600">Xem lộ trình →</a></div><div class="row sp sm"><span>Chặng 2 · Từ vựng công sở</span><b>4 / 12 bài</b></div>${bar(33,'Tiến độ chặng 2')}</section>
<section class="card stack" style="gap:8px"><div class="row sp"><h3>Ôn tập từ vựng</h3><a href="#/review" class="sm" style="color:var(--blue);font-weight:600">Ôn ngay →</a></div><div class="row nw"><span class="ico">${icon('rep',16,'currentColor')}</span><div><b>24 từ đến hạn</b><div class="sm mut">Khoảng 6 phút ôn tập</div></div></div></section></div>
<section class="a12 stack" style="gap:10px"><div class="row sp"><h3 style="font-size:1.05rem">Tiến độ theo kỹ năng</h3><span class="sm mut">Tỷ lệ hoàn thành bài luyện</span></div><div class="grid g4">${SK.map(s=>`<a class="card link stack" style="gap:10px;text-decoration:none;color:inherit" href="#/${s[4]}"><div class="row sp nw"><div class="row nw"><span class="ico">${icon(s[0],17,'currentColor')}</span><div><b>${s[1]}</b><div class="sm mut">${s[2]}</div></div></div><b style="font-size:1.2rem">${s[3]}%</b></div>${bar(s[3],s[2])}</a>`).join('')}</div></section></div>`});

/* ---------- Dictionary / Word ---------- */
const filt=()=>{const q=st.dict.q.trim().toLowerCase(),t=T('Chủ đề','Tất cả');return W.map((w,i)=>[w,i]).filter(([w])=>(t==='Tất cả'||w[6]===t)&&(!q||w[0].includes(q)||w[3].toLowerCase().includes(q)))};
const results=()=>{const r=filt();return r.length?`<ul class="list" aria-label="${r.length} từ">${r.map(([w,i])=>`<li><button class="item" data-act="pick" data-arg="${i}" aria-current="${i===st.dict.sel}"><span class="grow wrap"><b>${esc(w[0])}</b> <span class="mut sm">${esc(w[1])}</span><small>${esc(w[3])}</small></span>${icon('arr',15)}</button></li>`).join('')}</ul>`:empty('Không tìm thấy từ phù hợp',`Không có kết quả cho “${st.dict.q}”. Hãy thử từ khóa khác hoặc xóa bộ lọc.`,`<button class="btn" data-act="clr">Xóa tìm kiếm</button>`)};
const wordCard=i=>{const w=W[i]||W[0];return `<article class="card stack"><div class="row sp"><div class="grow"><h2 class="wrap">${esc(w[0])}</h2><div class="mut wrap">${esc(w[1])} · ${esc(w[2])}</div></div><span class="badge">${esc(w[6])}</span></div><div><h3>Nghĩa chính</h3><p class="wrap">${esc(w[3])}</p></div><div><h3>Ví dụ TOEIC</h3><p class="wrap">${esc(w[4])}</p><p class="mut wrap">${esc(w[5])}</p></div><div class="row"><button class="btn" data-act="speak" data-arg="${esc(w[0])}">${icon('lis',17,'currentColor')} Nghe phát âm</button></div></article>`};
reg('dictionary',{title:'Từ điển TOEIC',render:()=>`${head('Từ điển TOEIC','Tra từ, xem nghĩa và ví dụ trong ngữ cảnh.',demo)}<div class="grid split"><div class="stack"><input class="field" type="search" name="q" data-in="dict" value="${esc(st.dict.q)}" aria-label="Tra từ vựng" placeholder="Tra từ vựng tiếng Anh…">${chips('Chủ đề',['Tất cả','Công sở','Tài chính','Giao tiếp','Kinh doanh','Nhân sự'],T('Chủ đề','Tất cả'))}<div id="res" aria-live="polite">${results()}</div></div><div class="pane">${wordCard(st.dict.sel)}</div></div>`});
reg('word',{title:'Chi tiết từ vựng',render:()=>`${head('Chi tiết từ vựng','Nghĩa, phát âm và ví dụ trong cùng một chỗ.',lnk('dictionary','← Về Từ điển'))}${wordCard(st.dict.sel)}`});

/* ---------- Flashcards (always 10 words) / Review (separate flow) ---------- */
reg('flashcards',{title:'Flashcards',render:()=>{const f=st.fl,w=W[f.i]||W[0];const body=f.state===S.COMPLETED?`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã xem hết 10 thẻ</h3><p class="mut">${W.map(x=>esc(x[0])).join(' · ')}</p><div class="row"><button class="btn p" data-act="fstart">Học tiếp 10 từ</button>${lnk('dictionary','Về Từ điển')}</div></div>`:f.state===S.IDLE?`<div class="card stack"><span class="badge">PHIÊN 10 TỪ</span><h3>Sẵn sàng học 10 từ mới?</h3><p class="mut">Mỗi phiên có đúng 10 từ. Bạn có thể dừng và quay lại đúng thẻ đang học.</p><div><button class="btn p" data-act="fstart">Bắt đầu phiên</button></div></div>`:`<div class="stack" style="max-width:640px;margin:auto"><div class="row sp sm"><b>Thẻ ${f.i+1} / 10</b><span class="row" style="gap:6px"><span class="badge" data-state="${esc(f.state)}">${sessMeta(f)}</span><span class="mut">${f.flip?'Mặt sau':'Mặt trước · chưa hiện nghĩa'}</span></span></div>${bar((f.i+1)*10,'Tiến độ phiên')}<button class="fc ${f.flip?'back':''}" data-act="flip" aria-label="Thẻ ${esc(w[0])}. ${f.flip?'Đang hiện nghĩa':'Nhấn để lật'}"><div class="stack wrap" style="gap:6px;align-items:center">${f.flip?`<b>${esc(w[3])}</b><span class="mut">${esc(w[4])}</span><span class="mut sm">${esc(w[5])}</span>`:`<b>${esc(w[0])}</b><span class="mut">${esc(w[1])}</span>`}</div></button><div class="row"><button class="btn" data-act="speak" data-arg="${esc(w[0])}">${icon('lis',17,'currentColor')} Nghe</button><button class="btn" data-act="flip">Lật thẻ</button><button class="btn" data-act="fpause">${f.state===S.ACTIVE?'Tạm dừng':'Tiếp tục'}</button><button class="btn p" data-act="fnext" style="margin-left:auto">${f.i<9?'Thẻ tiếp →':'Hoàn thành'}</button></div></div>`;return `${head('Flashcards','Học theo phiên đúng 10 từ · tách biệt với Ôn tập ngắt quãng.',demo)}${body}`}});
reg('review',{title:'Ôn tập ngắt quãng',render:()=>{const r=st.rv,w=W[r.i%10];const body=r.state===S.COMPLETED?`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã ôn ${rvQueue} từ</h3><p class="mut">Đây là bản mẫu, chưa ghi lịch ôn thật.</p><div><button class="btn p" data-act="rstart">Ôn lại từ đầu</button></div></div>`:r.state===S.IDLE?`<div class="card tint stack"><h3>Đến lúc ôn từ vựng</h3><p class="mut">${rvQueue} từ đang đến hạn · khoảng 6 phút.</p><div><button class="btn p" data-act="rstart">Bắt đầu phiên ôn</button></div></div>`:`<div class="card stack" style="max-width:640px"><div class="row sp sm"><b>Từ ${r.i+1} / ${rvQueue}</b><span class="badge" data-state="${esc(r.state)}">${sessMeta(r)}</span></div>${bar(Math.round((r.i+1)/rvQueue*100),'Tiến độ ôn')}<div class="wrap"><h2>${esc(w[0])}</h2><p class="mut">${esc(w[1])}</p></div>${r.rev?`<div class="card tint"><b>${esc(w[3])}</b><p class="mut sm">${esc(w[4])}</p></div><div class="row">${['Chưa nhớ','Hơi nhớ','Đã nhớ'].map(x=>`<button class="btn" data-act="rnext">${x}</button>`).join('')}<button class="btn" data-act="rpause" style="margin-left:auto">${r.state===S.ACTIVE?'Tạm dừng':'Tiếp tục'}</button></div>`:`<p class="mut">Hãy thử tự nhớ nghĩa trước khi mở đáp án.</p><div class="row"><button class="btn p" data-act="rrev">Xem đáp án</button><button class="btn" data-act="rpause">${r.state===S.ACTIVE?'Tạm dừng':'Tiếp tục'}</button></div>`}</div>`;return `${head('Ôn tập ngắt quãng','Ôn lại từ đến hạn.',demo)}${body}`}});

/* ---------- Roadmap, Grammar, Listening, Reading, Speaking, Writing ---------- */
const STG=[['Chặng 1','Nền tảng phát âm','A1',12,12],['Chặng 2','Từ vựng công sở','A2',4,12],['Chặng 3','Ngữ pháp cốt lõi','B1',0,10],['Chặng 4','Đọc & nghe Part 3–4','B2',0,14]];
reg('roadmap',{title:'Lộ trình học',render:()=>{const l=T('Cấp độ','Tất cả'),s=STG.filter(x=>l==='Tất cả'||x[2]===l);return `${head('Lộ trình học','Chọn một điểm bắt đầu phù hợp với mình.',demo)}<div class="stack">${chips('Cấp độ',['Tất cả','A1','A2','B1','B2','C1'],l)}<div class="grid g2">${s.length?s.map(x=>`<article class="card stack" style="gap:8px"><div class="row sp"><span class="badge">${x[2]}</span><span class="sm mut">${x[3]} / ${x[4]} bài</span></div><h3>${esc(x[0])} · ${esc(x[1])}</h3>${bar(Math.round(x[3]/x[4]*100),x[0])}</article>`).join(''):`<div class="span2">${empty('Chưa có chặng ở cấp độ này','Hãy chọn cấp độ khác hoặc làm đánh giá đầu vào.')}</div>`}</div><div class="card warn stack"><h3>Đánh giá đầu vào</h3><p class="mut sm">Bài đánh giá tham khảo để gợi ý điểm bắt đầu, không phải chứng chỉ CEFR.</p><div>${lnk('mocktest','Bắt đầu đánh giá')}</div></div></div>`}});
const GR=[['Thì hiện tại hoàn thành','S + have/has + V3','I have worked here since 2020.'],['Câu bị động','S + be + V3','The report was sent yesterday.'],['Mệnh đề quan hệ','N + who/which/that + V','The manager who called you is here.']];
reg('grammar',{title:'Ngữ pháp',render:()=>{const g=GR[st.gr]||GR[0];return `${head('Ngữ pháp','Tìm bài học, xem công thức và tự luyện tập.',demo)}<div class="grid split"><div class="stack">${chips('Loại',['Tất cả','Bài học','Bài tập'],T('Loại','Tất cả'))}<ul class="list">${GR.map((x,i)=>`<li><button class="item" data-act="gsel" data-arg="${i}" aria-current="${i===st.gr}"><span class="grow wrap"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span>${icon('arr',15)}</button></li>`).join('')}</ul></div><article class="card stack"><h2 class="wrap">${esc(g[0])}</h2><div><h3>Công thức</h3><p class="wrap">${esc(g[1])}</p></div><div><h3>Ví dụ</h3><p class="wrap">${esc(g[2])}</p></div><div class="row"><button class="btn" data-act="speak" data-arg="${esc(g[2])}">${icon('lis',17,'currentColor')} Nghe ví dụ</button><button class="btn p" data-act="soon">Làm bài tập</button></div></article></div>`}});
const LIS='Good morning, this is Anna from the sales department. I am calling to reschedule tomorrow meeting to Friday afternoon.';
reg('listening',{title:'Nghe hiểu',render:()=>{const sp=T('Tốc độ','1×');return `${head('Nghe hiểu','Nghe bằng giọng đọc của thiết bị (TTS) và làm câu hỏi theo Part.',demo)}<div class="stack">${chips('Part',['Part 1','Part 2','Part 3','Part 4'],T('Part','Part 3'))}<section class="card stack" aria-label="Trình phát"><h3>Hội thoại ngắn · ${esc(T('Part','Part 3'))}</h3><div class="row"><button class="btn p" data-act="play" aria-pressed="${st.lis.play}">${st.lis.play?'■ Dừng':'▶ Phát'}</button><button class="btn" data-act="play" data-arg="re">↻ Nghe lại</button></div><div><div class="sm mut" style="margin-bottom:6px">Tốc độ đọc</div>${chips('Tốc độ',['0.8×','1×','1.2×'],sp)}</div><details><summary class="btn" style="display:inline-flex">Hiện transcript</summary><p class="wrap" style="margin-top:10px">${esc(LIS)}</p></details></section></div>`}});
const LONG='https://example.com/very/long/path/that/should/never/cause/horizontal/overflow/'.repeat(3);
reg('reading',{title:'Đọc hiểu',render:()=>`${head('Đọc hiểu','Chọn bài đọc theo Part và làm câu hỏi đi kèm.',demo)}<div class="stack">${chips('Part đọc',['Part 5','Part 6','Part 7'],T('Part đọc','Part 7'))}<article class="card prose wrap"><h3>Email: Thay đổi lịch họp</h3><p>Dear Team, we need to reschedule the quarterly review meeting. The new schedule will be confirmed by the end of this week, and the agenda will be shared before the deadline.</p><p>Please keep your invoices and receipts for the finance department. For the full policy, visit ${esc(LONG)}</p><p>Please confirm your attendance as soon as possible. Our colleague in HR will contact candidates for the open vacancy next week.</p><div class="chips" aria-label="Từ khóa">${[2,0,3].map(i=>`<button class="chip" data-act="goword" data-arg="${i}">${esc(W[i][0])}</button>`).join('')}</div></article><p class="sm mut">Đáp án và giải thích chỉ mở sau khi hoàn tất lượt và xác nhận.</p></div>`});
reg('speaking',{title:'Nói',render:()=>`${head('Luyện Nói Part 2','Mô tả tranh và trả lời câu hỏi TOEIC.',demo)}<div class="grid g2"><article class="card stack"><h3>Gợi ý</h3><p class="wrap">“In this picture, I can see two people in an office. On the left, a man is…”</p><div class="row"><button class="btn" data-act="speak" data-arg="In this picture, I can see two people in an office.">${icon('lis',17,'currentColor')} Nghe câu mẫu</button></div></article><article class="card stack"><h3>Ghi âm</h3><p class="mut sm">Ghi âm chưa khả dụng trong bản mẫu này.</p><div><button class="btn" disabled>● Bắt đầu ghi âm</button></div></article></div>`});
reg('writing',{title:'Viết',render:()=>`${head('Viết câu và email ngắn','Viết 2–3 câu về lịch làm việc của bạn.',demo)}<div class="card stack"><label for="wr" class="mut">Bài viết của bạn</label><textarea id="wr" class="field" data-in="wr" placeholder="Viết bằng tiếng Anh…">${esc(st.wr.txt)}</textarea><div class="row sp"><span class="sm mut" id="wc" aria-live="polite">${st.wr.txt.trim()?st.wr.txt.trim().split(/\s+/).length:0} từ</span><div class="row"><button class="btn d" data-act="wclr">Xóa</button><button class="btn p" data-act="wsave">Lưu nháp</button></div></div></div>`});

/* ---------- Mock test: answer → summary → explicit confirmation → reveal ---------- */
reg('mocktest',{title:'Thi thử TOEIC',render:()=>{const m=st.mk,c=Q[m.cur]||Q[0],rev=m.ph==='review',good=Q.filter((q,i)=>m.ans[i]===q[2]).length;
 if(m.ph==='summary')return `${head('Tóm tắt bài làm','Chưa mở đáp án và giải thích.',demo)}<div class="card stack"><div class="row sp"><h3>Đã trả lời ${nAns()} / ${Q.length} câu</h3>${m.state===S.SAVED||m.state===S.PAUSED?`<span class="badge" data-state="${esc(m.state)}">${sessMeta(m)}</span>`:''}</div><p class="mut">${Q.length-nAns()?`Còn ${Q.length-nAns()} câu chưa làm sẽ tính là chưa đúng.`:'Bạn đã trả lời tất cả các câu.'}</p><p class="sm mut">Sau khi xác nhận, bạn không thể sửa câu trả lời.</p><div class="row"><button class="btn" data-act="mback">← Quay lại làm bài</button><button class="btn p" data-act="mconfirm">Xác nhận &amp; xem đáp án</button></div></div>`;
 const qs=Q.map((q,i)=>`<button class="chip ${i in m.ans?'done':''}" data-act="goq" data-arg="${i}" aria-pressed="${i===m.cur}" aria-label="Câu ${i+1}${i in m.ans?', đã trả lời':''}">${i+1}</button>`).join('');
 return `${head(rev?'Đáp án và giải thích':'Thi thử TOEIC',rev?`Đúng ${good}/${Q.length} · tỷ lệ đúng không phải điểm TOEIC quy đổi.`:'Bài luyện mẫu · đáp án chỉ hiện sau khi bạn xác nhận.',demo)}<div class="grid split"><section class="card q"><div class="row sp sm"><span>Câu ${m.cur+1} / ${Q.length}</span>${m.state!==S.IDLE&&m.state!==S.COMPLETED?`<span class="badge" data-state="${esc(m.state)}">${sessMeta(m)}</span>`:''}</div><h3 class="wrap">${esc(c[0])}</h3>${c[1].map((o,i)=>`<button class="opt ${rev?(i===c[2]?'ok':i===m.ans[m.cur]?'bad':''):''}" data-act="ans" data-arg="${i}" aria-pressed="${m.ans[m.cur]===i}" ${rev?'disabled':''}><b>${'ABCD'[i]}</b><span class="wrap">${esc(o)}${rev&&i===c[2]?' ✓ Đáp án đúng':''}</span></button>`).join('')}${rev?`<div class="card tint sm">${esc(c[3])}</div>`:''}<div class="row"><button class="btn" data-act="mprev" ${m.cur?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${m.cur<Q.length-1?'':'disabled'}>Sau →</button>${!rev&&m.state!==S.IDLE?`<button class="btn" data-act="mpause" style="margin-left:auto">${m.state===S.ACTIVE?'Tạm dừng':'Tiếp tục'}</button>`:''}</div></section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qs}</div>${rev?`<button class="btn" data-act="mreset">Làm lại bài mẫu</button>`:`<button class="btn p" data-act="msubmit">Nộp bài</button>`}</section></div>`}});

/* ---------- Buddy, Settings, Data ---------- */
reg('buddy',{title:'Robot Buddy',render:()=>`${head('Robot Buddy','Bạn đồng hành học tập · trả lời theo kịch bản có sẵn.')}<div class="grid g2"><article class="card stack"><div class="row nw"><span class="ico" style="width:52px;height:52px">${icon('user',22,'currentColor')}</span><div><h3>Trạng thái: ${prefs.buddy?'Đang bật':'Đã tắt'}</h3><p class="mut sm">Robot Buddy không phải chatbot AI trực tuyến và không gửi dữ liệu ra ngoài.</p></div></div><div class="row"><button class="btn p" data-act="openbuddy" ${prefs.buddy?'':'disabled'}>Mở trò chuyện</button><button class="btn" data-act="sw" data-arg="buddy">${prefs.buddy?'Tắt Buddy':'Bật Buddy'}</button></div></article><article class="card stack"><h3>Gợi ý nhanh</h3><p class="mut sm">Hãy hỏi về từ vựng, flashcard, ôn tập, thi thử, nghe hoặc cài đặt.</p></article></div>`});
const sw=(k,t,d)=>`<div class="set"><div><b id="s-${k}">${t}</b><div class="sm mut">${d}</div></div><button class="sw" role="switch" aria-checked="${!!prefs[k]}" aria-labelledby="s-${k}" data-act="sw" data-arg="${k}"><i></i></button></div>`;
reg('settings',{title:'Cài đặt',render:()=>`${head('Cài đặt','Điều chỉnh cách học trên thiết bị. Lưu cục bộ.')}<div class="grid g2"><section class="card"><h3>Hiển thị &amp; Buddy</h3><div class="set"><div><b>Cỡ chữ</b><div class="sm mut">Bố cục tự điều chỉnh.</div></div></div>${chips('Cỡ chữ',['100%','112.5%','125%'],prefs.size+'%')}${sw('buddy','Robot Buddy','Hiện nút Buddy trên mọi màn hình.')}${sw('anim','Hiệu ứng chuyển động','Tắt để giảm chuyển động và hoạt ảnh Buddy.')}${sw('remind','Nhắc học','Chỉ là lựa chọn mẫu, chưa gửi nhắc thật.')}</section><section class="card stack"><h3>Thử thông báo</h3><p class="mut sm">Xem từng loại toast.</p><div class="chips">${['success','info','warning','error','offline','reminder','session'].map(t=>`<button class="chip" data-act="toast" data-arg="${t}">${t}</button>`).join('')}</div></section></div>`});
reg('data',{title:'Quản lý dữ liệu',render:()=>`${head('Quản lý dữ liệu','Sao lưu và khôi phục thiết lập của bản mẫu.')}<div class="grid g2"><section class="card stack"><h3>Sao lưu &amp; khôi phục</h3><p class="mut sm" role="status" id="dstat">${st.data.last?'Lần sao lưu gần nhất: '+esc(st.data.last):'Chưa có bản sao lưu trong phiên này.'}</p><div class="row"><button class="btn p" data-act="export">Xuất JSON</button><button class="btn" data-act="import" id="impb">Khôi phục từ tệp</button></div><input type="file" id="imp" accept=".json,application/json" hidden></section><section class="card stack"><h3>Phạm vi dữ liệu</h3><p class="mut sm">Bản này chỉ sao lưu cài đặt và vị trí phiên học mẫu. Tiến độ thật (IndexedDB) và từ vựng cá nhân chưa được kết nối.</p></section><div class="span2">${empty('Chưa có từ vựng cá nhân','Từ bạn thêm sẽ hiển thị tại đây sau khi kết nối kho dữ liệu cá nhân.')}</div></div>`});

/* ---------- Actions ---------- */
const touchMk=()=>{if(st.mk.ph!=='review')st.mk.state=S.ACTIVE;st.mk.startedAt=st.mk.startedAt||Date.now();st.mk.updatedAt=Date.now()};
const A={
 chip(a){const [n,v]=a.split('|');if(n==='Cỡ chữ'){prefs.size=parseFloat(v);save();applyPrefs()}else{st.tab[n]=v;safePersist()}if(n==='Tốc độ'){if(st.lis.play)stopSpeak();toast({type:'info',msg:'Tốc độ đọc '+v})}redraw()},
 pick(a){st.dict.sel=+a;safePersist();matchMedia('(min-width:768px)').matches?redraw():go('word')},clr(){st.dict.q='';safePersist();redraw()},speak(a){speak(a)},goword(a){st.dict.sel=+a;safePersist();go('word')},gsel(a){st.gr=+a;safePersist();redraw()},soon(){toast({type:'info',msg:'Bài tập mẫu chưa có trong bản này.'})},
 fstart(){const now=Date.now();st.fl={state:S.ACTIVE,i:0,flip:false,run:true,done:false,startedAt:now,savedAt:0,updatedAt:now};safePersist();setState('session');redraw()},
 flip(){if(st.fl.state===S.PAUSED||st.fl.state===S.SAVED)st.fl.state=S.ACTIVE;st.fl.flip=!st.fl.flip;st.fl.updatedAt=Date.now();safePersist();redraw()},
 fpause(){const f=st.fl;if(f.state===S.ACTIVE){f.state=S.PAUSED;f.savedAt=Date.now();toast({type:'session',title:'Đã tạm dừng',msg:`Thẻ ${f.i+1}/10 đã được lưu vị trí.`})}else if(f.state===S.PAUSED||f.state===S.SAVED){f.state=S.ACTIVE}f.updatedAt=Date.now();safePersist();redraw()},
 fnext(){const f=st.fl;f.state=S.ACTIVE;if(f.i<9){f.i++;f.flip=false}else{f.state=S.COMPLETED;f.run=false;f.done=true;setState('done');setTimeout(()=>setState('idle'),4000);toast({type:'success',title:'Hoàn thành phiên',msg:'Bạn đã xem 10 thẻ.'})}f.updatedAt=Date.now();safePersist();redraw()},
 rstart(a){const now=Date.now();st.rv=(a==='resume'||st.rv.state===S.PAUSED||st.rv.state===S.SAVED)?{...st.rv,state:S.ACTIVE,run:true,done:false,updatedAt:now}:{state:S.ACTIVE,i:0,rev:false,run:true,done:false,startedAt:now,savedAt:0,updatedAt:now};safePersist();setState('session');redraw()},
 rrev(){if(st.rv.state===S.PAUSED||st.rv.state===S.SAVED)st.rv.state=S.ACTIVE;st.rv.rev=true;st.rv.updatedAt=Date.now();safePersist();redraw()},
 rpause(){const r=st.rv;if(r.state===S.ACTIVE){r.state=S.PAUSED;r.savedAt=Date.now();toast({type:'session',title:'Đã tạm dừng',msg:`Từ ${r.i+1}/${rvQueue} đã được lưu.`})}else if(r.state===S.PAUSED||r.state===S.SAVED){r.state=S.ACTIVE}r.updatedAt=Date.now();safePersist();redraw()},
 rnext(){const r=st.rv;r.state=S.ACTIVE;r.rev=false;if(r.i<rvQueue-1)r.i++;else{r.state=S.COMPLETED;r.run=false;r.done=true;setState('done');setTimeout(()=>setState('idle'),4000);toast({type:'success',title:'Hoàn thành phiên ôn'})}r.updatedAt=Date.now();safePersist();redraw()},
 play(a){
  if(st.lis.play&&!a){stopSpeak();return}
  const ok=speak(LIS,parseFloat(T('Tốc độ','1×')),{
   onDone:()=>{st.lis.play=false;if(ctx.cur==='listening')redraw()},
   onErr:()=>{st.lis.play=false;if(ctx.cur==='listening')redraw()}
  });
  st.lis.play=!!ok;redraw()
 },
 wclr(){if(!st.wr.txt)return;modal({title:'Xóa bài viết?',html:'<p>Nội dung hiện tại sẽ bị xóa và không thể khôi phục.</p>',actions:[{t:'Giữ lại',v:'no'},{t:'Xóa',v:'ok',k:'d'}]}).then(v=>{if(v==='ok'){st.wr={state:S.IDLE,txt:'',saved:true,savedAt:0,updatedAt:Date.now()};safePersist();redraw();toast({type:'success',msg:'Đã xóa bài viết.'})}})},
 wsave(){st.wr.saved=true;st.wr.state=st.wr.txt.trim()?S.SAVED:S.IDLE;st.wr.savedAt=Date.now();st.wr.updatedAt=st.wr.savedAt;safePersist();toast({type:'success',title:'Đã lưu nháp'})},
 ans(a){touchMk();st.mk.ans[st.mk.cur]=+a;safePersist();redraw()},goq(a){touchMk();st.mk.cur=+a;safePersist();redraw()},mprev(){touchMk();st.mk.cur=Math.max(0,st.mk.cur-1);safePersist();redraw()},mnext(){touchMk();st.mk.cur=Math.min(Q.length-1,st.mk.cur+1);safePersist();redraw()},msubmit(){touchMk();st.mk.ph='summary';safePersist();redraw()},mback(){touchMk();st.mk.ph='answer';safePersist();redraw()},
 mpause(){const m=st.mk;if(m.state===S.ACTIVE){m.state=S.PAUSED;m.savedAt=Date.now();toast({type:'session',title:'Đã tạm dừng',msg:`Bài thi thử đã lưu ở câu ${m.cur+1}/${Q.length}.`})}else if(m.state===S.PAUSED||m.state===S.SAVED){m.state=S.ACTIVE}m.updatedAt=Date.now();safePersist();redraw()},
 async mconfirm(){if(await modal({title:'Mở đáp án?',html:'<p>Sau khi xác nhận, bạn không thể sửa câu trả lời.</p>',actions:[{t:'Quay lại',v:'no'},{t:'Xác nhận',v:'ok',k:'p'}]})==='ok'){st.mk.ph='review';st.mk.cur=0;st.mk.state=S.COMPLETED;st.mk.updatedAt=Date.now();safePersist();redraw()}},
 mreset(){st.mk={state:S.IDLE,cur:0,ans:{},ph:'answer',startedAt:0,savedAt:0,updatedAt:0};safePersist();redraw()},openbuddy(){openBuddy()},
 sw(k){prefs[k]=!prefs[k];if(k==='buddy'&&!prefs.buddy)toast({type:'info',title:'Đã tắt Robot Buddy',msg:'Bạn có thể bật lại bất cứ lúc nào.',action:'Bật lại',onAction:()=>{prefs.buddy=true;save();syncBuddy();redraw()}});save();applyPrefs();syncBuddy();redraw()},
 toast(t){const m={success:'Đã lưu thay đổi.',info:'Đây là thông báo thông tin.',warning:'Phiên học chưa hoàn tất.',error:'Không thể hoàn tất thao tác. Dữ liệu của bạn vẫn được giữ nguyên.',offline:'Một số tính năng cần mạng; học trên thiết bị vẫn dùng được.',reminder:'Đến giờ ôn 24 từ (mẫu).',session:'Phiên Flashcard đang tạm dừng ở thẻ 3.'};toast({type:t,msg:m[t],action:t==='session'||t==='reminder'?'Tiếp tục':undefined,onAction:()=>go('flashcards')})},
 export(){
  const cleanPrefs={buddy:!!prefs.buddy,anim:!!prefs.anim,remind:!!prefs.remind,size:SIZES.includes(prefs.size)?prefs.size:100,col:!!prefs.col,mini:!!prefs.mini};
  const payload={app:BACKUP_APP,v:BACKUP_VER,version:BACKUP_VER,exportedAt:new Date().toISOString(),prefs:cleanPrefs,sessions:sessPayload()};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='toeic-workspace-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  st.data.last=new Date().toLocaleString('vi-VN');safePersist();toast({type:'success',title:'Đã xuất bản sao lưu'});redraw();
 },
 import(){ctx.view.querySelector('#imp').click()}
};

function validateBackup(j){
 if(!j||typeof j!=='object'||Array.isArray(j))throw new Error('bad-root');
 if(j.app!==BACKUP_APP)throw new Error('bad-app');
 const ver=j.version??j.v;
 if(ver!==BACKUP_VER)throw new Error('bad-version');
 if(!j.prefs||typeof j.prefs!=='object'||Array.isArray(j.prefs))throw new Error('bad-prefs');
 for(const k of PREF_KEYS)if(k in j.prefs&&typeof j.prefs[k]!=='boolean')throw new Error('bad-pref-type');
 if(!SIZES.includes(j.prefs.size))throw new Error('bad-size');
 if(!j.sessions||typeof j.sessions!=='object'||Array.isArray(j.sessions))throw new Error('bad-sessions');
 const s=j.sessions;
 if(s.fl!==undefined){
  if(!s.fl||typeof s.fl!=='object'||Array.isArray(s.fl))throw new Error('bad-fl');
  if(!Number.isInteger(s.fl.i)||s.fl.i<0||s.fl.i>9||typeof s.fl.flip!=='boolean')throw new Error('bad-fl-fields');
  if('state' in s.fl&&!STATES.has(s.fl.state))throw new Error('bad-fl-state');
 }
 if(s.rv!==undefined){
  if(!s.rv||typeof s.rv!=='object'||Array.isArray(s.rv))throw new Error('bad-rv');
  if(!Number.isInteger(s.rv.i)||s.rv.i<0||s.rv.i>=rvQueue||typeof s.rv.rev!=='boolean')throw new Error('bad-rv-fields');
  if('state' in s.rv&&!STATES.has(s.rv.state))throw new Error('bad-rv-state');
 }
 if(s.mk!==undefined){
  if(!s.mk||typeof s.mk!=='object'||Array.isArray(s.mk))throw new Error('bad-mk');
  if(!Number.isInteger(s.mk.cur)||s.mk.cur<0||s.mk.cur>=Q.length||!['answer','summary','review'].includes(s.mk.ph))throw new Error('bad-mk-fields');
  if(!s.mk.ans||typeof s.mk.ans!=='object'||Array.isArray(s.mk.ans))throw new Error('bad-mk-ans');
  for(const [k,v] of Object.entries(s.mk.ans)){const ki=Number(k);if(!Number.isInteger(ki)||ki<0||ki>=Q.length||!Number.isInteger(v)||v<0||v>3)throw new Error('bad-mk-ans-item')}
  if('state' in s.mk&&!STATES.has(s.mk.state))throw new Error('bad-mk-state');
 }
 if(s.wr!==undefined){
  if(!s.wr||typeof s.wr!=='object'||Array.isArray(s.wr)||typeof s.wr.txt!=='string')throw new Error('bad-wr');
 }
 if(s.dict!==undefined){
  if(!s.dict||typeof s.dict!=='object'||typeof s.dict.q!=='string'||!Number.isInteger(s.dict.sel)||s.dict.sel<0||s.dict.sel>=W.length)throw new Error('bad-dict');
 }
 return{
  prefs:{buddy:j.prefs.buddy??prefs.buddy,anim:j.prefs.anim??prefs.anim,remind:j.prefs.remind??prefs.remind,col:j.prefs.col??prefs.col,mini:j.prefs.mini??prefs.mini,size:j.prefs.size},
  sessions:normSess(s)
 };
}

async function doImport(f){
 const b=ctx.view.querySelector('#impb');b?.classList.add('busy');
 const prevPrefs={...prefs},prevSt=JSON.parse(JSON.stringify(st));
 let rawPrefs=null,rawSess=null;
 try{rawPrefs=localStorage.getItem('tw.prefs.v1');rawSess=localStorage.getItem('tw.sess.v1')}catch{}
 try{
  if(!f||f.size===0||f.size>MAX_IMPORT_BYTES)throw new Error('bad-file');
  const txt=await f.text(),parsed=validateBackup(JSON.parse(txt));
  const nextPrefs=parsed.prefs,nextSt=parsed.sessions;
  nextSt.data.last='Khôi phục lúc '+new Date().toLocaleString('vi-VN');
  localStorage.setItem('tw.prefs.v1',JSON.stringify(nextPrefs));
  localStorage.setItem('tw.sess.v1',JSON.stringify({fl:nextSt.fl,rv:nextSt.rv,mk:nextSt.mk,wr:{state:nextSt.wr.state,txt:nextSt.wr.txt,saved:nextSt.wr.saved,savedAt:nextSt.wr.savedAt,updatedAt:nextSt.wr.updatedAt},dict:nextSt.dict,tab:nextSt.tab,gr:nextSt.gr,data:nextSt.data}));
  Object.assign(prefs,nextPrefs);
  Object.assign(st,nextSt);
  applyPrefs();syncBuddy();redraw();
  toast({type:'success',title:'Đã khôi phục sao lưu',msg:'Cài đặt và vị trí phiên học đã được khôi phục an toàn.'});
 }catch{
  Object.assign(prefs,prevPrefs);
  Object.assign(st,prevSt);
  try{
   if(rawPrefs===null)localStorage.removeItem('tw.prefs.v1');else localStorage.setItem('tw.prefs.v1',rawPrefs);
   if(rawSess===null)localStorage.removeItem('tw.sess.v1');else localStorage.setItem('tw.sess.v1',rawSess);
  }catch{}
  applyPrefs();syncBuddy();
  toast({type:'error',title:'Tệp không hợp lệ',msg:'Hãy chọn tệp JSON hợp lệ do ứng dụng này xuất ra. Dữ liệu hiện tại không bị thay đổi.',action:'Chọn lại',onAction:()=>ctx.view.querySelector('#imp')?.click()});
 }finally{b?.classList.remove('busy')}
}
export function redraw(){const v=ctx.view,a=document.activeElement,k=a&&v.contains(a)?[a.dataset.act,a.dataset.arg,a.name]:null;v.innerHTML=routes[ctx.cur].render();if(k)[...v.querySelectorAll('[data-act],[name]')].find(x=>x.dataset.act===k[0]&&x.dataset.arg===k[1]&&x.name===k[2])?.focus({preventScroll:true})}
export function draw(fresh){const v=ctx.view;v.innerHTML=routes[ctx.cur].render();if(fresh){v.classList.remove('enter');v.classList.add('pre');void v.offsetWidth;v.classList.add('enter');requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('pre')))}}
export function bind(v){ctx.view=v;v.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)A[b.dataset.act]?.(b.dataset.arg,b)});
 v.addEventListener('input',e=>{const t=e.target;if(t.dataset.in==='dict'){st.dict.q=t.value;safePersist();v.querySelector('#res').innerHTML=results()}if(t.dataset.in==='wr'){st.wr.txt=t.value;st.wr.saved=false;st.wr.state=t.value.trim()?S.ACTIVE:S.IDLE;st.wr.updatedAt=Date.now();v.querySelector('#wc').textContent=(t.value.trim()?t.value.trim().split(/\s+/).length:0)+' từ'}});
 v.addEventListener('change',e=>{if(e.target.id==='imp'&&e.target.files[0]){doImport(e.target.files[0]);e.target.value=''}})}
