"use client";
import { useEffect,useState } from "react";
import { Globe,CheckCircle2,Copy } from "lucide-react";
import { domainHostname,domainRequestSchema,proofName,proofValue,type DomainRequest } from "@/lib/domain-request";
export function DomainPlanner({projectId}:{projectId:string}){
 const [domain,setDomain]=useState(""),[saved,setSaved]=useState<DomainRequest|null>(null),[busy,setBusy]=useState(false),[proof,setProof]=useState<"match"|"not_found"|"unknown">("unknown"),[loading,setLoading]=useState(true),[error,setError]=useState(""),[message,setMessage]=useState("");
 useEffect(()=>{let active=true;
  fetch("/api/domains?projectId="+encodeURIComponent(projectId),{cache:"no-store"}).then(async r=>{
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Domain planning unavailable.");
   if(!active)return;if(d.domain){const parsed=domainRequestSchema.parse(d.domain);setSaved(parsed);setDomain(parsed.hostname);}
   else{try{setDomain(window.localStorage.getItem("siteforge:planned-domain:"+projectId)||"");}catch{/* Optional legacy idea */}}
  }).catch(e=>{if(active)setError(e instanceof Error?e.message:"Domain planning unavailable.");}).finally(()=>{if(active)setLoading(false);});
  return ()=>{active=false;};
 },[projectId]);
 async function doAction(action:"save"|"check"|"remove"){
  if(busy)return;if(action==="save"&&!domainHostname(domain)){setError("Enter a valid domain you control, such as www.yourdomain.ca.");return;}
  setBusy(true);setError("");setMessage("");
  try{
   const r=await fetch("/api/domains",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({projectId,action,hostname:domain})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Domain request failed.");
   if(action==="save"){setProof("unknown");const value=domainRequestSchema.parse(d.domain);setSaved(value);setDomain(value.hostname);try{window.localStorage.removeItem("siteforge:planned-domain:"+projectId);}catch{/* optional */}setMessage("Domain request saved to your workspace.");}
   if(action==="remove"){setProof("unknown");setSaved(null);setDomain("");setMessage("Domain request removed.");}
   if(action==="check"){setProof(d.proof==="match"?"match":d.proof==="not_found"?"not_found":"unknown");setMessage(d.proof==="match"?"Matching TXT record detected. Your domain is still not connected.":d.proof==="not_found"?"No matching TXT record detected yet. Check the record and wait for DNS propagation.":"DNS could not be checked. Try again later.");}
  }catch(e){setError(e instanceof Error?e.message:"Unable to process domain request.");}finally{setBusy(false);}
 }
 async function copy(value:string){try{await navigator.clipboard.writeText(value);setMessage("Copied.");}catch{setError("Select the field to copy it manually.");}}
 return <section className="sf-usage-table sf-domain-planner"><h2><Globe size={20}/> Custom domain setup</h2><span className="sf-mode">Not connected</span><p className="sf-muted">Save a hostname you own and prepare a DNS ownership check. Your current SiteForge address remains the only live address.</p>
 <ol className="sf-domain-stages"><li><strong>1. Domain request</strong><small>{saved?"Saved":"Choose a hostname"}</small></li><li><strong>2. DNS ownership check</strong><small>{proof==="match"?"Matching TXT detected this session":proof==="not_found"?"Matching TXT not detected":"Not checked this session"}</small></li><li><strong>3. Hosting &amp; HTTPS</strong><small>Unavailable in beta</small></li></ol>
 <label className="sf-editor-field">Desired hostname<input className="sf-input" value={domain} disabled={loading||busy} maxLength={253} onChange={e=>{setDomain(e.target.value);setMessage("");}} placeholder="www.yourdomain.ca"/></label>
 <div className="sf-editor-row"><button type="button" className="sf-button sf-secondary" disabled={loading||busy||!domain.trim()} onClick={()=>doAction("save")}>{busy?"Working…":"Save domain request"}</button>{saved&&<button type="button" className="sf-button sf-secondary" disabled={busy} onClick={()=>doAction("remove")}>Remove request</button>}</div>
 {saved&&<div className="sf-domain-proof"><h3>Ownership preparation · {saved.hostname}</h3><p className="sf-muted">For a domain you control, these are the TXT record details used for the optional check. This does not configure hosting or TLS.</p>
 <label className="sf-editor-field">TXT record name<input className="sf-input" readOnly value={proofName(saved.hostname)} onFocus={e=>e.currentTarget.select()}/></label>
 <button className="sf-button sf-secondary" type="button" onClick={()=>copy(proofName(saved.hostname))}><Copy size={14}/> Copy name</button>
 <label className="sf-editor-field">TXT record value<input className="sf-input" readOnly value={proofValue(saved.proof_token)} onFocus={e=>e.currentTarget.select()}/></label>
 <div className="sf-editor-row"><button className="sf-button sf-secondary" type="button" onClick={()=>copy(proofValue(saved.proof_token))}><Copy size={14}/> Copy value</button><button className="sf-button sf-secondary" type="button" disabled={busy||domain!==saved.hostname} onClick={()=>doAction("check")}>Check DNS</button></div></div>}
 {message&&<p className="sf-publish-ok" role="status"><CheckCircle2 size={15}/> {message}</p>}{error&&<p className="sf-error" role="alert">{error}</p>}
 <p className="sf-muted">No domain registration, DNS changes, live routing or certificates are created by SiteForge in this beta.</p></section>;
}
