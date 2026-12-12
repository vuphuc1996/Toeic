import {icon} from './ui/icons.js';
import {$,prefs,save,applyPrefs,esc} from './ui/util.js';
import {toast} from './ui/toast.js';
import {modal} from './ui/dialog.js';
import {NAV,routes,start,parent} from './router.js';
import {bind,draw,ctx,stopSpeak} from './modules/screens.js';
import {initBuddy} from './ui/buddy.js';
applyPrefs();
const cur=()=>parent(ctx.cur);
const link=n=>`<a class="nv" href="#/${n[0]}" data-r="${n[0]}" data-close title="${n[1]}">${icon(n[2],18)}<span class="lb">${n[1]}</span></a>`;
const grp=(g,t)=>`<div class="gt lb">${t}</div>`+NAV.filter(n=>n[3]===g).map(link).join('');
const side=()=>`<div class="brand"><i class="brand-logo"><img src="./assets/icons/icon.svg" alt="" width="38" height="38"></i><span class="lb"><b>TOEIC Dictionary</b><small>& Workspace</small></span></div>${grp('m','KHÔNG GIAN HỌC')}${grp('p','LUYỆN TOEIC')}<div class="push"></div>${grp('c','TRỢ LÝ & CÀI ĐẶT')}`;
const L=['flashcards','roadmap','grammar','listening','reading','speaking','writing','mocktest'],C=['buddy','settings','data'];
document.getElementById('app').innerHTML=`<div class="shell${prefs.col?' col':''}" id="shell"><aside class="sb" aria-label="Điều hướng chính">${side()}</aside><div class="main"><header class="hdr">
<button class="btn ic btn-rail" id="menu" aria-label="Mở menu" aria-haspopup="dialog">☰</button><button class="btn ic btn-col" id="col" aria-label="Thu gọn thanh bên" aria-expanded="${!prefs.col}">«</button>
<h2 id="ttl"></h2><span class="badge off" id="off" hidden>⌁ Ngoại tuyến</span><button class="btn ic" id="bell" aria-label="Thông báo">${icon('bell',18)}</button><span class="row nw who"><span class="ico" style="border-radius:50%">${icon('user',17)}</span><span>Minh Anh</span></span></header><main id="main" tabindex="-1"></main></div></div>
<nav class="bn" aria-label="Điều hướng nhanh"><a href="#/dashboard" data-r="dashboard">${icon('home',20)}Trang chủ</a><a href="#/dictionary" data-r="dictionary">${icon('book2',20)}Từ vựng</a><a href="#/review" data-r="review">${icon('rep',20)}Ôn tập</a><button data-sheet="L" aria-haspopup="dialog" aria-expanded="false">${icon('route',20)}Học tập</button><button data-sheet="C" aria-haspopup="dialog" aria-expanded="false">${icon('gear',20)}Cấu hình</button></nav>`;
const main=$('#main');bind(main);
const mark=()=>{const id=cur();document.querySelectorAll('[data-r]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.r===id)&&a.setAttribute('aria-current','page'));document.querySelectorAll('[data-r]').forEach(a=>a.dataset.r!==id&&a.removeAttribute('aria-current'));
  $('[data-sheet=L]').toggleAttribute('aria-current',L.includes(id));$('[data-sheet=C]').toggleAttribute('aria-current',C.includes(id));
  document.querySelectorAll('[data-sheet][aria-current]').forEach(b=>b.setAttribute('aria-current','page'))};
async function sheet(btn,title,ids,cls='sheet'){btn?.setAttribute('aria-expanded','true');await modal({title,cls,html:ids.map(i=>link(NAV.find(n=>n[0]===i))).join('')});btn?.setAttribute('aria-expanded','false');mark()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(b)sheet(b,b.dataset.sheet==='L'?'Học tập':'Cấu hình',b.dataset.sheet==='L'?L:C)});
$('#menu').onclick=()=>sheet($('#menu'),'Menu',NAV.map(n=>n[0]),'drawer');
$('#col').onclick=e=>{prefs.col=!prefs.col;save();$('#shell').classList.toggle('col',prefs.col);e.currentTarget.setAttribute('aria-expanded',!prefs.col);e.currentTarget.setAttribute('aria-label',prefs.col?'Mở rộng thanh bên':'Thu gọn thanh bên')};
$('#bell').onclick=()=>toast({type:'info',title:'Chưa có thông báo mới',msg:'Nhắc học sẽ hiển thị tại đây (bản mẫu).'});
const net=()=>{const off=!navigator.onLine;$('#off').hidden=!off;if(off)toast({type:'offline',id:'net',title:'Bạn đang ngoại tuyến',msg:'Giao diện ứng dụng và các bài học mẫu trên thiết bị vẫn dùng được.'});else toast({type:'success',id:'net',title:'Đã kết nối lại'})};
addEventListener('offline',net);addEventListener('online',net);if(!navigator.onLine)net();
const vv=window.visualViewport,setVV=()=>{const h=vv?vv.height:innerHeight,r=document.documentElement;r.style.setProperty('--vvh',h+'px');r.classList.toggle('kb',innerWidth<600&&innerHeight-h>150)};
vv?.addEventListener('resize',setVV);addEventListener('resize',setVV);setVV();
start((to,prev)=>{if(prev==='listening'&&to!=='listening')stopSpeak();ctx.cur=to;$('#ttl').textContent=routes[to].title;document.title=routes[to].title+' · TOEIC Workspace';mark();draw(true);if(to!==prev)window.scrollTo(0,0);main.focus({preventScroll:true})});
initBuddy();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
}
