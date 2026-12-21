import { z } from "zod";
export const privacyKinds=["access","rectification","portability","deletion","objection","complaint"] as const;
export const privacyLabels={access:"Access my personal data",rectification:"Correct my personal data",portability:"Request a portable copy",deletion:"Request account and data deletion",objection:"Raise an objection or withdraw consent",complaint:"Make a privacy complaint"} satisfies Record<typeof privacyKinds[number],string>;
export const reportKinds=["impersonation","fraud","privacy","copyright","harmful","other"] as const;
export const reportLabels={impersonation:"Impersonation",fraud:"Scam or deceptive content",privacy:"Personal information or privacy",copyright:"Copyright or trademark",harmful:"Harmful or unlawful content",other:"Other safety concern"} satisfies Record<typeof reportKinds[number],string>;
export const privacyInput=z.object({kind:z.enum(privacyKinds),detail:z.string().trim().max(600),acknowledged:z.literal(true)});
export const reportInput=z.object({slug:z.string().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),category:z.enum(reportKinds),website:z.string().max(100).optional()});
export const privacyReceipt=z.object({id:z.string().uuid(),status:z.enum(["received","reviewing","closed"]),created_at:z.string(),duplicate:z.boolean()});
export const privacyContact=()=>{
 const raw=process.env.SITEFORGE_PRIVACY_CONTACT_EMAIL;
 const checked=z.email().safeParse(raw?.trim());return checked.success?checked.data:null;
};
