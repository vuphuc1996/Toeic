// Application screen coordinator. Real content modules register their own routes.
import {routes,guards,reg} from '../router.js';
import {toast} from '../ui/toast.js';
import {prefs,save,applyPrefs,esc} from '../ui/util.js';
import {initBuddy,syncBuddy,openBuddy} from '../ui/buddy.js';
import {loadProgress,writeProgress,stats,emptyProgress,localDateKey} from '../data/progress.js';
import {idb} from '../data/store.js';
import {initSessions,getSessions,flushSessions,setSession,states} from './sessions.js';
import {dictLoad,dictTopics,dictQuery,dictFilter,dictPick,dictPage,dictReset,dictState} from './dictionary.js';
import {roadmapLoad,grammarLoad,listeningLoad,readingLoad,listeningStop,speakingStop,writingDirty,writingSaveGuard,writingSelect,writingInput,writingSave,writingRestore,writingClear,listeningPlay,listeningReplay,listeningPart,listeningNav,listeningRate,listeningAns,listeningQi,listeningConfirm,listeningSpeakTitle,listeningSpeakSegment,listeningSpeakQuestion,listeningSpeakChoice,listeningSpeakExplanation,readingPart,readingNav,readingAns,readingQi,readingConfirm,readingSpeakTitle,readingSpeakDocument,readingSpeakPassage,readingSpeakQuestion,readingSpeakChoice,readingSpeakExplanation,speakingStart,speakingClear} from './content.js';
import {flashStart,flashFlip,flashNext,flashPause,flashResume,reviewStart,reviewReveal,reviewNext,reviewPause,mockReload,mockStart,mockAns,mockGo,mockPrev,mockNext,mockMark,mockSubmit,mockBack,mockConfirm,mockReset,mockPause,mkDirty} from './learn.js';

export const ctx={view:null,cur:'dashboard',progress:emptyProgress(),stats:null,p5:[]};
let booted=false;
export function redraw(){if(ctx.view&&routes[ctx.cur])ctx.view.innerHTML=routes[ctx.cur].render()}
export function draw(fresh=false){if(!ctx.view||!routes[ctx.cur])return;redraw();if(fresh){ctx.view.classList.remove('enter');ctx.view.classList.add('pre');void ctx.view.offsetWidth;ctx.view.classList.add('enter');requestAnimationFrame(()=>requestAnimationFrame(()=>ctx.view?.classList.remove('pre')))}}
export function stopSpeak(){listeningStop()}
export function bind(view){ctx.view=view;
 view.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.arg;
 const fn=actions[a];if(fn)fn(v,b);
 });
 view.addEventListener('input',e=>{const t=e.target;if(t.dataset.in==='dict')dictQuery(t.value);if(t.dataset.in==='gq'){ctx.grammarQuery=t.value;const ev=new CustomEvent('grammar-query',{detail:t.value});view.dispatchEvent(ev)}if(t.dataset.in==='wr')writingInput(t.value)});
 view.addEventListener('change',e=>{const t=e.target;if(t.id==='imp'&&t.files?.[0])importBackup(t.files[0])});
}
const dayLabels=['CN','T2','T3','T4','T5','T6','T7'];
function dashboard(){
 const s=ctx.stats||stats(ctx.progress),today=localDateKey(),d=new Date(),week=[];
 for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);week.push({key:localDateKey(x),label:dayLabels[x.getDay()],mins:ctx.progress.days[localDateKey(x)]||0})}
 const max=Math.max(1,...week.map(x=>x.mins)),total=Object.values(ctx.progress.days).reduce((a,b)=>a+(Number(b)||0),0);
 const roadmap=Object.keys(ctx.progress.roadmap||{}).length;
 return `<div class="page-h"><div><h1>Tổng quan học tập</h1><p class="mut">Tổng hợp từ dữ liệu học tập đã lưu trên thiết bị.</p></div></div>
 <div class="grid dash">
 <section class="card dark a7 stack"><h3>Tiến độ từ vựng</h3><div class="row sp"><div><span class="big">${s.total}</span><span class="mut"> mục từ đã học</span></div><span class="sm mut">${s.mastered} từ thành thạo</span></div><div class="row sp sm"><span>Đã ghi nhận học</span><b>${s.learned}</b></div><div class="row sp sm"><span>Tổng lượt ôn</span><b>${s.totals?.reviews||0}</b></div></section>
 <section class="card a5 stack"><h3>Mục tiêu hôm nay</h3><div class="row nw"><div class="ring"><div><b style="font-size:1.8rem">${s.todayMinutes}</b><div class="sm mut">phút học</div></div></div><div class="stack"><b>${s.due} từ đến hạn</b><span class="sm mut">Số liệu lấy từ tiến độ đã lưu.</span><a class="btn p" href="#/review">Mở ôn tập</a></div></div></section>
 <section class="card a7"><div class="row sp"><h3>Hoạt động 7 ngày</h3><span class="sm mut">${total} phút tích lũy</span></div><div class="week">${week.map(x=>`<div><span>${x.mins||''}</span><i style="--v:${x.mins/max*100}%"></i><span>${x.label}</span></div>`).join('')}</div></section>
 <section class="card a5 stack"><h3>Tiến độ học tập</h3><div class="row sp"><span>Ngữ pháp</span><b>${Object.keys(ctx.progress.grammar||{}).length}</b></div><div class="row sp"><span>Lộ trình</span><b>${roadmap}</b></div><div class="row sp"><span>Ngày có hoạt động</span><b>${Object.keys(ctx.progress.days).length}</b></div></section>
 <section class="a12 stack"><div class="row sp"><h3>Bắt đầu học</h3><span class="sm mut">Dữ liệu thật · cập nhật tại chỗ</span></div><div class="grid g4">${[['dictionary','Từ điển','book2'],['flashcards','Flashcards','cards'],['review','Ôn tập','rep'],['grammar','Ngữ pháp','gram'],['listening','Nghe','lis'],['reading','Đọc','read'],['roadmap','Lộ trình','route'],['mocktest','Thi thử','test']].map(x=>`<a class="card link" href="#/${x[0]}">${x[1]}</a>`).join('')}</div></section>
 </div>`;
}
reg('dashboard',{title:'Tổng quan học tập',render:dashboard});
reg('buddy',{title:'Robot Buddy',render:()=>`<div class="page-h"><div><h1>Robot Buddy</h1><p class="mut">Trợ lý theo kịch bản có sẵn trên thiết bị.</p></div></div><section class="card stack"><p>Robot Buddy hỗ trợ điều hướng nhanh đến các chức năng học tập. Không có kết nối chatbot AI trực tuyến trong phiên bản này.</p><button class="btn p" data-act="openbuddy">Mở Robot Buddy</button></section>`});
reg('settings',{title:'Cài đặt',render:()=>`<div class="page-h"><div><h1>Cài đặt</h1><p class="mut">Tùy chỉnh giao diện và trải nghiệm trên thiết bị.</p></div></div><div class="grid g2"><section class="card stack"><h3>Hiển thị</h3><div class="chips">${[100,112.5,125].map(n=>`<button class="chip" data-act="size" data-arg="${n}" aria-pressed="${prefs.size===n}">${n}%</button>`).join('')}</div><button class="btn" data-act="toggle" data-arg="buddy">Robot Buddy: ${prefs.buddy?'Bật':'Tắt'}</button><button class="btn" data-act="toggle" data-arg="anim">Hiệu ứng: ${prefs.anim?'Bật':'Tắt'}</button><button class="btn" data-act="toggle" data-arg="remind">Nhắc học: ${prefs.remind?'Bật':'Tắt'}</button></section><section class="card stack"><h3>Dữ liệu cá nhân</h3><p class="mut sm">Cài đặt lưu trong trình duyệt. Tiến độ và phiên học lưu bằng IndexedDB.</p><button class="btn" data-act="resetPrefs">Khôi phục cài đặt mặc định</button></section></div>`});
reg('data',{title:'Quản lý dữ liệu',render:()=>`<div class="page-h"><div><h1>Quản lý dữ liệu</h1><p class="mut">Sao lưu và khôi phục tiến độ học trên thiết bị.</p></div></div><div class="grid g2"><section class="card stack"><h3>Sao lưu</h3><p class="mut sm">Bao gồm cài đặt, tiến độ từ vựng và các phiên học đã lưu.</p><button class="btn p" data-act="export">Xuất bản sao lưu JSON</button><label class="btn">Khôi phục từ tệp<input id="imp" type="file" accept=".json,application/json" hidden></label></section><section class="card stack"><h3>Trạng thái kho dữ liệu</h3><div class="row sp"><span>Từ vựng</span><b>2.384</b></div><div class="row sp"><span>Ngữ pháp</span><b>154 bài</b></div><div class="row sp"><span>Bài nghe</span><b>335 mục</b></div><div class="row sp"><span>Bài đọc</span><b>162 mục</b></div><p class="sm mut">Số lượng theo manifest và các thư viện dữ liệu hiện có.</p></section></div>`});
const actions={
 async dletter(v){await dictFilter('letter',v)},dtopic(v){dictFilter('topic',v)},dpos(v){dictFilter('pos',({'Danh từ':'n','Động từ':'v','Tính từ':'adj','Trạng từ':'adv','Giới từ':'prep'}[v]||v))},dcefr(v){dictFilter('cefr',v)},dpage(v){dictPage(v)},dclr(){dictReset()},pick(v){dictPick(v)},speak(v){import('./shared.js').then(m=>m.speakWord(v))},
 async fstart(){await flashStart()},flip(){flashFlip()},async fnext(){await flashNext();await persistProgress()},fpause(){flashPause()},fresume(){flashResume()},
 async rstart(){await reviewStart()},rrev(){reviewReveal()},async rnext(v){await reviewNext(v);await persistProgress()},
 async mreload(){await mockReload()},mstart(){mockStart()},ans(v){mockAns(v)},goq(v){mockGo(v)},mprev(){mockPrev()},mnext(){mockNext()},mmark(){mockMark()},msubmit(){mockSubmit()},mback(){mockBack()},async mconfirm(){await mockConfirm()},mreset(){mockReset()},mpause(){mockPause()},
 rpart(v){readingPart(v)},rdprev(){readingNav(-1)},rdnext(){readingNav(1)},rdtitle(){readingSpeakTitle()},rddoc(v){readingSpeakDocument(v)},rdpassage(){readingSpeakPassage()},rdquestion(){readingSpeakQuestion()},rdchoice(v){readingSpeakChoice(v)},rdexplain(){readingSpeakExplanation()},rdans(v){readingAns(v)},rdqi(v){readingQi(v)},rdconfirm(){readingConfirm()},rdnqi(){readingQi(0)},
 lpart(v){listeningPart(v)},lprev(){listeningNav(-1)},lnext(){listeningNav(1)},lplay(){listeningPlay()},lreplay(){listeningReplay()},ltitle(){listeningSpeakTitle()},lseg(v){listeningSpeakSegment(v)},lquestion(){listeningSpeakQuestion()},lchoice(v){listeningSpeakChoice(v)},lexplain(){listeningSpeakExplanation()},lans(v){listeningAns(v)},lqi(v){listeningQi(v)},lconfirm(){listeningConfirm()},lnqi(){listeningQi(0)},lrate(v){listeningRate(parseFloat(v))},
 gcat(v){grammarCategory(v)},gsel(v){grammarSelect(v)},gclr(){grammarQuery('')},gdone(){const id=grammarDone();if(id)persistProgress().then(redraw)},gq(v){grammarQuery(v)},
 rlevel(v){roadmapLevel(v)},wsel(v){writingSelect(0)},wrestore(){writingRestore()},wsave(){writingSave()},wclr(){writingClear()},spstart(){speakingStart()},spstop(){speakingStop()},spclear(){speakingClear()},
 openbuddy(){openBuddy()},size(v){prefs.size=Number(v);save();applyPrefs();redraw()},toggle(k){prefs[k]=!prefs[k];save();applyPrefs();syncBuddy();redraw()},resetPrefs(){Object.assign(prefs,{buddy:true,anim:true,remind:false,size:100,col:false,mini:false});save();applyPrefs();syncBuddy();redraw()},export(){exportBackup()},toast(v){toast({type:v,msg:v})}
};
async function persistProgress(){await writeProgress(ctx.progress);ctx.stats=stats(ctx.progress)}
async function exportBackup(){
 await flushSessions();await persistProgress();
 const payload={app:'toeic-dictionary',version:2,exportedAt:new Date().toISOString(),prefs:{...prefs},progress:ctx.progress,sessions:getSessions()};
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='toeic-dictionary-backup.json';a.click();URL.revokeObjectURL(url);
 toast({type:'success',title:'Đã xuất bản sao lưu'});
}
async function importBackup(file){
 try{if(file.size>10*1024*1024)throw new Error('Tệp vượt quá 10 MB');const j=JSON.parse(await file.text());if(j.app!=='toeic-dictionary'||j.version!==2||!j.progress||!j.sessions)throw new Error('Cấu trúc bản sao lưu không hợp lệ');
  const p=j.progress;if(!p.words||!p.days||!p.totals)throw new Error('Thiếu dữ liệu tiến độ');
  if(j.prefs&&typeof j.prefs==='object'){Object.assign(prefs,j.prefs);save();applyPrefs()}
  await writeProgress(p);for(const [k,v] of Object.entries(j.sessions))setSession(k,v);await flushSessions();ctx.progress=p;ctx.stats=stats(p);syncBuddy();redraw();toast({type:'success',title:'Đã khôi phục dữ liệu'});
 }catch(e){toast({type:'error',title:'Không thể khôi phục',msg:e.message})}finally{file.value=''}
}
async function boot(){
 if(booted)return;booted=true;
 await initSessions();ctx.progress=await loadProgress();ctx.stats=stats(ctx.progress);
 await dictTopics();initBuddy();
 reg('dashboard',{title:'Tổng quan học tập',render:dashboard});
 const initial=location.hash.replace(/^#\/?/,'').split('?')[0]||'dashboard';
 if(initial==='dictionary'||initial==='word')await dictLoad();
 if(initial==='roadmap')await roadmapLoad();
 if(initial==='grammar')await grammarLoad();
 if(initial==='listening')await listeningLoad();
 if(initial==='reading')await readingLoad();
 if(initial==='mocktest')await mockReload();
}
export async function enterRoute(route,previous){
 if(previous==='listening'&&route!=='listening')stopSpeak();
 if(previous==='speaking'&&route!=='speaking')speakingStop();
 ctx.cur=route;
 const loaders={dictionary:dictLoad,roadmap:roadmapLoad,grammar:grammarLoad,listening:listeningLoad,reading:readingLoad,mocktest:mockReload};
 if(loaders[route]&&route!==previous){await loaders[route]();if(route==='dictionary')await dictTopics()}
 ctx.stats=stats(ctx.progress);draw(true);
}
export async function initApp(view){
 bind(view);await boot();
 guards.push({route:'flashcards',dirty:()=>false,label:'',save(){}},{route:'review',dirty:()=>false,label:'',save(){}},{route:'mocktest',dirty:()=>mkDirty(),label:'Bài thi thử đang làm dở.',save(){mockPause()}},{route:'writing',dirty:()=>writingDirty(),label:'Bài viết chưa lưu.',save(){writingSaveGuard()}});
}
