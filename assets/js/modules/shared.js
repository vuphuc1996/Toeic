// Shared screen helpers and partials.
import {icon} from '../ui/icons.js';
import {esc,prefs} from '../ui/util.js';
import {toast} from '../ui/toast.js';

export const head=(t,s,x='')=>`<div class="page-h"><div><h1>${esc(t)}</h1><p class="mut">${esc(s)}</p></div>${x}</div>`;
export const demo=`<span class="badge">${icon('info',14)} Bản thử nghiệm</span>`;
export const chips=(n,l,c,act='chip')=>`<div class="chips" role="group" aria-label="${esc(n)}">${l.map(x=>`<button class="chip" aria-pressed="${x===c}" data-act="${act}" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
export const bar=(p,l='')=>`<div class="bar" role="progressbar" aria-label="${esc(l)}" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" style="--v:${Math.min(100,Math.max(0,p))}%"><i></i></div>`;
export const empty=(t,m,b='')=>`<div class="empty card"><span class="ico">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p>${b}</div>`;
export const loading=m=>`<div class="empty card" role="status"><span class="sk" style="width:52px;height:52px;border-radius:50%"></span><b>${esc(m)}</b></div>`;
export const badData=(t,m)=>`<div class="empty card" role="alert"><span class="ico" style="background:#fde9e7;color:var(--err)">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p><button class="btn" data-act="retry">Thử lại</button></div>`;
export const lnk=(r,t,c='')=>`<a class="btn ${c}" href="#/${r}">${esc(t)}</a>`;

let tok=0;
export function speakWord(text,rate=1,{onDone,onErr,lang='en-US'}={}){
  const cur=++tok;
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
    onErr?.();toast({type:'error',title:'Không đọc được',msg:'Thiết bị này không hỗ trợ đọc thành tiếng.'});return false;
  }
  try{speechSynthesis.cancel()}catch{}
  const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;
  u.onend=()=>{if(cur===tok)onDone?.()};
  u.onerror=e=>{if(cur===tok)onErr?.(e)};
  try{speechSynthesis.speak(u);return true}catch(e){if(cur===tok)onErr?.(e);return false}
}
let speechPauseTimer=null;
export function speakSequence(parts,rate=1,{pauseMs=800,onDone,onErr,lang='en-US'}={}){
 const queue=(Array.isArray(parts)?parts:[parts]).map(x=>String(x??'').trim()).filter(Boolean);
 const cur=++tok;
 if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}
 if(!queue.length){onDone?.();return false}
 if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
  onErr?.();toast({type:'error',title:'Không đọc được',msg:'Thiết bị này không hỗ trợ đọc thành tiếng.'});return false;
 }
 try{speechSynthesis.cancel()}catch{}
 let i=0;
 const next=()=>{
  if(cur!==tok)return;
  if(i>=queue.length){onDone?.();return}
  const u=new SpeechSynthesisUtterance(queue[i++]);u.lang=lang;u.rate=rate;
  u.onend=()=>{if(cur!==tok)return;if(i<queue.length)speechPauseTimer=setTimeout(()=>{speechPauseTimer=null;next()},pauseMs);else onDone?.()};
  u.onerror=e=>{if(cur===tok){if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}onErr?.(e)}};
  try{speechSynthesis.speak(u)}catch(e){if(cur===tok)onErr?.(e)}
 };
 next();return true;
}
export const stopSpeak=()=>{tok++;if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}try{speechSynthesis?.cancel()}catch{}}; 

export function wordListItem(w,selectedId){
  const s0=w.senses?.[0]||{};
  return `<li><button class="item" data-act="pick" data-arg="${esc(w.id)}" ${selectedId===w.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(w.word)}</b> <span class="mut sm">${esc(w.phonetic?.us||'')}</span><small>${esc(s0.meaning_vi||'')}</small></span>${icon('arr',15)}</button></li>`;
}
export function detailCard(w){
  const senses=w.senses||[],ex=(w.examples||[]).slice(0,4);
  return `<article class="card stack" aria-label="Chi tiết từ: ${esc(w.word)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(w.word)}</h2><div class="mut wrap">${esc(w.phonetic?.us||'')} ${w._letter?`· ${esc(w._letter)}`:''}</div></div><span class="badge">${esc(w.cefr_level||'')}</span></div>
  <div class="chips" aria-label="Chủ đề">${(w.topics||[]).map(t=>`<span class="chip" aria-pressed="true" style="cursor:default">${esc(t)}</span>`).join('')}</div>
  <div><h3>Nghĩa</h3>${senses.map(s=>{const en=String(s.definition_en||'').trim(),vi=String(s.meaning_vi||'').trim();return `<div class="stack" style="gap:4px;margin-top:8px"><b class="sm">${esc(posLabel(s.pos))}</b><p class="wrap">${esc(vi)}</p>${en&&en!==vi?`<p class="mut sm wrap">${esc(en)}</p>`:''}</div>`}).join('')||'<p class="mut sm">Chưa có nghĩa trong dữ liệu.</p>'}</div>
  ${ex.length?`<div><h3>Ví dụ</h3>${ex.map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p></div>`).join('')}</div>`:''}
  ${(w.collocations||[]).length?`<div><h3>Cụm từ thường đi kèm</h3><p class="wrap sm">${esc(w.collocations.join(' · '))}</p></div>`:''}
  ${(w.word_family||[]).length?`<div><h3>Họ từ</h3><p class="wrap sm">${esc(w.word_family.join(' · '))}</p></div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>${inReview(w.id)?`<span class="badge">Đang trong bộ ôn tập</span>`:''}</div>
  </article>`;
}
import {ctx} from './screens.js';
const inReview=id=>!!(ctx.progress?.words?.[id]);
const POS={n:'danh từ',noun:'danh từ',v:'động từ',verb:'động từ',adj:'tính từ',adjective:'tính từ',adv:'trạng từ',adverb:'trạng từ',phr:'cụm từ',prep:'giới từ',preposition:'giới từ',conj:'liên từ'};
export const posLabel=p=>POS[p]||p||'';
