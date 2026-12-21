import { siteSchema } from "./site-schema";
import type { SiteDocument } from "./types";
const key=(user:string,id:string)=>"siteforge:recovery:v1:"+encodeURIComponent(user)+":"+id;
export function readRecovery(user:string,id:string):{site:SiteDocument;savedAt:string;revision?:string}|null{
 if(!id||typeof window==="undefined")return null;
 try{const v=JSON.parse(window.localStorage.getItem(key(user,id))||"null");const parsed=siteSchema.safeParse(v?.site);return parsed.success&&typeof v.savedAt==="string"?{site:parsed.data,savedAt:v.savedAt,revision:typeof v.revision==="string"?v.revision:undefined}:null;}catch{return null;}
}
export function saveRecovery(user:string,id:string,site:SiteDocument,revision?:string){if(!id||typeof window==="undefined")return false;try{const parsed=siteSchema.safeParse(site);if(!parsed.success)return false;const content=JSON.stringify({site:parsed.data,revision,savedAt:new Date().toISOString()});if(content.length>120000)return false;window.localStorage.setItem(key(user,id),content);return true;}catch{return false;}}
export function clearRecovery(user:string,id:string){if(!id||typeof window==="undefined")return;try{window.localStorage.removeItem(key(user,id));}catch{/* storage unavailable */}}
