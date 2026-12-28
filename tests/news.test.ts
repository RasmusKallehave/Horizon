import {describe,it,expect} from 'vitest';
import {classify,feeds,defaultGeography,geographicMatch,toStory,selectBriefing,dedupeStories,copenhagenDay} from '../src/news';
import {parseFeed,canonicalUrl,fetchFeed,selectFeed,ingestOne} from '../worker/ingest';
import {loadState} from '../src/model';
import {initialSources, type Story} from '../src/data';
const now=Date.parse('2026-12-28T15:00:00Z');
const dr=feeds.find(x=>x.id==='dr-indland')!;
const international=feeds.find(x=>x.id==='guardian-world')!;
const localItem=(title:string,feed=dr)=>toStory({id:title,title,url:feed.url,source_id:feed.sourceId,published_at:new Date(now-3600000).toISOString(),excerpt:'',language:feed.language,...classify(title,'',feed)});
const fixture='<?xml version="1.0"?><rss version="2.0"><channel><title>Fixture only</title><item><title><![CDATA[Boligpriser i Danmark &amp; omegn]]></title><link>https://www.dr.dk/test-housing?utm_source=feed</link><pubDate>Mon, 28 Dec 2026 12:00:00 GMT</pubDate><description><![CDATA[<p>Fictional test fixture.</p><script>NO</script>]]></description></item><item><title>Bad URL</title><link>https://evil.example/</link><pubDate>Mon, 28 Dec 2026 12:00:00 GMT</pubDate></item><item><title>Missing date</title><link>https://www.dr.dk/other</link></item><item><title>Duplicate</title><link>https://www.dr.dk/test-housing</link><pubDate>Mon, 28 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>';
describe('Geographic editorial rules',()=>{
 it('keeps domestic Danish housing and filters foreign housing',()=>{
  const dk=localItem('Boligpriser i Danmark stiger');const us=localItem('New York housing prices change',international);
  expect(dk).toMatchObject({scope:'Housing',country:'Denmark'});expect(geographicMatch(dk,defaultGeography)).toBe(true);
  expect(us).toMatchObject({scope:'Housing',country:'United States'});expect(geographicMatch(us,defaultGeography)).toBe(false);
 });
 it('does not infer Denmark from Danish coverage of another country',()=>{expect(geographicMatch(localItem('Boligpriser i Sverige stiger'),defaultGeography)).toBe(false)});
 it('keeps global conflict and humanitarian stories visible',()=>{const global=localItem('International conflict prompts diplomatic response in Cuba',international);expect(global).toMatchObject({scope:'Conflicts',country:'Cuba',significant:true});expect(geographicMatch(global,defaultGeography)).toBe(true)});
 it('lets user override country and scope',()=>{const s=localItem('Housing prices rise in Sweden',international);expect(geographicMatch(s,{...defaultGeography,home:'Sweden'})).toBe(true);expect(geographicMatch(s,{...defaultGeography,coverage:{...defaultGeography.coverage,Housing:'world'}})).toBe(true)});
 it('excludes unknown locations from home-only categories',()=>{expect(geographicMatch(localItem('Housing prices change',international),defaultGeography)).toBe(false)});
 it('migrates existing local settings and adds new source IDs',()=>{const old=loadState(JSON.stringify({theme:'dark',sources:initialSources.filter(x=>x.id==='dr').map(x=>({...x,enabled:false})),saved:['housing']}));expect(old.theme).toBe('dark');expect(old.saved).toEqual(['housing']);expect(old.geography.home).toBe('Denmark');expect(old.sources.find(x=>x.id==='dr')?.enabled).toBe(false);expect(old.sources.some(x=>x.id==='nationalbanken')).toBe(true)});
 it('deduplicates within one source, not between distinct publishers',()=>{const a=localItem('Housing prices in Denmark');const b={...a,id:'b'};const c={...a,id:'c',sources:['guardian']};expect(dedupeStories([a,b,c]).map(s=>s.id)).toEqual([a.id,'c'])});
 it('selects only up to five articles published today in Copenhagen',()=>{const a=localItem('Housing prices in Denmark'); const old={...a,id:'old',publishedAt:'2026-12-27T20:00:00Z'}; expect(selectBriefing([old,...Array.from({length:7},(_,i)=>({...a,id:String(i)}))],now)).toHaveLength(5);expect(copenhagenDay('2026-12-27T23:30:00Z')).toBe('2026-12-28')});
});
describe('RSS ingestion',()=>{
 it('extracts attribution, normalizes links, strips HTML, skips malformed items and duplicates',()=>{const items=parseFeed(fixture,dr,now);expect(items).toHaveLength(1);expect(items[0]).toMatchObject({title:'Boligpriser i Danmark & omegn',url:'https://www.dr.dk/test-housing',source_id:'dr',excerpt:'Fictional test fixture.',country:'Denmark'})});
 it('supports Atom alternate links and publication timestamps',()=>{const xml='<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Fixture title</title><link rel="alternate" href="https://www.theguardian.com/test"/><published>2026-12-28T11:00:00Z</published><summary>Test summary</summary></entry></feed>';expect(parseFeed(xml,international,now)).toHaveLength(1)});
 it('rejects DTD and non-feed HTML',()=>{expect(()=>parseFeed('<!DOCTYPE rss [<!ENTITY x SYSTEM "file:///etc/passwd">]><rss/>',dr,now)).toThrow();expect(()=>parseFeed('<html/>',dr,now)).toThrow()});
 it('normalizes legacy HTTP article links only on a trusted host to HTTPS',()=>{expect(canonicalUrl('http://www.dr.dk/article',dr,true)).toBe('https://www.dr.dk/article');expect(canonicalUrl('http://www.dr.dk/article',dr)).toBeNull()});
 it('rejects other hosts and unsafe URL schemes',()=>{expect(canonicalUrl('javascript:alert(1)',dr)).toBeNull();expect(canonicalUrl('https://www.dr.dk.evil.example/a',dr)).toBeNull()});
 it('rejects redirect to unapproved host',async()=>{await expect(fetchFeed(dr,async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/'}}))).rejects.toThrow('allowlist')});
 it('rotates every approved feed with bounded scheduling',()=>{const selected=Array.from({length:feeds.length},(_,i)=>selectFeed(i*300000).id);expect(new Set(selected).size).toBe(feeds.length)});
 it('writes one batch of article metadata and a successful feed status',async()=>{const statements:{sql:string;args:unknown[]}[]=[];const db={prepare(sql:string){return {bind(...args:unknown[]){return {sql,args,run:async()=>({})}}}},batch:async(list:any[])=>{statements.push(...list);return []}} as unknown as D1Database;expect(await ingestOne(db,dr,now,async()=>new Response(fixture))).toEqual({status:'ok',count:1});expect(statements.some(x=>x.sql.includes('ON CONFLICT(url)')&&x.args.includes('https://www.dr.dk/test-housing'))).toBe(true);expect(statements.some(x=>x.sql.includes('feed_status'))).toBe(true)});
});
describe('Worker live API contract',()=>{
 it('returns D1 article rows and source status; does not inject demo topics',async()=>{
  const worker=(await import('../worker/index')).default;
  const rows=[{id:'fixture',title:'Fixture only'}];
  const status=[{feed_id:'dr-indland',last_success:'2026-12-28T15:00:00Z'}];
  const db={prepare(sql:string){const result={all:async()=>({results:sql.includes('FROM articles')?rows:status})};return {...result,bind:()=>result}}} as unknown as D1Database;
  const response=await worker.fetch(new Request('https://horizon.example/api/articles'),{ASSETS:{} as Fetcher,DB:db,LIVE_FEEDS:'1'});
  expect(await response.json()).toMatchObject({mode:'live',items:rows,statuses:status,updatedAt:status[0].last_success});
 });
 it('returns 503 instead of demo in enabled live mode if D1 query fails',async()=>{
  const worker=(await import('../worker/index')).default;
  const db={prepare(){throw new Error('test error')}} as unknown as D1Database;
  const r=await worker.fetch(new Request('https://horizon.example/api/articles'),{ASSETS:{} as Fetcher,DB:db,LIVE_FEEDS:'1'});
  expect(r.status).toBe(503);expect(await r.json()).toMatchObject({mode:'live'});
 });
});
