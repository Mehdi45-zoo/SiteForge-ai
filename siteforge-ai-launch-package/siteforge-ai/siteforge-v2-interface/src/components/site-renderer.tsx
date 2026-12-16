import type { SiteDocument } from "@/lib/types";

export function SiteRenderer({site}:{site:SiteDocument}) {
  const t=site.theme;
  const bakery=/bakery|restaurant/i.test(site.businessType);
  return <div className="forge-site" style={{background:t.background,color:t.text,fontFamily:bakery?'Georgia, serif':'Arial, sans-serif'}}>
    <header className="forge-nav"><strong>{site.siteName}</strong><nav>{site.sections.filter(s=>s.type==='services'||s.type==='about'||s.type==='contact').map((s,i)=><a key={i} href={`#forge-${s.type}`}>{s.title||s.type}</a>)}</nav></header>
    {site.sections.map((s,i)=><section id={`forge-${s.type}`} key={i} className={`forge-section forge-${s.type}`} style={{borderColor:`${t.text}18`,background:s.type==='hero'?`linear-gradient(135deg,${t.primary}20,${t.background})`:undefined}}>
      {s.eyebrow&&<p className="forge-eyebrow" style={{color:t.primary}}>{s.eyebrow}</p>}
      {s.title&&(s.type==='hero'?<h1>{s.title}</h1>:<h2>{s.title}</h2>)}
      {s.subtitle&&<p className="forge-lead">{s.subtitle}</p>}{s.body&&<p className="forge-lead">{s.body}</p>}
      {s.buttonText&&<a className="forge-cta" href="#forge-contact" style={{background:t.primary,color:'#fff'}}>{s.buttonText}</a>}
      {s.items&&<div className="forge-items">{s.items.map((item,j)=><article key={j} style={{borderColor:`${t.text}25`}}><span style={{color:t.primary}}>0{j+1}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>}
    </section>)}
    <div className="forge-brand"><a href="/" target="_blank" rel="noreferrer">✦ Made with SiteForge AI</a></div>
  </div>;
}
