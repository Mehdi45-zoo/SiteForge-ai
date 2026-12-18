import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { TemplateId } from "./types";
import { templateQuery } from "./templates";

export async function requireUser(template?: TemplateId) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login" + templateQuery(template));
  return { supabase, user };
}
