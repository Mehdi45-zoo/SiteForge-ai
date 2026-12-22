import { databaseReady,securityReady } from "@/lib/readiness";
import Link from "next/link";
import { ArrowLeft,CheckCircle2,Clock3 } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
const items=[
 ["Website template builder and editing",true,"Free template mode, design directions, page views, visual and code editors."],
 ["Accounts and project workspace",true,"Project organization, password screens, revision-aware saving and browser-local recovery."],
 ["Hosted publishing",true,"Public SiteForge addresses, preview, sharing, publication history and contact form beta."],
 ["Publishing database safeguards",true,"Reviewed publishing, owner isolation and public snapshot filtering passed isolated database checks. Full live account testing and the broader launch security review remain pending."],
 ["Custom domains",false,"Workspace domain requests and optional DNS TXT checks are available. Hosting assignment, live routing and TLS remain pending."],
 ["Metered AI generation",false,"Provider activation, measured usage, moderation and operational limits require separate review."],
 ["Paid subscriptions",false,"No checkout or paid entitlements are active."],
 ["Request protection and draft backups",true,"Account API rate limits use the database. Private JSON draft downloads and individual new-draft imports are available; they are not hosted disaster recovery."],
 ["Service readiness",true,"A minimal database readiness endpoint is available. It is not an external uptime monitor."],
 ["Privacy requests and website reports",true,"Beta request registry and category-only reporting. Operator review, verified contact and retention processes still required."],
 ["Database hardening (V22)",true,"Private privileged RPC implementations, public field allowlist and direct mutation ceilings; requires verified migration."],
 ["Design reviews",false,"Read-only account-to-account snapshots are implemented in V40. Private review storage migration requires staging acceptance before activation."],
 ["Website source export",true,"Download a static HTML/CSS package with page navigation and optional curated illustration. No connected GitHub sync, backend or live deployment is included."],
 ["Public launch review",false,"Authenticated browser acceptance, provider routing, wider abuse and security review, privacy/terms, external alerting and managed disaster recovery remain pending."]
] as const;
export const dynamic="force-dynamic";
export default async function BetaStatus(){const [connected,hardened]=await Promise.all([databaseReady(),securityReady()]);return <main className="sf-app sf-simple-page"><header><Wordmark/><Link href="/help" className="sf-button sf-secondary"><ArrowLeft size={15}/> Help center</Link></header><div className="sf-settings-content"><h1>SiteForge beta.</h1><p className="sf-muted">Feature availability and launch checklist. This is not a live service uptime monitor.</p><section className="sf-simple-card">{items.map(([name,available,detail])=>{const dependsOnStorage=["Request protection and draft backups","Service readiness","Privacy requests and website reports"].includes(name);const ready=available&&(!dependsOnStorage||connected)&&(name!=="Database hardening (V22)"||hardened);return <div className="sf-inspector-item" key={name}>{ready?<CheckCircle2 size={18} className="sf-check-ok"/>:<Clock3 size={18} className="sf-check-warn"/>}<div><strong>{name} · {ready?"Beta available":"Pending"}</strong><p>{detail}{dependsOnStorage&&!connected?" Storage migration or readiness check is pending.":""}</p></div></div>})}<p className="sf-muted"><Link href="/api/health">Check basic service readiness</Link></p></section></div></main>;}
