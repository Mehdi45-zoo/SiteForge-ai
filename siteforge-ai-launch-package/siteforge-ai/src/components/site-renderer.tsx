"use client";
import { useState } from "react";
import { languageSite } from "@/lib/languages";
import { PublicInquiry } from "./public-inquiry";
import Link from "next/link";
import { TemplateSite } from "./template-site";
import { getTemplate } from "@/lib/templates";
import type { SiteDocument } from "@/lib/types";

function RenderContent({ site }: { site: SiteDocument }) {
  if (site.design || getTemplate(site.templateId)) return <TemplateSite site={site} />;
  const t = site.theme;
  const isEditorial = /bakery|restaurant/i.test(site.businessType);
  const hasContact = site.sections.some(s => s.type === "contact");
  return (
    <div className="sf-rendered-site" style={{ background: t.background, color: t.text, fontFamily: isEditorial ? "Georgia, serif" : "Arial, sans-serif", colorScheme: "light" }}>
      <header className="sf-rendered-nav" style={{borderColor: `${t.text}20`}}>
        <strong>{site.siteName}</strong>
        <nav>{site.sections.map((section, i) => ["about", "services", "contact"].includes(section.type) ? <a key={i} href={`#website-section-${i}`}>{section.type === "about" ? "About" : section.type === "services" ? "Services" : "Contact"}</a> : null)}</nav>
      </header>
      {site.sections.map((s, i) => <section id={`website-section-${i}`} key={i} className={`sf-rendered-section sf-rendered-${s.type}`} style={{borderColor: `${t.text}18`, background: s.type === "hero" ? `linear-gradient(135deg,${t.primary}18,${t.background})` : undefined}}>
        {s.eyebrow && <p className="sf-rendered-eyebrow" style={{color:t.primary}}>{s.eyebrow}</p>}
        {s.title && (s.type === "hero" ? <h1>{s.title}</h1> : <h2>{s.title}</h2>)}
        {s.subtitle && <p>{s.subtitle}</p>}
        {s.body && <p>{s.body}</p>}
        {s.buttonText && (hasContact ? <a className="sf-rendered-cta" href={`#website-section-${site.sections.findIndex(x => x.type === "contact")}`} style={{background:t.primary}}>{s.buttonText}</a> : <span className="sf-rendered-cta" style={{background:t.primary}}>{s.buttonText}</span>)}
        {s.items && <div className="sf-rendered-items">{s.items.map((item,j) => <article key={j} style={{borderColor:`${t.text}24`}}><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>}
      </section>)}
      <div className="sf-rendered-brand"><Link href="/" target="_blank" rel="noreferrer">Made with <strong>siteforge<span>.</span></strong></Link></div>
    </div>
  );
}

export function SiteRenderer({site,publicSlug}:{site:SiteDocument;publicSlug?:string}) {
 const [alternate,setAlternate]=useState(false);
 const active=languageSite(site,alternate&&Boolean(site.translation?.enabled));
 return <div className="sf-rendered-site-shell" lang={active.language||"en"}>
  {site.translation?.enabled&&<div className="sf-site-language" style={{background:site.theme.background,color:site.theme.text}} aria-label="Website language"><button type="button" aria-pressed={!alternate} onClick={()=>setAlternate(false)}>{site.language==="fr"?"FR":"EN"}</button><button type="button" aria-pressed={alternate} onClick={()=>setAlternate(true)}>{site.translation.language==="fr"?"FR":"EN"}</button></div>}
  <RenderContent site={active}/>
  {site.contactForm&&<div style={{background:active.theme.background,color:active.theme.text,"--sf-form-primary":active.theme.primary} as React.CSSProperties}><PublicInquiry slug={publicSlug} language={active.language||"en"}/></div>}
 </div>;
}
