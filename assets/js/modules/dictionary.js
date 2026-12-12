// Dictionary screen: real vocabulary from data/vocabulary/*.json via the manifest.
import {reg,go,parent} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc,prefs} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {manifest,categories,letterWords} from '../data/loader.js';
import {head,demo,chips,bar,speakWord,empty,loading,badData,detailCard,wordListItem} from './shared.js';
import {ctx,redraw} from './screens.js';

const PAGE=30;
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const POS_ALIAS={n:'n',noun:'n',v:'v',verb:'v',adj:'adj',adjective:'adj',adv:'adv',adverb:'adv'};
const D={q:'',letter:'Tất cả',topic:'Tất cả',pos:'Tất cả',cefr:'Tất cả',page:0,words:[],opened:null,ready:false,err:null,defQ:'',defT:'Tất cả',defPage:0,totalWords:0};

async function loadDef(){
  D.ready=false;D.err=null;D.page=0;
  try{
    const m=await manifest();
    D.totalWords=m.totalWords||0;
    const rawLetters=Array.isArray(m.letters)?m.letters.map(l=>l.letter):Object.keys(m.letters||{});
    let letters=rawLetters;
    if(D.letter!=='Tất cả')letters=[D.letter];
    let all=[];
    for(const L of letters){
      try{const ws=await letterWords(L);all=all.concat(ws.map(w=>({...w,_letter:L})))}catch(e){console.warn('letter failed',L,e)}
    }
    if(D.topic!=='Tất cả'){const c=await categories();const map=Object.fromEntries(c.categories.map(x=>[x.id,x.label]));const ids=Object.entries(map).filter(([,v])=>v===D.topic).map(([k])=>k);all=all.filter(w=>(w.topics||[]).some(t=>ids.includes(t)))}
    if(D.pos!=='Tất cả')all=all.filter(w=>(w.senses||[]).some(s=>(POS_ALIAS[s.pos]||s.pos)===D.pos));
    if(D.cefr!=='Tất cả')all=all.filter(w=>w.cefr_level===D.cefr);
    D.words=all;D.ready=true;
  }catch(e){D.err=String(e?.message||e);D.ready=true}
}
const TOPIC_OPTS=['Tất cả'],POS_OPTS=['Tất cả','n','v','adj','adv'],CEFR_OPTS=['Tất cả','A1','A2','B1','B2','C1'];
let topicsLoaded=false;
async function loadTopics(){if(topicsLoaded)return;try{const c=await categories();c.categories.forEach(x=>TOPIC_OPTS.push(x.label));topicsLoaded=true}catch{}}

const filtered=()=>{
  const q=D.defQ.trim().toLowerCase();
  return D.words.filter(w=>{
    if(q&&!(w.word.toLowerCase().includes(q)||(w.senses||[]).some(s=>(s.meaning_vi||'').toLowerCase().includes(q)||(s.definition_en||'').toLowerCase().includes(q))))return false;
    if(D.defT!=='Tất cả'&&!((w.topics||[]).some(t=>topicLabel(t)===D.defT)))return false;
    return true;
  });
};
let topicMap=null;
async function topicLabels(){if(topicMap)return topicMap;try{const c=await categories();topicMap=Object.fromEntries(c.categories.map(x=>[x.id,x.label]))}catch{topicMap={}}return topicMap}
const topicLabel=id=>(topicMap||{})[id]||id;

function results(){
  const r=filtered(),pages=Math.max(1,Math.ceil(r.length/PAGE));
  if(D.defPage>=pages)D.defPage=pages-1;
  const slice=r.slice(D.defPage*PAGE,D.defPage*PAGE+PAGE);
  if(!r.length)return empty('Không tìm thấy từ phù hợp',D.defQ?`Không có kết quả cho “${D.defQ}”. Hãy thử từ khóa khác hoặc xóa bộ lọc.`:'Không có từ nào khớp bộ lọc hiện tại.',`<button class="btn" data-act="dclr">Xóa tìm kiếm</button>`);
  const nav=`<div class="row sp"><span class="sm mut">${r.length} từ · trang ${D.defPage+1}/${pages}</span><div class="row"><button class="btn" data-act="dpage" data-arg="-1" ${D.defPage?'':'disabled'}>←</button><button class="btn" data-act="dpage" data-arg="1" ${D.defPage<pages-1?'':'disabled'}>→</button></div></div>`;
  return nav+`<ul class="list" aria-label="Kết quả từ điển">${slice.map(w=>wordListItem(w,ctx.cur==='word'?D.opened:null)).join('')}</ul>`;
}

reg('dictionary',{title:'Từ điển TOEIC',render:()=>`${head('Từ điển TOEIC',`${D.totalWords?D.totalWords.toLocaleString('vi-VN'):'2.384'} từ với nghĩa, phát âm và ví dụ trong ngữ cảnh.`,demo)}
<div class="grid split">
<div class="stack">
  <input class="field" type="search" name="dq" data-in="dict" value="${esc(D.defQ)}" aria-label="Tra từ vựng" placeholder="Tra từ vựng tiếng Anh…">
  ${chips('Chữ cái',['Tất cả',...LETTERS],D.letter,'dletter')}
  ${chips('Chủ đề',TOPIC_OPTS,D.topic,'dtopic')}
  ${chips('Từ loại',POS_OPTS.map(p=>p==='Tất cả'?'Tất cả':({n:'danh từ',v:'động từ',adj:'tính từ',adv:'trạng từ'}[p]||p)),D.pos==='Tất cả'?'Tất cả':({n:'danh từ',v:'động từ',adj:'tính từ',adv:'trạng từ'}[D.pos]||D.pos),'dpos')}
  ${chips('Trình độ CEFR',CEFR_OPTS,D.cefr,'dcefr')}
  <div id="res" aria-live="polite">${!D.ready?(D.err?badData('Không tải được dữ liệu từ điển.',D.err):loading('Đang mở kho từ vựng…')):results()}</div>
</div>
<div class="pane">${D.opened?detailCard(D.opened):`<div class="empty card"><span class="ico">${icon('book2',18)}</span><b>Chọn một từ để xem chi tiết</b><p class="mut sm wrap">Nghĩa, phát âm, ví dụ và từ liên quan sẽ hiện ở đây.</p></div>`}</div>
</div>`});

reg('word',{title:'Chi tiết từ vựng',render:()=>`${head('Chi tiết từ vựng','Nghĩa, phát âm và ví dụ trong cùng một chỗ.',`<a class="btn" href="#/dictionary">← Về Từ điển</a>`)}
${D.opened?detailCard(D.opened):empty('Chưa chọn từ','Hãy mở Từ điển và chọn một từ để xem chi tiết.','<a class="btn p" href="#/dictionary">Mở Từ điển</a>')}`});

export function openWord(w){D.opened=w;if(ctx.cur==='dictionary'&&matchMedia('(min-width:768px)').matches)redraw();else go(parent(ctx.cur)==='dictionary'?'word':'word')}

export const dictState=D;
export const dictLoad=loadDef;
export const dictTopics=loadTopics;
export const dictFiltered=filtered;
export const dictResults=results;
export const dictPage=n=>{D.defPage+=n};
export const dictReset=()=>{D.defQ='';D.defT='Tất cả';D.defPage=0};
