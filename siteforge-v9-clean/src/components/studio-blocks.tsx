"use client";
import { useRef,useState } from "react";
import { ArrowDown,ArrowUp,Copy,GripVertical,Plus,LayoutList,Layers3 } from "lucide-react";
import type { SiteDocument } from "@/lib/types";
import { blocks,duplicateSection,insertBlock,moveSection,addPage,pageSummary } from "@/lib/studio-tools";
export function StudioBlocks({site,onChange,onSelect,onFocus,disabled}:{site:SiteDocument;onChange:(site:SiteDocument)=>void;onSelect:(index:number)=>void;onFocus:(index:number)=>void;disabled:boolean}){
 const from=useRef<number|null>(null);
 const [dragged,setDragged]=useState<number|null>(null);
 const [notice,setNotice]=useState("");
 function move(i:number,j:number){
  if(disabled)return;
  const next=moveSection(site,i,j);
  if(next!==site){onChange(next);onFocus(j);setNotice("Section moved.");}
 }
 return <div className="sf-editor-body sf-studio-blocks">
  <h2><LayoutList size={18}/> Page structure</h2>
  <p className="sf-muted">Open sections for editing, drag to reorder, or use the arrow buttons. Hero and footer remain anchored.</p>
  <div className="sf-structure-list">
  {site.sections.map((s,i)=>{const movable=i>0&&i<site.sections.length-1;return <div key={i} className={"sf-structure-row"+(dragged===i?" dragging":"")} draggable={movable&&!disabled}
    onDragStart={e=>{if(!movable||disabled){e.preventDefault();return;}from.current=i;setDragged(i);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","siteforge-section");}}
    onDragEnd={()=>{from.current=null;setDragged(null);}}
    onDragOver={e=>{if(movable&&from.current!==null&&!disabled){e.preventDefault();e.dataTransfer.dropEffect="move";}}}
    onDrop={e=>{e.preventDefault();if(from.current!==null)move(from.current,i);from.current=null;setDragged(null);}}>
    <GripVertical size={16} aria-hidden="true" className={movable?"sf-muted":"sf-structure-fixed"}/><button className="sf-structure-name" type="button" onClick={()=>onSelect(i)} disabled={disabled}><small>{s.type}</small><strong>{s.title||"Untitled section"}</strong></button>
    <div className="sf-structure-controls"><button type="button" aria-label={"Move section "+(i+1)+" up"} disabled={disabled||!movable||i<=1} onClick={()=>move(i,i-1)}><ArrowUp size={15}/></button><button type="button" aria-label={"Move section "+(i+1)+" down"} disabled={disabled||!movable||i>=site.sections.length-2} onClick={()=>move(i,i+1)}><ArrowDown size={15}/></button><button type="button" aria-label={"Duplicate section "+(i+1)} disabled={disabled||!movable||s.type==="contact"||site.sections.length>=12} onClick={()=>{const next=duplicateSection(site,i);if(next){onChange(next);onFocus(i+1);setNotice("Section duplicated.");}}}><Copy size={15}/></button></div>
  </div>})}
  </div>
  <h2><Layers3 size={18}/> Component library</h2>
  <div className="sf-block-library">{blocks.map(b=><button key={b.id} type="button" disabled={disabled||site.sections.length>=12} onClick={()=>{const next=insertBlock(site,b.id);if(next){onChange(next.site);onSelect(next.index);setNotice("Section added. Replace example copy before publishing.");}}}><div><strong>{b.label}</strong><small>{b.detail}</small></div><Plus size={16}/></button>)}</div>
  <h2>Pages</h2><p className="sf-muted">Organize the same content into Home, Services, About, Gallery and Contact views. Page URLs use a query parameter.</p>
  <label className="sf-editor-checkbox"><input type="checkbox" checked={site.design?.navigation==="pages"} disabled={disabled} onChange={e=>onChange({...site,design:{layout:"split",typography:"modern",visual:site.templateId||"none",...site.design,navigation:e.target.checked?"pages":"single"}})}/> Enable separate page views</label>
  {pageSummary(site).map(p=><div className="sf-structure-row" key={p.id}><div className="sf-structure-name"><strong>{p.label}</strong><small>{p.sections.length} sections</small></div>{p.sections.length?<button type="button" className="sf-button sf-secondary" disabled={disabled} onClick={()=>onSelect(p.sections[0])}>Edit</button>:<button type="button" className="sf-button sf-secondary" disabled={disabled||p.id==="home"||site.sections.length>=12} onClick={()=>{const next=addPage(site,p.id);if(next){onChange(next.site);onSelect(next.index);setNotice(p.label+" page added.");}}}><Plus size={14}/> Add</button>}</div>)}
  <p role="status" className="sf-muted">{notice}</p>
 </div>;
}
