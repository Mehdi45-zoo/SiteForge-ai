import { requireDurableLimit } from "@/lib/durable-limit";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
import { revisionSchema,nextRevision,conflictMessage } from "@/lib/draft-revision";
const schema=z.object({projectId:z.string().uuid().optional().or(z.literal("")),site:siteSchema,expectedUpdatedAt:revisionSchema.optional()});
export async function POST(request:Request){
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  try{

    const parsed=schema.safeParse(await readJson(request));
    if(!parsed.success)return NextResponse.json({error:"Check the website fields and length limits."},{status:400});
    limitBurst("save:"+user.id,45);
    await requireDurableLimit(supabase,"save");
    const {projectId,site,expectedUpdatedAt}=parsed.data;
    const conflict=()=>NextResponse.json({error:conflictMessage,code:"draft_conflict"},{status:409});
    if(projectId&&!expectedUpdatedAt)return conflict();
    const result=projectId
    ?await supabase.from("projects").update({name:site.siteName,site_data:site,updated_at:nextRevision(expectedUpdatedAt)}).eq("id",projectId).eq("user_id",user.id).eq("updated_at",expectedUpdatedAt!).select("id,updated_at").maybeSingle()
    :await supabase.from("projects").insert({name:site.siteName,site_data:site,user_id:user.id}).select("id,updated_at").single();
    if(result.error?.code==="P0002")return NextResponse.json({error:"Draft write limit reached. Try again in a minute."},{status:429});
    if(result.error)return NextResponse.json({error:"Could not save this draft."},{status:409});
    if(!result.data)return conflict();
    return NextResponse.json({projectId:result.data.id,updatedAt:result.data.updated_at,site});
  }catch(e){const p=requestFailure(e,"Invalid or unsuccessful draft save.");return NextResponse.json({error:p.message},{status:p.status});}
}
