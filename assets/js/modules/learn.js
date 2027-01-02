// Learning sessions: Flashcards (10 words + active retrieval quiz), Unified Spaced Review Engine, Mock Test (Part 5 & TOEIC L&R 40/100/200).
// Session state machine: idle -> active -> paused/saved -> completed. Persisted via sessions.js.
import {reg,go} from '../router.js';
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {getSession,setSession,flushSessions,restoreSessionMemory,states} from './sessions.js';
import {flashcardsCandidates,vocabPool,retryVocabPool,getLastVocabPoolStatus,recordAnswer,markSeen,logMinutes,wordById,writeProgress,stats} from '../data/progress.js';
import {categories,letterWords,practicePart5Active,listeningLibrary,readingLibraryActive} from '../data/loader.js';
import {head,chips,bar,speakWord,speakSequence,pauseSpeak,resumeSpeak,getSpeakState,stopSpeak,getTtsSupport,parseDialogueTurns,empty,badData,posLabel,PART_DIRECTIONS,TOEIC_LISTENING,createPlaybackSession,buildListeningAudioParts,scoreListeningAnswer,formatExplanationHtml,isValidPerm,getListeningQuestionText,isListeningReleaseEligible,WSG_CHOICE_ORDER_REV,LEGACY_PRESERVED_REV,SUPPORTED_CHOICE_ORDER_REVS,getQuestionChoiceRevision,validateChoiceRevisionCompatibility,validateListeningCorpusCompatibility,isWsGMigrationTarget,buildWsGChoiceIndexMap} from './shared.js';
import {recordQuestionReview,recordReviewSessionSummary,questionReviewKey,buildUnifiedReviewQueue,questionReviewStats,getWeakTopicsSummary,migrateListeningReviewBank,isListeningMigrationPending,migrateReadingReviewBank,isReadingMigrationPending,isReadingMigrationBlocked,getReadingMigrationError,allQuestionReviewItems} from './review-bank.js';
import {buddyEvent} from '../ui/buddy.js';
import {ctx,redraw} from './screens.js';
import {withLoading,nextToken,currentToken,isLatestToken} from '../ui/loading.js';

let lastVocabPoolWarnSig='';
function notifyVocabPoolStatus({context='',onRetry=null,force=false}={}){
  const st=getLastVocabPoolStatus();
  const failed=[...(st?.failedLetters||[])].sort();
  if(!st||(!st.partial&&!failed.length)){
    lastVocabPoolWarnSig='';
    return st;
  }
  const sig=`${st.okLetters}/${st.totalLetters}:${failed.join(',')}`;
  if(!force&&sig===lastVocabPoolWarnSig&&!onRetry)return st;
  lastVocabPoolWarnSig=sig;
  const detail=context?` (${context})`:'';
  const msg=`Không tải được ${failed.length}/${st.totalLetters} nhóm từ (${failed.join(', ')})${detail}. Kết quả hiện chỉ dựa trên ${st.okLetters}/${st.totalLetters} nhóm đã tải.`;
  toast({
    id:'vocab-pool-partial',
    type:'warning',
    title:'Kho từ vựng tải chưa đủ',
    msg,
    action:'Thử lại',
    onAction:()=>{
      lastVocabPoolWarnSig='';
      if(typeof onRetry==='function'){
        Promise.resolve().then(()=>onRetry()).catch(err=>{
          toast({type:'error',title:'Thử lại thất bại',msg:String(err?.message||err)});
        });
        return;
      }
      Promise.resolve().then(()=>retryVocabPool()).then(()=>{
        const nextSt=notifyVocabPoolStatus({context,force:true});
        if(!nextSt?.failedLetters?.length){
          toast({type:'success',title:'Đã tải đủ kho từ vựng',msg:`Đã tải đầy đủ ${nextSt?.okLetters||0}/${nextSt?.totalLetters||0} nhóm chữ cái.`});
        }
      }).catch(err=>{
        toast({type:'error',title:'Thử lại thất bại',msg:String(err?.message||err)});
      });
    }
  });
  return st;
}

const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function reshufflePerm(oldPerm, n){
  const len=Number(n)||0;
  if(len<2)return Array.from({length:len},(_,i)=>i);
  const base=Array.from({length:len},(_,i)=>i);
  const prev=Array.isArray(oldPerm)&&oldPerm.length===len?oldPerm:base;
  for(let k=0;k<12;k++){
    const cand=shuffle(base);
    if(cand.some((v,idx)=>v!==prev[idx]))return cand;
  }
  return prev.slice(1).concat(prev[0]);
}
const normFill=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
const letterCount=s=>(String(s||'').match(/[a-zA-Z]/g)||[]).length;

function wordMeta(w){
  const s0=w?.senses?.[0]||{};
  const meaning=w?.meaning||s0.meaning_vi||'';
  const rawDef=w?.definition||s0.definition_en||'';
  const definition=rawDef&&rawDef.trim()!==meaning.trim()?rawDef.trim():'';
  const phon=w?.phonetic?.us||w?.phonetic||'';
  const pos=w?.pos||s0.pos||'';
  const exList=Array.isArray(w?.examples)?w.examples:[];
  const ex=w?.example||exList.find(e=>e&&(e.sense_index===0||e.sense_index===undefined))||exList[0]||null;
  const tip=w?.tips||w?.tip||'';
  const cefr=w?.cefr||w?.cefr_level||'';
  return {meaning,definition,phon,pos,ex,tip,cefr};
}

function hasUsableDefinition(w, m){
  const def=String(m?.definition||'').trim();
  const wordLow=String(w?.word||'').trim().toLowerCase();
  if(!def||def.length<12)return false;
  if(def.toLowerCase()===wordLow)return false;
  if(m?.meaning&&def.toLowerCase()===String(m.meaning).trim().toLowerCase())return false;
  return true;
}

export function selectVocabDifficulty(w, srsRec){
  const m=wordMeta(w);
  const rec=srsRec||{};
  const box=Number(rec.box)||0;
  const right=Number(rec.right)||0;
  const wrong=Number(rec.wrong)||0;
  const lastResult=rec.lastResult??null;
  const canFill=letterCount(w?.word)>=4&&!!m.meaning;
  const canDef=hasUsableDefinition(w,m);

  // Beginner / unseen / box 0-1 / never recalled / recent mistake / high error rate -> Level 1 EN->VI recognition
  if(box<=1||right===0||lastResult===0||wrong>right){
    return {level:1,mode:'abcd',dir:'en2vi',label:'Cấp 1 · Nhận biết EN → VI'};
  }
  // Box 5-6 with consistent right answers -> Level 4 English definition (fallback to fill or vi2en)
  if(box>=5&&right>=4){
    if(canDef)return {level:4,mode:'abcd',dir:'def2en',label:'Cấp 4 · Định nghĩa EN'};
    if(canFill)return {level:3,mode:'fill',dir:'fill',label:'Cấp 3 · Điền chữ cái'};
    return {level:2,mode:'abcd',dir:'vi2en',label:'Cấp 2 · Nhớ chủ động VI → EN'};
  }
  // Box 4 with multiple right answers -> Level 3 fill-in (if usable length & meaning)
  if(box===4&&right>=3){
    if(canFill)return {level:3,mode:'fill',dir:'fill',label:'Cấp 3 · Điền chữ cái'};
    return {level:2,mode:'abcd',dir:'vi2en',label:'Cấp 2 · Nhớ chủ động VI → EN'};
  }
  // Box 2-3 & previously recalled -> Level 2 VI->EN active recall
  return {level:2,mode:'abcd',dir:'vi2en',label:'Cấp 2 · Nhớ chủ động VI → EN'};
}

function maskTargetWord(text, word){
  const src=String(text||'');
  const w=String(word||'').trim();
  if(!src||!w)return src;
  const escaped=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return src.replace(new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`,'gi'),'_____');
}

// Builds a fill-in-the-missing-letters mask keeping ~20–30% spaced hint letters while preserving spaces, hyphens, and apostrophes.
function buildFillMask(word){
  const chars=[...String(word||'')];
  const letterIdxs=[];
  chars.forEach((ch,idx)=>{if(/[a-zA-Z]/.test(ch))letterIdxs.push(idx)});
  const totalLetters=letterIdxs.length;
  const keepCount=totalLetters>=4?Math.max(1,Math.min(Math.floor(totalLetters*0.3),Math.round(totalLetters*0.25)||1)):1;
  const keepSet=new Set();
  if(totalLetters>0){
    keepSet.add(letterIdxs[0]);
    if(keepCount>1){
      const step=Math.max(2,Math.floor(totalLetters/keepCount));
      for(let k=step;k<totalLetters&&keepSet.size<keepCount;k+=step){
        keepSet.add(letterIdxs[k]);
      }
      if(keepSet.size<keepCount&&totalLetters>3)keepSet.add(letterIdxs[totalLetters-1]);
    }
  }
  const tokens=chars.map((ch,idx)=>{
    if(!/[a-zA-Z]/.test(ch))return {ch,type:'sep'};
    if(keepSet.has(idx))return {ch,type:'hint'};
    return {ch:'_',type:'blank'};
  });
  const maskText=tokens.map(t=>t.ch).join(' ');
  return {tokens,maskText,hintCount:keepSet.size,totalLetters};
}

function renderFillMaskHtml(mask){
  const tokens=mask?.tokens||[];
  return `<div class="fill-mask" aria-label="Gợi ý chữ cái">${tokens.map(t=>
    t.type==='hint'?`<span class="fill-char fill-hint">${esc(t.ch)}</span>`:
    t.type==='blank'?`<span class="fill-char fill-blank" aria-hidden="true">_</span>`:
    `<span class="fill-sep">${t.ch===' '?'&nbsp;':esc(t.ch)}</span>`
  ).join('')}</div>`;
}

// Smart distractors for Vocab A/B/C/D: strictly real non-duplicate choices from pool, never synthetic placeholders.
export function buildVocabAbcdQuestion(w, pool=[], dir='en2vi'){
  if(!w||!String(w.word||'').trim())return null;
  const m=wordMeta(w);
  let modeDir=dir||'en2vi';
  if(modeDir==='def2en'&&!hasUsableDefinition(w,m))return null;
  if((modeDir==='en2vi'||modeDir==='vi2en')&&!String(m.meaning||'').trim())return null;
  const isViPrompt=modeDir==='vi2en'||modeDir==='def2en';
  const correctText=isViPrompt?String(w.word).trim():String(m.meaning).trim();
  const correctNorm=normFill(correctText);
  if(!correctNorm)return null;
  const used=new Set([correctNorm]);

  const safePool=Array.isArray(pool)?pool:[];
  const candidates=safePool.filter(p=>p&&p.id!==w.id&&normFill(p.word)!==normFill(w.word));
  const samePos=candidates.filter(p=>m.pos&&p.pos===m.pos);
  const sameCefr=candidates.filter(p=>m.cefr&&p.cefr===m.cefr&&(!m.pos||p.pos!==m.pos));
  const rest=candidates.filter(p=>(!m.pos||p.pos!==m.pos)&&(!m.cefr||p.cefr!==m.cefr));
  const ordered=[...shuffle(samePos),...shuffle(sameCefr),...shuffle(rest)];

  const distractors=[];
  for(const c of ordered){
    if(distractors.length>=3)break;
    const cm=wordMeta(c);
    const label=isViPrompt?c.word:cm.meaning;
    const norm=normFill(label);
    if(!norm||used.has(norm))continue;
    used.add(norm);
    distractors.push(String(label).trim());
  }
  if(distractors.length<3)return null;

  const rawChoices=[correctText,...distractors];
  const perm=shuffle([0,1,2,3]);
  const prompt=modeDir==='vi2en'
    ?`Chọn từ tiếng Anh có nghĩa là: “${m.meaning}”`
    :modeDir==='def2en'
      ?`Chọn từ tiếng Anh khớp định nghĩa: “${m.definition}”`
      :`Từ “${w.word}” ${m.phon?`(${m.phon}) `:''}có nghĩa tiếng Việt là gì?`;

  return {
    mode:'abcd',
    dir:modeDir,
    prompt,
    choices:rawChoices,
    answerIndex:0,
    perm
  };
}

function renderSummaryCardHtml(sum, opts={}){
  if(!sum)return '';
  const isFlash=opts.kind==='flashcards';
  const hasIndep=Number.isFinite(Number(sum.firstRightIndependent));
  const indepCount=hasIndep?Number(sum.firstRightIndependent):Number(sum.firstRight)||0;
  const assistCount=hasIndep?(Number(sum.firstRightAssisted)||0):0;
  const weakList=(sum.weakItems||[]).slice(0,6);
  const assistList=(sum.assistedWords||[]).slice(0,6);
  const title=isFlash?'Hoàn thành phiên Flashcards 10 từ':'Hoàn thành phiên Ôn tập tổng hợp';
  return `<section class="card stack summary-card" aria-label="Tổng kết phiên học">
    <div class="row sp">
      <div class="grow">
        <span class="badge badge-ok">TỔNG KẾT PHIÊN HỌC</span>
        <h3 style="margin-top:6px">${esc(title)}</h3>
      </div>
      <span class="badge">${hasIndep?`${sum.independentAccPct??sum.firstAccPct}% tự nhớ độc lập`:`${sum.firstAccPct}% đúng ngay lần 1`}</span>
    </div>
    <div class="summary-kpis">
      <div class="rkpi"><span class="sm mut">Tổng mục kiểm tra</span><b>${sum.totalChecked}</b><small class="mut">${sum.totalAttempts} lượt trả lời</small></div>
      ${hasIndep
        ?`<div class="rkpi"><span class="sm mut">Đúng độc lập lần 1</span><b style="color:var(--ok)">${indepCount}</b><small class="mut">Không dùng gợi ý (${sum.independentAccPct??0}%)</small></div>
          <div class="rkpi"><span class="sm mut">Đúng có gợi ý</span><b style="color:var(--blue)">${assistCount}</b><small class="mut">Xem nghĩa khi kiểm tra · chưa lên Mastered</small></div>`
        :`<div class="rkpi"><span class="sm mut">Đúng ngay lần 1</span><b style="color:var(--ok)">${sum.firstRight}</b><small class="mut">Tỉ lệ chính xác: ${sum.firstAccPct}%</small></div>
          <div class="rkpi"><span class="sm mut">Sai ở lần 1</span><b style="color:var(--err)">${sum.firstWrong}</b><small class="mut">Tách riêng khỏi đúng lần 1</small></div>`
      }
      <div class="rkpi"><span class="sm mut">${hasIndep?'Sai lần 1 · Đã sửa đúng':'Đã làm lại & sửa đúng'}</span><b style="color:${hasIndep&&sum.firstWrong?'var(--err)':'var(--blue)'}">${hasIndep?`${sum.firstWrong} sai · ${sum.recovered} sửa`:sum.recovered}</b><small class="mut">Tỉ lệ phục hồi: ${sum.recoveryPct}%</small></div>
    </div>
    <div class="card tint stack" style="gap:6px">
      <div class="row sp sm"><span>Mục đến hạn / cần ôn tiếp theo</span><b>${sum.nextDueCount} mục</b></div>
      ${sum.weakestTopic?`<div class="row sp sm"><span>Chủ điểm / nguồn cần chú ý nhất</span><b>${esc(sum.weakestTopic)}</b></div>`:''}
      ${weakList.length?`<div class="stack" style="gap:4px"><span class="sm mut">Các mục từng sai trong phiên (đã được xếp ôn sớm):</span><div class="chips">${weakList.map(x=>`<span class="badge badge-warn">${esc(x)}</span>`).join('')}</div></div>`:`<p class="sm mut" style="margin:0">Không có mục nào bị sai ở lần 1 — trí nhớ rất vững!</p>`}
      ${assistList.length?`<div class="stack" style="gap:4px"><span class="sm mut">Các từ đã xem gợi ý khi kiểm tra (cần tự nhớ lại lần sau):</span><div class="chips">${assistList.map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div></div>`:''}
    </div>
    <div class="row">
      ${opts.primaryBtn||''}
      ${opts.secondaryBtn||''}
      <a class="btn" href="#/buddy">Xem phân tích Buddy</a>
    </div>
  </section>`;
}

/* ================= Flashcards — Progressive 1-by-1 (Study 1 -> Quiz 1 -> Next) across 10 words ================= */
const FC_CEFR=['Tất cả','A1','A2','B1','B2','C1'];
const F_OPT={topic:'Tất cả',cefr:'Tất cả',topics:null};

function flDefault(){
  return {
    state:states.IDLE,
    flow:'progressive',
    phase:'cards',
    ids:[],
    words:[],
    items:[],
    i:0,
    flip:false,
    answers:{},
    quiz:null,
    summary:null,
    stats:{
      totalWords:0,
      studiedCount:0,
      firstRightIndependent:0,
      firstRightAssisted:0,
      firstRight:0,
      firstWrong:0,
      recovered:0,
      totalAttempts:0,
      hintUsedCount:0,
      wrongWords:[],
      assistedWords:[]
    },
    startedAt:0
  };
}
function fl(){return getSession('flashcards')||flDefault()}
async function ensureFcTopics(){
  if(F_OPT.topics)return F_OPT.topics;
  try{const c=await categories();F_OPT.topics=['Tất cả',...(c.categories||[]).map(x=>x.id)]}catch{F_OPT.topics=['Tất cả']}
  return F_OPT.topics;
}

async function buildSingleWordQuiz(slot, srsBefore, poolArg=null){
  const pool=poolArg||await vocabPool();
  if(!poolArg)notifyVocabPoolStatus({context:'tạo câu hỏi từ vựng'});
  const wObj={
    id:slot.wordId,
    word:slot.word,
    meaning:slot.meaning,
    definition:slot.definition,
    phonetic:slot.phonetic,
    pos:slot.pos,
    cefr_level:slot.cefr,
    cefr:slot.cefr,
    example:slot.example,
    tips:slot.tip
  };
  const diff=selectVocabDifficulty(wObj,srsBefore);
  const base={
    wordId:slot.wordId,
    word:slot.word,
    meaning:slot.meaning,
    definition:slot.definition,
    phonetic:slot.phonetic,
    pos:slot.pos,
    cefr:slot.cefr,
    example:slot.example,
    tip:slot.tip,
    topics:slot.topics||[],
    difficultyLevel:diff.level,
    difficultyLabel:diff.label,
    curInput:'',
    hintOpen:false,
    hintUsed:false,
    answered:false,
    firstTried:false,
    wrongInSession:false,
    wrongCount:0,
    retryCount:0,
    recovered:false,
    lastResult:null
  };
  const makeFill=()=>({
    ...base,
    mode:'fill',
    dir:'fill',
    difficultyLevel:diff.mode==='fill'?diff.level:3,
    difficultyLabel:diff.mode==='fill'?diff.label:'Cấp 3 · Điền chữ cái',
    prompt:'Điền từ tiếng Anh phù hợp (giữ nguyên dấu cách/gạch nối nếu có):',
    mask:buildFillMask(slot.word)
  });
  const canFill=letterCount(slot.word)>=4&&!!String(slot.meaning||'').trim();
  if(diff.mode==='fill'&&canFill)return makeFill();
  let qData=buildVocabAbcdQuestion(wObj,pool,diff.dir);
  if(!qData&&diff.dir!=='en2vi'){
    qData=buildVocabAbcdQuestion(wObj,pool,'vi2en')||buildVocabAbcdQuestion(wObj,pool,'en2vi');
  }
  if(!qData&&canFill)return makeFill();
  if(!qData)return null;
  return {...base,...qData};
}

function isWordTestable(w, pool){
  if(!w||!String(w.word||'').trim())return false;
  const m=wordMeta(w);
  if(letterCount(w.word)>=4&&!!String(m.meaning||'').trim())return true;
  return !!(buildVocabAbcdQuestion(w,pool,'en2vi')||buildVocabAbcdQuestion(w,pool,'def2en'));
}

// Legacy batch quiz builder preserved for compatibility with older saved sessions
async function buildFlashcardQuiz(words){
  const pool=await vocabPool();
  notifyVocabPoolStatus({context:'tạo bài kiểm tra flashcards'});
  const items=(words||[]).filter(Boolean).slice(0,10).map((w,idx)=>{
    const m=wordMeta(w);
    const rec=ctx.progress?.words?.[w.id]||null;
    const diff=selectVocabDifficulty(w,rec);
    const base={
      idx,wordId:w.id,word:w.word,meaning:m.meaning,definition:m.definition,phonetic:m.phon,
      pos:m.pos,cefr:m.cefr,example:m.ex,tip:m.tip,topics:w.topics||[],
      difficultyLevel:diff.level,difficultyLabel:diff.label,
      firstTried:false,wrongInSession:false,wrongCount:0,recovered:false
    };
    const canFill=letterCount(w.word)>=4&&!!String(m.meaning||'').trim();
    if(diff.mode==='fill'&&canFill){
      return {...base,mode:'fill',prompt:'Điền từ tiếng Anh phù hợp (giữ nguyên dấu cách/gạch nối nếu có):',mask:buildFillMask(w.word)};
    }
    const qData=buildVocabAbcdQuestion(w,pool,diff.dir)||buildVocabAbcdQuestion(w,pool,'en2vi');
    if(!qData){
      if(canFill)return {...base,mode:'fill',prompt:'Điền từ tiếng Anh phù hợp (giữ nguyên dấu cách/gạch nối nếu có):',mask:buildFillMask(w.word)};
      return null;
    }
    return {...base,...qData};
  }).filter(Boolean);
  return {
    items,
    queue:items.map((_,i)=>i),
    cursor:0,
    curInput:'',
    answered:false,
    lastResult:null,
    stats:{totalItems:items.length,firstRight:0,firstWrong:0,recovered:0,totalAttempts:0,wrongWords:[]}
  };
}

function renderQuizHintBoxHtml(item){
  const showFullEx=item.dir==='en2vi';
  const exEn=item.example?.en?(showFullEx?item.example.en:maskTargetWord(item.example.en,item.word)):'';
  const exVi=item.example?.vi||'';
  const defTxt=item.dir==='def2en'?'':item.definition;
  const tipTxt=item.tip?(showFullEx?item.tip:maskTargetWord(item.tip,item.word)):'';
  return `<div class="fc-quiz-hint card tint stack" style="gap:6px" data-quiz-hint>
    <div class="row sp">
      <b class="sm">Gợi ý nghĩa tiếng Việt (tự chọn đáp án, không tự khóa)</b>
      <span class="badge">Có hỗ trợ</span>
    </div>
    ${item.meaning?`<div class="fc-hint-vi"><b>Nghĩa:</b> ${esc(item.meaning)}</div>`:''}
    ${defTxt?`<div class="sm mut"><b>Định nghĩa EN:</b> ${esc(defTxt)}</div>`:''}
    ${item.pos||item.cefr?`<div class="row" style="gap:6px">${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}${item.cefr?`<span class="badge">${esc(item.cefr)}</span>`:''}</div>`:''}
    ${exEn||exVi?`<div class="fc-ex-box" style="margin-top:2px">${exEn?`<div class="fc-ex-en">“${esc(exEn)}”</div>`:''}${exVi?`<div class="fc-ex-vi">${esc(exVi)}</div>`:''}</div>`:''}
    ${tipTxt?`<div class="sm"><b>Mẹo nhớ:</b> ${esc(tipTxt)}</div>`:''}
  </div>`;
}

function renderProgressiveQuiz(f){
  const total=f.items?.length||10;
  const slot=f.items?.[f.i];
  const item=slot?.quiz;
  if(!slot||!item)return empty('Không có dữ liệu câu hỏi','Hãy bắt đầu một phiên 10 từ mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>');
  if(item.mode==='unusable'||item.unusable||(item.mode==='abcd'&&(!Array.isArray(item.choices)||item.choices.length<2))){
    return `<div class="stack fc-wrap">
      <div class="row sp sm"><b>Kiểm tra từng từ · Từ ${f.i+1} / ${total}</b><span class="badge badge-warn">Thiếu dữ liệu kiểm tra</span></div>
      <section class="card stack">
        <h3>Không đủ dữ liệu để tạo câu hỏi cho “${esc(item.word||slot.word||'từ này')}”</h3>
        <p class="mut sm">Từ này không có đủ nghĩa/đáp án nhiễu hợp lệ để kiểm tra khách quan nên hệ thống không chấm sai và không tạo lựa chọn giả.</p>
        <div><button type="button" class="btn p" data-act="fqskip">${f.i<total-1?'Bỏ qua & sang từ tiếp theo →':'Bỏ qua & hoàn tất phiên →'}</button></div>
      </section>
    </div>`;
  }
  const doneWords=f.items.filter(x=>x.completed).length;
  const lr=item.lastResult;
  const isRetry=item.wrongCount>0&&!(item.answered&&lr?.correct);
  const pct=Math.round((doneWords/Math.max(1,total))*100);

  let feedbackTitle='';
  if(item.answered&&lr){
    if(lr.correct){
      if(lr.recovered)feedbackTitle=lr.hintUsed?'✓ Đã sửa đúng (có gợi ý · tính là câu phục hồi)':'✓ Đã sửa đúng (tính là câu phục hồi)';
      else if(lr.hintUsed)feedbackTitle='✓ Đúng (có xem gợi ý — ghi nhận mức nhớ hỗ trợ)';
      else feedbackTitle='✓ Chính xác ngay lần đầu (tự nhớ độc lập)!';
    }else{
      feedbackTitle='✕ Chưa đúng — hãy xem lại nghĩa và làm lại từ này';
    }
  }

  const nextBtnText=!lr?.correct
    ?'Làm lại từ này →'
    :(f.i<total-1?'Từ tiếp theo →':'Xem tổng kết phiên →');

  const feedbackHtml=item.answered&&lr?`<div class="card ${lr.correct?'ok':'warn'} stack" style="gap:6px" data-quiz-feedback>
    <div class="row sp">
      <b>${esc(feedbackTitle)}</b>
      <span class="badge ${lr.correct?(lr.hintUsed?'':'badge-ok'):'badge-warn'}">${lr.correct?(lr.hintUsed?'Nhớ có hỗ trợ':'Nhớ độc lập'):'Làm lại ngay'}</span>
    </div>
    <div><b>${esc(item.word)}</b> ${item.phonetic?`<span class="mut sm">${esc(item.phonetic)}</span>`:''} ${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}</div>
    <p class="sm" style="margin:0">Nghĩa: <b>${esc(item.meaning)}</b>${item.definition?` · <span class="mut">${esc(item.definition)}</span>`:''}</p>
    ${item.example?.en?`<p class="sm mut" style="margin:0">“${esc(item.example.en)}”${item.example.vi?` — ${esc(item.example.vi)}`:''}</p>`:''}
    ${item.tip?`<p class="sm" style="margin:0"><b>Mẹo nhớ:</b> ${esc(item.tip)}</p>`:''}
    <div class="row"><button type="button" class="btn sm" data-act="speak" data-arg="${esc(item.word)}">${icon('lis',16,'currentColor')} Nghe phát âm</button><button type="button" class="btn p" data-act="fqcont" style="margin-left:auto">${esc(nextBtnText)}</button></div>
  </div>`:'';

  const hintToggleBtn=!item.answered
    ?`<button type="button" class="btn sm" data-act="fqhint" aria-expanded="${!!item.hintOpen}">${item.hintOpen?'Ẩn gợi ý nghĩa':'Xem lại nghĩa tiếng Việt'}</button>`
    :'';

  const preSpeakBtn=(item.dir==='en2vi'||item.answered)
    ?`<button type="button" class="btn sm" data-act="speak" data-arg="${esc(item.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>`
    :'';

  const hintStatusNote=!item.answered&&item.hintUsed
    ?`<p class="sm mut" style="margin:0">Bạn đã mở gợi ý tiếng Việt cho câu này — trả lời đúng vẫn được ghi nhận nhưng chưa tính là tự nhớ độc lập.</p>`
    :'';

  if(item.mode==='fill'){
    return `<div class="stack fc-wrap">
      <div class="row sp sm">
        <b>Kiểm tra từng từ · Từ ${f.i+1} / ${total}</b>
        <span class="badge ${isRetry?'badge-warn':'topic-tag'}">${esc(isRetry?'Làm lại từ chưa đúng':(item.difficultyLabel||'Điền chữ cái'))}</span>
      </div>
      ${bar(pct,`Tiến độ kiểm tra ${doneWords}/${total} từ`)}
      <section class="card q stack">
        <div class="row sp">
          <div class="grow">
            <div class="sm mut">Nghĩa tiếng Việt</div>
            <h3 class="wrap" style="margin-top:2px">${esc(item.meaning)}</h3>
            ${item.definition?`<p class="sm mut wrap" style="margin-top:4px">${esc(item.definition)}</p>`:''}
          </div>
          ${hintToggleBtn}
        </div>
        ${item.pos||item.cefr?`<div class="row">${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}${item.cefr?`<span class="badge">${esc(item.cefr)}</span>`:''}</div>`:''}
        ${!item.answered&&item.hintOpen?renderQuizHintBoxHtml(item):''}
        ${hintStatusNote}
        ${renderFillMaskHtml(item.mask)}
        <div class="stack sm">
          <label class="sm mut" for="fq-fill">Gõ đầy đủ từ tiếng Anh (không phân biệt hoa/thường, giữ khoảng trắng hoặc dấu gạch nối):</label>
          <div class="row">
            <input id="fq-fill" class="in grow" data-in="ffill" value="${esc(item.curInput||'')}" placeholder="Nhập từ tiếng Anh…" autocomplete="off" autocapitalize="none" spellcheck="false" ${item.answered?'disabled':''}>
            ${item.answered?'':`<button type="button" class="btn p" data-act="ffillsub">Kiểm tra</button>`}
          </div>
        </div>
        ${feedbackHtml}
      </section>
    </div>`;
  }

  const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:[0,1,2,3];
  return `<div class="stack fc-wrap">
    <div class="row sp sm">
      <b>Kiểm tra từng từ · Từ ${f.i+1} / ${total}</b>
      <span class="badge ${isRetry?'badge-warn':'topic-tag'}">${esc(isRetry?'Làm lại từ chưa đúng':(item.difficultyLabel||'Trắc nghiệm 4 lựa chọn'))}</span>
    </div>
    ${bar(pct,`Tiến độ kiểm tra ${doneWords}/${total} từ`)}
    <section class="card q stack">
      <div class="row sp">
        <span class="sm mut">Từ ${f.i+1} / ${total}${isRetry?` · làm lại lần ${item.wrongCount}`:''}</span>
        <div class="row" style="gap:8px">${preSpeakBtn}${hintToggleBtn}</div>
      </div>
      <h3 class="wrap">${esc(item.prompt)}</h3>
      ${!item.answered&&item.hintOpen?renderQuizHintBoxHtml(item):''}
      ${hintStatusNote}
      ${perm.map((oi,di)=>{
        const isCorrectChoice=item.answered&&oi===item.answerIndex;
        const isChosenWrong=item.answered&&lr&&!lr.correct&&lr.chosenOrig===oi;
        const cls=isCorrectChoice?'ok':isChosenWrong?'bad':'';
        return `<button class="opt ${cls}" data-act="fquizans" data-arg="${di}" ${item.answered?'disabled':''} aria-pressed="${item.answered&&lr?.chosenOrig===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(item.choices[oi])}</span></button>`;
      }).join('')}
      ${feedbackHtml}
    </section>
  </div>`;
}

function renderFlashQuiz(f){
  if(f.flow==='progressive')return renderProgressiveQuiz(f);
  const q=f.quiz;
  if(!q||!q.items?.length)return empty('Không có dữ liệu bài kiểm tra','Hãy bắt đầu một phiên 10 từ mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>');
  const itemIdx=q.queue[q.cursor];
  const item=q.items[itemIdx];
  if(!item)return empty('Phiên kiểm tra đã xong','Nhấn tiếp tục để xem tổng kết.');
  const doneUnique=q.items.filter(x=>x.firstTried&&!x.wrongInSession||x.recovered).length;
  const totalUnique=q.items.length;
  const lr=q.lastResult;
  const isRetry=item.wrongCount>0&&!(q.answered&&lr?.correct);

  const feedbackHtml=q.answered&&lr?`<div class="card ${lr.correct?'ok':'warn'} stack" style="gap:6px" data-quiz-feedback>
    <div class="row sp">
      <b>${lr.correct?(lr.recovered?'✓ Đã sửa đúng (tính là câu phục hồi)':'✓ Chính xác ngay lần đầu!'):'✕ Chưa đúng — từ này sẽ quay lại để bạn làm lại'}</b>
      <span class="badge ${lr.correct?'badge-ok':'badge-warn'}">${lr.correct?'Đã qua':'Cần làm lại'}</span>
    </div>
    <div><b>${esc(item.word)}</b> ${item.phonetic?`<span class="mut sm">${esc(item.phonetic)}</span>`:''} ${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}</div>
    <p class="sm" style="margin:0">Nghĩa: <b>${esc(item.meaning)}</b>${item.definition?` · <span class="mut">${esc(item.definition)}</span>`:''}</p>
    ${item.example?.en?`<p class="sm mut" style="margin:0">“${esc(item.example.en)}”${item.example.vi?` — ${esc(item.example.vi)}`:''}</p>`:''}
    ${item.tip?`<p class="sm" style="margin:0"><b>Mẹo nhớ:</b> ${esc(item.tip)}</p>`:''}
    <div class="row"><button class="btn sm" data-act="speak" data-arg="${esc(item.word)}">${icon('lis',16,'currentColor')} Nghe phát âm</button><button class="btn p" data-act="fqcont" style="margin-left:auto">${q.cursor<q.queue.length-1?'Câu tiếp theo →':'Xem tổng kết phiên →'}</button></div>
  </div>`:'';

  const hintToggleBtn=!q.answered
    ?`<button type="button" class="btn sm" data-act="fqhint" aria-expanded="${!!q.hintOpen}">${q.hintOpen?'Ẩn gợi ý nghĩa':'Xem lại nghĩa tiếng Việt'}</button>`
    :'';

  if(item.mode==='fill'){
    return `<div class="stack fc-wrap">
      <div class="row sp sm">
        <b>Kiểm tra ghi nhớ · Đã xong ${doneUnique}/${totalUnique} từ</b>
        <span class="badge ${isRetry?'badge-warn':'topic-tag'}">${isRetry?'Làm lại từ chưa đúng':'Điền chữ cái còn thiếu'}</span>
      </div>
      ${bar(Math.round((doneUnique/Math.max(1,totalUnique))*100),'Tiến độ kiểm tra 10 từ')}
      <section class="card q stack">
        <div class="row sp">
          <div class="grow">
            <div class="sm mut">Nghĩa tiếng Việt</div>
            <h3 class="wrap" style="margin-top:2px">${esc(item.meaning)}</h3>
            ${item.definition?`<p class="sm mut wrap" style="margin-top:4px">${esc(item.definition)}</p>`:''}
          </div>
          ${hintToggleBtn}
        </div>
        ${item.pos||item.cefr?`<div class="row">${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}${item.cefr?`<span class="badge">${esc(item.cefr)}</span>`:''}</div>`:''}
        ${!q.answered&&q.hintOpen?renderQuizHintBoxHtml(item):''}
        ${renderFillMaskHtml(item.mask)}
        <div class="stack sm">
          <label class="sm mut" for="fq-fill">Gõ đầy đủ từ tiếng Anh (không phân biệt hoa/thường, giữ khoảng trắng hoặc dấu gạch nối):</label>
          <div class="row">
            <input id="fq-fill" class="in grow" data-in="ffill" value="${esc(q.curInput||'')}" placeholder="Nhập từ tiếng Anh…" autocomplete="off" autocapitalize="none" spellcheck="false" ${q.answered?'disabled':''}>
            ${q.answered?'':`<button type="button" class="btn p" data-act="ffillsub">Kiểm tra</button>`}
          </div>
        </div>
        ${feedbackHtml}
      </section>
    </div>`;
  }

  const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:[0,1,2,3];
  return `<div class="stack fc-wrap">
    <div class="row sp sm">
      <b>Kiểm tra ghi nhớ · Đã xong ${doneUnique}/${totalUnique} từ</b>
      <span class="badge ${isRetry?'badge-warn':'topic-tag'}">${isRetry?'Làm lại từ chưa đúng':'Trắc nghiệm 4 lựa chọn'}</span>
    </div>
    ${bar(Math.round((doneUnique/Math.max(1,totalUnique))*100),'Tiến độ kiểm tra 10 từ')}
    <section class="card q stack">
      <div class="row sp">
        <span class="sm mut">Câu ${q.cursor+1} / ${q.queue.length}${isRetry?' (ôn lại)':''}</span>
        <div class="row" style="gap:8px">${item.dir==='en2vi'?`<button type="button" class="btn sm" data-act="speak" data-arg="${esc(item.word)}">${icon('lis',17,'currentColor')} Nghe</button>`:''}${hintToggleBtn}</div>
      </div>
      <h3 class="wrap">${esc(item.prompt)}</h3>
      ${!q.answered&&q.hintOpen?renderQuizHintBoxHtml(item):''}
      ${perm.map((oi,di)=>{
        const isCorrectChoice=q.answered&&oi===item.answerIndex;
        const isChosenWrong=q.answered&&lr&&!lr.correct&&lr.chosenOrig===oi;
        const cls=isCorrectChoice?'ok':isChosenWrong?'bad':'';
        return `<button class="opt ${cls}" data-act="fquizans" data-arg="${di}" ${q.answered?'disabled':''} aria-pressed="${q.answered&&lr?.chosenOrig===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(item.choices[oi])}</span></button>`;
      }).join('')}
      ${feedbackHtml}
    </section>
  </div>`;
}

function renderProgressiveStudy(f){
  const total=f.items?.length||10;
  const slot=f.items?.[f.i];
  if(!slot)return empty('Phiên không còn từ nào','Hãy bắt đầu một phiên mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>');
  const isOpen=!!slot.meaningOpen;
  const doneCount=f.items.filter(x=>x.completed).length;
  const pct=Math.max(10,Math.round(((f.i+0.5)/Math.max(1,total))*100));
  return `<div class="stack fc-wrap">
    <div class="row sp sm">
      <b>Từ ${f.i+1} / ${total} · Học thẻ từ vựng</b>
      <span class="badge">${isOpen?'Đang xem nghĩa tiếng Việt':'Mặt trước · chưa hiện nghĩa'}</span>
    </div>
    ${bar(pct,`Tiến độ phiên (${doneCount}/${total} từ đã hoàn thành)`)}
    <section class="card fc fc-study ${isOpen?'back':''} stack" aria-label="Thẻ từ ${esc(slot.word)}">
      <div class="fc-front stack" style="gap:8px;align-items:center;width:100%">
        <h2 class="fc-word-hero wrap">${esc(slot.word)}</h2>
        ${slot.phonetic?`<div class="fc-phon-lg">${esc(slot.phonetic)}</div>`:''}
        <div class="fc-meta">
          ${slot.pos?`<span class="fc-pos">${esc(posLabel(slot.pos))}</span>`:''}
          ${slot.cefr?`<span class="badge">${esc(slot.cefr)}</span>`:''}
        </div>
        <div class="row fc-card-actions" style="justify-content:center;margin-top:4px">
          <button type="button" class="btn" data-act="speak" data-arg="${esc(slot.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>
          <button type="button" class="btn ${isOpen?'':'p'}" data-act="flip" aria-expanded="${isOpen}">${isOpen?'Ẩn nghĩa tiếng Việt':'Xem nghĩa tiếng Việt'}</button>
        </div>
      </div>
      ${isOpen?`<div class="fc-meaning-panel stack" data-fc-meaning>
        ${slot.meaning?`<div class="fc-meaning">${esc(slot.meaning)}</div>`:'<div class="sm mut">Chưa có nghĩa tiếng Việt trong dữ liệu gốc.</div>'}
        ${slot.definition?`<div class="fc-def">${esc(slot.definition)}</div>`:''}
        ${slot.example?.en?`<div class="fc-ex-box"><div class="fc-ex-en">“${esc(slot.example.en)}”</div>${slot.example.vi?`<div class="fc-ex-vi">${esc(slot.example.vi)}</div>`:''}</div>`:''}
        ${slot.tip?`<div class="fc-tip"><b>Mẹo ghi nhớ:</b> ${esc(slot.tip)}</div>`:''}
      </div>`:''}
    </section>
    <div class="row sp">
      <button type="button" class="btn sm" data-act="fpause">⏸ Tạm dừng</button>
      <button type="button" class="btn p" data-act="fnext" style="margin-left:auto">${isOpen?'Tiếp tục học từ này · Kiểm tra →':'Kiểm tra từ này →'}</button>
    </div>
  </div>`;
}

reg('flashcards',{title:'Flashcards',render:()=>{
  const f=fl(),total=(f.flow==='progressive'?f.items?.length:f.ids?.length)||10;
  let body='';
  if(f.state===states.COMPLETED){
    body=f.summary
      ?renderSummaryCardHtml(f.summary,{
        kind:'flashcards',
        primaryBtn:`<button class="btn p" data-act="fstart">Học 10 từ mới</button>`,
        secondaryBtn:`<a class="btn" href="#/review">Mở Ôn tập tổng hợp</a>`
      })
      :`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Bạn đã hoàn thành 10 từ</h3><div class="row"><button class="btn p" data-act="fstart">Học 10 từ mới</button><a class="btn" href="#/review">Mở Ôn tập</a></div></div>`;
  }else if(f.state===states.IDLE){
    body=`<div class="card stack"><span class="badge">PHIÊN 10 TỪ · HỌC TỪNG TỪ &amp; KIỂM TRA NGAY</span><h3>Sẵn sàng học 10 từ mới?</h3><p class="mut">Mỗi từ đi theo 2 bước: xem từ &amp; mở nghĩa tiếng Việt khi cần → kiểm tra ngay từ vừa học. Độ khó câu hỏi tăng dần theo mức độ ghi nhớ thực tế (SRS).</p>
    <div><div class="sm mut" style="margin-bottom:6px">Trình độ CEFR</div>${chips('CEFR Flashcard',FC_CEFR,F_OPT.cefr,'fcefr')}</div>
    <div class="row"><button class="btn p" data-act="fstart">Bắt đầu phiên</button><a class="btn" href="#/dictionary">Chọn từ trong Từ điển</a></div></div>`;
  }else if(f.state===states.PAUSED||f.state===states.SAVED){
    const slot=f.flow==='progressive'?f.items?.[f.i]:null;
    const stepText=slot?(slot.step==='quiz'?'Bước kiểm tra từ này':'Bước xem thẻ'):(f.phase==='quiz'?'Bài kiểm tra 10 từ':'Bước xem thẻ');
    body=`<div class="card stack"><span class="badge">PHIÊN ĐANG TẠM DỪNG</span><h3>Đang dừng ở từ ${f.i+1} / ${total} (${esc(stepText)})</h3><p class="mut">Tiến độ, trạng thái xem nghĩa và gợi ý của phiên vẫn được giữ nguyên.</p><div class="row"><button class="btn p" data-act="fresume">▶ Tiếp tục học</button><button class="btn" data-act="fstart">Bắt đầu phiên mới</button></div></div>`;
  }else if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    if(!slot)body=empty('Phiên không còn từ nào','Hãy bắt đầu một phiên mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>');
    else if(slot.step==='quiz')body=renderProgressiveQuiz(f);
    else body=renderProgressiveStudy(f);
  }else if(f.phase==='quiz'){
    body=renderFlashQuiz(f);
  }else{
    const w=f.words?.[f.i];
    if(!w){body=empty('Phiên không còn từ nào','Hãy bắt đầu một phiên mới.','<div><button class="btn p" data-act="fstart">Bắt đầu phiên mới</button></div>')}
    else{
      const m=wordMeta(w);
      body=`<div class="stack fc-wrap">
      <div class="row sp sm"><b>Thẻ ${f.i+1} / ${total}</b><span class="mut">${f.flip?'Mặt sau':'Mặt trước · chưa hiện nghĩa'}</span></div>
      ${bar((f.i+1)/total*100,'Tiến độ phiên')}
      <section class="card fc ${f.flip?'back':''} stack">
        <div class="stack wrap" style="gap:8px;align-items:center;width:100%">
          ${f.flip
            ?`<div class="fc-meta"><span class="fc-word-sm">${esc(w.word)}</span>${m.phon?`<span class="fc-phon">${esc(m.phon)}</span>`:''}${m.pos?`<span class="fc-pos">${esc(posLabel(m.pos))}</span>`:''}${m.cefr?`<span class="badge">${esc(m.cefr)}</span>`:''}</div>
              <div class="fc-meaning">${esc(m.meaning)}</div>
              ${m.definition?`<div class="fc-def">${esc(m.definition)}</div>`:''}
              ${m.ex?`<div class="fc-ex-box"><div class="fc-ex-en">“${esc(m.ex.en)}”</div>${m.ex.vi?`<div class="fc-ex-vi">${esc(m.ex.vi)}</div>`:''}</div>`:''}
              ${m.tip?`<div class="fc-tip"><b>Mẹo ghi nhớ:</b> ${esc(m.tip)}</div>`:''}`
            :`<h2 class="fc-word-hero">${esc(w.word)}</h2><span class="mut">${esc(m.phon)}</span><span class="badge">${esc(m.cefr||'')}</span>`}
        </div>
        <div class="row" style="justify-content:center">
          <button type="button" class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>
          <button type="button" class="btn ${f.flip?'':'p'}" data-act="flip">${f.flip?'Ẩn nghĩa tiếng Việt':'Xem nghĩa tiếng Việt'}</button>
        </div>
      </section>
      <div class="row"><button type="button" class="btn p" data-act="fnext" style="margin-left:auto">${f.i<total-1?'Thẻ tiếp →':'Làm bài kiểm tra 10 từ →'}</button></div>
    </div>`;
    }
  }
  return `${head('Flashcards','Học từng từ · xem nghĩa tiếng Việt khi cần · kiểm tra tăng dần độ khó.')}${body}`;
}});

export function flashTopic(v){F_OPT.topic=v;redraw()}
export function flashCefr(v){F_OPT.cefr=v;redraw()}
export async function flashStart(targetEl=null){
  return withLoading({
    key:'flash:start',
    block:true,
    scope:'route',
    message:'Đang tạo phiên Flashcards…',
    detail:'Đang chọn các từ vựng hợp lệ từ kho dữ liệu.',
    targetEl,
    lockSelector:'[data-act=fstart]',
    fn:async()=>{
      const navGen=currentToken('route');
      const flashTok=nextToken('flash');
      const isValid=()=>isLatestToken('flash',flashTok)&&isLatestToken('route',navGen);
      stopSpeak();
      await ensureFcTopics();
      if(!isValid())return;
      const f=flDefault();
      toast({type:'info',title:'Đang tạo phiên',msg:'Chọn từ vựng hợp lệ từ kho từ vựng…'});
      const pool=await vocabPool();
      if(!isValid())return;
      notifyVocabPoolStatus({
        context:'danh sách flashcards có thể thiếu từ',
        onRetry:()=>flashStart(targetEl)
      });
      const candidateIds=await flashcardsCandidates(ctx.progress,{topic:F_OPT.topic,cefr:F_OPT.cefr,pool});
      if(!isValid())return;
      if(!candidateIds.length){
        toast({type:'warning',title:'Chưa có từ phù hợp',msg:'Không tìm thấy từ vựng khớp bộ lọc hiện tại.'});
        if(ctx.cur==='flashcards')redraw();
        return;
      }
      const poolById=new Map(pool.map(w=>[w.id,w]));
      const shardCache=new Map();
      const loadRawWord=async id=>{
        const meta=poolById.get(id);
        const letter=meta?.letter||(String(id).match(/^[a-z]/i)?.[0]||'a').toUpperCase();
        if(!shardCache.has(letter)){
          try{
            const ws=await letterWords(letter);
            shardCache.set(letter,new Map((ws||[]).map(w=>[w.id,w])));
          }catch{
            shardCache.set(letter,new Map());
          }
        }
        return shardCache.get(letter).get(id)||wordById(id);
      };
      const validWords=[];
      let cursor=0;
      while(validWords.length<10&&cursor<candidateIds.length){
        if(!isValid())return;
        const need=10-validWords.length;
        const batchIds=candidateIds.slice(cursor,cursor+need);
        cursor+=batchIds.length;
        const loadedBatch=(await Promise.all(batchIds.map(loadRawWord))).filter(Boolean);
        if(!isValid())return;
        for(const w of loadedBatch){
          if(isWordTestable(w,pool)){
            validWords.push(w);
            if(validWords.length>=10)break;
          }
        }
      }
      if(!isValid())return;
      if(!validWords.length){
        toast({type:'warning',title:'Không đủ dữ liệu kiểm tra',msg:'Các từ khớp bộ lọc chưa đủ nghĩa hoặc phương án nhiễu hợp lệ để tạo bài kiểm tra.'});
        if(ctx.cur==='flashcards')redraw();
        return;
      }
      f.words=validWords;
      f.ids=f.words.map(w=>w.id);
      f.items=f.words.map((w,idx)=>{
        const m=wordMeta(w);
        const rec=ctx.progress?.words?.[w.id]||null;
        return {
          idx,
          wordId:w.id,
          word:w.word,
          meaning:m.meaning,
          definition:m.definition,
          phonetic:m.phon,
          pos:m.pos,
          cefr:m.cefr,
          example:m.ex,
          tip:m.tip,
          topics:w.topics||[],
          step:'study',
          meaningOpen:false,
          meaningViewed:false,
          seenRecorded:false,
          completed:false,
          srsBefore:rec?{box:rec.box||0,seen:rec.seen||0,right:rec.right||0,wrong:rec.wrong||0,lastResult:rec.lastResult??null}:null,
          quiz:null
        };
      });
      f.stats.totalWords=f.items.length;
      f.state=states.ACTIVE;
      f.phase='cards';
      f.startedAt=Date.now();
      await setSession('flashcards',f);
      if(f.items.length<10){
        toast({type:'info',title:`Phiên gồm ${f.items.length} từ`,msg:'Bộ lọc hiện tại chỉ có đủ dữ liệu hợp lệ cho số từ này (không bù từ ngoài bộ lọc).'});
      }
      buddyEvent('flash_start');
      if(ctx.cur==='flashcards')redraw();
    }
  });
}

export function flashFlip(){
  const f=fl();
  if(f.state!==states.ACTIVE)return;
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    if(!slot||slot.step!=='study')return;
    slot.meaningOpen=!slot.meaningOpen;
    if(slot.meaningOpen)slot.meaningViewed=true;
    f.flip=slot.meaningOpen;
    setSession('flashcards',f);
    redraw();
    return;
  }
  f.flip=!f.flip;
  setSession('flashcards',f);
  redraw();
}

const fcAdvancingLocks=new Set();
export async function flashNext(targetEl=null){
  const f=fl();stopSpeak();
  if(f.state!==states.ACTIVE)return;
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    if(!slot||slot.step!=='study')return;
    const lockKey=`study:${f.i}:${slot.wordId||''}`;
    if(fcAdvancingLocks.has(lockKey))return;
    fcAdvancingLocks.add(lockKey);
    try{
      await withLoading({
        key:'flash:next:'+slot.wordId,
        block:false,
        targetEl,
        lockSelector:'[data-act=fnext]',
        fn:async()=>{
          if(!slot.srsBefore){
            const curRec=ctx.progress?.words?.[slot.wordId]||null;
            slot.srsBefore=curRec?{box:curRec.box||0,seen:curRec.seen||0,right:curRec.right||0,wrong:curRec.wrong||0,lastResult:curRec.lastResult??null}:null;
          }
          if(!slot.seenRecorded){
            slot.seenRecorded=true;
            markSeen(ctx.progress,slot.wordId);
            f.answers[slot.wordId]=slot.meaningViewed?1:0;
            f.stats.studiedCount=(f.stats.studiedCount||0)+1;
          }
          if(!slot.quiz){
            const built=await buildSingleWordQuiz(slot,slot.srsBefore);
            slot.quiz=built||{
              wordId:slot.wordId,word:slot.word,meaning:slot.meaning,definition:slot.definition,
              phonetic:slot.phonetic,pos:slot.pos,cefr:slot.cefr,example:slot.example,tip:slot.tip,
              topics:slot.topics||[],mode:'unusable',unusable:true,answered:false
            };
          }
          slot.step='quiz';
          f.phase='quiz';
          f.flip=false;
          if(slot._advancing)delete slot._advancing;
          await setSession('flashcards',f);
          ctx.stats=stats(ctx.progress);
          buddyEvent('curious');
          if(ctx.cur==='flashcards')redraw();
          await writeProgress(ctx.progress).catch(()=>{});
        }
      });
    }finally{
      fcAdvancingLocks.delete(lockKey);
    }
    return;
  }
  // Legacy batch-10 fallback
  if(f.ids[f.i]){
    if(!f.seenMap?.[f.ids[f.i]]){
      f.seenMap=f.seenMap||{};
      f.seenMap[f.ids[f.i]]=true;
      markSeen(ctx.progress,f.ids[f.i]);
    }
    f.answers[f.ids[f.i]]=f.flip?1:0;
  }
  if(f.i<f.ids.length-1){
    f.i++;f.flip=false;await setSession('flashcards',f);
  }else{
    f.quiz=await buildFlashcardQuiz(f.words||[]);
    f.phase='quiz';
    f.state=states.ACTIVE;
    await setSession('flashcards',f);
    toast({type:'info',title:`Kiểm tra ghi nhớ ${f.quiz.items.length} từ`,msg:'Hãy trả lời các câu để hoàn tất phiên học.'});
    buddyEvent('curious');
  }
  redraw();
}

export function flashQuizHint(){
  const f=fl();
  if(f.state!==states.ACTIVE)return;
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    const q=slot?.quiz;
    if(!slot||slot.step!=='quiz'||!q||q.answered)return;
    const wasUsed=!!q.hintUsed;
    q.hintUsed=true;
    q.hintOpen=!q.hintOpen;
    if(!wasUsed){
      f.stats.hintUsedCount=(f.stats.hintUsedCount||0)+1;
      if(!f.stats.assistedWords.includes(q.word))f.stats.assistedWords.push(q.word);
    }
    setSession('flashcards',f);
    redraw();
    return;
  }
  const q=f.quiz;
  if(f.phase!=='quiz'||!q||q.answered)return;
  q.hintUsed=true;
  q.hintOpen=!q.hintOpen;
  setSession('flashcards',f);
  redraw();
}

function recordVocabRetrievalAttempt(item, correct, firstAttempt, extraMeta={}){
  const rk=questionReviewKey('vocab',item.wordId,0);
  recordQuestionReview(rk,{
    kind:'vocab',
    sourceId:item.wordId,
    sourceTitle:item.word,
    topic:(item.topics||[])[0]||'',
    cefr:item.cefr||'',
    pos:item.pos||'',
    wordId:item.wordId,
    word:item.word,
    phonetic:item.phonetic||'',
    meaning:item.meaning||'',
    definition:item.definition||'',
    tip:item.tip||'',
    example:item.example||null,
    prompt:item.prompt||item.word,
    choices:item.choices||[],
    answerIndex:Number.isInteger(item.answerIndex)?item.answerIndex:0
  },correct,{
    firstAttempt,
    hintUsed:!!extraMeta.hintUsed,
    recovered:!!extraMeta.recovered,
    quality:extraMeta.quality
  });
}

function evaluateProgressiveAnswer(f, isCorrect, chosenOrig=null){
  const slot=f.items?.[f.i];
  const item=slot?.quiz;
  if(!slot||slot.step!=='quiz'||!item||item.answered)return;
  // Lock synchronously immediately so rapid double-clicks cannot double-score
  item.answered=true;
  const firstAttempt=!item.firstTried;
  const hintUsed=!!item.hintUsed;
  item.firstTried=true;
  f.stats.totalAttempts=(f.stats.totalAttempts||0)+1;

  if(hintUsed&&!f.stats.assistedWords.includes(item.word)){
    f.stats.assistedWords.push(item.word);
  }
  if(firstAttempt){
    if(isCorrect){
      f.stats.firstRight=(f.stats.firstRight||0)+1;
      if(hintUsed)f.stats.firstRightAssisted=(f.stats.firstRightAssisted||0)+1;
      else f.stats.firstRightIndependent=(f.stats.firstRightIndependent||0)+1;
    }else{
      f.stats.firstWrong=(f.stats.firstWrong||0)+1;
      item.wrongInSession=true;
      if(!f.stats.wrongWords.includes(item.word))f.stats.wrongWords.push(item.word);
    }
  }

  let recoveredNow=false;
  if(isCorrect){
    if(item.wrongInSession&&!item.recovered){
      item.recovered=true;
      recoveredNow=true;
      f.stats.recovered=(f.stats.recovered||0)+1;
    }
    const isRecoveredRun=!!(item.wrongInSession||recoveredNow);
    const quality=(isRecoveredRun||hintUsed)?1:2;
    const rec=recordAnswer(ctx.progress,item.wordId,quality,{hintUsed,recovered:isRecoveredRun});
    writeProgress(ctx.progress).catch(()=>{});
    ctx.stats=stats(ctx.progress);
    recordVocabRetrievalAttempt(item,true,firstAttempt,{hintUsed,recovered:isRecoveredRun,quality});
    if(recoveredNow)buddyEvent('review_recovered',{kind:'vocab',word:item.word,hintUsed});
    else buddyEvent('review_answered',{correct:true,kind:'vocab',word:item.word,hintUsed});
    if(!isRecoveredRun&&!hintUsed&&rec?.box>=5)buddyEvent('vocab_mastered',{word:item.word,box:rec.box});
  }else{
    item.wrongCount=(item.wrongCount||0)+1;
    item.wrongInSession=true;
    recordAnswer(ctx.progress,item.wordId,0,{hintUsed});
    writeProgress(ctx.progress).catch(()=>{});
    ctx.stats=stats(ctx.progress);
    recordVocabRetrievalAttempt(item,false,firstAttempt,{hintUsed,quality:0});
    buddyEvent('review_wrong',{kind:'vocab',word:item.word,sourceTitle:item.word});
  }

  item.lastResult={
    correct:isCorrect,
    firstAttempt,
    recovered:recoveredNow,
    hintUsed,
    independent:isCorrect&&!hintUsed&&!item.wrongInSession,
    chosenOrig,
    willRetry:!isCorrect
  };
  setSession('flashcards',f);
  redraw();
}

function evaluateFlashQuizAnswer(f, isCorrect, chosenOrig=null){
  if(f.flow==='progressive')return evaluateProgressiveAnswer(f,isCorrect,chosenOrig);
  const q=f.quiz;
  if(!q||q.answered)return;
  q.answered=true;
  const itemIdx=q.queue[q.cursor];
  const item=q.items[itemIdx];
  if(!item)return;
  const firstAttempt=!item.firstTried;
  const hintUsed=!!q.hintUsed;
  item.firstTried=true;
  q.stats.totalAttempts=(q.stats.totalAttempts||0)+1;

  if(firstAttempt){
    if(isCorrect)q.stats.firstRight++;
    else{
      q.stats.firstWrong++;
      item.wrongInSession=true;
      if(!q.stats.wrongWords.includes(item.word))q.stats.wrongWords.push(item.word);
    }
  }

  let recoveredNow=false;
  if(isCorrect){
    if(item.wrongInSession&&!item.recovered){
      item.recovered=true;
      recoveredNow=true;
      q.stats.recovered++;
    }
    const isRecoveredRun=!!(item.wrongInSession||recoveredNow);
    const quality=(isRecoveredRun||hintUsed)?1:2;
    const rec=recordAnswer(ctx.progress,item.wordId,quality,{hintUsed,recovered:isRecoveredRun});
    writeProgress(ctx.progress).catch(()=>{});
    ctx.stats=stats(ctx.progress);
    recordVocabRetrievalAttempt(item,true,firstAttempt,{hintUsed,recovered:isRecoveredRun,quality});
    if(recoveredNow)buddyEvent('review_recovered',{kind:'vocab',word:item.word,hintUsed});
    else buddyEvent('review_answered',{correct:true,kind:'vocab',word:item.word,hintUsed});
    if(!isRecoveredRun&&!hintUsed&&rec?.box>=5)buddyEvent('vocab_mastered',{word:item.word,box:rec.box});
  }else{
    item.wrongCount=(item.wrongCount||0)+1;
    item.wrongInSession=true;
    recordAnswer(ctx.progress,item.wordId,0,{hintUsed});
    writeProgress(ctx.progress).catch(()=>{});
    ctx.stats=stats(ctx.progress);
    const insertAt=Math.min(q.queue.length,q.cursor+3);
    q.queue.splice(insertAt,0,itemIdx);
    recordVocabRetrievalAttempt(item,false,firstAttempt,{hintUsed,quality:0});
    buddyEvent('review_wrong',{kind:'vocab',word:item.word,sourceTitle:item.word});
  }

  q.lastResult={correct:isCorrect,firstAttempt,recovered:recoveredNow,hintUsed,chosenOrig,willRetry:!isCorrect};
  setSession('flashcards',f);
  redraw();
}

export function flashFillInput(v){
  const f=fl();
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    if(!slot||slot.step!=='quiz'||!slot.quiz||slot.quiz.answered)return;
    slot.quiz.curInput=String(v||'');
    setSession('flashcards',f);
    return;
  }
  if(f.phase!=='quiz'||!f.quiz||f.quiz.answered)return;
  f.quiz.curInput=String(v||'');
  setSession('flashcards',f);
}
export function flashFillSubmit(){
  const f=fl();
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    const item=slot?.quiz;
    if(!slot||slot.step!=='quiz'||!item||item.answered||item.mode!=='fill')return;
    const typed=String(item.curInput||'').trim();
    if(!typed)return toast({type:'warning',title:'Chưa nhập từ',msg:'Hãy gõ từ tiếng Anh trước khi kiểm tra.'});
    const ok=normFill(typed)===normFill(item.word);
    evaluateProgressiveAnswer(f,ok,null);
    return;
  }
  if(f.phase!=='quiz'||!f.quiz||f.quiz.answered)return;
  const item=f.quiz.items[f.quiz.queue[f.quiz.cursor]];
  if(!item||item.mode!=='fill')return;
  const typed=String(f.quiz.curInput||'').trim();
  if(!typed)return toast({type:'warning',title:'Chưa nhập từ',msg:'Hãy gõ từ tiếng Anh trước khi kiểm tra.'});
  const ok=normFill(typed)===normFill(item.word);
  evaluateFlashQuizAnswer(f,ok,null);
}
export function flashQuizAns(di){
  const f=fl();
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    const item=slot?.quiz;
    if(!slot||slot.step!=='quiz'||!item||item.answered||item.mode!=='abcd')return;
    const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:[0,1,2,3];
    const origIdx=perm[+di];
    evaluateProgressiveAnswer(f,origIdx===item.answerIndex,origIdx);
    return;
  }
  if(f.phase!=='quiz'||!f.quiz||f.quiz.answered)return;
  const item=f.quiz.items[f.quiz.queue[f.quiz.cursor]];
  if(!item||item.mode!=='abcd')return;
  const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:[0,1,2,3];
  const origIdx=perm[+di];
  evaluateFlashQuizAnswer(f,origIdx===item.answerIndex,origIdx);
}

async function finishProgressiveFlashSession(f){
  const s=f.stats||{};
  const checkedItems=(f.items||[]).filter(x=>!x.skipped);
  const totalChecked=checkedItems.length;
  const firstRightIndependent=Number(s.firstRightIndependent)||0;
  const firstRightAssisted=Number(s.firstRightAssisted)||0;
  const firstRight=firstRightIndependent+firstRightAssisted;
  const firstWrong=Number(s.firstWrong)||0;
  const recovered=Number(s.recovered)||0;
  const totalAttempts=Number(s.totalAttempts)||0;
  const curStats=stats(ctx.progress);
  const qStats=questionReviewStats();
  const summary={
    type:'flashcard_quiz',
    totalChecked,
    firstRightIndependent,
    firstRightAssisted,
    firstRight,
    firstWrong,
    recovered,
    totalAttempts,
    firstAccPct:totalChecked?Math.round(firstRight/totalChecked*100):0,
    independentAccPct:totalChecked?Math.round(firstRightIndependent/totalChecked*100):0,
    recoveryPct:firstWrong?Math.round(recovered/firstWrong*100):100,
    nextDueCount:(curStats?.due||0)+(qStats?.due||0),
    weakItems:s.wrongWords||[],
    assistedWords:s.assistedWords||[],
    weakestTopic:s.wrongWords?.length?`Từ vựng (${s.wrongWords[0]})`:''
  };
  recordReviewSessionSummary(summary);
  logMinutes(ctx.progress,5);
  ctx.stats=stats(ctx.progress);
  f.summary=summary;
  f.state=states.COMPLETED;
  f.phase='done';
  await setSession('flashcards',f);
  toast({type:'success',title:`Hoàn thành ${totalChecked} từ`,msg:`Độc lập lần 1: ${firstRightIndependent}/${totalChecked} · Có gợi ý: ${firstRightAssisted} · Sửa đúng: ${recovered}.`});
  buddyEvent('flash_done',summary);
  buddyEvent('review_session_completed',summary);
  if(ctx.cur==='flashcards')redraw();
  return writeProgress(ctx.progress);
}

export function flashQuizSkip(){
  const f=fl();
  if(f.state!==states.ACTIVE||f.flow!=='progressive')return;
  const slot=f.items?.[f.i];
  if(!slot)return;
  stopSpeak();
  slot.completed=true;
  slot.skipped=true;
  slot.step='done';
  if(f.i<f.items.length-1){
    f.i++;
    f.phase='cards';
    f.flip=!!(f.items[f.i]?.meaningOpen);
    setSession('flashcards',f);
    redraw();
    return;
  }
  finishProgressiveFlashSession(f).catch(()=>{});
}

export async function flashQuizContinue(targetEl=null){
  const f=fl();
  if(f.state!==states.ACTIVE)return;
  if(f.flow==='progressive'){
    const slot=f.items?.[f.i];
    const item=slot?.quiz;
    if(!slot||slot.step!=='quiz'||!item||!item.answered)return;
    const lockKey=`quiz:${f.i}:${item.wordId||''}:${item.retryCount||0}`;
    if(fcAdvancingLocks.has(lockKey))return;
    fcAdvancingLocks.add(lockKey);
    stopSpeak();
    try{
      await withLoading({
        key:'flash:continue:'+f.i,
        block:false,
        targetEl,
        lockSelector:'[data-act=fqcont]',
        fn:async()=>{
          const prevWrong=!!(item.lastResult&&!item.lastResult.correct);
          if(item._advancing)delete item._advancing;
          if(prevWrong){
            item.answered=false;
            item.lastResult=null;
            item.curInput='';
            item.retryCount=(item.retryCount||0)+1;
            if(item.mode==='fill'&&item.wrongCount>=2&&item.meaning){
              const pool=await vocabPool();
              notifyVocabPoolStatus({context:'tạo câu trắc nghiệm gợi ý'});
              const wObj={id:item.wordId,word:item.word,meaning:item.meaning,definition:item.definition,phonetic:item.phonetic,pos:item.pos,cefr:item.cefr};
              const downgraded=buildVocabAbcdQuestion(wObj,pool,'en2vi');
              if(downgraded)Object.assign(item,downgraded,{difficultyLevel:1,difficultyLabel:'Cấp 1 · Nhận biết EN → VI'});
            }else if(item.mode==='abcd'&&item.dir==='def2en'&&item.wrongCount>=1&&item.meaning){
              const pool=await vocabPool();
              notifyVocabPoolStatus({context:'tạo câu trắc nghiệm gợi ý'});
              const wObj={id:item.wordId,word:item.word,meaning:item.meaning,definition:item.definition,phonetic:item.phonetic,pos:item.pos,cefr:item.cefr};
              const downgraded=buildVocabAbcdQuestion(wObj,pool,'vi2en')||buildVocabAbcdQuestion(wObj,pool,'en2vi');
              if(downgraded)Object.assign(item,downgraded,{difficultyLevel:downgraded.dir==='vi2en'?2:1,difficultyLabel:downgraded.dir==='vi2en'?'Cấp 2 · Nhớ chủ động VI → EN':'Cấp 1 · Nhận biết EN → VI'});
              else if(Array.isArray(item.choices)&&item.choices.length>=2)item.perm=reshufflePerm(item.perm,item.choices.length);
            }else if(item.mode==='abcd'&&item.dir==='vi2en'&&item.wrongCount>=2&&item.meaning){
              const pool=await vocabPool();
              notifyVocabPoolStatus({context:'tạo câu trắc nghiệm gợi ý'});
              const wObj={id:item.wordId,word:item.word,meaning:item.meaning,definition:item.definition,phonetic:item.phonetic,pos:item.pos,cefr:item.cefr};
              const downgraded=buildVocabAbcdQuestion(wObj,pool,'en2vi');
              if(downgraded)Object.assign(item,downgraded,{difficultyLevel:1,difficultyLabel:'Cấp 1 · Nhận biết EN → VI'});
              else if(Array.isArray(item.choices)&&item.choices.length>=2)item.perm=reshufflePerm(item.perm,item.choices.length);
            }else if(item.mode==='abcd'&&Array.isArray(item.choices)&&item.choices.length>=2){
              item.perm=reshufflePerm(item.perm,item.choices.length);
            }
            await setSession('flashcards',f);
            if(ctx.cur==='flashcards')redraw();
            return;
          }

          slot.completed=true;
          slot.step='done';
          if(f.i<f.items.length-1){
            f.i++;
            f.phase='cards';
            f.flip=!!(f.items[f.i]?.meaningOpen);
            await setSession('flashcards',f);
            if(ctx.cur==='flashcards')redraw();
            return;
          }

          await finishProgressiveFlashSession(f);
        }
      });
    }finally{
      fcAdvancingLocks.delete(lockKey);
    }
    return;
  }

  // Legacy batch-10 continue
  if(f.phase!=='quiz'||!f.quiz||!f.quiz.answered)return;
  stopSpeak();
  const q=f.quiz;
  const prevItem=q.items?.[q.queue?.[q.cursor]];
  const prevWrong=!!(q.lastResult&&!q.lastResult.correct);
  q.answered=false;
  q.lastResult=null;
  q.curInput='';
  q.hintOpen=false;
  q.hintUsed=false;
  if(q.cursor<q.queue.length-1){
    if(prevWrong&&prevItem?.mode==='abcd'&&Array.isArray(prevItem.choices)&&prevItem.choices.length>=2){
      prevItem.perm=reshufflePerm(prevItem.perm,prevItem.choices.length);
    }
    q.cursor++;
    await setSession('flashcards',f);
    redraw();
    return;
  }
  const s=q.stats;
  const totalChecked=q.items.length;
  const curStats=stats(ctx.progress);
  const qStats=questionReviewStats();
  const summary={
    type:'flashcard_quiz',
    totalChecked,
    firstRight:s.firstRight,
    firstWrong:s.firstWrong,
    recovered:s.recovered,
    totalAttempts:s.totalAttempts,
    firstAccPct:totalChecked?Math.round(s.firstRight/totalChecked*100):0,
    recoveryPct:s.firstWrong?Math.round(s.recovered/s.firstWrong*100):100,
    nextDueCount:(curStats?.due||0)+(qStats?.due||0),
    weakItems:s.wrongWords||[],
    weakestTopic:s.wrongWords?.length?`Từ vựng (${s.wrongWords[0]})`:''
  };
  recordReviewSessionSummary(summary);
  logMinutes(ctx.progress,5);
  ctx.stats=stats(ctx.progress);
  f.summary=summary;
  f.state=states.COMPLETED;
  f.phase='done';
  await setSession('flashcards',f);
  toast({type:'success',title:'Hoàn thành 10 từ',msg:`Đúng ngay lần 1: ${summary.firstRight}/${totalChecked} · Đã sửa đúng: ${summary.recovered}.`});
  buddyEvent('flash_done',summary);
  buddyEvent('review_session_completed',summary);
  redraw();
  await writeProgress(ctx.progress);
}

export function flashPause(){const f=fl();if(f.state===states.ACTIVE){f.state=states.PAUSED;setSession('flashcards',f);redraw()}}
export function flashResume(){const f=fl();if(f.state===states.PAUSED||f.state===states.SAVED){f.state=states.ACTIVE;setSession('flashcards',f);redraw()}}
export function flashSave(){const f=fl();if(f.state===states.ACTIVE){f.state=states.SAVED;setSession('flashcards',f)}}

/* ================= Unified Spaced Review & Active Retrieval Engine (#/review) ================= */
function rvDefault(){return {state:states.IDLE,queue:[],cursor:0,curInput:'',answered:false,lastResult:null,stats:null,summary:null,focus:null,startedAt:0}}
const rv=()=>getSession('review')||rvDefault();
const identityPerm=q=>Array.from({length:(q?.choices||[]).length},(_,i)=>i);
let reviewTtsState='idle',reviewTtsError='',reviewTtsErrorCode='';
function clearReviewTtsState(){reviewTtsState='idle';reviewTtsError='';reviewTtsErrorCode=''}
export function reviewStop(){
  const had=reviewTtsState!=='idle'||Boolean(reviewTtsError)||getSpeakState()!=='idle';
  clearReviewTtsState();
  stopSpeak();
  if(had&&ctx.cur==='review')redraw();
}

const KIND_LABELS={
  vocab:'Từ vựng',
  grammar:'Ngữ pháp',
  part5:'Part 5',
  listening:'Nghe hiểu',
  reading:'Đọc hiểu',
  roadmap:'Lộ trình'
};

function renderReviewActive(r){
  const item=r.queue[r.cursor];
  if(!item)return empty('Phiên ôn trống','Không có mục nào trong hàng đợi.','<div><button class="btn" data-act="rdone">Kết thúc</button></div>');
  const uniqueIds=new Set(r.queue.map(x=>x.reviewKey));
  const totalUnique=r.stats?.totalUnique||uniqueIds.size||r.queue.length;
  const doneUnique=(r.stats?.completedKeys||[]).length;
  const lr=r.lastResult;
  const isRetry=!!item._wrongCount&&!(r.answered&&lr?.correct);
  const kindLbl=KIND_LABELS[item.kind]||item.part||'Câu hỏi';

  const feedbackBox=r.answered&&lr?`<div class="card ${lr.correct?'ok':'warn'} stack" style="gap:6px" data-rv-feedback>
    <div class="row sp">
      <b>${lr.correct?(lr.recovered?'✓ Đã sửa đúng (tính là câu phục hồi)':'✓ Chính xác ngay lần đầu!'):'✕ Chưa đúng — câu này sẽ quay lại để bạn làm lại'}</b>
      <span class="badge ${lr.correct?'badge-ok':'badge-warn'}">${lr.correct?'Cập nhật lịch ôn ↑':'Lùi bậc · Làm lại'}</span>
    </div>
    ${item.itemType==='vocab'
      ?`<div><b>${esc(item.word)}</b> ${item.phonetic?`<span class="mut sm">${esc(item.phonetic)}</span>`:''} ${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}</div>
        <p class="sm" style="margin:0">Nghĩa: <b>${esc(item.meaning)}</b>${item.definition?` · <span class="mut">${esc(item.definition)}</span>`:''}</p>
        ${item.example?.en?`<p class="sm mut" style="margin:0">“${esc(item.example.en)}”${item.example.vi?` — ${esc(item.example.vi)}`:''}</p>`:''}
        ${item.tip?`<p class="sm" style="margin:0"><b>Mẹo nhớ:</b> ${esc(item.tip)}</p>`:''}`
      :`<div class="exp-detail">${formatExplanationHtml({choices:item.choices,answerIndex:item.answerIndex,explanation:item.explanation,answerExplanation:item.answerExplanation,singleAnswerReason:item.singleAnswerReason,choiceExplanations:item.choiceExplanations||item.optionExplanations,grammarRule:item.grammarRule},{segs:(item.rawSegments||[]).map(t=>({text:t})),isPart1:!!item.isPart1,perm:item.perm,userChoice:lr.chosenOrig,dedupeLetterLines:true})}</div>
        ${item.tip?`<p class="sm" style="margin:0"><b>Mẹo ngữ pháp:</b> ${esc(item.tip)}</p>`:''}
        ${item.kind==='listening'&&item.context?`<details class="card tint sm"><summary style="cursor:pointer;font-weight:700">Xem transcript audio</summary><p class="sm mut wrap" style="margin-top:6px;white-space:pre-line">${esc(item.context)}</p></details>`:''}`
    }
    <div class="row">
      ${(item.itemType==='vocab'||item.kind==='listening')?`<button type="button" class="btn sm" data-act="rplay">${icon('lis',16,'currentColor')} Nghe lại</button>`:''}
      <button type="button" class="btn p" data-act="rcont" style="margin-left:auto">${r.cursor<r.queue.length-1?'Mục tiếp theo →':'Hoàn thành &amp; xem tổng kết →'}</button>
    </div>
  </div>`:'';

  const itemInvalid=item.itemType==='vocab'
    ?(item.mode==='fill'?!String(item.word||'').trim():(!Array.isArray(item.choices)||item.choices.length<2))
    :(!Array.isArray(item.choices)||item.choices.length<2||!Number.isInteger(item.answerIndex)||item.answerIndex<0||item.answerIndex>=item.choices.length);

  let bodyHtml='';
  if(itemInvalid){
    bodyHtml=`<div class="stack" style="gap:8px">
      <h3>Mục ôn tập không đủ dữ liệu hợp lệ</h3>
      <p class="sm mut">Mục này thiếu nghĩa hoặc phương án nhiễu hợp lệ để kiểm tra khách quan nên không tạo lựa chọn giả.</p>
      <div><button type="button" class="btn p" data-act="rskip">${r.cursor<r.queue.length-1?'Bỏ qua & sang mục tiếp →':'Bỏ qua & hoàn tất →'}</button></div>
    </div>`;
  }else if(item.itemType==='vocab'&&item.mode==='fill'){
    bodyHtml=`
      <div class="row sp">
        <div class="grow">
          <div class="sm mut">Nghĩa tiếng Việt</div>
          <h3 class="wrap" style="margin-top:2px">${esc(item.meaning)}</h3>
          ${item.definition?`<p class="sm mut wrap" style="margin-top:4px">${esc(item.definition)}</p>`:''}
        </div>
        ${r.answered?`<button type="button" class="btn sm" data-act="rplay">${icon('lis',17,'currentColor')} Nghe từ</button>`:''}
      </div>
      ${(item.pos||item.cefr||(r.answered&&item.phonetic))?`<div class="row">${item.pos?`<span class="badge">${esc(posLabel(item.pos))}</span>`:''}${item.cefr?`<span class="badge">${esc(item.cefr)}</span>`:''}${(r.answered&&item.phonetic)?`<span class="sm mut">${esc(item.phonetic)}</span>`:''}</div>`:''}
      ${renderFillMaskHtml(item.mask)}
      <div class="stack sm">
        <label class="sm mut" for="rv-fill">Nhập từ tiếng Anh khớp gợi ý (không phân biệt hoa/thường):</label>
        <div class="row">
          <input id="rv-fill" class="in grow" data-in="rfill" value="${esc(r.curInput||'')}" placeholder="Nhập từ tiếng Anh…" autocomplete="off" autocapitalize="none" spellcheck="false" ${r.answered?'disabled':''}>
          ${r.answered?'':`<button type="button" class="btn p" data-act="rfillsub">Kiểm tra</button><button type="button" class="btn sm" data-act="rtoggle_fill">Đổi sang A/B/C/D</button>`}
        </div>
      </div>`;
  }else{
    const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:identityPerm(item);
    const canSwitchFill=item.itemType==='vocab'&&letterCount(item.word)>=4&&!r.answered;
    bodyHtml=`
      ${item.photo?`<img class="listening-image" src="${esc(item.photo)}" alt="${esc(item.part||'Part 1')}" width="1448" height="1086" loading="lazy" decoding="async">`:''}
      ${item.context&&item.kind!=='listening'?`<details class="card tint sm"><summary style="cursor:pointer;font-weight:700">Xem đoạn văn / ngữ cảnh</summary><p class="sm mut wrap" style="margin-top:6px;white-space:pre-line;max-height:200px;overflow:auto">${esc(item.context)}</p></details>`:''}
      <div class="row sp">
        <h3 class="wrap grow">${esc(item.prompt||'')}</h3>
        ${(item.kind==='listening'||(item.itemType==='vocab'&&(r.answered||(item.dir!=='vi2en'&&item.dir!=='def2en'&&item.mode!=='fill'))))?`<button type="button" class="btn sm" data-act="rplay">${icon('lis',17,'currentColor')} Nghe</button>`:''}
      </div>
      ${perm.map((oi,di)=>{
        const maskP1=item.isPart1&&!r.answered;
        const lbl=maskP1?`Nghe đáp án ${'ABCD'[di]} trong audio`:(item.isPart1&&item.rawSegments?.[oi]?item.rawSegments[oi]:item.choices[oi]);
        const isCorrectChoice=r.answered&&oi===item.answerIndex;
        const isChosenWrong=r.answered&&lr&&!lr.correct&&lr.chosenOrig===oi;
        const cls=isCorrectChoice?'ok':isChosenWrong?'bad':'';
        return `<button class="opt ${cls}" data-act="rquizans" data-arg="${di}" ${r.answered?'disabled':''} aria-pressed="${r.answered&&lr?.chosenOrig===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(lbl)}</span></button>`;
      }).join('')}
      ${canSwitchFill?`<div><button type="button" class="btn sm" data-act="rtoggle_fill">Luyện gõ chữ cái còn thiếu</button></div>`:''}`;
  }

    const rvLisNotice=item.kind==='listening'?`<div class="tts-disclosure sm" role="note" data-rv-tts-disclosure="1"><b>Âm thanh tổng hợp (Synthetic TTS · Web Speech API):</b> Audio ôn tập được phát trực tiếp bằng giọng đọc trình duyệt, không phải file thu âm TOEIC gốc.</div>${reviewTtsError?`<div class="tts-alert stack" style="gap:4px" role="alert" data-rv-tts-err="1" data-tts-err-code="${esc(reviewTtsErrorCode||'failed')}"><b>Không phát được âm thanh (TTS)</b><p class="sm">${esc(reviewTtsError)}</p><p class="sm mut">Lỗi phát audio không tính là trả lời sai. Hãy thử lại trên trình duyệt có hỗ trợ Web Speech TTS.</p><div><button type="button" class="btn p sm" data-act="rplay">↻ Thử phát lại</button></div></div>`:''}`:'';
    const maskSourceTitle=item.kind==='listening'&&(item.part==='Part 1'||item.part==='Part 2')&&!r.answered;
    const shownSourceTitle=maskSourceTitle?`${item.part||'Listening'} · Câu hỏi nghe hiểu`:item.sourceTitle;

  return `<div class="stack" style="max-width:680px;margin:auto">
    <div class="row sp sm">
      <b>Ôn tập · Đã xử lý ${doneUnique}/${totalUnique} mục (lượt ${r.cursor+1}/${r.queue.length})</b>
      <button type="button" class="btn sm" data-act="rpause">⏸ Lưu &amp; Tạm dừng</button>
    </div>
    ${bar(Math.round((doneUnique/Math.max(1,totalUnique))*100),'Tiến độ phiên ôn')}
    <section class="card q stack">
      <div class="row sp">
        <div class="row" style="gap:6px">
          <span class="badge topic-tag">${esc(kindLbl)}${item.part&&item.kind!=='part5'?` · ${esc(item.part)}`:''}</span>
          <span class="badge ${isRetry?'badge-warn':item.tier===1?'badge-err':item.tier===2?'badge-warn':item.tier===4?'badge-ok':''}">${esc(isRetry?'Làm lại câu chưa đúng':(item.tierLabel||'Ôn tập'))}</span>
        </div>
        ${shownSourceTitle&&item.itemType!=='vocab'?`<span class="sm mut wrap" data-rv-source-title="1">${esc(shownSourceTitle)}</span>`:''}
      </div>
      ${rvLisNotice}
      ${bodyHtml}
      ${feedbackBox}
      <p class="sm mut" style="margin:0"><b>Quy tắc SRS:</b> Sai: lùi bậc &amp; làm lại ngay trong phiên · Đúng: tăng bậc và giãn ngày ôn (${[0,1,3,7,14,30,60].join(' → ')} ngày).</p>
    </section>
  </div>`;
}

reg('review',{title:'Ôn tập tổng hợp',render:()=>{
  const r=rv();
  const vDue=ctx.stats?.due||0;
  const qStats=questionReviewStats();
  const weakSum=getWeakTopicsSummary(ctx.progress);
  const totalWaiting=vDue+qStats.due;
  let body='';

  if(r.state===states.COMPLETED){
    body=r.summary
      ?renderSummaryCardHtml(r.summary,{
        kind:'review',
        primaryBtn:`<button class="btn p" data-act="rstart">Bắt đầu phiên ôn mới</button>`,
        secondaryBtn:`<a class="btn" href="#/dashboard">Về Trang chủ</a>`
      })
      :`<div class="card stack"><span class="badge">PHIÊN ĐÃ HOÀN TẤT</span><h3>Hoàn thành phiên ôn</h3><div class="row"><button class="btn p" data-act="rstart">Ôn tiếp</button><a class="btn" href="#/dashboard">Về Trang chủ</a></div></div>`;
  }else if(r.state===states.ACTIVE&&r.queue?.length){
    body=renderReviewActive(r);
  }else{
    const hasPaused=(r.state===states.PAUSED||r.state===states.SAVED)&&r.queue?.length;
    const totalEligible=(Object.keys(ctx.progress?.words||{}).length)+qStats.total;
    const topWeakGram=weakSum.weakGrammarTopics[0];
    body=`<div class="stack">
      ${hasPaused?`<section class="card warn stack"><div class="row sp"><div><b>Bạn đang có phiên ôn tập làm dở (${r.cursor+1}/${r.queue.length})</b><p class="sm mut" style="margin:2px 0 0">Tiếp tục ngay tại câu đang dừng với đúng thứ tự lựa chọn đã lưu.</p></div><button class="btn p" data-act="rresume">▶ Tiếp tục phiên cũ</button></div></section>`:''}
      <section class="card tint stack">
        <div class="row sp">
          <div class="grow">
            <h3>Ngân hàng ôn tập chủ động đa nguồn</h3>
            <p class="mut sm" style="margin-top:4px">Gom toàn bộ nội dung có đáp án khách quan: Từ vựng SRS, Ngữ pháp, Part 5, Nghe hiểu, Đọc hiểu &amp; Lộ trình (không gộp Speaking/Writing tự luyện).</p>
          </div>
          <span class="badge">${totalEligible} mục trong kho</span>
        </div>
        <div class="summary-kpis">
          <div class="rkpi"><span class="sm mut">Chờ sửa / từng sai</span><b style="color:var(--err)">${qStats.wrong+weakSum.weakWords.filter(w=>w.box===0).length}</b><small class="mut">Ưu tiên cao nhất · phải làm lại</small></div>
          <div class="rkpi"><span class="sm mut">Đến hạn SRS</span><b style="color:var(--blue)">${totalWaiting}</b><small class="mut">${vDue} từ vựng · ${qStats.due} câu hỏi</small></div>
          <div class="rkpi"><span class="sm mut">Đã phục hồi</span><b>${qStats.recovered}</b><small class="mut">Từ sai → làm lại đúng</small></div>
          <div class="rkpi"><span class="sm mut">Điểm yếu nổi bật</span><b>${topWeakGram?esc(topWeakGram.title).slice(0,28):`${weakSum.weakWords.length} từ yếu`}</b><small class="mut">${topWeakGram?`${topWeakGram.wrong} lỗi sai`:'Từ điển & Flashcards'}</small></div>
        </div>
        <div class="row">
          <button class="btn p" data-act="rstart" data-arg="all">${totalEligible?'Bắt đầu phiên ôn thông minh':'Chưa có dữ liệu để ôn'}</button>
          ${weakSum.weakGrammarTopics.length?`<button class="btn" data-act="rstart" data-arg="grammar">Ưu tiên Ngữ pháp yếu</button>`:''}
          ${vDue||Object.keys(ctx.progress?.words||{}).length?`<button class="btn" data-act="rstart" data-arg="vocab">Ưu tiên Từ vựng</button>`:''}
          <a class="btn" href="#/flashcards">Học 10 thẻ Flashcards</a>
        </div>
        <p class="sm mut" style="margin:0"><b>Thứ tự ưu tiên:</b> 1) Câu/từ từng sai → 2) Hay nhầm → 3) Đến hạn SRS (0→1→3→7→14→30→60 ngày) → 4) Khoảng 20% từ/câu đã thuộc quay vòng ngẫu nhiên để tránh quên.</p>
      </section>
    </div>`;
  }
  return `${head('Ôn tập ngắt quãng','Ôn tập & kiểm tra ghi nhớ chủ động đa nguồn · câu sai bắt buộc làm lại đến khi đúng.')}${body}`;
}});

function prepareReviewQueueItems(rawItems, pool, preferFill=false){
  return rawItems.map(it=>{
    if(it.itemType==='question'){
      if(!Array.isArray(it.choices)||it.choices.length<2||!Number.isInteger(it.answerIndex)||it.answerIndex<0||it.answerIndex>=it.choices.length){
        return null;
      }
      const idxs=identityPerm(it);
      const perm=it.isPart1?idxs:shuffle(idxs);
      return {...it,perm,_firstTried:false,_wrongInRun:false,_wrongCount:0,_recovered:false,_origKey:it.reviewKey};
    }
    const diff=selectVocabDifficulty(it,it);
    const canFill=letterCount(it.word)>=4&&!!(it.meaning||wordMeta(it).meaning);
    const altFill=canFill?{prompt:'Điền từ tiếng Anh phù hợp:',mask:buildFillMask(it.word)}:null;
    const altDir=diff.dir==='en2vi'?'vi2en':'en2vi';
    const altAbcd=buildVocabAbcdQuestion(it,pool,altDir)||buildVocabAbcdQuestion(it,pool,'en2vi');
    const wantFill=canFill&&(preferFill||diff.mode==='fill');
    if(wantFill){
      return {
        ...it,
        mode:'fill',
        prompt:'Điền từ tiếng Anh phù hợp:',
        mask:altFill.mask,
        _altAbcd:altAbcd,
        _altFill:altFill,
        _firstTried:false,_wrongInRun:false,_wrongCount:0,_recovered:false,_origKey:it.reviewKey
      };
    }
    const qData=buildVocabAbcdQuestion(it,pool,diff.dir==='fill'?'vi2en':diff.dir)
      ||buildVocabAbcdQuestion(it,pool,'vi2en')
      ||buildVocabAbcdQuestion(it,pool,'en2vi');
    if(!qData){
      if(altFill){
        return {
          ...it,
          mode:'fill',
          prompt:'Điền từ tiếng Anh phù hợp:',
          mask:altFill.mask,
          _altAbcd:null,
          _altFill:altFill,
          _firstTried:false,_wrongInRun:false,_wrongCount:0,_recovered:false,_origKey:it.reviewKey
        };
      }
      return null;
    }
    return {...it,...qData,_altFill:altFill,_altAbcd:altAbcd,_firstTried:false,_wrongInRun:false,_wrongCount:0,_recovered:false,_origKey:it.reviewKey};
  }).filter(Boolean);
}

export async function reviewStartWithFocus(opts={}, targetEl=null){
  clearReviewTtsState();
  stopSpeak();
  const focusArg=typeof opts==='string'?opts:null;
  const focusObj=typeof opts==='object'&&opts?opts:(focusArg==='grammar'?{focusKind:'grammar'}:focusArg==='vocab'?{focusKind:'vocab'}:{});
  const focusKey=[focusObj.focusKind||'all',focusObj.focusTopic||'',focusObj.preferFill?'fill':''].join(':');
  return withLoading({
    key:'review:start:'+focusKey,
    block:true,
    scope:'route',
    message:'Đang dựng hàng đợi ôn tập…',
    detail:'Đang tổng hợp từ vựng và câu hỏi cần ôn.',
    targetEl,
    lockSelector:'[data-act=rstart],[data-act=focusreview],[data-act=focusvocabfill]',
    fn:async()=>{
      const navGen=currentToken('route');
      const revTok=nextToken('review');
      const isValid=()=>isLatestToken('review',revTok)&&isLatestToken('route',navGen);
      toast({type:'info',title:'Đang dựng hàng đợi ôn tập',msg:'Tổng hợp câu sai, câu yếu, mục đến hạn & từ đã thuộc…'});
      const pool=await vocabPool();
      if(!isValid())return;
      notifyVocabPoolStatus({
        context:'hàng đợi ôn tập có thể thiếu từ đến hạn',
        onRetry:()=>reviewStartWithFocus(focusObj,targetEl)
      });
      const needsLisMig=isListeningMigrationPending()||allQuestionReviewItems().some(it=>it&&it.kind==='listening'&&/:q\d+$/.test(String(it.id||'')));
      if(needsLisMig){
        try{
          const lis=await listeningLibrary();
          if(!isValid())return;
          migrateListeningReviewBank(lis);
        }catch{}
      }
      const needsReadMig=isReadingMigrationPending()||allQuestionReviewItems().some(it=>it&&it.kind==='reading'&&/:q\d+$/.test(String(it.id||'')));
      if(needsReadMig){
        try{
          const rds=await readingLibraryActive();
          if(!isValid())return;
          migrateReadingReviewBank(rds);
        }catch(migErr){
          toast({type:'error',title:'Đang tạm khóa chuyển đổi Reading',msg:String(migErr?.message||migErr)});
        }
      }
      const built=buildUnifiedReviewQueue(ctx.progress,pool,{limit:12,...focusObj});
      if(!built.queue.length){
        toast({type:'info',title:'Chưa có nội dung trong ngân hàng ôn',msg:'Hãy học Flashcards, Ngữ pháp hoặc bài Nghe/Đọc để hệ thống ghi nhận dữ liệu ôn tập.'});
        return;
      }
      const items=prepareReviewQueueItems(built.queue,pool,!!focusObj.preferFill);
      if(!items.length){
        toast({type:'warning',title:'Chưa đủ dữ liệu tạo câu hỏi',msg:'Các mục hiện có chưa đủ nghĩa hoặc đáp án nhiễu hợp lệ để ôn tập.'});
        return;
      }
      if(!isValid())return;
      const r=rvDefault();
      r.queue=items;
      r.poolSnapshot=null;
      r.state=states.ACTIVE;
      r.startedAt=Date.now();
      r.focus=focusObj;
      r.stats={
        totalUnique:items.length,
        completedKeys:[],
        firstRight:0,
        firstWrong:0,
        recovered:0,
        totalAttempts:0,
        wrongLabels:[],
        sourceWrongs:{}
      };
      setSession('review',r);
      if(ctx.cur!=='review')go('review');
      else redraw();
    }
  });
}

export async function reviewStart(arg, targetEl=null){
  await reviewStartWithFocus(arg||'all', targetEl);
}
export function reviewResume(){
  const r=rv();
  if((r.state===states.PAUSED||r.state===states.SAVED)&&r.queue?.length){
    r.state=states.ACTIVE;
    setSession('review',r);
    redraw();
  }
}
export async function reviewToggleFill(targetEl=null){
  const r=rv();
  if(r.state!==states.ACTIVE||r.answered)return;
  const item=r.queue[r.cursor];
  if(!item||item.itemType!=='vocab'||letterCount(item.word)<4)return;
  if(item.mode==='fill'){
    return withLoading({
      key:'review:togglefill:'+item.wordId,
      block:false,
      targetEl,
      lockSelector:'[data-act=rtoggle_fill]',
      fn:async()=>{
        const pool=await vocabPool();
        notifyVocabPoolStatus({context:'tạo phương án nhiễu cho câu hỏi'});
        const qData=buildVocabAbcdQuestion(item,pool,'en2vi')||buildVocabAbcdQuestion(item,pool,'vi2en');
        if(!qData){
          toast({type:'warning',title:'Chưa thể đổi sang trắc nghiệm',msg:'Không đủ phương án nhiễu hợp lệ cho từ này.'});
          return;
        }
        Object.assign(item,qData);
        r.curInput='';
        setSession('review',r);
        if(ctx.cur==='review')redraw();
      }
    });
  }else{
    item.mode='fill';
    item.prompt='Điền từ tiếng Anh phù hợp:';
    item.mask=buildFillMask(item.word);
  }
  r.curInput='';
  setSession('review',r);
  redraw();
}

let reviewEvaluating=false;
async function evaluateReviewAnswer(r, isCorrect, chosenOrig=null, qualityOverride=null){
  if(!r||r.answered||reviewEvaluating)return false;
  const item=r.queue[r.cursor];
  if(!item)return false;
  reviewEvaluating=true;
  try{
    const prevStats=r.stats||{totalUnique:r.queue.length,completedKeys:[],firstRight:0,firstWrong:0,recovered:0,totalAttempts:0,wrongLabels:[],sourceWrongs:{}};
    const s=JSON.parse(JSON.stringify(prevStats));
    const origKey=item._origKey||item.reviewKey;
    const firstAttempt=!item._firstTried&&!s.completedKeys.includes(origKey)&&!item._wrongCount;
    s.totalAttempts=(s.totalAttempts||0)+1;

    if(firstAttempt){
      if(isCorrect)s.firstRight++;
      else{
        s.firstWrong++;
        const lbl=item.itemType==='vocab'?item.word:(item.sourceTitle||KIND_LABELS[item.kind]||item.kind);
        if(lbl&&!s.wrongLabels.includes(lbl))s.wrongLabels.push(lbl);
        const srcKey=item.sourceTitle||KIND_LABELS[item.kind]||item.kind||'Khác';
        s.sourceWrongs[srcKey]=(s.sourceWrongs[srcKey]||0)+1;
      }
    }

    let recoveredNow=false;
    if(isCorrect){
      if(item._wrongInRun&&!item._recovered)recoveredNow=true;
      const isRecoveredRun=!!(item._wrongInRun||recoveredNow);
      if(recoveredNow)s.recovered++;
      if(!s.completedKeys.includes(origKey))s.completedKeys.push(origKey);

      if(item.itemType==='vocab'){
        const nextProgress=JSON.parse(JSON.stringify(ctx.progress||{}));
        nextProgress.words=nextProgress.words||{};
        nextProgress.totals=nextProgress.totals||{};
        const requestedQ=Number.isFinite(qualityOverride)?qualityOverride:(isRecoveredRun?1:2);
        const effQ=isRecoveredRun?1:requestedQ;
        const rec=recordAnswer(nextProgress,item.wordId,effQ,{hintUsed:false,recovered:isRecoveredRun});
        // Authoritative write: persist Progress BEFORE committing Review Bank or advancing review session (MOCK-001).
        await writeProgress(nextProgress);
        ctx.progress=nextProgress;
        ctx.stats=stats(ctx.progress);
        recordVocabRetrievalAttempt(item,true,firstAttempt,{hintUsed:false,recovered:isRecoveredRun,quality:effQ});
        if(!isRecoveredRun&&effQ===2&&rec?.box>=5)buddyEvent('vocab_mastered',{word:item.word,box:rec.box});
      }else{
        const nextProgress=JSON.parse(JSON.stringify(ctx.progress||{}));
        let clearedWrong=false;
        const pid=String(item.questionId||item.sourceId||'');
        if(item.kind==='part5'&&pid&&nextProgress.p5Wrong?.[pid]){
          delete nextProgress.p5Wrong[pid];
          clearedWrong=true;
        }
        if(nextProgress.mockWrong){
          const mkKeys=[origKey,pid,item.sourceId&&item.questionId?`${item.kind==='listening'?'L':'R'}:${item.sourceId}:${item.questionId}`:''].filter(Boolean);
          if(item.kind==='listening'&&item.sourceId){
            const qidStr=String(item.questionId||'');
            const prefix=`listening:${item.sourceId}:`;
            if(qidStr.startsWith(prefix)){
              const n=Number(qidStr.slice(prefix.length));
              if(Number.isInteger(n)&&n>=1)mkKeys.push(`L:${item.sourceId}:${n-1}`);
            }
            const mOld=String(origKey||'').match(/:q(\d+)$/);
            if(mOld)mkKeys.push(`L:${item.sourceId}:${Number(mOld[1])}`);
          }else if(item.kind==='reading'&&item.sourceId){
            // Never parse arbitrary q.id strings for Reading index; use verified questionIndex metadata only.
            if(Number.isInteger(item.questionIndex)&&item.questionIndex>=0){
              mkKeys.push(`R:${item.sourceId}:${item.questionIndex}`);
            }else{
              const mOldR=String(origKey||'').match(/:q(\d+)$/);
              if(mOldR)mkKeys.push(`R:${item.sourceId}:${Number(mOldR[1])}`);
            }
          }
          for(const k of mkKeys){if(nextProgress.mockWrong[k]){delete nextProgress.mockWrong[k];clearedWrong=true}}
          if(item.kind==='part5'&&pid&&nextProgress.mockWrong[pid]){delete nextProgress.mockWrong[pid];clearedWrong=true}
        }
        if(clearedWrong){
          // Persist clearing p5Wrong/mockWrong BEFORE recording completion in Review Bank (MOCK-001).
          await writeProgress(nextProgress);
          ctx.progress=nextProgress;
          ctx.stats=stats(ctx.progress);
        }
        recordQuestionReview(origKey,item,true,{firstAttempt,recovered:isRecoveredRun});
      }
      if(recoveredNow)item._recovered=true;
      r.queue.forEach(x=>{if((x._origKey||x.reviewKey)===origKey)x._firstTried=true});
      r.stats=s;
      if(recoveredNow)buddyEvent('review_recovered',{kind:item.kind,sourceTitle:item.sourceTitle||item.word});
      else buddyEvent('review_answered',{correct:true,kind:item.kind,sourceTitle:item.sourceTitle||item.word});
    }else{
      if(item.itemType==='vocab'){
        const nextProgress=JSON.parse(JSON.stringify(ctx.progress||{}));
        nextProgress.words=nextProgress.words||{};
        nextProgress.totals=nextProgress.totals||{};
        recordAnswer(nextProgress,item.wordId,0,{hintUsed:false});
        // Persist SRS box regression BEFORE committing Review Bank or mutating retry queue (MOCK-001).
        await writeProgress(nextProgress);
        ctx.progress=nextProgress;
        ctx.stats=stats(ctx.progress);
        recordVocabRetrievalAttempt(item,false,firstAttempt,{hintUsed:false,quality:0});
      }else{
        recordQuestionReview(origKey,item,false,{firstAttempt});
      }
      item._wrongCount=(item._wrongCount||0)+1;
      item._wrongInRun=true;
      r.queue.forEach(x=>{if((x._origKey||x.reviewKey)===origKey)x._firstTried=true});
      r.stats=s;
      // Clone item cleanly for mandatory retry later in the run, reshuffling options (except Part 1) / rotating vocab mode
      const retryClone={...item,_wrongInRun:true,_firstTried:true};
      if(retryClone.itemType==='question'&&!retryClone.isPart1&&Array.isArray(retryClone.choices)&&retryClone.choices.length>=2){
        retryClone.perm=reshufflePerm(item.perm,retryClone.choices.length);
      }else if(retryClone.itemType==='vocab'){
        if(retryClone.mode==='abcd'){
          if(item._wrongCount===1&&retryClone._altFill){
            retryClone.mode='fill';
            retryClone.prompt=retryClone._altFill.prompt;
            retryClone.mask=retryClone._altFill.mask;
          }else if(Array.isArray(retryClone.choices)&&retryClone.choices.length>=2){
            retryClone.perm=reshufflePerm(item.perm,retryClone.choices.length);
          }
        }else if(retryClone.mode==='fill'&&retryClone._altAbcd){
          Object.assign(retryClone,retryClone._altAbcd,{
            mode:'abcd',
            perm:reshufflePerm(retryClone._altAbcd.perm,(retryClone._altAbcd.choices||[]).length)
          });
        }
      }
      const insertAt=Math.min(r.queue.length,r.cursor+3);
      r.queue.splice(insertAt,0,retryClone);
      buddyEvent('review_wrong',{kind:item.kind,sourceTitle:item.sourceTitle||item.word});
    }

    r.answered=true;
    r.lastResult={correct:isCorrect,firstAttempt,recovered:recoveredNow,chosenOrig,willRetry:!isCorrect};
    setSession('review',r);
    redraw();
    return true;
  }catch(e){
    toast({type:'error',title:'Chưa thể lưu tiến độ',msg:(e?.message||'Lỗi ghi IndexedDB')+' — Câu hỏi vẫn được giữ nguyên, hãy thử trả lời lại.'});
    return false;
  }finally{
    reviewEvaluating=false;
  }
}

export function reviewFillInput(v){
  const r=rv();
  if(r.state!==states.ACTIVE||r.answered)return;
  r.curInput=String(v||'');
  setSession('review',r);
}
export function reviewFillSubmit(){
  const r=rv();
  if(r.state!==states.ACTIVE||r.answered)return;
  const item=r.queue[r.cursor];
  if(!item||item.mode!=='fill')return;
  const typed=String(r.curInput||'').trim();
  if(!typed)return toast({type:'warning',title:'Chưa nhập từ',msg:'Hãy gõ từ tiếng Anh trước khi kiểm tra.'});
  const ok=normFill(typed)===normFill(item.word);
  return evaluateReviewAnswer(r,ok,null);
}
export function reviewQuizAns(di){
  const r=rv();
  if(r.state!==states.ACTIVE||r.answered)return;
  const item=r.queue[r.cursor];
  if(!item||item.mode==='fill')return;
  const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:identityPerm(item);
  const origIdx=perm[+di];
  return evaluateReviewAnswer(r,origIdx===item.answerIndex,origIdx);
}
function finishReviewSession(r){
  const s=r.stats||{totalUnique:r.queue.length,firstRight:0,firstWrong:0,recovered:0,totalAttempts:r.queue.length,wrongLabels:[],sourceWrongs:{}};
  const totalChecked=Math.max(0,s.totalUnique||0);
  const denom=totalChecked||1;
  const curStats=stats(ctx.progress);
  const qStats=questionReviewStats();
  const topSource=Object.entries(s.sourceWrongs||{}).sort((a,b)=>b[1]-a[1])[0];
  const summary={
    type:'unified_review',
    totalChecked,
    firstRight:s.firstRight,
    firstWrong:s.firstWrong,
    recovered:s.recovered,
    totalAttempts:s.totalAttempts,
    firstAccPct:Math.round(s.firstRight/denom*100),
    recoveryPct:s.firstWrong?Math.round(s.recovered/s.firstWrong*100):100,
    nextDueCount:(curStats?.due||0)+(qStats?.due||0),
    weakItems:s.wrongLabels||[],
    weakestTopic:topSource?`${topSource[0]} (${topSource[1]} lỗi)`:''
  };
  recordReviewSessionSummary(summary);
  logMinutes(ctx.progress,4);
  ctx.stats=stats(ctx.progress);
  r.summary=summary;
  r.state=states.COMPLETED;
  setSession('review',r);
  toast({type:'success',title:'Hoàn thành phiên ôn',msg:`Đúng ngay lần 1: ${summary.firstRight}/${totalChecked} · Đã sửa đúng: ${summary.recovered}.`});
  buddyEvent('review_done',summary);
  buddyEvent('review_session_completed',summary);
  if(ctx.cur==='review')redraw();
  return writeProgress(ctx.progress);
}

export function reviewSkip(){
  const r=rv();
  if(r.state!==states.ACTIVE)return;
  clearReviewTtsState();
  stopSpeak();
  r.answered=false;
  r.lastResult=null;
  r.curInput='';
  if(r.stats&&r.stats.totalUnique>0)r.stats.totalUnique=Math.max(0,r.stats.totalUnique-1);
  if(r.cursor<r.queue.length-1){
    r.cursor++;
    setSession('review',r);
    redraw();
    return;
  }
  finishReviewSession(r).catch(()=>{});
}

export async function reviewContinue(targetEl=null){
  const r=rv();
  if(r.state!==states.ACTIVE||!r.answered)return;
  return withLoading({
    key:'review:continue:'+r.cursor,
    block:false,
    targetEl,
    lockSelector:'[data-act=rcont]',
    fn:async()=>{
      clearReviewTtsState();
      stopSpeak();
      r.answered=false;
      r.lastResult=null;
      r.curInput='';
      if(r.cursor<r.queue.length-1){
        r.cursor++;
        setSession('review',r);
        if(ctx.cur==='review')redraw();
        return;
      }
      await finishReviewSession(r);
    }
  });
}
function resolveReviewListeningSegments(item){
  if(!item)return [];
  if(Array.isArray(item.audioContextSegments)&&item.audioContextSegments.length){
    const structured=item.audioContextSegments
      .map(s=>({speaker:String(s?.speaker||''),voice:String(s?.voice||''),text:String(s?.text||'').trim()}))
      .filter(s=>s.text);
    if(structured.length)return structured;
  }
  if(Array.isArray(item.rawSegments)&&item.rawSegments.length){
    const ctxTurns=item.context?parseDialogueTurns({text:item.context}):[];
    const texts=item.rawSegments.map(t=>String(t||'').trim()).filter(Boolean);
    if(texts.length){
      return texts.map((text,idx)=>{
        const matchedTurn=ctxTurns.length===texts.length?ctxTurns[idx]:null;
        return {speaker:matchedTurn?.speaker||'',voice:matchedTurn?.voice||'',text};
      });
    }
  }
  if(typeof item.context==='string'&&item.context.trim()){
    const parsed=parseDialogueTurns({text:item.context.trim()});
    if(parsed.length)return parsed;
  }
  return [];
}
export function reviewPlayAudio(){
  const r=rv();
  const item=r.queue?.[r.cursor];
  if(!item)return;
  reviewTtsError='';reviewTtsErrorCode='';
  if(item.itemType==='vocab'&&item.word){
    reviewTtsState='loading';
    speakWord(item.word,1,{
      silentToast:true,
      onStart:()=>{reviewTtsState='playing'},
      onDone:()=>{reviewTtsState='completed'},
      onErr:err=>{
        reviewTtsState='failed';
        reviewTtsError=err?.message||'Không thể phát âm từ vựng (TTS).';
        reviewTtsErrorCode=err?.code||'synthesis_failed';
        toast({type:'error',id:'rv-tts-err',title:'Không phát được audio',msg:reviewTtsError});
        if(ctx.cur==='review')redraw();
      }
    });
    return;
  }
  if(item.kind==='listening'){
    const segs=resolveReviewListeningSegments(item);
    if(!segs.length){
      reviewTtsState='failed';
      reviewTtsErrorCode='missing_audio_context';
      reviewTtsError='Mục ôn tập này thiếu dữ liệu ngữ cảnh audio gốc (Part 1–4) để phát lại đầy đủ.';
      toast({type:'warning',id:'rv-tts-err',title:'Thiếu ngữ cảnh audio',msg:reviewTtsError});
      if(ctx.cur==='review')redraw();
      return;
    }
    const perm=isValidPerm(item.perm,(item.choices||[]).length)?item.perm:identityPerm(item);
    const parts=buildListeningAudioParts(
      {part:item.part,segments:segs,questions:[item],title:item.sourceTitle||''},
      {mode:'review',includeGeneralDirections:false,includeDirections:false,includeExample:false,includeDialogue:true,includeQuestions:true,includeQuestionNumbers:false,perm}
    );
    if(!parts.length){
      reviewTtsState='failed';
      reviewTtsErrorCode='empty_queue';
      reviewTtsError='Không thể tạo hàng đợi phát audio cho mục ôn tập này.';
      toast({type:'error',id:'rv-tts-err',title:'Không phát được audio',msg:reviewTtsError});
      if(ctx.cur==='review')redraw();
      return;
    }
    reviewTtsState='loading';
    const ok=speakSequence(parts,1,{
      pauseMs:650,
      silentToast:true,
      onStart:()=>{reviewTtsState='playing';reviewTtsError='';reviewTtsErrorCode=''},
      onDone:()=>{reviewTtsState='completed';reviewTtsError='';reviewTtsErrorCode='';if(ctx.cur==='review')redraw()},
      onErr:err=>{
        reviewTtsState='failed';
        reviewTtsError=err?.message||'Không thể phát audio bằng giọng đọc trình duyệt (TTS).';
        reviewTtsErrorCode=err?.code||'synthesis_failed';
        toast({type:'error',id:'rv-tts-err',title:'Không phát được audio',msg:reviewTtsError});
        if(ctx.cur==='review')redraw();
      }
    });
    if(!ok&&reviewTtsState!=='failed'){
      const sup=getTtsSupport();
      reviewTtsState='failed';
      reviewTtsErrorCode=!sup.supported?'unsupported':'init_failed';
      reviewTtsError=!sup.supported?'Trình duyệt/thiết bị này không hỗ trợ Web Speech API (TTS).':'Không thể khởi tạo trình phát TTS.';
      toast({type:'error',id:'rv-tts-err',title:'Không phát được audio',msg:reviewTtsError});
      if(ctx.cur==='review')redraw();
    }
    return;
  }
  if(item.prompt){
    speakWord(item.prompt);
  }
}
export function reviewReveal(){const r=rv();r.rev=true;setSession('review',r);redraw()}
export async function reviewNext(q){
  const r=rv();clearReviewTtsState();stopSpeak();
  const qNum=Number(q);
  return await evaluateReviewAnswer(r,qNum>0,null,Number.isFinite(qNum)?qNum:null);
}
export function reviewDone(){clearReviewTtsState();stopSpeak();const r=rv();r.state=states.COMPLETED;setSession('review',r);redraw()}
export function reviewPause(){clearReviewTtsState();stopSpeak();const r=rv();if(r.state===states.ACTIVE){r.state=states.PAUSED;setSession('review',r);redraw()}}
export function reviewSave(){clearReviewTtsState();stopSpeak();const r=rv();if(r.state===states.ACTIVE){r.state=states.SAVED;setSession('review',r)}}

/* ================= Mock Test — Part 5 + TOEIC L&R 40/100/200 ================= */
const MK_MODES=[
  {id:'part5',label:'Part 5 Ngẫu nhiên (20 câu)',min:10},
  {id:'wrong',label:'Ôn câu từng sai',min:10},
  {id:'lr40',label:'TOEIC L&R Rút gọn (40 câu)',min:24},
  {id:'lr100',label:'TOEIC L&R Trung bình (100 câu)',min:60},
  {id:'lr200',label:'TOEIC L&R Đầy đủ (200 câu)',min:120}
];
const modeMeta=id=>MK_MODES.find(x=>x.id===id)||MK_MODES[0];
function mkDefault(mode='part5'){const meta=modeMeta(mode);return {state:states.IDLE,mode:meta.id,ph:'answer',cur:0,ans:{},marked:{},qids:[],perms:[],startedAt:0,elapsedMs:0,limit:20,timed:true,limitSec:meta.min*60}}
function permFor(q,m,idx){const n=(q?.choices||[]).length,p=m?.perms?.[idx];return isValidPerm(p,n)?p:Array.from({length:n},(_,i)=>i)}
const mk=()=>getSession('mocktest')||mkDefault();

let mkTimerId=null,mkRestoreErr=null,mkAutoSubmitting=false;
const isPart1=q=>q?._sec==='L'&&String(q?._part||'').trim().toLowerCase()==='part 1';
const hasValidKeys=qids=>Array.isArray(qids)&&qids.length>0&&!qids.some(k=>typeof k!=='string'||!k)&&new Set(qids).size===qids.length;
function fmtSec(sec){const s=Math.max(0,Math.floor(sec));const mm=Math.floor(s/60),ss=s%60;return String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')}
function curElapsedMs(m){return (m.elapsedMs||0)+(m.state===states.ACTIVE&&m.startedAt?Math.max(0,Date.now()-m.startedAt):0)}
function timerState(m){
  const elSec=Math.floor(curElapsedMs(m)/1000);
  if(m.timed===false)return {sec:elSec,cls:'badge',expired:false,label:'Đã làm'};
  const limit=m.limitSec||(modeMeta(m.mode).min*60);
  const rem=Math.max(0,limit-elSec);
  const cls=rem<=60?'badge badge-err':rem<=300?'badge badge-warn':'badge';
  return {sec:rem,cls,expired:rem<=0,label:'Còn lại'};
}
export function mockStopTimer(){if(mkTimerId){clearInterval(mkTimerId);mkTimerId=null}}
function ensureMockTimer(){
  const m=mk();
  if(ctx.cur!=='mocktest'||m.state!==states.ACTIVE||m.ph!=='answer'){mockStopTimer();return}
  if(mkTimerId)return;
  mkTimerId=setInterval(()=>{
    const cur=mk();
    if(ctx.cur!=='mocktest'||cur.state!==states.ACTIVE||cur.ph!=='answer'){mockStopTimer();return}
    const ts=timerState(cur);
    const el=document.getElementById('mk-timer');
    if(el){el.textContent=(cur.timed===false?'⏱ ':'⏳ ')+fmtSec(ts.sec);el.className=ts.cls}
    if(ts.expired&&!mkAutoSubmitting){mkAutoSubmitting=true;mockStopTimer();mockAutoSubmit().finally(()=>{mkAutoSubmitting=false})}
  },1000);
}

function estScore(correct,total){
  if(!total)return 10;
  const raw=Math.round((correct/total)*495/5)*5;
  return Math.max(5,Math.min(495,raw));
}

function mockHistoryCard(){
  const hist=(ctx.progress?.mockHistory||[]).slice(0,10);
  if(!hist.length)return '';
  return `<section class="card stack"><h3>Lịch sử 10 lần thi gần nhất</h3><ul class="list">${hist.map((h,hi)=>{const ansMeta=Number.isFinite(h.answered)?` · đã trả lời ${h.answered}/${h.total}`:'';const metaLine=`${new Date(h.at).toLocaleString('vi-VN')}${h.durationSec?` · ${fmtSec(h.durationSec)}`:''}${h.limitSec?` / ${Math.round(h.limitSec/60)}p`:''}${ansMeta}`;return h.qids?.length?`<li><button class="item" data-act="mhist" data-arg="${hi}"><span class="grow wrap"><b>${esc(modeMeta(h.mode).label)}</b><small>${metaLine}</small></span><span class="badge">${h.good}/${h.total}</span><span class="sm" style="color:var(--blue);font-weight:600">Xem lại →</span></button></li>`:`<li class="item" style="cursor:default"><span class="grow wrap"><b>${esc(modeMeta(h.mode).label)}</b><small>${metaLine}</small></span><span class="badge">${h.good}/${h.total}</span></li>`}).join('')}</ul></section>`;
}

reg('mocktest',{title:'Thi thử TOEIC',render:()=>{
  const m=mk(),qs=ctx.p5||[],total=Math.min(m.limit||qs.length,qs.length);
  const meta=modeMeta(m.mode),modeLabel=meta.label;
  if(mkRestoreErr)return `${head('Thi thử TOEIC','Khôi phục phiên thi thử.')}${badData('Không thể khôi phục phiên thi thử đã lưu.',mkRestoreErr)}<div class="row" style="margin-top:12px"><button class="btn" data-act="mreload">Thử khôi phục lại</button><button class="btn p" data-act="mreset">Bỏ phiên lỗi &amp; tạo đề mới</button></div>`;
  if(m.err){
    if(m.errCode==='LISTENING_MOCK_UNAVAILABLE'){
      return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}<div class="stack">${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}${empty('Mock Test Listening tạm thời chưa khả dụng',m.err,'<button class="btn p" data-act="mmode" data-arg="part5">Làm Part 5 Ngẫu nhiên</button><button class="btn" data-act="mmode" data-arg="wrong">Ôn câu từng sai</button>')}${mockHistoryCard()}</div>`;
    }
    return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}${badData('Không tải được ngân hàng câu hỏi.',m.err)}`;
  }
  if(!qs.length)return `${head('Thi thử TOEIC','Luyện kiểm tra với ngân hàng câu hỏi thật.')}${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}${m.mode==='wrong'?empty('Chưa có câu từng sai nào','Bạn chưa có câu trả lời sai nào trong Part 5 cần ôn lại, hoặc đã trả lời đúng lại các câu trước đó.','<button class="btn p" data-act="mmode" data-arg="part5">Làm Part 5 Ngẫu nhiên</button>'):empty('Chưa có câu hỏi phù hợp','Hãy thử chọn chế độ khác hoặc tải lại.','<button class="btn p" data-act="mreload">Tải lại</button>')}`;
  const ans=isPlainRec(m.ans)?m.ans:{};
  const marked=isPlainRec(m.marked)?m.marked:{};
  const curIdx=Math.min(Math.max(0,Number(m.cur)||0),Math.max(0,total-1));
  const rev=m.ph==='review',slice=qs.slice(0,total),good=slice.filter((q,i)=>ans[i]===q.answerIndex).length;
  if(m.state===states.IDLE){
    mockStopTimer();
    const sugMin=Math.round((m.limitSec||meta.min*60)/60);
    return `${head('Thi thử TOEIC','Chọn chế độ, thời lượng gợi ý và bắt đầu làm bài.')}
    <div class="stack">
      ${chips('Chế độ thi',MK_MODES.map(x=>x.label),modeLabel,'mmode')}
      <section class="card stack">
        <div class="row sp"><div class="grow"><h3>${esc(modeLabel)}</h3><p class="mut sm">${total} câu hỏi · thời lượng gợi ý ~${sugMin} phút.</p></div><span class="badge">Sẵn sàng</span></div>
        <div class="row">
          <button class="btn" data-act="mtimer" aria-pressed="${m.timed!==false}">⏱ Đếm ngược (${sugMin} phút): ${m.timed!==false?'Bật':'Tắt'}</button>
          <button class="btn p" data-act="mstart">Bắt đầu làm bài</button>
        </div>
      </section>
      ${mockHistoryCard()}
    </div>`;
  }
  if(m.state===states.COMPLETED&&rev){
    mockStopTimer();
    const isLR=String(m.mode).startsWith('lr');
    const lQs=slice.filter(q=>q._sec==='L'),rQs=slice.filter(q=>q._sec==='R');
    const lGood=slice.filter((q,i)=>q._sec==='L'&&ans[i]===q.answerIndex).length;
    const rGood=slice.filter((q,i)=>q._sec==='R'&&ans[i]===q.answerIndex).length;
    const answeredCount=slice.filter((_,i)=>ans[i]!==undefined).length;
    const blankCount=Math.max(0,total-answeredCount);
    const estTotal=isLR?(estScore(lGood,lQs.length)+estScore(rGood,rQs.length)):null;
    const curQ=slice[curIdx]||slice[0];
    const isBlankCur=ans[curIdx]===undefined;
    return `${head('Đáp án và giải thích',isLR?`Đúng ${good}/${total} (đã trả lời ${answeredCount}, bỏ trống ${blankCount}) · Ước lượng tham khảo: ${estTotal}/990 (L: ${estScore(lGood,lQs.length)} · R: ${estScore(rGood,rQs.length)}).`:`Đúng ${good}/${total} (đã trả lời ${answeredCount}, bỏ trống ${blankCount}) · tỷ lệ đúng không phải điểm TOEIC quy đổi.`)}
    <div class="grid split"><section class="card q">
      <div class="row sp"><span class="sm mut">Câu ${curIdx+1} / ${total} ${curQ._part?`· ${esc(curQ._part)}`:''}</span>${isBlankCur?`<span class="badge badge-warn">Bỏ trống (Chưa trả lời)</span>`:''}</div>
      ${curQ._photo?`<img class="listening-image" src="${esc(curQ._photo)}" alt="${esc(curQ._imageAlt||curQ._part||'Part 1')}" width="1448" height="1086" loading="lazy" decoding="async">`:''}
      ${(curQ._transcript||curQ._context)?`<p class="sm mut wrap" style="white-space:pre-line;max-height:180px;overflow:auto">${esc(curQ._transcript||curQ._context)}</p>`:''}
      <h3 class="wrap">${esc(curQ.sentence||getListeningQuestionText(curQ))}</h3>
      ${permFor(curQ,m,curIdx).map((oi,di)=>{const p1t=(curQ._sec==='L'&&curQ._part==='Part 1'&&curQ._rawSegs?.[oi]?.text)?curQ._rawSegs[oi].text:curQ.choices[oi];return `<button class="opt ${oi===curQ.answerIndex?'ok':oi===ans[curIdx]?'bad':''}" disabled aria-pressed="${ans[curIdx]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(p1t)}${oi===curQ.answerIndex?' ✓ Đáp án đúng':oi===ans[curIdx]?' ✕ Bạn chọn':''}</span></button>`}).join('')}
      <div class="card tint sm"><b style="display:block;margin-bottom:6px">Giải thích chi tiết từng đáp án</b>${formatExplanationHtml(curQ,{segs:curQ._rawSegs||[],isPart1:curQ._sec==='L'&&curQ._part==='Part 1',perm:permFor(curQ,m,curIdx),userChoice:ans[curIdx],includeTip:true,dedupeLetterLines:true})}</div>
      <div class="row"><button class="btn" data-act="mprev" ${curIdx?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${curIdx<total-1?'':'disabled'}>Sau →</button><button class="btn" data-act="ai" data-arg="mocktest">✨ Hỏi Google AI</button></div>
    </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="row sm mut" style="gap:6px"><span class="badge badge-ok">Đúng</span><span class="badge badge-err">Sai</span><span class="badge badge-warn">Bỏ trống (${blankCount})</span></div><div class="qmap">${qMap(m,slice,total,rev)}</div><button class="btn" data-act="mreset">Làm bài mới</button></section></div>`;
  }
  if(m.ph==='summary'){
    mockStopTimer();
    const nAns=Object.keys(ans).length;
    return `${head('Tóm tắt bài làm','Chưa mở đáp án và giải thích.')}<div class="card stack"><h3>Đã trả lời ${nAns} / ${total} câu</h3><p class="mut">${total-nAns?`Còn ${total-nAns} câu chưa làm sẽ tính là chưa đúng.`:'Bạn đã trả lời tất cả các câu.'}</p><p class="sm mut">Sau khi xác nhận, bạn không thể sửa câu trả lời.</p><div class="row"><button class="btn" data-act="mback">← Quay lại làm bài</button><button class="btn p" data-act="mconfirm">Xác nhận &amp; xem đáp án</button></div></div>`;
  }
  const ts=timerState(m);
  if(m.state===states.PAUSED){
    mockStopTimer();
    return `${head('Thi thử TOEIC','Bài thi đang tạm dừng — đồng hồ đã ngừng tính giờ.')}
    <section class="card stack">
      <div class="row sp"><h3>${esc(modeLabel)}</h3><span id="mk-timer" class="${ts.cls}">${m.timed===false?'⏱ ':'⏳ '}${fmtSec(ts.sec)}</span></div>
      <p class="mut">Đã trả lời ${Object.keys(ans).length}/${total} câu. Nhấn Tiếp tục để mở lại câu hỏi và tính giờ tiếp.</p>
      <div class="row"><button class="btn p" data-act="mresume">▶ Tiếp tục làm bài</button><button class="btn" data-act="msubmit">Nộp bài</button></div>
    </section>`;
  }
  queueMicrotask(ensureMockTimer);
  const q=slice[curIdx],nAns=Object.keys(ans).length;
  return `${head('Thi thử TOEIC',`Đã trả lời ${nAns}/${total} · đáp án chỉ hiện sau khi bạn nộp và xác nhận.`)}
  <div class="stack">
  <div class="row sp"><span class="badge">${esc(modeLabel)}</span><div class="row"><span id="mk-timer" class="${ts.cls}" aria-live="off">${m.timed===false?'⏱ ':'⏳ '}${fmtSec(ts.sec)}</span><button class="btn sm" data-act="mpause">⏸ Tạm dừng</button></div></div>
  <div class="mock-layout"><section class="card q">
    <div class="sm mut">Câu ${curIdx+1} / ${total} ${q._part?`· ${esc(q._part)}`:''} ${marked[curIdx]?'· <span class="badge">Đánh dấu xem lại</span>':''}</div>
    ${q._sec==='L'?`<div class="tts-disclosure sm" role="note" data-mk-tts-disclosure="1"><b>Lưu ý âm thanh:</b> Bài nghe sử dụng giọng đọc tổng hợp của trình duyệt (Synthetic TTS), <b>không phải</b> bản ghi âm chính thức của TOEIC.</div>${PART_DIRECTIONS[q._part]?`<details class="card tint sm"><summary style="cursor:pointer;font-weight:700">${PART_DIRECTIONS[q._part].examplePreservedInDataOnly?`Part Directions (${esc(q._part)})`:`Part Directions &amp; Example (${esc(q._part)})`}</summary><p class="wrap sm" style="margin-top:6px">${esc(PART_DIRECTIONS[q._part].en)}</p>${PART_DIRECTIONS[q._part].example&&!PART_DIRECTIONS[q._part].examplePreservedInDataOnly?`${PART_DIRECTIONS[q._part].exampleImage?`<img class="listening-image" style="margin-top:8px" src="${esc(PART_DIRECTIONS[q._part].exampleImage)}" alt="${esc(PART_DIRECTIONS[q._part].exampleImageAlt||'Part 1 Example')}" width="1200" height="900" loading="lazy" decoding="async" data-example-image="1">`:''}<p class="wrap sm" style="margin-top:6px"><b>Example:</b> ${esc(PART_DIRECTIONS[q._part].example)}</p>`:''}<p class="mut wrap sm" style="margin-top:4px">${esc(PART_DIRECTIONS[q._part].vi)}</p></details>`:''}${q._photo?`<img class="listening-image" src="${esc(q._photo)}" alt="${esc(q._imageAlt||q._part||'Part 1')}" width="1448" height="1086" loading="lazy" decoding="async">`:''}${(q._hasAudio||(q._audioParts||[]).length)?`<div class="row" style="flex-wrap:wrap"><button class="btn p" data-act="mplay" data-tts-state="${mkTtsState}">${icon('lis',17,'currentColor')} ${mkTtsState==='playing'?'Tạm dừng phát':(mkTtsState==='paused'?'Tiếp tục phát':'Phát')}</button>${(q._part==='Part 3'||q._part==='Part 4')?`<button class="btn" data-act="mreplayctx">↻ Phát lại hội thoại</button>`:''}<button class="btn" data-act="mstop">■ Dừng</button></div>${mkTtsError?`<p class="sm" role="alert" aria-live="polite" style="color:var(--err)" data-mk-tts-err="1">${esc(mkTtsError)}</p>`:''}`:''}`:(q._context?`<p class="sm mut wrap" style="white-space:pre-line;max-height:180px;overflow:auto">${esc(q._context)}</p>`:'')}
    <h3 class="wrap">${esc(q.sentence||getListeningQuestionText(q))}</h3>
    ${permFor(q,m,curIdx).map((oi,di)=>{const maskL=q._sec==='L'&&(q._part==='Part 1'||q._part==='Part 2');const lbl=maskL?`Nghe câu ${'ABCD'[di]||di+1} trong audio`:q.choices[oi];return `<button class="opt ${ans[curIdx]===oi?'sel':''}" data-act="ans" data-arg="${di}" aria-pressed="${ans[curIdx]===oi}"><b>${'ABCD'[di]}</b><span class="wrap">${esc(lbl)}</span></button>`}).join('')}
    <div class="row"><button class="btn" data-act="mprev" ${curIdx?'':'disabled'}>← Trước</button><button class="btn" data-act="mnext" ${curIdx<total-1?'':'disabled'}>Sau →</button><button class="btn ${marked[curIdx]?'p':''}" data-act="mmark" style="margin-left:auto">${marked[curIdx]?'Bỏ đánh dấu':'Đánh dấu xem lại'}</button></div>
  </section><section class="card stack"><h3>Bản đồ câu hỏi</h3><div class="qmap">${qMap(m,slice,total,false)}</div><div class="stack" style="gap:8px"><button class="btn p" data-act="msubmit">Nộp bài</button><span class="sm mut">Câu đã trả lời ${nAns} · đánh dấu ${Object.keys(marked).length}</span></div></section></div></div>`;
}});
const qMap=(m,qs,total,rev)=>{
  const ans=isPlainRec(m.ans)?m.ans:{},marked=isPlainRec(m.marked)?m.marked:{},curIdx=Number(m.cur)||0;
  return qs.slice(0,total).map((q,i)=>{
    const isAns=i in ans;
    const isOk=isAns&&ans[i]===q.answerIndex;
    const isBlank=rev&&!isAns;
    const stCls=rev?(isOk?'ok':isBlank?'mk':'bad'):(isAns?'done':'');
    const stLbl=rev?(isOk?', đúng':isBlank?', bỏ trống (chưa trả lời)':', sai'):(isAns?', đã trả lời':'');
    return `<button class="chip ${stCls} ${marked[i]&&!rev?'mk':''}" data-act="goq" data-arg="${i}" data-unanswered="${isBlank?1:0}" aria-pressed="${i===curIdx}" aria-label="Câu ${i+1}${stLbl}${marked[i]?', đánh dấu xem lại':''}">${i+1}</button>`;
  }).join('');
};

function dedupPool(list){
  const seen=new Set(),out=[];
  for(const q of list){
    const k=q?._key;
    if(!k||seen.has(k))continue;
    seen.add(k);
    out.push(q);
  }
  return out;
}
function isPlainRec(v){return Boolean(v&&typeof v==='object'&&!Array.isArray(v))}
function clonePlain(v){return JSON.parse(JSON.stringify(v))}
function buildChoiceRevsBySlot(qs){
  const out={};
  (qs||[]).forEach((q,i)=>{
    if(q?._sec==='L'||String(q?._key||'').startsWith('L:')){
      const rev=getQuestionChoiceRevision(q);
      if(rev)out[i]=rev;
    }
  });
  return out;
}
export function resetMockRuntimeState(){
  mockStop();
  mockStopTimer();
  mkRestoreErr=null;
  mkAutoSubmitting=false;
  mkLastAudioGroup='';
  mkPlayedPartDirs.clear();
  getMkListeningSession().reset();
  mkTtsError='';
  ctx.p5=[];
}
export function migrateMockSession(rawMock, questionByKey){
  if(!isPlainRec(rawMock)||!Array.isArray(rawMock.qids)){
    return {ok:false,reason:'invalid_mock_session',failedKey:null,session:rawMock};
  }
  const m=clonePlain(rawMock);
  const qids=m.qids;
  const lookup=questionByKey instanceof Map?(k=>questionByKey.get(k)):(k=>questionByKey?.[k]);
  const ans=isPlainRec(m.ans)?m.ans:{};
  const hasPerms=Array.isArray(m.perms);
  if(hasPerms&&m.perms.length!==qids.length){
    return {ok:false,reason:'perms_length_mismatch',failedKey:null,session:rawMock};
  }
  const savedRevs=isPlainRec(m.choiceRevsBySlot)?{...m.choiceRevsBySlot}:{};
  let changed=false;

  for(let i=0;i<qids.length;i++){
    const key=qids[i];
    if(!String(key).startsWith('L:'))continue;
    const q=lookup(key);
    if(!q){
      return {ok:false,reason:'missing_listening_question',failedKey:key,slot:i,session:rawMock};
    }
    const qCompat=validateChoiceRevisionCompatibility(q);
    if(!qCompat.ok){
      return {ok:false,reason:qCompat.reason,failedKey:key,slot:i,session:rawMock};
    }
    const savedRevRaw=savedRevs[i]??savedRevs[String(i)];
    if(savedRevRaw!==undefined&&savedRevRaw!==null&&savedRevRaw!==''){
      if(typeof savedRevRaw!=='string'||!SUPPORTED_CHOICE_ORDER_REVS.has(savedRevRaw)){
        return {ok:false,reason:'unknown_saved_slot_revision',failedKey:key,slot:i,session:rawMock};
      }
    }
    const savedRev=(savedRevRaw===undefined||savedRevRaw===null||savedRevRaw==='')?null:savedRevRaw;
    const liveRev=qCompat.revision;
    const nChoices=Array.isArray(q.choices)?q.choices.length:0;
    const hasAns=Object.prototype.hasOwnProperty.call(ans,String(i))&&ans[i]!==undefined&&ans[i]!==null;
    const hasSlotPerm=hasPerms&&m.perms[i]!==undefined&&m.perms[i]!==null;

    if(isWsGMigrationTarget(q)){
      if(savedRev===WSG_CHOICE_ORDER_REV){
        continue; // Already at 2.96.7: never double-migrate.
      }
      if(savedRev===LEGACY_PRESERVED_REV){
        return {ok:false,reason:'incompatible_2_17_0_to_2_96_7',failedKey:key,slot:i,session:rawMock};
      }
      const mapRes=buildWsGChoiceIndexMap(q);
      if(!mapRes.ok){
        return {ok:false,reason:mapRes.reason,failedKey:key,slot:i,session:rawMock};
      }
      if(hasAns){
        const oldOi=ans[i];
        if(!Number.isInteger(oldOi)||oldOi<0||oldOi>=mapRes.oldToNew.length){
          return {ok:false,reason:'invalid_saved_answer_index',failedKey:key,slot:i,session:rawMock};
        }
        ans[i]=mapRes.oldToNew[oldOi];
        changed=true;
      }
      if(hasSlotPerm){
        const oldPerm=m.perms[i];
        if(!isValidPerm(oldPerm,nChoices)){
          return {ok:false,reason:'invalid_saved_slot_perm',failedKey:key,slot:i,session:rawMock};
        }
        const newPerm=oldPerm.map(oldOi=>mapRes.oldToNew[oldOi]);
        if(!isValidPerm(newPerm,nChoices)){
          return {ok:false,reason:'remapped_slot_perm_invalid',failedKey:key,slot:i,session:rawMock};
        }
        m.perms[i]=newPerm;
        changed=true;
      }
      savedRevs[i]=WSG_CHOICE_ORDER_REV;
      changed=true;
    }else{
      if(savedRev===WSG_CHOICE_ORDER_REV){
        return {ok:false,reason:'saved_revision_newer_than_live_data',failedKey:key,slot:i,session:rawMock};
      }
      if(savedRev&&liveRev&&savedRev!==liveRev){
        return {ok:false,reason:'slot_revision_mismatch',failedKey:key,slot:i,session:rawMock};
      }
      if(!savedRev&&liveRev){
        savedRevs[i]=liveRev;
        changed=true;
      }
    }
  }

  m.ans=ans;
  if(Object.keys(savedRevs).length)m.choiceRevsBySlot=savedRevs;
  return {ok:true,session:m,changed,slotRevs:savedRevs};
}
async function buildMockPool(mode){
  const p5=await practicePart5Active();
  const cleanP5=p5.filter(q=>q?.id&&['approved','verified'].includes(q.editorialStatus)&&q.mockEligible!==false).map(q=>({...q,_key:String(q.id),_sec:'R',_part:'Part 5'}));
  if(mode==='wrong'){
    const wrongIds=new Set(Object.keys(ctx.progress?.p5Wrong||{}));
    return dedupPool(shuffle(cleanP5.filter(q=>wrongIds.has(q.id)))).slice(0,20);
  }
  if(mode==='lr40'||mode==='lr100'||mode==='lr200'){
    const target=mode==='lr40'?40:mode==='lr100'?100:200;
    const half=target/2;
    const [lis,rds]=await Promise.all([listeningLibrary(),readingLibraryActive()]);
    const compat=validateListeningCorpusCompatibility(lis);
    if(!compat.ok){
      const err=new Error(`Dữ liệu Listening chứa phiên bản lựa chọn chưa tương thích (${compat.incompatible[0]?.revision||'unknown'}). Hãy tải lại ứng dụng để cập nhật.`);
      err.code='LISTENING_REVISION_INCOMPATIBLE';
      toast({type:'warning',id:'sw-compat',title:'Cần cập nhật ứng dụng',msg:err.message,action:'Tải lại',onAction:()=>location.reload()});
      throw err;
    }
    try{migrateListeningReviewBank(lis)}catch{}
    try{migrateReadingReviewBank(rds)}catch{}
    const lPool=[];
    for(const it of lis){
      if(!isListeningReleaseEligible(it))continue;
      const ctxTxt=(it.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
      const hasAudio=Boolean((it.segments||[]).length||(it.questions||[]).length);
      const qs=it.questions||[];
      for(let qi=0;qi<qs.length;qi++){
        const q=qs[qi];
        if(!q||q.mockEligible===false)continue;
        lPool.push({...q,_key:`L:${it.id}:${qi}`,_sec:'L',_part:it.part,_title:it.title||'',_topic:it.topic||'',_talkType:it.talkType||'',_format:it.format||'',_subType:it.subType||'',_photo:it.photo||'',_imageAlt:it.imageAlt||it.title||'',_hasAudio:hasAudio,_rawSegs:it.segments||[],_transcript:ctxTxt});
      }
    }
    const rPool=[...cleanP5];
    for(const it of rds){
      if(!it?.id||it.editorialStatus==='reserve-pending-independent-review')continue;
      const ctxTxt=it.passage||(it.documents||[]).map(d=>d.text||d.content||'').join('\n\n');
      const qs=it.questions||[];
      for(let qi=0;qi<qs.length;qi++){
        const q=qs[qi];
        if(!q||q.mockEligible===false)continue;
        rPool.push({...q,_key:`R:${it.id}:${qi}`,_sec:'R',_part:it.part||'Part 7',_context:ctxTxt});
      }
    }
    const pickedL=dedupPool(shuffle(lPool));
    const pickedR=dedupPool(shuffle(rPool));
    if(pickedL.length<half){
      const err=new Error(`Hiện có ${pickedL.length}/${half} câu Listening đạt chuẩn phát hành (approved/verified), chưa đủ để tạo đề ${mode.toUpperCase()}. Thư viện Listening đang trong quá trình kiểm duyệt; bạn vẫn có thể làm Part 5 Ngẫu nhiên hoặc Ôn câu từng sai.`);
      err.code='LISTENING_MOCK_UNAVAILABLE';
      throw err;
    }
    if(pickedR.length<half){
      const err=new Error(`Hiện có ${pickedR.length}/${half} câu Reading/Part 5 khả dụng, chưa đủ để tạo đề ${mode.toUpperCase()}.`);
      err.code='READING_MOCK_UNAVAILABLE';
      throw err;
    }
    return [...pickedL.slice(0,half),...pickedR.slice(0,half)];
  }
  return dedupPool(shuffle(cleanP5)).slice(0,20);
}

function makePerms(qs){return qs.map(q=>{const idxs=identityPerm(q);return isPart1(q)?idxs:shuffle(idxs)})}
export async function mockMode(label, targetEl=null){
  mkRestoreErr=null;mkAutoSubmitting=false;
  const found=MK_MODES.find(x=>x.label===label||x.id===label);
  const mode=found?found.id:'part5';
  const tok=nextToken('mock');
  return withLoading({
    key:'mock:mode:'+mode,
    block:true,
    scope:'route',
    message:'Đang nạp bộ câu hỏi thi thử…',
    detail:found?found.label:modeMeta(mode).label,
    targetEl,
    lockSelector:'[data-act=mmode],[data-act=mreload],[data-act=mreset]',
    fn:async()=>{
      const m=mkDefault(mode);m.err=null;m.errCode=null;
      try{
        const pool=await buildMockPool(mode);
        if(!isLatestToken('mock',tok))return;
        ctx.p5=pool;
        m.qids=ctx.p5.map(q=>q._key);
        if(ctx.p5.length&&!hasValidKeys(m.qids))throw new Error('Khóa câu hỏi không hợp lệ hoặc bị trùng.');
        m.perms=makePerms(ctx.p5);
        const revs=buildChoiceRevsBySlot(ctx.p5);
        if(Object.keys(revs).length)m.choiceRevsBySlot=revs;
      }catch(e){
        if(!isLatestToken('mock',tok))return;
        ctx.p5=[];m.err=String(e?.message||e);m.errCode=e?.code||'';
      }
      if(!isLatestToken('mock',tok))return;
      m.limit=ctx.p5.length;
      setSession('mocktest',m);
      if(ctx.cur==='mocktest')redraw();
    }
  });
}
async function restoreMockPool(saved, opts={}){
  if(!hasValidKeys(saved?.qids))return null;
  const allowReserve=!!opts.allowReserve;
  const needListening=String(saved.mode).startsWith('lr')||saved.qids.some(k=>String(k).startsWith('L:'));
  const needReading=String(saved.mode).startsWith('lr')||saved.qids.some(k=>String(k).startsWith('R:'));
  const [p5,lis,rds]=await Promise.all([
    practicePart5Active(),
    needListening?listeningLibrary():Promise.resolve([]),
    needReading?readingLibraryActive():Promise.resolve([])
  ]);
  const byKey=new Map();
  for(const q of p5){
    if(!q?.id)continue;
    if(!allowReserve&&(!['approved','verified'].includes(q.editorialStatus)||q.mockEligible===false))continue;
    byKey.set(String(q.id),{...q,_key:String(q.id),_sec:'R',_part:'Part 5'});
  }
  for(const it of lis){
    if(!it?.id)continue;
    if(!allowReserve&&!isListeningReleaseEligible(it))continue;
    const ctxTxt=(it.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
    const hasAudio=Boolean((it.segments||[]).length||(it.questions||[]).length);
    const qs=it.questions||[];
    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      if(!q||(!allowReserve&&q.mockEligible===false))continue;
      const key=`L:${it.id}:${qi}`;
      byKey.set(key,{...q,_key:key,_sec:'L',_part:it.part,_title:it.title||'',_topic:it.topic||'',_talkType:it.talkType||'',_format:it.format||'',_subType:it.subType||'',_photo:it.photo||'',_imageAlt:it.imageAlt||it.title||'',_hasAudio:hasAudio,_rawSegs:it.segments||[],_transcript:ctxTxt});
    }
  }
  for(const it of rds){
    if(!it?.id||(!allowReserve&&it.editorialStatus==='reserve-pending-independent-review'))continue;
    const ctxTxt=it.passage||(it.documents||[]).map(d=>d.text||d.content||'').join('\n\n');
    const qs=it.questions||[];
    for(let qi=0;qi<qs.length;qi++){
      const q=qs[qi];
      if(!q||(!allowReserve&&q.mockEligible===false))continue;
      const key=`R:${it.id}:${qi}`;
      byKey.set(key,{...q,_key:key,_sec:'R',_part:it.part||'Part 7',_context:ctxTxt});
    }
  }
  const restored=saved.qids.map(key=>byKey.get(key)).filter(Boolean);
  if(restored.length!==saved.qids.length)return null;
  for(const q of restored){
    if(q?._sec==='L'||String(q?._key||'').startsWith('L:')){
      const compat=validateChoiceRevisionCompatibility(q);
      if(!compat.ok){
        const err=new Error(`Dữ liệu Listening chứa phiên bản lựa chọn chưa tương thích (${compat.revision||'unknown'}). Hãy tải lại ứng dụng để cập nhật.`);
        err.code='LISTENING_REVISION_INCOMPATIBLE';
        toast({type:'warning',id:'sw-compat',title:'Cần cập nhật ứng dụng',msg:err.message,action:'Tải lại',onAction:()=>location.reload()});
        throw err;
      }
    }
  }
  return restored;
}
export async function mockReload(targetEl=null){
  mkRestoreErr=null;
  const saved=getSession('mocktest');
  if(saved&&saved.state!==states.IDLE){
    const missingAllPerms=saved.perms===undefined||saved.perms===null;
    if(!hasValidKeys(saved.qids)||(!missingAllPerms&&(!Array.isArray(saved.perms)||saved.perms.length!==saved.qids.length))){
      ctx.p5=[];
      mkRestoreErr='Phiên thi thử đã lưu có khóa hoặc cấu trúc lựa chọn không hợp lệ. Dữ liệu phiên cũ vẫn được giữ nguyên.';
      redraw();
      return;
    }
    const tok=nextToken('mock');
    return withLoading({
      key:'mock:reload',
      block:true,
      scope:'route',
      message:'Đang khôi phục phiên thi thử…',
      targetEl,
      lockSelector:'[data-act=mreload]',
      fn:async()=>{
        try{
          const restored=await restoreMockPool(saved,{allowReserve:true});
          if(!isLatestToken('mock',tok))return;
          if(restored){
            const byKey=new Map(restored.map(q=>[q._key,q]));
            const mig=migrateMockSession(saved,byKey);
            if(!mig.ok){
              ctx.p5=[];
              mkRestoreErr=`Không thể tự động khớp đáp án thi thử đã lưu (${mig.reason||'incompatible_revision'}). Dữ liệu phiên cũ vẫn được giữ nguyên.`;
              if(ctx.cur==='mocktest')redraw();
              return;
            }
            const target=mig.session;
            if(!Number.isFinite(Number(target.cur))||Number(target.cur)<0){target.cur=0;mig.changed=true;}
            if(!isPlainRec(target.ans)){target.ans={};mig.changed=true;}
            if(!isPlainRec(target.marked)){target.marked={};mig.changed=true;}
            let permChanged=false;
            if(!Array.isArray(target.perms)){
              target.perms=makePerms(restored);
              permChanged=true;
            }
            restored.forEach((q,i)=>{
              const id=identityPerm(q);
              const cur=target.perms[i];
              if(isPart1(q)){
                if(!Array.isArray(cur)||cur.length!==id.length||cur.some((v,idx)=>v!==id[idx])){
                  target.perms[i]=id;
                  permChanged=true;
                }
              }else if(!isValidPerm(cur,id.length)){
                target.perms[i]=shuffle(id);
                permChanged=true;
              }
            });
            if(mig.changed||permChanged){
              setSession('mocktest',target);
              try{
                await flushSessions();
              }catch(persistErr){
                restoreSessionMemory('mocktest',saved);
                ctx.p5=[];
                mkRestoreErr=`Không thể lưu nâng cấp phiên thi thử (${persistErr?.message||persistErr}). Dữ liệu phiên cũ vẫn được giữ nguyên.`;
                toast({type:'error',title:'Lỗi lưu phiên thi thử',msg:mkRestoreErr});
                if(ctx.cur==='mocktest')redraw();
                return;
              }
            }
            ctx.p5=restored;
            if(ctx.cur==='mocktest')redraw();
            return;
          }
          ctx.p5=[];
          mkRestoreErr='Không khớp được toàn bộ câu hỏi từ dữ liệu hiện tại. Dữ liệu phiên cũ vẫn được giữ nguyên.';
          if(ctx.cur==='mocktest')redraw();
          return;
        }catch(e){
          if(!isLatestToken('mock',tok))return;
          ctx.p5=[];
          mkRestoreErr=`Lỗi khôi phục phiên thi thử (${e?.message||e}). Dữ liệu phiên cũ vẫn được giữ nguyên.`;
          if(ctx.cur==='mocktest')redraw();
          return;
        }
      }
    });
  }
  const curMode=mk().mode||'part5';
  await mockMode(curMode, targetEl);
}
export function mockToggleTimer(){const m=mk();m.timed=m.timed===false;setSession('mocktest',m);redraw()}
export function mockStart(){
  mockStop();mkLastAudioGroup='';mkPlayedPartDirs.clear();getMkListeningSession().reset();mkTtsError='';
  const prev=mk(),m=mkDefault(prev.mode||'part5');
  m.timed=prev.timed!==false;m.limitSec=prev.limitSec||m.limitSec;
  if(prev.strictExam===true)m.strictExam=true;
  m.qids=prev.qids?.length?prev.qids:(ctx.p5||[]).map(q=>q._key||q.id||'');
  m.perms=prev.perms?.length?prev.perms:makePerms(ctx.p5||[]);
  const revs=(ctx.p5||[]).length?buildChoiceRevsBySlot(ctx.p5||[]):(isPlainRec(prev.choiceRevsBySlot)?{...prev.choiceRevsBySlot}:{});
  if(Object.keys(revs).length)m.choiceRevsBySlot=revs;
  m.limit=(ctx.p5||[]).length;m.state=states.ACTIVE;m.startedAt=Date.now();m.elapsedMs=0;
  setSession('mocktest',m);buddyEvent('mock_start');redraw();
}
export function mockAns(a){const m=mk();const cur=Number.isFinite(Number(m.cur))?Number(m.cur):0;m.cur=cur;m.ans=isPlainRec(m.ans)?m.ans:{};const q=(ctx.p5||[])[cur],perm=permFor(q,m,cur);m.ans[cur]=perm[+a];m.state=states.ACTIVE;setSession('mocktest',m);redraw()}
export const mockGo=i=>{const m=mk();const cur=Number.isFinite(Number(m.cur))?Number(m.cur):0;if(cur!==+i)mockStop();m.cur=+i;setSession('mocktest',m);redraw()};
export const mockPrev=()=>{const m=mk();const cur=Number.isFinite(Number(m.cur))?Number(m.cur):0;const next=Math.max(0,cur-1);if(cur!==next)mockStop();m.cur=next;setSession('mocktest',m);redraw()};
export const mockNext=()=>{const m=mk();const cur=Number.isFinite(Number(m.cur))?Number(m.cur):0;const next=Math.min((m.limit||20)-1,cur+1);if(cur!==next)mockStop();m.cur=next;setSession('mocktest',m);redraw()};
export function mockMark(){const m=mk();const cur=Number.isFinite(Number(m.cur))?Number(m.cur):0;m.cur=cur;m.marked=isPlainRec(m.marked)?m.marked:{};m.marked[cur]=!m.marked[cur];if(!m.marked[cur])delete m.marked[cur];setSession('mocktest',m);redraw()}
export function mockSubmit(){mockStop();const m=mk();m.elapsedMs=curElapsedMs(m);m.startedAt=0;m.ph='summary';mockStopTimer();setSession('mocktest',m);redraw()}
export function mockBack(){const m=mk();m.ph='answer';if(m.state===states.ACTIVE)m.startedAt=Date.now();setSession('mocktest',m);redraw()}
async function finalizeMock(m){
  if(!m||m.state===states.COMPLETED)return;
  mockStop();
  mockStopTimer();
  const qs=(ctx.p5||[]).slice(0,m.limit||20);
  if(isReadingMigrationBlocked()&&qs.some((q,i)=>m.ans[i]!==undefined&&q._sec!=='L'&&q._part!=='Part 5')){
    toast({type:'error',title:'Đang tạm khóa ghi ôn Reading',msg:getReadingMigrationError()||'Không thể ghi khóa Reading mới khi chuyển đổi SRS trước đó gặp lỗi.'});
    redraw();
    return;
  }
  const nextProgress=JSON.parse(JSON.stringify(ctx.progress||{}));
  nextProgress.p5Wrong=nextProgress.p5Wrong||{};
  nextProgress.mockWrong=nextProgress.mockWrong||{};
  let good=0,answered=0;
  const pendingReviews=[];
  qs.forEach((q,i)=>{
    const isP5=q._part==='Part 5'&&!/^listening:|^reading:/i.test(String(q.id||''));
    const wKey=String(q.id||q._key||'');
    const isAns=m.ans[i]!==undefined;
    if(isAns)answered++;
    const isRight=isAns&&(q._sec==='L'?scoreListeningAnswer(q,m.ans[i]).correct===true:m.ans[i]===q.answerIndex);
    if(isRight){
      good++;
      if(isP5&&wKey&&nextProgress.p5Wrong[wKey])delete nextProgress.p5Wrong[wKey];
      if(!isP5&&q._key&&nextProgress.mockWrong[q._key])delete nextProgress.mockWrong[q._key];
    }else if(wKey&&isAns){
      if(isP5)nextProgress.p5Wrong[wKey]=Date.now();
      else nextProgress.mockWrong[q._key||wKey]=Date.now();
    }
    if(isAns){
      const secKind=q._sec==='L'?'listening':(q._part==='Part 5'?'part5':'reading');
      const parts=String(q._key||'').split(':');
      const baseId=parts.length>=2?parts[1]:(q.id||m.mode);
      const qi=parts.length>=3&&Number.isFinite(Number(parts[2]))?Number(parts[2]):i;
      const rk=questionReviewKey(secKind,baseId,qi,q);
      pendingReviews.push({
        rk,
        snapshot:{
          kind:secKind,
          sourceId:baseId,
          sourceTitle:`${q._part||'TOEIC Mock'} (${modeMeta(m.mode).label})`,
          part:q._part||'',
          topic:q.grammarPoint||q.topic||q._part||'',
          prompt:q.sentence||getListeningQuestionText(q),
          choices:q.choices||[],
          answerIndex:q.answerIndex,
          explanation:q.explanation||'',
          singleAnswerReason:q.singleAnswerReason||'',
          choiceExplanations:Array.isArray(q.choiceExplanations)?q.choiceExplanations:(Array.isArray(q.optionExplanations)?q.optionExplanations:undefined),
          tip:q.tip||'',
          context:q._context||q._transcript||'',
          photo:q._photo||'',
          isPart1:isPart1(q),
          questionId:q.id||'',
          questionIndex:qi,
          rawSegments:Array.isArray(q._rawSegs)?q._rawSegs.map(s=>s?.text||''):undefined,
          audioContextSegments:q._sec==='L'&&Array.isArray(q._rawSegs)?q._rawSegs.map(s=>({speaker:String(s?.speaker||''),voice:String(s?.voice||''),text:String(s?.text||'').trim()})).filter(s=>s.text):undefined,
          audioSourceType:q._sec==='L'?'synthetic-tts':undefined
        },
        isRight
      });
    }
  });
  const unanswered=Math.max(0,qs.length-answered);
  const durationSec=Math.round(curElapsedMs(m)/1000);
  const liveSlotRevs=buildChoiceRevsBySlot(qs);
  const histSlotRevs=Object.keys(liveSlotRevs).length?liveSlotRevs:(isPlainRec(m.choiceRevsBySlot)?{...m.choiceRevsBySlot}:null);
  nextProgress.mockHistory=nextProgress.mockHistory||[];
  nextProgress.mockHistory.unshift({
    at:Date.now(),
    mode:m.mode,
    good,
    answered,
    unanswered,
    total:qs.length,
    durationSec,
    limitSec:m.timed!==false?(m.limitSec||0):0,
    qids:qs.map(q=>q._key),
    ans:{...m.ans},
    perms:(m.perms||[]).slice(0,qs.length),
    marked:{...m.marked},
    ...(histSlotRevs&&Object.keys(histSlotRevs).length?{choiceRevsBySlot:histSlotRevs}:{})
  });
  if(nextProgress.mockHistory.length>15)nextProgress.mockHistory.length=15;
  logMinutes(nextProgress,Math.max(1,Math.round((durationSec||qs.length*30)/60)));
  try{
    await writeProgress(nextProgress);
    // Commit review bank entries ONLY after durable progress write succeeds (MOCK-001).
    for(const rvItem of pendingReviews){
      recordQuestionReview(rvItem.rk,rvItem.snapshot,rvItem.isRight,{firstAttempt:true});
    }
    ctx.progress=nextProgress;ctx.stats=stats(ctx.progress);
    m.elapsedMs=durationSec*1000;m.startedAt=0;m.ph='review';m.cur=0;m.state=states.COMPLETED;
    setSession('mocktest',m);buddyEvent('mock_submit',{good,total:qs.length});redraw();
  }catch(e){
    toast({type:'error',title:'Không thể lưu kết quả',msg:(e?.message||'Lỗi ghi dữ liệu')+' — Bạn có thể thử lại.'});
    redraw();
  }
}
export async function mockConfirm(targetEl=null){
  if(await modal({title:'Mở đáp án?',html:'<p>Sau khi xác nhận, bạn không thể sửa câu trả lời.</p>',actions:[{t:'Quay lại',v:'no'},{t:'Xác nhận',v:'ok',k:'p'}]})==='ok'){
    await withLoading({
      key:'mock:finalize',
      block:true,
      scope:'route',
      message:'Đang chấm điểm & lưu bài thi…',
      targetEl,
      lockSelector:'[data-act=mconfirm]',
      fn:()=>finalizeMock(mk())
    });
  }
}
export async function mockAutoSubmit(){
  toast({type:'warning',title:'Hết giờ làm bài',msg:'Hệ thống đã tự động nộp bài của bạn.'});
  await withLoading({
    key:'mock:finalize',
    block:true,
    scope:'route',
    message:'Đang chấm điểm & lưu bài thi…',
    fn:()=>finalizeMock(mk())
  });
}
export function mockReset(){mockStop();mkLastAudioGroup='';mkPlayedPartDirs.clear();getMkListeningSession().reset();mkTtsError='';mockStopTimer();mockMode(mk().mode||'part5')}
export async function mockReviewHistory(idx, targetEl=null){
  const h=ctx.progress?.mockHistory?.[+idx];
  if(!h||!h.qids?.length)return toast({type:'info',title:'Không có dữ liệu chi tiết',msg:'Bài thi cũ này chưa lưu danh sách câu hỏi chi tiết.'});
  const tok=nextToken('mock');
  return withLoading({
    key:'mock:history:'+idx,
    block:true,
    scope:'route',
    message:'Đang mở lại bài thi đã lưu…',
    targetEl,
    lockSelector:`[data-act=mhist][data-arg="${CSS.escape(String(idx))}"]`,
    fn:async()=>{
      toast({type:'info',title:'Đang mở lại bài thi…'});
      try{
        const restored=await restoreMockPool({mode:h.mode,qids:h.qids},{allowReserve:true});
        if(!isLatestToken('mock',tok))return;
        if(!restored||!restored.length)return toast({type:'error',title:'Không khôi phục được câu hỏi'});
        // Keep original mockHistory[idx] immutable; map transient view only.
        const byKey=new Map(restored.map(q=>[q._key,q]));
        const transient={
          mode:h.mode,
          qids:[...h.qids],
          ans:{...(h.ans||{})},
          perms:Array.isArray(h.perms)?clonePlain(h.perms):undefined,
          marked:{...(h.marked||{})},
          ...(isPlainRec(h.choiceRevsBySlot)?{choiceRevsBySlot:clonePlain(h.choiceRevsBySlot)}:{})
        };
        const mig=migrateMockSession(transient,byKey);
        if(!mig.ok){
          toast({type:'error',title:'Không thể mở lại bài thi cũ',msg:`Không thể quy đổi đáp án lịch sử thi (${mig.reason||'incompatible_revision'}). Lịch sử gốc vẫn được giữ nguyên.`});
          return;
        }
        const resolved=mig.session;
        ctx.p5=restored;
        const m=mkDefault(h.mode);
        m.state=states.COMPLETED;m.ph='review';m.cur=0;
        m.qids=[...h.qids];m.ans={...(resolved.ans||{})};m.marked={...(resolved.marked||{})};
        m.perms=Array.isArray(resolved.perms)&&resolved.perms.length===restored.length?resolved.perms:makePerms(restored);
        if(isPlainRec(resolved.choiceRevsBySlot)&&Object.keys(resolved.choiceRevsBySlot).length){
          m.choiceRevsBySlot=resolved.choiceRevsBySlot;
        }
        m.limit=restored.length;m.timed=!!h.limitSec;m.limitSec=h.limitSec||0;m.elapsedMs=(h.durationSec||0)*1000;
        setSession('mocktest',m);
        if(ctx.cur==='mocktest')redraw();
      }catch(e){
        if(!isLatestToken('mock',tok))return;
        toast({type:'error',title:'Lỗi mở lại bài thi',msg:String(e?.message||e)});
      }
    }
  });
}
let mkTtsState='idle'; // 'idle' | 'playing' | 'paused'
let mkTtsError='';
let mkLastAudioGroup='';
const mkPlayedPartDirs=new Set();
let _mkListeningSession=null;
function getMkListeningSession(){
  if(!_mkListeningSession){
    _mkListeningSession=createPlaybackSession(TOEIC_LISTENING,{mode:'exam',deliveryMode:'computer_based'});
  }
  return _mkListeningSession;
}
function mockConvGroupKey(q){
  const parts=String(q?._key||'').split(':');
  return (q?._sec==='L'&&parts.length>=2)?`${q._part||''}|${parts[0]}:${parts[1]}`:'';
}
function computeMockListeningGroup(allQuestions,curIdx,m){
  let lisNum=0;
  let curLisNum=0;
  const target=allQuestions[curIdx];
  const targetGroup=mockConvGroupKey(target);
  let groupStart=null;
  let groupEnd=null;
  const groupQuestions=[];
  const groupQuestionNumbers=[];
  const groupPerms=[];
  allQuestions.forEach((item,idx)=>{
    if(item?._sec!=='L')return;
    lisNum++;
    if(idx===curIdx)curLisNum=lisNum;
    if(targetGroup&&mockConvGroupKey(item)===targetGroup){
      if(groupStart===null)groupStart=lisNum;
      groupEnd=lisNum;
      groupQuestions.push(item);
      groupQuestionNumbers.push(lisNum);
      groupPerms.push(permFor(item,m,idx));
    }
  });
  return {
    questionNumber:curLisNum||curIdx+1,
    groupStart,
    groupEnd,
    groupQuestions:groupQuestions.length?groupQuestions:[target],
    groupQuestionNumbers:groupQuestionNumbers.length?groupQuestionNumbers:[curLisNum||curIdx+1],
    groupPerms:groupPerms.length?groupPerms:[permFor(target,m,curIdx)]
  };
}
export function getMockTtsInfo(){
  return {state:mkTtsState,speakState:getSpeakState(),error:mkTtsError,lastAudioGroup:mkLastAudioGroup,playedPartDirs:[...mkPlayedPartDirs],session:getMkListeningSession().getSnapshot()};
}
export function mockPlay(opts={}){
  const m=mk(),allQ=ctx.p5||[],q=allQ[m.cur];
  if(!q)return;
  const forceReplay=!!opts.forceReplay;
  const strictExam=m.mode==='exam'||opts.strictExam===true||m.strictExam===true;
  if(!forceReplay){
    const curSp=getSpeakState();
    if(curSp==='playing'||mkTtsState==='playing'){
      if(pauseSpeak()){mkTtsState='paused';getMkListeningSession().markPaused();if(ctx.cur==='mocktest')redraw();return}
    }
    if(curSp==='paused'||mkTtsState==='paused'){
      if(resumeSpeak()){mkTtsState='playing';getMkListeningSession().markResumed();if(ctx.cur==='mocktest')redraw();return}
    }
  }
  const isPart34=q._part==='Part 3'||q._part==='Part 4';
  const convKey=mockConvGroupKey(q);
  const recordingId=convKey||q._key;
  const sessObj=getMkListeningSession();
  const snap=sessObj.getSnapshot();
  if(strictExam&&recordingId&&snap.playedRecordings.includes(recordingId)&&((!isPart34)||forceReplay)){
    mkTtsState='idle';
    mkTtsError='Chế độ thi nghiêm ngặt (Exam Mode) chỉ cho phép phát mỗi bản nghe 1 lần (once_per_recording).';
    if(ctx.cur==='mocktest')redraw();
    return;
  }
  const needGeneralDirs=!forceReplay&&!snap.generalDirectionsPlayed&&q._part==='Part 1';
  const needDirs=forceReplay?false:!mkPlayedPartDirs.has(q._part);
  const needDialogue=isPart34?(forceReplay||!convKey||mkLastAudioGroup!==convKey):true;
  const grp=computeMockListeningGroup(allQ,m.cur,m);
  // Part 3/4 full group playback: when starting/replaying the conversation, emit
  // group_range_notice -> full recording -> ALL question prompts of the group in order.
  const emitFullGroup=isPart34&&needDialogue&&grp.groupQuestions.length>0;
  const playQuestions=emitFullGroup?grp.groupQuestions:[q];
  const playQuestionNumbers=emitFullGroup?grp.groupQuestionNumbers:[grp.questionNumber];
  const playPerms=emitFullGroup?grp.groupPerms:[permFor(q,m,m.cur)];
  const parts=q._rawSegs?buildListeningAudioParts(
    {id:recordingId,part:q._part,title:q._title||'',topic:q._topic||'',talkType:q._talkType||'',format:q._format||'',subType:q._subType||'',segments:q._rawSegs,questions:playQuestions},
    {
      mode:'exam',
      includeGeneralDirections:needGeneralDirs,
      includeDirections:needDirs,
      includeExample:q._part==='Part 1',
      includeDialogue:needDialogue,
      includeQuestions:true,
      includeQuestionNumbers:true,
      questionNumber:grp.questionNumber,
      questionNumbers:playQuestionNumbers,
      groupStartNumber:isPart34?grp.groupStart:undefined,
      groupEndNumber:isPart34?grp.groupEnd:undefined,
      recordingId,
      forceReplay,
      allowSinglePlayOverride:!strictExam,
      sessionState:snap.generalDirectionsPlayed||snap.playedRecordings.length?{generalDirectionsPlayed:snap.generalDirectionsPlayed,playedPartDirections:new Set(snap.playedPartDirections),playedExampleParts:new Set(snap.playedExampleParts),playedGroupNotices:new Set(snap.playedGroupNotices),playedRecordings:new Set(snap.playedRecordings)}:undefined,
      perm:playPerms[0],
      perms:playPerms
    }
  ):q._audioParts;
  if(!parts?.length){
    if(strictExam&&recordingId&&snap.playedRecordings.includes(recordingId)){
      mkTtsError='Chế độ thi nghiêm ngặt (Exam Mode) chỉ cho phép phát mỗi bản nghe 1 lần (once_per_recording).';
    }else{
      mkTtsError='Câu hỏi này chưa có dữ liệu audio.';
    }
    if(ctx.cur==='mocktest')redraw();
    return;
  }
  mkTtsError='';
  mkTtsState='playing';
  if(needGeneralDirs||needDirs||needDialogue){
    const plan=sessObj.buildPlan(
      {id:recordingId,part:q._part,title:q._title||'',topic:q._topic||'',talkType:q._talkType||'',format:q._format||'',subType:q._subType||'',segments:q._rawSegs||[],questions:playQuestions},
      {
        mode:'exam',
        includeGeneralDirections:needGeneralDirs,
        includeDirections:needDirs,
        includeExample:q._part==='Part 1',
        includeDialogue:needDialogue,
        includeQuestions:true,
        includeQuestionNumbers:true,
        questionNumber:grp.questionNumber,
        questionNumbers:playQuestionNumbers,
        groupStartNumber:isPart34?grp.groupStart:undefined,
        groupEndNumber:isPart34?grp.groupEnd:undefined,
        recordingId,
        forceReplay,
        allowSinglePlayOverride:!strictExam&&forceReplay
      }
    );
    sessObj.commitPlanStarted(plan);
  }
  if(needDirs&&q._part)mkPlayedPartDirs.add(q._part);
  if(isPart34&&needDialogue&&convKey)mkLastAudioGroup=convKey;
  buddyEvent('listening_play');
  const ok=speakSequence(parts,1,{
    pauseMs:800,
    silentToast:true,
    onDone:()=>{mkTtsState='idle';sessObj.markCompleted();buddyEvent('listening_stop');if(ctx.cur==='mocktest')redraw()},
    onErr:err=>{mkTtsState='idle';sessObj.markError(err?.code||'synthesis_failed',err?.message);mkTtsError=err?.message||'Không thể phát audio bằng giọng đọc trình duyệt (TTS).';buddyEvent('listening_stop');if(ctx.cur==='mocktest')redraw()}
  });
  if(!ok){
    mkTtsState='idle';
    const sup=getTtsSupport();
    if(!sup.supported){
      mkTtsError='Trình duyệt/thiết bị này không hỗ trợ phát audio TTS.';
    }else if(!mkTtsError){
      mkTtsError='Không thể khởi tạo trình phát TTS.';
    }
    buddyEvent('listening_stop');
  }
  if(ctx.cur==='mocktest')redraw();
}
export function mockReplayContext(opts={}){
  const m=mk();
  const strictExam=m.mode==='exam'||opts.strictExam===true||m.strictExam===true;
  if(strictExam){
    mkTtsState='idle';
    mkTtsError='Chế độ thi nghiêm ngặt (Exam Mode) không cho phép phát lại hội thoại (once_per_recording).';
    if(ctx.cur==='mocktest')redraw();
    return false;
  }
  mockStop();
  mockPlay({forceReplay:true,strictExam:false});
  return true;
}
export function mockStop(){
  const was=mkTtsState!=='idle'||getSpeakState()!=='idle';
  mkTtsState='idle';
  stopSpeak();
  if(was){buddyEvent('listening_stop');if(ctx.cur==='mocktest')redraw()}
}
export function mockPause(){
  // Pause TTS without discarding utterance position so user can resume independently of exam timer.
  if(getSpeakState()==='playing'||mkTtsState==='playing'){
    if(pauseSpeak())mkTtsState='paused';
  }
  const m=mk();
  if(m.state===states.ACTIVE&&m.ph==='answer'){
    m.elapsedMs=curElapsedMs(m);
    m.startedAt=0;
    m.state=states.PAUSED;
    mockStopTimer();
    setSession('mocktest',m);
    if(ctx.cur==='mocktest')redraw();
  }
}
export function mockResume(){
  const m=mk();
  if(m.state===states.PAUSED){
    m.startedAt=Date.now();
    m.state=states.ACTIVE;
    setSession('mocktest',m);
    redraw();
  }
}
export function mockSave(){getMkListeningSession().onScreenChange();mockStop();const m=mk();if(m.state===states.ACTIVE&&m.ph==='answer'){m.state=states.SAVED;setSession('mocktest',m)}}
export const mkDirty=()=>{const m=mk();return m.state===states.ACTIVE&&m.ph==='answer'&&Object.keys(m.ans).length>0};

export function mockAiPayload(){
  const m=mk(),qs=ctx.p5||[],q=qs[Math.min(m.cur,Math.max(0,qs.length-1))];
  if(!q)return {};
  const review=m.state===states.COMPLETED&&m.ph==='review';
  const perm=permFor(q,m,Math.min(m.cur,Math.max(0,qs.length-1)));
  const dispChoices=perm.map(i=>q.choices[i]);
  return {sentence:q.sentence||getListeningQuestionText(q),choices:dispChoices,rawChoices:q.choices,perm,rawAnswerIndex:q.answerIndex,review,answerIndex:review?perm.indexOf(q.answerIndex):undefined,explanation:review?q.explanation:undefined};
}
