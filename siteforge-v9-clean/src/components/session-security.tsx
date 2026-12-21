"use client";
import { useState } from "react";
import { ShieldCheck, LoaderCircle, Trash2 } from "lucide-react";
import { clearLocalWorkspace } from "@/lib/local-workspace";
export function SessionSecurity(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function revoke(){
  if(busy||!window.confirm("Sign out your other SiteForge sessions? Keep this browser signed in."))return;
  setBusy(true);setMessage("");setError("");
  try{
   const response=await fetch("/api/account/sessions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"revoke-others"})});
   const body=await response.json();
   if(!response.ok)throw new Error(body.error||"Unable to revoke sessions.");
   setMessage("Other sessions can no longer refresh. Existing access tokens may remain valid until they expire.");
  }catch{setError("Unable to revoke other sessions. Please try again.");}finally{setBusy(false);}
 }
 function removeLocal(){
  if(!window.confirm("Clear all SiteForge draft history, recovery copies, saved developer code and old domain ideas from this browser, including copies from other accounts using it? Unsaved local work cannot be recovered. Saved server projects are unchanged."))return;
  setMessage("");setError("");
  try{const count=clearLocalWorkspace(window.localStorage);setMessage(count?"Local workspace copies cleared. Saved server projects are unchanged.":"No local workspace copies were found.");}
  catch{setError("Browser storage could not be cleared completely.");}
 }
 return <section className="sf-simple-card"><h2><ShieldCheck size={19}/> Account security</h2>
  <p className="sf-muted">If you no longer recognize a device, revoke the other sessions and change your password. This does not instantly expire previously issued access tokens.</p>
  <button type="button" disabled={busy} className="sf-button sf-secondary" onClick={()=>void revoke()}>{busy?<LoaderCircle size={16} className="sf-spin"/>:<ShieldCheck size={16}/>} Sign out other devices</button>
  <p className="sf-muted">Using a shared computer? Clear local copies after saving or downloading your work. This affects this browser and this SiteForge address only, not server projects or downloaded files.</p>
  <button type="button" className="sf-button sf-secondary" onClick={removeLocal}><Trash2 size={16}/> Clear local workspace copies</button>
  {message&&<p role="status" className="sf-publish-ok">{message}</p>}{error&&<p role="alert" className="sf-error">{error}</p>}
 </section>;
}
