import { NextResponse } from "next/server";
import { getTemplateId, templateQuery } from "@/lib/templates";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) { const supabase = await createClient(); await supabase.auth.exchangeCodeForSession(code); }
  const template = getTemplateId(searchParams.get("template"));
  return NextResponse.redirect(origin + (template ? "/builder" + templateQuery(template) : "/dashboard"));
}
