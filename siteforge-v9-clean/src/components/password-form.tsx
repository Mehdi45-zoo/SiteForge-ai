"use client";
import Link from "next/link";
import { useState,type FormEvent } from "react";
import { ArrowRight,CheckCircle2,LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { passwordProblem } from "@/lib/password-policy";
export function PasswordForm({mode}:{mode:"request"|"update"}){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setBusy(true);setMessage("");setError("");
  try{const supabase=createClient();
   if(mode==="request"){await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/callback?recovery=1"});setMessage("If this address has an account, a recovery message may arrive. Check your inbox and spam folder. Open the link in the same browser.");}
   else{const problem=passwordProblem(password);if(password!==confirm||problem){setError(password!==confirm?"Passwords must match.":problem||"Choose a unique password.");return;}const {error:failure}=await supabase.auth.updateUser({password});if(failure)throw new Error("Unable to change password. You may need to request a new recovery link.");setPassword("");setConfirm("");setMessage("Password updated.");}
  }catch{setError("Unable to complete the request. Please try again later.");}finally{setBusy(false);}
 }
 return <form className="sf-auth-form" onSubmit={submit}>
  {mode==="request"?<><label htmlFor="sf-recovery-email">Email address</label><input id="sf-recovery-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="sf-input" required maxLength={254}/></>:<><label htmlFor="sf-new-password">New password</label><input id="sf-new-password" className="sf-input" type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={12} maxLength={72}/><label htmlFor="sf-confirm-password">Confirm password</label><input id="sf-confirm-password" className="sf-input" type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required minLength={12} maxLength={72}/></>}
  {message&&<p role="status" className="sf-publish-ok"><CheckCircle2 size={16}/> {message}</p>}
  {error&&<p role="alert" className="sf-error">{error}</p>}
  <button className="sf-button sf-primary" disabled={busy||!!message}>{busy?<LoaderCircle className="sf-spin" size={16}/>:<ArrowRight size={16}/>} {mode==="request"?"Send recovery email":"Update password"}</button>
  <Link href={mode==="request"?"/login":"/account"} className="sf-subtle-link">{mode==="request"?"Back to login":"Account settings"}</Link>
 </form>;
}
