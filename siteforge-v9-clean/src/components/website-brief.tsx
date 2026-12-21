"use client";
import {useState} from "react";
import {ArrowRight,ClipboardList} from "lucide-react";

export function WebsiteBrief({business,onApply}:{business:string;onApply:(name:string,prompt:string)=>void}){
 const [name,setName]=useState(business),[category,setCategory]=useState(""),[audience,setAudience]=useState(""),[goal,setGoal]=useState("Receive customer inquiries"),[style,setStyle]=useState("Modern, minimal"),[details,setDetails]=useState("");
 const [services,setServices]=useState(""),[headline,setHeadline]=useState("");
 const [navigation,setNavigation]=useState("Single scrolling page");
 const [sections,setSections]=useState(["Services","About","Contact"]);
 const options=["Services","About","Contact","Gallery","Features"];
 function createBrief(){
   const brief=["Create a professional website.",name.trim()&&"Business: "+name.trim(),category.trim()&&"Category: "+category.trim(),audience.trim()&&"Audience: "+audience.trim(),"Primary goal: "+goal,"Visual direction: "+style,"Navigation: "+navigation,headline.trim()&&"Headline: "+headline.trim(),services.trim()&&"Services: "+services.trim(),"Include: "+["Homepage",...sections].join(", ")+".",details.trim()&&"Additional requirements: "+details.trim(),"Use only provided business facts; mark missing information for review."].filter(Boolean).join("\n");
   onApply(name.trim(),brief);
 }
 return <div className="sf-editor-body sf-brief"><h2><ClipboardList size={20}/> Plan your website</h2><p className="sf-muted">Prepare a website brief before generation. This planning form uses no AI credits.</p>
  <label className="sf-editor-field">Business name<input className="sf-input" maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Atelier North"/></label>
  <label className="sf-editor-field">Business category<input className="sf-input" maxLength={120} value={category} onChange={e=>setCategory(e.target.value)} placeholder="e.g. Architecture studio"/></label>
  <label className="sf-editor-field">Who is it for?<input className="sf-input" maxLength={200} value={audience} onChange={e=>setAudience(e.target.value)} placeholder="e.g. Local homeowners"/></label>
  <label className="sf-editor-field">Website goal<select className="sf-input" value={goal} onChange={e=>setGoal(e.target.value)}>{["Receive customer inquiries","Showcase a portfolio","Explain services","Show products or a menu","Share information"].map(v=><option key={v}>{v}</option>)}</select></label>
  <label className="sf-editor-field">Visual direction<select className="sf-input" value={style} onChange={e=>setStyle(e.target.value)}>{["Modern, minimal","Elegant editorial","Dark technology / bento","Warm and welcoming","Clean corporate"].map(v=><option key={v}>{v}</option>)}</select></label>
  <label className="sf-editor-field">Navigation<select className="sf-input" value={navigation} onChange={e=>setNavigation(e.target.value)}><option>Single scrolling page</option><option>Separate pages</option></select></label>
  <fieldset><legend>Sections to request</legend>{options.map(option=><label key={option} className="sf-editor-checkbox"><input type="checkbox" checked={sections.includes(option)} onChange={e=>setSections(old=>e.target.checked?[...old,option]:old.filter(v=>v!==option))}/>{option}</label>)}</fieldset>
  <label className="sf-editor-field">Headline (optional)<input className="sf-input" value={headline} maxLength={180} onChange={e=>setHeadline(e.target.value)} placeholder="Your main message"/></label>
  <label className="sf-editor-field">Actual services (comma-separated)<textarea className="sf-input" rows={2} value={services} maxLength={600} onChange={e=>setServices(e.target.value)} placeholder="Service one, service two"/></label>
  <label className="sf-editor-field">Additional details<textarea className="sf-input" rows={4} value={details} maxLength={1200} onChange={e=>setDetails(e.target.value)} placeholder="Services, colors, tone and information to include"/></label>
  <button type="button" className="sf-button sf-primary" disabled={!name.trim()&&!category.trim()} onClick={createBrief}>Use this brief <ArrowRight size={15}/></button>
  <p className="sf-muted">You can edit the resulting prompt before generating. Template mode supports only a limited set of instructions; it does not understand every brief.</p>
 </div>;
}
