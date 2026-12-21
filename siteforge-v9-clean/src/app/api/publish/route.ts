import { requireDurableLimit } from "@/lib/durable-limit";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
import { revisionSchema,sameRevision } from "@/lib/draft-revision";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("publish"),projectId:z.string().uuid(),slug:z.string().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),reviewed:z.literal(true),expectedUpdatedAt:revisionSchema.optional()}),
 z.object({action:z.literal("unpublish"),projectId:z.string().uuid()}),
 z.object({action:z.literal("restore"),projectId:z.string().uuid(),versionId:z.string().uuid()})
]);
export async function POST(request:Request){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Log in required."},{status:401});
 try{

   const parsed=schema.safeParse(await readJson(request,4000));if(!parsed.success)return NextResponse.json({error:"Check the website address and review confirmation."},{status:400});
   const v=parsed.data;
   // A separate short burst guard keeps urgent takedowns available even when
   // the publication budget has been exhausted.
   if(v.action==="unpublish")limitBurst("unpublish:"+user.id,20);
   else{limitBurst("publish:"+user.id,15);await requireDurableLimit(supabase,"publish");}
   if(v.action==="publish"){
    const {data:project,error}=await supabase.from("projects").select("site_data,updated_at").eq("id",v.projectId).eq("user_id",user.id).single();
    if(error||!project)return NextResponse.json({error:"Project not found."},{status:404});
    const draft=siteSchema.safeParse(project.site_data);
    if(!draft.success)return NextResponse.json({error:"This draft must be validated before publishing."},{status:400});
    if(!sameRevision(v.expectedUpdatedAt,project.updated_at))return NextResponse.json({error:"The saved draft changed. Reopen the publishing page and review the latest version."},{status:409});
    if(draft.data.translation&&!draft.data.translation.enabled)return NextResponse.json({error:"An unreviewed alternate language draft is still stored. Review and enable it, or remove it in the editor before publishing."},{status:409});
    // V17 requires the atomic reviewed RPC. Never fall back to unchecked publishing.
    const result=await supabase.rpc("siteforge_publish_reviewed",{p_project:v.projectId,p_slug:v.slug,p_expected:project.updated_at});
    if(result.error?.code==="PGRST202"||result.error?.code==="42883")return NextResponse.json({error:"Reviewed publishing is temporarily unavailable. The draft remains saved."},{status:503});
    if(result.error?.code==="P0002")return NextResponse.json({error:"Publication write limit reached. Try again in a minute."},{status:429});
    if(result.error)return NextResponse.json({error:result.error.code==="23505"?"This website address is already taken.":result.error.code==="40001"?"The draft changed. Reopen publishing and review the latest version.":"Could not publish. Check the publishing storage and try again."},{status:409});
    return NextResponse.json({publication:result.data});
   }
   const result=v.action==="unpublish"?await supabase.rpc("siteforge_unpublish",{p_project:v.projectId}):await supabase.rpc("siteforge_restore_version",{p_project:v.projectId,p_version:v.versionId});
   if(result.error?.code==="P0002")return NextResponse.json({error:"Publication write limit reached. Try again in a minute."},{status:429});
   if(result.error||result.data!==true)return NextResponse.json({error:"The requested change could not be completed."},{status:409});
   return NextResponse.json({ok:true});
 }catch(e){const p=requestFailure(e,"Unable to process publishing request.");return NextResponse.json({error:p.message},{status:p.status});}
}
