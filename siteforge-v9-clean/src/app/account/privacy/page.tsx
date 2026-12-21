import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { LegalShell } from "@/components/legal-shell";
import { PrivacyCenter,type PrivacyRecord } from "@/components/privacy-center";
import { DraftBackup } from "@/components/draft-backup";
export const dynamic="force-dynamic";
export default async function AccountPrivacy(){const {supabase,user}=await requireUser();const {data,error}=await supabase.from("siteforge_privacy_requests").select("id,kind,status,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(50);
 return <LegalShell title="Your privacy center." nav="/privacy"><section className="sf-simple-card"><h2>Account data</h2><p className="sf-muted">Signed in as {user.email||"your account"}. Download your saved structured website drafts. This is not a complete export of all personal information held by service providers; request access or portability below for review.</p><DraftBackup/><Link className="sf-button sf-secondary" href="/account">Account settings</Link></section><PrivacyCenter initial={(data||[]) as PrivacyRecord[]} unavailable={!!error}/></LegalShell>;
}
