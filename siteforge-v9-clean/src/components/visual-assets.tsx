"use client";
import Image from "next/image";
import { useState } from "react";
import { Download,ImageIcon } from "lucide-react";
import { templates,templateImage } from "@/lib/templates";
import type { SiteDocument,TemplateId } from "@/lib/types";
export function VisualAssets({site,onSelect}:{site:SiteDocument;onSelect:(id:TemplateId|"none")=>void}){
 const chosen=site.design?.visual||site.templateId||"none";
 const [notice,setNotice]=useState("");
 function downloadArtwork(){
  try{
   const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=800;
   const c=canvas.getContext("2d");if(!c)throw new Error();
   c.fillStyle=site.theme.background;c.fillRect(0,0,1200,800);
   const gradient=c.createRadialGradient(790,320,30,790,320,610);gradient.addColorStop(0,site.theme.primary+"b0");gradient.addColorStop(1,site.theme.background+"00");c.fillStyle=gradient;c.fillRect(0,0,1200,800);
   for(let i=0;i<7;i++){c.save();c.translate(790,400);c.rotate(-.35+i*.14);c.strokeStyle=(i%2?site.theme.accent:site.theme.primary)+"aa";c.lineWidth=3+i;c.beginPath();c.ellipse(0,0,300-i*23,210-i*16,0,0,2*Math.PI);c.stroke();c.restore();}
   canvas.toBlob(blob=>{if(!blob){setNotice("Could not create artwork.");return;}const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="siteforge-palette-artwork.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Palette artwork downloaded.");},"image/png");
  }catch{setNotice("Artwork generation unavailable in this browser.");}
 }
 return <section className="sf-asset-library"><h3><ImageIcon size={17}/> Visual library</h3><p className="sf-muted">Choose an original illustrative visual or use a palette-based abstract layout. These are not photos of your actual business.</p><div className="sf-media-grid"><button type="button" aria-pressed={chosen==="none"} onClick={()=>onSelect("none")}><span className="sf-media-abstract" style={{background:"radial-gradient(circle at 66% 35%, "+site.theme.accent+", "+site.theme.background+" 75%)"}}/><strong>Abstract / no photo</strong></button>{templates.map(t=><button key={t.id} type="button" aria-pressed={chosen===t.id} onClick={()=>onSelect(t.id)}><Image src={templateImage(t.id)} alt={t.imageAlt} width={160} height={100} sizes="160px"/><strong>{t.name}</strong></button>)}</div><button className="sf-button sf-secondary" type="button" onClick={downloadArtwork}><Download size={15}/> Generate palette artwork PNG</button><p className="sf-muted">Generated locally from your colors; no AI charge. Download only, not attached to your website.</p><p role="status" className="sf-muted">{notice}</p></section>;
}
