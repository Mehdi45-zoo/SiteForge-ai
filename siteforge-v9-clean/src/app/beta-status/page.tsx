import Link from "next/link";
import { ArrowLeft,CheckCircle2,Clock3 } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
const items=[
 ["Website template builder and editing",true,"Free template mode, design directions, page views, visual and code editors."],
 ["Accounts and project workspace",true,"Project organization, password screens, revision-aware saving and browser-local recovery."],
 ["Hosted publishing",true,"Public SiteForge addresses, preview, sharing, publication history and contact form beta."],
 ["Publishing database safeguards",true,"Reviewed publishing, owner isolation and public snapshot filtering passed isolated database checks. Full live account testing and the broader launch security review remain pending."],
 ["Custom domains",false,"Domain planning only. Verified domain routing, ownership and TLS still need integration."],
 ["Metered AI generation",false,"Provider activation, measured usage, moderation and operational limits require separate review."],
 ["Paid subscriptions",false,"No checkout or paid entitlements are active."],
 ["Public launch review",false,"Live end-to-end tests, durable abuse controls, privacy/terms review, support procedures, monitoring and backups."]
] as const;
export default function BetaStatus(){return <main className="sf-app sf-simple-page"><header><Wordmark/><Link href="/help" className="sf-button sf-secondary"><ArrowLeft size={15}/> Help center</Link></header><div className="sf-settings-content"><h1>SiteForge beta.</h1><p className="sf-muted">Feature availability and launch checklist. This is not a live service uptime monitor.</p><section className="sf-simple-card">{items.map(([name,ready,detail])=><div className="sf-inspector-item" key={name}>{ready?<CheckCircle2 size={18} className="sf-check-ok"/>:<Clock3 size={18} className="sf-check-warn"/>}<div><strong>{name} · {ready?"Beta available":"Pending"}</strong><p>{detail}</p></div></div>)}</section></div></main>;}
