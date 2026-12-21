import type { SiteDocument, SiteSection } from "./types";
export const pageIds = ["home","services","about","gallery","contact"] as const;
export type SitePage = typeof pageIds[number];
export const pageTitle: Record<SitePage,string> = {home:"Home",services:"Services",about:"About",gallery:"Gallery",contact:"Contact"};
const groups: Record<SiteSection["type"],SitePage> = {hero:"home",features:"services",services:"services",about:"about",gallery:"gallery",testimonials:"about",contact:"contact",footer:"home"};
export function pageOf(section:SiteSection):SitePage{return groups[section.type];}
export function sitePages(site:SiteDocument):SitePage[]{return pageIds.filter(p=>p==="home"||site.sections.some(s=>s.type!=="footer"&&pageOf(s)===p));}
export function validPage(site:SiteDocument,value:unknown):SitePage{return sitePages(site).includes(value as SitePage)?value as SitePage:"home";}
export function sectionTarget(site:SiteDocument,section:SiteSection):number{
 const href=section.buttonHref?.trim();
 if(href){
  const match=/^#website-section-(\d+)$/.exec(href);
  if(match){const index=Number(match[1]);return Number.isSafeInteger(index)&&index>=0&&index<site.sections.length?index:-1;}
  if(/^#[a-z]+$/.test(href))return site.sections.findIndex(s=>s.type===href.slice(1));
  return -1;
 }
 const preferred=site.sections.findIndex(s=>s.type===(section.type==="hero"?"services":"contact"));
 if(preferred>=0)return preferred;
 return site.sections.findIndex(s=>s.type==="features"||s.type==="contact");
}
export function sectionHref(index:number){return `#website-section-${index}`;}
// Carry old numeric internal links along when sections are reordered or removed.
export function reorderLinks(sections:SiteSection[],oldToNew:(i:number)=>number):SiteSection[]{return sections.map(s=>{
 const match=/^#website-section-(\d+)$/.exec(s.buttonHref||"");if(!match)return s;
 const next=oldToNew(Number(match[1]));return {...s,buttonHref:next>=0?sectionHref(next):undefined};
});}
