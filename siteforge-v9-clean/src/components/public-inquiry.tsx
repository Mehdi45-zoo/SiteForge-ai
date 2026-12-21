"use client";
import Link from "next/link";
import { useState,type FormEvent } from "react";
export function PublicInquiry({slug,language="en"}:{slug?:string;language?:"en"|"fr"}){
 const fr=language==="fr";
 const [busy,setBusy]=useState(false),[status,setStatus]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!slug||busy)return;
  setBusy(true);setStatus("");
  const form=e.currentTarget;const data=new FormData(form);
  try{
   const response=await fetch("/api/inquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,name:data.get("name"),email:data.get("email"),message:data.get("message"),website:data.get("website"),consent:data.get("consent")==="on"})});
   if(!response.ok)throw new Error();
   form.reset();setStatus(fr?"Votre message a été transmis.":"Your inquiry has been submitted.");
  }catch{setStatus(fr?"Impossible d’envoyer le message. Réessayez plus tard.":"Unable to submit. Please try again later.");}finally{setBusy(false);}
 }
 return <section className="sf-public-inquiry"><h2>{fr?"Nous contacter":"Send an inquiry"}</h2><form onSubmit={submit}><label>{fr?"Nom":"Name"}<input name="name" required maxLength={100}/></label><label>{fr?"Courriel":"Email"}<input name="email" type="email" required maxLength={254}/></label><label>{fr?"Message":"Message"}<textarea name="message" minLength={5} maxLength={2000} required rows={4}/></label><label className="sf-sr-only" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label><label className="sf-inquiry-consent"><input type="checkbox" name="consent" required/>{fr?"J’autorise le partage de ces informations avec le propriétaire de ce site. N’incluez pas d’informations sensibles.":"I agree to share this information with this website’s owner. Do not include sensitive information."}</label><p className="sf-inquiry-notice"><Link href="/privacy" target="_blank" rel="noreferrer">{fr?"Privacy notice (English)":"Platform privacy notice"}</Link></p><button type="submit" disabled={!slug||busy}>{!slug?(fr?"Aperçu uniquement":"Preview only"):busy?"…":fr?"Envoyer":"Send inquiry"}</button><p role="status">{status}</p></form></section>
}
