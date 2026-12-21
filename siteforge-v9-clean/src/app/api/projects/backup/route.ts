import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireDurableLimit } from "@/lib/durable-limit";
import { readJson,requestFailure,limitBurst } from "@/lib/request-guard";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
const input=z.object({projectId:z.string().uuid().optional()});
const maxBytes=3_000_000;
export async function POST(request:Request){
 try{
  const parsed=input.safeParse(await readJson(request,1000));
  if(!parsed.success)return NextResponse.json({error:"Invalid backup request."},{headers,status:400});
  const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{headers,status:401});
  limitBurst("backup:"+user.id,5);await requireDurableLimit(supabase,"backup");
  // Keyset pagination avoids the database's single-response row limit.
  // Export only private saved drafts, not users, credentials, inquiries or usage.
  const projects:unknown[]=[];let after:string|undefined;let bytes=0;
  for(;;){
   let q=supabase.from("projects").select("id,name,site_data,created_at,updated_at").eq("user_id",user.id).order("id").limit(25);
   if(parsed.data.projectId)q=q.eq("id",parsed.data.projectId);
   if(after)q=q.gt("id",after);
   const {data,error}=await q;
   if(error)return NextResponse.json({error:"Draft backup is unavailable. Please try again."},{headers,status:503});
   if(!data?.length)break;
   for(const project of data){bytes+=Buffer.byteLength(JSON.stringify(project))+2;if(bytes>maxBytes)return NextResponse.json({error:"This backup is too large for one download. Download individual project backups from the workspace instead."},{headers,status:413});projects.push(project);}
   after=data[data.length-1].id;
   if(data.length<25)break;
  }
  if(parsed.data.projectId&&!projects.length)return NextResponse.json({error:"Project not found."},{headers,status:404});
  const body=JSON.stringify({format:"siteforge-draft-backup",version:1,exportedAt:new Date().toISOString(),projects});
  return new Response(body,{headers:{...headers,"Content-Type":"application/json; charset=utf-8","Content-Disposition":'attachment; filename="siteforge-drafts.json"'}});
 }catch(e){const p=requestFailure(e,"Unable to export draft backup.");return NextResponse.json({error:p.message},{headers,status:p.status});}
}
