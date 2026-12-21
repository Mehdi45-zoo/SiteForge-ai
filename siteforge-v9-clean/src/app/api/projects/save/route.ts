import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
const schema=z.object({projectId:z.string().uuid().optional().or(z.literal("")),site:siteSchema});
export async function POST(request:Request){
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  try{
    limitBurst("save:"+user.id,45);
    const parsed=schema.safeParse(await readJson(request));
    if(!parsed.success)return NextResponse.json({error:"Check the website fields and length limits."},{status:400});
    const {projectId,site}=parsed.data;
    const result=projectId
    ?await supabase.from("projects").update({name:site.siteName,site_data:site,updated_at:new Date().toISOString()}).eq("id",projectId).eq("user_id",user.id).select("id").single()
    :await supabase.from("projects").insert({name:site.siteName,site_data:site,user_id:user.id}).select("id").single();
    if(result.error||!result.data)return NextResponse.json({error:"Could not save this draft."},{status:409});
    return NextResponse.json({projectId:result.data.id,site});
  }catch(e){const p=requestFailure(e,"Invalid or unsuccessful draft save.");return NextResponse.json({error:p.message},{status:p.status});}
}
