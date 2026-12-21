import { siteSchema } from "./site-schema";
import type { SiteDocument } from "./types";
export type DraftVersion={id:string;createdAt:string;label:string;site:SiteDocument};
const key=(projectId:string)=>`siteforge:draft-versions:v1:${projectId}`;
export function readDraftHistory(projectId:string):DraftVersion[]{
 if(!projectId||typeof window==="undefined")return [];
 try{const raw:unknown=JSON.parse(window.localStorage.getItem(key(projectId))||"[]");if(!Array.isArray(raw))return [];
 return raw.slice(0,8).flatMap(v=>{const parsed=siteSchema.safeParse(v?.site);return parsed.success&&typeof v.id==="string"&&typeof v.createdAt==="string"&&typeof v.label==="string"?[{id:v.id,createdAt:v.createdAt,label:v.label,site:parsed.data}]:[];});}catch{return [];}
}
export function rememberDraft(projectId:string,site:SiteDocument,label:string):boolean{
 if(!projectId||typeof window==="undefined")return false;
 const parsed=siteSchema.safeParse(site);if(!parsed.success)return false;
 try{const old=readDraftHistory(projectId);if(old[0]&&JSON.stringify(old[0].site)===JSON.stringify(parsed.data))return true;
 const entry={id:crypto.randomUUID(),createdAt:new Date().toISOString(),label,site:parsed.data};
 const versions=[entry,...old].slice(0,8);while(versions.length>1&&JSON.stringify(versions).length>400_000)versions.pop();
 window.localStorage.setItem(key(projectId),JSON.stringify(versions));return true;}catch{return false;}
}
