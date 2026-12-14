export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
const K='tw.prefs.v1';
export const prefs={buddy:true,anim:true,remind:false,size:100,col:false,mini:false,learnerName:'Người học',avatar:'fox',onboarded:false,pwaDismissed:false};
let savedSnapshot=null;
try{
  const raw=localStorage.getItem(K);
  if(raw){
    savedSnapshot=JSON.parse(raw);
    if(savedSnapshot&&typeof savedSnapshot==='object')Object.assign(prefs,savedSnapshot);
  }
}catch{}
export function hasLegacyClientData(){
  if(prefs.onboarded)return true;
  if(savedSnapshot&&typeof savedSnapshot==='object'){
    if(!('onboarded'in savedSnapshot))return true;
    if(savedSnapshot.learnerName&&savedSnapshot.learnerName!=='Người học')return true;
    if(savedSnapshot.avatar&&savedSnapshot.avatar!=='fox')return true;
    if(savedSnapshot.size&&Number(savedSnapshot.size)!==100)return true;
    if(savedSnapshot.col===true||savedSnapshot.remind===true||savedSnapshot.anim===false||savedSnapshot.buddy===false)return true;
    return !!savedSnapshot.onboarded;
  }
  try{
    if(localStorage.getItem('tw.sess.v1'))return true;
    if(localStorage.getItem('tw.sessions.mirror.v1')&&localStorage.getItem('tw.sessions.mirror.v1')!=='{}')return true;
  }catch{}
  return false;
}
export const save=()=>{try{localStorage.setItem(K,JSON.stringify(prefs))}catch{}};
export const applyPrefs=()=>{const h=document.documentElement;h.style.fontSize=prefs.size+'%';h.dataset.anim=prefs.anim?'on':'off'};
export const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
