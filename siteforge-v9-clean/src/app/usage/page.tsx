import Link from "next/link";
import { ArrowLeft, BarChart3, Clock3, FileText, Globe, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/require-user";
import { isUsageAdmin, aiEnabled } from "@/lib/generation-config";
import { usageAdminClient } from "@/lib/usage-server";
import { modelRate } from "@/lib/usage-pricing";
import { Wordmark } from "@/components/wordmark";
import { easternMonthStart } from "@/lib/credit-time";
import { CreditBalance } from "@/components/credit-balance";

type Row = { id:string; user_id:string|null; action:string; model:string; created_at:string; status:string; input_tokens:number|null; cached_input_tokens:number|null; output_tokens:number|null; rated_usd:number|string|null };
const money=(value:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:4,maximumFractionDigits:6}).format(value);
export default async function UsagePage() {
  const {supabase,user}=await requireUser();
  const admin=isUsageAdmin(user.id);
  const now=new Date(), month=easternMonthStart(now);
  let rows:Row[]=[]; let unavailable=false;let totalRows:number|null=null;
  try{
    const client=admin?usageAdminClient():supabase;
    let query=client.from("generation_usage").select("id,user_id,action,model,created_at,status,input_tokens,cached_input_tokens,output_tokens,rated_usd",{count:"exact"}).gte("created_at",month.toISOString()).order("created_at",{ascending:false}).limit(200);
    if(!admin)query=query.eq("user_id",user.id);
    const {data,error,count}=await query;totalRows=count;
    if(error)unavailable=true;else rows=(data||[]) as Row[];
  }catch{unavailable=true;}
  const measured=rows.filter(r=>r.rated_usd!==null&&Number.isFinite(Number(r.rated_usd)));
  const sum=measured.reduce((n,r)=>n+Number(r.rated_usd),0);
  const calls=rows.length;
  const input=rows.reduce((n,r)=>n+(r.input_tokens||0),0),output=rows.reduce((n,r)=>n+(r.output_tokens||0),0);
  const avg=(action:string)=>{const group=measured.filter(r=>r.action===action);return group.length?money(group.reduce((n,r)=>n+Number(r.rated_usd),0)/group.length):"—"};
  return <main className="sf-app sf-usage">
    <header className="sf-usage-top"><Wordmark/><Link href="/dashboard" className="sf-button sf-secondary"><ArrowLeft size={16}/> Dashboard</Link></header>
    <div className="sf-usage-content">
      <div className="sf-usage-heading"><div><p className="sf-muted">Workspace / {admin?"Administrator":"Your account"}</p><h1>{admin?"Generation analytics.":"Your usage."}</h1><p className="sf-muted">{now.toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"America/New_York"})} · Eastern Time reporting period</p></div><span className="sf-mode"><ShieldCheck size={14}/> {aiEnabled()?"Metered beta":"Template mode"}</span></div>
      <CreditBalance aiMode={aiEnabled()}/>
      {unavailable?<section className="sf-usage-notice"><Clock3 size={20}/><div><strong>Usage ledger is not available.</strong><p>No AI cost figures are shown until the database migration is installed and the ledger can be read. Existing template projects remain available.</p></div></section>:<>
        <div className="sf-usage-cards">
          <article><FileText size={20}/><span>AI requests shown</span><strong>{calls}</strong><small>{rows.filter(r=>r.status==="completed").length} completed in shown records</small></article>
          <article><BarChart3 size={20}/><span>Observed tokens</span><strong>{(input+output).toLocaleString("en-US")}</strong><small>{input.toLocaleString("en-US")} input · {output.toLocaleString("en-US")} output</small></article>
          <article><Globe size={20}/><span>Rated cost of shown records · USD</span><strong>{measured.length?money(sum):"—"}</strong><small>{measured.length?measured.length+" requests with measurable rates":"No measured provider cost yet"}</small></article>
          <article><Clock3 size={20}/><span>Unpriced / pending</span><strong>{calls-measured.length}</strong><small>Not counted as zero-cost requests</small></article>
        </div>
        {admin&&<div className="sf-usage-cards sf-usage-averages"><article><span>Average new website request</span><strong>{avg("create")}</strong><small>Rated requests, including failures with usage</small></article><article><span>Average revision request</span><strong>{avg("edit")}</strong><small>Rated requests, including failures with usage</small></article><article><span>Billing & infrastructure</span><strong>Not connected</strong><small>No invoice or subscription data imported</small></article></div>}
        <section className="sf-usage-table"><h2>Generation history</h2>{totalRows!==null&&totalRows>rows.length&&<p className="sf-muted">Showing the latest {rows.length} of {totalRows} requests this month. All totals above cover only the shown records.</p>}{rows.length===0?<p className="sf-muted">No metered generation requests this month. Local template creation does not use AI tokens.</p>:<div className="sf-usage-table-scroll"><table><thead><tr><th>Date (Eastern)</th><th>Action</th><th>Model</th><th>Status</th><th>Input</th><th>Output</th><th>Rated USD</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{new Date(row.created_at).toLocaleString("en-CA",{timeZone:"America/New_York",dateStyle:"short",timeStyle:"short"})}</td><td>{row.action}</td><td>{row.model}</td><td>{row.status}</td><td>{row.input_tokens??"—"}</td><td>{row.output_tokens??"—"}</td><td>{row.rated_usd!==null?money(Number(row.rated_usd)):"—"}</td></tr>)}</tbody></table></div>}</section>
        <p className="sf-usage-disclosure">Rated costs use recorded provider token counts and the standard rates checked {modelRate.verifiedOn}. They are not invoices: cache-write charges, tax, infrastructure, exchange fees and other provider charges may differ. Unknown usage is never displayed as a zero cost.</p>
      </>}
      <div className="sf-usage-actions"><Link href="/builder" className="sf-button sf-primary">Open Forge Studio</Link><Link href="/pricing" className="sf-button sf-secondary">Pricing &amp; plans</Link></div>
    </div>
  </main>;
}
