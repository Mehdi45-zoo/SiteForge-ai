import { z } from "zod";
import { normalizeDomain } from "./publishing";
export const domainRequestSchema=z.object({hostname:z.string(),proof_token:z.string().uuid(),updated_at:z.string()});
export type DomainRequest=z.infer<typeof domainRequestSchema>;
export function domainHostname(value:string){
 const hostname=normalizeDomain(value);
 if(!hostname||hostname.length>243||/(^|\.)(internal|onion|arpa)$/.test(hostname)||/(^|\.)vercel\.app$/.test(hostname))return null;
 return hostname;
}
export function proofName(hostname:string){return "_siteforge."+hostname;}
export function proofValue(token:string){return "siteforge-verify="+token;}
export function matchesProof(records:string[][],token:string){return records.some(record=>record.join("")===proofValue(token));}
