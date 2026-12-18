import Link from "next/link";
import { TemplateSite } from "./template-site";
import { getTemplate } from "@/lib/templates";
import type { SiteDocument } from "@/lib/types";

export function SiteRenderer({ site }: { site: SiteDocument }) {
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
