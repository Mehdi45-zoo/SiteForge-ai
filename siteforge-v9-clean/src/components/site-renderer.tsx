"use client";
import { useState } from "react";
import { bestInk } from "@/lib/contrast";
import { languageSite } from "@/lib/languages";
import { PublicInquiry } from "./public-inquiry";
import Link from "next/link";
import { TemplateSite } from "./template-site";
import { getTemplate } from "@/lib/templates";
import type { SiteDocument } from "@/lib/types";
import { pageOf, validPage, sectionTarget, sectionHref, type SitePage } from "@/lib/site-navigation";

function RenderContent({site,page,onPage,focusIndex}:{site:SiteDocument;page:SitePage;onPage?:(p:SitePage)=>void;focusIndex?:number}) {
  if (site.design || getTemplate(site.templateId)) return <TemplateSite site={site} page={page} onPage={onPage} focusIndex={focusIndex}/>;
  const t = site.theme;
  const isEditorial = /bakery|restaurant/i.test(site.businessType);
  return (
    <div className="sf-rendered-site" style={{ background: t.background, color: t.text, fontFamily: isEditorial ? "Georgia, serif" : "Arial, sans-serif", colorScheme: "light" }}>
      <header className="sf-rendered-nav" style={{borderColor: `${t.text}20`}}>
        <strong>{site.siteName}</strong>
        <nav>{site.sections.map((section, i) => ["about", "services", "contact"].includes(section.type) ? <a key={i} href={`#website-section-${i}`}>{section.type === "about" ? "About" : section.type === "services" ? "Services" : "Contact"}</a> : null)}</nav>
      </header>
      {site.sections.map((s, i) => <section id={`website-section-${i}`} data-sf-selected={focusIndex===i} key={i} className={`sf-rendered-section sf-rendered-${s.type}`} style={{borderColor: `${t.text}18`, background: s.type === "hero" ? `linear-gradient(135deg,${t.primary}18,${t.background})` : undefined}}>
        {s.eyebrow && <p className="sf-rendered-eyebrow" style={{color:t.primary}}>{s.eyebrow}</p>}
        {s.title && (s.type === "hero" ? <h1>{s.title}</h1> : <h2>{s.title}</h2>)}
        {s.subtitle && <p>{s.subtitle}</p>}
        {s.body && <p>{s.body}</p>}
        {s.buttonText && sectionTarget(site,s)>=0 && <a className="sf-rendered-cta" href={sectionHref(sectionTarget(site,s))} style={{background:t.primary,color:bestInk(t.primary)}}>{s.buttonText}</a>}
        {s.items && <div className="sf-rendered-items">{s.items.map((item,j) => <article key={j} style={{borderColor:`${t.text}24`}}><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>}
      </section>)}
      <div className="sf-rendered-brand"><Link href="/" target="_blank" rel="noreferrer">Made with <strong>siteforge<span>.</span></strong></Link></div>
    </div>
  );
}

export function SiteRenderer({site,publicSlug,pageParam,standalone=false,focusIndex,onNavigate}:{site:SiteDocument;publicSlug?:string;pageParam?:string;standalone?:boolean;focusIndex?:number;onNavigate?:(p:SitePage)=>void}) {
 const [alternate,setAlternate]=useState(false);
 const active=languageSite(site,alternate&&Boolean(site.translation?.enabled));
 const [currentPage,setCurrentPage]=useState<SitePage>("home");
 const focused=focusIndex!==undefined?active.sections[focusIndex]:undefined;
 const page=validPage(active,standalone?pageParam:focused?pageOf(focused):currentPage);
 const paged=site.design?.navigation==="pages";
 const changePage=(p:SitePage)=>{setCurrentPage(p);onNavigate?.(p);};
 return <div className="sf-rendered-site-shell" lang={active.language||"en"}>
  {site.translation?.enabled&&<div className="sf-site-language" style={{background:site.theme.background,color:site.theme.text}} aria-label="Website language"><button type="button" aria-pressed={!alternate} onClick={()=>setAlternate(false)}>{site.language==="fr"?"FR":"EN"}</button><button type="button" aria-pressed={alternate} onClick={()=>setAlternate(true)}>{site.translation.language==="fr"?"FR":"EN"}</button></div>}
  <RenderContent site={active} page={page} onPage={standalone?undefined:changePage} focusIndex={focusIndex}/>
  {site.contactForm&&(!paged||page==="contact")&&<div style={{background:active.theme.background,color:active.theme.text,"--sf-form-primary":active.theme.primary} as React.CSSProperties}><PublicInquiry slug={publicSlug} language={active.language||"en"}/></div>}
  {publicSlug&&<footer className="sf-public-safety" lang="en"><Link href={"/report?slug="+encodeURIComponent(publicSlug)}>Report website</Link><Link href="/privacy">Platform privacy</Link></footer>}
 </div>;
}
