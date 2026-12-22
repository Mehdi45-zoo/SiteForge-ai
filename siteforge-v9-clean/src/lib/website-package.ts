import { siteSchema } from "./site-schema";
import { languageSite } from "./languages";
import { pageOf,pageTitle,sectionTarget,sitePages,type SitePage } from "./site-navigation";
import { staticExport } from "./static-export";
import { getTemplate,templateImage } from "./templates";
import type { SiteDocument,TemplateId } from "./types";
import { zipEntries } from "./developer-files";

const esc=(value:string|undefined)=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const para=(value:string|undefined)=>value?"<p>"+esc(value)+"</p>":"";
const file=(p:SitePage)=>p==="home"?"index.html":p+".html";
export function websiteFiles(input:SiteDocument, image?:{id:TemplateId;bytes:Uint8Array}, alternate=false){
 const site=languageSite(siteSchema.parse(input),alternate&&!!input.translation?.enabled);
 const paged=site.design?.navigation==="pages";
 const pages=paged?sitePages(site):["home"] as SitePage[];
 const visual=getTemplate(site.design?.visual||site.templateId);
 const asset=image&&visual?.id===image.id&&image.bytes.length<=512_000&&image.bytes.length>12?image:undefined;
 const css=staticExport(site).match(/<style>([\s\S]*?)<\/style>/)?.[1]||"";
 const files:Record<string,string|Uint8Array>={"styles.css":css+"\nnav a[aria-current=page]{text-decoration:underline;text-underline-offset:5px}.site-image{display:block;width:min(100%,640px);max-height:500px;object-fit:cover;border-radius:12px;margin:24px 0}.items.list{grid-template-columns:1fr}.items.spotlight article:first-child{grid-column:1/-1}.skip{position:absolute;left:12px;top:-100px}.skip:focus{top:12px;background:var(--bg);padding:12px}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\n"};
 if(asset)files["assets/"+asset.id+".webp"]=asset.bytes;
 for(const page of pages){
  const pageName=page==="home"?site.siteName:pageTitle[page]+" | "+site.siteName;
  const nav=paged?pages.map(p=>'<a href="'+file(p)+'"'+(page===p?' aria-current="page"':'')+'>'+esc(pageTitle[p])+'</a>').join(""):site.sections.flatMap((s,i)=>["about","services","gallery","contact"].includes(s.type)?['<a href="#section-'+i+'">'+esc(s.title||s.type)+'</a>']:[]).join("");
  const sections=site.sections.map((s,i)=>{
   if(paged&&s.type!=="footer"&&pageOf(s)!==page&&!(page==="home"&&s.type==="features"))return "";
   const heading=s.type==="hero"?"h1":"h2",target=sectionTarget(site,s);
   const link=target<0?null:(paged?file(pageOf(site.sections[target])):"")+"#section-"+target;
   const button=s.buttonText&&link?'<a class="button" href="'+link+'">'+esc(s.buttonText)+'</a>':"";
   const imageTag=s.type==="hero"&&asset?'<figure><img class="site-image" src="assets/'+asset.id+'.webp" alt="'+esc(visual?.imageAlt)+'" width="512" height="512"><figcaption>Illustrative image</figcaption></figure>':"";
   return '<section id="section-'+i+'" class="'+s.type+'">'+(s.eyebrow?'<div class="eyebrow">'+esc(s.eyebrow)+'</div>':"")+(s.title?"<"+heading+">"+esc(s.title)+"</"+heading+">":"") + para(s.subtitle)+para(s.body)+button+imageTag+(s.items?.length?'<div class="items '+(s.variant||"cards")+'">'+s.items.map(item=>"<article><h3>"+esc(item.title)+"</h3>"+para(item.description)+"</article>").join("")+"</div>":"")+"</section>";
  }).join("");
  files[file(page)]='<!doctype html>\n<html lang="'+(site.language||"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+esc(site.description)+'"><meta name="robots" content="noindex,nofollow"><title>'+esc(pageName)+'</title><link rel="stylesheet" href="styles.css"></head><body><a class="skip" href="#content">Skip to content</a><header><strong>'+esc(site.siteName)+'</strong><nav aria-label="Website navigation">'+nav+'</nav></header><main id="content" tabindex="-1">'+(page==="home"?"":"<section><h1>"+esc(pageTitle[page])+"</h1></section>")+sections+'</main><footer>Made with SiteForge.</footer></body></html>';
 }
 files["README.md"]="# "+site.siteName.replace(/[\r\n]/g," ")+"\n\nOpen index.html. This static source package contains HTML and CSS and may include an illustrative image. All navigation is local. No hosted inquiry form, account, private data, live domain, code-editor overrides or payment service is included.\n\nReview factual copy, images, accessibility and permissions before publishing. Pages default to noindex; only remove this tag after review if indexing is desired.\n\nTo use GitHub, create your own repository and upload the extracted files, preserving their paths. Configure a static host only when you are ready. Automatic GitHub synchronization is not connected.\n";
 return files;
}
export async function downloadWebsitePackage(site:SiteDocument,alternate=false){
 const visual=getTemplate(site.design?.visual||site.templateId);let image: {id:TemplateId;bytes:Uint8Array}|undefined;
 if(visual){try{const r=await fetch(templateImage(visual.id),{cache:"force-cache"});if(r.ok){const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length<=512000)image={id:visual.id,bytes};}}catch{/* Export remains usable without illustration. */}}
 const bytes=zipEntries(websiteFiles(site,image,alternate));
 const url=URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer],{type:"application/zip"}));const a=document.createElement("a");a.href=url;a.download="siteforge-website.zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 return {imageIncluded:!!image,expectedImage:!!visual};
}
