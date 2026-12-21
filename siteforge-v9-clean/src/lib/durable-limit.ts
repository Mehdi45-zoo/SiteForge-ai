import type { SupabaseClient } from "@supabase/supabase-js";
import { RequestProblem } from "./request-guard";
export type LimitAction="generate"|"save"|"publish"|"manage"|"inbox"|"domain"|"backup";
export async function requireDurableLimit(supabase:SupabaseClient,action:LimitAction){
 const {data,error}=await supabase.rpc("siteforge_take_rate_limit",{p_action:action});
 if(error||typeof data!=="boolean")throw new RequestProblem(503,"Request protection is temporarily unavailable. Please try again.");
 if(!data)throw new RequestProblem(429,"Too many requests. Try again in a minute.");
}
