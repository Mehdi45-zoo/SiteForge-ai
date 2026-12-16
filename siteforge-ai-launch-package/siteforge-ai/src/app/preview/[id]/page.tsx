import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { SiteRenderer } from "@/components/site-renderer";
export default async function Preview({params}:{params:Promise<{id:string}>}) {
  const {supabase,user}=await requireUser();const {id}=await params;
  const {data}=await supabase.from("projects").select("site_data").eq("id",id).eq("user_id",user.id).single();
  if(!data?.site_data)notFound();
  return <SiteRenderer site={data.site_data}/>;
}
