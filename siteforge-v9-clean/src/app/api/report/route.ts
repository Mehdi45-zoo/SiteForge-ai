import { NextResponse } from "next/server";
import { reportInput } from "@/lib/trust";
import { createClient } from "@/lib/supabase/server";
import { readJson,requestFailure,limitBurst } from "@/lib/request-guard";
const headers={"Cache-Control":"no-store"};
export async function POST(request:Request){
 try{
  const parsed=reportInput.safeParse(await readJson(request,2000));
  if(!parsed.success||parsed.data.website)return NextResponse.json({error:"Check your report."},{headers,status:400});
  const {slug,category}=parsed.data;
  limitBurst("report:"+slug,12);
  const client=await createClient();const {data,error}=await client.rpc("siteforge_report_publication",{p_slug:slug,p_category:category});
  if(error)return NextResponse.json({error:"Report intake is temporarily unavailable."},{headers,status:503});
  if(data!==true)return NextResponse.json({error:"The website is unavailable or has reached the report limit."},{headers,status:409});
  return NextResponse.json({ok:true},{headers});
 }catch(e){const p=requestFailure(e,"Unable to submit report.");return NextResponse.json({error:p.message},{headers,status:p.status});}
}
