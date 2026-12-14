import {modal} from './ui/dialog.js';
import {toast} from './ui/toast.js';
export const NAV=[['dashboard','Trang chủ','home','m'],['dictionary','Từ điển','book2','m'],['flashcards','Flashcards','cards','m'],['review','Ôn tập ngắt quãng','rep','m'],['roadmap','Lộ trình học','route','m'],['grammar','Ngữ pháp','gram','p'],['listening','Nghe','lis','p'],['reading','Đọc','read','p'],['speaking','Nói','speak','p'],['writing','Viết','write','p'],['mocktest','Thi thử','test','p'],['buddy','Robot Buddy','user','c'],['settings','Cài đặt','gear','c'],['data','Quản lý dữ liệu','doc','c']];
export const routes={},guards=[];let cur='dashboard',defaultRoute='dashboard',bypass=false,prompting=false,onChange=()=>{};
export const reg=(id,def)=>routes[id]=def;
export const setDefaultRoute=id=>{defaultRoute=routes[id]?id:'dashboard'};
export const parent=id=>id==='word'?'dictionary':id;
const read=()=>{const r=location.hash.replace(/^#\/?/,'').split('?')[0];if(!r)return defaultRoute;return routes[r]?r:defaultRoute};
export const dirty=()=>guards.find(g=>g.dirty());
export const go=id=>{location.hash='#/'+id};
async function change(){
 const to=read(),g=dirty();
 if(!bypass&&g&&parent(to)!==g.route){history.replaceState(null,'','#/'+cur);if(prompting)return;prompting=true;
  try{const v=await modal({title:'Bạn đang học dở',html:`<p>${g.label}</p><p class="mut sm">Vị trí hiện tại sẽ được lưu nếu bạn chọn lưu và thoát.</p>`,actions:[{t:'Tiếp tục học',v:'stay',k:'p'},{t:'Lưu và thoát',v:'save'},{t:'Hủy',v:'cancel'}]});if(v==='save'){g.save?.();toast({type:'session',title:'Đã lưu vị trí'});bypass=true;location.hash='#/'+to;return}return}finally{prompting=false}}
 bypass=false;const prev=cur;cur=to;await onChange(to,prev);
}
export const start=cb=>{onChange=cb;addEventListener('hashchange',change);change()};
addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});
