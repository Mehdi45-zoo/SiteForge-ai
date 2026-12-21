import { createClient } from "@/lib/supabase/server";
import { getPlan, getExtra } from "@/lib/pricing";
import { PricingPanel } from "@/components/pricing-panel";
export const metadata={title:"Pricing & plans — SiteForge AI"};
export default async function Pricing({searchParams}:{searchParams:Promise<{plan?:string;extra?:string}>}) {
  const params=await searchParams;
  const plan=getPlan(params.plan)||"starter";
  const extra=getExtra(params.extra);
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  return <PricingPanel signedIn={Boolean(user)} initialPlan={plan} initialExtra={plan==="free"?0:extra}/>;
}
