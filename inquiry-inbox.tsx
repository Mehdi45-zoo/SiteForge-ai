"use client";
import Link from "next/link";
import { useState } from "react";
type Row={id:string;project_id:string;sender_name:string;sender_email:string;message:string;status:string;created_at:string};
export function InquiryInbox({initialRows}:{initialRows:Row[]}){
 const [rows,setRows]=useState(initialRows),[busy,setBusy]=useState(""),[error,setError]=useState("");
 async function change(id:string,status:string){
  if(busy||status==="delete"&&!window.confirm("Permanently remove this inquiry?"))return;
  setBusy(id);setError("");
  try{const r=await fetch("/api/inquiries",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});if(!r.ok)throw new Error();setRows(old=>status==="delete"?old.filter(x=>x.id!==id):old.map(x=>x.id===id?{...x,status}:x));}catch{setError("Unable to update the inquiry.");}finally{setBusy("");}
 }
 return <section className="sf-usage-table"><h2>Received inquiries</h2>{error&&<p role="alert" className="sf-error">{error}</p>}{rows.length===0?<p className="sf-muted">No inquiries yet. Enable the contact form in the visual editor, then publish the website.</p>:rows.map(row=><article className="sf-inbox-row" key={row.id}><div><strong>{row.sender_name}</strong><span className="sf-mode">{row.status}</span><p>{row.sender_email}</p><small>{new Date(row.created_at).toLocaleString()} · <Link href={"/builder/"+row.project_id}>Open project</Link></small></div><p>{row.message}</p><div className="sf-editor-row">{(["reviewed","archived","delete"] as const).map(s=><button key={s} className="sf-button sf-secondary" disabled={!!busy} onClick={()=>change(row.id,s)}>{s==="delete"?"Delete":s==="reviewed"?"Mark reviewed":"Archive"}</button>)}</div></article>)}<p className="sf-muted">Keep client information private. Delete messages no longer needed. Basic spam limits are in place; more abuse controls and privacy review are required before broad public launch.</p></section>
}
