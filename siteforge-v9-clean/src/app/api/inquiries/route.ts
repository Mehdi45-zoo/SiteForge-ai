import { requireDurableLimit } from "@/lib/durable-limit";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
const submit=z.object({slug:z.string().min(3).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),name:z.string().trim().min(1).max(100),email:z.string().trim().email().max(254),message:z.string().trim().min(5).max(2000),consent:z.literal(true),website:z.string().max(200).optional()});
const change=z.object({id:z.string().uuid(),status:z.enum(["new","reviewed","archived","delete"])});
export async function POST(request:Request){
 try{
  const parsed=submit.safeParse(await readJson(request,12000));if(!parsed.success||parsed.data.website)return NextResponse.json({error:"Check the form details."},{status:400});
  const {slug,name,email,message}=parsed.data;
  limitBurst("inquiry:"+slug,10);
  const supabase=await createClient();
  const {data,error}=await supabase.rpc("siteforge_submit_inquiry",{p_slug:slug,p_name:name,p_email:email,p_message:message});
  if(error||data!==true)return NextResponse.json({error:"The inquiry form is unavailable or the daily limit was reached."},{status:409});
  return NextResponse.json({ok:true});
 }catch(e){const p=requestFailure(e,"Unable to submit inquiry.");return NextResponse.json({error:p.message},{status:p.status});}
}
export async function PATCH(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Log in required."},{status:401});
 try{
  const parsed=change.safeParse(await readJson(request,2000));if(!parsed.success)return NextResponse.json({error:"Invalid inquiry."},{status:400});
  const {id,status}=parsed.data;
  limitBurst("inbox:"+user.id,45);
    await requireDurableLimit(supabase,"inbox");
  const result=status==="delete"?await supabase.from("site_inquiries").delete().eq("id",id).eq("owner_id",user.id).select("id").single():await supabase.from("site_inquiries").update({status}).eq("id",id).eq("owner_id",user.id).select("id").single();
  if(result.error||!result.data)return NextResponse.json({error:"Inquiry not found."},{status:404});
  return NextResponse.json({ok:true});
 }catch(e){const p=requestFailure(e,"Unable to update inquiry.");return NextResponse.json({error:p.message},{status:p.status});}
}
