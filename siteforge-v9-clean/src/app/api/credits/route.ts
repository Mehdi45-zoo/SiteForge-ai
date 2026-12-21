import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { creditBalanceSchema } from "@/lib/credits";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
export async function GET() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Log in required."},{status:401,headers});
  const {data,error}=await supabase.rpc("siteforge_credit_balance");
  const balance=creditBalanceSchema.safeParse(data);
  if(error||!balance.success)return NextResponse.json({error:"Credit ledger unavailable."},{status:503,headers});
  return NextResponse.json(balance.data,{headers});
}
