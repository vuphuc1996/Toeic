// Cross-content question review bank. Stored in the existing IndexedDB-backed session store.
import {getSession,setSession} from './sessions.js';

const BANK_KEY='questionReviewBank';
const DAY=86400000;
const INTERVALS=[0,1,3,7,14,30,60];
const clone=value=>value==null?value:JSON.parse(JSON.stringify(value));

function readBank(){
  const bank=getSession(BANK_KEY);
  if(!bank||typeof bank!=='object'||Array.isArray(bank))return {items:{},history:[],totals:{attempts:0,correct:0,wrong:0}};
  if(!bank.items||typeof bank.items!=='object'||Array.isArray(bank.items))bank.items={};
  if(!Array.isArray(bank.history))bank.history=[];
  if(!bank.totals||typeof bank.totals!=='object')bank.totals={attempts:0,correct:0,wrong:0};
  return bank;
}

function cleanSnapshot(snapshot={}){
  const out={};
  for(const key of ['kind','sourceId','sourceTitle','prompt','choices','answerIndex','explanation','context','part','photo','questionId']){
    const value=snapshot[key];
    if(value===undefined||value===null)continue;
    if(typeof value==='string')out[key]=value.slice(0,key==='context'?1800:1200);
    else if(key==='choices'&&Array.isArray(value))out.choices=value.slice(0,8).map(x=>String(x).slice(0,300));
    else if(key==='answerIndex'&&Number.isInteger(value))out.answerIndex=value;
    else if(key==='questionId')out.questionId=String(value).slice(0,160);
  }
  return out;
}

export function recordQuestionReview(key,snapshot,correct){
  const id=String(key||'').trim();
  if(!id)return null;
  const bank=readBank(),now=Date.now();
  const rec=bank.items[id]||{id,seen:0,right:0,wrong:0,box:0,due:now,last:0,lastResult:null,wrongInCurrentRun:false};
  rec.seen=(Number(rec.seen)||0)+1;
  rec.last=now;
  rec.lastResult=correct?1:0;
  bank.totals.attempts=(Number(bank.totals.attempts)||0)+1;
  if(correct){
    rec.right=(Number(rec.right)||0)+1;
    rec.box=rec.wrongInCurrentRun?1:Math.min(6,(Number(rec.box)||0)+1);
    rec.due=now+Math.max(1,INTERVALS[rec.box]||1)*DAY;
    rec.wrongInCurrentRun=false;
    bank.totals.correct=(Number(bank.totals.correct)||0)+1;
  }else{
    rec.wrong=(Number(rec.wrong)||0)+1;
    rec.box=0;
    rec.due=now;
    rec.wrongInCurrentRun=true;
    bank.totals.wrong=(Number(bank.totals.wrong)||0)+1;
  }
  Object.assign(rec,cleanSnapshot(snapshot));
  bank.items[id]=rec;
  bank.history.unshift({id,correct:!!correct,at:now,kind:rec.kind||'question'});
  if(bank.history.length>300)bank.history.length=300;
  setSession(BANK_KEY,bank);
  return clone(rec);
}

export function dueQuestionReviews(limit=100){
  const now=Date.now(),bank=readBank();
  return Object.values(bank.items)
    .filter(q=>q&&q.due<=now&&Array.isArray(q.choices)&&q.choices.length>=2&&Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.choices.length)
    .sort((a,b)=>(a.lastResult===0?0:1)-(b.lastResult===0?0:1)||(a.due||0)-(b.due||0))
    .slice(0,Math.max(1,Math.min(300,Number(limit)||100)))
    .map(q=>({...clone(q),kind:'question'}));
}

export function questionReviewStats(){
  const bank=readBank(),items=Object.values(bank.items);
  const now=Date.now();
  return {
    total:items.length,
    due:items.filter(q=>(q.due||0)<=now).length,
    wrong:items.filter(q=>q.lastResult===0).length,
    attempts:Number(bank.totals.attempts)||0,
    correct:Number(bank.totals.correct)||0,
    incorrect:Number(bank.totals.wrong)||0
  };
}
