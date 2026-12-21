import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/require-user";
import { Wordmark } from "@/components/wordmark";
import { InquiryInbox } from "@/components/inquiry-inbox";
export default async function Inbox(){
 const {supabase,user}=await requireUser();
 const {data,error}=await supabase.from("site_inquiries").select("id,project_id,sender_name,sender_email,message,status,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100);
 return <main className="sf-app sf-usage"><header className="sf-usage-top"><Wordmark/><Link href="/dashboard" className="sf-button sf-secondary"><ArrowLeft size={16}/> Dashboard</Link></header><div className="sf-usage-content"><div className="sf-usage-heading"><div><p className="sf-muted">Workspace / Business</p><h1>Inquiry inbox.</h1><p className="sf-muted">Private messages from your opt-in published contact forms. No email notifications are connected.</p></div></div>{error?<div className="sf-usage-notice">Inbox unavailable. Install the V7 migration.</div>:<InquiryInbox initialRows={data||[]}/>}</div></main>;
}
