"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const supabase=createClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);else window.location.href="/dashboard";setBusy(false);}
  return <main className="shell" style={{maxWidth:480,paddingTop:90}}><Link href="/" style={{fontWeight:800,fontSize:22}}>siteforge.</Link><div className="card" style={{padding:30,marginTop:28}}><h1 style={{fontSize:32}}>Welcome back</h1><p className="muted">Log in to continue building.</p><form onSubmit={submit} style={{display:"grid",gap:14,marginTop:24}}><input className="field" type="email" placeholder="Email address" required value={email} onChange={e=>setEmail(e.target.value)}/><input className="field" type="password" placeholder="Password" required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p style={{color:"crimson",fontSize:13}}>{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy?"Logging in…":"Log in"}</button></form><p className="muted" style={{fontSize:13,marginTop:20}}>New here? <Link href="/signup" style={{color:"#176b4a",fontWeight:700}}>Create an account</Link></p></div></main>;
}
