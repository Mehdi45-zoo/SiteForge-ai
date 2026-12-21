import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("publish"),projectId:z.string().uuid(),slug:z.string().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),reviewed:z.literal(true)}),
 z.object({action:z.literal("unpublish"),projectId:z.string().uuid()}),
 z.object({action:z.literal("restore"),projectId:z.string().uuid(),versionId:z.string().uuid()})
]);
export async function POST(request:Request){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Log in required."},{status:401});
 try{
   limitBurst("publish:"+user.id,15);
   const parsed=schema.safeParse(await readJson(request,4000));if(!parsed.success)return NextResponse.json({error:"Check the website address and review confirmation."},{status:400});
   const v=parsed.data;
   if(v.action==="publish"){
    const {data:project,error}=await supabase.from("projects").select("site_data").eq("id",v.projectId).eq("user_id",user.id).single();
    if(error||!project)return NextResponse.json({error:"Project not found."},{status:404});
    if(!siteSchema.safeParse(project.site_data).success)return NextResponse.json({error:"This draft must be validated before publishing."},{status:400});
    const result=await supabase.rpc("siteforge_publish",{p_project:v.projectId,p_slug:v.slug});
    if(result.error)return NextResponse.json({error:result.error.code==="23505"?"This website address is already taken.":"Could not publish. Ensure the V7 database migration is installed."},{status:409});
    return NextResponse.json({publication:result.data});
   }
   const result=v.action==="unpublish"?await supabase.rpc("siteforge_unpublish",{p_project:v.projectId}):await supabase.rpc("siteforge_restore_version",{p_project:v.projectId,p_version:v.versionId});
   if(result.error||result.data!==true)return NextResponse.json({error:"The requested change could not be completed."},{status:409});
   return NextResponse.json({ok:true});
 }catch(e){const p=requestFailure(e,"Unable to process publishing request.");return NextResponse.json({error:p.message},{status:p.status});}
}
