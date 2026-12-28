import {XMLParser,XMLValidator} from 'fast-xml-parser';
import {classify,feeds,type FeedDefinition,type LiveArticle} from '../src/news';
import {initialSources} from '../src/data';
const parser=new XMLParser({ignoreAttributes:false,attributeNamePrefix:'@_',parseTagValue:false,trimValues:true,processEntities:false});
const MAX_BYTES=2_000_000;
const array=(v:unknown):any[]=>v==null?[]:Array.isArray(v)?v:[v];
const string=(v:any):string=>typeof v==='string'?v:typeof v?.['#text']==='string'?v['#text']:'';
function decode(s:string){return s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_,e:string)=>{const chars:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};if(e[0]==='#'){const n=e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):''}return chars[e.toLowerCase()]??''})}
export function plainText(value:unknown,limit:number){return decode(decode(string(value)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim().slice(0,limit)}
export function canonicalUrl(input:string,feed:FeedDefinition,upgradeArticleHttp=false){try{const u=new URL(decode(input),feed.url);if(upgradeArticleHttp&&u.protocol==='http:'&&feed.hosts.includes(u.hostname)&&!u.port)u.protocol='https:';if(u.protocol!=='https:'||u.username||u.password||!feed.hosts.includes(u.hostname)||u.port)return null;u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^(fbclid|gclid|mc_cid|mc_eid)$/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href}catch{return null}}
export function parseFeed(xml:string,feed:FeedDefinition,now=Date.now()):Omit<LiveArticle,'id'>[]{
 if(/<!DOCTYPE|<!ENTITY/i.test(xml)||xml.length>MAX_BYTES)throw new Error('Rejected XML');
 if(XMLValidator.validate(xml)!==true)throw new Error('Invalid XML');
 const doc=parser.parse(xml);const rss=doc?.rss?.channel;const atom=doc?.feed;
 if(!rss&&!atom)throw new Error('Not RSS or Atom');
 const list=array(rss?.item??atom?.entry);const seen=new Set<string>();const output:Omit<LiveArticle,'id'>[]=[];
 for(const raw of list.slice(0,30)){
  const title=plainText(raw.title,300);
  const links=array(raw.link);const atomLink=links.find(l=>l?.['@_rel']==='alternate')??links.find(l=>!l?.['@_rel']);
  const url=canonicalUrl(string(rss?raw.link:atomLink?.['@_href']),feed,true);
  const date=Date.parse(string(raw.pubDate??raw.published??raw.updated??raw['dc:date']));
  if(!title||!url||!Number.isFinite(date)||date>now+5*60000||date<now-30*86400000||seen.has(url))continue;
  seen.add(url);
  // Only short text excerpts supplied by the actual feed, never full content or article-page scraping.
  const extracted=plainText(raw.description??raw.summary,240);
  const excerpt=extracted.length===240?extracted.slice(0,extracted.lastIndexOf(' ')>180?extracted.lastIndexOf(' '):239)+'…':extracted;
  const categories=array(raw.category).map(x=>string(x)||string(x?.['@_term'])).join(' ');
  const contextFeed=feed.language==='da'&&/\bindland\b/i.test(categories)?{...feed,domestic:true}:feed;
  output.push({title,url,source_id:feed.sourceId,published_at:new Date(date).toISOString(),excerpt,language:feed.language,...classify(title,excerpt,contextFeed)});
 }
 return output;
}
export async function fetchFeed(feed:FeedDefinition,fetcher:typeof fetch=fetch){
 let url=feed.url;const signal=AbortSignal.timeout(10000);
 for(let i=0;i<3;i++){
  const response=await fetcher(url,{redirect:'manual',signal,headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9','User-Agent':'Horizon/0.2 (personal RSS reader)'}});
  if(response.status>=300&&response.status<400){const next=response.headers.get('Location');await response.body?.cancel();if(!next)throw new Error('Missing redirect');const approved=canonicalUrl(new URL(next,url).href,feed);if(!approved)throw new Error('Redirect outside allowlist');url=approved;continue;}
  if(!response.ok){await response.body?.cancel();throw new Error('HTTP '+response.status)}
  if(Number(response.headers.get('Content-Length')||0)>MAX_BYTES){await response.body?.cancel();throw new Error('Feed exceeds size limit')}
  if(!response.body)throw new Error('Empty feed response');
  const reader=response.body.getReader(),decoder=new TextDecoder();let total=0,xml='';
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES)throw new Error('Feed exceeds size limit');xml+=decoder.decode(value,{stream:true});}xml+=decoder.decode()}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
  return xml;
 }
 throw new Error('Too many redirects');
}
const idFor=async(url:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(url))),x=>x.toString(16).padStart(2,'0')).join('').slice(0,32);
export async function ingestOne(db:D1Database,feed:FeedDefinition,now=Date.now(),fetcher:typeof fetch=fetch){
 const attempt=new Date(now).toISOString();
 try{
  const xml=await fetchFeed(feed,fetcher);const items=parseFeed(xml,feed,now);
  const source=initialSources.find(x=>x.id===feed.sourceId);if(!source)throw new Error('Source registry mismatch');
  const statements=[db.prepare('INSERT INTO sources (id,name,homepage,feed_url,kind,enabled) VALUES (?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET name=excluded.name,homepage=excluded.homepage,kind=excluded.kind').bind(source.id,source.name,source.url,feed.url,source.kind)];
  for(const a of items){
   const id=await idFor(a.url);
   statements.push(db.prepare('INSERT INTO articles (id,source_id,title,url,excerpt,published_at,fetched_at,region,topic,country,scope,significant,discover,progress,language) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(url) DO UPDATE SET title=excluded.title,excerpt=excluded.excerpt,published_at=excluded.published_at,fetched_at=excluded.fetched_at,region=excluded.region,topic=excluded.topic,country=excluded.country,scope=excluded.scope,significant=excluded.significant,discover=excluded.discover,progress=excluded.progress,language=excluded.language').bind(id,a.source_id,a.title,a.url,a.excerpt,a.published_at,attempt,a.region,a.topic,a.country,a.scope,a.significant,a.discover,a.progress,a.language));
  }
  statements.push(db.prepare("INSERT INTO feed_status(feed_id,source_id,last_attempt,last_success,status,item_count,message) VALUES (?,?,?,?,'ok',?,NULL) ON CONFLICT(feed_id) DO UPDATE SET last_attempt=excluded.last_attempt,last_success=excluded.last_success,status='ok',item_count=excluded.item_count,message=NULL").bind(feed.id,feed.sourceId,attempt,attempt,items.length));
  await db.batch(statements);return {status:'ok',count:items.length};
 }catch(error){
  const message=error instanceof Error?error.message.slice(0,160):'Feed unavailable';
  // Keep the last successful retrieval time and collected articles if a refresh fails.
  await db.prepare("INSERT INTO feed_status(feed_id,source_id,last_attempt,status,item_count,message) VALUES (?,?,?,'error',0,?) ON CONFLICT(feed_id) DO UPDATE SET last_attempt=excluded.last_attempt,status='error',message=excluded.message").bind(feed.id,feed.sourceId,attempt,message).run();
  return {status:'error',count:0};
 }
}
export function selectFeed(scheduledTime:number){return feeds[Math.floor(scheduledTime/300000)%feeds.length]}
