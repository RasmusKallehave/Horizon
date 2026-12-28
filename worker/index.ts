export interface Env { ASSETS:Fetcher; DB?:D1Database }
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  if(url.pathname==='/api/health')return json({name:'Horizon',version:'0.1.0',mode:'demo',databaseBound:!!env.DB,liveIngestion:false});
  if(url.pathname==='/api/articles'||url.pathname==='/api/briefings'){
   if(!env.DB)return json({mode:'demo',items:[],message:'D1 is not configured; no live data.'});
   try{
    const query=url.pathname==='/api/articles'?'SELECT id,title,url,source_id,published_at,excerpt FROM articles ORDER BY published_at DESC LIMIT 50':'SELECT id,edition_at,summary FROM briefings ORDER BY edition_at DESC LIMIT 20';
    const result=await env.DB.prepare(query).all();
    return json({mode:'demo',items:result.results,liveIngestion:false});
   }catch{return json({error:'Database unavailable; apply migrations first.'},503)}
  }
  return json({error:'Not found'},404);
 }
} satisfies ExportedHandler<Env>;
