export function normalizeDomain(value:string):string|null{
 const domain=value.trim().toLowerCase().replace(/\.$/,"");
 if(domain.length>253||domain.includes("://")||domain.includes("/")||domain.includes(":")||!domain.includes("."))return null;
 const labels=domain.split(".");
 if(labels.some(l=>l.length<1||l.length>63||!(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(l))))return null;
 if(!/^[a-z]{2,63}$/.test(labels.at(-1)!)||["localhost","local","test","invalid","example"].includes(labels.at(-1)!))return null;
 return domain;
}
export function publishAddress(slug:string,origin:string){return origin+"/s/"+slug;}

import type { SiteDocument } from "./types";
// Never pass an unreviewed alternate draft to a public renderer.
export function publicDocument(site:SiteDocument):SiteDocument{
 if(site.translation?.enabled)return site;
 const {translation,...publicSite}=site;
 void translation;
 return publicSite;
}
