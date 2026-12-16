import type { SiteDocument } from "@/lib/types";

export function SiteRenderer({site}:{site:SiteDocument}) {
  const t=site.theme;
  return <div style={{background:t.background,color:t.text,minHeight:"100%",fontFamily:"Arial,sans-serif"}}>
    {site.sections.map((s,i)=><section key={`${s.type}-${i}`} style={{padding:s.type==="hero"?"70px 7%":"42px 7%",borderBottom:`1px solid ${t.text}18`}}>
      {s.eyebrow&&<p style={{color:t.primary,fontSize:11,fontWeight:800,letterSpacing:2,textTransform:"uppercase"}}>{s.eyebrow}</p>}
      {s.title&&<h1 style={{fontSize:s.type==="hero"?42:27,lineHeight:1.1,margin:"12px 0",maxWidth:650}}>{s.title}</h1>}
      {s.subtitle&&<p style={{fontSize:17,lineHeight:1.6,maxWidth:620,opacity:.78}}>{s.subtitle}</p>}
      {s.body&&<p style={{lineHeight:1.7,maxWidth:700,opacity:.8}}>{s.body}</p>}
      {s.buttonText&&<span style={{display:"inline-block",background:t.primary,color:"#fff",padding:"12px 18px",borderRadius:8,marginTop:12,fontWeight:700,fontSize:13}}>{s.buttonText}</span>}
      {s.items&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:12,marginTop:20}}>{s.items.map((item,j)=><div key={j} style={{padding:16,border:`1px solid ${t.text}20`,borderRadius:10}}><b>{item.title}</b><p style={{fontSize:13,lineHeight:1.5,opacity:.7}}>{item.description}</p></div>)}</div>}
    </section>)}
  </div>;
}
