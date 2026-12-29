import {icon} from './ui/icons.js';
import {avatarSvg} from './ui/avatars.js';
import {$,esc,prefs,save,applyPrefs} from './ui/util.js';
import {toast} from './ui/toast.js';
import {NAV,routes,start,parent} from './router.js';
import {initApp,enterRoute,ctx,draw,openProfileModal,maybeShowStartupInstallNotice} from './modules/screens.js';
import {onSessionConflict,flushSessions,getSessionPersistenceStatus} from './modules/sessions.js';
import {mkDirty,mockSave} from './modules/learn.js';
import {writingDirty,writingSaveGuard} from './modules/content.js';
import {getActiveListeningDatasetInfo} from './data/loader.js';
import {RUNTIME_LISTENING_CAPABILITIES} from './modules/shared.js';
applyPrefs();
const ZOOM_KEYS=new Set(['+','=','-','_','0']);
const ZOOM_CODES=new Set(['Equal','Minus','Digit0','NumpadAdd','NumpadSubtract','Numpad0']);
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(ZOOM_KEYS.has(e.key)||ZOOM_CODES.has(e.code)))e.preventDefault();
},{capture:true});
document.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)e.preventDefault();
},{passive:false,capture:true});
for(const evt of ['gesturestart','gesturechange','gestureend']){
  document.addEventListener(evt,e=>{e.preventDefault()},{passive:false});
}
for(const evt of ['touchstart','touchmove']){
  document.addEventListener(evt,e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
}
const link=n=>`<a class="nv" href="#/${n[0]}" data-r="${n[0]}" data-close title="${n[1]}" aria-label="${n[1]}">${icon(n[2],18)}<span class="lb">${n[1]}</span></a>`;
const grp=(g,t)=>`<div class="gt lb">${t}</div>`+NAV.filter(n=>n[3]===g).map(link).join('');
const side=()=>`<div class="brand"><i class="brand-logo"><img src="./assets/icons/icon.svg" alt="" width="38" height="38"></i><span class="lb"><b>TOEIC Dictionary</b><small>&amp; Workspace</small></span></div>${grp('m','KHÔNG GIAN HỌC')}${grp('p','LUYỆN TOEIC')}<div class="push"></div>${grp('c','TRỢ LÝ &amp; CÀI ĐẶT')}`;
const L=['flashcards','roadmap','grammar','listening','reading','speaking','writing','mocktest'],C=['buddy','settings','data'];
document.getElementById('app').innerHTML=`<div class="shell${prefs.col?' col':''}" id="shell"><aside class="sb" aria-label="Điều hướng chính">${side()}</aside><button class="btn ic btn-col" id="col" aria-label="${prefs.col?'Mở rộng thanh bên':'Thu gọn thanh bên'}" aria-expanded="${!prefs.col}" title="${prefs.col?'Mở rộng':'Thu gọn'}">${prefs.col?'»':'«'}</button><div class="main"><header class="hdr">
<button class="btn ic btn-rail" id="menu" aria-label="Mở menu">☰</button><h2 id="ttl"></h2><span class="badge off" id="off" hidden>⌁ Ngoại tuyến</span><button class="btn ic" id="bell" aria-label="Thông báo">${icon('bell',18)}</button><button type="button" class="btn who-btn" id="who" aria-label="Chỉnh sửa hồ sơ người học">${avatarSvg(prefs.avatar,28)}<span>${esc(String(prefs.learnerName||'Người học').slice(0,10))}</span></button></header><main id="main" tabindex="-1"></main><footer class="app-footer"><span>Phát triển bởi <b>Vũ Nguyễn Hoàng Phúc</b> · TOEIC Dictionary &amp; Workspace · v2.96.18</span><span><a href="https://github.com/vuphuc1996/Toeic" target="_blank" rel="noopener noreferrer">GitHub</a></span></footer></div></div>
<nav class="bn" aria-label="Điều hướng nhanh"><a href="#/dashboard" data-r="dashboard">${icon('home',20)}Trang chủ</a><a href="#/dictionary" data-r="dictionary">${icon('book2',20)}Từ vựng</a><a href="#/review" data-r="review">${icon('rep',20)}Ôn tập</a><button data-sheet="L" aria-haspopup="dialog">${icon('route',20)}Học tập</button><button data-sheet="C" aria-haspopup="dialog">${icon('gear',20)}Cấu hình</button></nav>`;
const main=$('#main');
const setActive=()=>{const id=parent(ctx.cur);document.querySelectorAll('[data-r]').forEach(a=>{if(a.dataset.r===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});const setNavCurrent=(el,on)=>{if(!el)return;if(on)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')};setNavCurrent($('[data-sheet=L]'),L.includes(id));setNavCurrent($('[data-sheet=C]'),C.includes(id))};
async function sheet(btn,title,ids,cls='sheet'){btn.setAttribute('aria-expanded','true');const {modal}=await import('./ui/dialog.js');await modal({title,cls,html:ids.map(i=>link(NAV.find(n=>n[0]===i))).join('')});btn.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(b)sheet(b,b.dataset.sheet==='L'?'Học tập':'Cấu hình',b.dataset.sheet==='L'?L:C)});
$('#menu').onclick=()=>sheet($('#menu'),'Menu',NAV.map(n=>n[0]),'drawer');
$('#col').onclick=e=>{prefs.col=!prefs.col;save();$('#shell').classList.toggle('col',prefs.col);e.currentTarget.setAttribute('aria-expanded',!prefs.col);e.currentTarget.textContent=prefs.col?'»':'«';e.currentTarget.setAttribute('aria-label',prefs.col?'Mở rộng thanh bên':'Thu gọn thanh bên')};
$('#bell').onclick=()=>toast({type:'info',title:'Thông báo',msg:'Chưa có thông báo mới.'});
$('#who').onclick=()=>openProfileModal();
const net=()=>{const off=!navigator.onLine;$('#off').hidden=!off;if(off)toast({type:'offline',id:'net',title:'Ngoại tuyến',msg:'Các dữ liệu đã tải và lưu trên thiết bị vẫn có thể sử dụng.'});else toast({type:'success',id:'net',title:'Đã kết nối lại'})};
addEventListener('offline',net);addEventListener('online',net);if(!navigator.onLine)net();
const vv=window.visualViewport,setVV=()=>{const h=vv?vv.height:innerHeight,r=document.documentElement;r.style.setProperty('--vvh',h+'px');r.classList.toggle('kb',innerWidth<600&&innerHeight-h>150)};
vv?.addEventListener('resize',setVV);addEventListener('resize',setVV);setVV();

function hasUnsavedSessionInput(){return Boolean(mkDirty()||writingDirty())}
let pendingSwUpdate=false;
async function requestSafeReload(reason='sw-update'){
  if(hasUnsavedSessionInput()){
    const {modal}=await import('./ui/dialog.js');
    const st=getSessionPersistenceStatus();
    const isConflict=reason==='session-conflict'||Boolean(st.conflict);
    const ans=await modal({
      title:'Bạn có nội dung đang làm dở',
      html:`<p>${isConflict?'Phát hiện phiên bản dữ liệu mới hơn từ tab khác; lưu tự động bị tạm dừng để tránh ghi đè. Hãy sao chép hoặc lưu nháp trước khi tải lại.':'Bạn đang có bài viết hoặc bài thi thử chưa hoàn tất. Lưu nháp vào máy trước khi tải lại trang?'}</p>`,
      actions:isConflict
        ?[{t:'Ở lại để kiểm tra',v:'stay',k:'p'},{t:'Tải lại ngay',v:'reload',k:'d'}]
        :[{t:'Ở lại',v:'stay'},{t:'Lưu & Tải lại',v:'save_reload',k:'p'}]
    });
    if(ans==='save_reload'){
      try{writingSaveGuard()}catch{}
      try{mockSave()}catch{}
      await flushSessions().catch(()=>{});
      location.reload();
      return;
    }
    if(ans==='reload')location.reload();
    return;
  }
  location.reload();
}
function showSwUpdateNotice(source='sw-update'){
  pendingSwUpdate=true;
  toast({
    type:'info',
    id:'sw-update',
    title:'Đã sẵn sàng bản cập nhật mới',
    msg:hasUnsavedSessionInput()
      ?'Ứng dụng vừa cập nhật nền. Không tự động tải lại để bảo vệ bài đang làm dở của bạn.'
      :'Đã có phiên bản ứng dụng mới. Nhấn Tải lại để áp dụng đồng bộ.',
    action:'Tải lại ngay',
    onAction:()=>{requestSafeReload(source)}
  });
}
onSessionConflict(info=>{
  toast({
    type:'warning',
    id:'session-conflict',
    title:'Cần đồng bộ phiên làm việc',
    msg:info?.message||'Phát hiện cập nhật từ tab khác hoặc phiên bản cơ sở dữ liệu mới.',
    action:'Tải lại',
    onAction:()=>{requestSafeReload('session-conflict')}
  });
});
window.__twRuntimeGuard={
  hasUnsavedSessionInput,
  get pendingSwUpdate(){return pendingSwUpdate},
  requestSafeReload,
  showSwUpdateNotice,
  get listeningCapabilities(){return RUNTIME_LISTENING_CAPABILITIES},
  getActiveListeningDatasetInfo,
  displayPolicy:{
    mode:'fixed-scale-responsive',
    applicationZoomDisabled:true,
    browserZoomBestEffort:true,
    osMagnificationControllable:false
  }
};

await initApp(main);
start(async(to,prev)=>{await enterRoute(to,prev);$('#ttl').textContent=routes[to]?.title||'';document.title=(routes[to]?.title||'TOEIC Dictionary')+' · TOEIC Dictionary';setActive();main.focus({preventScroll:true});maybeShowStartupInstallNotice()});
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
  const hadController=Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(hadController)showSwUpdateNotice('controllerchange');
  });
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
    if(reg.waiting&&navigator.serviceWorker.controller)showSwUpdateNotice('sw-waiting');
    reg.addEventListener('updatefound',()=>{
      const nw=reg.installing;
      if(!nw)return;
      nw.addEventListener('statechange',()=>{
        if(nw.state==='installed'&&navigator.serviceWorker.controller)showSwUpdateNotice('sw-installed');
      });
    });
  }).catch(()=>{});
}
