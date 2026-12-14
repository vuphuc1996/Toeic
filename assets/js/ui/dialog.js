import {esc} from './util.js';
/** Accessible modal built on <dialog>: focus trap, Esc, backdrop click, scroll lock, focus restore, reduced-motion-aware exit transition. Resolves with data-v of the clicked button or 'cancel'. */
const noMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.anim==='off';
export function modal({title,html='',cls='',actions=[],hideClose=false}){
  return new Promise(res=>{
    const prev=document.activeElement,d=document.createElement('dialog'),id='dlg'+Math.random().toString(36).slice(2,7);
    let closing=false,navigated=false,downOnBackdrop=false;
    d.className='dlg '+cls;d.setAttribute('aria-labelledby',id);d.setAttribute('aria-modal','true');
    d.innerHTML=`<header><h2 id="${id}">${esc(title)}</h2>${hideClose?'':'<button class="btn ic" data-v="cancel" aria-label="Đóng">✕</button>'}</header><div class="bd">${html}</div>${actions.length?`<footer>${actions.map(a=>`<button class="btn ${esc(a.k||'')}" data-v="${esc(a.v)}">${esc(a.t)}</button>`).join('')}</footer>`:''}`;
    document.body.append(d);document.documentElement.classList.add('lock');
    const bgEls=['.sb','#col','.hdr','.app-footer','.bn','#main'].map(s=>document.querySelector(s)).filter(Boolean);
    bgEls.forEach(el=>{el.setAttribute('inert','')});
    const unlockBg=()=>{
      if(!document.querySelector('dialog[open]')){
        document.documentElement.classList.remove('lock');
        bgEls.forEach(el=>{
          if(!document.documentElement.classList.contains('onboarding-open')||el.id==='main')el.removeAttribute('inert');
        });
      }
    };
    const finishClose=(v='cancel',fromNav=false)=>{
      if(closing||!d.open)return;
      closing=true;navigated=fromNav;
      if(noMotion()){d.close(v);unlockBg();return}
      d.classList.add('closing');
      setTimeout(()=>{try{if(d.open){d.close(v);unlockBg();}}catch{}},75);
    };
    d.addEventListener('pointerdown',e=>{downOnBackdrop=e.target===d});
    d.addEventListener('click',e=>{
      const b=e.target.closest('[data-v],[data-close]');
      if(b){finishClose(b.dataset.v||'cancel',!!b.closest('a[href][data-close]'));return}
      if(e.target===d){
        const r=d.getBoundingClientRect(),out=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
        if(downOnBackdrop||out)finishClose('cancel',false);
      }
    });
    d.addEventListener('cancel',e=>{e.preventDefault();finishClose('cancel',false)});
    d.addEventListener('close',()=>{
      unlockBg();
      const v=d.returnValue||'cancel';
      d.remove();
      if(navigated){document.getElementById('main')?.focus({preventScroll:true})}
      else if(prev?.isConnected)prev.focus?.({preventScroll:true});
      res(v);
    });
    d.showModal();
  });
}
