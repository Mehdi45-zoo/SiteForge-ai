"use client";
import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){
 return <main className="sf-app sf-simple-page"><header><Wordmark/></header><div className="sf-settings-content"><section className="sf-simple-card"><h1>Something went wrong.</h1><p className="sf-muted">Try again. If the problem continues, return to your workspace.</p><div className="sf-editor-row"><button className="sf-button sf-primary" onClick={reset}>Try again</button><Link className="sf-button sf-secondary" href="/dashboard">Workspace</Link></div></section></div></main>;
}
