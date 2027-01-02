// Roadmap, Grammar (+ 150 Irregular Verbs), Listening (+ TTS queue), Reading, Speaking, Writing.
import {reg,go} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {grammarLessons,listeningLibrary,readingLibraryActive,irregularVerbs,speakingBank,writingPrompts,placementDiagnostic,alphabetSounds,foundationListening,foundationReading,loadJSON} from '../data/loader.js';
import {writeProgress,stats} from '../data/progress.js';
import {head,chips,bar,speakWord,speakSequence,pauseSpeak,resumeSpeak,stopSpeak,getTtsSupport,subscribeTtsVoices,empty,loading,badData,buildAiPrompt,openGoogleAiHandoff,PART_DIRECTIONS,buildListeningAudioParts,scoreListeningAnswer,renderListeningQuestion,validateListeningQuestionModel,listeningTopicLabel,formatExplanationHtml,posLabel,isValidPerm,randomPerm,getListeningQuestionText,isListeningReleaseEligible,WSG_CHOICE_ORDER_REV,LEGACY_PRESERVED_REV,SUPPORTED_CHOICE_ORDER_REVS,getQuestionChoiceRevision,validateChoiceRevisionCompatibility,validateListeningCorpusCompatibility,isWsGMigrationTarget,buildWsGChoiceIndexMap,isListeningCompatError} from './shared.js';
import {buddyEvent} from '../ui/buddy.js';
import {getSession,setSession,flushSessions,restoreSessionMemory,states} from './sessions.js';
import {recordQuestionReview,questionReviewKey,questionFingerprint,migrateGrammarReviewBank,migrateListeningReviewBank,migrateReadingReviewBank,isReadingMigrationBlocked,getReadingMigrationError} from './review-bank.js';
import {getResolvedGrammarQuestions} from './grammar-overrides.js';
import {ctx,redraw} from './screens.js';
import {withLoading,nextToken,isLatestToken} from '../ui/loading.js';



const HL_TOKEN_RE=/(?:(?<=^|[\s(\[,:;])(?:'[^'\n]{1,40}'|"[^"\n]{1,40}"|“[^”\n]{1,40}”))|\b(?:dấu hiệu|nhận biết|thường đi với|đứng trước|đứng sau|trước danh từ|sau linking verbs|cuối câu|đầu câu)\b|\b(?:chỉ|không dùng|ngoại trừ|bắt buộc|luôn|số ít|số nhiều|quá khứ|hiện tại|tương lai|bị động|chủ động|đếm được|không đếm được)\b|\((?:S|V|O|N|n|v|adj|adv|prep|conj)\)|\b(?:Adj|Adv|Prep|Conj|Modal|V-ing|V-ed|V3|to V|danh từ|động từ|tính từ|trạng từ|giới từ|liên từ|chủ ngữ|tân ngữ)\b/gi;
const HL_CUE_TEST=/^(?:'|"|“|dấu hiệu|nhận biết|thường đi với|đứng trước|đứng sau|trước danh từ|sau linking verbs|cuối câu|đầu câu)/i;
const HL_SCOPE_TEST=/^(?:chỉ|không dùng|ngoại trừ|bắt buộc|luôn|số ít|số nhiều|quá khứ|hiện tại|tương lai|bị động|chủ động|đếm được|không đếm được)$/i;
function hlText(txt){
  const raw=String(txt||'');
  let out='',last=0;
  HL_TOKEN_RE.lastIndex=0;
  for(const m of raw.matchAll(HL_TOKEN_RE)){
    const idx=m.index??0,tok=m[0];
    if(idx>last)out+=esc(raw.slice(last,idx));
    const cls=HL_CUE_TEST.test(tok)?'hl-cue':HL_SCOPE_TEST.test(tok)?'hl-scope':'hl-pos';
    out+=`<span class="${cls}">${esc(tok)}</span>`;
    last=idx+tok.length;
  }
  if(last<raw.length)out+=esc(raw.slice(last));
  return out;
}
const PART_MAP={s:'Chủ ngữ (S)',o:'Tân ngữ (O)',v:'Động từ (V)',n:'Danh từ',adj:'Tính từ',adv:'Trạng từ',prep:'Giới từ',conj:'Liên từ',a:'Mạo từ',an:'Mạo từ'};
function partLabel(p){
  const k=String(p||'').trim();
  return PART_MAP[k.toLowerCase()]||posLabel(k)||k;
}
const FORMULA_TOK_RE=/\b(?:V\s*\((?:bare|s\/es|số nhiều|số ít)\)|N\s*\((?:số nhiều(?:\s*\/\s*không đếm được)?|số ít|đếm được[^)\n]{0,20})\)|O\s*\((?:người|vật)\))|\b(?:V-ing|V-ed|V2\/ed|V3\/ed|to V|V0|V1|V2|V3|base verb|past participle|singular verb|plural verb|Linking verb|Verb|Subject pronoun|Plural subject|Singular subject|Subject|S1|S2|S|object pronoun|singular countable noun|singular count noun|countable plural|countable|uncountable noun|uncountable|plural noun|singular noun|noun phrase|Main Noun|Modifier Noun|Uncountable Noun|Object|Noun|O|N1|N2|N|Adjective|Adj|Adverb|Adv|possessive determiner|Determiner|a\/an|the|an|a|some|much|many|fewer|less|enough|another|others|other|Wh-word|Aux|Modal|Prep|Conj|preposition|had been|will have|will be|have\/has|do\/does|am\/is\/are|did|will|had|have|has|be|been|if-clause|main clause|relative clause|independent clause|clause)\b|\([^()\n]{1,56}\)|->|[+→≠=/]/g;
const FORMULA_EXPLANATORY_PAREN=/^\((?:defining|people|things|possession|place|meaning-dependent|will \/ imperative|people\/things[^)]*|KHÔNG[^)]*|A và B[^)]*)\)$|[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
function gfTokenClass(tok){
  if(/^\((?:bare|s\/es)\)$/i.test(tok))return 'gf-tok gf-v';
  if(/^V\s*\(/i.test(tok))return 'gf-tok gf-v';
  if(/^(?:N|O)\s*\(/i.test(tok))return 'gf-tok gf-n';
  if(/^\(/.test(tok))return FORMULA_EXPLANATORY_PAREN.test(tok)?'gf-note':'gf-opt';
  if(/^(?:\+|→|->|≠|=|\/)$/.test(tok))return 'gf-op';
  const low=tok.toLowerCase().replace(/\s+/g,' ');
  if(/^(?:s|s1|s2|subject|subject pronoun|plural subject|singular subject)$/.test(low))return 'gf-tok gf-s';
  if(/^(?:v|v0|v1|v2|v3|v2\/ed|v3\/ed|v-ing|v-ed|to v|verb|base verb|past participle|singular verb|plural verb|linking verb|aux|modal|had been|will have|will be|have\/has|do\/does|am\/is\/are|did|will|had|have|has|be|been)$/.test(low))return 'gf-tok gf-v';
  if(/^(?:o|object|object pronoun|n|n1|n2|noun|main noun|modifier noun|uncountable noun|uncountable|singular countable noun|singular count noun|countable plural|countable|plural noun|singular noun|noun phrase)$/.test(low))return 'gf-tok gf-n';
  if(/^(?:adj|adjective)$/.test(low))return 'gf-tok gf-adj';
  if(/^(?:adv|adverb)$/.test(low))return 'gf-tok gf-adv';
  if(tok!=='A'&&/^(?:determiner|possessive determiner|a\/an|the|an|a|some|much|many|fewer|less|enough|another|others|other)$/.test(low))return 'gf-tok gf-det';
  return 'gf-tok gf-prep';
}
function hlFormula(txt){
  const raw=String(txt||'');
  let out='',last=0;
  FORMULA_TOK_RE.lastIndex=0;
  for(const m of raw.matchAll(FORMULA_TOK_RE)){
    const idx=m.index??0,tok=m[0];
    if(idx>last)out+=esc(raw.slice(last,idx));
    const display=tok==='->'?'→':tok;
    out+=`<span class="${gfTokenClass(tok)}">${esc(display)}</span>`;
    last=idx+tok.length;
  }
  if(last<raw.length)out+=esc(raw.slice(last));
  return out;
}
function renderGrammarFormulaBlock(formula){
  const raw=String(formula||'').trim();
  if(!raw)return '';
  const parts=raw.split(/\s*[·|]\s*/).map(s=>s.trim()).filter(Boolean);
  const title=parts.length>1?'Các cấu trúc trong bài':'Công thức chính';
  const rows=parts.map((part,idx)=>{
    const colon=part.match(/^([^:]{1,26}):\s*(.+)$/);
    const lbl=colon?colon[1].trim():'';
    const body=colon?colon[2].trim():part;
    return `<div class="gf-item">${parts.length>1?`<span class="gf-idx" aria-hidden="true">${idx+1}</span>`:''}<div class="gf-body">${lbl?`<span class="gf-label">${esc(lbl)}</span>`:''}<code class="gf-expr">${hlFormula(body)}</code></div></div>`;
  }).join('');
  return `<div class="gf-wrap">
    <div class="row sp" style="margin-bottom:6px"><h3>${title}</h3>${parts.length>1?`<span class="badge">${parts.length} cấu trúc</span>`:''}</div>
    <div class="gf-list">${rows}</div>
    <details class="gf-legend-box">
      <summary>Chú giải ký hiệu &amp; từ loại</summary>
      <div class="gf-glossary">
        <span><b class="gf-tok gf-s">S</b> Chủ ngữ</span>
        <span><b class="gf-tok gf-v">V</b> Động từ (V0/V1 nguyên mẫu · V(s/es) · V2/ed · V3 · to V / V-ing)</span>
        <span><b class="gf-tok gf-n">O / N</b> Tân ngữ / Danh từ</span>
        <span><b class="gf-tok gf-adj">Adj</b> Tính từ</span>
        <span><b class="gf-tok gf-adv">Adv</b> Trạng từ</span>
        <span><b class="gf-tok gf-det">Det</b> Từ hạn định / Mạo từ (a/an/the)</span>
        <span><b class="gf-tok gf-prep">Prep / Conj</b> Giới từ / Liên từ / Mệnh đề</span>
        <span><b class="gf-opt">(tùy chọn)</b> Thành phần có thể lược bỏ</span>
        <span><b class="gf-note">(ghi chú)</b> Chú thích ngữ nghĩa / điều kiện</span>
        <span><b class="gf-op">+ / → ≠</b> Kết hợp · chọn 1 dạng · suy ra · phân biệt</span>
      </div>
    </details>
  </div>`;
}
function hlPartCls(part){
  const p=String(part||'').toLowerCase();
  if(/^(v|verb|động)/.test(p))return 'hl-ok';
  if(/^(adj|tính)/.test(p))return 'hl-scope';
  if(/^(adv|trạng|cue|dấu)/.test(p))return 'hl-cue';
  return 'hl-pos';
}

function lessonStatus(doneMap, scoreMap, id, partialMap=null){
  if(!doneMap?.[id]){
    const part=partialMap?.[id];
    if(part&&part.total){
      return {attr:'data-status="warn"', badge:`<span class="badge badge-warn">Đang làm ${part.answered||0}/${part.total}</span>`, mark:'… '};
    }
    return {attr:'', badge:'', mark:''};
  }
  const sc=scoreMap?.[id];
  if(!sc || !sc.total) return {attr:'', badge:'<span class="badge">✓ Đã làm</span>', mark:'✓ '};
  if(sc.correct>=sc.total) return {attr:'data-status="ok"', badge:'<span class="badge badge-ok">✓ 100%</span>', mark:'✓ '};
  if(sc.correct>0) return {attr:'data-status="warn"', badge:`<span class="badge badge-warn">! ${sc.correct}/${sc.total}</span>`, mark:'! '};
  return {attr:'data-status="err"', badge:`<span class="badge badge-err">✕ 0/${sc.total}</span>`, mark:'✕ '};
}

/* ================= Roadmap — learning-path + PRE-A1 Foundation + Placement Diagnostic ================= */
const R={tab:'tracks',level:'Tất cả',tracks:[],sel:null,ans:{},found:{sub:'alpha',idx:0,ans:{},showScript:{},alpha:[],listening:[],reading:[],err:''},diag:null,diagAns:{},diagDone:false,ready:false,err:null};
export async function roadmapLoad(){
  const tok=nextToken('roadmap');
  R.ready=false;R.err=null;R.found.err='';
  try{
    const files=['pre-a1-a1.json','b1-c1.json'];
    const tracks=[];
    for(const f of files){try{const j=await loadJSON('data/learning-path/'+f,true);tracks.push({id:f,title:j.title,desc:j.description,level:(j.track||''),lessons:j.lessons||[]})}catch(e){console.warn('track failed',f,e)}}
    if(!isLatestToken('roadmap',tok))return;
    R.tracks=tracks;
    if(!R.diag){try{const d=await placementDiagnostic();if(!isLatestToken('roadmap',tok))return;R.diag=d}catch{}}
    const [alphaRes,fLisRes,fReadRes]=await Promise.allSettled([
      R.found.alpha.length?Promise.resolve({letters:R.found.alpha}):alphabetSounds(),
      R.found.listening.length?Promise.resolve({clips:R.found.listening}):foundationListening(),
      R.found.reading.length?Promise.resolve({passages:R.found.reading}):foundationReading()
    ]);
    if(!isLatestToken('roadmap',tok))return;
    if(alphaRes.status==='fulfilled')R.found.alpha=Array.isArray(alphaRes.value?.letters)?alphaRes.value.letters:[];
    if(fLisRes.status==='fulfilled')R.found.listening=Array.isArray(fLisRes.value?.clips)?fLisRes.value.clips:[];
    if(fReadRes.status==='fulfilled')R.found.reading=Array.isArray(fReadRes.value?.passages)?fReadRes.value.passages:[];
    if(!R.found.alpha.length&&!R.found.listening.length&&!R.found.reading.length){
      R.found.err='Chưa tải được dữ liệu Nền tảng PRE-A1. Hãy kiểm tra kết nối mạng và thử lại.';
    }
    if(ctx.progress?.roadmapAns)R.ans={...ctx.progress.roadmapAns};
    if(ctx.progress?.roadmapSel)R.sel=ctx.progress.roadmapSel;
    if(ctx.progress?.foundationAns&&typeof ctx.progress.foundationAns==='object')R.found.ans={...ctx.progress.foundationAns};
    if(ctx.progress?.placement){
      R.diagAns={...(ctx.progress.placement.ans||{})};
      R.diagDone=!!ctx.progress.placement.done;
    }
    if(!R.tracks.length&&!R.diag){R.err='Không tải được dữ liệu lộ trình. Vui lòng kiểm tra kết nối và thử lại.';R.ready=false}
    else{R.ready=true}
  }catch(e){
    if(!isLatestToken('roadmap',tok))return;
    R.err=String(e?.message||e);R.ready=false;
  }
}
const LV_OPTS=['Tất cả','PRE-A1','A1','A2','B1','B2','C1'];
reg('roadmap',{title:'Lộ trình học',render:()=>{
  const tabLabel=R.tab==='diag'?'Kiểm tra đầu vào':R.tab==='found'?'Nền tảng PRE-A1':'Lộ trình theo cấp độ';
  let body='';
  if(!R.ready)body=R.err?badData('Không tải được lộ trình học.',R.err):loading('Đang nạp lộ trình…');
  else if(R.tab==='diag'){
    const qs=R.diag?.questions||[];
    if(!qs.length)body=empty('Chưa có bài kiểm tra đầu vào','Không tải được dữ liệu placement-diagnostic.json.');
    else{
      const doneCount=Object.keys(R.diagAns).length;
      const score=qs.filter((q,i)=>R.diagAns[i]===q.answerIndex).length;
      const estCefr=score>=17?'B2-C1':score>=12?'B1':score>=7?'A2':'PRE-A1 / A1';
      body=`<div class="card stack"><h3>Kiểm tra nhanh đầu vào (${qs.length} câu)</h3><p class="mut sm">Đã trả lời ${doneCount}/${qs.length} câu.</p>
      ${R.diagDone?`<div class="card tint stack"><b>Kết quả: ${score}/${qs.length} câu đúng · Gợi ý bắt đầu: ${estCefr}</b><button class="btn" data-act="plreset">Làm lại</button></div>`:''}
      ${qs.map((q,i)=>`<div class="stack" style="gap:6px;padding-top:8px;border-top:1px solid var(--bd)"><b>Câu ${i+1}: ${esc(q.question||q.prompt||'')}</b><div class="chips">${(q.choices||[]).map((c,ci)=>`<button class="chip ${R.diagDone?(ci===q.answerIndex?'done':R.diagAns[i]===ci?'mk':''):''}" data-act="plans" data-arg="${i}:${ci}" aria-pressed="${R.diagAns[i]===ci}">${'ABCD'[ci]}. ${esc(c)}</button>`).join('')}</div></div>`).join('')}
      ${R.diagDone?'':`<div class="row"><button class="btn p" data-act="plsub" ${doneCount?'':'disabled'}>Xem gợi ý cấp độ</button></div>`}
      </div>`;
    }
  }else if(R.tab==='found'){
    body=renderFoundationTab();
  }else{
    const ts=R.tracks.filter(t=>R.level==='Tất cả'||t.lessons.some(l=>l.level===R.level));
    const allLessons=R.tracks.flatMap(t=>t.lessons||[]);
    const selLesson=allLessons.find(l=>l.id===R.sel)||null;
    const lessonQuestions=l=>{
      const qb=(l.questionBank||[]).map((q,i)=>({...q,_qid:`${l.id}:qb:${i}`}));
      const app=l.applicationTask?[{question:l.applicationTask.prompt,choices:l.applicationTask.choices,answerIndex:l.applicationTask.answerIndex,rationale:l.applicationTask.rationale,_qid:`${l.id}:app`}]:[];
      return [...qb,...app];
    };
    const renderLessonDetail=l=>{
      if(!l)return '';
      const qs=lessonQuestions(l),sc=ctx.progress?.roadmapScore?.[l.id];
      const pct=sc?.pct||0;
      return `<section class="card stack" style="border-color:var(--blue)">
        <div class="row sp"><span class="badge">${esc(l.level||'')} · Tự động: ${pct}%</span><button class="btn sm" data-act="rsel" data-arg="">Đóng ✕</button></div>
        <h3 class="wrap">${esc(l.title)}</h3>
        ${l.objective?`<p class="mut sm wrap">${esc(l.objective)}</p>`:''}
        ${l.focus?`<div class="hl-formula">${esc(l.focus)}</div>`:''}
        ${l.explanation?`<p class="sm wrap" style="line-height:1.6">${hlText(l.explanation)}</p>`:''}
        ${(l.examples||[]).length?`<div class="stack" style="gap:6px"><b>Ví dụ:</b>${l.examples.slice(0,3).map(e=>`<div class="sm"><p class="wrap"><b>${esc(e.en)}</b></p>${e.vi?`<p class="mut wrap">${esc(e.vi)}</p>`:''}</div>`).join('')}</div>`:''}
        ${l.tip?`<div class="card tint sm"><b>Mẹo:</b> ${esc(l.tip)}</div>`:''}
        ${qs.length?`<div class="stack" style="gap:8px"><div class="row sp"><b>Kiểm tra tiến độ (${qs.length} câu · đạt ≥80% tự ghi nhận hoàn thành)</b><span class="sm mut">${sc?`${sc.correct}/${sc.total} (${sc.pct}%)`:'Chưa làm'}</span></div>${qs.map((q,qi)=>{const picked=R.ans[q._qid];return `<div class="card tint stack" style="gap:6px"><b class="sm">${qi+1}. ${esc(q.question||'')}</b><div class="chips">${(q.choices||[]).map((ch,ci)=>`<button class="chip ${picked!==undefined?(ci===q.answerIndex?'done':picked===ci?'mk':''):''}" data-act="rans" data-arg="${esc(l.id)}|${esc(q._qid)}|${ci}" aria-pressed="${picked===ci}">${'ABCD'[ci]}. ${esc(ch)}</button>`).join('')}</div>${picked!==undefined&&q.rationale?`<small class="mut wrap">${esc(q.rationale)}</small>`:''}</div>`}).join('')}</div>`:''}
      </section>`;
    };
    body=ts.length?`<div class="stack">${selLesson?renderLessonDetail(selLesson):''}${ts.map(t=>{
      const filteredLessons=t.lessons.filter(l=>R.level==='Tất cả'||l.level===R.level);
      const n=filteredLessons.length,done=filteredLessons.filter(l=>ctx.progress?.roadmap?.[l.id]).length;
      const trackPct=n?Math.round(filteredLessons.reduce((sum,l)=>sum+(ctx.progress?.roadmapScore?.[l.id]?.pct||(ctx.progress?.roadmap?.[l.id]?100:0)),0)/n):0;
      return `<article class="card stack" style="gap:8px"><div class="row sp"><span class="badge">${esc(t.level||'')}</span><span class="sm mut">${trackPct}% · ${done}/${n} bài đạt ≥80%</span></div><h3 class="wrap">${esc(t.title)}</h3><p class="mut sm wrap">${esc(t.desc||'')}</p>${bar(trackPct,t.title)}
      <details ${selLesson&&filteredLessons.some(x=>x.id===selLesson.id)?'open':''}><summary class="btn" style="display:inline-flex">Xem ${n} bài</summary><ul class="list" style="margin-top:10px">${filteredLessons.map(l=>{
        const sc=ctx.progress?.roadmapScore?.[l.id];
        const ok=!!ctx.progress?.roadmap?.[l.id];
        const pct=sc?.pct??(ok?100:0);
        const stAttr=ok?'data-status="ok"':(sc&&sc.answered>0?(pct>0?'data-status="warn"':'data-status="err"'):'');
        const bdg=ok?`<span class="badge badge-ok">✓ ${pct}%</span>`:(sc&&sc.answered>0?`<span class="badge badge-warn">${pct}%</span>`:'<span class="badge">0% · Mở học</span>');
        return `<li><button class="item" ${stAttr} data-act="rsel" data-arg="${esc(l.id)}" ${R.sel===l.id?'aria-current="true"':''}><span class="grow wrap"><b class="sm">${esc(l.title)}</b><small>${esc(l.level||'')} · ${esc((l.objective||'').slice(0,90))}${(l.objective||'').length>90?'…':''}</small></span>${bdg}</button></li>`;
      }).join('')}</ul></details></article>`;
    }).join('')}</div>`:empty('Chưa có chặng ở cấp độ này','Hãy chọn cấp độ khác.');
  }
  return `${head('Lộ trình học','Các chặng học theo cấp độ, từ nền tảng đến nâng cao.')}<div class="stack">${chips('Chế độ lộ trình',['Lộ trình theo cấp độ','Nền tảng PRE-A1','Kiểm tra đầu vào'],tabLabel,'rtab')}${R.tab==='tracks'?chips('Cấp độ',LV_OPTS,R.level,'rlevel'):''}${body}<div class="card warn stack"><h3>Về cấp độ CEFR</h3><p class="mut sm">Phân loại cấp độ trong dữ liệu là ước lượng biên tập, dùng để gợi ý điểm bắt đầu — không phải chứng chỉ CEFR hay ETS.</p></div></div>`;
}});
export function roadmapTab(v){R.tab=v.includes('Kiểm tra')?'diag':v.includes('Nền tảng')?'found':'tracks';redraw()}
export function roadmapLevel(v){R.level=v;redraw()}
export async function roadmapToggle(id){roadmapSelect(id)}
export function roadmapSelect(id){R.sel=(!id||R.sel===id)?null:id;ctx.progress.roadmapSel=R.sel;writeProgress(ctx.progress).catch(()=>{});redraw()}
export async function roadmapAns(arg){
  const [lid,qid,ciStr]=String(arg||'').split('|');
  const ci=Number(ciStr);
  if(!lid||!qid||!Number.isFinite(ci))return;
  R.ans[qid]=ci;
  const l=R.tracks.flatMap(t=>t.lessons||[]).find(x=>x.id===lid);
  if(l){
    const qs=[...(l.questionBank||[]).map((q,i)=>({...q,_qid:`${l.id}:qb:${i}`})),...(l.applicationTask?[{question:l.applicationTask.prompt,choices:l.applicationTask.choices,answerIndex:l.applicationTask.answerIndex,explanation:l.applicationTask.rationale||'',_qid:`${l.id}:app`}]:[])];
    const targetQ=qs.find(q=>q._qid===qid);
    if(targetQ&&Array.isArray(targetQ.choices)&&Number.isInteger(targetQ.answerIndex)){
      recordQuestionReview(questionReviewKey('roadmap',lid,0,{...targetQ,id:qid}),{
        kind:'roadmap',
        sourceId:lid,
        sourceTitle:l.title,
        topic:l.level||'',
        prompt:targetQ.question||'',
        choices:targetQ.choices,
        answerIndex:targetQ.answerIndex,
        explanation:targetQ.explanation||targetQ.rationale||'',
        questionId:qid,
        fingerprint:questionFingerprint(targetQ)
      },ci===targetQ.answerIndex);
    }
    const answered=qs.filter(q=>R.ans[q._qid]!==undefined).length;
    const correct=qs.filter(q=>R.ans[q._qid]===q.answerIndex).length;
    const total=qs.length||1;
    const pct=Math.round(correct/total*100);
    ctx.progress.roadmapAns={...R.ans};
    ctx.progress.roadmapScore=ctx.progress.roadmapScore||{};
    ctx.progress.roadmapScore[lid]={answered,correct,total,pct};
    ctx.progress.roadmap=ctx.progress.roadmap||{};
    if(pct>=80)ctx.progress.roadmap[lid]=Date.now();
    else delete ctx.progress.roadmap[lid];
    await writeProgress(ctx.progress);
    ctx.stats=stats(ctx.progress);
  }
  redraw();
}
function renderFoundationTab(){
  const sub=R.found.sub||'alpha';
  const navBar=(len,label)=>`<div class="row sp lesson-nav-bar"><button class="btn" data-act="fnav" data-arg="-1" ${R.found.idx?'':'disabled'}>← ${esc(label)} trước</button><span class="sm mut">${Math.min(R.found.idx+1,len)} / ${len}</span><button class="btn" data-act="fnav" data-arg="1" ${R.found.idx<len-1?'':'disabled'}>${esc(label)} sau →</button></div>`;
  const renderQs=(qs,prefix)=>{
    if(!qs.length)return '';
    return `<div class="stack" style="gap:8px">${qs.map((q,qi)=>{
      const key=`${prefix}:${q.id||qi}`;
      const picked=R.found.ans[key];
      const answered=picked!==undefined;
      return `<div class="card tint stack" style="gap:6px"><b class="sm">${qi+1}. ${esc(q.prompt||q.question||'')}</b><div class="chips wrap-chips">${(q.choices||[]).map((ch,ci)=>`<button class="chip ${answered?(ci===q.answerIndex?'ok':(picked===ci?'bad':'')):''}" data-act="fans" data-arg="${esc(key)}|${ci}" aria-pressed="${picked===ci}">${'ABCD'[ci]||ci+1}. ${esc(ch)}</button>`).join('')}</div>${answered&&q.rationale?`<small class="mut wrap">${esc(q.rationale)}</small>`:''}</div>`;
    }).join('')}</div>`;
  };
  let content='';
  if(R.found.err&&!R.found.alpha.length&&!R.found.listening.length&&!R.found.reading.length){
    content=badData('Chưa tải được dữ liệu Nền tảng PRE-A1.',R.found.err);
  }else if(sub==='alpha'){
    const list=R.found.alpha||[];
    if(!list.length)content=empty('Chưa có dữ liệu bảng chữ cái','Hãy kết nối mạng để tải alphabet-sounds.json.');
    else{
      const idx=Math.min(Math.max(0,R.found.idx),list.length-1);
      const item=list[idx];
      content=`${navBar(list.length,'Chữ')}
      <div class="card tint stack">
        <div class="row sp">
          <div><span style="font-size:2rem;font-weight:800">${esc(item.letter)} ${esc(item.lowercase||'')}</span> <span class="badge">${esc(item.letterNameIpa||'')}</span></div>
          <button class="btn sm" data-act="speak" data-arg="${esc(item.letter+'. '+item.exampleWord)}">${icon('lis',16,'currentColor')} Nghe chữ &amp; từ mẫu</button>
        </div>
        <div class="sm"><b>Âm tiêu biểu:</b> <code>${esc(item.focusSound||'')}</code> · <b>Từ mẫu:</b> <b>${esc(item.exampleWord||'')}</b> ${esc(item.exampleIpa||'')} — ${esc(item.exampleMeaning||'')}</div>
        ${item.note?`<p class="sm mut wrap">${esc(item.note)}</p>`:''}
        ${item.tip?`<p class="sm wrap"><b>Mẹo:</b> ${esc(item.tip)}</p>`:''}
      </div>
      <div class="chips wrap-chips">${list.map((x,i)=>`<button class="chip ${i===idx?'done':''}" data-act="fnav" data-arg="set:${i}" aria-pressed="${i===idx}">${esc(x.letter)}</button>`).join('')}</div>`;
    }
  }else if(sub==='listening'){
    const list=R.found.listening||[];
    if(!list.length)content=empty('Chưa có bài nghe nền tảng','Hãy kết nối mạng để tải foundation-listening.json.');
    else{
      const idx=Math.min(Math.max(0,R.found.idx),list.length-1);
      const item=list[idx];
      const qs=Array.isArray(item.questions)?item.questions:[];
      const allAnswered=qs.length>0&&qs.every((q,qi)=>R.found.ans[`fl:${item.id||idx}:${q.id||qi}`]!==undefined);
      content=`${navBar(list.length,'Bài')}
      <div class="card tint stack">
        <div class="row sp"><h4 class="wrap">${esc(item.title||item.id)}</h4><span class="badge">${esc(item.level||'PRE-A1')}</span></div>
        <div class="row"><button class="btn p sm" data-act="speak" data-arg="${esc(item.script||'')}">${icon('lis',16,'currentColor')} Nghe đoạn ngắn (TTS)</button></div>
        <details ${allAnswered?'open':''}><summary class="btn sm" style="display:inline-flex">Xem văn bản (script)</summary><p class="sm wrap" style="margin-top:8px;line-height:1.6">${esc(item.script||'')}</p></details>
      </div>
      ${renderQs(qs,`fl:${item.id||idx}`)}`;
    }
  }else{
    const list=R.found.reading||[];
    if(!list.length)content=empty('Chưa có bài đọc nền tảng','Hãy kết nối mạng để tải foundation-reading.json.');
    else{
      const idx=Math.min(Math.max(0,R.found.idx),list.length-1);
      const item=list[idx];
      const qs=Array.isArray(item.questions)?item.questions:[];
      content=`${navBar(list.length,'Bài')}
      <div class="card tint stack">
        <div class="row sp"><h4 class="wrap">${esc(item.title||item.id)}</h4><span class="badge">${esc(item.level||'PRE-A1')}</span></div>
        <p class="sm wrap" style="white-space:pre-line;line-height:1.65">${esc(item.text||'')}</p>
        ${(item.tips||[]).length?`<ul class="report-list mut">${item.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
      </div>
      ${renderQs(qs,`fr:${item.id||idx}`)}`;
    }
  }
  const subLabel=sub==='listening'?'Nghe ngắn (36 bài)':sub==='reading'?'Đọc ngắn (23 bài)':'Bảng chữ cái (26 chữ)';
  return `<div class="card stack"><h3>Nền tảng PRE-A1</h3><p class="mut sm">Luyện bảng chữ cái, âm cơ bản, nghe ngắn và đọc ngắn trực tiếp từ dữ liệu foundation (tự luyện, chưa áp dụng ngưỡng chứng nhận CEFR/ETS).</p>${chips('Phần nền tảng',['Bảng chữ cái (26 chữ)','Nghe ngắn (36 bài)','Đọc ngắn (23 bài)'],subLabel,'fsub')}${content}</div>`;
}
export function foundSub(v){
  const s=String(v||'').toLowerCase();
  R.found.sub=(s.includes('nghe')||s==='listening')?'listening':(s.includes('đọc')||s==='reading')?'reading':'alpha';
  R.found.idx=0;
  redraw();
}
export function foundNav(d){
  const str=String(d??'');
  const len=R.found.sub==='listening'?R.found.listening.length:R.found.sub==='reading'?R.found.reading.length:R.found.alpha.length;
  if(str.startsWith('set:'))R.found.idx=Math.min(Math.max(0,Number(str.slice(4))||0),Math.max(0,len-1));
  else R.found.idx=Math.min(Math.max(0,R.found.idx+Number(d||0)),Math.max(0,len-1));
  redraw();
}
export function foundAns(v){
  const raw=String(v||'');
  const sep=raw.lastIndexOf('|');
  if(sep>0){
    const key=raw.slice(0,sep),ci=Number(raw.slice(sep+1));
    if(key&&Number.isFinite(ci)){
      R.found.ans[key]=ci;
      ctx.progress.foundationAns={...R.found.ans};
      writeProgress(ctx.progress).catch(()=>{});
    }
  }else{
    R.found.ans[R.found.idx]=v;
  }
  redraw();
}
function savePlacement(){
  const qs=R.diag?.questions||[];
  const score=qs.filter((q,i)=>R.diagAns[i]===q.answerIndex).length;
  const cefr=score>=17?'B2-C1':score>=12?'B1':score>=7?'A2':'PRE-A1 / A1';
  ctx.progress.placement={ans:{...R.diagAns},done:R.diagDone,score,total:qs.length,cefr,at:Date.now()};
  writeProgress(ctx.progress).catch(()=>{});
}
export function placementAns(arg){const [i,c]=String(arg).split(':').map(Number);R.diagAns[i]=c;savePlacement();redraw()}
export function placementSubmit(){R.diagDone=true;savePlacement();redraw()}
export function placementReset(){R.diagAns={};R.diagDone=false;ctx.progress.placement=null;writeProgress(ctx.progress).catch(()=>{});redraw()}

/* ================= Grammar — 154 lessons + 150 Irregular Verbs ================= */
const G={tab:'lessons',cat:'Tất cả',q:'',sel:null,lessons:[],verbs:[],ans:{},attemptSeq:{},attemptLogged:{},exAns:{},exAttemptSeq:{},exAttemptLogged:{},ready:false,err:null};
let cats=null;
const GCAT={SENTENCE:'Câu',VERB:'Động từ',TENSE:'Thì',CLAUSE:'Mệnh đề',MODIFIER:'Từ bổ nghĩa',WORD:'Từ loại',OTHER:'Khác'};
const GCAT_REV=Object.fromEntries(Object.entries(GCAT).map(([k,v])=>[v,k]));

const LISTENING_PARTS=['Part 1','Part 2','Part 3','Part 4'];
function clonePlain(v){return JSON.parse(JSON.stringify(v))}
function isPlainRec(v){return Boolean(v&&typeof v==='object'&&!Array.isArray(v))}
function sameAnswerMap(a,b){
  if(!isPlainRec(a)||!isPlainRec(b))return false;
  const ka=Object.keys(a).filter(k=>a[k]!==undefined&&a[k]!==null);
  const kb=Object.keys(b).filter(k=>b[k]!==undefined&&b[k]!==null);
  if(ka.length!==kb.length)return false;
  return ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&a[k]===b[k]);
}
function listeningSessionObj(create=false){
  let s=getSession('listening');
  if(!s&&!create)return null;
  if(!s||typeof s!=='object')s={state:states.ACTIVE,part:L.part,todo:L.todo,idx:L.idx,qi:L.qi,rate:L.rate,directions:L.directions,viewTab:L.viewTab,p2Perms:{},answeredByItem:{},confirmedByItem:{},itemChoiceRevs:{}};
  if(!s.p2Perms||typeof s.p2Perms!=='object'||Array.isArray(s.p2Perms))s.p2Perms={};
  if(!s.answeredByItem||typeof s.answeredByItem!=='object'||Array.isArray(s.answeredByItem))s.answeredByItem={};
  if(!s.confirmedByItem||typeof s.confirmedByItem!=='object'||Array.isArray(s.confirmedByItem))s.confirmedByItem={};
  if(!s.itemChoiceRevs||typeof s.itemChoiceRevs!=='object'||Array.isArray(s.itemChoiceRevs))s.itemChoiceRevs={};
  return s;
}
function syncListeningSession(extra={}){
  const curIt=currentListening();
  const s=listeningSessionObj(true);
  s.part=L.part;
  s.todo=L.todo;
  s.idx=L.idx;
  s.qi=L.qi;
  s.rate=L.rate;
  s.directions=L.directions;
  s.viewTab=L.viewTab;
  if(curIt?.id){
    s.itemId=curIt.id;
    const qs=curIt.questions||[];
    if(Object.keys(L.answered||{}).length){
      s.answeredByItem[curIt.id]={...L.answered};
      const revs=isPlainRec(s.itemChoiceRevs[curIt.id])?{...s.itemChoiceRevs[curIt.id]}:{};
      qs.forEach((q,qi)=>{
        if(L.answered[qi]!==undefined&&L.answered[qi]!==null){
          const qRev=getQuestionChoiceRevision(q);
          if(qRev)revs[qi]=qRev;
        }
      });
      if(Object.keys(revs).length)s.itemChoiceRevs[curIt.id]=revs;
    }else{
      delete s.answeredByItem[curIt.id];
      if(!curIt.questions?.some((_,qi)=>Array.isArray(s.p2Perms?.['L:'+curIt.id+':'+qi]))){
        delete s.itemChoiceRevs[curIt.id];
      }
    }
    if(L.confirmed)s.confirmedByItem[curIt.id]=true;
    else delete s.confirmedByItem[curIt.id];
  }
  Object.assign(s,extra);
  setSession('listening',s);
  return s;
}
function restoreItemStateFromSession(it){
  const s=listeningSessionObj(false);
  if(!it||!s){L.answered={};L.confirmed=false;return}
  const rawAns=s.answeredByItem?.[it.id];
  L.answered=(rawAns&&typeof rawAns==='object'&&!Array.isArray(rawAns))?{...rawAns}:{};
  L.confirmed=!!s.confirmedByItem?.[it.id];
}
function listeningChoicePerm(it, qi){
  const ch=it?.questions?.[qi]?.choices||[];
  if(!it||it.part==='Part 1')return ch.map((_,i)=>i);
  if(it.part==='Part 2'){
    if(ch.length<2)return ch.map((_,i)=>i);
    const key='L:'+it.id+':'+qi;
    const s=listeningSessionObj(true);
    if(isValidPerm(s.p2Perms[key],ch.length)){
      const qRev=getQuestionChoiceRevision(it.questions[qi]);
      if(qRev&&(!s.itemChoiceRevs[it.id]||s.itemChoiceRevs[it.id][qi]===undefined)){
        s.itemChoiceRevs[it.id]={...(s.itemChoiceRevs[it.id]||{}),[qi]:qRev};
        setSession('listening',s);
      }
      return s.p2Perms[key];
    }
    const perm=randomPerm(ch.length);
    s.p2Perms[key]=perm;
    const qRev=getQuestionChoiceRevision(it.questions[qi]);
    if(qRev){
      s.itemChoiceRevs[it.id]={...(s.itemChoiceRevs[it.id]||{}),[qi]:qRev};
    }
    if(!s.state)s.state=states.ACTIVE;
    setSession('listening',s);
    return perm;
  }
  return displayPerm('L:'+it.id+':'+qi,ch.length);
}
export function migrateListeningSession(rawSession, listeningItems){
  if(!isPlainRec(rawSession)){
    return {ok:true,session:rawSession,changed:false,migratedPassages:[],blockedPassages:[],legacyPromoted:false,legacyConflict:false,legacyCleaned:false};
  }
  const s=clonePlain(rawSession);
  if(!isPlainRec(s.p2Perms))s.p2Perms={};
  if(!isPlainRec(s.answeredByItem))s.answeredByItem={};
  if(!isPlainRec(s.confirmedByItem))s.confirmedByItem={};
  if(!isPlainRec(s.itemChoiceRevs))s.itemChoiceRevs={};

  const byPid=new Map();
  if(Array.isArray(listeningItems)){
    for(const it of listeningItems){if(it?.id)byPid.set(it.id,it)}
  }

  let changed=false;
  let legacyPromoted=false;
  let legacyConflict=false;
  let canDeleteLegacyAnswered=false;
  let canDeleteLegacyConfirmed=false;
  let promotedPid=null;

  const hasLegacyAns=Object.prototype.hasOwnProperty.call(s,'answered')&&s.answered!==undefined;
  const hasLegacyConf=Object.prototype.hasOwnProperty.call(s,'confirmed')&&s.confirmed!==undefined;
  const targetPid=(typeof s.itemId==='string'&&s.itemId.trim()&&byPid.has(s.itemId.trim()))?s.itemId.trim():null;

  if(hasLegacyAns){
    if(targetPid&&isPlainRec(s.answered)){
      if(!isPlainRec(s.answeredByItem[targetPid])){
        s.answeredByItem[targetPid]=clonePlain(s.answered);
        legacyPromoted=true;
        promotedPid=targetPid;
        canDeleteLegacyAnswered=true;
        changed=true;
      }else if(sameAnswerMap(s.answeredByItem[targetPid],s.answered)){
        canDeleteLegacyAnswered=true;
      }else{
        legacyConflict=true;
      }
    }else if(targetPid&&s.answered===null){
      canDeleteLegacyAnswered=true;
    }else{
      legacyConflict=true;
    }
  }

  if(hasLegacyConf){
    if(targetPid&&typeof s.confirmed==='boolean'){
      const curConf=s.confirmedByItem[targetPid];
      if(curConf===undefined){
        if(s.confirmed)s.confirmedByItem[targetPid]=true;
        legacyPromoted=true;
        canDeleteLegacyConfirmed=true;
        changed=true;
      }else if(Boolean(curConf)===s.confirmed){
        canDeleteLegacyConfirmed=true;
      }else{
        legacyConflict=true;
      }
    }else if(targetPid&&s.confirmed===null){
      canDeleteLegacyConfirmed=true;
    }else{
      legacyConflict=true;
    }
  }

  const refPids=new Set();
  for(const pid of Object.keys(s.answeredByItem))refPids.add(pid);
  for(const pid of Object.keys(s.confirmedByItem))refPids.add(pid);
  for(const pk of Object.keys(s.p2Perms)){
    const m=pk.match(/^L:([^:]+):(\d+)$/);
    if(m)refPids.add(m[1]);
  }

  const migratedPassages=[];
  const blockedPassages=[];

  for(const pid of refPids){
    const it=byPid.get(pid);
    if(!it)continue;
    const qs=Array.isArray(it.questions)?it.questions:[];
    const hasAnsObj=isPlainRec(s.answeredByItem[pid]);
    const workAns=hasAnsObj?clonePlain(s.answeredByItem[pid]):null;
    const workRevs=isPlainRec(s.itemChoiceRevs[pid])?clonePlain(s.itemChoiceRevs[pid]):{};
    const workPerms={};
    for(let qi=0;qi<qs.length;qi++){
      const pKey='L:'+pid+':'+qi;
      if(Object.prototype.hasOwnProperty.call(s.p2Perms,pKey)){
        workPerms[pKey]=clonePlain(s.p2Perms[pKey]);
      }
    }

    let passageFailed=false;
    let passageFailReason='';
    let passageModified=false;

    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      const pKey='L:'+pid+':'+qi;
      const hasSavedAns=Boolean(workAns&&Object.prototype.hasOwnProperty.call(workAns,String(qi))&&workAns[qi]!==undefined&&workAns[qi]!==null);
      const hasSavedPerm=Object.prototype.hasOwnProperty.call(workPerms,pKey)&&workPerms[pKey]!==undefined;
      if(!hasSavedAns&&!hasSavedPerm)continue;

      const qCompat=validateChoiceRevisionCompatibility(q);
      if(!qCompat.ok){
        passageFailed=true;
        passageFailReason=qCompat.reason;
        break;
      }

      const savedRevRaw=workRevs[qi]??workRevs[String(qi)];
      if(savedRevRaw!==undefined&&savedRevRaw!==null){
        if(typeof savedRevRaw!=='string'||!SUPPORTED_CHOICE_ORDER_REVS.has(savedRevRaw)){
          passageFailed=true;
          passageFailReason='unknown_saved_question_revision';
          break;
        }
      }

      const savedRev=(savedRevRaw===undefined||savedRevRaw===null||savedRevRaw==='')?null:savedRevRaw;
      const liveRev=qCompat.revision;
      const nChoices=Array.isArray(q?.choices)?q.choices.length:0;

      if(isWsGMigrationTarget(q)){
        if(savedRev===WSG_CHOICE_ORDER_REV){
          continue; // Already at 2.96.7: never double-migrate.
        }
        if(savedRev===LEGACY_PRESERVED_REV){
          passageFailed=true;
          passageFailReason='incompatible_2_17_0_to_2_96_7';
          break;
        }
        const mapRes=buildWsGChoiceIndexMap(q);
        if(!mapRes.ok){
          passageFailed=true;
          passageFailReason=mapRes.reason;
          break;
        }
        if(hasSavedAns){
          const oldOi=workAns[qi];
          if(!Number.isInteger(oldOi)||oldOi<0||oldOi>=mapRes.oldToNew.length){
            passageFailed=true;
            passageFailReason='invalid_saved_answer_index';
            break;
          }
          workAns[qi]=mapRes.oldToNew[oldOi];
          passageModified=true;
        }
        if(hasSavedPerm){
          const oldPerm=workPerms[pKey];
          if(!isValidPerm(oldPerm,nChoices)){
            passageFailed=true;
            passageFailReason='invalid_saved_p2_perm';
            break;
          }
          const newPerm=oldPerm.map(oldOi=>mapRes.oldToNew[oldOi]);
          if(!isValidPerm(newPerm,nChoices)){
            passageFailed=true;
            passageFailReason='remapped_p2_perm_invalid';
            break;
          }
          workPerms[pKey]=newPerm;
          passageModified=true;
        }
        workRevs[qi]=WSG_CHOICE_ORDER_REV;
        passageModified=true;
      }else{
        if(savedRev===WSG_CHOICE_ORDER_REV){
          // Saved state is newer (2.96.7) than current data (2.96.6/2.17.0): fail closed!
          passageFailed=true;
          passageFailReason='saved_revision_newer_than_live_data';
          break;
        }
        if(!savedRev&&liveRev){
          workRevs[qi]=liveRev;
          passageModified=true;
        }
      }
    }

    if(passageFailed){
      // All-or-nothing rollback for this passage: revert promotion if it belonged to this failed passage!
      if(promotedPid===pid){
        delete s.answeredByItem[pid];
        if(hasLegacyConf&&!isPlainRec(rawSession.confirmedByItem?.[pid]))delete s.confirmedByItem[pid];
        canDeleteLegacyAnswered=false;
        canDeleteLegacyConfirmed=false;
        legacyPromoted=false;
      }
      blockedPassages.push({pid,reason:passageFailReason});
      continue;
    }

    if(passageModified){
      if(workAns)s.answeredByItem[pid]=workAns;
      for(const [pk,pv] of Object.entries(workPerms))s.p2Perms[pk]=pv;
      if(Object.keys(workRevs).length)s.itemChoiceRevs[pid]=workRevs;
      changed=true;
      migratedPassages.push(pid);
    }
  }

  let legacyCleaned=false;
  if(!legacyConflict){
    if(hasLegacyAns&&canDeleteLegacyAnswered){delete s.answered;legacyCleaned=true;changed=true;}
    if(hasLegacyConf&&canDeleteLegacyConfirmed){delete s.confirmed;legacyCleaned=true;changed=true;}
  }

  return {
    ok:blockedPassages.length===0,
    session:s,
    changed,
    migratedPassages,
    blockedPassages,
    legacyPromoted,
    legacyConflict,
    legacyCleaned
  };
}
export function resetListeningRuntimeState(){
  stopListeningAudio({clearError:true});
  L.idx=0;L.qi=0;L.answered={};L.confirmed=false;L.items=null;L.ready=false;L.err=null;
}
function displayPerm(key, n){
  const arr=Array.from({length:n},(_,i)=>i);
  if(n<2)return arr;
  let h=2166136261;
  const s=String(key||'');
  for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  for(let i=n-1;i>0;i--){
    h=(Math.imul(h,1664525)+1013904223)>>>0;
    const j=h%(i+1);
    const t=arr[i];arr[i]=arr[j];arr[j]=t;
  }
  return arr;
}

export async function grammarLoad(){
  const tok=nextToken('grammar');
  G.ready=false;G.err=null;
  try{
    const [ls,vs]=await Promise.all([grammarLessons(),G.verbs.length?Promise.resolve(G.verbs):irregularVerbs().catch(()=>[])]);
    if(!isLatestToken('grammar',tok))return;
    G.lessons=ls;G.verbs=vs;
    try{migrateGrammarReviewBank(G.lessons)}catch{}
    cats=[...new Set(G.lessons.map(l=>l.category))];G.ready=true;
  }catch(e){
    if(!isLatestToken('grammar',tok))return;
    G.err=String(e?.message||e);G.ready=false;
  }
}
reg('grammar',{title:'Ngữ pháp',render:()=>{
  if(G.err)return `${head('Ngữ pháp','Tìm bài học, xem công thức và ví dụ.')}${badData('Không tải được dữ liệu ngữ pháp.',G.err)}`;
  if(!G.ready)return `${head('Ngữ pháp','Tìm bài học, xem công thức và ví dụ.')}${loading('Đang nạp bài học…')}`;
  const tabLabel=G.tab==='verbs'?'150 Động từ bất quy tắc':'Bài học ngữ pháp';
  if(G.tab==='verbs'){
    return `${head('Ngữ pháp & Động từ bất quy tắc',`${G.verbs.length} động từ bất quy tắc thường gặp trong TOEIC.`)}
    <div class="stack">${chips('Mục ngữ pháp',['Bài học ngữ pháp','150 Động từ bất quy tắc'],tabLabel,'gtab')}
    <input class="field" type="search" data-in="gq" value="${esc(G.q)}" aria-label="Tìm động từ" placeholder="Tìm động từ (V1 hoặc nghĩa)…">
    <div id="gres" class="scroll-pane" aria-live="polite">${renderVerbsList()}</div></div>`;
  }
  const ls=grammarFiltered();
  if(G.sel==null&&ls.length)G.sel=ls[0].id;
  const cur=G.lessons.find(l=>l.id===G.sel);
  return `${head('Ngữ pháp',`${G.lessons.length} bài học với công thức, giải thích và ví dụ.`)}
  <div class="stack">${chips('Mục ngữ pháp',['Bài học ngữ pháp','150 Động từ bất quy tắc'],tabLabel,'gtab')}
  <div class="grid split"><div class="stack">
    <input class="field" type="search" data-in="gq" value="${esc(G.q)}" aria-label="Tìm bài ngữ pháp" placeholder="Tìm bài học ngữ pháp…">
    ${chips('Loại',['Tất cả',...(cats||[]).map(c=>GCAT[c]||c)],G.cat==='Tất cả'?'Tất cả':GCAT[G.cat]||G.cat,'gcat')}
    <div id="gres" class="scroll-pane" aria-live="polite">${renderLessonsList(ls)}</div>
  </div>
  <div class="pane pane-sticky">${cur?grammarCard(cur):'<div class="empty card"><b>Chọn một bài học</b></div>'}</div></div></div>`;
}});

function grammarFiltered(){
  const q=G.q.trim().toLowerCase();
  return G.lessons.filter(l=>(G.cat==='Tất cả'||l.category===G.cat)&&(!q||l.title.toLowerCase().includes(q)||(l.summary||'').toLowerCase().includes(q)));
}
function renderLessonsList(ls){
  return `<ul class="list">${ls.length?ls.map(l=>{
    const st=lessonStatus(ctx.progress?.grammar,ctx.progress?.grammarScore,l.id,ctx.progress?.grammarPartial);
    return `<li><button class="item" ${st.attr} data-act="gsel" data-arg="${esc(l.id)}" ${G.sel===l.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(l.title)}</b><small>${esc(GCAT[l.category]||l.category||'')} · ${esc(l.level||'')}</small></span>${st.badge||icon('arr',15)}</button></li>`;
  }).join(''):`<li>${empty('Không có bài phù hợp','Thử từ khóa khác hoặc xóa bộ lọc.','<button class="btn" data-act="gclr">Xóa tìm kiếm</button>')}</li>`}</ul>`;
}
function renderVerbsList(){
  const q=G.q.trim().toLowerCase();
  const vs=G.verbs.filter(v=>!q||String(v.base||v.v1||'').toLowerCase().includes(q)||String(v.meaning_vi||v.meaning||'').toLowerCase().includes(q));
  return `<ul class="list">${vs.map(v=>`<li><button class="item" data-act="speak" data-arg="${esc((v.base||v.v1||'')+', '+(v.past||v.v2||'')+', '+(v.participle||v.v3||''))}"><span class="grow wrap"><b>${esc(v.base||v.v1||'')} · ${esc(v.past||v.v2||'')} · ${esc(v.participle||v.v3||'')}</b><small>${esc(v.meaning_vi||v.meaning||'')}</small></span>${icon('lis',16,'currentColor')}</button></li>`).join('')}</ul>`;
}

function grammarLessonQuestions(l){
  return getResolvedGrammarQuestions(l);
}
function grammarLessonExercises(l){
  return Array.isArray(l?.exercises)?l.exercises:[];
}
function getGrammarExChoice(l, ei){
  const exs=grammarLessonExercises(l);
  const q=exs[+ei];
  if(!l||!q)return undefined;
  const exKey=q.id||String(ei);
  const memKey=l.id+':'+ei;
  if(G.exAns[memKey]!==undefined)return G.exAns[memKey];
  const saved=ctx.progress?.grammarExercises?.[l.id]?.[exKey];
  if(typeof saved==='number'&&Number.isInteger(saved))return saved;
  return undefined;
}
function renderGrammarExercises(l){
  const exs=grammarLessonExercises(l);
  if(!exs.length)return '';
  const ansCnt=exs.filter((q,ei)=>getGrammarExChoice(l,ei)!==undefined).length;
  const rightCnt=exs.filter((q,ei)=>getGrammarExChoice(l,ei)===q.answerIndex).length;
  return `<div id="gram-exercises" class="stack" style="gap:10px;border-top:1px solid #d5e2f9;padding-top:12px"><div class="row sp"><h3>Bài tập nền tảng (${exs.length} câu)</h3><div class="row" style="gap:8px"><span class="sm mut">Đã trả lời ${ansCnt}/${exs.length} câu${ansCnt>0?` · Đúng ${rightCnt}/${ansCnt}`:''}</span>${ansCnt>0?`<button type="button" class="btn" data-act="gexreset" data-arg="${esc(l.id)}">Làm lại phần nền tảng</button>`:''}</div></div>${exs.map((q,ei)=>{
    const picked=getGrammarExChoice(l,ei);
    const answered=picked!==undefined;
    const isOk=answered&&picked===q.answerIndex;
    const ch=q.choices||[];
    const perm=displayPerm('GEX:'+l.id+':'+ei,ch.length);
    const stem=q.question||q.sentence||q.prompt||'';
    const ansExp=String(q.explanation||q.answerExplanation||'').trim();
    const choiceExps=Array.isArray(q.choiceExplanations)&&q.choiceExplanations.length===ch.length?q.choiceExplanations:null;
    const gRule=String(q.grammarRule||'').trim();
    const qTip=String(q.tip||'').trim();
    const hasExp=!!(ansExp||(choiceExps&&choiceExps.some(Boolean))||gRule||qTip);
    const expBlockHtml=(answered&&hasExp)
      ?formatExplanationHtml(q,{perm,userChoice:picked,hlFn:hlText,includeTip:true,dedupeLetterLines:true})
      :'';
    return `<div class="card tint stack" data-gram-ex="${ei}" style="gap:8px">
      <div class="row sp" style="align-items:flex-start"><b class="sm grow wrap">Nền tảng ${ei+1}: ${esc(stem)}</b>${answered?`<span class="badge ${isOk?'badge-ok':'badge-err'}">${isOk?'✓ Đúng':'✕ Sai'}</span>`:''}</div>
      <div class="chips wrap-chips">${perm.map((oi,di)=>{
        const cls=answered?(oi===q.answerIndex?'ok':(picked===oi?'bad':'')):'';
        return `<button class="chip ${cls}" data-act="gexans" data-arg="${esc(l.id)}:${ei}:${oi}" ${answered?'disabled':''} aria-pressed="${picked===oi}">${'ABCD'[di]||di+1}. ${esc(ch[oi])}</button>`;
      }).join('')}</div>
      ${answered&&hasExp?`<div class="sm mut wrap" data-gram-ex-exp="${ei}" style="line-height:1.55;border-top:1px solid #d5e2f9;padding-top:6px">${expBlockHtml}</div>`:''}
    </div>`;
  }).join('')}</div>`;
}
function renderGrammarQuiz(l){
  const shown=grammarLessonQuestions(l);
  if(!shown.length)return '';
  const ansCnt=shown.filter((q,qi)=>G.ans[l.id+':'+qi]!==undefined).length;
  const rightCnt=shown.filter((q,qi)=>G.ans[l.id+':'+qi]===q.answerIndex).length;
  return `<div id="gram-quiz" class="stack" style="gap:10px"><div class="row sp"><h3>Bài tập nhanh (${shown.length} câu)</h3><div class="row" style="gap:8px"><span class="sm mut">Đã trả lời ${ansCnt}/${shown.length} câu${ansCnt>0?` · Đúng ${rightCnt}/${ansCnt}`:''}</span>${ansCnt>0?`<button type="button" class="btn" data-act="greset" data-arg="${esc(l.id)}">Làm lại bài tập</button>`:''}</div></div>${shown.map((q,qi)=>{
    const picked=G.ans[l.id+':'+qi];
    const answered=picked!==undefined;
    const isOk=answered&&picked===q.answerIndex;
    const ch=q.choices||[];
    const perm=displayPerm('G:'+l.id+':'+qi,ch.length);
    const stem=q.question||q.sentence||q.prompt||'';
    const ansExp=String(q.explanation||q.answerExplanation||'').trim();
    const choiceExps=Array.isArray(q.choiceExplanations)&&q.choiceExplanations.length===ch.length?q.choiceExplanations:null;
    const gRule=String(q.grammarRule||'').trim();
    const qTip=String(q.tip||'').trim();
    const hasExp=!!(ansExp||(choiceExps&&choiceExps.some(Boolean))||gRule||qTip);
    const expBlockHtml=(answered&&hasExp)
      ?formatExplanationHtml(q,{perm,userChoice:picked,hlFn:hlText,includeTip:true,dedupeLetterLines:true})
      :'';
    return `<div class="card tint stack" data-gram-q="${qi}" style="gap:8px">
      <div class="row sp" style="align-items:flex-start"><b class="sm grow wrap">Câu ${qi+1}: ${esc(stem)}</b>${answered?`<span class="badge ${isOk?'badge-ok':'badge-err'}">${isOk?'✓ Đúng':'✕ Sai'}</span>`:''}</div>
      <div class="chips wrap-chips">${perm.map((oi,di)=>{
        const cls=answered?(oi===q.answerIndex?'ok':(picked===oi?'bad':'')):'';
        return `<button class="chip ${cls}" data-act="gans" data-arg="${esc(l.id)}:${qi}:${oi}" ${answered?'disabled':''} aria-pressed="${picked===oi}">${'ABCD'[di]||di+1}. ${esc(ch[oi])}</button>`;
      }).join('')}</div>
      ${answered&&hasExp?`<div class="sm mut wrap" data-gram-exp="${qi}" style="line-height:1.55;border-top:1px solid #d5e2f9;padding-top:6px">${expBlockHtml}</div>`:''}
    </div>`;
  }).join('')}</div>`;
}
function grammarCard(l){
  const st=lessonStatus(ctx.progress?.grammar,ctx.progress?.grammarScore,l.id,ctx.progress?.grammarPartial);
  const tips=Array.isArray(l.tips)?l.tips.filter(Boolean):(l.tip?[l.tip]:[]);
  return `<article class="card stack" ${st.attr}><div class="row sp"><span class="badge">${esc(GCAT[l.category]||l.category||'')} · ${esc(l.level||'')}</span>${st.badge}</div><h2 class="wrap">${esc(l.title)}</h2>
  <p class="mut wrap">${esc(l.summary||'')}</p>
  <div class="hl-legend sm"><span class="hl-pill hl-cue">Nhận biết</span><span class="hl-pill hl-scope">Phạm vi / Tính từ</span><span class="hl-pill hl-pos">Từ loại / Cấu trúc</span><span class="hl-pill hl-ok">Động từ / Phù hợp</span></div>
  ${l.formula?renderGrammarFormulaBlock(l.formula):''}
  ${l.explanation?`<div><h3>Giải thích</h3><p class="wrap sm" style="line-height:1.65">${hlText(l.explanation)}</p></div>`:''}
  ${tips.length?`<div class="card tint sm stack" style="gap:4px"><b>Mẹo học &amp; ghi nhớ nhanh</b><ul class="report-list">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}
  ${(l.examples||[]).length?`<div><h3>Ví dụ &amp; Phân tích</h3>${l.examples.slice(0,5).map(e=>`<div style="margin-top:10px"><p class="wrap"><b>${esc(e.en)}</b></p><p class="mut sm wrap">${esc(e.vi)}</p>${(e.breakdown||[]).length?`<div class="hl-bd-list">${e.breakdown.map(b=>`<span class="hl-pill ${hlPartCls(b.part)}">${esc(partLabel(b.part))}: ${esc(b.text)} = ${esc(b.meaning)}</span>`).join('')}</div>`:''}</div>`).join('')}</div>`:''}
  ${renderGrammarQuiz(l)}
  ${renderGrammarExercises(l)}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(l.examples?.[0]?.en||l.title)}">${icon('lis',17,'currentColor')} Nghe ví dụ</button><button class="btn p" data-act="gdone">${ctx.progress?.grammar?.[l.id]?'✓ Đã hoàn thành':'Đánh dấu đã học'}</button><button class="btn" data-act="ai" data-arg="grammar">✨ Hỏi Google AI</button></div></article>`;
}
export function grammarTab(v){G.tab=v.includes('Động từ')?'verbs':'lessons';redraw()}
function recordGrammarAttempt(l, qi, chosen){
  const q=grammarLessonQuestions(l)[+qi];
  if(!l||!q||typeof q.answerIndex!=='number')return false;
  const seq=G.attemptSeq[l.id]||0;
  const attemptKey=`${l.id}:${qi}:${seq}`;
  if(G.attemptLogged[attemptKey])return false;
  G.attemptLogged[attemptKey]=true;
  const ok=Number(chosen)===q.answerIndex;
  recordQuestionReview(questionReviewKey('grammar',l.id,+qi,q),{
    kind:'grammar',
    sourceId:l.id,
    sourceTitle:l.title,
    grammarCategory:l.category||'',
    grammarLevel:l.level||'',
    topic:l.title,
    prompt:q.question||q.sentence||q.prompt||'',
    choices:q.choices||[],
    answerIndex:q.answerIndex,
    explanation:q.explanation||q.answerExplanation||'',
    answerExplanation:q.answerExplanation||q.explanation||'',
    choiceExplanations:Array.isArray(q.choiceExplanations)?q.choiceExplanations:null,
    grammarRule:q.grammarRule||'',
    tip:q.tip||'',
    questionId:q.id||'',
    contentVersion:Number.isInteger(q.contentVersion)?q.contentVersion:1,
    legacySrsKey:typeof q.legacySrsKey==='string'?q.legacySrsKey:'',
    fingerprint:questionFingerprint(q)
  },ok);
  buddyEvent(ok?'right':'wrong',{kind:'grammar',sourceId:l.id,sourceTitle:l.title,category:l.category});
  return ok;
}
function recordGrammarExAttempt(l, ei, chosen){
  const q=grammarLessonExercises(l)[+ei];
  if(!l||!q||typeof q.answerIndex!=='number')return false;
  const seq=G.exAttemptSeq[l.id]||0;
  const attemptKey=`${l.id}:${ei}:${seq}`;
  if(G.exAttemptLogged[attemptKey])return false;
  G.exAttemptLogged[attemptKey]=true;
  const ok=Number(chosen)===q.answerIndex;
  recordQuestionReview(questionReviewKey('grammar-ex',l.id,+ei,q),{
    kind:'grammar-ex',
    sourceId:l.id,
    sourceTitle:l.title,
    grammarCategory:l.category||'',
    grammarLevel:l.level||'',
    topic:l.title,
    prompt:q.question||q.sentence||q.prompt||'',
    choices:q.choices||[],
    answerIndex:q.answerIndex,
    explanation:q.explanation||q.answerExplanation||'',
    answerExplanation:q.answerExplanation||q.explanation||'',
    choiceExplanations:Array.isArray(q.choiceExplanations)?q.choiceExplanations:null,
    grammarRule:q.grammarRule||'',
    tip:q.tip||'',
    questionId:q.id||`${l.id}-ex-${+ei+1}`,
    fingerprint:questionFingerprint(q)
  },ok);
  buddyEvent(ok?'right':'wrong',{kind:'grammar-ex',sourceId:l.id,sourceTitle:l.title,category:l.category});
  return ok;
}
function openGrammarModal(id){
  const l=G.lessons.find(x=>x.id===id);if(!l)return;
  modal({title:l.title,html:grammarCard(l),cls:'gram-dlg'});
  const dlg=document.querySelector('dialog.gram-dlg[open]');
  if(!dlg)return;
  dlg.addEventListener('click',async e=>{
    const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
    const act=b.dataset.act,arg=b.dataset.arg;
    if(act==='gans'){
      const [lid,qi,ci]=String(arg).split(':');
      const ansKey=lid+':'+qi;
      if(G.ans[ansKey]!==undefined)return;
      G.ans[ansKey]=Number(ci);
      recordGrammarAttempt(l,qi,ci);
      const box=dlg.querySelector('#gram-quiz');
      if(box){box.outerHTML=renderGrammarQuiz(l);dlg.querySelector(`[data-act="gans"][data-arg="${CSS.escape(arg)}"]`)?.focus?.({preventScroll:true})}
    }else if(act==='greset'){
      grammarReset(arg||l.id,dlg);
    }else if(act==='gexans'){
      const [lid,ei,ci]=String(arg).split(':');
      await grammarExAns(lid+':'+ei+':'+ci,dlg);
    }else if(act==='gexreset'){
      await grammarExReset(arg||l.id,dlg);
    }else if(act==='gdone'){
      const doneId=grammarDone(l.id);
      if(doneId){
        await writeProgress(ctx.progress);
        ctx.stats=stats(ctx.progress);
        const bd=dlg.querySelector('.bd');
        if(bd)bd.innerHTML=grammarCard(l);
        redraw();
      }
    }else if(act==='speak'){
      speakWord(arg);
    }else if(act==='ai'){
      openGoogleAiHandoff(buildAiPrompt('grammar',l));
    }
  });
}
export function grammarSelect(id){
  G.sel=id;redraw();
  if(typeof matchMedia==='function'&&matchMedia('(max-width: 767.98px)').matches)openGrammarModal(id);
}
export function grammarFocusLesson(id){
  G.tab='lessons';G.cat='Tất cả';G.q='';
  if(id)G.sel=id;
  if(ctx.cur!=='grammar')go('grammar');
  else redraw();
}
export function grammarCategory(v){G.cat=v==='Tất cả'?'Tất cả':(GCAT_REV[v]||v);redraw()}
export const grammarCat=grammarCategory;
export function grammarQuery(v){G.q=v;const el=ctx.view?.querySelector('#gres');if(el&&ctx.cur==='grammar'&&G.ready){el.innerHTML=G.tab==='verbs'?renderVerbsList():renderLessonsList(grammarFiltered());return}redraw()}
export function grammarClear(){G.q='';G.cat='Tất cả';redraw()}
export function grammarReset(id, dlg=null){
  const tid=id||G.sel;
  if(!tid)return;
  const prefix=tid+':';
  Object.keys(G.ans).forEach(k=>{if(k.startsWith(prefix))delete G.ans[k]});
  G.attemptSeq[tid]=(G.attemptSeq[tid]||0)+1;
  const l=G.lessons.find(x=>x.id===tid);
  if(dlg&&l){
    const box=dlg.querySelector('#gram-quiz');
    if(box)box.outerHTML=renderGrammarQuiz(l);
    return;
  }
  const box=ctx.view?.querySelector('#gram-quiz');
  if(box&&l&&ctx.cur==='grammar'){box.outerHTML=renderGrammarQuiz(l);return}
  redraw();
}
export function grammarAns(arg){
  const [id,qi,ci]=String(arg).split(':');
  const ansKey=id+':'+qi;
  if(G.ans[ansKey]!==undefined)return;
  G.ans[ansKey]=Number(ci);
  const l=G.lessons.find(x=>x.id===id);
  if(l)recordGrammarAttempt(l,qi,ci);
  const box=ctx.view?.querySelector('#gram-quiz');
  if(box&&l&&ctx.cur==='grammar'){box.outerHTML=renderGrammarQuiz(l);const btn=ctx.view?.querySelector(`[data-act="gans"][data-arg="${CSS.escape(arg)}"]`);btn?.focus?.({preventScroll:true});return}redraw();
}
export async function grammarExAns(arg, dlg=null){
  const [id,ei,ci]=String(arg).split(':');
  const l=G.lessons.find(x=>x.id===id);
  if(!l)return;
  const exs=grammarLessonExercises(l);
  const q=exs[+ei];
  if(!q)return;
  if(getGrammarExChoice(l,ei)!==undefined)return;
  const picked=Number(ci);
  G.exAns[id+':'+ei]=picked;
  ctx.progress.grammarExercises=ctx.progress.grammarExercises||{};
  ctx.progress.grammarExercises[id]=ctx.progress.grammarExercises[id]||{};
  ctx.progress.grammarExercises[id][q.id||String(ei)]=picked;
  recordGrammarExAttempt(l,ei,picked);
  try{await writeProgress(ctx.progress)}catch{}
  const root=dlg||ctx.view;
  const box=root?.querySelector('#gram-exercises');
  if(box&&(dlg||ctx.cur==='grammar')){box.outerHTML=renderGrammarExercises(l);const btn=root?.querySelector(`[data-act="gexans"][data-arg="${CSS.escape(arg)}"]`);btn?.focus?.({preventScroll:true});return}redraw();
}
export async function grammarExReset(id, dlg=null){
  const tid=id||G.sel;
  if(!tid)return;
  const prefix=tid+':';
  Object.keys(G.exAns).forEach(k=>{if(k.startsWith(prefix))delete G.exAns[k]});
  if(ctx.progress?.grammarExercises?.[tid])delete ctx.progress.grammarExercises[tid];
  G.exAttemptSeq[tid]=(G.exAttemptSeq[tid]||0)+1;
  try{await writeProgress(ctx.progress)}catch{}
  const l=G.lessons.find(x=>x.id===tid);
  const root=dlg||ctx.view;
  const box=root?.querySelector('#gram-exercises');
  if(box&&l&&(dlg||ctx.cur==='grammar')){box.outerHTML=renderGrammarExercises(l);return}
  redraw();
}
export function grammarDone(targetId=null){
  const id=targetId||G.sel;
  if(!id)return null;
  const l=G.lessons.find(x=>x.id===id);
  const qs=grammarLessonQuestions(l);
  ctx.progress.grammar=ctx.progress.grammar||{};
  ctx.progress.grammarScore=ctx.progress.grammarScore||{};
  ctx.progress.grammarPartial=ctx.progress.grammarPartial||{};
  const answeredCount=qs.filter((q,qi)=>G.ans[id+':'+qi]!==undefined).length;
  const correct=qs.filter((q,qi)=>G.ans[id+':'+qi]===q.answerIndex).length;
  const wrong=answeredCount-correct;
  if(qs.length&&answeredCount===0){
    toast({type:'info',title:'Chưa trả lời câu hỏi',msg:`Hãy làm hết ${qs.length} câu bài tập nhanh để đánh dấu hoàn thành bài học.`});
    return null;
  }
  if(qs.length&&answeredCount<qs.length){
    ctx.progress.grammarPartial[id]={answered:answeredCount,correct,wrong,total:qs.length,at:Date.now()};
    toast({type:'warning',title:'Chưa hoàn thành hết câu hỏi',msg:`Bạn mới trả lời ${answeredCount}/${qs.length} câu. Hãy làm hết để hoàn thành bài (tiến độ dở đã được lưu).`});
    if(wrong>=2)buddyEvent('grammar_weakness_detected',{id,title:l?.title||id,wrong});
    return id;
  }
  delete ctx.progress.grammarPartial[id];
  ctx.progress.grammar[id]=Date.now();
  if(qs.length){
    ctx.progress.grammarScore[id]={correct,total:qs.length};
    if(wrong>=2)buddyEvent('grammar_weakness_detected',{id,title:l?.title||id,wrong});
    else buddyEvent('grammar_done');
  }else{
    delete ctx.progress.grammarScore[id];
    buddyEvent('grammar_done');
  }
  return id;
}

//* ================= Listening — 335 items + TTS sequence queue ================= */
const L={part:'Part 1',todo:'Tất cả',idx:0,qi:0,playing:false,paused:false,ttsStatus:'idle',ttsError:'',ttsErrorCode:'',ttsStep:0,ttsTotal:0,ttsSpeaker:'',answered:{},confirmed:false,rate:1,directions:true,viewTab:'player',items:null,ready:false,err:null};
let stopTtsVoiceSub=null;
function pairTranscriptTranslations(segs, trans){
  const t=String(trans||'').replace(/\r\n?/g,'\n').trim();
  if(!segs.length)return [];
  if(segs.length===1)return [t];
  if(segs.length===4&&/\bA\.\s/.test(t)&&/\bB\.\s/.test(t)){
    const parts=t.split(/(?=\b[A-D]\.\s)/).map(x=>x.trim()).filter(Boolean);
    if(parts.length===4)return parts;
  }
  const lines=t.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  if(lines.length===segs.length)return lines;
  const speakerParts=t.split(/(?=(?:Nữ|Nam|Người phụ nữ|Người đàn ông|Người dẫn|Phát thanh viên|Man|Woman|Narrator)\s*:)/).map(x=>x.trim()).filter(Boolean);
  if(speakerParts.length===segs.length)return speakerParts;
  const dashParts=t.split(/\s+-\s+/).map(x=>x.trim()).filter(Boolean);
  if(dashParts.length===segs.length)return dashParts;
  const sents=t.split(/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean);
  if(sents.length===segs.length)return sents;
  return segs.map((s,i)=>s.translation||s.vi||(i===segs.length-1?t:''));
}
export async function listeningLoad(){
  const tok=nextToken('listening');
  L.ready=false;L.err=null;
  if(!stopTtsVoiceSub){
    stopTtsVoiceSub=subscribeTtsVoices(()=>{if(ctx.cur==='listening'&&L.ready)redraw()});
  }
  try{
    const raw=await listeningLibrary();
    if(!isLatestToken('listening',tok))return;
    const compat=validateListeningCorpusCompatibility(raw);
    if(!compat.ok){
      L.items=[];
      L.err=`Dữ liệu Listening chứa phiên bản lựa chọn chưa tương thích (${compat.incompatible[0]?.revision||'unknown'}). Hãy tải lại ứng dụng để cập nhật phiên bản mới nhất.`;
      L.ready=false;
      toast({type:'warning',id:'sw-compat',title:'Cần cập nhật ứng dụng',msg:L.err,action:'Tải lại',onAction:()=>location.reload()});
      return;
    }
    try{migrateListeningReviewBank(raw)}catch(migErr){
      L.items=[];
      L.err=`Không thể nâng cấp khóa ôn tập Listening (${migErr?.message||migErr}). Dữ liệu gốc vẫn được giữ nguyên.`;
      L.ready=false;
      toast({type:'error',title:'Lỗi nâng cấp ngân hàng ôn tập',msg:L.err});
      return;
    }
    L.items=raw.filter(isListeningReleaseEligible);
    const rawSession=getSession('listening');
    if(rawSession&&typeof rawSession==='object'){
      const mig=migrateListeningSession(rawSession,raw);
      let s=rawSession;
      if(mig.changed){
        // Commit migrated session atomically before cleanup; restore pre-migration memory on write/CAS failure.
        const staged=clonePlain(mig.session);
        setSession('listening',staged);
        try{
          await flushSessions();
          s=staged;
        }catch(persistErr){
          restoreSessionMemory('listening',rawSession);
          s=rawSession;
          L.items=[];
          L.err=`Không thể lưu nâng cấp phiên nghe (${persistErr?.message||persistErr}). Dữ liệu cũ vẫn được giữ nguyên.`;
          L.ready=false;
          toast({type:'error',title:'Lỗi lưu phiên nghe',msg:L.err});
          return;
        }
      }
      if(!isLatestToken('listening',tok))return;
      const blockedSet=new Set((mig.blockedPassages||[]).map(x=>x.pid));
      if(LISTENING_PARTS.includes(s.part))L.part=s.part;
      if(['Tất cả','Chưa làm'].includes(s.todo))L.todo=s.todo;
      if(typeof s.rate==='number'&&Number.isFinite(s.rate))L.rate=s.rate;
      if(typeof s.directions==='boolean')L.directions=s.directions;
      if(s.viewTab==='player'||s.viewTab==='questions')L.viewTab=s.viewTab;
      const items=listeningFiltered();
      let foundIdx=s.itemId?items.findIndex(x=>x.id===s.itemId):-1;
      if(foundIdx<0&&typeof s.idx==='number'&&Number.isFinite(s.idx))foundIdx=Math.min(Math.max(0,s.idx),Math.max(0,items.length-1));
      L.idx=Math.max(0,foundIdx);
      const curIt=items[L.idx];
      if(curIt){
        L.qi=Math.min(Math.max(0,Number(s.qi||0)),Math.max(0,(curIt.questions?.length||1)-1));
        if(blockedSet.has(curIt.id)){
          // Do not display unmigrated indices over mismatched choices; keep saved IDB untouched.
          L.answered={};
          L.confirmed=false;
          toast({type:'warning',title:'Không thể khớp phiên bài nghe cũ',msg:'Phiên bài nghe này khác phiên bản đáp án hiện tại. Dữ liệu gốc trong máy vẫn được giữ nguyên.'});
        }else{
          restoreItemStateFromSession(curIt);
          if(curIt.part==='Part 2'){
            let permChanged=false;
            (curIt.questions||[]).forEach((q,qi)=>{
              const key='L:'+curIt.id+':'+qi,ch=q?.choices||[];
              if(ch.length>=2&&!isValidPerm(s.p2Perms?.[key],ch.length)){
                s.p2Perms[key]=randomPerm(ch.length);
                const qRev=getQuestionChoiceRevision(q);
                if(qRev){
                  if(!isPlainRec(s.itemChoiceRevs[curIt.id]))s.itemChoiceRevs[curIt.id]={};
                  s.itemChoiceRevs[curIt.id][qi]=qRev;
                }
                permChanged=true;
              }
            });
            if(permChanged)setSession('listening',s);
          }
        }
      }
    }
    L.ready=true;
  }catch(e){
    if(!isLatestToken('listening',tok))return;
    L.items=[];
    L.err=String(e?.message||e);L.ready=false;
    if(isListeningCompatError(e)){
      toast({type:'warning',id:'sw-compat',title:'Cần cập nhật ứng dụng',msg:L.err,action:'Tải lại',onAction:()=>location.reload()});
    }
  }
}
const IMG={'part1-airport-suitcase':'assets/listening/part1-airport-suitcase.jpg','part1-construction-plans':'assets/listening/part1-construction-plans.jpg','part1-laboratory-bench':'assets/listening/part1-laboratory-bench.jpg','part1-meeting-documents':'assets/listening/part1-meeting-documents.jpg','part1-office-cleaning':'assets/listening/part1-office-cleaning.jpg','part1-photocopier':'assets/listening/part1-photocopier.jpg','part1-presentation-room':'assets/listening/part1-presentation-room.jpg','part1-reception-plant':'assets/listening/part1-reception-plant.jpg','part1-restaurant-setting':'assets/listening/part1-restaurant-setting.jpg','part1-supermarket-shelf':'assets/listening/part1-supermarket-shelf.jpg','part1-technician-inspection':'assets/listening/part1-technician-inspection.jpg','part1-warehouse-box':'assets/listening/part1-warehouse-box.jpg'};
const listeningFiltered=()=>(L.items||[]).filter(x=>x.part===L.part&&(L.todo!=='Chưa làm'||!ctx.progress?.listeningDone?.[x.id]));
const isListeningTitleMasked=(it,revealed=L.confirmed)=>Boolean(it&&(it.part==='Part 1'||it.part==='Part 2')&&!revealed);
function renderTtsDisclosureHtml(){
  return `<div class="tts-disclosure sm" role="note" data-tts-disclosure="1"><b>Âm thanh tổng hợp (Synthetic TTS · Web Speech API):</b> Âm thanh luyện nghe được tổng hợp trực tiếp bằng trình duyệt (không phải file thu âm đề thi TOEIC thật). Chất lượng giọng đọc và ngữ điệu (Anh/Mỹ) tùy thuộc vào trình duyệt và gói giọng đọc trên thiết bị.</div>`;
}
function renderTtsStatusHtml(sup){
  let effStatus=L.ttsStatus;
  if(effStatus==='idle')effStatus=sup.supported?'ready':'failed';
  const badgeCls=effStatus==='failed'?'badge-err':effStatus==='playing'?'topic-tag':effStatus==='completed'?'badge-ok':effStatus==='paused'?'badge-warn':'';
  const label=effStatus==='loading'?'Đang chuẩn bị giọng đọc…':effStatus==='playing'?`Đang phát (TTS)${L.ttsTotal?` · Đoạn ${L.ttsStep}/${L.ttsTotal}`:''}`:effStatus==='paused'?`Đã tạm dừng${L.ttsTotal?` · Đoạn ${L.ttsStep}/${L.ttsTotal}`:''}`:effStatus==='completed'?'Đã phát xong lượt nghe':effStatus==='failed'?'Không phát được audio':'Sẵn sàng phát (Web Speech TTS)';
  const voiceNote=!sup.supported?'Thiết bị/trình duyệt không hỗ trợ Web Speech API.':(!sup.hasVoices?'Chưa phát hiện danh sách giọng đọc sẵn; trình duyệt sẽ thử khởi tạo khi nhấn Phát.':'');
  const errMsg=L.ttsError||(!sup.supported?'Trình duyệt/thiết bị này không hỗ trợ Web Speech API (TTS).':'');
  return `<div class="stack" style="gap:8px" data-tts-status="${esc(effStatus)}">
    <div class="tts-status-bar" role="status" aria-live="polite">
      <span class="sm"><b>Trạng thái audio:</b> <span class="badge ${badgeCls}" data-tts-badge="1">${esc(label)}</span></span>
      ${voiceNote?`<small class="mut sm">${esc(voiceNote)}</small>`:''}
    </div>
    ${(effStatus==='failed'||!sup.supported)?`<div class="tts-alert stack" style="gap:6px" role="alert" data-tts-err="1" data-tts-err-code="${esc(L.ttsErrorCode||(!sup.supported?'unsupported':'failed'))}">
      <b>Không phát được âm thanh luyện nghe (TTS)</b>
      <p class="sm">${esc(errMsg)}</p>
      <p class="sm mut">Bạn không bị tính sai hoặc đánh dấu hoàn thành do lỗi phát audio. Hãy thử trên Chrome, Edge hoặc Safari đã bật giọng đọc tiếng Anh (en-US/en-GB), kiểm tra loa thiết bị, rồi nhấn thử phát lại.</p>
      <div><button type="button" class="btn p sm" data-act="lreplay">↻ Thử phát lại</button></div>
    </div>`:''}
  </div>`;
}
reg('listening',{title:'Nghe hiểu',render:()=>{
  const sup=getTtsSupport();
  if(L.err)return `${head('Nghe hiểu','Luyện nghe theo Part 1–4.')}${badData('Không tải được thư viện nghe.',L.err)}`;
  if(!L.ready)return `${head('Nghe hiểu','Luyện nghe theo Part 1–4.')}${loading('Đang nạp bài nghe…')}`;
  if(!(L.items||[]).length){
    return `${head('Nghe hiểu','Luyện nghe theo Part 1–4 · giọng đọc tổng hợp trình duyệt (Web Speech TTS).')}<div class="stack">${renderTtsDisclosureHtml()}${empty('Thư viện Listening đang trong quá trình kiểm duyệt','Thư viện Listening đang trong quá trình kiểm duyệt. Hiện chưa có bài nghe được phê duyệt để phát hành.')}</div>`;
  }
  const items=listeningFiltered();
  if(!items.length)return `${head('Nghe hiểu',`${L.items.length} bài luyện nghe Parts 1–4 · giọng đọc tổng hợp trình duyệt (Web Speech TTS).`)}${chips('Part',['Part 1','Part 2','Part 3','Part 4'],L.part,'lpart')}${chips('Trạng thái',['Tất cả','Chưa làm'],L.todo,'ltodo')}${renderTtsDisclosureHtml()}${empty('Không còn bài nào trong bộ lọc này','Bạn đã hoàn thành hoặc hãy chuyển sang Tất cả.')}`;
  if(L.idx>=items.length)L.idx=0;
  const it=items[L.idx];
  const imgSrc=IMG[it.id]||it.photo||'';
  const img=imgSrc?`<img class="listening-image" src="${esc(imgSrc)}" alt="${esc(it.imageAlt||it.title)}" width="1448" height="1086" loading="lazy" decoding="async">`:'';
  const segs=it.segments||[],transList=pairTranscriptTranslations(segs,it.transcriptTranslation);
  const dir=PART_DIRECTIONS[it.part];
  const st=lessonStatus(ctx.progress?.listeningDone,ctx.progress?.listeningScore,it.id);
  const playControls=(L.playing||L.paused)
    ?`<button class="btn p" data-act="lpause" aria-pressed="${L.paused}">${L.paused?'▶ Tiếp tục':'⏸ Tạm dừng'}</button><button class="btn" data-act="lplay">■ Dừng</button>`
    :`<button class="btn p" data-act="lplay" aria-pressed="false">▶ Phát</button>`;
  const hideHeaderTitle=isListeningTitleMasked(it,L.confirmed);
  return `${head('Nghe hiểu',`${L.items.length} bài luyện nghe Parts 1–4 · giọng đọc tổng hợp trình duyệt (Web Speech TTS).`)}
  <div class="stack">
    ${renderTtsDisclosureHtml()}
    <div class="row sp">${chips('Part',['Part 1','Part 2','Part 3','Part 4'],L.part,'lpart')}${chips('Trạng thái',['Tất cả','Chưa làm'],L.todo,'ltodo')}</div>
    <div class="row sp lesson-nav-bar"><button class="btn" data-act="lprev" ${L.idx?'':'disabled'}>← Bài trước</button><select class="field lesson-jump" data-ch="ljump" aria-label="Chọn nhanh bài nghe">${items.map((x,i)=>{const xst=lessonStatus(ctx.progress?.listeningDone,ctx.progress?.listeningScore,x.id);const tLbl=listeningTopicLabel(x.topic);const xRev=i===L.idx?L.confirmed:!!ctx.progress?.listeningDone?.[x.id];const xMask=isListeningTitleMasked(x,xRev);const xLabel=xMask?`${tLbl} · ${x.part} · Bài ${i+1}`:`${tLbl} — ${x.title||x.id}`;return `<option value="${i}" ${i===L.idx?'selected':''}>${xst.mark}${i+1}. ${esc(xLabel.slice(0,38))}</option>`}).join('')}</select><button class="btn" data-act="lnext" ${L.idx<items.length-1?'':'disabled'}>Bài sau →</button></div>
    <div class="rd-tabs">${chips('Chế độ xem nghe',['Bài nghe','Câu hỏi'],L.viewTab==='questions'?'Câu hỏi':'Bài nghe','ltab')}</div>
    <div class="read-split">
      <section class="card stack wrap scroll-pane" ${st.attr} ${L.viewTab==='questions'?'data-rd-hide="mobile"':''} aria-label="Trình phát"><div class="row sp"><div class="grow"><span class="sm mut" style="display:block">Chủ đề: <b>${esc(listeningTopicLabel(it.topic))}</b></span>${hideHeaderTitle?`<h3 class="wrap">${esc(listeningTopicLabel(it.topic))} · ${esc(it.part)} (#${L.idx+1})</h3>`:`<h3 class="wrap">${esc(it.title)}</h3>`}</div><div class="row"><span class="badge">${esc(it.level||'')}</span>${st.badge}</div></div>
      ${dir?`<details class="card tint sm"><summary class="lis-summary">${dir.examplePreservedInDataOnly?`Part Directions (${esc(it.part)}) · Xem văn bản`:`Part Directions &amp; Example (${esc(it.part)}) · Xem văn bản`}</summary><p class="wrap sm" style="margin-top:6px">${esc(dir.en)}</p>${dir.example&&!dir.examplePreservedInDataOnly?`${dir.exampleImage?`<img class="listening-image" style="margin-top:8px" src="${esc(dir.exampleImage)}" alt="${esc(dir.exampleImageAlt||'Part 1 Example')}" width="1200" height="900" loading="lazy" decoding="async" data-example-image="1">`:''}<p class="wrap sm" style="margin-top:6px"><b>Example:</b> ${esc(dir.example)}</p>`:''}${dir.examplePreservedInDataOnly?`<p class="mut wrap sm" style="margin-top:6px"><i>Theo quy tắc TOEIC của dự án, ${esc(it.part)} không phát Example trong trình tự âm thanh (nội dung ví dụ gốc vẫn được giữ trong metadata để tham khảo).</i></p>`:''}<p class="mut wrap sm" style="margin-top:4px">${esc(dir.vi)}</p></details>`:''}
      ${img}
      ${renderTtsStatusHtml(sup)}
      <div class="row">${playControls}<button class="btn" data-act="ldir" aria-pressed="${L.directions}">Audio Directions: ${L.directions?'Bật':'Tắt'}</button><button class="btn" data-act="ai" data-arg="listening">✨ Hỏi Google AI</button></div>
      <div><div class="sm mut" style="margin-bottom:6px">Tốc độ đọc</div>${chips('Tốc độ',['0.8×','1×','1.2×'],L.rate+'×','lrate')}</div>
      ${L.confirmed?`<details open><summary class="btn lis-summary" style="display:inline-flex">Transcript &amp; dịch nghĩa từng câu</summary><div class="stack sm" style="gap:7px;margin-top:10px">${segs.map((s,i)=>`<div class="stack item" style="gap:4px;cursor:default"><b class="sm">${esc(s.speaker||'')}</b><span class="wrap">${esc(s.text)}</span>${transList[i]?`<small class="mut wrap">${esc(transList[i])}</small>`:''}</div>`).join('')}</div></details>`:`<p class="sm mut">Nghe 1 lượt từ đầu đến hết bài (gồm Directions &amp; các lựa chọn nếu có). Transcript và bản dịch mở sau khi nộp bài.</p>`}</section>
      <div class="pane-sticky" ${L.viewTab==='player'?'data-rd-hide="mobile"':''}>${listeningQ(it)}</div>
    </div>
  </div>`;
}});
function listeningQ(it){
  const qs=it.questions||[];if(!qs.length)return '';
  const qi=Math.min(L.qi,qs.length-1);
  const q=qs[qi],rev=L.confirmed,st=lessonStatus(ctx.progress?.listeningDone,ctx.progress?.listeningScore,it.id);
  const ansCount=qs.filter((_,i)=>L.answered[i]!==undefined).length;
  const isP1=it.part==='Part 1',isP2=it.part==='Part 2',segs=it.segments||[],transList=pairTranscriptTranslations(segs,it.transcriptTranslation);
  const lperm=listeningChoicePerm(it,qi);
  const choiceHtml=(o,oi,di)=>{
    if(!rev&&(isP1||isP2))return `Nghe câu ${'ABCD'[di]||di+1} trong audio`;
    if(rev&&isP1&&segs[oi]?.text){
      const vi=transList[oi]?transList[oi].replace(/^[A-D]\.\s*/,''):'';
      return `${esc(segs[oi].text)}${vi?`<small class="mut" style="display:block;font-weight:400">${esc(vi)}</small>`:''}`;
    }
    return esc(o);
  };
  const nonMcType=q?.questionType&&q.questionType!=='MULTIPLE_CHOICE';
  if(nonMcType&&validateListeningQuestionModel(q).valid){
    return `<section id="lis-q" class="card stack" ${st.attr} aria-label="Câu hỏi"><div class="chips">${qs.map((_,i)=>`<button class="chip ${L.answered[i]!==undefined?'done':''}" data-act="lqi" data-arg="${i}" aria-pressed="${i===qi}">Câu ${i+1}${L.answered[i]!==undefined?' ✓':''}</button>`).join('')}</div>
  ${renderListeningQuestion(q,{questionNumber:qi+1,value:L.answered[qi],disabled:rev,showFeedback:rev})}
  <div class="row">${rev?`<button class="btn" data-act="lretry">Làm lại</button>`:`<button class="btn p" data-act="lconfirm" ${ansCount?'':'disabled'}>Nộp bài (${ansCount}/${qs.length} câu)</button>`}<button class="btn" data-act="lnqi" ${qi<qs.length-1?'':'disabled'}>Câu tiếp →</button></div>
  <p class="sm mut">Đáp án, transcript và giải thích chỉ mở sau khi nộp toàn bộ bài nghe.</p></section>`;
  }
  return `<section id="lis-q" class="card stack" ${st.attr} aria-label="Câu hỏi"><div class="chips">${qs.map((_,i)=>`<button class="chip ${L.answered[i]!==undefined?'done':''}" data-act="lqi" data-arg="${i}" aria-pressed="${i===qi}">Câu ${i+1}${L.answered[i]!==undefined?' ✓':''}</button>`).join('')}</div>
  <h3 class="wrap">${esc(getListeningQuestionText(q))}</h3>
  ${lperm.map((oi,di)=>{const o=q.choices[oi];return rev
    ?`<button class="opt ${oi===q.answerIndex?'ok':oi===L.answered[qi]?'bad':''}" disabled><b>${'ABCD'[di]}</b><span class="wrap">${choiceHtml(o,oi,di)}${oi===q.answerIndex?' <span class="hl-ok">✓ Đáp án đúng</span>':oi===L.answered[qi]?' <span class="hl-cue">✕ Bạn chọn</span>':''}</span></button>`
    :`<button class="opt ${L.answered[qi]===oi?'sel':''}" data-act="lans" data-arg="${oi}" aria-pressed="${L.answered[qi]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${choiceHtml(o,oi,di)}</span></button>`}).join('')}
  ${rev?`<div class="card tint sm"><b style="display:block;margin-bottom:6px">Giải thích chi tiết từng đáp án</b>${formatExplanationHtml(q,{segs,transList,isPart1:isP1,perm:lperm,userChoice:L.answered[qi],hlFn:hlText})}</div>`:''}
  <div class="row">${rev?`<button class="btn" data-act="lretry">Làm lại</button>`:`<button class="btn p" data-act="lconfirm" ${ansCount?'':'disabled'}>Nộp bài (${ansCount}/${qs.length} câu)</button>`}<button class="btn" data-act="lnqi" ${qi<qs.length-1?'':'disabled'}>Câu tiếp →</button></div>
  <p class="sm mut">Đáp án, transcript và giải thích chỉ mở sau khi nộp toàn bộ bài nghe.</p></section>`;
}
function currentListening(){return listeningFiltered()[L.idx]}
function stopListeningAudio({clearError=false}={}){
  const wasActive=L.playing||L.paused;
  stopSpeak();L.playing=false;L.paused=false;
  L.ttsStep=0;L.ttsTotal=0;L.ttsSpeaker='';
  if(clearError){L.ttsError='';L.ttsErrorCode='';L.ttsStatus='idle'}
  else if(L.ttsStatus==='playing'||L.ttsStatus==='paused'||L.ttsStatus==='loading'){L.ttsStatus='ready'}
  if(wasActive)buddyEvent('listening_stop');
}
function listeningQueue(parts){
  L.playing=true;L.paused=false;L.ttsStatus='loading';L.ttsError='';L.ttsErrorCode='';L.ttsStep=0;L.ttsTotal=0;L.ttsSpeaker='';
  redraw();
  const ok=speakSequence(parts,L.rate,{
    pauseMs:750,
    silentToast:true,
    onStep:info=>{
      L.ttsStep=info.step||0;L.ttsTotal=info.total||0;L.ttsSpeaker=info.speaker||'';
      const b=ctx.view?.querySelector('[data-tts-badge]');
      if(b&&L.playing&&!L.paused)b.textContent=`${L.ttsStatus==='playing'?'Đang phát':'Đang chuẩn bị'} (TTS)${L.ttsTotal?` · Đoạn ${L.ttsStep}/${L.ttsTotal}`:''}`;
    },
    onStart:info=>{
      L.ttsStatus='playing';
      L.ttsStep=info?.step||L.ttsStep;L.ttsTotal=info?.total||L.ttsTotal;
      const box=ctx.view?.querySelector('[data-tts-status]');
      const b=box?.querySelector('[data-tts-badge]');
      if(box)box.setAttribute('data-tts-status','playing');
      if(b){b.className='badge topic-tag';b.textContent=`Đang phát (TTS)${L.ttsTotal?` · Đoạn ${L.ttsStep}/${L.ttsTotal}`:''}`}
    },
    onDone:()=>{
      L.playing=false;L.paused=false;L.ttsStatus='completed';L.ttsError='';L.ttsErrorCode='';L.ttsStep=0;L.ttsTotal=0;L.ttsSpeaker='';
      buddyEvent('listening_stop');if(ctx.cur==='listening')redraw();
    },
    onErr:err=>{
      L.playing=false;L.paused=false;L.ttsStatus='failed';
      L.ttsError=err?.message||'Không thể phát audio bằng giọng đọc trình duyệt (TTS).';
      L.ttsErrorCode=err?.code||'synthesis_failed';
      L.ttsStep=0;L.ttsTotal=0;L.ttsSpeaker='';
      buddyEvent('listening_stop');
      toast({type:'error',id:'lis-tts-err',title:'Không phát được audio',msg:L.ttsError});
      if(ctx.cur==='listening')redraw();
    }
  });
  if(!ok){
    L.playing=false;L.paused=false;
    if(L.ttsStatus!=='failed'){
      L.ttsStatus='failed';
      L.ttsError=L.ttsError||'Không thể khởi tạo trình phát TTS.';
      L.ttsErrorCode=L.ttsErrorCode||'init_failed';
      toast({type:'error',id:'lis-tts-err',title:'Không phát được audio',msg:L.ttsError});
    }
    buddyEvent('listening_stop');
    if(ctx.cur==='listening')redraw();
  }
}
function listeningReadOne(text,lang='en-US'){
  stopListeningAudio({clearError:true});
  if(!text){redraw();return}
  L.playing=true;L.ttsStatus='loading';
  redraw();
  speakWord(text,L.rate,{
    lang,
    silentToast:true,
    onStart:()=>{L.ttsStatus='playing';if(ctx.cur==='listening')redraw()},
    onDone:()=>{L.playing=false;L.ttsStatus='completed';if(ctx.cur==='listening')redraw()},
    onErr:err=>{
      L.playing=false;L.ttsStatus='failed';
      L.ttsError=err?.message||'Không thể phát audio bằng giọng đọc trình duyệt (TTS).';
      L.ttsErrorCode=err?.code||'synthesis_failed';
      toast({type:'error',id:'lis-tts-err',title:'Không phát được audio',msg:L.ttsError});
      if(ctx.cur==='listening')redraw();
    }
  });
}
export function listeningPlay(){
  const it=currentListening();if(!it)return;
  if(L.playing||L.paused){stopListeningAudio({clearError:false});syncListeningSession({state:states.ACTIVE});redraw();return}
  syncListeningSession({state:states.ACTIVE});
  buddyEvent('listening_play');
  const qCount=(it.questions||[]).length;
  const isGroupPart=it.part==='Part 3'||it.part==='Part 4';
  listeningQueue(buildListeningAudioParts(it,{
    mode:'practice',
    includeGeneralDirections:false,
    includeDirections:L.directions,
    includeExample:it.part==='Part 1',
    includeQuestions:true,
    includeQuestionNumbers:Boolean(L.directions),
    questionNumber:!isGroupPart?(L.idx+1):undefined,
    groupStartNumber:isGroupPart&&qCount?1:undefined,
    groupEndNumber:isGroupPart&&qCount?qCount:undefined,
    perms:(it.questions||[]).map((_,qi)=>listeningChoicePerm(it,qi))
  }));
}
export function listeningPause(){
  if(L.paused){if(resumeSpeak()){L.paused=false;L.playing=true;L.ttsStatus='playing';syncListeningSession({state:states.ACTIVE});buddyEvent('listening_play');redraw()}return}
  if(L.playing&&pauseSpeak()){L.paused=true;L.playing=false;L.ttsStatus='paused';syncListeningSession({state:states.PAUSED});redraw()}
}
export function listeningDir(){L.directions=!L.directions;syncListeningSession();redraw()}
export function listeningReplay(){stopListeningAudio({clearError:true});listeningPlay()}
export function listeningSpeakTitle(){const it=currentListening();if(!it||isListeningTitleMasked(it,L.confirmed))return;listeningReadOne(it.title)}
export function listeningSpeakSegment(i){const t=currentListening()?.segments?.[+i]?.text;if(t){buddyEvent('listening_play');listeningQueue([{text:t}])}}
export function listeningSpeakQuestion(){listeningReadOne(getListeningQuestionText(currentListening()?.questions?.[L.qi]))}
export function listeningSpeakChoice(i){const it=currentListening(),perm=listeningChoicePerm(it,L.qi),oi=+i,di=perm.indexOf(oi),ltr=String.fromCharCode(65+(di>=0?di:oi)),t=it?.questions?.[L.qi]?.choices?.[oi];listeningReadOne(t?('Option '+ltr+'. '+t):'')}
export function listeningSpeakExplanation(){listeningReadOne(currentListening()?.questions?.[L.qi]?.explanation,'vi-VN')}
export function listeningTodo(v){stopListeningAudio({clearError:true});L.todo=v;L.idx=0;L.qi=0;L.viewTab='player';restoreItemStateFromSession(currentListening());syncListeningSession({state:states.ACTIVE});redraw()}
export function listeningPart(v){stopListeningAudio({clearError:true});L.part=v;L.idx=0;L.qi=0;L.viewTab='player';restoreItemStateFromSession(currentListening());syncListeningSession({state:states.ACTIVE});redraw()}
export function listeningJump(i){stopListeningAudio({clearError:true});const items=listeningFiltered();L.idx=Math.min(Math.max(0,+i||0),Math.max(0,items.length-1));L.qi=0;L.viewTab='player';restoreItemStateFromSession(currentListening());syncListeningSession({state:states.ACTIVE});redraw()}
export function listeningNav(d){stopListeningAudio({clearError:true});const items=listeningFiltered();L.idx=Math.min(Math.max(0,L.idx+d),Math.max(0,items.length-1));L.qi=0;L.viewTab='player';restoreItemStateFromSession(currentListening());syncListeningSession({state:states.ACTIVE});redraw()}
export function listeningRate(v){const next=parseFloat(v);if(L.rate!==next){L.rate=next;if(L.playing||L.paused)stopListeningAudio({clearError:true});syncListeningSession()}redraw()}
export function listeningTab(v){L.viewTab=v.includes('Câu hỏi')?'questions':'player';syncListeningSession();redraw()}
export function listeningAns(a){L.answered[L.qi]=+a;syncListeningSession({state:states.ACTIVE});const el=ctx.view?.querySelector('#lis-q');const it=currentListening();if(el&&it&&ctx.cur==='listening'){el.outerHTML=listeningQ(it);ctx.view?.querySelector(`[data-act="lans"][data-arg="${CSS.escape(String(a))}"]`)?.focus?.({preventScroll:true});return}redraw()}
export function listeningQi(i){L.qi=+i;syncListeningSession();const el=ctx.view?.querySelector('#lis-q');const it=currentListening();if(el&&it&&ctx.cur==='listening'){el.outerHTML=listeningQ(it);ctx.view?.querySelector(`[data-act="lqi"][data-arg="${CSS.escape(String(i))}"]`)?.focus?.({preventScroll:true});return}redraw()}
export function listeningNextQi(){const qs=currentListening()?.questions||[];if(L.qi<qs.length-1)listeningQi(L.qi+1)}
export async function listeningConfirm(targetEl=null){
  const it=currentListening();if(!it)return;
  const qs=it.questions||[],ansCount=qs.filter((_,i)=>L.answered[i]!==undefined).length;
  if(qs.length&&ansCount<qs.length){
    const ok=await modal({title:'Nộp bài nghe?',html:`<p>Bạn mới trả lời <b>${ansCount}/${qs.length}</b> câu. Còn ${qs.length-ansCount} câu chưa trả lời sẽ tính là chưa đúng.</p>`,actions:[{t:'Làm tiếp',v:'no'},{t:'Nộp bài',v:'ok',k:'p'}]});
    if(ok!=='ok')return;
  }
  await withLoading({
    key:'listening:confirm:'+it.id,
    block:false,
    targetEl,
    lockSelector:'[data-act=lconfirm]',
    fn:async()=>{
      L.confirmed=true;
      syncListeningSession({state:states.COMPLETED});
      ctx.progress.listeningDone=ctx.progress.listeningDone||{};
      ctx.progress.listeningDone[it.id]=Date.now();
      ctx.progress.listeningScore=ctx.progress.listeningScore||{};
      const isP1=it.part==='Part 1';
      const segArr=(it.segments||[]).map(s=>({speaker:String(s?.speaker||''),voice:String(s?.voice||''),text:String(s?.text||'').trim()})).filter(s=>s.text);
      const transcriptTxt=segArr.map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
      qs.forEach((q,qi)=>{
        if(!q||!Array.isArray(q.choices)||!Number.isInteger(q.answerIndex))return;
        recordQuestionReview(questionReviewKey('listening',it.id,qi,q),{
          kind:'listening',
          sourceId:it.id,
          sourceTitle:it.title||it.id,
          topic:it.topic||'',
          part:it.part||'',
          prompt:getListeningQuestionText(q),
          choices:q.choices,
          answerIndex:q.answerIndex,
          explanation:q.explanation||'',
          photo:IMG[it.id]||it.photo||'',
          isPart1:isP1,
          rawSegments:segArr.map(s=>s.text),
          audioContextSegments:segArr,
          audioSourceType:'synthetic-tts',
          context:isP1?'':transcriptTxt,
          questionId:q.id||'',
          questionIndex:qi,
          fingerprint:questionFingerprint(q)
        },scoreListeningAnswer(q,L.answered[qi]).correct===true);
      });
      const sc=qs.length?{correct:qs.filter((q,i)=>scoreListeningAnswer(q,L.answered[i]).correct===true).length,total:qs.length}:{correct:1,total:1};
      ctx.progress.listeningScore[it.id]=sc;
      await writeProgress(ctx.progress);
      buddyEvent('listening_done',sc);
      if(ctx.cur==='listening')redraw();
    }
  });
}
export function listeningRetry(){
  stopListeningAudio({clearError:true});
  const it=currentListening();if(!it)return;
  const s=listeningSessionObj(true);
  L.answered={};L.confirmed=false;L.qi=0;
  delete s.answeredByItem[it.id];
  delete s.confirmedByItem[it.id];
  delete s.itemChoiceRevs[it.id];
  if(!s.itemId||s.itemId===it.id){
    delete s.answered;
    delete s.confirmed;
  }
  if(it.part==='Part 2'){
    (it.questions||[]).forEach((_,qi)=>{delete s.p2Perms['L:'+it.id+':'+qi]});
  }
  syncListeningSession({state:states.ACTIVE});
  redraw();
}
export const listeningStop=()=>stopListeningAudio({clearError:true});

/* ================= Reading — 149 active passages (Parts 6-7 + active) ================= */
const RD={part:'Part 6',todo:'Tất cả',idx:0,qi:0,answered:{},confirmed:false,viewTab:'passage',items:null,ready:false,err:null};
const READING_PARTS=['Part 6','Part 7'];
function readingSessionObj(create=false){
  let s=getSession('reading');
  if(!s&&!create)return null;
  if(!s||typeof s!=='object')s={state:states.ACTIVE,part:RD.part,todo:RD.todo,idx:RD.idx,qi:RD.qi,viewTab:RD.viewTab,answeredByItem:{},confirmedByItem:{}};
  if(!s.answeredByItem||typeof s.answeredByItem!=='object'||Array.isArray(s.answeredByItem))s.answeredByItem={};
  if(!s.confirmedByItem||typeof s.confirmedByItem!=='object'||Array.isArray(s.confirmedByItem))s.confirmedByItem={};
  return s;
}
function syncReadingSession(extra={}){
  const curIt=currentReading();
  const s=readingSessionObj(true);
  s.part=RD.part;s.todo=RD.todo;s.idx=RD.idx;s.qi=RD.qi;s.viewTab=RD.viewTab;
  if(curIt?.id){
    s.itemId=curIt.id;
    if(Object.keys(RD.answered||{}).length)s.answeredByItem[curIt.id]={...RD.answered};
    else delete s.answeredByItem[curIt.id];
    if(RD.confirmed)s.confirmedByItem[curIt.id]=true;
    else delete s.confirmedByItem[curIt.id];
  }
  Object.assign(s,extra);
  setSession('reading',s);
  return s;
}
function restoreReadingItemFromSession(it){
  const s=readingSessionObj(false);
  if(!it||!s){RD.answered={};RD.confirmed=false;return}
  const rawAns=s.answeredByItem?.[it.id];
  RD.answered=(rawAns&&typeof rawAns==='object'&&!Array.isArray(rawAns))?{...rawAns}:{};
  RD.confirmed=!!s.confirmedByItem?.[it.id];
}
export async function readingLoad(){
  const tok=nextToken('reading');
  RD.ready=false;RD.err=null;
  try{
    const raw=await readingLibraryActive();
    if(!isLatestToken('reading',tok))return;
    try{
      migrateReadingReviewBank(raw);
    }catch(migErr){
      RD.err=`Không thể chuyển đổi dữ liệu ôn tập Reading an toàn (${String(migErr?.message||migErr)}). Dữ liệu gốc vẫn được giữ nguyên.`;
      RD.ready=false;
      return;
    }
    RD.items=raw.filter(x=>x?.editorialStatus!=='reserve-pending-independent-review');
    const s=readingSessionObj(false);
    if(s){
      if(READING_PARTS.includes(s.part))RD.part=s.part;
      if(['Tất cả','Chưa làm'].includes(s.todo))RD.todo=s.todo;
      if(s.viewTab==='passage'||s.viewTab==='questions')RD.viewTab=s.viewTab;
      const items=readingFiltered();
      let foundIdx=s.itemId?items.findIndex(x=>x.id===s.itemId):-1;
      if(foundIdx<0&&typeof s.idx==='number'&&Number.isFinite(s.idx))foundIdx=Math.min(Math.max(0,s.idx),Math.max(0,items.length-1));
      RD.idx=Math.max(0,foundIdx);
      const curIt=items[RD.idx];
      if(curIt){
        RD.qi=Math.min(Math.max(0,Number(s.qi||0)),Math.max(0,(curIt.questions?.length||1)-1));
        restoreReadingItemFromSession(curIt);
      }
    }
    RD.ready=true;
  }catch(e){
    if(!isLatestToken('reading',tok))return;
    RD.err=String(e?.message||e);RD.ready=false;
  }
}
const readingFiltered=()=>(RD.items||[]).filter(x=>(x.part||'Part 6')===RD.part&&(RD.todo!=='Chưa làm'||!ctx.progress?.readingDone?.[x.id]));
function renderReadingPassageText(rawText, it){
  const text=String(rawText||'');
  if(it?.part!=='Part 6')return esc(text);
  const qs=it.questions||[];
  const chunks=text.split(/(\[\d+\])/g);
  return chunks.map(ch=>{
    const m=ch.match(/^\[(\d+)\]$/);
    if(!m)return esc(ch);
    const n=Number(m[1]),qi=n-1,q=qs[qi];
    if(!q||qi<0||qi>=qs.length)return esc(ch);
    const active=RD.qi===qi,ans=RD.answered[qi]!==undefined,rev=RD.confirmed;
    const stCls=rev?(RD.answered[qi]===q.answerIndex?'ok':'bad'):(ans?'done':'');
    return `<button type="button" class="rd-blank ${stCls} ${active?'active':''}" data-act="rdqi" data-arg="${qi}" data-from="passage" aria-pressed="${active}" aria-label="Chỗ trống ${n}${ans?' (đã chọn)':''}">[${n}]</button>`;
  }).join('');
}
function renderReadingArticle(it, st){
  return `<article id="rd-passage" class="card prose wrap scroll-pane" ${st.attr} ${RD.viewTab==='questions'?'data-rd-hide="mobile"':''}><div class="row sp"><h3 class="wrap">${esc(it.title)}</h3><div class="row">${st.badge}<button class="btn sm" data-act="ai" data-arg="reading">✨ Hỏi Google AI</button></div></div>${it.part==='Part 6'?`<p class="sm mut">Chạm vào dấu chỗ trống <b>[1]–[4]</b> trong bài để nhảy thẳng tới câu hỏi tương ứng.</p>`:''}${(it.documents||[]).length?it.documents.map((d,i)=>`<div style="margin-top:10px"><p class="sm mut">${esc(d.label||d.type||'')}</p><div class="row sp"><p style="white-space:pre-line" class="wrap grow">${renderReadingPassageText(d.text||d.content||'',it)}</p></div></div>`).join(''):it.passage?`<div class="row sp"><p style="white-space:pre-line;margin-top:10px" class="grow">${renderReadingPassageText(it.passage,it)}</p></div>`:''}${it.translation?`<details><summary class="btn sm" style="display:inline-flex;margin-top:10px">Xem dịch tham khảo</summary><p class="mut sm" style="white-space:pre-line;margin-top:8px">${esc(it.translation)}</p></details>`:''}</article>`;
}
reg('reading',{title:'Đọc hiểu',render:()=>{
  if(RD.err)return `${head('Đọc hiểu','Đọc bài khóa và trả lời câu hỏi.')}${badData('Không tải được thư viện đọc.',RD.err)}`;
  if(!RD.ready)return `${head('Đọc hiểu','Đọc bài khóa và trả lời câu hỏi.')}${loading('Đang nạp bài đọc…')}`;
  const items=readingFiltered();
  if(RD.idx>=items.length)RD.idx=0;
  const it=items[RD.idx],qs=it?.questions||[],q=qs[Math.min(RD.qi,Math.max(0,qs.length-1))],rev=RD.confirmed;
  const st=it?lessonStatus(ctx.progress?.readingDone,ctx.progress?.readingScore,it.id):{cls:'',badge:'',mark:''};
  return `${head('Đọc hiểu',`${RD.items.length} bài đọc đang hoạt động (Parts 6–7).`)}
  <div class="stack">
    <div class="row sp">${chips('Part đọc',['Part 6','Part 7'],RD.part,'rpart')}${chips('Trạng thái',['Tất cả','Chưa làm'],RD.todo,'rdtodo')}</div>
    ${it?`<div class="row sp lesson-nav-bar"><button class="btn" data-act="rdprev" ${RD.idx?'':'disabled'}>← Bài trước</button><select class="field lesson-jump" data-ch="rdjump" aria-label="Chọn nhanh bài đọc">${items.map((x,i)=>{const xst=lessonStatus(ctx.progress?.readingDone,ctx.progress?.readingScore,x.id);return `<option value="${i}" ${i===RD.idx?'selected':''}>${xst.mark}${i+1}. ${esc((x.title||x.id).slice(0,34))}</option>`}).join('')}</select><button class="btn" data-act="rdnext" ${RD.idx<items.length-1?'':'disabled'}>Bài sau →</button></div>
    <div class="rd-tabs">${chips('Chế độ xem đọc',['Bài đọc','Câu hỏi'],RD.viewTab==='questions'?'Câu hỏi':'Bài đọc','rdtab')}</div>
    <div class="read-split">
      ${renderReadingArticle(it,st)}
      <div class="pane-sticky" ${RD.viewTab==='passage'?'data-rd-hide="mobile"':''}>${readingQ(it)}</div>
    </div>`:empty('Không có bài đọc ở mục này','Chọn Part hoặc trạng thái khác.')}
  </div>`;
}});
function readingQ(it){
  const qs=it?.questions||[];if(!qs.length)return '';
  const q=qs[Math.min(RD.qi,qs.length-1)],rev=RD.confirmed,st=lessonStatus(ctx.progress?.readingDone,ctx.progress?.readingScore,it.id);
  const ansCount=qs.filter((_,i)=>RD.answered[i]!==undefined).length;
  if(!q)return '';
  return `<section id="rd-q" class="card stack" ${st.attr} aria-label="Câu hỏi đọc"><div class="chips">${qs.map((_,i)=>`<button class="chip ${RD.answered[i]!==undefined?'done':''}" data-act="rdqi" data-arg="${i}" aria-pressed="${i===RD.qi}">Câu ${i+1}${RD.answered[i]!==undefined?' ✓':''}</button>`).join('')}</div>
    ${it.part==='Part 6'&&Math.min(RD.qi,qs.length-1)===4?`<p class="sm"><span class="badge">Câu bổ trợ – không thuộc 4 câu Part 6 chuẩn</span></p>`:''}
    <h3 class="wrap">${esc(q.question||q.prompt||'')}</h3>
    ${(()=>{const rperm=displayPerm('R:'+it.id+':'+RD.qi,q.choices.length);return rperm.map((oi,di)=>{const o=q.choices[oi];return rev?`<button class="opt ${oi===q.answerIndex?'ok':oi===RD.answered[RD.qi]?'bad':''}" disabled><b>${'ABCD'[di]}</b><span class="wrap">${esc(o)}${oi===q.answerIndex?' ✓ Đáp án đúng':oi===RD.answered[RD.qi]?' ✕ Bạn chọn':''}</span></button>`:`<button class="opt ${RD.answered[RD.qi]===oi?'sel':''}" data-act="rdans" data-arg="${oi}" aria-pressed="${RD.answered[RD.qi]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(o)}</span></button>`}).join('')})()}
    ${rev?`<div class="card tint sm"><b style="display:block;margin-bottom:6px">Giải thích chi tiết từng đáp án</b>${formatExplanationHtml(q,{perm:displayPerm('R:'+it.id+':'+RD.qi,q.choices.length),userChoice:RD.answered[RD.qi],hlFn:hlText,dedupeLetterLines:true})}</div>`:''}
    <div class="row">${rev?'':`<button class="btn p" data-act="rdconfirm" ${ansCount?'':'disabled'}>Nộp bài (${ansCount}/${qs.length} câu)</button>`}<button class="btn" data-act="rdnqi" ${RD.qi<qs.length-1?'':'disabled'}>Câu tiếp →</button></div>
    <p class="sm mut">Đáp án và giải thích chỉ mở sau khi nộp toàn bộ bài đọc.</p></section>`;
}
function syncPart6Blanks(it){
  const art=ctx.view?.querySelector('#rd-passage');
  if(!art||!it||it.part!=='Part 6')return;
  const qs=it.questions||[];
  art.querySelectorAll('.rd-blank').forEach(btn=>{
    const qi=Number(btn.dataset.arg);
    const q=qs[qi];
    const active=RD.qi===qi,ans=RD.answered[qi]!==undefined,rev=RD.confirmed;
    btn.classList.toggle('active',active);
    btn.classList.toggle('done',!rev&&ans);
    btn.classList.toggle('ok',rev&&q&&RD.answered[qi]===q.answerIndex);
    btn.classList.toggle('bad',rev&&(!q||RD.answered[qi]!==q.answerIndex));
    btn.setAttribute('aria-pressed',String(active));
  });
}
export const readingTodo=v=>{stopSpeak();RD.todo=v;RD.idx=0;RD.qi=0;restoreReadingItemFromSession(currentReading());syncReadingSession({state:states.ACTIVE});redraw()};
export const readingPart=v=>{stopSpeak();RD.part=v;RD.idx=0;RD.qi=0;restoreReadingItemFromSession(currentReading());syncReadingSession({state:states.ACTIVE});redraw()};
export const readingJump=i=>{stopSpeak();const items=readingFiltered();RD.idx=Math.min(Math.max(0,+i||0),Math.max(0,items.length-1));RD.qi=0;restoreReadingItemFromSession(currentReading());syncReadingSession({state:states.ACTIVE});redraw()};
export const readingNav=d=>{stopSpeak();const items=readingFiltered();RD.idx=Math.min(Math.max(0,RD.idx+d),Math.max(0,items.length-1));RD.qi=0;restoreReadingItemFromSession(currentReading());syncReadingSession({state:states.ACTIVE});redraw()};
export const readingAns=a=>{RD.answered[RD.qi]=+a;syncReadingSession({state:states.ACTIVE});const el=ctx.view?.querySelector('#rd-q');const it=currentReading();if(el&&it&&ctx.cur==='reading'){el.outerHTML=readingQ(it);syncPart6Blanks(it);ctx.view?.querySelector(`[data-act="rdans"][data-arg="${CSS.escape(String(a))}"]`)?.focus?.({preventScroll:true});return}redraw()};
export const readingNextQi=()=>{const qs=currentReading()?.questions||[];if(RD.qi<qs.length-1)readingQi(RD.qi+1)};
export const readingQi=(i,btn)=>{
  RD.qi=+i;
  syncReadingSession();
  if(btn?.dataset?.from==='passage'&&typeof matchMedia==='function'&&matchMedia('(max-width: 899.98px)').matches){
    RD.viewTab='questions';syncReadingSession();redraw();return;
  }
  const el=ctx.view?.querySelector('#rd-q');const it=currentReading();
  if(el&&it&&ctx.cur==='reading'){
    el.outerHTML=readingQ(it);
    syncPart6Blanks(it);
    if(btn?.dataset?.from==='passage')btn.focus?.({preventScroll:true});
    else ctx.view?.querySelector(`#rd-q [data-act="rdqi"][data-arg="${CSS.escape(String(i))}"]`)?.focus?.({preventScroll:true});
    return;
  }
  redraw();
};
export const readingTab=v=>{RD.viewTab=v.includes('Câu hỏi')?'questions':'passage';syncReadingSession();redraw()};
export async function readingConfirm(targetEl=null){
  const it=currentReading();if(!it)return;
  const qs=it.questions||[],ansCount=qs.filter((_,i)=>RD.answered[i]!==undefined).length;
  if(qs.length&&ansCount<qs.length){
    const ok=await modal({title:'Nộp bài đọc?',html:`<p>Bạn mới trả lời <b>${ansCount}/${qs.length}</b> câu. Còn ${qs.length-ansCount} câu chưa trả lời sẽ tính là chưa đúng.</p>`,actions:[{t:'Làm tiếp',v:'no'},{t:'Nộp bài',v:'ok',k:'p'}]});
    if(ok!=='ok')return;
  }
  await withLoading({
    key:'reading:confirm:'+it.id,
    block:false,
    targetEl,
    lockSelector:'[data-act=rdconfirm]',
    fn:async()=>{
      if(isReadingMigrationBlocked()){
        toast({type:'error',title:'Đang tạm khóa ghi ôn Reading',msg:getReadingMigrationError()||'Không thể ghi khóa Reading mới khi chuyển đổi SRS trước đó gặp lỗi.'});
        return;
      }
      RD.confirmed=true;
      syncReadingSession({state:states.COMPLETED});
      ctx.progress.readingDone=ctx.progress.readingDone||{};
      ctx.progress.readingDone[it.id]=Date.now();
      ctx.progress.readingScore=ctx.progress.readingScore||{};
      const passageTxt=it.passage||(it.documents||[]).map(d=>d.text||d.content||'').join('\n\n');
      qs.forEach((q,qi)=>{
        if(!q||!Array.isArray(q.choices)||!Number.isInteger(q.answerIndex))return;
        recordQuestionReview(questionReviewKey('reading',it.id,qi,q),{
          kind:'reading',
          sourceId:it.id,
          sourceTitle:it.title||it.id,
          topic:it.topic||'',
          part:it.part||'Part 7',
          prompt:q.question||q.prompt||'',
          choices:q.choices,
          answerIndex:q.answerIndex,
          explanation:q.explanation||'',
          singleAnswerReason:q.singleAnswerReason||'',
          choiceExplanations:Array.isArray(q.choiceExplanations)?q.choiceExplanations:(Array.isArray(q.optionExplanations)?q.optionExplanations:undefined),
          context:passageTxt,
          questionId:q.id||'',
          questionIndex:qi,
          fingerprint:questionFingerprint(q)
        },RD.answered[qi]===q.answerIndex);
      });
      const sc=qs.length?{correct:qs.filter((q,i)=>RD.answered[i]===q.answerIndex).length,total:qs.length}:{correct:1,total:1};
      ctx.progress.readingScore[it.id]=sc;
      await writeProgress(ctx.progress);
      buddyEvent('reading_done',sc);
      if(ctx.cur==='reading')redraw();
    }
  });
}
const currentReading=()=>readingFiltered()[RD.idx];
function readingReadOne(text,lang='en-US'){stopSpeak();if(text)speakWord(text,1,{lang})}
function readingReadParts(text){const parts=String(text||'').split(/(?<=[.!?])\s+/).filter(Boolean);stopSpeak();if(parts.length)speakSequence(parts,1,{pauseMs:900})}
export function readingSpeakTitle(){readingReadOne(currentReading()?.title)}
export function readingSpeakDocument(i){const d=currentReading()?.documents?.[+i];readingReadParts(d?.text||d?.content)}
export function readingSpeakPassage(){readingReadParts(currentReading()?.passage)}
export function readingSpeakQuestion(){const q=currentReading()?.questions?.[RD.qi];readingReadOne(q?.question||q?.prompt||'')}
export function readingSpeakChoice(i){const t=currentReading()?.questions?.[RD.qi]?.choices?.[+i];readingReadOne(t?('Option '+String.fromCharCode(65+(+i))+'. '+t):'')}
export function readingSpeakExplanation(){readingReadOne(currentReading()?.questions?.[RD.qi]?.explanation,'vi-VN')}

/* ================= Speaking — 17 IELTS sets from speaking-bank.json + MediaRecorder ================= */
const SP={rec:null,recording:false,url:null,denied:false,sets:[],part:'Tất cả',idx:0,ready:false,err:''};
const SP_PARTS=['Tất cả','Part 1','Part 2','Part 3'];
const spFiltered=()=>SP.part==='Tất cả'?SP.sets:SP.sets.filter(s=>s.part===SP.part);
export async function speakingLoad(){
  if(SP.ready&&SP.sets.length)return;
  SP.err='';
  try{
    SP.sets=await speakingBank();
    SP.ready=true;
  }catch(e){
    SP.sets=[];
    SP.ready=false;
    SP.err=String(e?.message||e||'Không tải được kho đề Speaking.');
  }
}
export function speakingPart(v){SP.part=SP_PARTS.includes(v)?v:'Tất cả';SP.idx=0;redraw()}
export function speakingSelect(i){const list=spFiltered();SP.idx=Math.min(Math.max(0,+i||0),Math.max(0,list.length-1));redraw()}
export function speakingNav(d){const list=spFiltered();SP.idx=Math.min(Math.max(0,SP.idx+Number(d||0)),Math.max(0,list.length-1));redraw()}
function renderSpeakingCard(cur){
  const qList=Array.isArray(cur.questions)?cur.questions:[];
  const cue=cur.cueCard&&typeof cur.cueCard==='object'?cur.cueCard:null;
  const cuePrompt=cue?.prompt||(typeof cur.cueCard==='string'?cur.cueCard:'')||cur.prompt||cur.sample||'';
  const bullets=Array.isArray(cue?.bullets)?cue.bullets:[];
  const mainSpeech=cuePrompt||qList[0]?.question||'In this picture, I can see two people in an office.';
  const sampleAns=cur.sampleAnswer||qList[0]?.sampleAnswer||'';
  const tips=Array.isArray(cur.tips)?cur.tips:[];
  return `<article class="card stack">
    <div class="row sp"><span class="badge topic-tag">IELTS Speaking · Bổ trợ (không phải đề TOEIC)</span><div class="row">${cur.part?`<span class="badge">${esc(cur.part)}</span>`:''}${cur.bandTarget?`<span class="badge">Band ${esc(cur.bandTarget)}</span>`:''}</div></div>
    <h3 class="wrap">${esc(cur.topic||cur.title||'Câu hỏi Speaking')}</h3>
    ${cuePrompt?`<div class="card tint stack" style="gap:6px">${cur.part==='Part 2'?'<b>Cue Card</b>':''}<p class="wrap">“${esc(cuePrompt)}”</p>${bullets.length?`<ul class="report-list">${bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}</div>`:''}
    ${qList.length?`<div class="stack" style="gap:8px">${qList.map((q,qi)=>`<div class="card tint stack" style="gap:6px"><b>${qi+1}. ${esc(q.question||'')}</b>${q.sampleAnswer?`<details><summary class="btn sm" style="display:inline-flex">Xem câu trả lời mẫu</summary><div class="stack" style="gap:6px;margin-top:8px"><p class="sm wrap">${esc(q.sampleAnswer)}</p>${q.translationVi?`<p class="sm mut wrap">${esc(q.translationVi)}</p>`:''}<div class="row"><button class="btn sm" data-act="speak" data-arg="${esc(q.sampleAnswer)}">${icon('lis',16,'currentColor')} Nghe bài mẫu</button></div></div></details>`:''}</div>`).join('')}</div>`:''}
    ${sampleAns&&!qList.length?`<details><summary class="btn sm" style="display:inline-flex">Xem bài mẫu &amp; gợi ý</summary><div class="stack" style="gap:6px;margin-top:8px"><p class="sm wrap">${esc(sampleAns)}</p>${cur.translationVi?`<p class="sm mut wrap">${esc(cur.translationVi)}</p>`:''}<div class="row"><button class="btn sm" data-act="speak" data-arg="${esc(sampleAns)}">${icon('lis',16,'currentColor')} Nghe bài mẫu</button></div></div></details>`:''}
    ${tips.length?`<ul class="report-list mut">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
    <div class="row"><button class="btn" data-act="speak" data-arg="${esc(mainSpeech)}">${icon('lis',17,'currentColor')} Nghe câu hỏi</button></div>
  </article>`;
}
reg('speaking',{title:'Luyện Nói',render:()=>{
  if(SP.err)return `${head('Luyện Nói','Kho IELTS Speaking bổ trợ tự luyện · đọc to và ghi âm nghe lại trên thiết bị.')}${badData('Không tải được kho đề Speaking.',SP.err)}`;
  const canRec=typeof MediaRecorder!=='undefined';
  const list=spFiltered();
  if(SP.idx>=list.length)SP.idx=0;
  const cur=list[SP.idx]||{topic:'Part 1 · Mô tả tranh',prompt:'In this picture, I can see two people in an office.'};
  return `${head('Luyện Nói','Kho IELTS Speaking bổ trợ tự luyện · đọc to và ghi âm nghe lại trên thiết bị (không tự động chấm điểm).')}
  <div class="stack">
  ${chips('Part Speaking',SP_PARTS,SP.part,'sppart')}
  ${list.length>1?`<div class="row sp lesson-nav-bar"><button class="btn" data-act="spprev" ${SP.idx?'':'disabled'}>← Đề trước</button><select class="field lesson-jump" data-ch="spsel" aria-label="Chọn đề luyện nói">${list.map((s,i)=>`<option value="${i}" ${i===SP.idx?'selected':''}>${i+1}. ${esc((s.part?s.part+' · ':'')+(s.topic||s.title||`Đề ${i+1}`)).slice(0,52)}</option>`).join('')}</select><button class="btn" data-act="spnext" ${SP.idx<list.length-1?'':'disabled'}>Đề sau →</button></div>`:''}
  <div class="grid g2">
  ${renderSpeakingCard(cur)}
  <article class="card stack"><h3>Ghi âm tự nghe lại</h3>
  ${canRec?`<p class="mut sm">${SP.denied?'Quyền microphone bị từ chối. Hãy bật quyền truy cập trong cài đặt trình duyệt rồi thử lại.':SP.recording?'Đang ghi âm… Nhấn dừng để kết thúc.':'Ghi âm dùng microphone của thiết bị. Bản ghi chỉ lưu cục bộ, không chấm điểm tự động.'}</p>
    <div class="row">${SP.recording?`<button class="btn d" data-act="spstop">■ Dừng ghi âm</button>`:`<button class="btn p" data-act="spstart">● Bắt đầu ghi âm</button>`}${SP.url?`<button class="btn" data-act="spclear">Xóa bản ghi</button>`:''}</div>
    ${SP.url?`<audio controls src="${SP.url}" style="width:100%"></audio><p class="sm mut">Bản ghi vừa rồi. Không có chức năng chấm điểm tự động.</p>`:''}`
  :`<p class="mut sm">Thiết bị hoặc trình duyệt này không hỗ trợ ghi âm trong ứng dụng (MediaRecorder). Không có chế độ giả lập.</p><div><button class="btn" disabled>● Bắt đầu ghi âm</button></div>`}
  </article></div></div>`;
}});
export async function speakingStart(){
  if(typeof MediaRecorder==='undefined')return;
  try{
    const capturedIdx=SP.idx;
    const capturedId=spFiltered()[capturedIdx]?.id||('sp-'+capturedIdx);
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    SP.denied=false;SP.recording=true;
    const chunks=[];
    const rec=new MediaRecorder(stream);
    SP.rec=rec;
    rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});if(SP.url)URL.revokeObjectURL(SP.url);SP.url=URL.createObjectURL(blob);SP.recording=false;ctx.progress.speakingDone=ctx.progress.speakingDone||{};ctx.progress.speakingDone[capturedId]=Date.now();await writeProgress(ctx.progress);ctx.stats=stats(ctx.progress);redraw()};
    rec.start();redraw();
  }catch(e){SP.denied=true;SP.recording=false;toast({type:'error',title:'Không ghi được âm thanh',msg:'Quyền microphone bị từ chối hoặc không khả dụng.'});redraw()}
}
export function speakingStop(){SP.rec?.state==='recording'&&SP.rec.stop()}
export function speakingClear(){if(SP.url)URL.revokeObjectURL(SP.url);SP.url=null;redraw()}

/* ================= Writing — 3 base + 140 writing-prompts.json ================= */
const BASE_PROMPTS=[
  {id:'wr-free',cat:'TOEIC Writing',badge:'TOEIC Writing · Tự do',title:'Luyện viết tự do',min:0,placeholder:'Viết câu hoặc email bằng tiếng Anh…'},
  {id:'wr-email',cat:'TOEIC Writing',badge:'TOEIC Writing',title:'Email phản hồi khách hàng',min:40,placeholder:'Dear Ms. Taylor, Thank you for contacting us…'},
  {id:'wr-memo',cat:'TOEIC Writing',badge:'TOEIC Writing',title:'Thông báo nội bộ',min:40,placeholder:'To all staff, Please be informed that…'}
];
const WR_CATS=['Tất cả','TOEIC Writing','IELTS Task 1','IELTS Task 2'];
const WR={cat:'Tất cả',sel:0,txt:'',savedAt:null,ph:'edit',prompts:BASE_PROMPTS,ready:false,err:''};
function mapWritingPrompt(x,i){
  const t=String(x.task||'');
  const isT1=/^task\s*1/i.test(t),isT2=/^task\s*2/i.test(t);
  const cat=isT1?'IELTS Task 1':isT2?'IELTS Task 2':'TOEIC Writing';
  const badge=isT1?'IELTS Writing · Task 1 (Bổ trợ)':isT2?'IELTS Writing · Task 2 (Bổ trợ)':'TOEIC Writing';
  const title=x.type||x.title||x.topic||`Đề ${i+1}`;
  return {
    id:x.id||'wr-x-'+i,
    cat,
    badge,
    title,
    bandTarget:x.bandTarget||'',
    min:x.minWords||(isT2?250:isT1?150:40),
    prompt:x.prompt||x.question||'',
    placeholder:x.prompt||x.question||'Viết bằng tiếng Anh…',
    outline:Array.isArray(x.outline)?x.outline:[],
    keyVocabulary:Array.isArray(x.keyVocabulary)?x.keyVocabulary:[],
    modelEssay:x.modelEssay||'',
    translationVi:x.translationVi||'',
    tips:Array.isArray(x.tips)?x.tips:[]
  };
}
const wrFiltered=()=>WR.cat==='Tất cả'?WR.prompts:WR.prompts.filter(p=>p.cat===WR.cat);
export async function writingLoad(){
  if(WR.ready&&WR.prompts.length>BASE_PROMPTS.length)return;
  WR.err='';
  try{
    const extra=await writingPrompts();
    WR.prompts=[...BASE_PROMPTS,...extra.map(mapWritingPrompt)];
    WR.ready=true;
  }catch(e){
    WR.ready=false;
    WR.err=String(e?.message||e||'Không tải được kho đề Writing bổ sung.');
  }
}
reg('writing',{title:'Viết',render:()=>{
  const list=wrFiltered();
  if(WR.sel>=list.length)WR.sel=0;
  const p=list[WR.sel]||list[0]||WR.prompts[0],saved=getSession('writing');
  const words=WR.txt.trim()?WR.txt.trim().split(/\s+/).length:0;
  const restore=saved?.drafts?.[p.id];
  const hasGuide=(p.outline?.length||p.keyVocabulary?.length||p.modelEssay||p.tips?.length);
  return `${head('Viết câu và email ngắn','Tự luyện viết câu, email TOEIC và bài luận IELTS bổ trợ. Nháp lưu cục bộ trên thiết bị.')}
  <div class="stack">
  ${WR.err?`<div class="card warn sm">Chưa tải được kho đề Writing mở rộng (${esc(WR.err)}). Bạn vẫn có thể luyện 3 đề cơ bản bên dưới hoặc thử tải lại.</div>`:''}
  ${chips('Loại đề viết',WR_CATS,WR.cat,'wcat')}
  <div class="row sp lesson-nav-bar"><button class="btn" data-act="wprev" ${WR.sel?'':'disabled'}>← Đề trước</button><select class="field lesson-jump" data-ch="wsel" aria-label="Chọn đề luyện viết">${list.map((x,i)=>`<option value="${i}" ${i===WR.sel?'selected':''}>${i+1}. ${esc(x.title).slice(0,52)}</option>`).join('')}</select><button class="btn" data-act="wnext" ${WR.sel<list.length-1?'':'disabled'}>Đề sau →</button></div>
  <div class="card stack">
    <div class="row sp"><span class="badge topic-tag">${esc(p.badge||'TOEIC Writing')}</span>${p.bandTarget?`<span class="badge">Mục tiêu ${esc(p.bandTarget)}</span>`:''}</div>
    <h3 class="wrap">${esc(p.title)}${p.min?` <span class="sm mut">(gợi ý ≥ ${p.min} từ)</span>`:''}</h3>
    ${p.prompt?`<p class="wrap card tint sm">${esc(p.prompt)}</p>`:''}
    ${hasGuide?`<details><summary class="btn sm" style="display:inline-flex">Xem dàn ý, từ khóa &amp; bài mẫu</summary><div class="stack" style="gap:10px;margin-top:10px">
      ${p.outline?.length?`<div><b>Dàn ý gợi ý:</b><ul class="report-list">${p.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>`:''}
      ${p.keyVocabulary?.length?`<div><b>Từ vựng trọng tâm:</b><div class="chips" style="margin-top:4px">${p.keyVocabulary.map(v=>`<span class="badge">${esc(v)}</span>`).join('')}</div></div>`:''}
      ${p.modelEssay?`<div><b>Bài mẫu tham khảo:</b><p class="sm wrap" style="white-space:pre-line;margin-top:4px">${esc(p.modelEssay)}</p>${p.translationVi?`<p class="sm mut wrap" style="white-space:pre-line;margin-top:4px">${esc(p.translationVi)}</p>`:''}</div>`:''}
      ${p.tips?.length?`<ul class="report-list mut">${p.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
    </div></details>`:''}
    <label for="wr" class="sm mut">Bài làm của bạn (chưa hỗ trợ chấm điểm tự động)</label>
    <textarea id="wr" class="field" data-in="wr" placeholder="${esc(p.placeholder)}">${esc(WR.txt)}</textarea>
    <div class="row sp"><span class="sm mut" id="wc" aria-live="polite">${words} từ</span><div class="row">
    ${restore&&!WR.txt.trim()?`<button class="btn" data-act="wrestore">Khôi phục nháp đã lưu</button>`:''}
    <button class="btn d" data-act="wclr">Xóa</button><button class="btn p" data-act="wsave" ${WR.txt.trim()?'':'disabled'}>Lưu nháp</button></div></div>
    ${WR.savedAt?`<span class="sm mut">Đã lưu lúc ${esc(WR.savedAt)}</span>`:''}
  </div></div>`;
}});
async function confirmDiscardWritingDraft(){
  if(!writingDirty())return true;
  const res=await modal({
    title:'Chưa lưu nháp bài viết',
    html:'<p>Bạn có nội dung chưa lưu. Lưu nháp trước khi chuyển đề hay bỏ qua thay đổi?</p>',
    actions:[{t:'Ở lại',v:'cancel'},{t:'Bỏ qua',v:'discard',k:'d'},{t:'Lưu & Chuyển',v:'save',k:'p'}]
  });
  if(res==='save'){writingSave();return true}
  return res==='discard';
}
export async function writingCategory(v){
  if(!await confirmDiscardWritingDraft()){redraw();return}
  WR.cat=WR_CATS.includes(v)?v:'Tất cả';WR.sel=0;WR.txt='';WR.savedAt=null;WR.ph='edit';redraw();
}
export async function writingSelect(i){
  if(!await confirmDiscardWritingDraft()){redraw();return}
  const list=wrFiltered();WR.sel=Math.min(Math.max(0,+i||0),Math.max(0,list.length-1));WR.txt='';WR.savedAt=null;WR.ph='edit';redraw();
}
export async function writingNav(d){
  if(!await confirmDiscardWritingDraft()){redraw();return}
  const list=wrFiltered();WR.sel=Math.min(Math.max(0,WR.sel+Number(d||0)),Math.max(0,list.length-1));WR.txt='';WR.savedAt=null;WR.ph='edit';redraw();
}
export const writingInput=v=>{
  WR.txt=String(v??'');WR.savedAt=null;WR.ph='edit';
  const words=WR.txt.trim()?WR.txt.trim().split(/\s+/).length:0;
  const wc=ctx.view?.querySelector('#wc');if(wc)wc.textContent=`${words} từ`;
  const btn=ctx.view?.querySelector('[data-act=wsave]');if(btn)btn.disabled=!WR.txt.trim();
};
export const writingSave=()=>{const list=wrFiltered(),p=list[WR.sel]||list[0]||WR.prompts[0],s=getSession('writing')||{state:states.ACTIVE,drafts:{}};
  if(!s.drafts)s.drafts={};s.drafts[p.id]={txt:WR.txt,at:Date.now()};
  if(WR.txt.trim())s.state=states.ACTIVE;else if(!Object.values(s.drafts).some(d=>d.txt.trim()))s.state=states.IDLE;
  setSession('writing',s);WR.savedAt=new Date().toLocaleTimeString('vi-VN');WR.ph='saved';
  toast({type:'success',title:'Đã lưu nháp'});redraw()};
export const writingRestore=()=>{const list=wrFiltered(),p=list[WR.sel]||list[0]||WR.prompts[0],s=getSession('writing');if(s?.drafts?.[p.id]){WR.txt=s.drafts[p.id].txt;WR.savedAt='đã khôi phục';redraw()}};
export async function writingClear(){
  if(!WR.txt.trim())return;
  if(await modal({title:'Xóa bài viết?',html:'<p>Nội dung hiện tại sẽ bị xóa và không thể khôi phục. Nháp đã lưu trước đó vẫn còn.</p>',actions:[{t:'Giữ lại',v:'no'},{t:'Xóa',v:'ok',k:'d'}]})==='ok'){WR.txt='';WR.savedAt=null;redraw()}
}
export const writingDirty=()=>WR.ph==='edit'&&!!WR.txt.trim();
export const writingSaveGuard=()=>{if(writingDirty())writingSave()};

export function contentStats(){
  return {
    listeningDone:Object.keys(ctx.progress?.listeningDone||{}).length,
    readingDone:Object.keys(ctx.progress?.readingDone||{}).length,
    grammarDone:Object.keys(ctx.progress?.grammar||{}).length,
    roadmapDone:Object.keys(ctx.progress?.roadmap||{}).length
  };
}

export function contentAiPayload(kind){
  if(kind==='grammar')return G.lessons.find(l=>l.id===G.sel)||{};
  if(kind==='listening'){
    const it=currentListening();if(!it)return {};
    const q=it.questions?.[L.qi];
    const ch=q?.choices||[];
    const perm=listeningChoicePerm(it,L.qi);
    return {part:it.part,title:it.title,segments:it.segments,question:getListeningQuestionText(q),choices:perm.map(i=>ch[i]),rawChoices:ch,perm};
  }
  if(kind==='reading'){
    const it=currentReading();if(!it)return {};
    const q=it.questions?.[RD.qi];
    return {part:it.part,title:it.title,passage:it.passage,documents:it.documents,question:q?.question||q?.prompt||'',choices:q?.choices};
  }
  return {};
}
