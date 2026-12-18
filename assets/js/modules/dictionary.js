// Dictionary: live vocabulary shards from /data/vocabulary, filters from /data/categories, Academic C1-C2 & Related Terms.
import {reg,go} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {manifest,letterList,categories,letterWords,relatedTerms,academicVocab} from '../data/loader.js';
import {markSeen,writeProgress,stats} from '../data/progress.js';
import {head,chips,empty,loading,badData,detailCard,wordListItem,posLabel} from './shared.js';
import {buddyEvent} from '../ui/buddy.js';
import {ctx,redraw} from './screens.js';
import {withLoading,nextToken,isLatestToken} from '../ui/loading.js';

const PAGE=30;
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const POS_ALIAS={n:'n',noun:'n',v:'v',verb:'v',adj:'adj',adjective:'adj',adv:'adv',adverb:'adv',prep:'prep',preposition:'prep'};
const POS_OPTS=['Tất cả','n','v','adj','adv','prep'];
const POS_LABELS={n:'Danh từ',v:'Động từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ'};
const POS_REV=Object.fromEntries(Object.entries(POS_LABELS).map(([k,v])=>[v,k]));
const CEFR_OPTS=['Tất cả','A1','A2','B1','B2','C1'];
const D={tab:'main',letter:'Tất cả',topic:'Tất cả',pos:'Tất cả',cefr:'Tất cả',words:[],acad:[],terms:[],opened:null,ready:false,err:null,acadErr:null,termsErr:null,failedLetters:[],query:'',page:0,totalWords:0,filterOpen:false};
let topicOptions=['Tất cả'],topicMap={};

export async function dictTopics(){
  try{
    const c=await categories();
    topicOptions=['Tất cả',...(c.categories||[]).map(x=>x.label)];
    topicMap=Object.fromEntries((c.categories||[]).map(x=>[x.id,x.label]));
  }catch(e){console.warn('category load failed',e)}
}
export async function dictLoad(){
  const tok=nextToken('dict');
  D.ready=false;D.err=null;D.acadErr=null;D.termsErr=null;D.failedLetters=[];
  try{
    const m=await manifest();
    if(!isLatestToken('dict',tok))return;
    D.totalWords=Number(m.totalWords)||0;
    const letters=D.letter==='Tất cả'?letterList(m):[D.letter];
    const failed=[];
    const [chunks,acad,terms]=await Promise.all([
      Promise.all(letters.map(async L=>{
        try{return (await letterWords(L)).map(w=>({...w,_letter:L}))}
        catch(e){console.warn('vocabulary shard failed',L,e);failed.push(L);return []}
      })),
      D.acad.length?Promise.resolve(D.acad):academicVocab().catch(e=>{D.acadErr=String(e?.message||e);return []}),
      D.terms.length?Promise.resolve(D.terms):relatedTerms().catch(e=>{D.termsErr=String(e?.message||e);return []})
    ]);
    if(!isLatestToken('dict',tok))return;
    D.failedLetters=failed;
    D.words=chunks.flat();
    D.acad=acad;
    D.terms=terms.map((t,i)=>t&&t._tid?t:{...t,_tid:'term:'+i});
    if(!D.words.length&&!D.acad.length&&!D.terms.length){D.err=D.acadErr||D.termsErr||'Không tải được kho từ vựng. Vui lòng kiểm tra kết nối và thử lại.';D.ready=false}
    else{D.ready=true}
  }catch(e){
    if(!isLatestToken('dict',tok))return;
    D.err=String(e?.message||e);D.ready=false;
  }
}
const topicLabel=id=>topicMap[id]||id;
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const matchText=(val,q,qf)=>{
  const s=String(val||'');
  return !!s&&(s.toLowerCase().includes(q)||fold(s).includes(qf));
};
const acadMeaning=w=>w?.senses?.[0]?.meaning_vi||w?.meaning_vi||'';
export const dictFiltered=()=>{
  const q=D.query.trim().toLowerCase(),qf=fold(q);
  if(D.tab==='acad'){
    return D.acad.filter(w=>{
      if(!q)return true;
      if(matchText(w.word,q,qf)||matchText(w.meaning_vi,q,qf)||matchText(w.domain,q,qf))return true;
      if((w.collocations||[]).some(c=>matchText(c,q,qf)))return true;
      return (w.senses||[]).some(s=>matchText(s.meaning_vi,q,qf)||matchText(s.definition_en,q,qf));
    });
  }
  if(D.tab==='terms'){
    return D.terms.filter(t=>!q||matchText(t.term||t.word,q,qf)||matchText(t.meaning_vi,q,qf)||matchText(t.definition_en||t.definition,q,qf)||matchText(t.sourceHeadword,q,qf));
  }
  return D.words.filter(w=>{
    if(q){
      const hitWord=matchText(w.word,q,qf);
      const hitCol=(w.collocations||[]).some(c=>matchText(c,q,qf));
      const hitSyn=(w.synonyms||[]).some(x=>matchText(x,q,qf));
      const hitAnt=(w.antonyms||[]).some(x=>matchText(x,q,qf));
      const hitSense=(w.senses||[]).some(s=>matchText(s.meaning_vi,q,qf)||(String(s.definition_en||'').trim()!==String(s.meaning_vi||'').trim()&&matchText(s.definition_en,q,qf))||(s.synonyms||[]).some(x=>matchText(x,q,qf))||(s.antonyms||[]).some(x=>matchText(x,q,qf)));
      if(!hitWord&&!hitCol&&!hitSyn&&!hitAnt&&!hitSense)return false;
    }
    if(D.topic!=='Tất cả'&&!(w.topics||[]).some(t=>topicLabel(t)===D.topic))return false;
    if(D.pos!=='Tất cả'&&!(w.senses||[]).some(s=>(POS_ALIAS[s.pos]||s.pos)===D.pos))return false;
    if(D.cefr!=='Tất cả'&&w.cefr_level!==D.cefr)return false;
    return true;
  });
};
function results(){
  if(D.tab==='acad'&&!D.acad.length&&D.acadErr)return badData('Không tải được mục Học thuật C1-C2.',D.acadErr);
  if(D.tab==='terms'&&!D.terms.length&&D.termsErr)return badData('Không tải được mục Thuật ngữ liên quan.',D.termsErr);
  const shardWarn=(D.tab==='main'&&D.failedLetters.length)?`<div class="card warn sm" style="margin-bottom:8px"><b>Lưu ý:</b> Chưa tải được ${D.failedLetters.length} nhóm chữ cái (${esc(D.failedLetters.join(', '))}). Các nhóm khác vẫn hiển thị bình thường.</div>`:'';
  const all=dictFiltered(),pages=Math.max(1,Math.ceil(all.length/PAGE));
  D.page=Math.min(D.page,pages-1);
  const slice=all.slice(D.page*PAGE,(D.page+1)*PAGE);
  const hasActiveFilters=D.tab==='main'&&(D.letter!=='Tất cả'||D.topic!=='Tất cả'||D.pos!=='Tất cả'||D.cefr!=='Tất cả');
  if(!all.length)return shardWarn+empty('Không tìm thấy từ phù hợp',D.query||hasActiveFilters?'Không có kết quả khớp từ khóa hoặc bộ lọc hiện tại.':'Không có dữ liệu từ vựng.',`<button class="btn" data-act="dclr">${hasActiveFilters?'Xóa bộ lọc & từ khóa':'Xóa tìm kiếm'}</button>`);
  const listHtml=D.tab==='main'
    ?slice.map(w=>wordListItem(w,D.opened?.id)).join('')
    :D.tab==='acad'
      ?slice.map(w=>`<li><button class="item" data-act="pick" data-arg="${esc(w.id)}" ${D.opened?.id===w.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(w.word)}</b> <span class="badge">${esc(w.cefr_level||'C1')}</span><small>${esc(acadMeaning(w))}</small></span>${icon('arr',15)}</button></li>`).join('')
      :slice.map(t=>`<li><button class="item" data-act="pick" data-arg="${esc(t._tid)}" ${D.opened?._tid===t._tid?'aria-current="true"':''}><span class="grow wrap"><b>${esc(t.term||t.word||'')}</b> <span class="sm mut">${esc(posLabel(t.pos||t.category||''))}</span><small>${esc(t.meaning_vi||t.definition_en||t.definition||'')}</small></span>${icon('arr',15)}</button></li>`).join('');
  return `${shardWarn}<div class="row sp"><span class="sm mut">${all.length.toLocaleString('vi-VN')} mục · trang ${D.page+1}/${pages}</span><div class="row"><button class="btn" data-act="dpage" data-arg="-1" ${D.page?'':'disabled'}>←</button><button class="btn" data-act="dpage" data-arg="1" ${D.page<pages-1?'':'disabled'}>→</button></div></div><div class="scroll-pane"><ul class="list" aria-label="Kết quả từ điển">${listHtml}</ul></div>`;
}
function termDetail(t){
  const headTerm=t.term||t.word||'';
  const defEn=t.definition_en||t.definition||'';
  return `<article class="card stack" aria-label="Chi tiết thuật ngữ: ${esc(headTerm)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(headTerm)}</h2>${t.pos?`<div class="mut wrap">${esc(posLabel(t.pos))}</div>`:''}</div><span class="badge topic-tag">Thuật ngữ liên quan</span></div>
  <div><h3>Nghĩa</h3><p class="wrap">${esc(t.meaning_vi||'')}</p>${defEn&&defEn!==t.meaning_vi?`<p class="mut sm wrap" style="margin-top:4px">${esc(defEn)}</p>`:''}</div>
  ${t.sourceHeadword?`<div><h3>Từ gốc liên quan</h3><p class="wrap sm"><b>${esc(t.sourceHeadword)}</b></p></div>`:''}
  ${t.source?`<div><h3>Nguồn biên tập</h3><p class="mut sm wrap">${esc(t.source)}</p></div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(headTerm)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>${ctx.cur==='dictionary'?'<a class="btn" href="#/word">Mở toàn trang ↗</a>':''}</div></article>`;
}
function acadDetail(w){
  const ex=(w.examples||[]).slice(0,3);
  return `<article class="card stack" aria-label="Chi tiết từ: ${esc(w.word)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(w.word)}</h2><div class="mut wrap">${esc(w.phonetic?.us||'')}</div></div><span class="badge">${esc(w.cefr_level||'C1-C2')}</span></div>
  <div><h3>Nghĩa</h3><p class="wrap">${esc(acadMeaning(w))}</p>${w.definition_en&&w.definition_en!==acadMeaning(w)?`<p class="mut sm wrap">${esc(w.definition_en)}</p>`:''}</div>
  ${ex.length?`<div><h3>Ví dụ</h3>${ex.map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p></div>`).join('')}</div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button><button class="btn" data-act="ai" data-arg="word">✨ Hỏi Google AI</button></div></article>`;
}
function renderOpenedPane(){
  if(!D.opened)return `<div class="empty card"><span class="ico">${icon('book2',18)}</span><b>Chọn một từ</b><p class="mut sm wrap">Nghĩa, phát âm, đồng nghĩa/trái nghĩa, ví dụ và các cụm từ liên quan sẽ hiển thị tại đây.</p></div>`;
  if(D.opened._tid)return termDetail(D.opened);
  return D.opened.senses?detailCard(D.opened):acadDetail(D.opened);
}
reg('dictionary',{title:'Từ điển TOEIC',render:()=>{
  const tabLabel=D.tab==='acad'?'Học thuật C1-C2':D.tab==='terms'?'Thuật ngữ liên quan':'TOEIC Chính';
  const sub=D.err?'Không tải được kho từ vựng.':D.totalWords?`${D.totalWords.toLocaleString('vi-VN')} mục từ chính · ${D.acad.length.toLocaleString('vi-VN')} học thuật · ${D.terms.length.toLocaleString('vi-VN')} thuật ngữ.`:'Đang tải kho từ vựng…';
  const azChips=`<div class="az-row" role="group" aria-label="Chữ cái">${['Tất cả',...LETTERS].map(x=>`<button class="chip" aria-pressed="${x===D.letter}" data-act="dletter" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  return `${head('Từ điển TOEIC',sub)}
<div class="stack">
${chips('Kho từ',['TOEIC Chính','Học thuật C1-C2','Thuật ngữ liên quan'],tabLabel,'dtab')}
<div class="row sp" style="gap:10px;align-items:stretch">
  <input class="field grow" type="search" name="dq" data-in="dict" value="${esc(D.query)}" aria-label="Tra từ vựng" placeholder="Nhập từ, nghĩa tiếng Việt hoặc từ đồng nghĩa…">
</div>
${D.tab==='main'?`<details class="filter-box" ${D.filterOpen?'open':''}><summary class="filter-summary"><span class="filter-summary-text">${(()=>{const parts=[];if(D.letter!=='Tất cả')parts.push(`Chữ ${D.letter}`);if(D.topic!=='Tất cả')parts.push(`Chủ đề: ${D.topic}`);if(D.pos!=='Tất cả')parts.push(`Loại: ${POS_LABELS[D.pos]||D.pos}`);if(D.cefr!=='Tất cả')parts.push(`CEFR: ${D.cefr}`);return esc(parts.length?`Đang lọc (${parts.length}): ${parts.join(' · ')}`:'Bộ lọc: Tất cả từ vựng (Chữ cái · Chủ đề · Loại từ · CEFR)')})()}</span><span class="filter-toggle-pill" aria-hidden="true"><span>Mở / Thu gọn</span><svg class="filter-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg></span></summary><div class="stack" style="gap:10px">${azChips}
<label class="row" style="gap:8px"><span class="sm mut" style="flex:none">Chủ đề</span><select class="field grow" data-ch="dtopic" aria-label="Chủ đề">${topicOptions.map(t=>`<option value="${esc(t)}" ${t===D.topic?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
<div class="row sp" style="gap:12px">${chips('Từ loại',POS_OPTS.map(p=>p==='Tất cả'?'Tất cả':POS_LABELS[p]),D.pos==='Tất cả'?'Tất cả':POS_LABELS[D.pos],'dpos')}${chips('Trình độ CEFR',CEFR_OPTS,D.cefr,'dcefr')}</div></div></details>`:''}
<div class="dict-split">
  <div id="res" aria-live="polite">${D.err?badData('Không tải được kho từ vựng.',D.err):!D.ready?loading('Đang nạp dữ liệu…'):results()}</div>
  <div class="pane pane-sticky">${renderOpenedPane()}</div>
</div></div>`;
}});
reg('word',{title:'Chi tiết từ vựng',render:()=>`${head('Chi tiết từ vựng','Nghĩa, phát âm và ví dụ trong ngữ cảnh.',`<a class="btn" href="#/dictionary">← Về Từ điển</a>`)}${D.opened?renderOpenedPane():empty('Chưa chọn từ','Hãy mở Từ điển và chọn một mục từ.')}`});
export function dictTab(v){D.tab=v.includes('Học thuật')?'acad':v.includes('Thuật ngữ')?'terms':'main';D.page=0;D.opened=null;redraw()}
export function dictQuery(value){D.query=value;D.page=0;const el=ctx.view?.querySelector('#res');if(el&&ctx.cur==='dictionary'&&D.ready)el.innerHTML=results()}
export async function dictFilter(key,value,targetEl=null){
  if(!['letter','topic','pos','cefr'].includes(key))return;
  if(key==='pos')value=POS_REV[value]||value;
  D[key]=value;D.page=0;D.filterOpen=true;
  if(key==='letter'){
    await withLoading({
      key:'dict:letter:'+value,
      block:false,
      message:`Đang tải từ nhóm ${value}…`,
      targetEl,
      lockSelector:`[data-act=dletter][data-arg="${CSS.escape(String(value))}"]`,
      fn:()=>dictLoad()
    });
    if(D.letter!==value)return;
  }
  if(D.opened&&D.tab==='main'){
    const still=dictFiltered().some(w=>w.id===D.opened.id);
    if(!still)D.opened=null;
  }
  if(ctx.cur==='dictionary')redraw();
}
export function dictPick(id){
  const s=String(id||'');
  const w=D.tab==='terms'
    ?D.terms.find(x=>x._tid===s)
    :(D.tab==='acad'?D.acad:D.words).find(x=>x.id===s);
  if(!w)return;
  D.opened=w;
  buddyEvent('dict_pick',w);
  if(ctx.cur==='dictionary'&&matchMedia('(min-width:768px)').matches)redraw();else go('word');
}
export function dictFilterToggle(open){D.filterOpen=!!open}
export function dictPage(delta){const pages=Math.max(1,Math.ceil(dictFiltered().length/PAGE));D.page=Math.min(pages-1,Math.max(0,D.page+Number(delta||0)));const el=ctx.view?.querySelector('#res');if(el&&ctx.cur==='dictionary'&&D.ready){el.innerHTML=results();el.querySelector('.scroll-pane')?.scrollTo?.({top:0});return}redraw()}
export async function dictReset(targetEl=null){
  const needReload=D.letter!=='Tất cả';
  D.query='';D.letter='Tất cả';D.topic='Tất cả';D.pos='Tất cả';D.cefr='Tất cả';D.page=0;
  if(needReload){
    await withLoading({
      key:'dict:reset',
      block:false,
      message:'Đang tải lại kho từ vựng…',
      targetEl,
      lockSelector:'[data-act=dclr]',
      fn:()=>dictLoad()
    });
  }
  if(ctx.cur==='dictionary')redraw();
}
export async function dictAddReview(id,targetEl=null){
  if(!id)return;
  await withLoading({
    key:'dict:addrev:'+id,
    block:false,
    targetEl,
    lockSelector:`[data-act=addrev][data-arg="${CSS.escape(String(id))}"]`,
    fn:async()=>{
      markSeen(ctx.progress,id);
      if(ctx.progress.words[id])ctx.progress.words[id].due=Date.now();
      await writeProgress(ctx.progress);
      ctx.stats=stats(ctx.progress);
      toast({type:'success',title:'Đã thêm vào bộ ôn tập'});
      if(ctx.cur==='dictionary'||ctx.cur==='word')redraw();
    }
  });
}
export const dictState=D;
