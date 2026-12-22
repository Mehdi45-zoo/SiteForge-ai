import type { SiteDocument } from "./types";
export function languageSite(site:SiteDocument,alternate:boolean):SiteDocument {
 if(!alternate||!site.translation)return site;
 const tr=site.translation;
 return {...site,siteName:tr.siteName,businessType:tr.businessType,description:tr.description,sections:tr.sections,language:tr.language,translation:undefined};
}
export function addAlternate(site:SiteDocument):SiteDocument{
 const language=site.language||"en";
 return {...site,language,translation:{language:language==="en"?"fr":"en",enabled:false,siteName:site.siteName,businessType:site.businessType,description:site.description,sections:structuredClone(site.sections)}};
}
export function updateAlternate(site:SiteDocument,updated:SiteDocument):SiteDocument{
 if(!site.translation)return site;
 return {...site,theme:updated.theme,design:updated.design,contactForm:updated.contactForm,translation:{...site.translation,enabled:false,siteName:updated.siteName,businessType:updated.businessType,description:updated.description,sections:updated.sections}};
}
