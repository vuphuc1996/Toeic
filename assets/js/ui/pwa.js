// PWA installability controller: standalone check first, mobile/tablet/iPad browser install notification, iOS Safari visual guide & Android/Desktop prompt.
import {esc,prefs,save} from './util.js';
import {toast} from './toast.js';
import {modal} from './dialog.js';

let deferredPrompt=null;
let installed=false;
let listenerBound=false;
let changeCb=null;
let installModalOpen=false;

function detectStandalone(){
  try{
    return matchMedia('(display-mode: standalone)').matches
      ||matchMedia('(display-mode: fullscreen)').matches
      ||matchMedia('(display-mode: minimal-ui)').matches
      ||navigator.standalone===true;
  }catch{
    return false;
  }
}

function detectPlatform(){
  const ua=String(navigator.userAgent||'');
  const isIPad=/iPad/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1);
  const isIPhone=/iPhone|iPod/i.test(ua);
  const isIOS=isIPhone||isIPad;
  const isAndroid=/Android/i.test(ua);
  const isSafariIOS=isIOS&&/Safari/i.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  const isEdge=/Edg/i.test(ua);
  const isChrome=/Chrome|Chromium|CriOS/i.test(ua)&&!isEdge;
  const isFirefox=/Firefox|FxiOS/i.test(ua);
  let isTouchOnly=false;
  try{isTouchOnly=matchMedia('(hover: none) and (pointer: coarse)').matches}catch{}
  const minDim=Math.min(innerWidth||screen?.width||0,innerHeight||screen?.height||0);
  const isMobileOrTablet=isIOS||isAndroid||/webOS|BlackBerry|IEMobile|Opera Mini|Tablet|PlayBook|Silk/i.test(ua)||(isTouchOnly&&minDim<=1024);
  return {isIOS,isIPad,isIPhone,isAndroid,isSafariIOS,isEdge,isChrome,isFirefox,isMobileOrTablet};
}

export function initPwa(onChange){
  changeCb=onChange||changeCb;
  installed=detectStandalone();
  if(listenerBound)return;
  listenerBound=true;

  addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    deferredPrompt=e;
    syncOpenInstallModal();
    changeCb?.();
  });

  addEventListener('appinstalled',()=>{
    installed=true;
    deferredPrompt=null;
    prefs.pwaDismissed=true;
    save();
    toast({type:'success',title:'Đã cài đặt ứng dụng',msg:'Hãy mở TOEIC Dictionary từ Màn hình chính để sử dụng như ứng dụng độc lập.'});
    syncOpenInstallModal(true);
    changeCb?.();
  });

  try{
    matchMedia('(display-mode: standalone)').addEventListener?.('change',e=>{
      installed=e.matches||detectStandalone();
      changeCb?.();
    });
  }catch{}
}

export function getPwaState(){
  const standalone=installed||detectStandalone();
  const p=detectPlatform();
  const canPrompt=!!deferredPrompt&&!standalone;
  let statusKey='unsupported';
  let statusLabel='Chưa hỗ trợ cài đặt trực tiếp';
  let badgeCls='badge';

  if(standalone){
    statusKey='installed';
    statusLabel='Đã cài đặt';
    badgeCls='badge badge-ok';
  }else if(canPrompt){
    statusKey='installable';
    statusLabel='Có thể cài đặt';
    badgeCls='badge badge-ok';
  }else if(p.isIOS){
    statusKey='manual_ios';
    statusLabel='Cần hướng dẫn thao tác thủ công';
    badgeCls='badge badge-warn';
  }else if(p.isChrome||p.isEdge||p.isAndroid){
    statusKey='manual_browser';
    statusLabel='Cần hướng dẫn thao tác thủ công';
    badgeCls='badge';
  }

  return {
    installed:standalone,
    canPrompt,
    statusKey,
    statusLabel,
    badgeCls,
    ...p
  };
}

export async function triggerPwaInstall(){
  const st=getPwaState();
  if(st.installed){
    toast({type:'info',title:'Đã cài đặt',msg:'Ứng dụng đang chạy ở chế độ độc lập.'});
    return true;
  }
  if(deferredPrompt){
    try{
      await deferredPrompt.prompt();
      const choice=await deferredPrompt.userChoice;
      if(choice?.outcome==='accepted'){
        installed=true;
        deferredPrompt=null;
        prefs.pwaDismissed=true;
        save();
        changeCb?.();
        return true;
      }
      toast({type:'info',title:'Đã hoãn cài đặt',msg:'Bạn có thể cài đặt bất cứ lúc nào trong phần Cài đặt.'});
      return false;
    }catch{
      return openPwaGuideModal();
    }
  }
  return openPwaGuideModal();
}

export function dismissPwaBanner(){
  prefs.pwaDismissed=true;
  save();
  changeCb?.();
}

function safariShareSvg(){
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
}

function iosStepsHtml(st){
  return `${!st.isSafariIOS&&st.isIOS?`<div class="card warn sm">Bạn đang mở bằng trình duyệt khác. Hãy sao chép địa chỉ trang và mở bằng <b>Safari</b> để thêm ứng dụng ra Màn hình chính.</div>`:''}
    <ol class="pwa-steps">
      <li><span class="pwa-num">1</span><div><b>Mở ứng dụng bằng Safari</b><small class="mut">Đảm bảo đang truy cập TOEIC Dictionary bằng trình duyệt Safari trên iPhone / iPad.</small></div></li>
      <li><span class="pwa-num">2</span><div><b>Nhấn nút Chia sẻ (Share)</b><small class="mut">Chạm biểu tượng ô vuông có mũi tên hướng lên ${safariShareSvg()} trên thanh công cụ Safari (hoặc trong menu “⋯” ở một số phiên bản).</small></div></li>
      <li><span class="pwa-num">3</span><div><b>Chọn “Thêm vào Màn hình chính” (Add to Home Screen)</b><small class="mut">Cuộn danh sách tác vụ và chạm mục <i>Add to Home Screen / Thêm vào Màn hình chính</i>.</small></div></li>
      <li><span class="pwa-num">4</span><div><b>Kiểm tra “Open as Web App” &amp; chạm “Thêm” (Add)</b><small class="mut">Giữ bật tùy chọn <i>Open as Web App / Mở dưới dạng ứng dụng web</i> rồi chạm <b>Thêm (Add)</b> và mở từ biểu tượng ngoài Màn hình chính.</small></div></li>
    </ol>`;
}

function androidStepsHtml(st){
  return `<ol class="pwa-steps">
    <li><span class="pwa-num">1</span><div><b>Mở menu trình duyệt ${st.isEdge?'Edge':'Chrome'}</b><small class="mut">Chạm nút menu <b>⋮</b> (hoặc <b>…</b>) ở góc trình duyệt.</small></div></li>
    <li><span class="pwa-num">2</span><div><b>Chọn “Cài đặt ứng dụng” / “Thêm vào Màn hình chính”</b><small class="mut">Xác nhận cài đặt để tạo biểu tượng ứng dụng độc lập trên Màn hình chính.</small></div></li>
    <li><span class="pwa-num">3</span><div><b>Mở lại từ biểu tượng ứng dụng</b><small class="mut">Sau khi cài xong, hãy mở TOEIC Dictionary trực tiếp từ Màn hình chính để bỏ qua trình duyệt web.</small></div></li>
  </ol>`;
}

function buildMobileNoticeBody(st, justInstalled=false){
  if(justInstalled||st.installed){
    return `<div class="pwa-guide stack">
      <div class="pwa-hero-row">
        <img src="./assets/icons/icon.svg" alt="" width="44" height="44" style="border-radius:12px;flex:none">
        <div><b>Đã cài đặt TOEIC Dictionary</b><div class="sm mut">Ứng dụng đã sẵn sàng trên thiết bị của bạn.</div></div>
      </div>
      <div class="card tint sm">Vui lòng đóng tab trình duyệt này và <b>mở ứng dụng TOEIC Dictionary trực tiếp từ Màn hình chính</b> để sử dụng toàn màn hình, không cần dùng qua trình duyệt web.</div>
    </div>`;
  }
  const steps=st.isIOS
    ?iosStepsHtml(st)
    :st.canPrompt
      ?`<div class="card tint sm">Thiết bị hỗ trợ cài đặt trực tiếp chỉ với 1 chạm để mở như ứng dụng độc lập ngoài Màn hình chính.</div><div class="row"><button type="button" class="btn p blk" data-pwa-install="1">Cài đặt ứng dụng ngay</button></div>`
      :androidStepsHtml(st);
  return `<div class="pwa-guide stack">
    <div class="pwa-hero-row">
      <img src="./assets/icons/icon.svg" alt="" width="44" height="44" style="border-radius:12px;flex:none">
      <div><b>Cài ứng dụng vào Màn hình chính</b><div class="sm mut">Khuyên dùng trên Mobile / Tablet / iPad thay cho trình duyệt web.</div></div>
    </div>
    <p class="sm mut">Nếu bạn đã cài ứng dụng trước đó, hãy mở trực tiếp biểu tượng <b>TOEIC Dictionary</b> trên Màn hình chính. Nếu chưa cài, hãy thực hiện theo hướng dẫn bên dưới hoặc tiếp tục trên trình duyệt:</p>
    ${steps}
  </div>`;
}

function syncOpenInstallModal(justInstalled=false){
  if(!installModalOpen)return;
  const dlg=document.querySelector('dialog.pwa-mobile-notice[open]');
  if(!dlg)return;
  const bd=dlg.querySelector('.bd');
  if(bd)bd.innerHTML=buildMobileNoticeBody(getPwaState(),justInstalled);
  bindInstallActionInDialog(dlg);
}

function bindInstallActionInDialog(dlg){
  const btn=dlg?.querySelector('[data-pwa-install]');
  if(!btn)return;
  btn.onclick=async()=>{
    const ok=await triggerPwaInstall();
    if(ok)syncOpenInstallModal(true);
  };
}

export async function openMobileInstallNotice(){
  const st=getPwaState();
  if(st.installed||!st.isMobileOrTablet||installModalOpen)return 'skip';
  installModalOpen=true;
  try{
    const prom=modal({
      title:'Thông báo cài đặt ứng dụng',
      cls:'pwa-dlg pwa-mobile-notice',
      hideClose:true,
      html:buildMobileNoticeBody(st,false),
      actions:[{t:'Tiếp tục trên trình duyệt',v:'continue',k:'p'}]
    });
    const dlg=document.querySelector('dialog.pwa-mobile-notice[open]');
    if(dlg)bindInstallActionInDialog(dlg);
    return await prom;
  }finally{
    installModalOpen=false;
  }
}

export function openPwaGuideModal(){
  const st=getPwaState();
  const iosHtml=`<div class="pwa-guide stack">
    <p class="sm mut">Trên iPhone / iPad, Safari chưa hỗ trợ hộp thoại cài tự động nên bạn thêm ứng dụng thủ công qua menu Chia sẻ. Giao diện nút có thể hơi khác tùy phiên bản iOS / iPadOS:</p>
    ${iosStepsHtml(st)}
  </div>`;

  const desktopHtml=`<div class="pwa-guide stack">
    <p class="sm mut">Trình duyệt hiện chưa bật hộp thoại cài đặt tự động. Bạn vẫn có thể cài đặt nhanh như sau:</p>
    <ol class="pwa-steps">
      <li><span class="pwa-num">1</span><div><b>Trên Chrome / Edge máy tính</b><small class="mut">Nhìn bên phải thanh địa chỉ tìm biểu tượng <b>Cài đặt (màn hình có mũi tên)</b>, hoặc mở menu <b>⋮ / … → Lưu và chia sẻ / Ứng dụng → Cài đặt TOEIC Dictionary</b>.</small></div></li>
      <li><span class="pwa-num">2</span><div><b>Trên Android Chrome / Edge</b><small class="mut">Chạm menu <b>⋮</b> góc trên bên phải → chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào Màn hình chính</b>.</small></div></li>
      <li><span class="pwa-num">3</span><div><b>Trên iPhone / iPad (Safari)</b><small class="mut">Chạm nút <b>Chia sẻ</b> ${safariShareSvg()} → chọn <b>Thêm vào Màn hình chính</b> (và bật <i>Open as Web App</i> nếu hiển thị) → chạm <b>Thêm</b>.</small></div></li>
    </ol>
  </div>`;

  return modal({
    title:st.isIOS?'Hướng dẫn cài đặt trên iPhone / iPad':'Hướng dẫn cài đặt ứng dụng (PWA)',
    cls:'pwa-dlg',
    html:st.isIOS?iosHtml:desktopHtml,
    actions:[{t:'Đã hiểu',v:'ok',k:'p'}]
  });
}

export function renderPwaSettingsCard(){
  const st=getPwaState();
  const desc=st.installed
    ?'Ứng dụng đang chạy ở chế độ độc lập (PWA). Giao diện App Shell được cache qua Service Worker; tiến độ học lưu cục bộ trong IndexedDB. Chỉ các tệp dữ liệu JSON đã được tải và lưu vào bộ nhớ đệm (CacheStorage) mới dùng được ngoại tuyến sau khi đóng/mở lại ứng dụng (tùy hạn mức bộ nhớ trình duyệt).'
    :st.canPrompt
      ?'Thiết bị hỗ trợ cài đặt trực tiếp để mở nhanh từ màn hình chính. App Shell hoạt động ngoại tuyến nhờ Service Worker; chỉ các tệp dữ liệu JSON đã mở tải trước (được lưu trong CacheStorage) mới dùng được ngoại tuyến giữa các lần mở.'
      :st.isIOS
        ?'Safari trên iOS/iPadOS không hỗ trợ hộp thoại cài đặt tự động — hãy xem hướng dẫn 4 bước trực quan bên dưới.'
        :'Nếu nút cài đặt tự động chưa xuất hiện, hãy xem hướng dẫn cài đặt từ thanh địa chỉ hoặc menu trình duyệt.';
  const btnLabel=st.canPrompt?'Cài đặt ứng dụng ngay':(st.isIOS?'Xem hướng dẫn cài đặt trên iPhone / iPad':'Xem hướng dẫn cài đặt');
  return `<section class="card stack pwa-card">
    <div class="row sp">
      <div class="row" style="gap:10px">
        <img src="./assets/icons/icon.svg" alt="" width="36" height="36" style="border-radius:10px">
        <div><h3>Cài đặt ứng dụng (PWA)</h3><span class="sm mut">App Shell cache ngoại tuyến · dữ liệu JSON tải theo nhu cầu</span></div>
      </div>
      <span class="${st.badgeCls}">${esc(st.statusLabel)}</span>
    </div>
    <p class="sm mut">${esc(desc)}</p>
    <div class="row">
      ${st.installed?'':`<button type="button" class="btn ${st.canPrompt?'p':''}" data-act="pwainstall">${esc(btnLabel)}</button>`}
      ${st.canPrompt?`<button type="button" class="btn" data-act="pwaguide">Hướng dẫn iOS / Desktop</button>`:''}
    </div>
  </section>`;
}

export function renderPwaDashboardBanner(){return ''}
export function renderPwaOnboardingBox(){return ''}
