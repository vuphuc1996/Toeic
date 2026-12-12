// Dictionary: live vocabulary shards from /data/vocabulary and filters from /data/categories.
import {reg,go} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {manifest,categories,letterWords} from '../data/loader.js';
import {head,chips,empty,loading,badData,detailCard,wordListItem} from './shared.js';
import {ctx,redraw} from './screens.js';

const PAGE=30;
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const POS_ALIAS={n:'n',noun:'n',v:'v',verb:'v',adj:'adj',adjective:'adj',adv:'adv',adverb:'adv',prep:'prep',preposition:'prep'};
const POS_OPTS=['Tất cả','n','v','adj','adv','prep'];
const CEFR_OPTS=['Tất cả','A1','A2','B1','B2','C1'];
const D={letter:'Tất cả',topic:'Tất cả',pos:'Tất cả',cefr:'Tất cả',words:[],opened:null,ready:false,err:null,query:'',page:0,totalWords:0};
let topicOptions=['Tất cả'],topicMap={};

export async function dictTopics(){
  try{
    const c=await categories();
    topicOptions=['Tất cả',...(c.categories||[]).map(x=>x.label)];
    topicMap=Object.fromEntries((c.categories||[]).map(x=>[x.id,x.label]));
  }catch(e){console.warn('category load failed',e)}
}
export async function dictLoad(){
  D.ready=false;D.err=null;
  try{
    const m=await manifest();D.totalWords=Number(m.totalWords)||0;
    const letters=D.letter==='Tất cả'?Object.keys(m.letters||{}):[D.letter];
    const chunks=await Promise.all(letters.map(async L=>{
      try{return (await letterWords(L)).map(w=>({...w,_letter:L}))}
      catch(e){console.warn('vocabulary shard failed',L,e);return []}
    }));
    D.words=chunks.flat();D.ready=true;
  }catch(e){D.err=String(e?.message||e);D.ready=true}
}
const topicLabel=id=>topicMap[id]||id;
export const dictFiltered=()=>D.words.filter(w=>{
  const q=D.query.trim().toLowerCase();
  if(q&&!(String(w.word||'').toLowerCase().includes(q)||(w.senses||[]).some(s=>String(s.meaning_vi||'').toLowerCase().includes(q)||(String(s.definition_en||'').trim()!==String(s.meaning_vi||'').trim()&&String(s.definition_en||'').toLowerCase().includes(q)))))return false;
  if(D.topic!=='Tất cả'&&!(w.topics||[]).some(t=>topicLabel(t)===D.topic))return false;
  if(D.pos!=='Tất cả'&&!(w.senses||[]).some(s=>(POS_ALIAS[s.pos]||s.pos)===D.pos))return false;
  if(D.cefr!=='Tất cả'&&w.cefr_level!==D.cefr)return false;
  return true;
});
function results(){
  const all=dictFiltered(),pages=Math.max(1,Math.ceil(all.length/PAGE));
  D.page=Math.min(D.page,pages-1);
  const slice=all.slice(D.page*PAGE,(D.page+1)*PAGE);
  if(!all.length)return empty('Không tìm thấy từ phù hợp',D.query?'Không có kết quả phù hợp. Hãy thử từ khóa hoặc bộ lọc khác.':'Không có từ nào khớp bộ lọc hiện tại.',`<button class="btn" data-act="dclr">Xóa tìm kiếm</button>`);
  return `<div class="row sp"><span class="sm mut">${all.length.toLocaleString('vi-VN')} từ · trang ${D.page+1}/${pages}</span><div class="row"><button class="btn" data-act="dpage" data-arg="-1" ${D.page?'':'disabled'}>←</button><button class="btn" data-act="dpage" data-arg="1" ${D.page<pages-1?'':'disabled'}>→</button></div></div><ul class="list" aria-label="Kết quả từ điển">${slice.map(w=>wordListItem(w,D.opened?.id)).join('')}</ul>`;
}
reg('dictionary',{title:'Từ điển TOEIC',render:()=>`${head('Từ điển TOEIC',D.totalWords?`${D.totalWords.toLocaleString('vi-VN')} mục từ trong kho dữ liệu.`:'Đang tải kho từ vựng…')}
<div class="grid split"><div class="stack">
<input class="field" type="search" name="dq" data-in="dict" value="${esc(D.query)}" aria-label="Tra từ vựng" placeholder="Nhập từ hoặc nghĩa tiếng Việt…">
${chips('Chữ cái',['Tất cả',...LETTERS],D.letter,'dletter')}
${chips('Chủ đề',topicOptions,D.topic,'dtopic')}
${chips('Từ loại',POS_OPTS.map(p=>p==='Tất cả'?'Tất cả':({n:'Danh từ',v:'Động từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ'}[p])),D.pos==='Tất cả'?'Tất cả':({n:'Danh từ',v:'Động từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ'}[D.pos]),'dpos')}
${chips('Trình độ CEFR',CEFR_OPTS,D.cefr,'dcefr')}
<div id="res" aria-live="polite">${!D.ready?(D.err?badData('Không tải được kho từ vựng.',D.err):loading('Đang nạp dữ liệu…')):results()}</div>
</div><div class="pane">${D.opened?detailCard(D.opened):`<div class="empty card"><span class="ico">${icon('book2',18)}</span><b>Chọn một từ</b><p class="mut sm wrap">Nghĩa, phát âm, ví dụ và các cụm từ liên quan sẽ hiển thị tại đây.</p></div>`}</div></div>`});
reg('word',{title:'Chi tiết từ vựng',render:()=>`${head('Chi tiết từ vựng','Nghĩa, phát âm và ví dụ trong ngữ cảnh.',`<a class="btn" href="#/dictionary">← Về Từ điển</a>`)}${D.opened?detailCard(D.opened):empty('Chưa chọn từ','Hãy mở Từ điển và chọn một mục từ.')}`});
export function dictQuery(value){D.query=value;D.page=0;const el=ctx.view?.querySelector('#res');if(el&&ctx.cur==='dictionary'&&D.ready)el.innerHTML=results()}
export async function dictFilter(key,value){
  if(!['letter','topic','pos','cefr'].includes(key))return;
  D[key]=value;D.page=0;
  if(key==='letter'){await dictLoad();if(ctx.cur==='dictionary')redraw();return}
  redraw();
}
export function dictPick(id){const w=D.words.find(x=>x.id===id);if(!w)return;D.opened=w;if(ctx.cur==='dictionary'&&matchMedia('(min-width:768px)').matches)redraw();else go('word')}
export function dictPage(delta){const pages=Math.max(1,Math.ceil(dictFiltered().length/PAGE));D.page=Math.min(pages-1,Math.max(0,D.page+Number(delta||0)));redraw()}
export function dictReset(){D.query='';D.page=0;redraw()}
export const dictState=D;
