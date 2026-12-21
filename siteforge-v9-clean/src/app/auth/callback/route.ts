import { NextResponse } from "next/server";
import { authIntent } from "@/lib/auth-intent";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const recovery=searchParams.get("recovery")==="1";
  const tokenHash=searchParams.get("token_hash");
  if(recovery){
    const supabase=await createClient();
    const result=code?await supabase.auth.exchangeCodeForSession(code):tokenHash&&searchParams.get("type")==="recovery"?await supabase.auth.verifyOtp({type:"recovery",token_hash:tokenHash}):null;
    return NextResponse.redirect(new URL(result&&!result.error&&result.data.session?"/account/reset-password":"/forgot-password?error=link",origin));
  }
  if (code) { const supabase = await createClient(); const {error}=await supabase.auth.exchangeCodeForSession(code);if(error)return NextResponse.redirect(new URL("/login",origin)); }
  const intent=authIntent({plan:searchParams.get("plan")||undefined,extra:searchParams.get("extra")||undefined,template:searchParams.get("template")||undefined});
  return NextResponse.redirect(origin+intent.destination);
}
