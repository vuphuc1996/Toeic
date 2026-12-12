// Session persistence on IndexedDB: one object per workflow, state machine idle/active/paused/saved/completed.
import {loadSessions,saveSessions} from '../data/store.js';
export const states={IDLE:'idle',ACTIVE:'active',PAUSED:'paused',SAVED:'saved',COMPLETED:'completed'};
let cache=null,writeT=null;
const flush=()=>{writeT=null;saveSessions(cache)};
export async function initSessions(){cache=await loadSessions();return cache}
export function getSessions(){return cache||{}}
export function getSession(k){return cache?.[k]||null}
export function setSession(k,v){cache=cache||{};cache[k]=v;if(writeT)clearTimeout(writeT);writeT=setTimeout(flush,150)}
export function clearSession(k){if(cache)delete cache[k];if(writeT)clearTimeout(writeT);writeT=setTimeout(flush,150)}
export async function flushSessions(){if(writeT){clearTimeout(writeT);writeT=null;await saveSessions(cache)}}
