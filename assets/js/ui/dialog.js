import {esc} from './util.js';
/** Accessible modal built on <dialog>: focus trap, Esc, backdrop click, scroll lock, focus restore. Resolves with data-v of the clicked button or 'cancel'. */
export function modal({title,html='',cls='',actions=[]}){
  return new Promise(res=>{
    const prev=document.activeElement,d=document.createElement('dialog'),id='dlg'+Math.random().toString(36).slice(2,7);
    d.className='dlg '+cls;d.setAttribute('aria-labelledby',id);
    d.innerHTML=`<header><h2 id="${id}">${esc(title)}</h2><button class="btn ic" data-v="cancel" aria-label="Đóng">✕</button></header><div class="bd">${html}</div>${actions.length?`<footer>${actions.map(a=>`<button class="btn ${a.k||''}" data-v="${a.v}">${esc(a.t)}</button>`).join('')}</footer>`:''}`;
    document.body.append(d);document.documentElement.classList.add('lock');
    d.addEventListener('click',e=>{const b=e.target.closest('[data-v],[data-close]');if(e.target===d||b)d.close(b?.dataset.v||'cancel')});
    d.addEventListener('close',()=>{document.documentElement.classList.remove('lock');const v=d.returnValue||'cancel';d.remove();prev?.isConnected&&prev.focus?.();res(v)});
    d.showModal();
  });
}
