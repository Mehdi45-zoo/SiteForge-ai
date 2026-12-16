import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { Builder } from "@/components/builder";
export default async function ExistingBuilder({params}:{params:Promise<{id:string}>}) {
  const {supabase,user}=await requireUser(); const {id}=await params;
  const {data}=await supabase.from("projects").select("id,name,site_data").eq("id",id).eq("user_id",user.id).single();
  if(!data) notFound();
  return <Builder userEmail={user.email??""} initialProject={data}/>;
}
