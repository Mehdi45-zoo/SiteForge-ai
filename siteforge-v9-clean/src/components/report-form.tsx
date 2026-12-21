"use client";
import { useState,type FormEvent } from "react";
import { reportKinds,reportLabels,reportInput } from "@/lib/trust";
export function ReportForm({initialSlug}:{initialSlug:string}){
 const [slug,setSlug]=useState(initialSlug),[category,setCategory]=useState<typeof reportKinds[number]>("fraud"),[website,setWebsite]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;setMessage("");setError("");const input=reportInput.safeParse({slug:slug.trim().toLowerCase(),category,website});if(!input.success){setError("Enter the website address slug and a reason.");return;}setBusy(true);
 try{const r=await fetch("/api/report",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input.data)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Report could not be recorded.");setMessage("Your concern was recorded or was already reported recently. Reports do not automatically remove websites.");}
 catch(e){setError(e instanceof Error?e.message:"Unable to record report.");}finally{setBusy(false);}}
 return <form className="sf-legal-form" onSubmit={submit}>
 <label className="sf-editor-field">SiteForge website address (slug)<input className="sf-input" value={slug} onChange={e=>setSlug(e.target.value)} required maxLength={60} placeholder="your-website" /></label><p className="sf-muted">For example, enter your-website for a SiteForge address ending in /s/your-website.</p>
 <label className="sf-editor-field">Reason<select value={category} className="sf-input" onChange={e=>setCategory(e.target.value as typeof reportKinds[number])}>{reportKinds.map(k=><option key={k} value={k}>{reportLabels[k]}</option>)}</select></label>
 <label className="sf-sr-only" aria-hidden="true">Website<input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label>
 <button type="submit" className="sf-button sf-primary" disabled={busy||!!message}>{busy?"Submitting…":"Submit report"}</button>{error&&<p className="sf-error" role="alert">{error}</p>}{message&&<p className="sf-publish-ok" role="status">{message}</p>}</form>;
}
