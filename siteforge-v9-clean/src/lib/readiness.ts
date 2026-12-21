import { createClient } from "@supabase/supabase-js";
export async function databaseReady(){
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key)return false;
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await client.rpc("siteforge_beta_health").abortSignal(AbortSignal.timeout(4000));
  return !error&&data===true;
 }catch{return false;}
}
