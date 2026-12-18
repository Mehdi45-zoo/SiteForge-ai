import Link from "next/link";
import { ArrowUpRight, FolderOpen, Globe, Home, LayoutTemplate, BarChart3, CreditCard, Inbox, LogOut, Plus, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/require-user";
import { siteSchema } from "@/lib/site-schema";
import { Wordmark } from "@/components/wordmark";
import { CreditBalance } from "@/components/credit-balance";
import { aiEnabled } from "@/lib/generation-config";

export default async function Dashboard() {
  const { supabase, user } = await requireUser();
  const { data: projects, error } = await supabase.from("projects")
    .select("id,name,created_at,updated_at,site_data")
    .eq("user_id", user.id).order("updated_at", { ascending: false });

  return (
    <main className="sf-app sf-dashboard">
      <aside className="sf-sidebar">
        <Wordmark />
        <nav aria-label="Workspace navigation" className="sf-side-navigation">
          <Link href="/dashboard" className="sf-side-link active" aria-current="page"><Home size={18} /> Overview</Link>
          <a href="#projects" className="sf-side-link"><FolderOpen size={18} /> My projects</a>
          <Link href="/builder" className="sf-side-link"><Plus size={18} /> New website</Link>
          <Link href="/#explore" className="sf-side-link"><LayoutTemplate size={18} /> Design inspiration</Link>
          <Link href="/usage" className="sf-side-link"><BarChart3 size={18} /> Usage</Link>
          <Link href="/pricing" className="sf-side-link"><CreditCard size={18} /> Pricing &amp; plans</Link>
          <Link href="/inquiries" className="sf-side-link"><Inbox size={18}/> Inquiry inbox</Link>
        </nav>
        <div className="sf-side-bottom">
          <div className="sf-plan-box">
            <span className="sf-plan-icon"><Sparkles size={17} /></span>
            <strong>Free workspace</strong>
            <p>{aiEnabled() ? "Metered generation beta" : "Template mode · no AI charges"}</p><Link href="/pricing" className="sf-button sf-secondary sf-plan-link">View plans <ArrowUpRight size={14}/></Link>
          </div>
          <div className="sf-account">
            <div className="sf-avatar">{(user.email || "S")[0].toUpperCase()}</div>
            <div><strong>Your account</strong><span title={user.email}>{user.email}</span></div>
          </div>
          <form action="/auth/signout" method="post"><button type="submit" className="sf-side-link sf-logout"><LogOut size={17} /> Sign out</button></form>
        </div>
      </aside>
      <div className="sf-dashboard-content">
        <header className="sf-dash-header">
          <div><p className="sf-muted">Workspace</p><h1>Your projects.</h1><p className="sf-muted">Create, refine and manage your websites.</p></div>
          <Link href="/builder" className="sf-button sf-primary"><Plus size={18} /> Create website</Link>
        </header>
        <section className="sf-dash-banner">
          <div><Sparkles size={24} className="sf-accent" /><h2>Your next idea starts here.</h2><p>{aiEnabled() ? "Describe your website and refine your generated draft." : "Describe a website and start with a template you can refine."}</p><Link href="/builder" className="sf-button sf-secondary">Open Forge Studio <ArrowUpRight size={16} /></Link></div>
          <div className="sf-banner-decoration" aria-hidden="true"><div /><div /><div /></div>
        </section>
        <CreditBalance/>
        <section id="projects" className="sf-project-section">
          <div className="sf-section-head"><h2>Saved websites</h2>{!error && <span className="sf-muted">{projects?.length || 0} projects</span>}</div>
          {error ? <p className="sf-error" role="alert">Unable to load your projects. Refresh the page to retry.</p> : (
          <div className="sf-project-grid">
            <Link href="/builder" className="sf-project-add"><span className="sf-icon-tile"><Plus size={24} /></span><strong>New website</strong><span>Start with a description</span></Link>
            {projects?.map(project => {
              const parsed = siteSchema.safeParse(project.site_data);
              const site = parsed.success ? parsed.data : null;
              const hero = site?.sections.find(s => s.type === "hero");
              return (
                <Link key={project.id} href={`/builder/${project.id}`} className="sf-project-card">
                  <div className="sf-project-image" style={{background: site?.theme.background || "#24222b", color: site?.theme.text || "#e4e4e7"}}>
                    <div className="sf-mini-nav"><strong>{site?.siteName || project.name}</strong><Globe size={13} /></div>
                    <div className="sf-mini-hero"><small style={{color: site?.theme.primary || "#a78bfa"}}>{site?.businessType || "Website draft"}</small><h3>{hero?.title || project.name}</h3>{hero?.subtitle && <p>{hero.subtitle}</p>}<span style={{background: site?.theme.primary || "#7c3aed"}} /></div>
                  </div>
                  <div className="sf-project-info"><div><h3>{project.name}</h3><p>Draft · {new Date(project.updated_at).toLocaleDateString("en-CA")}</p></div><ArrowUpRight size={18} /></div>
                </Link>
              );
            })}
          </div>)}
        </section>
      </div>
    </main>
  );
}
