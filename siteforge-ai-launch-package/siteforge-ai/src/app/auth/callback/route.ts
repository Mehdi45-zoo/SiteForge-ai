import { NextResponse } from "next/server";
import { authIntent } from "@/lib/auth-intent";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) { const supabase = await createClient(); await supabase.auth.exchangeCodeForSession(code); }
  const intent=authIntent({plan:searchParams.get("plan")||undefined,extra:searchParams.get("extra")||undefined,template:searchParams.get("template")||undefined});
  return NextResponse.redirect(origin+intent.destination);
}
