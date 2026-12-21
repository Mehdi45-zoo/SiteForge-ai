"use client";
import { History,RotateCcw } from "lucide-react";
import type { DraftVersion } from "@/lib/draft-history";
export function DraftHistory({versions,disabled,onRestore,error}:{versions:DraftVersion[];disabled:boolean;onRestore:(version:DraftVersion)=>void;error:boolean}){
 return <div className="sf-editor-body sf-history"><h2><History size={19}/> Draft history</h2><p className="sf-muted">Up to eight saved versions on this browser. Restoring creates an unsaved draft and does not change your published site.</p>{error&&<p className="sf-error">Browser storage is unavailable. Use Export HTML to retain a separate copy.</p>}{!versions.length?<p className="sf-muted">Save or generate a website to start recording versions.</p>:versions.map(v=><div className="sf-history-entry" key={v.id}><strong>{v.label}</strong><span>{v.site.siteName} · {new Date(v.createdAt).toLocaleString()}</span><button type="button" disabled={disabled} className="sf-button sf-secondary" onClick={()=>onRestore(v)}><RotateCcw size={14}/> Restore draft</button></div>)}<p className="sf-muted">History is device-local, not a cloud backup. Clear browser storage to remove these copies.</p></div>;
}
