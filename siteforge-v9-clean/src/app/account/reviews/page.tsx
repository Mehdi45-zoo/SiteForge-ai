import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { Wordmark } from "@/components/wordmark";
import { DesignReviews } from "@/components/design-reviews";
export default async function Reviews({searchParams}:{searchParams:Promise<{project?:string}>}){
 const {supabase,user}=await requireUser();const {project}=await searchParams;
 const [projects,outgoing,incoming]=await Promise.all([
  supabase.from("projects").select("id,name").eq("user_id",user.id).order("updated_at",{ascending:false}),
  supabase.from("site_design_reviews").select("id,site_name,created_at,expires_at,reviewer_id,project_id").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(50),
  supabase.from("site_design_reviews").select("id,site_name,created_at,expires_at").eq("reviewer_id",user.id).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(100)
 ]);
 return <main className="sf-app sf-simple-page"><header><Wordmark/><Link className="sf-button sf-secondary" href="/dashboard">Dashboard</Link></header><div className="sf-settings-content"><h1>Design reviews.</h1><p className="sf-muted">Private, read-only access to saved website drafts.</p>{projects.error||outgoing.error||incoming.error?<section className="sf-simple-card"><h2>Reviews unavailable</h2><p className="sf-muted">Private review storage is not available in this deployment. No drafts have been shared from this page.</p></section>:<DesignReviews accountId={user.id} initialProjectId={project} projects={projects.data||[]} outgoing={outgoing.data||[]} incoming={incoming.data||[]}/>}</div></main>;
}
