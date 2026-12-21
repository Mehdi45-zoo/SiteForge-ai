import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { ArrowLeft,ShieldCheck } from "lucide-react";
export const legalLinks=[["/trust","Trust center"],["/privacy","Privacy"],["/terms","Beta terms"],["/acceptable-use","Acceptable use"],["/refunds","Billing & refunds"],["/report","Report a website"]] as const;
export function LegalShell({title,nav,children}:{title:string;nav:string;children:React.ReactNode}){
 return <main className="sf-app sf-simple-page sf-legal"><header><Wordmark/><Link href="/" className="sf-button sf-secondary"><ArrowLeft size={16}/> Home</Link></header><div className="sf-settings-content"><div className="sf-legal-head"><ShieldCheck size={25} className="sf-accent"/><h1>{title}</h1></div><nav className="sf-legal-nav" aria-label="Trust and legal pages">{legalLinks.map(([href,label])=><Link key={href} href={href} aria-current={nav===href?"page":undefined} className="sf-button sf-secondary">{label}</Link>)}</nav>{children}</div></main>;
}
