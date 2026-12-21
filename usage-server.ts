import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { ProviderResult } from "./ai-engine";
import { modelRate, ratedUsd } from "./usage-pricing";

export function usageAdminClient() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) throw new Error("Usage storage is unavailable.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
export async function reserveUsage(userId:string,projectId:string|undefined,action:"create"|"edit") {
  const {data,error}=await usageAdminClient().rpc("reserve_siteforge_generation",{p_user:userId,p_project:projectId||null,p_action:action});
  if(error) throw new Error("Metering is unavailable; no generation was started.");
  return typeof data==="string"?data:null;
}
export async function finishUsage(id:string,result:ProviderResult) {
  const u=result.usage;
  const knownModel=Boolean(result.model&&(result.model===modelRate.model||result.model.startsWith(modelRate.model+"-")));
  const rated=u&&knownModel?ratedUsd(u):null;
  const {error}=await usageAdminClient().from("generation_usage").update({
    finished_at:new Date().toISOString(),
    status:!u||!knownModel?"unknown":result.site?"completed":"failed",
    model:result.model||modelRate.model,
    provider_request_id:result.requestId,
    input_tokens:u?.input??null,cached_input_tokens:u?.cached??null,output_tokens:u?.output??null,
    reasoning_tokens:u?.reasoning??null,rated_usd:rated
  }).eq("id",id);
  if(error) throw new Error("Usage could not be recorded. The website was not changed.");
}
export async function linkUsage(id:string,projectId:string) {
  const {error}=await usageAdminClient().from("generation_usage").update({project_id:projectId}).eq("id",id);
  if(error) console.warn("SiteForge usage project link unavailable");
}
