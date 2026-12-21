import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";
import { z } from "zod";
const schema=z.object({projectId:z.string().uuid().optional().or(z.literal("")),site:siteSchema});
export async function POST(request:Request){
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  try{
    const text=await request.text();
    if(new TextEncoder().encode(text).length>60000)return NextResponse.json({error:"Draft is too large."},{status:413});
    const parsed=schema.safeParse(JSON.parse(text));
    if(!parsed.success)return NextResponse.json({error:"Check the website fields and length limits."},{status:400});
    const {projectId,site}=parsed.data;
    const result=projectId
    ?await supabase.from("projects").update({name:site.siteName,site_data:site,updated_at:new Date().toISOString()}).eq("id",projectId).eq("user_id",user.id).select("id").single()
    :await supabase.from("projects").insert({name:site.siteName,site_data:site,user_id:user.id}).select("id").single();
    if(result.error||!result.data)return NextResponse.json({error:"Could not save this draft."},{status:409});
    return NextResponse.json({projectId:result.data.id,site});
  }catch{return NextResponse.json({error:"Invalid or unsuccessful draft save."},{status:400});}
}
