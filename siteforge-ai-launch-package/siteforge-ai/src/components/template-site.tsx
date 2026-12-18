import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers3, Sparkles, ScanLine } from "lucide-react";
import { getTemplate, templateImage } from "@/lib/templates";
import type { SiteDocument } from "@/lib/types";

const featureIcons = [Layers3, Sparkles, ScanLine];
export function TemplateSite({ site }: { site: SiteDocument }) {
  const template = getTemplate(site.design?.visual || site.templateId);
  const layout = site.design?.layout || "split";
  const typography = site.design?.typography || "modern";
  const t = site.theme;
  const dark = Number.parseInt(t.background.slice(1,3), 16) < 105;
  const primaryLight = (parseInt(t.primary.slice(1,3),16)*.299 + parseInt(t.primary.slice(3,5),16)*.587 + parseInt(t.primary.slice(5,7),16)*.114) > 155;
  const style = { color: t.text, backgroundColor: t.background, "--tpl-bg": t.background, "--tpl-text": t.text, "--tpl-primary": t.primary, "--tpl-accent": t.accent, "--tpl-border": t.text + "21", "--tpl-soft": t.text + "08", "--tpl-button-text": primaryLight ? "#121216" : "#FFFFFF" } as React.CSSProperties;
  const firstFeature = site.sections.findIndex(section => section.type === "features" || section.type === "services");
  const firstAbout = site.sections.findIndex(section => section.type === "about");
  const contact = site.sections.findIndex(section => section.type === "contact");
  const jump = (index: number) => `#website-section-${index}`;
  return (
    <div className={`sf-template-site sf-rendered-site sf-template-${template?.id || "custom"} sf-layout-${layout} sf-typography-${typography} ${dark ? "sf-template-dark" : ""}`} style={style}>
      <header className="sf-template-nav">
        <strong>{site.siteName}</strong>
        <nav aria-label="Website navigation">
          {firstFeature >= 0 && <a href={jump(firstFeature)}>Explore</a>}
          {firstAbout >= 0 && <a href={jump(firstAbout)}>About</a>}
          {contact >= 0 && <a href={jump(contact)}>Contact</a>}
        </nav>
        {firstFeature >= 0 && <a className="sf-template-nav-cta" href={jump(firstFeature)}>Discover <ArrowRight size={14}/></a>}
      </header>
      {site.sections.map((section, i) => {
        if (section.type === "hero") return <section key={i} id={`website-section-${i}`} className="sf-template-hero">
          <div className="sf-template-copy">
            {section.eyebrow && <p className="sf-template-kicker">{section.eyebrow}</p>}
            <h1>{section.title}</h1><p className="sf-template-description">{section.subtitle || section.body}</p>
            {section.buttonText && firstFeature >= 0 && <a className="sf-template-cta" href={jump(firstFeature)}>{section.buttonText} <ArrowRight size={17}/></a>}
          </div>
          {template ? <div className="sf-template-hero-image"><Image src={templateImage(template.id)} alt={template.imageAlt} width={512} height={512} sizes="(max-width: 720px) 90vw, 50vw" priority />{site.design && <span className="sf-illustration-label">Illustrative image</span>}</div> : layout !== "centered" ? <div className="sf-template-abstract" aria-hidden="true"><div/><div/><div/></div> : null}
        </section>;
        if (section.type === "footer") return <footer key={i} id={`website-section-${i}`} className="sf-template-footer"><strong>{site.siteName}</strong><p>{section.body}</p>{firstFeature >= 0 && <a href={jump(firstFeature)}>Back to explore ↑</a>}</footer>;
        if (section.type === "about") return <section key={i} id={`website-section-${i}`} className="sf-template-about">{template ? <div className="sf-template-about-art"><Image src={templateImage(template.id)} alt={template.imageAlt} width={512} height={512} sizes="(max-width: 720px) 90vw, 30vw"/></div> : <div className="sf-template-about-art sf-template-abstract" aria-hidden="true"><div/><div/><div/></div>}<div><p className="sf-template-kicker">Our approach</p><h2>{section.title}</h2><p>{section.body || section.subtitle}</p>{contact>=0 && <a className="sf-template-text-link" href={jump(contact)}>Learn more <ArrowRight size={17}/></a>}</div></section>;
        if (section.type === "contact") return <section key={i} id={`website-section-${i}`} className="sf-template-contact"><h2>{section.title}</h2><p>{section.body || section.subtitle}</p></section>;
        return <section key={i} id={`website-section-${i}`} className="sf-template-features"><h2>{section.title}</h2>{section.body && <p>{section.body}</p>}{section.items && <div className="sf-template-feature-grid">{section.items.map((item,j)=>{const Icon=featureIcons[j%featureIcons.length];return <article key={j}><Icon size={25}/><h3>{item.title}</h3><p>{item.description}</p></article>})}</div>}</section>;
      })}
      <div className="sf-rendered-brand"><Link href="/" target="_blank" rel="noreferrer">Made with <strong>siteforge<span>.</span></strong></Link></div>
    </div>
  );
}
