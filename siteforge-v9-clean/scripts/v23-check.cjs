const ts=require("typescript"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),assert=require("node:assert/strict");
require.extensions[".ts"]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const load=Module._load;
let user={id:"auth-owner"},inserts=[],rate=true,calls=[];
const fake={
  auth:{getUser:async()=>({data:{user}})},
  rpc:async(name,args)=>{calls.push([name,args]);return {data:rate,error:null}},
  from(table){assert.equal(table,"projects");return {insert(row){inserts.push(row);return {select(){return {single:async()=>({data:{id:"a0000000-0000-4000-8000-000000000000",updated_at:"2026-12-21T00:00:00Z"},error:null})}}}},update(){throw Error("Import attempted to overwrite a project");}}}
};
Module._load=function(name,parent,main){
 if(name==="@/lib/supabase/server")return {createClient:async()=>fake};
 if(name.startsWith("@/"))return load(path.join(__dirname,"../src",name.slice(2))+".ts",parent,main);
 return load(name,parent,main);
};
const {readDraftBackup,MAX_BACKUP_BYTES,MAX_DRAFT_REQUEST_BYTES}=require("../src/lib/draft-import.ts");
const {POST:save}=require("../src/app/api/projects/save/route.ts");
const site={siteName:"Example studio",businessType:"Design",description:"Sample draft",theme:{primary:"#ccbbff",background:"#090909",text:"#ffffff",accent:"#dddddd"},sections:[{type:"hero",title:"Studio"},{type:"about",body:"Intro"},{type:"footer",title:"Example studio"}]};
const backup=(projects,extra={})=>JSON.stringify({format:"siteforge-draft-backup",version:1,projects,...extra});
const request=(data,origin="https://example.com")=>new Request("https://example.com/api/projects/save",{method:"POST",headers:{"Content-Type":"application/json",Origin:origin},body:JSON.stringify(data)});
(async()=>{
 const records=readDraftBackup(backup([{id:"another-project",user_id:"someone-else",published:true,site_data:{...site,owner:"bad",sections:site.sections.map(x=>({...x,hidden:"unknown"}))}},{site_data:null},{site_data:{...site,siteName:"Another studio"}}]));
 assert.equal(records.length,3);
 assert.deepEqual(records[0].site,site);
 assert.equal(records[0].id,undefined);assert.equal(records[0].user_id,undefined);
 assert.equal(records[1].site,undefined);assert.ok(records[1].problem);
 assert.equal(records[2].name,"Another studio");
 assert.ok(readDraftBackup(backup([{site_data:{...site,siteName:" "}}]))[0].problem);
 assert.throws(()=>readDraftBackup("{"),/valid JSON/);
 assert.throws(()=>readDraftBackup(backup([])),/no projects/);
 assert.throws(()=>readDraftBackup(backup([{site_data:site}],{version:2})),/version 1/);
 assert.throws(()=>readDraftBackup(" ".repeat(MAX_BACKUP_BYTES+1)),/3 MB/);
 assert.throws(()=>readDraftBackup(backup(Array(5001).fill(null))),/too many entries/);
 const large={...site,sections:Array.from({length:12},()=>({type:"features",body:"é".repeat(2000),items:Array.from({length:8},()=>({title:"x",description:"é".repeat(600)}))}))};
 assert.ok(Buffer.byteLength(JSON.stringify({site:large}))>MAX_DRAFT_REQUEST_BYTES);
 assert.ok(readDraftBackup(backup([{site_data:large}]))[0].problem);
 assert.equal((await save(request({site:records[0].site},"https://evil.example.com"))).status,403);
 assert.equal(inserts.length,0);assert.equal(calls.length,0);
 user=null;assert.equal((await save(request({site}))).status,401);assert.equal(inserts.length,0);
 user={id:"auth-owner"};rate=false;assert.equal((await save(request({site}))).status,429);assert.equal(inserts.length,0);
 rate=true;const response=await save(request({site:records[0].site}));assert.equal(response.status,200);
 assert.deepEqual(inserts,[{name:site.siteName,site_data:site,user_id:"auth-owner"}]);
 assert.equal(calls.at(-1)[0],"siteforge_take_rate_limit");assert.deepEqual(calls.at(-1)[1],{p_action:"save"});
 assert.equal((await response.json()).projectId,"a0000000-0000-4000-8000-000000000000");
 console.log("V23 checks passed: backup validation, size/format limits, safe field projection, owner-derived insertion only, authentication, cross-origin rejection and save rate limit.");
})().catch(e=>{console.error(e);process.exitCode=1;});
