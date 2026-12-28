import {feeds} from '../src/news';
import {ingestOne,selectFeed} from './ingest';
export interface Env { ASSETS:Fetcher; DB?:D1Database; LIVE_FEEDS?:string }
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  const live=env.LIVE_FEEDS==='1'&&!!env.DB;
  if(url.pathname==='/api/health')return json({name:'Horizon',version:'0.2.0',mode:live?'live':'demo',databaseBound:!!env.DB,liveIngestion:live});
  if(url.pathname==='/api/articles'){
   if(!live||!env.DB)return json({mode:'demo',items:[],message:'Live feeds are not enabled. Configure a D1 database and enable private live mode.'});
   try{
    const cutoff=new Date(Date.now()-30*86400000).toISOString();
    const [articles,statuses]=await Promise.all([env.DB.prepare('SELECT id,title,url,source_id,published_at,excerpt,region,country,topic,scope,significant,discover,progress,language FROM articles WHERE published_at >= ? ORDER BY published_at DESC LIMIT 500').bind(cutoff).all(),env.DB.prepare('SELECT feed_id,source_id,last_attempt,last_success,status,item_count,message FROM feed_status ORDER BY feed_id').all()]);
    const updatedAt=statuses.results.map(x=>typeof x.last_success==='string'?x.last_success:'').sort().at(-1)||null;
    return json({mode:'live',items:articles.results,statuses:statuses.results,updatedAt,feeds:feeds.map(f=>({id:f.id,source_id:f.sourceId}))});
   }catch{return json({mode:'live',error:'Database unavailable; apply migrations first.'},503)}
  }
  if(url.pathname==='/api/briefings')return json({mode:live?'live':'demo',items:[],message:'Daily briefings are curated in the client from current article metadata and preferences.'});
  return json({error:'Not found'},404);
 },
 async scheduled(controller:ScheduledController,env:Env):Promise<void>{
  if(env.LIVE_FEEDS!=='1'||!env.DB)return;
  const time=controller.scheduledTime;
  await ingestOne(env.DB,selectFeed(time),time);
  // Periodic retention, once per rolling day independent of feed rotation.
  if(Math.floor(time/300000)%288===0)await env.DB.prepare('DELETE FROM articles WHERE published_at < ?').bind(new Date(time-30*86400000).toISOString()).run();
 }
} satisfies ExportedHandler<Env>;
