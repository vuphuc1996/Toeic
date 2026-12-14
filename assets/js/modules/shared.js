// Shared screen helpers and partials.
import {icon} from '../ui/icons.js';
import {esc} from '../ui/util.js';
import {toast} from '../ui/toast.js';
import {modal} from '../ui/dialog.js';
import {ctx} from './screens.js';

export const head=(t,s,x='')=>`<div class="page-h"><div><h1>${esc(t)}</h1><p class="mut">${esc(s)}</p></div>${x}</div>`;
export const demo=`<span class="badge">${icon('info',14)} Bản thử nghiệm</span>`;
export const chips=(n,l,c,act='chip')=>`<div class="chips" role="group" aria-label="${esc(n)}">${l.map(x=>`<button class="chip" aria-pressed="${x===c}" data-act="${act}" data-arg="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
export const bar=(p,l='')=>`<div class="bar" role="progressbar" aria-label="${esc(l)}" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" style="--v:${Math.min(100,Math.max(0,p))}%"><i></i></div>`;
export const empty=(t,m,b='')=>`<div class="empty card"><span class="ico">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p>${b}</div>`;
export const loading=m=>`<div class="empty card" role="status"><span class="sk" style="width:52px;height:52px;border-radius:50%"></span><b>${esc(m)}</b></div>`;
export const badData=(t,m)=>`<div class="empty card" role="alert"><span class="ico" style="background:#fde9e7;color:var(--err)">${icon('info',18)}</span><b>${esc(t)}</b><p class="mut sm wrap">${esc(m)}</p><button class="btn" data-act="retry">Thử lại</button></div>`;
export const lnk=(r,t,c='')=>`<a class="btn ${c}" href="#/${r}">${esc(t)}</a>`;

let tok=0;
export function speakWord(text,rate=1,{onDone,onErr,lang='en-US'}={}){
  const cur=++tok;
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
    onErr?.();toast({type:'error',title:'Không đọc được',msg:'Thiết bị này không hỗ trợ đọc thành tiếng.'});return false;
  }
  try{speechSynthesis.cancel()}catch{}
  const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;
  u.onend=()=>{if(cur===tok)onDone?.()};
  u.onerror=e=>{if(cur===tok)onErr?.(e)};
  try{speechSynthesis.speak(u);return true}catch(e){if(cur===tok)onErr?.(e);return false}
}
let speechPauseTimer=null;
function pickSpeakerProfile(item, voices){
  const sp=String(item?.speaker||'').toLowerCase(),g=String(item?.voice||'').toLowerCase();
  const enVoices=(voices||[]).filter(v=>/^en/i.test(v.lang||''));
  const fVoice=enVoices.find(v=>/female|samantha|victoria|karen|zira|aria|jenny|libby|google us english/i.test(v.name))||enVoices[0]||null;
  const mVoice=enVoices.find(v=>/male|daniel|alex|david|guy|ryan|mark|christopher|google uk english male/i.test(v.name))||enVoices[1]||enVoices[0]||null;
  const tVoice=enVoices[2]||enVoices.find(v=>v!==fVoice&&v!==mVoice)||enVoices[0]||null;
  if(g==='male'||/^(man|male|speaker b|speaker 2|mr\.)/i.test(sp))return {voice:mVoice,pitch:0.86};
  if(g==='female'||/^(woman|female|speaker a|speaker 1|ms\.|mrs\.)/i.test(sp))return {voice:fVoice,pitch:1.12};
  if(/speaker [c3]|manager|supervisor|clerk|receptionist/i.test(sp))return {voice:tVoice,pitch:1.04};
  return {voice:enVoices[0]||null,pitch:1.0};
}
export function speakSequence(parts,rate=1,{pauseMs=800,onDone,onErr,lang='en-US'}={}){
 const raw=Array.isArray(parts)?parts:[parts];
 const queue=raw.map(x=>typeof x==='object'&&x!==null?{text:String(x.text??'').trim(),speaker:x.speaker||'',voice:x.voice||'',pitch:x.pitch,pauseAfterMs:x.pauseAfterMs}: {text:String(x??'').trim()}).filter(x=>x.text);
 const cur=++tok;
 if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}
 if(!queue.length){onDone?.();return false}
 if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){
  onErr?.();toast({type:'error',title:'Không đọc được',msg:'Thiết bị này không hỗ trợ đọc thành tiếng.'});return false;
 }
 try{speechSynthesis.cancel()}catch{}
 const voices=(()=>{try{return speechSynthesis.getVoices()||[]}catch{return []}})();
 let i=0;
 const next=()=>{
  if(cur!==tok)return;
  if(i>=queue.length){onDone?.();return}
  const item=queue[i++];
  const u=new SpeechSynthesisUtterance(item.text);u.lang=lang;u.rate=rate;
  const prof=pickSpeakerProfile(item,voices);
  if(prof.voice)u.voice=prof.voice;
  u.pitch=typeof item.pitch==='number'?item.pitch:prof.pitch;
  const wait=typeof item.pauseAfterMs==='number'?item.pauseAfterMs:pauseMs;
  u.onend=()=>{if(cur!==tok)return;if(i<queue.length)speechPauseTimer=setTimeout(()=>{speechPauseTimer=null;next()},wait);else onDone?.()};
  u.onerror=e=>{if(cur===tok){if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}onErr?.(e)}};
  try{speechSynthesis.speak(u)}catch(e){if(cur===tok)onErr?.(e)}
 };
 next();return true;
}
export const stopSpeak=()=>{tok++;if(speechPauseTimer){clearTimeout(speechPauseTimer);speechPauseTimer=null}try{speechSynthesis?.cancel()}catch{}};

export function wordListItem(w,selectedId){
  const s0=w.senses?.[0]||{};
  return `<li><button class="item" data-act="pick" data-arg="${esc(w.id)}" ${selectedId===w.id?'aria-current="true"':''}><span class="grow wrap"><b>${esc(w.word)}</b> <span class="mut sm">${esc(w.phonetic?.us||'')}</span><small>${esc(s0.meaning_vi||'')}</small></span>${icon('arr',15)}</button></li>`;
}
export function detailCard(w){
  const senses=w.senses||[],ex=(w.examples||[]).slice(0,4);
  const tipText=w.tips||w.tip||'';
  const rawW=String(w.word||''),folded=rawW.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const hasAccent=folded!==rawW;
  const accentNote=hasAccent?(folded.toLowerCase()==='resume'?'Từ mượn tiếng Pháp (không dấu: resume). Phân biệt: résumé (danh từ = sơ yếu lý lịch/CV) ≠ resume (động từ tiếng Anh = tiếp tục).':`Từ có dấu / từ mượn (tìm không dấu: ${folded}).`):'';
  return `<article class="card stack" aria-label="Chi tiết từ: ${esc(w.word)}">
  <div class="row sp"><div class="grow"><h2 class="wrap">${esc(w.word)}</h2><div class="mut wrap">${esc(w.phonetic?.us||'')} ${w.phonetic?.uk?`· UK ${esc(w.phonetic.uk)}`:''} ${w._letter?`· ${esc(w._letter)}`:''}</div></div><span class="badge">${esc(w.cefr_level||'')}</span></div>
  <div class="chips" aria-label="Chủ đề">${(w.topics||[]).map(t=>`<span class="badge topic-tag">${esc(t)}</span>`).join('')}</div>
  <div><h3>Nghĩa</h3>${senses.map(s=>{const en=String(s.definition_en||'').trim(),vi=String(s.meaning_vi||'').trim();return `<div class="stack" style="gap:4px;margin-top:8px"><b class="sm">${esc(posLabel(s.pos))}</b><p class="wrap">${esc(vi)}</p>${en&&en!==vi?`<p class="mut sm wrap">${esc(en)}</p>`:''}</div>`}).join('')||'<p class="mut sm">Chưa có nghĩa trong dữ liệu.</p>'}</div>
  ${ex.length?`<div><h3>Ví dụ</h3>${ex.map(e=>`<div style="margin-top:8px"><p class="wrap">${esc(e.en)}</p><p class="mut sm wrap">${esc(e.vi)}</p></div>`).join('')}</div>`:''}
  ${accentNote?`<div class="card tint sm"><b>Nhận biết mặt chữ:</b> ${esc(accentNote)}</div>`:''}
  ${tipText?`<div><h3>Mẹo ghi nhớ</h3><p class="wrap sm">${esc(tipText)}</p></div>`:''}
  ${(w.collocations||[]).length?`<div><h3>Cụm từ thường đi kèm</h3><p class="wrap sm">${esc(w.collocations.join(' · '))}</p></div>`:''}
  ${(w.word_family||[]).length?`<div><h3>Họ từ</h3><p class="wrap sm">${esc(w.word_family.join(' · '))}</p></div>`:''}
  <div class="row"><button class="btn" data-act="speak" data-arg="${esc(w.word)}">${icon('lis',17,'currentColor')} Nghe phát âm</button>${inReview(w.id)?`<span class="badge" style="background:#e7f5ed;color:var(--ok)">✓ Đang trong bộ ôn tập</span>`:`<button class="btn p" data-act="addrev" data-arg="${esc(w.id)}">+ Thêm vào Ôn tập</button>`}<button class="btn" data-act="ai" data-arg="word">✨ Hỏi Google AI</button>${ctx.cur==='dictionary'?'<a class="btn" href="#/word">Mở toàn trang ↗</a>':''}</div>
  </article>`;
}
const inReview=id=>!!(ctx.progress?.words?.[id]);
const POS={n:'danh từ',noun:'danh từ',v:'động từ',verb:'động từ',adj:'tính từ',adjective:'tính từ',adv:'trạng từ',adverb:'trạng từ',phr:'cụm từ',phrase:'cụm từ',prep:'giới từ',preposition:'giới từ',conj:'liên từ',conjunction:'liên từ',pron:'đại từ',pronoun:'đại từ',det:'hạn định từ',determiner:'hạn định từ',interj:'thán từ',interjection:'thán từ'};
export const posLabel=p=>POS[p]||p||'';

export function buildAiPrompt(kind, data={}){
  if(kind==='word'&&data.word){
    const s0=data.senses?.[0]||{};
    const meaning=s0.meaning_vi||data.meaning_vi||'';
    const def=(s0.definition_en||data.definition_en||'').trim();
    const ex=data.examples?.[0]?.en||'';
    return `Hãy giải thích chi tiết từ vựng TOEIC "${data.word}" (${data.phonetic?.us||''}, CEFR ${data.cefr_level||''}).\nNghĩa: ${meaning}${def&&def!==meaning?'\nĐịnh nghĩa EN: '+def:''}${ex?'\nVí dụ: '+ex:''}\nHãy cho thêm 2 collocations hay gặp trong đề TOEIC, bẫy dễ nhầm và 1 câu ví dụ kèm dịch tiếng Việt.`;
  }
  if(kind==='grammar'&&data.title){
    return `Hãy giải thích ngắn gọn chủ điểm ngữ pháp TOEIC "${data.title}" (${data.level||''}).\nCông thức: ${data.formula||'N/A'}\nTóm tắt: ${data.summary||''}\nHãy nêu các dấu hiệu nhận biết nhanh trong TOEIC Part 5 và 2 ví dụ đối chiếu dễ nhầm.`;
  }
  if(kind==='listening'&&data.title){
    const segs=(data.segments||[]).map(s=>(s.speaker?s.speaker+': ':'')+s.text).join('\n');
    const q=data.question?`\nCâu hỏi hiện tại: ${data.question}\nCác lựa chọn: ${(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ')}`:'';
    return `Hãy phân tích bài luyện nghe TOEIC (${data.part||''}) "${data.title}".\nTranscript:\n${segs}${q}\nHãy giải thích từ khóa bẫy nghe và ngữ cảnh tình huống công sở.`;
  }
  if(kind==='reading'&&data.title){
    const txt=(data.passage||(data.documents||[]).map(d=>d.text||d.content||'').join('\n\n')).slice(0,1200);
    const q=data.question?`\nCâu hỏi hiện tại: ${data.question}\nCác lựa chọn: ${(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ')}`:'';
    return `Hãy phân tích bài đọc TOEIC (${data.part||''}) "${data.title}".\nNội dung trích dẫn:\n${txt}${q}\nHãy chỉ ra câu chứa thông tin trả lời, từ đồng nghĩa/paraphrase và giải thích chi tiết.`;
  }
  if(kind==='mocktest'&&data.sentence){
    const ch=(data.choices||[]).map((c,i)=>'ABCD'[i]+'. '+c).join(' | ');
    const ansInfo=data.review&&data.answerIndex!==undefined?`\nĐáp án đúng: ${'ABCD'[data.answerIndex]} (${data.choices?.[data.answerIndex]||''})\nGiải thích gốc: ${data.explanation||''}`:'\n(Đang làm bài: chỉ gợi ý phương pháp phân tích ngữ pháp/từ loại, chưa chốt đáp án.)';
    return `Hãy phân tích câu hỏi TOEIC:\n"${data.sentence}"\nLựa chọn: ${ch}${ansInfo}`;
  }
  return 'Tôi đang ôn luyện TOEIC (Từ vựng, Ngữ pháp, Nghe hiểu, Đọc hiểu). Hãy đóng vai trợ giảng TOEIC và hỏi tôi muốn luyện kỹ năng nào hôm nay.';
}

export function openGoogleAiHandoff(prompt, title='Mở Google AI'){
  const fullPrompt=String(prompt||'');
  const truncated=fullPrompt.length>1500;
  const url='https://www.google.com/search?udm=50&q='+encodeURIComponent(fullPrompt.slice(0,1500));
  let win=null;
  try{
    win=window.open(url,'_blank');
    if(win){try{win.opener=null}catch{}}
  }catch{}
  if(win){
    if(truncated){
      toast({type:'info',title:'Prompt vượt 1500 ký tự',msg:'Đường dẫn chỉ chứa 1500 ký tự đầu của prompt.'});
    }
    return Promise.resolve({url,prompt:fullPrompt,opened:true,truncated});
  }
  return modal({
    title,
    html:`<p class="mut sm">Trình duyệt đã chặn mở tab mới tự động. Bạn có thể mở liên kết bên dưới hoặc sao chép toàn bộ prompt.</p>
    ${truncated?`<p class="sm" style="color:var(--warn);margin-top:6px">Lưu ý: Prompt dài ${fullPrompt.length} ký tự; đường dẫn chỉ chứa 1500 ký tự đầu. Ô bên dưới và nút sao chép giữ nguyên toàn bộ nội dung gốc.</p>`:''}
    <textarea id="ai-prompt-box" class="field" readonly style="min-height:140px;margin-top:8px">${esc(fullPrompt)}</textarea>
    <div class="row" style="margin-top:10px">
      <a class="btn p" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-v="open">Mở Google AI ↗</a>
    </div>`,
    actions:[{t:'Sao chép toàn bộ prompt',v:'copy'},{t:'Đóng',v:'cancel'}]
  }).then(async v=>{
    if(v==='copy'){
      try{await navigator.clipboard?.writeText(fullPrompt);toast({type:'success',title:'Đã sao chép toàn bộ prompt'})}
      catch{toast({type:'info',title:'Hãy sao chép thủ công',msg:'Trình duyệt chưa cấp quyền clipboard.'})}
    }
    return {url,prompt:fullPrompt,opened:false,truncated};
  });
}

export const PART_DIRECTIONS={
  'Part 1':{
    en:'Directions: For each question in this part, you will hear four statements about a picture in your textbook. When you hear the statements, you must select the one statement that best describes what you see in the picture. Then find the number of the question on your answer sheet and mark your answer. The statements will not be printed in your test book and will be spoken only one time.',
    example:'Example. Look at the picture marked Example. A. He is reading a newspaper. B. He is typing on a laptop. C. He is watering a plant. D. He is opening a window. Statement B, He is typing on a laptop, is the best description of the picture, so you should select answer B.',
    vi:'Hướng dẫn Part 1: Bạn sẽ nghe 4 câu mô tả một bức ảnh (A, B, C, D). Chọn câu mô tả đúng nhất nội dung trong ảnh. Các câu sẽ không được in trên màn hình và chỉ đọc một lượt.'
  },
  'Part 2':{
    en:'Directions: You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only one time. Select the best response to the question or statement and mark the letter (A), (B), or (C) on your answer sheet.',
    example:'Example. Where is the meeting room? A. To meet the new director. B. It is the first room on the right. C. Yes, at two o clock. The best response to the question Where is the meeting room? is choice B, It is the first room on the right, so you should select answer B.',
    vi:'Hướng dẫn Part 2: Bạn sẽ nghe một câu hỏi hoặc câu nói và 3 câu phản hồi (A, B, C) bằng tiếng Anh. Cả câu hỏi lẫn 3 đáp án đều không in trên màn hình. Chọn phản hồi phù hợp nhất.'
  },
  'Part 3':{
    en:'Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.',
    example:'',
    vi:'Hướng dẫn Part 3: Bạn sẽ nghe các đoạn hội thoại giữa 2 đến 3 người, sau đó trả lời các câu hỏi về nội dung đã nghe. Đoạn hội thoại không in trên màn hình.'
  },
  'Part 4':{
    en:'Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.',
    example:'',
    vi:'Hướng dẫn Part 4: Bạn sẽ nghe các bài nói ngắn của một người nói, sau đó trả lời các câu hỏi về nội dung bài nói. Bài nói không in trên màn hình.'
  }
};

const LIS_TOPIC_MAP=[
  [/airport|flight/i,'Sân bay & Chuyến bay'],
  [/bank/i,'Ngân hàng & Tài chính'],
  [/construct/i,'Xây dựng & Kỹ thuật'],
  [/customer|service/i,'Chăm sóc khách hàng'],
  [/facilit|building/i,'Cơ sở vật chất & Tòa nhà'],
  [/financ|account/i,'Tài chính & Kế toán'],
  [/food|restaurant|hospitality/i,'Ẩm thực & Nhà hàng'],
  [/health/i,'Y tế & Sức khỏe'],
  [/hotel/i,'Khách sạn & Lưu trú'],
  [/hr|human|staff|training/i,'Nhân sự & Đào tạo'],
  [/it|tech|science/i,'Công nghệ & Kỹ thuật'],
  [/legal|contract/i,'Pháp lý & Hợp đồng'],
  [/ship|logistic|warehouse|inventory|supply/i,'Vận chuyển & Kho vận'],
  [/market|sales/i,'Tiếp thị & Bán hàng'],
  [/meeting|present/i,'Hội họp & Thuyết trình'],
  [/purchas|procure/i,'Thu mua & Đặt hàng'],
  [/retail|shop/i,'Bán lẻ & Mua sắm'],
  [/travel|transport/i,'Du lịch & Công tác'],
  [/weather|environ/i,'Thời tiết & Môi trường'],
  [/event/i,'Sự kiện & Lịch trình'],
  [/office|business|operat/i,'Văn phòng & Kinh doanh']
];
export function listeningTopicLabel(topic){
  const t=String(topic||'').trim();
  for(const [re,lbl] of LIS_TOPIC_MAP)if(re.test(t))return lbl;
  return t||'Tình huống công sở';
}

const PART_SPOKEN={'Part 1':'Part One','Part 2':'Part Two','Part 3':'Part Three','Part 4':'Part Four'};
const PART_CUE={
  'Part 1':'Now listen to the four statements.',
  'Part 2':'Now listen to the question and three responses.',
  'Part 3':'Now listen to the conversation.',
  'Part 4':'Now listen to the talk.'
};

export function buildListeningAudioParts(it, opts={}){
  if(!it)return [];
  const parts=[];
  const partName=String(it.part||'').trim();
  const dirObj=PART_DIRECTIONS[partName];
  if(opts.includeDirections && dirObj?.en){
    const dirBody=String(dirObj.en).replace(/^Directions:\s*/i,'').trim();
    const exBody=String(dirObj.example||'').replace(/^Example\.\s*/i,'').trim();
    parts.push({text:`${PART_SPOKEN[partName]||partName}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:500});
    parts.push({text:'Directions.',speaker:'Narrator',voice:'narrator',pauseAfterMs:650});
    if(dirBody)parts.push({text:dirBody,speaker:'Narrator',voice:'narrator',pauseAfterMs:1200});
    if(opts.includeExample!==false && exBody){
      parts.push({text:'Example.',speaker:'Narrator',voice:'narrator',pauseAfterMs:650});
      parts.push({text:exBody,speaker:'Narrator',voice:'narrator',pauseAfterMs:1250});
    }
    if(PART_CUE[partName]){
      parts.push({text:PART_CUE[partName],speaker:'Narrator',voice:'narrator',pauseAfterMs:1000});
    }
  }
  const segs=it.segments||[];
  if(partName==='Part 1'){
    segs.forEach((s,i)=>{
      const txt=String(s?.text||'').trim(),ltr='ABCD'[i]||String(i+1);
      if(txt){
        parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:650});
        parts.push({text:txt,speaker:s?.speaker||'Narrator',voice:s?.voice||'female',pauseAfterMs:1300});
      }
    });
    return parts;
  }
  if(partName==='Part 2'){
    segs.forEach((s,si)=>{
      const sents=String(s?.text||'').split(/(?<=[.!?])\s+/).filter(Boolean);
      sents.forEach((t,ti)=>parts.push({text:t,speaker:s?.speaker||'Speaker',voice:s?.voice||'female',pauseAfterMs:(si===segs.length-1&&ti===sents.length-1)?1100:600}));
    });
    const q0=(it.questions||[])[0];
    const ch=q0?.choices||[];
    const perm=Array.isArray(opts.perm)&&opts.perm.length===ch.length?opts.perm:ch.map((_,i)=>i);
    perm.forEach((oi,di)=>{
      const ctxt=String(ch[oi]||'').trim(),ltr='ABC'[di]||String(di+1);
      if(ctxt){
        parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:600});
        parts.push({text:ctxt,speaker:'Speaker',voice:di%2===0?'male':'female',pauseAfterMs:1100});
      }
    });
    return parts;
  }
  segs.forEach(s=>{
    const sents=String(s?.text||'').split(/(?<=[.!?])\s+/).filter(Boolean);
    sents.forEach((t,ti)=>parts.push({text:t,speaker:s?.speaker||'Speaker',voice:s?.voice||'',pauseAfterMs:ti===sents.length-1?750:450}));
  });
  if(opts.includeQuestions!==false && (it.questions||[]).length){
    (it.questions||[]).forEach((q,qi)=>{
      if(q?.question){
        parts.push({text:`Question ${qi+1}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:600});
        parts.push({text:q.question,speaker:'Narrator',voice:'narrator',pauseAfterMs:900});
      }
      (q?.choices||[]).forEach((c,ci)=>{
        const ltr='ABCD'[ci]||String(ci+1);
        if(c){
          parts.push({text:`${ltr}.`,speaker:'Narrator',voice:'narrator',pauseAfterMs:550});
          parts.push({text:c,speaker:'Narrator',voice:'narrator',pauseAfterMs:850});
        }
      });
    });
  }
  return parts;
}

export function formatExplanationHtml(q, opts={}){
  if(!q)return '';
  const fmt=opts.hlFn||esc;
  const segs=opts.segs||[],transList=opts.transList||[];
  const ch=q.choices||[];
  const perm=Array.isArray(opts.perm)&&opts.perm.length===ch.length?opts.perm:ch.map((_,i)=>i);
  const lines=perm.map((oi,di)=>{
    const ltr='ABCD'[di]||String(di+1);
    const isOk=oi===q.answerIndex,isUser=opts.userChoice===oi;
    const tag=isOk?'<span class="hl-ok">✓ Đáp án đúng</span>':isUser?'<span class="hl-cue">✕ Bạn chọn sai</span>':'<span class="mut">Loại trừ</span>';
    const txt=(opts.isPart1&&segs[oi]?.text)?segs[oi].text:ch[oi];
    const vi=(opts.isPart1&&transList[oi])?` <span class="mut">(${esc(transList[oi].replace(/^[A-D]\.\s*/,''))})</span>`:'';
    return `<div class="exp-line"><b>${ltr}.</b> ${esc(txt||'')}${vi} · ${tag}</div>`;
  }).join('');
  const rawExp=String(q.explanation||'').trim()
    .replace(/\s+(?=[A-D][\.:]\s)/g,'\n')
    .replace(/\s+(?=Đáp án\s+[A-D])/g,'\n');
  const expHtml=rawExp?`<div class="exp-detail">${rawExp.split(/\n+/).map(p=>`<p>${fmt(p)}</p>`).join('')}</div>`:'';
  return `<div class="stack" style="gap:6px">${lines}${expHtml}</div>`;
}
