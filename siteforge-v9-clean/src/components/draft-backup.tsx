"use client";
import { useState } from "react";
import { Download } from "lucide-react";
export function DraftBackup({projectId,compact=false}:{projectId?:string;compact?:boolean}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 async function download(){
  if(busy)return;setBusy(true);setError("");setMessage("");
  try{
   const response=await fetch("/api/projects/backup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({projectId})});
   if(!response.ok){const result=await response.json();throw new Error(result.error||"Backup unavailable.");}
   const blob=await response.blob();const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=projectId?"siteforge-"+projectId+"-draft.json":"siteforge-drafts-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage("Backup download requested.");
  }catch(e){setError(e instanceof Error?e.message:"Backup unavailable.");}finally{setBusy(false);}
 }
 return <div className={compact?"sf-mini-backup":"sf-draft-backup"}><button type="button" className={compact?"":"sf-button sf-secondary"} disabled={busy} onClick={download}><Download size={15}/> {busy?"Exporting…":projectId?"Backup":"Download saved drafts"}</button>{error&&<p role="alert" className="sf-error">{error}</p>}{message&&<p role="status" className="sf-muted">{message}</p>}</div>;
}
