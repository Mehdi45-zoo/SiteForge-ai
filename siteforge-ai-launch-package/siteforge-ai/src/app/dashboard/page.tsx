import Link from "next/link";
import { Plus, Globe, Sparkles, LogOut } from "lucide-react";
import { requireUser } from "@/lib/require-user";
export default async function Dashboard() {
  const {supabase,user}=await requireUser();
  const {data:projects}=await supabase.from("projects").select("id,name,created_at,updated_at").order("updated_at",{ascending:false});
  return <main className="shell" style={{paddingTop:35,paddingBottom:80}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:55}}><Link href="/" style={{fontWeight:800,fontSize:22}}>siteforge.</Link><div style={{display:"flex",alignItems:"center",gap:15}}><span className="muted" style={{fontSize:13}}>{user.email}</span><form action="/auth/signout" method="post"><button className="btn btn-light"><LogOut size={15}/> Log out</button></form></div></header>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:20,flexWrap:"wrap"}}><div><p style={{color:"#176b4a",fontSize:12,fontWeight:800,letterSpacing:2}}>YOUR WORKSPACE</p><h1 style={{fontSize:42,margin:"8px 0"}}>Good to see you.</h1><p className="muted">Your websites, all in one place.</p></div><Link href="/builder" className="btn btn-primary"><Plus size={17}/> Create a website</Link></div>
    <section style={{marginTop:38}}><h2 style={{fontSize:20}}>Your projects</h2>{!projects?.length?<div className="card" style={{padding:45,textAlign:"center",marginTop:16}}><div style={{width:54,height:54,margin:"0 auto",background:"#e7f2ec",color:"#176b4a",borderRadius:16,display:"grid",placeItems:"center"}}><Globe/></div><h3 style={{fontSize:22}}>Your first website starts here.</h3><p className="muted">Tell the AI about your business and we will create a first draft.</p><Link href="/builder" className="btn btn-primary" style={{marginTop:14}}>Build my first site <Sparkles size={16}/></Link></div>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:15,marginTop:18}}>{projects.map(p=><Link key={p.id} href={`/builder/${p.id}`} className="card" style={{padding:20}}><Globe color="#176b4a"/><h3>{p.name}</h3><p className="muted" style={{fontSize:12}}>Updated {new Date(p.updated_at).toLocaleDateString()}</p></Link>)}</div>}</section>
  </main>;
}
