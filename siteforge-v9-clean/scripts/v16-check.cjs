// Local regression and handler tests, using a fake database. No network or provider credentials.
const ts=require('typescript'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {localGenerate}=require('../src/lib/local-generation.ts');
const {revisionSchema,sameRevision,nextRevision}=require('../src/lib/draft-revision.ts');
const {publicDocument}=require('../src/lib/publishing.ts');
const {addAlternate}=require('../src/lib/languages.ts');
const {easternMonthStart,resetCountdown}=require('../src/lib/credit-time.ts');
const {creditBalanceSchema}=require('../src/lib/credits.ts');
const {readRecovery,saveRecovery}=require('../src/lib/draft-recovery.ts');
const id='aec12345-1111-4111-8111-111111111111',uid='user-one',old='2026-12-21T12:00:00.123456+00:00';
const original=localGenerate({business:'Northstar',prompt:'Create a technology website'});
let row={id,user_id:uid,site_data:original,updated_at:old},user={id:uid},writes=0,rpcs=[],missingReviewRpc=false;
function query(){let filters=[],updates=null,insert=null;const result=()=>{
 if(insert){writes++;const newRow={...insert,id:'new-id',updated_at:nextRevision()};return {data:newRow,error:null};}
 if(!filters.every(([key,val])=>row[key]===val))return {data:null,error:null};
 if(updates){writes++;row={...row,...updates};}return {data:row,error:null};
 };
 return {select(){return this;},eq(k,v){filters.push([k,v]);return this;},update(v){updates=v;return this;},insert(v){insert=v;return this;},single:async()=>result(),maybeSingle:async()=>result()};
}
const fake={auth:{getUser:async()=>({data:{user}})},from:()=>query(),rpc:async(name,args)=>{if(name==="siteforge_take_rate_limit")return {data:true,error:null};rpcs.push([name,args]);return name==='siteforge_publish_reviewed'&&missingReviewRpc?{error:{code:'PGRST202'},data:null}:{error:null,data:{slug:'northstar',is_live:true}};}};
const load=Module._load;
Module._load=function(name,parent,main){
 if(name==='@/lib/supabase/server')return {createClient:async()=>fake};
 if(name==='@/lib/generation-config')return {aiEnabled:()=>false};
 if(name==='@/lib/usage-server')return {};
 if(name==='@/lib/ai-engine')return {};
 if(name.startsWith('@/'))return load(path.join(__dirname,'../src',name.slice(2))+'.ts',parent,main);
 return load(name,parent,main);
};
const {POST:save}=require('../src/app/api/projects/save/route.ts');
const {POST:generate}=require('../src/app/api/generate/route.ts');
const {POST:publish}=require('../src/app/api/publish/route.ts');
function req(body){return new Request('https://example.test/api/test',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.test'},body:JSON.stringify(body)});}
async function main(){
 assert.equal(revisionSchema.safeParse(old).success,true);assert.equal(revisionSchema.safeParse('bad').success,false);
 assert.equal(sameRevision(old,old),true);assert.equal(sameRevision(old,old.replace('456','457')),false);
 assert.equal(nextRevision(old,Date.parse(old)),'2026-12-21T12:00:00.124Z');
 assert.equal(easternMonthStart(new Date('2026-12-01T04:59:59Z')).toISOString(),'2026-11-01T04:00:00.000Z');
 assert.equal(easternMonthStart(new Date('2026-12-01T05:00:00Z')).toISOString(),'2026-12-01T05:00:00.000Z');
 assert.equal(easternMonthStart(new Date('2026-07-12T12:00:00Z')).toISOString(),'2026-07-01T04:00:00.000Z');
 assert.equal(resetCountdown('2026-12-22T05:00:00Z',Date.parse('2026-12-22T03:30:00Z')),'1h 30m');
 const balance={daily_limit:3,monthly_limit:10,daily_remaining:3,monthly_remaining:10,daily_reset:'2026-12-22T05:00:00Z',monthly_reset:'2027-01-01T05:00:00Z',plan:'free'};
 assert.ok(creditBalanceSchema.safeParse(balance).success);assert.ok(!creditBalanceSchema.safeParse({...balance,daily_remaining:4}).success);
 const alternate=addAlternate(original);assert.equal(publicDocument(alternate).translation,undefined);assert.ok(alternate.translation);assert.ok(publicDocument({...alternate,translation:{...alternate.translation,enabled:true}}).translation);
 const revised=localGenerate({prompt:'Update company information\nAbout: Our blue and gold products are light and modern.\nTagline: A clearer tomorrow.\nCTA: Explore our plans\nDescription: A specific description.',projectId:id,existingSite:original});
 assert.deepEqual(revised.theme,original.theme);assert.deepEqual(revised.design,original.design);assert.equal(revised.sections[0].subtitle,'A clearer tomorrow.');assert.equal(revised.sections[0].buttonText,'Explore our plans');assert.equal(revised.description,'A specific description.');
 const storage=new Map();global.window={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
 assert.ok(saveRecovery(uid,id,original,old));assert.equal(readRecovery(uid,id).revision,old);
 assert.equal((await save(req({projectId:id,site:original}))).status,409);
 assert.equal((await save(req({projectId:id,site:original,expectedUpdatedAt:'2026-12-20T12:00:00Z'}))).status,409);assert.equal(writes,0);
 const response=await save(req({projectId:id,site:revised,expectedUpdatedAt:old}));assert.equal(response.status,200);const saved=await response.json();assert.equal(saved.updatedAt,row.updated_at);
 assert.equal((await generate(req({projectId:id,prompt:'Make everything purple.',expectedUpdatedAt:old}))).status,409);
 assert.equal((await generate(req({projectId:id,prompt:'Do something completely unsupported.',expectedUpdatedAt:row.updated_at}))).status,422);
 const edited=await generate(req({projectId:id,prompt:'Change the primary color to purple.',expectedUpdatedAt:row.updated_at}));assert.equal(edited.status,200);
 assert.equal(row.site_data.theme.primary,'#7E22CE');assert.equal(writes,2);
 user={id:'other-user'};assert.equal((await save(req({projectId:id,site:original,expectedUpdatedAt:row.updated_at}))).status,409);assert.equal((await generate(req({projectId:id,prompt:'Make the website light.',expectedUpdatedAt:row.updated_at}))).status,404);assert.equal(writes,2);user={id:uid};
 const pub={action:'publish',projectId:id,slug:'northstar',reviewed:true,expectedUpdatedAt:row.updated_at};
 assert.equal((await publish(req({...pub,expectedUpdatedAt:old}))).status,409);assert.equal(rpcs.length,0);
 row.site_data=alternate;assert.equal((await publish(req(pub))).status,409);assert.equal(rpcs.length,0);
 row.site_data=original;assert.equal((await publish(req(pub))).status,200);assert.deepEqual(rpcs.map(r=>r[0]),['siteforge_publish_reviewed']);
 missingReviewRpc=true;assert.equal((await publish(req(pub))).status,503);assert.deepEqual(rpcs.map(r=>r[0]),['siteforge_publish_reviewed','siteforge_publish_reviewed']);
 console.log('V16 checks passed: revision precision, conflict handling, ownership, recovery, Eastern month boundary, credits, public language privacy, supported edits, and required reviewed publishing and fail-closed behavior (mock database).');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
