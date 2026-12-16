"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Signup() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [done,setDone]=useState(false); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const supabase=createClient();const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${location.origin}/auth/callback`}});if(error)setError(error.message);else setDone(true);setBusy(false);}
  return <main className="shell" style={{maxWidth:480,paddingTop:90}}><Link href="/" style={{fontWeight:800,fontSize:22}}>siteforge.</Link><div className="card" style={{padding:30,marginTop:28}}><h1 style={{fontSize:32}}>Create your account</h1><p className="muted">Your first website is a conversation away.</p>{done?<p style={{color:"#176b4a",marginTop:20}}>Check your email to confirm your account, then log in.</p>:<form onSubmit={submit} style={{display:"grid",gap:14,marginTop:24}}><input className="field" type="email" placeholder="Email address" required value={email} onChange={e=>setEmail(e.target.value)}/><input className="field" type="password" minLength={8} placeholder="Password (at least 8 characters)" required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p style={{color:"crimson",fontSize:13}}>{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy?"Creating…":"Create account"}</button></form>}<p className="muted" style={{fontSize:13,marginTop:20}}>Already registered? <Link href="/login" style={{color:"#176b4a",fontWeight:700}}>Log in</Link></p></div></main>;
}
