import type {Story,Region,Topic,Source,Preferences} from './data';
export type Scope='Housing'|'Cost of living'|'Domestic politics'|'Economy'|'Transport'|'Geopolitics'|'Conflicts'|'Human rights'|'Climate'|'Science & technology'|'Humanitarian'|'Other';
export type Coverage='home'|'europe'|'world';
export const geographicDefaults:Record<Scope,Coverage>={Housing:'home','Cost of living':'home','Domestic politics':'home',Economy:'home',Transport:'home',Geopolitics:'world',Conflicts:'world','Human rights':'world',Climate:'world','Science & technology':'world',Humanitarian:'world',Other:'world'};
export type Geography={home:string;coverage:Record<Scope,Coverage>;significanceOverride:boolean};
export const defaultGeography:Geography={home:'Denmark',coverage:geographicDefaults,significanceOverride:true};
export type LiveArticle={id:string;title:string;url:string;source_id:string;published_at:string;excerpt:string|null;region:Region;country:string;topic:Topic;scope:Scope;significant:number;discover:number;progress:number;language:string};
export type FeedStatus={feed_id:string;source_id:string;last_attempt:string;last_success:string|null;status:string;item_count:number;message:string|null};
export type FeedResponse={mode:'live'|'demo';items:LiveArticle[];statuses?:FeedStatus[];updatedAt?:string|null;message?:string};
export type FeedDefinition={id:string;sourceId:string;url:string;hosts:string[];language:string;domestic?:boolean;underrepresented?:boolean;topic?:Topic};
export const feeds:FeedDefinition[]=[
{id:'dr-indland',sourceId:'dr',url:'https://www.dr.dk/nyheder/service/feeds/indland',hosts:['dr.dk','www.dr.dk'],language:'da',domestic:true},
{id:'dr-penge',sourceId:'dr',url:'https://www.dr.dk/nyheder/service/feeds/penge',hosts:['dr.dk','www.dr.dk'],language:'da',domestic:true,topic:'Economy'},
{id:'dr-udland',sourceId:'dr',url:'https://www.dr.dk/nyheder/service/feeds/udland',hosts:['dr.dk','www.dr.dk'],language:'da'},
{id:'nationalbanken-stats',sourceId:'nationalbanken',url:'https://www.nationalbanken.dk/api/rssfeed?topic=Statistiknyhed&lang=da',hosts:['www.nationalbanken.dk','nationalbanken.dk'],language:'da',domestic:true,topic:'Economy'},
{id:'nationalbanken-analysis',sourceId:'nationalbanken',url:'https://www.nationalbanken.dk/api/rssfeed?topic=Analyse&lang=da',hosts:['www.nationalbanken.dk','nationalbanken.dk'],language:'da',domestic:true,topic:'Economy'},
{id:'tv2',sourceId:'tv2',url:'https://feeds.services.tv2.dk/api/feeds/nyheder/rss',hosts:['feeds.services.tv2.dk','nyheder.tv2.dk','www.tv2.dk','tv2.dk'],language:'da'},
{id:'arbejderen',sourceId:'arbejderen',url:'https://arbejderen.dk/feed/',hosts:['arbejderen.dk','www.arbejderen.dk'],language:'da'},
{id:'guardian-world',sourceId:'guardian',url:'https://www.theguardian.com/world/rss',hosts:['www.theguardian.com','theguardian.com'],language:'en'},
{id:'democracy',sourceId:'democracy',url:'https://www.democracynow.org/democracynow.rss',hosts:['www.democracynow.org','democracynow.org'],language:'en'},
{id:'globalvoices',sourceId:'globalvoices',url:'https://globalvoices.org/feed/',hosts:['globalvoices.org','www.globalvoices.org'],language:'en',underrepresented:true},
{id:'mongabay',sourceId:'mongabay',url:'https://news.mongabay.com/feed/',hosts:['news.mongabay.com'],language:'en',underrepresented:true,topic:'Climate'}
];
const countryTerms:[string,Region,RegExp][]=[
['Denmark','Europe',/\b(denmark|danmark|dansk(?:e|er)?|københavn|copenhagen|aarhus|århus|odense|aalborg|olkeborg|folketinget|frederiksberg)\b/i],
['Sweden','Europe',/\b(sweden|sverige|svensk(?:e)?|stockholm|malmö)\b/i],
['Norway','Europe',/\b(norway|norge|norsk(?:e)?|oslo)\b/i],
['Germany','Europe',/\b(germany|tyskland|tysk(?:e)?|berlin)\b/i],
['United Kingdom','Europe',/\b(united kingdom|britain|british|storbritannien|britisk(?:e)?|london|england|scotland)\b/i],
['France','Europe',/\b(france|frankrig|paris|fransk(?:e)?)\b/i],
['Ukraine','Europe',/\b(ukraine|ukrainian|ukrainsk(?:e)?|kyiv|kiev)\b/i],
['Russia','Europe',/\b(russia|rusland|russian|russisk(?:e)?|moscow|moskva)\b/i],
['Poland','Europe',/\b(poland|polen|warsaw|warszawa)\b/i],
['Spain','Europe',/\b(spain|spanien|madrid|barcelona)\b/i],
['Ireland','Europe',/\b(ireland|irland|dublin)\b/i],
['Italy','Europe',/\b(italy|italien|rome|rom)\b/i],
['Cuba','Americas',/\b(cuba|cuban|cubansk(?:e)?|havana)\b/i],
['United States','Americas',/\b(united states|usa|u\.s\.|american|amerikansk(?:e)?|new york|washington|california|chicago)\b/i],
['Canada','Americas',/\b(canada|canadian|toronto|ottawa)\b/i],
['Brazil','Americas',/\b(brazil|brasilien|brazilian|amazon(?:as)?)\b/i],
['Mexico','Americas',/\b(mexico|mexican|mexicansk)\b/i],
['Argentina','Americas',/\b(argentina|argentine)\b/i],
['Haiti','Americas',/\b(haiti|haitian)\b/i],
['Venezuela','Americas',/\b(venezuela|venezuelan)\b/i],
['Palestine','Middle East',/\b(palestine|palæstina|palestinian|palæstinensisk(?:e)?|gaza|west bank|vestbredden)\b/i],
['Israel','Middle East',/\b(israel|israeli|israelsk(?:e)?)\b/i],
['Lebanon','Middle East',/\b(lebanon|libanon|beirut)\b/i],
['Iran','Middle East',/\b(iran|iranian|tehran)\b/i],
['Syria','Middle East',/\b(syria|syrien|damascus)\b/i],
['Yemen','Middle East',/\b(yemen|yemenite)\b/i],
['Jordan','Middle East',/\b(jordan|amman)\b/i],
['Sudan','Africa',/\b(sudan|sudanese|darfur)\b/i],
['Somalia','Africa',/\b(somalia|somali|mogadishu)\b/i],
['Kenya','Africa',/\b(kenya|kenyan|nairobi)\b/i],
['Nigeria','Africa',/\b(nigeria|nigerian|lagos)\b/i],
['Congo','Africa',/\b(congo|congolese|kinshasa)\b/i],
['South Africa','Africa',/\b(south africa|sydafrika|cape town)\b/i],
['Egypt','Africa',/\b(egypt|egypten|cairo)\b/i],
['India','Asia',/\b(india|indien|indian|delhi|mumbai)\b/i],
['China','Asia',/\b(china|kina|chinese|kinesisk(?:e)?|beijing)\b/i],
['Japan','Asia',/\b(japan|japanese|tokyo)\b/i],
['Indonesia','Asia',/\b(indonesia|indonesien|jakarta)\b/i],
['Myanmar','Asia',/\b(myanmar|burma)\b/i],
['Bangladesh','Asia',/\b(bangladesh|dhaka)\b/i],
['Pakistan','Asia',/\b(pakistan|pakistani|islamabad)\b/i],
['Philippines','Asia',/\b(philippines|filippinerne|manila)\b/i],
['Taiwan','Asia',/\b(taiwan|taipei)\b/i],
['Australia','Oceania',/\b(australia|australien|sydney)\b/i],
['New Zealand','Oceania',/\b(new zealand|aotearoa)\b/i]
];
const rules:[Scope,Topic,RegExp][]=[
['Conflicts','Politics',/\b(war|wars|conflict|ceasefire|invasion|bombing|bombs|bombed|airstrike|airstrikes|military|krig|krigen|våbenhvile|invasion|bombe(?:r|angreb|t)?|angreb|militær(?:e)?)\b/i],
['Humanitarian','Human rights',/\b(humanitarian|famine|refugee(?:s)?|displacement|humanitær(?:e)?|hungersnød|flygtning(?:e|er)?|fordrevne|earthquake|jordskælv|tsunami|floods|oversvømmelser)\b/i],
['Geopolitics','Politics',/\b(diplomac\w*|sanctions|treaty|united nations|nato|geopolitic\w*|diplomat\w*|sanktioner|traktat|fn|international relations)\b/i],
['Human rights','Human rights',/\b(human rights|civil rights|discrimination|protest(?:s)?|menneskerettigheder|diskrimination|demonstration(?:er)?|press freedom|pressefrihed)\b/i],
['Housing','Economy',/\b(housing|house prices?|home prices?|rent(?:s|al)?|mortgage(?:s)?|property prices?|bolig\w*|huspris\w*|lejebolig\w*|husleje\w*|realkredit\w*)\b/i],
['Cost of living','Economy',/\b(cost of living|inflation|groceries|food prices?|energy bills?|forbrugerpris\w*|inflation\w*|dagligvar\w*|leveomkostning\w*|elpris\w*)\b/i],
['Transport','Society',/\b(public transport|railway|commut\w*|bus fares|train service|kollektiv trafik|togtrafik|jernbane\w*|pendler\w*|metro\w*)\b/i],
['Climate','Climate',/\b(climate|biodiversity|conservation|forest(?:s)?|emissions|klima\w*|biodiversitet|naturbeskyttelse|regnskov\w*)\b/i],
['Science & technology','Science',/\b(science|research|scientist(?:s)?|technology|artificial intelligence|ai|space|forskning|videnskab|teknologi|rumfart)\b/i],
['Economy','Economy',/\b(economy|economic|wages|jobs|tax(?:es)?|budget|gdp|interest rates?|økonomi\w*|løn\w*|skat\w*|arbejdsløshed|bnp|rente\w*)\b/i],
['Domestic politics','Politics',/\b(election(?:s)?|parliament|mayor|government|politic\w*|valg\w*|folketing\w*|borgmester\w*|regering\w*|politik\w*)\b/i]
];
export function classify(title:string,excerpt:string,feed:FeedDefinition){
 const full=title+' '+excerpt;
 const hit=rules.find(r=>r[2].test(title))||rules.find(r=>r[2].test(full));
 const scope:Scope=hit?.[0]??(feed.topic==='Economy'?'Economy':feed.topic==='Climate'?'Climate':'Other');
 const topic:Topic=hit?.[1]??feed.topic??'Society';
 const candidates=countryTerms.filter(x=>x[2].test(title));
 const foreign=candidates.filter(x=>x[0]!=='Denmark');
 const place=(foreign.length===1?foreign[0]:candidates.length===1?candidates[0]:undefined)??(candidates.length===0?(()=>{const hits=countryTerms.filter(x=>x[2].test(excerpt));return hits.length===1?hits[0]:undefined})():undefined);
 const country=place?.[0]??(feed.domestic&&candidates.length===0&&!countryTerms.some(x=>x[0]!=='Denmark'&&x[2].test(excerpt))?'Denmark':'Unknown');
 const region:Region=place?.[1]??(country==='Denmark'?'Europe':'Unclassified');
 const significant=['Conflicts','Humanitarian','Geopolitics'].includes(scope);
 const progress=/\b(restored|recovery|breakthrough|successful|improved|genoprettet|gennembrud|forbedring)\b/i.test(title)&&!significant;
 return {scope,topic,country,region,significant:Number(significant),discover:Number(!!feed.underrepresented),progress:Number(progress)};
}
export function geographicMatch(s:Story,g:Geography){if(!s.scope)return true;const preference=g.coverage[s.scope]??'world';if(g.significanceOverride&&s.significant)return true;if(preference==='world')return true;if(preference==='europe')return s.region==='Europe';return s.country===g.home;}
export const isRecent=(s:Story,now=Date.now(),hours=24)=>!!s.publishedAt&&Date.parse(s.publishedAt)<=now+60000&&now-Date.parse(s.publishedAt)<=hours*3600000;
export function toStory(a:LiveArticle):Story {return {id:a.id,title:a.title,summary:a.excerpt||'',context:'',uncertainty:'',country:a.country,region:a.region,topic:a.topic,scope:a.scope,significant:!!a.significant,sources:[a.source_id],importance:a.significant?95:65,underreported:!!a.discover,progress:!!a.progress,live:true,publishedAt:a.published_at,url:a.url,language:a.language}}
export function normalizedHeadline(title:string){return title.toLocaleLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
export function dedupeStories(items:Story[]){const seen=new Set<string>();return items.filter(s=>{const key=s.live?s.sources[0]+':'+normalizedHeadline(s.title):s.id;if(seen.has(key))return false;seen.add(key);return true})}
export function copenhagenDay(date:string|number|Date){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(date))}
export function selectBriefing(items:Story[],now=Date.now()){const today=copenhagenDay(now);return items.filter(s=>s.publishedAt&&copenhagenDay(s.publishedAt)===today&&isRecent(s,now,25)).slice(0,5)}
