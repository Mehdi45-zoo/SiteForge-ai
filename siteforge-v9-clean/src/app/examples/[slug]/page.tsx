import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { templates, getTemplate, createTemplateSite, templateQuery } from "@/lib/templates";
import { TemplateSite } from "@/components/template-site";
import { Wordmark } from "@/components/wordmark";

export function generateStaticParams() { return templates.map(template => ({ slug: template.id })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const template = getTemplate((await params).slug);
  return { title: template ? `${template.name} — SiteForge design example` : "SiteForge Examples" };
}
export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const template = getTemplate((await params).slug);
  if (!template) notFound();
  return (
    <main className="sf-example-page">
      <header className="sf-example-toolbar">
        <div className="sf-example-toolbar-left"><Link href="/#explore" className="sf-example-back" aria-label="All examples"><ArrowLeft size={17}/> <span>All examples</span></Link><Wordmark/><span className="sf-example-title">{template.name} <small>Design demo</small></span></div>
        <Link href={`/builder${templateQuery(template.id)}`} className="sf-button sf-primary">Use this template <ArrowRight size={17}/></Link>
      </header>
      <div className="sf-example-frame"><TemplateSite site={createTemplateSite(template.id)}/></div>
    </main>
  );
}
