"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Send, Sparkles, Eye, LoaderCircle } from "lucide-react";
import { SiteRenderer } from "@/components/site-renderer";
import type { SiteDocument } from "@/lib/types";

type Project={id:string;name:string;site_data:SiteDocument|null};
export function Builder({userEmail,initialProject}:{userEmail:string;initialProject?:Project}) {
  const [prompt,setPrompt]=useState(""); const [business,setBusiness]=useState(""); const [site,setSite]=useState<SiteDocument|null>(initialProject?.site_data??null);
  const [projectId,setProjectId]=useState(initialProject?.id??""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function generate(e:React.FormEvent){e.preventDefault();if(!prompt.trim())return;setBusy(true);setError("");try{
    const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,business,projectId,existingSite:site})});
    const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not generate website.");
    setSite(data.site);setProjectId(data.projectId);setPrompt("");
  }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}finally{setBusy(false);}}
  return <main className="shell" style={{paddingTop:22,paddingBottom:35}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}><Link href="/dashboard" style={{display:"flex",gap:8,alignItems:"center",fontSize:13,fontWeight:700}}><ArrowLeft size={16}/> Dashboard</Link><b>siteforge.</b><span className="muted" style={{fontSize:12}}>{userEmail}</span></header>
    <div style={{display:"grid",gridTemplateColumns:"minmax(300px,390px) 1fr",gap:18,minHeight:"78vh"}}>
      <section className="card" style={{padding:22,display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",alignItems:"center",gap:9,color:"#176b4a"}}><Sparkles size={18}/><b>AI website studio</b></div>
        <h1 style={{fontSize:27,marginBottom:4}}>{site?"Refine your website":"What are we building?"}</h1>
        <p className="muted" style={{fontSize:13,lineHeight:1.6}}>Describe your business and the website you want. Be as specific as you like.</p>
        <label style={{fontSize:12,fontWeight:700,marginTop:22,marginBottom:7}}>BUSINESS NAME (OPTIONAL)</label><input className="field" value={business} onChange={e=>setBusiness(e.target.value)} placeholder="e.g. Atelier Bakery"/>
        <form onSubmit={generate} style={{marginTop:16,display:"flex",flexDirection:"column",flex:1}}>
          <label style={{fontSize:12,fontWeight:700,marginBottom:7}}>{site?"WHAT SHOULD CHANGE?":"DESCRIBE YOUR WEBSITE"}</label>
          <textarea className="field" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={site?"Make the design more elegant, add a testimonials section…":"Create a modern website for my Montreal bakery. Include a homepage, our story, menu, opening hours and contact details…"} style={{resize:"vertical",minHeight:190,lineHeight:1.6}}/>
          {error&&<p style={{color:"crimson",fontSize:12}}>{error}</p>}
          <button className="btn btn-primary" disabled={busy||!prompt.trim()} style={{marginTop:14}}>{busy?<><LoaderCircle size={16} className="animate-spin"/> Creating…</>:<><Send size={16}/>{site?"Apply changes":"Generate website"}</>}</button>
        </form>
        <p className="muted" style={{fontSize:11,lineHeight:1.5,marginTop:16}}>AI output can contain mistakes. Review business details, claims, links and contact information before publishing.</p>
      </section>
      <section className="card" style={{overflow:"hidden",display:"flex",flexDirection:"column",background:"white"}}>
        <div style={{padding:"13px 17px",borderBottom:"1px solid #e5ebe7",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontWeight:700,fontSize:13,display:"flex",gap:8,alignItems:"center"}}><Eye size={15}/> Live preview</span><span className="muted" style={{fontSize:11}}>{site?"Draft preview":"Waiting for your description"}</span></div>
        <div style={{flex:1,overflow:"auto",background:"#f7f9f7",padding:14}}>{site?<SiteRenderer site={site}/>:<div style={{height:"100%",minHeight:480,display:"grid",placeItems:"center",textAlign:"center",padding:35}}><div><div style={{width:54,height:54,margin:"0 auto",background:"#e7f2ec",color:"#176b4a",borderRadius:16,display:"grid",placeItems:"center"}}><Sparkles/></div><h2 style={{fontSize:22}}>Your website will appear here</h2><p className="muted" style={{fontSize:13}}>Start with a description on the left. Your AI-generated draft will appear in this preview.</p></div></div>}</div>
        {site&&<div style={{padding:12,borderTop:"1px solid #e5ebe7",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span className="muted" style={{fontSize:11}}>Saved to your projects</span><button className="btn btn-light" onClick={()=>window.open(`/preview/${projectId}`,"_blank")}>Open preview</button></div>}
      </section>
    </div>
  </main>;
}
