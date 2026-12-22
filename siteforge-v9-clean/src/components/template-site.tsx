"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers3, Sparkles, ScanLine, Compass, ArrowUpRight } from "lucide-react";
import { bestInk } from "@/lib/contrast";
import { getTemplate, templateImage } from "@/lib/templates";
import { pageOf, pageTitle, sectionHref, sectionTarget, sitePages, type SitePage } from "@/lib/site-navigation";
import type { SiteDocument, SiteSection } from "@/lib/types";

const featureIcons = [Layers3, Sparkles, ScanLine, Compass];
type TemplateProps={site:SiteDocument;page?:SitePage;onPage?:(p:SitePage)=>void;focusIndex?:number};
export function TemplateSite({site,page="home",onPage,focusIndex}:TemplateProps){
 const template=getTemplate(site.design?.visual||site.templateId);
 const layout=site.design?.layout||"split",typography=site.design?.typography||"modern";
 const variant=site.design?.style||"legacy",spacing=site.design?.spacing||"balanced",paged=site.design?.navigation==="pages";
 const t=site.theme;
 const dark=Number.parseInt(t.background.slice(1,3),16)<105;
 const style={color:t.text,backgroundColor:t.background,"--tpl-bg":t.background,"--tpl-text":t.text,"--tpl-primary":t.primary,"--tpl-accent":t.accent,"--tpl-border":t.text+"21","--tpl-soft":t.text+"08","--tpl-button-text":bestInk(t.primary)} as React.CSSProperties;
 const firstFeature=site.sections.findIndex(s=>s.type==="features"||s.type==="services"),firstAbout=site.sections.findIndex(s=>s.type==="about"),contact=site.sections.findIndex(s=>s.type==="contact");
 function pageLink(p:SitePage,index?:number){return {href:paged?`?page=${p}${index!==undefined?sectionHref(index):""}`:sectionHref(index??0),onClick:paged&&onPage?(event:React.MouseEvent<HTMLAnchorElement>)=>{event.preventDefault();onPage(p);}:undefined};}
 function jump(index:number){return pageLink(pageOf(site.sections[index]),index);}
 function button(section:SiteSection){const target=sectionTarget(site,section);return section.buttonText&&target>=0?<a className="sf-template-cta" {...jump(target)}>{section.buttonText}<ArrowRight size={16}/></a>:null;}
 function abstract(){return <div className="sf-template-abstract" aria-hidden="true"><div/><div/><div/></div>;}
 const mark=site.design?.brandMark?.trim();
 return <div className={`sf-template-site sf-rendered-site sf-template-${template?.id||"custom"} sf-layout-${layout} sf-typography-${typography} sf-style-${variant} sf-space-${spacing} ${dark?"sf-template-dark":""}`} style={style}>
  <a className="sf-website-skip" href="#website-content">Skip to content</a><header className="sf-template-nav">
   <a className="sf-v10-wordmark" {...pageLink("home",0)}>{mark&&<span className="sf-v10-mark" aria-hidden="true">{mark}</span>}<strong>{site.siteName}</strong></a>
   <nav aria-label="Website navigation">{paged?sitePages(site).map(p=><a key={p} {...pageLink(p)} aria-current={p===page?"page":undefined}>{pageTitle[p]}</a>):<>{firstFeature>=0&&<a {...jump(firstFeature)}>Explore</a>}{firstAbout>=0&&<a {...jump(firstAbout)}>About</a>}{contact>=0&&<a {...jump(contact)}>Contact</a>}</>}</nav>
   {variant==="legacy"&&firstFeature>=0?<a className="sf-template-nav-cta" {...jump(firstFeature)}>Discover <ArrowRight size={14}/></a>:contact>=0&&<a className="sf-template-nav-cta" {...jump(contact)}>Get in touch <ArrowRight size={14}/></a>}
  </header>
  <div id="website-content" tabIndex={-1}/>
  {paged&&page!=="home"&&<div className="sf-v10-page-top"><a {...pageLink("home",0)}>Home</a><span aria-hidden="true">/</span><h1>{pageTitle[page]}</h1></div>}
  {site.sections.map((section,i)=>{
   if(paged&&section.type!=="footer"&&pageOf(section)!==page&&!(page==="home"&&section.type==="features"))return null;
   const id=sectionHref(i).slice(1);
   if(section.type==="hero")return <section key={i} id={id} data-sf-selected={focusIndex===i} className="sf-template-hero">
     <div className="sf-template-copy">{section.eyebrow&&<p className="sf-template-kicker">{section.eyebrow}</p>}<h1>{section.title||site.siteName}</h1><p className="sf-template-description">{section.subtitle||section.body}</p><div className="sf-v10-actions">{button(section)}{variant!=="legacy"&&contact>=0&&sectionTarget(site,section)!==contact&&<a className="sf-v10-secondary" {...jump(contact)}>Contact <ArrowUpRight size={14}/></a>}</div></div>
     {template?<div className="sf-template-hero-image"><Image src={templateImage(template.id)} alt={template.imageAlt} width={512} height={512} sizes="(max-width: 720px) 90vw, 50vw" priority/>{site.design&&<span className="sf-illustration-label">Illustrative image</span>}</div>:layout!=="centered"?abstract():null}
   </section>;
   if(section.type==="footer")return <footer key={i} id={id} data-sf-selected={focusIndex===i} className="sf-template-footer"><strong>{site.siteName}</strong><p>{section.body}</p>{button(section)}<a {...pageLink("home",0)}>Back to top ↑</a></footer>;
   if(section.type==="about")return <section key={i} id={id} data-sf-selected={focusIndex===i} className="sf-template-about">{template?<div className="sf-template-about-art"><Image src={templateImage(template.id)} alt={template.imageAlt} width={512} height={512} sizes="(max-width: 720px) 90vw, 30vw"/></div>:<div className="sf-template-about-art">{abstract()}</div>}<div><p className="sf-template-kicker">{section.eyebrow||"Our approach"}</p><h2>{section.title}</h2><p>{section.body||section.subtitle}</p>{button(section)||contact>=0&&<a className="sf-template-text-link" {...jump(contact)}>Learn more <ArrowRight size={16}/></a>}</div></section>;
   if(section.type==="contact")return <section key={i} id={id} data-sf-selected={focusIndex===i} className="sf-template-contact"><h2>{section.title}</h2><p>{section.body||section.subtitle}</p>{button(section)}</section>;
   return <section key={i} id={id} data-sf-selected={focusIndex===i} className={`sf-template-features sf-v10-section-${section.variant||"cards"}`}><div className="sf-v10-section-heading">{section.eyebrow&&<p className="sf-template-kicker">{section.eyebrow}</p>}<h2>{section.title}</h2>{section.subtitle&&<p>{section.subtitle}</p>}{section.body&&<p>{section.body}</p>}</div>{section.items&&<div className="sf-template-feature-grid">{section.items.map((item,j)=>{const Icon=featureIcons[j%featureIcons.length];return <article key={j}><div className="sf-v10-feature-icon"><Icon size={23}/></div><div><h3>{item.title}</h3><p>{item.description}</p></div></article>;})}</div>}{button(section)}</section>;
  })}
  <div className="sf-rendered-brand"><Link href="/" target="_blank" rel="noreferrer">Made with <strong>siteforge<span>.</span></strong></Link></div>
 </div>;
}
