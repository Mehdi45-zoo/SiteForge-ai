import type { SiteDocument } from "./types";
type Direction=NonNullable<SiteDocument["design"]>;
export const designDirections=[
 {id:"aurora",name:"Aurora",description:"Dark technology, luminous accents",theme:{primary:"#A78BFA",background:"#100D1D",text:"#F7F4FF",accent:"#D8B4FE"},design:{style:"bento",layout:"split",typography:"modern",spacing:"balanced"}},
 {id:"atelier",name:"Atelier",description:"Refined editorial, warm neutral tones",theme:{primary:"#6F4936",background:"#F8F3EA",text:"#30251F",accent:"#D3B196"},design:{style:"editorial",layout:"editorial",typography:"serif",spacing:"airy"}},
 {id:"clarity",name:"Clarity",description:"Crisp white, contemporary simplicity",theme:{primary:"#2357A6",background:"#F6F8FC",text:"#1D2B40",accent:"#B8D2F4"},design:{style:"minimal",layout:"centered",typography:"modern",spacing:"balanced"}},
 {id:"monument",name:"Monument",description:"Architectural, confident and structured",theme:{primary:"#E8A34D",background:"#151A22",text:"#F2F4F8",accent:"#A9B8C9"},design:{style:"classic",layout:"split",typography:"modern",spacing:"compact"}}
] as const;
export function applyDirection(site:SiteDocument,id:string):SiteDocument{
 const choice=designDirections.find(d=>d.id===id);if(!choice)return site;
 const design:Direction={visual:site.templateId||"none",...site.design,...choice.design};
 return {...site,theme:{...choice.theme},design,sections:site.sections.map(s=>["features","services","gallery"].includes(s.type)?{...s,variant:choice.design.style==="bento"?"spotlight":choice.design.style==="editorial"?"list":"cards"}:s)};
}
