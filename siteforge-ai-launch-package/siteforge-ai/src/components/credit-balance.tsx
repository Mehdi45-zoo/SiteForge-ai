"use client";
import { useEffect,useState } from "react";
import { Sparkles,Clock3 } from "lucide-react";
import { creditBalanceSchema,type CreditBalance as Balance } from "@/lib/credits";
export function CreditBalance({refresh=0,compact=false}:{refresh?:number;compact?:boolean}) {
 const [balance,setBalance]=useState<Balance|null>(null);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{
   let active=true;
   async function load(){try{const r=await fetch("/api/credits",{cache:"no-store"});const parsed=creditBalanceSchema.safeParse(await r.json());if(active)setBalance(r.ok&&parsed.success?parsed.data:null);}catch{if(active)setBalance(null);}finally{if(active)setLoaded(true);}}
   void load();const timer=window.setInterval(load,30_000);
   return ()=>{active=false;window.clearInterval(timer);};
 },[refresh]);
 return <div className={`sf-credit-box ${compact?"compact":""}`} aria-live="polite"><div className="sf-credit-header"><Sparkles size={16}/> <strong>AI credits · Free beta</strong></div>{!loaded?<small>Loading balance…</small>:!balance?<small>Credit ledger unavailable. Template mode stays free.</small>:<>
 <div className="sf-credit-line"><span>Daily</span><strong>{balance.daily_remaining} / {balance.daily_limit}</strong></div><div className="sf-credit-track"><i style={{width:(balance.daily_limit?balance.daily_remaining/balance.daily_limit*100:0)+"%"}}/></div>
 <div className="sf-credit-line"><span>Monthly</span><strong>{balance.monthly_remaining} / {balance.monthly_limit}</strong></div><div className="sf-credit-track"><i style={{width:(balance.monthly_limit?balance.monthly_remaining/balance.monthly_limit*100:0)+"%"}}/></div>
 <small><Clock3 size={12}/> Daily reset at 00:00 Eastern · unused daily credits expire.</small>
 {!compact&&<small>Monthly calendar reset in Eastern Time. Only metered AI requests use credit; local edits and publishing use none. Beta request ceiling also applies.</small>}
 </>}</div>
}
