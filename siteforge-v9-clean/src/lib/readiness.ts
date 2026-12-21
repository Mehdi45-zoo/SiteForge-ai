import { createClient } from "@supabase/supabase-js";
async function readinessRpc(name:"siteforge_beta_health"|"siteforge_security_ready"){
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key)return false;
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await client.rpc(name).abortSignal(AbortSignal.timeout(4000));
  return !error&&data===true;
 }catch{return false;}
}

export function databaseReady(){return readinessRpc("siteforge_beta_health");}
export function securityReady(){return readinessRpc("siteforge_security_ready");}
