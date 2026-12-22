import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { siteSchema } from "@/lib/site-schema";
import { PublishPanel } from "@/components/publish-panel";
import { easternDay,calendarSeries } from "@/lib/site-analytics";
export default async function PublishPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const {supabase,user}=await requireUser();
 const {data:project}=await supabase.from("projects").select("id,site_data,updated_at").eq("id",id).eq("user_id",user.id).single();
 const validated=siteSchema.safeParse(project?.site_data);if(!project||!validated.success)notFound();
 const endingDay=easternDay();const beginningDay=calendarSeries([],endingDay)[0].day;
 const [{data:publication,error},{data:versions,error:versionError},{data:loads,error:loadError}]=await Promise.all([
   supabase.from("published_sites").select("slug,is_live,published_at").eq("project_id",id).eq("owner_id",user.id).maybeSingle(),
   supabase.from("site_versions").select("id,created_at").eq("project_id",id).eq("owner_id",user.id).order("created_at",{ascending:false}).limit(20),
   supabase.from("site_page_loads").select("day,page_loads").eq("project_id",id).eq("owner_id",user.id).gte("day",beginningDay).lte("day",endingDay).order("day",{ascending:false}).limit(30)
 ]);
 return <PublishPanel projectId={id} site={validated.data} draftUpdatedAt={project.updated_at} initialPublication={publication} versions={versions||[]} pageLoads={loadError?null:(loads||[])} endingDay={endingDay} unavailable={Boolean(error||versionError)}/>;
}
