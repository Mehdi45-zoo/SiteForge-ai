import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireDurableLimit } from "@/lib/durable-limit";
import { limitBurst,readJson,requestFailure } from "@/lib/request-guard";
import { z } from "zod";
export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
const schema=z.object({action:z.literal("revoke-others")}).strict();
export async function POST(request:Request){
 try{
  if(!schema.safeParse(await readJson(request,1000)).success)return reply({error:"Invalid security request."},400);
  const client=await createClient();
  const {data:{user}}=await client.auth.getUser();
  if(!user)return reply({error:"Log in required."},401);
  limitBurst("sessions:"+user.id,3,60000);
  await requireDurableLimit(client,"manage");
  const {error}=await client.auth.signOut({scope:"others"});
  return error?reply({error:"Other sessions could not be revoked."},503):reply({ok:true});
 }catch(e){const p=requestFailure(e,"Unable to complete security request.");return reply({error:p.message},p.status);}
}
