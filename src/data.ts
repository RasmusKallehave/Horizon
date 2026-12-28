import type {Scope} from './news';
export type Region = 'Africa'|'Asia'|'Europe'|'Middle East'|'Americas'|'Oceania'|'Unclassified';
export type Topic = 'Politics'|'Climate'|'Human rights'|'Science'|'Technology'|'Economy'|'Society';
export type Source = {id:string; name:string; url:string; kind:string; focus:string; enabled:boolean; progressive:boolean};
export const initialSources:Source[] = [
{id:'guardian',name:'The Guardian',url:'https://www.theguardian.com/',kind:'Journalism',focus:'Progressive global coverage',enabled:true,progressive:true},
{id:'reuters',name:'Reuters',url:'https://www.reuters.com/',kind:'Wire service',focus:'International reporting',enabled:true,progressive:false},
{id:'ap',name:'Associated Press',url:'https://apnews.com/',kind:'Wire service',focus:'Independent reporting',enabled:true,progressive:false},
{id:'dr',name:'DR',url:'https://www.dr.dk/nyheder',kind:'Public broadcaster',focus:'Denmark',enabled:true,progressive:false},
{id:'tv2',name:'TV 2',url:'https://nyheder.tv2.dk/',kind:'News broadcaster',focus:'Denmark and world',enabled:true,progressive:false},
{id:'arbejderen',name:'Arbejderen',url:'https://arbejderen.dk/',kind:'Party-affiliated journalism and opinion',focus:'Danish labour and progressive perspectives',enabled:true,progressive:true},
{id:'nationalbanken',name:'Danmarks Nationalbank',url:'https://www.nationalbanken.dk/da',kind:'Central bank · primary source',focus:'Danish economy and financial statistics',enabled:true,progressive:false},
{id:'dst',name:'Danmarks Statistik',url:'https://www.dst.dk/da',kind:'Official statistics',focus:'Danish economy and housing · candidate',enabled:true,progressive:false},
{id:'politiken',name:'Politiken',url:'https://politiken.dk/',kind:'Journalism',focus:'Danish society · candidate',enabled:true,progressive:true},
{id:'information',name:'Information',url:'https://www.information.dk/',kind:'Journalism',focus:'Danish and international affairs · candidate',enabled:true,progressive:true},
{id:'democracy',name:'Democracy Now!',url:'https://www.democracynow.org/',kind:'Journalism',focus:'Politics and human rights',enabled:true,progressive:true},
{id:'globalvoices',name:'Global Voices',url:'https://globalvoices.org/',kind:'Journalism',focus:'Underrepresented communities',enabled:true,progressive:true},
{id:'mongabay',name:'Mongabay',url:'https://news.mongabay.com/',kind:'Journalism',focus:'Biodiversity and climate',enabled:true,progressive:false},
{id:'tnh',name:'The New Humanitarian',url:'https://www.thenewhumanitarian.org/',kind:'Journalism',focus:'Humanitarian crises',enabled:true,progressive:false},
{id:'restworld',name:'Rest of World',url:'https://restofworld.org/',kind:'Journalism',focus:'Global technology',enabled:true,progressive:false},
{id:'propublica',name:'ProPublica',url:'https://www.propublica.org/',kind:'Investigative journalism',focus:'Accountability',enabled:true,progressive:false},
{id:'jacobin',name:'Jacobin',url:'https://jacobin.com/',kind:'Analysis / opinion',focus:'Socialist perspectives',enabled:true,progressive:true},
{id:'conversation',name:'The Conversation',url:'https://theconversation.com/',kind:'Research-backed analysis',focus:'Science and society',enabled:true,progressive:false}
];
export type Story = {id:string; title:string; summary:string; context:string; uncertainty:string; region:Region; topic:Topic; sources:string[]; importance:number; underreported?:boolean; progress?:boolean; breaking?:boolean; country:string;scope?:Scope;significant?:boolean;live?:boolean;publishedAt?:string;url?:string;language?:string};
export const regions:Region[]=['Africa','Asia','Europe','Middle East','Americas','Oceania'];
export const topics:Topic[]=['Politics','Climate','Human rights','Science','Technology','Economy','Society'];
export const stories:Story[]=[
{id:'housing',title:'Housing, affordability and the people shaping our cities',summary:'Explore how housing policy, tenant protections and public investment intersect with the cost of living.',context:'Local government decisions can affect access to housing and public services.',uncertainty:'No current event, figures or announcements are asserted in this demonstration.',region:'Americas',country:'United States',topic:'Politics',sources:['guardian','ap','democracy'],importance:95,breaking:true},
{id:'aid',title:'Why overlooked humanitarian crises deserve sustained attention',summary:'A template for understanding humanitarian needs, access to aid and the people affected by displacement.',context:'Humanitarian reporting should include local voices and distinguish documented needs from projections.',uncertainty:'No active crisis or casualty figures are supplied in this example.',region:'Africa',country:'Sudan',topic:'Human rights',sources:['tnh','reuters','globalvoices'],importance:93,underreported:true,breaking:true},
{id:'energy',title:'The global transition to cleaner energy',summary:'A topic overview examining the relationship between energy access, climate action and local economic opportunity.',context:'Energy transitions differ greatly by region, infrastructure and policy.',uncertainty:'There are no claimed project announcements or statistics in this sample.',region:'Europe',country:'Denmark',topic:'Climate',sources:['dr','guardian','reuters'],importance:87,progress:true},
{id:'forest',title:'Protecting biodiversity beyond the headlines',summary:'A model for covering ecosystems, Indigenous stewardship and conservation in the Amazon basin.',context:'Conservation reporting benefits from local knowledge and ecological research.',uncertainty:'No recent conservation milestone is claimed.',region:'Americas',country:'Brazil',topic:'Climate',sources:['mongabay','globalvoices'],importance:85,underreported:true,progress:true},
{id:'digital',title:'Digital access outside the usual technology spotlight',summary:'Explore the social impact of technology, connectivity and digital labour in communities often missed by Western coverage.',context:'Access, affordability and worker rights can vary substantially across regions.',uncertainty:'This is a topic preview, not a report about a specific event.',region:'Asia',country:'Indonesia',topic:'Technology',sources:['restworld','globalvoices'],importance:80,underreported:true},
{id:'water',title:'Understanding water security and regional cooperation',summary:'An example of how Horizon could connect environmental pressures with community needs and policy responses.',context:'Water access is shaped by governance, infrastructure and climate.',uncertainty:'No current dispute or intervention is reported.',region:'Middle East',country:'Jordan',topic:'Society',sources:['reuters','tnh'],importance:83,underreported:true},
{id:'ocean',title:'Ocean research and the future of marine ecosystems',summary:'A science-oriented overview of marine research and the importance of monitoring ocean health.',context:'Long-term scientific observation helps identify environmental change.',uncertainty:'No breakthrough or new research result is asserted.',region:'Oceania',country:'Australia',topic:'Science',sources:['conversation','mongabay'],importance:75,progress:true},
{id:'work',title:'Workers, wages and the changing economy',summary:'Explore how labour policy and economic conditions influence everyday life.',context:'Reporting should distinguish wage data, analysis and political arguments.',uncertainty:'No new economic data is included.',region:'Europe',country:'Denmark',topic:'Economy',sources:['dr','jacobin','reuters'],importance:78}
];
export type Voice={id:string;name:string;description:string;links:{platform:'X'|'Instagram'|'Bluesky'|'Website';url:string}[];enabled:boolean};
export const initialVoices:Voice[]=[
{id:'mamdani',name:'Zohran Mamdani',description:'Housing, economic justice and local politics',links:[{platform:'X',url:'https://x.com/ZohranKMamdani'},{platform:'Instagram',url:'https://www.instagram.com/zohrankmamdani/'}],enabled:true},
{id:'aoc',name:'Alexandria Ocasio-Cortez',description:'Economic equality and US politics',links:[{platform:'X',url:'https://x.com/AOC'},{platform:'Instagram',url:'https://www.instagram.com/aoc/'}],enabled:true},
{id:'sanders',name:'Bernie Sanders',description:'Labour, healthcare and economic policy',links:[{platform:'X',url:'https://x.com/BernieSanders'},{platform:'Instagram',url:'https://www.instagram.com/berniesanders/'}],enabled:true},
{id:'un',name:'United Nations',description:'Global affairs and international cooperation',links:[{platform:'X',url:'https://x.com/UN'},{platform:'Instagram',url:'https://www.instagram.com/unitednations/'}],enabled:true}
];
export const preferenceLabels={progressive:'Progressive perspectives',global:'Underreported global stories',progress:'Positive developments',importance:'Public significance'};
export type Preferences=Record<keyof typeof preferenceLabels,number>;
export const defaults:Preferences={progressive:80,global:90,progress:65,importance:90};
