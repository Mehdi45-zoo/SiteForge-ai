import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { SiteRenderer } from "@/components/site-renderer";
import { siteSchema } from "@/lib/site-schema";
export default async function Preview({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{page?:string}>}) {
  const {supabase,user}=await requireUser();const {id}=await params;
  const {data}=await supabase.from("projects").select("site_data").eq("id",id).eq("user_id",user.id).single();
  const parsed=siteSchema.safeParse(data?.site_data);if(!parsed.success)notFound();
  return <SiteRenderer site={parsed.data} standalone pageParam={(await searchParams).page}/>;
}
