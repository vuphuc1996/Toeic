// PWA installability controller: beforeinstallprompt, standalone detection, iOS Safari visual guide & desktop fallback.
import {esc,prefs,save} from './util.js';
import {toast} from './toast.js';
import {modal} from './dialog.js';

let deferredPrompt=null;
let installed=false;
let listenerBound=false;
let changeCb=null;

function detectStandalone(){
  try{
    return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  }catch{
    return false;
  }
}

function detectPlatform(){
  const ua=String(navigator.userAgent||'');
  const isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const isAndroid=/Android/i.test(ua);
  const isSafariIOS=isIOS&&/Safari/i.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  const isEdge=/Edg/i.test(ua);
  const isChrome=/Chrome|Chromium/i.test(ua)&&!isEdge;
  const isFirefox=/Firefox/i.test(ua);
  return {isIOS,isAndroid,isSafariIOS,isEdge,isChrome,isFirefox};
}

export function initPwa(onChange){
  changeCb=onChange||changeCb;
  installed=detectStandalone();
  if(listenerBound)return;
  listenerBound=true;

  addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    deferredPrompt=e;
    changeCb?.();
  });

  addEventListener('appinstalled',()=>{
    installed=true;
    deferredPrompt=null;
    prefs.pwaDismissed=true;
    save();
    toast({type:'success',title:'Đã cài đặt ứng dụng',msg:'TOEIC Dictionary đã được thêm vào thiết bị của bạn.'});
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

export function openPwaGuideModal(){
  const st=getPwaState();
  const iosHtml=`<div class="pwa-guide stack">
    <p class="sm mut">Trên iPhone / iPad, Safari chưa hỗ trợ hộp thoại cài tự động nên bạn thêm ứng dụng thủ công qua menu Chia sẻ. Giao diện nút có thể hơi khác tùy phiên bản iOS / iPadOS:</p>
    ${!st.isSafariIOS&&st.isIOS?`<div class="card warn sm">Bạn đang mở bằng trình duyệt khác. Hãy sao chép địa chỉ trang và mở bằng <b>Safari</b> để thấy tùy chọn Thêm vào Màn hình chính.</div>`:''}
    <ol class="pwa-steps">
      <li><span class="pwa-num">1</span><div><b>Mở ứng dụng bằng Safari</b><small class="mut">Đảm bảo đang truy cập đúng trang TOEIC Dictionary trên trình duyệt Safari.</small></div></li>
      <li><span class="pwa-num">2</span><div><b>Nhấn nút Chia sẻ (Share)</b><small class="mut">Chạm biểu tượng ô vuông có mũi tên hướng lên ${safariShareSvg()} trên thanh công cụ Safari (hoặc trong menu “⋯” ở một số phiên bản).</small></div></li>
      <li><span class="pwa-num">3</span><div><b>Chọn “Thêm vào Màn hình chính” (Add to Home Screen)</b><small class="mut">Cuộn danh sách tác vụ và chạm mục <i>Add to Home Screen / Thêm vào Màn hình chính</i>.</small></div></li>
      <li><span class="pwa-num">4</span><div><b>Kiểm tra “Open as Web App” &amp; chạm “Thêm” (Add)</b><small class="mut">Nếu phiên bản Safari hỗ trợ tùy chọn <i>Open as Web App / Mở dưới dạng ứng dụng web</i>, hãy giữ ở trạng thái bật trước khi chạm <b>Thêm (Add)</b> để mở toàn màn hình như ứng dụng độc lập.</small></div></li>
    </ol>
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
    ?'Ứng dụng đang chạy ở chế độ độc lập (PWA). Giao diện App Shell được cache qua Service Worker; tiến độ học lưu cục bộ trong IndexedDB; các tệp bài học JSON lớn cần được mở tải trước khi còn kết nối mạng.'
    :st.canPrompt
      ?'Thiết bị hỗ trợ cài đặt trực tiếp để mở nhanh từ màn hình chính. Lưu ý: App Shell hoạt động ngoại tuyến nhờ Service Worker, còn dữ liệu JSON chưa mở tải trước vẫn cần mạng lần đầu.'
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

export function renderPwaDashboardBanner(){
  const st=getPwaState();
  if(st.installed||prefs.pwaDismissed)return '';
  const cta=st.canPrompt?'Cài đặt ngay':(st.isIOS?'Hướng dẫn Safari iOS':'Cách cài đặt');
  return `<section class="card tint a12 pwa-banner" aria-label="Cài đặt ứng dụng">
    <div class="pwa-banner-row">
      <div class="pwa-banner-info">
        <img src="./assets/icons/icon.svg" alt="" width="40" height="40" style="border-radius:10px;flex:none">
        <div class="pwa-banner-text">
          <div class="pwa-banner-title"><b>Cài TOEIC Dictionary thành ứng dụng</b><span class="${st.badgeCls}">${esc(st.statusLabel)}</span></div>
          <p class="sm mut">${st.isIOS?'Thêm vào Màn hình chính trên Safari để học toàn màn hình và truy cập nhanh hơn.':'Mở nhanh từ màn hình chính/desktop và duy trì bộ đệm học ngoại tuyến mượt mà.'}</p>
        </div>
      </div>
      <div class="pwa-banner-actions">
        <button type="button" class="btn p sm" data-act="pwainstall">${esc(cta)}</button>
        <button type="button" class="btn sm" data-act="pwadismiss">Để sau</button>
      </div>
    </div>
  </section>`;
}

export function renderPwaOnboardingBox(){
  const st=getPwaState();
  if(st.installed)return `<div class="card tint sm row sp"><span><b>Ứng dụng đã cài đặt</b> · Sẵn sàng học toàn màn hình.</span><span class="badge badge-ok">Đã cài đặt</span></div>`;
  const btnLabel=st.canPrompt?'Cài đặt ứng dụng':(st.isIOS?'Hướng dẫn thêm vào Màn hình chính (iOS)':'Hướng dẫn cài đặt PWA');
  return `<div class="card tint stack" style="gap:8px">
    <div class="row sp"><b>Cài đặt ứng dụng (Tùy chọn)</b><span class="${st.badgeCls}">${esc(st.statusLabel)}</span></div>
    <p class="sm mut">Cài lên màn hình chính giúp truy cập 1 chạm và học ổn định khi mất mạng.</p>
    <div class="row"><button type="button" class="btn sm" data-act="pwainstall">${esc(btnLabel)}</button></div>
  </div>`;
}
