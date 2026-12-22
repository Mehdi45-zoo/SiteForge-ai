"use client";
import { useState } from "react";
import { Search,Wrench } from "lucide-react";
import type { SiteDocument } from "@/lib/types";
import { repairDraft } from "@/lib/studio-tools";
import { pageTitle,sitePages } from "@/lib/site-navigation";
export function SearchPreview({site,onChange,busy}:{site:SiteDocument;onChange:(site:SiteDocument)=>void;busy:boolean}){
 const [page,setPage]=useState("home");
 const pages=site.design?.navigation==="pages"?sitePages(site):["home"] as const;
 const active=pages.find(p=>p===page)||"home";
 const title=active==="home"?site.siteName:pageTitle[active]+" | "+site.siteName;
 const fixed=repairDraft(site);
 const canRepair=JSON.stringify(fixed)!==JSON.stringify(site);
 return <section className="sf-search-preview"><h3><Search size={17}/> Search preview</h3>
 <label className="sf-editor-field">Page<select className="sf-input" value={active} onChange={e=>setPage(e.target.value)}>{pages.map(p=><option key={p} value={p}>{pageTitle[p]}</option>)}</select></label>
 <div className="sf-search-snippet"><small>Website preview · {active==="home"?"Home":pageTitle[active]}</small><strong>{title}</strong><p>{site.description||"No search description yet."}</p></div>
 <p className="sf-muted">{title.length} title characters · {site.description.length} description characters. Display may vary by search engine. SiteForge beta public pages are intentionally noindex.</p>
 {canRepair&&<button className="sf-button sf-secondary" disabled={busy} onClick={()=>onChange(fixed)}><Wrench size={15}/> Repair invalid internal buttons</button>}
 </section>;
}
