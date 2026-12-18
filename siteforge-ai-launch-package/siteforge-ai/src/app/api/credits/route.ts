import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { creditBalanceSchema } from "@/lib/credits";
export async function GET() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401});
  const {data,error}=await supabase.rpc("siteforge_credit_balance");
  const balance=creditBalanceSchema.safeParse(data);
  if(error||!balance.success)return NextResponse.json({error:"Credit ledger unavailable."},{status:503});
  return NextResponse.json(balance.data,{headers:{"Cache-Control":"no-store"}});
}
