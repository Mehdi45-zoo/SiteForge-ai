// Run: node scripts/v10-check.cjs. No API keys or live services are used.
const ts=require('typescript'),fs=require('node:fs'),assert=require('node:assert/strict');
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {localGenerate}=require('../src/lib/local-generation.ts');
const {siteSchema}=require('../src/lib/site-schema.ts');
const {createTemplateSite}=require('../src/lib/templates.ts');
const {sitePages,validPage,sectionTarget,reorderLinks}=require('../src/lib/site-navigation.ts');
const {inspect}=require('../src/lib/website-inspector.ts');
const {staticExport}=require('../src/lib/static-export.ts');
const {rememberDraft,readDraftHistory}=require('../src/lib/draft-history.ts');
const bakery=localGenerate({business:'Amanah',prompt:'Create a modern bakery with a warm light design.'});
const restaurant=localGenerate({business:'Le Table',prompt:'Create an elegant restaurant with a dark theme.'});
const tech=localGenerate({business:'Northstar',prompt:'Create a next-gen SaaS bento website with separate pages, gallery and dark colors'});
const construction=localGenerate({business:'BuildCo',prompt:'Create a construction website with orange accents.'});
for(const s of [bakery,restaurant,tech,construction]){assert.ok(siteSchema.safeParse(s).success);assert.equal(s.sections[0].type,'hero');assert.equal(s.sections.at(-1).type,'footer');assert.equal(sectionTarget(s,s.sections[0]),1);assert.ok(staticExport(s).includes(s.siteName));}
assert.equal(bakery.businessType,'Bakery');assert.equal(restaurant.design.visual,'the-table');assert.equal(tech.design.style,'bento');assert.equal(tech.design.navigation,'pages');assert.deepEqual(sitePages(tech),['home','services','about','gallery','contact']);assert.equal(construction.theme.primary,'#B45309');
const custom=localGenerate({prompt:'Create a site\nBusiness: Studio North\nHeadline: Make things better\nServices: Brand design, Illustration\nAbout: An independent design studio.'});
assert.equal(custom.siteName,'Studio North');assert.equal(custom.sections[0].title,'Make things better');assert.equal(custom.sections[1].items[1].title,'Illustration');assert.equal(custom.sections[2].body,'An independent design studio.');
assert.equal(validPage(tech,'garbage'),'home');assert.equal(sectionTarget(tech,{type:'hero',buttonHref:'https://example.invalid'}),-1);
const old=createTemplateSite('nexus');assert.ok(siteSchema.safeParse(old).success);assert.equal(sectionTarget(old,old.sections[0]),1);
const edit=localGenerate({prompt:'Use separate pages and primary color: #112233',existingSite:old,projectId:'id'});assert.equal(edit.design.navigation,'pages');assert.equal(edit.theme.primary,'#112233');assert.deepEqual(edit.sections,old.sections);
assert.equal(reorderLinks([{type:'hero',buttonHref:'#website-section-1'}],i=>i+1)[0].buttonHref,'#website-section-2');
assert.ok(inspect(tech).find(c=>c.name==='Page navigation').ok);
const storage=new Map();global.window={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
assert.ok(rememberDraft('test',tech,'Created'));assert.ok(rememberDraft('test',tech,'Duplicate'));assert.equal(readDraftHistory('test').length,1);
for(let i=0;i<12;i++)assert.ok(rememberDraft('test',{...tech,siteName:'Northstar '+i},'Saved'));
assert.equal(readDraftHistory('test').length,8);assert.equal(readDraftHistory('test')[0].site.siteName,'Northstar 11');assert.equal(readDraftHistory('other').length,0);
console.log('V10 checks passed: categories, brief fields, schema, navigation, edits, links, export, inspector and local history.');
