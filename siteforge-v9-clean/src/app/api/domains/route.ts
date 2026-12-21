import { NextResponse } from "next/server";
import { Resolver } from "node:dns/promises";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { domainHostname,domainRequestSchema,matchesProof,proofName } from "@/lib/domain-request";
import { readJson,requestFailure,limitBurst } from "@/lib/request-guard";
import { requireDurableLimit } from "@/lib/durable-limit";
export const runtime="nodejs";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("save"),projectId:z.string().uuid(),hostname:z.string().max(253)}),
 z.object({action:z.enum(["remove","check"]),projectId:z.string().uuid()})
]);
const headers={"Cache-Control":"no-store"};
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers});
export async function GET(request:Request){
 const projectId=z.string().uuid().safeParse(new URL(request.url).searchParams.get("projectId"));
 if(!projectId.success)return reply({error:"Invalid project."},400);
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return reply({error:"Log in required."},401);
 const {data,error}=await supabase.from("site_domain_requests").select("hostname,proof_token,updated_at").eq("project_id",projectId.data).eq("owner_id",user.id).maybeSingle();
 if(error)return reply({error:"Domain planning is unavailable."},503);
 return reply({domain:data});
}
export async function POST(request:Request){
 try{
  const parsed=schema.safeParse(await readJson(request,2000));if(!parsed.success)return reply({error:"Invalid domain request."},400);
  const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
  if(!user)return reply({error:"Log in required."},401);
  limitBurst("domain:"+user.id,10);
  const {action,projectId}=parsed.data;
  const {data:project,error:projectError}=await supabase.from("projects").select("id").eq("id",projectId).eq("user_id",user.id).maybeSingle();
  if(projectError||!project)return reply({error:"Project not found."},404);
  if(action==="save"){
   const hostname=domainHostname(parsed.data.hostname);if(!hostname)return reply({error:"Enter a valid custom hostname you control."},400);
   const {data,error}=await supabase.rpc("siteforge_save_domain_request",{p_project:projectId,p_hostname:hostname});
   if(error)return reply({error:error.code==="P0002"?"Too many domain requests. Try again in a minute.":"Could not save the domain request."},error.code==="P0002"?429:503);
   const domain=domainRequestSchema.safeParse(data);return domain.success?reply({domain:domain.data}):reply({error:"Invalid domain response."},503);
  }
  if(action==="remove"){
   const {error}=await supabase.rpc("siteforge_remove_domain_request",{p_project:projectId});
   if(error)return reply({error:error.code==="P0002"?"Too many domain requests. Try again in a minute.":"Could not remove the request."},error.code==="P0002"?429:503);
   return reply({domain:null});
  }
  await requireDurableLimit(supabase,"domain");
  const {data,error}=await supabase.from("site_domain_requests").select("hostname,proof_token,updated_at").eq("project_id",projectId).eq("owner_id",user.id).maybeSingle();
  const domain=domainRequestSchema.safeParse(data);
  if(error||!domain.success||domainHostname(domain.data.hostname)!==domain.data.hostname)return reply({error:"Save a valid domain request first."},409);
  // Only query TXT DNS, never fetch a URL or attach a domain. DNS matches are informational.
  const resolver=new Resolver({timeout:2000,tries:1});
  try{const records=await resolver.resolveTxt(proofName(domain.data.hostname));return reply({proof:matchesProof(records,domain.data.proof_token)?"match":"not_found"});}
  catch(err){const code=(err as NodeJS.ErrnoException)?.code;return reply({proof:code==="ENODATA"||code==="ENOTFOUND"?"not_found":"unavailable"});}
 }catch(e){const p=requestFailure(e,"Unable to process the domain request.");return reply({error:p.message},p.status);}
}
