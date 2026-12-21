"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2,AlertCircle,ArrowLeft,ExternalLink,Globe,History,LoaderCircle,Copy,Eye } from "lucide-react";
import { Wordmark } from "./wordmark";
import { inspect } from "@/lib/website-inspector";
import type { SiteDocument } from "@/lib/types";
import { DraftBackup } from "./draft-backup";
import { DomainPlanner } from "./domain-planner";
import { publishAddress } from "@/lib/publishing";
import { sitePages,pageTitle } from "@/lib/site-navigation";
type Publication={slug:string;is_live:boolean;published_at:string};
type Version={id:string;created_at:string};
export function PublishPanel({projectId,site,draftUpdatedAt,initialPublication,versions,pageLoads,unavailable}:{projectId:string;site:SiteDocument;draftUpdatedAt:string;initialPublication:Publication|null;versions:Version[];pageLoads:{day:string;page_loads:number}[]|null;unavailable:boolean}){
 const router=useRouter();
 const [publication,setPublication]=useState(initialPublication);
 const [slug,setSlug]=useState(initialPublication?.slug||site.siteName.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60).replace(/-$/,""));
 const [reviewed,setReviewed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 const checks=inspect(site);
 const [origin,setOrigin]=useState("");
 useEffect(()=>setOrigin(window.location.origin),[]);
 const publicUrl=publication&&origin?publishAddress(publication.slug,origin):"";
 const privateAlternate=!!site.translation&&!site.translation.enabled;
 const pending=publication?.is_live&&Date.parse(draftUpdatedAt)>Date.parse(publication.published_at);
 async function copyUrl(){try{await navigator.clipboard.writeText(publicUrl);setMessage("Public website link copied.");}catch{setError("Copy the public address from the field below.");}}
 async function perform(action:"publish"|"unpublish"|"restore",versionId?:string){
  if(busy)return;if(action==="publish"&&publication?.slug&&slug!==publication.slug&&!window.confirm("Change the public address? Existing links to the old address may stop working."))return;setBusy(true);setError("");setMessage("");
  try{
   const response=await fetch("/api/publish",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,projectId,slug,reviewed,versionId,expectedUpdatedAt:draftUpdatedAt})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Request failed.");
   if(action==="restore"){router.push("/builder/"+projectId);return;}
   if(action==="publish"){setPublication(data.publication);setMessage("Your saved website is published. Share its public address.");}
   else{setPublication(p=>p?{...p,is_live:false}:null);setMessage("Your website is now unpublished.");}
   setReviewed(false);router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Publishing failed.");}finally{setBusy(false);}
 }
 return <main className="sf-app sf-usage"><header className="sf-usage-top"><Wordmark/><Link href={"/builder/"+projectId} className="sf-button sf-secondary"><ArrowLeft size={16}/> Forge Studio</Link></header>
 <div className="sf-usage-content"><div className="sf-usage-heading"><div><p className="sf-muted">Workspace / Publication</p><h1>Publish {site.siteName}.</h1><p className="sf-muted">Review your saved draft and choose its public address.</p></div><span className="sf-mode"><Globe size={15}/> {publication?.is_live?"Published":"Not published"}</span></div>
 {unavailable&&<div className="sf-usage-notice"><AlertCircle size={20}/><div><strong>Publishing storage unavailable</strong><p>Install the V7 database migration before opening this website to visitors.</p></div></div>}
 {pending&&<div className="sf-usage-notice"><AlertCircle size={19}/><div><strong>Unpublished draft changes</strong><p>Your saved draft is newer than the live snapshot. Publish an update when ready.</p></div></div>}
 <div className="sf-publish-grid"><section className="sf-usage-table sf-publish-form"><h2>Public website address</h2><label htmlFor="site-slug">Website address</label><div className="sf-slug-field"><span>/s/</span><input id="site-slug" value={slug} onChange={e=>setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,60))} placeholder="your-business"/></div><p className="sf-muted">Published on your current SiteForge host. Custom domains are not connected.</p>
 <Link className="sf-button sf-secondary" href={"/preview/"+projectId} target="_blank" rel="noreferrer"><Eye size={15}/> Preview saved draft</Link>
 {publication?.is_live&&<><Link className="sf-button sf-secondary" href={"/s/"+publication.slug} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open live website</Link><label className="sf-editor-field">Share address<input className="sf-input" value={publicUrl||"/s/"+publication.slug} readOnly onFocus={e=>e.currentTarget.select()}/></label><button type="button" className="sf-button sf-secondary" disabled={!publicUrl} onClick={copyUrl}><Copy size={15}/> Copy public link</button><p className="sf-muted">Last published: {new Date(publication.published_at).toLocaleString()}</p></>}
 {site.design?.navigation==="pages"&&<div className="sf-publish-pages"><strong>Preview pages</strong>{sitePages(site).map(p=><Link key={p} className="sf-button sf-secondary" target="_blank" rel="noreferrer" href={"/preview/"+projectId+"?page="+p}>{pageTitle[p]}</Link>)}</div>}
 {privateAlternate&&<div className="sf-usage-notice"><AlertCircle size={18}/><div><strong>Review alternate language draft</strong><p>Enable the reviewed alternate language or remove it in Forge Studio before publishing. This protects unreviewed content.</p><Link className="sf-button sf-secondary" href={"/builder/"+projectId}>Open editor</Link></div></div>}
 <div className="sf-publish-review"><label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I reviewed the website and have permission to publish its content. It contains no private contact information or unverified claims.</label></div>
 <button type="button" className="sf-button sf-primary" disabled={busy||unavailable||privateAlternate||!reviewed||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length<3} onClick={()=>perform("publish")}>{busy?<LoaderCircle className="sf-spin" size={17}/>:<Globe size={17}/>} {publication?.is_live?"Publish update":"Publish website"}</button>
 {publication?.is_live&&<button className="sf-button sf-secondary" disabled={busy} onClick={()=>{if(window.confirm("Unpublish this website? Visitors will no longer be able to open it."))void perform("unpublish");}}>Unpublish</button>}
 {error&&<p className="sf-error" role="alert">{error}</p>}{message&&<p role="status" className="sf-publish-ok">{message}</p>}
 <p className="sf-muted">Publishing uses the saved draft, not unsaved editor changes. Editing the draft will not affect the live snapshot.</p></section>
 <section className="sf-usage-table"><h2>Website inspector</h2>{checks.map(check=><div key={check.name} className="sf-inspector-item">{check.ok?<CheckCircle2 size={18} className="sf-check-ok"/>:<AlertCircle size={18} className="sf-check-warn"/>}<div><strong>{check.name}</strong><p>{check.detail}</p></div></div>)}<p className="sf-muted">These are basic automated checks, not a guarantee of accessibility, SEO ranking or content accuracy. Published pages use noindex during the beta.</p></section></div>
 <DomainPlanner projectId={projectId}/><section className="sf-usage-table"><h2>Saved draft backup</h2><p className="sf-muted">Download this private website draft as JSON. This is not a hosted backup or a restore of the published snapshot.</p><DraftBackup projectId={projectId}/></section><section className="sf-usage-table"><h2>Website activity</h2>{pageLoads===null?<p className="sf-muted">Activity is unavailable.</p>:<><strong className="sf-load-count">{pageLoads.reduce((sum,item)=>sum+item.page_loads,0).toLocaleString()}</strong><p className="sf-muted">Recorded page-load events in the latest 30 active days. Includes repeats, bots and previews; not verified unique visitors. No tracking cookies or IP addresses are stored by this counter.</p></>}<Link href="/inquiries" className="sf-button sf-secondary">Inquiry inbox</Link></section><section className="sf-usage-table"><h2><History size={19}/> Publication history</h2>{versions.length===0?<p className="sf-muted">Your first publish will create a version.</p>:versions.map(v=><div className="sf-version-row" key={v.id}><span>{new Date(v.created_at).toLocaleString()}</span><button className="sf-button sf-secondary" disabled={busy} onClick={()=>{if(window.confirm("Restore this version to your private draft? Your live website will not change."))void perform("restore",v.id);}}>Restore draft</button></div>)}</section>
 </div></main>;
}
