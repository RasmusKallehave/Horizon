import fs from 'node:fs';
const id=process.argv[2];
if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id??'')){
 console.error('Usage: npm run configure:live -- YOUR_D1_DATABASE_UUID');process.exit(1)
}
const path='wrangler.jsonc';
const raw=fs.readFileSync(path,'utf8');
const config=JSON.parse(raw.replace(/^\s*\/\/.*$/gm,''));
if(config.d1_databases?.length&&config.d1_databases.some(db=>db.database_id!==id)){console.error('Existing D1 binding differs; refusing to overwrite it. Review wrangler.jsonc manually.');process.exit(1)}
config.d1_databases=[{binding:'DB',database_name:'horizon',database_id:id,migrations_dir:'migrations'}];
config.vars={...config.vars,LIVE_FEEDS:'1'};
config.triggers={...config.triggers,crons:['*/5 * * * *']};
fs.writeFileSync(path,JSON.stringify(config,null,2)+'\n');
console.log('Live config written locally. Protect the deployed hostname/API with Cloudflare Access before publishing live feeds. No remote resources changed.');
