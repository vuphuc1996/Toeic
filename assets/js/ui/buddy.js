import {mascot} from './mascot.js';
import {esc,prefs,save} from './util.js';
import {robotLibrary,speakingBank} from '../data/loader.js';
import {dueList,localDateKey,stats as calcStats} from '../data/progress.js';
import {computeEvaluation,evaluateBadges} from '../data/evaluation.js';
import {buildAiPrompt,openGoogleAiHandoff,formatExplanationHtml} from '../modules/shared.js';
import {getWeakTopicsSummary,questionReviewStats} from '../modules/review-bank.js';
import {ctx} from '../modules/screens.js';
import {getSession,getSessions} from '../modules/sessions.js';
import {mockAiPayload,reviewStartWithFocus} from '../modules/learn.js';
import {contentAiPayload,grammarFocusLesson} from '../modules/content.js';
import {dictState} from '../modules/dictionary.js';

let fab,chat,conv,bubble,rLib=null,lastQ='',bubbleTimer=null,askSeq=0;
let idleTimer=null,lastActiveAt=Date.now(),idleShownForSpell=false;
let rightStreak=0,wrongStreak=0;
const rotIdx={};

const greetName=()=>prefs.learnerName&&prefs.learnerName!=='Người học'?prefs.learnerName:'bạn';
const isReduced=()=>document.documentElement.dataset.anim==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches;
const isMockExamLocked=()=>{
  if(ctx.cur!=='mocktest')return false;
  const m=getSession('mocktest');
  return !!(m&&(m.state==='active'||m.state==='paused')&&(m.ph==='answer'||m.ph==='summary'));
};
const isBubbleViewportAllowed=()=>{
  if(typeof window==='undefined')return false;
  if(window.innerWidth<600||window.innerHeight<520)return false;
  if(document.documentElement.classList.contains('onboarding-open')||document.documentElement.classList.contains('lock'))return false;
  return true;
};
function bubbleOverlapsContent(){
  if(!bubble)return false;
  const br=bubble.getBoundingClientRect();
  if(!br.width||!br.height)return false;
  if(br.left<8||br.top<8||br.right>window.innerWidth-8||br.bottom>window.innerHeight-8)return true;
  const targets=document.querySelectorAll('#main .opt, #main .qmap, #main .card.q, #main .avatar-grid, #main .eval-groups, #main .btn.p, #main select.field, .filter-box[open]');
  for(const el of targets){
    if(!el.offsetParent&&el.tagName!=='DIALOG')continue;
    const er=el.getBoundingClientRect();
    if(!er.width||!er.height)continue;
    if(!(br.right<=er.left+2||br.left>=er.right-2||br.bottom<=er.top+2||br.top>=er.bottom-2)){
      return true;
    }
  }
  return false;
}
function pickVaried(key, list){
  if(!list.length)return '';
  const i=rotIdx[key]||0;
  rotIdx[key]=(i+1)%list.length;
  return list[i];
}

export function setState(s='happy'){
  if(!fab)return;
  fab.dataset.state=s;
  fab.innerHTML=mascot(68,s);
  const ico=chat?.querySelector('header .ico');
  if(ico)ico.innerHTML=mascot(30,s);
}
const add=(h,me)=>{const m=document.createElement('div');m.className='msg'+(me?' me':'');m.innerHTML=h;conv.append(m);conv.scrollTop=conv.scrollHeight;return m};

export function setBuddyFocus(){syncBuddy()}
export function syncBuddy(){
  if(!fab)return;
  if(!prefs.buddy||ctx.cur==='welcome'){
    chat.hidden=true;fab.hidden=true;if(bubble)bubble.hidden=true;
    fab.classList.remove('exam-locked');fab.removeAttribute('aria-disabled');fab.removeAttribute('title');
    document.documentElement.classList.remove('chat-open');return;
  }
  const locked=isMockExamLocked();
  if(locked&&!chat.hidden){
    chat.hidden=true;
    document.documentElement.classList.remove('chat-open');
  }
  fab.hidden=!chat.hidden;
  if(bubble&&(!chat.hidden||locked||!isBubbleViewportAllowed()))bubble.hidden=true;
  fab.classList.toggle('mini',locked);
  fab.classList.toggle('focus-dim',locked);
  fab.classList.toggle('exam-locked',locked);
  if(locked){
    fab.setAttribute('aria-disabled','true');
    fab.setAttribute('aria-label','Robot Buddy đang tạm khóa trong lúc làm bài thi');
    fab.title='Robot Buddy tạm khóa trong lúc làm bài thi';
  }else{
    fab.removeAttribute('aria-disabled');
    fab.setAttribute('aria-label','Mở Robot Buddy');
    fab.removeAttribute('title');
  }
  document.documentElement.classList.toggle('chat-open',!chat.hidden);
}
export function openBuddy(){
  if(!prefs.buddy||ctx.cur==='welcome'||isMockExamLocked()){syncBuddy();return;}
  if(bubble)bubble.hidden=true;
  chat.hidden=false;fab.hidden=true;prefs.mini=false;save();
  setState('listening');
  document.documentElement.classList.add('chat-open');
  chat.querySelector('[data-a=close]').focus();
}
function shut(focus=true){
  chat.hidden=true;prefs.mini=false;save();
  syncBuddy();
  setState('happy');
  focus&&!fab.hidden&&fab.focus();
}
export function showBuddyTip(title,body,ctaLabel='',ctaQuery='',mood='curious'){
  if(!prefs.buddy||ctx.cur==='welcome'||isMockExamLocked())return false;
  setState(mood);
  if(!bubble||!chat?.hidden||!isBubbleViewportAllowed())return false;
  bubble.innerHTML=`<div class="buddy-bubble-h"><span class="buddy-dot"></span><b class="grow sm">${esc(title)}</b><button class="btn ic sm" data-b="dismiss" aria-label="Bỏ qua lời nhắn">✕</button></div><p class="sm mut wrap">${esc(body)}</p>${ctaLabel?`<div class="row"><button class="btn sm" data-b="cta" data-q="${esc(ctaQuery||ctaLabel)}">${esc(ctaLabel)} →</button></div>`:''}`;
  bubble.style.visibility='hidden';
  bubble.hidden=false;
  if(bubbleOverlapsContent()){
    bubble.hidden=true;
    bubble.style.visibility='';
    return false;
  }
  bubble.style.visibility='';
  clearTimeout(bubbleTimer);
  bubbleTimer=setTimeout(()=>{if(bubble)bubble.hidden=true},10000);
  return true;
}
export function buddyGreetProfile(name){
  const who=name&&name!=='Người học'?name:'bạn';
  showBuddyTip(`Chào ${who}! Mình là Buddy.`,'Rất vui được đồng hành cùng bạn luyện TOEIC hôm nay!','Lên kế hoạch 10 phút','Lên kế hoạch 10 phút','excited');
  const first=conv?.querySelector('.msg:first-of-type b');
  if(first)first.textContent=`Chào ${who}! Mình là Buddy.`;
}

function resetIdleWatch(){
  lastActiveAt=Date.now();
  idleShownForSpell=false;
}
function startIdleMonitor(){
  if(idleTimer)return;
  ['pointerdown','keydown','hashchange'].forEach(ev=>addEventListener(ev,resetIdleWatch,{passive:true}));
  idleTimer=setInterval(()=>{
    if(!prefs.buddy||ctx.cur==='welcome'||!chat?.hidden||isMockExamLocked()||idleShownForSpell)return;
    const idleMs=Date.now()-lastActiveAt;
    if(idleMs>=110000){
      const due=ctx.stats?.due||0;
      const take=Math.min(5,due);
      const msg=due>0
        ?pickVaried('idleDue',[`Mình đợi hơi lâu rồi đấy! Còn ${due} từ đến hạn ôn tập kìa.`,`Nghỉ tay một chút đủ rồi nè ${greetName()}, làm nhanh ${take} từ đến hạn nhé!`])
        :pickVaried('idleStudy',['Ê, đứng hình hơi lâu rồi nha! Làm thêm 1 câu nữa cho nóng máy nào.','Bạn đang suy nghĩ kỹ hay giải lao thế? Bấm gợi ý nếu cần mình hỗ trợ nhé!']);
      if(showBuddyTip('Buddy nhắc nhẹ',msg,due>0?'Ôn từ vựng hôm nay':'Lên kế hoạch 10 phút',due>0?'Ôn từ vựng hôm nay':'Lên kế hoạch 10 phút','playfully_grumpy')){
        idleShownForSpell=true;
      }
    }
  },15000);
}

export function buddyEvent(type, payload={}){
  resetIdleWatch();
  if(!prefs.buddy||!fab)return;
  if(isMockExamLocked()||ctx.cur==='welcome'){syncBuddy();return}

  if(type==='right'||type==='review_answered'){
    if(type==='review_answered'&&payload.correct===false){
      return buddyEvent('review_wrong',payload);
    }
    if(payload.hintUsed){
      wrongStreak=0;
      setState('happy');
      return;
    }
    rightStreak++;wrongStreak=0;
    if(rightStreak>=3){
      const txt=pickVaried('r3',['Chuỗi 3 câu đúng liên tiếp! Phong độ cực đỉnh!','Tuyệt vời ông mặt trời, đúng liền mạch luôn!','Quá mượt! Tiếp tục giữ nhịp độ này nhé!']);
      showBuddyTip('Tuyệt đỉnh!',txt,'','','laughing');
    }else{
      setState('happy');
    }
    return;
  }
  if(type==='wrong'||type==='review_wrong'){
    wrongStreak++;rightStreak=0;
    const targetName=payload.word||payload.sourceTitle||'';
    if(wrongStreak>=3){
      const txt=pickVaried('w3',['Mấy câu này hơi khoai nhỉ. Dừng lại 10 giây đọc kỹ ngữ cảnh nhé!','Đừng nản nha! Sai lúc luyện tập giúp tránh mất điểm khi thi thật đấy.']);
      showBuddyTip('Bình tĩnh nhé',txt,'Giải thích câu đang xem','Giải thích câu đang xem','sad');
    }else if(type==='review_wrong'){
      const txt=targetName
        ?`Chưa chính xác ở “${targetName}”. Mục này sẽ quay lại trong phiên để bạn làm lại đến khi nhớ!`
        :'Chưa đúng — câu này sẽ quay lại ngay trong phiên để bạn sửa đúng trước khi kết thúc.';
      showBuddyTip('Làm lại để nhớ chắc',txt,'','','empathetic');
    }else{
      const txt=pickVaried('w1',['Gần đúng rồi! Đọc lại từ khóa xung quanh chỗ trống nhé.','Không sao cả, xem giải thích để rút kinh nghiệm câu này nha!']);
      showBuddyTip('Đừng lo!',txt,'','','empathetic');
    }
    return;
  }
  if(type==='review_recovered'){
    wrongStreak=0;rightStreak++;
    const lbl=payload.word||payload.sourceTitle||'mục vừa rồi';
    showBuddyTip('Đã sửa đúng!',`Bạn đã vượt qua lại “${lbl}”. Hệ thống vẫn xếp lịch kiểm tra lại sớm để củng cố.`,'','','proud');
    return;
  }
  if(type==='vocab_mastered'){
    const w=payload.word||'từ này';
    showBuddyTip('Thành thạo từ mới!',`Từ “${w}” đã lên box cao. Hệ thống vẫn thỉnh thoảng kiểm tra ngẫu nhiên để không quên.`,'','','proud');
    return;
  }
  if(type==='grammar_weakness_detected'){
    const title=payload.title||'ngữ pháp';
    showBuddyTip('Phát hiện điểm yếu ngữ pháp',`Chủ điểm “${title}” đang có ${payload.wrong||1} lỗi sai — nên mở xem lại công thức & mẹo nhớ.`,'Phân tích điểm yếu','Ngữ pháp yếu','determined');
    return;
  }
  if(type==='review_session_completed'){
    const right=Number(payload.firstRight)||0,total=Number(payload.totalChecked)||0,rec=Number(payload.recovered)||0;
    const acc=Number(payload.firstAccPct)||0;
    const mood=acc>=75?'proud':acc>=45?'determined':'empathetic';
    showBuddyTip('Tổng kết phiên ôn',`Đúng lần 1: ${right}/${total} (${acc}%) · Đã sửa đúng lại: ${rec}.`,'Xem báo cáo học tập','Báo cáo học tập',mood);
    return;
  }
  if(type==='flash_start'){
    rightStreak=0;wrongStreak=0;
    const txt=pickVaried('fcStart',['10 từ vựng sẵn sàng! Học từng từ một, mở nghĩa tiếng Việt khi cần rồi kiểm tra ngay.','Phiên 10 từ bắt đầu! Nghe phát âm, tự đoán hoặc mở nghĩa tiếng Việt rồi làm bài kiểm tra từng từ nhé.']);
    showBuddyTip('Bắt đầu phiên 10 từ',txt,'','','excited');
    return;
  }
  if(type==='flash_done'){
    const indep=Number(payload?.firstRightIndependent);
    const assist=Number(payload?.firstRightAssisted)||0;
    const txt=Number.isFinite(indep)
      ?`Hoàn thành 10 từ! Độc lập lần 1: ${indep}/${payload?.totalChecked||10}${assist?` · Có gợi ý: ${assist}`:''}. Các từ đã vào lịch SRS.`
      :pickVaried('fcDone',['Hoàn thành 10 từ & kiểm tra xuất sắc! Các từ đã vào lịch ôn ngắt quãng.','Xong phiên 10 từ rồi! Từ nào từng sai đã được đưa vào diện ưu tiên ôn sớm.']);
    showBuddyTip('Tuyệt vời!',txt,'Xem báo cáo học tập','Báo cáo học tập','proud');
    return;
  }
  if(type==='review_done'){
    const txt=pickVaried('rvDone',['Tuyệt vời! Bạn đã hoàn thành lượt ôn tập tổng hợp hôm nay.','Kho kiến thức của bạn vừa được củng cố thêm một nấc!']);
    showBuddyTip('Hoàn thành ôn tập',txt,'Xem báo cáo học tập','Báo cáo học tập','proud');
    return;
  }
  if(type==='curious'){
    setState('curious');
    return;
  }
  if(type==='listening_play'){
    setState('listening');
    return;
  }
  if(type==='listening_stop'){
    if(fab.dataset.state==='listening')setState('happy');
    return;
  }
  if(type==='listening_done'||type==='reading_done'){
    const ratio=payload.total?payload.correct/payload.total:0;
    const mood=ratio>=0.7?'proud':ratio>=0.4?'determined':'empathetic';
    const label=type==='listening_done'?'Nghe hiểu':'Đọc hiểu';
    showBuddyTip(
      `Xong bài ${label}`,
      ratio>=0.7?`Bạn đạt ${payload.correct}/${payload.total} câu — rất chắc tay!`:`Bạn đạt ${payload.correct}/${payload.total} câu. Nhớ xem giải thích chi tiết từng đáp án bên dưới nhé.`,
      'Giải thích bài đang xem',
      'Giải thích bài đang xem',
      mood
    );
    return;
  }
  if(type==='grammar_done'){
    showBuddyTip('Đã hoàn thành bài ngữ pháp','Các câu hỏi bài này đã vào Ngân hàng ôn tập để quay lại kiểm tra ngắt quãng khi đến hạn!','','','proud');
    return;
  }
  if(type==='dict_pick'){
    setState('curious');
    return;
  }
  if(type==='mock_start'){
    rightStreak=0;wrongStreak=0;
    setState('determined');
    syncBuddy();
    return;
  }
  if(type==='mock_submit'){
    syncBuddy();
    const ratio=payload.total?payload.good/payload.total:0;
    const mood=ratio>=0.75?'proud':ratio>=0.45?'determined':'sad';
    showBuddyTip(
      `Kết quả: ${payload.good}/${payload.total}`,
      ratio>=0.75?'Kết quả rất ấn tượng! Các câu sai cũng đã được đưa vào Ngân hàng ôn tập để nhắc lại.':ratio>=0.45?'Cố gắng tốt! Hãy bấm vào từng câu đỏ trên bản đồ để xem giải thích chi tiết.':'Đề này hơi thử thách đúng không? Hãy ôn lại các câu sai trong chế độ “Ôn câu từng sai” hoặc Ôn tập tổng hợp nhé.',
      'Giải thích câu đang xem',
      'Giải thích câu đang xem',
      mood
    );
    return;
  }
}

export function buildBuddyReportData(progress={}, st=null, sessions={}){
  const p=progress||{};
  const s=st||calcStats(p);
  const ev=computeEvaluation(p,sessions);
  const bd=evaluateBadges(p,sessions,ev);
  const weakSum=getWeakTopicsSummary(p);
  const rbStats=questionReviewStats();
  const days=p.days||{};
  let weekMinutes=0;
  for(let i=0;i<7;i++){
    const d=new Date();d.setDate(d.getDate()-i);
    weekMinutes+=Number(days[localDateKey(d)]||0);
  }
  const gramDone=Object.keys(p.grammar||{}).length;
  const gramPartial=Object.keys(p.grammarPartial||{}).length;
  const gramQuestions=weakSum.grammarStats?.bankQuestionsCount||0;
  const gramAttempts=weakSum.grammarStats?.questionsAnswered||0;
  const vocabBreakdown=weakSum.vocabBreakdown||{total:s.total,viewedOnly:s.viewedOnly||0,tested:s.tested||0,independent:s.independent||0,assisted:s.assisted||0,recovered:s.recovered||0,shaky:s.shaky||0,unclassifiedLegacy:s.unclassifiedLegacy||0,mastered:s.mastered||0,weak:0};
  const lisDone=Object.keys(p.listeningDone||{}).length;
  const readDone=Object.keys(p.readingDone||{}).length;
  const roadDone=Object.keys(p.roadmap||{}).length;
  const mh=p.mockHistory||[];

  // Classify p5Wrong entries accurately without altering legacy data
  let p5WrongCount=0,mockOtherWrongCount=0;
  for(const k of Object.keys(p.p5Wrong||{})){
    if(/^listening:|^reading:|^L:|^R:/i.test(k))mockOtherWrongCount++;
    else p5WrongCount++;
  }
  mockOtherWrongCount+=Object.keys(p.mockWrong||{}).length;
  const wrongCount=p5WrongCount;

  const topWeakGrammar=weakSum.weakGrammarTopics.slice(0,3);
  const topWeakVocabCount=weakSum.weakWords.length;

  const strengths=[];
  if(vocabBreakdown.independent>=5)strengths.push(`Đã tự nhớ độc lập ${vocabBreakdown.independent} từ vựng không cần gợi ý${s.mastered?` (${s.mastered} từ thành thạo, box ≥ 5)`:''}.`);
  else if(vocabBreakdown.tested>=10)strengths.push(`Đã kiểm tra ghi nhớ ${vocabBreakdown.tested} từ vựng (${s.mastered} từ thành thạo, box ≥ 5).`);
  else if(s.learned>=10)strengths.push(`Đã ghi nhận học ${s.learned} từ vựng (${s.mastered} từ thành thạo, box ≥ 5).`);
  if(weakSum.totals.recovered>0)strengths.push(`Đã làm lại & sửa đúng ${weakSum.totals.recovered}/${weakSum.totals.wrong} lượt sai (phục hồi ${weakSum.totals.recoveryPct}%).`);
  if(weakSum.totals.attempts>=5&&weakSum.totals.accuracyPct>=75)strengths.push(`Tỉ lệ đúng trên ngân hàng ôn tập đạt ${weakSum.totals.accuracyPct}% qua ${weakSum.totals.attempts} lượt trả lời.`);
  if(ev.skills.L!==null&&ev.skills.L>=65)strengths.push(`Kỹ năng Nghe hiểu đạt ${ev.skills.L}% qua ${ev.details.L.count} bài (${ev.details.L.correct}/${ev.details.L.total} câu đúng).`);
  if(ev.skills.R!==null&&ev.skills.R>=65)strengths.push(`Kỹ năng Đọc hiểu đạt ${ev.skills.R}% qua ${ev.details.R.count} bài (${ev.details.R.correct}/${ev.details.R.total} câu đúng).`);
  if(s.todayMinutes>=20)strengths.push(`Đã hoàn thành mục tiêu ${s.todayMinutes}/20 phút học hôm nay.`);
  if(gramDone>=3)strengths.push(`Đã hoàn thành ${gramDone} bài Ngữ pháp.`);

  const improvements=[];
  if(topWeakGrammar.length){
    const g0=topWeakGrammar[0];
    improvements.push(`Chủ điểm Ngữ pháp yếu nhất: “${g0.title}” (${g0.wrong}/${g0.attempts} sai${g0.smallSample?' · cần theo dõi thêm':''}${g0.unresolved?`, ${g0.unresolved} câu chưa sửa đúng`:''}).`);
  }
  if(vocabBreakdown.assisted>0)improvements.push(`Có ${vocabBreakdown.assisted} từ vựng mới nhớ nhờ xem gợi ý tiếng Việt — cần tự nhớ lại độc lập để tăng box SRS.`);
  if(vocabBreakdown.viewedOnly>0&&vocabBreakdown.tested===0)improvements.push(`Có ${vocabBreakdown.viewedOnly} từ mới dừng ở bước xem thẻ — hãy chuyển sang bước kiểm tra để xác nhận ghi nhớ.`);
  if(topWeakVocabCount>0)improvements.push(`Có ${topWeakVocabCount} từ vựng thuộc nhóm hay quên / sai — hệ thống đã tự đưa về dạng dễ hơn để củng cố trước khi tăng độ khó.`);
  if(gramPartial>0)improvements.push(`Còn ${gramPartial} bài Ngữ pháp đang làm dở — nên hoàn thành nốt để chấm đủ điểm.`);
  if(rbStats.wrong>0)improvements.push(`Ngân hàng ôn tập còn ${rbStats.wrong} câu đang ở trạng thái sai chưa sửa đúng.`);
  if(s.due>0)improvements.push(`Có ${s.due} từ vựng đã đến hạn ôn tập ngắt quãng.`);
  if(wrongCount>0)improvements.push(`Còn ${wrongCount} câu Part 5 từng trả lời sai chưa ôn lại đúng.`);
  if(mockOtherWrongCount>0)improvements.push(`Có ${mockOtherWrongCount} câu Nghe/Đọc từng làm sai trong đề Thi thử L&R cần xem lại.`);
  if(ev.skills.L!==null&&ev.skills.L<60)improvements.push(`Điểm Nghe hiểu hiện ở mức ${ev.skills.L}% — nên tăng luyện Part 1–2 chậm (0.8×).`);
  if(ev.skills.R!==null&&ev.skills.R<60)improvements.push(`Điểm Đọc hiểu hiện ở mức ${ev.skills.R}% — cần rà kỹ giải thích sau mỗi bài.`);

  const warnings=[];
  if(s.due>=15)warnings.push(`Số từ đến hạn đang tích lũy khá nhiều (${s.due} từ) — nên chia 2 lượt ôn ngắn để tránh dồn.`);
  if(weakSum.recentTrend.total>=6&&weakSum.recentTrend.accuracyPct!==null&&weakSum.totals.accuracyPct!==null&&weakSum.recentTrend.accuracyPct+10<weakSum.totals.accuracyPct){
    warnings.push(`Xu hướng 20 câu gần nhất (${weakSum.recentTrend.accuracyPct}%) thấp hơn mức trung bình (${weakSum.totals.accuracyPct}%) — nên giảm tốc độ và đọc kỹ giải thích.`);
  }
  if(weekMinutes===0&&s.total>0)warnings.push('Trong 7 ngày gần nhất chưa ghi nhận thêm phút học từ Flashcards, Ôn tập hoặc Thi thử.');
  const activeMock=sessions?.mocktest;
  if(activeMock&&activeMock.state&&activeMock.state!=='idle'&&activeMock.state!=='completed')warnings.push('Bạn đang có một bài Thi thử làm dở chưa nộp.');

  let nextSuggestion={text:'Người mới bắt đầu: hãy mở Flashcards, học từng từ một, bấm Xem nghĩa tiếng Việt khi cần rồi kiểm tra ngay từng từ.',href:'#/flashcards',label:'Học 10 từ mới'};
  if(topWeakGrammar.length&&topWeakGrammar[0].unresolved>0)nextSuggestion={text:`Ưu tiên ôn ngay “${topWeakGrammar[0].title}” (${topWeakGrammar[0].unresolved} câu chưa sửa đúng) để vá lỗ hổng ngữ pháp.`,href:'#/review',label:'Ôn điểm yếu ngay',act:'focusreview',arg:topWeakGrammar[0].id};
  else if(topWeakVocabCount>=3)nextSuggestion={text:`Bạn đang sai nhiều ở ${topWeakVocabCount} từ vựng — nên ôn lại ở mức nhận biết/gợi ý trước khi chuyển sang gõ từ.`,href:'#/review',label:'Ôn từ hay sai'};
  else if(vocabBreakdown.assisted>vocabBreakdown.independent&&vocabBreakdown.assisted>0)nextSuggestion={text:`Bạn đã nhớ được ${vocabBreakdown.assisted} từ nhờ gợi ý — phiên tới hãy thử tự nhớ nghĩa trước khi bấm Xem lại nghĩa tiếng Việt.`,href:'#/flashcards',label:'Luyện nhớ độc lập'};
  else if(s.due>0||rbStats.due>0)nextSuggestion={text:`Ưu tiên xử lý ${s.due} từ & ${rbStats.due} câu hỏi đang đến hạn trong Ngân hàng ôn tập tổng hợp.`,href:'#/review',label:'Mở Ôn tập tổng hợp'};
  else if(wrongCount>0)nextSuggestion={text:`Làm lại ${wrongCount} câu Part 5 từng sai để vá lỗ hổng ngữ pháp.`,href:'#/mocktest',label:'Mở Thi thử'};
  else if(s.mastered>=5&&s.total>0&&vocabBreakdown.tested>=s.mastered)nextSuggestion={text:`Rất tốt! Bạn đã thành thạo ${s.mastered} từ (box ≥ 5) — tiếp tục học thêm từ mới hoặc luyện Nghe/Đọc để tăng phản xạ.`,href:'#/flashcards',label:'Mở rộng từ mới'};
  else if(lisDone<2)nextSuggestion={text:'Hoàn thành thêm ít nhất 2 bài Nghe hiểu để Buddy có đủ dữ liệu đánh giá kỹ năng Nghe.',href:'#/listening',label:'Luyện Nghe hiểu'};
  else if(readDone<2)nextSuggestion={text:'Hoàn thành thêm bài Đọc hiểu Part 6–7 để tăng phản xạ đọc tìm từ khóa.',href:'#/reading',label:'Luyện Đọc hiểu'};
  else if(gramDone<5)nextSuggestion={text:'Học thêm 1 chủ điểm Ngữ pháp trọng tâm và làm 5 câu kiểm tra cuối bài.',href:'#/grammar',label:'Mở Ngữ pháp'};

  return {s,ev,bd,weakSum,rbStats,topWeakGrammar,topWeakVocabCount,vocabBreakdown,weekMinutes,gramDone,gramPartial,gramQuestions,gramAttempts,lisDone,readDone,roadDone,mh,wrongCount,mockOtherWrongCount,strengths,improvements,warnings,nextSuggestion};
}

export function renderBuddyReportCard(progress={}, st=null, sessions={}){
  const r=buildBuddyReportData(progress,st,sessions);
  const lastMock=r.mh[0];
  const emptyEval='Chưa đủ dữ liệu để đánh giá';
  const rbAcc=r.weakSum.totals.accuracyPct!==null?`${r.weakSum.totals.accuracyPct}%`:'—';
  const rbRec=r.weakSum.totals.wrong>0?`${r.weakSum.totals.recoveryPct}%`:'—';
  const trendTxt=r.weakSum.recentTrend.total?`20 lượt gần nhất: ${r.weakSum.recentTrend.accuracyPct}% (${r.weakSum.recentTrend.recovered} phục hồi)`:'Chưa đủ lượt ôn để tính xu hướng';

  return `<section class="card stack buddy-report" aria-label="Buddy – Báo cáo học tập">
    <div class="row sp">
      <div class="grow"><h3>Buddy – Báo cáo học tập</h3><p class="sm mut">Tổng hợp trực tiếp từ dữ liệu học tập thực tế &amp; Ngân hàng ôn tập trên thiết bị.</p></div>
      <span class="badge">${r.bd.unlocked}/${r.bd.total} huy hiệu</span>
    </div>
    <div class="report-kpis">
      <div class="rkpi"><span class="sm mut">Từ vựng đã ghi nhận</span><b>${r.s.total} từ</b><small class="mut">${r.vocabBreakdown.viewedOnly} mới xem · ${r.vocabBreakdown.tested} đã kiểm tra (${r.vocabBreakdown.independent} độc lập · ${r.vocabBreakdown.assisted} có gợi ý${r.vocabBreakdown.recovered?` · ${r.vocabBreakdown.recovered} phục hồi`:''}${r.vocabBreakdown.unclassifiedLegacy?` · ${r.vocabBreakdown.unclassifiedLegacy} cũ chưa phân loại`:''} · ${r.vocabBreakdown.mastered} thành thạo · ${r.vocabBreakdown.weak} yếu)</small></div>
      <div class="rkpi"><span class="sm mut">Thời gian đã ghi nhận (7 ngày)</span><b>${r.weekMinutes} phút</b><small class="mut">Từ Flashcards, Ôn tập &amp; Thi thử · Hôm nay: ${r.s.todayMinutes}/20 phút</small></div>
      <div class="rkpi"><span class="sm mut">Bài học đã hoàn thành</span><b>${r.gramDone} NP · ${r.lisDone} Nghe · ${r.readDone} Đọc</b><small class="mut">${r.gramQuestions} câu NP đã ôn${r.gramPartial?` · ${r.gramPartial} bài NP dở`:''} · Lộ trình: ${r.roadDone} bài</small></div>
      <div class="rkpi"><span class="sm mut">Lịch sử Thi thử</span><b>${r.mh.length} lượt thi</b><small class="mut">${lastMock?`Gần nhất: ${lastMock.good}/${lastMock.total} câu`:'Chưa có bài thi thử'}</small></div>
    </div>
    <div class="card tint stack" style="gap:8px">
      <div class="row sp"><b>Phân tích điểm yếu &amp; Hành động nhanh (Buddy Learning Intelligence)</b><span class="sm mut">${esc(trendTxt)}</span></div>
      <div class="row" style="gap:8px">
        <span class="badge">Ngân hàng ôn: ${r.rbStats.total} mục</span>
        <span class="badge badge-ok">Chính xác: ${rbAcc}</span>
        <span class="badge">Phục hồi sai: ${rbRec}</span>
        <span class="badge ${r.rbStats.wrong?'badge-warn':''}">${r.rbStats.wrong} mục chờ sửa</span>
      </div>
      ${r.topWeakGrammar.length?`<div class="stack" style="gap:6px"><span class="sm mut">Chủ điểm Ngữ pháp có lỗi sai gần đây (nhấn để mở thẳng bài học):</span><div class="row">${r.topWeakGrammar.map(g=>`<button type="button" class="btn sm" data-act="opengram" data-arg="${esc(g.id)}">${esc(g.title)} (${g.wrong}/${g.attempts} sai${g.smallSample?' · cần theo dõi thêm':''})</button>`).join('')}</div></div>`:`<p class="sm mut" style="margin:0">Chưa ghi nhận chủ điểm Ngữ pháp bị sai — làm trắc nghiệm trong mục Ngữ pháp hoặc Ôn tập để Buddy theo dõi tự động.</p>`}
      <div class="row">
        <button type="button" class="btn p sm" data-act="focusreview" data-arg="${esc(r.topWeakGrammar[0]?.id||'')}">Ôn câu &amp; từ đang yếu →</button>
        <button type="button" class="btn sm" data-act="focusvocabfill" data-arg="vocab">Luyện điền từ hay sai (${r.topWeakVocabCount}) →</button>
      </div>
    </div>
    <div class="grid g2">
      <div class="card tint stack" style="gap:6px">
        <b>Điểm làm tốt</b>
        ${r.strengths.length?`<ul class="report-list">${r.strengths.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="sm mut">${emptyEval}</p>`}
      </div>
      <div class="card tint stack" style="gap:6px">
        <b>Cần cải thiện</b>
        ${r.improvements.length?`<ul class="report-list">${r.improvements.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="sm mut">${emptyEval}</p>`}
      </div>
    </div>
    <div class="grid g2">
      <div class="card stack" style="gap:6px">
        <b>Vấn đề cần chú ý</b>
        ${r.warnings.length?`<ul class="report-list">${r.warnings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="sm mut">Chưa ghi nhận cảnh báo trong dữ liệu hiện có.</p>`}
      </div>
      <div class="card stack" style="gap:8px;border-color:#c6d5f5">
        <b>Gợi ý buổi học tiếp theo</b>
        <p class="sm">${esc(r.nextSuggestion.text)}</p>
        <div>${r.nextSuggestion.act?`<button type="button" class="btn p sm" data-act="${esc(r.nextSuggestion.act)}" data-arg="${esc(r.nextSuggestion.arg||'')}">${esc(r.nextSuggestion.label)} →</button>`:`<a class="btn p sm" href="${r.nextSuggestion.href}">${esc(r.nextSuggestion.label)} →</a>`}</div>
      </div>
    </div>
  </section>`;
}

function buildContextReply(low){
  const route=ctx.cur;
  if(route==='mocktest'){
    const p=mockAiPayload();
    if(isMockExamLocked()){
      return {mood:'listening',html:`<b>ROBOT BUDDY · CHẾ ĐỘ THI</b><br>Mình đang tạm khóa trong lúc bạn làm bài thi để đảm bảo công bằng. Sau khi nộp và xác nhận đáp án, mình sẽ mở lại và giải thích chi tiết từng câu!<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
    }
    if(p.review){
      const ansLtr=typeof p.answerIndex==='number'?String.fromCharCode(65+p.answerIndex):'';
      const ansTxt=ansLtr&&p.choices?.[p.answerIndex]?`<b>${ansLtr}. ${esc(p.choices[p.answerIndex])}</b>`:'';
      const expHtml=p.explanation?formatExplanationHtml({choices:p.rawChoices||p.choices,answerIndex:p.rawAnswerIndex??p.answerIndex,explanation:p.explanation},{perm:p.perm}):'<p class="sm mut">Câu này chưa có giải thích chi tiết.</p>';
      return {mood:'thinking',html:`<b>GIẢI THÍCH CÂU ĐANG XEM</b>${p.sentence?`<p class="sm" style="margin-top:4px"><i>${esc(p.sentence.slice(0,180))}</i></p>`:''}${ansTxt?`<p class="sm" style="margin-top:4px">Đáp án đúng: ${ansTxt}</p>`:''}<div class="exp-detail" style="margin-top:6px">${expHtml}</div><div class="row" style="margin-top:8px"><button class="btn sm" data-a="ai_handoff">✨ Hỏi sâu hơn</button><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
    }
  }
  if(route==='flashcards'){
    const f=getSession('flashcards');
    if(f&&f.flow==='progressive'&&f.items?.length){
      const slot=f.items[f.i];
      if(slot?.step==='study'){
        if(!slot.meaningOpen){
          return {mood:'curious',html:`<b>GỢI Ý THẺ ĐANG HỌC (CHƯA MỞ NGHĨA)</b><p class="sm" style="margin-top:4px">Loại từ: <b>${esc(slot.pos||'từ vựng')}</b> · Trình độ: <b>${esc(slot.cefr||'TOEIC')}</b>.</p><p class="sm" style="margin-top:4px">Hãy bấm <b>Nghe phát âm</b> để luyện tai, thử đoán nghĩa rồi bấm <b>Xem nghĩa tiếng Việt</b> nếu chưa biết trước khi kiểm tra nhé!</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
        }
        return {mood:'happy',html:`<b>ĐANG HỌC TỪ: ${esc(slot.word)}</b><p class="sm" style="margin-top:4px">Nghĩa: <b>${esc(slot.meaning||'')}</b></p>${slot.tip?`<p class="sm mut">Mẹo: ${esc(slot.tip)}</p>`:''}<p class="sm mut">Khi sẵn sàng, bấm <b>Tiếp tục học từ này · Kiểm tra →</b> để làm câu hỏi ngay.</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
      }
      if(slot?.step==='quiz'&&slot.quiz){
        const item=slot.quiz;
        if(!item.answered){
          return {mood:'curious',html:`<b>GỢI Ý FLASHCARD (KHÔNG LỘ ĐÁP ÁN)</b><p class="sm" style="margin-top:4px">Mức độ: <b>${esc(item.difficultyLabel||'Kiểm tra ghi nhớ')}</b> · Loại từ: <b>${esc(item.pos||'từ vựng')}</b> · Trình độ: <b>${esc(item.cefr||'TOEIC')}</b>.</p><p class="sm" style="margin-top:4px">Nếu chưa chắc, bạn có thể bấm nút <b>Xem lại nghĩa tiếng Việt</b> ngay trên thẻ (không tự khóa lựa chọn), còn nếu tự nhớ được thì box SRS sẽ tăng nhanh hơn!</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
        }
        return {mood:'thinking',html:`<b>GIẢI THÍCH TỪ VỪA TRẢ LỜI: ${esc(item.word)}</b><p class="sm" style="margin-top:4px">Nghĩa: <b>${esc(item.meaning)}</b></p>${item.tip?`<p class="sm mut">Mẹo: ${esc(item.tip)}</p>`:''}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
      }
    }
    if(f&&f.phase==='quiz'&&f.quiz?.items?.length){
      const item=f.quiz.items[f.quiz.queue?.[f.quiz.cursor]];
      if(item){
        if(!f.quiz.answered){
          return {mood:'curious',html:`<b>GỢI Ý FLASHCARD (KHÔNG LỘ ĐÁP ÁN)</b><p class="sm" style="margin-top:4px">Loại từ: <b>${esc(item.pos||'từ vựng')}</b> · Trình độ: <b>${esc(item.cefr||'TOEIC')}</b>.</p>${item.phonetic?`<p class="sm mut">Phát âm: ${esc(item.phonetic)}</p>`:''}<p class="sm" style="margin-top:4px">Bấm nút <b>Nghe</b> trên thẻ để nghe phát âm rồi chọn/nhập câu trả lời nhé!</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
        }
        return {mood:'thinking',html:`<b>GIẢI THÍCH TỪ VỪA TRẢ LỜI: ${esc(item.word)}</b><p class="sm" style="margin-top:4px">Nghĩa: <b>${esc(item.meaning)}</b></p>${item.tip?`<p class="sm mut">Mẹo: ${esc(item.tip)}</p>`:''}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
      }
    }
  }
  if(route==='review'){
    const r=getSession('review');
    if(r&&r.state==='active'&&r.queue?.[r.cursor]){
      const item=r.queue[r.cursor];
      if(!r.answered){
        return {mood:'thinking',html:`<b>GỢI Ý ÔN TẬP (CHƯA MỞ ĐÁP ÁN)</b><p class="sm" style="margin-top:4px">Nguồn: <b>${esc(item.sourceTitle||item.kind)}</b> · Mức ưu tiên: <b>${esc(item.tierLabel||'Ôn tập')}</b>.</p><p class="sm mut">Hãy tự nhớ hoặc nghe lại trước khi chọn. Nếu lỡ sai, câu sẽ tự quay lại để bạn làm lại đến khi đúng.</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
      }
      const title=item.itemType==='vocab'?item.word:(item.sourceTitle||'Câu ôn tập');
      const exp=item.itemType==='vocab'?`<p class="sm">Nghĩa: <b>${esc(item.meaning)}</b></p>`:formatExplanationHtml({choices:item.choices,answerIndex:item.answerIndex,explanation:item.explanation,answerExplanation:item.answerExplanation,choiceExplanations:item.choiceExplanations,grammarRule:item.grammarRule},{segs:(item.rawSegments||[]).map(t=>({text:t})),isPart1:!!item.isPart1,perm:item.perm});
      return {mood:'thinking',html:`<b>GIẢI THÍCH MỤC ĐANG ÔN: ${esc(title)}</b><div class="exp-detail" style="margin-top:6px">${exp}</div><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
    }
  }
  if(route==='grammar'){
    const g=contentAiPayload('grammar');
    if(g?.title){
      const tip=g.summary||g.explanation||'Chú ý dấu hiệu nhận biết thì, loại từ đứng trước/sau chỗ trống.';
      return {mood:'curious',html:`<b>NGỮ PHÁP ĐANG MỞ: ${esc(g.title)}</b>${g.formula?`<p class="sm" style="margin-top:4px"><code>${esc(g.formula)}</code></p>`:''}<p class="sm" style="margin-top:4px">${esc(String(tip).slice(0,220))}</p><p class="sm mut" style="margin-top:4px">Mẹo nhớ: làm ngay 5 câu trắc nghiệm bên dưới bài học — các câu sai sẽ tự vào Ngân hàng ôn tập.</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
    }
  }
  if(route==='listening'||route==='reading'){
    const p=contentAiPayload(route);
    if(p?.part||p?.question){
      const isLis=route==='listening';
      const tip=isLis?'Nghe trọn lượt từ đầu đến cuối, bắt từ khóa chính (ai, ở đâu, làm gì) và loại trừ các từ đồng âm gây nhiễu.':'Đọc câu hỏi trước để định vị từ khóa (tên riêng, ngày tháng, mục đích), sau đó mới quét đoạn văn.';
      return {mood:'thinking',html:`<b>${isLis?'NGHE HIỂU':'ĐỌC HIỂU'} · ${esc(p.part||'Đang luyện')}</b>${p.question?`<p class="sm" style="margin-top:4px"><i>${esc(p.question.slice(0,160))}</i></p>`:''}<p class="sm" style="margin-top:4px"><b>Mẹo làm bài:</b> ${tip}</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
    }
  }
  if((route==='dictionary'||route==='word')&&dictState?.opened){
    const w=dictState.opened;
    const ex=w.examples?.[0]?.en||w.example||'';
    return {mood:'excited',html:`<b>TỪ ĐANG XEM: ${esc(w.word)}</b> ${w.pos?`<span class="sm mut">(${esc(w.pos)})</span>`:''}<p class="sm" style="margin-top:4px">Nghĩa: <b>${esc(w.meaning_vi||w.vi||'')}</b></p>${ex?`<p class="sm mut" style="margin-top:4px">Ví dụ: <i>“${esc(ex)}”</i></p>`:''}<p class="sm" style="margin-top:4px">Mẹo ghi nhớ: đặt 1 câu ngắn gắn với bối cảnh văn phòng hoặc bấm <b>+ Ôn tập</b> để SRS nhắc lại đúng hạn.</p><div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/câu này|giải thích|tại sao|đáp án|bài này|từ này|ghi nhớ/.test(low)){
    return {mood:'curious',html:`Bạn hãy mở một <b>câu hỏi Thi thử (sau khi nộp)</b>, <b>bài Ngữ pháp</b>, <b>Flashcards</b>, <b>Ôn tập</b> hoặc <b>một từ trong Từ điển</b> rồi hỏi lại “Giải thích bài/câu này”, mình sẽ phân tích đúng nội dung bạn đang xem!<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  return null;
}

async function resolveCompanionReply(t){
  const low=t.toLowerCase();
  if(/bạn là ai|ai (tạo|làm ra|phát triển)|tác giả|who (are you|made)/i.test(t)){
    return {mood:'proud',html:'Mình là Robot Buddy của TOEIC Dictionary &amp; Workspace, do <b>Vũ Nguyễn Hoàng Phúc</b> phát triển.'};
  }
  if(/ngữ pháp yếu|điểm yếu|yếu nhất|lỗ hổng|phân tích lỗi/i.test(low)){
    const weak=getWeakTopicsSummary(ctx.progress);
    const wg=weak.weakGrammarTopics.slice(0,3);
    const ww=weak.weakWords.length;
    if(!wg.length&&!ww){
      return {mood:'curious',html:`Hiện tại chưa ghi nhận chủ điểm Ngữ pháp hay từ vựng bị sai nhiều! Hãy làm bài Ngữ pháp, Flashcards hoặc Thi thử để mình phân tích điểm yếu chính xác hơn.<div class="row" style="margin-top:8px"><a class="btn sm" href="#/grammar" data-a="link">Mở Ngữ pháp</a><button class="btn sm" data-a="topics">← Chủ đề khác</button></div>`};
    }
    const wgHtml=wg.length?`<ul class="report-list">${wg.map(g=>`<li><b>${esc(g.title)}</b> (${g.wrong}/${g.attempts} sai · ${g.right} đúng${g.smallSample?' · cần theo dõi thêm':''})</li>`).join('')}</ul>`:'<p class="sm mut">Chưa có lỗi ngữ pháp nổi bật.</p>';
    return {mood:'determined',html:`<b>BUDDY – PHÂN TÍCH ĐIỂM YẾU</b>${wgHtml}<p class="sm" style="margin-top:6px">Từ vựng cần củng cố (đã từng sai): <b>${ww}</b> từ.</p><div class="row" style="margin-top:8px">${wg[0]?`<button class="btn sm p" data-a="opengram" data-arg="${esc(wg[0].id)}">Mở bài ${esc(wg[0].title)}</button>`:''}<button class="btn sm" data-a="focusreview" data-arg="${esc(wg[0]?.id||'')}">Ôn câu yếu ngay</button><button class="btn sm" data-a="topics">← Chủ đề khác</button></div>`};
  }
  if(/báo cáo|tiến độ|thống kê|tổng kết/i.test(low)){
    const r=buildBuddyReportData(ctx.progress,ctx.stats,getSessions());
    const strong=r.strengths[0]||'Chưa đủ dữ liệu để đánh giá';
    const imp=r.improvements[0]||'Chưa phát hiện điểm nghẽn lớn';
    const rbAcc=r.weakSum.totals.accuracyPct!==null?`${r.weakSum.totals.accuracyPct}%`:'—';
    const rbRec=r.weakSum.totals.wrong>0?`${r.weakSum.totals.recoveryPct}%`:'—';
    return {mood:'proud',html:`<b>BUDDY – BÁO CÁO NHANH</b><br>• Từ vựng: <b>${r.s.total}</b> từ (${r.s.due} đến hạn)<br>• Ngân hàng ôn tập: <b>${r.rbStats.total}</b> mục · Chính xác: <b>${rbAcc}</b> · Phục hồi sai: <b>${rbRec}</b><br>• 7 ngày qua: <b>${r.weekMinutes} phút</b> · Huy hiệu: <b>${r.bd.unlocked}/${r.bd.total}</b><br>• Điểm tốt: ${esc(strong)}<br>• Cần chú ý: ${esc(imp)}<div class="row" style="margin-top:8px"><a class="btn sm p" href="#/buddy" data-a="link">Xem báo cáo đầy đủ</a><button class="btn sm" data-a="topics">← Chủ đề khác</button></div>`};
  }
  if(/câu này|giải thích|tại sao|đáp án|bài này|từ này|ghi nhớ|đang xem|hiện tại/i.test(low)){
    const ctxReply=buildContextReply(low);
    if(ctxReply)return ctxReply;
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
    const weak=getWeakTopicsSummary(ctx.progress);
    const step1=dueIds.length?`3 phút ôn tổng hợp <b>${Math.min(10,dueIds.length)} mục đến hạn/sai</b>`:'3 phút học <b>10 thẻ Flashcards + bài kiểm tra ghi nhớ</b>';
    const step2=weak.weakGrammarTopics[0]?`4 phút sửa bài Ngữ pháp yếu <b>“${esc(weak.weakGrammarTopics[0].title)}”</b>`:'4 phút làm <b>1 bài Nghe/Đọc ngắn</b>';
    return {mood:'determined',html:`<b>ROBOT BUDDY</b><br>Chào ${esc(greetName())}! Gợi ý 10 phút cho bạn:<br>• ${step1}<br>• ${step2}<br>• 3 phút xem lại giải thích các câu sai${minsLeft?`<br><span class="sm mut">Mục tiêu hôm nay còn ${minsLeft} phút nữa!</span>`:`<br><span class="sm" style="color:var(--ok)">Bạn đã đạt mục tiêu 20 phút hôm nay!</span>`}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/ôn từ|từ vựng|vocab|flash/i.test(low)){
    const weak=getWeakTopicsSummary(ctx.progress);
    const hasDue=dueIds.length>0||questionReviewStats().due>0;
    return {mood:'curious',html:`<b>ROBOT BUDDY</b><br>${hasDue?`Bạn đang có <b>${dueIds.length} từ đến hạn</b> và <b>${weak.weakWords.length} từ hay nhầm</b>. Ôn tập tổng hợp sẽ tự động trộn trắc nghiệm &amp; điền chữ cái để kiểm tra trí nhớ thực!`:`Bạn đã học <b>${s.learned||0}</b> từ (${s.mastered||0} từ thành thạo). Học phiên 10 thẻ Flashcards ngay — cuối phiên có bài test 10 câu kiểm tra ghi nhớ.`}<div class="row" style="margin-top:8px"><a class="btn sm p" href="#/${hasDue?'review':'flashcards'}" data-a="link">${hasDue?'Mở Ôn tập tổng hợp':'Học 10 thẻ mới'}</a><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  if(/thi thử|mock|điểm|sai|buồn|nản|khó/i.test(low)){
    const last=ctx.progress?.mockHistory?.[0];
    const mood=/buồn|nản|khó|sai/i.test(low)?'empathetic':'determined';
    const msg=last?`Lần thi gần nhất bạn đạt <b>${last.good}/${last.total}</b>. `:'';
    return {mood,html:`<b>ROBOT BUDDY</b><br>${msg}Các câu trả lời sai trong Thi thử đã được đưa vào <b>Ôn tập tổng hợp</b> để nhắc lại ngắt quãng. Bạn có thể làm 20 câu Part 5 hoặc vào Ôn tập để sửa dứt điểm từng lỗi!<div class="row" style="margin-top:8px"><a class="btn sm" href="#/review" data-a="link">Ôn lại câu sai</a><a class="btn sm" href="#/mocktest" data-a="link">Mở Thi thử</a><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  const faqHit=(rLib?.faq||[]).find(f=>(f.keywords||[]).some(kw=>low.includes(String(kw).toLowerCase())));
  if(faqHit){
    return {mood:'proud',html:`${esc(faqHit.answer)}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
  }
  const fallbackCtx=buildContextReply(low);
  if(fallbackCtx)return fallbackCtx;
  return {mood:'curious',html:`Mình chưa có kịch bản sâu cho câu này, nhưng bạn có thể hỏi về <b>điểm yếu ngữ pháp</b>, <b>giải thích câu/bài đang xem</b>, <b>báo cáo học tập</b>, <b>kế hoạch 10 phút</b>, <b>ôn từ vựng</b>, <b>thi thử</b> — hoặc mở Google AI:<div class="row" style="margin-top:8px"><button class="btn sm" data-a="ai_handoff">✨ Hỏi Google AI</button><button class="btn sm" data-a="topics">← Chọn chủ đề khác</button></div>`};
}

export function initBuddy(){
  fab=document.createElement('button');fab.className='fab';fab.dataset.state='happy';fab.setAttribute('aria-label','Mở Robot Buddy');fab.setAttribute('aria-haspopup','dialog');
  fab.innerHTML=mascot(68,'happy');
  bubble=document.createElement('div');bubble.className='buddy-bubble';bubble.hidden=true;bubble.setAttribute('role','status');
  chat=document.createElement('section');chat.className='chat';chat.hidden=true;chat.setAttribute('role','dialog');chat.setAttribute('aria-label','Robot Buddy');
  chat.innerHTML=`<header><span class="ico">${mascot(30,'happy')}</span><div class="grow"><b>Robot Buddy</b><div class="sm mut">Bạn đồng hành luyện TOEIC</div></div><button class="btn ic" data-a="close" aria-label="Đóng trò chuyện">✕</button></header><div class="conv" role="log" aria-live="polite"></div><form><input class="field" name="q" autocomplete="off" aria-label="Nhập tin nhắn" placeholder="Nhập tin nhắn…" enterkeyhint="send"><button class="btn p" aria-label="Gửi tin nhắn">➤</button></form>`;
  document.body.append(fab,bubble,chat);conv=chat.querySelector('.conv');

  const quickButtons=[
    {label:'Giải thích bài/câu đang xem',q:'Giải thích bài đang xem'},
    {label:'Buddy – Báo cáo học tập',q:'Báo cáo học tập'},
    {label:'Phân tích điểm yếu ngữ pháp',q:'Ngữ pháp yếu'},
    {label:'Ôn từ vựng hôm nay',q:'Ôn từ vựng hôm nay'}
  ];
  const renderHome=()=>{
    conv.innerHTML=`<div class="sm mut" style="text-align:center;font-weight:700;font-size:.7rem;letter-spacing:.06em">HÔM NAY</div>`;
    add(`<b>Chào ${esc(greetName())}! Mình là Buddy.</b><p class="sm" style="margin-top:4px">Bạn muốn xem báo cáo học tập, phân tích điểm yếu, giải thích bài đang xem hay ôn tập?</p><div class="sm mut" style="margin-top:10px;font-weight:700;font-size:.7rem;letter-spacing:.06em">BẮT ĐẦU NHANH</div><div class="buddy-quick">${quickButtons.map(x=>`<button type="button" class="buddy-qbtn" data-q="${esc(x.q)}"><span>${esc(x.label)}</span><span>→</span></button>`).join('')}</div>`);
  };
  renderHome();
  robotLibrary().then(lib=>{rLib=lib}).catch(()=>{});

  const ask=async t=>{
    const seq=++askSeq;
    lastQ=t;
    resetIdleWatch();
    add(esc(t),true);
    setState('thinking');
    const botMsg=add(isReduced()?'...':'<span class="thinking-dots" role="status" aria-label="Đang suy nghĩ"><i></i><i></i><i></i></span>');
    const res=await resolveCompanionReply(t);
    if(isReduced()){
      botMsg.innerHTML=res.html;
      if(seq===askSeq){
        setState(res.mood);
        setTimeout(()=>{if(seq===askSeq&&fab.dataset.state===res.mood)setState('happy')},1200);
      }
      return;
    }
    setTimeout(()=>{
      botMsg.innerHTML=res.html;
      conv.scrollTop=conv.scrollHeight;
      if(seq===askSeq){
        setState(res.mood);
        setTimeout(()=>{if(seq===askSeq&&fab.dataset.state===res.mood)setState('happy')},1400);
      }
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
    else if(a==='link')shut(false);
    else if(a==='topics')renderHome();
    else if(a==='opengram'){shut(false);grammarFocusLesson(b.dataset.arg)}
    else if(a==='focusreview'){shut(false);reviewStartWithFocus(b.dataset.arg?{focusTopic:b.dataset.arg}:{})}
    else if(a==='ai_handoff')openGoogleAiHandoff(lastQ?`Tôi đang học TOEIC và muốn hỏi: ${lastQ}`:buildAiPrompt('general'));
  });
  chat.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();shut()}});
  chat.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.q,t=i.value.trim();if(t){ask(t);i.value=''}};
  syncBuddy();
  startIdleMonitor();
  setTimeout(()=>{
    if(isMockExamLocked()||ctx.cur==='welcome'||!isBubbleViewportAllowed())return;
    const due=(ctx.stats?.due)||0;
    const qDue=questionReviewStats().due||0;
    const totDue=due+qDue;
    if(totDue>0)showBuddyTip(`Chào ${greetName()}!`,`Bạn có ${totDue} mục (${due} từ · ${qDue} câu) đến hạn ôn tập hôm nay.`,'Ôn từ vựng hôm nay','Ôn từ vựng hôm nay','happy');
  },1800);
}

export function renderBuddySpecsAccordion(){
  const expressions=[
    {id:'happy',label:'Happy (Mặc định)',alias:'greeting, idle',trigger:'Mặc định, đóng chat, trả lời đúng đơn lẻ (right < 3), dừng/kết thúc Nghe (listening_stop), nhắc ôn từ khi khởi tạo.',status:'Hoạt động'},
    {id:'excited',label:'Excited (Hào hứng)',alias:'—',trigger:'Bắt đầu 10 thẻ Flashcards (flash_start), chào lưu hồ sơ (buddyGreetProfile), gợi ý Luyện nói.',status:'Hoạt động (biểu cảm cập nhật cả trên mobile; bubble ẩn <600px)'},
    {id:'laughing',label:'Laughing (Cười vui)',alias:'—',trigger:'Trả lời đúng liên tiếp từ 3 câu trở lên (rightStreak ≥ 3).',status:'Hoạt động (biểu cảm + bubble khi đủ điều kiện)'},
    {id:'curious',label:'Curious (Tò mò)',alias:'—',trigger:'Chọn mức Hơi nhớ trong Ôn tập SRS (curious), chọn từ trong Từ điển (dict_pick), hỏi về ôn từ vựng hoặc chưa khớp kịch bản chat.',status:'Hoạt động (chỉ đổi biểu cảm FAB, không hiện bubble)'},
    {id:'thinking',label:'Thinking (Suy nghĩ)',alias:'—',trigger:'Đang xử lý câu hỏi trong khung chat (ask) hoặc giải thích câu Thi thử/Nghe/Đọc.',status:'Hoạt động'},
    {id:'listening',label:'Listening (Đang nghe)',alias:'—',trigger:'Mở khung chat (openBuddy) hoặc phát/tiếp tục bài Nghe (listening_play); tự về happy khi dừng/kết thúc.',status:'Hoạt động (giữ listening khi pause, không giả định đã xong)'},
    {id:'empathetic',label:'Empathetic (Đồng cảm)',alias:'—',trigger:'Trả lời sai 1–2 câu, hoàn thành Nghe/Đọc < 40%, hoặc hỏi khi nản/sai trong Thi thử.',status:'Hoạt động'},
    {id:'sad',label:'Sad (Buồn / Động viên)',alias:'—',trigger:'Trả lời sai liên tiếp ≥ 3 câu (wrongStreak ≥ 3) hoặc nộp Thi thử < 45%.',status:'Hoạt động (hiển thị sau khi mock_submit mở khóa Thi thử)'},
    {id:'playfully_grumpy',label:'Playfully Grumpy (Hờn nhẹ)',alias:'—',trigger:'Người học không tương tác ≥ 110 giây (startIdleMonitor).',status:'Hoạt động (chỉ đánh dấu đã nhắc khi bubble thực sự hiển thị)'},
    {id:'determined',label:'Determined (Quyết tâm)',alias:'—',trigger:'Bắt đầu Thi thử (mock_start), hoàn thành Nghe/Đọc 40–69%, nộp Thi thử 45–74%, phát hiện điểm yếu ngữ pháp.',status:'Hoạt động (khóa FAB khi đang thi; mở khóa sau khi nộp)'},
    {id:'proud',label:'Proud (Tự hào)',alias:'responding',trigger:'Hoàn thành Flashcards/Ôn tập/Ngữ pháp, phục hồi câu sai, thành thạo từ, Nghe/Đọc ≥ 70%, nộp Thi thử ≥ 75%.',status:'Hoạt động'}
  ];
  const animations=[
    {name:'wave (.fab .arm)',detail:'Vẫy tay nhịp 2,4s lặp vô hạn khi FAB hiển thị; tự tắt khi .fab.exam-locked.'},
    {name:'pulseDot (.thinking-dots i)',detail:'Ba chấm nhấp nháy 0,9s khi Robot Buddy đang xử lý câu trả lời trong chat.'},
    {name:'pop (.chat, .buddy-bubble)',detail:'Hiệu ứng bật mở mượt khi hiện khung chat hoặc bong bóng nhắc học.'}
  ];
  const uiStates=[
    {name:'Mặc định (.fab)',detail:'Nút Robot 78×78px (mobile 52×52px) góc dưới phải; tự mở khóa lại sau khi nộp Thi thử.'},
    {name:'Hover / Active / Focus-visible',detail:'Hover nâng nhẹ FAB (-3px) và làm nổi nút chat/Accordion; Active thu nhẹ (.fab scale 0.95); Focus-visible hiện viền sáng #7aa2ff (tắt transform khi .exam-locked).'},
    {name:'Tạm khóa thi (.mini.focus-dim.exam-locked)',detail:'Chỉ bật khi Thi thử đang active hoặc paused (phần trả lời/tóm tắt): thu nhỏ, giảm mờ, tắt vẫy tay, chặn mở chat và ẩn đáp án.'},
    {name:'Đang trò chuyện (.chat)',detail:'Mở khung hội thoại cố định (FAB ẩn, html.chat-open bật).'},
    {name:'Bong bóng nhắc (.buddy-bubble)',detail:'Hiện tối đa 10 giây cạnh FAB trên màn hình ≥600×520px khi không đè nội dung; mobile chỉ đổi biểu cảm FAB.'},
    {name:'Đã tắt (prefs.buddy = false)',detail:'Ẩn hoàn toàn FAB, bubble và chat (hoặc khi ở màn hình chào #/welcome).'}
  ];
  const events=[
    {ev:'right',cond:'Đúng câu hỏi: ≥3 câu liên tiếp đổi mặt laughing + bubble; <3 câu đổi mặt happy.',status:'Hoạt động'},
    {ev:'wrong',cond:'Sai câu hỏi: ≥3 câu liên tiếp đổi mặt sad + bubble giải thích; <3 câu đổi mặt empathetic + bubble.',status:'Hoạt động'},
    {ev:'curious',cond:'Chuyển sang bước kiểm tra hoặc chọn mức Hơi nhớ; đổi biểu cảm FAB sang curious (không bật bubble).',status:'Hoạt động'},
    {ev:'flash_start',cond:'Bắt đầu phiên 10 từ Flashcards (học từng từ → kiểm tra từng từ); reset chuỗi đúng/sai, đổi mặt excited + bubble.',status:'Hoạt động'},
    {ev:'flash_done',cond:'Hoàn thành 10 từ & tổng kết độc lập/có gợi ý; đổi mặt proud + bubble nút xem báo cáo.',status:'Hoạt động'},
    {ev:'review_done',cond:'Hoàn thành lượt Ôn tập tổng hợp; đổi mặt proud + bubble nút xem báo cáo.',status:'Hoạt động'},
    {ev:'review_answered',cond:'Trả lời trong bài kiểm tra Flashcards hoặc Ôn tập tổng hợp (tăng chuỗi đúng nếu trả lời độc lập, hoặc chuyển review_wrong nếu sai).',status:'Hoạt động'},
    {ev:'review_wrong',cond:'Trả lời sai trong phiên ôn/kiểm tra; nhắc nhở mục sai sẽ quay lại cho đến khi làm đúng (empathetic / sad).',status:'Hoạt động'},
    {ev:'review_recovered',cond:'Làm lại và sửa đúng mục từng sai; chúc mừng phục hồi thành công (proud).',status:'Hoạt động'},
    {ev:'review_session_completed',cond:'Hoàn tất tổng kết phiên kiểm tra 10 từ hoặc Ôn tập tổng hợp; thông báo số câu đúng lần 1 & phục hồi.',status:'Hoạt động'},
    {ev:'vocab_mastered',cond:'Từ vựng tự nhớ độc lập đạt box thành thạo (≥ 5); ghi nhận và thông báo giữ lịch ôn ngẫu nhiên chống quên.',status:'Hoạt động'},
    {ev:'grammar_weakness_detected',cond:'Phát hiện bài Ngữ pháp có câu sai hoặc tỷ lệ thấp; nhắc mở lại bài & ôn tập (determined).',status:'Hoạt động'},
    {ev:'listening_play',cond:'Phát hoặc tiếp tục audio Listening; đổi FAB sang biểu cảm listening.',status:'Hoạt động'},
    {ev:'listening_stop',cond:'Dừng, kết thúc tự nhiên, lỗi audio hoặc chuyển bài/tuyến; đưa FAB từ listening về happy.',status:'Hoạt động'},
    {ev:'listening_done',cond:'Nộp bài Nghe; đổi biểu cảm + bubble theo tỷ lệ đúng (proud / determined / empathetic).',status:'Hoạt động'},
    {ev:'reading_done',cond:'Nộp bài Đọc; đổi biểu cảm + bubble theo tỷ lệ đúng (proud / determined / empathetic).',status:'Hoạt động'},
    {ev:'grammar_done',cond:'Đánh dấu xong bài Ngữ pháp; đổi mặt proud + bubble gợi ý luyện tiếp.',status:'Hoạt động'},
    {ev:'dict_pick',cond:'Chọn một từ trong Từ điển; đổi mặt curious (không bật bubble).',status:'Hoạt động'},
    {ev:'mock_start',cond:'Bắt đầu Thi thử; reset chuỗi, đổi mặt determined và bật trạng thái tạm khóa thi.',status:'Hoạt động'},
    {ev:'mock_submit',cond:'Nộp bài Thi thử thành công (COMPLETED); mở khóa FAB và hiện biểu cảm + bubble kết quả.',status:'Hoạt động'}
  ];
  const quickBtns=[
    'Giải thích bài/câu đang xem',
    'Buddy – Báo cáo học tập',
    'Phân tích điểm yếu ngữ pháp',
    'Ôn từ vựng hôm nay'
  ];
  return `<details class="card buddy-acc">
    <summary class="buddy-acc-sum">
      <div class="grow stack" style="gap:4px">
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
          <h3 style="margin:0">Robot Buddy 2.0 – Biểu cảm, hiệu ứng và tương tác</h3>
        </div>
        <p class="sm mut" style="margin:0">Khám phá các biểu cảm, hiệu ứng, trạng thái và cách Robot Buddy phân tích điểm yếu từ dữ liệu học tập thật.</p>
        <div class="chips" style="margin-top:4px">
          <span class="badge">${expressions.length} biểu cảm</span>
          <span class="badge">${animations.length} animation chính</span>
          <span class="badge">${events.length} sự kiện đã có handler</span>
          <span class="badge">${quickBtns.length} nút hỏi nhanh</span>
        </div>
      </div>
      <span class="buddy-acc-pill" aria-hidden="true"><span>Chi tiết</span><svg class="buddy-acc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>
    </summary>
    <div class="buddy-acc-body stack">
      <div class="stack" style="gap:8px">
        <h4>1. 11 biểu cảm Robot Buddy (SVG trực tiếp từ mascot.js)</h4>
        <div class="buddy-spec-grid">
          ${expressions.map(e=>`<div class="card tint buddy-expr-card"><div class="buddy-expr-top"><span class="buddy-expr-svg">${mascot(52,e.id)}</span><div class="grow"><b class="sm">${esc(e.label)}</b><div class="sm mut">Alias: ${esc(e.alias)}</div></div></div><p class="sm" style="margin:0">${esc(e.trigger)}</p><span class="sm mut">${esc(e.status)}</span></div>`).join('')}
        </div>
      </div>
      <div class="grid g2">
        <div class="card tint stack" style="gap:6px">
          <h4>2. Các hiệu ứng animation (${animations.length} chính)</h4>
          <ul class="report-list">${animations.map(a=>`<li><b>${esc(a.name)}:</b> ${esc(a.detail)}</li>`).join('')}</ul>
          <p class="sm mut" style="margin:0">Tự giảm còn 0,01ms khi bật <code>anim=off</code> hoặc <code>prefers-reduced-motion: reduce</code>.</p>
        </div>
        <div class="card tint stack" style="gap:6px">
          <h4>3. Trạng thái giao diện và vận hành</h4>
          <ul class="report-list">${uiStates.map(u=>`<li><b>${esc(u.name)}:</b> ${esc(u.detail)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="stack" style="gap:8px">
        <h4>4. ${events.length} sự kiện học tập đã có handler (buddyEvent)</h4>
        <div class="buddy-ev-grid">
          ${events.map(x=>`<div class="card tint stack" style="gap:4px;padding:10px 12px"><div class="row sp"><code>${esc(x.ev)}</code><span class="sm mut">${esc(x.status)}</span></div><p class="sm" style="margin:0">${esc(x.cond)}</p></div>`).join('')}
        </div>
      </div>
      <div class="grid g2">
        <div class="card tint stack" style="gap:6px">
          <h4>5. Bốn nút hỏi nhanh khi mở chat</h4>
          <ul class="report-list">${quickBtns.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>
        </div>
        <div class="card tint stack" style="gap:6px">
          <h4>6. Tương tác &amp; Trí tuệ học tập (Learning Intelligence)</h4>
          <ul class="report-list">
            <li><b>Theo ngữ cảnh đang mở:</b> Thi thử (đang khóa hoặc giải thích sau nộp), Flashcards (gợi ý không lộ đáp án trước khi trả lời), Ôn tập, Ngữ pháp, Nghe, Đọc, Từ đang xem ở Từ điển.</li>
            <li><b>Phân tích điểm yếu thật:</b> Đọc trực tiếp <code>questionReviewBank</code>, <code>progress.words</code>, <code>grammarScore</code> để chỉ ra chủ điểm ngữ pháp yếu, từ hay quên, xu hướng phục hồi và nút nhảy thẳng tới bài yếu.</li>
            <li><b>Chuyển tiếp mở rộng:</b> Nút <i>✨ Hỏi sâu hơn</i> / <i>✨ Hỏi Google AI</i> khi cần trợ giúp ngoài kịch bản.</li>
          </ul>
        </div>
      </div>
      <div class="grid g2">
        <div class="card tint stack" style="gap:6px">
          <h4>7. Điều kiện tự động xuất hiện và nhắc học</h4>
          <ul class="report-list">
            <li><b>Khi khởi tạo (sau 1,8 giây):</b> Tự hiện bubble nhắc ôn tập nếu có mục đến hạn và màn hình đủ rộng.</li>
            <li><b>Theo dõi nhàn rỗi (110 giây):</b> Kiểm tra mỗi 15 giây; chỉ đánh dấu đã nhắc khi bubble thực sự hiển thị (không đè nội dung, màn hình ≥600×520px).</li>
          </ul>
        </div>
        <div class="card tint stack" style="gap:6px">
          <h4>8. Điều kiện bị ẩn, tạm khóa hoặc giới hạn hiển thị</h4>
          <ul class="report-list">
            <li><b>Ẩn toàn bộ:</b> Tắt Robot Buddy trong Cài đặt (<code>prefs.buddy = false</code>) hoặc đang ở <code>#/welcome</code>.</li>
            <li><b>Tạm khóa thi:</b> Chỉ khóa khi Thi thử đang <code>active</code> hoặc <code>paused</code> (bước trả lời/tóm tắt); tự mở khóa ngay sau khi nộp bài (<code>COMPLETED</code>).</li>
            <li><b>Phản hồi biểu cảm vs Bubble:</b> Biểu cảm FAB vẫn cập nhật trên mobile (&lt;600px) với mọi sự kiện hợp lệ; riêng bubble chỉ hiện trên màn hình ≥600×520px và không đè lên nội dung chính.</li>
          </ul>
        </div>
      </div>
    </div>
  </details>`;
}
