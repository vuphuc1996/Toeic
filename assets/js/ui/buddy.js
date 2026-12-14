import {mascot} from './mascot.js';
import {esc,prefs,save} from './util.js';
import {robotLibrary,speakingBank} from '../data/loader.js';
import {dueList} from '../data/progress.js';
import {buildAiPrompt,openGoogleAiHandoff} from '../modules/shared.js';
import {ctx} from '../modules/screens.js';

let fab,chat,conv,bubble,rLib=null,mockFocus=false,lastQ='',bubbleTimer=null;
const greetName=()=>prefs.learnerName&&prefs.learnerName!=='Người học'?prefs.learnerName:'bạn';
const isReduced=()=>document.documentElement.dataset.anim==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches;

export function setState(s='happy'){
  if(!fab)return;
  fab.dataset.state=s;
  fab.innerHTML=mascot(68,s);
  const ico=chat?.querySelector('header .ico');
  if(ico)ico.innerHTML=mascot(30,s);
}
const add=(h,me)=>{const m=document.createElement('div');m.className='msg'+(me?' me':'');m.innerHTML=h;conv.append(m);conv.scrollTop=conv.scrollHeight;return m};

export function setBuddyFocus(routeId){mockFocus=routeId==='mocktest';syncBuddy()}
export function syncBuddy(){
  if(!fab)return;
  if(!prefs.buddy){
    chat.hidden=true;fab.hidden=true;if(bubble)bubble.hidden=true;
    document.documentElement.classList.remove('chat-open');return;
  }
  fab.hidden=!chat.hidden;
  if(bubble&&!chat.hidden)bubble.hidden=true;
  fab.classList.toggle('mini',prefs.mini||mockFocus);
  fab.classList.toggle('focus-dim',mockFocus);
  document.documentElement.classList.toggle('chat-open',!chat.hidden);
}
export function openBuddy(){
  if(!prefs.buddy)return;
  if(bubble)bubble.hidden=true;
  chat.hidden=false;fab.hidden=true;prefs.mini=false;save();
  setState('listening');
  document.documentElement.classList.add('chat-open');
  chat.querySelector('[data-a=close]').focus();
}
function shut(focus=true,mini=false){
  chat.hidden=true;prefs.mini=mini;save();
  fab.hidden=!prefs.buddy;
  fab.classList.toggle('mini',prefs.mini||mockFocus);
  fab.classList.toggle('focus-dim',mockFocus);
  setState('happy');
  document.documentElement.classList.remove('chat-open');
  focus&&fab.focus();
}
export function showBuddyTip(title,body,ctaLabel='',ctaQuery='',mood='curious'){
  if(!prefs.buddy||!bubble||!chat.hidden||mockFocus)return;
  setState(mood);
  bubble.innerHTML=`<div class="buddy-bubble-h"><span class="buddy-dot"></span><b class="grow sm">${esc(title)}</b><button class="btn ic sm" style="min-width:32px;min-height:32px" data-b="dismiss" aria-label="Bỏ qua lời nhắn">✕</button></div><p class="sm mut wrap">${esc(body)}</p>${ctaLabel?`<div class="row"><button class="btn sm" data-b="cta" data-q="${esc(ctaQuery||ctaLabel)}">${esc(ctaLabel)} →</button></div>`:''}`;
  bubble.hidden=false;
  clearTimeout(bubbleTimer);
  bubbleTimer=setTimeout(()=>{if(bubble)bubble.hidden=true},10000);
}
export function buddyGreetProfile(name){
  const who=name&&name!=='Người học'?name:'bạn';
  showBuddyTip(`Chào ${who}! Mình là Buddy.`,'Rất vui được đồng hành cùng bạn luyện TOEIC hôm nay!','Lên kế hoạch 10 phút','Lên kế hoạch 10 phút','excited');
  const first=conv?.querySelector('.msg:first-of-type b');
  if(first)first.textContent=`Chào ${who}! Mình là Buddy.`;
}

async function resolveCompanionReply(t){
  const low=t.toLowerCase();
  if(/bạn là ai|ai (tạo|làm ra|phát triển)|tác giả|who (are you|made)/i.test(t)){
    return {mood:'proud',html:'Mình là Robot Buddy của TOEIC Dictionary &amp; Workspace, do <b>Vũ Nguyễn Hoàng Phúc</b> phát triển.'};
  }
  const s=ctx.stats||{due:0,todayMinutes:0,learned:0,mastered:0};
  const dueIds=dueList(ctx.progress||{words:{}});
  if(/luyện nói|part 2|speaking|nói/i.test(low)){
    let sample='In this picture, I can see two people in an office. On the left, a man is pointing at the screen.';
    try{const sb=await speakingBank();if(sb?.[0]?.prompt)sample=sb[0].prompt}catch{}
    return {mood:'excited',html:`<b>ROBOT BUDDY</b><br>Bắt đầu với câu tổng quan: <i>“${esc(sample.slice(0,140))}”</i><br><br>Thử nói hai câu trong 30 giây — ưu tiên rõ ý hơn là dùng từ khó.<div class="row" style="margin-top:8px"><a class="btn sm" href="#/speaking" data-a="link">Mở Luyện Nói</a><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/kế hoạch|plan|10 phút|hôm nay học gì|lộ trình/i.test(low)){
    const minsLeft=Math.max(0,20-(s.todayMinutes||0));
    const step1=dueIds.length?`2 phút ôn <b>${Math.min(10,dueIds.length)} từ đến hạn</b>`:'2 phút lướt <b>10 thẻ Flashcards</b>';
    return {mood:'determined',html:`<b>ROBOT BUDDY</b><br>Chào ${esc(greetName())}! Gợi ý 10 phút cho bạn:<br>• ${step1}<br>• 5 phút làm <b>1 bài Nghe/Đọc ngắn</b><br>• 3 phút xem lại giải thích các câu dễ nhầm${minsLeft?`<br><span class="sm mut">Mục tiêu hôm nay còn ${minsLeft} phút nữa!</span>`:`<br><span class="sm" style="color:var(--ok)">Bạn đã đạt mục tiêu 20 phút hôm nay!</span>`}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/ôn từ|từ vựng|vocab|flash/i.test(low)){
    const hasDue=dueIds.length>0;
    return {mood:'curious',html:`<b>ROBOT BUDDY</b><br>${hasDue?`Bạn đang có <b>${dueIds.length} từ đến hạn ôn</b>. Hãy thử đặt 1 câu công sở với từ đầu tiên bạn gặp trong Ôn tập nhé!`:`Bạn đã học <b>${s.learned||0}</b> từ (${s.mastered||0} từ thành thạo). Thử lấy từ “<b>schedule</b>” (lịch trình): <i>“We need to update the meeting schedule.”</i>`}<div class="row" style="margin-top:8px"><a class="btn sm" href="#/${hasDue?'review':'flashcards'}" data-a="link">${hasDue?'Mở Ôn tập':'Học 10 thẻ mới'}</a><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/thi thử|mock|điểm|sai|buồn|nản|khó/i.test(low)){
    const last=ctx.progress?.mockHistory?.[0];
    const mood=/buồn|nản|khó|sai/i.test(low)?'empathetic':'determined';
    const msg=last?`Lần thi gần nhất bạn đạt <b>${last.good}/${last.total}</b>. `:'';
    return {mood,html:`<b>ROBOT BUDDY</b><br>${msg}Nếu thấy hơi khó, mình chia nhỏ từng bước nhé: làm 20 câu Part 5 trước rồi xem kỹ bảng đồ câu xanh/đỏ và giải thích.<div class="row" style="margin-top:8px"><a class="btn sm" href="#/mocktest" data-a="link">Mở Thi thử</a><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  const faqHit=(rLib?.faq||[]).find(f=>(f.keywords||[]).some(kw=>low.includes(String(kw).toLowerCase())));
  if(faqHit){
    return {mood:'proud',html:`${esc(faqHit.answer)}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  return {mood:'curious',html:`Mình chưa có kịch bản sâu cho câu này, nhưng bạn có thể hỏi về <b>kế hoạch 10 phút</b>, <b>luyện nói</b>, <b>ôn từ vựng</b>, <b>thi thử</b> — hoặc mở Google AI:<div class="row" style="margin-top:8px"><button class="btn sm" data-a="ai_handoff">✨ Hỏi Google AI</button><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
}

export function initBuddy(){
  fab=document.createElement('button');fab.className='fab';fab.dataset.state='happy';fab.setAttribute('aria-label','Mở Robot Buddy');fab.setAttribute('aria-haspopup','dialog');
  fab.innerHTML=mascot(68,'happy');
  bubble=document.createElement('div');bubble.className='buddy-bubble';bubble.hidden=true;bubble.setAttribute('role','status');
  chat=document.createElement('section');chat.className='chat';chat.hidden=true;chat.setAttribute('role','dialog');chat.setAttribute('aria-label','Robot Buddy');
  chat.innerHTML=`<header><span class="ico">${mascot(30,'happy')}</span><div class="grow"><b>Robot Buddy</b><div class="sm mut">Bạn đồng hành luyện TOEIC</div></div><button class="btn ic" data-a="min" aria-label="Thu nhỏ Robot Buddy">–</button><button class="btn ic" data-a="close" aria-label="Đóng trò chuyện">✕</button></header><div class="conv" role="log" aria-live="polite"></div><form><input class="field" name="q" autocomplete="off" aria-label="Nhập tin nhắn" placeholder="Nhập tin nhắn…" enterkeyhint="send"><button class="btn p" aria-label="Gửi tin nhắn">➤</button></form>`;
  document.body.append(fab,bubble,chat);conv=chat.querySelector('.conv');

  const quickButtons=[
    {label:'Luyện Nói Part 2',q:'Luyện Nói Part 2'},
    {label:'Lên kế hoạch 10 phút',q:'Lên kế hoạch 10 phút'},
    {label:'Ôn từ vựng hôm nay',q:'Ôn từ vựng hôm nay'}
  ];
  const renderHome=()=>{
    conv.innerHTML=`<div class="sm mut" style="text-align:center;font-weight:700;font-size:.7rem;letter-spacing:.06em">HÔM NAY</div>`;
    add(`<b>Chào ${esc(greetName())}! Mình là Buddy.</b><p class="sm" style="margin-top:4px">Bạn muốn luyện Nói Part 2, ôn từ vựng hay lên lịch cho một buổi học ngắn?</p><div class="sm mut" style="margin-top:10px;font-weight:700;font-size:.7rem;letter-spacing:.06em">BẮT ĐẦU NHANH</div><div class="buddy-quick">${quickButtons.map(x=>`<button type="button" class="buddy-qbtn" data-q="${esc(x.q)}"><span>${esc(x.label)}</span><span>→</span></button>`).join('')}</div>`);
  };
  renderHome();
  robotLibrary().then(lib=>{rLib=lib}).catch(()=>{});

  const ask=async t=>{
    lastQ=t;
    add(esc(t),true);
    setState('thinking');
    const botMsg=add(isReduced()?'...':'<span class="thinking-dots" role="status" aria-label="Đang suy nghĩ"><i></i><i></i><i></i></span>');
    const res=await resolveCompanionReply(t);
    if(isReduced()){
      botMsg.innerHTML=res.html;setState(res.mood);
      setTimeout(()=>fab.dataset.state===res.mood&&setState('happy'),1200);
      return;
    }
    setTimeout(()=>{
      setState(res.mood);
      botMsg.innerHTML=res.html;
      conv.scrollTop=conv.scrollHeight;
      setTimeout(()=>fab.dataset.state===res.mood&&setState('happy'),1400);
    },280);
  };

  fab.onclick=openBuddy;
  bubble.addEventListener('click',e=>{
    const b=e.target.closest('[data-b]');if(!b)return;
    if(b.dataset.b==='dismiss'){bubble.hidden=true;setState('happy')}
    else if(b.dataset.b==='cta'){openBuddy();ask(b.dataset.q)}
  });
  chat.addEventListener('click',e=>{
    const b=e.target.closest('[data-a],[data-q]');
    if(!b)return;
    if(b.dataset.q)return ask(b.dataset.q);
    const a=b.dataset.a;
    if(a==='close')shut();
    else if(a==='min')shut(true,true);
    else if(a==='link')shut(false);
    else if(a==='topics')renderHome();
    else if(a==='ai_handoff')openGoogleAiHandoff(lastQ?`Tôi đang học TOEIC và muốn hỏi: ${lastQ}`:buildAiPrompt('general'));
  });
  chat.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();shut()}});
  chat.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.q,t=i.value.trim();if(t){ask(t);i.value=''}};
  syncBuddy();
  setTimeout(()=>{
    const due=(ctx.stats?.due)||0;
    if(due>0)showBuddyTip(`Chào ${greetName()}!`,`Bạn có ${due} từ đến hạn ôn tập hôm nay. Làm nhanh 1 lượt nhé!`,'Ôn từ vựng hôm nay','Ôn từ vựng hôm nay','happy');
    else showBuddyTip(`Chào ${greetName()}!`,`Mình là Buddy — sẵn sàng đồng hành cùng bạn trong phiên học này.`,'Lên kế hoạch 10 phút','Lên kế hoạch 10 phút','happy');
  },1800);
}
