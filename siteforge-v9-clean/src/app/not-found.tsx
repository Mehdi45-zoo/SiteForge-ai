import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
export default function NotFound(){return <main className="sf-app sf-simple-page"><header><Wordmark/></header><div className="sf-settings-content"><section className="sf-simple-card"><h1>Page not found.</h1><p className="sf-muted">This page may have moved or is no longer available.</p><div className="sf-editor-row"><Link className="sf-button sf-primary" href="/">Home</Link><Link className="sf-button sf-secondary" href="/dashboard">Workspace</Link></div></section></div></main>;}
