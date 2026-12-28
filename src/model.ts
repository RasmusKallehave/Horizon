import {defaults,initialSources,initialVoices, type Preferences,type Source,type Story,type Voice} from './data';
export type State={theme:'light'|'dark';saved:string[];history:string[];sources:Source[];voices:Voice[];preferences:Preferences;lastVisit:string|null};
export const initialState:State={theme:'light',saved:[],history:[],sources:initialSources,voices:initialVoices,preferences:defaults,lastVisit:null};
export const storageKey='horizon:v0.1';
export function loadState(raw:string|null):State{
 try {if(!raw)return initialState;const s=JSON.parse(raw);return {...initialState,...s,theme:s.theme==='dark'?'dark':'light',saved:Array.isArray(s.saved)?s.saved.filter((x:unknown)=>typeof x==='string'):[],history:Array.isArray(s.history)?s.history.filter((x:unknown)=>typeof x==='string'):[],sources:Array.isArray(s.sources)?s.sources:initialSources,voices:Array.isArray(s.voices)?s.voices:initialVoices,preferences:{...defaults,...s.preferences}};}catch{return initialState;}
}
export function toggleId(ids:string[],id:string){return ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]}
export function enabledStories(items:Story[],sources:Source[]){const active=new Set(sources.filter(x=>x.enabled).map(x=>x.id));return items.filter(x=>x.sources.some(id=>active.has(id)))}
export function rankStories(items:Story[],sources:Source[],p:Preferences){const active=sources.filter(x=>x.enabled&&x.progressive);const score=(s:Story)=>s.importance*p.importance/100+(s.underreported?p.global*.25:0)+(s.progress?p.progress*.14:0)+(s.sources.some(id=>active.some(x=>x.id===id))?p.progressive*.12:0);return [...items].sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))}
export function safeUrl(value:string){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password?u.href:null}catch{return null}}
