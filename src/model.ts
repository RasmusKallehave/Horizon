import {defaults,initialSources,initialVoices, type Preferences,type Source,type Story,type Voice} from './data';
import {defaultGeography,geographicDefaults,dedupeStories,type Geography,type Scope,type Coverage} from './news';
export type State={theme:'light'|'dark';saved:string[];history:string[];sources:Source[];voices:Voice[];preferences:Preferences;lastVisit:string|null;geography:Geography;keptStories:Record<string,Story>};
export const initialState:State={theme:'light',saved:[],history:[],sources:initialSources,voices:initialVoices,preferences:defaults,lastVisit:null,geography:defaultGeography,keptStories:{}};
export const storageKey='horizon:v0.1'; // retain existing local data on upgrade
export function loadState(raw:string|null):State{
 try {if(!raw)return initialState;const s=JSON.parse(raw);
 const coverage={...geographicDefaults};for(const k of Object.keys(coverage) as Scope[]){const value=s.geography?.coverage?.[k];if(['home','europe','world'].includes(value))coverage[k]=value as Coverage;}
 const oldSources:Array<Source>=Array.isArray(s.sources)?s.sources:[];const sources=[...oldSources,...initialSources.filter(x=>!oldSources.some(y=>y.id===x.id))];
 return {...initialState,...s,theme:s.theme==='dark'?'dark':'light',saved:Array.isArray(s.saved)?s.saved.filter((x:unknown)=>typeof x==='string'):[],history:Array.isArray(s.history)?s.history.filter((x:unknown)=>typeof x==='string'):[],sources,voices:Array.isArray(s.voices)?s.voices:initialVoices,preferences:{...defaults,...s.preferences},geography:{home:typeof s.geography?.home==='string'?s.geography.home:'Denmark',coverage,significanceOverride:s.geography?.significanceOverride!==false},keptStories:s.keptStories&&typeof s.keptStories==='object'?s.keptStories:{}};
 }catch{return initialState;}
}
export function toggleId(ids:string[],id:string){return ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]}
export function enabledStories(items:Story[],sources:Source[]){const active=new Set(sources.filter(x=>x.enabled).map(x=>x.id));return items.filter(x=>x.sources.some(id=>active.has(id)))}
export function rankStories(items:Story[],sources:Source[],p:Preferences,now=Date.now()){const active=sources.filter(x=>x.enabled&&x.progressive);const score=(s:Story)=>s.importance*p.importance/100+(s.underreported?p.global*.25:0)+(s.progress?p.progress*.14:0)+(s.sources.some(id=>active.some(x=>x.id===id))?p.progressive*.12:0)+(s.publishedAt?Math.max(0,30-(now-Date.parse(s.publishedAt))/3600000):0);return dedupeStories([...items].sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id)))}
export function safeUrl(value:string){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password?u.href:null}catch{return null}}
