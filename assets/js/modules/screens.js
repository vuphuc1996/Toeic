// Application screen coordinator. Real content modules register their own routes.
import {routes,guards,reg,setDefaultRoute,go} from '../router.js';
import {toast} from '../ui/toast.js';
import {prefs,save,applyPrefs,esc,store,hasLegacyClientData} from '../ui/util.js';
import {icon} from '../ui/icons.js';
import {mascot} from '../ui/mascot.js';
import {bar,buildAiPrompt,openGoogleAiHandoff,summarizeListeningInventory} from './shared.js';
import {AVATARS,avatarSvg} from '../ui/avatars.js';
import {initBuddy,syncBuddy,openBuddy,setBuddyFocus,buddyGreetProfile,renderBuddyReportCard,renderBuddySpecsAccordion} from '../ui/buddy.js';
import {initPwa,getPwaState,openMobileInstallNotice,triggerPwaInstall,openPwaGuideModal,dismissPwaBanner,renderPwaSettingsCard} from '../ui/pwa.js';
import {PKEY,loadProgress,writeProgress,stats,emptyProgress,localDateKey,getProgressLoadStatus} from '../data/progress.js';
import {computeEvaluation,evaluateBadges} from '../data/evaluation.js';
import {IDB_VERSION,SESSION_KEY,exportAllStore,restoreAllStore} from '../data/store.js';
import {initSessions,getSessions,flushSessions,clearSessionMirror,resetSessionRuntimeConflicts} from './sessions.js';
import {dictTab,dictLoad,dictTopics,dictQuery,dictFilter,dictFilterToggle,dictPick,dictPage,dictReset,dictAddReview,dictState} from './dictionary.js';
import {roadmapLoad,roadmapTab,roadmapLevel,roadmapToggle,roadmapSelect,roadmapAns,foundSub,foundNav,foundAns,placementAns,placementSubmit,placementReset,grammarLoad,grammarTab,grammarCategory,grammarSelect,grammarQuery,grammarClear,grammarDone,grammarReset,grammarAns,grammarExAns,grammarExReset,grammarFocusLesson,listeningLoad,resetListeningRuntimeState,listeningPlay,listeningPause,listeningReplay,listeningTodo,listeningPart,listeningJump,listeningNav,listeningRate,listeningTab,listeningDir,listeningAns,listeningQi,listeningConfirm,listeningRetry,listeningNextQi,listeningStop,listeningSpeakTitle,listeningSpeakSegment,listeningSpeakQuestion,listeningSpeakChoice,listeningSpeakExplanation,readingLoad,readingTodo,readingPart,readingJump,readingNav,readingAns,readingQi,readingTab,readingConfirm,readingNextQi,readingSpeakTitle,readingSpeakDocument,readingSpeakPassage,readingSpeakQuestion,readingSpeakChoice,readingSpeakExplanation,speakingLoad,speakingPart,speakingNav,speakingSelect,speakingStart,speakingStop,speakingClear,writingLoad,writingDirty,writingSaveGuard,writingCategory,writingNav,writingSelect,writingInput,writingSave,writingRestore,writingClear,contentStats,contentAiPayload} from './content.js';
import {DATA_PATHS,dataSourceKind,manifest,letterList,loadJSON,grammarLessons,irregularVerbs,listeningLibrary,readingLibrary,practicePart5,getDataCacheInfo,verifyAllCachedSha1,getActiveListeningDatasetInfo,getActiveReadingDatasetInfo} from '../data/loader.js';
import {flashTopic,flashCefr,flashStart,flashFlip,flashNext,flashQuizHint,flashFillInput,flashFillSubmit,flashQuizAns,flashQuizContinue,flashQuizSkip,flashPause,flashResume,reviewStart,reviewStartWithFocus,reviewResume,reviewToggleFill,reviewFillInput,reviewFillSubmit,reviewQuizAns,reviewContinue,reviewSkip,reviewPlayAudio,reviewReveal,reviewNext,reviewDone,reviewPause,reviewStop,mockMode,mockReload,resetMockRuntimeState,mockStart,mockAns,mockGo,mockPrev,mockNext,mockMark,mockSubmit,mockBack,mockConfirm,mockReset,mockReviewHistory,mockPause,mockResume,mockToggleTimer,mockStopTimer,mockPlay,mockReplayContext,mockStop,mkDirty,mockAiPayload} from './learn.js';
import {withLoading,nextToken,isLatestToken,clearLoadingScope} from '../ui/loading.js';
import {migrateListeningReviewBank,markListeningMigrationPending,migrateReadingReviewBank,markReadingMigrationPending,getReviewBankConflicts} from './review-bank.js';

export const ctx={view:null,cur:'dashboard',progress:emptyProgress(),stats:null,p5:[]};
let booted=false;
const OB={name:prefs.learnerName&&prefs.learnerName!=='Người học'?prefs.learnerName:'',avatar:prefs.avatar||'fox',err:''};

function detectLegacyUser(progress, sessions){
  if(hasLegacyClientData())return true;
  const p=progress||{};
  if((p.savedAt||0)>0)return true;
  if(Object.keys(p.words||{}).length>0)return true;
  if(Object.keys(p.days||{}).length>0)return true;
  if(Object.keys(p.grammar||{}).length>0)return true;
  if(Object.keys(p.listeningDone||{}).length>0)return true;
  if(Object.keys(p.readingDone||{}).length>0)return true;
  if(Object.keys(p.roadmap||{}).length>0)return true;
  if(Object.keys(p.speakingDone||{}).length>0)return true;
  if((p.mockHistory||[]).length>0||!!p.placement)return true;
  if((p.totals?.wordsSeen||0)>0||(p.totals?.reviews||0)>0)return true;
  if(Object.keys(sessions||{}).length>0)return true;
  return false;
}

function syncOnboardingBackdrop(active){
  const root=document.documentElement;
  root.classList.toggle('onboarding-open',!!active);
  const bgNodes=['.sb','#col','.hdr','.app-footer','.bn'].map(s=>document.querySelector(s)).filter(Boolean);
  const hasModal=!!document.querySelector('dialog[open]');
  bgNodes.forEach(el=>{
    if(active||hasModal)el.setAttribute('inert','');
    else el.removeAttribute('inert');
  });
}

export function redraw(){
  if(!ctx.view||!routes[ctx.cur])return;
  const sp=ctx.view.querySelector('.scroll-pane')?.scrollTop||0;
  const pp=ctx.view.querySelector('.pane-sticky')?.scrollTop||0;
  const wy=window.scrollY;
  const ae=document.activeElement;
  let focusSel=null;
  if(ae&&ctx.view.contains(ae)){
    if(ae.id)focusSel='#'+CSS.escape(ae.id);
    else if(ae.dataset?.in)focusSel=`[data-in="${CSS.escape(ae.dataset.in)}"]`;
    else if(ae.dataset?.act){
      focusSel=`[data-act="${CSS.escape(ae.dataset.act)}"]`+(ae.dataset.arg!==undefined?`[data-arg="${CSS.escape(ae.dataset.arg)}"]`:'');
    }
  }
  ctx.view.classList.remove('enter');
  syncOnboardingBackdrop(ctx.cur==='welcome');
  setBuddyFocus(ctx.cur);
  ctx.view.innerHTML=routes[ctx.cur].render();
  const nsp=ctx.view.querySelector('.scroll-pane');if(nsp&&sp)nsp.scrollTop=sp;
  const npp=ctx.view.querySelector('.pane-sticky');if(npp&&pp)npp.scrollTop=pp;
  if(wy)window.scrollTo(0,wy);
  if(focusSel){const nf=ctx.view.querySelector(focusSel);nf?.focus?.({preventScroll:true})}
}
export function draw(fresh=false){if(!ctx.view||!routes[ctx.cur])return;redraw();if(fresh){ctx.view.classList.remove('enter');ctx.view.classList.add('pre');void ctx.view.offsetWidth;ctx.view.classList.add('enter');requestAnimationFrame(()=>requestAnimationFrame(()=>ctx.view?.classList.remove('pre')))}}
export function stopSpeak(){listeningStop()}
function renderBadgesHtml(){
 const ev=computeEvaluation(ctx.progress,getSessions());
 const bd=evaluateBadges(ctx.progress,getSessions(),ev);
 return `<div class="stack sm"><div class="row sp"><b>Huy hiệu chinh phục</b><span class="badge">${bd.unlocked} / ${bd.total}</span></div><div class="badge-grid">${bd.items.map(b=>b.earned?`<div class="ach-badge earned" title="${esc(b.hint)}"><span class="ach-ico">${b.icon}</span><b>${esc(b.title)}</b><small>${esc(b.hint)}</small></div>`:`<div class="ach-badge locked" title="Chưa mở khóa: ${esc(b.hint)}"><span class="ach-ico">🔒</span><b>Huy hiệu ẩn</b><small>${esc(b.hint)}</small></div>`).join('')}</div></div>`;
}
export function syncWho(){
 const b=document.getElementById('who');if(!b)return;
 b.innerHTML=`${avatarSvg(prefs.avatar,28)}<span>${esc(String(prefs.learnerName||'Người học').slice(0,10))}</span>`;
}
export async function openProfileModal(){
 const {modal}=await import('../ui/dialog.js');
 let name=prefs.learnerName||'Người học',av=prefs.avatar||'fox';
 const html=`<div class="stack">
  <label class="stack sm"><b>Tên người học</b><input id="dlg-pname" class="in" maxlength="24" value="${esc(name)}" placeholder="Nhập tên của bạn..."></label>
  <div class="stack sm"><b>Chọn ảnh đại diện</b><div class="avatar-grid">${AVATARS.map(a=>`<button type="button" class="avatar-opt" data-av="${a.id}" aria-pressed="${a.id===av}" title="${a.label}">${avatarSvg(a.id,42)}<span>${a.label}</span></button>`).join('')}</div></div>
  ${renderBadgesHtml()}</div>`;
 const prom=modal({title:'Hồ sơ người học',html,actions:[{t:'Hủy',v:'cancel'},{t:'Lưu & Chào Buddy',v:'ok',k:'p'}]});
 const dlg=document.querySelector('dialog.dlg[open]');
 if(dlg){
  dlg.querySelector('#dlg-pname')?.addEventListener('input',e=>{name=e.target.value});
  dlg.querySelectorAll('[data-av]').forEach(btn=>btn.addEventListener('click',()=>{
   av=btn.dataset.av;
   dlg.querySelectorAll('[data-av]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
  }));
 }
 const res=await prom;
 if(res==='ok'){
  prefs.learnerName=String(name||'').trim().slice(0,24)||'Người học';
  prefs.avatar=av;
  prefs.onboarded=true;
  save();syncWho();buddyGreetProfile(prefs.learnerName);redraw();
  toast({type:'success',title:'Đã lưu hồ sơ',msg:`Xin chào ${prefs.learnerName}!`});
 }
}
export function bind(view){ctx.view=view;
 view.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;const a=b.dataset.act,v=b.dataset.arg;
 const fn=actions[a];if(fn)fn(v,b);
 });
 view.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset?.in==='dict')dictQuery(t.value);
  if(t.dataset?.in==='gq')grammarQuery(t.value);
  if(t.dataset?.in==='wr')writingInput(t.value);
  if(t.dataset?.in==='ffill')flashFillInput(t.value);
  if(t.dataset?.in==='rfill')reviewFillInput(t.value);
  if(t.dataset?.in==='pname')prefs.learnerName=String(t.value||'').slice(0,24);
  if(t.dataset?.in==='obname'){OB.name=String(t.value||'');if(OB.err){OB.err='';const errEl=ctx.view?.querySelector('#ob-err');if(errEl)errEl.hidden=true}}
 });
 view.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const t=e.target;
  if(t?.dataset?.in==='ffill'){e.preventDefault();flashFillSubmit()}
  if(t?.dataset?.in==='rfill'){e.preventDefault();reviewFillSubmit()}
 });
 view.addEventListener('change',e=>{const t=e.target;if(t.id==='imp'&&t.files?.[0])importBackup(t.files[0]);if(t.dataset?.ch==='ljump')listeningJump(t.value);if(t.dataset?.ch==='rdjump')readingJump(t.value);if(t.dataset?.ch==='dtopic')dictFilter('topic',t.value);if(t.dataset?.ch==='spsel')speakingSelect(t.value);if(t.dataset?.ch==='wsel')writingSelect(t.value)});
 view.addEventListener('toggle',e=>{if(e.target.matches?.('.filter-box'))dictFilterToggle(e.target.open)},true);
}
const dayLabels=['CN','T2','T3','T4','T5','T6','T7'];
function calcStreak(days){
  let s=0;const d=new Date();
  for(let i=0;i<365;i++){
    const x=new Date(d);x.setDate(d.getDate()-i);
    if((days[localDateKey(x)]||0)>0)s++;else if(i>0)break;
  }
  return s;
}

function onboarding(){
  return `<div class="onboard-overlay" role="dialog" aria-modal="true" aria-label="Chào mừng đến với TOEIC Dictionary">
  <div class="onboard-wrap">
    <section class="card onboard-card stack">
      <div class="onboard-hero">
        <div class="onboard-logos">
          <img src="./assets/icons/icon.svg" alt="TOEIC Dictionary" width="54" height="54" style="border-radius:14px">
          <span class="onboard-buddy" aria-hidden="true">${mascot(58,'excited')}</span>
        </div>
        <div class="page-h" style="margin-bottom:0">
          <div>
            <h1>Chào mừng đến với TOEIC Dictionary</h1>
            <p class="mut">Từ điển A–Z, Flashcards, Ôn tập ngắt quãng, Nghe Parts 1–4, Đọc Parts 6–7, 154 bài Ngữ pháp và Thi thử — lưu tiến độ ngay trên thiết bị.</p>
          </div>
        </div>
      </div>
      <div class="stack sm">
        <label class="stack sm" for="ob-name">
          <b>Tên hiển thị <span class="mut sm" style="font-weight:500">(tùy chọn)</span></b>
          <input id="ob-name" class="in" data-in="obname" maxlength="24" value="${esc(OB.name)}" placeholder="Ví dụ: Minh Hoàng (1–24 ký tự)">
        </label>
        <small class="mut">Để trống sẽ dùng tên “Người học”.</small>
        <p id="ob-err" class="sm" style="color:var(--err)" ${OB.err?'':'hidden'}>${esc(OB.err)}</p>
      </div>
      <div class="stack sm">
        <b>Chọn ảnh đại diện</b>
        <div class="avatar-grid">${AVATARS.map(a=>`<button type="button" class="avatar-opt" data-act="obavatar" data-arg="${a.id}" aria-pressed="${a.id===OB.avatar}" title="${a.label}">${avatarSvg(a.id,42)}<span>${a.label}</span></button>`).join('')}</div>
      </div>
      <div class="row sp" style="padding-top:4px">
        <span class="sm mut">Lưu cục bộ trên thiết bị, không cần tài khoản.</span>
        <button type="button" class="btn p" data-act="obstart">Bắt đầu học →</button>
      </div>
    </section>
  </div>
  </div>`;
}

function dashboard(){
 const s=ctx.stats||stats(ctx.progress),cs=contentStats(),d=new Date(),week=[];
 for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);const k=localDateKey(x);week.push({key:k,label:dayLabels[x.getDay()],mins:Number(ctx.progress.days[k])||0,today:i===0})}
 const weekTotal=week.reduce((a,b)=>a+b.mins,0);
 const max=Math.max(1,...week.map(x=>x.mins)),total=Object.values(ctx.progress.days).reduce((a,b)=>a+(Number(b)||0),0);
 const streak=calcStreak(ctx.progress.days||{});
 const lastMock=ctx.progress.mockHistory?.[0];
 const goalMins=20,todayMins=Number(s.todayMinutes)||0,goalPctExact=Math.round(todayMins/goalMins*100),pct=Math.min(1,todayMins/goalMins),dashOff=(301.6*(1-pct)).toFixed(1);
 const coreLinks=[['dictionary','Từ điển','book2','Tra cứu & lọc từ'],['flashcards','Flashcards','cards','Phiên 10 từ'],['review','Ôn tập','rep',`${s.due} từ đến hạn`]];
 const skillLinks=[['grammar','Ngữ pháp','gram'],['listening','Nghe','lis'],['reading','Đọc','read'],['roadmap','Lộ trình','route'],['mocktest','Thi thử','test']];
 const ev=computeEvaluation(ctx.progress,getSessions()),bd=evaluateBadges(ctx.progress,getSessions(),ev);
 return `<div class="page-h"><div><h1>Tổng quan học tập</h1><p class="mut">Tiến độ lưu trực tiếp trên thiết bị.</p></div></div>
 <div class="grid dash">
 <section class="card dark a7 stack"><h3>Tiến độ từ vựng</h3><div class="row sp"><div class="num-pair"><span class="big num">${s.total}</span><span class="mut">mục từ đã học</span></div><span class="sm mut num">${s.mastered} từ thành thạo</span></div><div class="row sp sm"><span>Đã ghi nhận học</span><b class="num">${s.learned}</b></div><div class="row sp sm"><span>Tổng lượt ôn · Chuỗi học</span><b class="num">${s.totals?.reviews||0} · ${streak} ngày</b></div></section>
 <section class="card a5 stack"><h3>Mục tiêu hôm nay</h3><div class="dash-goal"><div class="ring" role="img" aria-label="Mục tiêu ${todayMins} trên ${goalMins} phút (${goalPctExact}%)"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="48" fill="none" stroke="#e6ecf8" stroke-width="8"/><circle cx="56" cy="56" r="48" fill="none" stroke="var(--blue)" stroke-width="8" stroke-linecap="round" stroke-dasharray="301.6" stroke-dashoffset="${dashOff}"/></svg><div class="ring-val"><b class="num">${todayMins}</b><div class="sm mut num">/ ${goalMins} phút</div>${goalPctExact>=100?`<div class="ring-pct num">${goalPctExact}%</div>`:''}</div></div><div class="stack sm"><b class="num">${s.due} từ đến hạn</b><span class="sm mut">Theo lịch ôn tập đã lưu.</span><a class="btn p" href="#/review">Mở ôn tập</a></div></div></section>
 <section class="card a7 stack sm"><div class="row sp"><h3>Hoạt động 7 ngày</h3><span class="sm mut num">${total} phút tích lũy</span></div><div class="week${weekTotal===0?' is-empty':''}" role="img" aria-label="Hoạt động 7 ngày qua: ${weekTotal} phút">${week.map(x=>`<div class="${x.today?'today':''}"${x.today?' aria-current="date"':''}><span class="num">${x.mins||''}</span><i style="--v:${x.mins>0?Math.max(4,x.mins/max*100):0}%"></i><span>${x.label}</span></div>`).join('')}</div>${weekTotal===0?'<p class="week-empty sm mut">Chưa có phút học trong 7 ngày qua.</p>':''}</section>
 <section class="card a5 stack sm"><h3>Tiến độ học tập</h3><div class="kv-row"><span>Ngữ pháp</span><b class="num">${cs.grammarDone} bài</b></div><div class="kv-row"><span>Nghe</span><b class="num">${cs.listeningDone} bài</b></div><div class="kv-row"><span>Đọc</span><b class="num">${cs.readingDone} bài</b></div><div class="kv-row"><span>Lộ trình</span><b class="num">${cs.roadmapDone} bài</b></div>${lastMock?`<div class="kv-row"><span>Thi thử gần nhất</span><b class="num">${lastMock.good}/${lastMock.total}</b></div>`:''}</section>
 <section class="card a12 stack">
  <div class="eval-head">
    <div class="grow"><h3>Đánh giá năng lực (L · R · W · S)</h3><p class="sm mut">Tách bài có chấm điểm (L/R) và tự luyện (W/S). Điểm quy đổi chỉ mang tính tham khảo.</p></div>
    <div class="eval-badges"><span class="badge ${ev.enoughForRef?'badge-ok':''}">CEFR tham khảo: ${esc(ev.cefr)}</span><span class="badge num">${ev.enoughForRef?`TOEIC ~${ev.toeic.total}/990 (L ${ev.toeic.l} · R ${ev.toeic.r})`:'TOEIC tham khảo: Chưa đủ dữ liệu'}</span></div>
  </div>
  <div class="eval-groups">
    <div class="eval-group" data-eval-group="graded">
      <div class="eval-group-hd">
        <b>Bài có chấm điểm (L · R)</b>
        <span class="sm mut">Cần tối thiểu 2 bài mỗi kỹ năng</span>
      </div>
      <div class="eval-grid-2">
        <div class="skill-row">
          <div class="stack sm">
            <div class="row sp sm"><b>L · Nghe hiểu</b><b class="num">${ev.skills.L!==null?ev.skills.L+'%':'—'}</b></div>
            <div><span class="${ev.status.L.badgeCls}">${esc(ev.status.L.label)}</span></div>
            ${bar(ev.skills.L,'Nghe hiểu',{emptyLabel:'Chưa đủ dữ liệu'})}
          </div>
          <small class="mut num">${ev.details.L.count?`${ev.details.L.count} bài nghe · ${ev.details.L.correct} đúng · ${ev.details.L.wrong} sai (${ev.details.L.accuracyPct??0}%)`:'Chưa làm bài nghe · cần ≥2 bài'}</small>
        </div>
        <div class="skill-row">
          <div class="stack sm">
            <div class="row sp sm"><b>R · Đọc hiểu</b><b class="num">${ev.skills.R!==null?ev.skills.R+'%':'—'}</b></div>
            <div><span class="${ev.status.R.badgeCls}">${esc(ev.status.R.label)}</span></div>
            ${bar(ev.skills.R,'Đọc hiểu',{emptyLabel:'Chưa đủ dữ liệu'})}
          </div>
          <small class="mut num">${ev.details.R.count?`${ev.details.R.count} bài đọc · ${ev.details.R.correct} đúng · ${ev.details.R.wrong} sai (${ev.details.R.accuracyPct??0}%)`:'Chưa làm bài đọc · cần ≥2 bài'} · Bổ trợ: ${ev.details.R.grammarCount} ngữ pháp, ${ev.details.R.mockCount} thi thử</small>
        </div>
      </div>
    </div>
    <div class="eval-group ungraded" data-eval-group="practice">
      <div class="eval-group-hd">
        <b>Bài tự luyện (W · S)</b>
        <span class="badge">Không chấm điểm tự động</span>
      </div>
      <div class="eval-grid-2">
        <div class="skill-row">
          <div class="stack sm">
            <div class="row sp sm"><b>W · Viết</b><b class="num">${ev.skills.W} bài</b></div>
            <div><span class="${ev.status.W.badgeCls}">${esc(ev.status.W.label)}</span></div>
          </div>
          <small class="mut">Lưu nháp trên thiết bị · không quy đổi điểm.</small>
        </div>
        <div class="skill-row">
          <div class="stack sm">
            <div class="row sp sm"><b>S · Nói</b><b class="num">${ev.skills.S} bản ghi</b></div>
            <div><span class="${ev.status.S.badgeCls}">${esc(ev.status.S.label)}</span></div>
          </div>
          <small class="mut">Tự ghi âm nghe lại · không quy đổi điểm.</small>
        </div>
      </div>
    </div>
  </div>
  <div class="row sp sm"><span class="mut num">Huy hiệu: <b>${bd.unlocked}/${bd.total}</b></span><a class="btn sm" href="#/settings">Xem huy hiệu →</a></div>
 </section>
 <section class="a12 stack"><div class="row sp"><h3>Bắt đầu học</h3><span class="sm mut">Học hằng ngày &amp; Kỹ năng</span></div>
   <div class="g3">${coreLinks.map(x=>`<a class="card link" href="#/${x[0]}"><span class="ico">${icon(x[2],20,'currentColor')}</span><span class="grow"><b>${x[1]}</b><small class="mut sm" style="display:block;font-weight:400">${x[3]}</small></span></a>`).join('')}</div>
   <div class="g5">${skillLinks.map(x=>`<a class="card link" href="#/${x[0]}"><span class="ico">${icon(x[2],18,'currentColor')}</span><b>${x[1]}</b></a>`).join('')}</div>
 </section>
 </div>`;
}
reg('welcome',{title:'Chào mừng',render:onboarding});
reg('dashboard',{title:'Tổng quan học tập',render:dashboard});
reg('buddy',{title:'Robot Buddy',render:()=>`<div class="page-h"><div><h1>Robot Buddy</h1><p class="mut">Bạn đồng hành theo dõi tiến độ thật và giải thích ngữ cảnh trên thiết bị.</p></div></div><div class="stack"><section class="card stack"><p>Robot Buddy nhắc học, giải thích bài đang mở từ dữ liệu thật và tổng hợp báo cáo học tập cá nhân.</p><div class="row"><button class="btn p" data-act="openbuddy">Mở Robot Buddy</button><button class="btn" data-act="ai" data-arg="general">✨ Mở Google AI</button></div></section>${renderBuddyReportCard(ctx.progress,ctx.stats,getSessions())}${renderBuddySpecsAccordion()}</div>`});
reg('settings',{title:'Cài đặt',render:()=>`<div class="page-h"><div><h1>Cài đặt</h1><p class="mut">Hồ sơ, ứng dụng và tùy chọn hiển thị trên thiết bị.</p></div></div><div class="grid g2"><section class="card stack"><h3>Hồ sơ người học</h3><label class="stack sm" for="pf-name"><b>Tên hiển thị</b><input id="pf-name" class="in" data-in="pname" maxlength="24" value="${esc(prefs.learnerName||'Người học')}" placeholder="Nhập tên của bạn..."></label><div class="stack sm"><b>Ảnh đại diện</b><div class="avatar-grid">${AVATARS.map(a=>`<button type="button" class="avatar-opt" data-act="pavatar" data-arg="${a.id}" aria-pressed="${(prefs.avatar||'fox')===a.id}" title="${a.label}">${avatarSvg(a.id,40)}<span>${a.label}</span></button>`).join('')}</div></div><div class="row"><button class="btn p" data-act="psave">Lưu hồ sơ</button><button class="btn" data-act="reopenOb">Xem giới thiệu</button></div>${renderBadgesHtml()}</section><div class="stack">${renderPwaSettingsCard()}<section class="card stack"><h3>Hiển thị</h3><button class="btn" data-act="toggle" data-arg="buddy">Robot Buddy: ${prefs.buddy?'Bật':'Tắt'}</button><button class="btn" data-act="toggle" data-arg="anim">Hiệu ứng: ${prefs.anim?'Bật':'Tắt'}</button><button class="btn" data-act="toggle" data-arg="remind">Nhắc học: ${prefs.remind?'Bật':'Tắt'}</button></section><section class="card stack"><h3>Dữ liệu cá nhân</h3><p class="mut sm">Cài đặt và tiến độ lưu cục bộ trong trình duyệt (IndexedDB).</p><button class="btn" data-act="resetPrefs">Khôi phục cài đặt mặc định</button></section></div></div>`});
const EMPTY_SRC=()=>({status:'idle',count:null,active:null,total:null,valid:null,invalid:0,inv:null,err:''});
const DATA_STATS={
  vocab:EMPTY_SRC(),
  grammar:EMPTY_SRC(),
  verbs:EMPTY_SRC(),
  listening:EMPTY_SRC(),
  reading:EMPTY_SRC(),
  part5:EMPTY_SRC(),
  shards:{status:'idle',okShards:0,errShards:0,failedLetters:[],actualWords:0,validRecords:0,invalidRecords:0,err:''},
  cacheInfo:null,
  sha1:{status:'idle',total:0,ok:0,failed:0,skipped:0,err:''},
  lastCheckedAt:0
};
let cacheInfoProm=null;
async function refreshCacheInfo(){
  if(cacheInfoProm)return cacheInfoProm;
  cacheInfoProm=getDataCacheInfo().then(info=>{DATA_STATS.cacheInfo=info}).catch(()=>{}).finally(()=>{cacheInfoProm=null;if(ctx.cur==='data')redraw()});
  return cacheInfoProm;
}
async function runSha1Diagnostic(){
  DATA_STATS.sha1={status:'loading',total:0,ok:0,failed:0,skipped:0,err:''};
  redraw();
  try{
    const res=await verifyAllCachedSha1();
    if(!res.supported)DATA_STATS.sha1={status:'error',total:0,ok:0,failed:0,skipped:0,err:'Trình duyệt không hỗ trợ CacheStorage hoặc Web Crypto SHA-1.'};
    else DATA_STATS.sha1={status:res.failed>0?'partial':'loaded',total:res.total,ok:res.ok,failed:res.failed,skipped:res.skipped,err:''};
  }catch(e){
    DATA_STATS.sha1={status:'error',total:0,ok:0,failed:0,skipped:0,err:String(e?.message||e)};
  }
  await refreshCacheInfo();
  if(ctx.cur==='data')redraw();
}
function countValid(arr, pred){
  let valid=0,invalid=0;
  for(const x of arr){if(pred(x))valid++;else invalid++}
  return {valid,invalid};
}
const DATA_SOURCES=[
  {key:'vocab',path:DATA_PATHS.manifest,fetch:f=>manifest(f),extract:m=>{const v=Number(m?.totalWords);return Number.isFinite(v)&&v>0?{count:v}:null}},
  {key:'grammar',path:DATA_PATHS.grammar,fetch:f=>grammarLessons(f),extract:g=>{if(!Array.isArray(g))return null;const vi=countValid(g,x=>!!(x?.id&&x?.title));return {count:g.length,...vi}}},
  {key:'verbs',path:DATA_PATHS.verbs,fetch:f=>irregularVerbs(f),extract:v=>{if(!Array.isArray(v))return null;const vi=countValid(v,x=>!!(x?.base||x?.v1));return {count:v.length,...vi}}},
  {key:'listening',path:DATA_PATHS.listening,resolvePath:()=>getActiveListeningDatasetInfo().path||DATA_PATHS.listening,fetch:f=>listeningLibrary(f),extract:l=>{if(!Array.isArray(l))return null;const vi=countValid(l,x=>!!(x?.id&&Array.isArray(x?.segments)&&Array.isArray(x?.questions)));const inv=summarizeListeningInventory(l);return {total:inv.total,active:inv.releaseEligible,inv,...vi}}},
  {key:'reading',path:DATA_PATHS.reading,resolvePath:()=>getActiveReadingDatasetInfo().path||DATA_PATHS.reading,fetch:f=>readingLibrary(f),extract:r=>{if(!Array.isArray(r))return null;const vi=countValid(r,x=>!!(x?.id&&Array.isArray(x?.questions)));return {total:r.length,active:r.filter(x=>x?.editorialStatus!=='archived-reading-part5'&&x?.editorialStatus!=='reserve-pending-independent-review').length,...vi}}},
  {key:'part5',path:DATA_PATHS.part5,fetch:f=>practicePart5(f),extract:p=>{if(!Array.isArray(p))return null;const vi=countValid(p,x=>!!(x?.id&&Array.isArray(x?.choices)&&Number.isInteger(x?.answerIndex)));return {total:p.length,active:p.filter(q=>q?.editorialStatus!=='archived-duplicate').length,...vi}}}
];
async function dataLoad(keys, opts={}){
  const fresh=!!opts.fresh;
  const targets=DATA_SOURCES.filter(s=>keys.includes(s.key));
  await Promise.allSettled(targets.map(async src=>{
    try{
      const payload=await src.fetch(fresh);
      const parsed=src.extract(payload);
      if(!parsed){
        DATA_STATS[src.key]={status:'unknown',count:null,active:null,total:null,valid:null,invalid:0,inv:null,err:'Cấu trúc dữ liệu chưa xác định'};
        return;
      }
      const kind=dataSourceKind(typeof src.resolvePath==='function'?src.resolvePath():src.path);
      const st=kind==='cache'?'cache':(kind==='network_uncached'?'uncached':(kind==='memory_only'?'memory_only':'loaded'));
      DATA_STATS[src.key]={status:st,count:parsed.count??null,active:parsed.active??null,total:parsed.total??null,valid:parsed.valid??null,invalid:parsed.invalid??0,inv:parsed.inv??null,err:''};
    }catch(e){
      const msg=String(e?.message||e||'Không tải được dữ liệu');
      const isSchema=/Cấu trúc dữ liệu không hợp lệ/.test(msg);
      DATA_STATS[src.key]={status:isSchema?'unknown':'error',count:null,active:null,total:null,valid:null,invalid:0,inv:null,err:isSchema?'Cấu trúc dữ liệu chưa xác định':msg};
    }
  }));
  DATA_STATS.lastCheckedAt=Date.now();
  await refreshCacheInfo();
}
let shardScanProm=null;
async function verifyVocabShards(){
  if(shardScanProm)return shardScanProm;
  DATA_STATS.shards={...DATA_STATS.shards,status:'loading',err:''};
  redraw();
  shardScanProm=(async()=>{
    try{
      const m=await manifest(true);
      const letters=letterList(m);
      const expected=(letters&&letters.length)?letters:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      let okShards=0,errShards=0,actualWords=0,validRecords=0,invalidRecords=0;
      const failedLetters=[];
      await Promise.all(expected.map(async L=>{
        try{
          const payload=await loadJSON(`data/vocabulary/${L}.json`,false,true);
          const words=Array.isArray(payload?.words)?payload.words:null;
          if(!words)throw new Error('Thiếu mảng words');
          okShards++;
          actualWords+=words.length;
          for(const w of words){
            if(w&&typeof w==='object'&&w.id&&w.word&&Array.isArray(w.senses)&&w.senses.length>0)validRecords++;
            else invalidRecords++;
          }
        }catch{
          errShards++;
          failedLetters.push(L);
        }
      }));
      DATA_STATS.shards={status:errShards===0?'loaded':'partial',okShards,errShards,failedLetters,actualWords,validRecords,invalidRecords,err:''};
    }catch(e){
      DATA_STATS.shards={status:'error',okShards:0,errShards:0,failedLetters:[],actualWords:0,validRecords:0,invalidRecords:0,err:String(e?.message||e||'Không kiểm tra được shard')};
    }
  })().finally(()=>{shardScanProm=null;refreshCacheInfo();if(ctx.cur==='data')redraw()});
  return shardScanProm;
}
let dataLoadProm=null;
function triggerDataLoad(opts={}){
  if(dataLoadProm)return dataLoadProm;
  const keys=DATA_SOURCES.map(s=>s.key);
  const needs=opts.all?keys:keys.filter(k=>{
    const st=DATA_STATS[k].status;
    return opts.retry?(st==='error'||st==='unknown'||st==='idle'):st==='idle';
  });
  if(!needs.length)return null;
  needs.forEach(k=>{DATA_STATS[k]={...DATA_STATS[k],status:'loading',err:''}});
  dataLoadProm=dataLoad(needs,opts).finally(()=>{dataLoadProm=null;if(ctx.cur==='data')redraw()});
  return dataLoadProm;
}
function renderStatRow(label, st, fmtVal){
  let valHtml='',bdg='';
  if(st.status==='idle'||st.status==='loading'){
    valHtml='<span class="mut sm">Đang kiểm tra…</span>';
    bdg='<span class="badge">Đang tải</span>';
  }else if(st.status==='loaded'){
    valHtml=`<b>${fmtVal(st)}</b>${st.invalid?` <small class="mut sm">(${st.valid} hợp lệ · ${st.invalid} lỗi cấu trúc)</small>`:''}`;
    bdg='<span class="badge badge-ok">Đã tải</span>';
  }else if(st.status==='cache'){
    valHtml=`<b>${fmtVal(st)}</b>`;
    bdg='<span class="badge badge-warn">Từ bộ nhớ đệm</span>';
  }else if(st.status==='uncached'){
    valHtml=`<b>${fmtVal(st)}</b><small class="mut sm" style="display:block">Chưa lưu bền vững vào CacheStorage — chỉ dùng trong phiên hiện tại (RAM).</small>`;
    bdg='<span class="badge badge-warn">Chưa lưu đệm</span>';
  }else if(st.status==='memory_only'){
    valHtml=`<b>${fmtVal(st)}</b><small class="mut sm" style="display:block">Chỉ còn trong RAM của phiên này; không có bản sao bền vững ngoại tuyến.</small>`;
    bdg='<span class="badge badge-warn">Chỉ trong RAM</span>';
  }else if(st.status==='error'){
    valHtml=`<span class="sm" style="color:var(--err)">Không tải được</span>${st.err?`<small class="mut sm" style="display:block">${esc(st.err)}</small>`:''}`;
    bdg='<span class="badge badge-err">Lỗi</span>';
  }else{
    valHtml='<span class="mut sm">Chưa xác định</span>';
    bdg='<span class="badge">Chưa xác định</span>';
  }
  return `<div class="row sp" data-stat-src="${esc(label)}" data-stat-status="${esc(st.status)}" style="align-items:flex-start"><div class="grow wrap"><span>${esc(label)}</span><div style="margin-top:2px">${valHtml}</div></div>${bdg}</div>`;
}
reg('data',{title:'Quản lý dữ liệu',render:()=>{
  const n=v=>Number(v).toLocaleString('vi-VN');
  const hasIdle=DATA_SOURCES.some(s=>DATA_STATS[s.key].status==='idle');
  if(hasIdle)triggerDataLoad();
  else if(!DATA_STATS.cacheInfo)refreshCacheInfo();
  const offline=typeof navigator!=='undefined'&&navigator.onLine===false;
  const statuses=DATA_SOURCES.map(s=>DATA_STATS[s.key].status);
  const isLoading=!!dataLoadProm||statuses.some(st=>st==='loading');
  const hasError=statuses.some(st=>st==='error'||st==='unknown');
  const hasCache=statuses.some(st=>st==='cache');
  const hasUncached=statuses.some(st=>st==='uncached'||st==='memory_only');
  const ci=DATA_STATS.cacheInfo;
  const sh=DATA_STATS.shards;
  const sha1=DATA_STATS.sha1;
  const vocabNote=sh.status==='loaded'||sh.status==='partial'
    ?` (theo manifest; thực tế ${n(sh.actualWords)} từ / ${sh.okShards}/26 shard)`
    :' (theo manifest · chưa quét 26 shard)';
  const quotaAlert=(ci?.lastQuotaError||ci?.uncachedPaths?.length||hasUncached)
    ?`<div class="card warn sm" data-cache-quota-alert="1"><b>Cảnh báo lưu đệm ngoại tuyến</b> · ${esc(ci?.lastQuotaError||'Một số tệp vừa tải chưa được lưu bền vững vào CacheStorage và chỉ dùng tạm trong RAM.')}${ci?.uncachedPaths?.length?` (${ci.uncachedPaths.length} mục chưa lưu đệm)`:''}</div>`
    :'';
  const cacheSummary=ci
    ?`<div class="card tint sm stack" style="gap:4px" data-cache-info="1"><b>Bộ nhớ đệm dữ liệu (${esc(ci.cacheName)})</b><span>Trạng thái CacheStorage: <b>${ci.supported?'Khả dụng':'Không khả dụng'}</b> · Tệp JSON đã lưu: <b>${n(ci.count)}</b>${ci.uncachedPaths?.length?` · Chưa lưu bền vững: <b>${n(ci.uncachedPaths.length)}</b>`:''}</span><span class="mut">Chế độ SHA-1: xác minh theo byte khi người dùng yêu cầu (on-demand diagnostic), không tự động quét lại toàn bộ 26 shard ở mỗi lần đọc.</span></div>`
    :'';
  const sha1Panel=sha1.status==='idle'?'':sha1.status==='loading'
    ?`<p class="sm mut">Đang kiểm tra toàn vẹn SHA-1 các tệp JSON trong CacheStorage…</p>`
    :sha1.status==='error'
      ?`<p class="sm" style="color:var(--err)">Lỗi kiểm tra SHA-1: ${esc(sha1.err)}</p>`
      :`<div class="card ${sha1.failed?'warn':'tint'} sm">SHA-1 CacheStorage: hợp lệ <b>${sha1.ok}/${sha1.total}</b> · lỗi <b>${sha1.failed}</b>${sha1.skipped?` · bỏ qua (thiếu hash gốc) <b>${sha1.skipped}</b>`:''}</div>`;
  const statusBanner=offline
    ?`<div class="card warn sm"><b>Đang ngoại tuyến</b> · ${hasCache?'Các nguồn đã tải trước đang hiển thị từ bộ nhớ đệm trên thiết bị; nguồn chưa tải trước không khả dụng khi mất mạng.':'Thiết bị đang ngoại tuyến; chỉ các dữ liệu đã tải trước mới khả dụng.'}</div>`
    :(hasError?`<div class="card warn sm"><b>Một số nguồn dữ liệu chưa tải được</b> · Các nguồn tải thành công vẫn hiển thị số liệu thực tế. Nhấn Thử lại để nạp lại phần bị lỗi.</div>`:'');
  const shardPanel=sh.status==='idle'
    ?`<p class="sm mut">Chỉ số “Từ vựng (chính)” ở trên đọc từ <code>manifest.json</code>. Nhấn <b>Kiểm tra 26 shard A–Z</b> để xác minh trực tiếp từng tệp từ vựng và phát hiện bản ghi lỗi.</p>`
    :sh.status==='loading'
      ?`<p class="sm mut">Đang quét trực tiếp 26 shard từ vựng A–Z…</p>`
      :sh.status==='error'
        ?`<p class="sm" style="color:var(--err)">Lỗi quét shard: ${esc(sh.err)}</p>`
        :`<div class="card tint sm stack" style="gap:4px"><b>Kết quả quét 26 shard A–Z:</b><span>Shard tải thành công: <b>${sh.okShards}/26</b> · Shard lỗi: <b>${sh.errShards}</b>${sh.failedLetters.length?` (${esc(sh.failedLetters.join(', '))})`:''}</span><span>Thực tế đọc được: <b>${n(sh.actualWords)}</b> từ · Hợp lệ: <b>${n(sh.validRecords)}</b> · Không hợp lệ: <b>${n(sh.invalidRecords)}</b></span></div>`;
  const conflictList=Object.values(getReviewBankConflicts()||{});
  const conflictPanel=conflictList.length
    ?`<div class="card warn sm stack" style="gap:4px" data-srs-conflicts="${conflictList.length}"><b>Chẩn đoán xung đột khóa SRS Listening / Reading (${n(conflictList.length)})</b><span class="mut">Các bản ghi xung đột được giữ nguyên không gộp bộ đếm và không xóa tự động để tránh mất hoặc cộng trùng lịch sử học.</span><ul class="list" style="margin:4px 0 0;gap:4px">${conflictList.slice(0,5).map(c=>`<li><code style="font-size:0.75rem">${esc(c.oldKey||'')}</code> → <code style="font-size:0.75rem">${esc(c.newKey||'')}</code> · <span class="mut">${esc(c.reason||'conflict')}</span></li>`).join('')}${conflictList.length>5?`<li class="mut">… và ${n(conflictList.length-5)} mục khác.</li>`:''}</ul></div>`
    :'';
  return `<div class="page-h"><div><h1>Quản lý dữ liệu</h1><p class="mut">Sao lưu và khôi phục tiến độ học trên thiết bị.</p></div></div><div class="grid g2"><section class="card stack"><h3>Sao lưu</h3><p class="mut sm">Bao gồm cài đặt, tiến độ từ vựng, lịch sử thi và các phiên học trong IndexedDB.</p><button class="btn p" data-act="export">Xuất bản sao lưu JSON</button><label class="btn">Khôi phục từ tệp<input id="imp" type="file" accept=".json,application/json" hidden></label></section><section class="card stack"><h3>Trạng thái kho dữ liệu &amp; Ngoại tuyến</h3>${statusBanner}${quotaAlert}${conflictPanel}${cacheSummary}${renderStatRow('Từ vựng (chính)',DATA_STATS.vocab,s=>`${n(s.count)} mục từ${vocabNote}`)}${renderStatRow('Ngữ pháp',DATA_STATS.grammar,s=>`${n(s.count)} bài`)}${renderStatRow('Động từ bất quy tắc',DATA_STATS.verbs,s=>`${n(s.count)} từ`)}${renderStatRow('Bài nghe',DATA_STATS.listening,s=>{const iv=s.inv||{total:s.total,releaseEligible:s.active||0,reserve:0,missing:0,quarantined:0,other:0};const parts=[`${n(iv.releaseEligible)} đạt chuẩn phát hành`,`${n(iv.reserve)} chờ duyệt độc lập (reserve)`,`${n(iv.missing)} chưa phân loại (missing)`];if(iv.quarantined>0)parts.push(`${n(iv.quarantined)} đã cách ly (quarantined)`);if(iv.other>0)parts.push(`${n(iv.other)} trạng thái khác`);return `${n(iv.total)} tổng (${parts.join(' · ')})`})}${renderStatRow('Bài đọc',DATA_STATS.reading,s=>`${n(s.active)} hoạt động / ${n(s.total)} tổng`)}${renderStatRow('Câu hỏi Part 5',DATA_STATS.part5,s=>`${n(s.active)} hoạt động / ${n(s.total)} tổng`)}${shardPanel}${sha1Panel}<div class="row">${hasError?`<button class="btn p" data-act="dataretry" ${isLoading?'disabled':''}>Thử lại mục lỗi</button>`:''}<button class="btn" data-act="datarefresh" ${isLoading?'disabled':''}>Kiểm tra lại dữ liệu</button><button class="btn" data-act="datashards" ${sh.status==='loading'?'disabled':''}>Kiểm tra 26 shard A–Z</button><button class="btn" data-act="datasha1" ${sha1.status==='loading'?'disabled':''}>Kiểm tra SHA-1 cache</button></div><p class="sm mut">App Shell và tiến độ trong IndexedDB chạy ngoại tuyến ngay. Chỉ các tệp dữ liệu bài học JSON đã được tải và lưu vào bộ nhớ đệm (CacheStorage) mới dùng được ngoại tuyến sau khi đóng/mở lại ứng dụng (tùy hạn mức bộ nhớ trình duyệt). Nguồn chưa từng tải khi có mạng sẽ yêu cầu kết nối mạng lần đầu.</p></section></div>`;
}});
const actions={
 dtab(v){dictTab(v)},async dletter(v,b){await dictFilter('letter',v,b)},dtopic(v){dictFilter('topic',v)},dpos(v){dictFilter('pos',v)},dcefr(v){dictFilter('cefr',v)},dpage(v){dictPage(v)},async dclr(v,b){await dictReset(b)},pick(v){dictPick(v)},async addrev(v,b){await dictAddReview(v,b)},speak(v){import('./shared.js').then(m=>m.speakWord(v))},
 ftopic(v){flashTopic(v)},fcefr(v){flashCefr(v)},async fstart(v,b){await flashStart(b)},flip(){flashFlip()},async fnext(v,b){await flashNext(b);await persistProgress()},fqhint(){flashQuizHint()},fquizans(v){flashQuizAns(v)},ffillsub(){flashFillSubmit()},async fqcont(v,b){await flashQuizContinue(b)},fqskip(){flashQuizSkip()},fpause(){flashPause()},fresume(){flashResume()},
 async rstart(v,b){await reviewStart(v,b)},rresume(){reviewResume()},async rtoggle_fill(v,b){await reviewToggleFill(b)},rquizans(v){reviewQuizAns(v)},rfillsub(){reviewFillSubmit()},async rcont(v,b){await reviewContinue(b)},rskip(){reviewSkip()},rplay(){reviewPlayAudio()},rrev(){reviewReveal()},async rnext(v,b){await withLoading({key:'review:next',block:false,targetEl:b,fn:async()=>{const ok=await reviewNext(v);if(ok)await persistProgress()}})},rdone(){reviewDone()},rpause(){reviewPause()},
 async mmode(v,b){await mockMode(v,b)},async mreload(v,b){await mockReload(b)},mstart(){mockStart()},ans(v){mockAns(v)},goq(v){mockGo(v)},mprev(){mockPrev()},mnext(){mockNext()},mmark(){mockMark()},msubmit(){mockSubmit()},mback(){mockBack()},async mconfirm(v,b){await mockConfirm(b)},mreset(){mockReset()},async mhist(v,b){await mockReviewHistory(v,b)},mpause(){mockPause()},mresume(){mockResume()},mtimer(){mockToggleTimer()},mplay(){mockPlay()},mreplayctx(){mockReplayContext()},mstop(){mockStop()},
 rdtodo(v){readingTodo(v)},rpart(v){readingPart(v)},rdtab(v){readingTab(v)},rdprev(){readingNav(-1)},rdnext(){readingNav(1)},rdtitle(){readingSpeakTitle()},rddoc(v){readingSpeakDocument(v)},rdpassage(){readingSpeakPassage()},rdquestion(){readingSpeakQuestion()},rdchoice(v){readingSpeakChoice(v)},rdexplain(){readingSpeakExplanation()},rdans(v){readingAns(v)},rdqi(v,b){readingQi(v,b)},async rdconfirm(v,b){await readingConfirm(b)},rdnqi(){readingNextQi()},
 ltodo(v){listeningTodo(v)},lpart(v){listeningPart(v)},lprev(){listeningNav(-1)},lnext(){listeningNav(1)},lplay(){listeningPlay()},lpause(){listeningPause()},lreplay(){listeningReplay()},ltitle(){listeningSpeakTitle()},lseg(v){listeningSpeakSegment(v)},lquestion(){listeningSpeakQuestion()},lchoice(v){listeningSpeakChoice(v)},lexplain(){listeningSpeakExplanation()},lans(v){listeningAns(v)},lqi(v){listeningQi(v)},async lconfirm(v,b){await listeningConfirm(b)},lretry(){listeningRetry()},lnqi(){listeningNextQi()},lrate(v){listeningRate(parseFloat(v))},ltab(v){listeningTab(v)},ldir(){listeningDir()},
 gtab(v){grammarTab(v)},gcat(v){grammarCategory(v)},gsel(v){grammarSelect(v)},gclr(){grammarClear()},greset(v){grammarReset(v)},gans(v){grammarAns(v)},async gexans(v){await grammarExAns(v)},async gexreset(v){await grammarExReset(v)},async gdone(v,b){const id=grammarDone();if(id)await withLoading({key:'grammar:done:'+id,block:false,targetEl:b,lockSelector:'[data-act=gdone]',fn:async()=>{await persistProgress();redraw()}})},gq(v){grammarQuery(v)},
 rtab(v){roadmapTab(v)},rlevel(v){roadmapLevel(v)},async rtog(v){await roadmapToggle(v)},rsel(v){roadmapSelect(v)},async rans(v,b){await withLoading({key:'roadmap:ans',block:false,targetEl:b,fn:()=>roadmapAns(v)})},fsub(v){foundSub(v)},fnav(v){foundNav(v)},fans(v){foundAns(v)},plans(v){placementAns(v)},plsub(){placementSubmit()},plreset(){placementReset()},
 wcat(v){writingCategory(v)},wprev(){writingNav(-1)},wnext(){writingNav(1)},wsel(v){writingSelect(v)},wrestore(){writingRestore()},wsave(){writingSave()},wclr(){writingClear()},sppart(v){speakingPart(v)},spprev(){speakingNav(-1)},spnext(){speakingNav(1)},spsel(v){speakingSelect(v)},spstart(){speakingStart()},spstop(){speakingStop()},spclear(){speakingClear()},
 openbuddy(){openBuddy()},opengram(v){grammarFocusLesson(v)},async focusreview(v,b){await reviewStartWithFocus(v?{focusTopic:v}:{},b)},async focusvocabfill(v,b){await reviewStartWithFocus({focusKind:'vocab',preferFill:true},b)},
 pavatar(v){prefs.avatar=v;redraw()},
 psave(){prefs.learnerName=String(prefs.learnerName||'').trim().slice(0,24)||'Người học';prefs.onboarded=true;save();syncWho();buddyGreetProfile(prefs.learnerName);redraw();toast({type:'success',title:'Đã lưu hồ sơ'})},
 obavatar(v){OB.avatar=v;redraw()},
 obstart(){
   const raw=String(OB.name??'');
   const trimmed=raw.trim();
   if(raw.length>0&&trimmed.length===0){OB.err='Tên không được chỉ chứa khoảng trắng (1–24 ký tự).';redraw();return}
   if(trimmed.length>24){OB.err='Tên hiển thị tối đa 24 ký tự.';redraw();return}
   OB.err='';
   prefs.learnerName=trimmed||'Người học';
   prefs.avatar=OB.avatar||'fox';
   prefs.onboarded=true;
   setDefaultRoute('dashboard');
   save();syncWho();buddyGreetProfile(prefs.learnerName);
   go('dashboard');
 },
 reopenOb(){OB.name=prefs.learnerName&&prefs.learnerName!=='Người học'?prefs.learnerName:'';OB.avatar=prefs.avatar||'fox';OB.err='';go('welcome')},
 async pwainstall(v,b){await withLoading({key:'pwa:install',block:false,targetEl:b,fn:async()=>{await triggerPwaInstall();redraw()}})},
 async pwaguide(v,b){await withLoading({key:'pwa:guide',block:false,targetEl:b,fn:()=>openPwaGuideModal()})},
 pwadismiss(){dismissPwaBanner();redraw()},
 size(){prefs.size=100;save();applyPrefs();redraw()},
 toggle(k){prefs[k]=!prefs[k];save();applyPrefs();syncBuddy();redraw()},
 resetPrefs(){Object.assign(prefs,{buddy:true,anim:true,remind:false,size:100,col:false,mini:false});save();applyPrefs();syncBuddy();redraw()},
 async export(v,b){await withLoading({key:'data:export',block:false,targetEl:b,lockSelector:'[data-act=export]',fn:()=>exportBackup()})},
 async dataretry(v,b){await withLoading({key:'data:retry',block:false,targetEl:b,lockSelector:'[data-act=dataretry]',fn:async()=>{const p=triggerDataLoad({retry:true,fresh:true});redraw();if(p)await p}})},
 async datarefresh(v,b){await withLoading({key:'data:refresh',block:false,targetEl:b,lockSelector:'[data-act=datarefresh]',fn:async()=>{const p=triggerDataLoad({all:true,fresh:true});redraw();if(p)await p}})},
 async datashards(v,b){await withLoading({key:'data:shards',block:false,targetEl:b,lockSelector:'[data-act=datashards]',fn:()=>verifyVocabShards()})},
 async datasha1(v,b){await withLoading({key:'data:sha1',block:false,targetEl:b,lockSelector:'[data-act=datasha1]',fn:()=>runSha1Diagnostic()})},
 toast(v){toast({type:v,msg:v})},
 async retry(v,b){await withLoading({key:'route:retry:'+ctx.cur,block:true,scope:'route',message:'Đang tải lại dữ liệu…',targetEl:b,fn:()=>enterRoute(ctx.cur,null)})},
 ai(k){
  const data=k==='word'?(dictState.opened||{}):k==='mocktest'?mockAiPayload():(['grammar','listening','reading'].includes(k)?contentAiPayload(k):{});
  if(k==='mocktest'&&!data?.review){
   toast({type:'info',title:'Tạm ẩn khi đang thi',msg:'Tính năng Hỏi Google AI chỉ khả dụng sau khi bạn nộp bài và xem lại đáp án.'});
   return;
  }
  openGoogleAiHandoff(buildAiPrompt(k,data));
 }
};
async function persistProgress(){await writeProgress(ctx.progress);ctx.stats=stats(ctx.progress)}
async function exportBackup(){
 await flushSessions();await persistProgress();
 const idbStore=await exportAllStore();
 const lsSess=store.get('tw.sess.v1',null);
 const payload={app:'toeic-dictionary',version:2,exportedAt:new Date().toISOString(),db:{name:'toeic-vocabulary-phase1',store:'workspace',version:IDB_VERSION},prefs:{...prefs},progress:ctx.progress,sessions:getSessions(),store:idbStore,...(lsSess?{localStorageSessions:lsSess}:{})};
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 a.href=url;a.download='toeic-dictionary-backup.json';document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
 toast({type:'success',title:'Đã xuất bản sao lưu'});
}
function isPlainObj(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
function validateProgressObj(p){
 if(!isPlainObj(p)||!isPlainObj(p.words)||!isPlainObj(p.days)||!isPlainObj(p.totals))throw new Error('Thiếu hoặc sai kiểu dữ liệu tiến độ');
 for(const [wid,rec] of Object.entries(p.words)){
  if(!wid||!isPlainObj(rec))throw new Error('Bản ghi từ vựng không hợp lệ: '+wid);
 }
 if(p.mockHistory!==undefined&&!Array.isArray(p.mockHistory))throw new Error('Sai kiểu dữ liệu lịch sử thi thử');
 if(p.p5Wrong!==undefined&&!isPlainObj(p.p5Wrong))throw new Error('Sai kiểu dữ liệu câu sai Part 5');
 if(p.mockWrong!==undefined&&!isPlainObj(p.mockWrong))throw new Error('Sai kiểu dữ liệu câu sai Thi thử');
 if(p.savedAt!==undefined&&!Number.isFinite(Number(p.savedAt)))throw new Error('Sai kiểu dữ liệu savedAt');
}
function validateBackupSchema(j){
 if(!isPlainObj(j)||!['toeic-dictionary','toeic-workspace','toeic-workspace-proto'].includes(j.app))throw new Error('Cấu trúc bản sao lưu không hợp lệ');
 if(j.version!==undefined){const ver=Number(j.version);if(!Number.isFinite(ver)||ver<1||ver>10)throw new Error('Phiên bản bản sao lưu không hợp lệ')}
 if(j.progress!==undefined)validateProgressObj(j.progress);
 const idbPayload=j.store!==undefined?j.store:j.idbEntries;
 if(idbPayload!==undefined){
  if(!isPlainObj(idbPayload))throw new Error('Dữ liệu store không hợp lệ');
  for(const k of Object.keys(idbPayload)){
   if(!k||['__proto__','constructor','prototype'].includes(k))throw new Error('Khóa store không hợp lệ');
  }
  if(idbPayload['tw.progress.v1']!==undefined)validateProgressObj(idbPayload['tw.progress.v1']);
  if(idbPayload['tw.sessions.v1']!==undefined&&!isPlainObj(idbPayload['tw.sessions.v1']))throw new Error('Sai kiểu dữ liệu phiên học trong store');
 }
 if(j.prefs!==undefined){
  if(!isPlainObj(j.prefs))throw new Error('Cấu hình giao diện không hợp lệ');
  if(j.prefs.size!==undefined&&![100,112.5,125].includes(Number(j.prefs.size)))throw new Error('Cấu hình kích thước chữ không hợp lệ');
  for(const bk of ['buddy','anim','remind','col','mini','onboarded','pwaDismissed']){if(j.prefs[bk]!==undefined&&typeof j.prefs[bk]!=='boolean')throw new Error('Sai kiểu tùy chọn '+bk)}
  if(j.prefs.learnerName!==undefined&&typeof j.prefs.learnerName!=='string')throw new Error('Sai kiểu tên người học');
  if(j.prefs.avatar!==undefined&&typeof j.prefs.avatar!=='string')throw new Error('Sai kiểu ảnh đại diện');
 }
 if(j.sessions!==undefined&&!isPlainObj(j.sessions))throw new Error('Dữ liệu phiên học không hợp lệ');
 if(j.localStorageSessions!==undefined&&!isPlainObj(j.localStorageSessions))throw new Error('Dữ liệu phiên localStorage không hợp lệ');
}
async function importBackup(file){
 return withLoading({
  key:'data:import',
  block:true,
  scope:'route',
  message:'Đang khôi phục bản sao lưu…',
  lockSelector:'#imp',
  fn:async()=>{
   const prevPrefs={...prefs},prevLsSess=store.get('tw.sess.v1',null),prevProgress=ctx.progress;
   let prevMirror=null,prevPending=null;
   try{if(typeof localStorage!=='undefined'){prevMirror=localStorage.getItem('tw.sessions.mirror.v1');prevPending=localStorage.getItem('tw.sessions.pending.v1')}}catch{}
   let prevIdb=null,idbWritten=false;
   try{
    if(file.size>2*1024*1024)throw new Error('Tệp vượt quá 2 MB');
    const j=JSON.parse(await file.text());
    validateBackupSchema(j);
    const p=j.progress;
    const idbPayload=j.store||j.idbEntries;
    const combined=idbPayload?{...idbPayload}:{};
    if(p){p.savedAt=Date.now();combined[PKEY]=p}
    if(j.sessions){
     const baseSessions=isPlainObj(combined[SESSION_KEY])?combined[SESSION_KEY]:getSessions();
     combined[SESSION_KEY]={...(isPlainObj(baseSessions)?baseSessions:{}),...j.sessions};
    }
    if(Object.keys(combined).length){
     prevIdb=await exportAllStore();
     await restoreAllStore(combined,{replace:!!idbPayload});
     idbWritten=true;
    }
    clearSessionMirror();
    resetSessionRuntimeConflicts();
    resetListeningRuntimeState();
    resetMockRuntimeState();
    await initSessions();
    markListeningMigrationPending(true);
    try{
      const lis=await listeningLibrary();
      migrateListeningReviewBank(lis);
    }catch{}
    markReadingMigrationPending(true);
    try{
      const rds=await readingLibrary();
      migrateReadingReviewBank(rds);
    }catch{}
    ctx.progress=p?p:(idbPayload?await loadProgress():ctx.progress);
    if(j.prefs){Object.assign(prefs,j.prefs);if(typeof localStorage!=='undefined')localStorage.setItem('tw.prefs.v1',JSON.stringify(prefs));applyPrefs()}
    if(detectLegacyUser(ctx.progress,getSessions())&&!prefs.onboarded){prefs.onboarded=true;if(typeof localStorage!=='undefined')localStorage.setItem('tw.prefs.v1',JSON.stringify(prefs))}
    ctx.stats=stats(ctx.progress);syncWho();syncBuddy();
    if(ctx.cur==='listening')await listeningLoad();
    else if(ctx.cur==='mocktest')await mockReload();
    redraw();toast({type:'success',title:'Đã khôi phục dữ liệu'});
   }catch(e){
    let rollbackFailed=false;
    if(idbWritten&&prevIdb!==null){
     try{await restoreAllStore(prevIdb,{replace:true})}catch(rbErr){rollbackFailed=true;console.error('backup rollback failed',rbErr)}
    }
    try{Object.assign(prefs,prevPrefs);save();applyPrefs()}catch(pfErr){console.warn('prefs rollback failed',pfErr)}
    try{
     if(prevLsSess!==null&&prevLsSess!==undefined)store.set('tw.sess.v1',prevLsSess);
     else if(typeof localStorage!=='undefined')localStorage.removeItem('tw.sess.v1');
     if(typeof localStorage!=='undefined'){
      if(prevMirror!==null)localStorage.setItem('tw.sessions.mirror.v1',prevMirror);
      else localStorage.removeItem('tw.sessions.mirror.v1');
      if(prevPending!==null)localStorage.setItem('tw.sessions.pending.v1',prevPending);
      else localStorage.removeItem('tw.sessions.pending.v1');
     }
    }catch(lsErr){console.warn('session mirror rollback failed',lsErr)}
    ctx.progress=prevProgress;
    ctx.stats=stats(ctx.progress);
    resetSessionRuntimeConflicts();
    resetListeningRuntimeState();
    resetMockRuntimeState();
    await initSessions().catch(()=>{});
    if(ctx.cur==='listening')await listeningLoad().catch(()=>{});
    else if(ctx.cur==='mocktest')await mockReload().catch(()=>{});
    syncWho();syncBuddy();redraw();
    const baseMsg=e?.message||'Lỗi ghi dữ liệu';
    toast({type:'error',title:'Không thể khôi phục',msg:rollbackFailed?`${baseMsg} (CẢNH BÁO: hoàn tác IndexedDB gặp lỗi, hãy kiểm tra lại dữ liệu.)`:baseMsg});
   }finally{file.value=''}
  }
 });
}
async function boot(){
 if(booted)return;booted=true;
 await initSessions();ctx.progress=await loadProgress();ctx.stats=stats(ctx.progress);
 if(getProgressLoadStatus().failed){
  toast({type:'error',id:'progress-load-err',title:'Chưa đọc được tiến độ',msg:'Đang tạm khóa ghi tiến độ để bảo vệ dữ liệu cũ. Hãy thử tải lại khi bộ nhớ trình duyệt sẵn sàng.',action:'Thử lại',onAction:async()=>{const recovered=await loadProgress();ctx.progress=recovered;ctx.stats=stats(ctx.progress);if(!getProgressLoadStatus().failed)toast({type:'success',id:'progress-load-err',title:'Đã khôi phục kết nối tiến độ'});redraw()}});
 }
 if(!prefs.onboarded&&detectLegacyUser(ctx.progress,getSessions())){
  prefs.onboarded=true;
  save();
 }
 await dictTopics();initBuddy();
 initPwa(()=>{if(['dashboard','settings','welcome'].includes(ctx.cur))redraw()});
 reg('welcome',{title:'Chào mừng',render:onboarding});
 reg('dashboard',{title:'Tổng quan học tập',render:dashboard});
 setDefaultRoute(prefs.onboarded?'dashboard':'welcome');
 const initial=location.hash.replace(/^#\/?/,'').split('?')[0]||(prefs.onboarded?'dashboard':'welcome');
 if(initial==='dictionary'||initial==='word')await dictLoad();
 if(initial==='roadmap')await roadmapLoad();
 if(initial==='grammar')await grammarLoad();
 if(initial==='listening')await listeningLoad();
 if(initial==='reading')await readingLoad();
 if(initial==='speaking')await speakingLoad();
 if(initial==='writing')await writingLoad();
 if(initial==='mocktest')await mockReload();
}
export async function enterRoute(route,previous){
 clearLoadingScope('route');
 const routeTok=nextToken('route');
 nextToken('review');
 nextToken('flash');
 if(previous==='listening'&&route!=='listening')listeningStop();
 if(previous==='review'&&route!=='review')reviewStop();
 if(previous==='speaking'&&route!=='speaking')speakingStop();
 if(previous==='mocktest'&&route!=='mocktest'){mockStop();mockStopTimer()}
 ctx.cur=route;
 syncOnboardingBackdrop(route==='welcome');
 if(route!==previous)window.scrollTo(0,0);
 const loaders={dictionary:dictLoad,roadmap:roadmapLoad,grammar:grammarLoad,listening:listeningLoad,reading:readingLoad,speaking:speakingLoad,writing:writingLoad,mocktest:mockReload};
 if(loaders[route]&&route!==previous){
  draw(false);
  await withLoading({
   key:'route:'+route,
   block:true,
   scope:'route',
   message:'Đang tải dữ liệu…',
   fn:async()=>{
    await loaders[route]();
    if(!isLatestToken('route',routeTok)||ctx.cur!==route)return;
    if(route==='dictionary')await dictTopics();
   }
  });
  if(!isLatestToken('route',routeTok)||ctx.cur!==route)return;
 }
 ctx.stats=stats(ctx.progress);draw(true);
}
let startupNoticeShown=false;
export async function maybeShowStartupInstallNotice(){
  if(startupNoticeShown)return;
  startupNoticeShown=true;
  const st=getPwaState();
  if(st.installed||!st.isMobileOrTablet)return;
  await openMobileInstallNotice();
}
export async function initApp(view){
 bind(view);await boot();
 guards.push({route:'flashcards',dirty:()=>false,label:'',save(){}},{route:'review',dirty:()=>false,label:'',save(){}},{route:'mocktest',dirty:()=>mkDirty(),label:'Bài thi thử đang làm dở.',save(){mockPause()}},{route:'writing',dirty:()=>writingDirty(),label:'Bài viết chưa lưu.',save(){writingSaveGuard()}});
}
