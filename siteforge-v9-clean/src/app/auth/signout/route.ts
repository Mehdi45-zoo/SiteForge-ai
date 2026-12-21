import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { verifyOrigin } from "@/lib/request-guard";
export async function POST(request: Request) {
  try{verifyOrigin(request);}catch{return NextResponse.json({error:"Cross-origin sign out blocked."},{status:403});}
  const supabase=await createClient(); await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/",request.url),{status:303});
}
