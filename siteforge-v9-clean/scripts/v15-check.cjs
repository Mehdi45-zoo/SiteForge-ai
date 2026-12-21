// Run with node scripts/v15-check.cjs; no live services.
const ts=require('typescript'),fs=require('node:fs'),assert=require('node:assert/strict');
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {localGenerate}=require('../src/lib/local-generation.ts');
const {siteSchema}=require('../src/lib/site-schema.ts');
const {renamedSite,duplicateName}=require('../src/lib/project-management.ts');
const {applyDirection,designDirections}=require('../src/lib/design-directions.ts');
const {readRecovery,saveRecovery,clearRecovery}=require('../src/lib/draft-recovery.ts');
const {normalizeDomain,publishAddress}=require('../src/lib/publishing.ts');
const {readJson,verifyOrigin,limitBurst}=require('../src/lib/request-guard.ts');
async function main(){
 const original=localGenerate({business:'Northstar',prompt:'Create a modern software website'});
 const snapshot=JSON.stringify(original);
 assert.equal(renamedSite(original,'New Northstar').siteName,'New Northstar');
 assert.equal(renamedSite(original,'New Northstar').sections.at(-1).title,'New Northstar');
 assert.equal(JSON.stringify(original),snapshot);
 assert.equal(renamedSite(null,'Invalid'),null);
 assert.ok(duplicateName('x'.repeat(80)).length<=80);
 for(const {id} of designDirections){
  const design=applyDirection(original,id);
  assert.ok(siteSchema.safeParse(design).success);
  assert.equal(design.siteName,original.siteName);
  assert.equal(design.sections[0].title,original.sections[0].title);
  assert.equal(design.sections.length,original.sections.length);
 }
 assert.equal(JSON.stringify(original),snapshot);
 assert.equal(localGenerate({prompt:'Build a hotel website'}).businessType,'Hospitality');
 assert.equal(localGenerate({prompt:'Build an accounting consulting website'}).businessType,'Consulting');
 assert.equal(normalizeDomain(' WWW.Example.COM. '),'www.example.com');
 for(const bad of ['http://example.com','localhost','abc.local','example.com/path','-bad.com','127.0.0.1','bad..com','example.com:443'])assert.equal(normalizeDomain(bad),null);
 assert.equal(publishAddress('my-site','https://example.com'),'https://example.com/s/my-site');
 const storage=new Map();global.window={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
 assert.ok(saveRecovery('one','a',original));
 assert.equal(readRecovery('one','a').site.siteName,original.siteName);
 assert.equal(readRecovery('two','a'),null);
 clearRecovery('one','a');assert.equal(readRecovery('one','a'),null);
 const request=(body,headers={})=>new Request('https://example.com/api/test',{method:'POST',body,headers:{'Content-Type':'application/json','Origin':'https://example.com',...headers}});
 assert.deepEqual(await readJson(request('{"ok":true}')),{ok:true});
 assert.throws(()=>verifyOrigin(request('{}',{Origin:'https://other.example.com'})),e=>e.status===403);
 await assert.rejects(readJson(request('{}',{'Sec-Fetch-Site':'cross-site'})),e=>e.status===403);
 await assert.rejects(readJson(request('{}',{'Content-Type':'text/plain'})),e=>e.status===415);
 await assert.rejects(readJson(request('invalid')),e=>e.status===400);
 await assert.rejects(readJson(request('{"text":"0123456789"}'),8),e=>e.status===413);
 limitBurst('check',2,100,1);limitBurst('check',2,100,2);
 assert.throws(()=>limitBurst('check',2,100,3),e=>e.status===429);
 limitBurst('check',2,100,102);
 console.log('V15 checks passed: naming, design invariants, recovery isolation, domains, origin, request size, JSON and burst limits.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
