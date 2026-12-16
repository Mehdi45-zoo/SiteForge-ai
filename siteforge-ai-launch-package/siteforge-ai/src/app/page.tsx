import Link from "next/link";
import { ArrowRight, WandSparkles, Globe, ShieldCheck, Layers3 } from "lucide-react";

export default function Home() {
  return <main>
    <nav className="shell" style={{height:82,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <Link href="/" style={{fontFamily:"Manrope",fontWeight:800,fontSize:22,letterSpacing:"-.06em"}}>siteforge<span style={{color:"#176b4a"}}>.</span></Link>
      <div style={{display:"flex",gap:24,alignItems:"center",fontSize:14}}><a href="#how">How it works</a><a href="#pricing">Pricing</a><Link href="/login">Log in</Link><Link className="btn btn-primary" href="/signup">Start creating <ArrowRight size={16}/></Link></div>
    </nav>
    <section className="shell" style={{paddingTop:88,paddingBottom:90,display:"grid",gridTemplateColumns:"1.04fr .96fr",gap:55,alignItems:"center"}}>
      <div>
        <div style={{display:"inline-flex",gap:8,alignItems:"center",background:"#e7f2ec",color:"#176b4a",padding:"8px 12px",borderRadius:99,fontSize:12,fontWeight:700}}><WandSparkles size={14}/> YOUR AI WEBSITE STUDIO</div>
        <h1 style={{fontSize:"clamp(48px,6vw,72px)",lineHeight:1.02,margin:"22px 0"}}>Your next website starts with a <span style={{color:"#176b4a"}}>conversation.</span></h1>
        <p className="muted" style={{fontSize:18,lineHeight:1.7,maxWidth:520}}>Describe your business. Get a polished website draft. Refine it by chatting with AI — no code or design skills required.</p>
        <div style={{display:"flex",gap:12,marginTop:30,flexWrap:"wrap"}}><Link href="/signup" className="btn btn-primary">Build my website <ArrowRight size={17}/></Link><a href="#how" className="btn btn-light">See how it works</a></div>
        <p className="muted" style={{fontSize:12,marginTop:18}}>Made for independent businesses and growing teams.</p>
      </div>
      <div className="card" style={{padding:16,boxShadow:"0 25px 80px #20372b12",transform:"rotate(1deg)"}}>
        <div style={{display:"flex",gap:6,borderBottom:"1px solid #edf0ed",padding:"4px 4px 14px"}}><i style={{width:8,height:8,borderRadius:9,background:"#f1a39a"}}/><i style={{width:8,height:8,borderRadius:9,background:"#edcc7c"}}/><i style={{width:8,height:8,borderRadius:9,background:"#8bc7a2"}}/><span className="muted" style={{fontSize:11,marginLeft:8}}>preview.siteforge.ai</span></div>
        <div style={{background:"#f3eee7",borderRadius:12,marginTop:14,padding:"28px 25px",minHeight:335}}>
          <div style={{fontSize:11,letterSpacing:2,color:"#94724d",fontWeight:700}}>ATELIER • BAKERY</div>
          <h2 style={{fontSize:39,lineHeight:1.05,color:"#352a22",margin:"18px 0 10px"}}>A little joy,<br/>fresh from the oven.</h2>
          <p style={{color:"#75675c",fontSize:13,lineHeight:1.6,maxWidth:260}}>Small-batch pastries, slow mornings and the finest local ingredients.</p>
          <div style={{display:"inline-block",background:"#6b4935",color:"white",padding:"11px 17px",borderRadius:6,fontSize:11,marginTop:10}}>EXPLORE THE MENU</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginTop:28}}>
            {["Croissants","Seasonal tarts","Fresh coffee"].map((v,i)=><div key={v} style={{height:82,background:["#dfc7a9","#d7b8a4","#e9d8bd"][i],borderRadius:7,display:"flex",alignItems:"end",padding:8,fontSize:10,color:"#4b392c",fontWeight:700}}>{v}</div>)}
          </div>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",padding:"13px 4px 1px",fontSize:12}}><span style={{fontWeight:700}}>AI-generated preview</span><span style={{color:"#176b4a"}}>● Ready to edit</span></div>
      </div>
    </section>
    <section id="how" style={{background:"white",padding:"75px 0"}}>
      <div className="shell"><div style={{maxWidth:580}}><p style={{color:"#176b4a",fontWeight:700,fontSize:12,letterSpacing:2}}>A SIMPLER WAY TO GET ONLINE</p><h2 style={{fontSize:42,margin:"12px 0"}}>From idea to online in three steps.</h2></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:18,marginTop:32}}>
          {[["01","Tell us about your business","Share your business name, services, audience and the style you like."],["02","Create and refine","AI creates your first draft. Ask for changes in plain language."],["03","Publish when ready","Choose a plan, connect a domain and share your new website."]].map(([n,t,d])=><div className="card" key={n} style={{padding:25}}><div style={{color:"#176b4a",fontWeight:800,fontSize:13}}>{n}</div><h3 style={{fontSize:21}}>{t}</h3><p className="muted" style={{lineHeight:1.65,fontSize:14}}>{d}</p></div>)}
        </div>
      </div>
    </section>
    <section id="pricing" className="shell" style={{padding:"76px 0",textAlign:"center"}}><p style={{color:"#176b4a",fontWeight:700,fontSize:12,letterSpacing:2}}>SIMPLE PLANS</p><h2 style={{fontSize:42,margin:"10px 0"}}>Start free. Grow when ready.</h2><p className="muted">Explore the builder before choosing a paid plan.</p><div style={{display:"flex",justifyContent:"center",gap:18,marginTop:28,flexWrap:"wrap"}}>
      {[["Starter","$19","For getting your first site online"],["Pro","$39","For businesses ready to grow"],["Studio","$79","For teams managing more sites"]].map(([n,p,d])=><div className="card" key={n} style={{width:250,padding:23,textAlign:"left"}}><b>{n}</b><h3 style={{fontSize:36,margin:"12px 0"}}>{p}<small style={{fontSize:13,fontWeight:400}}>/mo</small></h3><p className="muted" style={{fontSize:13}}>{d}</p><Link href="/signup" className="btn btn-light" style={{width:"100%",marginTop:12}}>Get started</Link></div>)}
    </div><p className="muted" style={{fontSize:11,marginTop:20}}>Illustrative launch pricing. Plans and features can be configured before public launch.</p></section>
    <footer style={{background:"#17231f",color:"white",padding:"30px 0"}}><div className="shell" style={{display:"flex",justifyContent:"space-between",fontSize:13}}><b>siteforge.</b><span style={{color:"#a8b8af"}}>Websites, made by conversation.</span><span style={{color:"#a8b8af"}}>© {new Date().getFullYear()} SiteForge AI</span></div></footer>
  </main>;
}
