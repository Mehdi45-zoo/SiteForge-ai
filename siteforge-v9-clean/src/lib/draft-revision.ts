import { z } from "zod";
// Preserve the database's exact timestamp, including sub-millisecond digits.
export const revisionSchema=z.string().max(50).regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/).refine(s=>Number.isFinite(Date.parse(s)));
export function sameRevision(expected:string|undefined|null,actual:string){return typeof expected==="string"&&expected===actual;}
export const conflictMessage="This draft changed in another tab or session. Your changes have not overwritten the saved version. Reload the latest draft or save a separate copy.";

// Make successive saved versions distinct even within the same millisecond.
export function nextRevision(previous?:string,now=Date.now()){const last=previous?Date.parse(previous):NaN;return new Date(Number.isFinite(last)?Math.max(now,last+1):now).toISOString();}
