"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { templates, templateImage, type TemplateCategory } from "@/lib/templates";

const filters: ("All" | TemplateCategory)[] = ["All", "Technology", "Business", "Lifestyle"];

export function Showcase() {
  const [filter, setFilter] = useState<typeof filters[number]>("All");
  const visible = filter === "All" ? templates : templates.filter(template => template.category === filter);
  return (
    <section id="explore" className="forge-section sf-showcase">
      <div className="sf-showcase-heading">
        <div>
          <h2>Explore what&apos;s possible.</h2>
          <p className="forge-section-description">Find inspiration for your next website.</p>
        </div>
        <div className="sf-showcase-filters" aria-label="Filter design examples">
          {filters.map(item => <button key={item} type="button" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      <div className="sf-showcase-grid" aria-live="polite">
        {visible.map(template => (
          <Link key={template.id} href={`/examples/${template.id}`} className="sf-showcase-card" aria-label={`View demo: ${template.name}, ${template.label}`}>
            <div className={`sf-gallery-mini-site sf-gallery-mini-${template.id}`} aria-hidden="true" style={{ background: template.theme.background, color: template.theme.text, "--mini-accent": template.theme.primary } as React.CSSProperties}>
              <div className="sf-gallery-mini-nav"><strong>{template.name.toUpperCase()}</strong><span>Explore &nbsp; About</span><i>Discover</i></div>
              <div className="sf-gallery-mini-hero">
                <div className="sf-gallery-mini-copy"><span>{template.eyebrow}</span><h3>{template.headline}</h3><p>{template.subtitle}</p><i>{template.action} <ArrowRight size={9}/></i></div>
                <div className="sf-gallery-mini-art"><Image src={templateImage(template.id)} alt="" width={512} height={512} sizes="(max-width: 600px) 200px, 220px" /></div>
              </div>
              <div className="sf-gallery-mini-features">{template.features.map(feature => <div key={feature.title}><span/><b>{feature.title}</b></div>)}</div>
            </div>
            <div className="sf-showcase-card-info"><div><strong>{template.name}</strong><p>{template.label}</p></div><span className="sf-view-demo">View demo <ArrowRight size={15}/></span></div>
          </Link>
        ))}
      </div>
      <p className="sf-showcase-note">Ready-to-use design templates. Preview each concept and customize it in Forge Studio.</p>
    </section>
  );
}
