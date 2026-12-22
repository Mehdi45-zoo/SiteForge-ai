import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireDurableLimit } from "@/lib/durable-limit";
import { readJson,limitBurst,requestFailure } from "@/lib/request-guard";
const id=z.string().uuid();
const schema=z.discriminatedUnion("action",[
 z.strictObject({action:z.literal("share"),projectId:id,reviewerId:id,reviewed:z.literal(true)}),
 z.strictObject({action:z.literal("remove"),id})
]);
export async function POST(request:Request){
 try{
  const parsed=schema.safeParse(await readJson(request,4000));
  if(!parsed.success)return NextResponse.json({error:"Check the project, recipient and review confirmation."},{status:400});
  const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  limitBurst("reviews:"+user.id,15);await requireDurableLimit(supabase,"manage");
  const v=parsed.data;
  if(v.action==="share"){
   if(v.reviewerId===user.id)return NextResponse.json({error:"Choose another account."},{status:400});
   const result=await supabase.from("site_design_reviews").insert({project_id:v.projectId,reviewer_id:v.reviewerId}).select("id").single();
   if(result.error?.code==="P0002")return NextResponse.json({error:"Review capacity or rate limit reached. Remove old shares or try later."},{status:429});
   if(result.error?.code==="23505")return NextResponse.json({error:"Remove the existing share before creating a fresh snapshot."},{status:409});
   if(result.error||!result.data)return NextResponse.json({error:"Unable to create this review. Check the project and recipient, or try later."},{status:409});
   return NextResponse.json({id:result.data.id});
  }
  const result=await supabase.from("site_design_reviews").delete().eq("id",v.id).select("id").maybeSingle();
  if(result.error||!result.data)return NextResponse.json({error:"Review not available."},{status:404});
  return NextResponse.json({ok:true});
 }catch(e){const problem=requestFailure(e,"Unable to manage this review.");return NextResponse.json({error:problem.message},{status:problem.status});}
}
