import type { SiteDocument,SiteSection } from "./types";
import { pageOf, pageIds, pageTitle, reorderLinks, sectionTarget, sectionHref, type SitePage } from "./site-navigation";
import { siteSchema } from "./site-schema";
export const blocks = [
 {id:"offerings",label:"Service grid",detail:"Three customizable service cards",section:{type:"services",title:"Explore our services",variant:"cards",items:[{title:"Service one",description:"Add actual service details."},{title:"Service two",description:"Add actual service details."},{title:"Service three",description:"Add actual service details."}]}},
 {id:"process",label:"Process steps",detail:"A simple three-step journey",section:{type:"features",title:"How it works",variant:"list",items:[{title:"Explore",description:"Discover what we offer."},{title:"Connect",description:"Tell us about your requirements."},{title:"Plan",description:"Discuss the next steps."}]}},
 {id:"showcase",label:"Project showcase",detail:"A bento-style selection of work",section:{type:"gallery",title:"Selected work",variant:"spotlight",items:[{title:"Project one",description:"Describe a real project."},{title:"Project two",description:"Describe a real project."}]}},
 {id:"faq",label:"Frequently asked questions",detail:"Question and answer list",section:{type:"features",title:"Frequently asked questions",variant:"list",items:[{title:"How do I get started?",description:"Add your actual process."},{title:"How can I contact you?",description:"Add your business contact details."}]}},
 {id:"story",label:"About / story",detail:"Editorial text and visual layout",section:{type:"about",title:"Our story",body:"Introduce your business and its approach."}},
 {id:"call",label:"Contact invitation",detail:"A contact call to action",section:{type:"contact",title:"Let’s talk",body:"Add your verified business contact details."}},
] as const;
export type BlockId=typeof blocks[number]["id"];
export function insertBlock(site:SiteDocument,id:BlockId):{site:SiteDocument;index:number}|null{
 const block=blocks.find(b=>b.id===id);
 if(!block||site.sections.length>=12)return null;
 const index=Math.max(1,site.sections.length-1);
 const sections=site.sections.slice();
 sections.splice(index,0,structuredClone(block.section) as SiteSection);
 return {site:siteSchema.parse({...site,sections:reorderLinks(sections,i=>i>=index?i+1:i)}),index};
}
export function moveSection(site:SiteDocument,from:number,to:number):SiteDocument{
 const n=site.sections.length;
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<1||from>=n-1||to>=n-1||from===to)return site;
 const sections=site.sections.slice();
 const [item]=sections.splice(from,1);sections.splice(to,0,item);
 return {...site,sections:reorderLinks(sections,i=>i===from?to:from<to&&i>from&&i<=to?i-1:from>to&&i>=to&&i<from?i+1:i)};
}
export function duplicateSection(site:SiteDocument,index:number):SiteDocument|null{
 const n=site.sections.length;
 if(!Number.isInteger(index)||index<1||index>=n-1||n>=12||site.sections[index].type==="contact")return null;
 const sections=site.sections.slice();sections.splice(index+1,0,structuredClone(sections[index]));
 return siteSchema.parse({...site,sections:reorderLinks(sections,i=>i>index?i+1:i)});
}
const pageBlock:Record<Exclude<SitePage,"home">,BlockId>={services:"offerings",about:"story",gallery:"showcase",contact:"call"};
export function addPage(site:SiteDocument,page:SitePage){
 if(page==="home"||!pageIds.includes(page))return null;
 const existing=site.sections.findIndex(s=>s.type!=="footer"&&pageOf(s)===page);
 const result=existing>=0?{site,index:existing}:insertBlock(site,pageBlock[page]);
 if(!result)return null;
 return {site:{...result.site,design:{layout:"split",typography:"modern",visual:site.templateId||"none",...result.site.design,navigation:"pages"}} as SiteDocument,index:result.index};
}
export function pageSummary(site:SiteDocument){return pageIds.map(id=>({id,label:pageTitle[id],sections:site.sections.flatMap((section,index)=>section.type!=="footer"&&pageOf(section)===id?[index]:[])}))}
export function repairDraft(site:SiteDocument):SiteDocument {
 const contact=site.sections.findIndex(s=>s.type==="contact");
 const feature=site.sections.findIndex(s=>s.type==="features"||s.type==="services");
 return {...site,sections:site.sections.map(s=>{
   if(!s.buttonText||sectionTarget(site,s)>=0)return s;
   const target=s.type==="hero"&&feature>=0?feature:contact;
   return target>=0?{...s,buttonHref:sectionHref(target)}:s;
 })};
}
export function changeSummary(before:SiteDocument|null,after:SiteDocument):string{
 if(!before)return "Created a draft with "+after.sections.length+" sections.";
 const changed:string[]=[];
 if(before.siteName!==after.siteName)changed.push("name");
 if(before.description!==after.description)changed.push("search description");
 if(JSON.stringify(before.theme)!==JSON.stringify(after.theme))changed.push("color palette");
 if(JSON.stringify(before.design)!==JSON.stringify(after.design))changed.push("design");
 if(JSON.stringify(before.sections)!==JSON.stringify(after.sections))changed.push("website sections");
 return changed.length?"Updated "+changed.join(", ")+".":"No visible content changes.";
}
