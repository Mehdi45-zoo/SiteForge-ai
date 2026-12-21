import { requireDurableLimit } from "@/lib/durable-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { duplicateName, renamedSite } from "@/lib/project-management";
import { limitBurst, readJson, requestFailure } from "@/lib/request-guard";
const id=z.string().uuid();
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("rename"),projectId:id,name:z.string().trim().min(1).max(80)}),
 z.object({action:z.literal("duplicate"),projectId:id}),
 z.object({action:z.literal("delete"),projectId:id,confirmation:z.string().max(80)})
]);
export async function POST(request:Request){
 try{
  const parsed=schema.safeParse(await readJson(request,4000));if(!parsed.success)return NextResponse.json({error:"Check your project details."},{status:400});
  const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  limitBurst("projects:"+user.id);
    await requireDurableLimit(supabase,"manage");
  const v=parsed.data;
  const {data:project,error}=await supabase.from("projects").select("id,name,site_data,updated_at").eq("id",v.projectId).eq("user_id",user.id).single();
  if(error||!project)return NextResponse.json({error:"Project not found."},{status:404});
  if(v.action==="delete"){
   if(v.confirmation!==project.name)return NextResponse.json({error:"Type the current project name to confirm."},{status:400});
   const result=await supabase.from("projects").delete().eq("id",project.id).eq("user_id",user.id).eq("updated_at",project.updated_at).select("id").single();
   if(result.error||!result.data)return NextResponse.json({error:"Unable to delete the project. Refresh and try again."},{status:409});
   return NextResponse.json({ok:true});
  }
  const name=v.action==="rename"?v.name:duplicateName(project.name);
  const site=renamedSite(project.site_data,name);
  if(!site)return NextResponse.json({error:"This draft could not be read."},{status:409});
  const result=v.action==="rename"?await supabase.from("projects").update({name,site_data:site,updated_at:new Date().toISOString()}).eq("id",project.id).eq("user_id",user.id).eq("updated_at",project.updated_at).select("id,name,created_at,updated_at,site_data").single():await supabase.from("projects").insert({user_id:user.id,name,site_data:site}).select("id,name,created_at,updated_at,site_data").single();
  if(result.error?.code==="P0002")return NextResponse.json({error:"Draft write limit reached. Try again in a minute."},{status:429});
  if(result.error||!result.data)return NextResponse.json({error:"Could not update the project. Refresh and try again."},{status:409});
  return NextResponse.json({project:result.data});
 }catch(e){const problem=requestFailure(e,"Unable to update project.");return NextResponse.json({error:problem.message},{status:problem.status});}
}
