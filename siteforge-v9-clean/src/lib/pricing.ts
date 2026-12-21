// Proposed prices only. The approved catalogue will follow measured AI costs.
export const DAILY_CREDITS=3;
export const planIds=["free","lite","starter","professional","agency"] as const;
export type PlanId=typeof planIds[number];
export const plans=[
  {id:"free",name:"Free",cents:0,credits:10,description:"For exploring your ideas.",features:["Unlimited websites & publishing","Visual editor and live previews","Website templates","Publication history","SiteForge branding"]},
  {id:"lite",name:"Lite",cents:499,credits:25,description:"For independent creators.",features:["Everything in Free","Additional monthly credit options","Premium templates (planned)","Brand customization","Website analytics & contact forms"]},
  {id:"starter",name:"Starter",cents:1999,credits:80,description:"For small businesses.",features:["Everything in Lite","Custom domains (planned)","Remove branding (planned)","SEO tools & bilingual websites","Inquiry management","Website export","Developer Studio (beta)"]},
  {id:"professional",name:"Professional",cents:3999,credits:200,description:"For ambitious businesses.",features:["Everything in Starter","Monthly credit rollover (planned)","Advanced AI editing (planned)","Custom design systems (planned)","Advanced analytics (planned)","Team collaboration (planned)","Priority support (planned)"]},
  {id:"agency",name:"Agency",cents:7999,credits:400,description:"For creative teams & agencies.",features:["Everything in Professional","Client workspaces (planned)","Team roles & permissions (planned)","White-label publishing (planned)","Member credit allocation (planned)","Website transfers (planned)","Activity & security logs (planned)"]}
] as const;

type Feature = {label:string; from:PlanId; state:"beta"|"planned"; note?:string};
export const featureGroups:{name:string;features:Feature[]}[]=[
 {name:"Create & publish",features:[
  {label:"Unlimited website projects",from:"free",state:"beta",note:"No project-count cap; infrastructure limits apply."},
  {label:"Public website publishing",from:"free",state:"beta",note:"On your SiteForge host; public pages are noindex in beta."},
  {label:"Credit-free visual editing",from:"free",state:"beta"},
  {label:"Desktop, tablet and mobile previews",from:"free",state:"beta"},
  {label:"Website templates",from:"free",state:"beta"},
  {label:"Publication history & restore",from:"free",state:"beta"},
  {label:"Project management & search",from:"free",state:"beta"},
  {label:"Local draft recovery and history",from:"free",state:"beta",note:"Device-local recovery; save to synchronize the project."},
  {label:"Separate page views and design directions",from:"free",state:"beta"},
  {label:"Guided website planning",from:"free",state:"beta",note:"Local brief builder; not an AI chat."},
  {label:"Premium template collection",from:"lite",state:"planned"},
  {label:"Custom domains",from:"starter",state:"planned"},
  {label:"Remove SiteForge branding",from:"starter",state:"planned"},
  {label:"Static HTML website export",from:"starter",state:"beta",note:"Portable content and styling; hosted forms and images are not included."},
  {label:"Developer source view",from:"free",state:"beta",note:"View the static source copy."},
  {label:"HTML, CSS & JavaScript editor",from:"starter",state:"beta",note:"Independent code copy, isolated local preview, source ZIP. Available free during beta."},
  {label:"AI code debugging & Git integration",from:"professional",state:"planned"},
  {label:"Reference website import",from:"professional",state:"planned"},
 ]},
 {name:"AI & credits",features:[
  {label:"Daily renewable credits",from:"free",state:"beta",note:"3 daily at 00:00 Eastern; metered AI is inactive."},
  {label:"Monthly credit add-ons",from:"lite",state:"planned",note:"Prices can be previewed today; no subscription is activated."},
  {label:"Monthly credit rollover",from:"professional",state:"planned"},
  {label:"Advanced AI editing",from:"professional",state:"planned"},
  {label:"AI-assisted planning chat",from:"professional",state:"planned"},
  {label:"AI image & logo generation",from:"professional",state:"planned"},
 ]},
 {name:"Brand & business",features:[
  {label:"Brand colors & typography",from:"lite",state:"beta"},
  {label:"Basic website inspector",from:"starter",state:"beta",note:"Basic checks, not a complete audit."},
  {label:"Page-load analytics",from:"lite",state:"beta",note:"Approximate event counts, not unique visitors."},
  {label:"Contact forms",from:"lite",state:"beta"},
  {label:"Customer inquiry inbox",from:"starter",state:"beta"},
  {label:"English & French editing",from:"starter",state:"beta",note:"Manual translation; reviewed alternate language."},
  {label:"Automatic AI translation",from:"professional",state:"planned"},
  {label:"Advanced SEO & analytics",from:"professional",state:"planned"},
  {label:"Booking & business integrations",from:"professional",state:"planned"},
  {label:"Reusable design systems",from:"professional",state:"planned"},
 ]},
 {name:"Teams & agencies",features:[
  {label:"Team collaboration",from:"professional",state:"planned"},
  {label:"Priority support",from:"professional",state:"planned"},
  {label:"Client workspaces",from:"agency",state:"planned"},
  {label:"Roles & permissions",from:"agency",state:"planned"},
  {label:"White-label publishing",from:"agency",state:"planned"},
  {label:"Per-member credit allocation",from:"agency",state:"planned"},
  {label:"Client website transfers",from:"agency",state:"planned"},
  {label:"Activity & security logs",from:"agency",state:"planned"},
 ]}
];
export const extraOptions=[
  {credits:0,cents:0},{credits:50,cents:699},{credits:100,cents:1299},
  {credits:250,cents:2999},{credits:500,cents:5499},{credits:1000,cents:9999}
] as const;
export function getPlan(value:unknown):PlanId|undefined {
  return typeof value==="string"&&(planIds as readonly string[]).includes(value)?value as PlanId:undefined;
}
export function getExtra(value:unknown):number {
  if(typeof value!=="string"&&typeof value!=="number")return 0;
  const n=Number(value);return extraOptions.some(option=>option.credits===n)?n:0;
}
export function pricingQuery(plan:PlanId,extra=0) {
  return "?plan="+plan+(plan!=="free"&&getExtra(extra)>0?"&extra="+getExtra(extra):"");
}
export function cad(cents:number){return (cents/100).toFixed(2);}
export function getQuote(plan:PlanId,extra:number) {
  const tier=plans.find(item=>item.id===plan)!;
  const add=extraOptions.find(item=>item.credits===(plan==="free"?0:getExtra(extra)))||extraOptions[0];
  return {tier,add,credits:tier.credits+add.credits,cents:tier.cents+add.cents};
}
