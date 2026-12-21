"use client";
import { useEffect,useState } from "react";
import { Globe,CheckCircle2 } from "lucide-react";
import { normalizeDomain } from "@/lib/publishing";
export function DomainPlanner({projectId}:{projectId:string}){
 const [domain,setDomain]=useState(""),[saved,setSaved]=useState(false),[error,setError]=useState("");
 const key="siteforge:planned-domain:"+projectId;
 useEffect(()=>{try{setDomain(window.localStorage.getItem(key)||"");}catch{/* optional browser storage */}},[key]);
 function save(){const hostname=normalizeDomain(domain);if(!hostname){setError("Enter a hostname, such as www.yourdomain.ca, with no URL path.");return;}try{window.localStorage.setItem(key,hostname);setDomain(hostname);setSaved(true);setError("");}catch{setError("Browser storage is unavailable.");}}
 return <section className="sf-usage-table sf-domain-planner"><h2><Globe size={20}/> Custom domain planning</h2><span className="sf-mode">Not connected</span><p className="sf-muted">Prepare a domain you own. Domain routing and ownership verification are not available yet; no DNS changes are made.</p><label className="sf-editor-field">Desired hostname<input className="sf-input" value={domain} maxLength={253} onChange={e=>{setDomain(e.target.value);setSaved(false);}} placeholder="www.yourdomain.ca"/></label><button type="button" className="sf-button sf-secondary" disabled={!domain.trim()} onClick={save}>Save domain idea</button>{saved&&<p className="sf-publish-ok"><CheckCircle2 size={15}/> Domain idea saved in this browser, not connected.</p>}{error&&<p className="sf-error" role="alert">{error}</p>}<p className="sf-muted">Live custom domains require a verified hosting integration, ownership verification, DNS and TLS. Your SiteForge address remains the public address.</p></section>;
}
