"use client";
import { ArrowDown,ArrowUp,CheckCircle2,AlertCircle,Plus,Trash2,Palette,Save } from "lucide-react";
import type { SiteDocument,SiteSection } from "@/lib/types";
import { templates } from "@/lib/templates";
import { inspect } from "@/lib/website-inspector";
import { reorderLinks,sectionTarget,sectionHref } from "@/lib/site-navigation";
import { DesignDirections } from "./design-directions";
const palettes=[
 {name:"Obsidian",theme:{primary:"#A78BFA",background:"#100D1D",text:"#F7F4FF",accent:"#D8B4FE"}},
 {name:"Editorial",theme:{primary:"#51493C",background:"#F6F2EB",text:"#292724",accent:"#BCAD94"}},
 {name:"Ocean",theme:{primary:"#67E8F9",background:"#08171F",text:"#EFFBFF",accent:"#67B9F8"}},
 {name:"Botanical",theme:{primary:"#23734D",background:"#F1F7F0",text:"#172B20",accent:"#90B69A"}}
];
export type EditMode="visual"|"brand"|"inspect";
const types=["features","services","about","gallery","contact"] as const;
export function VisualEditor({site,index,setIndex,onChange,onSave,busy,dirty,mode}:{site:SiteDocument;index:number;setIndex:(i:number)=>void;onChange:(s:SiteDocument)=>void;onSave:()=>void;busy:boolean;dirty:boolean;mode:EditMode}){
 const safeIndex=Math.min(Math.max(index,0),site.sections.length-1);
 const section=site.sections[safeIndex];
 const setSection=(changes:Partial<SiteSection>)=>onChange({...site,sections:site.sections.map((s,i)=>i===safeIndex?{...s,...changes}:s)});
 function changeDesign(changes:Partial<NonNullable<SiteDocument["design"]>>){onChange({...site,design:{layout:"split",typography:"modern",visual:site.templateId||"none",...site.design,...changes}});}
 function move(delta:number){const target=index+delta;if(target<1||target>=site.sections.length-1||index===0||index===site.sections.length-1)return;const sections=site.sections.slice();[sections[index],sections[target]]=[sections[target],sections[index]];onChange({...site,sections:reorderLinks(sections,i=>i===index?target:i===target?index:i)});setIndex(target);}
 function add(type:typeof types[number]){if(site.sections.length>=12)return;const sections=site.sections.slice(),at=Math.max(1,sections.length-1);sections.splice(at,0,{type,title:type[0].toUpperCase()+type.slice(1),body:""});onChange({...site,sections:reorderLinks(sections,i=>i>=at?i+1:i)});setIndex(at);}
 function remove(){if(index===0||index===site.sections.length-1||section.type==="contact"||site.sections.length<=3)return;onChange({...site,sections:reorderLinks(site.sections.filter((_,i)=>i!==index),i=>i===index?-1:i>index?i-1:i)});setIndex(Math.max(0,index-1));}
 const field=(label:string,value:string,onValue:(v:string)=>void,max:number,multiline=false)=><label className="sf-editor-field">{label}{multiline?<textarea className="sf-input" value={value} onChange={e=>onValue(e.target.value)} maxLength={max} rows={3}/>:<input className="sf-input" value={value} onChange={e=>onValue(e.target.value)} maxLength={max}/>}</label>;
 return <div className="sf-editor-body">
  {mode==="inspect"?<><h2>Website inspector</h2><p className="sf-muted">Review automated checks before publishing. These are basic checks, not a complete accessibility or SEO audit.</p>{inspect(site).map(c=><div key={c.name} className="sf-inspector-item">{c.ok?<CheckCircle2 size={17} className="sf-check-ok"/>:<AlertCircle size={17} className="sf-check-warn"/>}<div><strong>{c.name}</strong><p>{c.detail}</p></div></div>)}
  </>:mode==="brand"?<><h2>Brand Studio</h2><p className="sf-muted">Choose a visual direction and personalize your identity without AI credits.</p><h3>Complete design directions</h3><DesignDirections site={site} onChange={onChange}/><h3>Color palettes</h3><div className="sf-palette-grid">{palettes.map(p=><button key={p.name} type="button" onClick={()=>onChange({...site,theme:{...p.theme}})}><span className="sf-palette-swatches">{Object.values(p.theme).map((v,i)=><i key={i} style={{background:v}}/>)}</span>{p.name}</button>)}</div>
  {field("Business / site name",site.siteName,siteName=>onChange({...site,siteName}),80)}
  {field("Wordmark symbol (optional, up to 6 characters)",site.design?.brandMark||"",brandMark=>changeDesign({brandMark}),6)}
  <label className="sf-editor-field">Site navigation<select className="sf-input" value={site.design?.navigation||"single"} onChange={e=>changeDesign({navigation:e.target.value as "single"|"pages"})}><option value="single">Single scrolling page</option><option value="pages">Separate page views</option></select></label>
  <label className="sf-editor-field">Visual system<select className="sf-input" value={site.design?.style||"minimal"} onChange={e=>changeDesign({style:e.target.value as NonNullable<SiteDocument["design"]>["style"]})}><option value="minimal">Clean minimal</option><option value="bento">Next-gen bento</option><option value="editorial">Luxury editorial</option><option value="classic">Classic professional</option></select></label>
  <label className="sf-editor-field">Section spacing<select className="sf-input" value={site.design?.spacing||"balanced"} onChange={e=>changeDesign({spacing:e.target.value as NonNullable<SiteDocument["design"]>["spacing"]})}><option value="compact">Compact</option><option value="balanced">Balanced</option><option value="airy">Spacious</option></select></label>
  <div className="sf-editor-colors">{(["primary","background","text","accent"] as const).map(k=><label key={k}><input type="color" value={site.theme[k]} onChange={e=>onChange({...site,theme:{...site.theme,[k]:e.target.value}})}/><span>{k}</span></label>)}</div>
  <label className="sf-editor-field">Typography<select className="sf-input" value={site.design?.typography||"modern"} onChange={e=>changeDesign({typography:e.target.value as "modern"|"serif"})}><option value="modern">Modern sans serif</option><option value="serif">Editorial serif</option></select></label>
  <h3><Palette size={17}/> Design variations</h3><div className="sf-design-options">{(["split","centered","editorial"] as const).map(layout=><button type="button" aria-pressed={(site.design?.layout||"split")===layout} key={layout} onClick={()=>changeDesign({layout,typography:layout==="editorial"?"serif":"modern"})}><span className={`sf-layout-sketch ${layout}`}><i/><i/></span>{layout}</button>)}</div>
  <label className="sf-editor-field">Illustrative hero visual<select className="sf-input" value={site.design?.visual||site.templateId||"none"} onChange={e=>changeDesign({visual:e.target.value as NonNullable<SiteDocument["design"]>["visual"]})}><option value="none">Abstract design / no photo</option>{templates.map(t=><option key={t.id} value={t.id}>{t.name} · {t.label}</option>)}</select></label>
  </>:<><h2>Visual editor</h2><p className="sf-muted">Select a section or click it in the preview. Manual editing does not use AI credits.</p>
  {field("Website name",site.siteName,siteName=>onChange({...site,siteName}),80)}
  {field("Search description",site.description,description=>onChange({...site,description}),500,true)}
  {field("Business category",site.businessType,businessType=>onChange({...site,businessType}),80)}
  <label className="sf-editor-checkbox"><input type="checkbox" checked={!!site.contactForm} onChange={e=>onChange({...site,contactForm:e.target.checked})}/> Enable business inquiry form on my published website</label>
  <label className="sf-editor-field">Section<select className="sf-input" value={index} onChange={e=>setIndex(Number(e.target.value))}>{site.sections.map((s,i)=><option key={i} value={i}>{i+1}. {s.type} · {s.title||"Untitled"}</option>)}</select></label>
  <div className="sf-editor-row"><button type="button" className="sf-button sf-secondary" title="Move up" disabled={index<=1||index===site.sections.length-1} onClick={()=>move(-1)}><ArrowUp size={15}/></button><button type="button" className="sf-button sf-secondary" title="Move down" disabled={index===0||index>=site.sections.length-2} onClick={()=>move(1)}><ArrowDown size={15}/></button><button type="button" className="sf-button sf-secondary" disabled={index===0||index===site.sections.length-1||section.type==="contact"||site.sections.length<=3} onClick={remove}><Trash2 size={15}/> Remove</button></div>
  {field("Eyebrow",section.eyebrow||"",eyebrow=>setSection({eyebrow}),100)}
  {field("Heading",section.title||"",title=>setSection({title}),180)}
  {field("Subtitle",section.subtitle||"",subtitle=>setSection({subtitle}),180,true)}
  {field("Body text",section.body||"",body=>setSection({body}),2000,true)}
  {field("Button label",section.buttonText||"",buttonText=>setSection({buttonText}),80)}
  {section.buttonText&&<label className="sf-editor-field">Button destination<select className="sf-input" value={sectionTarget(site,section)>=0?String(sectionTarget(site,section)):""} onChange={e=>setSection({buttonHref:e.target.value?sectionHref(Number(e.target.value)):undefined})}><option value="">Automatic / no destination</option>{site.sections.map((s,i)=><option key={i} value={i}>{i+1}. {s.title||s.type}</option>)}</select></label>}
  {["features","services","gallery","testimonials"].includes(section.type)&&<label className="sf-editor-field">Item layout<select className="sf-input" value={section.variant||"cards"} onChange={e=>setSection({variant:e.target.value as SiteSection["variant"]})}><option value="cards">Card grid</option><option value="list">Editorial list</option><option value="spotlight">Bento spotlight</option></select></label>}
  {section.items?.map((item,i)=><div className="sf-editor-item" key={i}>{field("Item "+(i+1)+" heading",item.title,title=>setSection({items:section.items!.map((x,j)=>j===i?{...x,title}:x)}),120)}{field("Item text",item.description,description=>setSection({items:section.items!.map((x,j)=>j===i?{...x,description}:x)}),600,true)}<button type="button" className="sf-button sf-secondary" onClick={()=>setSection({items:section.items!.filter((_,j)=>j!==i)})}><Trash2 size={14}/> Remove item</button></div>)}
  {["features","services","gallery","testimonials"].includes(section.type)&&<button type="button" className="sf-button sf-secondary" disabled={(section.items?.length||0)>=8} onClick={()=>setSection({items:[...(section.items||[]),{title:"New item",description:""}]})}><Plus size={15}/> Add item</button>}
  <label className="sf-editor-field">Add section<select className="sf-input" disabled={site.sections.length>=12} value="" onChange={e=>{if(e.target.value)add(e.target.value as typeof types[number]);}}><option value="">Choose section type</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
  </>}
  {mode!=="inspect"&&<button type="button" className="sf-button sf-primary sf-editor-save" onClick={onSave} disabled={busy||!dirty||!site.siteName.trim()}><Save size={16}/> {busy?"Saving…":dirty?"Save draft":"Draft saved"}</button>}
 </div>;
}
