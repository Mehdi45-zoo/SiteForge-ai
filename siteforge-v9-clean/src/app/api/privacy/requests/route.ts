import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { readJson,requestFailure,limitBurst } from "@/lib/request-guard";
import { privacyInput,privacyReceipt } from "@/lib/trust";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
const reply=(data:unknown,status=200)=>NextResponse.json(data,{headers,status});
export async function POST(request:Request){
 try{
  const input=privacyInput.safeParse(await readJson(request,4000));if(!input.success)return reply({error:"Check your privacy request."},400);
  const client=await createClient();const {data:{user}}=await client.auth.getUser();if(!user)return reply({error:"Log in required."},401);
  limitBurst("privacy-request:"+user.id,8);
  const {data,error}=await client.rpc("siteforge_request_privacy",{p_kind:input.data.kind,p_detail:input.data.detail});
  if(error)return reply({error:"Privacy request intake is temporarily unavailable. No request was recorded."},503);
  if(data===null)return reply({error:"Too many recent requests. Please return later."},429);
  const receipt=privacyReceipt.safeParse(data);if(!receipt.success)return reply({error:"Request confirmation unavailable. Refresh your privacy center."},503);
  return reply({receipt:receipt.data});
 }catch(e){const p=requestFailure(e,"Unable to record privacy request.");return reply({error:p.message},p.status);}
}
