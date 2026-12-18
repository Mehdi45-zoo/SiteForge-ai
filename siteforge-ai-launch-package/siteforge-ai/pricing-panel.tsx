"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleCheck, CreditCard, Layers3, LockKeyhole, Sparkles, Zap } from "lucide-react";
import { cad, DAILY_CREDITS, extraOptions, getQuote, plans, planIds, featureGroups, pricingQuery, type PlanId } from "@/lib/pricing";
import { Wordmark } from "./wordmark";
const icons=[Zap,Sparkles,Layers3,Zap,CreditCard];

export function PricingPanel({initialPlan,initialExtra,signedIn}:{initialPlan:PlanId;initialExtra:number;signedIn:boolean}) {
  const [plan,setPlan]=useState<PlanId>(initialPlan);
  const [extra,setExtra]=useState(initialExtra);
  const [review,setReview]=useState(false);
  const quote=getQuote(plan,extra);
  function selectPlan(id:PlanId){setPlan(id);if(id==="free")setExtra(0);setReview(false);}
  function selectExtra(value:number){setExtra(value);setReview(false);}
  return (
    <main className="sf-app sf-pricing-page">
      <header className="sf-usage-top"><Wordmark/><Link href={signedIn?"/dashboard":"/"} className="sf-button sf-secondary"><ArrowLeft size={16}/> {signedIn?"Dashboard":"Home"}</Link></header>
      <div className="sf-pricing-content">
        <header className="sf-pricing-heading">
          <p className="sf-muted">Pricing &amp; plans</p>
          <h1>Build more. Imagine bigger<span>.</span></h1>
          <p>Unlimited websites. Choose the AI credit allowance that fits your plans. Explore all packages without signing in.</p>
          <div className="sf-pricing-notice"><LockKeyhole size={16}/> Launch plan preview · all accounts currently use the free beta · checkout unavailable</div>
        </header>
        <section className="sf-pricing-grid" aria-label="Choose a plan">
          {plans.map((tier,i)=>{const Icon=icons[i];return <article key={tier.id} className={`sf-pricing-card ${tier.id===plan?"selected":""}`}>
            <div className="sf-pricing-card-top"><Icon size={21}/>{plan===tier.id&&<span><CircleCheck size={15}/> Selected</span>}</div>
            <h2>{tier.name}</h2><p>{tier.description}</p>{tier.id==="starter"&&<div className="sf-pricing-recommended">Recommended for businesses</div>}
            <div className="sf-pricing-price"><strong>${cad(tier.cents)}</strong><span> CAD/mo</span></div>
            <div className="sf-pricing-credit"><Sparkles size={15}/><strong>{tier.credits}</strong> monthly + {DAILY_CREDITS} daily</div>
            <ul>{tier.features.map(feature=><li key={feature}>{feature.endsWith("(planned)")?<span className="sf-plan-dot" aria-label="Planned"/>:<Check size={15}/>}<span>{feature.replace(" (planned)","")}{feature.endsWith("(planned)")&&<small className="sf-feature-planned">Planned</small>}</span></li>)}</ul>
            <button type="button" className={`sf-button ${tier.id===plan?"sf-primary":"sf-secondary"}`} onClick={()=>selectPlan(tier.id)} aria-pressed={plan===tier.id}>{plan===tier.id?"Selected":"Select "+tier.name}{plan!==tier.id&&<ArrowRight size={15}/>}</button>
          </article>})}
        </section>
        <section className="sf-pricing-config" aria-label="Monthly plan configuration">
          <div className="sf-pricing-addons">
            <h2>Customize your monthly credits</h2>
            <p>Choose extra credits to renew monthly with your selected package. No charges or live allowances are created by this preview.</p>
            <label htmlFor="additional-credits">Additional monthly credits</label>
            <div className="sf-pricing-select"><select id="additional-credits" value={plan==="free"?0:extra} disabled={plan==="free"} onChange={e=>selectExtra(Number(e.target.value))}>{extraOptions.map(option=><option key={option.credits} value={option.credits}>{option.credits===0?"No additional credits":`+${option.credits.toLocaleString()} credits · $${cad(option.cents)}/mo`}</option>)}</select><ChevronDown size={16}/></div>
            {plan==="free"&&<p className="sf-muted">Additional credits are proposed for paid packages only.</p>}
            <div className="sf-pricing-allocation"><Sparkles size={20}/><div><strong>{quote.credits.toLocaleString()} monthly credits</strong><small>{quote.tier.credits} base + {quote.add.credits} additional · plus 3 non-stackable daily credits</small></div></div>
          </div>
          <div className="sf-pricing-summary">
            <h2>Your selection</h2>
            <dl><div><dt>{quote.tier.name} package</dt><dd>${cad(quote.tier.cents)}</dd></div><div><dt>Additional monthly credits</dt><dd>${cad(quote.add.cents)}</dd></div></dl>
            <div className="sf-pricing-total"><span>Proposed total</span><strong>${cad(quote.cents)}<small> CAD/mo</small></strong></div>
            <button className="sf-button sf-primary" type="button" onClick={()=>setReview(true)}>Review selection <ArrowRight size={16}/></button>
            <p className="sf-muted">Before tax · no payment will be collected.</p>
            {review&&<div className="sf-pricing-review" role="status"><CircleCheck size={20}/><div><strong>Selection reviewed</strong><p>{quote.tier.name} with {quote.credits.toLocaleString()} monthly credits at ${cad(quote.cents)} CAD/month. Plus 3 daily renewable credits. This is a preview; no subscription has changed and no payment is due.</p>{!signedIn&&<Link className="sf-button sf-secondary" href={"/login"+pricingQuery(plan,extra)}>Log in to keep reviewing <ArrowRight size={15}/></Link>}</div></div>}
          </div>
        </section>
        <section className="sf-plan-comparison" aria-labelledby="comparison-title">
          <header><h2 id="comparison-title">Compare every feature.</h2><p>Proposed launch entitlements. Features marked Beta are available to all current accounts; Planned features are not yet available.</p></header>
          <div className="sf-comparison-scroll" role="region" aria-label="Plan comparison table" tabIndex={0}>
            <table><thead><tr><th scope="col">Feature</th>{plans.map(t=><th scope="col" key={t.id} className={t.id===plan?"sf-comparison-selected":""}>{t.name}<small>${cad(t.cents)}/mo</small></th>)}</tr></thead>
              <tbody><tr><th scope="row">Monthly credits (proposed)</th>{plans.map(t=><td key={t.id}>{t.credits}</td>)}</tr><tr><th scope="row">Daily credit renewal</th>{plans.map(t=><td key={t.id}>3</td>)}</tr></tbody>
              {featureGroups.map(group=><tbody key={group.name}><tr className="sf-comparison-group"><th colSpan={6}>{group.name}</th></tr>{group.features.map(f=><tr key={f.label}><th scope="row"><div>{f.label} <small className={"sf-feature-state "+f.state}>{f.state==="beta"?"Beta":"Planned"}</small></div>{f.note&&<p>{f.note}</p>}</th>{plans.map(t=><td key={t.id} className={t.id===plan?"sf-comparison-selected":""}>{planIds.indexOf(t.id)>=planIds.indexOf(f.from)?<Check size={17} aria-label="Included in proposed plan"/>:<span aria-label="Not included">—</span>}</td>)}</tr>)}</tbody>)}
            </table>
          </div>
        </section>
        <section className="sf-pricing-faq"><h2>Questions about your plan</h2>{[
        ["Can I publish unlimited websites?","There is no website-count quota. The beta supports publishing at SiteForge addresses; hosting capacity and fair use still apply."],
        ["How do the daily credits work?","Three daily credits renew at midnight Eastern Time. Unused daily credits expire rather than accumulating. Monthly credits are separate."],
        ["Do I need credits to edit manually?","No. Manual editing, the guided brief, previews and publishing do not use AI credits."],
        ["Are paid plans available now?","No. All accounts are on the free beta. This page shows proposed pricing and features without collecting money."]
        ].map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
        <p className="sf-pricing-disclosure">Daily credits reset at 00:00 Eastern Time and do not accumulate. Monthly credits are separate. Unlimited publishing has no website-count limit; infrastructure limits and fair-use terms still need to be finalized. Paid allowances, custom domains and checkout are not active. All accounts remain on the free beta.</p>
      </div>
    </main>
  );
}
