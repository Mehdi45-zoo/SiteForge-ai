import Link from "next/link";
import { ArrowUpRight, FolderOpen, Home, BarChart3, CreditCard, Inbox, LogOut, Plus, Sparkles, Settings, CircleHelp, Upload, Users, LayoutTemplate } from "lucide-react";
import { requireUser } from "@/lib/require-user";
import { ProjectGrid } from "@/components/project-grid";
import { Wordmark } from "@/components/wordmark";
import { CreditBalance } from "@/components/credit-balance";
import { aiEnabled } from "@/lib/generation-config";

export default async function Dashboard() {
  const { supabase, user } = await requireUser();
  const { data: projects, error } = await supabase.from("projects")
    .select("id,name,created_at,updated_at,site_data")
    .eq("user_id", user.id).order("updated_at", { ascending: false });

  const {data:publications,error:publicationError}=await supabase.from("published_sites").select("project_id,slug,is_live,published_at").eq("owner_id",user.id);
  return (
    <main className="sf-app sf-dashboard">
      <aside className="sf-sidebar">
        <Wordmark />
        <nav aria-label="Workspace navigation" className="sf-side-navigation">
          <Link href="/dashboard" className="sf-side-link active" aria-current="page"><Home size={18} /> Overview</Link>
          <a href="#projects" className="sf-side-link"><FolderOpen size={18} /> My projects</a>
          <Link href="/builder" className="sf-side-link"><Plus size={18} /> New website</Link>
          <Link href="/usage" className="sf-side-link"><BarChart3 size={18} /> Usage</Link>
          <Link href="/pricing" className="sf-side-link"><CreditCard size={18} /> Pricing &amp; plans</Link>
          <Link href="/inquiries" className="sf-side-link"><Inbox size={18}/> Inquiry inbox</Link>
          <Link href="/account/reviews" className="sf-side-link"><Users size={18}/> Design reviews</Link>
          <Link href="/account" className="sf-side-link"><Settings size={18}/> Account settings</Link>
          <Link href="/help" className="sf-side-link"><CircleHelp size={18}/> Help center</Link>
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
          <div><Sparkles size={24} className="sf-accent" /><h2>Your next idea starts here.</h2><p>{aiEnabled() ? "Describe your website and refine your generated draft." : "Describe a website and start with a template you can refine."}</p><div className="sf-dashboard-banner-actions"><Link href="/builder" className="sf-button sf-secondary">Open Forge Studio <ArrowUpRight size={16} /></Link><Link href="/account/import" className="sf-button sf-secondary"><LayoutTemplate size={15}/> Import draft</Link></div></div>
          <div className="sf-banner-decoration" aria-hidden="true"><div /><div /><div /></div>
        </section>
        <CreditBalance aiMode={aiEnabled()}/>
        <section id="projects" className="sf-project-section">
          <div className="sf-section-head"><h2>Saved websites</h2><Link href="/account/import" className="sf-button sf-secondary"><Upload size={15}/> Import backup</Link></div>
          {error ? <p className="sf-error" role="alert">Unable to load your projects. Refresh the page to retry.</p> : (
          <ProjectGrid initialProjects={projects||[]} publications={publications||[]} publicationsUnavailable={!!publicationError}/>)}
        </section>
      </div>
    </main>
  );
}
