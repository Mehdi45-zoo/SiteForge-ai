"use client";
import { designDirections,applyDirection } from "@/lib/design-directions";
import type { SiteDocument } from "@/lib/types";
export function DesignDirections({site,onChange}:{site:SiteDocument;onChange:(site:SiteDocument)=>void}){
 return <div className="sf-design-direction-grid">{designDirections.map(d=><button key={d.id} type="button" aria-pressed={site.design?.style===d.design.style&&site.theme.primary===d.theme.primary} onClick={()=>onChange(applyDirection(site,d.id))}><span className="sf-direction-preview" style={{background:d.theme.background,color:d.theme.text,borderColor:d.theme.accent}}><span style={{background:d.theme.primary}}/><i style={{background:d.theme.accent}}/><i style={{background:d.theme.primary}}/><b style={{color:d.theme.text}}>{d.name}</b></span><strong>{d.name}</strong><small>{d.description}</small></button>)}</div>;
}
