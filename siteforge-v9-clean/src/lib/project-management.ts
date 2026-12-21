import type { SiteDocument } from "./types";
import { siteSchema } from "./site-schema";
export function renamedSite(input:unknown,name:string):SiteDocument|null{
 const parsed=siteSchema.safeParse(input);if(!parsed.success)return null;
 const site=parsed.data,old=site.siteName;
 return {...site,siteName:name,sections:site.sections.map(s=>s.type==="footer"&&s.title===old?{...s,title:name}:s)};
}
export function duplicateName(name:string){return (name.slice(0,73).trim()+" (copy)").slice(0,80);}
