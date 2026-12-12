import {esc} from './util.js';
const T={success:['✓','Thành công',3000],info:['ℹ','Thông tin',4000],warning:['⚠','Lưu ý',5000],error:['✕','Có lỗi',6000],offline:['⌁','Ngoại tuyến',0],reminder:['⏰','Nhắc học',6000],session:['⏸','Phiên học',6000]};
function syncToastSpace(){
  const reg=document.getElementById('toasts');if(!reg)return;
  const h=reg.children.length?Math.ceil(reg.getBoundingClientRect().height):0;
  document.documentElement.style.setProperty('--toast-h',h+'px');
  document.documentElement.classList.toggle('has-toasts',h>0);
}
export function toast({type='info',title,msg='',action,onAction,id}={}){
  const reg=document.getElementById('toasts');if(id)reg.querySelector(`[data-id="${id}"]`)?.remove();
  while(reg.children.length>=3)reg.firstElementChild.remove();
  const [g,def,ms]=T[type]||T.info,el=document.createElement('div');
  let dur=ms;if(action)dur=Math.max(ms,10000);if(type==='error'&&action)dur=0;
  el.className='toast t-'+type;el.dataset.id=id||'';el.setAttribute('role',type==='error'||type==='warning'?'alert':'status');
  el.innerHTML=`<span class="tg" aria-hidden="true">${g}</span><div class="tb"><b>${esc(title||def)}</b><span>${esc(msg)}</span></div>${action?`<button class="btn sm" data-a>${esc(action)}</button>`:''}<button class="x" aria-label="Đóng thông báo">×</button>`;
  let left=dur,t0=0,tm=null;
  const close=()=>{clearTimeout(tm);el.classList.add('out');setTimeout(()=>{el.remove();syncToastSpace()},160)};
  const run=()=>{if(!dur||tm)return;t0=Date.now();tm=setTimeout(close,left)},pause=()=>{if(tm){clearTimeout(tm);tm=null;left-=Date.now()-t0}};
  el.onmouseenter=el.onfocusin=pause;el.onmouseleave=el.onfocusout=run;
  el.querySelector('.x').onclick=close;el.querySelector('[data-a]')?.addEventListener('click',()=>{onAction?.();close()});
  reg.append(el);syncToastSpace();requestAnimationFrame(syncToastSpace);run();return {close};
}
