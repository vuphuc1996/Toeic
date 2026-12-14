export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
const K='tw.prefs.v1';
export const prefs={buddy:true,anim:true,remind:false,size:100,col:false,mini:false,learnerName:'Người học',avatar:'fox'};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
export const save=()=>{try{localStorage.setItem(K,JSON.stringify(prefs))}catch{}};
export const applyPrefs=()=>{const h=document.documentElement;h.style.fontSize=prefs.size+'%';h.dataset.anim=prefs.anim?'on':'off'};
export const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
