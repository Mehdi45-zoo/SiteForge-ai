"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Send, Sparkles, Eye, LoaderCircle, Monitor, Smartphone } from "lucide-react";
import { SiteRenderer } from "@/components/site-renderer";
import type { SiteDocument } from "@/lib/types";

type Project={id:string;name:string;site_data:SiteDocument|null};
export function Builder({userEmail,initialProject}:{userEmail:string;initialProject?:Project}) {
  const [mobile,setMobile]=useState(false); const [messages,setMessages]=useState<{role:string;text:string}[]>([]);
  const [prompt,setPrompt]=useState(""); const [business,setBusiness]=useState(""); const [site,setSite]=useState<SiteDocument|null>(initialProject?.site_data??null);
  const [projectId,setProjectId]=useState(initialProject?.id??""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function generate(e:React.FormEvent){e.preventDefault();if(!prompt.trim())return;setBusy(true);setError("");try{
    const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,business,projectId,existingSite:site})});
    const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not generate website.");
    setMessages(old=>[...old,{role:"You",text:prompt},{role:"SiteForge",text:"Your template draft has been updated and saved."}]);setSite(data.site);setProjectId(data.projectId);setPrompt("");
  }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}finally{setBusy(false);}}
  return <main className="shell studio-shell" style={{paddingTop:22,paddingBottom:35}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}><Link href="/dashboard" style={{display:"flex",gap:8,alignItems:"center",fontSize:13,fontWeight:700}}><ArrowLeft size={16}/> Dashboard</Link><b>siteforge.</b><span className="muted" style={{fontSize:12}}>{userEmail}</span></header>
    <div className="studio-grid">
      <section className="card" style={{padding:22,display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",alignItems:"center",gap:9,color:"#7c3aed"}}><Sparkles size={18}/><b>Design assistant · Demo</b></div>
        <h1 style={{fontSize:27,marginBottom:4}}>{site?"Refine your website":"What are we building?"}</h1>
        <p className="muted" style={{fontSize:13,lineHeight:1.6}}>Describe your business and the website you want. Be as specific as you like.</p>
        <label style={{fontSize:12,fontWeight:700,marginTop:22,marginBottom:7}}>BUSINESS NAME (OPTIONAL)</label><input className="field" value={business} onChange={e=>setBusiness(e.target.value)} placeholder="e.g. Atelier Bakery"/>
        <div className="studio-messages" aria-live="polite">{messages.map((m,i)=><div key={i} className={m.role==="You"?"studio-user":"studio-assistant"}><b>{m.role}</b><p>{m.text}</p></div>)}</div><form onSubmit={generate} style={{marginTop:16,display:"flex",flexDirection:"column",flex:1}}>
          <label style={{fontSize:12,fontWeight:700,marginBottom:7}}>{site?"WHAT SHOULD CHANGE?":"DESCRIBE YOUR WEBSITE"}</label>
          <textarea className="field" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={site?"Make the design more elegant, add a testimonials section…":"Create a modern website for my Montreal bakery. Include a homepage, our story, menu, opening hours and contact details…"} style={{resize:"vertical",minHeight:190,lineHeight:1.6}}/>
          {error&&<p style={{color:"crimson",fontSize:12}}>{error}</p>}
          <button className="btn btn-primary" disabled={busy||!prompt.trim()} style={{marginTop:14}}>{busy?<><LoaderCircle size={16} className="animate-spin"/> Creating…</>:<><Send size={16}/>{site?"Apply changes":"Generate website"}</>}</button>
        </form>
        <p className="muted" style={{fontSize:11,lineHeight:1.5,marginTop:16}}>Demo mode uses templates, not AI. Review business details, claims, links and contact information before publishing.</p>
      </section>
      <section className="card" style={{overflow:"hidden",display:"flex",flexDirection:"column",background:"white"}}>
        <div style={{padding:"13px 17px",borderBottom:"1px solid #e5ebe7",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontWeight:700,fontSize:13,display:"flex",gap:8,alignItems:"center"}}><Eye size={15}/> Live preview</span><div className="studio-switch"><button type="button" aria-label="Desktop preview" aria-pressed={!mobile} onClick={()=>setMobile(false)}><Monitor size={17}/></button><button type="button" aria-label="Mobile preview" aria-pressed={mobile} onClick={()=>setMobile(true)}><Smartphone size={17}/></button></div></div>
        <div style={{flex:1,overflow:"auto",background:"#f7f9f7",padding:14}}>{site?<div style={{width:"100%",maxWidth:mobile?390:undefined,margin:"0 auto"}}><SiteRenderer site={site}/></div>:<div style={{height:"100%",minHeight:480,display:"grid",placeItems:"center",textAlign:"center",padding:35}}><div><div style={{width:54,height:54,margin:"0 auto",background:"#ede9fe",color:"#7c3aed",borderRadius:16,display:"grid",placeItems:"center"}}><Sparkles/></div><h2 style={{fontSize:22}}>Your website will appear here</h2><p className="muted" style={{fontSize:13}}>Start with a description on the left. Your template draft will appear in this preview.</p></div></div>}</div>
        {site&&<div style={{padding:12,borderTop:"1px solid #e5ebe7",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span className="muted" style={{fontSize:11}}>Saved to your projects</span><button className="btn btn-light" onClick={()=>window.open(`/preview/${projectId}`,"_blank")}>Open preview</button></div>}
      </section>
    </div>
  </main>;
}
