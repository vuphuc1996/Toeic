import {mascot} from './mascot.js';
import {esc,prefs,save} from './util.js';
import {robotLibrary} from '../data/loader.js';
const KB=[[/từ|vựng|tra |nghĩa/i,'Bạn có thể tra nghĩa và ví dụ trong Từ điển.','dictionary','Mở Từ điển'],[/flash|thẻ/i,'Flashcards học theo phiên đúng 10 từ.','flashcards','Mở Flashcards'],[/ôn|review|nhớ/i,'Ôn tập ngắt quãng là luồng riêng, tách khỏi Flashcards.','review','Mở Ôn tập'],[/thi|mock|đề/i,'Thi thử: làm bài → tóm tắt → xác nhận → xem đáp án.','mocktest','Mở Thi thử'],[/nghe|listen/i,'Luyện nghe theo từng Part.','listening','Mở Nghe'],[/động từ|bất quy tắc|verb/i,'Bảng 150 động từ bất quy tắc nằm ngay trong mục Ngữ pháp.','grammar','Mở Ngữ pháp'],[/cài|cấu hình|setting|tắt/i,'Bạn có thể bật/tắt Buddy và hoạt ảnh trong Cài đặt.','settings','Mở Cài đặt']];
let fab,chat,conv,rLib=null;
export const setState=s=>fab&&(fab.dataset.state=s);
const add=(h,me)=>{const m=document.createElement('div');m.className='msg'+(me?' me':'');m.innerHTML=h;conv.append(m);conv.scrollTop=conv.scrollHeight};
export function syncBuddy(){if(!fab)return;if(!prefs.buddy){chat.hidden=true;fab.hidden=true;document.documentElement.classList.remove('chat-open');return}fab.hidden=!chat.hidden;fab.classList.toggle('mini',prefs.mini);document.documentElement.classList.toggle('chat-open',!chat.hidden)}
export function openBuddy(){if(!prefs.buddy)return;chat.hidden=false;fab.hidden=true;prefs.mini=false;save();setState('listening');document.documentElement.classList.add('chat-open');chat.querySelector('[data-a=close]').focus()}
function shut(focus=true,mini=false){chat.hidden=true;prefs.mini=mini;save();fab.hidden=!prefs.buddy;fab.classList.toggle('mini',prefs.mini);setState('idle');document.documentElement.classList.remove('chat-open');focus&&fab.focus()}
export function initBuddy(){
  fab=document.createElement('button');fab.className='fab';fab.dataset.state='greeting';fab.setAttribute('aria-label','Mở Robot Buddy');fab.setAttribute('aria-haspopup','dialog');
  fab.innerHTML=mascot(68);
  chat=document.createElement('section');chat.className='chat';chat.hidden=true;chat.setAttribute('role','dialog');chat.setAttribute('aria-label','Robot Buddy');
  chat.innerHTML=`<header><span class="ico">${mascot(30)}</span><div class="grow"><b>Robot Buddy</b><div class="sm mut">Trả lời theo kịch bản, chạy ngoại tuyến</div></div><button class="btn ic" data-a="min" aria-label="Thu nhỏ Robot Buddy">–</button><button class="btn ic" data-a="close" aria-label="Đóng trò chuyện">✕</button></header><div class="conv" role="log" aria-live="polite"></div><form><input class="field" name="q" autocomplete="off" aria-label="Nhập tin nhắn" placeholder="Hỏi về chức năng…" enterkeyhint="send"><button class="btn p" aria-label="Gửi tin nhắn">➤</button></form>`;
  document.body.append(fab,chat);conv=chat.querySelector('.conv');
  const welcomeHtml=qps=>`<b>Chào bạn! Mình là Buddy.</b><br>Mình không phải chatbot AI trực tuyến: mình chỉ trả lời theo kịch bản có sẵn trên thiết bị.<div class="chips" style="margin-top:8px">${qps.map(x=>`<button class="chip" data-q="${esc(x.text||x)}">${esc(x.label||x)}</button>`).join('')}</div>`;
  add(welcomeHtml(['Từ vựng','Flashcard','Thi thử']));
  robotLibrary().then(lib=>{
    rLib=lib;
    if(lib?.quickPrompts?.length&&conv.firstElementChild){
      conv.firstElementChild.innerHTML=welcomeHtml(lib.quickPrompts.slice(0,6));
    }
  }).catch(()=>{});
  const ask=t=>{
    add(esc(t),true);
    const low=t.toLowerCase();
    const faqHit=(rLib?.faq||[]).find(f=>(f.keywords||[]).some(kw=>low.includes(String(kw).toLowerCase())));
    const k=KB.find(r=>r[0].test(t));
    if(faqHit){
      add(`${esc(faqHit.answer)}${k?`<div style="margin-top:8px"><a class="btn sm" href="#/${k[2]}" data-a="link">${esc(k[3])}</a></div>`:''}`);
    }else if(k){
      add(`${esc(k[1])}<div style="margin-top:8px"><a class="btn sm" href="#/${k[2]}" data-a="link">${esc(k[3])}</a></div>`);
    }else{
      add('Mình chưa hiểu câu này. Hãy thử hỏi về từ vựng, flashcard, ôn tập, thi thử, nghe, động từ bất quy tắc hoặc cài đặt.');
    }
  };
  fab.onclick=openBuddy;
  chat.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-q]');if(!b)return;if(b.dataset.q)return ask(b.dataset.q);const a=b.dataset.a;a==='close'&&shut();a==='min'&&shut(true,true);a==='link'&&shut(false)});
  chat.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();shut()}});
  chat.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.q,t=i.value.trim();if(t){ask(t);i.value=''}};
  syncBuddy();setTimeout(()=>fab.dataset.state==='greeting'&&setState('idle'),5000);
}
