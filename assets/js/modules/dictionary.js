// Dictionary: live vocabulary shards from /data/vocabulary, filters from /data/categories, Academic C1-C2 & Related Terms.
import {reg,go} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {manifest,letterList,categories,letterWords,relatedTerms,academicVocab} from '../data/loader.js';
import {markSeen,writeProgress,stats} from '../data/progress.js';
import {head,chips,empty,loading,badData,detailCard,wordListItem} from './shared.js';
import {buddyEvent} from '../ui/buddy.js';
import {ctx,redraw} from './screens.js';

const PAGE=30;
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const POS_ALIAS={n:'n',noun:'n',v:'v',verb:'v',adj:'adj',adjective:'adj',adv:'adv',adverb:'adv',prep:'prep',preposition:'prep'};
const POS_OPTS=['Tất cả','n','v','adj','adv','prep'];
const POS_LABELS={n:'Danh từ',v:'Động từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ'};
const POS_REV=Object.fromEntries(Object.entries(POS_LABELS).map(([k,v])=>[v,k]));
const CEFR_OPTS=['Tất cả','A1','A2','B1','B2','C1'];
const D={tab:'main',letter:'Tất cả',topic:'Tất cả',pos:'Tất cả',cefr:'Tất cả',words:[],acad:[],terms:[],opened:null,ready:false,err:null,acadErr:null,termsErr:null,query:'',page:0,totalWords:0,filterOpen:false};
let topicOptions=['Tất cả'],topicMap={};

export async function dictTopics(){
  try{
    const c=await categories();
    topicOptions=['Tất cả',...(c.categories||[]).map(x=>x.label)];
    topicMap=Object.fromEntries((c.categories||[]).map(x=>[x.id,x.label]));
  }catch(e){console.warn('category load failed',e)}
}
export async function dictLoad(){
  D.ready=false;D.err=null;D.acadErr=null;D.termsErr=null;
  try{
    const m=await manifest();D.totalWords=Number(m.totalWords)||0;
    const letters=D.letter==='Tất cả'?letterList(m):[D.letter];
    const [chunks,acad,terms]=await Promise.all([
      Promise.all(letters.map(async L=>{
        try{return (await letterWords(L)).map(w=>({...w,_letter:L}))}
        catch(e){console.warn('vocabulary shard failed',L,e);return []}
      })),
      D.acad.length?Promise.resolve(D.acad):academicVocab().catch(e=>{D.acadErr=String(e?.message||e);return []}),
      D.terms.length?Promise.resolve(D.terms):relatedTerms().catch(e=>{D.termsErr=String(e?.message||e);return []})
    ]);
    D.words=chunks.flat();D.acad=acad;D.terms=terms;
    if(!D.words.length&&!D.acad.length&&!D.terms.length){D.err=D.acadErr||D.termsErr||'Không tải được kho từ vựng. Vui lòng kiểm tra kết nối và thử lại.';D.ready=false}
    else{D.ready=true}
  }catch(e){D.err=String(e?.message||e);D.ready=false}
}
const topicLabel=id=>topicMap[id]||id;
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const dictFiltered=()=>{
  const q=D.query.trim().toLowerCase(),qf=fold(q);
  if(D.tab==='acad'){
    return D.acad.filter(w=>!q||(String(w.word||'').toLowerCase().includes(q)||fold(w.word).includes(qf))||String(w.meaning_vi||'').toLowerCase().includes(q));
  }
  if(D.tab==='terms'){
    return D.terms.filter(t=>!q||String(t.term||t.word||'').toLowerCase().includes(q)||String(t.meaning_vi||t.definition||'').toLowerCase().includes(q));
  }
  return D.words.filter(w=>{
    if(q&&!((String(w.word||'').toLowerCase().includes(q)||fold(w.word).includes(qf))||(w.senses||[]).some(s=>String(s.meaning_vi||'').toLowerCase().includes(q)||(String(s.definition_en||'').trim()!==String(s.meaning_vi||'').trim()&&String(s.definition_en||'').toLowerCase().includes(q)))))return false;
    if(D.topic!=='Tất cả'&&!(w.topics||[]).some(t=>topicLabel(t)===D.topic))return false;
    if(D.pos!=='Tất cả'&&!(w.senses||[]).some(s=>(POS_ALIAS[s.pos]||s.pos)===D.pos))return false;
    if(D.cefr!=='Tất cả'&&w.cefr_level!==D.cefr)return false;
    return true;
  });
};
function results(){
  if(D.tab==='acad'&&!D.acad.length&&D.acadErr)return badData('Không tải được mục Học thuật C1-C2.',D.acadErr);
  if(D.tab==='terms'&&!D.terms.length&&D.termsErr)return badData('Không tải được mục Thuật ngữ liên quan.',D.termsErr);
  const all=dictFiltered(),pages=Math.max(1,Math.ceil(all.length/PAGE));
  D.page=Math.min(D.page,pages-1);
  const slice=all.slice(D.page*PAGE,(D.page+1)*PAGE);
  if(!all.length)return empty('Không tìm thấy từ phù hợp',D.query?'Không có kết quả phù hợp. Hãy thử từ khóa hoặc bộ lọc khác.':'Không có từ nào khớp bộ lọc hiện tại.',`<button class="btn" data-act="dclr">Xóa tìm kiếm</button>`);
  const listHtml=D.tab==='main'
    ?slice.map(w=>wordListItem(w,D.opened?.id)).join('')
    :D.tab==='acad'
      ?slice.map(w=>`<li><button class="item" data-act="pick" data-arg="${esc(w.id)}" ${D.opened?.id===w.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(w.word)}</b> <span class="badge">${esc(w.cefr_level||'C1')}</span><small>${esc(w.meaning_vi||'')}</small></span>${icon('arr',15)}</button></li>`).join('')
      :slice.map(t=>`<li><span class="item" style="cursor:default"><span class="grow wrap"><b>${esc(t.term||t.word||'')}</b> <span class="sm mut">${esc(t.category||t.pos||'')}</span><small>${esc(t.meaning_vi||t.definition||'')}</small></span></span></li>`).join('');
  return `<div class="row sp"><span class="sm mut">${all.length.toLocaleString('vi-VN')} mục · trang ${D.page+1}/${pages}</span><div class="row"><button class="btn" data-act="dpage" data-arg="-1" ${D.page?'':'disabled'}>←</button><button class="btn" data-act="dpage" data-arg="1" ${D.page<pages-1?'':'disabled'}>→</button></div></div><div class="scroll-pane"><ul class="list" aria-label="Kết quả từ điển">${listHtml}</ul></div>`;
}
function acadDetail(w){
  const ex=(w.examples||[]).slice(0,3);
  return `<article class="card stack" aria-label="Chi tiết từ: ${esc(w.word)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(w.word)}</h2><div class="mut wrap">${esc(w.phonetic?.us||'')}</div></div><span class="badge">${esc(w.cefr_level||'C1-C2')}</span></div>
  <div><h3>Nghĩa</h3><p class="wrap">${esc(w.meaning_vi||'')}</p>${w.definition_en&&w.definition_en!==w.meaning_vi?`<p class="mut sm wrap">${esc(w.definition_en)}</p>`:''}</div>
  ${ex.length?`<div><h3>Ví dụ</h3>${ex.map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p></div>`).join('')}</div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button><button class="btn" data-act="ai" data-arg="word">✨ Hỏi Google AI</button></div></article>`;
}
reg('dictionary',{title:'Từ điển TOEIC',render:()=>{
  const tabLabel=D.tab==='acad'?'Học thuật C1-C2':D.tab==='terms'?'Thuật ngữ liên quan':'TOEIC Chính';
  const sub=D.err?'Không tải được kho từ vựng.':D.totalWords?`${D.totalWords.toLocaleString('vi-VN')} mục từ chính · ${D.acad.length.toLocaleString('vi-VN')} học thuật · ${D.terms.length.toLocaleString('vi-VN')} thuật ngữ.`:'Đang tải kho từ vựng…';
  const azChips=`<div class="az-row" role="group" aria-label="Chữ cái">${['Tất cả',...LETTERS].map(x=>`<button class="chip" aria-pressed="${x===D.letter}" data-act="dletter" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  return `${head('Từ điển TOEIC',sub)}
<div class="stack">
${chips('Kho từ',['TOEIC Chính','Học thuật C1-C2','Thuật ngữ liên quan'],tabLabel,'dtab')}
<div class="row sp" style="gap:10px;align-items:stretch">
  <input class="field grow" type="search" name="dq" data-in="dict" value="${esc(D.query)}" aria-label="Tra từ vựng" placeholder="Nhập từ hoặc nghĩa tiếng Việt…">
</div>
${D.tab==='main'?`<details class="filter-box" ${D.filterOpen?'open':''}><summary class="filter-summary"><span class="filter-summary-text">${(()=>{const parts=[];if(D.letter!=='Tất cả')parts.push(`Chữ ${D.letter}`);if(D.topic!=='Tất cả')parts.push(`Chủ đề: ${D.topic}`);if(D.pos!=='Tất cả')parts.push(`Loại: ${POS_LABELS[D.pos]||D.pos}`);if(D.cefr!=='Tất cả')parts.push(`CEFR: ${D.cefr}`);return esc(parts.length?`Đang lọc (${parts.length}): ${parts.join(' · ')}`:'Bộ lọc: Tất cả từ vựng (Chữ cái · Chủ đề · Loại từ · CEFR)')})()}</span><span class="filter-toggle-pill" aria-hidden="true"><span>Mở / Thu gọn</span><svg class="filter-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg></span></summary><div class="stack" style="gap:10px">${azChips}
<label class="row" style="gap:8px"><span class="sm mut" style="flex:none">Chủ đề</span><select class="field grow" data-ch="dtopic" aria-label="Chủ đề">${topicOptions.map(t=>`<option value="${esc(t)}" ${t===D.topic?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
<div class="row sp" style="gap:12px">${chips('Từ loại',POS_OPTS.map(p=>p==='Tất cả'?'Tất cả':POS_LABELS[p]),D.pos==='Tất cả'?'Tất cả':POS_LABELS[D.pos],'dpos')}${chips('Trình độ CEFR',CEFR_OPTS,D.cefr,'dcefr')}</div></div></details>`:''}
<div class="dict-split">
  <div id="res" aria-live="polite">${D.err?badData('Không tải được kho từ vựng.',D.err):!D.ready?loading('Đang nạp dữ liệu…'):results()}</div>
  <div class="pane pane-sticky">${D.opened?(D.tab==='acad'&&!D.opened.senses?acadDetail(D.opened):detailCard(D.opened)):`<div class="empty card"><span class="ico">${icon('book2',18)}</span><b>Chọn một từ</b><p class="mut sm wrap">Nghĩa, phát âm, ví dụ và các cụm từ liên quan sẽ hiển thị tại đây.</p></div>`}</div>
</div></div>`;
}});
reg('word',{title:'Chi tiết từ vựng',render:()=>`${head('Chi tiết từ vựng','Nghĩa, phát âm và ví dụ trong ngữ cảnh.',`<a class="btn" href="#/dictionary">← Về Từ điển</a>`)}${D.opened?(D.opened.senses?detailCard(D.opened):acadDetail(D.opened)):empty('Chưa chọn từ','Hãy mở Từ điển và chọn một mục từ.')}`});
export function dictTab(v){D.tab=v.includes('Học thuật')?'acad':v.includes('Thuật ngữ')?'terms':'main';D.page=0;D.opened=null;redraw()}
export function dictQuery(value){D.query=value;D.page=0;const el=ctx.view?.querySelector('#res');if(el&&ctx.cur==='dictionary'&&D.ready)el.innerHTML=results()}
export async function dictFilter(key,value){
  if(!['letter','topic','pos','cefr'].includes(key))return;
  if(key==='pos')value=POS_REV[value]||value;
  D[key]=value;D.page=0;D.filterOpen=true;
  if(key==='letter'){await dictLoad();if(ctx.cur==='dictionary')redraw();return}
  redraw();
}
export function dictPick(id){
  const w=(D.tab==='acad'?D.acad:D.words).find(x=>x.id===id);
  if(!w)return;
  D.opened=w;
  buddyEvent('dict_pick',w);
  if(ctx.cur==='dictionary'&&matchMedia('(min-width:768px)').matches)redraw();else go('word');
}
export function dictFilterToggle(open){D.filterOpen=!!open}
export function dictPage(delta){const pages=Math.max(1,Math.ceil(dictFiltered().length/PAGE));D.page=Math.min(pages-1,Math.max(0,D.page+Number(delta||0)));const el=ctx.view?.querySelector('#res');if(el&&ctx.cur==='dictionary'&&D.ready){el.innerHTML=results();el.querySelector('.scroll-pane')?.scrollTo?.({top:0});return}redraw()}
export function dictReset(){D.query='';D.page=0;redraw()}
export async function dictAddReview(id){
  if(!id)return;
  markSeen(ctx.progress,id);
  if(ctx.progress.words[id])ctx.progress.words[id].due=Date.now();
  await writeProgress(ctx.progress);
  ctx.stats=stats(ctx.progress);
  toast({type:'success',title:'Đã thêm vào bộ ôn tập'});
  redraw();
}
export const dictState=D;
