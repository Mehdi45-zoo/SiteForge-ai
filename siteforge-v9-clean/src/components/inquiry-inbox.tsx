"use client";
import Link from "next/link";
import { useState } from "react";
import { inquiryCSV,type InquiryRow } from "@/lib/inquiry-export";
type Row=InquiryRow;
export function InquiryInbox({initialRows}:{initialRows:Row[]}){
 const [filter,setFilter]=useState("all"),[search,setSearch]=useState("");
 const [rows,setRows]=useState(initialRows),[busy,setBusy]=useState(""),[error,setError]=useState("");
 const visible=rows.filter(r=>(filter==="all"||r.status===filter)&&[r.sender_name,r.sender_email,r.message].some(v=>v.toLowerCase().includes(search.trim().toLowerCase())));
 function exportFile(){if(!visible.length||!window.confirm("Download these private inquiry records as CSV? Store the file securely and share it only with authorized people."))return;const url=URL.createObjectURL(new Blob([inquiryCSV(visible)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="siteforge-inquiries.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function change(id:string,status:string){
  if(busy||status==="delete"&&!window.confirm("Permanently remove this inquiry?"))return;
  setBusy(id);setError("");
  try{const r=await fetch("/api/inquiries",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});if(!r.ok)throw new Error();setRows(old=>status==="delete"?old.filter(x=>x.id!==id):old.map(x=>x.id===id?{...x,status}:x));}catch{setError("Unable to update the inquiry.");}finally{setBusy("");}
 }
 return <section className="sf-usage-table"><h2>Received inquiries</h2><div className="sf-inbox-tools"><input className="sf-input" aria-label="Search inquiries" placeholder="Search inquiries…" value={search} onChange={e=>setSearch(e.target.value)}/><select className="sf-input" aria-label="Filter inquiries" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All inquiries</option><option value="new">New</option><option value="reviewed">Reviewed</option><option value="archived">Archived</option></select><button type="button" className="sf-button sf-secondary" disabled={!visible.length} onClick={exportFile}>Download shown CSV</button></div><p className="sf-muted" role="status">Showing {visible.length} of {rows.length} loaded inquiries (latest 100).</p>{error&&<p role="alert" className="sf-error">{error}</p>}{rows.length===0?<p className="sf-muted">No inquiries yet. Enable the contact form in the visual editor, then publish the website.</p>:visible.length===0?<p className="sf-muted">No matching inquiries.</p>:visible.map(row=><article className="sf-inbox-row" key={row.id}><div><strong>{row.sender_name}</strong><span className="sf-mode">{row.status}</span><p>{row.sender_email}</p><small>{new Date(row.created_at).toLocaleString()} · <Link href={"/builder/"+row.project_id}>Open project</Link></small></div><p>{row.message}</p><div className="sf-editor-row">{(["reviewed","archived","delete"] as const).map(s=><button key={s} className="sf-button sf-secondary" disabled={!!busy} onClick={()=>change(row.id,s)}>{s==="delete"?"Delete":s==="reviewed"?"Mark reviewed":"Archive"}</button>)}</div></article>)}<p className="sf-muted">Keep client information private. Delete messages no longer needed. Basic spam limits are in place; more abuse controls and privacy review are required before broad public launch.</p></section>
}
